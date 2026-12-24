import { ROAD_WIDTH, UPGRADE_COSTS, WEAPON_STATS } from '../config';
import type {
  AttackSide,
  AttackType,
  BikeSpec,
  InputState,
  PlayerProgress,
  RaceState,
  Racer,
  RoadProp,
  SoundEvent,
} from '../types';
import type { ParticleSystem } from './ParticleSystem';
import type { Road } from './Road';

const MAX_OFFROAD_X = 2.35;
const ON_ROAD_LIMIT = 1.0;
const GRAVITY = 2600;
const GEAR_THRESHOLDS = [0, 0.22, 0.44, 0.66, 0.85, 1.38];
const GEAR_TORQUE = [1.35, 1.22, 1.08, 0.96, 0.86];

const NITRO_SPEED_MULT = 1.28;
const NITRO_ACCEL_MULT = 1.85;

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

function setBanner(state: RaceState, text: string, color: string, duration = 1.4): void {
  state.bannerText = text;
  state.bannerColor = color;
  state.bannerTimer = duration;
}

function getGroundY(road: Road, z: number): number {
  if (road.segments.length === 0) return 0;
  const seg = road.findSegment(z);
  const segStartZ = seg.index * road.segmentLength;
  const t = clamp((z - segStartZ) / road.segmentLength, 0, 1);
  return seg.p1.world.y + (seg.p2.world.y - seg.p1.world.y) * t;
}

function getPropHalfWidth(prop: RoadProp): number {
  const s = Math.max(0.65, prop.scale);
  switch (prop.type) {
    case 'palm':
    case 'pine':
    case 'lamp':
      return 0.14 * s;
    case 'cactus':
    case 'sign':
      return 0.16 * s;
    case 'rock':
    case 'billboard':
      return 0.24 * s;
    case 'oil':
      return 0.25 * s;
    case 'ramp':
      return 0.3 * s;
    default:
      return 0;
  }
}

export class Player {
  public readonly data: Racer;
  private readonly armorRating: number;
  private readonly nitroDrainPerSec: number;
  private readonly nitroRegenPerSec: number;

  private nitroSoundCooldown = 0;
  private lastOilSlipZ = -1;
  private oilSlipCooldown = 0;
  private dustSpawnAccum = 0;
  private nitroParticleAccum = 0;
  private crashParticleAccum = 0;

  constructor(bike: BikeSpec, progress: PlayerProgress) {
    const topSpeedLvl = clamp(progress.topSpeedLevel ?? 0, 0, UPGRADE_COSTS.maxTopSpeedLevel);
    const accelLvl = clamp(progress.accelLevel ?? 0, 0, UPGRADE_COSTS.maxAccelLevel);
    const armorLvl = clamp(progress.armorLevel ?? 0, 0, UPGRADE_COSTS.maxArmorLevel);
    const nitroLvl = clamp(progress.nitroLevel ?? 0, 0, UPGRADE_COSTS.maxNitroLevel);

    const maxSpeed = Math.round(bike.maxSpeed * (1 + topSpeedLvl * 0.07));
    const accel = Math.round(bike.accel * (1 + accelLvl * 0.1));
    const maxBikeHp = bike.armor + armorLvl * 25;

    this.armorRating = Math.max(80, maxBikeHp);
    // Higher nitro upgrade = longer burn time & faster recharge (bar remains cleanly 0..100)
    this.nitroDrainPerSec = Math.max(15, 28 - nitroLvl * 3.8);
    this.nitroRegenPerSec = 4.2 + nitroLvl * 1.9;

    const startZ = 200 * 6;
    this.data = {
      id: 'player',
      name: 'YOU',
      isPlayer: true,
      isCop: false,
      x: 0,
      y: 0,
      vy: 0,
      z: startZ,
      speed: 0,
      maxSpeed,
      accel,
      handling: bike.handling,
      lean: 0,
      gear: 1,
      rpm: 0.16,
      stamina: 100,
      maxStamina: 100,
      bikeHp: maxBikeHp,
      nitro: 70 + nitroLvl * 10,
      weapon: progress.startingWeapon,
      state: 'riding',
      stateTimer: 0,
      invulnTimer: 0,
      attack: null,
      windupTimer: 0,
      windupSide: 'right',
      windupType: 'punch',
      crashX: 0,
      crashZ: startZ,
      bikeColor: bike.color,
      jacketColor: '#1e222f',
      helmetColor: bike.accentColor,
      aggression: 0,
      targetX: 0,
      aiCooldown: 0,
      finished: false,
      finishTime: 0,
      rank: 12,
      knockdowns: 0,
    };
  }

