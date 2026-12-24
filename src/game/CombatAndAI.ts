import {
  RIVAL_PROFILES,
  ROAD_WIDTH,
  SEGMENT_LENGTH,
  UPGRADE_COSTS,
  WEAPON_STATS,
} from '../config';
import type {
  AttackSide,
  AttackType,
  BikeSpec,
  InputState,
  PlayerProgress,
  RaceState,
  Racer,
  TrackSpec,
  TrafficVehicle,
  WeaponType,
} from '../types';
import {
  addFloatingText,
  emitSound,
  getGroundY,
  getPlayerDamageMultiplier,
  resetPhysicsTransientState,
  setBanner,
  setPlayerArmorRating,
  spawnParticles,
  triggerCrash,
} from './Physics';
import { findSegment } from './RoadTrack';

const GRAVITY = 2600;
const ON_ROAD_LIMIT = 1.0;
const MAX_OFFROAD_X = 2.25;

const TRAFFIC_COLORS = [
  '#e63946',
  '#457b9d',
  '#f4a261',
  '#2a9d8f',
  '#e9c46a',
  '#f1faee',
  '#6c757d',
  '#9b5de5',
];

const TRAFFIC_KINDS: { kind: TrafficVehicle['kind']; width: number; minSpeed: number; maxSpeed: number }[] = [
  { kind: 'sedan', width: 0.36, minSpeed: 2300, maxSpeed: 3100 },
  { kind: 'pickup', width: 0.4, minSpeed: 2100, maxSpeed: 2900 },
  { kind: 'van', width: 0.44, minSpeed: 1850, maxSpeed: 2550 },
  { kind: 'sports', width: 0.34, minSpeed: 2900, maxSpeed: 3800 },
];

// Runtime combat tracking kept local to CombatAndAI so RaceState stays pure
let copSpawnTimer = 10;
let copIdCounter = 1;
let sirenBlipCooldown = 0;
let playerHitMap = new Map<string, number>();

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function getTrackPaceScale(track: TrackSpec): number {
  if (track.id === 'pacific-coast') return 0.87;
  if (track.id === 'sierra-nevada') return 0.95;
  return 1.02;
}

export function createInitialRacers(
  track: TrackSpec,
  bike: BikeSpec,
  progress: PlayerProgress
): {
  player: Racer;
  rivals: Racer[];
  cops: Racer[];
  traffic: TrafficVehicle[];
} {
  resetPhysicsTransientState();
  setPlayerArmorRating(bike.armor + progress.armorLevel * 25);
  playerHitMap.clear();
  copIdCounter = 1;
  sirenBlipCooldown = 0.8;
  copSpawnTimer = track.copFrequency >= 0.8 ? 5.5 : track.copFrequency >= 0.55 ? 8.5 : 13.0;

  const trackLength = track.lengthSegments * SEGMENT_LENGTH;
  const startZ = SEGMENT_LENGTH * 6;

  const player: Racer = {
    id: 'player',
    name: 'YOU',
    isPlayer: true,
    isCop: false,
    x: 0,
    y: 0,
    vy: 0,
    z: startZ,
    speed: 0,
    maxSpeed: bike.maxSpeed,
    accel: bike.accel,
    handling: bike.handling,
    lean: 0,
    gear: 1,
    rpm: 0.16,
    stamina: 100,
    maxStamina: 100,
    bikeHp: bike.armor + clamp(progress.armorLevel, 0, UPGRADE_COSTS.maxArmorLevel) * 25,
    nitro: 70 + clamp(progress.nitroLevel, 0, UPGRADE_COSTS.maxNitroLevel) * 10,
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
    rank: RIVAL_PROFILES.length + 1,
    knockdowns: 0,
  };

  const paceScale = getTrackPaceScale(track);
  const gridOffsets = [-0.55, 0.52, -0.25, 0.28, -0.62, 0.6, 0.05];

  const rivals: Racer[] = RIVAL_PROFILES.map((profile, idx) => {
    const startX = gridOffsets[idx % gridOffsets.length];
    const rivalZ = startZ + SEGMENT_LENGTH * (4 + idx * 3);
    const baseMax = Math.max(9400, Math.min(15200, bike.maxSpeed * profile.speedFactor * paceScale));
    return {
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
      accel: bike.accel * (0.86 + idx * 0.025),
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
      aiCooldown: 1.8 + idx * 0.45,
      finished: false,
      finishTime: 0,
      rank: RIVAL_PROFILES.length - idx,
      knockdowns: 0,
    };
  });

  const cops: Racer[] = [];

  // Distribute traffic smoothly along the track starting safely past the launch grid
  const trafficCount = Math.max(
    8,
    Math.round(track.lengthSegments * 0.016 * (0.5 + track.trafficDensity))
  );
  const minTrafficZ = SEGMENT_LENGTH * 50;
  const usableLength = Math.max(SEGMENT_LENGTH * 120, trackLength - minTrafficZ - SEGMENT_LENGTH * 40);
  const spacing = usableLength / trafficCount;

  const traffic: TrafficVehicle[] = [];
  for (let i = 0; i < trafficCount; i++) {
    const oncoming = i % 2 === 0;
    const laneChoices = oncoming ? [-0.62, -0.32] : [0.32, 0.62];
    const x = laneChoices[(i + Math.floor(Math.random() * 2)) % laneChoices.length];
    const spec = TRAFFIC_KINDS[Math.floor(Math.random() * TRAFFIC_KINDS.length)];
    const z = minTrafficZ + i * spacing + (Math.random() - 0.5) * spacing * 0.55;
    const speed = spec.minSpeed + Math.random() * (spec.maxSpeed - spec.minSpeed);
    const color = TRAFFIC_COLORS[Math.floor(Math.random() * TRAFFIC_COLORS.length)];
    traffic.push({
      id: `traffic-${i}`,
      kind: spec.kind,
      x,
      z: clamp(z, minTrafficZ, trackLength - SEGMENT_LENGTH * 20),
      speed,
      width: spec.width,
      color,
      oncoming,
    });
  }

  return { player, rivals, cops, traffic };
}

