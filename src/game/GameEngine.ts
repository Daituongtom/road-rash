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
import { createInitialRacers, updateCombatAndAI } from './CombatAndAI';
import { updatePlayerPhysics } from './Physics';
import { Renderer } from './Renderer';
import { buildTrack, findSegment } from './RoadTrack';
import { HudRenderer } from '../ui/HudRenderer';
import { MenuCallbacks, MenuManager } from '../ui/MenuManager';

const STORAGE_KEY = 'road-rash-outlaw-progress-v1';
const LOGICAL_WIDTH = 1280;
const LOGICAL_HEIGHT = 720;

const VALID_TRACK_IDS = new Set<TrackId>(TRACK_ORDER);
const VALID_WEAPONS = new Set<WeaponType>(['none', 'club', 'chain', 'crowbar']);

function cloneDefaultProgress(): PlayerProgress {
  return {
    cash: DEFAULT_PROGRESS.cash,
    ownedBikeIds: [...DEFAULT_PROGRESS.ownedBikeIds],
    equippedBikeId: DEFAULT_PROGRESS.equippedBikeId,
    armorLevel: DEFAULT_PROGRESS.armorLevel,
    nitroLevel: DEFAULT_PROGRESS.nitroLevel,
    startingWeapon: DEFAULT_PROGRESS.startingWeapon,
    unlockedTracks: [...DEFAULT_PROGRESS.unlockedTracks],
    bestRanks: { ...DEFAULT_PROGRESS.bestRanks },
  };
}

function loadProgress(): PlayerProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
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

    const startingWeapon: WeaponType =
      typeof parsed.startingWeapon === 'string' && VALID_WEAPONS.has(parsed.startingWeapon as WeaponType)
        ? (parsed.startingWeapon as WeaponType)
        : 'none';

    return {
      cash: typeof parsed.cash === 'number' && Number.isFinite(parsed.cash) ? Math.max(0, Math.floor(parsed.cash)) : DEFAULT_PROGRESS.cash,
      ownedBikeIds,
      equippedBikeId,
      armorLevel:
        typeof parsed.armorLevel === 'number' && Number.isFinite(parsed.armorLevel)
          ? Math.max(0, Math.min(UPGRADE_COSTS.maxArmorLevel, Math.floor(parsed.armorLevel)))
          : 0,
      nitroLevel:
        typeof parsed.nitroLevel === 'number' && Number.isFinite(parsed.nitroLevel)
          ? Math.max(0, Math.min(UPGRADE_COSTS.maxNitroLevel, Math.floor(parsed.nitroLevel)))
          : 0,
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
    // Ignore storage quota / private-mode restrictions
  }
}

