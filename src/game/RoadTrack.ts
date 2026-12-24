import type { RoadProp, RoadSegment, TrackSpec } from '../types';

function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function easeIn(a: number, b: number, percent: number): number {
  return a + (b - a) * Math.pow(percent, 2);
}

function easeOut(a: number, b: number, percent: number): number {
  return a + (b - a) * (1 - Math.pow(1 - percent, 2));
}

function easeInOut(a: number, b: number, percent: number): number {
  return a + (b - a) * ((-Math.cos(percent * Math.PI) / 2) + 0.5);
}

function makeSegment(index: number, segmentLength: number, y1: number, y2: number, curve: number): RoadSegment {
  return {
    index,
    p1: {
      world: { x: 0, y: y1, z: index * segmentLength },
      camera: { x: 0, y: 0, z: 0 },
      screen: { x: 0, y: 0, w: 0, scale: 0 },
    },
    p2: {
      world: { x: 0, y: y2, z: (index + 1) * segmentLength },
      camera: { x: 0, y: 0, z: 0 },
      screen: { x: 0, y: 0, w: 0, scale: 0 },
    },
    curve,
    clip: 0,
    colorScheme: Math.floor(index / 3) % 2 === 0 ? 'light' : 'dark',
    props: [],
  };
}

function addProp(segment: RoadSegment, prop: RoadProp): void {
  segment.props.push(prop);
}