function awardKnockdown(
  state: RaceState,
  target: Racer,
  reason = 'KO!'
): void {
  const player = state.player;
  player.knockdowns += 1;
  player.nitro = Math.min(100, player.nitro + 18);

  target.invulnTimer = 0;
  triggerCrash(state, target, 'KO!');
  // Restore partial stamina so the rider recovers after being knocked out
  target.stamina = Math.max(target.stamina, target.maxStamina * 0.65);

  const bonus = UPGRADE_COSTS.koBonusPerKnockdown;
  emitSound(state, 'ko', 1.0);
  state.cameraShake = Math.min(13, Math.max(state.cameraShake, 7.5));
  const label = target.isCop ? `COP ${reason} +$${bonus}` : `${reason} +$${bonus}`;
  addFloatingText(state, label, 0.5, 0.3, '#ffe066', 1.3);
  setBanner(state, `${target.name.toUpperCase()} DOWN! +$${bonus}`, '#ffe066', 1.5);
  spawnParticles(state, target.x, target.y + 55, target.z, 'hit', 14, '#ffe066');
  spawnParticles(state, target.x, target.y + 45, target.z, 'spark', 12, '#ff6b35');
}

function getWeaponDisplayName(w: WeaponType): string {
  return WEAPON_STATS[w].name.toUpperCase();
}

function chooseAttackSide(attacker: Racer, targets: Racer[], input: InputState): AttackSide {
  let bestTarget: Racer | null = null;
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
    const dz = Math.abs(t.z - attacker.z);
    const dx = Math.abs(t.x - attacker.x);
    if (dz < 360 && dx < 0.78) {
      const d = dx * 500 + dz;
      if (d < bestDist) {
        bestDist = d;
        bestTarget = t;
      }
    }
  }
  if (bestTarget) {
    return bestTarget.x >= attacker.x ? 'right' : 'left';
  }
  if (input.left && !input.right) return 'left';
  return 'right';
}