  public getDamageMultiplier(): number {
    return clamp(100 / this.armorRating, 0.4, 1.0);
  }

  public triggerCrash(
    state: RaceState,
    particles: ParticleSystem,
    reason = 'WIPEOUT!'
  ): void {
    const racer = this.data;
    if (
      racer.state === 'crashing' ||
      racer.state === 'running-to-bike' ||
      racer.state === 'busted' ||
      racer.state === 'finished' ||
      racer.invulnTimer > 0
    ) {
      return;
    }

    racer.state = 'crashing';
    racer.stateTimer = 1.25;
    racer.attack = null;
    racer.windupTimer = 0;

    racer.crashX = clamp(
      racer.x + (racer.x >= 0 ? 0.14 : -0.14),
      -MAX_OFFROAD_X + 0.2,
      MAX_OFFROAD_X - 0.2
    );
    racer.crashZ = clamp(
      racer.z + Math.min(racer.speed * 0.08, 360),
      0,
      state.trackLength - 50
    );

    racer.speed = Math.max(racer.speed * 0.55, 800);
    racer.vy = Math.max(racer.vy, 320);

    const isSevere =
      /CAR|TRAFFIC|TRUCK|VAN|SEDAN|PICKUP|SPORTS|TREE|PALM|PINE|ROCK|LAMP|BILLBOARD|SIGN/i.test(
        reason
      );
    const rawBikeDamage = isSevere ? 18 : reason === 'KO!' ? 24 : 12;
    const rawStaminaDamage = isSevere ? 18 : reason === 'KO!' ? 26 : 12;

    racer.bikeHp = Math.max(0, racer.bikeHp - rawBikeDamage);
    racer.stamina = Math.max(0, racer.stamina - rawStaminaDamage * this.getDamageMultiplier());

    particles.spawn(state, racer.x, racer.y + 45, racer.z, 'spark', 16, '#ffd166');
    particles.spawn(state, racer.x, racer.y + 20, racer.z, 'dust', 10, '#d7c4a5');

    state.cameraShake = Math.min(15, Math.max(state.cameraShake, isSevere ? 12 : 8));
    state.chaosLevel = Math.min(100, state.chaosLevel + (isSevere ? 14 : 8));
    emitSound(state, 'crash', isSevere ? 1.0 : 0.78);

    // Emit banner only for severe crashes to avoid duplicate overlapping text
    if (isSevere) {
      setBanner(state, reason, '#ff4d4d', 1.15);
    } else {
      particles.addFloatingText(state, reason, 0.5, 0.42, '#ff4d4d', 1.25);
    }
  }

  private chooseKickSide(state: RaceState, input: InputState): AttackSide {
    const targets = [...state.rivals, ...state.cops];
    let best: Racer | null = null;
    let bestDist = Infinity;

    for (let i = 0; i < targets.length; i++) {
      const t = targets[i];
      if (
        t.state === 'crashing' ||
        t.state === 'running-to-bike' ||
        t.state === 'busted' ||
        t.state === 'finished'
      ) {
        continue;
      }
      const dz = Math.abs(t.z - this.data.z);
      const dx = Math.abs(t.x - this.data.x);
      if (dz < 360 && dx < 0.85) {
        const d = dx * 480 + dz;
        if (d < bestDist) {
          bestDist = d;
          best = t;
        }
      }
    }

    if (best) return best.x >= this.data.x ? 'right' : 'left';
    if (input.left && !input.right) return 'left';
    return 'right';
  }

