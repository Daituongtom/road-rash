import type { Particle, RaceState } from '../types';

const MAX_PARTICLES = 240;
const MAX_FLOATING_TEXTS = 20;
const PARTICLE_GRAVITY = 1250;

export class ParticleSystem {
  public spawn(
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
      const spread = kind === 'spark' ? 2.1 : kind === 'hit' ? 1.5 : kind === 'smoke' ? 0.95 : 1.05;
      const vx = (Math.random() - 0.5) * spread * 2;
      const vy =
        kind === 'spark'
          ? 200 + Math.random() * 480
          : kind === 'hit'
            ? 140 + Math.random() * 340
            : kind === 'smoke'
              ? 90 + Math.random() * 220
              : 55 + Math.random() * 170;
      const vz = (Math.random() - 0.5) * 520;
      const maxLife =
        kind === 'spark'
          ? 0.22 + Math.random() * 0.26
          : kind === 'hit'
            ? 0.18 + Math.random() * 0.16
            : kind === 'smoke'
              ? 0.42 + Math.random() * 0.38
              : 0.28 + Math.random() * 0.24;
      const size =
        kind === 'spark'
          ? 3 + Math.random() * 3.5
          : kind === 'hit'
            ? 7 + Math.random() * 5
            : kind === 'smoke'
              ? 10 + Math.random() * 11
              : 5 + Math.random() * 5;

      state.particles.push({
        x: x + (Math.random() - 0.5) * 0.08,
        y,
        z,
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

  public spawnExplosion(state: RaceState, x: number, y: number, z: number): void {
    this.spawn(state, x, y + 25, z, 'hit', 6, '#fff3b0');
    this.spawn(state, x, y + 20, z, 'spark', 14, '#ff9f1c');
    this.spawn(state, x, y + 28, z, 'spark', 10, '#ff3b30');
    this.spawn(state, x, y + 18, z, 'smoke', 10, '#3a3a42');
    this.spawn(state, x, y + 10, z, 'dust', 8, '#c7b299');
  }

  public spawnScrapeSparks(state: RaceState, x: number, y: number, z: number): void {
    this.spawn(state, x, y + 18, z, 'spark', 5, '#ffe066');
    this.spawn(state, x, y + 22, z, 'spark', 3, '#ff8811');
  }

  public addFloatingText(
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
    const maxLife = 0.95;
    state.floatingTexts.push({
      text,
      screenX,
      screenY,
      color,
      life: maxLife,
      maxLife,
      scale,
    });
  }

  public update(state: RaceState, dt: number): void {
    const safeDt = Math.max(0, Math.min(0.1, dt));
    const sparkDrag = Math.exp(-3.4 * safeDt);
    const smokeDrag = Math.exp(-1.9 * safeDt);

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= safeDt;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
        continue;
      }

      p.x += p.vx * safeDt;
      p.y += p.vy * safeDt;
      p.z += p.vz * safeDt;

      if (p.kind === 'spark') {
        p.vy -= PARTICLE_GRAVITY * safeDt;
        p.vx *= sparkDrag;
        p.vz *= sparkDrag;
      } else if (p.kind === 'hit') {
        p.vx *= sparkDrag;
        p.vy *= sparkDrag;
        p.size += 12 * safeDt;
      } else if (p.kind === 'smoke') {
        p.vx *= smokeDrag;
        p.vy += 45 * safeDt; // rising billow
        p.size += 14 * safeDt;
      } else {
        // dust
        p.vy -= 260 * safeDt;
        p.vx *= smokeDrag;
        p.size += 8 * safeDt;
      }
    }

    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.life -= safeDt;
      if (ft.life <= 0) {
        state.floatingTexts.splice(i, 1);
        continue;
      }
      // Support both normalized (0..1.5) and pixel coordinates cleanly
      if (ft.screenY <= 1.5 && ft.screenY >= -0.5) {
        ft.screenY -= 0.085 * safeDt;
      } else {
        ft.screenY -= 62 * safeDt;
      }
    }
  }
}