function updatePlayerCombat(
  state: RaceState,
  input: InputState,
  dt: number
): void {
  const player = state.player;
  if (
    state.countdown > 0 ||
    player.state === 'crashing' ||
    player.state === 'running-to-bike' ||
    player.state === 'busted' ||
    player.state === 'finished'
  ) {
    return;
  }

  // Trigger a new attack if idle
  if (!player.attack && player.state === 'riding') {
    let type: AttackType | null = null;
    if (input.weapon) {
      type = player.weapon !== 'none' ? 'weapon' : 'punch';
    } else if (input.kick) {
      type = 'kick';
    } else if (input.punch) {
      type = 'punch';
    }

    if (type) {
      const allTargets = [...state.rivals, ...state.cops];
      const side = chooseAttackSide(player, allTargets, input);
      const duration =
        type === 'weapon'
          ? WEAPON_STATS[player.weapon].duration
          : type === 'kick'
          ? 0.32
          : 0.25;

      player.attack = { type, side, timer: 0, duration, hitApplied: false };
      player.state = 'attacking';

      if (type === 'weapon') {
        emitSound(state, 'weapon-swing', 0.85);
      } else if (type === 'kick') {
        emitSound(state, 'kick', 0.65);
      } else {
        emitSound(state, 'punch', 0.65);
      }
    }
  }

  if (!player.attack) return;

  const atk = player.attack;
  atk.timer += dt;

  // Hit evaluation around peak extension
  if (!atk.hitApplied && atk.timer >= atk.duration * 0.38) {
    atk.hitApplied = true;
    const allTargets = [...state.rivals, ...state.cops];
    const dir = atk.side === 'right' ? 1 : -1;

    const wStats = WEAPON_STATS[player.weapon];
    const range =
      atk.type === 'weapon' ? wStats.range : atk.type === 'kick' ? 0.44 : 0.38;
    const damage =
      atk.type === 'weapon' ? wStats.damage : atk.type === 'kick' ? 20 : WEAPON_STATS.none.damage;
    const knockback =
      atk.type === 'weapon' ? wStats.knockback : atk.type === 'kick' ? 1.1 : 0.56;

    for (let i = 0; i < allTargets.length; i++) {
      const target = allTargets[i];
      if (
        target.state === 'crashing' ||
        target.state === 'running-to-bike' ||
        target.state === 'busted' ||
        target.state === 'finished' ||
        target.invulnTimer > 0
      ) {
        continue;
      }

      const dz = Math.abs(target.z - player.z);
      const dxSigned = target.x - player.x;
      const inLongWindow = dz < 330;
      const inSideArc =
        (dir > 0 && dxSigned >= -0.14 && dxSigned <= range + 0.14) ||
        (dir < 0 && dxSigned <= 0.14 && dxSigned >= -(range + 0.14));

      if (!inLongWindow || !inSideArc) continue;

      // Record hit timestamp for traffic-slam KO credit!
      playerHitMap.set(target.id, state.raceTime);

      // Weapon steal on close punch or countering a wind-up!
      let stoleWeapon = false;
      if (
        atk.type === 'punch' &&
        target.weapon !== 'none' &&
        (target.state === 'winding-up' || (Math.abs(dxSigned) < 0.34 && dz < 220))
      ) {
        const stolen = target.weapon;
        player.weapon = stolen;
        target.weapon = 'none';
        stoleWeapon = true;
        emitSound(state, 'steal', 1.0);
        spawnParticles(state, target.x, target.y + 65, target.z, 'spark', 12, '#ffe066');
        addFloatingText(state, `STOLE ${getWeaponDisplayName(stolen)}!`, 0.5, 0.32, '#ffe066', 1.25);
        setBanner(state, `STOLE ${getWeaponDisplayName(stolen)}!`, '#2cf3ff', 1.3);
      }

      // Apply damage & knockback
      target.stamina = Math.max(0, target.stamina - damage);
      target.x = clamp(target.x + dir * knockback, -MAX_OFFROAD_X, MAX_OFFROAD_X);
      target.lean = dir * 1.15;
      target.windupTimer = 0;
      target.aiCooldown = Math.max(target.aiCooldown, 0.9);
      if (target.state === 'winding-up') {
        target.state = 'riding';
      }

      const screenX = clamp(0.5 + (target.x - player.x) * 0.25, 0.2, 0.8);
      spawnParticles(
        state,
        target.x,
        target.y + 52,
        target.z,
        'hit',
        atk.type === 'weapon' ? 10 : 7,
        atk.type === 'weapon' ? wStats.color : '#ffd166'
      );
      state.cameraShake = Math.min(12, Math.max(state.cameraShake, atk.type === 'weapon' ? 4.5 : 2.8));

      if (!stoleWeapon) {
        const hitText =
          atk.type === 'weapon' ? 'WHACK!' : atk.type === 'kick' ? 'BOOT!' : 'POW!';
        addFloatingText(state, hitText, screenX, 0.4, atk.type === 'weapon' ? '#ff9f1c' : '#fff3b0', 1.05);
      }

      emitSound(
        state,
        atk.type === 'weapon' ? 'weapon-hit' : atk.type === 'kick' ? 'kick' : 'punch',
        0.95
      );

      // Slammed hard off the shoulder => instant wipeout with KO credit!
      if (target.stamina <= 0) {
        awardKnockdown(state, target, 'KO!');
      } else if (Math.abs(target.x) >= MAX_OFFROAD_X - 0.12) {
        awardKnockdown(state, target, 'SLAM KO!');
      }

      // Only hit the closest matching target per swing
      break;
    }
  }

  if (atk.timer >= atk.duration) {
    player.attack = null;
    if (player.state === 'attacking') {
      player.state = 'riding';
    }
  }
}

