import { BIKES, TRACK_ORDER, TRACKS, UPGRADE_COSTS, WEAPON_STATS } from '../config';
import type { GameScreen, PlayerProgress, RaceResult, TrackId, WeaponType } from '../types';

export interface MenuCallbacks {
  onStartRace: (trackId?: TrackId) => void;
  onNavigate: (screen: GameScreen) => void;
  onSelectTrack: (trackId: TrackId) => void;
  onBuyBike: (bikeId: string) => void;
  onEquipBike: (bikeId: string) => void;
  onBuyTopSpeedUpgrade: () => void;
  onBuyAccelUpgrade: () => void;
  onBuyArmorUpgrade: () => void;
  onBuyNitroUpgrade: () => void;
  onSelectWeapon: (weapon: WeaponType) => void;
  onResume: () => void;
  onRestart: () => void;
  onToggleMute: () => void;
  onToggleBgm: () => void;
  onToggleTouchControls: () => void;
  onResetProgress: () => void;
}

const WEAPON_ORDER: WeaponType[] = ['none', 'bat', 'chain', 'crowbar'];

const WEAPON_DESCRIPTIONS: Record<WeaponType, string> = {
  none: 'Fast close-range jabs and kicks.',
  bat: 'Heavy wooden swing with strong knockback.',
  chain: 'Wide whipping arc for rival swarms.',
  crowbar: 'Maximum damage against tough bikes.',
};

function getNextTrackId(trackId: TrackId): TrackId | null {
  const idx = TRACK_ORDER.indexOf(trackId);
  if (idx === -1 || idx + 1 >= TRACK_ORDER.length) return null;
  return TRACK_ORDER[idx + 1];
}

function ordinal(n: number): string {
  const safe = Math.max(1, Math.round(n));
  if (safe % 100 >= 11 && safe % 100 <= 13) return `${safe}TH`;
  switch (safe % 10) {
    case 1:
      return `${safe}ST`;
    case 2:
      return `${safe}ND`;
    case 3:
      return `${safe}RD`;
    default:
      return `${safe}TH`;
  }
}

