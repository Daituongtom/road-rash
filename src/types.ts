export type GameScreen = 'title' | 'track-select' | 'shop' | 'racing' | 'paused' | 'results';

export type TrackId = 'pacific-coast' | 'sierra-nevada' | 'napa-midnight';

export type WeaponType = 'none' | 'bat' | 'chain' | 'crowbar';

export type AttackSide = 'left' | 'right';

export type AttackType = 'punch' | 'kick' | 'weapon';

export type RacerState =
  | 'riding'
  | 'attacking'
  | 'winding-up'
  | 'crashing'
  | 'running-to-bike'
  | 'busted'
  | 'finished';

export interface InputState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  attackLeft: boolean;
  attackRight: boolean;
  kick: boolean;
  nitro: boolean;
}

export interface BikeSpec {
  id: string;
  name: string;
  price: number;
  maxSpeed: number;
  accel: number;
  handling: number;
  armor: number;
  color: string;
  accentColor: string;
  description: string;
}

export interface TrackSpec {
  id: TrackId;
  name: string;
  subtitle: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  lengthSegments: number;
  prizePool: number[];
  skyTop: string;
  skyBottom: string;
  horizonColor: string;
  fogColor: string;
  grassLight: string;
  grassDark: string;
  rumbleLight: string;
  rumbleDark: string;
  roadLight: string;
  roadDark: string;
  laneColor: string;
  copFrequency: number;
  trafficDensity: number;
  isNight: boolean;
}

export interface RoadProp {
  type: 'palm' | 'pine' | 'cactus' | 'rock' | 'lamp' | 'billboard' | 'sign' | 'crowd' | 'oil' | 'ramp';
  offset: number;
  scale: number;
  variant: number;
}

export interface ProjectedPoint {
  world: { x: number; y: number; z: number };
  camera: { x: number; y: number; z: number };
  screen: { x: number; y: number; w: number; scale: number };
}

export interface RoadSegment {
  index: number;
  p1: ProjectedPoint;
  p2: ProjectedPoint;
  curve: number;
  clip: number;
  colorScheme: 'light' | 'dark' | 'start' | 'finish';
  props: RoadProp[];
}

export interface AttackAction {
  type: AttackType;
  side: AttackSide;
  timer: number;
  duration: number;
  hitApplied: boolean;
}

export interface Racer {
  id: string;
  name: string;
  isPlayer: boolean;
  isCop: boolean;
  x: number;
  y: number;
  vy: number;
  z: number;
  speed: number;
  maxSpeed: number;
  accel: number;
  handling: number;
  lean: number;
  gear: number;
  rpm: number;
  stamina: number;
  maxStamina: number;
  bikeHp: number;
  nitro: number;
  weapon: WeaponType;
  state: RacerState;
  stateTimer: number;
  invulnTimer: number;
  attack: AttackAction | null;
  windupTimer: number;
  windupSide: AttackSide;
  windupType: AttackType;
  crashX: number;
  crashZ: number;
  bikeColor: string;
  jacketColor: string;
  helmetColor: string;
  aggression: number;
  targetX: number;
  aiCooldown: number;
  finished: boolean;
  finishTime: number;
  rank: number;
  knockdowns: number;
}

export interface TrafficVehicle {
  id: string;
  kind: 'sedan' | 'pickup' | 'van' | 'sports';
  x: number;
  z: number;
  speed: number;
  width: number;
  color: string;
  oncoming: boolean;
}

export interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  kind: 'spark' | 'dust' | 'smoke' | 'hit';
}

export interface FloatingText {
  text: string;
  screenX: number;
  screenY: number;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface SoundEvent {
  type:
    | 'punch'
    | 'kick'
    | 'bat-hit'
    | 'chain-hit'
    | 'weapon-swing'
    | 'weapon-hit'
    | 'crash'
    | 'ko'
    | 'steal'
    | 'siren-blip'
    | 'gear-shift'
    | 'countdown'
    | 'go'
    | 'finish'
    | 'busted'
    | 'nitro'
    | 'oil-slip';
  intensity?: number;
}

export interface PlayerProgress {
  cash: number;
  ownedBikeIds: string[];
  equippedBikeId: string;
  armorLevel: number;
  nitroLevel: number;
  topSpeedLevel: number;
  accelLevel: number;
  startingWeapon: WeaponType;
  unlockedTracks: TrackId[];
  bestRanks: Partial<Record<TrackId, number>>;
}

export interface RaceResult {
  trackId: TrackId;
  rank: number;
  totalRacers: number;
  finishTime: number;
  prizeMoney: number;
  koBonus: number;
  knockdowns: number;
  repairCost: number;
  copFine: number;
  netCash: number;
  busted: boolean;
  wrecked: boolean;
  unlockedNextTrack: TrackId | null;
}

export interface RaceState {
  track: TrackSpec;
  segments: RoadSegment[];
  trackLength: number;
  segmentLength: number;
  player: Racer;
  rivals: Racer[];
  cops: Racer[];
  traffic: TrafficVehicle[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  soundQueue: SoundEvent[];
  countdown: number;
  raceTime: number;
  cameraShake: number;
  hitStopTimer: number;
  fovZoom: number;
  offroadBump: number;
  chaosLevel: number;
  activeRivalId: string | null;
  copWarning: boolean;
  speedLinesAlpha: number;
  bannerText: string | null;
  bannerColor: string;
  bannerTimer: number;
  finished: boolean;
}
