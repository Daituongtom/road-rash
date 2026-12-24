import { ROAD_WIDTH, WEAPON_STATS } from '../config';
import type { RaceState, Racer, SoundEvent } from '../types';
import type { ParticleSystem } from './ParticleSystem';
import type { Player } from './Player';
import type { Road } from './Road';

const GRAVITY = 2600;
const MAX_OFFROAD_X = 2.2;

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

export class Police {
  public readonly units: Racer[] = [];
  private copIdCounter = 1;
  private spawnCooldown = 9.0;
  private sirenBlipCooldown = 0.8;

  public update(
    state: RaceState,
    road: Road,
    player: Player,
    particles: ParticleSystem,
    dt: number
  ): void {
    const pData = player.data;
    const track = state.track;

    this.sirenBlipCooldown = Math.max(0, this.sirenBlipCooldown - dt);
    state.copWarning = false;

    if (state.countdown > 0 || state.finished) return;

    // Remove cops left far behind
    for (let i = this.units.length - 1; i >= 0; i--) {
      const cop = this.units[i];
      if (cop.z < pData.z - 8500 || (cop.state === 'crashing' && cop.z < pData.z - 3400)) {
        this.units.splice(i, 1);
      }
    }

    // Spawn logic driven by chaosLevel, sustained speeding & track.copFrequency
    const maxCops = track.copFrequency >= 0.72 ? 2 : track.copFrequency > 0 ? 1 : 0;
    const inActiveZone =
      pData.z > road.segmentLength * 24 && pData.z < state.trackLength - road.segmentLength * 36;

    if (this.units.length < maxCops && inActiveZone) {
      const speedingHeat = pData.speed > pData.maxSpeed * 0.78 ? 1.25 : 0.6;
      const chaosHeat = 0.6 + state.chaosLevel * 0.025 + pData.knockdowns * 0.2;
      this.spawnCooldown -= dt * speedingHeat * chaosHeat * (0.45 + track.copFrequency);

      const chaosThreshold = track.copFrequency >= 0.8 ? 22 : track.copFrequency >= 0.55 ? 32 : 44;
      if (this.spawnCooldown <= 0 || state.chaosLevel >= chaosThreshold * (this.units.length + 1)) {
        this.spawnUnit(state, road, pData);
        this.spawnCooldown =
          track.copFrequency >= 0.8 ? 14 : track.copFrequency >= 0.55 ? 20 : 28;
      }
    }

    // Update each active cop unit
    for (let i = 0; i < this.units.length; i++) {
      const cop = this.units[i];
      this.updateUnit(state, road, player, cop, particles, dt);

      const dz = Math.abs(cop.z - pData.z);
      const dx = Math.abs(cop.x - pData.x);
      const active = cop.state !== 'crashing' && cop.state !== 'running-to-bike';

      if (active && dz < 3600) {
        state.copWarning = true;
        if (this.sirenBlipCooldown <= 0 && dz < 2700) {
          emitSound(state, 'siren-blip', clamp(1 - dz / 2700, 0.3, 0.95));
          this.sirenBlipCooldown = 1.35;
        }

        // BUSTED condition: player crashed/remounting or boxed in while stopped near a cop
        const playerVulnerable =
          pData.state === 'crashing' ||
          pData.state === 'running-to-bike' ||
          (pData.speed < pData.maxSpeed * 0.14 && state.raceTime > 2.5);

        if (playerVulnerable && dz < 460 && dx < 1.35 && !state.finished) {
          pData.state = 'busted';
          pData.speed = 0;
          state.finished = true;
          emitSound(state, 'busted', 1.0);
          state.bannerText = 'BUSTED!';
          state.bannerColor = '#ff2e55';
          state.bannerTimer = 3.5;
          particles.addFloatingText(state, 'BUSTED!', 0.5, 0.38, '#ff2e55', 1.6);
          return;
        }
      }
    }
  }