export function buildTrack(track: TrackSpec, segmentLength: number): { segments: RoadSegment[]; trackLength: number } {
  const segments: RoadSegment[] = [];
  const rng = createRng(hashString(track.id));
  const targetLength = Math.max(400, track.lengthSegments);

  const lastY = (): number => (segments.length === 0 ? 0 : segments[segments.length - 1].p2.world.y);

  const addRoad = (enter: number, hold: number, leave: number, curve: number, yDelta: number): void => {
    const startY = lastY();
    const endY = startY + yDelta * segmentLength;
    const total = Math.max(1, enter + hold + leave);

    for (let n = 0; n < enter; n++) {
      if (segments.length >= targetLength) return;
      const c = easeIn(0, curve, n / Math.max(1, enter));
      const y = easeInOut(startY, endY, n / total);
      segments.push(makeSegment(segments.length, segmentLength, lastY(), y, c));
    }
    for (let n = 0; n < hold; n++) {
      if (segments.length >= targetLength) return;
      const y = easeInOut(startY, endY, (enter + n) / total);
      segments.push(makeSegment(segments.length, segmentLength, lastY(), y, curve));
    }
    for (let n = 0; n < leave; n++) {
      if (segments.length >= targetLength) return;
      const c = easeOut(curve, 0, n / Math.max(1, leave));
      const y = easeInOut(startY, endY, (enter + hold + n) / total);
      segments.push(makeSegment(segments.length, segmentLength, lastY(), y, c));
    }
  };

  const addStraight = (len: number, yDelta = 0): void => addRoad(0, len, 0, 0, yDelta);
  const addCurve = (len: number, curve: number, yDelta = 0): void => {
    const e = Math.max(8, Math.floor(len * 0.25));
    const l = Math.max(8, Math.floor(len * 0.25));
    const h = Math.max(4, len - e - l);
    addRoad(e, h, l, curve, yDelta);
  };
  const addSCurve = (len: number, strength: number, yDelta = 0): void => {
    const half = Math.max(20, Math.floor(len / 2));
    addCurve(half, strength, yDelta * 0.5);
    addCurve(half, -strength * 1.05, yDelta * 0.5);
  };

  // Opening straightaway so start grid feels clean and dramatic
  addStraight(35, 0);

  if (track.id === 'pacific-coast') {
    // Flowing coastal highway: wide sweeping bends, bright hills, fun S-curves
    addRoad(18, 30, 18, 1.8, 18);
    addSCurve(90, -2.6, 8);
    addRoad(16, 26, 16, 0, -24);
    addCurve(72, 3.1, 14);
    addStraight(30, -10);
    addRoad(18, 22, 18, -2.4, 28);
    addRoad(18, 24, 18, 2.2, -32);
    addSCurve(110, 3.4, 12);
    addRoad(20, 32, 20, -1.8, 24);
    addStraight(28, -18);
    addCurve(80, 2.9, 10);
    addRoad(14, 20, 14, -3.5, -20);
    addSCurve(100, -3.0, 22);
    addRoad(16, 26, 16, 2.0, -26);
    // Keep cycling varied coastal vistas until target length minus finish straight
    while (segments.length < targetLength - 55) {
      const pattern = Math.floor(rng() * 4);
      const hill = (rng() - 0.5) * 38;
      if (pattern === 0) {
        addCurve(55 + Math.floor(rng() * 30), (rng() > 0.5 ? 1 : -1) * (1.8 + rng() * 1.8), hill);
      } else if (pattern === 1) {
        addSCurve(80 + Math.floor(rng() * 35), (rng() > 0.5 ? 1 : -1) * (2.2 + rng() * 1.4), hill);
      } else if (pattern === 2) {
        addRoad(18, 24, 18, (rng() - 0.5) * 1.2, 24 + rng() * 14);
        addRoad(18, 24, 18, (rng() - 0.5) * 1.2, -(26 + rng() * 14));
      } else {
        addStraight(36 + Math.floor(rng() * 20), hill * 0.5);
      }
    }
  } else if (track.id === 'sierra-nevada') {
    // High desert canyon pass: sharper curves, steep roller-coaster crests & valleys
    addRoad(16, 24, 16, -2.5, 34);
    addRoad(14, 18, 14, 3.6, -38);
    addSCurve(84, 4.1, 20);
    addRoad(16, 22, 16, 0, 46);
    addRoad(16, 20, 16, -3.8, -48);
    addCurve(68, 4.4, 16);
    addSCurve(96, -4.2, -24);
    addRoad(14, 20, 14, 2.8, 42);
    addRoad(14, 20, 14, -3.0, -40);
    addStraight(26, 0);
    addCurve(76, -4.6, 28);
    addRoad(16, 24, 16, 3.9, -30);
    while (segments.length < targetLength - 55) {
      const pattern = Math.floor(rng() * 4);
      const steepHill = (rng() > 0.5 ? 1 : -1) * (28 + rng() * 26);
      if (pattern === 0) {
        addCurve(50 + Math.floor(rng() * 28), (rng() > 0.5 ? 1 : -1) * (3.0 + rng() * 2.0), steepHill);
      } else if (pattern === 1) {
        addSCurve(76 + Math.floor(rng() * 34), (rng() > 0.5 ? 1 : -1) * (3.4 + rng() * 1.6), steepHill * 0.8);
      } else if (pattern === 2) {
        // Dramatic canyon double-crest for big air!
        addRoad(16, 16, 16, (rng() - 0.5) * 1.6, 44);
        addRoad(16, 16, 16, (rng() - 0.5) * 1.6, -48);
      } else {
        addStraight(28 + Math.floor(rng() * 16), steepHill * 0.6);
      }
    }
  } else {
    // napa-midnight: technical night valley circuit with sweeping corners & rolling hills
    addCurve(64, 3.4, 16);
    addSCurve(88, -4.3, -18);
    addRoad(14, 20, 14, 4.8, 22);
    addRoad(16, 24, 16, -2.2, -30);
    addCurve(74, -4.5, 24);
    addSCurve(92, 4.6, -20);
    addStraight(28, 12);
    addRoad(14, 20, 14, 5.0, -34);
    addCurve(70, -4.0, 26);
    addSCurve(100, -4.8, -14);
    while (segments.length < targetLength - 55) {
      const pattern = Math.floor(rng() * 4);
      const hill = (rng() - 0.5) * 40;
      if (pattern === 0) {
        addCurve(48 + Math.floor(rng() * 30), (rng() > 0.5 ? 1 : -1) * (3.2 + rng() * 2.2), hill);
      } else if (pattern === 1) {
        addSCurve(72 + Math.floor(rng() * 36), (rng() > 0.5 ? 1 : -1) * (3.6 + rng() * 1.8), hill);
      } else if (pattern === 2) {
        addRoad(14, 18, 14, (rng() > 0.5 ? 1 : -1) * 4.5, 30);
        addRoad(14, 18, 14, (rng() > 0.5 ? 1 : -1) * 3.8, -32);
      } else {
        addStraight(24 + Math.floor(rng() * 18), hill * 0.4);
      }
    }
  }

  // Smooth finish straightaway returning cleanly to y = 0 for seamless wrap-around
  const remaining = Math.max(0, targetLength - segments.length);
  if (remaining > 0) {
    const startY = lastY();
    const targetEndY = 0;
    for (let i = 0; i < remaining; i++) {
      const t = (i + 1) / remaining;
      const y = easeInOut(startY, targetEndY, t);
      segments.push(makeSegment(segments.length, segmentLength, lastY(), y, 0));
    }
  }

  // Trim if slightly over
  if (segments.length > targetLength) {
    segments.length = targetLength;
  }

  // Mark start & finish checkered bands
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (i >= 1 && i <= 6) {
      seg.colorScheme = 'start';
    } else if (i >= segments.length - 12 && i <= segments.length - 6) {
      seg.colorScheme = 'finish';
    } else {
      seg.colorScheme = Math.floor(i / 3) % 2 === 0 ? 'light' : 'dark';
    }
  }

  // Populate themed roadside props + on-road hazards & stunt ramps
  const len = segments.length;
  for (let i = 10; i < len - 6; i++) {
    const seg = segments[i];
    const absCurve = Math.abs(seg.curve);
    const nearStart = i < 42;
    const nearFinish = i > len - 45;

    // Cheering crowds near start and finish lines
    if (nearStart || nearFinish) {
      if (i % 4 === 0) {
        addProp(seg, { type: 'crowd', offset: -1.45, scale: 1.0, variant: Math.floor(rng() * 3) });
        addProp(seg, { type: 'crowd', offset: 1.45, scale: 1.0, variant: Math.floor(rng() * 3) });
      }
    }

    // Curve warning signs on sharper bends
    if (absCurve > 2.8 && i % 9 === 0) {
      const signSide = seg.curve > 0 ? -1.32 : 1.32;
      addProp(seg, {
        type: 'sign',
        offset: signSide,
        scale: 1.0,
        variant: seg.curve > 0 ? 1 : 2, // 1 = right turn, 2 = left turn
      });
    }

    // Retro billboards spaced cleanly along straighter sections
    if (i > 25 && i < len - 25 && i % 68 === 0) {
      const side = rng() > 0.5 ? 1 : -1;
      addProp(seg, {
        type: 'billboard',
        offset: side * (1.85 + rng() * 0.35),
        scale: 1.15,
        variant: Math.floor(rng() * 5),
      });
    }

    // Track-themed vegetation & lighting
    if (track.id === 'pacific-coast') {
      if (i % 5 === 0) {
        addProp(seg, {
          type: 'palm',
          offset: -(1.45 + rng() * 1.4),
          scale: 0.9 + rng() * 0.45,
          variant: Math.floor(rng() * 3),
        });
        addProp(seg, {
          type: 'palm',
          offset: 1.45 + rng() * 1.4,
          scale: 0.9 + rng() * 0.45,
          variant: Math.floor(rng() * 3),
        });
      }
      if (i % 13 === 0) {
        const side = rng() > 0.5 ? 1 : -1;
        addProp(seg, {
          type: 'rock',
          offset: side * (2.2 + rng() * 1.6),
          scale: 0.7 + rng() * 0.5,
          variant: Math.floor(rng() * 3),
        });
      }
    } else if (track.id === 'sierra-nevada') {
      if (i % 6 === 0) {
        const usePine = i % 18 < 6;
        addProp(seg, {
          type: usePine ? 'pine' : 'cactus',
          offset: -(1.5 + rng() * 1.7),
          scale: 0.85 + rng() * 0.5,
          variant: Math.floor(rng() * 3),
        });
        addProp(seg, {
          type: usePine ? 'pine' : 'cactus',
          offset: 1.5 + rng() * 1.7,
          scale: 0.85 + rng() * 0.5,
          variant: Math.floor(rng() * 3),
        });
      }
      if (i % 9 === 0) {
        addProp(seg, {
          type: 'rock',
          offset: (rng() > 0.5 ? 1 : -1) * (1.8 + rng() * 1.9),
          scale: 0.9 + rng() * 0.8,
          variant: Math.floor(rng() * 3),
        });
      }
    } else {
      // Napa Midnight: iconic glowing street lamps on both sides + occasional pines/crowds
      if (i % 10 === 0) {
        addProp(seg, { type: 'lamp', offset: -1.32, scale: 1.05, variant: 0 });
        addProp(seg, { type: 'lamp', offset: 1.32, scale: 1.05, variant: 1 });
      }
      if (i % 14 === 0) {
        const side = rng() > 0.5 ? 1 : -1;
        addProp(seg, {
          type: 'pine',
          offset: side * (2.0 + rng() * 1.5),
          scale: 0.95 + rng() * 0.45,
          variant: Math.floor(rng() * 3),
        });
      }
      if (i % 45 === 22) {
        const side = rng() > 0.5 ? 1 : -1;
        addProp(seg, {
          type: 'crowd',
          offset: side * 1.52,
          scale: 1.0,
          variant: Math.floor(rng() * 3),
        });
      }
    }

    // On-road jump ramps (clear of start/finish and sharp hairpins)
    const rampSpacing = track.id === 'sierra-nevada' ? 95 : 125;
    if (i > 70 && i < len - 70 && absCurve < 2.2 && i % rampSpacing === 32) {
      const laneOffset = [-0.55, 0, 0.55][Math.floor(rng() * 3)];
      addProp(seg, {
        type: 'ramp',
        offset: laneOffset,
        scale: 1.0,
        variant: 0,
      });
    }

    // On-road oil slick hazards (denser on harder tracks)
    const oilSpacing = track.id === 'pacific-coast' ? 115 : track.id === 'sierra-nevada' ? 88 : 74;
    if (i > 55 && i < len - 55 && i % oilSpacing === 17) {
      const laneOffset = (rng() - 0.5) * 1.25;
      addProp(seg, {
        type: 'oil',
        offset: laneOffset,
        scale: 0.95 + rng() * 0.25,
        variant: Math.floor(rng() * 2),
      });
    }
  }

  return {
    segments,
    trackLength: segments.length * segmentLength,
  };
}

export function findSegment(segments: RoadSegment[], segmentLength: number, z: number): RoadSegment {
  const len = segments.length;
  if (len === 0) {
    return makeSegment(0, segmentLength, 0, 0, 0);
  }
  const raw = Math.floor(z / segmentLength);
  const idx = ((raw % len) + len) % len;
  return segments[idx];
}
