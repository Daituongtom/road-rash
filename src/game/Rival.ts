import { RIVAL_PROFILES, ROAD_WIDTH, UPGRADE_COSTS, WEAPON_STATS } from '../config';
import type { BikeSpec, RaceState, Racer, SoundEvent, TrackSpec, WeaponType } from '../types';
import type { ParticleSystem } from './ParticleSystem';
import type { Player } from './Player';
import type { Police } from './Police';
import type { Road } from './Road';
import type { Traffic } from './Traffic';

const GRAVITY = 2600;
const ON_ROAD_LIMIT = 1.0;
const MAX_OFFROAD_X = 2.25;

// Tracks last player melee hit per rival ID for Traffic-slam KO credit
const recentPlayerHits = new Map<string, number>();

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function expLerp(current: number, target: number, rate: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-rate * dt));
}

function emitSound(state: RaceState, type: SoundEvent['type'], intensity?: number): void {
  if (state.soundQueue.length < 32) {
    state.soundQueue.push(intensity !== undefined ? { type, intensity } : { type });
  }
}

function getGroundY(road: Road, z: number): number {
  if (road.segments.length === 0) return 0;
  const seg = road.findSegment(z);
  const segStartZ = seg.index * road.segmentLength;
  const t = clamp((z - segStartZ) / road.segmentLength, 0, 1);
  return seg.p1.world.y + (seg.p2.world.y - seg.p1.world.y) * t;
}

function getTrackPaceScale(track: TrackSpec): number {
  if (track.id === 'pacific-coast') return 0.87;
  if (track.id === 'sierra-nevada') return 0.95;
  return 1.02;
}

function getWeaponHitSound(weapon: WeaponType): SoundEvent['type'] {
  if (weapon === 'bat') return 'bat-hit';
  if (weapon === 'chain') return 'chain-hit';
  if (weapon === 'crowbar') return 'weapon-hit';
  return 'punch';
}

export class Rival {
  public readonly data: Racer;

  constructor(data: Racer) {
    this.data = data;
  }

  public static createPack(track: TrackSpec, bike: BikeSpec): Rival[] {
    recentPlayerHits.clear();
    const paceScale = getTrackPaceScale(track);
    const startZ = 200 * 6;
    const gridOffsets = [-0.62, 0.6, -0.34, 0.34, -0.06, 0.14, -0.5, 0.48, -0.22, 0.24, 0.02];

    return RIVAL_PROFILES.map((profile, idx) => {
      const startX = gridOffsets[idx % gridOffsets.length];
      const row = Math.floor(idx / 2);
      const rivalZ = startZ + 200 * (4 + row * 3 + (idx % 2));
      const baseMax = Math.max(
        9200,
        Math.min(15400, bike.maxSpeed * profile.speedFactor * paceScale)
      );

      const data: Racer = {
        id: profile.id,
        name: profile.name,
        isPlayer: false,
        isCop: false,
        x: startX,
        y: 0,
        vy: 0,
        z: rivalZ,
        speed: 0,
        maxSpeed: baseMax,
        accel: bike.accel * (0.85 + (idx % 5) * 0.03),
        handling: 2.1 + (profile.speedFactor - 0.9) * 1.4,
        lean: 0,
        gear: 1,
        rpm: 0.16,
        stamina: 100,
        maxStamina: 100,
        bikeHp: 100,
        nitro: 0,
        weapon: profile.weapon,
        state: 'riding',
        stateTimer: 0,
        invulnTimer: 0,
        attack: null,
        windupTimer: 0,
        windupSide: idx % 2 === 0 ? 'right' : 'left',
        windupType: profile.weapon !== 'none' ? 'weapon' : 'punch',
        crashX: startX,
        crashZ: rivalZ,
        bikeColor: profile.bikeColor,
        jacketColor: profile.jacketColor,
        helmetColor: profile.helmetColor,
        aggression: profile.aggression,
        targetX: startX,
        aiCooldown: 1.6 + idx * 0.3,
        finished: false,
        finishTime: 0,
        rank: RIVAL_PROFILES.length - idx,
        knockdowns: 0,
      };

      return new Rival(data);
    });
  }

  public static consumeRecentPlayerHit(
    racerId: string,
    raceTime: number,
    windowSec = 2.4
  ): boolean {
    const t = recentPlayerHits.get(racerId);
    if (t !== undefined && raceTime - t <= windowSec) {
      recentPlayerHits.delete(racerId);
      return true;
    }
    return false;
  }