  private handleCombatInitiation(state: RaceState, input: InputState): void {
    const player = this.data;
    if (player.state !== 'riding' || player.attack !== null) return;

    let type: AttackType | null = null;
    let side: AttackSide = 'right';

    if (input.kick) {
      type = 'kick';
      side = this.chooseKickSide(state, input);
    } else if (input.attackLeft) {
      side = 'left';
      type = player.weapon !== 'none' ? 'weapon' : 'punch';
    } else if (input.attackRight) {
      side = 'right';
      type = player.weapon !== 'none' ? 'weapon' : 'punch';
    }

    if (!type) return;

    const duration =
      type === 'weapon'
        ? WEAPON_STATS[player.weapon].duration
        : type === 'kick'
        ? 0.34
        : 0.25;

    player.attack = {
      type,
      side,
      timer: 0,
      duration,
      hitApplied: false,
    };
    player.state = 'attacking';

    if (type === 'weapon') {
      emitSound(state, 'weapon-swing', 0.88);
    } else if (type === 'kick') {
      emitSound(state, 'kick', 0.65);
    } else {
      emitSound(state, 'punch', 0.65);
    }
  }

  private updateGearAndRpm(
    state: RaceState,
    effectiveMaxSpeed: number,
    accelerating: boolean,
    dt: number
  ): void {
    const player = this.data;
    const safeMax = Math.max(1, effectiveMaxSpeed);
    const ratio = clamp(player.speed / safeMax, 0, 1.35);

    let targetGear = 1;
    for (let g = 1; g <= 5; g++) {
      if (ratio >= GEAR_THRESHOLDS[g - 1]) {
        targetGear = g;
      }
    }

    if (targetGear !== player.gear) {
      const upshift = targetGear > player.gear;
      player.gear = targetGear;
      if (upshift && accelerating && player.speed > safeMax * 0.14) {
        emitSound(state, 'gear-shift', 0.65 + targetGear * 0.06);
      }
    }

    const gMin = GEAR_THRESHOLDS[player.gear - 1];
    const gMax = GEAR_THRESHOLDS[player.gear];
    const gearFrac = clamp((ratio - gMin) / Math.max(0.08, gMax - gMin), 0, 1);
    const targetRpm = accelerating ? 0.24 + gearFrac * 0.74 : 0.16 + gearFrac * 0.62;
    player.rpm = clamp(expLerp(player.rpm, targetRpm, 10, dt), 0.12, 1.0);
  }

