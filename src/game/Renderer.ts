import { CAMERA_DEPTH, CAMERA_HEIGHT, DRAW_DISTANCE, ROAD_WIDTH } from '../config';
import type {
  Particle,
  ProjectedPoint,
  RaceState,
  Racer,
  RoadProp,
  RoadSegment,
  TrackSpec,
  TrafficVehicle,
} from '../types';

const CAMERA_BACK_OFFSET = 1120;
const BILLBOARD_THEMES = [
  { bg: '#161b33', border: '#ff5d73', title: 'ROAD RASH', sub: 'FULL THROTTLE' },
  { bg: '#1b3a4b', border: '#ffd166', title: 'NITRO 98', sub: 'OCTANE BOOST' },
  { bg: '#2b193d', border: '#06d6a0', title: 'COAST GP', sub: 'NO MERCY' },
  { bg: '#3d1e1e', border: '#ff9f1c', title: 'BIKER JAM', sub: 'SINCE 1991' },
  { bg: '#102542', border: '#3a86ff', title: 'SPEEDWAY', sub: 'HIGHWAY KING' },
];

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
}

interface Building {
  x: number; // 0..1 normalized loop position
  w: number; // width fraction
  h: number; // height px factor
  winRows: number;
  winCols: number;
  seed: number;
}

interface RenderSeg {
  seg: RoadSegment;
  drawIdx: number;
  clip: number;
  p1x: number;
  p1y: number;
  p1w: number;
  p1s: number;
  p2x: number;
  p2y: number;
  p2w: number;
  p2s: number;
  fog: number;
  xOff1: number;
  xOff2: number;
  worldZBase: number;
}

function findSeg(segments: RoadSegment[], segmentLength: number, z: number): RoadSegment {
  const len = segments.length;
  const raw = Math.floor(z / segmentLength);
  const idx = ((raw % len) + len) % len;
  return segments[idx];
}

export class Renderer {
  private ctx: CanvasRenderingContext2D;
  private width: number;
  private height: number;
  private skyOffset = 0;
  private farHillOffset = 0;
  private cityOffset = 0;
  private hillOffset = 0;
  private stars: Star[] = [];
  private buildings: Building[] = [];
  private time = 0;

