import { ROAD_WIDTH, UPGRADE_COSTS } from '../config';
import type { RaceState, Racer, TrackSpec, TrafficVehicle } from '../types';
import type { ParticleSystem } from './ParticleSystem';
import type { Player } from './Player';
import { Rival } from './Rival';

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

const TRAFFIC_KINDS: {
  kind: TrafficVehicle['kind'];
  width: number;
  minSpeed: number;
  maxSpeed: number;
}[] = [
  { kind: 'sedan', width: 0.36, minSpeed: 2300, maxSpeed: 3100 },
  { kind: 'pickup', width: 0.4, minSpeed: 2100, maxSpeed: 2900 },
  { kind: 'van', width: 0.44, minSpeed: 1850, maxSpeed: 2550 },
  { kind: 'sports', width: 0.34, minSpeed: 2900, maxSpeed: 3800 },
];

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function getVehicleCrashLabel(kind: TrafficVehicle['kind']): string {
  switch (kind) {
    case 'sports':
      return 'SPORTS CAR CRASH!';
    case 'pickup':
      return 'PICKUP CRASH!';
    case 'van':
      return 'VAN CRASH!';
    default:
      return 'SEDAN CRASH!';
  }
}

export class Traffic {
  public readonly vehicles: TrafficVehicle[];
  private readonly trackLength: number;
  private readonly segmentLength: number;

  constructor(track: TrackSpec, trackLength: number, segmentLength: number) {
    this.trackLength = trackLength;
    this.segmentLength = segmentLength;
    this.vehicles = [];

    const trafficCount = Math.max(
      10,
      Math.round(track.lengthSegments * 0.017 * (0.5 + track.trafficDensity))
    );
    const minTrafficZ = segmentLength * 50;
    const usableLength = Math.max(
      segmentLength * 120,
      trackLength - minTrafficZ - segmentLength * 40
    );
    const spacing = usableLength / trafficCount;

    for (let i = 0; i < trafficCount; i++) {
      const oncoming = i % 2 === 0;
      const laneChoices = oncoming ? [-0.62, -0.32] : [0.32, 0.62];
      const x = laneChoices[(i + Math.floor(Math.random() * 2)) % laneChoices.length];
      const spec = TRAFFIC_KINDS[Math.floor(Math.random() * TRAFFIC_KINDS.length)];
      const z = minTrafficZ + i * spacing + (Math.random() - 0.5) * spacing * 0.55;
      const speed = spec.minSpeed + Math.random() * (spec.maxSpeed - spec.minSpeed);
      const color = TRAFFIC_COLORS[Math.floor(Math.random() * TRAFFIC_COLORS.length)];

      this.vehicles.push({
        id: `traffic-${i}`,
        kind: spec.kind,
        x,
        z: clamp(z, minTrafficZ, trackLength - segmentLength * 20),
        speed,
        width: spec.width,
        color,
        oncoming,
      });
    }
  }

