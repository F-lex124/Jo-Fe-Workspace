import { useMemo } from 'react';
import * as THREE from 'three';
import type { KitEntry, KitMeta, KitProps, Livery, Vec3 } from './types';
import { liveryFor } from './types';
import { MAT, glass, metal, paint, anodized } from './materials';
import { BadgeDecal, Cyl, Extrude, PickGroup, RB, Ring, Rod, Spring, TextDecal, Tube, deg, polygon } from './primitives';
import { GraphicDecal, drawSkewText } from './graphics';
import type { Mat } from './primitives';
import { BrakeDisc, Caliper, Sprocket, Tyre, Wheel, rimRadius, tyreRadius } from './wheels';
import { Bars, ChainDrive, Footpegs, FrontFork, Monoshock, Swingarm, forkPoint } from './chassis';

/* ------------------------------------------------------------------ */
/* Yamaha YZF-R125 (2026, 2023+ facelift) — rebuilt after archive refs */
/* +X forward, +Y up, +Z right side, ground at y = 0 (metres)          */
/* ------------------------------------------------------------------ */

const FACTORY = { primary: '#1a33c4', secondary: '#0c0f13', accent: '#eaf5ff' };
const RED = '#d0202a';
const CYAN = '#28c4e6';

const META: KitMeta = {
  family: 'Yamaha R125',
  livery: FACTORY,
  tagline: 'Icon Blue · Supersport 125',
  anchors: {
    tires: [0.6625, 0.296, 0],
    wheels: [0.6625, 0.296, 0],
    brakes: [0.56, 0.36, 0.115],
    suspension: [0.46, 0.74, 0.05],
    handlebar: [0.30, 0.85, 0.22],
    mirrors: [0.66, 1.0, 0.29],
    lighting: [0.86, 0.78, 0],
    bodywork: [0.42, 0.60, 0.16],
    seat: [-0.22, 0.84, 0],
    exhaust: [-0.55, 0.46, 0.2],
    fender: [0.6625, 0.61, 0],
    drivetrain: [-0.32, 0.34, -0.09],
  },
};

/* Dossier 4.2: wheelbase 1325 mm, seat 820 mm, height 1145 mm, rake 26 deg,
   100/80-17 front (r 296 mm), 140/70-17 rear (r 314 mm), 292/220 mm discs. */
const FRONT_X = 0.6625;
const REAR_X = -0.6625;
const RAKE = 26;
const FORK_LEN = 0.71;
const LEG_OFFSET = 0.098;
const F_RIM = rimRadius(17);
const R_RIM = rimRadius(17);
const F_OUT = tyreRadius(17, 100, 80);
const R_OUT = tyreRadius(17, 140, 70);
const F_Y = F_OUT;
const R_Y = R_OUT;
const CHAIN_Z = -0.092;
const BAR_X = 0.383;
const BAR_Y = 0.862;
const F_HUB = 0.1;
const R_HUB = 0.115;
const FAIR_Z = 0.148;
const FAIR_D = 0.036;
const FAIR_OUT = FAIR_Z + FAIR_D / 2; // 0.154

/* Width tapers for the extruded body profiles (scale along Z). */
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const taperNose = (x: number) => 0.17 + 0.83 * clamp01((0.91 - x) / 0.27);
const taperTail = (x: number) => 0.46 + 0.54 * clamp01((x + 0.88) / 0.4);
const taperFairing = (x: number, y: number) =>
  (0.8 + 0.2 * clamp01((y - 0.3) / 0.3)) * (0.86 + 0.14 * clamp01((0.72 - x) / 0.3));
const taperBelly = (_x: number, y: number) => 0.72 + 0.28 * clamp01((y - 0.17) / 0.16);
const taperScreen = (_x: number, y: number) => 0.6 + 0.4 * clamp01((1.115 - y) / 0.18);
const taperTank = (x: number, y: number) => 0.84 + 0.16 * clamp01((0.94 - y) / 0.1 - (x - 0.2) * 0.3);

/* ------------------------------------------------------------------ */
/* Bodywork outlines (side profiles in X/Y, extruded across Z)         */
/* ------------------------------------------------------------------ */

const SHAPES = {
  // Kompakte, stumpfe Nase: hoehere Front, kurze Spitze nach vorn unten, satt ueber dem Vorderrad.
  nose: polygon([
    [0.895, 0.796],
    [0.884, 0.822],
    [0.860, 0.850],
    [0.826, 0.874],
    [0.784, 0.895],
    [0.738, 0.912],
    [0.692, 0.925],
    [0.645, 0.931],
    [0.598, 0.928],
    [0.558, 0.914],
    [0.524, 0.894],
    [0.500, 0.864],
    [0.490, 0.830],
    [0.505, 0.794],
    [0.540, 0.762],
    [0.592, 0.738],
    [0.648, 0.720],
    [0.712, 0.706],
    [0.776, 0.710],
    [0.828, 0.728],
    [0.868, 0.758],
    [0.888, 0.780],
  ]),
  // Kurzes, dunkel getoentes Windschild, flach auf die Nose-Oberkante aufgesetzt.
  screen: polygon([
    [0.690, 0.926],
    [0.666, 0.956],
    [0.638, 0.990],
    [0.608, 1.022],
    [0.578, 1.050],
    [0.548, 1.074],
    [0.520, 1.090],
    [0.500, 1.096],
    [0.486, 1.086],
    [0.496, 1.060],
    [0.520, 1.028],
    [0.550, 0.994],
    [0.584, 0.960],
    [0.618, 0.928],
    [0.648, 0.908],
    [0.672, 0.906],
    [0.686, 0.912],
  ]),
  // Seitliche Verkleidung: hohe Oberkante bis dicht unter Tank/Logo, hinten zum
  // Rahmenholm abfallend; vorn grosser Radausschnitt, der Kuehler und Gabel zeigt.
  side: polygon([
    [-0.150, 0.600],
    [-0.085, 0.623],
    [-0.015, 0.656],
    [0.055, 0.692],
    [0.125, 0.732],
    [0.190, 0.768],
    [0.250, 0.794],
    [0.320, 0.811],
    [0.400, 0.820],
    [0.470, 0.822],
    [0.540, 0.812],
    [0.600, 0.794],
    [0.648, 0.768],
    [0.664, 0.738],
    [0.646, 0.708],
    [0.590, 0.698],
    [0.545, 0.690],
    [0.500, 0.678],
    [0.455, 0.650],
    [0.412, 0.616],
    [0.372, 0.574],
    [0.338, 0.522],
    [0.312, 0.462],
    [0.298, 0.408],
    [0.296, 0.362],
    [0.306, 0.322],
    [0.336, 0.296],
    [0.310, 0.274],
    [0.230, 0.250],
    [0.150, 0.228],
    [0.070, 0.212],
    [-0.010, 0.202],
    [-0.085, 0.202],
    [-0.140, 0.214],
    [-0.162, 0.246],
    [-0.138, 0.300],
    [-0.120, 0.352],
    [-0.128, 0.404],
    [-0.148, 0.458],
    [-0.156, 0.512],
    [-0.154, 0.560],
  ]),
  // Flache, breite Oeffnung in der unteren Verkleidung (Kupplungsdeckel scheint durch).
  vent: polygon([
    [-0.098, 0.388],
    [-0.074, 0.428],
    [-0.010, 0.442],
    [0.062, 0.442],
    [0.118, 0.430],
    [0.142, 0.400],
    [0.120, 0.364],
    [0.070, 0.330],
    [0.020, 0.306],
    [-0.026, 0.300],
    [-0.064, 0.320],
    [-0.090, 0.354],
  ]),
  // Black frame beam + inner cover: slim diagonal band between tank/seat and the
  // raised fairing top edge; ends above the footpeg hanger so the mechanics show.
  frameCover: polygon([
    [0.440, 0.818],
    [0.380, 0.812],
    [0.310, 0.804],
    [0.240, 0.798],
    [0.160, 0.796],
    [0.085, 0.800],
    [0.010, 0.806],
    [-0.060, 0.806],
    [-0.140, 0.798],
    [-0.225, 0.770],
    [-0.292, 0.728],
    [-0.318, 0.678],
    [-0.296, 0.638],
    [-0.246, 0.610],
    [-0.176, 0.598],
    [-0.090, 0.606],
    [0.010, 0.634],
    [0.085, 0.672],
    [0.155, 0.705],
    [0.235, 0.735],
    [0.315, 0.760],
    [0.390, 0.775],
    [0.440, 0.785],
  ]),
  // Dark under-tank filler closing the gap between frame cover and tank.
  underTank: polygon([
    [0.435, 0.815],
    [0.4, 0.8],
    [0.3, 0.79],
    [0.2, 0.785],
    [0.1, 0.795],
    [0.01, 0.812],
    [-0.02, 0.79],
    [-0.06, 0.7],
    [-0.056, 0.655],
    [0.01, 0.7],
    [0.14, 0.716],
    [0.282, 0.724],
    [0.372, 0.752],
    [0.432, 0.802],
  ]),
  belly: polygon([
    [0.448, 0.238],
    [0.426, 0.212],
    [0.380, 0.194],
    [0.320, 0.176],
    [0.250, 0.163],
    [0.170, 0.155],
    [0.095, 0.158],
    [0.032, 0.178],
    [-0.012, 0.214],
    [-0.020, 0.258],
    [0.008, 0.308],
    [0.075, 0.346],
    [0.170, 0.360],
    [0.290, 0.358],
    [0.375, 0.342],
    [0.430, 0.305],
  ]),
  // Anniversary red slash on the white side panel (bleibt innerhalb der Kontur).
  redSlash: polygon([
    [0.630, 0.700],
    [0.560, 0.668],
    [0.470, 0.620],
    [0.385, 0.545],
    [0.360, 0.470],
    [0.420, 0.480],
    [0.500, 0.535],
    [0.580, 0.600],
    [0.625, 0.668],
  ]),
  tankCore: polygon([
    [0.432, 0.845],
    [0.43, 0.884],
    [0.408, 0.914],
    [0.37, 0.934],
    [0.32, 0.946],
    [0.25, 0.953],
    [0.18, 0.95],
    [0.11, 0.939],
    [0.045, 0.92],
    [-0.015, 0.892],
    [-0.062, 0.864],
    [-0.085, 0.84],
    [-0.05, 0.818],
    [0.01, 0.797],
    [0.1, 0.776],
    [0.2, 0.764],
    [0.3, 0.768],
    [0.38, 0.788],
    [0.418, 0.812],
  ]),
  tankSide: polygon([
    [0.406, 0.862],
    [0.388, 0.896],
    [0.34, 0.916],
    [0.27, 0.922],
    [0.19, 0.916],
    [0.11, 0.9],
    [0.04, 0.876],
    [-0.01, 0.848],
    [-0.018, 0.822],
    [0.03, 0.8],
    [0.12, 0.788],
    [0.22, 0.784],
    [0.32, 0.8],
    [0.375, 0.828],
    [0.398, 0.848],
  ]),
  tankRedTop: polygon([
    [0.418, 0.895],
    [0.408, 0.93],
    [0.372, 0.955],
    [0.3, 0.966],
    [0.19, 0.962],
    [0.08, 0.945],
    [0.0, 0.918],
    [0.0, 0.9],
    [0.085, 0.922],
    [0.195, 0.94],
    [0.3, 0.944],
    [0.36, 0.926],
    [0.392, 0.898],
  ]),
  tankRedSide: polygon([
    [0.404, 0.888],
    [0.384, 0.908],
    [0.33, 0.92],
    [0.25, 0.918],
    [0.32, 0.906],
    [0.376, 0.886],
  ]),
  seatRider: polygon([
    [0.06, 0.838],
    [-0.03, 0.828],
    [-0.12, 0.822],
    [-0.21, 0.822],
    [-0.29, 0.832],
    [-0.345, 0.852],
    [-0.362, 0.826],
    [-0.33, 0.79],
    [-0.22, 0.77],
    [-0.09, 0.766],
    [0.01, 0.778],
    [0.058, 0.8],
  ]),
  seatComfort: polygon([
    [0.06, 0.856],
    [-0.03, 0.847],
    [-0.12, 0.842],
    [-0.21, 0.842],
    [-0.29, 0.851],
    [-0.345, 0.872],
    [-0.368, 0.84],
    [-0.335, 0.8],
    [-0.22, 0.778],
    [-0.09, 0.774],
    [0.01, 0.786],
    [0.058, 0.81],
  ]),
  seatPillion: polygon([
    [-0.3, 0.868],
    [-0.37, 0.878],
    [-0.44, 0.884],
    [-0.5, 0.886],
    [-0.534, 0.876],
    [-0.528, 0.856],
    [-0.47, 0.845],
    [-0.39, 0.84],
    [-0.325, 0.838],
  ]),
  tailCowl: polygon([
    [-0.255, 0.836],
    [-0.36, 0.848],
    [-0.46, 0.862],
    [-0.56, 0.876],
    [-0.66, 0.888],
    [-0.75, 0.894],
    [-0.82, 0.892],
    [-0.868, 0.878],
    [-0.880, 0.850],
    [-0.868, 0.822],
    [-0.800, 0.796],
    [-0.720, 0.766],
    [-0.630, 0.742],
    [-0.540, 0.724],
    [-0.450, 0.716],
    [-0.370, 0.730],
    [-0.300, 0.768],
  ]),
  tailUnder: polygon([
    [-0.300, 0.780],
    [-0.370, 0.750],
    [-0.450, 0.735],
    [-0.540, 0.740],
    [-0.630, 0.758],
    [-0.720, 0.782],
    [-0.800, 0.810],
    [-0.860, 0.835],
    [-0.876, 0.848],
    [-0.868, 0.826],
    [-0.830, 0.790],
    [-0.760, 0.752],
    [-0.680, 0.710],
    [-0.600, 0.685],
    [-0.520, 0.682],
    [-0.440, 0.696],
    [-0.360, 0.716],
    [-0.300, 0.740],
  ]),
  tailRed: polygon([
    [-0.62, 0.878],
    [-0.72, 0.898],
    [-0.82, 0.914],
    [-0.858, 0.91],
    [-0.852, 0.896],
    [-0.76, 0.88],
    [-0.65, 0.862],
  ]),
  tailLight: polygon([
    [-0.868, 0.872],
    [-0.902, 0.862],
    [-0.898, 0.842],
    [-0.866, 0.838],
  ]),
  nakedShroud: polygon([
    [0.3, 0.72],
    [0.4, 0.74],
    [0.4, 0.6],
    [0.33, 0.56],
    [0.27, 0.6],
  ]),
  // Silberne Fußrasten-Aufnahme (Aluminium-Gussteil) an der Seite.
  pegHanger: polygon([
    [-0.1, 0.44],
    [-0.145, 0.468],
    [-0.2, 0.46],
    [-0.25, 0.42],
    [-0.29, 0.37],
    [-0.24, 0.315],
    [-0.185, 0.3],
    [-0.14, 0.33],
    [-0.1, 0.385],
  ]),
};

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

