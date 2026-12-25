import type { InputState } from '../types';

export interface TouchControlCallbacks {
  onInputChange: (touchInput: InputState) => void;
  onPause: () => void;
  onToggleMute: () => void;
  onToggleBgm: () => void;
  onToggleFullscreen: () => void;
  onUserGesture: () => void;
}

type ControlZone =
  | 'steer-left'
  | 'steer-right'
  | 'gas'
  | 'brake'
  | 'attackLeft'
  | 'attackRight'
  | 'kick'
  | 'nitro';

function emptyInput(): InputState {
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

export class TouchControls {
  private root: HTMLElement;
  private callbacks: TouchControlCallbacks;
  private wrapper: HTMLElement;
  private steerPad!: HTMLElement;
  private steerLeftInd!: HTMLElement;
  private steerRightInd!: HTMLElement;

  private autoGasBtn!: HTMLButtonElement;
  private muteBtn!: HTMLButtonElement;
  private bgmBtn!: HTMLButtonElement;
  private fullscreenBtn!: HTMLButtonElement;

  private buttons = new Map<ControlZone, HTMLElement>();
  private activePointers = new Map<number, ControlZone>();
  private steerPointers = new Set<number>();

  private visible = false;
  private autoGas = true;
  private muted = false;
  private bgmEnabled = true;
  private isFullscreen = false;
  private lastInput: InputState = emptyInput();
  private cleanupFns: Array<() => void> = [];

  constructor(root: HTMLElement, callbacks: TouchControlCallbacks) {
    this.root = root;
    this.callbacks = callbacks;
    this.ensureStyles();

    this.wrapper = document.createElement('div');
    this.wrapper.className = 'rr-touch-ui';
    this.wrapper.innerHTML = this.buildMarkup();

    this.root.innerHTML = '';
    this.root.appendChild(this.wrapper);
    this.root.style.display = 'none';

    this.bindElements();
    this.updateAutoGasUi();
    this.updateAudioState(this.muted, this.bgmEnabled);
    this.updateFullscreenSupport();
    this.updateFullscreenState(this.isFullscreen);
  }

  public setVisible(visible: boolean): void {
    this.visible = visible;
    this.root.style.display = visible ? '' : 'none';
    this.wrapper.classList.toggle('is-visible', visible);
    if (!visible) {
      this.resetInput();
    } else {
      this.emitInput(true);
    }
  }

  public setAutoGas(enabled: boolean): void {
    this.autoGas = enabled;
    this.updateAutoGasUi();
    this.emitInput(false);
  }

  public isAutoGas(): boolean {
    return this.autoGas;
  }

  public updateAudioState(muted: boolean, bgmEnabled: boolean): void {
    this.muted = muted;
    this.bgmEnabled = bgmEnabled;
    if (this.muteBtn) {
      this.muteBtn.textContent = muted ? 'SFX OFF' : 'SFX ON';
      this.muteBtn.classList.toggle('is-off', muted);
    }
    if (this.bgmBtn) {
      this.bgmBtn.textContent = bgmEnabled ? 'BGM ON' : 'BGM OFF';
      this.bgmBtn.classList.toggle('is-off', !bgmEnabled);
    }
  }

  public updateFullscreenState(isFullscreen: boolean): void {
    this.isFullscreen = isFullscreen;
    if (this.fullscreenBtn) {
      this.fullscreenBtn.textContent = isFullscreen ? 'EXIT FULL' : 'FULL';
      this.fullscreenBtn.classList.toggle('is-on', isFullscreen);
    }
  }

  public resetInput(): void {
    this.activePointers.clear();
    this.steerPointers.clear();
    this.updateVisualStates();
    this.lastInput = emptyInput();
    this.callbacks.onInputChange({ ...this.lastInput });
  }

  public destroy(): void {
    this.resetInput();
    for (const fn of this.cleanupFns) {
      fn();
    }
    this.cleanupFns = [];
    this.root.innerHTML = '';
  }

  private buildMarkup(): string {
    return `
      <div class="rr-touch-utils">
        <div class="rr-util-group">
          <button type="button" class="rr-util-btn" data-util="auto-gas">AUTO: ON</button>
          <button type="button" class="rr-util-btn" data-util="mute">SFX ON</button>
          <button type="button" class="rr-util-btn" data-util="bgm">BGM ON</button>
        </div>
        <div class="rr-util-group">
          <button type="button" class="rr-util-btn" data-util="fullscreen">FULL</button>
          <button type="button" class="rr-util-btn rr-util-pause" data-util="pause">PAUSE</button>
        </div>
      </div>

      <div class="rr-touch-deck">
        <div class="rr-touch-left">
          <div class="rr-steer-pad" data-steer-pad="true" aria-label="Steering Pad">
            <div class="rr-steer-half rr-steer-left">
              <span class="rr-steer-arrow">&#9664;</span>
            </div>
            <div class="rr-steer-divider"></div>
            <div class="rr-steer-half rr-steer-right">
              <span class="rr-steer-arrow">&#9654;</span>
            </div>
          </div>
          <div class="rr-pedal-row">
            <button type="button" class="rr-pad-btn rr-btn-brake" data-zone="brake">BRAKE</button>
            <button type="button" class="rr-pad-btn rr-btn-gas" data-zone="gas">GAS</button>
          </div>
        </div>

        <div class="rr-touch-right">
          <div class="rr-combat-grid">
            <button type="button" class="rr-pad-btn rr-btn-atk" data-zone="attackLeft">ATK L</button>
            <button type="button" class="rr-pad-btn rr-btn-atk" data-zone="attackRight">ATK R</button>
            <button type="button" class="rr-pad-btn rr-btn-kick" data-zone="kick">KICK</button>
            <button type="button" class="rr-pad-btn rr-btn-nitro" data-zone="nitro">NITRO</button>
          </div>
        </div>
      </div>
    `;
  }

  private bindElements(): void {
    this.steerPad = this.wrapper.querySelector('[data-steer-pad="true"]') as HTMLElement;
    this.steerLeftInd = this.wrapper.querySelector('.rr-steer-left') as HTMLElement;
    this.steerRightInd = this.wrapper.querySelector('.rr-steer-right') as HTMLElement;

    this.autoGasBtn = this.wrapper.querySelector('[data-util="auto-gas"]') as HTMLButtonElement;
    this.muteBtn = this.wrapper.querySelector('[data-util="mute"]') as HTMLButtonElement;
    this.bgmBtn = this.wrapper.querySelector('[data-util="bgm"]') as HTMLButtonElement;
    this.fullscreenBtn = this.wrapper.querySelector('[data-util="fullscreen"]') as HTMLButtonElement;
    const pauseBtn = this.wrapper.querySelector('[data-util="pause"]') as HTMLButtonElement;

    const addListener = <K extends keyof WindowEventMap>(
      target: EventTarget,
      type: string,
      handler: (ev: Event) => void,
      options?: AddEventListenerOptions
    ) => {
      target.addEventListener(type, handler, options);
      this.cleanupFns.push(() => target.removeEventListener(type, handler, options));
      void (null as unknown as K);
    };

    // Prevent context menu / accidental zoom / scrolling on the touch root
    addListener(this.wrapper, 'contextmenu', (e) => e.preventDefault());
    addListener(
      this.wrapper,
      'touchstart',
      () => {
        this.callbacks.onUserGesture();
      },
      { passive: true }
    );
    addListener(
      this.wrapper,
      'pointerdown',
      () => {
        this.callbacks.onUserGesture();
      },
      { passive: true }
    );

    // Slideable dual-zone steer pad
    const resolveSteerZone = (clientX: number): ControlZone => {
      const rect = this.steerPad.getBoundingClientRect();
      const relX = (clientX - rect.left) / Math.max(1, rect.width);
      return relX < 0.5 ? 'steer-left' : 'steer-right';
    };

    addListener(this.steerPad, 'pointerdown', (ev) => {
      const e = ev as PointerEvent;
      e.preventDefault();
      try {
        this.steerPad.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failure on older mobile browsers
      }
      this.steerPointers.add(e.pointerId);
      this.activePointers.set(e.pointerId, resolveSteerZone(e.clientX));
      this.emitInput(false);
    });

    addListener(this.steerPad, 'pointermove', (ev) => {
      const e = ev as PointerEvent;
      if (!this.steerPointers.has(e.pointerId)) return;
      e.preventDefault();
      const nextZone = resolveSteerZone(e.clientX);
      if (this.activePointers.get(e.pointerId) !== nextZone) {
        this.activePointers.set(e.pointerId, nextZone);
        this.emitInput(false);
      }
    });

    const releasePointer = (pointerId: number) => {
      const changed = this.activePointers.delete(pointerId);
      this.steerPointers.delete(pointerId);
      if (changed) {
        this.emitInput(false);
      }
    };

    addListener(this.steerPad, 'pointerup', (ev) => releasePointer((ev as PointerEvent).pointerId));
    addListener(this.steerPad, 'pointercancel', (ev) => releasePointer((ev as PointerEvent).pointerId));
    addListener(this.steerPad, 'lostpointercapture', (ev) => releasePointer((ev as PointerEvent).pointerId));

    // Action & pedal buttons
    const zoneEls = this.wrapper.querySelectorAll<HTMLElement>('[data-zone]');
    zoneEls.forEach((el) => {
      const zone = el.dataset.zone as ControlZone;
      this.buttons.set(zone, el);

      addListener(el, 'pointerdown', (ev) => {
        const e = ev as PointerEvent;
        e.preventDefault();
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          // Ignore capture failure
        }
        this.activePointers.set(e.pointerId, zone);
        this.emitInput(false);
      });

      addListener(el, 'pointerup', (ev) => releasePointer((ev as PointerEvent).pointerId));
      addListener(el, 'pointercancel', (ev) => releasePointer((ev as PointerEvent).pointerId));
      addListener(el, 'lostpointercapture', (ev) => releasePointer((ev as PointerEvent).pointerId));
    });

    // Global safety net so no touch input can ever get stuck
    addListener(window, 'pointerup', (ev) => releasePointer((ev as PointerEvent).pointerId));
    addListener(window, 'pointercancel', (ev) => releasePointer((ev as PointerEvent).pointerId));
    addListener(window, 'blur', () => this.resetInput());

    // Utility buttons (single tap)
    const bindUtil = (btn: HTMLButtonElement, action: () => void) => {
      addListener(btn, 'click', (e) => {
        e.preventDefault();
        this.callbacks.onUserGesture();
        action();
      });
    };

    bindUtil(this.autoGasBtn, () => {
      this.autoGas = !this.autoGas;
      this.updateAutoGasUi();
      this.emitInput(false);
    });
    bindUtil(this.muteBtn, () => this.callbacks.onToggleMute());
    bindUtil(this.bgmBtn, () => this.callbacks.onToggleBgm());
    bindUtil(this.fullscreenBtn, () => this.callbacks.onToggleFullscreen());
    bindUtil(pauseBtn, () => {
      this.resetInput();
      this.callbacks.onPause();
    });
  }

  private updateAutoGasUi(): void {
    if (!this.autoGasBtn) return;
    this.autoGasBtn.textContent = this.autoGas ? 'AUTO: ON' : 'AUTO: OFF';
    this.autoGasBtn.classList.toggle('is-on', this.autoGas);
    const gasBtn = this.buttons.get('gas');
    if (gasBtn) {
      gasBtn.classList.toggle('is-auto', this.autoGas);
    }
  }

  private updateFullscreenSupport(): void {
    const supported =
      typeof document.documentElement.requestFullscreen === 'function' ||
      typeof (document.documentElement as unknown as { webkitRequestFullscreen?: () => void })
        .webkitRequestFullscreen === 'function';
    if (!supported && this.fullscreenBtn) {
      this.fullscreenBtn.style.display = 'none';
    }
  }

  private emitInput(force: boolean): void {
    if (!this.visible) return;

    let steerLeft = false;
    let steerRight = false;
    let gas = false;
    let brake = false;
    let attackLeft = false;
    let attackRight = false;
    let kick = false;
    let nitro = false;

    for (const zone of this.activePointers.values()) {
      switch (zone) {
        case 'steer-left':
          steerLeft = true;
          break;
        case 'steer-right':
          steerRight = true;
          break;
        case 'gas':
          gas = true;
          break;
        case 'brake':
          brake = true;
          break;
        case 'attackLeft':
          attackLeft = true;
          break;
        case 'attackRight':
          attackRight = true;
          break;
        case 'kick':
          kick = true;
          break;
        case 'nitro':
          nitro = true;
          break;
      }
    }

    // Auto-Gas keeps accelerating smoothly unless Brake is pressed
    const next: InputState = {
      up: !brake && (gas || this.autoGas),
      down: brake,
      left: steerLeft,
      right: steerRight,
      attackLeft,
      attackRight,
      kick,
      nitro,
    };

    this.updateVisualStates();

    const changed =
      force ||
      next.up !== this.lastInput.up ||
      next.down !== this.lastInput.down ||
      next.left !== this.lastInput.left ||
      next.right !== this.lastInput.right ||
      next.attackLeft !== this.lastInput.attackLeft ||
      next.attackRight !== this.lastInput.attackRight ||
      next.kick !== this.lastInput.kick ||
      next.nitro !== this.lastInput.nitro;

    if (changed) {
      this.lastInput = next;
      this.callbacks.onInputChange({ ...next });
    }
  }

  private updateVisualStates(): void {
    const activeSet = new Set<ControlZone>(this.activePointers.values());
    this.steerLeftInd.classList.toggle('is-active', activeSet.has('steer-left'));
    this.steerRightInd.classList.toggle('is-active', activeSet.has('steer-right'));
    this.buttons.forEach((el, zone) => {
      el.classList.toggle('is-active', activeSet.has(zone));
    });
  }

  private ensureStyles(): void {
    if (document.getElementById('rr-touch-styles')) return;
    const style = document.createElement('style');
    style.id = 'rr-touch-styles';
    style.textContent = `
      .rr-touch-ui {
        position: absolute;
        inset: 0;
        display: none;
        pointer-events: none;
        touch-action: none;
        -webkit-user-select: none;
        user-select: none;
        -webkit-touch-callout: none;
        font-family: "Trebuchet MS", system-ui, sans-serif;
        z-index: 30;
      }
      .rr-touch-ui.is-visible {
        display: block;
      }

      /* Utility Strip: corner-split under mirrors in landscape/desktop */
      .rr-touch-utils {
        position: absolute;
        top: max(58px, calc(env(safe-area-inset-top) + 52px));
        left: max(10px, env(safe-area-inset-left));
        right: max(10px, env(safe-area-inset-right));
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        pointer-events: none;
      }
      .rr-util-group {
        display: flex;
        align-items: center;
        gap: 6px;
        pointer-events: auto;
      }
      .rr-util-btn {
        cursor: pointer;
        border: 1px solid rgba(203, 213, 225, 0.45);
        border-radius: 7px;
        background: rgba(15, 23, 42, 0.72);
        color: #f8fafc;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.05em;
        padding: 6px 9px;
        min-height: 30px;
        backdrop-filter: blur(4px);
        touch-action: manipulation;
        white-space: nowrap;
      }
      .rr-util-btn.is-on {
        border-color: #4ade80;
        color: #86efac;
        background: rgba(20, 83, 45, 0.65);
      }
      .rr-util-btn.is-off {
        border-color: rgba(248, 113, 113, 0.55);
        color: #fca5a5;
        background: rgba(127, 29, 29, 0.5);
      }
      .rr-util-pause {
        border-color: rgba(251, 191, 36, 0.75);
        color: #fef08a;
        background: rgba(120, 53, 15, 0.68);
      }

      /* Overlay thumb zones (Landscape & Desktop touch mode) */
      .rr-touch-deck {
        position: absolute;
        inset: auto 0 0 0;
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        padding: 0 max(10px, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(10px, env(safe-area-inset-left));
        pointer-events: none;
      }
      .rr-touch-left,
      .rr-touch-right {
        pointer-events: auto;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .rr-touch-left {
        width: clamp(148px, 22vw, 188px);
      }
      .rr-touch-right {
        width: clamp(148px, 22vw, 188px);
      }

      .rr-steer-pad {
        display: flex;
        align-items: stretch;
        height: clamp(68px, 16vh, 92px);
        border-radius: 16px;
        background: rgba(15, 23, 42, 0.52);
        border: 2px solid rgba(148, 163, 184, 0.5);
        overflow: hidden;
        touch-action: none;
        backdrop-filter: blur(3px);
      }
      .rr-steer-half {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background 0.08s ease, color 0.08s ease;
      }
      .rr-steer-arrow {
        font-size: 26px;
        line-height: 1;
        color: rgba(248, 250, 252, 0.85);
        pointer-events: none;
      }
      .rr-steer-half.is-active {
        background: rgba(56, 189, 248, 0.45);
      }
      .rr-steer-half.is-active .rr-steer-arrow {
        color: #ffffff;
        transform: scale(1.12);
      }
      .rr-steer-divider {
        width: 2px;
        background: rgba(148, 163, 184, 0.35);
      }

      .rr-pedal-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .rr-combat-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }

      .rr-pad-btn {
        cursor: pointer;
        border-radius: 12px;
        border: 2px solid rgba(226, 232, 240, 0.45);
        color: #f8fafc;
        font-family: "Arial Black", "Trebuchet MS", sans-serif;
        font-size: 12px;
        letter-spacing: 0.05em;
        min-height: 46px;
        padding: 6px 4px;
        touch-action: none;
        backdrop-filter: blur(3px);
        transition: transform 0.06s ease, filter 0.06s ease, box-shadow 0.08s ease;
      }
      .rr-pad-btn.is-active {
        transform: scale(0.95);
        filter: brightness(1.32);
      }

      .rr-btn-brake {
        background: rgba(185, 28, 28, 0.56);
        border-color: rgba(252, 165, 165, 0.65);
      }
      .rr-btn-brake.is-active {
        box-shadow: 0 0 18px rgba(239, 68, 68, 0.8);
      }
      .rr-btn-gas {
        background: rgba(21, 128, 61, 0.56);
        border-color: rgba(134, 239, 172, 0.65);
      }
      .rr-btn-gas.is-auto {
        border-color: #4ade80;
        box-shadow: inset 0 0 10px rgba(74, 222, 128, 0.4);
      }
      .rr-btn-gas.is-active {
        box-shadow: 0 0 18px rgba(74, 222, 128, 0.85);
      }

      .rr-btn-atk {
        background: rgba(194, 65, 12, 0.6);
        border-color: rgba(253, 186, 116, 0.72);
      }
      .rr-btn-atk.is-active {
        box-shadow: 0 0 18px rgba(251, 146, 60, 0.85);
      }
      .rr-btn-kick {
        background: rgba(190, 24, 93, 0.6);
        border-color: rgba(249, 168, 212, 0.72);
      }
      .rr-btn-kick.is-active {
        box-shadow: 0 0 18px rgba(244, 114, 182, 0.85);
      }
      .rr-btn-nitro {
        background: linear-gradient(135deg, rgba(14, 116, 144, 0.72), rgba(202, 138, 4, 0.68));
        border-color: rgba(250, 204, 21, 0.85);
        color: #fef9c3;
        box-shadow: 0 0 12px rgba(44, 243, 255, 0.25);
      }
      .rr-btn-nitro.is-active {
        box-shadow: 0 0 22px rgba(250, 204, 21, 0.9), 0 0 10px rgba(44, 243, 255, 0.9);
      }

      /* Mobile Portrait Dedicated Gamepad Deck (underneath 16:9 canvas) */
      @media (max-width: 900px) and (orientation: portrait) {
        .rr-touch-ui.is-visible {
          position: relative;
          inset: auto;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 12px 12px max(14px, env(safe-area-inset-bottom));
          background:
            radial-gradient(circle at 50% 0%, rgba(249, 115, 22, 0.16), transparent 60%),
            linear-gradient(180deg, #12091f 0%, #07040d 100%);
          border-top: 2px solid rgba(251, 146, 60, 0.5);
          pointer-events: auto;
          box-sizing: border-box;
        }
        .rr-touch-utils {
          position: static;
          flex-wrap: wrap;
          justify-content: space-between;
          gap: 6px;
        }
        .rr-util-btn {
          min-height: 36px;
          padding: 6px 10px;
          font-size: 11px;
          background: rgba(30, 41, 59, 0.9);
        }
        .rr-touch-deck {
          position: static;
          flex: 1;
          align-items: stretch;
          gap: 12px;
          padding: 14px 0 0;
        }
        .rr-touch-left,
        .rr-touch-right {
          width: auto;
          flex: 1;
          justify-content: center;
          gap: 12px;
        }
        .rr-steer-pad {
          flex: 1;
          min-height: 132px;
          max-height: 220px;
          background: rgba(15, 23, 42, 0.88);
          border-width: 2px;
        }
        .rr-steer-arrow {
          font-size: 34px;
        }
        .rr-combat-grid {
          flex: 1;
          min-height: 196px;
          max-height: 290px;
          gap: 10px;
        }
        .rr-pad-btn {
          min-height: 58px;
          font-size: 14px;
          border-radius: 14px;
        }
        .rr-btn-brake,
        .rr-btn-gas {
          min-height: 62px;
        }
      }

      /* Mobile Landscape ultra-compact tuning */
      @media (max-height: 460px) and (orientation: landscape) {
        .rr-touch-utils {
          top: max(48px, calc(env(safe-area-inset-top) + 44px));
        }
        .rr-util-btn {
          min-height: 28px;
          padding: 4px 8px;
          font-size: 10px;
        }
        .rr-touch-left,
        .rr-touch-right {
          width: clamp(138px, 21vw, 174px);
          gap: 6px;
        }
        .rr-steer-pad {
          height: 64px;
        }
        .rr-pad-btn {
          min-height: 42px;
          font-size: 11px;
        }
      }
    `;
    document.head.appendChild(style);
  }
}