  private chooseSafeTargetX(
    road: Road,
    traffic: Traffic,
    desiredX: number
  ): number {
    const racer = this.data;
    let targetX = clamp(desiredX, -0.82, 0.82);

    for (let i = 0; i < traffic.vehicles.length; i++) {
      const car = traffic.vehicles[i];
      const dz = car.z - racer.z;
      if (dz > 0 && dz < 2200) {
        const half = (car.width > 2 ? car.width / ROAD_WIDTH : car.width) * 0.5 + 0.24;
        if (Math.abs(targetX - car.x) < half) {
          targetX =
            car.x > 0
              ? clamp(car.x - half - 0.18, -0.85, 0.85)
              : clamp(car.x + half + 0.18, -0.85, 0.85);
        }
      }
    }

    const seg = road.findSegment(racer.z + road.segmentLength * 2);
    for (let i = 0; i < seg.props.length; i++) {
      const prop = seg.props[i];
      if (prop.type === 'oil' && Math.abs(targetX - prop.offset) < 0.35) {
        targetX = prop.offset > 0 ? -0.45 : 0.45;
      }
    }

    return clamp(targetX, -0.88, 0.88);
  }

  public update(
    state: RaceState,
    road: Road,
    traffic: Traffic,
    particles: ParticleSystem,
    dt: number
  ): void {
    const racer = this.data;
    const pData = state.player;
    racer.invulnTimer = Math.max(0, racer.invulnTimer - dt);
    racer.aiCooldown = Math.max(0, racer.aiCooldown - dt);

    if (state.countdown > 0) {
      racer.speed = 0;
      racer.y = getGroundY(road, racer.z);
      racer.rpm = 0.2 + Math.sin(state.raceTime * 8 + racer.z) * 0.08;
      return;
    }

    if (racer.state === 'finished') {
      racer.speed *= Math.exp(-1.2 * dt);
      racer.z = Math.min(state.trackLength + road.segmentLength * 2, racer.z + racer.speed * dt);
      racer.y = getGroundY(road, racer.z);
      return;
    }

    const groundY = getGroundY(road, racer.z);

    // Crash / tumble / running back to bike
    if (racer.state === 'crashing') {
      racer.stateTimer -= dt;
      racer.speed *= Math.exp(-2.6 * dt);
      racer.z = clamp(racer.z + racer.speed * dt, 0, state.trackLength - 20);
      racer.x = expLerp(racer.x, racer.crashX, 2.0, dt);
      racer.lean = Math.sin(racer.stateTimer * 16) * 1.1;
      if (racer.y > groundY || racer.vy > 0) {
        racer.vy -= GRAVITY * dt;
        racer.y += racer.vy * dt;
        if (racer.y <= groundY) {
          racer.y = groundY;
          racer.vy = Math.abs(racer.vy) > 200 ? Math.abs(racer.vy) * 0.25 : 0;
        }
      } else {
        racer.y = groundY;
      }
      if (racer.stateTimer <= 0) {
        racer.state = 'running-to-bike';
        racer.stateTimer = 1.0;
        racer.speed = 0;
      }
      return;
    }

    if (racer.state === 'running-to-bike') {
      racer.stateTimer -= dt;
      racer.x = expLerp(racer.x, racer.crashX, 4.0, dt);
      racer.z = expLerp(racer.z, racer.crashZ, 4.0, dt);
      racer.y = getGroundY(road, racer.z);
      racer.lean = Math.sin(racer.stateTimer * 15) * 0.14;
      if (racer.stateTimer <= 0) {
        racer.state = 'riding';
        racer.invulnTimer = 2.0;
        racer.speed = racer.maxSpeed * 0.28;
        racer.lean = 0;
        racer.aiCooldown = 1.4;
      }
      return;
    }

    // Rubber-banding racing pace so pack stays competitive
    const dzFromPlayer = racer.z - pData.z;
    let paceMult = 1.0;
    if (dzFromPlayer > 12500) paceMult = 0.8;
    else if (dzFromPlayer > 5500) paceMult = 0.91;
    else if (dzFromPlayer < -10000) paceMult = 1.18;
    else if (dzFromPlayer < -4000) paceMult = 1.08;

    const offRoad = Math.abs(racer.x) > ON_ROAD_LIMIT;
    const targetSpeed = racer.maxSpeed * paceMult * (offRoad ? 0.68 : 1.0);
    if (racer.speed < targetSpeed) {
      racer.speed = Math.min(targetSpeed, racer.speed + racer.accel * dt);
    } else {
      racer.speed = Math.max(targetSpeed, racer.speed - racer.accel * 1.1 * dt);
    }

    racer.z += racer.speed * dt;
    racer.y = getGroundY(road, racer.z);

    // Steering & aggressive pull-up alongside player
    const canFightPlayer =
      pData.state !== 'crashing' &&
      pData.state !== 'running-to-bike' &&
      pData.state !== 'busted' &&
      pData.state !== 'finished' &&
      !state.finished;

    let desiredX = racer.targetX;
    if (Math.abs(dzFromPlayer) < 750 && racer.aggression > 0.5 && canFightPlayer) {
      const flankSide = racer.x >= pData.x ? 0.28 : -0.28;
      desiredX = clamp(pData.x + flankSide, -0.82, 0.82);
    } else if (Math.random() < dt * 0.35) {
      desiredX = (Math.random() - 0.5) * 1.38;
    }

    racer.targetX = this.chooseSafeTargetX(road, traffic, desiredX);
    const dxToTarget = racer.targetX - racer.x;
    const steerSpeed = racer.handling * 0.76;
    racer.x = clamp(
      racer.x + clamp(dxToTarget * 3.0, -steerSpeed, steerSpeed) * dt,
      -MAX_OFFROAD_X,
      MAX_OFFROAD_X
    );

    const curSeg = road.findSegment(racer.z);
    const desiredLean = clamp(dxToTarget * 1.8 - curSeg.curve * 0.05, -0.95, 0.95);
    racer.lean = expLerp(racer.lean, desiredLean, 8, dt);

    // Wind-up telegraph initiation when alongside player
    if (racer.state === 'riding' && canFightPlayer && racer.aiCooldown <= 0) {
      const absDz = Math.abs(racer.z - pData.z);
      const absDx = Math.abs(racer.x - pData.x);
      if (absDz < 310 && absDx < 0.56) {
        if (Math.random() < racer.aggression) {
          racer.state = 'winding-up';
          racer.windupTimer = 0.46;
          racer.windupSide = pData.x >= racer.x ? 'right' : 'left';
          racer.windupType =
            racer.weapon !== 'none'
              ? 'weapon'
              : Math.random() < 0.42
              ? 'kick'
              : 'punch';
        } else {
          racer.aiCooldown = 1.1;
        }
      }
    }

    // Finish line check for rival
    if (!racer.finished && racer.z >= state.trackLength) {
      racer.finished = true;
      racer.finishTime = state.raceTime;
      racer.state = 'finished';
    }

    void particles;
  }

