import type { BikeSpec, PlayerProgress, TrackId, TrackSpec, WeaponType } from './types';

export const SEGMENT_LENGTH = 200;
export const ROAD_WIDTH = 2000;
export const CAMERA_HEIGHT = 1000;
export const CAMERA_DEPTH = 0.84;
export const DRAW_DISTANCE = 220;

export const TRACK_ORDER: TrackId[] = ['pacific-coast', 'sierra-nevada', 'napa-midnight'];

export const TRACKS: Record<TrackId, TrackSpec> = {
  'pacific-coast': {
    id: 'pacific-coast',
    name: 'Pacific Coast',
    subtitle: 'Sun-bleached coastal cliffs & palm-lined straights',
    difficulty: 'Easy',
    lengthSegments: 1400,
    prizePool: [1400, 900, 600, 400, 250, 150, 100, 50],
    skyTop: '#1663b8',
    skyBottom: '#ff9457',
    horizonColor: '#ffd285',
    fogColor: '#e8a87c',
    grassLight: '#c9a66b',
    grassDark: '#b38d52',
    rumbleLight: '#f44336',
    rumbleDark: '#f5f5f5',
    roadLight: '#5a5f6b',
    roadDark: '#4f5460',
    laneColor: '#ffe066',
    copFrequency: 0.35,
    trafficDensity: 0.45,
    isNight: false,
  },
  'sierra-nevada': {
    id: 'sierra-nevada',
    name: 'Sierra Nevada',
    subtitle: 'High-altitude switchbacks, steep crests & pine canyons',
    difficulty: 'Medium',
    lengthSegments: 1750,
    prizePool: [2600, 1750, 1200, 800, 500, 300, 180, 100],
    skyTop: '#1b3556',
    skyBottom: '#e07a5f',
    horizonColor: '#f2cc8f',
    fogColor: '#8d7b74',
    grassLight: '#4e7340',
    grassDark: '#3f6133',
    rumbleLight: '#ff9800',
    rumbleDark: '#262626',
    roadLight: '#4b4e57',
    roadDark: '#42454e',
    laneColor: '#fff1a8',
    copFrequency: 0.65,
    trafficDensity: 0.68,
    isNight: false,
  },
  'napa-midnight': {
    id: 'napa-midnight',
    name: 'Napa Midnight',
    subtitle: 'Neon-lit valley highway packed with interceptors & heavy traffic',
    difficulty: 'Hard',
    lengthSegments: 2100,
    prizePool: [4500, 3100, 2100, 1400, 900, 550, 300, 150],
    skyTop: '#070414',
    skyBottom: '#2d114d',
    horizonColor: '#ff2e88',
    fogColor: '#1a0c2e',
    grassLight: '#1c2438',
    grassDark: '#141a2b',
    rumbleLight: '#ff2e88',
    rumbleDark: '#2cf3ff',
    roadLight: '#2c2f40',
    roadDark: '#232636',
    laneColor: '#2cf3ff',
    copFrequency: 0.95,
    trafficDensity: 0.92,
    isNight: true,
  },
};

export const BIKES: BikeSpec[] = [
  {
    id: 'shuriken-400',
    name: 'Shuriken 400',
    price: 0,
    maxSpeed: 10800,
    accel: 3400,
    handling: 2.35,
    armor: 100,
    color: '#ff3b30',
    accentColor: '#ffd13b',
    description: 'Nimble streetfighter starter. Forgiving cornering for tight traffic weaves.',
  },
  {
    id: 'panda-600',
    name: 'Panda 600',
    price: 2200,
    maxSpeed: 12600,
    accel: 4200,
    handling: 2.55,
    armor: 130,
    color: '#f5f7ff',
    accentColor: '#19e6ff',
    description: 'Balanced 600cc twin-turbo roadster. Strong midrange punch and tougher frame.',
  },
  {
    id: 'diablo-1000',
    name: 'Diablo 1000',
    price: 5400,
    maxSpeed: 14600,
    accel: 5100,
    handling: 2.75,
    armor: 165,
    color: '#ff1f6e',
    accentColor: '#ffe033',
    description: 'Illegal superbike monster. Blistering top speed built to outrun midnight interceptors.',
  },
];

