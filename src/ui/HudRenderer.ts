import { BIKES } from '../config';
import type { PlayerProgress, RaceState, Racer, TrafficVehicle, WeaponType } from '../types';

const WEAPON_LABELS: Record<WeaponType, string> = {
  none: 'FISTS',
  bat: 'BASEBALL BAT',
  chain: 'METAL CHAIN',
  crowbar: 'CROWBAR',
};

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

export class HudRenderer {
  public render(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    state: RaceState,
    progress: PlayerProgress
  ): void {
    ctx.save();

    // Critical damage / cop strobe edge cues
    this.renderEdgeAlerts(ctx, width, height, state);

    // Dual rearview mirrors (top-left & top-right)
    this.renderMirrors(ctx, width, height, state);

    // Top-center position, track progress bar, timer, cash
    this.renderTopBar(ctx, width, state, progress);

    // Dynamic rival or cop stamina bar when close
    this.renderRivalBar(ctx, width, state);

    // Bottom retro dashboard cluster
    this.renderDashboard(ctx, width, height, state, progress);

    // Countdown overlay (3, 2, 1, GO!)
    if (state.countdown > 0 || (state.raceTime < 0.75 && state.countdown <= 0 && !state.finished)) {
      this.renderCountdown(ctx, width, height, state);
    }

    // Center alert banner (WIPEOUT!, BUSTED!, WRECKED!, FINISH!)
    if (state.bannerText && state.bannerTimer > 0) {
      this.renderBanner(ctx, width, height, state.bannerText, state.bannerColor, state.bannerTimer);
    }

    ctx.restore();
  }