function updateAIRacerCrashAndRecovery(
  state: RaceState,
  racer: Racer,
  dt: number
): boolean {
  const segLen = state.segmentLength || SEGMENT_LENGTH;
  const groundY = getGroundY(state.segments, segLen, racer.z);

  if (racer.state === 'crashing') {
    racer.stateTimer -= dt;
    racer.speed *= Math.max(0, 1 - 2.6 * dt);
    racer.z = clamp(racer.z + racer.speed * dt, 0, state.trackLength - 20);
    racer.x += (racer.crashX - racer.x) * Math.min(1, dt * 2.0);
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
    return true;
  }

  if (racer.state === 'running-to-bike') {
    racer.stateTimer -= dt;
    racer.x += (racer.crashX - racer.x) * Math.min(1, dt * 4);
    racer.z += (racer.crashZ - racer.z) * Math.min(1, dt * 4);
    racer.y = getGroundY(state.segments, segLen, racer.z);
    racer.lean = Math.sin(racer.stateTimer * 15) * 0.14;
    if (racer.stateTimer <= 0) {
      racer.state = 'riding';
      racer.invulnTimer = 2.0;
      racer.speed = racer.maxSpeed * 0.28;
      racer.lean = 0;
      racer.aiCooldown = 1.4;
    }
    return true;
  }

  return false;
}

function chooseSafeTargetX(
  state: RaceState,
  racer: Racer,
  desiredX: number
): number {
  let targetX = clamp(desiredX, -0.82, 0.82);

  // Dodge upcoming traffic
  for (let i = 0; i < state.traffic.length; i++) {
    const car = state.traffic[i];
    const dz = car.z - racer.z;
    if (dz > 0 && dz < 2200) {
      const carHalf = (car.width > 2 ? car.width / ROAD_WIDTH : car.width) * 0.5 + 0.24;
      if (Math.abs(targetX - car.x) < carHalf) {
        targetX = car.x > 0 ? clamp(car.x - carHalf - 0.18, -0.85, 0.85) : clamp(car.x + carHalf + 0.18, -0.85, 0.85);
      }
    }
  }

  // Steer clear of roadside oil / rocks if close
  const segLen = state.segmentLength || SEGMENT_LENGTH;
  const seg = findSegment(state.segments, segLen, racer.z + segLen * 2);
  for (let i = 0; i < seg.props.length; i++) {
    const prop = seg.props[i];
    if (prop.type === 'oil' && Math.abs(targetX - prop.offset) < 0.35) {
      targetX = prop.offset > 0 ? -0.45 : 0.45;
    }
  }

  return clamp(targetX, -0.88, 0.88);
}