  private updateCrashOrRemount(
    state: RaceState,
    road: Road,
    particles: ParticleSystem,
    dt: number
  ): void {
    const racer = this.data;
    const groundY = getGroundY(road, racer.z);

    if (racer.state === 'crashing') {
      racer.stateTimer -= dt;
      racer.speed *= Math.exp(-2.9 * dt);
      if (racer.speed < 80) racer.speed = 0;

      racer.rpm = clamp(expLerp(racer.rpm, 0.12, 8, dt), 0.12, 1.0);
      racer.gear = 1;

      racer.z = clamp(racer.z + racer.speed * dt, 0, state.trackLength - 20);
      racer.x = expLerp(racer.x, racer.crashX, 2.2, dt);
      racer.lean = expLerp(racer.lean, Math.sin(racer.stateTimer * 18) * 1.15, 12, dt);

      if (racer.y > groundY || racer.vy > 0) {
        racer.vy -= GRAVITY * dt;
        racer.y += racer.vy * dt;
        if (racer.y <= groundY) {
          racer.y = groundY;
          if (Math.abs(racer.vy) > 220) {
            racer.vy = Math.abs(racer.vy) * 0.28;
            particles.spawn(state, racer.x, racer.y + 15, racer.z, 'dust', 4, '#c7b299');
          } else {
            racer.vy = 0;
          }
        }
      } else {
        racer.y = groundY;
      }

      this.crashParticleAccum += dt;
      if (racer.speed > 200 && this.crashParticleAccum > 0.05) {
        this.crashParticleAccum = 0;
        particles.spawn(state, racer.x, racer.y + 12, racer.z, 'spark', 2, '#ffba08');
        particles.spawn(state, racer.x, racer.y + 8, racer.z, 'smoke', 1, '#aaaaaa');
      }

      if (racer.stateTimer <= 0) {
        racer.state = 'running-to-bike';
        racer.stateTimer = 0.85;
        if (Math.abs(racer.crashZ - racer.z) < 90) {
          racer.crashZ = clamp(racer.z + 180, 0, state.trackLength - 40);
        }
        racer.speed = 0;
        racer.vy = 0;
        racer.lean = 0;
      }
      return;
    }

    if (racer.state === 'running-to-bike') {
      racer.stateTimer -= dt;
      racer.rpm = clamp(expLerp(racer.rpm, 0.12, 10, dt), 0.12, 1.0);
      racer.gear = 1;

      racer.x = expLerp(racer.x, racer.crashX, 4.5, dt);
      racer.z = expLerp(racer.z, racer.crashZ, 4.5, dt);
      racer.y = getGroundY(road, racer.z);
      racer.lean = Math.sin(racer.stateTimer * 16) * 0.16;

      if (Math.random() < dt * 8) {
        particles.spawn(state, racer.x, racer.y + 6, racer.z, 'dust', 1, '#ccb79d');
      }

      if (racer.stateTimer <= 0) {
        racer.state = 'riding';
        racer.x = clamp(racer.crashX, -MAX_OFFROAD_X + 0.15, MAX_OFFROAD_X - 0.15);
        racer.z = racer.crashZ;
        racer.y = getGroundY(road, racer.z);
        racer.vy = 0;
        racer.lean = 0;
        racer.invulnTimer = 2.0;
        racer.speed = racer.maxSpeed * 0.22;
        racer.gear = 1;
      }
    }
  }