  private renderEdgeAlerts(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    state: RaceState
  ): void {
    if (state.copWarning) {
      const flash = Math.floor(performance.now() / 160) % 2 === 0;
      const grad = ctx.createLinearGradient(0, 0, width, 0);
      grad.addColorStop(0, flash ? 'rgba(239, 68, 68, 0.24)' : 'rgba(59, 130, 246, 0.22)');
      grad.addColorStop(0.15, 'rgba(0,0,0,0)');
      grad.addColorStop(0.85, 'rgba(0,0,0,0)');
      grad.addColorStop(1, flash ? 'rgba(59, 130, 246, 0.24)' : 'rgba(239, 68, 68, 0.22)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    const hpRatio = state.player.bikeHp / 100;
    const stamRatio = state.player.stamina / Math.max(1, state.player.maxStamina);
    if (hpRatio < 0.28 || stamRatio < 0.25) {
      const pulse = 0.14 + Math.sin(performance.now() / 110) * 0.08;
      const vig = ctx.createRadialGradient(
        width / 2,
        height / 2,
        Math.min(width, height) * 0.3,
        width / 2,
        height / 2,
        Math.max(width, height) * 0.65
      );
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, `rgba(220, 38, 38, ${Math.max(0.05, pulse)})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);
    }
  }

  private renderMirrors(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    state: RaceState
  ): void {
    const mirrorW = Math.max(112, Math.min(168, width * 0.14));
    const mirrorH = Math.max(46, Math.min(64, height * 0.085));
    const padX = Math.max(14, width * 0.018);
    const padY = 12;

    this.drawSingleMirror(ctx, padX, padY, mirrorW, mirrorH, 'left', state);
    this.drawSingleMirror(ctx, width - padX - mirrorW, padY, mirrorW, mirrorH, 'right', state);
  }

  private drawSingleMirror(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    side: 'left' | 'right',
    state: RaceState
  ): void {
    const skew = side === 'left' ? 10 : -10;
    const isCopNearby = state.copWarning;

    ctx.save();

    // Outer chrome housing
    ctx.beginPath();
    if (side === 'left') {
      ctx.moveTo(x + skew, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w - 4, y + h);
      ctx.lineTo(x, y + h);
    } else {
      ctx.moveTo(x, y);
      ctx.lineTo(x + w + skew, y);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x + 4, y + h);
    }
    ctx.closePath();

    const frameGrad = ctx.createLinearGradient(x, y, x, y + h);
    frameGrad.addColorStop(0, isCopNearby && Math.floor(performance.now() / 170) % 2 === 0 ? '#ef4444' : '#e2e8f0');
    frameGrad.addColorStop(0.5, '#64748b');
    frameGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = frameGrad;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#0f172a';
    ctx.stroke();

    // Clip to inner mirror glass
    const inset = 4;
    ctx.beginPath();
    if (side === 'left') {
      ctx.moveTo(x + skew + inset * 0.6, y + inset);
      ctx.lineTo(x + w - inset, y + inset);
      ctx.lineTo(x + w - 4 - inset, y + h - inset);
      ctx.lineTo(x + inset, y + h - inset);
    } else {
      ctx.moveTo(x + inset, y + inset);
      ctx.lineTo(x + w + skew - inset * 0.6, y + inset);
      ctx.lineTo(x + w - inset, y + h - inset);
      ctx.lineTo(x + 4 + inset, y + h - inset);
    }
    ctx.closePath();
    ctx.save();
    ctx.clip();

    // Sky + road horizon in mirror
    const horizonY = y + h * 0.44;
    const skyGrad = ctx.createLinearGradient(x, y, x, horizonY);
    skyGrad.addColorStop(0, state.track.skyTop);
    skyGrad.addColorStop(1, state.track.horizonColor);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(x - 12, y, w + 24, h * 0.46);

    ctx.fillStyle = state.track.grassDark;
    ctx.fillRect(x - 12, horizonY, w + 24, h * 0.6);

    // Mini receding road trapezoid inside mirror
    const roadCenter = side === 'left' ? x + w * 0.62 : x + w * 0.38;
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(roadCenter - w * 0.08, horizonY);
    ctx.lineTo(roadCenter + w * 0.08, horizonY);
    ctx.lineTo(roadCenter + w * 0.48, y + h);
    ctx.lineTo(roadCenter - w * 0.48, y + h);
    ctx.closePath();
    ctx.fill();

    // Dashed center line
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(roadCenter, horizonY + 2);
    ctx.lineTo(roadCenter, y + h);
    ctx.stroke();

    // Draw entities behind the player
    const maxDist = 3400;
    const items: Array<{ dist: number; relX: number; isCop: boolean; isTraffic: boolean; color: string; kind?: TrafficVehicle['kind'] }> = [];

    for (const r of state.rivals) {
      if (r.state === 'busted') continue;
      const dist = state.player.z - r.z;
      if (dist > 60 && dist < maxDist) {
        items.push({ dist, relX: r.x - state.player.x, isCop: false, isTraffic: false, color: r.jacketColor || r.bikeColor });
      }
    }
    for (const c of state.cops) {
      const dist = state.player.z - c.z;
      if (dist > 60 && dist < maxDist) {
        items.push({ dist, relX: c.x - state.player.x, isCop: true, isTraffic: false, color: '#111827' });
      }
    }
    for (const t of state.traffic) {
      const dist = state.player.z - t.z;
      if (dist > 60 && dist < maxDist) {
        items.push({ dist, relX: t.x - state.player.x, isCop: false, isTraffic: true, color: t.color, kind: t.kind });
      }
    }

    // Painter's order: farthest first
    items.sort((a, b) => b.dist - a.dist);

    for (const it of items) {
      // Split view: left mirror favors left side behind player, right mirror favors right side
      const inSide =
        side === 'left'
          ? it.relX <= 0.35
          : it.relX >= -0.35;
      if (!inSide) continue;

      const t = 1 - it.dist / maxDist; // 0 far, 1 very close
      const depthCurve = Math.pow(t, 1.45);
      const sy = horizonY + depthCurve * (h * 0.48);
      const spreadX = (it.relX * (w * 0.34)) * (0.45 + depthCurve * 0.65);
      const sx = roadCenter + spreadX;
      const sScale = 0.35 + depthCurve * 0.95;

      if (it.isTraffic) {
        const cw = 16 * sScale;
        const ch = 10 * sScale;
        ctx.fillStyle = it.color;
        ctx.fillRect(sx - cw / 2, sy - ch, cw, ch);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(sx - cw * 0.38, sy - ch * 0.86, cw * 0.76, ch * 0.35);
        // Headlights
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(sx - cw * 0.42, sy - ch * 0.28, cw * 0.2, ch * 0.2);
        ctx.fillRect(sx + cw * 0.22, sy - ch * 0.28, cw * 0.2, ch * 0.2);
      } else {
        // Approaching motorcycle sprite
        const bw = 6 * sScale;
        const bh = 13 * sScale;
        ctx.fillStyle = it.color;
        ctx.fillRect(sx - bw * 0.7, sy - bh * 0.8, bw * 1.4, bh * 0.55);
        ctx.fillStyle = it.isCop ? '#f8fafc' : '#e2e8f0';
        ctx.beginPath();
        ctx.arc(sx, sy - bh * 0.92, bw * 0.5, 0, Math.PI * 2);
        ctx.fill();
        // Bike headlight
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath();
        ctx.arc(sx, sy - bh * 0.24, Math.max(1.2, 2.2 * sScale), 0, Math.PI * 2);
        ctx.fill();

        if (it.isCop) {
          const flash = Math.floor(performance.now() / 110) % 2 === 0;
          ctx.fillStyle = flash ? '#ef4444' : '#3b82f6';
          ctx.beginPath();
          ctx.arc(sx - bw * 0.65, sy - bh * 1.05, Math.max(1.6, 2.8 * sScale), 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = flash ? '#3b82f6' : '#ef4444';
          ctx.beginPath();
          ctx.arc(sx + bw * 0.65, sy - bh * 1.05, Math.max(1.6, 2.8 * sScale), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Subtle glass sheen diagonal
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.12, y);
    ctx.lineTo(x + w * 0.34, y);
    ctx.lineTo(x + w * 0.1, y + h);
    ctx.lineTo(x - w * 0.08, y + h);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }

  private renderTopBar(
    ctx: CanvasRenderingContext2D,
    width: number,
    state: RaceState,
    progress: PlayerProgress
  ): void {
    const totalRacers = state.rivals.length + 1;
    const panelW = Math.min(460, Math.max(250, width - 360));
    const panelX = (width - panelW) / 2;
    const panelY = 10;
    const panelH = 54;

    ctx.save();
    ctx.fillStyle = 'rgba(10, 14, 26, 0.82)';
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.25)';
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, panelX, panelY, panelW, panelH, 10);
    ctx.fill();
    ctx.stroke();

    // Position badge on left
    const rankColor =
      state.player.rank === 1
        ? '#facc15'
        : state.player.rank === 2
          ? '#e2e8f0'
          : state.player.rank === 3
            ? '#fb923c'
            : '#f8fafc';

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    const rankNumStr = `${Math.max(1, Math.round(state.player.rank))}`;
    ctx.font = '900 24px "Impact", "Arial Black", sans-serif';
    ctx.fillStyle = rankColor;
    ctx.fillText(rankNumStr, panelX + 12, panelY + 24);
    const numW = ctx.measureText(rankNumStr).width;

    ctx.font = '700 13px "Courier New", monospace';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(`/${totalRacers}`, panelX + 15 + numW, panelY + 26);

    // Cash + KOs in center-right
    ctx.textAlign = 'right';
    ctx.font = '700 13px "Courier New", monospace';
    ctx.fillStyle = '#4ade80';
    ctx.fillText(`$${progress.cash.toLocaleString()}`, panelX + panelW - 12, panelY + 18);

    // Race clock
    ctx.textAlign = 'center';
    ctx.font = '700 13px "Courier New", monospace';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(formatTime(state.raceTime), panelX + panelW / 2, panelY + 18);

    if (state.player.knockdowns > 0) {
      ctx.textAlign = 'right';
      ctx.font = '800 10px "Arial Black", sans-serif';
      ctx.fillStyle = '#fb923c';
      ctx.fillText(`KO x${state.player.knockdowns}`, panelX + panelW - 12, panelY + 33);
    }

    // Distance progress bar
    const barX = panelX + 14;
    const barW = panelW - 28;
    const barY = panelY + 43;
    const barH = 6;
    const trackLen = Math.max(1, state.trackLength);

    ctx.fillStyle = 'rgba(51, 65, 85, 0.9)';
    this.roundRect(ctx, barX, barY, barW, barH, 3);
    ctx.fill();

    const pFrac = Math.max(0, Math.min(1, state.player.z / trackLen));
    ctx.fillStyle = '#f97316';
    this.roundRect(ctx, barX, barY, Math.max(4, barW * pFrac), barH, 3);
    ctx.fill();

    // Rival dots
    for (const r of state.rivals) {
      const f = Math.max(0, Math.min(1, r.z / trackLen));
      ctx.fillStyle = r.state === 'busted' ? '#475569' : r.jacketColor || '#38bdf8';
      ctx.beginPath();
      ctx.arc(barX + barW * f, barY + barH / 2, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cop dots
    const flash = Math.floor(performance.now() / 160) % 2 === 0;
    for (const c of state.cops) {
      const f = Math.max(0, Math.min(1, c.z / trackLen));
      ctx.fillStyle = flash ? '#ef4444' : '#3b82f6';
      ctx.beginPath();
      ctx.arc(barX + barW * f, barY + barH / 2, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Player dot (on top)
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(barX + barW * pFrac, barY + barH / 2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cop warning pill below top bar
    if (state.copWarning) {
      const pillW = 92;
      const pillX = (width - pillW) / 2;
      const pillY = panelY + panelH + 6;
      ctx.fillStyle = flash ? '#dc2626' : '#2563eb';
      this.roundRect(ctx, pillX, pillY, pillW, 18, 4);
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 11px "Arial Black", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('COP PURSUIT', width / 2, pillY + 9);
    }

    ctx.restore();
  }

  private renderRivalBar(ctx: CanvasRenderingContext2D, width: number, state: RaceState): void {
    let target: Racer | undefined;
    if (state.activeRivalId) {
      target =
        state.rivals.find((r) => r.id === state.activeRivalId) ??
        state.cops.find((c) => c.id === state.activeRivalId);
    }

    if (!target) {
      let bestDist = 1700;
      const all = [...state.rivals, ...state.cops];
      for (const r of all) {
        if (r.state === 'busted' || r.finished) continue;
        const d = Math.abs(r.z - state.player.z);
        if (d < bestDist) {
          bestDist = d;
          target = r;
        }
      }
    }

    if (!target) return;

    const w = 230;
    const h = 34;
    const x = (width - w) / 2;
    const y = state.copWarning ? 92 : 72;

    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.strokeStyle = target.isCop ? '#60a5fa' : '#f97316';
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, x, y, w, h, 6);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = '800 11px "Arial Black", sans-serif';
    ctx.fillStyle = target.isCop ? '#93c5fd' : '#fed7aa';
    const label = target.isCop ? `COP: ${target.name.toUpperCase()}` : target.name.toUpperCase();
    ctx.fillText(label, x + 8, y + 11);

    ctx.textAlign = 'right';
    ctx.font = '700 10px "Courier New", monospace';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(WEAPON_LABELS[target.weapon], x + w - 8, y + 11);

    const bx = x + 8;
    const by = y + 20;
    const bw = w - 16;
    const bh = 8;
    ctx.fillStyle = '#1e293b';
    this.roundRect(ctx, bx, by, bw, bh, 3);
    ctx.fill();

    const ratio = Math.max(0, Math.min(1, target.stamina / Math.max(1, target.maxStamina)));
    const barColor = ratio > 0.55 ? '#22c55e' : ratio > 0.28 ? '#facc15' : '#ef4444';
    ctx.fillStyle = barColor;
    this.roundRect(ctx, bx, by, Math.max(0, bw * ratio), bh, 3);
    ctx.fill();
    ctx.restore();
  }

  private renderDashboard(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    state: RaceState,
    progress: PlayerProgress
  ): void {
    const dashW = Math.min(760, width - 20);
    const dashH = Math.max(76, Math.min(94, height * 0.145));
    const dashX = (width - dashW) / 2;
    const dashY = height - dashH - 8;

    ctx.save();

    // Metallic bevel housing
    const bgGrad = ctx.createLinearGradient(0, dashY, 0, dashY + dashH);
    bgGrad.addColorStop(0, 'rgba(30, 41, 59, 0.92)');
    bgGrad.addColorStop(0.18, 'rgba(15, 23, 42, 0.94)');
    bgGrad.addColorStop(1, 'rgba(2, 6, 23, 0.97)');
    ctx.fillStyle = bgGrad;
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.35)';
    ctx.lineWidth = 2;
    this.roundRect(ctx, dashX, dashY, dashW, dashH, 12);
    ctx.fill();
    ctx.stroke();

    // Top chrome accent stripe
    ctx.fillStyle = 'rgba(249, 115, 22, 0.75)';
    ctx.fillRect(dashX + 14, dashY + 2, dashW - 28, 2);

    const p = state.player;
    const speedRatio = Math.max(0, Math.min(1.25, p.speed / Math.max(1, p.maxSpeed)));
    const mph = Math.round(speedRatio * 155);

    // Column anchors
    const leftW = dashW * 0.27;
    const gaugeAreaX = dashX + leftW + 10;
    const gaugeAreaW = dashW * 0.5;
    const rightX = gaugeAreaX + gaugeAreaW + 10;
    const rightW = dashX + dashW - rightX - 12;

    // Left pod: Stamina, Bike HP, Nitro bars
    const bx = dashX + 14;
    const bw = leftW - 14;
    const equippedBike = BIKES.find((b) => b.id === progress.equippedBikeId) ?? BIKES[0];
    const maxBikeHp = Math.max(equippedBike.armor + progress.armorLevel * 25, p.bikeHp, 1);
    const stamRatio = Math.max(0, Math.min(1, p.stamina / Math.max(1, p.maxStamina)));
    const hpRatio = Math.max(0, Math.min(1, p.bikeHp / maxBikeHp));
    const nitroRatio = Math.max(0, Math.min(1, p.nitro / 100));

    this.drawMiniBar(ctx, bx, dashY + 13, bw, 10, 'HP', stamRatio, stamRatio < 0.3 ? '#ef4444' : '#22c55e');
    this.drawMiniBar(ctx, bx, dashY + 36, bw, 10, 'BIKE', hpRatio, hpRatio < 0.3 ? '#ef4444' : '#38bdf8');
    const nitroActive = (state.fovZoom ?? 0) > 0.08;
    this.drawMiniBar(
      ctx,
      bx,
      dashY + 59,
      bw,
      10,
      'NITRO',
      nitroRatio,
      nitroActive ? '#facc15' : nitroRatio > 0.2 ? '#f97316' : '#64748b'
    );

    // Center-left: Analog + Digital Speedometer
    const spCx = gaugeAreaX + gaugeAreaW * 0.28;
    const spCy = dashY + dashH * 0.57;
    const spR = Math.min(34, dashH * 0.42);
    this.drawSpeedometer(ctx, spCx, spCy, spR, mph, speedRatio);

    // Center-right: RPM LED Tachometer + Gear Badge
    const tachX = gaugeAreaX + gaugeAreaW * 0.5;
    const tachW = gaugeAreaW * 0.47;
    this.drawTachometerAndGear(ctx, tachX, dashY + 16, tachW, dashH - 28, p.rpm, p.gear);

    // Right pod: Weapon Icon + Label
    this.drawWeaponSlot(ctx, rightX, dashY + 12, rightW, dashH - 24, p.weapon);

    ctx.restore();
  }

  private drawMiniBar(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    ratio: number,
    color: string
  ): void {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = '800 9px "Courier New", monospace';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(label, x, y + h / 2);

    const barX = x + 36;
    const barW = Math.max(28, w - 36);
    ctx.fillStyle = '#0f172a';
    this.roundRect(ctx, barX, y, barW, h, 3);
    ctx.fill();

    if (ratio > 0) {
      ctx.fillStyle = color;
      this.roundRect(ctx, barX + 1, y + 1, Math.max(2, (barW - 2) * ratio), h - 2, 2);
      ctx.fill();
    }

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1;
    this.roundRect(ctx, barX, y, barW, h, 3);
    ctx.stroke();
  }

  private drawSpeedometer(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    mph: number,
    speedRatio: number
  ): void {
    const startAng = Math.PI * 0.8;
    const endAng = Math.PI * 2.2;
    const span = endAng - startAng;
    const clamped = Math.max(0, Math.min(1.15, speedRatio));

    ctx.save();
    // Dial backdrop
    ctx.beginPath();
    ctx.arc(cx, cy, r, startAng, endAng);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Active speed arc
    ctx.beginPath();
    ctx.arc(cx, cy, r, startAng, startAng + span * Math.min(1, clamped / 1.15));
    ctx.strokeStyle = clamped > 0.9 ? '#ef4444' : clamped > 0.65 ? '#f59e0b' : '#38bdf8';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Sweeping needle
    const needleAng = startAng + span * Math.min(1, clamped / 1.15);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(needleAng) * (r - 6), cy + Math.sin(needleAng) * (r - 6));
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Digital readout
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 18px "Courier New", monospace';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(String(mph), cx, cy + r * 0.42);
    ctx.font = '700 8px "Arial Black", sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('MPH', cx, cy + r * 0.78);
    ctx.restore();
  }

  private drawTachometerAndGear(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    rpm: number,
    gear: number
  ): void {
    const segs = 12;
    const clampedRpm = Math.max(0, Math.min(1.05, rpm));
    const activeSegs = Math.round(clampedRpm * segs);
    const barW = w * 0.7;
    const gap = 3;
    const segW = Math.max(4, (barW - gap * (segs - 1)) / segs);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '800 9px "Courier New", monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('RPM', x, y + 2);

    for (let i = 0; i < segs; i++) {
      const lit = i < activeSegs;
      const sx = x + i * (segW + gap);
      const sy = y + 18 + (segs - 1 - i) * 1.4;
      const sh = Math.max(12, h * 0.46 - (segs - 1 - i) * 1.4);
      if (lit) {
        ctx.fillStyle = i >= 9 ? '#ef4444' : i >= 6 ? '#facc15' : '#22c55e';
      } else {
        ctx.fillStyle = 'rgba(51, 65, 85, 0.55)';
      }
      ctx.fillRect(sx, sy, segW, sh);
    }

    // Gear badge on right of tachometer
    const gx = x + barW + 10;
    const gw = Math.max(36, w - barW - 10);
    const gh = Math.min(54, h);
    const gy = y + (h - gh) / 2;

    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    this.roundRect(ctx, gx, gy, gw, gh, 6);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 8px "Arial Black", sans-serif';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('GEAR', gx + gw / 2, gy + 11);
    ctx.font = '900 24px "Impact", "Arial Black", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(gear <= 0 ? 'N' : String(gear), gx + gw / 2, gy + gh * 0.62);
  }

  private drawWeaponSlot(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    weapon: WeaponType
  ): void {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = weapon === 'none' ? 'rgba(148, 163, 184, 0.35)' : '#f97316';
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();

    const cx = x + w / 2;
    const cy = y + h * 0.44;

    ctx.save();
    ctx.translate(cx, cy);
    if (weapon === 'none') {
      // Stylized leather glove / fist icon
      ctx.fillStyle = '#d6a47c';
      this.roundRect(ctx, -10, -8, 20, 16, 4);
      ctx.fill();
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-10, -2, 20, 3);
    } else if (weapon === 'bat') {
      ctx.rotate(-0.45);
      // Tapered wooden baseball bat with dark tape grip
      ctx.fillStyle = '#d99b52';
      ctx.beginPath();
      ctx.moveTo(-19, -2);
      ctx.lineTo(18, -5.5);
      ctx.quadraticCurveTo(21, 0, 18, 5.5);
      ctx.lineTo(-19, 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-19, -2.5, 9, 5);
    } else if (weapon === 'chain') {
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 3;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.ellipse(i * 7, Math.sin(i) * 3, 5, 3.2, 0.35, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (weapon === 'crowbar') {
      ctx.rotate(-0.35);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-18, 4);
      ctx.lineTo(12, 4);
      ctx.arc(12, -2, 6, Math.PI / 2, -Math.PI * 0.65, true);
      ctx.stroke();
    }
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 9px "Arial Black", sans-serif';
    ctx.fillStyle = weapon === 'none' ? '#94a3b8' : '#fed7aa';
    ctx.fillText(WEAPON_LABELS[weapon], cx, y + h - 9);
  }

  private renderCountdown(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    state: RaceState
  ): void {
    const text = state.countdown > 0 ? String(Math.ceil(state.countdown)) : 'GO!';
    const frac = state.countdown > 0 ? state.countdown - Math.floor(state.countdown) : 1 - state.raceTime / 0.75;
    const scale = 1 + Math.max(0, frac) * 0.35;
    const color = state.countdown > 0 ? '#facc15' : '#4ade80';

    ctx.save();
    ctx.translate(width / 2, height * 0.36);
    ctx.scale(scale, scale);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 84px "Impact", "Arial Black", sans-serif';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#0f172a';
    ctx.strokeText(text, 0, 0);
    ctx.fillStyle = color;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  private renderBanner(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    text: string,
    color: string,
    timer: number
  ): void {
    const alpha = Math.max(0, Math.min(1, timer * 2.2));
    ctx.save();
    ctx.globalAlpha = alpha;
    const cy = height * 0.28;

    ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
    ctx.fillRect(0, cy - 34, width, 68);

    ctx.fillStyle = color || '#f97316';
    ctx.fillRect(0, cy - 34, width, 4);
    ctx.fillRect(0, cy + 30, width, 4);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 44px "Impact", "Arial Black", sans-serif';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#020617';
    ctx.strokeText(text.toUpperCase(), width / 2, cy);
    ctx.fillStyle = color || '#facc15';
    ctx.fillText(text.toUpperCase(), width / 2, cy);
    ctx.restore();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ): void {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }
}