  private static awardKnockdown(
    state: RaceState,
    player: Player,
    target: Racer,
    particles: ParticleSystem,
    reason = 'KO!'
  ): void {
    const pData = player.data;
    pData.knockdowns += 1;
    pData.nitro = Math.min(100, pData.nitro + 18);

    target.state = 'crashing';
    target.stateTimer = 1.5;
    target.attack = null;
    target.windupTimer = 0;
    target.invulnTimer = 0;
    target.crashX = clamp(target.x + (target.x >= 0 ? 0.16 : -0.16), -2.0, 2.0);
    target.crashZ = clamp(target.z + Math.min(target.speed * 0.08, 340), 0, state.trackLength - 40);
    target.speed = Math.max(target.speed * 0.5, 700);
    target.vy = 320;
    target.stamina = Math.max(target.maxStamina * 0.65, target.stamina);

    state.hitStopTimer = Math.max(state.hitStopTimer, 0.05);
    state.chaosLevel = Math.min(100, state.chaosLevel + 15);
    state.cameraShake = Math.min(14, Math.max(state.cameraShake, 8.2));

    const bonus = UPGRADE_COSTS.koBonusPerKnockdown;
    emitSound(state, 'ko', 1.0);
    const label = target.isCop ? `COP ${reason} +$${bonus}` : `${reason} +$${bonus}`;
    particles.addFloatingText(state, label, 0.5, 0.3, '#ffe066', 1.3);
    state.bannerText = `${target.name.toUpperCase()} DOWN! +$${bonus}`;
    state.bannerColor = '#ffe066';
    state.bannerTimer = 1.45;
    particles.spawn(state, target.x, target.y + 55, target.z, 'hit', 14, '#ffe066');
    particles.spawn(state, target.x, target.y + 45, target.z, 'spark', 12, '#ff6b35');
  }

