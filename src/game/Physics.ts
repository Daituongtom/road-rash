import { ROAD_WIDTH, SEGMENT_LENGTH } from '../config';
import {
  FloatingText,
  InputState,
  Particle,
  RaceState,
  Racer,
  RoadProp,
  RoadSegment,
  SoundEvent,
} from '../types';
import { findSegment } from './RoadTrack';

const MAX_OFFROAD_X = 2.35;
const ON_ROAD_LIMIT = 1.0;
const GRAVITY = 2600;
const GEAR_THRESHOLDS = [0, 0.22, 0.44, 0.66, 0.85, 1.38];
const GEAR_TORQUE = [1.35, 1.22, 1.08, 0.96, 0.86];
const MAX_PARTICLES = 180;
const MAX_FLOATING_TEXTS = 18;

const NITRO_DRAIN_PER_SEC = 28;
const NITRO_REGEN_PER_SEC = 3.8;
const NITRO_SPEED_MULT = 1.28;
const NITRO_ACCEL_MULT = 1.85;

// Track per-state subtle cooldowns without polluting RaceState type
let nitroSoundCooldown = 0;
let lastOilSlipZ = -1;
let oilSlipCooldown = 0;
let dustSpawnAccum = 0;
let nitroParticleAccum = 0;
let crashParticleAccum = 0;
let playerArmorRating = 100;

export function setPlayerArmorRating(armor: number): void {
  playerArmorRating = Math.max(80, armor);
}

export function resetPhysicsTransientState(): void {
  nitroSoundCooldown = 0;
  lastOilSlipZ = -1;
  oilSlipCooldown = 0;
  dustSpawnAccum = 0;
  nitroParticleAccum = 0;
  crashParticleAccum = 0;
}