function applyAIAttackHitOnPlayer(
  state: RaceState,
  attacker: Racer,
  type: AttackType,
  side: AttackSide
): void {
  const player = state.player;
  if (
    player.state === 'crashing' ||
    player.state === 'running-to-bike' ||
    player.state === 'busted' ||
    player.state === 'finished' ||
    player.invulnTimer > 0
  ) {
    return;
  }

  const segLen = state.segmentLength || SEGMENT_LENGTH;
  const playerGround = getGroundY(state.segments, segLen, player.z);
  if (player.y > playerGround + 160) return; // jumped cleanly over the swing!

  const dz = Math.abs(player.z - attacker.z);
  const dxSigned = player.x - attacker.x;
  const dir = side === 'right' ? 1 : -1;
  const reach =
    type === 'weapon' ? (attacker.weapon !== 'none' ? WEAPON_STATS[attacker.weapon].range : 0.45) : 0.38;

  const inSide =
    (dir > 0 && dxSigned >= -0.1 && dxSigned <= reach + 0.12) ||
    (dir < 0 && dxSigned <= 0.1 && dxSigned >= -(reach + 0.12));

  if (dz > 300 || !inSide) return;

  const rawDamage = attacker.isCop
    ? 22
    : type === 'weapon' && attacker.weapon !== 'none'
    ? WEAPON_STATS[attacker.weapon].damage * 0.58
    : type === 'kick'
    ? 14
    : 11;
  const dmg = rawDamage * getPlayerDamageMultiplier();

  player.stamina = Math.max(0, player.stamina - dmg);
  player.bikeHp = Math.max(0, player.bikeHp - dmg * 0.45);
  player.x = clamp(player.x + dir * (type === 'kick' ? 0.42 : 0.25), -MAX_OFFROAD_X, MAX_OFFROAD_X);
  player.lean = dir * 0.9;
  state.cameraShake = Math.min(12, Math.max(state.cameraShake, 5.5));

  spawnParticles(state, player.x, player.y + 48, player.z, 'hit', 8, '#ff4d4d');
  emitSound(state, type === 'weapon' ? 'weapon-hit' : type === 'kick' ? 'kick' : 'punch', 0.9);
  addFloatingText(
    state,
    attacker.isCop ? 'WHACKED!' : 'HIT!',
    0.5,
    0.42,
    '#ff5c5c',
    1.1
  );

  if (player.stamina <= 0) {
    triggerCrash(state, player, attacker.isCop ? 'CLUBBED DOWN!' : 'KNOCKED DOWN!');
    player.stamina = Math.max(player.stamina, 62);
  }
}