  public static resolveCombat(
    state: RaceState,
    player: Player,
    rivals: Rival[],
    police: Police,
    particles: ParticleSystem,
    dt: number
  ): void {
    const pData = player.data;
    const combatTargets: Racer[] = [
      ...rivals.map((r) => r.data),
      ...police.units,
    ];

    // 1. Resolve player's active directional attack
    if (pData.attack) {
      const atk = pData.attack;
      atk.timer += dt;

      if (!atk.hitApplied && atk.timer >= atk.duration * 0.36) {
        atk.hitApplied = true;
        const dir = atk.side === 'right' ? 1 : -1;
        const wStats = WEAPON_STATS[pData.weapon];
        const range =
          atk.type === 'weapon' ? wStats.range : atk.type === 'kick' ? 0.46 : 0.38;
        const damage =
          atk.type === 'weapon'
            ? wStats.damage
            : atk.type === 'kick'
            ? 22
            : WEAPON_STATS.none.damage;
        const knockback =
          atk.type === 'weapon' ? wStats.knockback : atk.type === 'kick' ? 1.25 : 0.58;

        for (let i = 0; i < combatTargets.length; i++) {
          const target = combatTargets[i];
          if (
            target.state === 'crashing' ||
            target.state === 'running-to-bike' ||
            target.state === 'busted' ||
            target.state === 'finished' ||
            target.invulnTimer > 0
          ) {
            continue;
          }

          const dz = Math.abs(target.z - pData.z);
          const dxSigned = target.x - pData.x;
          const inLong = dz < 340;
          const inSide =
            (dir > 0 && dxSigned >= -0.14 && dxSigned <= range + 0.14) ||
            (dir < 0 && dxSigned <= 0.14 && dxSigned >= -(range + 0.14));

          if (!inLong || !inSide) continue;

          recentPlayerHits.set(target.id, state.raceTime);

          // Counter-attack weapon steal on wind-up or close-range punch
          let stoleWeapon = false;
          if (
            (atk.type === 'punch' || target.state === 'winding-up') &&
            target.weapon !== 'none' &&
            pData.weapon !== target.weapon &&
            (target.state === 'winding-up' || (Math.abs(dxSigned) < 0.35 && dz < 225))
          ) {
            const stolen = target.weapon;
            pData.weapon = stolen;
            target.weapon = 'none';
            stoleWeapon = true;
            emitSound(state, 'steal', 1.0);
            particles.spawn(state, target.x, target.y + 65, target.z, 'spark', 12, '#ffe066');
            const wName = WEAPON_STATS[stolen].name.toUpperCase();
            particles.addFloatingText(state, `STOLE ${wName}!`, 0.5, 0.32, '#ffe066', 1.25);
            state.bannerText = `STOLE ${wName}!`;
            state.bannerColor = '#2cf3ff';
            state.bannerTimer = 1.25;
          }

          // Damage & lateral knockback
          target.stamina = Math.max(0, target.stamina - damage);
          target.x = clamp(target.x + dir * knockback, -MAX_OFFROAD_X, MAX_OFFROAD_X);
          target.lean = dir * 1.15;
          target.windupTimer = 0;
          target.aiCooldown = Math.max(target.aiCooldown, 0.9);
          if (target.state === 'winding-up') {
            target.state = 'riding';
          }

          // 50ms hit-stop on heavy melee impacts
          const isHeavy = atk.type === 'weapon' || atk.type === 'kick';
          if (isHeavy) {
            state.hitStopTimer = Math.max(state.hitStopTimer, 0.05);
          }

          state.chaosLevel = Math.min(100, state.chaosLevel + (isHeavy ? 8 : 5));
          state.cameraShake = Math.min(
            13,
            Math.max(state.cameraShake, isHeavy ? 5.2 : 3.0)
          );

          const screenX = clamp(0.5 + (target.x - pData.x) * 0.25, 0.2, 0.8);
          particles.spawn(
            state,
            target.x,
            target.y + 52,
            target.z,
            'hit',
            isHeavy ? 10 : 7,
            atk.type === 'weapon' ? wStats.color : '#ffd166'
          );

          if (!stoleWeapon) {
            const label =
              atk.type === 'weapon'
                ? pData.weapon === 'bat'
                  ? 'CRACK!'
                  : pData.weapon === 'chain'
                  ? 'CLANG!'
                  : 'WHACK!'
                : atk.type === 'kick'
                ? 'BOOT!'
                : 'POW!';
            particles.addFloatingText(
              state,
              label,
              screenX,
              0.4,
              atk.type === 'weapon' ? '#ff9f1c' : '#fff3b0',
              isHeavy ? 1.15 : 1.0
            );
          }

          const hitSfx: SoundEvent['type'] =
            atk.type === 'weapon'
              ? getWeaponHitSound(pData.weapon)
              : atk.type === 'kick'
              ? 'kick'
              : 'punch';
          emitSound(state, hitSfx, 0.98);

          if (target.stamina <= 0) {
            this.awardKnockdown(state, player, target, particles, 'KO!');
          } else if (Math.abs(target.x) >= MAX_OFFROAD_X - 0.12) {
            this.awardKnockdown(state, player, target, particles, 'SLAM KO!');
          }

          break;
        }
      }

      if (atk.timer >= atk.duration) {
        pData.attack = null;
        if (pData.state === 'attacking') {
          pData.state = 'riding';
        }
      }
    }

    // 2. Rival wind-up & attack resolution + side-by-side scrape sparks
    for (let i = 0; i < rivals.length; i++) {
      const r = rivals[i].data;
      if (
        r.state === 'crashing' ||
        r.state === 'running-to-bike' ||
        r.state === 'busted' ||
        r.state === 'finished'
      ) {
        continue;
      }

      // Shoulder-to-shoulder bike scrape sparks!
      if (
        pData.state !== 'crashing' &&
        pData.state !== 'running-to-bike' &&
        Math.abs(r.z - pData.z) < 185 &&
        Math.abs(r.x - pData.x) < 0.27
      ) {
        const midX = (r.x + pData.x) * 0.5;
        particles.spawnScrapeSparks(state, midX, pData.y + 32, (r.z + pData.z) * 0.5);
        // Gentle elastic nudge so bikes bounce apart organically
        const sep = r.x >= pData.x ? 1 : -1;
        r.x = clamp(r.x + sep * 0.45 * dt, -MAX_OFFROAD_X, MAX_OFFROAD_X);
        pData.x = clamp(pData.x - sep * 0.32 * dt, -MAX_OFFROAD_X, MAX_OFFROAD_X);
      }

      if (r.state === 'winding-up') {
        r.windupTimer -= dt;
        if (r.windupTimer <= 0) {
          r.state = 'attacking';
          const dur =
            r.windupType === 'weapon' && r.weapon !== 'none'
              ? WEAPON_STATS[r.weapon].duration
              : 0.32;
          r.attack = {
            type: r.windupType,
            side: r.windupSide,
            timer: 0,
            duration: dur,
            hitApplied: false,
          };
          if (Math.abs(r.z - pData.z) < 900) {
            emitSound(
              state,
              r.windupType === 'weapon' ? 'weapon-swing' : r.windupType,
              0.5
            );
          }
        }
      } else if (r.state === 'attacking' && r.attack) {
        r.attack.timer += dt;
        if (!r.attack.hitApplied && r.attack.timer >= r.attack.duration * 0.42) {
          r.attack.hitApplied = true;
          this.applyRivalHitOnPlayer(state, player, r, particles);
        }
        if (r.attack.timer >= r.attack.duration) {
          r.attack = null;
          r.state = 'riding';
          r.aiCooldown = clamp(2.8 - r.aggression * 1.5, 1.05, 2.8);
        }
      }
    }

    // 3. Gently decay chaosLevel over time
    if (state.chaosLevel > 0) {
      state.chaosLevel = Math.max(0, state.chaosLevel - 1.15 * dt);
    }

    // 4. Rank sorting across all 12 racers (player + 11 rivals)
    const competitors = [pData, ...rivals.map((rv) => rv.data)];
    competitors.sort((a, b) => {
      if (a.finished && b.finished) return a.finishTime - b.finishTime;
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.z - a.z;
    });
    for (let i = 0; i < competitors.length; i++) {
      competitors[i].rank = i + 1;
    }

    // 5. Closest rival or cop for HUD bar
    let closestId: string | null = null;
    let closestScore = Infinity;
    for (let i = 0; i < combatTargets.length; i++) {
      const t = combatTargets[i];
      if (t.state === 'finished' || t.state === 'busted') continue;
      const dz = Math.abs(t.z - pData.z);
      const dx = Math.abs(t.x - pData.x);
      if (dz < 1450 && dx < 1.55) {
        const score = dz + dx * 450;
        if (score < closestScore) {
          closestScore = score;
          closestId = t.id;
        }
      }
    }
    state.activeRivalId = closestId;

    // 6. Finish line detection
    if (!state.finished && !pData.finished && pData.z >= state.trackLength) {
      pData.finished = true;
      pData.finishTime = state.raceTime;
      pData.state = 'finished';
      state.finished = true;
      emitSound(state, 'finish', 1.0);
      const rk = pData.rank;
      const suffix =
        rk === 1 ? '1ST!' : rk === 2 ? '2ND!' : rk === 3 ? '3RD!' : `${rk}TH`;
      state.bannerText = `FINISH! ${suffix}`;
      state.bannerColor = rk <= 3 ? '#ffe066' : '#ffffff';
      state.bannerTimer = 3.5;
      particles.addFloatingText(state, `FINISHED ${suffix}`, 0.5, 0.36, '#ffe066', 1.5);
    }

    // 7. Wrecked detection
    if (!state.finished && pData.bikeHp <= 0) {
      state.finished = true;
      pData.state = 'crashing';
      pData.speed = 0;
      pData.gear = 1;
      pData.rpm = 0.12;
      emitSound(state, 'crash', 1.0);
      state.bannerText = 'BIKE WRECKED!';
      state.bannerColor = '#ff3b30';
      state.bannerTimer = 3.5;
      particles.addFloatingText(state, 'WRECKED!', 0.5, 0.38, '#ff3b30', 1.5);
    }

    // 8. Banner & camera shake decay
    if (state.bannerTimer > 0) {
      state.bannerTimer = Math.max(0, state.bannerTimer - dt);
      if (state.bannerTimer === 0) state.bannerText = null;
    }
    state.cameraShake = Math.max(0, state.cameraShake - dt * 22);
  }