  public update(
    state: RaceState,
    player: Player,
    rivals: Rival[],
    particles: ParticleSystem,
    dt: number
  ): void {
    const pData = player.data;
    const segLen = this.segmentLength;
    const trackLen = this.trackLength;

    // 1. Advance vehicles and recycle smoothly ahead of the player
    for (let i = 0; i < this.vehicles.length; i++) {
      const car = this.vehicles[i];
      if (car.oncoming) {
        car.z -= car.speed * dt;
      } else {
        car.z += car.speed * dt;
      }

      if (car.z < pData.z - 1600 || car.z < 0) {
        const nextZ = pData.z + 17000 + Math.random() * 24000;
        if (nextZ < trackLen - segLen * 18) {
          car.z = nextZ;
          const laneChoices = car.oncoming ? [-0.62, -0.32] : [0.32, 0.62];
          car.x = laneChoices[Math.floor(Math.random() * laneChoices.length)];
        } else {
          car.z = Math.max(trackLen + 2000, nextZ);
        }
      }
    }

    if (state.countdown > 0 || state.finished) return;

    // 2. Player vs Traffic collisions (skip if jumping high over car)
    const seg = state.segments.length
      ? state.segments[((Math.floor(pData.z / segLen) % state.segments.length) + state.segments.length) % state.segments.length]
      : null;
    const playerGroundY = seg
      ? seg.p1.world.y +
        (seg.p2.world.y - seg.p1.world.y) *
          clamp((pData.z - seg.index * segLen) / segLen, 0, 1)
      : 0;
    const playerAlt = pData.y - playerGroundY;

    if (
      pData.invulnTimer <= 0 &&
      pData.state !== 'crashing' &&
      pData.state !== 'running-to-bike' &&
      pData.state !== 'busted' &&
      pData.state !== 'finished' &&
      playerAlt < 240
    ) {
      const playerHalfW = 0.12;
      const hitZ = 175;
      for (let i = 0; i < this.vehicles.length; i++) {
        const car = this.vehicles[i];
        if (Math.abs(pData.z - car.z) > hitZ) continue;
        const carNormWidth = car.width > 2 ? car.width / ROAD_WIDTH : car.width;
        if (Math.abs(pData.x - car.x) < carNormWidth * 0.5 + playerHalfW) {
          particles.spawnExplosion(state, car.x, pData.y + 42, car.z);
          state.chaosLevel = Math.min(100, state.chaosLevel + 16);
          player.triggerCrash(state, particles, getVehicleCrashLabel(car.kind));
          break;
        }
      }
    }

    // 3. Rival vs Traffic collisions (credit KO if recently shoved by player!)
    for (let r = 0; r < rivals.length; r++) {
      const racer: Racer = rivals[r].data;
      if (
        racer.invulnTimer > 0 ||
        racer.state === 'crashing' ||
        racer.state === 'running-to-bike' ||
        racer.state === 'busted' ||
        racer.state === 'finished'
      ) {
        continue;
      }

      for (let i = 0; i < this.vehicles.length; i++) {
        const car = this.vehicles[i];
        if (Math.abs(racer.z - car.z) > 165) continue;
        const carHalfW = (car.width > 2 ? car.width / ROAD_WIDTH : car.width) * 0.5 + 0.1;
        if (Math.abs(racer.x - car.x) < carHalfW) {
          particles.spawnExplosion(state, car.x, racer.y + 42, car.z);
          const knockedByPlayer = Rival.consumeRecentPlayerHit(racer.id, state.raceTime, 2.5);
          if (knockedByPlayer) {
            pData.knockdowns += 1;
            pData.nitro = Math.min(100, pData.nitro + 18);
            state.hitStopTimer = Math.max(state.hitStopTimer, 0.05);
            state.chaosLevel = Math.min(100, state.chaosLevel + 18);
            state.cameraShake = Math.min(14, Math.max(state.cameraShake, 8.5));
            if (state.soundQueue.length < 32) state.soundQueue.push({ type: 'ko', intensity: 1.0 });
            const bonus = UPGRADE_COSTS.koBonusPerKnockdown;
            particles.addFloatingText(state, `TRAFFIC KO! +$${bonus}`, 0.5, 0.3, '#ffe066', 1.3);
            state.bannerText = `${racer.name.toUpperCase()} SMASHED! +$${bonus}`;
            state.bannerColor = '#ffe066';
            state.bannerTimer = 1.5;
          } else if (Math.abs(racer.z - pData.z) < 1700 && state.soundQueue.length < 32) {
            state.soundQueue.push({ type: 'crash', intensity: 0.45 });
          }

          racer.state = 'crashing';
          racer.stateTimer = 1.5;
          racer.attack = null;
          racer.windupTimer = 0;
          racer.crashX = clamp(racer.x + (racer.x >= 0 ? 0.18 : -0.18), -2.0, 2.0);
          racer.crashZ = clamp(racer.z + 240, 0, trackLen - 40);
          racer.speed = Math.max(racer.speed * 0.45, 700);
          racer.vy = 340;
          racer.stamina = Math.max(racer.maxStamina * 0.65, racer.stamina - 30);
          break;
        }
      }
    }
  }
}