  private spawnUnit(state: RaceState, road: Road, pData: Racer): void {
    const spawnZ = Math.max(road.segmentLength * 2, pData.z - 2200);
    const spawnX = pData.x >= 0 ? -0.52 : 0.52;
    const cop: Racer = {
      id: `cop-${this.copIdCounter++}`,
      name: 'OFFICER',
      isPlayer: false,
      isCop: true,
      x: spawnX,
      y: getGroundY(road, spawnZ),
      vy: 0,
      z: spawnZ,
      speed: Math.max(pData.speed * 1.06, pData.maxSpeed * 0.8),
      maxSpeed: pData.maxSpeed * 1.08,
      accel: pData.accel * 1.2,
      handling: 2.55,
      lean: 0,
      gear: 3,
      rpm: 0.72,
      stamina: 115,
      maxStamina: 115,
      bikeHp: 120,
      nitro: 0,
      weapon: 'bat',
      state: 'riding',
      stateTimer: 0,
      invulnTimer: 0.6,
      attack: null,
      windupTimer: 0,
      windupSide: 'right',
      windupType: 'weapon',
      crashX: spawnX,
      crashZ: spawnZ,
      bikeColor: '#161a24',
      jacketColor: '#0e1b36',
      helmetColor: '#f5f7ff',
      aggression: 0.96,
      targetX: spawnX,
      aiCooldown: 1.0,
      finished: false,
      finishTime: 0,
      rank: 0,
      knockdowns: 0,
    };

    this.units.push(cop);
    emitSound(state, 'siren-blip', 0.95);
    state.bannerText = 'COP IN PURSUIT!';
    state.bannerColor = '#3a86ff';
    state.bannerTimer = 1.5;
  }

  private chooseSafeTargetX(state: RaceState, road: Road, cop: Racer, desiredX: number): number {
    let targetX = clamp(desiredX, -0.82, 0.82);

    for (let i = 0; i < state.traffic.length; i++) {
      const car = state.traffic[i];
      const dz = car.z - cop.z;
      if (dz > 0 && dz < 2200) {
        const half = (car.width > 2 ? car.width / ROAD_WIDTH : car.width) * 0.5 + 0.24;
        if (Math.abs(targetX - car.x) < half) {
          targetX = car.x > 0 ? clamp(car.x - half - 0.18, -0.85, 0.85) : clamp(car.x + half + 0.18, -0.85, 0.85);
        }
      }
    }

    const seg = road.findSegment(cop.z + road.segmentLength * 2);
    for (let i = 0; i < seg.props.length; i++) {
      if (seg.props[i].type === 'oil' && Math.abs(targetX - seg.props[i].offset) < 0.35) {
        targetX = seg.props[i].offset > 0 ? -0.45 : 0.45;
      }
    }

    return clamp(targetX, -0.88, 0.88);
  }