export function getPlayerDamageMultiplier(): number {
  // Base Shuriken armor=100 => 1.0x, Diablo 1000 + Lv3 (240) => ~0.42x damage
  return clamp(100 / playerArmorRating, 0.4, 1.0);
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export function emitSound(
  state: RaceState,
  type: SoundEvent['type'],
  intensity?: number
): void {
  if (state.soundQueue.length < 32) {
    state.soundQueue.push(intensity !== undefined ? { type, intensity } : { type });
  }
}

export function setBanner(
  state: RaceState,
  text: string,
  color: string,
  duration = 1.6
): void {
  state.bannerText = text;
  state.bannerColor = color;
  state.bannerTimer = duration;
}

export function getGroundY(
  segments: RoadSegment[],
  segmentLength: number,
  z: number
): number {
  if (segments.length === 0) return 0;
  const seg = findSegment(segments, segmentLength, z);
  const segStartZ = seg.index * segmentLength;
  const t = clamp((z - segStartZ) / segmentLength, 0, 1);
  return seg.p1.world.y + (seg.p2.world.y - seg.p1.world.y) * t;
}

export function getRoadSlope(
  segments: RoadSegment[],
  segmentLength: number,
  z: number
): number {
  if (segments.length === 0) return 0;
  const seg = findSegment(segments, segmentLength, z);
  return (seg.p2.world.y - seg.p1.world.y) / segmentLength;
}

export function spawnParticles(
  state: RaceState,
  x: number,
  y: number,
  z: number,
  kind: Particle['kind'],
  count: number,
  color: string
): void {
  for (let i = 0; i < count; i++) {
    if (state.particles.length >= MAX_PARTICLES) {
      state.particles.shift();
    }
    const spread = kind === 'spark' ? 1.8 : kind === 'hit' ? 1.4 : 0.9;
    const vx = (Math.random() - 0.5) * spread * 2;
    const vy =
      kind === 'spark'
        ? 180 + Math.random() * 420
        : kind === 'hit'
        ? 120 + Math.random() * 340
        : kind === 'smoke'
        ? 80 + Math.random() * 190
        : 40 + Math.random() * 140;
    const vz = (Math.random() - 0.5) * 450;
    const maxLife =
      kind === 'spark'
        ? 0.25 + Math.random() * 0.25
        : kind === 'hit'
        ? 0.2 + Math.random() * 0.18
        : kind === 'smoke'
        ? 0.4 + Math.random() * 0.35
        : 0.28 + Math.random() * 0.25;
    const size =
      kind === 'spark'
        ? 3 + Math.random() * 3
        : kind === 'hit'
        ? 6 + Math.random() * 5
        : kind === 'smoke'
        ? 10 + Math.random() * 10
        : 6 + Math.random() * 7;

    state.particles.push({
      x: x + (Math.random() - 0.5) * 0.08,
      y: y + Math.random() * 20,
      z: z + (Math.random() - 0.5) * 20,
      vx,
      vy,
      vz,
      color,
      size,
      life: maxLife,
      maxLife,
      kind,
    });
  }
}

export function addFloatingText(
  state: RaceState,
  text: string,
  screenX: number,
  screenY: number,
  color: string,
  scale = 1
): void {
  if (state.floatingTexts.length >= MAX_FLOATING_TEXTS) {
    state.floatingTexts.shift();
  }
  const entry: FloatingText = {
    text,
    screenX,
    screenY,
    color,
    life: 1.05,
    maxLife: 1.05,
    scale,
  };
  state.floatingTexts.push(entry);
}

export function triggerCrash(
  state: RaceState,
  racer: Racer,
  reason = 'WIPEOUT!'
): void {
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
  racer.stateTimer = racer.isPlayer ? 1.25 : 1.4;
  racer.attack = null;
  racer.windupTimer = 0;

  // Store bike rest spot slightly off the exact impact point
  racer.crashX = clamp(racer.x + (racer.x >= 0 ? 0.14 : -0.14), -MAX_OFFROAD_X + 0.2, MAX_OFFROAD_X - 0.2);
  racer.crashZ = clamp(racer.z + Math.min(racer.speed * 0.08, 360), 0, state.trackLength - 50);

  // Impact velocity kick
  racer.speed = Math.max(racer.speed * 0.55, 800);
  racer.vy = Math.max(racer.vy, 320);

  const isSevere = /CAR|TRAFFIC|TRUCK|VAN|SEDAN|PICKUP|SPORTS|TREE|PALM|PINE|ROCK|LAMP|BILLBOARD|SIGN/i.test(reason);
  const rawBikeDamage = isSevere ? 18 : reason === 'KO!' ? 24 : 12;
  const rawStaminaDamage = isSevere ? 18 : reason === 'KO!' ? 26 : 12;
  const dmgMult = racer.isPlayer ? getPlayerDamageMultiplier() : 1.0;

  racer.bikeHp = Math.max(0, racer.bikeHp - rawBikeDamage);
  racer.stamina = Math.max(0, racer.stamina - rawStaminaDamage * dmgMult);

  spawnParticles(state, racer.x, racer.y + 45, racer.z, 'spark', 16, '#ffd166');
  spawnParticles(state, racer.x, racer.y + 20, racer.z, 'dust', 10, '#d7c4a5');

  if (racer.isPlayer) {
    state.cameraShake = Math.min(14, Math.max(state.cameraShake, isSevere ? 11 : 7.5));
    emitSound(state, 'crash', isSevere ? 1.0 : 0.75);
    if (isSevere) {
      setBanner(state, reason, '#ff4d4d', 1.1);
    } else {
      addFloatingText(state, reason, 0.5, 0.42, '#ff4d4d', 1.25);
    }
  } else if (Math.abs(racer.z - state.player.z) < 1600) {
    emitSound(state, 'crash', 0.45);
  }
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

function updateGearAndRpm(
  state: RaceState,
  racer: Racer,
  effectiveMaxSpeed: number,
  accelerating: boolean,
  dt: number
): void {
  const safeMax = Math.max(1, effectiveMaxSpeed);
  const ratio = clamp(racer.speed / safeMax, 0, 1.35);

  let targetGear = 1;
  for (let g = 1; g <= 5; g++) {
    if (ratio >= GEAR_THRESHOLDS[g - 1]) {
      targetGear = g;
    }
  }

  if (targetGear !== racer.gear) {
    const upshift = targetGear > racer.gear;
    racer.gear = targetGear;
    if (racer.isPlayer && upshift && accelerating && racer.speed > safeMax * 0.14) {
      emitSound(state, 'gear-shift', 0.65 + targetGear * 0.06);
    }
  }

  const gMin = GEAR_THRESHOLDS[racer.gear - 1];
  const gMax = GEAR_THRESHOLDS[racer.gear];
  const gearFrac = clamp((ratio - gMin) / Math.max(0.08, gMax - gMin), 0, 1);
  const targetRpm = accelerating
    ? 0.24 + gearFrac * 0.74
    : 0.16 + gearFrac * 0.62;
  racer.rpm += (targetRpm - racer.rpm) * Math.min(1, dt * 10);
  racer.rpm = clamp(racer.rpm, 0.12, 1.0);
}

function updateCrashOrRemount(
  state: RaceState,
  racer: Racer,
  dt: number
): void {
  const segLen = state.segmentLength || SEGMENT_LENGTH;
  const groundY = getGroundY(state.segments, segLen, racer.z);

  if (racer.state === 'crashing') {
    racer.stateTimer -= dt;
    racer.speed *= Math.max(0, 1 - 2.9 * dt);
    if (racer.speed < 80) racer.speed = 0;
    racer.rpm += (0.12 - racer.rpm) * Math.min(1, dt * 8);
    racer.rpm = clamp(racer.rpm, 0.12, 1.0);
    racer.gear = 1;

    racer.z = clamp(racer.z + racer.speed * dt, 0, state.trackLength - 20);
    racer.x += (racer.crashX - racer.x) * Math.min(1, dt * 2.2);
    racer.lean += (Math.sin(racer.stateTimer * 18) * 1.15 - racer.lean) * Math.min(1, dt * 12);

    // Tumble vertical arc
    if (racer.y > groundY || racer.vy > 0) {
      racer.vy -= GRAVITY * dt;
      racer.y += racer.vy * dt;
      if (racer.y <= groundY) {
        racer.y = groundY;
        if (Math.abs(racer.vy) > 220) {
          racer.vy = Math.abs(racer.vy) * 0.28;
          spawnParticles(state, racer.x, racer.y + 15, racer.z, 'dust', 4, '#c7b299');
        } else {
          racer.vy = 0;
        }
      }
    } else {
      racer.y = groundY;
    }

    crashParticleAccum += dt;
    if (racer.speed > 200 && crashParticleAccum > 0.05) {
      crashParticleAccum = 0;
      spawnParticles(state, racer.x, racer.y + 12, racer.z, 'spark', 2, '#ffba08');
      spawnParticles(state, racer.x, racer.y + 8, racer.z, 'smoke', 1, '#aaaaaa');
    }

    if (racer.stateTimer <= 0) {
      // Transition to running back to the bike
      racer.state = 'running-to-bike';
      racer.stateTimer = racer.isPlayer ? 0.85 : 1.0;
      // Place bike slightly ahead if rider fell short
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
    racer.rpm += (0.12 - racer.rpm) * Math.min(1, dt * 10);
    racer.rpm = clamp(racer.rpm, 0.12, 1.0);
    racer.gear = 1;
    const lerpRate = Math.min(1, dt * 4.5);
    racer.x += (racer.crashX - racer.x) * lerpRate;
    racer.z += (racer.crashZ - racer.z) * lerpRate;
    racer.y = getGroundY(state.segments, segLen, racer.z);
    racer.lean = Math.sin(racer.stateTimer * 16) * 0.16;

    if (Math.random() < dt * 8) {
      spawnParticles(state, racer.x, racer.y + 6, racer.z, 'dust', 1, '#ccb79d');
    }

    if (racer.stateTimer <= 0) {
      racer.state = 'riding';
      racer.x = clamp(racer.crashX, -MAX_OFFROAD_X + 0.15, MAX_OFFROAD_X - 0.15);
      racer.z = racer.crashZ;
      racer.y = getGroundY(state.segments, segLen, racer.z);
      racer.vy = 0;
      racer.lean = 0;
      racer.invulnTimer = 2.0;
      // Rolling remount so player immediately gets back in the fight
      racer.speed = racer.maxSpeed * 0.22;
      racer.gear = 1;
    }
  }
}

export function updatePlayerPhysics(
  state: RaceState,
  input: InputState,
  dt: number
): void {
  const player = state.player;
  const segLen = state.segmentLength || SEGMENT_LENGTH;
  const segments = state.segments;

  // Decay cooldowns
  nitroSoundCooldown = Math.max(0, nitroSoundCooldown - dt);
  oilSlipCooldown = Math.max(0, oilSlipCooldown - dt);
  player.invulnTimer = Math.max(0, player.invulnTimer - dt);

  // During countdown, allow revving in place with smoke/RPM!
  if (state.countdown > 0) {
    player.speed = 0;
    player.y = getGroundY(segments, segLen, player.z);
    player.vy = 0;
    const revTarget = input.up ? 0.92 : 0.18;
    player.rpm += (revTarget - player.rpm) * Math.min(1, dt * 8);
    player.lean += (((input.right ? 1 : 0) - (input.left ? 1 : 0)) * 0.22 - player.lean) * Math.min(1, dt * 10);
    state.speedLinesAlpha = Math.max(0, state.speedLinesAlpha - dt * 3);
    return;
  }

  // Handle finished or busted coasting
  if (player.state === 'busted') {
    player.speed *= Math.max(0, 1 - 4.0 * dt);
    if (player.speed < 60) player.speed = 0;
    player.rpm += (0.12 - player.rpm) * Math.min(1, dt * 8);
    player.rpm = clamp(player.rpm, 0.12, 1.0);
    player.gear = 1;
    player.z = clamp(player.z + player.speed * dt, 0, state.trackLength);
    player.y = getGroundY(segments, segLen, player.z);
    player.lean *= Math.max(0, 1 - 8 * dt);
    state.speedLinesAlpha = Math.max(0, state.speedLinesAlpha - dt * 3);
    return;
  }

  if (player.state === 'finished') {
    player.speed *= Math.max(0, 1 - 1.3 * dt);
    if (player.speed < 60) player.speed = 0;
    updateGearAndRpm(state, player, player.maxSpeed, false, dt);
    player.rpm += (0.12 - player.rpm) * Math.min(1, dt * 3.5);
    player.rpm = clamp(player.rpm, 0.12, 1.0);
    if (player.speed < player.maxSpeed * 0.12) player.gear = 1;
    player.z = Math.min(state.trackLength + segLen * 2, player.z + player.speed * dt);
    const curSeg = findSegment(segments, segLen, player.z);
    const speedRatio = clamp(player.speed / Math.max(1, player.maxSpeed), 0, 1);
    player.x -= curSeg.curve * speedRatio * speedRatio * dt * 0.35;
    player.x = clamp(player.x, -0.7, 0.7);
    player.y = getGroundY(segments, segLen, player.z);
    player.lean *= Math.max(0, 1 - 6 * dt);
    state.speedLinesAlpha = Math.max(0, state.speedLinesAlpha - dt * 2.5);
    return;
  }

  // Handle crash / tumble / running back to bike
  if (player.state === 'crashing' || player.state === 'running-to-bike') {
    updateCrashOrRemount(state, player, dt);
    state.speedLinesAlpha = Math.max(0, state.speedLinesAlpha - dt * 4);
    return;
  }

  const prevSeg = findSegment(segments, segLen, player.z);
  const prevSlope = (prevSeg.p2.world.y - prevSeg.p1.world.y) / segLen;
  const prevGroundY = getGroundY(segments, segLen, player.z);
  const wasAirborne = player.y > prevGroundY + 8;

  // Nitro boost logic
  const isNitroActive = input.nitro && player.nitro > 0 && player.speed > player.maxSpeed * 0.1;
  if (isNitroActive) {
    player.nitro = Math.max(0, player.nitro - NITRO_DRAIN_PER_SEC * dt);
    if (nitroSoundCooldown <= 0) {
      emitSound(state, 'nitro', 0.85);
      nitroSoundCooldown = 0.45;
    }
    nitroParticleAccum += dt;
    if (nitroParticleAccum > 0.025) {
      nitroParticleAccum = 0;
      spawnParticles(state, player.x, player.y + 24, player.z - 28, 'spark', 2, '#ff6b35');
      spawnParticles(state, player.x, player.y + 18, player.z - 36, 'smoke', 1, '#ffd166');
    }
  } else if (Math.abs(player.x) <= ON_ROAD_LIMIT && player.speed > player.maxSpeed * 0.55) {
    player.nitro = Math.min(100, player.nitro + (NITRO_REGEN_PER_SEC + 0.7) * dt);
  }

  const offRoad = Math.abs(player.x) > ON_ROAD_LIMIT;
  const gearTorque = GEAR_TORQUE[clamp(player.gear - 1, 0, 4)];
  const baseMax = player.maxSpeed * (isNitroActive ? NITRO_SPEED_MULT : 1);
  const surfaceMax = offRoad ? baseMax * 0.6 : baseMax;

  // Acceleration / braking / coasting
  if (input.up || isNitroActive) {
    const accelForce = player.accel * gearTorque * (isNitroActive ? NITRO_ACCEL_MULT : 1);
    player.speed += accelForce * dt;
  } else if (input.down) {
    player.speed -= player.accel * 2.35 * dt;
  } else {
    // Rolling & aerodynamic drag
    player.speed -= (player.maxSpeed * 0.22 + player.speed * 0.18) * dt;
  }

  // Off-road drag slows player smoothly toward surfaceMax
  if (offRoad && player.speed > surfaceMax) {
    player.speed -= (player.speed - surfaceMax) * Math.min(1, dt * 3.4);
  }

  // Hill slope gravity effect (slower uphill, faster downhill)
  player.speed -= prevSlope * 3800 * dt;

  // Soft cap at effective max speed (allows slight downhill overspeed)
  const hardCap = baseMax * 1.12;
  if (player.speed > surfaceMax && !offRoad) {
    player.speed += (surfaceMax - player.speed) * Math.min(1, dt * 2.4);
  }
  player.speed = clamp(player.speed, 0, hardCap);

  // Speed ratio used for steering, centrifugal drift, speed lines
  const speedRatio = clamp(player.speed / Math.max(1, player.maxSpeed), 0, 1.35);

  // Steering input & lean feel
  const steerDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const steerAuthority = wasAirborne ? 0.45 : 1.0;
  const lowSpeedScale = 0.25 + 0.75 * Math.min(1, speedRatio * 1.8);
  const steerRate = player.handling * steerAuthority * lowSpeedScale * 0.96;

  player.x += steerDir * steerRate * dt;

  // Centrifugal force on road curves (reduced while airborne)
  const centrifugal = wasAirborne ? 0.18 : 0.62;
  player.x -= prevSeg.curve * speedRatio * speedRatio * dt * centrifugal;

  // Clamp lateral road boundary (allow slight shoulder ride)
  player.x = clamp(player.x, -MAX_OFFROAD_X, MAX_OFFROAD_X);

  // Smooth motorcycle leaning visual
  const targetLean = clamp(
    steerDir * 0.92 - prevSeg.curve * speedRatio * 0.08,
    -1.05,
    1.05
  );
  player.lean += (targetLean - player.lean) * Math.min(1, dt * 11);

  // Advance longitudinal position
  player.z += player.speed * dt;
  const newGroundY = getGroundY(segments, segLen, player.z);
  const curSeg = findSegment(segments, segLen, player.z);
  const nextSlope = (curSeg.p2.world.y - curSeg.p1.world.y) / segLen;

  // Airborne & hill crest / landing physics
  if (wasAirborne || player.y > newGroundY + 4) {
    player.vy -= GRAVITY * dt;
    player.y += player.vy * dt;

    if (player.y <= newGroundY) {
      const impactVy = player.vy;
      player.y = newGroundY;
      player.vy = 0;
      if (impactVy < -520) {
        state.cameraShake = Math.min(12, Math.max(state.cameraShake, Math.min(5.5, Math.abs(impactVy) / 260)));
        spawnParticles(state, player.x, player.y + 10, player.z, 'dust', 7, '#d1bc9d');
      }
    }
  } else {
    // Check steep hill crest launch
    const slopeDrop = prevSlope - nextSlope;
    if (slopeDrop > 0.16 && speedRatio > 0.72) {
      player.vy = Math.min(1450, slopeDrop * player.speed * 0.24);
      player.y = newGroundY + 6;
    } else {
      player.y = newGroundY;
      player.vy = 0;
    }
  }

  // Off-road dust kickup & subtle vibration
  if (offRoad && !wasAirborne && player.speed > 1200) {
    dustSpawnAccum += dt;
    if (dustSpawnAccum > 0.055) {
      dustSpawnAccum = 0;
      spawnParticles(state, player.x, player.y + 6, player.z - 20, 'dust', 2, '#c8a97e');
    }
    state.cameraShake = Math.max(state.cameraShake, 1.1 * Math.min(1, speedRatio));
  }

  // Update gear & RPM
  updateGearAndRpm(state, player, surfaceMax, input.up || isNitroActive, dt);

  // Speed lines alpha (subtle above 78%, dramatic during nitro!)
  const targetLines = isNitroActive
    ? 0.92
    : speedRatio > 0.76
    ? clamp((speedRatio - 0.76) * 2.2, 0, 0.65)
    : 0;
  state.speedLinesAlpha += (targetLines - state.speedLinesAlpha) * Math.min(1, dt * 8);

  // Subtle nitro stamina boost recovery & passive stamina regen while riding cleanly
  if (player.state === 'riding') {
    player.stamina = Math.min(player.maxStamina, player.stamina + 2.2 * dt);
  }

  // Road props collision (oil slick, jump ramp, solid roadside obstacles)
  const heightAboveGround = player.y - newGroundY;
  const props = curSeg.props;
  for (let i = 0; i < props.length; i++) {
    const prop = props[i];
    if (prop.type === 'crowd') continue;

    const halfW = getPropHalfWidth(prop);
    const distX = Math.abs(player.x - prop.offset);
    if (distX > halfW + 0.11) continue;

    if (prop.type === 'ramp') {
      if (heightAboveGround < 35 && player.speed > player.maxSpeed * 0.28) {
        const launchVy = 920 + speedRatio * 960;
        if (player.vy < launchVy * 0.8) {
          player.vy = launchVy;
          player.y = newGroundY + 12;
          spawnParticles(state, player.x, newGroundY + 14, player.z, 'spark', 6, '#ffe066');
          addFloatingText(state, 'AIR TIME!', 0.5, 0.36, '#ffe066', 1.15);
          state.cameraShake = Math.max(state.cameraShake, 2.5);
        }
      }
      continue;
    }

    if (prop.type === 'oil') {
      if (
        heightAboveGround < 25 &&
        oilSlipCooldown <= 0 &&
        Math.abs(player.z - lastOilSlipZ) > segLen * 1.5 &&
        player.invulnTimer <= 0
      ) {
        oilSlipCooldown = 0.65;
        lastOilSlipZ = player.z;
        emitSound(state, 'oil-slip', 0.85);
        const slipDir = Math.random() < 0.5 ? -1 : 1;
        player.x = clamp(player.x + slipDir * 0.28, -MAX_OFFROAD_X, MAX_OFFROAD_X);
        player.lean = slipDir * 1.05;
        player.speed *= 0.8;
        state.cameraShake = Math.max(state.cameraShake, 4.8);
        spawnParticles(state, player.x, newGroundY + 8, player.z, 'smoke', 8, '#2b2d42');
        addFloatingText(state, 'OIL SLICK!', 0.5, 0.42, '#a5d8ff', 1.1);
      }
      continue;
    }

    // Solid roadside obstacle: allow soaring cleanly over low obstacles when airborne
    const clearance = prop.type === 'rock' || prop.type === 'sign' || prop.type === 'cactus' ? 140 : 280;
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
      triggerCrash(state, player, label);
      return;
    }
  }

  // Traffic vehicle collision
  if (player.invulnTimer <= 0 && heightAboveGround < 240) {
    const playerHalfW = 0.12;
    const hitZ = 175;
    for (let i = 0; i < state.traffic.length; i++) {
      const car = state.traffic[i];
      if (Math.abs(player.z - car.z) > hitZ) continue;
      // Support either normalized width (0.2..0.8) or world-space width (>20)
      const carNormWidth = car.width > 2 ? car.width / ROAD_WIDTH : car.width;
      if (Math.abs(player.x - car.x) < carNormWidth * 0.5 + playerHalfW) {
        const carLabel =
          car.kind === 'sports'
            ? 'SPORTS CAR CRASH!'
            : car.kind === 'pickup'
            ? 'PICKUP CRASH!'
            : car.kind === 'van'
            ? 'VAN CRASH!'
            : 'SEDAN CRASH!';
        triggerCrash(state, player, carLabel);
        return;
      }
    }
  }
}
