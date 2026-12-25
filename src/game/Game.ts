import {
  BIKES,
  DEFAULT_PROGRESS,
  SEGMENT_LENGTH,
  TRACKS,
  TRACK_ORDER,
  UPGRADE_COSTS,
  WEAPON_STATS,
} from '../config';
import type {
  BikeSpec,
  GameScreen,
  InputState,
  PlayerProgress,
  RaceResult,
  RaceState,
  TrackId,
  WeaponType,
} from '../types';
import { AudioEngine } from './AudioEngine';
import { ParticleSystem } from './ParticleSystem';
import { Player } from './Player';
import { Police } from './Police';
import { Renderer } from './Renderer';
import { Rival } from './Rival';
import { Road } from './Road';
import { Traffic } from './Traffic';
import { HudRenderer } from '../ui/HudRenderer';
import { MenuCallbacks, MenuManager } from '../ui/MenuManager';
import { TouchControls } from '../ui/TouchControls';

const STORAGE_KEY = 'road-rash-outlaw-progress-v1';
const LOGICAL_WIDTH = 1280;
const LOGICAL_HEIGHT = 720;
const MAX_DT = 0.05;
const MAX_SUBSTEP = 1 / 120;

const VALID_TRACK_IDS = new Set<TrackId>(TRACK_ORDER);
const VALID_WEAPONS = new Set<WeaponType>(['none', 'bat', 'chain', 'crowbar']);

function createEmptyInput(): InputState {
  return {
    up: false,
    down: false,
    left: false,
    right: false,
    attackLeft: false,
    attackRight: false,
    kick: false,
    nitro: false,
  };
}

function detectTouchDevice(): boolean {
  try {
    const coarse =
      typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    const hasTouch =
      'ontouchstart' in window ||
      (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0);
    return coarse || hasTouch;
  } catch {
    return false;
  }
}

function cloneDefaultProgress(): PlayerProgress {
  return {
    cash: DEFAULT_PROGRESS.cash,
    ownedBikeIds: [...DEFAULT_PROGRESS.ownedBikeIds],
    equippedBikeId: DEFAULT_PROGRESS.equippedBikeId,
    armorLevel: DEFAULT_PROGRESS.armorLevel,
    nitroLevel: DEFAULT_PROGRESS.nitroLevel,
    topSpeedLevel: DEFAULT_PROGRESS.topSpeedLevel,
    accelLevel: DEFAULT_PROGRESS.accelLevel,
    startingWeapon: DEFAULT_PROGRESS.startingWeapon,
    unlockedTracks: [...DEFAULT_PROGRESS.unlockedTracks],
    bestRanks: { ...DEFAULT_PROGRESS.bestRanks },
  };
}

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(value)));
}

function loadProgress(): PlayerProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefaultProgress();
    const parsed = JSON.parse(raw) as Omit<Partial<PlayerProgress>, 'startingWeapon'> & {
      startingWeapon?: string;
    };
    const validBikeIds = new Set(BIKES.map((b) => b.id));

    const ownedBikeIds = Array.isArray(parsed.ownedBikeIds)
      ? parsed.ownedBikeIds.filter((id): id is string => typeof id === 'string' && validBikeIds.has(id))
      : [];
    if (!ownedBikeIds.includes(BIKES[0].id)) {
      ownedBikeIds.unshift(BIKES[0].id);
    }

    const equippedBikeId =
      typeof parsed.equippedBikeId === 'string' && ownedBikeIds.includes(parsed.equippedBikeId)
        ? parsed.equippedBikeId
        : ownedBikeIds[0];

    const unlockedTracks = Array.isArray(parsed.unlockedTracks)
      ? parsed.unlockedTracks.filter((id): id is TrackId => VALID_TRACK_IDS.has(id as TrackId))
      : [];
    if (!unlockedTracks.includes('pacific-coast')) {
      unlockedTracks.unshift('pacific-coast');
    }

    const bestRanks: Partial<Record<TrackId, number>> = {};
    if (parsed.bestRanks && typeof parsed.bestRanks === 'object') {
      for (const tid of TRACK_ORDER) {
        const rankVal = parsed.bestRanks[tid];
        if (typeof rankVal === 'number' && Number.isFinite(rankVal) && rankVal >= 1) {
          bestRanks[tid] = Math.floor(rankVal);
        }
      }
    }

    // Migrate v1 'club' weapon saves cleanly to v2 'bat'
    let startingWeapon: WeaponType = 'none';
    if (parsed.startingWeapon === 'club') {
      startingWeapon = 'bat';
    } else if (
      typeof parsed.startingWeapon === 'string' &&
      VALID_WEAPONS.has(parsed.startingWeapon as WeaponType)
    ) {
      startingWeapon = parsed.startingWeapon as WeaponType;
    }

    return {
      cash:
        typeof parsed.cash === 'number' && Number.isFinite(parsed.cash)
          ? Math.max(0, Math.floor(parsed.cash))
          : DEFAULT_PROGRESS.cash,
      ownedBikeIds,
      equippedBikeId,
      armorLevel: clampInt(parsed.armorLevel, 0, UPGRADE_COSTS.maxArmorLevel, 0),
      nitroLevel: clampInt(parsed.nitroLevel, 0, UPGRADE_COSTS.maxNitroLevel, 0),
      topSpeedLevel: clampInt(parsed.topSpeedLevel, 0, UPGRADE_COSTS.maxTopSpeedLevel, 0),
      accelLevel: clampInt(parsed.accelLevel, 0, UPGRADE_COSTS.maxAccelLevel, 0),
      startingWeapon,
      unlockedTracks,
      bestRanks,
    };
  } catch {
    return cloneDefaultProgress();
  }
}