export interface RivalProfile {
  id: string;
  name: string;
  bikeColor: string;
  jacketColor: string;
  helmetColor: string;
  weapon: WeaponType;
  aggression: number;
  speedFactor: number;
}

export const RIVAL_PROFILES: RivalProfile[] = [
  {
    id: 'rival-biff',
    name: 'Biff',
    bikeColor: '#ff7b00',
    jacketColor: '#2b2b36',
    helmetColor: '#ff7b00',
    weapon: 'club',
    aggression: 0.78,
    speedFactor: 0.96,
  },
  {
    id: 'rival-natasha',
    name: 'Natasha',
    bikeColor: '#d926ff',
    jacketColor: '#1f1533',
    helmetColor: '#ff52c8',
    weapon: 'chain',
    aggression: 0.72,
    speedFactor: 1.03,
  },
  {
    id: 'rival-viper',
    name: 'Viper',
    bikeColor: '#2ee65c',
    jacketColor: '#17291e',
    helmetColor: '#72ff94',
    weapon: 'crowbar',
    aggression: 0.85,
    speedFactor: 1.06,
  },
  {
    id: 'rival-rhonda',
    name: 'Rhonda',
    bikeColor: '#ff2e55',
    jacketColor: '#3a1622',
    helmetColor: '#ffd447',
    weapon: 'none',
    aggression: 0.55,
    speedFactor: 0.94,
  },
  {
    id: 'rival-slater',
    name: 'Slater',
    bikeColor: '#2998ff',
    jacketColor: '#14233b',
    helmetColor: '#8ad4ff',
    weapon: 'club',
    aggression: 0.65,
    speedFactor: 1.0,
  },
  {
    id: 'rival-axle',
    name: 'Axle',
    bikeColor: '#ffd000',
    jacketColor: '#2c2516',
    helmetColor: '#fff2a6',
    weapon: 'chain',
    aggression: 0.8,
    speedFactor: 1.01,
  },
  {
    id: 'rival-kobra',
    name: 'Kobra',
    bikeColor: '#e6e8f0',
    jacketColor: '#16161d',
    helmetColor: '#ff3556',
    weapon: 'crowbar',
    aggression: 0.9,
    speedFactor: 1.09,
  },
];

export interface WeaponStat {
  id: WeaponType;
  name: string;
  damage: number;
  knockback: number;
  range: number;
  duration: number;
  price: number;
  color: string;
}

export const WEAPON_STATS: Record<WeaponType, WeaponStat> = {
  none: {
    id: 'none',
    name: 'Bare Fists',
    damage: 16,
    knockback: 0.42,
    range: 0.36,
    duration: 0.28,
    price: 0,
    color: '#ffd13b',
  },
  club: {
    id: 'club',
    name: 'Nightstick Club',
    damage: 28,
    knockback: 0.62,
    range: 0.46,
    duration: 0.34,
    price: 600,
    color: '#d49b54',
  },
  chain: {
    id: 'chain',
    name: 'Heavy Chain',
    damage: 36,
    knockback: 0.78,
    range: 0.54,
    duration: 0.38,
    price: 1100,
    color: '#b8c4d9',
  },
  crowbar: {
    id: 'crowbar',
    name: 'Steel Crowbar',
    damage: 44,
    knockback: 0.92,
    range: 0.5,
    duration: 0.4,
    price: 1600,
    color: '#ff4d4d',
  },
};

export const UPGRADE_COSTS = {
  armor: [700, 1500, 2800],
  nitro: [650, 1400, 2600],
  maxArmorLevel: 3,
  maxNitroLevel: 3,
  koBonusPerKnockdown: 150,
  copFineBase: 450,
  maxRepairCost: 600,
} as const;

export const DEFAULT_PROGRESS: PlayerProgress = {
  cash: 500,
  ownedBikeIds: ['shuriken-400'],
  equippedBikeId: 'shuriken-400',
  armorLevel: 0,
  nitroLevel: 0,
  startingWeapon: 'none',
  unlockedTracks: ['pacific-coast'],
  bestRanks: {},
};