function ArcFender({
  cx,
  cy,
  r,
  a0,
  a1,
  width,
  thickness,
  mat,
}: {
  cx: number;
  cy: number;
  r: number;
  a0: number;
  a1: number;
  width: number;
  thickness: number;
  mat: Mat;
}) {
  const shape = new THREE.Shape();
  const steps = 18;
  for (let i = 0; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps;
    const x = cx + Math.cos(a) * (r + thickness);
    const y = cy + Math.sin(a) * (r + thickness);
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  for (let i = steps; i >= 0; i--) {
    const a = a0 + ((a1 - a0) * i) / steps;
    shape.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  shape.closePath();
  return <Extrude shape={shape} depth={width} mat={mat} bevel={0.007} bevelSeg={2} pos={[0, 0, 0]} />;
}

/** Front mudguard: crowned, tapered shell. 0 rad = +X (front), PI/2 = top. */
function CurvedFender({
  cx,
  cy,
  r,
  width,
  a0,
  a1,
  thickness = 0.012,
  crown = 0.012,
  mat,
}: {
  cx: number;
  cy: number;
  r: number;
  width: number;
  a0: number;
  a1: number;
  thickness?: number;
  crown?: number;
  mat: Mat;
}) {
  const geo = useMemo(() => {
    const segA = 28;
    const segW = 8;
    const half = width / 2;
    const pos: number[] = [];
    const idx: number[] = [];
    for (let layer = 0; layer < 2; layer++) {
      for (let i = 0; i <= segA; i++) {
        const th = a0 + ((a1 - a0) * i) / segA;
        for (let j = 0; j <= segW; j++) {
          const u = (j / segW) * 2 - 1;
          const arch = crown * (1 - u * u);
          const edge = 1 - Math.pow(Math.abs(u), 6);
          const t = thickness * (0.5 + 0.5 * edge);
          const rr = layer === 0 ? r + arch : r + arch - t;
          pos.push(cx + Math.cos(th) * rr, cy + Math.sin(th) * rr, u * half);
        }
      }
    }
    const row = segW + 1;
    const layerSize = (segA + 1) * row;
    for (let i = 0; i < segA; i++) {
      for (let j = 0; j < segW; j++) {
        const a = i * row + j;
        const b = a + 1;
        const c = a + row;
        const d = c + 1;
        idx.push(a, c, b, b, c, d);
        const ai = layerSize + a;
        const bi = layerSize + b;
        const ci = layerSize + c;
        const di = layerSize + d;
        idx.push(ai, bi, ci, bi, di, ci);
      }
    }
    for (let i = 0; i < segA; i++) {
      const a = i * row;
      const b = a + row;
      idx.push(a, layerSize + a, b, b, layerSize + a, layerSize + b);
      const e = i * row + segW;
      const f = e + row;
      idx.push(e, f, layerSize + e, f, layerSize + f, layerSize + e);
    }
    for (let j = 0; j < segW; j++) {
      const a = j;
      const b = j + 1;
      idx.push(a, b, layerSize + a, b, layerSize + b, layerSize + a);
      const c = segA * row + j;
      const d = c + 1;
      idx.push(c, layerSize + c, d, d, layerSize + c, layerSize + d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [cx, cy, r, width, a0, a1, thickness, crown]);
  return <mesh geometry={geo} material={mat} castShadow receiveShadow />;
}

/**
 * Extruded side profile whose width is scaled along Z by `zK(x, y)`.
 * Gives fairings, nose and tail a tapered, sculpted width instead of a flat board.
 */
function TaperedBody({
  shape,
  depth,
  mat,
  bevel = 0.014,
  bevelSeg = 3,
  pos = [0, 0, 0],
  zK,
}: {
  shape: THREE.Shape;
  depth: number;
  mat: Mat;
  bevel?: number;
  bevelSeg?: number;
  pos?: Vec3;
  zK: (x: number, y: number) => number;
}) {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.002, depth - bevel * 2),
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelOffset: 0,
      bevelSegments: bevel > 0 ? bevelSeg : 0,
      curveSegments: 16,
      steps: 1,
    });
    g.translate(0, 0, -(depth - bevel * 2) / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      p.setZ(i, p.getZ(i) * zK(x, y));
    }
    p.needsUpdate = true;
    g.computeVertexNormals();
    return g;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shape, depth, bevel, bevelSeg]);
  return <mesh geometry={geo} material={mat} position={pos} castShadow receiveShadow />;
}

function mirrorZ(z: number, side: 1 | -1) {
  return side === 1 ? z : -z;
}

/** Small hex-head bolt (default axis along Z for side-facing panels). */
function Bolt({ pos, rot = [Math.PI / 2, 0, 0], r = 0.005, h = 0.01, mat = MAT.steel }: { pos: Vec3; rot?: Vec3; r?: number; h?: number; mat?: Mat }) {
  return <Cyl radius={r} height={h} pos={pos} rot={rot} radial={6} mat={mat} />;
}

/* ------------------------------------------------------------------ */
/* Feindetails: Sitznaehte, Gabel-Sensor, Bremsleitungen               */
/* ------------------------------------------------------------------ */

/** Obere Kontur der Fahrersitzbank (X/Y-Eckpunkte aus SHAPES.seatRider). */
const RIDER_TOP: [number, number][] = [
  [0.06, 0.838],
  [-0.03, 0.828],
  [-0.12, 0.822],
  [-0.21, 0.822],
  [-0.29, 0.832],
  [-0.345, 0.852],
];
/** Obere Kontur des Soziussitzes (aus SHAPES.seatPillion). */
const PILLION_TOP: [number, number][] = [
  [-0.3, 0.868],
  [-0.37, 0.878],
  [-0.44, 0.884],
  [-0.5, 0.886],
  [-0.534, 0.876],
];

function topAt(pts: [number, number][], x: number) {
  if (x >= pts[0][0]) return pts[0][1];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    if (x <= x0 && x >= x1) {
      const f = (x - x0) / (x1 - x0 || 1);
      return y0 + (y1 - y0) * f;
    }
  }
  return pts[pts.length - 1][1];
}

/** Quernaht ueber die Sitzbank (leichter Bogen, liegt auf der Bevel-Oberkante). */
function SeatSeam({ x, y, half, lift, mat }: { x: number; y: number; half: number; lift: number; mat: Mat }) {
  return (
    <Tube
      points={[
        [x, y + lift * 0.72, -half],
        [x, y + lift * 0.95, -half * 0.45],
        [x, y + lift, 0],
        [x, y + lift * 0.95, half * 0.45],
        [x, y + lift * 0.72, half],
      ]}
      radius={0.0024}
      mat={mat}
      segments={10}
      radial={5}
    />
  );
}