function updateSingleAIRacer(
  state: RaceState,
  racer: Racer,
  dt: number
): void {
  const player = state.player;
  const segLen = state.segmentLength || SEGMENT_LENGTH;

  racer.invulnTimer = Math.max(0, racer.invulnTimer - dt);
  racer.aiCooldown = Math.max(0, racer.aiCooldown - dt);

  if (state.countdown > 0) {
    racer.speed = 0;
    racer.y = getGroundY(state.segments, segLen, racer.z);
    racer.rpm = 0.2 + Math.sin(Date.now() * 0.01 + racer.z) * 0.08;
    return;
  }

  if (racer.state === 'finished') {
    racer.speed *= Math.max(0, 1 - 1.2 * dt);
    racer.z = Math.min(state.trackLength + segLen * 2, racer.z + racer.speed * dt);
    racer.y = getGroundY(state.segments, segLen, racer.z);
    return;
  }

  if (updateAIRacerCrashAndRecovery(state, racer, dt)) {
    return;
  }

  // Compute target racing speed (rubber-banding keeps pack tight & dramatic)
  const dzFromPlayer = racer.z - player.z;
  let paceMult = 1.0;

  if (racer.isCop) {
    if (dzFromPlayer > 900) {
      paceMult = 0.82; // brake slightly to stay alongside player
    } else if (dzFromPlayer < -1800) {
      paceMult = 1.28; // siren intercept surge!
    } else if (dzFromPlayer < -220) {
      paceMult = 1.12;
    } else {
      paceMult = 1.02;
    }
  } else {
    if (dzFromPlayer > 12000) {
      paceMult = 0.8;
    } else if (dzFromPlayer > 5500) {
      paceMult = 0.91;
    } else if (dzFromPlayer < -10000) {
      paceMult = 1.17;
    } else if (dzFromPlayer < -4000) {
      paceMult = 1.07;
    }
  }

  const targetSpeed = racer.isCop
    ? Math.max(player.speed * paceMult, racer.maxSpeed * 0.72)
    : racer.maxSpeed * paceMult;

  const offRoad = Math.abs(racer.x) > ON_ROAD_LIMIT;
  const effTarget = offRoad ? targetSpeed * 0.68 : targetSpeed;

  if (racer.speed < effTarget) {
    racer.speed = Math.min(effTarget, racer.speed + racer.accel * dt);
  } else {
    racer.speed = Math.max(effTarget, racer.speed - racer.accel * 1.1 * dt);
  }

  racer.z += racer.speed * dt;
  racer.y = getGroundY(state.segments, segLen, racer.z);

  // Desired lane logic: pull alongside player for brawls when aggressive/cop
  const canFightPlayer =
    player.state !== 'crashing' &&
    player.state !== 'running-to-bike' &&
    player.state !== 'busted' &&
    player.state !== 'finished' &&
    !state.finished;

  const closeToPlayer = Math.abs(dzFromPlayer) < 750;
  let desiredX = racer.targetX;

  if ((racer.isCop && Math.abs(dzFromPlayer) < 2800) || (closeToPlayer && racer.aggression > 0.5 && canFightPlayer)) {
    const flankSide = racer.x >= player.x ? 0.28 : -0.28;
    desiredX = clamp(player.x + flankSide, -0.82, 0.82);
  } else if (Math.random() < dt * 0.35) {
    desiredX = (Math.random() - 0.5) * 1.35;
  }

  racer.targetX = chooseSafeTargetX(state, racer, desiredX);
  const dxToTarget = racer.targetX - racer.x;
  const steerSpeed = racer.handling * 0.75;
  const stepX = clamp(dxToTarget * 3.0, -steerSpeed, steerSpeed) * dt;
  racer.x = clamp(racer.x + stepX, -MAX_OFFROAD_X, MAX_OFFROAD_X);

  // Subtle lean matching steering + curve
  const curSeg = findSegment(state.segments, segLen, racer.z);
  const desiredLean = clamp((dxToTarget * 1.8) - curSeg.curve * 0.05, -0.95, 0.95);
  racer.lean += (desiredLean - racer.lean) * Math.min(1, dt * 8);

  // Handle telegraph wind-up & attack swing state machine
  if (racer.state === 'winding-up') {
    racer.windupTimer -= dt;
    if (racer.windupTimer <= 0) {
      racer.state = 'attacking';
      const dur =
        racer.windupType === 'weapon' && racer.weapon !== 'none'
          ? WEAPON_STATS[racer.weapon].duration
          : 0.32;
      racer.attack = {
        type: racer.windupType,
        side: racer.windupSide,
        timer: 0,
        duration: dur,
        hitApplied: false,
      };
      if (Math.abs(dzFromPlayer) < 900) {
        emitSound(state, racer.windupType === 'weapon' ? 'weapon-swing' : racer.windupType, 0.5);
      }
    }
  } else if (racer.state === 'attacking' && racer.attack) {
    racer.attack.timer += dt;
    if (!racer.attack.hitApplied && racer.attack.timer >= racer.attack.duration * 0.42) {
      racer.attack.hitApplied = true;
      applyAIAttackHitOnPlayer(state, racer, racer.attack.type, racer.attack.side);
    }
    if (racer.attack.timer >= racer.attack.duration) {
      racer.attack = null;
      racer.state = 'riding';
      racer.aiCooldown = racer.isCop ? 1.55 : clamp(2.8 - racer.aggression * 1.5, 1.05, 2.8);
    }
  } else if (racer.state === 'riding' && canFightPlayer && racer.aiCooldown <= 0) {
    const absDz = Math.abs(racer.z - player.z);
    const absDx = Math.abs(racer.x - player.x);
    if (absDz < 310 && absDx < 0.56) {
      const triggerChance = racer.isCop ? 0.95 : racer.aggression;
      if (Math.random() < triggerChance) {
        racer.state = 'winding-up';
        racer.windupTimer = racer.isCop ? 0.5 : 0.46; // clear visual telegraph!
        racer.windupSide = player.x >= racer.x ? 'right' : 'left';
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

  // Check rival/cop slamming into traffic cars!
  if (racer.invulnTimer <= 0) {
    for (let i = 0; i < state.traffic.length; i++) {
      const car = state.traffic[i];
      if (Math.abs(racer.z - car.z) > 165) continue;
      const carHalfW = (car.width > 2 ? car.width / ROAD_WIDTH : car.width) * 0.5 + 0.1;
      if (Math.abs(racer.x - car.x) < carHalfW) {
        const lastHit = playerHitMap.get(racer.id);
        if (lastHit !== undefined && state.raceTime - lastHit < 2.4 && !racer.isCop) {
          playerHitMap.delete(racer.id);
          awardKnockdown(state, racer, 'TRAFFIC KO!');
        } else if (lastHit !== undefined && state.raceTime - lastHit < 2.4 && racer.isCop) {
          playerHitMap.delete(racer.id);
          awardKnockdown(state, racer, 'ROADKILL KO!');
        } else {
          triggerCrash(state, racer, 'CRASH!');
        }
        return;
      }
    }
  }

  // Finish line check for rivals
  if (!racer.isCop && !racer.finished && racer.z >= state.trackLength) {
    racer.finished = true;
    racer.finishTime = state.raceTime;
    racer.state = 'finished';
  }
}

function spawnCop(state: RaceState): void {
  const player = state.player;
  const spawnZ = Math.max(SEGMENT_LENGTH * 2, player.z - 2200);
  const spawnX = player.x >= 0 ? -0.52 : 0.52;
  const cop: Racer = {
    id: `cop-${copIdCounter++}`,
    name: 'OFFICER',
    isPlayer: false,
    isCop: true,
    x: spawnX,
    y: getGroundY(state.segments, state.segmentLength || SEGMENT_LENGTH, spawnZ),
    vy: 0,
    z: spawnZ,
    speed: Math.max(player.speed * 1.05, player.maxSpeed * 0.8),
    maxSpeed: player.maxSpeed * 1.08,
    accel: player.accel * 1.18,
    handling: 2.55,
    lean: 0,
    gear: 3,
    rpm: 0.72,
    stamina: 115,
    maxStamina: 115,
    bikeHp: 120,
    nitro: 0,
    weapon: 'club',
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
  state.cops.push(cop);
  emitSound(state, 'siren-blip', 0.9);
  setBanner(state, 'COP IN PURSUIT!', '#3a86ff', 1.5);
}

function updatePoliceSystem(state: RaceState, dt: number): void {
  const player = state.player;
  const track = state.track;

  sirenBlipCooldown = Math.max(0, sirenBlipCooldown - dt);
  state.copWarning = false;

  if (state.countdown > 0 || state.finished) return;

  // Despawn cops left far behind
  for (let i = state.cops.length - 1; i >= 0; i--) {
    const cop = state.cops[i];
    if (cop.z < player.z - 8500 || (cop.state === 'crashing' && cop.z < player.z - 3500)) {
      state.cops.splice(i, 1);
    }
  }

  // Spawn logic scaled by track.copFrequency + speeding/brawling heat
  const maxCops = track.copFrequency >= 0.75 ? 2 : track.copFrequency > 0 ? 1 : 0;
  if (state.cops.length < maxCops && player.z > SEGMENT_LENGTH * 25 && player.z < state.trackLength - SEGMENT_LENGTH * 40) {
    const heat = (player.speed > player.maxSpeed * 0.75 ? 1.35 : 0.7) + player.knockdowns * 0.25;
    copSpawnTimer -= dt * heat * (0.5 + track.copFrequency);
    if (copSpawnTimer <= 0) {
      spawnCop(state);
      copSpawnTimer = track.copFrequency >= 0.8 ? 14 : track.copFrequency >= 0.55 ? 20 : 28;
    }
  }

  // Update each active cop & check BUSTED condition
  for (let i = 0; i < state.cops.length; i++) {
    const cop = state.cops[i];
    updateSingleAIRacer(state, cop, dt);

    const dz = Math.abs(cop.z - player.z);
    const dx = Math.abs(cop.x - player.x);
    const activeCop = cop.state !== 'crashing' && cop.state !== 'running-to-bike';

    if (activeCop && dz < 3400) {
      state.copWarning = true;
      if (sirenBlipCooldown <= 0 && dz < 2600) {
        emitSound(state, 'siren-blip', clamp(1 - dz / 2600, 0.3, 0.95));
        sirenBlipCooldown = 1.35;
      }

      // Check bust! Player crashed or nearly stopped right next to a cop
      const playerVulnerable =
        player.state === 'crashing' ||
        player.state === 'running-to-bike' ||
        (player.speed < player.maxSpeed * 0.14 && state.raceTime > 2.5);

      if (playerVulnerable && dz < 460 && dx < 1.35 && !state.finished) {
        player.state = 'busted';
        player.speed = 0;
        state.finished = true;
        emitSound(state, 'busted', 1.0);
        setBanner(state, 'BUSTED!', '#ff2e55', 3.5);
        addFloatingText(state, 'BUSTED!', 0.5, 0.38, '#ff2e55', 1.6);
        return;
      }
    }
  }
}

function updateTraffic(state: RaceState, dt: number): void {
  const player = state.player;
  const trackLen = state.trackLength;

  for (let i = 0; i < state.traffic.length; i++) {
    const car = state.traffic[i];
    if (car.oncoming) {
      car.z -= car.speed * dt;
    } else {
      car.z += car.speed * dt;
    }

    // Recycle cars that fall behind or overshoot track start
    if (car.z < player.z - 1600 || car.z < 0) {
      const nextZ = player.z + 17000 + Math.random() * 24000;
      if (nextZ < trackLen - SEGMENT_LENGTH * 18) {
        car.z = nextZ;
        const laneChoices = car.oncoming ? [-0.62, -0.32] : [0.32, 0.62];
        car.x = laneChoices[Math.floor(Math.random() * laneChoices.length)];
      } else {
        car.z = Math.max(trackLen + 2000, nextZ);
      }
    }
  }
}

function updateParticlesAndEffects(state: RaceState, dt: number): void {
  // Decay particles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      state.particles.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
    if (p.kind === 'spark' || p.kind === 'hit') {
      p.vy -= 1400 * dt;
    } else {
      p.vy += 60 * dt;
    }
  }

  // Decay floating texts (float upward smoothly)
  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    const ft = state.floatingTexts[i];
    ft.life -= dt;
    ft.screenY -= 0.1 * dt;
    if (ft.life <= 0) {
      state.floatingTexts.splice(i, 1);
    }
  }

  // Decay banner
  if (state.bannerTimer > 0) {
    state.bannerTimer = Math.max(0, state.bannerTimer - dt);
    if (state.bannerTimer === 0) {
      state.bannerText = null;
    }
  }

  // Decay camera shake
  state.cameraShake = Math.max(0, state.cameraShake - dt * 22);
}

function updateRanksAndActiveTarget(state: RaceState): void {
  const player = state.player;
  const competitors = [player, ...state.rivals];

  competitors.sort((a, b) => {
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished) return -1;
    if (b.finished) return 1;
    return b.z - a.z;
  });

  for (let i = 0; i < competitors.length; i++) {
    competitors[i].rank = i + 1;
  }

  // Find closest rival or cop within combat/HUD display proximity
  const combatTargets = [...state.rivals, ...state.cops];
  let closestId: string | null = null;
  let closestScore = Infinity;

  for (let i = 0; i < combatTargets.length; i++) {
    const t = combatTargets[i];
    if (t.state === 'finished' || t.state === 'busted') continue;
    const dz = Math.abs(t.z - player.z);
    const dx = Math.abs(t.x - player.x);
    if (dz < 1450 && dx < 1.55) {
      const score = dz + dx * 450;
      if (score < closestScore) {
        closestScore = score;
        closestId = t.id;
      }
    }
  }
  state.activeRivalId = closestId;
}

export function updateCombatAndAI(
  state: RaceState,
  input: InputState,
  dt: number
): void {
  const player = state.player;

  // Player combat (punch / kick / weapon / steal)
  updatePlayerCombat(state, input, dt);

  // Rival AI updates
  for (let i = 0; i < state.rivals.length; i++) {
    updateSingleAIRacer(state, state.rivals[i], dt);
  }

  // Police spawn, chase, combat, bust detection
  updatePoliceSystem(state, dt);

  // Traffic lane movement & recycling
  updateTraffic(state, dt);

  // Rank & active target update
  updateRanksAndActiveTarget(state);

  // Finish line check for player
  if (!state.finished && !player.finished && player.z >= state.trackLength) {
    player.finished = true;
    player.finishTime = state.raceTime;
    player.state = 'finished';
    state.finished = true;
    emitSound(state, 'finish', 1.0);
    const rankSuffix =
      player.rank === 1 ? '1ST!' : player.rank === 2 ? '2ND!' : player.rank === 3 ? '3RD!' : `${player.rank}TH`;
    setBanner(state, `FINISH! ${rankSuffix}`, player.rank <= 3 ? '#ffe066' : '#ffffff', 3.5);
    addFloatingText(state, `FINISHED ${rankSuffix}`, 0.5, 0.36, '#ffe066', 1.5);
  }

  // Bike wrecked detection
  if (!state.finished && player.bikeHp <= 0) {
    state.finished = true;
    player.state = 'crashing';
    player.speed = 0;
    emitSound(state, 'crash', 1.0);
    setBanner(state, 'BIKE WRECKED!', '#ff3b30', 3.5);
    addFloatingText(state, 'WRECKED!', 0.5, 0.38, '#ff3b30', 1.5);
  }

  // Particles, floating text, banner & camera shake decay
  updateParticlesAndEffects(state, dt);
}