  private static applyRivalHitOnPlayer(
    state: RaceState,
    player: Player,
    rival: Racer,
    particles: ParticleSystem
  ): void {
    const pData = player.data;
    if (
      pData.state === 'crashing' ||
      pData.state === 'running-to-bike' ||
      pData.state === 'busted' ||
      pData.state === 'finished' ||
      pData.invulnTimer > 0
    ) {
      return;
    }

    const atk = rival.attack;
    if (!atk) return;

    const dir = atk.side === 'right' ? 1 : -1;
    const dxSigned = pData.x - rival.x;
    const dz = Math.abs(pData.z - rival.z);
    const reach =
      atk.type === 'weapon' && rival.weapon !== 'none'
        ? WEAPON_STATS[rival.weapon].range
        : 0.38;

    const inSide =
      (dir > 0 && dxSigned >= -0.1 && dxSigned <= reach + 0.12) ||
      (dir < 0 && dxSigned <= 0.1 && dxSigned >= -(reach + 0.12));

    if (dz > 300 || !inSide) return;

    const rawDamage =
      atk.type === 'weapon' && rival.weapon !== 'none'
        ? WEAPON_STATS[rival.weapon].damage * 0.58
        : atk.type === 'kick'
        ? 14
        : 11;
    const dmg = rawDamage * player.getDamageMultiplier();

    pData.stamina = Math.max(0, pData.stamina - dmg);
    pData.bikeHp = Math.max(0, pData.bikeHp - rawDamage * 0.42);
    pData.x = clamp(pData.x + dir * (atk.type === 'kick' ? 0.42 : 0.25), -MAX_OFFROAD_X, MAX_OFFROAD_X);
    pData.lean = dir * 0.9;
    state.cameraShake = Math.min(12, Math.max(state.cameraShake, 5.5));
    particles.spawn(state, pData.x, pData.y + 48, pData.z, 'hit', 8, '#ff4d4d');

    const sfx: SoundEvent['type'] =
      atk.type === 'weapon'
        ? getWeaponHitSound(rival.weapon)
        : atk.type === 'kick'
        ? 'kick'
        : 'punch';
    emitSound(state, sfx, 0.92);
    particles.addFloatingText(state, 'HIT!', 0.5, 0.42, '#ff5c5c', 1.1);

    if (pData.stamina <= 0) {
      player.triggerCrash(state, particles, 'KNOCKED DOWN!');
      pData.stamina = Math.max(pData.stamina, 62);
    }
  }
}