/** ABS-/Speed-Sensor am rechten Gabelholm, Kabel und Bremsleitungs-Clip. */
function ForkDetails() {
  const p1 = forkPoint(FRONT_X, F_Y, RAKE, FORK_LEN, 0.1);
  const p2 = forkPoint(FRONT_X, F_Y, RAKE, FORK_LEN, 0.24);
  const p3 = forkPoint(FRONT_X, F_Y, RAKE, FORK_LEN, 0.34);
  return (
    <group>
      {/* Sensorblock am Tauchrohr (rechte Seite, +Z) */}
      <RB size={[0.026, 0.02, 0.012]} pos={[p1[0] + 0.008, p1[1] + 0.012, LEG_OFFSET + 0.023]} radius={0.004} mat={MAT.plasticBlack} />
      <Bolt pos={[p1[0] + 0.008, p1[1] + 0.012, LEG_OFFSET + 0.03]} r={0.0036} h={0.006} />
      {/* Kabel vom Sensor nach oben gefuehrt */}
      <Tube
        points={[
          [p1[0] + 0.016, p1[1] + 0.02, LEG_OFFSET + 0.024],
          [p2[0] + 0.014, p2[1], LEG_OFFSET + 0.02],
          [p3[0] + 0.008, p3[1], LEG_OFFSET + 0.02],
          [p3[0] - 0.016, p3[1] + 0.03, LEG_OFFSET + 0.014],
        ]}
        radius={0.0034}
        mat={MAT.hose}
        segments={16}
        radial={6}
      />
      {/* Clip fuer die Bremsleitung am Holm */}
      <RB size={[0.018, 0.012, 0.015]} pos={[p2[0] + 0.032, p2[1] + 0.012, LEG_OFFSET + 0.016]} radius={0.004} mat={MAT.plasticBlack} />
      <Bolt pos={[p2[0] + 0.032, p2[1] + 0.014, LEG_OFFSET + 0.024]} r={0.0038} h={0.007} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Frame: steel Deltabox + subframe                                    */
/* ------------------------------------------------------------------ */

function DeltaFrame() {
  return (
    <group>
      {([1, -1] as const).map((s) => (
        <group key={s}>
          {/* main spar */}
          <Tube
            points={[
              [0.405, 0.855, s * 0.07],
              [0.345, 0.765, s * 0.112],
              [0.17, 0.665, s * 0.126],
              [-0.03, 0.555, s * 0.122],
              [-0.11, 0.435, s * 0.105],
            ]}
            radius={0.03}
            mat={MAT.frameBlack}
            segments={28}
            radial={12}
          />
          {/* lower cradle */}
          <Tube
            points={[
              [0.375, 0.755, s * 0.072],
              [0.29, 0.46, s * 0.092],
              [0.15, 0.27, s * 0.086],
              [-0.04, 0.245, s * 0.086],
              [-0.115, 0.335, s * 0.098],
            ]}
            radius={0.019}
            mat={MAT.frameBlack}
            segments={28}
            radial={10}
          />
          {/* seat subframe */}
          <Tube
            points={[
              [-0.1, 0.74, s * 0.078],
              [-0.34, 0.782, s * 0.068],
              [-0.62, 0.822, s * 0.048],
              [-0.86, 0.852, s * 0.022],
            ]}
            radius={0.016}
            mat={MAT.frameBlack}
            segments={24}
            radial={10}
          />
          <Tube
            points={[
              [-0.12, 0.47, s * 0.095],
              [-0.3, 0.585, s * 0.088],
              [-0.52, 0.74, s * 0.078],
            ]}
            radius={0.012}
            mat={MAT.frameBlack}
            segments={18}
            radial={8}
          />
          {/* engine hanger plates */}
          <RB size={[0.1, 0.075, 0.016]} pos={[0.0, 0.44, s * 0.112]} rot={[0, 0, -0.3]} radius={0.008} mat={MAT.frameBlack} />
          <RB size={[0.085, 0.07, 0.016]} pos={[-0.09, 0.5, s * 0.112]} rot={[0, 0, 0.35]} radius={0.008} mat={MAT.frameBlack} />
          {/* pivot bracket */}
          <Cyl radius={0.034} height={0.03} pos={[-0.128, 0.425, s * 0.104]} rot={[Math.PI / 2, 0, 0]} radial={18} mat={MAT.frameBlack} />
          <Bolt pos={[-0.128, 0.425, s * 0.127]} r={0.021} h={0.014} mat={MAT.steel} />
          <Bolt pos={[0.0, 0.455, s * 0.124]} r={0.007} h={0.012} />
          <Bolt pos={[-0.082, 0.518, s * 0.124]} r={0.007} h={0.012} />
        </group>
      ))}
      {/* steering head tube */}
      <RB size={[0.062, 0.17, 0.175]} pos={[0.398, 0.842, 0]} rot={[0, 0, deg(RAKE)]} radius={0.022} mat={MAT.frameBlack} />
      {/* cross members */}
      <Rod a={[-0.128, 0.425, -0.1]} b={[-0.128, 0.425, 0.1]} r={0.024} mat={MAT.frameBlack} radial={14} />
      <Rod a={[0.34, 0.73, -0.105]} b={[0.34, 0.73, 0.105]} r={0.02} mat={MAT.frameBlack} radial={12} />
      <Rod a={[-0.855, 0.855, -0.034]} b={[-0.855, 0.855, 0.034]} r={0.012} mat={MAT.frameBlack} radial={8} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* 125 cc 4-stroke VVA single with radiator and covers                 */
/* ------------------------------------------------------------------ */

function Engine4T() {
  return (
    <group>
      {/* crankcase */}
      <RB size={[0.34, 0.16, 0.235]} pos={[0.095, 0.43, 0]} radius={0.03} mat={MAT.aluDark} />
      <RB size={[0.25, 0.075, 0.205]} pos={[0.09, 0.335, 0]} radius={0.024} mat={MAT.aluDark} />
      <RB size={[0.16, 0.035, 0.15]} pos={[0.06, 0.288, 0]} radius={0.014} mat={MAT.steelDark} />

      {/* canted cylinder */}
      <group position={[0.15, 0.6, 0]} rotation={[0, 0, deg(-14)]}>
        <RB size={[0.125, 0.19, 0.14]} radius={0.016} mat={MAT.plasticMatte} />
        {Array.from({ length: 8 }).map((_, i) => (
          <RB key={i} size={[0.137, 0.006, 0.152]} pos={[0, -0.084 + i * 0.023, 0]} radius={0.002} mat={MAT.steelDark} />
        ))}
        <RB size={[0.15, 0.07, 0.168]} pos={[0.006, 0.13, 0]} radius={0.016} mat={MAT.aluDark} />
        <RB size={[0.162, 0.006, 0.182]} pos={[0.004, 0.102, 0]} radius={0.002} mat={MAT.steelDark} />
        <RB size={[0.16, 0.006, 0.178]} pos={[0.004, 0.118, 0]} radius={0.002} mat={MAT.steelDark} />
        <RB size={[0.135, 0.036, 0.148]} pos={[0.012, 0.18, 0]} radius={0.012} mat={MAT.aluCast} />
        <RB size={[0.06, 0.008, 0.022]} pos={[0.012, 0.202, 0.048]} radius={0.003} mat={MAT.steelDark} />
        <RB size={[0.06, 0.008, 0.022]} pos={[0.012, 0.202, -0.048]} radius={0.003} mat={MAT.steelDark} />
        <Cyl radius={0.019} height={0.044} pos={[-0.085, 0.165, 0.075]} radial={14} mat={MAT.steelDark} />
        <Rod a={[0, 0.2, 0]} b={[0.02, 0.25, 0.02]} r={0.0075} mat={MAT.steel} radial={10} />
        <RB size={[0.03, 0.03, 0.03]} pos={[0.026, 0.262, 0.022]} radius={0.008} mat={MAT.plasticBlack} />
      </group>

      {/* clutch cover (right) */}
      <Cyl radius={0.098} height={0.032} pos={[0.045, 0.415, 0.135]} rot={[Math.PI / 2, 0, 0]} radial={32} mat={MAT.aluCast} />
      <Cyl radius={0.07} height={0.012} pos={[0.045, 0.415, 0.153]} rot={[Math.PI / 2, 0, 0]} radial={28} mat={MAT.alu} />
      <Cyl radius={0.02} height={0.016} pos={[0.045, 0.415, 0.152]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steelDark} />
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <Cyl
            key={i}
            radius={0.006}
            height={0.012}
            pos={[0.045 + Math.cos(a) * 0.087, 0.415 + Math.sin(a) * 0.087, 0.153]}
            rot={[Math.PI / 2, 0, 0]}
            radial={6}
            mat={MAT.steel}
          />
        );
      })}
      <Cyl radius={0.023} height={0.016} pos={[-0.005, 0.475, 0.15]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.blackAno} />
      {/* water pump cover */}
      <Cyl radius={0.046} height={0.03} pos={[0.195, 0.375, 0.135]} rot={[Math.PI / 2, 0, 0]} radial={18} mat={MAT.aluDark} />
      <Cyl radius={0.02} height={0.018} pos={[0.195, 0.375, 0.152]} rot={[Math.PI / 2, 0, 0]} radial={12} mat={MAT.alu} />

      {/* stator cover (left) */}
      <Cyl radius={0.084} height={0.028} pos={[0.045, 0.42, -0.132]} rot={[Math.PI / 2, 0, 0]} radial={28} mat={MAT.aluDark} />
      <Cyl radius={0.03} height={0.012} pos={[0.045, 0.42, -0.15]} rot={[Math.PI / 2, 0, 0]} radial={16} mat={MAT.alu} />

      {/* starter motor + oil filter */}
      <Cyl radius={0.026} height={0.115} pos={[0.02, 0.328, 0.062]} rot={[0, 0, Math.PI / 2]} radial={14} mat={MAT.steelDark} />
      <Cyl radius={0.031} height={0.07} pos={[0.265, 0.325, 0.035]} rot={[0, 0, Math.PI / 2]} radial={16} mat={MAT.blackAno} />
      <Cyl radius={0.034} height={0.012} pos={[0.3, 0.325, 0.035]} rot={[0, 0, Math.PI / 2]} radial={6} mat={MAT.steel} />

      {/* throttle body + intake */}
      <Cyl radius={0.033} height={0.09} pos={[0.065, 0.74, 0]} rot={[0, 0, deg(68)]} radial={16} mat={MAT.aluDark} />
      <Tube
        points={[
          [0.035, 0.775, 0],
          [-0.04, 0.79, 0],
          [-0.1, 0.77, 0],
        ]}
        radius={0.03}
        mat={MAT.rubberSoft}
        segments={14}
        radial={12}
      />
      <RB size={[0.035, 0.035, 0.05]} pos={[0.085, 0.75, 0.035]} radius={0.008} mat={MAT.plasticBlack} />

      {/* airbox + battery */}
      <RB size={[0.22, 0.1, 0.2]} pos={[-0.09, 0.705, 0]} radius={0.028} mat={MAT.plasticBlack} />
      <RB size={[0.12, 0.085, 0.105]} pos={[-0.03, 0.64, 0]} radius={0.014} mat={MAT.plasticMatte} />

      {/* engine bolts */}
      {Array.from({ length: 5 }).map((_, i) => (
        <Cyl
          key={i}
          radius={0.005}
          height={0.012}
          pos={[0.23 - i * 0.075, 0.475, 0.118]}
          rot={[Math.PI / 2, 0, 0]}
          radial={6}
          mat={MAT.steel}
        />
      ))}
      {/* breather / coolant hoses */}
      <Tube
        points={[
          [0.21, 0.4, 0.14],
          [0.28, 0.46, 0.135],
          [0.345, 0.5, 0.12],
        ]}
        radius={0.011}
        mat={MAT.rubberHose}
        segments={12}
        radial={8}
      />
      <Tube
        points={[
          [0.2, 0.3, 0.1],
          [0.27, 0.25, 0.105],
          [0.35, 0.36, 0.1],
          [0.37, 0.47, 0.09],
        ]}
        radius={0.01}
        mat={MAT.rubberHose}
        segments={16}
        radial={8}
      />
      <Tube
        points={[
          [0.05, 0.52, -0.125],
          [-0.02, 0.6, -0.11],
          [-0.04, 0.68, -0.07],
        ]}
        radius={0.008}
        mat={MAT.hose}
        segments={12}
        radial={6}
      />
      {/* crankcase perimeter bolts */}
      {[
        [0.238, 0.478],
        [0.255, 0.432],
        [0.245, 0.378],
        [0.195, 0.352],
        [-0.035, 0.503],
        [-0.062, 0.452],
        [-0.048, 0.385],
        [0.19, 0.508],
      ].map(([bx, by], i) => (
        <Cyl key={`cb${i}`} radius={0.0055} height={0.012} pos={[bx, by, 0.121]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steel} />
      ))}
      {/* stator cover bolts */}
      {Array.from({ length: 5 }).map((_, i) => {
        const a = 0.5 + (i / 5) * Math.PI * 2;
        return (
          <Cyl
            key={`sb${i}`}
            radius={0.005}
            height={0.01}
            pos={[0.045 + Math.cos(a) * 0.071, 0.42 + Math.sin(a) * 0.071, -0.149]}
            rot={[Math.PI / 2, 0, 0]}
            radial={6}
            mat={MAT.steel}
          />
        );
      })}
      {/* water pump screws */}
      {[0, 1, 2].map((i) => {
        const a = -0.6 + i * 2.1;
        return (
          <Cyl
            key={`wb${i}`}
            radius={0.0045}
            height={0.01}
            pos={[0.195 + Math.cos(a) * 0.035, 0.375 + Math.sin(a) * 0.035, 0.151]}
            rot={[Math.PI / 2, 0, 0]}
            radial={6}
            mat={MAT.steel}
          />
        );
      })}
      {/* sensors + injector */}
      <Cyl radius={0.011} height={0.022} pos={[-0.02, 0.49, -0.115]} rot={[Math.PI / 2, 0, 0]} radial={10} mat={MAT.steelDark} />
      <Cyl radius={0.008} height={0.016} pos={[0.06, 0.345, -0.122]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.plasticBlack} />
      <RB size={[0.036, 0.028, 0.028]} pos={[0.078, 0.755, 0.042]} radius={0.006} mat={MAT.plasticBlack} />
      <RB size={[0.026, 0.032, 0.02]} pos={[0.038, 0.772, -0.032]} radius={0.006} mat={MAT.plasticBlack} />
      <Tube
        points={[
          [0.09, 0.742, -0.028],
          [0.045, 0.72, -0.06],
          [-0.01, 0.68, -0.085],
          [-0.03, 0.63, -0.1],
        ]}
        radius={0.0055}
        mat={MAT.hose}
        segments={14}
        radial={6}
      />
      <Rod a={[0.208, 0.4, 0.14]} b={[0.218, 0.412, 0.139]} r={0.0135} mat={MAT.steelDark} radial={10} />
      <Rod a={[0.342, 0.496, 0.12]} b={[0.352, 0.504, 0.118]} r={0.0135} mat={MAT.steelDark} radial={10} />
      <Rod a={[0.196, 0.305, 0.104]} b={[0.206, 0.301, 0.102]} r={0.0125} mat={MAT.steelDark} radial={10} />
      {/* starter cable */}
      <Tube
        points={[
          [0.06, 0.325, 0.07],
          [0.015, 0.36, 0.075],
          [-0.04, 0.5, 0.075],
          [-0.085, 0.64, 0.06],
        ]}
        radius={0.0055}
        mat={MAT.rubberSoft}
        segments={20}
        radial={6}
      />
      <RB size={[0.018, 0.014, 0.018]} pos={[0.075, 0.328, 0.068]} radius={0.004} mat={MAT.redAno} />
      {/* coolant expansion tank (left) */}
      <RB size={[0.085, 0.08, 0.055]} pos={[0.03, 0.565, -0.105]} radius={0.016} mat={MAT.plasticWhite} />
      <Cyl radius={0.017} height={0.014} pos={[0.045, 0.61, -0.105]} radial={14} mat={MAT.blackAno} />
      <Tube
        points={[
          [0.02, 0.53, -0.11],
          [0.08, 0.49, -0.125],
          [0.15, 0.46, -0.12],
        ]}
        radius={0.006}
        mat={MAT.rubberHose}
        segments={10}
        radial={6}
      />
      {/* ECU + fuse box under the rear seat */}
      <RB size={[0.1, 0.042, 0.085]} pos={[-0.3, 0.745, 0.0]} radius={0.008} mat={MAT.plasticBlack} />
      <RB size={[0.03, 0.024, 0.05]} pos={[-0.257, 0.743, 0.0]} radius={0.005} mat={MAT.plasticGrey} />
      <RB size={[0.06, 0.04, 0.045]} pos={[-0.365, 0.755, -0.04]} radius={0.008} mat={MAT.plasticMatte} />

      {/* Schriftzuege auf den Motordeckeln */}
      <TextDecal
        text="YAMAHA"
        width={0.082}
        height={0.015}
        pos={[0.045, 0.463, 0.1605]}
        color="#1c2228"
        italic={false}
        weight={800}
        letterSpacing={0.05}
      />
      <TextDecal
        text="YAMAHA"
        width={0.07}
        height={0.013}
        pos={[0.045, 0.46, -0.148]}
        rot={[0, Math.PI, 0]}
        color="#aab2b9"
        italic={false}
        weight={800}
        letterSpacing={0.05}
      />
      {/* Oel-Einfuellschraube + Kupplungsdeckel-Nieten */}
      {[0, 1, 2, 3, 4].map((i) => {
        const a = -0.5 + i * 0.62;
        return (
          <Cyl
            key={`cov${i}`}
            radius={0.005}
            height={0.008}
            pos={[0.045 + Math.cos(a) * 0.064, 0.415 + Math.sin(a) * 0.064, 0.1595]}
            rot={[Math.PI / 2, 0, 0]}
            radial={6}
            mat={MAT.steelDark}
          />
        );
      })}
    </group>
  );
}