function formatTime(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const tenths = Math.floor((safe * 10) % 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

export class MenuManager {
  private root: HTMLElement;
  private callbacks: MenuCallbacks;
  private muted = false;
  private bgmEnabled = true;
  private touchEnabled = false;

  constructor(root: HTMLElement, callbacks: MenuCallbacks) {
    this.root = root;
    this.callbacks = callbacks;
    this.ensureStyles();
  }

  public updateAudioButtons(muted: boolean, bgmEnabled: boolean): void {
    this.muted = muted;
    this.bgmEnabled = bgmEnabled;
    const muteBtns = this.root.querySelectorAll<HTMLButtonElement>('[data-action="toggle-mute"]');
    muteBtns.forEach((btn) => {
      btn.textContent = muted ? 'SFX: OFF' : 'SFX: ON';
      btn.classList.toggle('rr-btn-muted', muted);
    });
    const bgmBtns = this.root.querySelectorAll<HTMLButtonElement>('[data-action="toggle-bgm"]');
    bgmBtns.forEach((btn) => {
      btn.textContent = bgmEnabled ? 'BGM: ON' : 'BGM: OFF';
      btn.classList.toggle('rr-btn-muted', !bgmEnabled);
    });
  }

  public updateTouchButton(enabled: boolean): void {
    this.touchEnabled = enabled;
    const touchBtns = this.root.querySelectorAll<HTMLButtonElement>('[data-action="toggle-touch"]');
    touchBtns.forEach((btn) => {
      btn.textContent = enabled ? 'TOUCH: ON' : 'TOUCH: OFF';
      btn.classList.toggle('rr-btn-on', enabled);
      btn.classList.toggle('rr-btn-muted', !enabled);
    });
  }

  public renderScreen(
    screen: GameScreen,
    progress: PlayerProgress,
    selectedTrack: TrackId,
    result?: RaceResult | null
  ): void {
    if (screen === 'racing') {
      this.root.innerHTML = '';
      this.root.style.pointerEvents = 'none';
      return;
    }

    this.root.style.pointerEvents = 'auto';

    switch (screen) {
      case 'title':
        this.renderTitle(progress, selectedTrack);
        break;
      case 'track-select':
        this.renderTrackSelect(progress, selectedTrack);
        break;
      case 'shop':
        this.renderShop(progress);
        break;
      case 'paused':
        this.renderPaused();
        break;
      case 'results':
        this.renderResults(progress, selectedTrack, result ?? null);
        break;
    }

    this.updateAudioButtons(this.muted, this.bgmEnabled);
    this.updateTouchButton(this.touchEnabled);
  }

  private renderTitle(progress: PlayerProgress, selectedTrack: TrackId): void {
    const track = TRACKS[selectedTrack] ?? TRACKS['pacific-coast'];
    const isCoarse =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches;
    const showTouchHint = this.touchEnabled || isCoarse;

    this.root.innerHTML = `
      <div class="rr-overlay rr-title-bg">
        <div class="rr-audio-corner">
          <button type="button" class="rr-chip-btn" data-action="toggle-touch">TOUCH: OFF</button>
          <button type="button" class="rr-chip-btn" data-action="toggle-mute">SFX: ON</button>
          <button type="button" class="rr-chip-btn" data-action="toggle-bgm">BGM: ON</button>
        </div>

        <div class="rr-title-wrap">
          <div class="rr-badge">90S SYNTH-ROCK HIGHWAY BRAWLER</div>
          <h1 class="rr-logo">ROAD <span>RASH</span></h1>
          <div class="rr-subline">Next Run: <strong>${track.name}</strong> (${track.difficulty}) &bull; 12 Racers &bull; Bank: <strong class="rr-cash">$${progress.cash.toLocaleString()}</strong></div>

          <div class="rr-main-actions">
            <button type="button" class="rr-btn rr-btn-primary rr-btn-lg" data-action="start-race">START RACE</button>
            <button type="button" class="rr-btn rr-btn-secondary" data-action="goto-tracks">TRACK SELECT</button>
            <button type="button" class="rr-btn rr-btn-secondary" data-action="goto-shop">GARAGE</button>
          </div>

          <div class="rr-controls-card">
            <div class="rr-controls-title">CONTROLS</div>
            ${
              showTouchHint
                ? `<div class="rr-touch-hint">Touch Controls ready: slide left pad to steer, Auto-Gas cruises automatically, tap BRAKE / ATK L / ATK R / KICK / NITRO on right.</div>`
                : ''
            }
            <div class="rr-controls-grid">
              <div class="rr-ctrl-item"><kbd>W</kbd>/<kbd>&uarr;</kbd> Accelerate</div>
              <div class="rr-ctrl-item"><kbd>S</kbd>/<kbd>&darr;</kbd> Brake</div>
              <div class="rr-ctrl-item"><kbd>A</kbd>/<kbd>D</kbd> Steer &amp; Lean</div>
              <div class="rr-ctrl-item"><kbd>Space</kbd> Nitro Boost</div>
              <div class="rr-ctrl-item"><kbd>J</kbd>/<kbd>Z</kbd> Attack Left</div>
              <div class="rr-ctrl-item"><kbd>K</kbd>/<kbd>X</kbd> Attack Right</div>
              <div class="rr-ctrl-item"><kbd>L</kbd>/<kbd>C</kbd> Kick</div>
              <div class="rr-ctrl-item"><kbd>Esc</kbd>/<kbd>P</kbd> Pause</div>
            </div>
            <div class="rr-controls-sub">
              <span><kbd>&larr;</kbd>/<kbd>&rarr;</kbd> Arrow steer</span>
              <span><kbd>M</kbd> SFX Mute</span>
              <span><kbd>B</kbd> BGM Toggle</span>
            </div>
          </div>
        </div>
      </div>
    `;

    this.bindCommonAudio();
    this.bindClick('[data-action="start-race"]', () => this.callbacks.onStartRace(selectedTrack));
    this.bindClick('[data-action="goto-tracks"]', () => this.callbacks.onNavigate('track-select'));
    this.bindClick('[data-action="goto-shop"]', () => this.callbacks.onNavigate('shop'));
  }

  private renderTrackSelect(progress: PlayerProgress, selectedTrack: TrackId): void {
    const cards = TRACK_ORDER.map((trackId) => {
      const track = TRACKS[trackId];
      const unlocked = progress.unlockedTracks.includes(track.id);
      const isSelected = selectedTrack === track.id;
      const best = progress.bestRanks[track.id];
      const bestText = best ? `Best: ${ordinal(best)}` : 'Best: None';
      const diffClass = track.difficulty.toLowerCase();

      return `
        <div class="rr-track-card ${isSelected ? 'is-selected' : ''} ${!unlocked ? 'is-locked' : ''}" data-track-id="${track.id}">
          <div class="rr-track-preview" style="background: linear-gradient(180deg, ${track.skyTop} 0%, ${track.skyBottom} 62%, ${track.roadDark} 62%, ${track.roadDark} 100%);">
            <span class="rr-diff-tag rr-diff-${diffClass}">${track.difficulty}</span>
            ${!unlocked ? '<span class="rr-lock-pill">LOCKED</span>' : isSelected ? '<span class="rr-selected-pill">SELECTED</span>' : ''}
          </div>
          <div class="rr-track-body">
            <div class="rr-track-name">${track.name}</div>
            <div class="rr-track-desc">${track.subtitle}</div>
            <div class="rr-track-meta">
              <span>1st Prize: <strong class="rr-cash">$${(track.prizePool[0] ?? 0).toLocaleString()}</strong></span>
              <span>${bestText}</span>
            </div>
            <div class="rr-track-actions">
              ${
                unlocked
                  ? `<button class="rr-btn ${isSelected ? 'rr-btn-primary' : 'rr-btn-secondary'} rr-btn-sm" data-race-track="${track.id}">RACE NOW</button>`
                  : `<div class="rr-unlock-hint">Finish top 3 on previous track to unlock</div>`
              }
            </div>
          </div>
        </div>
      `;
    }).join('');

    this.root.innerHTML = `
      <div class="rr-overlay rr-panel-bg">
        <div class="rr-panel-shell">
          <div class="rr-panel-header">
            <button class="rr-btn rr-btn-ghost rr-btn-sm" data-action="back-title">&larr; MENU</button>
            <h2 class="rr-heading">SELECT TRACK</h2>
            <div class="rr-cash-pill">$${progress.cash.toLocaleString()}</div>
          </div>

          <div class="rr-track-grid">
            ${cards}
          </div>

          <div class="rr-panel-footer">
            <button class="rr-btn rr-btn-secondary" data-action="goto-shop">BIKE SHOP</button>
            <button class="rr-btn rr-btn-primary" data-action="start-selected">START ${TRACKS[selectedTrack].name.toUpperCase()}</button>
          </div>
        </div>
      </div>
    `;

    this.bindClick('[data-action="back-title"]', () => this.callbacks.onNavigate('title'));
    this.bindClick('[data-action="goto-shop"]', () => this.callbacks.onNavigate('shop'));
    this.bindClick('[data-action="start-selected"]', () => this.callbacks.onStartRace(selectedTrack));

    this.root.querySelectorAll<HTMLElement>('[data-track-id]').forEach((card) => {
      const id = card.dataset.trackId as TrackId;
      if (progress.unlockedTracks.includes(id)) {
        card.addEventListener('click', (e) => {
          if ((e.target as HTMLElement).closest('button')) return;
          this.callbacks.onSelectTrack(id);
        });
      }
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-race-track]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.raceTrack as TrackId;
        this.callbacks.onSelectTrack(id);
        this.callbacks.onStartRace(id);
      });
    });
  }

  private renderShop(progress: PlayerProgress): void {
    const topSpeedMax = progress.topSpeedLevel >= UPGRADE_COSTS.maxTopSpeedLevel;
    const accelMax = progress.accelLevel >= UPGRADE_COSTS.maxAccelLevel;
    const armorMax = progress.armorLevel >= UPGRADE_COSTS.maxArmorLevel;
    const nitroMax = progress.nitroLevel >= UPGRADE_COSTS.maxNitroLevel;

    const topSpeedCost = topSpeedMax ? 0 : UPGRADE_COSTS.topSpeed[progress.topSpeedLevel] ?? UPGRADE_COSTS.topSpeed[UPGRADE_COSTS.topSpeed.length - 1];
    const accelCost = accelMax ? 0 : UPGRADE_COSTS.accel[progress.accelLevel] ?? UPGRADE_COSTS.accel[UPGRADE_COSTS.accel.length - 1];
    const armorCost = armorMax ? 0 : UPGRADE_COSTS.armor[progress.armorLevel] ?? UPGRADE_COSTS.armor[UPGRADE_COSTS.armor.length - 1];
    const nitroCost = nitroMax ? 0 : UPGRADE_COSTS.nitro[progress.nitroLevel] ?? UPGRADE_COSTS.nitro[UPGRADE_COSTS.nitro.length - 1];

    const bikeCards = BIKES.map((bike) => {
      const owned = progress.ownedBikeIds.includes(bike.id);
      const equipped = progress.equippedBikeId === bike.id;
      const canAfford = progress.cash >= bike.price;
      const spdPct = Math.round(((bike.maxSpeed - 8500) / 6800) * 100);
      const accPct = Math.round(((bike.accel - 2600) / 2900) * 100);
      const hndPct = Math.round(((bike.handling - 1.9) / 1.0) * 100);
      const armPct = Math.round((bike.armor / 180) * 100);

      let btnHtml = '';
      if (equipped) {
        btnHtml = `<button class="rr-btn rr-btn-equipped rr-btn-sm" disabled>EQUIPPED</button>`;
      } else if (owned) {
        btnHtml = `<button class="rr-btn rr-btn-secondary rr-btn-sm" data-equip-bike="${bike.id}">EQUIP</button>`;
      } else {
        btnHtml = `<button class="rr-btn rr-btn-primary rr-btn-sm" data-buy-bike="${bike.id}" ${!canAfford ? 'disabled' : ''}>BUY $${bike.price.toLocaleString()}</button>`;
      }

      return `
        <div class="rr-bike-card ${equipped ? 'is-equipped' : ''}">
          <div class="rr-bike-banner" style="background: linear-gradient(125deg, ${bike.color} 0%, #0f172a 85%);">
            <div class="rr-bike-stripe" style="background:${bike.accentColor};"></div>
            <div class="rr-bike-title">${bike.name}</div>
          </div>
          <div class="rr-bike-desc">${bike.description}</div>
          <div class="rr-stat-list">
            ${this.renderStatBar('Speed', spdPct)}
            ${this.renderStatBar('Accel', accPct)}
            ${this.renderStatBar('Handling', hndPct)}
            ${this.renderStatBar('Armor', armPct)}
          </div>
          <div class="rr-bike-footer">${btnHtml}</div>
        </div>
      `;
    }).join('');

    const weaponCards = WEAPON_ORDER.map((wpId) => {
      const wp = WEAPON_STATS[wpId];
      const selected = progress.startingWeapon === wp.id;
      const canAfford = progress.cash >= wp.price;
      const btnLabel = selected ? 'ACTIVE' : wp.price === 0 ? 'EQUIP' : `$${wp.price.toLocaleString()}`;
      return `
        <button class="rr-weapon-btn ${selected ? 'is-selected' : ''}" data-select-weapon="${wp.id}" ${!selected && !canAfford ? 'disabled' : ''}>
          <div class="rr-weapon-name">${wp.name}</div>
          <div class="rr-weapon-desc">${WEAPON_DESCRIPTIONS[wp.id]}</div>
          <div class="rr-weapon-price">${btnLabel}</div>
        </button>
      `;
    }).join('');

    this.root.innerHTML = `
      <div class="rr-overlay rr-panel-bg">
        <div class="rr-panel-shell rr-shop-shell">
          <div class="rr-panel-header">
            <button class="rr-btn rr-btn-ghost rr-btn-sm" data-action="back-title">&larr; MENU</button>
            <h2 class="rr-heading">BIKE SHOP &amp; GARAGE</h2>
            <div class="rr-cash-pill">$${progress.cash.toLocaleString()}</div>
          </div>

          <div class="rr-bike-grid">
            ${bikeCards}
          </div>

          <div class="rr-section-label">PERFORMANCE UPGRADES</div>
          <div class="rr-upgrades-row rr-upgrades-4">
            <div class="rr-upgrade-card">
              <div>
                <div class="rr-upgrade-title">Top Speed</div>
                <div class="rr-upgrade-sub">Lv ${progress.topSpeedLevel} / ${UPGRADE_COSTS.maxTopSpeedLevel}</div>
              </div>
              <button class="rr-btn rr-btn-primary rr-btn-sm" data-action="buy-topspeed" ${topSpeedMax || progress.cash < topSpeedCost ? 'disabled' : ''}>
                ${topSpeedMax ? 'MAX' : `$${topSpeedCost.toLocaleString()}`}
              </button>
            </div>
            <div class="rr-upgrade-card">
              <div>
                <div class="rr-upgrade-title">Acceleration</div>
                <div class="rr-upgrade-sub">Lv ${progress.accelLevel} / ${UPGRADE_COSTS.maxAccelLevel}</div>
              </div>
              <button class="rr-btn rr-btn-primary rr-btn-sm" data-action="buy-accel" ${accelMax || progress.cash < accelCost ? 'disabled' : ''}>
                ${accelMax ? 'MAX' : `$${accelCost.toLocaleString()}`}
              </button>
            </div>
            <div class="rr-upgrade-card">
              <div>
                <div class="rr-upgrade-title">Nitro Tank</div>
                <div class="rr-upgrade-sub">Lv ${progress.nitroLevel} / ${UPGRADE_COSTS.maxNitroLevel}</div>
              </div>
              <button class="rr-btn rr-btn-primary rr-btn-sm" data-action="buy-nitro" ${nitroMax || progress.cash < nitroCost ? 'disabled' : ''}>
                ${nitroMax ? 'MAX' : `$${nitroCost.toLocaleString()}`}
              </button>
            </div>
            <div class="rr-upgrade-card">
              <div>
                <div class="rr-upgrade-title">Chassis Armor</div>
                <div class="rr-upgrade-sub">Lv ${progress.armorLevel} / ${UPGRADE_COSTS.maxArmorLevel}</div>
              </div>
              <button class="rr-btn rr-btn-primary rr-btn-sm" data-action="buy-armor" ${armorMax || progress.cash < armorCost ? 'disabled' : ''}>
                ${armorMax ? 'MAX' : `$${armorCost.toLocaleString()}`}
              </button>
            </div>
          </div>

          <div class="rr-section-label">STARTING WEAPON</div>
          <div class="rr-weapon-grid">
            ${weaponCards}
          </div>

          <div class="rr-panel-footer">
            <button class="rr-btn rr-btn-ghost rr-btn-sm" data-action="reset-progress">RESET SAVE</button>
            <button class="rr-btn rr-btn-primary" data-action="goto-tracks">CHOOSE TRACK &amp; RACE</button>
          </div>
        </div>
      </div>
    `;

    this.bindClick('[data-action="back-title"]', () => this.callbacks.onNavigate('title'));
    this.bindClick('[data-action="goto-tracks"]', () => this.callbacks.onNavigate('track-select'));
    this.bindClick('[data-action="buy-topspeed"]', () => this.callbacks.onBuyTopSpeedUpgrade());
    this.bindClick('[data-action="buy-accel"]', () => this.callbacks.onBuyAccelUpgrade());
    this.bindClick('[data-action="buy-armor"]', () => this.callbacks.onBuyArmorUpgrade());
    this.bindClick('[data-action="buy-nitro"]', () => this.callbacks.onBuyNitroUpgrade());
    this.bindClick('[data-action="reset-progress"]', () => this.callbacks.onResetProgress());

    this.root.querySelectorAll<HTMLButtonElement>('[data-buy-bike]').forEach((btn) => {
      btn.addEventListener('click', () => this.callbacks.onBuyBike(btn.dataset.buyBike!));
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-equip-bike]').forEach((btn) => {
      btn.addEventListener('click', () => this.callbacks.onEquipBike(btn.dataset.equipBike!));
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-select-weapon]').forEach((btn) => {
      btn.addEventListener('click', () => this.callbacks.onSelectWeapon(btn.dataset.selectWeapon as WeaponType));
    });
  }

  private renderPaused(): void {
    this.root.innerHTML = `
      <div class="rr-overlay rr-modal-bg">
        <div class="rr-modal">
          <h2 class="rr-heading">PAUSED</h2>
          <div class="rr-modal-actions">
            <button class="rr-btn rr-btn-primary" data-action="resume">RESUME</button>
            <button class="rr-btn rr-btn-secondary" data-action="restart">RESTART RACE</button>
            <div class="rr-modal-row">
              <button type="button" class="rr-chip-btn" data-action="toggle-touch">TOUCH: OFF</button>
              <button type="button" class="rr-chip-btn" data-action="toggle-mute">SFX: ON</button>
              <button type="button" class="rr-chip-btn" data-action="toggle-bgm">BGM: ON</button>
            </div>
            <button class="rr-btn rr-btn-ghost" data-action="quit-menu">QUIT TO MENU</button>
          </div>
          <div class="rr-controls-card rr-controls-compact">
            <div class="rr-controls-grid">
              <div class="rr-ctrl-item"><kbd>W</kbd>/<kbd>&uarr;</kbd> Accelerate</div>
              <div class="rr-ctrl-item"><kbd>S</kbd>/<kbd>&darr;</kbd> Brake</div>
              <div class="rr-ctrl-item"><kbd>A</kbd>/<kbd>D</kbd> Steer &amp; Lean</div>
              <div class="rr-ctrl-item"><kbd>Space</kbd> Nitro Boost</div>
              <div class="rr-ctrl-item"><kbd>J</kbd>/<kbd>Z</kbd> Attack Left</div>
              <div class="rr-ctrl-item"><kbd>K</kbd>/<kbd>X</kbd> Attack Right</div>
              <div class="rr-ctrl-item"><kbd>L</kbd>/<kbd>C</kbd> Kick</div>
              <div class="rr-ctrl-item"><kbd>Esc</kbd>/<kbd>P</kbd> Resume</div>
            </div>
            <div class="rr-controls-sub">
              <span><kbd>M</kbd> SFX Mute</span>
              <span><kbd>B</kbd> BGM Toggle</span>
            </div>
          </div>
        </div>
      </div>
    `;

    this.bindCommonAudio();
    this.bindClick('[data-action="resume"]', () => this.callbacks.onResume());
    this.bindClick('[data-action="restart"]', () => this.callbacks.onRestart());
    this.bindClick('[data-action="quit-menu"]', () => this.callbacks.onNavigate('title'));
  }

  private renderResults(
    progress: PlayerProgress,
    selectedTrack: TrackId,
    result: RaceResult | null
  ): void {
    if (!result) {
      this.renderTitle(progress, selectedTrack);
      return;
    }

    const track = TRACKS[result.trackId] ?? TRACKS['pacific-coast'];
    const headline = result.busted
      ? 'BUSTED!'
      : result.wrecked
        ? 'WRECKED!'
        : result.rank <= 3
          ? `${ordinal(result.rank)} PLACE!`
          : `FINISHED ${ordinal(result.rank)}`;
    const headClass = result.busted || result.wrecked ? 'is-bad' : result.rank === 1 ? 'is-gold' : 'is-good';
    const nextTrackId = result.unlockedNextTrack ?? (result.rank <= 3 ? getNextTrackId(result.trackId) : null);
    const nextTrackName = nextTrackId ? TRACKS[nextTrackId]?.name ?? nextTrackId : null;

    this.root.innerHTML = `
      <div class="rr-overlay rr-modal-bg">
        <div class="rr-modal rr-results-modal">
          <div class="rr-badge">${track.name.toUpperCase()}</div>
          <h2 class="rr-result-title ${headClass}">${headline}</h2>
          <div class="rr-result-sub">Time: <strong>${formatTime(result.finishTime)}</strong> &bull; Position: <strong>${result.rank} / ${result.totalRacers}</strong> &bull; KOs: <strong>${result.knockdowns}</strong></div>

          ${
            result.unlockedNextTrack
              ? `<div class="rr-unlock-banner">NEW TRACK UNLOCKED: ${nextTrackName?.toUpperCase() ?? result.unlockedNextTrack}</div>`
              : ''
          }

          <div class="rr-breakdown">
            <div class="rr-row"><span>Prize Money</span><strong class="rr-cash">+$${result.prizeMoney.toLocaleString()}</strong></div>
            <div class="rr-row"><span>KO Bonus (${result.knockdowns})</span><strong class="rr-cash">+$${result.koBonus.toLocaleString()}</strong></div>
            <div class="rr-row"><span>Repair Cost</span><strong class="rr-neg">-$${result.repairCost.toLocaleString()}</strong></div>
            <div class="rr-row"><span>Cop Fine</span><strong class="rr-neg">-$${result.copFine.toLocaleString()}</strong></div>
            <div class="rr-row rr-row-total">
              <span>Net Payout</span>
              <strong class="${result.netCash >= 0 ? 'rr-cash' : 'rr-neg'}">${result.netCash >= 0 ? '+' : ''}$${result.netCash.toLocaleString()}</strong>
            </div>
            <div class="rr-row rr-row-bank"><span>Total Bank</span><strong>$${progress.cash.toLocaleString()}</strong></div>
          </div>

          <div class="rr-modal-actions rr-results-actions">
            <button class="rr-btn rr-btn-primary" data-action="race-again">RACE AGAIN</button>
            ${
              nextTrackId && progress.unlockedTracks.includes(nextTrackId)
                ? `<button class="rr-btn rr-btn-secondary" data-action="next-track">NEXT: ${nextTrackName?.toUpperCase()}</button>`
                : ''
            }
            <button class="rr-btn rr-btn-secondary" data-action="goto-shop">BIKE SHOP</button>
            <button class="rr-btn rr-btn-ghost" data-action="goto-title">MENU</button>
          </div>
        </div>
      </div>
    `;

    this.bindClick('[data-action="race-again"]', () => this.callbacks.onStartRace(result.trackId));
    this.bindClick('[data-action="goto-shop"]', () => this.callbacks.onNavigate('shop'));
    this.bindClick('[data-action="goto-title"]', () => this.callbacks.onNavigate('title'));
    if (nextTrackId) {
      this.bindClick('[data-action="next-track"]', () => {
        this.callbacks.onSelectTrack(nextTrackId);
        this.callbacks.onStartRace(nextTrackId);
      });
    }
  }

  private renderStatBar(label: string, pct: number): string {
    const safe = Math.max(12, Math.min(100, pct));
    return `
      <div class="rr-stat-row">
        <span>${label}</span>
        <div class="rr-stat-track"><div class="rr-stat-fill" style="width:${safe}%;"></div></div>
      </div>
    `;
  }

  private bindCommonAudio(): void {
    this.bindClick('[data-action="toggle-mute"]', () => this.callbacks.onToggleMute());
    this.bindClick('[data-action="toggle-bgm"]', () => this.callbacks.onToggleBgm());
    this.bindClick('[data-action="toggle-touch"]', () => this.callbacks.onToggleTouchControls());
  }

  private bindClick(selector: string, handler: () => void): void {
    const el = this.root.querySelector<HTMLElement>(selector);
    if (el) el.addEventListener('click', handler);
  }

  private ensureStyles(): void {
    if (document.getElementById('rr-menu-styles')) return;
    const style = document.createElement('style');
    style.id = 'rr-menu-styles';
    style.textContent = `
      .rr-overlay {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: flex-start;
        justify-content: center;
        padding: max(14px, env(safe-area-inset-top)) max(14px, env(safe-area-inset-right)) max(14px, env(safe-area-inset-bottom)) max(14px, env(safe-area-inset-left));
        box-sizing: border-box;
        font-family: "Trebuchet MS", system-ui, sans-serif;
        color: #f8fafc;
        overflow-y: auto;
        overflow-x: hidden;
        -webkit-overflow-scrolling: touch;
        touch-action: pan-y;
      }
      .rr-overlay > .rr-title-wrap,
      .rr-overlay > .rr-panel-shell,
      .rr-overlay > .rr-modal {
        margin: auto;
      }
      .rr-title-bg {
        background:
          radial-gradient(circle at 50% 24%, rgba(255, 46, 136, 0.24), rgba(249, 115, 22, 0.14) 36%, rgba(2, 6, 23, 0.86) 72%),
          linear-gradient(180deg, rgba(15, 7, 36, 0.55) 0%, rgba(2, 6, 23, 0.72) 100%);
      }
      .rr-panel-bg {
        background: rgba(2, 6, 23, 0.88);
        backdrop-filter: blur(4px);
      }
      .rr-modal-bg {
        background: rgba(2, 6, 23, 0.78);
        backdrop-filter: blur(3px);
      }
      .rr-audio-corner {
        position: absolute;
        top: max(14px, env(safe-area-inset-top));
        right: max(14px, env(safe-area-inset-right));
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: 8px;
        z-index: 2;
      }
      .rr-touch-hint {
        margin-bottom: 10px;
        padding: 7px 10px;
        border-radius: 7px;
        background: rgba(14, 116, 144, 0.25);
        border: 1px solid rgba(56, 189, 248, 0.45);
        font-size: 11px;
        color: #bae6fd;
        line-height: 1.35;
      }
      .rr-title-wrap {
        width: 100%;
        max-width: 680px;
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 14px;
      }
      .rr-badge {
        display: inline-block;
        padding: 4px 12px;
        border-radius: 999px;
        background: rgba(249, 115, 22, 0.2);
        border: 1px solid rgba(251, 146, 60, 0.65);
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.14em;
        color: #fdba74;
      }
      .rr-logo {
        margin: 0;
        font-family: "Impact", "Arial Black", sans-serif;
        font-size: clamp(56px, 10vw, 96px);
        line-height: 0.92;
        letter-spacing: 0.04em;
        font-style: italic;
        background: linear-gradient(180deg, #f8fafc 0%, #cbd5e1 46%, #475569 52%, #e2e8f0 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        filter: drop-shadow(0 6px 0 #7c2d12) drop-shadow(0 12px 24px rgba(0, 0, 0, 0.65));
      }
      .rr-logo span {
        background: linear-gradient(180deg, #fef08a 0%, #f97316 55%, #dc2626 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
      .rr-subline {
        font-size: 14px;
        color: #cbd5e1;
      }
      .rr-cash {
        color: #4ade80;
      }
      .rr-neg {
        color: #f87171;
      }
      .rr-main-actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 12px;
        margin-top: 6px;
      }
      .rr-btn {
        cursor: pointer;
        border: 2px solid transparent;
        border-radius: 8px;
        padding: 11px 22px;
        font-family: "Arial Black", sans-serif;
        font-size: 13px;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        transition: transform 0.1s ease, filter 0.12s ease, border-color 0.12s ease;
      }
      .rr-btn:hover:not(:disabled) {
        transform: translateY(-2px);
        filter: brightness(1.08);
      }
      .rr-btn:active:not(:disabled) {
        transform: translateY(0);
      }
      .rr-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .rr-btn-lg {
        padding: 14px 34px;
        font-size: 16px;
      }
      .rr-btn-sm {
        padding: 7px 14px;
        font-size: 11px;
      }
      .rr-btn-primary {
        background: linear-gradient(180deg, #fb923c 0%, #ea580c 100%);
        border-color: #fed7aa;
        color: #fff;
        box-shadow: 0 4px 0 #7c2d12;
      }
      .rr-btn-secondary {
        background: linear-gradient(180deg, #334155 0%, #1e293b 100%);
        border-color: #94a3b8;
        color: #f8fafc;
        box-shadow: 0 4px 0 #0f172a;
      }
      .rr-btn-equipped {
        background: rgba(34, 197, 94, 0.22);
        border-color: #4ade80;
        color: #86efac;
      }
      .rr-btn-ghost {
        background: rgba(15, 23, 42, 0.5);
        border-color: rgba(148, 163, 184, 0.45);
        color: #cbd5e1;
      }
      .rr-chip-btn {
        cursor: pointer;
        border: 1px solid rgba(148, 163, 184, 0.55);
        border-radius: 6px;
        background: rgba(15, 23, 42, 0.85);
        color: #e2e8f0;
        font-size: 11px;
        font-weight: 800;
        padding: 6px 12px;
        letter-spacing: 0.05em;
        white-space: nowrap;
      }
      .rr-chip-btn.rr-btn-on {
        color: #86efac;
        border-color: rgba(74, 222, 128, 0.65);
        background: rgba(20, 83, 45, 0.45);
      }
      .rr-chip-btn.rr-btn-muted {
        color: #94a3b8;
        border-color: rgba(239, 68, 68, 0.55);
        background: rgba(127, 29, 29, 0.35);
      }
      .rr-controls-card {
        width: 100%;
        max-width: 640px;
        margin-top: 10px;
        padding: 12px 16px;
        border-radius: 10px;
        background: rgba(15, 23, 42, 0.78);
        border: 1px solid rgba(148, 163, 184, 0.35);
      }
      .rr-controls-compact {
        margin-top: 14px;
      }
      .rr-controls-compact .rr-controls-grid {
        grid-template-columns: repeat(2, minmax(0, max-content));
        justify-content: space-around;
      }
      .rr-controls-title {
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.14em;
        color: #fbbf24;
        margin-bottom: 8px;
      }
      .rr-controls-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, max-content));
        justify-content: space-between;
        gap: 8px 14px;
        font-size: 12px;
        color: #e2e8f0;
      }
      .rr-ctrl-item {
        white-space: nowrap;
      }
      .rr-controls-sub {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 6px 16px;
        margin-top: 9px;
        padding-top: 8px;
        border-top: 1px solid rgba(148, 163, 184, 0.22);
        font-size: 11px;
        color: #cbd5e1;
      }
      .rr-controls-sub span {
        white-space: nowrap;
      }
      .rr-controls-grid kbd,
      .rr-controls-sub kbd {
        display: inline-block;
        padding: 1px 5px;
        border-radius: 4px;
        background: #334155;
        border: 1px solid #64748b;
        font-family: "Courier New", monospace;
        font-size: 11px;
        font-weight: 700;
        color: #f8fafc;
      }
      .rr-overlay .rr-panel-shell {
        width: 100%;
        max-width: 980px;
        background: rgba(15, 23, 42, 0.94);
        border: 2px solid rgba(148, 163, 184, 0.4);
        border-radius: 14px;
        padding: 16px 20px;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6);
      }
      .rr-overlay .rr-panel-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 12px;
      }
      .rr-overlay .rr-heading {
        margin: 0;
        font-family: "Impact", "Arial Black", sans-serif;
        font-size: 26px;
        font-style: italic;
        letter-spacing: 0.06em;
        color: #facc15;
        text-shadow: 0 2px 0 #020617;
      }
      .rr-overlay .rr-cash-pill {
        display: inline-flex;
        align-items: center;
        padding: 5px 14px;
        border-radius: 999px;
        background: rgba(20, 83, 45, 0.78);
        border: 1px solid #4ade80;
        color: #4ade80;
        font-family: "Courier New", monospace;
        font-weight: 800;
        font-size: 14px;
        box-shadow: none;
      }
      .rr-overlay .rr-btn {
        cursor: pointer;
        border: 2px solid transparent;
        border-radius: 8px;
        padding: 10px 20px;
        font-family: "Arial Black", sans-serif;
        font-size: 12px;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        transition: transform 0.1s ease, filter 0.12s ease, border-color 0.12s ease;
      }
      .rr-overlay .rr-btn-lg {
        padding: 13px 32px;
        font-size: 15px;
      }
      .rr-overlay .rr-btn-sm {
        padding: 6px 12px;
        font-size: 11px;
      }
      .rr-overlay .rr-badge {
        display: inline-block;
        padding: 4px 12px;
        border-radius: 999px;
        background: rgba(249, 115, 22, 0.2);
        border: 1px solid rgba(251, 146, 60, 0.65);
        font-family: "Trebuchet MS", system-ui, sans-serif;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.14em;
        color: #fdba74;
      }
      .rr-overlay .rr-stat-row {
        display: grid;
        grid-template-columns: 62px 1fr;
        align-items: center;
        gap: 8px;
        font-size: 11px;
        color: #cbd5e1;
      }
      .rr-overlay .rr-stat-track {
        height: 6px;
        border-radius: 4px;
        background: #1e293b;
        overflow: hidden;
      }
      .rr-overlay .rr-stat-fill {
        height: 100%;
        border-radius: 4px;
        background: linear-gradient(90deg, #f97316, #facc15);
      }
      .rr-overlay .rr-bike-banner {
        position: relative;
        padding: 12px 12px 10px;
      }
      .rr-overlay .rr-bike-desc {
        padding: 8px 12px 2px;
        font-size: 11px;
        color: #94a3b8;
        min-height: 28px;
      }
      .rr-overlay .rr-panel-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-top: 12px;
        padding-top: 10px;
        border-top: 1px solid rgba(148, 163, 184, 0.25);
      }
      .rr-track-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 14px;
      }
      .rr-track-card {
        border-radius: 10px;
        overflow: hidden;
        background: #0f172a;
        border: 2px solid rgba(148, 163, 184, 0.35);
        cursor: pointer;
        display: flex;
        flex-direction: column;
      }
      .rr-track-card.is-selected {
        border-color: #f97316;
        box-shadow: 0 0 0 2px rgba(249, 115, 22, 0.35);
      }
      .rr-track-card.is-locked {
        opacity: 0.65;
        cursor: not-allowed;
      }
      .rr-track-preview {
        height: 92px;
        position: relative;
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        padding: 8px;
      }
      .rr-diff-tag {
        font-size: 10px;
        font-weight: 900;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        padding: 3px 8px;
        border-radius: 4px;
        background: rgba(2, 6, 23, 0.75);
      }
      .rr-diff-easy { color: #4ade80; }
      .rr-diff-medium { color: #facc15; }
      .rr-diff-hard { color: #f87171; }
      .rr-lock-pill, .rr-selected-pill {
        font-size: 10px;
        font-weight: 900;
        padding: 3px 8px;
        border-radius: 4px;
        background: #0f172a;
        color: #f8fafc;
      }
      .rr-selected-pill {
        background: #ea580c;
      }
      .rr-track-body {
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        flex: 1;
      }
      .rr-track-name {
        font-family: "Arial Black", sans-serif;
        font-size: 16px;
        color: #f8fafc;
      }
      .rr-track-desc {
        font-size: 12px;
        color: #94a3b8;
        min-height: 32px;
      }
      .rr-track-meta {
        display: flex;
        justify-content: space-between;
        font-size: 12px;
        color: #e2e8f0;
      }
      .rr-unlock-hint {
        font-size: 11px;
        color: #f87171;
        font-weight: 700;
      }
      .rr-bike-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
      }
      .rr-bike-card {
        border-radius: 10px;
        background: #0f172a;
        border: 2px solid rgba(148, 163, 184, 0.35);
        overflow: hidden;
        display: flex;
        flex-direction: column;
      }
      .rr-bike-card.is-equipped {
        border-color: #4ade80;
      }
      .rr-bike-banner {
        position: relative;
        padding: 16px 12px 12px;
      }
      .rr-bike-stripe {
        height: 4px;
        width: 48px;
        border-radius: 2px;
        margin-bottom: 6px;
      }
      .rr-bike-title {
        font-family: "Arial Black", sans-serif;
        font-size: 16px;
        color: #ffffff;
      }
      .rr-bike-desc {
        padding: 10px 12px 4px;
        font-size: 12px;
        color: #94a3b8;
        min-height: 32px;
      }
      .rr-stat-list {
        padding: 6px 12px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .rr-stat-row {
        display: grid;
        grid-template-columns: 62px 1fr;
        align-items: center;
        gap: 8px;
        font-size: 11px;
        color: #cbd5e1;
      }
      .rr-stat-track {
        height: 7px;
        border-radius: 4px;
        background: #1e293b;
        overflow: hidden;
      }
      .rr-stat-fill {
        height: 100%;
        background: linear-gradient(90deg, #f97316, #facc15);
      }
      .rr-bike-footer {
        padding: 10px 12px 12px;
        margin-top: auto;
        display: flex;
        justify-content: flex-end;
      }
      .rr-upgrades-row {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
        margin-top: 4px;
      }
      .rr-upgrades-4 {
        grid-template-columns: repeat(4, minmax(0, 1fr));
      }
      .rr-upgrade-card {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: 8px 10px;
        border-radius: 10px;
        background: #0f172a;
        border: 1px solid rgba(148, 163, 184, 0.35);
      }
      .rr-upgrade-title {
        font-weight: 800;
        font-size: 12px;
        white-space: nowrap;
      }
      .rr-upgrade-sub {
        font-size: 11px;
        color: #94a3b8;
      }
      .rr-section-label {
        margin: 10px 0 6px;
        font-size: 10px;
        font-weight: 900;
        letter-spacing: 0.14em;
        color: #fbbf24;
      }
      .rr-weapon-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 10px;
      }
      .rr-weapon-btn {
        cursor: pointer;
        text-align: left;
        border-radius: 8px;
        padding: 10px;
        background: #0f172a;
        border: 1px solid rgba(148, 163, 184, 0.35);
        color: #f8fafc;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .rr-weapon-btn.is-selected {
        border-color: #f97316;
        background: rgba(124, 45, 18, 0.35);
      }
      .rr-weapon-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .rr-weapon-name {
        font-weight: 800;
        font-size: 13px;
      }
      .rr-weapon-desc {
        font-size: 11px;
        color: #94a3b8;
      }
      .rr-weapon-price {
        margin-top: auto;
        font-size: 12px;
        font-weight: 800;
        color: #4ade80;
      }
      .rr-panel-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-top: 16px;
        padding-top: 12px;
        border-top: 1px solid rgba(148, 163, 184, 0.25);
      }
      .rr-modal {
        width: 100%;
        max-width: 460px;
        background: rgba(15, 23, 42, 0.96);
        border: 2px solid rgba(251, 146, 60, 0.55);
        border-radius: 14px;
        padding: 24px;
        text-align: center;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.7);
      }
      .rr-modal-actions {
        display: flex;
        flex-direction: column;
        gap: 10px;
        margin-top: 16px;
      }
      .rr-modal-row {
        display: flex;
        justify-content: center;
        gap: 10px;
      }
      .rr-results-modal {
        max-width: 500px;
      }
      .rr-result-title {
        margin: 8px 0 4px;
        font-family: "Impact", "Arial Black", sans-serif;
        font-size: 44px;
        letter-spacing: 0.04em;
      }
      .rr-result-title.is-gold { color: #facc15; }
      .rr-result-title.is-good { color: #4ade80; }
      .rr-result-title.is-bad { color: #f87171; }
      .rr-result-sub {
        font-size: 13px;
        color: #cbd5e1;
      }
      .rr-unlock-banner {
        margin-top: 12px;
        padding: 8px 12px;
        border-radius: 8px;
        background: rgba(250, 204, 21, 0.16);
        border: 1px solid #facc15;
        color: #fef08a;
        font-weight: 900;
        font-size: 12px;
        letter-spacing: 0.06em;
      }
      .rr-breakdown {
        margin-top: 16px;
        padding: 12px 14px;
        border-radius: 10px;
        background: #020617;
        border: 1px solid rgba(148, 163, 184, 0.25);
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .rr-row {
        display: flex;
        justify-content: space-between;
        font-size: 13px;
        color: #cbd5e1;
      }
      .rr-row-total {
        padding-top: 8px;
        border-top: 1px solid rgba(148, 163, 184, 0.25);
        font-size: 15px;
        color: #f8fafc;
      }
      .rr-row-bank {
        font-size: 13px;
        color: #e2e8f0;
      }
      .rr-results-actions {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
      @media (max-width: 780px) {
        .rr-overlay.rr-title-bg {
          flex-direction: column;
          align-items: stretch;
        }
        .rr-audio-corner {
          position: static;
          justify-content: center;
          margin-bottom: 10px;
        }
        .rr-overlay .rr-panel-shell {
          padding: 12px;
        }
        .rr-overlay .rr-panel-header {
          flex-wrap: wrap;
          justify-content: space-between;
          gap: 8px;
        }
        .rr-overlay .rr-heading {
          font-size: 22px;
        }
        .rr-track-grid,
        .rr-bike-grid,
        .rr-weapon-grid,
        .rr-upgrades-row,
        .rr-upgrades-4 {
          grid-template-columns: 1fr;
        }
        .rr-controls-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          justify-items: start;
          gap: 8px 10px;
        }
        .rr-main-actions {
          width: 100%;
          flex-direction: column;
        }
        .rr-main-actions .rr-btn {
          width: 100%;
        }
        .rr-overlay .rr-btn,
        .rr-overlay .rr-btn-sm,
        .rr-chip-btn,
        .rr-weapon-btn {
          min-height: 44px;
        }
        .rr-results-actions {
          grid-template-columns: 1fr;
        }
        .rr-panel-footer {
          flex-direction: column;
          align-items: stretch;
        }
        .rr-panel-footer .rr-btn {
          width: 100%;
        }
        .rr-modal {
          padding: 16px;
        }
        .rr-modal-row {
          flex-wrap: wrap;
        }
      }
      @media (max-height: 460px) and (orientation: landscape) {
        .rr-overlay {
          padding: max(8px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left));
        }
        .rr-title-wrap {
          gap: 8px;
        }
        .rr-logo {
          font-size: clamp(40px, 11vh, 62px);
        }
        .rr-overlay .rr-panel-shell {
          padding: 10px 14px;
        }
        .rr-overlay .rr-panel-header {
          margin-bottom: 8px;
        }
        .rr-overlay .rr-heading {
          font-size: 20px;
        }
        .rr-track-preview {
          height: 60px;
        }
        .rr-track-grid,
        .rr-bike-grid {
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 8px;
        }
        .rr-upgrades-4,
        .rr-weapon-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
        }
        .rr-overlay .rr-btn,
        .rr-overlay .rr-btn-sm,
        .rr-chip-btn {
          min-height: 38px;
        }
        .rr-modal {
          max-width: 560px;
          padding: 14px 16px;
        }
        .rr-controls-compact .rr-controls-grid {
          grid-template-columns: repeat(4, minmax(0, max-content));
        }
      }
    `;
    document.head.appendChild(style);
  }
}