export class GameEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly width = LOGICAL_WIDTH;
  private readonly height = LOGICAL_HEIGHT;

  private readonly renderer: Renderer;
  private readonly hud: HudRenderer;
  private readonly audio: AudioEngine;
  private readonly menu: MenuManager;

  private screen: GameScreen = 'title';
  private progress: PlayerProgress;
  private selectedTrack: TrackId = 'pacific-coast';
  private lastResult: RaceResult | null = null;

  private raceState: RaceState | null = null;
  private attractState: RaceState;
  private attractTime = 0;

  private settlementPending = false;
  private settlementDelay = 0;
  private lastCountdownAnnounced = 4;

  private rafId = 0;
  private lastFrameTime = 0;
  private running = false;

  private readonly input: InputState = {
    up: false,
    down: false,
    left: false,
    right: false,
    punch: false,
    kick: false,
    weapon: false,
    nitro: false,
  };

  private readonly boundKeyDown: (e: KeyboardEvent) => void;
  private readonly boundKeyUp: (e: KeyboardEvent) => void;
  private readonly boundUnlockAudio: () => void;
  private readonly boundBlur: () => void;
  private readonly boundResize: () => void;

  constructor(canvas: HTMLCanvasElement, uiRoot: HTMLElement) {
    this.canvas = canvas;
    this.canvas.width = this.width;
    this.canvas.height = this.height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not acquire 2D rendering context');
    }
    this.ctx = ctx;

    this.progress = loadProgress();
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
          this.attractState = this.createAttractState(trackId);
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
      onResetProgress: () => {
        this.audio.unlock();
        this.resetProgress();
      },
    };

    this.menu = new MenuManager(uiRoot, callbacks);
    this.attractState = this.createAttractState(this.selectedTrack);

    this.boundKeyDown = (e: KeyboardEvent) => this.handleKeyDown(e);
    this.boundKeyUp = (e: KeyboardEvent) => this.handleKeyUp(e);
    this.boundUnlockAudio = () => this.audio.unlock();
    this.boundBlur = () => this.clearInput();
    this.boundResize = () => this.renderer.resize(this.width, this.height);
  }

  public start(): void {
    if (this.running) return;
    this.running = true;

    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
    window.addEventListener('pointerdown', this.boundUnlockAudio, { passive: true });
    window.addEventListener('blur', this.boundBlur);
    window.addEventListener('resize', this.boundResize);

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
    window.removeEventListener('blur', this.boundBlur);
    window.removeEventListener('resize', this.boundResize);
    this.audio.stopAll();
  }

  private getEquippedBike(): BikeSpec {
    return BIKES.find((b) => b.id === this.progress.equippedBikeId) ?? BIKES[0];
  }

  private createAttractState(trackId: TrackId): RaceState {
    const track = TRACKS[trackId] ?? TRACKS['pacific-coast'];
    const { segments, trackLength } = buildTrack(track, SEGMENT_LENGTH);
    const bike = this.getEquippedBike();
    const initial = createInitialRacers(track, bike, this.progress);

    initial.player.z = SEGMENT_LENGTH * 8;
    initial.player.speed = bike.maxSpeed * 0.62;
    initial.player.gear = 3;
    initial.player.rpm = 0.62;

    return {
      track,
      segments,
      trackLength,
      segmentLength: SEGMENT_LENGTH,
      player: initial.player,
      rivals: initial.rivals,
      cops: initial.cops,
      traffic: initial.traffic,
      particles: [],
      floatingTexts: [],
      soundQueue: [],
      countdown: 0,
      raceTime: 0,
      cameraShake: 0,
      activeRivalId: null,
      copWarning: false,
      speedLinesAlpha: 0.12,
      bannerText: null,
      bannerColor: '#ffd13b',
      bannerTimer: 0,
      finished: false,
    };
  }

  private startRace(trackId: TrackId): void {
    const track = TRACKS[trackId] ?? TRACKS['pacific-coast'];
    const { segments, trackLength } = buildTrack(track, SEGMENT_LENGTH);
    const bike = this.getEquippedBike();
    const initial = createInitialRacers(track, bike, this.progress);

    this.clearInput();
    this.lastResult = null;
    this.settlementPending = false;
    this.settlementDelay = 0;
    this.lastCountdownAnnounced = 4;

    this.raceState = {
      track,
      segments,
      trackLength,
      segmentLength: SEGMENT_LENGTH,
      player: initial.player,
      rivals: initial.rivals,
      cops: initial.cops,
      traffic: initial.traffic,
      particles: [],
      floatingTexts: [],
      soundQueue: [],
      countdown: 3.2,
      raceTime: 0,
      cameraShake: 0,
      activeRivalId: null,
      copWarning: false,
      speedLinesAlpha: 0,
      bannerText: null,
      bannerColor: '#ffd13b',
      bannerTimer: 0,
      finished: false,
    };

    this.screen = 'racing';
    this.renderUi();
  }

  private navigateTo(screen: GameScreen): void {
    if (screen === 'racing') {
      if (this.raceState && this.screen === 'paused') {
        this.resumeRace();
      } else {
        this.startRace(this.selectedTrack);
      }
      return;
    }

    this.clearInput();
    if (screen !== 'paused') {
      this.raceState = null;
      this.settlementPending = false;
      this.audio.updateEngine(0, 0, 1, false, false, false, 0);
      this.attractState = this.createAttractState(this.selectedTrack);
    }

    this.screen = screen;
    this.renderUi();
  }

  private pauseRace(): void {
    if (this.screen !== 'racing' || !this.raceState || this.settlementPending) return;
    this.clearInput();
    this.screen = 'paused';
    this.audio.updateEngine(0, 0, 1, false, false, false, 0);
    this.renderUi();
  }

  private resumeRace(): void {
    if (this.screen !== 'paused' || !this.raceState) return;
    this.clearInput();
    this.screen = 'racing';
    this.lastFrameTime = performance.now();
    this.renderUi();
  }

  private toggleMute(): void {
    this.audio.setMuted(!this.audio.isMuted());
    this.menu.updateAudioButtons(this.audio.isMuted(), this.audio.isBgmEnabled());
  }

  private toggleBgm(): void {
    this.audio.setBgmEnabled(!this.audio.isBgmEnabled());
    this.menu.updateAudioButtons(this.audio.isMuted(), this.audio.isBgmEnabled());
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
    this.attractState = this.createAttractState(this.selectedTrack);
    this.renderUi();
  }

  private equipBike(bikeId: string): void {
    if (!this.progress.ownedBikeIds.includes(bikeId)) return;
    this.progress.equippedBikeId = bikeId;
    saveProgress(this.progress);
    this.attractState = this.createAttractState(this.selectedTrack);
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
    this.attractState = this.createAttractState(this.selectedTrack);
    this.renderUi();
  }

  private renderUi(): void {
    this.menu.renderScreen(this.screen, this.progress, this.selectedTrack, this.lastResult);
    this.menu.updateAudioButtons(this.audio.isMuted(), this.audio.isBgmEnabled());
  }

  private clearInput(): void {
    this.input.up = false;
    this.input.down = false;
    this.input.left = false;
    this.input.right = false;
    this.input.punch = false;
    this.input.kick = false;
    this.input.weapon = false;
    this.input.nitro = false;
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
        this.input.up = pressed;
        break;
      case 'ArrowDown':
      case 'KeyS':
        this.input.down = pressed;
        break;
      case 'ArrowLeft':
      case 'KeyA':
        this.input.left = pressed;
        break;
      case 'ArrowRight':
      case 'KeyD':
        this.input.right = pressed;
        break;
      case 'KeyZ':
      case 'KeyJ':
      case 'Space':
        this.input.punch = pressed;
        break;
      case 'KeyX':
      case 'KeyK':
        this.input.kick = pressed;
        break;
      case 'KeyC':
      case 'KeyL':
        this.input.weapon = pressed;
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
        this.input.nitro = pressed;
        break;
      default:
        break;
    }
  }

  private loop(now: number): void {
    if (!this.running) return;

    const rawDt = (now - this.lastFrameTime) / 1000;
    this.lastFrameTime = now;
    const dt = Math.min(Math.max(rawDt, 0), 0.05);

    if (this.screen === 'racing' && this.raceState) {
      this.updateRacing(this.raceState, dt);
      this.renderer.render(this.raceState);
      this.hud.render(this.ctx, this.width, this.height, this.raceState, this.progress);
    } else if (this.screen === 'paused' && this.raceState) {
      this.renderer.render(this.raceState);
      this.hud.render(this.ctx, this.width, this.height, this.raceState, this.progress);
    } else {
      this.updateAttractMode(dt);
      this.renderer.render(this.attractState);
    }

    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }

  private updateAttractMode(dt: number): void {
    const state = this.attractState;
    this.attractTime += dt;

    const player = state.player;
    const cruiseSpeed = player.maxSpeed * 0.64;
    player.speed = cruiseSpeed;
    player.z += cruiseSpeed * dt;

    const wrapLimit = state.trackLength - state.segmentLength * 35;
    if (player.z >= wrapLimit) {
      player.z = state.segmentLength * 8;
    }

    const seg = findSegment(state.segments, state.segmentLength, player.z);
    const targetX = Math.sin(this.attractTime * 0.55) * 0.34;
    player.x += (targetX - player.x) * Math.min(1, dt * 2.4);
    player.lean = Math.max(-0.7, Math.min(0.7, -seg.curve * 0.14 + (targetX - player.x) * 1.4));
    player.y = seg.p1.world.y;

    for (let i = 0; i < state.rivals.length; i++) {
      const rival = state.rivals[i];
      rival.speed = rival.maxSpeed * (0.58 + (i % 3) * 0.05);
      rival.z += rival.speed * dt;
      if (rival.z >= wrapLimit) {
        rival.z = state.segmentLength * (10 + i * 6);
      }
      const rSeg = findSegment(state.segments, state.segmentLength, rival.z);
      rival.y = rSeg.p1.world.y;
    }

    for (let i = 0; i < state.traffic.length; i++) {
      const car = state.traffic[i];
      car.z += (car.oncoming ? -car.speed : car.speed) * dt;
      if (car.z < 0) car.z += state.trackLength;
      if (car.z >= state.trackLength) car.z -= state.trackLength;
    }
  }

  private updateRacing(state: RaceState, dt: number): void {
    // Handle 3-2-1-GO countdown
    if (state.countdown > 0) {
      state.countdown = Math.max(0, state.countdown - dt);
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
      state.raceTime += dt;
    }

    updatePlayerPhysics(state, this.input, dt);
    updateCombatAndAI(state, this.input, dt);

    // Drain sound queue
    while (state.soundQueue.length > 0) {
      const ev = state.soundQueue.shift();
      if (ev) {
        this.audio.playEvent(ev);
      }
    }

    // Continuous motorcycle engine, tire screech, and siren synthesis
    const player = state.player;
    const speedRatio = Math.min(1.25, player.speed / Math.max(1, player.maxSpeed));
    const isCrashing = player.state === 'crashing' || player.state === 'running-to-bike';
    const steeringIntensity =
      (this.input.left || this.input.right) && speedRatio > 0.35 ? Math.min(1, Math.abs(player.lean)) : 0;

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
        }
      } else if (isWrecked) {
        player.speed = 0;
        if (!state.bannerText) {
          state.bannerText = 'WRECKED!';
          state.bannerColor = '#ff4d2e';
          state.bannerTimer = 1.65;
          this.audio.playEvent({ type: 'crash', intensity: 1 });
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
    const state = this.raceState;
    if (!state) return;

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
    this.raceState = null;
    this.clearInput();
    this.audio.updateEngine(0, 0, 1, false, false, false, 0);
    this.attractState = this.createAttractState(this.selectedTrack);

    this.screen = 'results';
    this.renderUi();
  }
}
