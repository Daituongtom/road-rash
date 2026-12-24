import type { SoundEvent } from '../types';

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private engineGain: GainNode | null = null;
  private engineOsc1: OscillatorNode | null = null;
  private engineOsc2: OscillatorNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineStarted = false;

  private screechGain: GainNode | null = null;
  private screechFilter: BiquadFilterNode | null = null;

  private sirenGain: GainNode | null = null;
  private sirenOsc: OscillatorNode | null = null;
  private sirenPhase = 0;

  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private bgmEnabled = true;

  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private bgmNextTime = 0;
  private isRacingNow = false;
  private lastUpdateMs = 0;

  public unlock(): void {
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.setupGraph();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      this.ensureContinuousNodes();
      if (this.bgmEnabled && this.isRacingNow && !this.bgmTimer) {
        this.startBgmLoop();
      }
    } catch {
      // Audio blocked or unavailable in this browser environment
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, now, 0.02);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setBgmEnabled(enabled: boolean): void {
    this.bgmEnabled = enabled;
    if (this.bgmGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.bgmGain.gain.setTargetAtTime(enabled ? 0.2 : 0, now, 0.04);
    }
    if (enabled && this.isRacingNow && this.ctx && this.ctx.state === 'running') {
      this.startBgmLoop();
    } else if (!enabled) {
      this.stopBgmLoop();
    }
  }

  public isBgmEnabled(): boolean {
    return this.bgmEnabled;
  }

  public updateEngine(
    speedRatio: number,
    rpm: number,
    gear: number,
    isRacing: boolean,
    isCrashing: boolean,
    copNearby: boolean,
    steeringIntensity: number
  ): void {
    this.isRacingNow = isRacing;
    if (!this.ctx || !this.engineGain || !this.engineOsc1 || !this.engineOsc2 || !this.engineFilter) {
      return;
    }

    const nowMs = performance.now();
    const dt = this.lastUpdateMs > 0 ? Math.min(0.1, (nowMs - this.lastUpdateMs) / 1000) : 0.016;
    this.lastUpdateMs = nowMs;

    const now = this.ctx.currentTime;
    if (this.ctx.state !== 'running') {
      return;
    }

    this.ensureContinuousNodes();

    if (isRacing && this.bgmEnabled && !this.bgmTimer) {
      this.startBgmLoop();
    } else if (!isRacing && this.bgmTimer) {
      this.stopBgmLoop();
    }

    const clampedRpm = Math.max(0, Math.min(1.15, rpm));
    const clampedSpeed = Math.max(0, Math.min(1.25, speedRatio));
    const safeGear = Math.max(1, Math.min(6, gear || 1));

    if (!isRacing) {
      this.engineGain.gain.setTargetAtTime(0, now, 0.08);
      if (this.screechGain) this.screechGain.gain.setTargetAtTime(0, now, 0.06);
      if (this.sirenGain) this.sirenGain.gain.setTargetAtTime(0, now, 0.08);
      return;
    }

    // Motorcycle engine pitch blends gear base and RPM curve
    const baseFreq = 52 + safeGear * 16 + clampedRpm * 125 + clampedSpeed * 42;
    const flutter = isCrashing ? Math.sin(now * 45) * 18 : 0;
    const targetFreq = Math.max(38, baseFreq + flutter);

    this.engineOsc1.frequency.setTargetAtTime(targetFreq, now, 0.03);
    this.engineOsc2.frequency.setTargetAtTime(targetFreq * 1.995, now, 0.03);
    this.engineFilter.frequency.setTargetAtTime(
      Math.min(2800, 260 + clampedRpm * 1150 + clampedSpeed * 500),
      now,
      0.04
    );

    const engVol = isCrashing ? 0.045 : 0.09 + clampedRpm * 0.08 + clampedSpeed * 0.04;
    this.engineGain.gain.setTargetAtTime(engVol, now, 0.04);

    // Tire screech on hard cornering at speed
    if (this.screechGain && this.screechFilter) {
      const screechLevel =
        !isCrashing && clampedSpeed > 0.35 && steeringIntensity > 0.45
          ? Math.min(0.14, (steeringIntensity - 0.45) * clampedSpeed * 0.22)
          : 0;
      this.screechGain.gain.setTargetAtTime(screechLevel, now, 0.03);
      this.screechFilter.frequency.setTargetAtTime(1400 + steeringIntensity * 650, now, 0.04);
    }

    // Police siren continuous dual-tone wail
    if (this.sirenGain && this.sirenOsc) {
      if (copNearby) {
        this.sirenPhase += dt * 2.8;
        const wail = (Math.sin(this.sirenPhase * Math.PI) + 1) * 0.5;
        const hi = wail > 0.5 ? 1 : 0;
        const sirenFreq = 590 + wail * 240 + hi * 45;
        this.sirenOsc.frequency.setTargetAtTime(sirenFreq, now, 0.03);
        this.sirenGain.gain.setTargetAtTime(0.07, now, 0.05);
      } else {
        this.sirenGain.gain.setTargetAtTime(0, now, 0.09);
      }
    }
  }

  public playEvent(ev: SoundEvent): void {
    try {
      if (!this.ctx || !this.sfxGain || this.muted) return;
      if (this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const intensity = Math.max(0.3, Math.min(1.5, ev.intensity ?? 1));

      switch (ev.type) {
        case 'punch':
          this.playNoiseBurst(now, 0.07, 420, 0.22 * intensity, 'lowpass');
          this.playTone(now, 'triangle', 175, 62, 0.09, 0.28 * intensity);
          break;

        case 'kick':
          this.playNoiseBurst(now, 0.1, 310, 0.28 * intensity, 'lowpass');
          this.playTone(now, 'sawtooth', 140, 44, 0.12, 0.3 * intensity);
          break;

        case 'weapon-swing':
          this.playNoiseBurst(now, 0.13, 1800, 0.14 * intensity, 'bandpass', 520);
          this.playTone(now, 'sine', 380, 140, 0.11, 0.08 * intensity);
          break;

        case 'weapon-hit':
          this.playNoiseBurst(now, 0.12, 1600, 0.3 * intensity, 'bandpass');
          this.playTone(now, 'square', 640, 150, 0.13, 0.2 * intensity);
          this.playTone(now, 'triangle', 220, 68, 0.11, 0.28 * intensity);
          break;

        case 'bat-hit':
          // Sharp wooden crack + heavy low thud
          this.playNoiseBurst(now, 0.055, 2200, 0.34 * intensity, 'bandpass', 680);
          this.playTone(now, 'triangle', 920, 260, 0.06, 0.28 * intensity);
          this.playTone(now, 'sine', 165, 52, 0.13, 0.32 * intensity);
          break;

        case 'chain-hit':
          // Metallic clang + rattling link burst
          this.playTone(now, 'square', 1180, 420, 0.14, 0.18 * intensity);
          this.playTone(now, 'sawtooth', 1680, 610, 0.11, 0.12 * intensity);
          this.playNoiseBurst(now, 0.06, 3600, 0.2 * intensity, 'highpass', 1800);
          this.playNoiseBurst(now + 0.045, 0.06, 4200, 0.16 * intensity, 'highpass', 2200);
          this.playNoiseBurst(now + 0.09, 0.07, 3200, 0.12 * intensity, 'bandpass', 1400);
          break;

        case 'crash':
          // Explosion boom + metallic crunch
          this.playNoiseBurst(now, 0.48, 1250, 0.46 * intensity, 'lowpass', 150);
          this.playNoiseBurst(now + 0.03, 0.28, 2800, 0.24 * intensity, 'bandpass', 620);
          this.playTone(now, 'sawtooth', 135, 28, 0.38, 0.35 * intensity);
          this.playTone(now, 'sine', 95, 26, 0.42, 0.32 * intensity);
          this.playTone(now + 0.04, 'square', 310, 56, 0.22, 0.15 * intensity);
          break;

        case 'ko':
          this.playTone(now, 'square', 260, 520, 0.09, 0.16);
          this.playTone(now + 0.08, 'square', 520, 780, 0.12, 0.18);
          this.playTone(now + 0.18, 'triangle', 1040, 680, 0.22, 0.16);
          break;

        case 'steal':
          this.playTone(now, 'square', 440, 660, 0.07, 0.15);
          this.playTone(now + 0.06, 'square', 660, 990, 0.08, 0.16);
          this.playTone(now + 0.13, 'square', 990, 1320, 0.12, 0.17);
          break;

        case 'siren-blip':
          this.playTone(now, 'sawtooth', 720, 920, 0.09, 0.1);
          this.playTone(now + 0.09, 'sawtooth', 920, 640, 0.1, 0.09);
          break;

        case 'gear-shift':
          this.playNoiseBurst(now, 0.04, 900, 0.08, 'bandpass');
          this.playTone(now, 'triangle', 220, 130, 0.06, 0.11);
          break;

        case 'countdown':
          this.playTone(now, 'square', 440, 430, 0.14, 0.18);
          this.playTone(now, 'triangle', 220, 215, 0.14, 0.14);
          break;

        case 'go':
          this.playTone(now, 'square', 880, 910, 0.16, 0.22);
          this.playTone(now, 'sawtooth', 440, 660, 0.28, 0.18);
          this.playTone(now + 0.05, 'triangle', 1175, 1320, 0.26, 0.16);
          break;

        case 'finish': {
          const notes = [523.25, 659.25, 783.99, 1046.5];
          notes.forEach((n, idx) => {
            this.playTone(now + idx * 0.1, 'square', n, n, 0.22, 0.16);
            this.playTone(now + idx * 0.1, 'triangle', n * 0.5, n * 0.5, 0.22, 0.14);
          });
          break;
        }

        case 'busted':
          this.playTone(now, 'sawtooth', 780, 520, 0.22, 0.18);
          this.playTone(now + 0.18, 'sawtooth', 520, 310, 0.26, 0.2);
          this.playTone(now + 0.36, 'square', 240, 110, 0.36, 0.22);
          break;

        case 'nitro':
          // Filtered jet whoosh sweep + sub turbine boost
          this.playNoiseBurst(now, 0.4, 650, 0.28 * intensity, 'bandpass', 3200);
          this.playTone(now, 'sawtooth', 130, 560, 0.32, 0.18 * intensity);
          this.playTone(now, 'sine', 78, 165, 0.28, 0.22 * intensity);
          break;

        case 'oil-slip':
          this.playTone(now, 'sine', 620, 210, 0.18, 0.16);
          this.playTone(now + 0.08, 'triangle', 390, 540, 0.14, 0.12);
          this.playNoiseBurst(now, 0.18, 1200, 0.12, 'bandpass', 400);
          break;
      }
    } catch {
      // Ignore audio scheduling errors
    }
  }

  public stopAll(): void {
    this.isRacingNow = false;
    this.stopBgmLoop();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.engineGain) this.engineGain.gain.setTargetAtTime(0, now, 0.04);
    if (this.screechGain) this.screechGain.gain.setTargetAtTime(0, now, 0.04);
    if (this.sirenGain) this.sirenGain.gain.setTargetAtTime(0, now, 0.04);
  }

  private setupGraph(): void {
    if (!this.ctx) return;
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.85;
    this.masterGain.connect(this.ctx.destination);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.85;
    this.sfxGain.connect(this.masterGain);

    this.bgmGain = this.ctx.createGain();
    this.bgmGain.gain.value = this.bgmEnabled ? 0.2 : 0;
    this.bgmGain.connect(this.masterGain);

    this.noiseBuffer = this.createNoiseBuffer(1.5);
  }

  private ensureContinuousNodes(): void {
    if (!this.ctx || !this.masterGain || this.engineStarted) return;
    this.engineStarted = true;

    // Engine chain: 2 detuned oscillators -> WaveShaper -> LowPass -> Gain
    const shaper = this.ctx.createWaveShaper();
    shaper.curve = this.makeDistortionCurve(18);
    shaper.oversample = '2x';

    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.value = 420;
    this.engineFilter.Q.value = 2.2;

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0;

    this.engineOsc1 = this.ctx.createOscillator();
    this.engineOsc1.type = 'sawtooth';
    this.engineOsc1.frequency.value = 72;

    this.engineOsc2 = this.ctx.createOscillator();
    this.engineOsc2.type = 'square';
    this.engineOsc2.frequency.value = 144;

    this.engineOsc1.connect(shaper);
    this.engineOsc2.connect(shaper);
    shaper.connect(this.engineFilter);
    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.masterGain);

    this.engineOsc1.start();
    this.engineOsc2.start();

    // Tire screech loop
    if (this.noiseBuffer) {
      const screechSrc = this.ctx.createBufferSource();
      screechSrc.buffer = this.noiseBuffer;
      screechSrc.loop = true;

      this.screechFilter = this.ctx.createBiquadFilter();
      this.screechFilter.type = 'bandpass';
      this.screechFilter.frequency.value = 1750;
      this.screechFilter.Q.value = 6;

      this.screechGain = this.ctx.createGain();
      this.screechGain.gain.value = 0;

      screechSrc.connect(this.screechFilter);
      this.screechFilter.connect(this.screechGain);
      this.screechGain.connect(this.masterGain);
      screechSrc.start();
    }

    // Police siren continuous dual-tone
    this.sirenOsc = this.ctx.createOscillator();
    this.sirenOsc.type = 'sawtooth';
    this.sirenOsc.frequency.value = 620;

    const sirenFilter = this.ctx.createBiquadFilter();
    sirenFilter.type = 'bandpass';
    sirenFilter.frequency.value = 900;
    sirenFilter.Q.value = 1.6;

    this.sirenGain = this.ctx.createGain();
    this.sirenGain.gain.value = 0;

    this.sirenOsc.connect(sirenFilter);
    sirenFilter.connect(this.sirenGain);
    this.sirenGain.connect(this.masterGain);
    this.sirenOsc.start();
  }

  private startBgmLoop(): void {
    if (this.bgmTimer || !this.ctx || !this.bgmEnabled) return;
    this.bgmNextTime = this.ctx.currentTime + 0.05;
    this.bgmStep = 0;

    const stepDur = 60 / 144 / 2; // Upbeat 90s synth-rock 8th-note pulse at 144 BPM
    // 16-bar chiptune/Genesis driving rock bass & lead pattern in E minor
    const bassLine = [
      82.41, 82.41, 98.0, 82.41, 82.41, 110.0, 98.0, 82.41,
      65.41, 65.41, 73.42, 65.41, 73.42, 73.42, 98.0, 73.42,
      82.41, 82.41, 98.0, 82.41, 123.47, 110.0, 98.0, 82.41,
      61.74, 61.74, 73.42, 82.41, 98.0, 110.0, 123.47, 92.5,
    ];
    const leadLine = [
      0, 329.63, 392.0, 329.63, 440.0, 0, 392.0, 329.63,
      0, 261.63, 293.66, 329.63, 0, 392.0, 329.63, 293.66,
      0, 329.63, 0, 493.88, 440.0, 392.0, 329.63, 392.0,
      369.99, 0, 293.66, 329.63, 392.0, 440.0, 493.88, 0,
    ];

    this.bgmTimer = window.setInterval(() => {
      if (!this.ctx || !this.bgmGain || !this.bgmEnabled || !this.isRacingNow) {
        this.stopBgmLoop();
        return;
      }
      if (this.ctx.state !== 'running') return;

      while (this.bgmNextTime < this.ctx.currentTime + 0.18) {
        const idx = this.bgmStep % bassLine.length;
        const t = this.bgmNextTime;

        // FM-ish punchy bass
        this.playBgmNote(t, 'sawtooth', bassLine[idx], stepDur * 0.85, 0.24, 520);
        // Sub bass octave
        if (idx % 2 === 0) {
          this.playBgmNote(t, 'triangle', bassLine[idx] * 0.5, stepDur * 0.9, 0.2, 260);
        }

        // Gritty lead riff
        const lead = leadLine[idx];
        if (lead > 0) {
          this.playBgmNote(t, 'square', lead, stepDur * 0.72, 0.1, 1700);
        }

        // Drums: kick on 0, 4, 8..., snare on 2, 6, 10...
        if (idx % 4 === 0) {
          this.playBgmKick(t);
        } else if (idx % 4 === 2) {
          this.playBgmSnare(t);
        }
        // Hi-hat on every step
        this.playBgmHat(t, idx % 2 === 0 ? 0.08 : 0.045);

        this.bgmNextTime += stepDur;
        this.bgmStep++;
      }
    }, 60);
  }

  private stopBgmLoop(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private playBgmNote(
    startTime: number,
    type: OscillatorType,
    freq: number,
    dur: number,
    volume: number,
    filterHz: number
  ): void {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterHz, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.bgmGain);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.02);
  }

  private playBgmKick(startTime: number): void {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, startTime);
    osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.09);

    gain.gain.setValueAtTime(0.32, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.12);

    osc.connect(gain);
    gain.connect(this.bgmGain);
    osc.start(startTime);
    osc.stop(startTime + 0.14);
  }

  private playBgmSnare(startTime: number): void {
    if (!this.ctx || !this.bgmGain || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(950, startTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.18, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.11);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.bgmGain);
    src.start(startTime);
    src.stop(startTime + 0.12);
  }

  private playBgmHat(startTime: number, volume: number): void {
    if (!this.ctx || !this.bgmGain || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(6500, startTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.04);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.bgmGain);
    src.start(startTime);
    src.stop(startTime + 0.05);
  }

  private playTone(
    startTime: number,
    type: OscillatorType,
    startFreq: number,
    endFreq: number,
    dur: number,
    volume: number
  ): void {
    if (!this.ctx || !this.sfxGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, startFreq), startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + dur);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.02);
  }

  private playNoiseBurst(
    startTime: number,
    dur: number,
    startFreq: number,
    volume: number,
    filterType: BiquadFilterType,
    endFreq?: number
  ): void {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(startFreq, startTime);
    if (endFreq !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(60, endFreq), startTime + dur);
    }

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(startTime);
    src.stop(startTime + dur + 0.02);
  }

  private createNoiseBuffer(seconds: number): AudioBuffer {
    const sampleRate = this.ctx!.sampleRate;
    const length = Math.floor(sampleRate * seconds);
    const buffer = this.ctx!.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private makeDistortionCurve(amount: number): Float32Array<ArrayBuffer> {
    const samples = 256;
    const buffer = new ArrayBuffer(samples * 4);
    const curve = new Float32Array(buffer);
    const deg = Math.PI / 180;
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }
}