  private updateUnit(
    state: RaceState,
    road: Road,
    player: Player,
    cop: Racer,
    particles: ParticleSystem,
    dt: number
  ): void {
    const pData = player.data;
    cop.invulnTimer = Math.max(0, cop.invulnTimer - dt);
    cop.aiCooldown = Math.max(0, cop.aiCooldown - dt);

    const groundY = getGroundY(road, cop.z);

    if (cop.state === 'crashing') {
      cop.stateTimer -= dt;
      cop.speed *= Math.exp(-2.6 * dt);
      cop.z = clamp(cop.z + cop.speed * dt, 0, state.trackLength - 20);
      cop.x = expLerp(cop.x, cop.crashX, 2.0, dt);
      cop.lean = Math.sin(cop.stateTimer * 16) * 1.1;
      if (cop.y > groundY || cop.vy > 0) {
        cop.vy -= GRAVITY * dt;
        cop.y += cop.vy * dt;
        if (cop.y <= groundY) {
          cop.y = groundY;
          cop.vy = Math.abs(cop.vy) > 200 ? Math.abs(cop.vy) * 0.25 : 0;
        }
      } else {
        cop.y = groundY;
      }
      if (cop.stateTimer <= 0) {
        cop.state = 'running-to-bike';
        cop.stateTimer = 1.0;
        cop.speed = 0;
      }
      return;
    }

    if (cop.state === 'running-to-bike') {
      cop.stateTimer -= dt;
      cop.x = expLerp(cop.x, cop.crashX, 4.0, dt);
      cop.z = expLerp(cop.z, cop.crashZ, 4.0, dt);
      cop.y = getGroundY(road, cop.z);
      cop.lean = Math.sin(cop.stateTimer * 15) * 0.14;
      if (cop.stateTimer <= 0) {
        cop.state = 'riding';
        cop.invulnTimer = 2.0;
        cop.speed = cop.maxSpeed * 0.35;
        cop.lean = 0;
        cop.aiCooldown = 1.2;
      }
      return;
    }

    // Intercept pace logic
    const dzFromPlayer = cop.z - pData.z;
    let paceMult = 1.02;
    if (dzFromPlayer > 900) paceMult = 0.82;
    else if (dzFromPlayer < -1800) paceMult = 1.28;
    else if (dzFromPlayer < -220) paceMult = 1.12;

    const targetSpeed = Math.max(pData.speed * paceMult, cop.maxSpeed * 0.72);
    if (cop.speed < targetSpeed) {
      cop.speed = Math.min(targetSpeed, cop.speed + cop.accel * dt);
    } else {
      cop.speed = Math.max(targetSpeed, cop.speed - cop.accel * 1.1 * dt);
    }

    cop.z += cop.speed * dt;
    cop.y = getGroundY(road, cop.z);

    // Pull alongside player
    const flankSide = cop.x >= pData.x ? 0.28 : -0.28;
    const desiredX = clamp(pData.x + flankSide, -0.82, 0.82);
    cop.targetX = this.chooseSafeTargetX(state, road, cop, desiredX);
    const dxToTarget = cop.targetX - cop.x;
    const steerSpeed = cop.handling * 0.78;
    cop.x = clamp(cop.x + clamp(dxToTarget * 3.2, -steerSpeed, steerSpeed) * dt, -MAX_OFFROAD_X, MAX_OFFROAD_X);

    const curSeg = road.findSegment(cop.z);
    const desiredLean = clamp(dxToTarget * 1.8 - curSeg.curve * 0.05, -0.95, 0.95);
    cop.lean = expLerp(cop.lean, desiredLean, 8, dt);

    // Combat state machine
    const canFightPlayer =
      pData.state !== 'crashing' &&
      pData.state !== 'running-to-bike' &&
      pData.state !== 'busted' &&
      pData.state !== 'finished' &&
      !state.finished;

    if (cop.state === 'winding-up') {
      cop.windupTimer -= dt;
      if (cop.windupTimer <= 0) {
        cop.state = 'attacking';
        cop.attack = {
          type: 'weapon',
          side: cop.windupSide,
          timer: 0,
          duration: WEAPON_STATS.bat.duration,
          hitApplied: false,
        };
        if (Math.abs(dzFromPlayer) < 900) {
          emitSound(state, 'weapon-swing', 0.55);
        }
      }
    } else if (cop.state === 'attacking' && cop.attack) {
      cop.attack.timer += dt;
      if (!cop.attack.hitApplied && cop.attack.timer >= cop.attack.duration * 0.42) {
        cop.attack.hitApplied = true;
        this.applyCopHitOnPlayer(state, road, player, cop, particles);
      }
      if (cop.attack.timer >= cop.attack.duration) {
        cop.attack = null;
        cop.state = 'riding';
        cop.aiCooldown = 1.5;
      }
    } else if (cop.state === 'riding' && canFightPlayer && cop.aiCooldown <= 0) {
      const absDz = Math.abs(cop.z - pData.z);
      const absDx = Math.abs(cop.x - pData.x);
      if (absDz < 310 && absDx < 0.58) {
        cop.state = 'winding-up';
        cop.windupTimer = 0.5;
        cop.windupSide = pData.x >= cop.x ? 'right' : 'left';
        cop.windupType = 'weapon';
      }
    }
  }

  private applyCopHitOnPlayer(
    state: RaceState,
    road: Road,
    player: Player,
    cop: Racer,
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

    const playerGround = getGroundY(road, pData.z);
    if (pData.y > playerGround + 160) return;

    const dir = cop.windupSide === 'right' ? 1 : -1;
    const dxSigned = pData.x - cop.x;
    const dz = Math.abs(pData.z - cop.z);
    const inSide =
      (dir > 0 && dxSigned >= -0.1 && dxSigned <= WEAPON_STATS.bat.range + 0.12) ||
      (dir < 0 && dxSigned <= 0.1 && dxSigned >= -(WEAPON_STATS.bat.range + 0.12));

    if (dz > 300 || !inSide) return;

    const dmg = 22 * player.getDamageMultiplier();
    pData.stamina = Math.max(0, pData.stamina - dmg);
    pData.bikeHp = Math.max(0, pData.bikeHp - 10);
    pData.x = clamp(pData.x + dir * 0.3, -MAX_OFFROAD_X, MAX_OFFROAD_X);
    pData.lean = dir * 0.9;
    state.cameraShake = Math.min(12, Math.max(state.cameraShake, 6.2));
    particles.spawn(state, pData.x, pData.y + 48, pData.z, 'hit', 8, '#ff4d4d');
    emitSound(state, 'bat-hit', 0.92);
    particles.addFloatingText(state, 'CLUBBED!', 0.5, 0.42, '#ff5c5c', 1.15);

    if (pData.stamina <= 0) {
      player.triggerCrash(state, particles, 'CLUBBED DOWN!');
      pData.stamina = Math.max(pData.stamina, 62);
    }
  }
}