function saveProgress(progress: PlayerProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

interface ActiveRaceSession {
  road: Road;
  particles: ParticleSystem;
  player: Player;
  rivals: Rival[];
  police: Police;
  traffic: Traffic;
  state: RaceState;
}

export class Game {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly appRoot: HTMLElement | null;
  private readonly width = LOGICAL_WIDTH;
  private readonly height = LOGICAL_HEIGHT;

  private readonly renderer: Renderer;
  private readonly hud: HudRenderer;
  private readonly audio: AudioEngine;
  private readonly menu: MenuManager;
  private readonly touchControls: TouchControls | null;

  private screen: GameScreen = 'title';
  private progress: PlayerProgress;
  private selectedTrack: TrackId = 'pacific-coast';
  private lastResult: RaceResult | null = null;
  private touchEnabled: boolean;

  private raceSession: ActiveRaceSession | null = null;
  private attractSession: ActiveRaceSession;
  private attractTime = 0;

  private settlementPending = false;
  private settlementDelay = 0;
  private lastCountdownAnnounced = 4;
  private lastVibrateMs = 0;

  private rafId = 0;
  private lastFrameTime = 0;
  private running = false;

  private readonly keyInput: InputState = createEmptyInput();
  private touchInput: InputState = createEmptyInput();
  private readonly effectiveInput: InputState = createEmptyInput();

  private readonly boundKeyDown: (e: KeyboardEvent) => void;
  private readonly boundKeyUp: (e: KeyboardEvent) => void;
  private readonly boundUnlockAudio: () => void;
  private readonly boundBlur: () => void;
  private readonly boundVisibilityChange: () => void;
  private readonly boundFullscreenChange: () => void;
  private readonly boundResize: () => void;

  constructor(
    canvas: HTMLCanvasElement,
    uiRoot: HTMLElement,
    touchRoot?: HTMLElement | null,
    appRoot?: HTMLElement | null
  ) {
    this.canvas = canvas;
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    this.appRoot = appRoot ?? document.getElementById('app');

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not acquire 2D rendering context');
    }
    this.ctx = ctx;

    this.progress = loadProgress();
    this.touchEnabled = detectTouchDevice();
    this.renderer = new Renderer(this.ctx, this.width, this.height);
    this.hud = new HudRenderer();
    this.audio = new AudioEngine();

    const callbacks: MenuCallbacks = {
      onStartRace: (trackId?: TrackId) => {
        this.audio.unlock();
        const target = trackId ?? this.selectedTrack;
        if (this.progress.unlockedTracks.includes(target)) {
          this.selectedTrack = target;
        }
        this.startRace(this.selectedTrack);
      },
      onNavigate: (screen: GameScreen) => {
        this.audio.unlock();
        this.navigateTo(screen);
      },
      onSelectTrack: (trackId: TrackId) => {
        this.audio.unlock();
        if (this.progress.unlockedTracks.includes(trackId)) {
          this.selectedTrack = trackId;
          this.attractSession = this.createSession(trackId, true);
          this.renderUi();
        }
      },
      onBuyBike: (bikeId: string) => {
        this.audio.unlock();
        this.buyBike(bikeId);
      },
      onEquipBike: (bikeId: string) => {
        this.audio.unlock();
        this.equipBike(bikeId);
      },
      onBuyArmorUpgrade: () => {
        this.audio.unlock();
        this.buyArmorUpgrade();
      },
      onBuyNitroUpgrade: () => {
        this.audio.unlock();
        this.buyNitroUpgrade();
      },
      onBuyTopSpeedUpgrade: () => {
        this.audio.unlock();
        this.buyTopSpeedUpgrade();
      },
      onBuyAccelUpgrade: () => {
        this.audio.unlock();
        this.buyAccelUpgrade();
      },
      onSelectWeapon: (weapon: WeaponType) => {
        this.audio.unlock();
        this.selectWeapon(weapon);
      },
      onResume: () => {
        this.audio.unlock();
        this.resumeRace();
      },
      onRestart: () => {
        this.audio.unlock();
        this.startRace(this.selectedTrack);
      },
      onToggleMute: () => {
        this.audio.unlock();
        this.toggleMute();
      },
      onToggleBgm: () => {
        this.audio.unlock();
        this.toggleBgm();
      },
      onToggleTouchControls: () => {
        this.audio.unlock();
        this.toggleTouchControls();
      },
      onResetProgress: () => {
        this.audio.unlock();
        this.resetProgress();
      },
    };

    this.menu = new MenuManager(uiRoot, callbacks);

    const resolvedTouchRoot = touchRoot ?? document.getElementById('touch-root');
    this.touchControls = resolvedTouchRoot
      ? new TouchControls(resolvedTouchRoot, {
          onInputChange: (nextTouchInput: InputState) => {
            this.touchInput = { ...nextTouchInput };
          },
          onPause: () => {
            this.audio.unlock();
            this.pauseRace();
          },
          onToggleMute: () => {
            this.audio.unlock();
            this.toggleMute();
          },
          onToggleBgm: () => {
            this.audio.unlock();
            this.toggleBgm();
          },
          onToggleFullscreen: () => {
            this.audio.unlock();
            this.toggleFullscreen();
          },
          onUserGesture: () => {
            this.audio.unlock();
          },
        })
      : null;

    this.attractSession = this.createSession(this.selectedTrack, true);

    this.boundKeyDown = (e: KeyboardEvent) => this.handleKeyDown(e);
    this.boundKeyUp = (e: KeyboardEvent) => this.handleKeyUp(e);
    this.boundUnlockAudio = () => this.audio.unlock();
    this.boundBlur = () => this.clearInput();
    this.boundVisibilityChange = () => {
      if (document.hidden && this.screen === 'racing') {
        this.pauseRace();
      }
    };
    this.boundFullscreenChange = () => this.syncFullscreenState();
    this.boundResize = () => this.renderer.resize(this.width, this.height);
  }

  public start(): void {
    if (this.running) return;
    this.running = true;

    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
    window.addEventListener('pointerdown', this.boundUnlockAudio, { passive: true });
    window.addEventListener('touchstart', this.boundUnlockAudio, { passive: true });
    window.addEventListener('blur', this.boundBlur);
    document.addEventListener('visibilitychange', this.boundVisibilityChange);
    document.addEventListener('fullscreenchange', this.boundFullscreenChange);
    window.addEventListener('resize', this.boundResize);

    this.syncLayoutState();
    this.syncFullscreenState();
    this.renderUi();
    this.lastFrameTime = performance.now();
    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  public destroy(): void {
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    window.removeEventListener('pointerdown', this.boundUnlockAudio);
    window.removeEventListener('touchstart', this.boundUnlockAudio);
    window.removeEventListener('blur', this.boundBlur);
    document.removeEventListener('visibilitychange', this.boundVisibilityChange);
    document.removeEventListener('fullscreenchange', this.boundFullscreenChange);
    window.removeEventListener('resize', this.boundResize);
    this.touchControls?.destroy();
    this.audio.stopAll();
  }

  private getEquippedBike(): BikeSpec {
    return BIKES.find((b) => b.id === this.progress.equippedBikeId) ?? BIKES[0];
  }

  private vibrate(durationMs: number): void {
    if (!this.touchEnabled) return;
    const now = performance.now();
    if (now - this.lastVibrateMs < 90) return;
    this.lastVibrateMs = now;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(durationMs);
      }
    } catch {
      // Ignore browsers that block or disallow vibration
    }
  }

  private isFullscreenActive(): boolean {
    try {
      return Boolean(document.fullscreenElement);
    } catch {
      return false;
    }
  }

  private toggleFullscreen(): void {
    try {
      if (this.isFullscreenActive()) {
        if (typeof document.exitFullscreen === 'function') {
          void document.exitFullscreen().catch(() => {});
        }
      } else {
        const target = this.appRoot ?? document.documentElement;
        if (target && typeof target.requestFullscreen === 'function') {
          void target.requestFullscreen().catch(() => {});
        }
      }
    } catch {
      // Ignore unsupported fullscreen environments
    }
  }

  private syncFullscreenState(): void {
    this.touchControls?.updateFullscreenState(this.isFullscreenActive());
  }

  private syncLayoutState(): void {
    const isRacing = this.screen === 'racing';
    if (this.appRoot) {
      this.appRoot.classList.toggle('is-racing', isRacing);
      this.appRoot.classList.toggle('touch-enabled', this.touchEnabled);
    }
    this.touchControls?.setVisible(isRacing && this.touchEnabled);
    this.touchControls?.updateAudioState(this.audio.isMuted(), this.audio.isBgmEnabled());
    this.menu.updateTouchButton(this.touchEnabled);
  }

  private createSession(trackId: TrackId, isAttract: boolean): ActiveRaceSession {
    const track = TRACKS[trackId] ?? TRACKS['pacific-coast'];
    const road = new Road(track, SEGMENT_LENGTH);
    const particles = new ParticleSystem();
    const bike = this.getEquippedBike();
    const player = new Player(bike, this.progress);
    const rivals = Rival.createPack(track, bike);
    const police = new Police();
    const traffic = new Traffic(track, road.trackLength, road.segmentLength);

    if (isAttract) {
      player.data.z = road.segmentLength * 8;
      player.data.speed = player.data.maxSpeed * 0.62;
      player.data.gear = 3;
      player.data.rpm = 0.62;
    }

    const state: RaceState = {
      track,
      segments: road.segments,
      trackLength: road.trackLength,
      segmentLength: road.segmentLength,
      player: player.data,
      rivals: rivals.map((r) => r.data),
      cops: police.units,
      traffic: traffic.vehicles,
      particles: [],
      floatingTexts: [],
      soundQueue: [],
      countdown: isAttract ? 0 : 3.2,
      raceTime: 0,
      cameraShake: 0,
      hitStopTimer: 0,
      fovZoom: 0,
      offroadBump: 0,
      chaosLevel: 0,
      activeRivalId: null,
      copWarning: false,
      speedLinesAlpha: isAttract ? 0.12 : 0,
      bannerText: null,
      bannerColor: '#ffd13b',
      bannerTimer: 0,
      finished: false,
    };

    return { road, particles, player, rivals, police, traffic, state };
  }

  private startRace(trackId: TrackId): void {
    this.clearInput();
    this.lastResult = null;
    this.settlementPending = false;
    this.settlementDelay = 0;
    this.lastCountdownAnnounced = 4;

    this.raceSession = this.createSession(trackId, false);
    this.screen = 'racing';
    this.syncLayoutState();
    this.renderUi();
  }

  private navigateTo(screen: GameScreen): void {
    if (screen === 'racing') {
      if (this.raceSession && this.screen === 'paused') {
        this.resumeRace();
      } else {
        this.startRace(this.selectedTrack);
      }
      return;
    }

    this.clearInput();
    if (screen !== 'paused') {
      this.raceSession = null;
      this.settlementPending = false;
      this.audio.updateEngine(0, 0, 1, false, false, false, 0);
      this.attractSession = this.createSession(this.selectedTrack, true);
    }

    this.screen = screen;
    this.syncLayoutState();
    this.renderUi();
  }

  private pauseRace(): void {
    if (this.screen !== 'racing' || !this.raceSession || this.settlementPending) return;
    this.clearInput();
    this.screen = 'paused';
    this.audio.updateEngine(0, 0, 1, false, false, false, 0);
    this.syncLayoutState();
    this.renderUi();
  }

  private resumeRace(): void {
    if (this.screen !== 'paused' || !this.raceSession) return;
    this.clearInput();
    this.screen = 'racing';
    this.lastFrameTime = performance.now();
    this.syncLayoutState();
    this.renderUi();
  }

  private toggleMute(): void {
    this.audio.setMuted(!this.audio.isMuted());
    this.menu.updateAudioButtons(this.audio.isMuted(), this.audio.isBgmEnabled());
    this.touchControls?.updateAudioState(this.audio.isMuted(), this.audio.isBgmEnabled());
  }

  private toggleBgm(): void {
    this.audio.setBgmEnabled(!this.audio.isBgmEnabled());
    this.menu.updateAudioButtons(this.audio.isMuted(), this.audio.isBgmEnabled());
    this.touchControls?.updateAudioState(this.audio.isMuted(), this.audio.isBgmEnabled());
  }

  private toggleTouchControls(): void {
    this.touchEnabled = !this.touchEnabled;
    if (!this.touchEnabled) {
      this.touchInput = createEmptyInput();
      this.touchControls?.resetInput();
    }
    this.syncLayoutState();
  }

  private buyBike(bikeId: string): void {
    const bike = BIKES.find((b) => b.id === bikeId);
    if (!bike) return;
    if (this.progress.ownedBikeIds.includes(bike.id)) {
      this.equipBike(bike.id);
      return;
    }
    if (this.progress.cash < bike.price) return;

    this.progress.cash -= bike.price;
    this.progress.ownedBikeIds.push(bike.id);
    this.progress.equippedBikeId = bike.id;
    saveProgress(this.progress);
    this.attractSession = this.createSession(this.selectedTrack, true);
    this.renderUi();
  }

  private equipBike(bikeId: string): void {
    if (!this.progress.ownedBikeIds.includes(bikeId)) return;
    this.progress.equippedBikeId = bikeId;
    saveProgress(this.progress);
    this.attractSession = this.createSession(this.selectedTrack, true);
    this.renderUi();
  }

  private buyArmorUpgrade(): void {
    const lvl = this.progress.armorLevel;
    if (lvl >= UPGRADE_COSTS.maxArmorLevel) return;
    const cost = UPGRADE_COSTS.armor[lvl];
    if (this.progress.cash < cost) return;

    this.progress.cash -= cost;
    this.progress.armorLevel = lvl + 1;
    saveProgress(this.progress);
    this.renderUi();
  }

  private buyNitroUpgrade(): void {
    const lvl = this.progress.nitroLevel;
    if (lvl >= UPGRADE_COSTS.maxNitroLevel) return;
    const cost = UPGRADE_COSTS.nitro[lvl];
    if (this.progress.cash < cost) return;

    this.progress.cash -= cost;
    this.progress.nitroLevel = lvl + 1;
    saveProgress(this.progress);
    this.renderUi();
  }

  private buyTopSpeedUpgrade(): void {
    const lvl = this.progress.topSpeedLevel;
    if (lvl >= UPGRADE_COSTS.maxTopSpeedLevel) return;
    const cost = UPGRADE_COSTS.topSpeed[lvl];
    if (this.progress.cash < cost) return;

    this.progress.cash -= cost;
    this.progress.topSpeedLevel = lvl + 1;
    saveProgress(this.progress);
    this.renderUi();
  }

  private buyAccelUpgrade(): void {
    const lvl = this.progress.accelLevel;
    if (lvl >= UPGRADE_COSTS.maxAccelLevel) return;
    const cost = UPGRADE_COSTS.accel[lvl];
    if (this.progress.cash < cost) return;

    this.progress.cash -= cost;
    this.progress.accelLevel = lvl + 1;
    saveProgress(this.progress);
    this.renderUi();
  }

  private selectWeapon(weapon: WeaponType): void {
    if (!VALID_WEAPONS.has(weapon)) return;
    if (this.progress.startingWeapon === weapon) return;

    const cost = weapon === 'none' ? 0 : WEAPON_STATS[weapon].price;
    if (this.progress.cash < cost) return;

    this.progress.cash -= cost;
    this.progress.startingWeapon = weapon;
    saveProgress(this.progress);
    this.renderUi();
  }

  private resetProgress(): void {
    this.progress = cloneDefaultProgress();
    this.selectedTrack = 'pacific-coast';
    this.lastResult = null;
    saveProgress(this.progress);
    this.attractSession = this.createSession(this.selectedTrack, true);
    this.renderUi();
  }

  private renderUi(): void {
    this.menu.renderScreen(this.screen, this.progress, this.selectedTrack, this.lastResult);
    this.menu.updateAudioButtons(this.audio.isMuted(), this.audio.isBgmEnabled());
    this.menu.updateTouchButton(this.touchEnabled);
  }

  private clearInput(): void {
    this.keyInput.up = false;
    this.keyInput.down = false;
    this.keyInput.left = false;
    this.keyInput.right = false;
    this.keyInput.attackLeft = false;
    this.keyInput.attackRight = false;
    this.keyInput.kick = false;
    this.keyInput.nitro = false;

    this.touchInput = createEmptyInput();
    this.touchControls?.resetInput();
  }

  private computeEffectiveInput(): InputState {
    const activeTouch = this.touchEnabled ? this.touchInput : null;
    const autoGas =
      this.touchEnabled && this.touchControls ? this.touchControls.isAutoGas() : false;

    const brake = this.keyInput.down || Boolean(activeTouch?.down);
    const gas = brake ? false : this.keyInput.up || Boolean(activeTouch?.up) || autoGas;

    this.effectiveInput.up = gas;
    this.effectiveInput.down = brake;
    this.effectiveInput.left = this.keyInput.left || Boolean(activeTouch?.left);
    this.effectiveInput.right = this.keyInput.right || Boolean(activeTouch?.right);
    this.effectiveInput.attackLeft = this.keyInput.attackLeft || Boolean(activeTouch?.attackLeft);
    this.effectiveInput.attackRight = this.keyInput.attackRight || Boolean(activeTouch?.attackRight);
    this.effectiveInput.kick = this.keyInput.kick || Boolean(activeTouch?.kick);
    this.effectiveInput.nitro = this.keyInput.nitro || Boolean(activeTouch?.nitro);
    return this.effectiveInput;
  }

  private handleKeyDown(e: KeyboardEvent): void {
    this.audio.unlock();

    const code = e.code;
    if (
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'Space'
    ) {
      e.preventDefault();
    }

    if (!e.repeat) {
      if (code === 'Escape' || code === 'KeyP') {
        if (this.screen === 'racing') {
          this.pauseRace();
          return;
        }
        if (this.screen === 'paused') {
          this.resumeRace();
          return;
        }
      }
      if (code === 'KeyM') {
        this.toggleMute();
        return;
      }
      if (code === 'KeyB') {
        this.toggleBgm();
        return;
      }
    }

    this.setKeyState(code, true);
  }

  private handleKeyUp(e: KeyboardEvent): void {
    this.setKeyState(e.code, false);
  }

  private setKeyState(code: string, pressed: boolean): void {
    switch (code) {
      case 'ArrowUp':
      case 'KeyW':
        this.keyInput.up = pressed;
        break;
      case 'ArrowDown':
      case 'KeyS':
        this.keyInput.down = pressed;
        break;
      case 'ArrowLeft':
      case 'KeyA':
        this.keyInput.left = pressed;
        break;
      case 'ArrowRight':
      case 'KeyD':
        this.keyInput.right = pressed;
        break;
      case 'KeyJ':
      case 'KeyZ':
        this.keyInput.attackLeft = pressed;
        break;
      case 'KeyK':
      case 'KeyX':
        this.keyInput.attackRight = pressed;
        break;
      case 'KeyL':
      case 'KeyC':
        this.keyInput.kick = pressed;
        break;
      case 'Space':
      case 'ShiftLeft':
      case 'ShiftRight':
        this.keyInput.nitro = pressed;
        break;
      default:
        break;
    }
  }

  private loop(now: number): void {
    if (!this.running) return;

    const rawDt = (now - this.lastFrameTime) / 1000;
    this.lastFrameTime = now;
    const dt = Math.min(Math.max(rawDt, 0), MAX_DT);

    if (this.screen === 'racing' && this.raceSession) {
      this.updateRacing(this.raceSession, dt);
      this.renderer.render(this.raceSession.state);
      this.hud.render(this.ctx, this.width, this.height, this.raceSession.state, this.progress);
    } else if (this.screen === 'paused' && this.raceSession) {
      this.renderer.render(this.raceSession.state);
      this.hud.render(this.ctx, this.width, this.height, this.raceSession.state, this.progress);
    } else {
      this.updateAttractMode(dt);
      this.renderer.render(this.attractSession.state);
    }

    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  private updateAttractMode(dt: number): void {
    const { road, state } = this.attractSession;
    this.attractTime += dt;

    const player = state.player;
    const cruiseSpeed = player.maxSpeed * 0.64;
    player.speed = cruiseSpeed;
    player.z += cruiseSpeed * dt;

    const wrapLimit = road.trackLength - road.segmentLength * 35;
    if (player.z >= wrapLimit) {
      player.z = road.segmentLength * 8;
    }

    const seg = road.findSegment(player.z);
    const targetX = Math.sin(this.attractTime * 0.55) * 0.34;
    const alpha = 1 - Math.exp(-2.4 * dt);
    player.x += (targetX - player.x) * alpha;
    player.lean = Math.max(-0.7, Math.min(0.7, -seg.curve * 0.14 + (targetX - player.x) * 1.4));
    player.y = seg.p1.world.y;

    for (let i = 0; i < state.rivals.length; i++) {
      const rival = state.rivals[i];
      rival.speed = rival.maxSpeed * (0.58 + (i % 3) * 0.05);
      rival.z += rival.speed * dt;
      if (rival.z >= wrapLimit) {
        rival.z = road.segmentLength * (10 + i * 5);
      }
      const rSeg = road.findSegment(rival.z);
      rival.y = rSeg.p1.world.y;
    }

    for (let i = 0; i < state.traffic.length; i++) {
      const car = state.traffic[i];
      car.z += (car.oncoming ? -car.speed : car.speed) * dt;
      if (car.z < 0) car.z += road.trackLength;
      if (car.z >= road.trackLength) car.z -= road.trackLength;
    }
  }

  private drainSoundQueue(state: RaceState): void {
    while (state.soundQueue.length > 0) {
      const ev = state.soundQueue.shift();
      if (ev) {
        this.audio.playEvent(ev);
        if (ev.type === 'crash' || ev.type === 'ko' || ev.type === 'busted') {
          this.vibrate(50);
        }
      }
    }
  }

  private updateRacing(session: ActiveRaceSession, dt: number): void {
    const { road, particles, player: playerObj, rivals, police, traffic, state } = session;
    const input = this.computeEffectiveInput();

    // 50ms Hit-Stop freeze-frame on heavy melee impacts (still drain SFX & render micro-shake)
    if (state.hitStopTimer > 0) {
      state.hitStopTimer = Math.max(0, state.hitStopTimer - dt);
      this.drainSoundQueue(state);
      return;
    }

    const prevHitStop = state.hitStopTimer;

    // Sub-step physics & combat at <= 1/120s for identical feel on 60Hz/120Hz/144Hz displays
    const subSteps = Math.max(1, Math.ceil(dt / MAX_SUBSTEP));
    const stepDt = dt / subSteps;

    for (let s = 0; s < subSteps; s++) {
      if (state.hitStopTimer > 0) {
        break;
      }

      if (state.countdown > 0) {
        state.countdown = Math.max(0, state.countdown - stepDt);
        const ceilSec = Math.ceil(state.countdown);
        if (ceilSec < this.lastCountdownAnnounced && ceilSec > 0) {
          this.lastCountdownAnnounced = ceilSec;
          state.soundQueue.push({ type: 'countdown', intensity: 0.75 });
        }
        if (state.countdown === 0 && this.lastCountdownAnnounced > 0) {
          this.lastCountdownAnnounced = 0;
          state.soundQueue.push({ type: 'go', intensity: 1.0 });
        }
      } else if (!this.settlementPending && !state.finished) {
        state.raceTime += stepDt;
      }

      playerObj.update(state, road, particles, input, stepDt);

      for (let i = 0; i < rivals.length; i++) {
        rivals[i].update(state, road, traffic, particles, stepDt);
      }

      police.update(state, road, playerObj, particles, stepDt);
      traffic.update(state, playerObj, rivals, particles, stepDt);
      Rival.resolveCombat(state, playerObj, rivals, police, particles, stepDt);
      particles.update(state, stepDt);
    }

    if (prevHitStop <= 0 && state.hitStopTimer > 0) {
      this.vibrate(20);
    }

    this.drainSoundQueue(state);

    // Continuous motorcycle engine, tire screech, and siren synthesis
    const player = state.player;
    const speedRatio = Math.min(1.3, player.speed / Math.max(1, player.maxSpeed));
    const isCrashing = player.state === 'crashing' || player.state === 'running-to-bike';
    const steeringIntensity =
      (input.left || input.right) && speedRatio > 0.35 ? Math.min(1, Math.abs(player.lean)) : 0;

    this.audio.updateEngine(
      speedRatio,
      player.rpm,
      player.gear,
      !this.settlementPending,
      isCrashing,
      state.copWarning,
      steeringIntensity
    );

    // Check race end conditions: finish line, busted by police, or bike wrecked
    const isBusted = player.state === 'busted';
    const isWrecked = !isBusted && player.bikeHp <= 0;
    const isFinished =
      state.finished || player.finished || player.state === 'finished' || player.z >= state.trackLength;

    if (!this.settlementPending && (isBusted || isWrecked || isFinished)) {
      this.settlementPending = true;
      this.settlementDelay = 1.65;
      state.finished = true;

      if (isBusted) {
        if (!state.bannerText) {
          state.bannerText = 'BUSTED!';
          state.bannerColor = '#ff3556';
          state.bannerTimer = 1.65;
          this.audio.playEvent({ type: 'busted', intensity: 1 });
          this.vibrate(50);
        }
      } else if (isWrecked) {
        player.speed = 0;
        if (!state.bannerText) {
          state.bannerText = 'WRECKED!';
          state.bannerColor = '#ff4d2e';
          state.bannerTimer = 1.65;
          this.audio.playEvent({ type: 'crash', intensity: 1 });
          this.vibrate(50);
        }
      } else {
        player.finished = true;
        player.state = 'finished';
        if (player.finishTime <= 0) {
          player.finishTime = state.raceTime;
        }
        if (!state.bannerText) {
          state.bannerText = 'FINISH!';
          state.bannerColor = '#ffd13b';
          state.bannerTimer = 1.65;
          this.audio.playEvent({ type: 'finish', intensity: 1 });
        }
      }
    }

    if (this.settlementPending) {
      this.settlementDelay -= dt;
      if (this.settlementDelay <= 0) {
        this.finishRaceAndSettle();
      }
    }
  }

  private finishRaceAndSettle(): void {
    const session = this.raceSession;
    if (!session) return;

    const { state } = session;
    const player = state.player;
    const track = state.track;
    const equippedBike = this.getEquippedBike();

    const busted = player.state === 'busted';
    const wrecked = !busted && player.bikeHp <= 0;
    const totalRacers = 1 + state.rivals.length;
    const rank = Math.max(1, Math.min(totalRacers, Math.round(player.rank || totalRacers)));
    const finishTime = player.finishTime > 0 ? player.finishTime : state.raceTime;

    const prizeMoney = busted || wrecked ? 0 : track.prizePool[rank - 1] ?? 0;
    const knockdowns = Math.max(0, player.knockdowns);
    const koBonus = knockdowns * UPGRADE_COSTS.koBonusPerKnockdown;

    const maxBikeHp = equippedBike.armor + this.progress.armorLevel * 25;
    const damageRatio = Math.max(0, Math.min(1, 1 - player.bikeHp / Math.max(1, maxBikeHp)));
    const repairCost = wrecked
      ? UPGRADE_COSTS.maxRepairCost
      : Math.round(damageRatio * UPGRADE_COSTS.maxRepairCost * 0.7);

    const trackIdx = Math.max(0, TRACK_ORDER.indexOf(track.id));
    const copFine = busted ? Math.round(UPGRADE_COSTS.copFineBase * (1 + trackIdx * 0.4)) : 0;

    const netCash = prizeMoney + koBonus - repairCost - copFine;
    this.progress.cash = Math.max(0, this.progress.cash + netCash);

    if (!busted && !wrecked) {
      const prevBest = this.progress.bestRanks[track.id];
      if (prevBest === undefined || rank < prevBest) {
        this.progress.bestRanks[track.id] = rank;
      }
    }

    let unlockedNextTrack: TrackId | null = null;
    if (!busted && !wrecked && rank <= 3) {
      const nextTrack = TRACK_ORDER[trackIdx + 1];
      if (nextTrack && !this.progress.unlockedTracks.includes(nextTrack)) {
        this.progress.unlockedTracks.push(nextTrack);
        unlockedNextTrack = nextTrack;
      }
    }

    saveProgress(this.progress);

    this.lastResult = {
      trackId: track.id,
      rank,
      totalRacers,
      finishTime,
      prizeMoney,
      koBonus,
      knockdowns,
      repairCost,
      copFine,
      netCash,
      busted,
      wrecked,
      unlockedNextTrack,
    };

    this.settlementPending = false;
    this.raceSession = null;
    this.clearInput();
    this.audio.updateEngine(0, 0, 1, false, false, false, 0);
    this.attractSession = this.createSession(this.selectedTrack, true);

    this.screen = 'results';
    this.syncLayoutState();
    this.renderUi();
  }
}