  public update(
    state: RaceState,
    road: Road,
    particles: ParticleSystem,
    input: InputState,
    dt: number
  ): void {
    const player = this.data;
    const segLen = road.segmentLength;

    this.nitroSoundCooldown = Math.max(0, this.nitroSoundCooldown - dt);
    this.oilSlipCooldown = Math.max(0, this.oilSlipCooldown - dt);
    player.invulnTimer = Math.max(0, player.invulnTimer - dt);

    // Countdown revving in place
    if (state.countdown > 0) {
      player.speed = 0;
      player.gear = 1;
      player.y = getGroundY(road, player.z);
      player.vy = 0;
      const revTarget = input.up ? 0.92 : 0.18;
      player.rpm = expLerp(player.rpm, revTarget, 8, dt);
      const steerBias = ((input.right ? 1 : 0) - (input.left ? 1 : 0)) * 0.22;
      player.lean = expLerp(player.lean, steerBias, 10, dt);
      state.speedLinesAlpha = expLerp(state.speedLinesAlpha, 0, 8, dt);
      state.fovZoom = expLerp(state.fovZoom, 0, 8, dt);
      state.offroadBump = expLerp(state.offroadBump, 0, 10, dt);
      return;
    }

    // Busted coast-down
    if (player.state === 'busted') {
      player.speed *= Math.exp(-4.0 * dt);
      if (player.speed < 60) player.speed = 0;
      player.rpm = clamp(expLerp(player.rpm, 0.12, 8, dt), 0.12, 1.0);
      player.gear = 1;
      player.z = clamp(player.z + player.speed * dt, 0, state.trackLength);
      player.y = getGroundY(road, player.z);
      player.lean *= Math.exp(-8 * dt);
      state.speedLinesAlpha = expLerp(state.speedLinesAlpha, 0, 6, dt);
      state.fovZoom = expLerp(state.fovZoom, 0, 8, dt);
      state.offroadBump = expLerp(state.offroadBump, 0, 10, dt);
      return;
    }

    // Finished coast-down
    if (player.state === 'finished') {
      player.speed *= Math.exp(-1.3 * dt);
      if (player.speed < 60) player.speed = 0;
      this.updateGearAndRpm(state, player.maxSpeed, false, dt);
      player.rpm = clamp(expLerp(player.rpm, 0.12, 3.5, dt), 0.12, 1.0);
      if (player.speed < player.maxSpeed * 0.12) player.gear = 1;
      player.z = Math.min(state.trackLength + segLen * 2, player.z + player.speed * dt);
      const curSeg = road.findSegment(player.z);
      const sr = clamp(player.speed / Math.max(1, player.maxSpeed), 0, 1);
      player.x = clamp(player.x - curSeg.curve * sr * sr * dt * 0.35, -0.7, 0.7);
      player.y = getGroundY(road, player.z);
      player.lean *= Math.exp(-6 * dt);
      state.speedLinesAlpha = expLerp(state.speedLinesAlpha, 0, 5, dt);
      state.fovZoom = expLerp(state.fovZoom, 0, 6, dt);
      state.offroadBump = expLerp(state.offroadBump, 0, 10, dt);
      return;
    }

    // Crash / tumble / running-to-bike
    if (player.state === 'crashing' || player.state === 'running-to-bike') {
      this.updateCrashOrRemount(state, road, particles, dt);
      state.speedLinesAlpha = expLerp(state.speedLinesAlpha, 0, 8, dt);
      state.fovZoom = expLerp(state.fovZoom, 0, 8, dt);
      state.offroadBump = expLerp(state.offroadBump, 0, 10, dt);
      return;
    }

    // Trigger directional melee attacks (resolution handled in Rival.resolveCombat)
    this.handleCombatInitiation(state, input);

    const prevSeg = road.findSegment(player.z);
    const prevSlope = (prevSeg.p2.world.y - prevSeg.p1.world.y) / segLen;
    const prevGroundY = getGroundY(road, player.z);
    const wasAirborne = player.y > prevGroundY + 8;

    // Nitro boost & smooth FOV zoom
    const isNitroActive =
      input.nitro && player.nitro > 0 && player.speed > player.maxSpeed * 0.08;
    if (isNitroActive) {
      player.nitro = Math.max(0, player.nitro - this.nitroDrainPerSec * dt);
      if (this.nitroSoundCooldown <= 0) {
        emitSound(state, 'nitro', 0.9);
        this.nitroSoundCooldown = 0.42;
      }
      this.nitroParticleAccum += dt;
      if (this.nitroParticleAccum > 0.025) {
        this.nitroParticleAccum = 0;
        particles.spawn(state, player.x, player.y + 24, player.z - 28, 'spark', 2, '#ff6b35');
        particles.spawn(state, player.x, player.y + 18, player.z - 36, 'smoke', 1, '#ffd166');
      }
      state.fovZoom = expLerp(state.fovZoom, 1.0, 6.5, dt);
      state.chaosLevel = Math.min(100, state.chaosLevel + 3.2 * dt);
    } else {
      if (Math.abs(player.x) <= ON_ROAD_LIMIT && player.speed > player.maxSpeed * 0.55) {
        player.nitro = Math.min(100, player.nitro + this.nitroRegenPerSec * dt);
      }
      state.fovZoom = expLerp(state.fovZoom, 0.0, 5.2, dt);
    }

    const offRoad = Math.abs(player.x) > ON_ROAD_LIMIT;
    const gearTorque = GEAR_TORQUE[clamp(player.gear - 1, 0, 4)];
    const baseMax = player.maxSpeed * (isNitroActive ? NITRO_SPEED_MULT : 1);
    const surfaceMax = offRoad ? baseMax * 0.6 : baseMax;

    // Throttle / braking / coasting
    if (input.up || isNitroActive) {
      const accelForce = player.accel * gearTorque * (isNitroActive ? NITRO_ACCEL_MULT : 1);
      player.speed += accelForce * dt;
    } else if (input.down) {
      player.speed -= player.accel * 2.35 * dt;
    } else {
      player.speed -= (player.maxSpeed * 0.22 + player.speed * 0.18) * dt;
    }

    // Off-road drag slows smoothly toward surfaceMax
    if (offRoad && player.speed > surfaceMax) {
      player.speed = expLerp(player.speed, surfaceMax, 3.4, dt);
    }

    // Hill slope gravity
    player.speed -= prevSlope * 3800 * dt;

    // Soft cap at top speed (allowing minor downhill overspeed)
    const hardCap = baseMax * 1.12;
    if (player.speed > surfaceMax && !offRoad) {
      player.speed = expLerp(player.speed, surfaceMax, 2.4, dt);
    }
    player.speed = clamp(player.speed, 0, hardCap);

    const speedRatio = clamp(player.speed / Math.max(1, player.maxSpeed), 0, 1.35);

    // Sustained extreme speeding slowly builds police chaos heat
    if (speedRatio > 0.9) {
      state.chaosLevel = Math.min(100, state.chaosLevel + 1.8 * dt);
    }

    // Steering & lean physics
    const steerDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const steerAuthority = wasAirborne ? 0.45 : 1.0;
    const lowSpeedScale = 0.25 + 0.75 * Math.min(1, speedRatio * 1.8);
    const steerRate = player.handling * steerAuthority * lowSpeedScale * 0.96;

    player.x += steerDir * steerRate * dt;

    // Centrifugal curve drift
    const centrifugal = wasAirborne ? 0.18 : 0.62;
    player.x -= prevSeg.curve * speedRatio * speedRatio * dt * centrifugal;
    player.x = clamp(player.x, -MAX_OFFROAD_X, MAX_OFFROAD_X);

    const targetLean = clamp(
      steerDir * 0.92 - prevSeg.curve * speedRatio * 0.08,
      -1.05,
      1.05
    );
    player.lean = expLerp(player.lean, targetLean, 11, dt);

    // Advance longitudinal z
    player.z += player.speed * dt;
    const newGroundY = getGroundY(road, player.z);
    const curSeg = road.findSegment(player.z);
    const nextSlope = (curSeg.p2.world.y - curSeg.p1.world.y) / segLen;

    // Airborne / crest launch / landing
    if (wasAirborne || player.y > newGroundY + 4) {
      player.vy -= GRAVITY * dt;
      player.y += player.vy * dt;
      if (player.y <= newGroundY) {
        const impactVy = player.vy;
        player.y = newGroundY;
        player.vy = 0;
        if (impactVy < -520) {
          state.cameraShake = Math.min(
            12,
            Math.max(state.cameraShake, Math.min(5.5, Math.abs(impactVy) / 260))
          );
          particles.spawn(state, player.x, player.y + 10, player.z, 'dust', 7, '#d1bc9d');
        }
      }
    } else {
      const slopeDrop = prevSlope - nextSlope;
      if (slopeDrop > 0.16 && speedRatio > 0.72) {
        player.vy = Math.min(1450, slopeDrop * player.speed * 0.24);
        player.y = newGroundY + 6;
      } else {
        player.y = newGroundY;
        player.vy = 0;
      }
    }

    // Off-road bump camera vibration & dust kickup
    if (offRoad && !wasAirborne && player.speed > 900) {
      const bumpTarget = clamp(speedRatio * 0.95, 0.18, 1.0);
      state.offroadBump = expLerp(state.offroadBump, bumpTarget, 12, dt);
      this.dustSpawnAccum += dt;
      if (this.dustSpawnAccum > 0.055) {
        this.dustSpawnAccum = 0;
        particles.spawn(state, player.x, player.y + 6, player.z - 20, 'dust', 2, '#c8a97e');
      }
    } else {
      state.offroadBump = expLerp(state.offroadBump, 0, 12, dt);
    }

    // Update 5-speed gear & RPM
    this.updateGearAndRpm(state, surfaceMax, input.up || isNitroActive, dt);

    // Speed lines alpha
    const targetLines = isNitroActive
      ? 0.95
      : speedRatio > 0.76
      ? clamp((speedRatio - 0.76) * 2.3, 0, 0.68)
      : 0;
    state.speedLinesAlpha = expLerp(state.speedLinesAlpha, targetLines, 8, dt);

    // Passive stamina recovery while riding cleanly
    if (player.state === 'riding') {
      player.stamina = Math.min(player.maxStamina, player.stamina + 2.4 * dt);
    }

    // Road props collision (ramp, oil slick, solid roadside props)
    const heightAboveGround = player.y - newGroundY;
    const props = curSeg.props;
    for (let i = 0; i < props.length; i++) {
      const prop = props[i];
      if (prop.type === 'crowd') continue;

      const halfW = getPropHalfWidth(prop);
      if (Math.abs(player.x - prop.offset) > halfW + 0.11) continue;

      if (prop.type === 'ramp') {
        if (heightAboveGround < 35 && player.speed > player.maxSpeed * 0.28) {
          const launchVy = 940 + speedRatio * 960;
          if (player.vy < launchVy * 0.8) {
            player.vy = launchVy;
            player.y = newGroundY + 12;
            particles.spawn(state, player.x, newGroundY + 14, player.z, 'spark', 6, '#ffe066');
            particles.addFloatingText(state, 'AIR TIME!', 0.5, 0.36, '#ffe066', 1.15);
            state.cameraShake = Math.max(state.cameraShake, 2.5);
          }
        }
        continue;
      }

      if (prop.type === 'oil') {
        if (
          heightAboveGround < 25 &&
          this.oilSlipCooldown <= 0 &&
          Math.abs(player.z - this.lastOilSlipZ) > segLen * 1.5 &&
          player.invulnTimer <= 0
        ) {
          this.oilSlipCooldown = 0.65;
          this.lastOilSlipZ = player.z;
          emitSound(state, 'oil-slip', 0.85);
          const slipDir = Math.random() < 0.5 ? -1 : 1;
          player.x = clamp(player.x + slipDir * 0.28, -MAX_OFFROAD_X, MAX_OFFROAD_X);
          player.lean = slipDir * 1.05;
          player.speed *= 0.8;
          state.cameraShake = Math.max(state.cameraShake, 4.8);
          particles.spawn(state, player.x, newGroundY + 8, player.z, 'smoke', 8, '#2b2d42');
          particles.addFloatingText(state, 'OIL SLICK!', 0.5, 0.42, '#a5d8ff', 1.1);
        }
        continue;
      }

      const clearance =
        prop.type === 'rock' || prop.type === 'sign' || prop.type === 'cactus' ? 140 : 280;
      if (heightAboveGround < clearance && player.invulnTimer <= 0) {
        const label =
          prop.type === 'palm'
            ? 'PALM CRASH!'
            : prop.type === 'pine'
            ? 'TREE CRASH!'
            : prop.type === 'rock'
            ? 'ROCK SLAM!'
            : prop.type === 'billboard'
            ? 'BILLBOARD!'
            : prop.type === 'lamp'
            ? 'POLE HIT!'
            : prop.type === 'cactus'
            ? 'CACTUS!'
            : 'SIGN HIT!';
        this.triggerCrash(state, particles, label);
        return;
      }
    }

    // Keep unused import check clean (ROAD_WIDTH available if world conversions ever needed)
    void ROAD_WIDTH;
  }
}