  constructor(ctx: CanvasRenderingContext2D, width: number, height: number) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;
    this.initBackdropData();
  }

  public resize(width: number, height: number): void {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
  }

  private initBackdropData(): void {
    this.stars = [];
    this.buildings = [];
    let s = 918273;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };

    for (let i = 0; i < 95; i++) {
      this.stars.push({
        x: rand(),
        y: rand() * 0.48,
        r: 0.7 + rand() * 1.9,
        phase: rand() * Math.PI * 2,
      });
    }

    let cursor = 0;
    while (cursor < 1.0) {
      const w = 0.024 + rand() * 0.036;
      const cluster = Math.sin(cursor * Math.PI * 4) * 0.35 + 0.65;
      const h = (0.3 + rand() * 0.7) * cluster;
      this.buildings.push({
        x: cursor,
        w,
        h,
        winRows: 4 + Math.floor(rand() * 8),
        winCols: 2 + Math.floor(rand() * 3),
        seed: Math.floor(rand() * 10000),
      });
      cursor += w + rand() * 0.012;
    }
  }

  private project(
    point: ProjectedPoint,
    cameraX: number,
    cameraY: number,
    cameraZ: number,
    cameraDepth: number,
    roadWidth: number
  ): void {
    point.camera.x = point.world.x - cameraX;
    point.camera.y = point.world.y - cameraY;
    point.camera.z = point.world.z - cameraZ;
    const safeZ = Math.max(1, point.camera.z);
    point.screen.scale = cameraDepth / safeZ;
    point.screen.x = Math.round(this.width / 2 + point.screen.scale * point.camera.x * (this.width / 2));
    point.screen.y = Math.round(this.height / 2 - point.screen.scale * point.camera.y * (this.height / 2));
    point.screen.w = Math.round(point.screen.scale * roadWidth * (this.width / 2));
  }

  public render(state: RaceState): void {
    const { ctx, width, height } = this;
    const { track, segments, segmentLength, player } = state;
    this.time = state.raceTime || performance.now() * 0.001;

    if (!segments || segments.length === 0) return;

    const baseSegment = findSeg(segments, segmentLength, player.z);
    const playerPercent = (((player.z % segmentLength) + segmentLength) % segmentLength) / segmentLength;
    const baseRoadY =
      baseSegment.p1.world.y + (baseSegment.p2.world.y - baseSegment.p1.world.y) * playerPercent;
    const playerAltitude = Math.max(0, player.y - baseRoadY);

    // Effective camera depth modulated by nitro FOV zoom
    const fovZoom = Math.max(0, Math.min(1, state.fovZoom || 0));
    const effectiveDepth = CAMERA_DEPTH * (1 - fovZoom * 0.18);

    // Multi-layered parallax drift from current curve and player velocity
    const speedFactor = Math.min(1.65, Math.abs(player.speed) / Math.max(1, player.maxSpeed));
    this.skyOffset += baseSegment.curve * speedFactor * 0.00045;
    this.farHillOffset += baseSegment.curve * speedFactor * 0.0012;
    this.cityOffset += baseSegment.curve * speedFactor * 0.0022;
    this.hillOffset += baseSegment.curve * speedFactor * 0.0036;

    // Combine impact camera shake + off-road bumpy vertical jitter
    let shakeX = 0;
    let shakeY = 0;
    if (state.cameraShake > 0.05) {
      const mag = Math.min(18, state.cameraShake * 1.4);
      shakeX += (Math.random() - 0.5) * mag * 2;
      shakeY += (Math.random() - 0.5) * mag * 2;
    }
    const offroadBump = Math.max(0, Math.min(1, state.offroadBump || 0));
    if (offroadBump > 0.02) {
      shakeX += (Math.random() - 0.5) * offroadBump * 4.5;
      shakeY += Math.sin(this.time * 54) * offroadBump * 6.5 + (Math.random() - 0.5) * offroadBump * 5;
    }
    if (fovZoom > 0.15) {
      // Subtle high-velocity engine buzz during nitro surge
      shakeX += (Math.random() - 0.5) * fovZoom * 1.8;
      shakeY += (Math.random() - 0.5) * fovZoom * 1.8;
    }

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // 1. Project road segments first so we know exact visible road crest (maxy)
    const camZ = player.z - CAMERA_BACK_OFFSET;
    const camSeg = findSeg(segments, segmentLength, camZ);
    const camPercent = (((camZ % segmentLength) + segmentLength) % segmentLength) / segmentLength;
    const camRoadY = camSeg.p1.world.y + (camSeg.p2.world.y - camSeg.p1.world.y) * camPercent;
    const camX = player.x * ROAD_WIDTH;
    const camY = CAMERA_HEIGHT + camRoadY + Math.min(360, playerAltitude * 0.35);

    const startIdx = camSeg.index;
    const numSegs = segments.length;
    const trackLen = numSegs * segmentLength;

    let maxy = height;
    let x = 0;
    let dx = -(camSeg.curve * camPercent);

    const renderSegs: RenderSeg[] = [];
    const segLookup = new Map<number, RenderSeg>();

    const totalDraw = DRAW_DISTANCE + 8;
    for (let n = 0; n < totalDraw; n++) {
      const segIdx = (startIdx + n) % numSegs;
      const seg = segments[segIdx];
      const loopShift = Math.floor((camZ + n * segmentLength) / trackLen) * trackLen;
      let wz1 = seg.p1.world.z + loopShift;
      while (wz1 - camZ < -segmentLength * 2) wz1 += trackLen;
      while (wz1 - camZ > trackLen - segmentLength * 2) wz1 -= trackLen;
      const wz2 = wz1 + segmentLength;

      const xOff1 = x;
      const xOff2 = x + dx;

      const origZ1 = seg.p1.world.z;
      const origZ2 = seg.p2.world.z;
      seg.p1.world.z = wz1;
      seg.p2.world.z = wz2;

      this.project(seg.p1, camX - xOff1, camY, camZ, effectiveDepth, ROAD_WIDTH);
      this.project(seg.p2, camX - xOff2, camY, camZ, effectiveDepth, ROAD_WIDTH);

      seg.p1.world.z = origZ1;
      seg.p2.world.z = origZ2;

      x += dx;
      dx += seg.curve;

      seg.clip = maxy;

      if (seg.p1.camera.z <= effectiveDepth || seg.p2.screen.y >= seg.p1.screen.y || seg.p2.screen.y >= maxy) {
        continue;
      }

      const fogRatio = n / DRAW_DISTANCE;
      const fog = Math.min(1, Math.pow(fogRatio, 2.2));

      const rs: RenderSeg = {
        seg,
        drawIdx: n,
        clip: maxy,
        p1x: seg.p1.screen.x,
        p1y: seg.p1.screen.y,
        p1w: seg.p1.screen.w,
        p1s: seg.p1.screen.scale,
        p2x: seg.p2.screen.x,
        p2y: seg.p2.screen.y,
        p2w: seg.p2.screen.w,
        p2s: seg.p2.screen.scale,
        fog,
        xOff1,
        xOff2,
        worldZBase: wz1,
      };
      renderSegs.push(rs);
      segLookup.set(segIdx, rs);

      maxy = seg.p1.screen.y;
    }

    // Anchor sky/mountains/city skyline to the ACTUAL highest visible road crest
    const roadTopY = renderSegs.length > 0 ? Math.min(maxy, renderSegs[renderSegs.length - 1].p2y) : height * 0.5;
    const horizonY = Math.round(Math.max(height * 0.28, Math.min(height * 0.52, roadTopY)));

    // 2. Multi-layer sky + sun/moon + stars + clouds + mountains + city skyline
    this.drawSkyAndBackdrop(track, baseRoadY, playerAltitude, fovZoom, horizonY);

    // Group dynamic entities by segment index
    const trafficBySeg = new Map<number, TrafficVehicle[]>();
    for (const v of state.traffic) {
      const s = findSeg(segments, segmentLength, v.z);
      let arr = trafficBySeg.get(s.index);
      if (!arr) {
        arr = [];
        trafficBySeg.set(s.index, arr);
      }
      arr.push(v);
    }

    const racersBySeg = new Map<number, Racer[]>();
    const addRacerToSeg = (r: Racer) => {
      const s = findSeg(segments, segmentLength, r.z);
      let arr = racersBySeg.get(s.index);
      if (!arr) {
        arr = [];
        racersBySeg.set(s.index, arr);
      }
      arr.push(r);
    };
    for (const r of state.rivals) addRacerToSeg(r);
    for (const c of state.cops) addRacerToSeg(c);

    const particlesBySeg = new Map<number, Particle[]>();
    for (const p of state.particles) {
      const s = findSeg(segments, segmentLength, p.z);
      let arr = particlesBySeg.get(s.index);
      if (!arr) {
        arr = [];
        particlesBySeg.set(s.index, arr);
      }
      arr.push(p);
    }

    // Draw road bands back-to-front
    for (let i = renderSegs.length - 1; i >= 0; i--) {
      const rs = renderSegs[i];
      this.drawRoadSegment(track, rs);
      for (const prop of rs.seg.props) {
        if (prop.type === 'oil' || prop.type === 'ramp') {
          this.drawProp(track, rs, prop);
        }
      }
    }

    // Headlight beam on night track
    if (track.isNight && player.state !== 'busted') {
      this.drawPlayerHeadlightBeam(player);
    }

    // Draw sprites, props, arches, traffic, rivals, cops, particles back-to-front
    for (let i = renderSegs.length - 1; i >= 0; i--) {
      const rs = renderSegs[i];
      const seg = rs.seg;

      if (seg.index === 4) {
        this.drawOverheadArch(rs, 'START', true, state.countdown);
      } else if (seg.index === segments.length - 9) {
        this.drawOverheadArch(rs, 'FINISH', false, 0);
      }

      for (const prop of seg.props) {
        if (prop.type !== 'oil' && prop.type !== 'ramp') {
          this.drawProp(track, rs, prop);
        }
      }

      const cars = trafficBySeg.get(seg.index);
      if (cars) {
        for (const car of cars) {
          this.drawTrafficVehicleOnSeg(track, rs, car, segmentLength);
        }
      }

      const segRacers = racersBySeg.get(seg.index);
      if (segRacers) {
        for (const r of segRacers) {
          this.drawRacerOnSeg(track, rs, r, segmentLength, state.activeRivalId === r.id);
        }
      }

      const segParticles = particlesBySeg.get(seg.index);
      if (segParticles) {
        for (const pt of segParticles) {
          this.drawParticleOnSeg(rs, pt, segmentLength);
        }
      }
    }

    // Draw player bike in foreground
    const playerBaseRs = segLookup.get(baseSegment.index);
    const roadScreenY = playerBaseRs ? playerBaseRs.p1y : height * 0.89;
    this.drawPlayerBike(track, player, baseSegment.curve, roadScreenY, playerAltitude, fovZoom);

    // Speed lines boosted dynamically by nitro FOV zoom
    const speedLinesAlpha = Math.max(state.speedLinesAlpha, fovZoom * 0.92);
    if (speedLinesAlpha > 0.02) {
      this.drawSpeedLines(speedLinesAlpha, fovZoom > 0.12);
    }

    // Cinematic atmospheric vignette + cop pulse + subtle nitro blue edge glow
    this.drawVignette(track.isNight, state.copWarning, fovZoom);

    // Floating combat / event text (supports both normalized 0..1.5 and pixel coords)
    this.drawFloatingTexts(state);

    ctx.restore();
  }

  private drawSkyAndBackdrop(
    track: TrackSpec,
    baseRoadY: number,
    playerAltitude: number,
    fovZoom: number,
    horizonY: number
  ): void {
    const { ctx, width, height } = this;
    // Slight vertical parallax shift layered on top of actual visible road crest
    const elevShift = Math.max(-24, Math.min(24, baseRoadY * 0.003 + playerAltitude * 0.02));
    const horizon = Math.round(horizonY + 6);

    // Sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizon + 20);
    skyGrad.addColorStop(0, track.skyTop);
    skyGrad.addColorStop(0.65, track.skyBottom);
    skyGrad.addColorStop(1, track.horizonColor);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(-30, -30, width + 60, horizon + 60);

    // Night stars + Moon OR Day Sun + Clouds
    if (track.isNight) {
      for (const s of this.stars) {
        const sx = (((s.x - this.skyOffset * 0.4) % 1) + 1) % 1;
        const twinkle = 0.52 + 0.48 * Math.sin(this.time * 2.5 + s.phase);
        ctx.fillStyle = `rgba(255, 250, 225, ${twinkle.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx * width, s.y * (horizon * 1.45), s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      const moonX = width * (((0.72 - this.skyOffset * 0.25) % 1 + 1) % 1);
      const moonY = Math.max(58, horizon * 0.34);
      const moonHalo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 118);
      moonHalo.addColorStop(0, 'rgba(235, 245, 255, 0.95)');
      moonHalo.addColorStop(0.28, 'rgba(180, 210, 255, 0.34)');
      moonHalo.addColorStop(1, 'rgba(120, 160, 255, 0)');
      ctx.fillStyle = moonHalo;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 118, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#eef5ff';
      ctx.beginPath();
      ctx.arc(moonX, moonY, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(180, 195, 220, 0.35)';
      ctx.beginPath();
      ctx.arc(moonX - 10, moonY - 6, 8, 0, Math.PI * 2);
      ctx.arc(moonX + 11, moonY + 7, 6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const sunX = width * (((0.56 - this.skyOffset * 0.25) % 1 + 1) % 1);
      const sunY = Math.max(66, horizon - (track.id === 'sierra-nevada' ? 92 : 84));
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 165);
      sunGlow.addColorStop(0, 'rgba(255, 250, 200, 0.95)');
      sunGlow.addColorStop(0.32, 'rgba(255, 190, 95, 0.45)');
      sunGlow.addColorStop(1, 'rgba(255, 120, 60, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 165, 0, Math.PI * 2);
      ctx.fill();

      const discGrad = ctx.createLinearGradient(sunX, sunY - 52, sunX, sunY + 52);
      discGrad.addColorStop(0, '#fff7b0');
      discGrad.addColorStop(0.55, '#ffb703');
      discGrad.addColorStop(1, '#fb5607');
      ctx.fillStyle = discGrad;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 48, 0, Math.PI * 2);
      ctx.fill();

      // Subtle retro horizontal slices across bottom of sunset sun
      ctx.fillStyle = track.skyBottom;
      for (let i = 0; i < 4; i++) {
        const sliceY = sunY + 14 + i * 9;
        ctx.globalAlpha = 0.22 + i * 0.1;
        ctx.fillRect(sunX - 54, sliceY, 108, 2 + i * 0.8);
      }
      ctx.globalAlpha = 1;

      // Drifting clouds (slowest layer)
      ctx.fillStyle = 'rgba(255, 245, 230, 0.28)';
      for (let i = 0; i < 7; i++) {
        const drift = this.time * 0.004 * (i % 2 === 0 ? 1 : 0.7);
        const cx = ((((i * 0.19 + 0.06 - this.skyOffset * 0.65 + drift) % 1) + 1) % 1) * (width + 260) - 130;
        const cy = horizon * (0.2 + (i % 3) * 0.16) + elevShift * 0.15;
        const cw = 85 + (i % 3) * 42;
        ctx.beginPath();
        ctx.ellipse(cx, cy, cw, 16, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - cw * 0.35, cy + 5, cw * 0.55, 12, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + cw * 0.35, cy + 4, cw * 0.5, 11, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Layer 2: Distant mountains silhouette rising crisply above actual road crest
    const farColor =
      track.id === 'pacific-coast'
        ? '#355c7d'
        : track.id === 'sierra-nevada'
          ? '#8c4b3b'
          : '#161b3a';
    this.drawMountainLayer(
      horizon,
      this.farHillOffset,
      126 + fovZoom * 10,
      0.82,
      farColor,
      3.1,
      1.3
    );

    // Layer 3: Distant City Skyline with lit windows anchored clearly above horizon!
    this.drawCitySkyline(track, horizon + 2);

    // Layer 4: Near foothills / mesas / valley ridges hugging road edge
    const nearColor =
      track.id === 'pacific-coast'
        ? '#264653'
        : track.id === 'sierra-nevada'
          ? '#5f3127'
          : '#0e1328';
    this.drawMountainLayer(horizon + 4, this.hillOffset, 44, 0.85, nearColor, 5.4, 2.7);

    // Ocean glint for Pacific Coast
    if (track.id === 'pacific-coast') {
      ctx.fillStyle = '#1b6ca8';
      ctx.fillRect(-30, horizon - 2, width + 60, 14);
      ctx.fillStyle = 'rgba(255, 220, 140, 0.32)';
      ctx.fillRect(-30, horizon, width + 60, 3);
    }

    // Lower grass backdrop baseline
    ctx.fillStyle = track.grassDark;
    ctx.fillRect(-30, horizon + 4, width + 60, height - horizon + 30);
  }

  private drawCitySkyline(track: TrackSpec, baselineY: number): void {
    const { ctx, width } = this;
    const isNight = track.isNight;
    const isCoast = track.id === 'pacific-coast';
    const maxH = isNight ? 128 : isCoast ? 96 : 68;
    const bodyColor = isNight ? '#0d1024' : isCoast ? '#2c4257' : '#693c33';
    const alpha = isNight ? 0.96 : isCoast ? 0.85 : 0.62;

    ctx.save();
    ctx.globalAlpha = alpha;
    for (const b of this.buildings) {
      const wrappedX = (((b.x - this.cityOffset) % 1) + 1) % 1;
      const sx = wrappedX * (width + 160) - 80;
      const bw = Math.max(18, b.w * width);
      const bh = Math.max(18, b.h * maxH);
      const by = baselineY - bh;

      ctx.fillStyle = bodyColor;
      ctx.fillRect(sx, by, bw, bh + 18);

      // Rooftop antenna or spire on taller towers
      if (b.h > 0.72) {
        ctx.fillRect(sx + bw * 0.48, by - 12, 2, 12);
        if (isNight) {
          ctx.fillStyle = '#ff2e63';
          ctx.fillRect(sx + bw * 0.48 - 1, by - 14, 4, 3);
        }
      }

      // Lit city windows
      if (isNight || isCoast) {
        const padX = Math.max(3, bw * 0.16);
        const stepX = (bw - padX * 2) / Math.max(1, b.winCols);
        const stepY = Math.max(7, (bh - 8) / Math.max(1, b.winRows));
        for (let r = 0; r < b.winRows; r++) {
          for (let c = 0; c < b.winCols; c++) {
            const hash = (b.seed + r * 31 + c * 17) % 11;
            if (isNight ? hash > 4 : hash > 7) {
              ctx.fillStyle = isNight
                ? hash === 10
                  ? 'rgba(44, 243, 255, 0.78)'
                  : hash === 9
                    ? 'rgba(255, 46, 136, 0.72)'
                    : 'rgba(255, 224, 130, 0.7)'
                : 'rgba(255, 232, 175, 0.55)';
              ctx.fillRect(
                sx + padX + c * stepX,
                by + 6 + r * stepY,
                Math.max(2, stepX * 0.48),
                Math.max(2, stepY * 0.42)
              );
            }
          }
        }
      }
    }
    ctx.restore();
  }

  private drawMountainLayer(
    horizon: number,
    offset: number,
    amp: number,
    sharpness: number,
    color: string,
    freq1: number,
    freq2: number
  ): void {
    const { ctx, width } = this;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-20, horizon + 30);
    const step = 18;
    for (let sx = -20; sx <= width + 36; sx += step) {
      const u = sx / width + offset;
      const ridge =
        Math.sin(u * Math.PI * freq1) * 0.52 +
        Math.sin(u * Math.PI * freq1 * 2.1 + freq2) * 0.3 +
        Math.sin(u * Math.PI * freq1 * 4.2 + 0.8) * 0.18;
      const h = Math.max(8, (ridge * 0.5 + 0.55) * amp * sharpness);
      ctx.lineTo(sx, horizon - h + 18);
    }
    ctx.lineTo(width + 40, horizon + 30);
    ctx.closePath();
    ctx.fill();
  }

  private drawQuad(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    x3: number,
    y3: number,
    x4: number,
    y4: number,
    color: string
  ): void {
    const ctx = this.ctx;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.lineTo(x4, y4);
    ctx.closePath();
    ctx.fill();
  }

  private drawRoadSegment(track: TrackSpec, rs: RenderSeg): void {
    const { ctx, width } = this;
    const { seg, p1x, p1y, p1w, p2x, p2y, p2w, fog } = rs;
    const isLight = seg.colorScheme === 'light';
    const isStart = seg.colorScheme === 'start';
    const isFinish = seg.colorScheme === 'finish';

    const grass = isLight ? track.grassLight : track.grassDark;
    const rumble = isLight ? track.rumbleLight : track.rumbleDark;
    const road = isLight ? track.roadLight : track.roadDark;

    const r1 = p1w * 0.115;
    const r2 = p2w * 0.115;

    ctx.fillStyle = grass;
    ctx.fillRect(-30, p2y, width + 60, p1y - p2y + 1);

    this.drawQuad(p1x - p1w - r1, p1y, p1x - p1w, p1y, p2x - p2w, p2y, p2x - p2w - r2, p2y, rumble);
    this.drawQuad(p1x + p1w, p1y, p1x + p1w + r1, p1y, p2x + p2w + r2, p2y, p2x + p2w, p2y, rumble);
    this.drawQuad(p1x - p1w, p1y, p1x + p1w, p1y, p2x + p2w, p2y, p2x - p2w, p2y, road);

    const ew1 = Math.max(1, p1w * 0.025);
    const ew2 = Math.max(1, p2w * 0.025);
    const edgeColor = track.isNight ? 'rgba(220, 235, 255, 0.72)' : 'rgba(255, 255, 255, 0.65)';
    this.drawQuad(
      p1x - p1w + ew1,
      p1y,
      p1x - p1w + ew1 * 2.4,
      p1y,
      p2x - p2w + ew2 * 2.4,
      p2y,
      p2x - p2w + ew2,
      p2y,
      edgeColor
    );
    this.drawQuad(
      p1x + p1w - ew1 * 2.4,
      p1y,
      p1x + p1w - ew1,
      p1y,
      p2x + p2w - ew2,
      p2y,
      p2x + p2w - ew2 * 2.4,
      p2y,
      edgeColor
    );

    if (isStart || isFinish) {
      const checks = 12;
      for (let c = 0; c < checks; c++) {
        const t1 = -1 + (2 * c) / checks;
        const t2 = -1 + (2 * (c + 1)) / checks;
        const white = (c + seg.index) % 2 === 0;
        this.drawQuad(
          p1x + p1w * t1,
          p1y,
          p1x + p1w * t2,
          p1y,
          p2x + p2w * t2,
          p2y,
          p2x + p2w * t1,
          p2y,
          white ? '#f8f9fa' : '#1b1d21'
        );
      }
    } else if (isLight) {
      const lw1 = Math.max(1, p1w * 0.028);
      const lw2 = Math.max(1, p2w * 0.028);
      for (const laneX of [-0.33, 0.33]) {
        const lx1 = p1x + p1w * laneX;
        const lx2 = p2x + p2w * laneX;
        this.drawQuad(lx1 - lw1, p1y, lx1 + lw1, p1y, lx2 + lw2, p2y, lx2 - lw2, p2y, track.laneColor);
      }
    }

    if (fog > 0.04) {
      ctx.save();
      ctx.globalAlpha = fog * 0.85;
      ctx.fillStyle = track.fogColor;
      ctx.fillRect(-30, p2y, width + 60, p1y - p2y + 1);
      ctx.restore();
    }
  }

  private drawPlayerHeadlightBeam(player: Racer): void {
    const { ctx, width, height } = this;
    const cx = width * 0.5 + player.lean * 24;
    const baseY = height * 0.88;
    const grad = ctx.createRadialGradient(cx, baseY - 20, 10, cx, height * 0.62, width * 0.34);
    grad.addColorStop(0, 'rgba(255, 250, 200, 0.22)');
    grad.addColorStop(0.5, 'rgba(255, 240, 175, 0.08)');
    grad.addColorStop(1, 'rgba(255, 240, 175, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(cx - 28, baseY);
    ctx.lineTo(cx - width * 0.24, height * 0.54);
    ctx.lineTo(cx + width * 0.24, height * 0.54);
    ctx.lineTo(cx + 28, baseY);
    ctx.closePath();
    ctx.fill();
  }

  private drawOverheadArch(rs: RenderSeg, label: string, isStart: boolean, countdown: number): void {
    const { ctx } = this;
    const w = rs.p1w;
    if (w < 24 || rs.p1y > rs.clip + 40) return;

    const pillarW = Math.max(4, w * 0.09);
    const archH = Math.max(20, w * 0.88);
    const bannerH = Math.max(10, w * 0.26);
    const leftX = rs.p1x - w * 1.12;
    const rightX = rs.p1x + w * 1.12;
    const topY = rs.p1y - archH;

    ctx.save();
    ctx.beginPath();
    ctx.rect(-30, -30, this.width + 60, rs.clip + 30);
    ctx.clip();

    ctx.fillStyle = '#3c414d';
    ctx.fillRect(leftX - pillarW / 2, topY, pillarW, archH);
    ctx.fillRect(rightX - pillarW / 2, topY, pillarW, archH);
    ctx.fillStyle = '#d62828';
    for (let k = 0; k < 4; k++) {
      const sy = topY + (k * archH) / 4;
      ctx.fillRect(leftX - pillarW / 2, sy, pillarW, archH / 10);
      ctx.fillRect(rightX - pillarW / 2, sy, pillarW, archH / 10);
    }

    ctx.fillStyle = '#181b22';
    ctx.fillRect(leftX, topY, rightX - leftX, bannerH);
    ctx.strokeStyle = isStart ? '#ffd166' : '#06d6a0';
    ctx.lineWidth = Math.max(1.5, w * 0.015);
    ctx.strokeRect(leftX, topY, rightX - leftX, bannerH);

    const sq = Math.max(3, bannerH * 0.25);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 3; col++) {
        ctx.fillStyle = (row + col) % 2 === 0 ? '#ffffff' : '#111111';
        ctx.fillRect(leftX + col * sq, topY + row * sq, sq, sq);
        ctx.fillRect(rightX - (col + 1) * sq, topY + row * sq, sq, sq);
      }
    }

    const fontSize = Math.max(8, Math.round(bannerH * 0.56));
    ctx.font = `900 ${fontSize}px Impact, "Arial Black", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isStart ? '#ffd166' : '#f8f9fa';
    ctx.fillText(label, rs.p1x, topY + bannerH * 0.52);

    if (isStart && w > 55) {
      const lr = Math.max(3, bannerH * 0.14);
      const colors =
        countdown > 2
          ? ['#ff3b30', '#444', '#444']
          : countdown > 1
            ? ['#ff3b30', '#ff9f0a', '#444']
            : countdown > 0
              ? ['#ff3b30', '#ff9f0a', '#ff3b30']
              : ['#34c759', '#34c759', '#34c759'];
      for (let i = 0; i < 3; i++) {
        const lx = rs.p1x + (i - 1) * lr * 3.1;
        const ly = topY + bannerH + lr * 1.4;
        ctx.fillStyle = '#111';
        ctx.beginPath();
        ctx.arc(lx, ly, lr * 1.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = colors[i];
        ctx.beginPath();
        ctx.arc(lx, ly, lr, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  private drawProp(track: TrackSpec, rs: RenderSeg, prop: RoadProp): void {
    const { ctx } = this;
    const screenX = rs.p1x + prop.offset * rs.p1w;
    const screenY = rs.p1y;
    const unit = rs.p1w * 0.18 * prop.scale;

    if (unit < 1.2 || screenX < -unit * 4 || screenX > this.width + unit * 4) return;
    if (prop.type !== 'oil' && prop.type !== 'ramp' && screenY > rs.clip + unit * 5) return;

    ctx.save();
    if (prop.type !== 'oil' && prop.type !== 'ramp') {
      ctx.beginPath();
      ctx.rect(-40, -40, this.width + 80, rs.clip + 40);
      ctx.clip();
    }
    ctx.globalAlpha = Math.max(0.18, 1 - rs.fog * 0.8);

    switch (prop.type) {
      case 'palm':
        this.drawPalm(screenX, screenY, unit, prop.offset > 0 ? -1 : 1);
        break;
      case 'pine':
        this.drawPine(screenX, screenY, unit, track.isNight);
        break;
      case 'cactus':
        this.drawCactus(screenX, screenY, unit, prop.variant);
        break;
      case 'rock':
        this.drawRock(screenX, screenY, unit, track.id === 'sierra-nevada');
        break;
      case 'lamp':
        this.drawLamp(screenX, screenY, unit, prop.offset > 0 ? -1 : 1, track.isNight);
        break;
      case 'billboard':
        this.drawBillboard(screenX, screenY, unit, prop.variant, track.isNight);
        break;
      case 'sign':
        this.drawSign(screenX, screenY, unit, prop.variant);
        break;
      case 'crowd':
        this.drawCrowd(screenX, screenY, unit, prop.variant);
        break;
      case 'oil':
        this.drawOilSlick(screenX, screenY, rs.p1w * 0.24 * prop.scale);
        break;
      case 'ramp':
        this.drawRamp(screenX, screenY, rs.p1w * 0.28 * prop.scale);
        break;
    }

    ctx.restore();
  }

  private drawPalm(x: number, y: number, u: number, leanDir: number): void {
    const ctx = this.ctx;
    const h = u * 4.5;
    const sway = Math.sin(this.time * 1.8 + x * 0.02) * u * 0.14;
    const topX = x + leanDir * u * 0.6 + sway;
    const topY = y - h;

    ctx.strokeStyle = '#6c4f3d';
    ctx.lineWidth = Math.max(2, u * 0.34);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + leanDir * u * 0.18, y - h * 0.55, topX, topY);
    ctx.stroke();

    const fronds = 7;
    for (let i = 0; i < fronds; i++) {
      const ang = (i / fronds) * Math.PI * 2 + 0.3;
      const fx = topX + Math.cos(ang) * u * 2.1;
      const fy = topY + Math.sin(ang) * u * 0.9 + u * 0.45;
      ctx.strokeStyle = i % 2 === 0 ? '#2a9d8f' : '#3a7d44';
      ctx.lineWidth = Math.max(1.5, u * 0.22);
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.quadraticCurveTo(topX + Math.cos(ang) * u * 1.1, topY - u * 0.45, fx, fy);
      ctx.stroke();
    }
  }

  private drawPine(x: number, y: number, u: number, isNight: boolean): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#4a3222';
    ctx.fillRect(x - u * 0.18, y - u * 0.9, u * 0.36, u * 0.9);
    const tiers = [
      { yb: 0.7, yt: 2.3, w: 1.45, c: isNight ? '#113026' : '#1b4332' },
      { yb: 1.7, yt: 3.3, w: 1.15, c: isNight ? '#174032' : '#2d6a4f' },
      { yb: 2.6, yt: 4.3, w: 0.85, c: isNight ? '#1e523f' : '#40916c' },
    ];
    for (const t of tiers) {
      ctx.fillStyle = t.c;
      ctx.beginPath();
      ctx.moveTo(x, y - u * t.yt);
      ctx.lineTo(x - u * t.w, y - u * t.yb);
      ctx.lineTo(x + u * t.w, y - u * t.yb);
      ctx.closePath();
      ctx.fill();
    }
  }

  private drawCactus(x: number, y: number, u: number, variant: number): void {
    const ctx = this.ctx;
    const h = u * (2.6 + (variant % 2) * 0.5);
    ctx.strokeStyle = '#3f7a44';
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(2, u * 0.44);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - h);
    ctx.stroke();

    ctx.lineWidth = Math.max(1.5, u * 0.3);
    ctx.beginPath();
    ctx.moveTo(x, y - h * 0.45);
    ctx.lineTo(x - u * 0.72, y - h * 0.45);
    ctx.lineTo(x - u * 0.72, y - h * 0.82);
    ctx.stroke();
    if (variant !== 1) {
      ctx.beginPath();
      ctx.moveTo(x, y - h * 0.58);
      ctx.lineTo(x + u * 0.68, y - h * 0.58);
      ctx.lineTo(x + u * 0.68, y - h * 0.92);
      ctx.stroke();
    }
  }

  private drawRock(x: number, y: number, u: number, desert: boolean): void {
    const ctx = this.ctx;
    ctx.fillStyle = desert ? '#9e5a43' : '#6c757d';
    ctx.beginPath();
    ctx.moveTo(x - u * 1.1, y);
    ctx.lineTo(x - u * 0.65, y - u * 1.0);
    ctx.lineTo(x + u * 0.2, y - u * 1.2);
    ctx.lineTo(x + u * 1.0, y - u * 0.55);
    ctx.lineTo(x + u * 1.15, y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = desert ? '#6e3828' : '#495057';
    ctx.beginPath();
    ctx.moveTo(x + u * 0.2, y - u * 1.2);
    ctx.lineTo(x + u * 1.0, y - u * 0.55);
    ctx.lineTo(x + u * 1.15, y);
    ctx.lineTo(x + u * 0.05, y);
    ctx.closePath();
    ctx.fill();
  }

  private drawLamp(x: number, y: number, u: number, inward: number, isNight: boolean): void {
    const ctx = this.ctx;
    const poleH = u * 4.4;
    const armX = x + inward * u * 1.25;
    const armY = y - poleH;

    ctx.strokeStyle = '#495057';
    ctx.lineWidth = Math.max(1.5, u * 0.16);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, armY + u * 0.3);
    ctx.quadraticCurveTo(x, armY - u * 0.2, armX, armY);
    ctx.stroke();

    ctx.fillStyle = '#222';
    ctx.fillRect(armX - u * 0.25, armY - u * 0.08, u * 0.5, u * 0.18);

    if (isNight) {
      const cone = ctx.createLinearGradient(armX, armY, armX, y);
      cone.addColorStop(0, 'rgba(255, 224, 130, 0.36)');
      cone.addColorStop(1, 'rgba(255, 224, 130, 0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(armX - u * 0.2, armY + u * 0.08);
      ctx.lineTo(armX + u * 0.2, armY + u * 0.08);
      ctx.lineTo(armX + u * 2.1, y);
      ctx.lineTo(armX - u * 2.1, y);
      ctx.closePath();
      ctx.fill();

      const halo = ctx.createRadialGradient(armX, armY + u * 0.1, 1, armX, armY + u * 0.1, u * 1.2);
      halo.addColorStop(0, 'rgba(255, 250, 210, 0.95)');
      halo.addColorStop(0.4, 'rgba(255, 210, 100, 0.35)');
      halo.addColorStop(1, 'rgba(255, 210, 100, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(armX, armY + u * 0.1, u * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawBillboard(x: number, y: number, u: number, variant: number, isNight: boolean): void {
    const ctx = this.ctx;
    const theme = BILLBOARD_THEMES[variant % BILLBOARD_THEMES.length];
    const bw = u * 3.8;
    const bh = u * 1.75;
    const bx = x - bw / 2;
    const by = y - u * 3.6;

    ctx.fillStyle = '#333942';
    ctx.fillRect(bx + bw * 0.18, by + bh, Math.max(2, u * 0.22), u * 1.85);
    ctx.fillRect(bx + bw * 0.78, by + bh, Math.max(2, u * 0.22), u * 1.85);

    ctx.fillStyle = theme.bg;
    ctx.fillRect(bx, by, bw, bh);

    if (isNight) {
      ctx.shadowColor = theme.border;
      ctx.shadowBlur = Math.min(14, u * 0.5);
    }
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = Math.max(1.5, u * 0.14);
    ctx.strokeRect(bx, by, bw, bh);
    ctx.shadowBlur = 0;

    if (bw > 24) {
      ctx.fillStyle = '#ffffff';
      ctx.font = `900 ${Math.max(6, Math.round(bh * 0.36))}px Impact, "Arial Black", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(theme.title, x, by + bh * 0.4);
      ctx.fillStyle = theme.border;
      ctx.font = `700 ${Math.max(5, Math.round(bh * 0.2))}px Arial, sans-serif`;
      ctx.fillText(theme.sub, x, by + bh * 0.74);
    }
  }

  private drawSign(x: number, y: number, u: number, variant: number): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#555';
    ctx.fillRect(x - u * 0.09, y - u * 2.1, Math.max(1.5, u * 0.18), u * 2.1);

    const s = u * 0.72;
    const cy = y - u * 2.3;
    ctx.fillStyle = '#ffd166';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = Math.max(1, u * 0.08);
    ctx.beginPath();
    ctx.moveTo(x, cy - s);
    ctx.lineTo(x + s, cy);
    ctx.lineTo(x, cy + s);
    ctx.lineTo(x - s, cy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (s > 5) {
      const dir = variant === 2 ? -1 : 1;
      ctx.strokeStyle = '#111';
      ctx.lineWidth = Math.max(1.2, s * 0.16);
      ctx.beginPath();
      ctx.moveTo(x - dir * s * 0.25, cy + s * 0.3);
      ctx.lineTo(x - dir * s * 0.25, cy - s * 0.15);
      ctx.lineTo(x + dir * s * 0.32, cy - s * 0.15);
      ctx.stroke();
    }
  }

  private drawCrowd(x: number, y: number, u: number, variant: number): void {
    const ctx = this.ctx;
    const shirtPalette = ['#e63946', '#457b9d', '#ffb703', '#2a9d8f', '#f72585'];
    for (let i = -2; i <= 2; i++) {
      const px = x + i * u * 0.62;
      const bounce = Math.abs(Math.sin(this.time * 6 + i * 1.4 + variant)) * u * 0.2;
      const py = y - bounce;
      ctx.fillStyle = '#222831';
      ctx.fillRect(px - u * 0.16, py - u * 0.6, u * 0.32, u * 0.6);
      ctx.fillStyle = shirtPalette[Math.abs(i + variant) % shirtPalette.length];
      ctx.fillRect(px - u * 0.22, py - u * 1.15, u * 0.44, u * 0.6);
      ctx.fillStyle = '#f1c27d';
      ctx.beginPath();
      ctx.arc(px, py - u * 1.38, u * 0.19, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = shirtPalette[Math.abs(i + variant) % shirtPalette.length];
      ctx.lineWidth = Math.max(1, u * 0.12);
      ctx.beginPath();
      ctx.moveTo(px - u * 0.18, py - u * 1.05);
      ctx.lineTo(px - u * 0.38, py - u * 1.5 - bounce * 0.5);
      ctx.moveTo(px + u * 0.18, py - u * 1.05);
      ctx.lineTo(px + u * 0.38, py - u * 1.45 - bounce * 0.5);
      ctx.stroke();
    }
  }

  private drawOilSlick(x: number, y: number, w: number): void {
    const ctx = this.ctx;
    if (w < 4) return;
    const h = w * 0.3;
    ctx.fillStyle = 'rgba(12, 12, 18, 0.88)';
    ctx.beginPath();
    ctx.ellipse(x, y - h * 0.2, w * 0.65, h, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(90, 200, 250, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x - w * 0.18, y - h * 0.28, w * 0.24, h * 0.36, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(190, 80, 240, 0.22)';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.2, y - h * 0.12, w * 0.22, h * 0.28, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawRamp(x: number, y: number, w: number): void {
    const ctx = this.ctx;
    if (w < 6) return;
    const h = w * 0.42;
    ctx.fillStyle = '#5c4b3a';
    ctx.beginPath();
    ctx.moveTo(x - w * 0.55, y);
    ctx.lineTo(x + w * 0.55, y);
    ctx.lineTo(x + w * 0.48, y - h);
    ctx.lineTo(x - w * 0.48, y - h);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = Math.max(1.5, h * 0.22);
    ctx.beginPath();
    ctx.moveTo(x - w * 0.46, y - h * 0.85);
    ctx.lineTo(x + w * 0.46, y - h * 0.85);
    ctx.stroke();

    ctx.strokeStyle = '#ff9f1c';
    ctx.lineWidth = Math.max(1.2, h * 0.12);
    for (let k = 0; k < 2; k++) {
      const cy = y - h * (0.3 + k * 0.28);
      ctx.beginPath();
      ctx.moveTo(x - w * 0.22, cy + h * 0.12);
      ctx.lineTo(x, cy - h * 0.08);
      ctx.lineTo(x + w * 0.22, cy + h * 0.12);
      ctx.stroke();
    }

    ctx.strokeStyle = '#adb5bd';
    ctx.lineWidth = Math.max(1.5, w * 0.045);
    ctx.beginPath();
    ctx.moveTo(x - w * 0.54, y);
    ctx.lineTo(x - w * 0.48, y - h);
    ctx.moveTo(x + w * 0.54, y);
    ctx.lineTo(x + w * 0.48, y - h);
    ctx.stroke();
  }

  private drawTrafficVehicleOnSeg(
    track: TrackSpec,
    rs: RenderSeg,
    car: TrafficVehicle,
    segmentLength: number
  ): void {
    const t = (((car.z % segmentLength) + segmentLength) % segmentLength) / segmentLength;
    const roadX = rs.p1x + (rs.p2x - rs.p1x) * t;
    const roadY = rs.p1y + (rs.p2y - rs.p1y) * t;
    const roadW = rs.p1w + (rs.p2w - rs.p1w) * t;
    const sx = roadX + car.x * roadW;
    const size = roadW * 0.34 * (car.kind === 'van' ? 1.15 : car.kind === 'pickup' ? 1.08 : 1.0);

    if (size < 3 || roadY > rs.clip + size * 1.4) return;

    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.rect(-30, -30, this.width + 60, rs.clip + 30);
    this.ctx.clip();
    this.ctx.globalAlpha = Math.max(0.25, 1 - rs.fog * 0.78);
    this.drawVehicleSprite(sx, roadY, size, car, track.isNight);
    this.ctx.restore();
  }

  private drawVehicleSprite(x: number, y: number, w: number, car: TrafficVehicle, isNight: boolean): void {
    const ctx = this.ctx;
    const h =
      car.kind === 'van'
        ? w * 0.96
        : car.kind === 'pickup'
          ? w * 0.8
          : car.kind === 'sports'
            ? w * 0.56
            : w * 0.68;

    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.58, h * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#141416';
    const tw = w * 0.18;
    const th = h * 0.24;
    ctx.fillRect(x - w * 0.48, y - th * 0.85, tw, th);
    ctx.fillRect(x + w * 0.48 - tw, y - th * 0.85, tw, th);

    const bodyY = y - h * 0.58;
    ctx.fillStyle = car.color;
    ctx.beginPath();
    ctx.roundRect(x - w * 0.48, bodyY, w * 0.96, h * 0.48, w * 0.08);
    ctx.fill();

    const cabW = car.kind === 'van' ? w * 0.86 : car.kind === 'sports' ? w * 0.66 : w * 0.74;
    const cabH = car.kind === 'van' ? h * 0.45 : h * 0.36;
    const cabY = bodyY - cabH + h * 0.05;
    ctx.fillStyle = car.color;
    ctx.beginPath();
    ctx.roundRect(x - cabW / 2, cabY, cabW, cabH, w * 0.08);
    ctx.fill();

    ctx.fillStyle = car.oncoming ? '#223b59' : '#182436';
    ctx.beginPath();
    ctx.roundRect(x - cabW * 0.42, cabY + cabH * 0.15, cabW * 0.84, cabH * 0.62, w * 0.04);
    ctx.fill();
    ctx.fillStyle = 'rgba(200, 235, 255, 0.28)';
    ctx.fillRect(x - cabW * 0.36, cabY + cabH * 0.2, cabW * 0.28, cabH * 0.48);

    if (car.kind === 'pickup' && !car.oncoming) {
      ctx.fillStyle = '#22262c';
      ctx.fillRect(x - w * 0.4, bodyY + h * 0.04, w * 0.8, h * 0.14);
    }

    ctx.fillStyle = '#adb5bd';
    ctx.fillRect(x - w * 0.46, y - h * 0.2, w * 0.92, h * 0.08);
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(x - w * 0.11, y - h * 0.28, w * 0.22, h * 0.11);

    const lightY = bodyY + h * 0.2;
    const lw = w * 0.16;
    const lh = h * 0.13;
    if (car.oncoming) {
      if (isNight) {
        for (const lx of [-0.34, 0.34]) {
          const g = ctx.createRadialGradient(x + w * lx, lightY + lh / 2, 1, x + w * lx, lightY + lh / 2, w * 0.45);
          g.addColorStop(0, 'rgba(255, 250, 200, 0.95)');
          g.addColorStop(1, 'rgba(255, 250, 200, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x + w * lx, lightY + lh / 2, w * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.fillStyle = '#fff9c4';
      ctx.fillRect(x - w * 0.42, lightY, lw, lh);
      ctx.fillRect(x + w * 0.42 - lw, lightY, lw, lh);
      ctx.fillStyle = '#1b1d21';
      ctx.fillRect(x - w * 0.2, lightY + lh * 0.1, w * 0.4, lh * 0.9);
    } else {
      ctx.fillStyle = '#ff2a2a';
      ctx.fillRect(x - w * 0.42, lightY, lw, lh);
      ctx.fillRect(x + w * 0.42 - lw, lightY, lw, lh);
      if (isNight) {
        ctx.fillStyle = 'rgba(255, 40, 40, 0.35)';
        ctx.beginPath();
        ctx.arc(x - w * 0.34, lightY + lh / 2, w * 0.22, 0, Math.PI * 2);
        ctx.arc(x + w * 0.34, lightY + lh / 2, w * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private drawRacerOnSeg(
    track: TrackSpec,
    rs: RenderSeg,
    racer: Racer,
    segmentLength: number,
    isTarget: boolean
  ): void {
    const t = (((racer.z % segmentLength) + segmentLength) % segmentLength) / segmentLength;
    const roadX = rs.p1x + (rs.p2x - rs.p1x) * t;
    const roadY = rs.p1y + (rs.p2y - rs.p1y) * t;
    const roadW = rs.p1w + (rs.p2w - rs.p1w) * t;
    const segGroundY = rs.seg.p1.world.y + (rs.seg.p2.world.y - rs.seg.p1.world.y) * t;
    const altitude = Math.max(0, racer.y - segGroundY);
    const sx = roadX + racer.x * roadW;
    const size = Math.min(roadW * 0.175, this.height * 0.24);
    const airLift = altitude * (roadW / ROAD_WIDTH) * 0.85;

    if (size < 3.5 || roadY > rs.clip + size * 2.2) return;

    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.rect(-30, -30, this.width + 60, rs.clip + 30);
    this.ctx.clip();
    this.ctx.globalAlpha = Math.max(0.28, 1 - rs.fog * 0.72);

    this.ctx.fillStyle = 'rgba(0,0,0,0.42)';
    const shScale = Math.max(0.45, 1 - airLift / Math.max(40, size * 4));
    this.ctx.beginPath();
    this.ctx.ellipse(sx, roadY, size * 0.56 * shScale, size * 0.14 * shScale, 0, 0, Math.PI * 2);
    this.ctx.fill();

    this.drawMotorcycleRider(sx, roadY - airLift, size, racer, track.isNight, false);

    if (!racer.isPlayer && (isTarget || size > 30) && racer.state !== 'crashing' && racer.state !== 'busted') {
      const bw = Math.max(26, size * 0.95);
      const bh = Math.max(4, size * 0.1);
      const bx = sx - bw / 2;
      const by = roadY - airLift - size * 1.98;
      this.ctx.fillStyle = 'rgba(0,0,0,0.68)';
      this.ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      const ratio = Math.max(0, Math.min(1, racer.stamina / Math.max(1, racer.maxStamina)));
      this.ctx.fillStyle = racer.isCop ? '#3a86ff' : ratio > 0.45 ? '#06d6a0' : '#ff4d4f';
      this.ctx.fillRect(bx, by, bw * ratio, bh);
    }

    this.ctx.restore();
  }

  private drawPlayerBike(
    track: TrackSpec,
    player: Racer,
    curve: number,
    roadScreenY: number,
    playerAltitude: number,
    fovZoom: number
  ): void {
    const { ctx, width, height } = this;
    const baseSize = Math.min(width, height) * 0.185;
    const screenX = width * 0.5 + player.lean * 18;
    const baseGroundY = Math.min(height * 0.935, Math.max(height * 0.85, roadScreenY));
    const airOffset = Math.min(height * 0.28, Math.max(0, playerAltitude * 0.24));
    const vibration = player.speed > 5 ? Math.sin(this.time * 48) * (1.3 + fovZoom * 1.4) : 0;

    ctx.save();

    if (player.invulnTimer > 0 && Math.floor(this.time * 16) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }

    const shadowScale = Math.max(0.5, 1 - airOffset / 240);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
    ctx.beginPath();
    ctx.ellipse(
      screenX + curve * 2,
      baseGroundY + 2,
      baseSize * 0.52 * shadowScale,
      baseSize * 0.14 * shadowScale,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    const nitroActive =
      (fovZoom > 0.08 || (player.speed > player.maxSpeed * 0.95 && player.nitro > 0)) &&
      player.state !== 'crashing' &&
      player.state !== 'running-to-bike';

    this.drawMotorcycleRider(screenX, baseGroundY - airOffset + vibration, baseSize, player, track.isNight, nitroActive);

    ctx.restore();
  }

  private drawMotorcycleRider(
    x: number,
    y: number,
    size: number,
    racer: Racer,
    isNight: boolean,
    nitroActive: boolean
  ): void {
    const ctx = this.ctx;

    if (racer.state === 'crashing' || racer.state === 'running-to-bike') {
      this.drawCrashSequence(x, y, size, racer);
      return;
    }

    ctx.save();
    ctx.translate(x, y);

    const leanAngle = Math.max(-0.44, Math.min(0.44, racer.lean * 0.35));
    ctx.rotate(leanAngle);

    // Blazing nitro exhaust flames
    if (nitroActive) {
      const fLen = size * (0.58 + Math.random() * 0.44);
      for (const ex of [-0.22, 0.22]) {
        const flameGrad = ctx.createLinearGradient(size * ex, -size * 0.2, size * ex, size * 0.14 + fLen);
        flameGrad.addColorStop(0, '#ffffff');
        flameGrad.addColorStop(0.28, '#00e5ff');
        flameGrad.addColorStop(0.7, '#3a86ff');
        flameGrad.addColorStop(1, 'rgba(255, 85, 0, 0)');
        ctx.fillStyle = flameGrad;
        ctx.beginPath();
        ctx.moveTo(size * (ex - 0.095), -size * 0.18);
        ctx.lineTo(size * (ex + 0.095), -size * 0.18);
        ctx.lineTo(size * ex, size * 0.14 + fLen);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Rear tire with scrolling tread bars
    const tw = size * 0.34;
    const th = size * 0.56;
    ctx.fillStyle = '#141518';
    ctx.beginPath();
    ctx.roundRect(-tw / 2, -th * 0.92, tw, th, tw * 0.35);
    ctx.fill();

    const treadPhase = (racer.z * 0.06) % 1;
    ctx.strokeStyle = '#343a40';
    ctx.lineWidth = Math.max(1, size * 0.032);
    for (let k = 0; k < 4; k++) {
      const ty = -th * 0.82 + ((k + treadPhase) / 4) * (th * 0.78);
      ctx.beginPath();
      ctx.moveTo(-tw * 0.38, ty);
      ctx.lineTo(tw * 0.38, ty - size * 0.03);
      ctx.stroke();
    }

    // Swingarm & exhaust pipes
    ctx.fillStyle = '#6c757d';
    ctx.fillRect(-size * 0.29, -size * 0.42, size * 0.1, size * 0.26);
    ctx.fillRect(size * 0.19, -size * 0.42, size * 0.1, size * 0.26);
    ctx.fillStyle = '#1b1d21';
    ctx.beginPath();
    ctx.arc(-size * 0.24, -size * 0.18, size * 0.055, 0, Math.PI * 2);
    ctx.arc(size * 0.24, -size * 0.18, size * 0.055, 0, Math.PI * 2);
    ctx.fill();

    // Cop saddlebags
    if (racer.isCop) {
      ctx.fillStyle = '#f8f9fa';
      ctx.strokeStyle = '#111';
      ctx.lineWidth = Math.max(1, size * 0.02);
      ctx.beginPath();
      ctx.roundRect(-size * 0.44, -size * 0.56, size * 0.24, size * 0.3, size * 0.04);
      ctx.roundRect(size * 0.2, -size * 0.56, size * 0.24, size * 0.3, size * 0.04);
      ctx.fill();
      ctx.stroke();
    }

    // Bike rear cowl / fairing
    ctx.fillStyle = racer.isCop ? '#181b22' : racer.bikeColor;
    ctx.beginPath();
    ctx.moveTo(-size * 0.28, -size * 0.48);
    ctx.lineTo(-size * 0.22, -size * 0.84);
    ctx.lineTo(size * 0.22, -size * 0.84);
    ctx.lineTo(size * 0.28, -size * 0.48);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = racer.isCop ? '#ffffff' : 'rgba(255,255,255,0.28)';
    ctx.fillRect(-size * 0.04, -size * 0.82, size * 0.08, size * 0.3);

    // Tail lights
    ctx.fillStyle = '#ff2a2a';
    ctx.fillRect(-size * 0.19, -size * 0.72, size * 0.13, size * 0.09);
    ctx.fillRect(size * 0.06, -size * 0.72, size * 0.13, size * 0.09);
    if (isNight || racer.state === 'attacking') {
      ctx.fillStyle = 'rgba(255, 45, 45, 0.35)';
      ctx.beginPath();
      ctx.arc(0, -size * 0.67, size * 0.24, 0, Math.PI * 2);
      ctx.fill();
    }

    // Flashing red/blue cop light bar
    if (racer.isCop) {
      const flashRed = Math.floor(this.time * 10) % 2 === 0;
      ctx.fillStyle = '#111';
      ctx.fillRect(-size * 0.36, -size * 1.12, size * 0.72, size * 0.12);
      ctx.fillStyle = flashRed ? '#ff2a2a' : '#551111';
      ctx.fillRect(-size * 0.33, -size * 1.1, size * 0.3, size * 0.08);
      ctx.fillStyle = flashRed ? '#112255' : '#00a6ff';
      ctx.fillRect(size * 0.03, -size * 1.1, size * 0.3, size * 0.08);

      const gx = flashRed ? -size * 0.2 : size * 0.2;
      const glow = ctx.createRadialGradient(gx, -size * 1.06, 1, gx, -size * 1.06, size * 0.62);
      glow.addColorStop(0, flashRed ? 'rgba(255,50,50,0.8)' : 'rgba(0,180,255,0.8)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(gx, -size * 1.06, size * 0.62, 0, Math.PI * 2);
      ctx.fill();
    }

    // Handlebars
    ctx.strokeStyle = '#1f2329';
    ctx.lineWidth = Math.max(2, size * 0.065);
    ctx.beginPath();
    ctx.moveTo(-size * 0.44, -size * 0.94);
    ctx.lineTo(size * 0.44, -size * 0.94);
    ctx.stroke();

    // High-knockback Kick legs
    const isKicking = racer.state === 'attacking' && racer.attack?.type === 'kick';
    const kickSide = racer.attack?.side === 'left' ? -1 : 1;
    const kickProg =
      isKicking && racer.attack
        ? Math.sin(Math.min(1, racer.attack.timer / Math.max(0.01, racer.attack.duration)) * Math.PI)
        : 0;

    ctx.strokeStyle = '#1e2430';
    ctx.lineWidth = Math.max(2, size * 0.14);
    ctx.lineCap = 'round';
    for (const legSide of [-1, 1] as const) {
      if (isKicking && kickSide === legSide) {
        const fx = legSide * size * (0.48 + 0.72 * kickProg);
        const fy = -size * (0.56 + 0.14 * kickProg);
        // Kick motion arc smear
        if (kickProg > 0.25) {
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 224, 102, 0.55)';
          ctx.lineWidth = Math.max(2, size * 0.08);
          ctx.beginPath();
          ctx.moveTo(legSide * size * 0.36, -size * 0.5);
          ctx.lineTo(fx, fy);
          ctx.stroke();
          ctx.restore();
        }
        ctx.strokeStyle = '#1e2430';
        ctx.lineWidth = Math.max(2, size * 0.14);
        ctx.beginPath();
        ctx.moveTo(legSide * size * 0.18, -size * 0.85);
        ctx.lineTo(fx, fy);
        ctx.stroke();
        ctx.fillStyle = '#111';
        ctx.beginPath();
        ctx.arc(fx + legSide * size * 0.04, fy, size * 0.1, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(legSide * size * 0.18, -size * 0.85);
        ctx.lineTo(legSide * size * 0.34, -size * 0.35);
        ctx.stroke();
      }
    }

    // Rider Torso / Leather Jacket
    ctx.fillStyle = racer.isCop ? '#1d2d44' : racer.jacketColor;
    ctx.beginPath();
    ctx.moveTo(-size * 0.25, -size * 0.78);
    ctx.lineTo(-size * 0.33, -size * 1.24);
    ctx.lineTo(size * 0.33, -size * 1.24);
    ctx.lineTo(size * 0.25, -size * 0.78);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = racer.isCop ? '#ffd166' : 'rgba(255,255,255,0.22)';
    ctx.fillRect(-size * 0.055, -size * 1.23, size * 0.11, size * 0.42);

    // Arms & combat swings
    const isWindup = racer.state === 'winding-up';
    const isPunching = racer.state === 'attacking' && racer.attack?.type === 'punch';
    const isWeaponSwing = racer.state === 'attacking' && racer.attack?.type === 'weapon';
    const atkSide: -1 | 1 = racer.attack
      ? racer.attack.side === 'left'
        ? -1
        : 1
      : racer.windupSide === 'left'
        ? -1
        : 1;
    const atkProg = racer.attack ? Math.min(1, racer.attack.timer / Math.max(0.01, racer.attack.duration)) : 0;

    // Telegraphed wind-up halo for rivals/cops
    if (isWindup) {
      const pulse = 0.55 + 0.45 * Math.sin(this.time * 24);
      ctx.strokeStyle = `rgba(255, 190, 11, ${pulse.toFixed(2)})`;
      ctx.lineWidth = Math.max(2, size * 0.065);
      ctx.beginPath();
      ctx.arc(atkSide * size * 0.58, -size * 1.34, size * (0.28 + pulse * 0.14), 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const side of [-1, 1] as const) {
      const isActiveArm =
        (isPunching && atkSide === side) ||
        (isWeaponSwing && atkSide === side) ||
        (isWindup && atkSide === side);

      let handX = side * size * 0.39;
      let handY = -size * 0.94;

      if (isActiveArm && isWindup) {
        handX = side * size * 0.6;
        handY = -size * 1.4;
      } else if (isActiveArm && isPunching) {
        const thrust = Math.sin(atkProg * Math.PI);
        handX = side * size * (0.42 + 0.78 * thrust);
        handY = -size * 1.15;
      } else if (isActiveArm && isWeaponSwing) {
        const swing = Math.sin(atkProg * Math.PI);
        handX = side * size * (0.44 + 0.64 * swing);
        handY = -size * (1.36 - 0.36 * atkProg);
      }

      ctx.strokeStyle = racer.isCop ? '#1d2d44' : racer.jacketColor;
      ctx.lineWidth = Math.max(2, size * 0.125);
      ctx.beginPath();
      ctx.moveTo(side * size * 0.28, -size * 1.2);
      ctx.lineTo(handX, handY);
      ctx.stroke();

      ctx.fillStyle = '#141518';
      ctx.beginPath();
      ctx.arc(handX, handY, size * (isActiveArm && isPunching ? 0.11 : 0.072), 0, Math.PI * 2);
      ctx.fill();

      if (isActiveArm && racer.weapon !== 'none' && (isWeaponSwing || isWindup)) {
        this.drawWeapon(handX, handY, size, racer.weapon, side, isWindup ? -0.9 : atkProg);
      }
    }

    // Idle weapon visibly carried at rider's back/side
    if (racer.weapon !== 'none' && !isWeaponSwing && !isWindup) {
      this.drawWeapon(size * 0.28, -size * 1.04, size * 0.74, racer.weapon, 1, -0.45);
    }

    // Helmet
    ctx.fillStyle = racer.isCop ? '#f8f9fa' : racer.helmetColor;
    ctx.beginPath();
    ctx.arc(0, -size * 1.44, size * 0.23, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, -size * 1.48, size * 0.2, Math.PI * 1.15, Math.PI * 1.85);
    ctx.lineWidth = Math.max(1.5, size * 0.05);
    ctx.strokeStyle = racer.isCop ? '#111' : 'rgba(255,255,255,0.45)';
    ctx.stroke();

    ctx.restore();
  }

  private drawWeapon(
    x: number,
    y: number,
    size: number,
    weapon: Racer['weapon'],
    side: -1 | 1,
    progress: number
  ): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    const angle = progress < 0 ? side * -0.52 : side * (-1.15 + progress * 2.55);
    ctx.rotate(angle);

    // Subtle motion arc smear during active swing
    if (progress > 0.15 && progress < 0.85) {
      ctx.save();
      ctx.strokeStyle =
        weapon === 'bat'
          ? 'rgba(255, 224, 150, 0.5)'
          : weapon === 'chain'
            ? 'rgba(200, 235, 255, 0.55)'
            : 'rgba(255, 90, 90, 0.52)';
      ctx.lineWidth = Math.max(2, size * 0.1);
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.68, -Math.PI * 0.65, -Math.PI * 0.35);
      ctx.stroke();
      ctx.restore();
    }

    if (weapon === 'bat') {
      // Shaded Baseball Bat with grip tape & barrel highlight
      ctx.fillStyle = '#c88d55';
      ctx.beginPath();
      ctx.moveTo(-size * 0.04, 0);
      ctx.lineTo(size * 0.04, 0);
      ctx.lineTo(size * 0.11, -size * 0.78);
      ctx.quadraticCurveTo(0, -size * 0.85, -size * 0.11, -size * 0.78);
      ctx.closePath();
      ctx.fill();

      // Wood shading & gloss highlight
      ctx.fillStyle = 'rgba(255, 240, 200, 0.35)';
      ctx.fillRect(-size * 0.03, -size * 0.76, size * 0.035, size * 0.54);
      ctx.strokeStyle = '#5c3c1e';
      ctx.lineWidth = Math.max(1, size * 0.02);
      ctx.stroke();

      // Black grip tape + knob
      ctx.fillStyle = '#1b1d21';
      ctx.fillRect(-size * 0.045, -size * 0.24, size * 0.09, size * 0.24);
      ctx.beginPath();
      ctx.arc(0, 0.02 * size, size * 0.058, 0, Math.PI * 2);
      ctx.fill();
    } else if (weapon === 'chain') {
      // Heavy linked metal chain with steel glint & padlock hook
      ctx.strokeStyle = '#adb5bd';
      ctx.lineWidth = Math.max(2, size * 0.068);
      ctx.setLineDash([size * 0.095, size * 0.048]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(side * size * 0.28, -size * 0.48, side * size * 0.1, -size * 0.94);
      ctx.stroke();
      ctx.setLineDash([]);

      // Inner bright steel glint
      ctx.strokeStyle = '#eef4ff';
      ctx.lineWidth = Math.max(1, size * 0.022);
      ctx.setLineDash([size * 0.06, size * 0.083]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(side * size * 0.28, -size * 0.48, side * size * 0.1, -size * 0.94);
      ctx.stroke();
      ctx.setLineDash([]);

      // Heavy iron padlock/weight at whip tip
      ctx.fillStyle = '#495057';
      ctx.strokeStyle = '#dee2e6';
      ctx.lineWidth = Math.max(1, size * 0.02);
      ctx.beginPath();
      ctx.arc(side * size * 0.1, -size * 0.94, size * 0.095, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (weapon === 'crowbar') {
      // Forged crimson steel crowbar with curved hook & chisel tip
      ctx.strokeStyle = '#d62828';
      ctx.lineWidth = Math.max(2.2, size * 0.072);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -size * 0.8);
      ctx.arc(side * size * 0.11, -size * 0.8, size * 0.11, Math.PI, 0, side < 0);
      ctx.stroke();

      // Bare steel clawed tips
      ctx.strokeStyle = '#e9ecef';
      ctx.lineWidth = Math.max(1.5, size * 0.048);
      ctx.beginPath();
      ctx.moveTo(side * size * 0.22, -size * 0.8);
      ctx.lineTo(side * size * 0.22, -size * 0.68);
      ctx.moveTo(0, 0.02 * size);
      ctx.lineTo(0, -size * 0.09);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawCrashSequence(x: number, y: number, size: number, racer: Racer): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);

    if (racer.state === 'crashing') {
      ctx.save();
      ctx.translate(-size * 0.25, -size * 0.18);
      ctx.rotate(-1.25 + Math.sin(this.time * 18) * 0.12);
      ctx.fillStyle = racer.bikeColor;
      ctx.fillRect(-size * 0.22, -size * 0.42, size * 0.44, size * 0.6);
      ctx.fillStyle = '#141518';
      ctx.beginPath();
      ctx.arc(0, size * 0.2, size * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(size * 0.36, -size * 0.55 - Math.abs(Math.sin(this.time * 11)) * size * 0.38);
      ctx.rotate(this.time * 9);
      ctx.fillStyle = racer.jacketColor;
      ctx.fillRect(-size * 0.16, -size * 0.24, size * 0.32, size * 0.48);
      ctx.fillStyle = racer.helmetColor;
      ctx.beginPath();
      ctx.arc(0, -size * 0.34, size * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      const runBob = Math.abs(Math.sin(this.time * 16)) * size * 0.14;
      const legSwing = Math.sin(this.time * 16) * size * 0.22;

      ctx.fillStyle = '#141518';
      ctx.fillRect(-size * 0.13, -size * 0.44, size * 0.26, size * 0.44);
      ctx.fillStyle = racer.bikeColor;
      ctx.fillRect(-size * 0.2, -size * 0.68, size * 0.4, size * 0.28);

      ctx.translate(size * 0.52, -runBob);
      ctx.strokeStyle = '#1e2430';
      ctx.lineWidth = Math.max(2, size * 0.11);
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.55);
      ctx.lineTo(-legSwing, -size * 0.06);
      ctx.moveTo(0, -size * 0.55);
      ctx.lineTo(legSwing, -size * 0.06);
      ctx.stroke();

      ctx.fillStyle = racer.jacketColor;
      ctx.fillRect(-size * 0.18, -size * 0.98, size * 0.36, size * 0.46);
      ctx.fillStyle = racer.helmetColor;
      ctx.beginPath();
      ctx.arc(0, -size * 1.15, size * 0.17, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawParticleOnSeg(rs: RenderSeg, pt: Particle, segmentLength: number): void {
    const t = (((pt.z % segmentLength) + segmentLength) % segmentLength) / segmentLength;
    const roadX = rs.p1x + (rs.p2x - rs.p1x) * t;
    const roadY = rs.p1y + (rs.p2y - rs.p1y) * t;
    const roadW = rs.p1w + (rs.p2w - rs.p1w) * t;
    const scale = rs.p1s + (rs.p2s - rs.p1s) * t;
    const segGroundY = rs.seg.p1.world.y + (rs.seg.p2.world.y - rs.seg.p1.world.y) * t;
    const ptAlt = Math.max(-40, pt.y - segGroundY);
    const sx = roadX + pt.x * roadW;
    const sy = roadY - ptAlt * scale * (this.height / 2);
    const radius = Math.max(1.8, Math.min(30, pt.size * scale * 1150));
    const alpha = Math.max(0, Math.min(1, pt.life / Math.max(0.01, pt.maxLife)));

    const ctx = this.ctx;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (pt.kind === 'hit') {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const r = i % 2 === 0 ? radius * 2.2 : radius * 0.85;
        const px = sx + Math.cos(a) * r;
        const py = sy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    } else if (pt.kind === 'spark') {
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = Math.max(1.5, radius * 0.65);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - pt.vx * 12, sy + pt.vy * 0.035);
      ctx.stroke();
    } else {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(sx, sy, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawSpeedLines(alpha: number, isNitro: boolean): void {
    const { ctx, width, height } = this;
    const cx = width / 2;
    const cy = height * 0.48;
    ctx.save();
    ctx.strokeStyle = isNitro
      ? `rgba(110, 235, 255, ${Math.min(0.6, alpha * 0.55).toFixed(2)})`
      : `rgba(255, 255, 255, ${Math.min(0.45, alpha * 0.45).toFixed(2)})`;
    ctx.lineWidth = isNitro ? 2.6 : 2;
    const count = isNitro ? 28 : 20;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.sin(this.time * 14 + i) * 0.04;
      const r1 = Math.max(width, height) * (0.34 + ((this.time * (isNitro ? 9 : 6) + i * 0.37) % 0.18));
      const r2 = Math.max(width, height) * 0.74;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawVignette(isNight: boolean, copWarning: boolean, fovZoom: number): void {
    const { ctx, width, height } = this;
    const grad = ctx.createRadialGradient(
      width / 2,
      height / 2,
      Math.min(width, height) * (0.32 - fovZoom * 0.05),
      width / 2,
      height / 2,
      Math.max(width, height) * 0.72
    );
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(
      1,
      fovZoom > 0.15
        ? `rgba(0, 140, 255, ${(0.18 * fovZoom + (isNight ? 0.35 : 0.12)).toFixed(3)})`
        : isNight
          ? 'rgba(4,8,20,0.48)'
          : 'rgba(10,8,4,0.22)'
    );
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    if (copWarning) {
      const pulse = Math.max(0, Math.sin(this.time * 14));
      const flashRed = Math.floor(this.time * 7) % 2 === 0;
      ctx.fillStyle = flashRed
        ? `rgba(255, 30, 30, ${(0.08 * pulse).toFixed(3)})`
        : `rgba(0, 140, 255, ${(0.08 * pulse).toFixed(3)})`;
      ctx.fillRect(0, 0, width, height);
    }
  }

  private drawFloatingTexts(state: RaceState): void {
    const { ctx, width, height } = this;
    for (const ft of state.floatingTexts) {
      const alpha = Math.max(0, Math.min(1, ft.life / Math.max(0.01, ft.maxLife)));
      const sx = ft.screenX >= 0 && ft.screenX <= 1.5 ? ft.screenX * width : ft.screenX;
      const sy = ft.screenY >= 0 && ft.screenY <= 1.5 ? ft.screenY * height : ft.screenY;
      ctx.save();
      ctx.globalAlpha = alpha;
      const fs = Math.round(26 * ft.scale);
      ctx.font = `900 ${fs}px Impact, "Arial Black", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(0,0,0,0.9)';
      ctx.strokeText(ft.text, sx, sy);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, sx, sy);
      ctx.restore();
    }
  }
}