function Radiator() {
  return (
    <group position={[0.365, 0.61, 0]} rotation={[0, 0, deg(-9)]}>
      <RB size={[0.046, 0.34, 0.3]} radius={0.012} mat={MAT.aluDark} />
      <RB size={[0.01, 0.305, 0.255]} pos={[0.027, 0, 0]} radius={0.004} mat={MAT.steelBlue} />
      {Array.from({ length: 13 }).map((_, i) => (
        <RB key={i} size={[0.006, 0.006, 0.255]} pos={[0.034, -0.144 + i * 0.024, 0]} radius={0.002} mat={MAT.steelDark} />
      ))}
      <RB size={[0.056, 0.345, 0.036]} pos={[0, 0, 0.146]} radius={0.012} mat={MAT.plasticBlack} />
      <RB size={[0.056, 0.345, 0.036]} pos={[0, 0, -0.146]} radius={0.012} mat={MAT.plasticBlack} />
      <Cyl radius={0.023} height={0.022} pos={[-0.01, 0.18, -0.07]} radial={14} mat={MAT.alu} />
      <Cyl radius={0.028} height={0.008} pos={[-0.01, 0.168, -0.07]} radial={14} mat={MAT.steelDark} />
      {/* fan (rear) */}
      <Cyl radius={0.098} height={0.026} pos={[-0.043, -0.01, 0.02]} rot={[0, 0, Math.PI / 2]} radial={24} mat={MAT.plasticBlack} />
      <Cyl radius={0.03} height={0.04} pos={[-0.05, -0.01, 0.02]} rot={[0, 0, Math.PI / 2]} radial={16} mat={MAT.aluDark} />
      {Array.from({ length: 5 }).map((_, i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <RB
            key={i}
            size={[0.008, 0.075, 0.03]}
            pos={[-0.03, -0.01 + Math.sin(a) * 0.055, 0.02 + Math.cos(a) * 0.055]}
            rot={[a, 0, 0]}
            radius={0.003}
            mat={MAT.plasticMatte}
          />
        );
      })}
      {/* guard slats */}
      {[-0.1, -0.064, -0.028, 0.008, 0.044, 0.08].map((z, i) => (
        <RB key={i} size={[0.008, 0.29, 0.009]} pos={[0.04, 0, z]} radius={0.003} mat={MAT.plasticBlack} />
      ))}
      <RB size={[0.01, 0.012, 0.3]} pos={[0.043, 0.02, 0]} radius={0.003} mat={MAT.plasticBlack} />
      <RB size={[0.01, 0.012, 0.3]} pos={[0.043, -0.11, 0]} radius={0.003} mat={MAT.plasticBlack} />
      {/* brackets */}
      {([1, -1] as const).map((s) => (
        <group key={`rb${s}`}>
          <RB size={[0.06, 0.032, 0.016]} pos={[0.0, 0.125, s * 0.166]} radius={0.006} mat={MAT.aluDark} />
          <Cyl radius={0.006} height={0.012} pos={[0.016, 0.125, s * 0.178]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steel} />
          <RB size={[0.05, 0.026, 0.014]} pos={[-0.005, -0.12, s * 0.166]} radius={0.005} mat={MAT.aluDark} />
        </group>
      ))}
      <Cyl radius={0.016} height={0.05} pos={[-0.005, 0.185, 0.095]} rot={[0, 0, 0.3]} radial={12} mat={MAT.rubberHose} />
      <Cyl radius={0.016} height={0.045} pos={[-0.005, -0.185, 0.095]} rot={[0, 0, 0.25]} radial={12} mat={MAT.rubberHose} />
      <Cyl radius={0.032} height={0.024} pos={[0.0, -0.165, -0.176]} rot={[Math.PI / 2, 0, 0]} radial={18} mat={MAT.plasticBlack} />
      <RB size={[0.035, 0.014, 0.018]} pos={[0.0, -0.135, -0.16]} radius={0.004} mat={MAT.steelDark} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Exhaust: header under the engine + black right-side muffler         */
/* ------------------------------------------------------------------ */

function Exhaust({ mode }: { mode: KitProps['state']['exhaust'] }) {
  if (mode === 'removed') return null;
  const header: Vec3[] = [
    [0.255, 0.692, 0.02],
    [0.318, 0.64, 0.035],
    [0.338, 0.52, 0.06],
    [0.3, 0.36, 0.08],
    [0.2, 0.255, 0.1],
    [0.05, 0.215, 0.125],
    [-0.08, 0.25, 0.155],
    [-0.165, 0.315, 0.185],
  ];
  const headerMat = metal('#3c3833', 0.42);
  return (
    <group>
      <Tube points={header} radius={0.0155} mat={headerMat} segments={44} radial={12} />
      <Cyl radius={0.033} height={0.016} pos={[0.245, 0.706, 0.02]} rot={[0, 0, deg(-55)]} radial={14} mat={MAT.steelDark} />
      <Cyl radius={0.008} height={0.035} pos={[0.33, 0.455, 0.085]} rot={[0, 0, 0.4]} radial={8} mat={MAT.steel} />
      <Tube
        points={[
          [0.33, 0.455, 0.085],
          [0.29, 0.55, 0.1],
          [0.235, 0.6, 0.065],
          [0.185, 0.58, 0.04],
        ]}
        radius={0.0035}
        mat={MAT.hose}
        segments={16}
        radial={6}
      />
      {([0.046, -0.004] as const).map((z) => (
        <Cyl key={z} radius={0.0075} height={0.02} pos={[0.252, 0.716, z]} rot={[0, 0, deg(-55)]} radial={6} mat={MAT.steelDark} />
      ))}
      {/* Auspufffedern: Krueemmerflansch + Daempferuebergang */}
      <Spring a={[0.262, 0.708, 0.058]} b={[0.288, 0.684, 0.034]} radius={0.0055} coils={6} wire={0.0016} mat={MAT.steel} samples={8} />
      <Spring a={[0.262, 0.706, -0.016]} b={[0.288, 0.686, -0.036]} radius={0.0055} coils={6} wire={0.0016} mat={MAT.steel} samples={8} />
      <Spring a={[-0.128, 0.296, 0.202]} b={[-0.176, 0.34, 0.196]} radius={0.006} coils={7} wire={0.0018} mat={MAT.steel} samples={8} />
      {/* Hitzeblech am Kruemmer + Lambdasonde */}
      <Cyl radius={0.012} height={0.03} pos={[0.334, 0.545, 0.075]} rot={[0, 0, 0.35]} radial={10} mat={MAT.steelDark} />
      <Rod a={[0.334, 0.545, 0.075]} b={[0.318, 0.56, 0.04]} r={0.003} mat={MAT.steel} radial={6} />

      {/* Verbindungsrohr vom Kruemmer zum Daempfer */}
      <Tube
        points={[
          [-0.150, 0.312, 0.182],
          [-0.215, 0.336, 0.172],
          [-0.285, 0.376, 0.170],
        ]}
        radius={0.024}
        mat={headerMat}
        segments={10}
        radial={12}
      />

      {mode === 'stock' && (
        <>
          {/* Grosser runder schwarzer Daempfer, rund 20 Grad nach hinten oben geneigt */}
          <Rod
            a={[-0.275, 0.372, 0.170]}
            b={[-0.630, 0.498, 0.176]}
            r={0.050}
            r2={0.057}
            mat={paint('#0b0d10', { metal: 0.3, rough: 0.36, clear: 0.62, clearRough: 0.16 })}
            radial={26}
          />
          {/* Gebuerstete Alu-Endkappe mit dunklem Auslass */}
          <Rod a={[-0.632, 0.498, 0.176]} b={[-0.702, 0.524, 0.178]} r={0.056} r2={0.05} mat={metal('#6e767d', 0.34)} radial={26} />
          <Rod a={[-0.702, 0.524, 0.178]} b={[-0.712, 0.528, 0.178]} r={0.05} r2={0.042} mat={MAT.blackAno} radial={24} />
          <Rod a={[-0.71, 0.527, 0.178]} b={[-0.718, 0.53, 0.178]} r={0.033} mat={MAT.plasticBlack} radial={20} />
          {/* Klemmband vorn + Mittelband mit Niete */}
          <Cyl radius={0.054} height={0.022} pos={[-0.296, 0.380, 0.170]} rot={[0, 0, deg(70.5)]} radial={24} mat={MAT.steelDark} />
          <Cyl radius={0.0605} height={0.016} pos={[-0.452, 0.436, 0.173]} rot={[0, 0, deg(70.5)]} radial={24} mat={paint('#15191d', { metal: 0.35, rough: 0.4 })} />
          <Bolt pos={[-0.452, 0.436, 0.231]} r={0.0045} h={0.008} mat={MAT.steelDark} />
          {/* Halterung am Rahmen */}
          <Rod a={[-0.430, 0.466, 0.185]} b={[-0.400, 0.630, 0.085]} r={0.009} mat={MAT.steelDark} radial={8} />
          <Bolt pos={[-0.400, 0.635, 0.100]} r={0.006} h={0.012} />
          <RB size={[0.050, 0.022, 0.030]} pos={[-0.432, 0.468, 0.182]} radius={0.006} mat={MAT.steelDark} />
        </>
      )}

      {mode === 'short' && (
        <>
          <Rod a={[-0.275, 0.372, 0.180]} b={[-0.520, 0.462, 0.186]} r={0.049} r2={0.055} mat={metal('#a8afb5', 0.3)} radial={24} />
          <Rod a={[-0.516, 0.460, 0.186]} b={[-0.566, 0.479, 0.188]} r={0.056} r2={0.046} mat={MAT.blackAno} radial={24} />
          <Rod a={[-0.564, 0.478, 0.188]} b={[-0.574, 0.482, 0.188]} r={0.032} mat={MAT.plasticBlack} radial={18} />
          <Cyl radius={0.0525} height={0.02} pos={[-0.296, 0.380, 0.180]} rot={[0, 0, deg(69.9)]} radial={22} mat={MAT.steelDark} />
          <Rod a={[-0.430, 0.466, 0.19]} b={[-0.400, 0.630, 0.085]} r={0.009} mat={MAT.steelDark} radial={8} />
          <Bolt pos={[-0.400, 0.635, 0.100]} r={0.006} h={0.012} />
        </>
      )}

      {mode === 'race' && (
        <>
          <Rod a={[-0.275, 0.385, 0.186]} b={[-0.600, 0.510, 0.190]} r={0.058} r2={0.050} mat={metal('#c0c4c7', 0.28)} radial={24} />
          <Cyl radius={0.052} height={0.024} pos={[-0.612, 0.514, 0.190]} rot={[0, 0, deg(68.9)]} radial={22} mat={MAT.plasticBlack} />
          <Rod a={[-0.616, 0.512, 0.190]} b={[-0.648, 0.526, 0.190]} r={0.028} mat={MAT.steelDark} radial={16} />
          <Cyl radius={0.061} height={0.016} pos={[-0.310, 0.399, 0.187]} rot={[0, 0, deg(68.9)]} radial={22} mat={MAT.plasticBlack} />
          <Rod a={[-0.430, 0.466, 0.19]} b={[-0.400, 0.630, 0.085]} r={0.009} mat={MAT.steelDark} radial={8} />
        </>
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Windscreen + mirrors                                                */
/* ------------------------------------------------------------------ */

function Windscreen() {
  const mScreen = glass('#1a232b', 0.5, 0.05);
  return (
    <group>
      <TaperedBody shape={SHAPES.screen} depth={0.25} mat={mScreen} bevel={0.004} bevelSeg={2} zK={taperScreen} />
      {/* dunkle Sockelleiste, die das Schild in die Nose-Oberkante einbindet */}
      <RB size={[0.085, 0.014, 0.25]} pos={[0.660, 0.918, 0]} rot={[0, 0, -0.42]} radius={0.005} mat={MAT.plasticMatte} />
      {([1, -1] as const).map((s) => (
        <group key={s}>
          <Cyl radius={0.005} height={0.006} pos={[0.668, 0.934, s * 0.110]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steel} />
          <Cyl radius={0.005} height={0.006} pos={[0.634, 0.980, s * 0.094]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steel} />
          <Cyl radius={0.005} height={0.006} pos={[0.572, 1.028, s * 0.080]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steel} />
        </group>
      ))}
    </group>
  );
}

function barGripEnd(side: 1 | -1, clipDrop: number) {
  const th = deg(RAKE);
  const inner = new THREE.Vector3(BAR_X + Math.sin(th) * 0.03, BAR_Y - 0.01, side * LEG_OFFSET);
  const outer = new THREE.Vector3(inner.x - 0.075, inner.y - 0.03 - clipDrop, inner.z + side * 0.19);
  const dir = outer.clone().sub(inner).normalize();
  const dist = Math.max(0.16, 0.32 - 0.085);
  const tubeEnd = inner.clone().addScaledVector(dir, dist);
  tubeEnd.y -= 0.005;
  const gripEnd = tubeEnd.clone().addScaledVector(dir, 0.118);
  return { tubeEnd, gripEnd, dir };
}

function FairingMirror({ side }: { side: 1 | -1 }) {
  const headRot: Vec3 = [0, -side * 0.3, 0.1];
  return (
    <group>
      {/* Sockel an der Nose-Schulter, seitlich neben dem Windschild */}
      <RB size={[0.06, 0.02, 0.042]} pos={[0.694, 0.918, side * 0.095]} rot={[0, 0, -0.36]} radius={0.007} mat={MAT.plasticBlack} />
      <Tube
        points={[
          [0.695, 0.922, side * 0.099],
          [0.692, 0.952, side * 0.155],
          [0.680, 0.984, side * 0.212],
          [0.664, 1.006, side * 0.262],
        ]}
        radius={0.0065}
        mat={MAT.plasticBlack}
        segments={16}
        radial={8}
      />
      {/* Flacher, tropfenfoermiger Spiegelkopf */}
      <RB size={[0.056, 0.058, 0.106]} pos={[0.646, 1.012, side * 0.308]} rot={headRot} radius={0.026} smoothness={4} mat={MAT.plasticBlack} />
      <RB size={[0.008, 0.044, 0.088]} pos={[0.622, 1.010, side * 0.30]} rot={headRot} radius={0.017} smoothness={3} mat={MAT.mirrorGlass} />
      <RB size={[0.036, 0.014, 0.044]} pos={[0.664, 0.992, side * 0.286]} rot={headRot} radius={0.006} mat={MAT.plasticBlack} />
    </group>
  );
}

function BarEndMirror({ side, clipDrop }: { side: 1 | -1; clipDrop: number }) {
  const { gripEnd } = barGripEnd(side, clipDrop);
  const bx = gripEnd.x - 0.005;
  const by = gripEnd.y + 0.055;
  const bz = gripEnd.z + side * 0.012;
  return (
    <group>
      <Rod a={[gripEnd.x, gripEnd.y, gripEnd.z - side * 0.004]} b={[bx, by + 0.02, bz]} r={0.0075} mat={MAT.aluDark} radial={8} />
      <Cyl radius={0.043} height={0.022} pos={[bx, by, bz]} rot={[0, 0, Math.PI / 2]} radial={22} mat={MAT.plasticBlack} />
      <Cyl radius={0.038} height={0.006} pos={[bx - 0.014, by, bz]} rot={[0, 0, Math.PI / 2]} radial={22} mat={MAT.mirrorGlass} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Lighting                                                            */
/* ------------------------------------------------------------------ */

function HeadlightLED({ accentMat }: { accentMat: Mat }) {
  return (
    <group>
      {/* Zentraler Projektor in der Nose-Spitze */}
      <RB size={[0.068, 0.066, 0.08]} pos={[0.844, 0.776, 0]} radius={0.02} mat={MAT.plasticBlack} />
      <Cyl radius={0.031} height={0.024} pos={[0.868, 0.774, 0]} rot={[0, 0, Math.PI / 2]} radial={20} mat={MAT.plasticBlack} />
      <Cyl radius={0.025} height={0.012} pos={[0.88, 0.774, 0]} rot={[0, 0, Math.PI / 2]} radial={20} mat={MAT.chrome} />
      <Cyl radius={0.021} height={0.012} pos={[0.886, 0.774, 0]} rot={[0, 0, Math.PI / 2]} radial={18} mat={MAT.lensWhite} />
      <Cyl radius={0.014} height={0.008} pos={[0.89, 0.774, 0]} rot={[0, 0, Math.PI / 2]} radial={16} mat={MAT.ledWhite} />
      {/* R7-Stil: zwei schmale, schraege LED-Positionsleuchten entlang der Nose-Schulter */}
      {([1, -1] as const).map((s) => (
        <group key={s}>
          <RB size={[0.13, 0.03, 0.026]} pos={[0.795, 0.842, s * 0.067]} rot={[0, s * 0.36, -0.57]} radius={0.009} mat={MAT.plasticBlack} />
          <RB size={[0.112, 0.011, 0.014]} pos={[0.797, 0.841, s * 0.072]} rot={[0, s * 0.36, -0.57]} radius={0.005} mat={MAT.ledPos} />
          {/* untere Lufteinlaesse */}
          <RB size={[0.026, 0.04, 0.038]} pos={[0.822, 0.72, s * 0.038]} rot={[0, s * 0.42, 0.24]} radius={0.01} mat={MAT.plasticMatte} />
          {/* Akzentlinie unter den LED-Streifen */}
          <RB size={[0.012, 0.006, 0.04]} pos={[0.812, 0.812, s * 0.066]} rot={[0, s * 0.33, -0.52]} radius={0.003} mat={accentMat} />
        </group>
      ))}
      <RB size={[0.036, 0.022, 0.06]} pos={[0.832, 0.712, 0]} radius={0.009} mat={MAT.plasticMatte} />
    </group>
  );
}

function HeadlightRound() {
  return (
    <group>
      <Cyl radius={0.062} height={0.045} pos={[0.858, 0.79, 0]} rot={[0, 0, Math.PI / 2]} radial={26} mat={MAT.plasticBlack} />
      <Cyl radius={0.054} height={0.016} pos={[0.884, 0.79, 0]} rot={[0, 0, Math.PI / 2]} radial={26} mat={MAT.chrome} />
      <Cyl radius={0.047} height={0.014} pos={[0.892, 0.79, 0]} rot={[0, 0, Math.PI / 2]} radial={26} mat={MAT.lensWhite} />
      <Ring radius={0.036} tube={0.006} pos={[0.9, 0.79, 0]} rot={[0, Math.PI / 2, 0]} mat={MAT.ledPos} radial={10} tubular={40} />
      <Cyl radius={0.013} height={0.014} pos={[0.9, 0.79, 0]} rot={[0, 0, Math.PI / 2]} radial={16} mat={MAT.ledBright} />
    </group>
  );
}

function NakedHeadlight({ round }: { round: boolean }) {
  return (
    <group>
      <Rod a={[0.41, 0.86, 0.05]} b={[0.54, 0.865, 0.05]} r={0.01} mat={MAT.aluDark} radial={8} />
      <Rod a={[0.41, 0.86, -0.05]} b={[0.54, 0.865, -0.05]} r={0.01} mat={MAT.aluDark} radial={8} />
      {round ? (
        <>
          <Cyl radius={0.075} height={0.075} pos={[0.575, 0.86, 0]} rot={[0, 0, Math.PI / 2]} radial={26} mat={MAT.plasticBlack} />
          <Cyl radius={0.065} height={0.02} pos={[0.617, 0.86, 0]} rot={[0, 0, Math.PI / 2]} radial={26} mat={MAT.chrome} />
          <Cyl radius={0.056} height={0.014} pos={[0.625, 0.86, 0]} rot={[0, 0, Math.PI / 2]} radial={26} mat={MAT.lensWhite} />
          <Ring radius={0.043} tube={0.006} pos={[0.635, 0.86, 0]} rot={[0, Math.PI / 2, 0]} mat={MAT.ledPos} radial={10} tubular={40} />
        </>
      ) : (
        <>
          <RB size={[0.085, 0.1, 0.17]} pos={[0.57, 0.86, 0]} radius={0.03} mat={MAT.plasticBlack} />
          <RB size={[0.012, 0.05, 0.12]} pos={[0.618, 0.862, 0]} radius={0.012} mat={MAT.ledWhite} />
          {([1, -1] as const).map((s) => (
            <RB key={s} size={[0.012, 0.014, 0.045]} pos={[0.614, 0.888, s * 0.062]} rot={[s * -0.3, 0, 0]} radius={0.006} mat={MAT.ledPos} />
          ))}
          <RB size={[0.02, 0.06, 0.1]} pos={[0.615, 0.808, 0]} radius={0.01} mat={MAT.plasticMatte} />
        </>
      )}
      {/* small TFT */}
      <RB size={[0.035, 0.075, 0.13]} pos={[0.475, 0.965, 0]} rot={[0, 0, -0.55]} radius={0.012} mat={MAT.plasticBlack} />
      <RB size={[0.006, 0.05, 0.1]} pos={[0.458, 0.974, 0]} rot={[0, 0, -0.55]} radius={0.004} mat={MAT.display} />
      {([1, -1] as const).map((s) => (
        <group key={s}>
          <Rod a={[0.565, 0.84, s * 0.08]} b={[0.57, 0.835, s * 0.145]} r={0.006} mat={MAT.plasticBlack} radial={8} />
          <RB size={[0.03, 0.022, 0.034]} pos={[0.575, 0.833, s * 0.16]} radius={0.008} mat={MAT.plasticBlack} />
          <RB size={[0.024, 0.014, 0.024]} pos={[0.592, 0.833, s * 0.162]} radius={0.006} mat={MAT.lensAmber} />
        </group>
      ))}
    </group>
  );
}

function TailLight({ round, hidden }: { round: boolean; hidden: boolean }) {
  if (hidden) return null;
  return (
    <group>
      {round ? (
        <>
          <Cyl radius={0.03} height={0.03} pos={[-0.876, 0.856, 0]} rot={[0, 0, Math.PI / 2]} radial={18} mat={MAT.chrome} />
          <Cyl radius={0.024} height={0.012} pos={[-0.892, 0.856, 0]} rot={[0, 0, Math.PI / 2]} radial={18} mat={MAT.lensRed} />
          <Cyl radius={0.016} height={0.008} pos={[-0.899, 0.856, 0]} rot={[0, 0, Math.PI / 2]} radial={14} mat={MAT.ledRed} />
        </>
      ) : (
        <>
          <Extrude shape={SHAPES.tailLight} depth={0.07} mat={MAT.lensRed} bevel={0.005} bevelSeg={2} />
          <RB size={[0.01, 0.01, 0.05]} pos={[-0.888, 0.854, 0]} rot={[0, 0, -0.3]} radius={0.003} mat={MAT.ledRed} />
        </>
      )}
    </group>
  );
}

function PlateHolder() {
  // Short black arm that leaves the tail tip almost horizontally; plate hangs
  // below its rear end, indicators sit on short stalks right next to the plate.
  return (
    <group>
      <Tube points={[[-0.775, 0.874, 0], [-0.865, 0.866, 0], [-0.952, 0.842, 0]]} radius={0.013} mat={MAT.plasticBlack} segments={14} radial={8} />
      <RB size={[0.05, 0.036, 0.05]} pos={[-0.955, 0.837, 0]} radius={0.01} mat={MAT.plasticBlack} />
      <RB size={[0.016, 0.078, 0.075]} pos={[-0.958, 0.795, 0]} rot={[0, 0, 0.12]} radius={0.008} mat={MAT.plasticBlack} />
      <RB size={[0.012, 0.118, 0.196]} pos={[-0.966, 0.782, 0]} rot={[0, 0, 0.12]} radius={0.009} mat={MAT.plasticBlack} />
      <RB size={[0.008, 0.105, 0.178]} pos={[-0.974, 0.783, 0]} rot={[0, 0, 0.12]} radius={0.006} mat={MAT.plasticWhite} />
      <TextDecal text="JO-FE" width={0.125} height={0.036} pos={[-0.98, 0.784, 0]} rot={[0, -Math.PI / 2, 0.12]} color="#101418" italic={false} font="condensed" />
      <RB size={[0.014, 0.03, 0.07]} pos={[-1.002, 0.694, 0]} rot={[0, 0, 0.12]} radius={0.006} mat={MAT.reflectorRed} />
      <RB size={[0.02, 0.012, 0.06]} pos={[-0.928, 0.862, 0]} radius={0.004} mat={MAT.plasticBlack} />
      <RB size={[0.01, 0.006, 0.044]} pos={[-0.939, 0.859, 0]} radius={0.002} mat={MAT.ledWhite} />
      {([1, -1] as const).map((s) => (
        <group key={s}>
          <Rod a={[-0.945, 0.832, s * 0.07]} b={[-0.978, 0.806, s * 0.152]} r={0.006} mat={MAT.plasticBlack} radial={8} />
          <RB size={[0.03, 0.022, 0.05]} pos={[-0.981, 0.803, s * 0.168]} radius={0.008} mat={MAT.plasticBlack} />
          <RB size={[0.018, 0.016, 0.036]} pos={[-0.998, 0.803, s * 0.176]} radius={0.006} mat={MAT.lensWhite} />
          <RB size={[0.008, 0.01, 0.018]} pos={[-1.007, 0.803, s * 0.177]} radius={0.004} mat={MAT.ledAmber} />
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Tank, tail and seat shells                                          */
/* ------------------------------------------------------------------ */

/* Factory livery graphics (canvas textures): tank slashes + side fairing wordmark. */
const drawTankGraphic = (ctx: CanvasRenderingContext2D, _w: number, h: number) => {
  ctx.fillStyle = '#0e2199';
  ctx.beginPath();
  ctx.moveTo(196, 0);
  ctx.lineTo(292, 0);
  ctx.lineTo(168, h);
  ctx.lineTo(72, h);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(338, 0);
  ctx.lineTo(386, 0);
  ctx.lineTo(262, h);
  ctx.lineTo(214, h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#35c9ea';
  ctx.beginPath();
  ctx.moveTo(420, 0);
  ctx.lineTo(444, 0);
  ctx.lineTo(320, h);
  ctx.lineTo(296, h);
  ctx.closePath();
  ctx.fill();
};

const drawFairingLogo = (ctx: CanvasRenderingContext2D, _w: number, _h: number) => {
  // White italic R125 wordmark painted directly on the blue fairing, with a
  // cyan underline swoosh sweeping forward underneath (as on the factory bike).
  drawSkewText(ctx, 'R125', 512, 118, 196, '#ffffff', { italic: true, skew: 0.2, spacing: 4 });
  ctx.fillStyle = '#35c9ea';
  ctx.beginPath();
  ctx.moveTo(140, 226);
  ctx.quadraticCurveTo(520, 238, 900, 214);
  ctx.lineTo(900, 240);
  ctx.quadraticCurveTo(520, 266, 140, 252);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(140, 258);
  ctx.lineTo(820, 248);
  ctx.lineTo(820, 258);
  ctx.lineTo(140, 266);
  ctx.closePath();
  ctx.fill();
};

function TankShell({
  mTank,
  mRed,
  mAccent,
  isWhite,
  decor,
  mDecor,
}: {
  mTank: Mat;
  mRed: Mat;
  mAccent: Mat;
  isWhite: boolean;
  decor: KitProps['decor'];
  mDecor: Mat;
}) {
  return (
    <group>
      <Extrude shape={SHAPES.tankCore} depth={0.292} mat={mTank} bevel={0.038} bevelSeg={4} pos={[0, 0, 0]} curveSegments={18} />
      {([1, -1] as const).map((s) => (
        <group key={s}>
          <Extrude shape={SHAPES.tankSide} depth={0.044} mat={mTank} bevel={0.016} bevelSeg={3} pos={[0, 0, s * 0.138]} />
          {isWhite && <Extrude shape={SHAPES.tankRedSide} depth={0.007} mat={mRed} bevel={0.002} pos={[0, 0, s * 0.1625]} />}
          {!isWhite && !decor && (
            <GraphicDecal
              id="r125-tank-graphic"
              px={[512, 140]}
              width={0.25}
              height={0.065}
              pos={[0.25, 0.868, s * 0.1645]}
              rot={[0, s === 1 ? 0 : Math.PI, 0]}
              draw={drawTankGraphic}
            />
          )}
          {decor && <RB size={[0.16, 0.03, 0.006]} pos={[0.23, 0.898, s * 0.163]} rot={[0, 0, -0.18]} radius={0.003} mat={mDecor} />}
          <RB size={[0.115, 0.055, 0.008]} pos={[0.035, 0.8, s * 0.1635]} rot={[0, 0, -0.35]} radius={0.012} mat={MAT.plasticMatte} />
          <BadgeDecal text="Y" size={0.046} pos={[0.362, 0.874, s * 0.1645]} rot={[0, s === 1 ? 0 : Math.PI, 0]} color="#f4f6f8" bg="#0b0e11" ring="#c3cad0" />
          {[0, 1, 2].map((i) => (
            <RB key={i} size={[0.058, 0.009, 0.006]} pos={[0.318 - i * 0.014, 0.912 - i * 0.004, s * 0.163]} rot={[0, 0, 1.15]} radius={0.003} mat={MAT.plasticBlack} />
          ))}
          <Bolt pos={[0.3, 0.79, s * 0.1635]} r={0.005} h={0.01} />
        </group>
      ))}
      {isWhite && <Extrude shape={SHAPES.tankRedTop} depth={0.13} mat={mRed} bevel={0.012} bevelSeg={3} pos={[0, 0, 0]} />}
      {decor && <RB size={[0.2, 0.008, 0.07]} pos={[0.2, 0.954, 0]} rot={[0, 0, -0.05]} radius={0.003} mat={mDecor} />}
      {/* fuel filler */}
      <Cyl radius={0.042} height={0.012} pos={[0.255, 0.95, 0]} radial={26} mat={MAT.steelDark} />
      <Cyl radius={0.033} height={0.01} pos={[0.255, 0.956, 0]} radial={22} mat={MAT.alu} />
      <Cyl radius={0.007} height={0.012} pos={[0.255, 0.962, 0.014]} radial={8} mat={MAT.steelDark} />
      {Array.from({ length: 5 }).map((_, i) => {
        const a = (i / 5) * Math.PI * 2 + 0.3;
        return <Cyl key={i} radius={0.004} height={0.005} pos={[0.255 + Math.cos(a) * 0.047, 0.949, Math.sin(a) * 0.047]} radial={6} mat={MAT.steel} />;
      })}
    </group>
  );
}

function TailShell({
  mTail,
  mRed,
  mAccent,
  mDecalColor,
  isWhite,
  decor,
  mDecor,
}: {
  mTail: Mat;
  mRed: Mat;
  mAccent: Mat;
  mDecalColor: string;
  isWhite: boolean;
  decor: KitProps['decor'];
  mDecor: Mat;
}) {
  return (
    <group>
      <TaperedBody shape={SHAPES.tailCowl} depth={0.175} mat={mTail} bevel={0.018} bevelSeg={4} zK={taperTail} />
      <TaperedBody shape={SHAPES.tailUnder} depth={0.14} mat={MAT.plasticMatte} bevel={0.01} bevelSeg={2} zK={taperTail} />
      {([1, -1] as const).map((s) => (
        <group key={s}>
          {isWhite && (
            <TaperedBody shape={SHAPES.tailRed} depth={0.014} mat={mRed} bevel={0.003} bevelSeg={2} zK={taperTail} pos={[0, 0, s * 0.045]} />
          )}
          {!isWhite && !decor && (
            <RB size={[0.13, 0.009, 0.004]} pos={[-0.67, 0.868, s * 0.069]} rot={[0, s === 1 ? -0.12 : 0.12, 0.17]} radius={0.003} mat={mAccent} />
          )}
          {decor && <RB size={[0.15, 0.02, 0.005]} pos={[-0.63, 0.856, s * 0.074]} rot={[0, s === 1 ? -0.12 : 0.12, 0.17]} radius={0.003} mat={mDecor} />}
          <TextDecal
            text="R125"
            width={0.075}
            height={0.022}
            pos={[-0.7, 0.85, s * 0.065]}
            rot={[0, s === 1 ? -0.15 : Math.PI + 0.15, s === 1 ? -0.22 : 0.22]}
            color={mDecalColor}
            italic
            font="display"
          />
          <Bolt pos={[-0.4, 0.824, s * 0.089]} r={0.0045} h={0.008} />
          <Bolt pos={[-0.8, 0.856, s * 0.051]} r={0.0045} h={0.008} />
        </group>
      ))}
      <RB size={[0.26, 0.022, 0.1]} pos={[-0.46, 0.742, 0]} rot={[0, 0, 0.12]} radius={0.011} mat={MAT.plasticMatte} />
      {([1, -1] as const).map((s) => (
        <Rod key={s} a={[-0.34, 0.8, s * 0.066]} b={[-0.77, 0.86, s * 0.036]} r={0.01} mat={MAT.frameBlack} radial={8} />
      ))}
      {/* Sozius-Halteband ueber dem Beifahrersitz */}
      <RB size={[0.03, 0.014, 0.134]} pos={[-0.486, 0.893, 0]} rot={[0, 0, 0.08]} radius={0.005} mat={MAT.plasticMatte} />
      {([1, -1] as const).map((s) => (
        <Bolt key={`stb${s}`} pos={[-0.486, 0.902, s * 0.062]} r={0.004} h={0.007} mat={MAT.steelDark} />
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

function YamahaR125({ state, decor, selectedSlot, onSelectSlot }: KitProps) {
  const liv: Livery = liveryFor(META, decor);
  const base = liv.primary.toUpperCase();
  const isWhite = !decor && (base === '#F8F7F7' || base === '#F3F4F6');
  const isBlack = !decor && (base === '#000000' || base === '#0A0A0A' || base === '#111111');
  const isBlue = !decor && !isWhite && !isBlack;

  const mPrimary = paint(isWhite ? '#f4f3f1' : liv.primary, { metal: isWhite ? 0.25 : 0.62, rough: isWhite ? 0.24 : 0.28 });
  const mTank = mPrimary;
  const mRed = paint(RED, { metal: 0.42, rough: 0.3 });
  const mNose = isWhite ? mRed : mPrimary;
  const mDark = paint('#0a0c0f', { metal: 0.35, rough: 0.34 });
  const mFrame = paint('#0c0e11', { metal: 0.4, rough: 0.4 });
  const mAccent = decor ? paint(liv.accent, { metal: 0.2, rough: 0.3 }) : isWhite ? mRed : isBlack ? metal('#aeb7c0', 0.32) : paint(CYAN, { metal: 0.25, rough: 0.3 });
  const mDecor = paint(liv.accent, { metal: 0.2, rough: 0.3 });
  const mainDecalColor = decor ? '#ffffff' : isWhite ? RED : isBlack ? '#c8d0d7' : '#f5f9fc';
  const mainDecalStroke = decor ? '#0a0d12' : isWhite ? '#ffffff' : isBlack ? '#101418' : '#0b1f63';
  const tailDecalColor = decor ? '#ffffff' : isWhite ? '#1a1d21' : '#f5f9fc';
  const mFender = isWhite ? mRed : isBlack ? mDark : mPrimary;
  const mBelly = isWhite ? MAT.plasticMatte : mPrimary;
  const mSwing = paint('#14181d', { metal: 0.45, rough: 0.34 });
  const mWheel = anodized(isBlue ? '#1a2fc4' : '#0b0e12', 0.3);
  const mSpoke = metal(isBlue ? '#2338d4' : '#16191e', 0.32, 0.85);
  const mWheelEdge = metal(isBlue ? '#4a5ee8' : '#2c3238', 0.3, 0.9);
  const mSeat = paint('#0d0f11', { matte: true, metal: 0.05, rough: 0.7, clear: 0.12, envMapIntensity: 0.35 });

  const pick = (slot: string) => ({ slot, selectedSlot, onSelectSlot });
  const fairingOn = state.bodywork !== 'removed';
  const naked = state.bodywork === 'alt';
  const fullFairing = fairingOn && !naked;
  const tyreKind = state.tires === 'alt' ? 'semi' : 'street';
  const wheelsOn = state.wheels !== 'removed';
  const spokeAlt = state.wheels === 'alt';
  const frontBrakeR = state.brakes === 'alt' ? 0.158 : 0.146;
  const rearBrakeR = state.brakes === 'alt' ? 0.118 : 0.11;
  const fDiscZ = F_HUB / 2 + 0.028;
  const rDiscZ = R_HUB / 2 + 0.028;
  const clipDrop = state.handlebar === 'alt' ? 0.085 : 0.045;
  const barsOn = state.handlebar !== 'removed';
  const barEndMirrors = state.mirrors === 'alt' || naked || state.bodywork === 'removed';
  const sprocketR = state.drivetrain === 'gear45' ? 0.104 : 0.092;
  const goldDrive = state.drivetrain === 'gold';
  const driveOn = state.drivetrain !== 'removed';
  const suspensionOn = state.suspension !== 'removed';
  const forkUpper = state.suspension === 'alt' ? MAT.blackAno : MAT.gold;
  const forkLower = state.suspension === 'alt' ? MAT.goldSoft : MAT.gold;
  const forkCap = state.suspension === 'alt' ? MAT.gold : MAT.alu;
  const fenderOn = state.fender !== 'removed';
  const fenderShort = state.fender === 'alt';
  const seatOn = state.seat !== 'removed';
  const comfort = state.seat === 'alt';

  const barR = barGripEnd(1, clipDrop);
  const barL = barGripEnd(-1, clipDrop);
  const throttleA: Vec3 = [barR.tubeEnd.x + 0.01, barR.tubeEnd.y + 0.022, barR.tubeEnd.z - 0.024];
  const throttleB: Vec3 = [barR.tubeEnd.x + 0.004, barR.tubeEnd.y + 0.014, barR.tubeEnd.z - 0.038];
  const clutchC: Vec3 = [barL.tubeEnd.x + 0.01, barL.tubeEnd.y + 0.022, barL.tubeEnd.z + 0.024];
  // Aussenflaeche der Verkleidung an (x, y): Taper + kleine Zugabe, damit Decals aufliegen.
  const fairFace = (x: number, y: number) => FAIR_Z + (FAIR_D / 2 + 0.004) * taperFairing(x, y);
  const decalFace = fairFace(0.32, 0.69) + 0.006;

  return (
    <group name="yamaha-r125-2026">
      {/* ------------------------------ Chassis ----------------------------- */}
      <DeltaFrame />

      <PickGroup {...pick('suspension')}>
        {suspensionOn && (
          <>
            <Swingarm
              pivotX={-0.128}
              pivotY={0.425}
              axleX={REAR_X}
              axleY={R_Y}
              armMat={mSwing}
              armWidth={0.105}
              armHeight={0.085}
              armThickness={0.036}
              brace
              underBrace
              adjusterMat={MAT.aluDark}
            />
            <Monoshock top={[-0.19, 0.73]} bottom={[-0.125, 0.425]} z={0.01} springMat={MAT.springBlack} bodyMat={MAT.aluDark} springRadius={0.038} />
            <FrontFork
              axleX={FRONT_X}
              axleY={F_Y}
              rakeDeg={RAKE}
              length={FORK_LEN}
              usd
              legOffset={LEG_OFFSET}
              upperMat={forkUpper}
              lowerMat={forkLower}
              clampMat={MAT.aluBlack}
              capMat={forkCap}
              clampTop={0.94}
              clampLow={0.81}
            />
            {([1, -1] as const).map((s) => {
              const rf = forkPoint(FRONT_X, F_Y, RAKE, FORK_LEN, 0.2);
              return (
                <group key={`fk${s}`}>
                  <RB size={[0.016, 0.04, 0.008]} pos={[rf[0], rf[1], s * (LEG_OFFSET + 0.019)]} rot={[0, 0, deg(RAKE)]} radius={0.003} mat={MAT.reflectorAmber} />
                  <Cyl radius={0.017} height={0.012} pos={[FRONT_X, F_Y, s * (LEG_OFFSET + 0.024)]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steelDark} />
                </group>
              );
            })}
            {/* linkage plates */}
            <RB size={[0.05, 0.14, 0.018]} pos={[-0.15, 0.45, 0.062]} rot={[0, 0, 0.4]} radius={0.008} mat={MAT.aluDark} />
            <Rod a={[-0.19, 0.46, 0.06]} b={[-0.125, 0.415, 0.05]} r={0.012} mat={MAT.steelDark} radial={10} />
            <ForkDetails />
          </>
        )}
      </PickGroup>

      {/* engine + radiator */}
      <Engine4T />
      <Radiator />

      {/* ------------------------- Hoses and cables ------------------------- */}
      <Tube
        points={[
          [0.408, 0.868, 0.152],
          [0.44, 0.78, 0.14],
          [0.49, 0.62, 0.128],
          [0.535, 0.48, 0.118],
          [0.555, 0.405, 0.112],
        ]}
        radius={0.0042}
        mat={MAT.steelDark}
        segments={26}
        radial={6}
      />
      <Cyl radius={0.0075} height={0.022} pos={[0.408, 0.862, 0.152]} rot={[0.45, 0.2, Math.PI / 2]} radial={8} mat={MAT.steel} />
      <Tube
        points={[
          [0.09, 0.43, 0.125],
          [-0.08, 0.45, 0.12],
          [-0.28, 0.46, 0.112],
          [-0.46, 0.4, 0.112],
          [-0.55, 0.378, 0.118],
        ]}
        radius={0.0042}
        mat={MAT.steelDark}
        segments={22}
        radial={6}
      />
      <Tube
        points={[throttleA, [0.36, 0.8, 0.19], [0.42, 0.74, 0.11], [0.35, 0.715, 0.06], [0.23, 0.735, 0.05], [0.1, 0.752, 0.042]]}
        radius={0.0032}
        mat={MAT.hose}
        segments={28}
        radial={6}
      />
      <Tube
        points={[throttleB, [0.352, 0.787, 0.18], [0.415, 0.722, 0.105], [0.35, 0.7, 0.055], [0.23, 0.723, 0.048], [0.1, 0.742, 0.04]]}
        radius={0.003}
        mat={MAT.hose}
        segments={28}
        radial={6}
      />
      <Tube
        points={[clutchC, [0.36, 0.79, -0.19], [0.432, 0.71, -0.105], [0.372, 0.655, -0.078], [0.27, 0.64, -0.072], [0.18, 0.585, -0.1], [0.136, 0.5, -0.135]]}
        radius={0.0035}
        mat={MAT.hose}
        segments={30}
        radial={6}
      />
      <RB size={[0.018, 0.03, 0.016]} pos={[0.372, 0.655, -0.076]} radius={0.005} mat={MAT.plasticBlack} />
      <Tube
        points={[
          [0.4, 0.74, -0.05],
          [0.34, 0.76, -0.065],
          [0.27, 0.74, -0.07],
          [0.215, 0.71, -0.06],
        ]}
        radius={0.011}
        mat={MAT.rubberHose}
        segments={16}
        radial={8}
      />
      <Tube
        points={[
          [0.372, 0.45, 0.115],
          [0.33, 0.405, 0.13],
          [0.27, 0.385, 0.14],
          [0.212, 0.38, 0.146],
        ]}
        radius={0.011}
        mat={MAT.rubberHose}
        segments={16}
        radial={8}
      />
      {/* wiring loom behind the fairing */}
      <Tube
        points={[
          [0.42, 0.88, 0.07],
          [0.36, 0.74, 0.05],
          [0.22, 0.68, 0.04],
          [0.05, 0.72, 0.06],
        ]}
        radius={0.009}
        mat={MAT.hose}
        segments={20}
        radial={6}
      />
      {/* rear brake master cylinder + reservoir */}
      <Cyl radius={0.021} height={0.08} pos={[-0.115, 0.36, 0.112]} rot={[0.25, 0, 0.35]} radial={14} mat={MAT.aluDark} />
      <Cyl radius={0.02} height={0.05} pos={[-0.075, 0.455, 0.128]} radial={14} mat={MAT.glassSmoke} />
      <Cyl radius={0.023} height={0.01} pos={[-0.075, 0.483, 0.128]} radial={14} mat={MAT.blackAno} />
      <Rod a={[-0.13, 0.335, 0.11]} b={[-0.055, 0.36, 0.13]} r={0.006} mat={MAT.steelDark} radial={8} />
      <Rod a={[-0.135, 0.375, -0.118]} b={[-0.005, 0.36, -0.085]} r={0.005} mat={MAT.steel} radial={8} />
      {/* Bremsleitung vom hinteren Geberzylinder zum Sattel */}
      <Tube
        points={[
          [-0.078, 0.45, 0.132],
          [-0.16, 0.44, 0.136],
          [-0.32, 0.416, 0.134],
          [-0.48, 0.388, 0.13],
          [-0.562, 0.374, 0.127],
        ]}
        radius={0.004}
        mat={MAT.steelDark}
        segments={26}
        radial={6}
      />
      <RB size={[0.022, 0.014, 0.016]} pos={[-0.33, 0.42, 0.136]} radius={0.004} mat={MAT.plasticBlack} />
      <Bolt pos={[-0.33, 0.42, 0.146]} r={0.0038} h={0.007} />

      {/* ------------------------------ Wheels ------------------------------ */}
      <PickGroup {...pick('wheels')}>
        {wheelsOn && (
          <>
            <Wheel
              x={FRONT_X}
              y={F_Y}
              outerR={F_OUT}
              rimR={F_RIM}
              width={0.1}
              rimWidth={0.07}
              hubWidth={F_HUB}
              tyre={null}
              rimStyle={spokeAlt ? 'spoke' : 'cast'}
              castDesign="y5"
              rimMat={spokeAlt ? MAT.gold : mWheel}
              spokeMat={spokeAlt ? metal('#d9b458', 0.3) : mSpoke}
              hubMat={spokeAlt ? MAT.gold : mWheel}
              machinedMat={spokeAlt ? MAT.alu : mWheelEdge}
            />
            <Wheel
              x={REAR_X}
              y={R_Y}
              outerR={R_OUT}
              rimR={R_RIM}
              width={0.14}
              rimWidth={0.096}
              hubWidth={R_HUB}
              tyre={null}
              rimStyle={spokeAlt ? 'spoke' : 'cast'}
              castDesign="y5"
              rimMat={spokeAlt ? MAT.gold : mWheel}
              spokeMat={spokeAlt ? metal('#d9b458', 0.3) : mSpoke}
              hubMat={spokeAlt ? MAT.gold : mWheel}
              machinedMat={spokeAlt ? MAT.alu : mWheelEdge}
            />
            {([1, -1] as const).map((s) => (
              <group key={`valve${s}`}>
                <Rod
                  a={[FRONT_X + Math.cos(-0.95) * (F_RIM - 0.018), F_Y + Math.sin(-0.95) * (F_RIM - 0.018), s * 0.02]}
                  b={[FRONT_X + Math.cos(-0.95) * (F_RIM - 0.05), F_Y + Math.sin(-0.95) * (F_RIM - 0.05), s * 0.02]}
                  r={0.0035}
                  mat={MAT.steelDark}
                  radial={8}
                />
                <Rod
                  a={[REAR_X + Math.cos(-0.95) * (R_RIM - 0.018), R_Y + Math.sin(-0.95) * (R_RIM - 0.018), s * 0.02]}
                  b={[REAR_X + Math.cos(-0.95) * (R_RIM - 0.05), R_Y + Math.sin(-0.95) * (R_RIM - 0.05), s * 0.02]}
                  r={0.0035}
                  mat={MAT.steelDark}
                  radial={8}
                />
              </group>
            ))}
          </>
        )}
      </PickGroup>

      <PickGroup {...pick('tires')}>
        {state.tires !== 'removed' && (
          <>
            <Tyre x={FRONT_X} y={F_Y} outerR={F_OUT} rimR={F_RIM} width={0.1} kind={tyreKind} />
            <Tyre x={REAR_X} y={R_Y} outerR={R_OUT} rimR={R_RIM} width={0.14} kind={tyreKind} />
          </>
        )}
      </PickGroup>

      <PickGroup {...pick('brakes')}>
        {state.brakes !== 'removed' && (
          <>
            <BrakeDisc x={FRONT_X} y={F_Y} z={fDiscZ} radius={frontBrakeR} wave={state.brakes === 'alt'} />
            <Caliper
              x={FRONT_X}
              y={F_Y}
              z={fDiscZ + 0.036}
              radius={frontBrakeR}
              angleDeg={152}
              mat={state.brakes === 'alt' ? MAT.caliperGold : MAT.caliperBlack}
              radial
            />
            {/* ABS ring + sensor */}
            <Ring radius={0.072} tube={0.0045} pos={[FRONT_X, F_Y, fDiscZ - 0.014]} mat={MAT.steelDark} radial={6} tubular={40} />
            <RB size={[0.02, 0.014, 0.012]} pos={[0.596, 0.37, fDiscZ - 0.014]} rot={[0, 0, 0.5]} radius={0.004} mat={MAT.plasticBlack} />
            <BrakeDisc x={REAR_X} y={R_Y} z={rDiscZ} radius={rearBrakeR} wave={state.brakes === 'alt'} />
            <Caliper
              x={REAR_X}
              y={R_Y}
              z={rDiscZ + 0.036}
              radius={rearBrakeR}
              angleDeg={26}
              mat={state.brakes === 'alt' ? MAT.caliperGold : MAT.caliperBlack}
            />
          </>
        )}
      </PickGroup>

      {/* ----------------------------- Drivetrain --------------------------- */}
      <PickGroup {...pick('drivetrain')}>
        {driveOn && (
          <>
            <Sprocket x={REAR_X} y={R_Y} z={CHAIN_Z} radius={sprocketR} teeth={45} mat={goldDrive ? MAT.chainGold : metal('#8f969c', 0.4)} />
            {/* Kettenrad-Schrauben auf der Innenseite */}
            {[0, 1, 2, 3, 4].map((i) => {
              const a = (i / 5) * Math.PI * 2 + 0.3;
              return <Bolt key={`spb${i}`} pos={[REAR_X + Math.cos(a) * 0.06, R_Y + Math.sin(a) * 0.06, CHAIN_Z - 0.008]} r={0.0055} h={0.012} mat={MAT.steelDark} />;
            })}
            {/* Kettendurchhang-Fuehrung am Schwingendrehpunkt */}
            <RB size={[0.07, 0.014, 0.026]} pos={[-0.165, 0.472, -0.096]} rot={[0, 0, 0.12]} radius={0.005} mat={MAT.plasticBlack} />
            <ChainDrive
              frontX={0.02}
              frontY={0.36}
              rearX={REAR_X}
              rearY={R_Y}
              frontR={0.038}
              rearR={sprocketR}
              z={CHAIN_Z}
              gold={goldDrive}
              pitch={0.0127}
            />
            {/* chain guard along the swingarm */}
            <RB size={[0.3, 0.014, 0.028]} pos={[-0.5, 0.405, -0.096]} rot={[0, 0, 0.17]} radius={0.005} mat={MAT.plasticBlack} />
            <RB size={[0.06, 0.032, 0.022]} pos={[0.032, 0.368, CHAIN_Z]} radius={0.008} mat={MAT.plasticBlack} />
            <Bolt pos={[-0.78, 0.43, -0.105]} r={0.005} h={0.012} />
            <RB size={[0.022, 0.02, 0.03]} pos={[-0.46, 0.375, 0.102]} radius={0.005} mat={MAT.plasticBlack} />
          </>
        )}
      </PickGroup>

      {/* ----------------------------- Footpegs ----------------------------- */}
      <Footpegs x={-0.17} y={0.365} z={0.155} bracketMat={MAT.alu} pegMat={MAT.aluDark} passenger={{ x: -0.44, y: 0.515 }} />
      {/* Silberne Alu-Fussrastenaufnahmen + Sozius-Halter */}
      {([1, -1] as const).map((s) => (
        <group key={`hanger${s}`}>
          <Extrude shape={SHAPES.pegHanger} depth={0.016} mat={MAT.alu} bevel={0.004} bevelSeg={2} pos={[0, 0, s * 0.16]} />
          <RB size={[0.17, 0.036, 0.014]} pos={[-0.335, 0.492, s * 0.162]} rot={[0, 0, 0.42]} radius={0.006} mat={MAT.alu} />
          <Bolt pos={[-0.132, 0.44, s * 0.172]} r={0.007} h={0.012} />
          <Bolt pos={[-0.235, 0.39, s * 0.172]} r={0.006} h={0.012} />
          <Bolt pos={[-0.39, 0.515, s * 0.172]} r={0.006} h={0.012} />
        </group>
      ))}
      {([1, -1] as const).map((s) => (
        <group key={`pegbolt${s}`}>
          <Bolt pos={[-0.158, 0.43, s * 0.13]} r={0.006} h={0.012} />
          <Bolt pos={[-0.19, 0.352, s * 0.13]} r={0.006} h={0.012} />
        </group>
      ))}
      {/* Ganghebel (links) und Fussbremshebel (rechts) */}
      {([1, -1] as const).map((s) => {
        const zPivot = s * 0.176;
        const zArm = s * 0.194;
        const tipZ = s * 0.204;
        return (
          <group key={`pedal${s}`}>
            <Cyl radius={0.012} height={0.02} pos={[-0.15, 0.39, zPivot]} rot={[Math.PI / 2, 0, 0]} radial={12} mat={MAT.aluDark} />
            <Rod a={[-0.15, 0.39, zArm]} b={[-0.03, 0.385, zArm + s * 0.004]} r={0.007} mat={MAT.aluDark} radial={8} />
            <RB size={[0.05, 0.016, 0.028]} pos={[-0.012, 0.383, tipZ]} radius={0.006} mat={MAT.alu} />
            <Rod a={[-0.03, 0.385, zArm + s * 0.004]} b={s === 1 ? [-0.075, 0.36, 0.132] : [0.045, 0.445, -0.165]} r={0.0038} mat={MAT.steel} radial={6} />
          </group>
        );
      })}
      {/* side stand */}
      <Tube points={[[-0.09, 0.3, -0.145], [-0.16, 0.16, -0.19], [-0.225, 0.03, -0.215]]} radius={0.011} mat={MAT.frameBlack} segments={14} radial={8} />
      <RB size={[0.05, 0.014, 0.035]} pos={[-0.235, 0.022, -0.218]} radius={0.006} mat={MAT.steelDark} />
      <Spring a={[-0.098, 0.262, -0.156]} b={[-0.176, 0.095, -0.2]} radius={0.006} coils={11} wire={0.002} mat={MAT.steel} samples={8} />

      {/* ----------------------------- Handlebar ---------------------------- */}
      <PickGroup {...pick('handlebar')}>
        {barsOn && (
          <>
            <Bars
              x={BAR_X}
              y={BAR_Y}
              mode="clipon"
              width={state.handlebar === 'alt' ? 0.6 : 0.64}
              mat={state.handlebar === 'alt' ? MAT.aluDark : MAT.aluBlack}
              rakeDeg={RAKE}
              legOffset={LEG_OFFSET}
              clipDrop={clipDrop}
            />
            {/* brake master cylinder + fluid cup */}
            <RB size={[0.036, 0.036, 0.04]} pos={[0.41, 0.866, 0.155]} radius={0.008} mat={MAT.aluDark} />
            <Cyl radius={0.021} height={0.038} pos={[0.41, 0.9, 0.158]} radial={14} mat={MAT.glassSmoke} />
            <Cyl radius={0.023} height={0.01} pos={[0.41, 0.922, 0.158]} radial={14} mat={MAT.blackAno} />
            <RB size={[0.034, 0.032, 0.036]} pos={[0.41, 0.862, -0.155]} radius={0.008} mat={MAT.aluDark} />
            <Cyl radius={0.013} height={0.008} pos={[0.435, 0.862, 0.148]} rot={[0, 0, Math.PI / 2]} radial={10} mat={MAT.redAno} />
            {/* Deckelschrauben + Halteband am Bremsfluessigkeitsbehaelter */}
            {([1, -1] as const).map((s) => (
              <Bolt key={`cupb${s}`} pos={[0.41, 0.9285, 0.158 + s * 0.012]} rot={[0, 0, 0]} r={0.0032} h={0.005} mat={MAT.steel} />
            ))}
            <RB size={[0.05, 0.007, 0.034]} pos={[0.41, 0.884, 0.158]} radius={0.003} mat={MAT.aluDark} />
            {/* Riffelung an den Griffen */}
            {([1, -1] as const).map((s) => {
              const b = s === 1 ? barR : barL;
              return [0.24, 0.48, 0.72].map((f) => {
                const o = 0.118 * f;
                return (
                  <Rod
                    key={`gr${s}${f}`}
                    a={[b.tubeEnd.x + b.dir.x * o, b.tubeEnd.y + b.dir.y * o, b.tubeEnd.z + b.dir.z * o]}
                    b={[b.tubeEnd.x + b.dir.x * (o + 0.012), b.tubeEnd.y + b.dir.y * (o + 0.012), b.tubeEnd.z + b.dir.z * (o + 0.012)]}
                    r={0.0178}
                    mat={MAT.plasticMatte}
                    radial={14}
                  />
                );
              });
            })}
            {([1, -1] as const).map((s) => {
              const b = s === 1 ? barR : barL;
              const a: Vec3 = [b.gripEnd.x, b.gripEnd.y, b.gripEnd.z];
              const e: Vec3 = [b.gripEnd.x + b.dir.x * 0.022, b.gripEnd.y + b.dir.y * 0.022, b.gripEnd.z + b.dir.z * 0.022];
              return (
                <group key={`sw${s}`}>
                  <RB size={[0.012, 0.006, 0.01]} pos={[b.tubeEnd.x - 0.004, b.tubeEnd.y + 0.024, b.tubeEnd.z - s * 0.012]} radius={0.002} mat={MAT.lensWhite} />
                  <Rod key={`bw${s}`} a={a} b={e} r={0.017} mat={MAT.aluDark} radial={14} />
                </group>
              );
            })}
          </>
        )}
      </PickGroup>

      {/* ------------------------------- Seats ------------------------------ */}
      <PickGroup {...pick('seat')}>
        {seatOn && (
          <>
            <Extrude shape={comfort ? SHAPES.seatComfort : SHAPES.seatRider} depth={0.215} mat={comfort ? MAT.seatGrey : mSeat} bevel={0.028} bevelSeg={4} />
            <Extrude shape={SHAPES.seatPillion} depth={0.14} mat={comfort ? MAT.seatGrey : mSeat} bevel={0.015} bevelSeg={3} />
            {/* Quernaehte auf Fahrer- und Soziussitz */}
            {[0.02, -0.045, -0.11, -0.175, -0.24, -0.3].map((x) => (
              <SeatSeam key={`rs${x}`} x={x} y={topAt(RIDER_TOP, x)} half={0.074} lift={comfort ? 0.047 : 0.029} mat={comfort ? MAT.steelDark : MAT.plasticGrey} />
            ))}
            {[-0.375, -0.43, -0.485].map((x) => (
              <SeatSeam key={`ps${x}`} x={x} y={topAt(PILLION_TOP, x)} half={0.052} lift={0.017} mat={comfort ? MAT.steelDark : MAT.plasticGrey} />
            ))}
            {([1, -1] as const).map((s) => (
              <Tube
                key={s}
                points={[
                  [0.04, 0.846 + (comfort ? 0.016 : 0), s * 0.076],
                  [-0.06, 0.834 + (comfort ? 0.016 : 0), s * 0.08],
                  [-0.17, 0.832 + (comfort ? 0.018 : 0), s * 0.08],
                  [-0.28, 0.842 + (comfort ? 0.018 : 0), s * 0.074],
                  [-0.335, 0.862 + (comfort ? 0.018 : 0), s * 0.06],
                ]}
                radius={0.0028}
                mat={comfort ? MAT.plasticWhite : MAT.steelDark}
                segments={20}
                radial={5}
              />
            ))}
            <RB size={[0.06, 0.02, 0.11]} pos={[-0.335, 0.855 + (comfort ? 0.02 : 0), 0]} radius={0.007} mat={mSeat} />
          </>
        )}
      </PickGroup>

      {/* ------------------------------ Lighting ---------------------------- */}
      {fullFairing && (
        <PickGroup {...pick('lighting')}>
          {state.lighting !== 'removed' && (state.lighting === 'alt' ? <HeadlightRound /> : <HeadlightLED accentMat={mAccent} />)}
        </PickGroup>
      )}
      {naked && state.lighting !== 'removed' && (
        <PickGroup {...pick('lighting')}>
          <NakedHeadlight round={state.lighting === 'alt'} />
        </PickGroup>
      )}
      <PickGroup {...pick('lighting')}>
        <TailLight round={state.lighting === 'alt' || naked} hidden={state.lighting === 'removed'} />
      </PickGroup>
      <PlateHolder />

      {/* ------------------------------ Mirrors ----------------------------- */}
      <PickGroup {...pick('mirrors')}>
        {state.mirrors !== 'removed' &&
          (barEndMirrors
            ? barsOn && (
                <>
                  <BarEndMirror side={1} clipDrop={clipDrop} />
                  <BarEndMirror side={-1} clipDrop={clipDrop} />
                </>
              )
            : fullFairing && (
                <>
                  <FairingMirror side={1} />
                  <FairingMirror side={-1} />
                </>
              ))}
      </PickGroup>

      {/* ------------------------------ Exhaust ----------------------------- */}
      <PickGroup {...pick('exhaust')}>
        <Exhaust mode={state.exhaust} />
      </PickGroup>

      {/* ------------------------------ Fender ------------------------------ */}
      <PickGroup {...pick('fender')}>
        {fenderOn && (
          <>
            <CurvedFender
              cx={FRONT_X}
              cy={F_Y}
              r={F_OUT + 0.012}
              a0={fenderShort ? 1.02 : 0.78}
              a1={fenderShort ? 2.0 : 2.12}
              width={fenderShort ? 0.095 : 0.1}
              thickness={fenderShort ? 0.007 : 0.009}
              crown={0.011}
              mat={mFender}
            />
            {!decor && !fenderShort && (
              <TextDecal
                text="YAMAHA"
                width={0.088}
                height={0.02}
                pos={[FRONT_X + Math.cos(1.0) * 0.313, F_Y + Math.sin(1.0) * 0.313, 0.052]}
                rot={[0, 0, 1.0 - Math.PI / 2]}
                color={mainDecalColor}
                opacity={0.95}
                weight={800}
                font="display"
              />
            )}
            {([1, -1] as const).map((s) => {
              const fr = F_OUT + 0.018;
              const fx = FRONT_X + Math.cos(1.98) * fr;
              const fy = F_Y + Math.sin(1.98) * fr;
              const leg = forkPoint(FRONT_X, F_Y, RAKE, FORK_LEN, 0.22);
              return (
                <group key={s}>
                  <Rod a={[leg[0], leg[1], s * (LEG_OFFSET + 0.006)]} b={[fx, fy, s * 0.048]} r={0.006} mat={MAT.steelDark} radial={8} />
                  <Bolt pos={[fx + 0.004, fy - 0.004, s * 0.05]} r={0.0042} h={0.008} />
                </group>
              );
            })}
          </>
        )}
      </PickGroup>

      {/* ------------------------------ Bodywork ---------------------------- */}
      <PickGroup {...pick('bodywork')}>
        {fairingOn && (
          <>
            <TankShell mTank={mTank} mRed={mRed} mAccent={mAccent} isWhite={isWhite} decor={decor} mDecor={mDecor} />
            <TailShell mTail={mPrimary} mRed={mRed} mAccent={mAccent} mDecalColor={tailDecalColor} isWhite={isWhite} decor={decor} mDecor={mDecor} />
          </>
        )}

        {fullFairing && (
          <>
            {/* compact 2026 nose cowl: tall blunt front, tucked into the side fairing */}
            <TaperedBody shape={SHAPES.nose} depth={0.26} mat={mNose} bevel={0.022} bevelSeg={4} zK={taperNose} />
            {/* dark inner liner peeking out at panel seams */}
            <TaperedBody shape={SHAPES.nose} depth={0.19} mat={MAT.plasticMatte} bevel={0.008} bevelSeg={2} zK={(x) => taperNose(x) * 0.94} pos={[0, -0.008, 0]} />
            {isWhite && <RB size={[0.07, 0.01, 0.026]} pos={[0.7, 0.916, 0]} rot={[0, 0, -0.45]} radius={0.004} mat={MAT.plasticBlack} />}
            {([1, -1] as const).map((s) => (
              <group key={`noseDetail${s}`}>
                {/* schwarzer Luftkanal unter der Nose-Schulter */}
                <RB size={[0.09, 0.024, 0.012]} pos={[0.772, 0.712, s * 0.062]} rot={[0, s * -0.2, -0.5]} radius={0.007} mat={MAT.plasticMatte} />
                {/* kleine kantige Winglets an der Nose-Flanke */}
                <RB size={[0.115, 0.009, 0.055]} pos={[0.752, 0.688, s * 0.088]} rot={[0, s * -0.14, 0.24]} radius={0.004} mat={MAT.plasticMatte} />
                <RB size={[0.05, 0.008, 0.014]} pos={[0.742, 0.670, s * 0.122]} rot={[0, 0, 0.32]} radius={0.003} mat={MAT.plasticMatte} />
              </group>
            ))}
            {!isWhite && !decor &&
              ([1, -1] as const).map((s) => (
                <Tube
                  key={s}
                  points={[
                    [0.588, 0.919, s * 0.133],
                    [0.648, 0.91, s * 0.13],
                    [0.706, 0.893, s * 0.107],
                    [0.77, 0.862, s * 0.082],
                    [0.822, 0.814, s * 0.06],
                  ]}
                  radius={0.005}
                  mat={mAccent}
                  segments={24}
                  radial={6}
                />
              ))}
            <Windscreen />
            {/* TFT behind the screen */}
            <RB size={[0.04, 0.08, 0.15]} pos={[0.582, 0.958, 0]} rot={[0, 0, -0.62]} radius={0.012} mat={MAT.plasticBlack} />
            <RB size={[0.006, 0.054, 0.115]} pos={[0.564, 0.969, 0]} rot={[0, 0, -0.62]} radius={0.004} mat={MAT.display} />
            <RB size={[0.03, 0.02, 0.105]} pos={[0.579, 0.996, 0]} rot={[0, 0, -0.62]} radius={0.006} mat={MAT.plasticBlack} />
            {/* Kontrollleuchten am TFT-Rahmen: Blinker, Leerlauf, Fernlicht */}
            <RB size={[0.006, 0.01, 0.1]} pos={[0.5656, 1.0054, 0]} rot={[0, 0, -0.62]} radius={0.003} mat={MAT.plasticBlack} />
            {([[-0.04, MAT.lensAmber], [-0.014, MAT.displayGreen], [0.014, MAT.ledPos], [0.04, MAT.lensAmber]] as [number, Mat][]).map(([lz, lm], i) => (
              <RB key={`tled${i}`} size={[0.004, 0.006, 0.016]} pos={[0.5632, 1.006, lz]} rot={[0, 0, -0.62]} radius={0.002} mat={lm} />
            ))}
            <Rod a={[0.555, 0.918, 0]} b={[0.44, 0.884, 0]} r={0.011} mat={MAT.plasticBlack} radial={8} />
            <Cyl radius={0.03} height={0.035} pos={[0.35, 0.68, 0.085]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.plasticBlack} />

            {/* side fairings + frame covers */}
            {([1, -1] as const).map((s) => (
              <group key={s}>
                {/* dark inner shell */}
                <TaperedBody shape={SHAPES.side} depth={FAIR_D} mat={MAT.plasticMatte} bevel={0.008} bevelSeg={2} zK={taperFairing} pos={[0, 0, s * (FAIR_Z - 0.016)]} />
                {/* painted outer shell, tapered towards the belly and the rear */}
                <TaperedBody shape={SHAPES.side} depth={FAIR_D} mat={mPrimary} bevel={0.013} bevelSeg={3} zK={taperFairing} pos={[0, 0, s * FAIR_Z]} />
                {/* black frame cover overlapping the fairing top */}
                <Extrude shape={SHAPES.frameCover} depth={0.036} mat={mFrame} bevel={0.008} bevelSeg={2} pos={[0, 0, s * 0.126]} />
                <Extrude shape={SHAPES.underTank} depth={0.022} mat={mFrame} bevel={0.006} bevelSeg={2} pos={[0, 0, s * 0.118]} />
                <Bolt pos={[0.44, 0.744, s * fairFace(0.44, 0.744)]} r={0.005} h={0.008} />
                <Bolt pos={[0.02, 0.50, s * fairFace(0.02, 0.50)]} r={0.005} h={0.008} />

                {isWhite && (
                  <TaperedBody shape={SHAPES.redSlash} depth={FAIR_D + 0.014} mat={mRed} bevel={0.003} bevelSeg={2} zK={taperFairing} pos={[0, 0, s * FAIR_Z]} />
                )}

                {/* flaches ovales Klarglas-Blinklicht an der Verkleidungsflanke */}
                <RB size={[0.072, 0.04, 0.008]} pos={[0.28, 0.6, s * (fairFace(0.28, 0.6) - 0.004)]} radius={0.02} mat={MAT.chrome} />
                <RB size={[0.064, 0.032, 0.012]} pos={[0.28, 0.6, s * fairFace(0.28, 0.6)]} radius={0.016} mat={MAT.lensWhite} />
                <RB size={[0.03, 0.016, 0.012]} pos={[0.28, 0.6, s * (fairFace(0.28, 0.6) + 0.003)]} radius={0.007} mat={MAT.lensAmber} />
                {/* kleiner buendiger Blinker vorn an der Nose-Flanke */}
                <RB size={[0.05, 0.013, 0.008]} pos={[0.615, 0.727, s * fairFace(0.615, 0.727)]} rot={[0, 0, -0.36]} radius={0.005} mat={MAT.lensAmber} />

                {/* flache Oeffnung mit Kupplungsdeckel- und Gitter-Optik */}
                <Extrude shape={SHAPES.vent} depth={0.01} mat={MAT.plasticMatte} bevel={0.003} bevelSeg={2} pos={[0, 0, s * 0.1625]} />
                <Cyl radius={0.046} height={0.006} pos={[0.034, 0.376, s * 0.170]} rot={[Math.PI / 2, 0, 0]} radial={26} mat={MAT.aluDark} />
                <Ring radius={0.046} tube={0.004} pos={[0.034, 0.376, s * 0.172]} mat={MAT.steelDark} radial={8} tubular={30} />
                {[
                  { size: 0.1, pos: [-0.012, 0.428] },
                  { size: 0.12, pos: [-0.014, 0.398] },
                  { size: 0.11, pos: [-0.016, 0.366] },
                  { size: 0.08, pos: [-0.022, 0.336] },
                ].map(({ size, pos: [px, py] }, i) => (
                  <RB key={`ventBar${i}`} size={[size, 0.0055, 0.005]} pos={[px, py, s * 0.174]} rot={[0, 0, -0.36]} radius={0.002} mat={MAT.steelDark} />
                ))}
                {/* dunkle Unterkante der Verkleidung */}
                <RB size={[0.245, 0.014, 0.008]} pos={[0.033, 0.214, s * 0.165]} rot={[0, 0, 0.11]} radius={0.004} mat={MAT.plasticMatte} />

                {/* accents / graphics */}
                {!decor && (
                  <>
                    {/* factory R125 wordmark: white italic logo + cyan underline directly on the blue fairing */}
                    <GraphicDecal
                      id="r125-fairing-logo"
                      px={[1024, 320]}
                      width={0.285}
                      height={0.089}
                      pos={[0.345, 0.688, s * fairFace(0.345, 0.688)]}
                      rot={[0, s === 1 ? 0 : Math.PI, 0]}
                      draw={drawFairingLogo}
                    />
                  </>
                )}
                {decor && (
                  <>
                    <RB size={[0.22, 0.03, 0.005]} pos={[0.33, 0.68, s * (fairFace(0.33, 0.68) + 0.002)]} rot={[0, 0, -0.09]} radius={0.003} mat={mDecor} />
                    <RB size={[0.15, 0.016, 0.005]} pos={[0.32, 0.64, s * (fairFace(0.32, 0.64) + 0.002)]} rot={[0, 0, -0.09]} radius={0.003} mat={mDecor} />
                    <RB size={[0.05, 0.16, 0.005]} pos={[0.16, 0.52, s * (fairFace(0.16, 0.52) + 0.002)]} rot={[0, 0, 0.22]} radius={0.003} mat={mDecor} />
                  </>
                )}

                {/* R125 wordmark for custom decors (factory sticker is the GraphicDecal above) */}
                {decor && (
                  <TextDecal
                    text="R125"
                    width={0.25}
                    height={0.068}
                    pos={[0.32, 0.692, s * decalFace]}
                    rot={[0, s === 1 ? 0 : Math.PI, s === 1 ? -0.09 : 0.09]}
                    color={mainDecalColor}
                    stroke={mainDecalStroke}
                    strokeWidth={0.055}
                    italic
                  />
                )}

                {/* fasteners */}
                {[[0.45, 0.744], [0.14, 0.660], [0.02, 0.50], [-0.06, 0.31], [0.262, 0.470], [0.22, 0.27]].map(([bx, by], i) => (
                  <Bolt key={i} pos={[bx, by, s * fairFace(bx, by)]} r={0.0045} h={0.007} />
                ))}
              </group>
            ))}

            {/* belly pan, narrowing towards the bottom */}
            <TaperedBody shape={SHAPES.belly} depth={0.3} mat={mBelly} bevel={0.024} bevelSeg={3} zK={taperBelly} />
            <RB size={[0.07, 0.02, 0.13]} pos={[0.402, 0.205, 0]} radius={0.008} mat={MAT.plasticMatte} />
            <RB size={[0.16, 0.012, 0.22]} pos={[0.14, 0.163, 0]} radius={0.006} mat={MAT.plasticMatte} />
            {/* dunkle Abschlusskante am hinteren Ende der Unterverkleidung */}
            <RB size={[0.03, 0.09, 0.2]} pos={[-0.004, 0.23, 0]} rot={[0, 0, -0.28]} radius={0.01} mat={MAT.plasticMatte} />

            {/* rear hugger */}
            <ArcFender cx={REAR_X} cy={R_Y} r={R_OUT + 0.02} a0={0.72} a1={2.1} width={0.145} thickness={0.009} mat={MAT.plasticMatte} />
          </>
        )}

        {/* Naked alt: radiator shrouds */}
        {naked &&
          ([1, -1] as const).map((s) => (
            <Extrude key={s} shape={SHAPES.nakedShroud} depth={0.035} mat={mPrimary} bevel={0.01} bevelSeg={2} pos={[0, 0, s * 0.155]} />
          ))}
      </PickGroup>
    </group>
  );
}

export const R125_MODELS: Record<string, KitEntry> = {
  'yamaha-r125': { Component: YamahaR125, meta: META },
};
