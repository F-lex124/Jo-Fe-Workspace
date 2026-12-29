import { useMemo } from 'react';
import * as THREE from 'three';
import type { KitEntry, KitMeta, KitProps, Vec3 } from './types';
import { liveryFor } from './types';
import { MAT, anodized, glow, metal, paint, plastic } from './materials';
import { Cyl, Extrude, PickGroup, RB, Ring, Rod, Spring, TextDecal, Tube, polygon, smoothShape } from './primitives';
import { GraphicDecal, drawSkewText } from './graphics';
import { BrakeDisc, Caliper, Sprocket, Tyre, Wheel, rimRadius, tyreRadius } from './wheels';
import { Bars, ChainDrive, Footpegs, FrontFork, Indicator, Monoshock, Swingarm, forkTop } from './chassis';

/* ================================================================== */
/* Yamaha WR125R / YZ125 — rebuilt against Motorradteile archive       */
/* +X forward, +Y up, +Z right, ground y = 0, metres (1:1)             */
/* ================================================================== */

const WR_META: KitMeta = {
  family: 'Yamaha WR125R',
  livery: { primary: '#1238c6', secondary: '#0b0e12', accent: '#f2f5f8' },
  tagline: 'Enduro 125 · 21"/18" Speichenräder · hoher Auspuff rechts',
  anchors: {
    tires: [0.715, 0.3367, 0],
    wheels: [0.715, 0.3367, 0],
    brakes: [0.63, 0.42, 0.1],
    suspension: [0.44, 0.8, 0],
    handlebar: [0.28, 1.11, 0],
    mirrors: [0.25, 1.17, 0.3],
    lighting: [0.49, 1.0, 0],
    bodywork: [0.22, 0.86, 0],
    seat: [-0.24, 0.875, 0],
    exhaust: [-0.5, 0.71, 0.075],
    fender: [0.86, 0.94, 0],
    drivetrain: [-0.36, 0.38, -0.095],
  },
};

const YZ_META: KitMeta = {
  family: 'Yamaha YZ125',
  livery: { primary: '#1238c6', secondary: '#0b1220', accent: '#f2f5f8' },
  tagline: 'Motocross 125 · 2-Takt · 21"/19" Stollenräder',
  anchors: {
    tires: [0.7225, 0.3467, 0],
    wheels: [0.7225, 0.3467, 0],
    brakes: [0.63, 0.42, 0.1],
    suspension: [0.44, 0.88, 0],
    handlebar: [0.28, 1.2, 0],
    mirrors: [0.3, 1.25, 0.3],
    lighting: [0.49, 1.17, 0],
    bodywork: [0.16, 0.93, 0],
    seat: [-0.2, 0.98, 0],
    exhaust: [-0.42, 0.62, 0.16],
    fender: [0.86, 1.02, 0],
    drivetrain: [-0.38, 0.4, -0.095],
  },
};

const BLACK = '#0d1013';
const SILVER = '#c9ccd0';

/* ------------------------------------------------------------------ */
/* Geometry helpers                                                    */
/* ------------------------------------------------------------------ */

type LoftSection = { x: number; cy: number; hh: number; hw: number; p?: number };

/** Smooth lofted body along X: superellipse cross-sections in the YZ plane. */
function Loft({ sections, mat, radial = 20 }: { sections: LoftSection[]; mat: THREE.Material; radial?: number }) {
  const key = JSON.stringify(sections);
  const geo = useMemo(() => {
    const rows = sections.length;
    const cols = radial;
    const rings: [number, number, number][][] = sections.map((s) => {
      const ex = 2 / (s.p ?? 2.6);
      const ring: [number, number, number][] = [];
      for (let k = 0; k < cols; k++) {
        const a = (k / cols) * Math.PI * 2;
        const c = Math.cos(a);
        const sn = Math.sin(a);
        ring.push([
          s.x,
          s.cy + Math.sign(sn) * Math.pow(Math.abs(sn), ex) * s.hh,
          Math.sign(c) * Math.pow(Math.abs(c), ex) * s.hw,
        ]);
      }
      return ring;
    });
    // outward winding needs rows running from front (+X) to rear (-X)
    const ordered = sections[0].x < sections[rows - 1].x ? rings.slice().reverse() : rings;
    const pos: number[] = [];
    const idx: number[] = [];
    for (const r of ordered) for (const p of r) pos.push(p[0], p[1], p[2]);
    for (let i = 0; i < rows - 1; i++) {
      for (let k = 0; k < cols; k++) {
        const a = i * cols + k;
        const b = i * cols + ((k + 1) % cols);
        const c = (i + 1) * cols + k;
        const d = (i + 1) * cols + ((k + 1) % cols);
        idx.push(a, b, c, b, d, c);
      }
    }
    const cap = (row: number, front: boolean) => {
      const r = ordered[row];
      let cy = 0;
      for (const q of r) cy += q[1];
      cy /= cols;
      const ci = pos.length / 3;
      pos.push(r[0][0], cy, 0);
      for (let k = 0; k < cols; k++) {
        const a = row * cols + k;
        const b = row * cols + ((k + 1) % cols);
        if (front) idx.push(ci, b, a);
        else idx.push(ci, a, b);
      }
    };
    cap(0, true);
    cap(rows - 1, false);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, radial]);
  return <mesh geometry={geo} material={mat} castShadow receiveShadow />;
}

/** Side profile extruded symmetrically on both vehicle sides. */
function SymPanel({
  points,
  z,
  depth = 0.028,
  mat,
  bevel = 0.007,
  smooth = false,
}: {
  points: [number, number][];
  z: number;
  depth?: number;
  mat: THREE.Material;
  bevel?: number;
  smooth?: boolean;
}) {
  const shape = useMemo(() => (smooth ? smoothShape(points, true) : polygon(points)), [JSON.stringify(points), smooth]);
  return (
    <>
      {([1, -1] as const).map((s) => (
        <Extrude key={s} shape={shape} depth={depth} mat={mat} bevel={bevel} bevelSeg={2} pos={[0, 0, s * z]} curveSegments={10} />
      ))}
    </>
  );
}

/** Thin graphic overlay on both sides of a panel (outer face z given). */
function SideGraphic({
  points,
  z,
  mat,
  thickness = 0.004,
  smooth = false,
}: {
  points: [number, number][];
  z: number;
  mat: THREE.Material;
  thickness?: number;
  smooth?: boolean;
}) {
  const shape = useMemo(() => (smooth ? smoothShape(points, true) : polygon(points)), [JSON.stringify(points), smooth]);
  return (
    <>
      {([1, -1] as const).map((s) => (
        <Extrude key={s} shape={shape} depth={thickness} mat={mat} bevel={0.0008} bevelSeg={1} pos={[0, 0, s * z]} curveSegments={8} />
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Canvas livery graphics (factory-style decals)                       */
/* ------------------------------------------------------------------ */

function fillPoly(ctx: CanvasRenderingContext2D, pts: [number, number][], color: string) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

/** Canvas-drawn graphic decal on both sides (outer face z given). */
function SideDecal({
  id,
  width,
  height,
  x,
  y,
  z,
  rotZ = 0,
  px = [1024, 512],
  draw,
  opacity = 1,
}: {
  id: string;
  width: number;
  height: number;
  x: number;
  y: number;
  z: number;
  rotZ?: number;
  px?: [number, number];
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  opacity?: number;
}) {
  return (
    <>
      {([1, -1] as const).map((s) => (
        <GraphicDecal
          key={s}
          id={`${id}|${s}`}
          px={px}
          width={width}
          height={height}
          pos={[x, y, s * z]}
          rot={[0, s === 1 ? 0 : Math.PI, rotZ]}
          draw={draw}
          opacity={opacity}
        />
      ))}
    </>
  );
}

/** YZ125 shroud: white wing with body-coloured YZ letters, cyan 125, lower white slash. */
function drawYzShroud(ctx: CanvasRenderingContext2D, w: number, h: number, gfx: string, cyan: string, text: string) {
  const x0 = 0.055;
  const x1 = 0.455;
  const y0 = 0.76;
  const y1 = 0.96;
  const X = (x: number) => ((x - x0) / (x1 - x0)) * w;
  const Y = (y: number) => ((y1 - y) / (y1 - y0)) * h;
  const S = w / (x1 - x0);
  const P = (pts: [number, number][]) => pts.map(([x, y]) => [X(x), Y(y)] as [number, number]);
  // white wing across tank / shroud
  fillPoly(ctx, P([[0.075, 0.9], [0.245, 0.902], [0.405, 0.925], [0.462, 0.916], [0.452, 0.896], [0.4, 0.896], [0.365, 0.874], [0.275, 0.88], [0.2, 0.876], [0.11, 0.888]]), gfx);
  fillPoly(ctx, P([[0.408, 0.919], [0.452, 0.913], [0.448, 0.905], [0.412, 0.909]]), cyan);
  drawSkewText(ctx, 'YZ', X(0.33), Y(0.893), 0.045 * S, text, { skew: 0.22, italic: true, weight: 900 });
  drawSkewText(ctx, '125', X(0.386), Y(0.864), 0.034 * S, cyan, { skew: 0.22, italic: true, weight: 900 });
  drawSkewText(ctx, 'YAMAHA', X(0.392), Y(0.826), 0.012 * S, gfx, { skew: 0.1, italic: false, weight: 800, spacing: 1 });
  // lower white arrow slash with cyan edge
  fillPoly(ctx, P([[0.295, 0.846], [0.436, 0.853], [0.442, 0.824], [0.372, 0.794], [0.312, 0.804]]), gfx);
  fillPoly(ctx, P([[0.425, 0.848], [0.442, 0.824], [0.43, 0.816], [0.414, 0.838]]), cyan);
}

/** WR125R shroud: white diagonal band with black WR + blue 125R, cyan wedge, white lower blocks. */
function drawWrShroud(ctx: CanvasRenderingContext2D, w: number, h: number, gfx: string, cyan: string, ink: string, sub: string) {
  const x0 = -0.005;
  const x1 = 0.495;
  const y0 = 0.72;
  const y1 = 0.97;
  const X = (x: number) => ((x - x0) / (x1 - x0)) * w;
  const Y = (y: number) => ((y1 - y) / (y1 - y0)) * h;
  const S = w / (x1 - x0);
  const P = (pts: [number, number][]) => pts.map(([x, y]) => [X(x), Y(y)] as [number, number]);
  // rear speed bars
  for (let i = 0; i < 3; i++) {
    const bx = 0.034 + i * 0.019;
    fillPoly(ctx, P([[bx, 0.892], [bx + 0.007, 0.893], [bx + 0.017, 0.876 + i * 0.004], [bx + 0.010, 0.875 + i * 0.004]]), gfx);
  }
  // white band
  fillPoly(ctx, P([[0.092, 0.902], [0.458, 0.916], [0.478, 0.870], [0.100, 0.858]]), gfx);
  // cyan wedge above the band front
  fillPoly(ctx, P([[0.355, 0.928], [0.45, 0.916], [0.43, 0.903], [0.365, 0.912]]), cyan);
  ctx.save();
  ctx.translate(X(0.255), Y(0.889));
  ctx.rotate(-0.06);
  drawSkewText(ctx, 'WR', 0, 0, 0.058 * S, ink, { skew: 0.24, italic: true, weight: 900 });
  ctx.restore();
  ctx.save();
  ctx.translate(X(0.405), Y(0.887));
  ctx.rotate(-0.06);
  drawSkewText(ctx, '125R', 0, 0, 0.025 * S, sub, { skew: 0.2, italic: true, weight: 800, spacing: 1 });
  ctx.restore();
  // white lower blocks split by a body-coloured diagonal stripe (raised to sit inside the slimmer shroud)
  fillPoly(ctx, P([[0.34, 0.85], [0.432, 0.86], [0.425, 0.826], [0.332, 0.812]]), gfx);
  fillPoly(ctx, P([[0.305, 0.812], [0.418, 0.824], [0.402, 0.806], [0.362, 0.79], [0.304, 0.786], [0.258, 0.8], [0.236, 0.808], [0.3, 0.804]]), gfx);
}

/** WR125R tail panel: white YAMAHA box, cyan rear accent and speed bars. */
function drawWrTail(ctx: CanvasRenderingContext2D, w: number, h: number, gfx: string, cyan: string, ink: string) {
  const x0 = -0.82;
  const x1 = -0.34;
  const y0 = 0.8;
  const y1 = 0.94;
  const X = (x: number) => ((x - x0) / (x1 - x0)) * w;
  const Y = (y: number) => ((y1 - y) / (y1 - y0)) * h;
  const S = w / (x1 - x0);
  const P = (pts: [number, number][]) => pts.map(([x, y]) => [X(x), Y(y)] as [number, number]);
  // cyan accents at the rear tip
  fillPoly(ctx, P([[-0.795, 0.876], [-0.745, 0.888], [-0.735, 0.874], [-0.782, 0.862]]), cyan);
  fillPoly(ctx, P([[-0.775, 0.86], [-0.762, 0.862], [-0.735, 0.848], [-0.748, 0.844]]), cyan);
  // white YAMAHA box (slopes down toward the front, following the seat line as in the photo)
  fillPoly(ctx, P([[-0.735, 0.892], [-0.405, 0.862], [-0.398, 0.830], [-0.722, 0.854]]), gfx);
  ctx.save();
  ctx.translate(X(-0.565), Y(0.860));
  ctx.rotate(0.088);
  drawSkewText(ctx, 'YAMAHA', 0, 0, 0.043 * S, ink, { skew: 0.16, italic: true, weight: 900, spacing: 2 });
  ctx.restore();
  // speed bars below the box
  for (let j = 0; j < 4; j++) {
    const dx = j * 0.027;
    fillPoly(ctx, P([[-0.662 + dx, 0.827 - dx * 0.08], [-0.652 + dx, 0.828 - dx * 0.08], [-0.634 + dx, 0.819 - dx * 0.08], [-0.644 + dx, 0.818 - dx * 0.08]]), gfx);
  }
}

/** Brake disc + caliper on the right (+Z) side. */
function DiscBrake({
  x,
  y,
  radius,
  angle,
  caliperMat,
  wave = false,
  z = 0.077,
}: {
  x: number;
  y: number;
  radius: number;
  angle: number;
  caliperMat: THREE.Material;
  wave?: boolean;
  z?: number;
}) {
  return (
    <>
      <BrakeDisc x={x} y={y} z={z} radius={radius} wave={wave} carrierMat={MAT.blackAno} rotorMat={MAT.rotor} />
      <Caliper x={x} y={y} z={z + 0.036} radius={radius} angleDeg={angle} mat={caliperMat} />
    </>
  );
}

/** Small bolt, axis Z by default. */
function Bolt({ pos, r = 0.005, len = 0.01, mat = MAT.steel, axis = 'z' }: { pos: Vec3; r?: number; len?: number; mat?: THREE.Material; axis?: 'x' | 'y' | 'z' }) {
  const rot: Vec3 = axis === 'z' ? [Math.PI / 2, 0, 0] : axis === 'x' ? [0, 0, Math.PI / 2] : [0, 0, 0];
  return <Cyl radius={r} height={len} pos={pos} rot={rot} radial={6} mat={mat} />;
}

/** Thin cable or hose. */
function Cable({ points, r = 0.004, mat = MAT.hose }: { points: Vec3[]; r?: number; mat?: THREE.Material }) {
  return <Tube points={points} radius={r} mat={mat} segments={26} radial={6} />;
}

/** Teardrop mirrors on thin stalks (WR125R). */
function StalkMirrors({ x, y, half, rise = 0.04, mat }: { x: number; y: number; half: number; rise?: number; mat?: THREE.Material }) {
  const stem = mat ?? MAT.plasticBlack;
  return (
    <group>
      {([1, -1] as const).map((s) => {
        const base: Vec3 = [x + 0.012, y, s * half * 0.58];
        const elbow: Vec3 = [x - 0.016, y + rise, s * half * 0.63];
        const head: Vec3 = [x - 0.04, y + rise + 0.036, s * half * 0.71];
        return (
          <group key={s}>
            <Rod a={base} b={elbow} r={0.005} mat={stem} radial={8} />
            <Rod a={elbow} b={head} r={0.0045} mat={stem} radial={8} />
            <Cyl radius={0.007} height={0.014} pos={base} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steelDark} />
            <group position={head} rotation={[s * 0.2, s * -0.5, 0.26]}>
              <mesh scale={[0.007, 0.034, 0.025]} material={MAT.plasticBlack} castShadow>
                <sphereGeometry args={[1, 16, 12]} />
              </mesh>
              <mesh scale={[0.003, 0.028, 0.02]} position={[-0.006, 0, 0]} material={MAT.mirrorGlass}>
                <sphereGeometry args={[1, 16, 12]} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}

/** Cylindrical muffler between two points with end cap, clamp and heat shield. */
function Muffler({
  from,
  to,
  r0 = 0.05,
  r1 = 0.056,
  mat = paint('#14171a', { metal: 0.4, rough: 0.42 }),
  capMat = MAT.aluDark,
  shieldMat = MAT.heatShieldDark,
  shield = true,
  outlet = true,
}: {
  from: Vec3;
  to: Vec3;
  r0?: number;
  r1?: number;
  mat?: THREE.Material;
  capMat?: THREE.Material;
  shieldMat?: THREE.Material;
  shield?: boolean;
  outlet?: boolean;
}) {
  const dir = new THREE.Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  const len = dir.length();
  const u = dir.clone().normalize();
  const ang = Math.atan2(u.y, u.x);
  const mid = new THREE.Vector3((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2);
  const capEnd: Vec3 = [to[0] + u.x * 0.035, to[1] + u.y * 0.035, to[2]];
  const tipEnd: Vec3 = [to[0] + u.x * 0.055, to[1] + u.y * 0.055, to[2]];
  const band = (t: number): Vec3 => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, from[2]];
  return (
    <group>
      <Rod a={from} b={to} r={r0} r2={r1} mat={mat} radial={20} />
      <Rod a={to} b={capEnd} r={r1} r2={r1 * 0.86} mat={capMat} radial={20} />
      {outlet && <Rod a={capEnd} b={tipEnd} r={r1 * 0.5} r2={r1 * 0.46} mat={MAT.steelBlue} radial={16} />}
      {[0.14, 0.82].map((t, i) => {
        const p = band(t);
        return (
          <mesh key={i} position={p} rotation={[0, 0, ang + Math.PI / 2]} material={MAT.steelDark}>
            <cylinderGeometry args={[r0 + (r1 - r0) * t + 0.004, r0 + (r1 - r0) * t + 0.004, 0.018, 20]} />
          </mesh>
        );
      })}
      {shield && (
        <RB
          size={[Math.min(len * 0.6, 0.24), 0.052, 0.014]}
          pos={[mid.x, mid.y, mid.z + Math.max(r0, r1) * 0.86 + 0.004]}
          rot={[0, 0, ang]}
          radius={0.007}
          mat={shieldMat}
        />
      )}
      {/* hanger strap */}
      <Rod a={[mid.x - 0.02, mid.y + 0.04, from[2]]} b={[mid.x - 0.04, mid.y + 0.11, from[2] - 0.02]} r={0.007} mat={MAT.steelDark} radial={8} />
    </group>
  );
}

/** Ring of small bolts around a centre in the XY plane (engine covers, flanges). */
function BoltCircle({
  cx,
  cy,
  z,
  radius,
  count,
  r = 0.0045,
  len = 0.009,
  mat = MAT.steel,
  start = 0,
}: {
  cx: number;
  cy: number;
  z: number;
  radius: number;
  count: number;
  r?: number;
  len?: number;
  mat?: THREE.Material;
  start?: number;
}) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const a = start + (i / count) * Math.PI * 2;
        return <Bolt key={i} pos={[cx + Math.cos(a) * radius, cy + Math.sin(a) * radius, z]} r={r} len={len} mat={mat} />;
      })}
    </>
  );
}

/** Small tension spring (exhaust flange, brake-light switch, pedal return). */
function TensionSpring({ a, b, r = 0.007, coils = 6 }: { a: Vec3; b: Vec3; r?: number; coils?: number }) {
  return <Spring a={a} b={b} radius={r} coils={coils} wire={0.0016} mat={MAT.steelDark} samples={6} />;
}

/** Ribbed rubber grip rings along a Z-aligned handlebar grip. */
function GripRibs({ x, y, zFrom, zTo, mat = MAT.rubberGrey }: { x: number; y: number; zFrom: number; zTo: number; mat?: THREE.Material }) {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => {
        const z = zFrom + ((zTo - zFrom) * (i + 0.5)) / 5;
        return <Cyl key={i} radius={0.0188} height={0.005} pos={[x, y, z]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={mat} />;
      })}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Yamaha WR125R (2026, enduro)                                        */
/* ------------------------------------------------------------------ */

// High-mounted motocross fender: sits well above the 21" tyre (crown clear ~0.10 m), rear end
// bolted at the lower triple clamp, long forward beak ending above the wheel's leading edge.
// Centre of front wheel: x = 0.715, y = 0.3367; outer radius 0.3367.
const WR_FENDER: LoftSection[] = [
  { x: 0.935, cy: 0.800, hh: 0.003, hw: 0.010 },
  { x: 0.900, cy: 0.828, hh: 0.004, hw: 0.028 },
  { x: 0.845, cy: 0.868, hh: 0.006, hw: 0.046 },
  { x: 0.775, cy: 0.904, hh: 0.007, hw: 0.058 },
  { x: 0.695, cy: 0.928, hh: 0.008, hw: 0.064 },
  { x: 0.595, cy: 0.938, hh: 0.008, hw: 0.064 },
  { x: 0.505, cy: 0.928, hh: 0.008, hw: 0.058 },
  { x: 0.435, cy: 0.905, hh: 0.007, hw: 0.048 },
  { x: 0.385, cy: 0.876, hh: 0.006, hw: 0.034 },
];

// Slimmer, higher tank with a flat top line (y ~0.92-0.935) between the knees (photo).
const WR_TANK: LoftSection[] = [
  { x: 0.45, cy: 0.892, hh: 0.024, hw: 0.04 },
  { x: 0.36, cy: 0.902, hh: 0.032, hw: 0.074 },
  { x: 0.22, cy: 0.9, hh: 0.035, hw: 0.094 },
  { x: 0.08, cy: 0.892, hh: 0.033, hw: 0.084 },
  { x: -0.03, cy: 0.874, hh: 0.03, hw: 0.064 },
];

const WR_SEAT: LoftSection[] = [
  { x: 0.205, cy: 0.872, hh: 0.026, hw: 0.042 },
  { x: 0.1, cy: 0.856, hh: 0.036, hw: 0.078 },
  { x: -0.08, cy: 0.843, hh: 0.037, hw: 0.1 },
  { x: -0.26, cy: 0.834, hh: 0.036, hw: 0.102 },
  { x: -0.44, cy: 0.838, hh: 0.034, hw: 0.094 },
  { x: -0.58, cy: 0.862, hh: 0.03, hw: 0.076 },
  { x: -0.67, cy: 0.895, hh: 0.022, hw: 0.046 },
];

const WR_REAR_FENDER: LoftSection[] = [
  { x: -0.52, cy: 0.885, hh: 0.02, hw: 0.07 },
  { x: -0.66, cy: 0.925, hh: 0.017, hw: 0.072 },
  { x: -0.80, cy: 0.968, hh: 0.014, hw: 0.056 },
  { x: -0.92, cy: 0.995, hh: 0.010, hw: 0.034 },
  { x: -1.00, cy: 1.000, hh: 0.004, hw: 0.012 },
];

function Wr125r({ state, decor, selectedSlot, onSelectSlot }: KitProps) {
  const lv = liveryFor(WR_META, decor);
  const decorated = decor !== null;
  const altBody = state.bodywork === 'alt';
  const isBlack = !decorated && !altBody && lv.primary.toLowerCase() === '#1b1b1b';
  const mainColor = altBody ? '#eef1f3' : lv.primary;
  const mainMat = paint(mainColor, { metal: 0.42, rough: 0.26 });
  const darkMat = paint(decorated ? lv.secondary : '#101317', { metal: 0.3, rough: 0.4 });
  const blackPlastic = MAT.plasticBlack;
  // WR125R factory seat is body-coloured blue vinyl (see photo); comfort alt stays grey.
  const seatBlue = paint(mainColor, { metal: 0.18, rough: 0.46, clear: 0.32, clearRough: 0.38, envMapIntensity: 0.8 });
  const seatPiping = plastic(altBody ? '#8d969e' : isBlack ? '#474e55' : '#15247a', 0.66);
  const silverMat = metal('#cfd3d6', 0.3);
  const silverRim = metal('#dcdfe1', 0.26);
  const silverHub = metal('#d2d5d8', 0.32);
  // photo: cast crankcases are mid/dark grey graphite, only the round side covers are silver-grey
  const casingMat = paint('#b6bbc0', { metal: 0.58, rough: 0.3, clear: 0.3 });
  const casingMid = paint('#6e7479', { metal: 0.55, rough: 0.44 });
  const engineBlack = paint('#141518', { metal: 0.3, rough: 0.45 });
  const shockSpring = metal('#b7bbc0', 0.34);
  // Yamaha Black (Werkstyp): schwarze Schwinge, dunklere Dekore (Dossier 4.1)
  const swingMat = isBlack ? MAT.frameBlack : silverMat;
  const frameSilver = metal('#c3c7ca', 0.34);
  const gfxHex = decorated ? lv.accent : isBlack ? '#bcc3c9' : '#f4f7fa';
  const cyanHex = decorated ? lv.accent : isBlack ? '#8f989f' : '#39c4f2';
  const inkHex = altBody ? '#f4f8fb' : '#0b0e12';
  const subHex = altBody ? '#bfeaff' : '#1436c0';
  // WR125R: the stock silencer is black and tucked in behind the rear side panel (photo);
  // only a short tip peeks out below the rear fender, nothing sticks out past the tail.
  // stock silencer sits inboard behind the blue side panel (photo): only its lower half and the
  // rear cap peek out below the panel edge, nothing crosses the YAMAHA decal.
  const muffZ = 0.067;
  const muffFrom: Vec3 = state.exhaust === 'short' ? [-0.34, 0.668, muffZ] : state.exhaust === 'race' ? [-0.33, 0.672, 0.07] : [-0.33, 0.662, muffZ];
  const muffTo: Vec3 = state.exhaust === 'short' ? [-0.66, 0.742, muffZ] : state.exhaust === 'race' ? [-0.84, 0.782, 0.074] : [-0.8, 0.768, 0.069];

  /* Dossier 5.1/5.2/5.4 */
  const FX = 0.715;
  const RX = -0.715;
  const fRim = rimRadius(21);
  const rRim = rimRadius(18);
  const fR = tyreRadius(21, 70, 100);
  const rR = tyreRadius(18, 104, 100);
  const FW = 0.075;
  const RW = 0.108;
  const RAKE = 28.33;
  const FORK_LEN = 0.9;
  const LEG = 0.097;
  const [ftx, fty] = forkTop(FX, fR, RAKE, FORK_LEN);
  const barX = ftx - 0.035;
  const barY = fty + 0.025;
  const gripX = barX - 0.05;
  const gripY = barY + 0.048;

  const tyreKind = state.tires === 'removed' ? null : state.tires === 'alt' ? 'semi' : 'dual';
  const wheelsRemoved = state.wheels === 'removed';
  const castAlt = state.wheels === 'alt';
  const frontDiscR = state.brakes === 'alt' ? 0.1435 : 0.1335;
  const rearSprocketGear45 = state.drivetrain === 'gear45';
  const rearSprocket = { x: RX, y: rR, r: rearSprocketGear45 ? 0.108 : 0.094, z: -0.092 };
  const chainGold = state.drivetrain === 'gold';

  return (
    <group name="yamaha-wr125r">
      {/* ------------------------------ Wheels ------------------------------ */}
      <PickGroup slot="wheels" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
        {wheelsRemoved ? (
          tyreKind && (
            <>
              <Tyre x={FX} y={fR} z={0} outerR={fR} rimR={fRim} width={FW} kind={tyreKind} />
              <Tyre x={RX} y={rR} z={0} outerR={rR} rimR={rRim} width={RW} kind={tyreKind} />
            </>
          )
        ) : (
          <>
            <Wheel
              x={FX}
              y={fR}
              outerR={fR}
              rimR={fRim}
              width={FW}
              rimWidth={0.044}
              tyre={tyreKind}
              rimStyle={castAlt ? 'cast' : 'spoke'}
              castDesign="sport10"
              rimMat={castAlt ? anodized('#b08a2e', 0.32) : silverRim}
              spokeMat={castAlt ? anodized('#b08a2e', 0.32) : MAT.steel}
              hubMat={castAlt ? anodized('#b08a2e', 0.32) : silverHub}
              hubWidth={0.1}
              brakes={null}
            />
            <Wheel
              x={RX}
              y={rR}
              outerR={rR}
              rimR={rRim}
              width={RW}
              rimWidth={0.062}
              tyre={tyreKind}
              rimStyle={castAlt ? 'cast' : 'spoke'}
              castDesign="sport10"
              rimMat={castAlt ? anodized('#b08a2e', 0.32) : silverRim}
              spokeMat={castAlt ? anodized('#b08a2e', 0.32) : MAT.steel}
              hubMat={castAlt ? anodized('#b08a2e', 0.32) : silverHub}
              hubWidth={0.115}
              brakes={null}
            />
            {/* valve stems + rim locks */}
            {([1, -1] as const).map((s) => (
              <group key={`valve${s}`}>
                <Cyl radius={0.004} height={0.036} pos={[FX + 0.2, fR - 0.17, s * 0.05]} rot={[Math.PI / 2, 0, 0.5]} radial={8} mat={MAT.steelDark} />
                <Cyl radius={0.004} height={0.036} pos={[RX + 0.19, rR - 0.17, s * 0.06]} rot={[Math.PI / 2, 0, 0.5]} radial={8} mat={MAT.steelDark} />
              </group>
            ))}
          </>
        )}
      </PickGroup>

      {/* ------------------------------ Brakes ------------------------------ */}
      {state.brakes !== 'removed' && (
        <PickGroup slot="brakes" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          <DiscBrake x={FX} y={fR} radius={frontDiscR} angle={152} caliperMat={MAT.caliperBlack} wave={state.brakes === 'alt'} z={0.077} />
          <DiscBrake x={RX} y={rR} radius={0.11} angle={198} caliperMat={MAT.caliperBlack} wave={state.brakes === 'alt'} z={0.079} />
          {/* Single-channel ABS ring on the front hub */}
          <Ring radius={0.052} tube={0.0045} pos={[FX, fR, 0.094]} mat={MAT.steelDark} />
          {/* front brake hose with banjo + guide clips */}
          <Cyl radius={0.0075} height={0.014} pos={[0.594, 0.434, 0.118]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steel} />
          <Cable points={[[0.594, 0.442, 0.112], [0.57, 0.58, 0.105], [0.52, 0.76, 0.095], [0.44, 0.93, 0.09], [0.40, 1.05, 0.13], [0.32, 1.18, 0.22]]} r={0.0042} />
          <RB size={[0.016, 0.018, 0.018]} pos={[0.53, 0.76, 0.1]} radius={0.005} mat={MAT.aluDark} />
          {/* extra hose guide clips on the lower fork leg */}
          <RB size={[0.014, 0.022, 0.026]} pos={[0.6, 0.65, 0.1]} radius={0.004} mat={MAT.steelDark} />
          <RB size={[0.014, 0.022, 0.026]} pos={[0.565, 0.78, 0.095]} radius={0.004} mat={MAT.steelDark} />
          {/* front wheel-speed sensor + lead */}
          <RB size={[0.022, 0.024, 0.018]} pos={[FX - 0.045, fR + 0.085, 0.095]} radius={0.005} mat={MAT.plasticBlack} />
          <Cable points={[[FX - 0.05, fR + 0.1, 0.092], [FX - 0.08, fR + 0.18, 0.1], [0.64, 0.63, 0.1], [0.6, 0.76, 0.095], [0.48, 0.93, 0.088]]} r={0.0028} />
          {/* rear brake hose, master cylinder and caliper stay */}
          <Cable points={[[-0.79, 0.36, 0.115], [-0.68, 0.43, 0.125], [-0.52, 0.47, 0.14], [-0.38, 0.46, 0.15], [-0.22, 0.42, 0.16], [-0.12, 0.4, 0.165]]} r={0.0042} />
          <RB size={[0.05, 0.07, 0.04]} pos={[-0.11, 0.39, 0.16]} radius={0.012} mat={MAT.aluDark} />
          <Cyl radius={0.012} height={0.01} pos={[-0.1, 0.43, 0.18]} radial={12} mat={MAT.plasticBlack} />
          <RB size={[0.16, 0.022, 0.012]} pos={[-0.66, 0.35, 0.13]} rot={[0, 0, -0.28]} radius={0.006} mat={MAT.aluDark} />
          {/* hose clip on the swingarm + rear ABS sensor lead along the arm */}
          <RB size={[0.02, 0.03, 0.036]} pos={[-0.5, 0.445, 0.135]} radius={0.005} mat={MAT.steelDark} />
          <RB size={[0.02, 0.024, 0.03]} pos={[-0.3, 0.5, 0.062]} radius={0.005} mat={MAT.plasticBlack} />
          <Cable points={[[-0.73, 0.4, 0.085], [-0.6, 0.43, 0.068], [-0.42, 0.47, 0.062], [-0.24, 0.525, 0.058], [-0.12, 0.6, 0.05], [-0.08, 0.66, 0.04]]} r={0.003} />
        </PickGroup>
      )}

      {/* ------------------------------ Fork + shock ------------------------ */}
      {state.suspension !== 'removed' && (
        <PickGroup slot="suspension" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          <FrontFork
            axleX={FX}
            axleY={fR}
            rakeDeg={RAKE}
            length={FORK_LEN}
            usd={false}
            legOffset={LEG}
            upperMat={state.suspension === 'alt' ? MAT.gold : MAT.blackAno}
            lowerMat={MAT.blackAno}
            clampMat={MAT.blackAno}
            capMat={MAT.aluDark}
            gaiters="none"
            guards="none"
            clampTop={0.9}
            clampLow={0.75}
          />
          {/* round side reflectors on the fork legs */}
          {([1, -1] as const).map((s) => (
            <Cyl key={`refl${s}`} radius={0.017} height={0.012} pos={[0.64, 0.53, s * (LEG + 0.012)]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.reflectorAmber} />
          ))}
          <Monoshock top={[-0.2, 0.82]} bottom={[-0.075, 0.475]} springMat={shockSpring} bodyMat={MAT.aluDark} reservoir={false} />
          {/* front axle nut, left axle cap and fork hose guides */}
          <Cyl radius={0.015} height={0.022} pos={[FX, fR, LEG + 0.03]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.steel} />
          <Cyl radius={0.012} height={0.018} pos={[FX, fR, -(LEG + 0.028)]} rot={[Math.PI / 2, 0, 0]} radial={12} mat={MAT.steelDark} />
          <Bolt pos={[FX - 0.02, fR + 0.028, LEG + 0.004]} r={0.005} len={0.012} mat={MAT.steelDark} />
          <RB size={[0.03, 0.02, 0.028]} pos={[0.588, 0.58, 0.108]} radius={0.004} mat={MAT.steelDark} />
          <RB size={[0.036, 0.02, 0.026]} pos={[0.51, 0.76, 0.099]} radius={0.004} mat={MAT.steelDark} />
          {/* shock preload ring + reservoir hose clamp */}
          <Cyl radius={0.03} height={0.012} pos={[-0.178, 0.79, 0]} rot={[0, 0, 0.35]} radial={18} mat={MAT.aluDark} />
          <Bolt pos={[-0.235, 0.65, 0.092]} r={0.005} len={0.012} mat={MAT.steel} />
          {/* linkage plates + bolts */}
          {([1, -1] as const).map((s) => (
            <group key={`link${s}`}>
              <RB size={[0.15, 0.028, 0.014]} pos={[-0.105, 0.445, s * 0.088]} rot={[0, 0, -0.32]} radius={0.007} mat={MAT.aluDark} />
              <Bolt pos={[-0.075, 0.475, s * 0.1]} r={0.008} len={0.018} />
              <Bolt pos={[-0.155, 0.45, s * 0.1]} r={0.008} len={0.018} />
            </group>
          ))}
        </PickGroup>
      )}

      {/* ------------------------------ Swingarm + chain -------------------- */}
      <Swingarm pivotX={-0.13} pivotY={0.45} axleX={RX} axleY={rR} armMat={swingMat} armWidth={0.072} armHeight={0.062} armThickness={0.026} brace />
      {/* chain guard + slider */}
      <RB size={[0.36, 0.02, 0.03]} pos={[-0.42, 0.485, -0.098]} rot={[0, 0, 0.197]} radius={0.007} mat={blackPlastic} />
      <RB size={[0.06, 0.11, 0.032]} pos={[-0.13, 0.43, -0.098]} radius={0.008} mat={blackPlastic} />
      {/* rear axle nut + chain adjuster blocks and bolts (both sides) */}
      {([1, -1] as const).map((s) => (
        <group key={`adj${s}`}>
          {s === -1 && <Cyl radius={0.015} height={0.018} pos={[RX, rR, -0.101]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.steelDark} />}
          <RB size={[0.052, 0.028, 0.012]} pos={[RX - 0.005, rR, s * 0.094]} radius={0.005} mat={MAT.steelDark} />
          <Rod a={[RX - 0.085, rR + 0.006, s * 0.097]} b={[RX + 0.03, rR + 0.006, s * 0.097]} r={0.004} mat={MAT.steel} radial={8} />
          <Bolt pos={[RX - 0.088, rR + 0.006, s * 0.097]} r={0.006} len={0.016} mat={MAT.steelDark} />
        </group>
      ))}
      {/* lower chain roller + swingarm chain slider */}
      <Cyl radius={0.022} height={0.03} pos={[-0.21, 0.355, -0.098]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={blackPlastic} />
      <Bolt pos={[-0.21, 0.355, -0.116]} r={0.006} len={0.008} mat={MAT.steel} />
      <RB size={[0.13, 0.018, 0.03]} pos={[-0.24, 0.472, -0.095]} rot={[0, 0, 0.14]} radius={0.006} mat={blackPlastic} />
      {state.drivetrain !== 'removed' && (
        <PickGroup slot="drivetrain" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          <Sprocket x={rearSprocket.x} y={rearSprocket.y} z={rearSprocket.z} radius={rearSprocket.r} teeth={rearSprocketGear45 ? 52 : 48} mat={chainGold ? MAT.chainGold : MAT.steel} />
          <ChainDrive frontX={-0.085} frontY={0.435} frontR={0.037} rearX={rearSprocket.x} rearY={rearSprocket.y} rearR={rearSprocket.r} z={rearSprocket.z} gold={chainGold} pitch={0.0145} />
          <RB size={[0.11, 0.1, 0.028]} pos={[-0.085, 0.445, -0.112]} radius={0.02} mat={blackPlastic} />
          <Bolt pos={[-0.11, 0.47, -0.128]} r={0.005} len={0.008} />
          <Bolt pos={[-0.06, 0.42, -0.128]} r={0.005} len={0.008} />
          {/* rear sprocket mounting nuts + front sprocket retaining bolt */}
          {Array.from({ length: 5 }).map((_, i) => {
            const a = (i / 5) * Math.PI * 2 + 0.3;
            return <Bolt key={`sn${i}`} pos={[RX + Math.cos(a) * 0.034, rR + Math.sin(a) * 0.034, rearSprocket.z - 0.011]} r={0.005} len={0.01} mat={MAT.steel} />;
          })}
          <Bolt pos={[-0.085, 0.435, -0.128]} r={0.008} len={0.014} mat={MAT.steel} />
        </PickGroup>
      )}

      {/* ------------------------------ Handlebars + cables ---------------- */}
      {state.handlebar !== 'removed' && (
        <PickGroup slot="handlebar" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          <Bars
            x={barX}
            y={barY}
            mode="wide"
            width={state.handlebar === 'alt' ? 0.78 : 0.82}
            mat={MAT.aluBlack}
            gripMat={MAT.rubber}
            rise={0.04}
            sweep={0.05}
            rakeDeg={RAKE}
            legOffset={LEG}
            padColor={null}
          />
          {/* black wrap-around handguards in front of the levers */}
          {([1, -1] as const).map((s) => (
            <group key={`hg${s}`}>
              <RB size={[0.03, 0.075, 0.026]} pos={[gripX + 0.086, gripY + 0.012, s * 0.385]} rot={[0, 0, -0.24]} radius={0.012} mat={blackPlastic} />
              <Rod a={[gripX + 0.058, gripY + 0.012, s * 0.345]} b={[gripX + 0.084, gripY + 0.012, s * 0.385]} r={0.005} mat={MAT.steelDark} radial={6} />
            </group>
          ))}
          {/* grips ends, brake/clutch reservoirs, switchgear */}
          {([1, -1] as const).map((s) => (
            <group key={`ctrl${s}`}>
              <Cyl radius={0.0185} height={0.008} pos={[gripX, gripY, s * 0.404]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.steelDark} />
              <RB size={[0.04, 0.045, 0.045]} pos={[gripX + 0.06, gripY + 0.02, s * 0.235]} radius={0.01} mat={MAT.plasticBlack} />
              <GripRibs x={gripX} y={gripY} zFrom={s * 0.29} zTo={s * 0.4} />
              <Cyl radius={0.007} height={0.02} pos={[gripX + 0.062, gripY + 0.036, s * 0.27]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steel} />
              <Bolt pos={[gripX + 0.055, gripY + 0.02, s * 0.252]} r={0.005} len={0.016} mat={MAT.steel} />
              {s === 1 && (
                <>
                  <RB size={[0.036, 0.03, 0.05]} pos={[gripX + 0.06, gripY + 0.045, 0.235]} radius={0.009} mat={MAT.plasticBlack} />
                  <Cyl radius={0.012} height={0.01} pos={[gripX + 0.06, gripY + 0.063, 0.235]} radial={12} mat={MAT.steel} />
                </>
              )}
            </group>
          ))}
          {/* throttle/clutch cables to the engine */}
          <Cable points={[[gripX, gripY + 0.02, 0.21], [0.31, 0.98, 0.16], [0.33, 0.82, 0.1], [0.28, 0.68, 0.075], [0.17, 0.61, 0.06]]} r={0.0035} />
          <Cable points={[[gripX, gripY + 0.02, -0.21], [0.3, 0.99, -0.14], [0.35, 0.83, -0.085], [0.3, 0.69, -0.065], [0.17, 0.62, -0.045]]} r={0.0035} />
          <Cable points={[[0.33, 1.04, 0.08], [0.37, 0.95, 0.05], [0.34, 0.84, 0.02], [0.25, 0.78, 0.02]]} r={0.004} />
          {/* ignition barrel with key slot, steering lock and horn */}
          <Cyl radius={0.017} height={0.014} pos={[0.405, 1.0, 0.082]} rot={[0.35, 0, -0.4]} radial={16} mat={MAT.aluDark} />
          <RB size={[0.014, 0.006, 0.012]} pos={[0.411, 1.007, 0.084]} rot={[0.35, 0, -0.4]} radius={0.003} mat={MAT.steel} />
          <Cyl radius={0.012} height={0.012} pos={[0.418, 0.985, -0.062]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.aluDark} />
          <Cyl radius={0.027} height={0.022} pos={[0.245, 0.69, 0.105]} rot={[Math.PI / 2, 0, 0.4]} radial={18} mat={blackPlastic} />
          <Cyl radius={0.01} height={0.028} pos={[0.245, 0.69, 0.105]} rot={[Math.PI / 2, 0, 0.4]} radial={10} mat={MAT.steel} />
          {/* loom wires running from the steering head back under the tank */}
          <Cable points={[[0.33, 1.02, -0.075], [0.28, 0.95, -0.07], [0.2, 0.91, -0.06], [0.08, 0.86, -0.055]]} r={0.0036} mat={paint('#d6a11f', { metal: 0.1, rough: 0.5 })} />
          <Cable points={[[0.335, 1.0, -0.082], [0.27, 0.92, -0.08], [0.18, 0.86, -0.075], [0.05, 0.82, -0.08]]} r={0.003} mat={MAT.hose} />
          <RB size={[0.016, 0.022, 0.03]} pos={[0.17, 0.895, -0.065]} radius={0.005} mat={MAT.plasticBlack} />
        </PickGroup>
      )}

      {/* ------------------------------ Mirrors ----------------------------- */}
      {state.mirrors !== 'removed' && state.handlebar !== 'removed' && (
        <PickGroup slot="mirrors" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          <StalkMirrors x={gripX + 0.02} y={gripY - 0.008} half={0.38} rise={0.04} />
        </PickGroup>
      )}

      {/* ------------------------------ Lighting ---------------------------- */}
      {state.lighting !== 'removed' && (
        <PickGroup slot="lighting" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          {/* blue enduro mask: shield ~12 cm long, 16 cm across, leaning back with the fork */}
          <group position={[0.492, 0, 0]}>
          <group position={[-0.492, 0, 0]} scale={[0.78, 1, 0.86]}>
          <Extrude
            shape={polygon([[0.585, 0.958], [0.552, 0.936], [0.482, 0.930], [0.444, 0.948], [0.430, 0.990], [0.434, 1.045], [0.444, 1.095], [0.460, 1.135], [0.482, 1.156], [0.504, 1.150], [0.528, 1.112], [0.556, 1.050], [0.578, 0.990]])}
            depth={0.19}
            mat={mainMat}
            bevel={0.014}
            bevelSeg={3}
            curveSegments={10}
          />
          {/* peaked visor hood across the top of the mask */}
          <Extrude
            shape={polygon([[0.448, 1.130], [0.470, 1.160], [0.505, 1.158], [0.545, 1.128], [0.505, 1.118], [0.470, 1.133]])}
            depth={0.15}
            mat={mainMat}
            bevel={0.007}
            bevelSeg={2}
            curveSegments={6}
          />
          {/* small clear flyscreen rising from the mask top */}
          <RB size={[0.012, 0.055, 0.10]} pos={[0.482, 1.172, 0]} rot={[0, 0, -0.42]} radius={0.014} mat={MAT.glassClear} />
          {/* grey mesh vent on each side of the mask (as on the studio bike) */}
          {([1, -1] as const).map((s) => (
            <group key={`vent${s}`}>
              <RB size={[0.05, 0.022, 0.006]} pos={[0.494, 1.052, s * 0.0975]} rot={[0, 0, -0.32]} radius={0.004} mat={MAT.plasticDark} />
              {[-0.018, -0.009, 0, 0.009, 0.018].map((dx, i) => (
                <RB key={i} size={[0.0026, 0.018, 0.004]} pos={[0.494 + dx * 0.95, 1.052 + dx * 0.31, s * 0.1015]} rot={[0, 0, -0.32]} radius={0.001} mat={MAT.alu} />
              ))}
            </group>
          ))}
          {/* dark front fascia on the lower mask face around headlight and position light */}
          <RB size={[0.022, 0.10, 0.17]} pos={[0.592, 0.992, 0]} rot={[0, 0, 0.41]} radius={0.008} mat={darkMat} />
          {/* slim upper position light in a dark recess */}
          <RB size={[0.012, 0.02, 0.06]} pos={[0.578, 1.060, 0]} rot={[0, 0, 0.41]} radius={0.005} mat={blackPlastic} />
          <RB size={[0.006, 0.010, 0.05]} pos={[0.585, 1.063, 0]} rot={[0, 0, 0.41]} radius={0.0025} mat={MAT.ledWhite} />
          {/* small round enduro headlight low in the mask: black bezel, chrome ring, clear lens, LED core */}
          <Cyl radius={0.034} height={0.03} pos={[0.602, 0.982, 0]} rot={[0, 0, Math.PI / 2]} radial={24} mat={blackPlastic} />
          <Cyl radius={0.028} height={0.016} pos={[0.618, 0.982, 0]} rot={[0, 0, Math.PI / 2]} radial={24} mat={MAT.chrome} />
          <Cyl radius={0.022} height={0.009} pos={[0.626, 0.982, 0]} rot={[0, 0, Math.PI / 2]} radial={22} mat={MAT.glassClear} />
          <Cyl radius={0.013} height={0.006} pos={[0.630, 0.982, 0]} rot={[0, 0, Math.PI / 2]} radial={18} mat={MAT.ledWhite} />
          <Cyl radius={0.006} height={0.004} pos={[0.633, 0.982, 0]} rot={[0, 0, Math.PI / 2]} radial={14} mat={MAT.chrome} />
          {/* headlight bezel screws, chrome reflector ring and DRL bar above the lens */}
          {[0.8, 2.2, 3.9, 5.4].map((a, i) => (
            <Cyl key={`hb${i}`} radius={0.0032} height={0.008} pos={[0.61, 0.982 + Math.sin(a) * 0.029, Math.cos(a) * 0.029]} rot={[0, 0, Math.PI / 2]} radial={8} mat={MAT.steel} />
          ))}
          <Ring radius={0.019} tube={0.0022} pos={[0.634, 0.982, 0]} rot={[0, Math.PI / 2, 0]} mat={MAT.chrome} radial={8} tubular={28} />
          <RB size={[0.008, 0.007, 0.05]} pos={[0.588, 1.036, 0]} rot={[0, 0, 0.41]} radius={0.0025} mat={MAT.ledWhite} />
          <Cyl radius={0.004} height={0.012} pos={[0.487, 1.168, 0.016]} rot={[0, 0, -0.42]} radial={8} mat={MAT.steel} />
          <Cyl radius={0.004} height={0.012} pos={[0.487, 1.168, -0.016]} rot={[0, 0, -0.42]} radial={8} mat={MAT.steel} />
          {/* small clear indicators on thin stalks beside the mask */}
          {([1, -1] as const).map((s) => (
            <Indicator key={`ind${s}`} pos={[0.49, 1.0, s * 0.104]} dir={[0.4, 0.05, s * 0.85]} stem={0.03} lensMat={MAT.lensWhite} baseMat={blackPlastic} size={0.02} />
          ))}
          </group>
          </group>
          {/* compact LCD tucked low behind the mask */}
          <RB size={[0.085, 0.05, 0.105]} pos={[0.342, 1.017, 0]} rot={[0, 0, -0.55]} radius={0.012} mat={blackPlastic} />
          <RB size={[0.055, 0.03, 0.075]} pos={[0.359, 1.02, 0]} rot={[0, 0, -0.55]} radius={0.004} mat={glow('#8fd4ff', 1.1, '#0b1a24')} />
          {/* indicator LEDs + mode buttons under the LCD */}
          <RB size={[0.006, 0.008, 0.008]} pos={[0.368, 1.035, -0.024]} radius={0.0015} mat={MAT.ledPos} />
          <RB size={[0.006, 0.008, 0.008]} pos={[0.368, 1.035, 0]} radius={0.0015} mat={glow('#ffb020', 1.4, '#3a2404')} />
          <RB size={[0.006, 0.008, 0.008]} pos={[0.368, 1.035, 0.024]} radius={0.0015} mat={MAT.ledRed} />
          <RB size={[0.015, 0.008, 0.018]} pos={[0.32, 0.994, -0.03]} radius={0.003} mat={MAT.plasticDark} />
          <RB size={[0.015, 0.008, 0.018]} pos={[0.32, 0.994, 0.03]} radius={0.003} mat={MAT.plasticDark} />
        </PickGroup>
      )}

      {/* ------------------------------ Front fender ------------------------ */}
      {state.fender !== 'removed' && (
        <PickGroup slot="fender" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          {(() => {
            const secs = state.fender === 'alt' ? WR_FENDER.slice(2) : WR_FENDER;
            return (
              <>
                <Loft sections={secs} mat={mainMat} radial={18} />
                <Loft sections={secs.map((s) => ({ x: s.x, cy: s.cy + s.hh * 0.9, hh: 0.006, hw: s.hw * 0.28 }))} mat={mainMat} radial={12} />
              </>
            );
          })()}
          {/* slim down-turned side lips hugging the fender edge */}
          <SymPanel
            points={[[0.845, 0.850], [0.775, 0.892], [0.695, 0.914], [0.595, 0.922], [0.505, 0.910], [0.435, 0.887], [0.52, 0.878], [0.60, 0.892], [0.69, 0.888], [0.77, 0.864], [0.835, 0.828]]}
            z={0.062}
            depth={0.012}
            mat={mainMat}
            bevel={0.005}
            smooth
          />
          {/* black mounting bridge from the lower triple clamp up to the fender crown */}
          <RB size={[0.034, 0.095, 0.082]} pos={[0.428, 0.935, 0]} rot={[0, 0, 0.30]} radius={0.011} mat={blackPlastic} />
          <RB size={[0.105, 0.02, 0.11]} pos={[0.495, 0.905, 0]} rot={[0, 0, 0.16]} radius={0.008} mat={blackPlastic} />
          <Bolt pos={[0.51, 0.942, 0.042]} axis="y" r={0.005} len={0.012} mat={MAT.steelDark} />
          <Bolt pos={[0.51, 0.942, -0.042]} axis="y" r={0.005} len={0.012} mat={MAT.steelDark} />
          <Bolt pos={[0.45, 0.922, 0.042]} axis="y" r={0.005} len={0.012} mat={MAT.steelDark} />
          <Bolt pos={[0.45, 0.922, -0.042]} axis="y" r={0.005} len={0.012} mat={MAT.steelDark} />
        </PickGroup>
      )}

      {/* ------------------------------ Bodywork ---------------------------- */}
      {state.bodywork !== 'removed' && (
        <PickGroup slot="bodywork" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          {/* blue tank */}
          <Loft sections={WR_TANK} mat={mainMat} radial={22} />
          <Cyl radius={0.028} height={0.014} pos={[0.175, 0.929, 0]} radial={20} mat={blackPlastic} />
          <Cyl radius={0.014} height={0.012} pos={[0.175, 0.937, 0]} radial={12} mat={MAT.steel} />
          {/* blue radiator shrouds: raised, flatter angular base panel + slim outer wing flowing into the tank */}
          <SymPanel
            points={[[0.505, 0.9], [0.512, 0.852], [0.484, 0.79], [0.432, 0.716], [0.362, 0.668], [0.292, 0.65], [0.202, 0.696], [0.12, 0.758], [0.012, 0.868], [0.05, 0.902], [0.2, 0.914], [0.4, 0.912]]}
            z={0.126}
            depth={0.028}
            mat={mainMat}
            bevel={0.01}
            smooth
          />
          {/* dark radiator core visible below the shroud and between shroud and frame */}
          <SymPanel
            points={[[0.44, 0.765], [0.425, 0.66], [0.35, 0.60], [0.25, 0.63], [0.225, 0.72], [0.30, 0.765]]}
            z={0.106}
            depth={0.02}
            mat={darkMat}
            bevel={0.006}
            smooth
          />
          <SymPanel
            points={[[0.488, 0.916], [0.496, 0.86], [0.468, 0.80], [0.418, 0.745], [0.352, 0.706], [0.292, 0.698], [0.22, 0.742], [0.112, 0.824], [0.028, 0.886], [0.052, 0.908], [0.16, 0.92], [0.3, 0.932], [0.42, 0.93]]}
            z={0.146}
            depth={0.016}
            mat={mainMat}
            bevel={0.009}
            smooth
          />
          {/* factory livery: white band with black WR + blue 125R, cyan wedge, white lower blocks */}
          <SideDecal
            id={`wr-shroud|${gfxHex}|${cyanHex}|${inkHex}|${subHex}`}
            width={0.5}
            height={0.25}
            x={0.245}
            y={0.845}
            z={0.1585}
            draw={(ctx, w, h) => drawWrShroud(ctx, w, h, gfxHex, cyanHex, inkHex, subHex)}
          />
          {/* radiator louvre slits on the base panel below the outer wing */}
          {[0, 1, 2].map((i) => (
            <SideGraphic key={i} points={[[0.405 - i * 0.03, 0.73 - i * 0.01], [0.435 - i * 0.03, 0.72 - i * 0.01], [0.429 - i * 0.03, 0.71 - i * 0.01], [0.399 - i * 0.03, 0.72 - i * 0.01]]} z={0.1415} mat={darkMat} thickness={0.003} />
          ))}
          {/* black centre/airbox panel under the seat: tucked in behind the tank, seat and tail panel */}
          <SymPanel
            points={[[0.025, 0.842], [0.034, 0.75], [-0.012, 0.708], [-0.1, 0.706], [-0.25, 0.72], [-0.4, 0.755], [-0.385, 0.842], [-0.19, 0.852]]}
            z={0.082}
            depth={0.022}
            mat={darkMat}
            bevel={0.007}
            smooth
          />
          {/* blue rear side panels: deep plate under the seat flowing into the raised tail */}
          <SymPanel
            points={[[-0.2, 0.86], [-0.34, 0.79], [-0.5, 0.722], [-0.62, 0.70], [-0.76, 0.735], [-0.845, 0.81], [-0.845, 0.885], [-0.78, 0.925], [-0.66, 0.905], [-0.5, 0.892], [-0.34, 0.878], [-0.27, 0.87]]}
            z={0.098}
            depth={0.024}
            mat={mainMat}
            bevel={0.01}
            smooth
          />
          {/* white YAMAHA panel with cyan rear accents and speed bars */}
          <SideDecal
            id={`wr-tail|${gfxHex}|${cyanHex}|${inkHex}`}
            px={[1024, 300]}
            width={0.48}
            height={0.14}
            x={-0.58}
            y={0.848}
            z={0.1135}
            draw={(ctx, w, h) => drawWrTail(ctx, w, h, gfxHex, cyanHex, inkHex)}
          />
          {/* black grab handles behind the seat */}
          {([1, -1] as const).map((s) => (
            <group key={`grab${s}`}>
              <RB size={[0.24, 0.026, 0.022]} pos={[-0.585, 0.913, s * 0.092]} rot={[0, 0, 0.11]} radius={0.009} mat={blackPlastic} />
              <Rod a={[-0.67, 0.906, s * 0.092]} b={[-0.70, 0.93, s * 0.08]} r={0.008} mat={blackPlastic} radial={8} />
              <Rod a={[-0.5, 0.9, s * 0.092]} b={[-0.46, 0.88, s * 0.085]} r={0.008} mat={blackPlastic} radial={8} />
            </group>
          ))}
          {/* blue rear fender blade: slim, pointed and slightly raised */}
          <Loft sections={WR_REAR_FENDER} mat={mainMat} radial={18} />
          <Loft sections={WR_REAR_FENDER.map((s) => ({ x: s.x, cy: s.cy + s.hh * 0.9, hh: 0.005, hw: s.hw * 0.28 }))} mat={mainMat} radial={12} />
          {/* black rear inner fender + licence plate holder */}
          <RB size={[0.30, 0.02, 0.125]} pos={[-0.62, 0.905, 0]} rot={[0, 0, 0.28]} radius={0.009} mat={blackPlastic} />
          <RB size={[0.022, 0.30, 0.095]} pos={[-0.985, 0.825, 0]} rot={[0, 0, 0.28]} radius={0.01} mat={blackPlastic} />
          <RB size={[0.018, 0.15, 0.10]} pos={[-1.01, 0.655, 0]} rot={[0, 0, 0.34]} radius={0.007} mat={blackPlastic} />
          {/* dark plate blank (photo: bike shown without a white plate) */}
          <RB size={[0.016, 0.10, 0.115]} pos={[-1.062, 0.565, 0]} rot={[0, 0, 0.34]} radius={0.006} mat={MAT.plasticDark} />
          <RB size={[0.03, 0.035, 0.085]} pos={[-0.92, 0.925, 0]} radius={0.01} mat={MAT.lensRed} />
          <RB size={[0.014, 0.03, 0.05]} pos={[-0.938, 0.925, 0]} radius={0.004} mat={MAT.ledRed} />
          {([1, -1] as const).map((s) => (
            <Indicator key={`rind${s}`} pos={[-0.925, 0.885, s * 0.085]} dir={[-0.2, 0, s * 1]} stem={0.018} lensMat={MAT.lensAmber} baseMat={blackPlastic} size={0.021} />
          ))}
          <RB size={[0.012, 0.045, 0.06]} pos={[-1.088, 0.585, 0]} rot={[0, 0, 0.34]} radius={0.004} mat={MAT.reflectorRed} />
          {/* licence-plate mounting bolts + plate lamp */}
          <Bolt pos={[-1.073, 0.6, 0.042]} axis="x" r={0.0045} len={0.01} mat={MAT.steel} />
          <Bolt pos={[-1.073, 0.6, -0.042]} axis="x" r={0.0045} len={0.01} mat={MAT.steel} />
          <Bolt pos={[-1.052, 0.522, 0.042]} axis="x" r={0.0045} len={0.01} mat={MAT.steel} />
          <Bolt pos={[-1.052, 0.522, -0.042]} axis="x" r={0.0045} len={0.01} mat={MAT.steel} />
          <RB size={[0.014, 0.011, 0.045]} pos={[-1.055, 0.64, 0]} rot={[0, 0, 0.34]} radius={0.004} mat={blackPlastic} />
          <RB size={[0.006, 0.005, 0.032]} pos={[-1.062, 0.639, 0]} rot={[0, 0, 0.34]} radius={0.002} mat={MAT.ledPos} />
          {/* radiator fan behind the core, fine cooling fins, radiator cap and overflow tank */}
          <Cyl radius={0.062} height={0.016} pos={[0.292, 0.72, 0]} rot={[0, 0, Math.PI / 2]} radial={20} mat={blackPlastic} />
          <Cyl radius={0.02} height={0.03} pos={[0.292, 0.72, 0]} rot={[0, 0, Math.PI / 2]} radial={14} mat={MAT.plasticDark} />
          {[0, 1, 2, 3, 4].map((i) => {
            const a = (i / 5) * Math.PI * 2;
            return <RB key={`fb${i}`} size={[0.006, 0.052, 0.024]} pos={[0.292, 0.72 + Math.cos(a) * 0.032, Math.sin(a) * 0.032]} rot={[a, 0, 0]} radius={0.003} mat={MAT.plasticDark} />;
          })}
          {Array.from({ length: 7 }).map((_, i) => (
            <RB key={`rf${i}`} size={[0.012, 0.006, 0.232]} pos={[0.348, 0.632 + i * 0.029, 0]} rot={[0, 0, -0.12]} radius={0.002} mat={MAT.aluDark} />
          ))}
          <Cyl radius={0.017} height={0.016} pos={[0.322, 0.892, 0.075]} rot={[0, 0, -0.12]} radial={14} mat={MAT.steelDark} />
          <RB size={[0.045, 0.065, 0.026]} pos={[-0.02, 0.64, -0.105]} radius={0.008} mat={MAT.plasticWhite} />
          <RB size={[0.04, 0.012, 0.028]} pos={[-0.02, 0.678, -0.105]} radius={0.004} mat={blackPlastic} />
          {/* battery box, fuse box, starter relay, ECM and wiring loom */}
          <RB size={[0.19, 0.14, 0.15]} pos={[-0.24, 0.74, 0]} radius={0.02} mat={blackPlastic} />
          <RB size={[0.05, 0.028, 0.03]} pos={[-0.2, 0.815, 0]} radius={0.008} mat={MAT.plasticGrey} />
          <RB size={[0.036, 0.05, 0.028]} pos={[-0.15, 0.63, -0.088]} radius={0.006} mat={blackPlastic} />
          <RB size={[0.026, 0.018, 0.022]} pos={[-0.15, 0.662, -0.088]} radius={0.004} mat={MAT.lensRed} />
          <Cyl radius={0.017} height={0.045} pos={[-0.19, 0.63, 0.075]} rot={[0, 0, Math.PI / 2]} radial={14} mat={blackPlastic} />
          <Cyl radius={0.016} height={0.012} pos={[-0.168, 0.63, 0.075]} rot={[0, 0, Math.PI / 2]} radial={12} mat={MAT.lensRed} />
          <Cable points={[[-0.168, 0.63, 0.08], [-0.08, 0.57, 0.092], [0.03, 0.52, 0.105], [0.1, 0.43, 0.1]]} r={0.0035} mat={paint('#7c211c', { metal: 0.1, rough: 0.55 })} />
          <Cable points={[[-0.22, 0.6, -0.045], [-0.06, 0.57, -0.042], [0.08, 0.62, -0.032], [0.12, 0.7, -0.032]]} r={0.004} />
          <RB size={[0.07, 0.03, 0.08]} pos={[-0.03, 0.7, -0.105]} radius={0.008} mat={blackPlastic} />
          {/* tank pad, panel bolts and rear-fender bolts */}
          <RB size={[0.1, 0.006, 0.05]} pos={[0.09, 0.922, 0]} rot={[0, 0, 0.03]} radius={0.003} mat={blackPlastic} />
          {[0, 1, 2, 3].map((i) => (
            <RB key={`tp${i}`} size={[0.006, 0.004, 0.038]} pos={[0.055 + i * 0.022, 0.926, 0]} rot={[0, 0, 0.03]} radius={0.0015} mat={MAT.plasticDark} />
          ))}
          {([1, -1] as const).map((s) => (
            <group key={`bb${s}`}>
              <Bolt pos={[0.45, 0.9, s * 0.154]} r={0.0045} len={0.008} mat={MAT.steel} />
              <Bolt pos={[0.27, 0.797, s * 0.154]} r={0.0045} len={0.008} mat={MAT.steel} />
              <Bolt pos={[0.075, 0.872, s * 0.154]} r={0.0045} len={0.008} mat={MAT.steel} />
              <Bolt pos={[-0.32, 0.835, s * 0.113]} r={0.0045} len={0.008} mat={MAT.steel} />
              <Bolt pos={[-0.56, 0.775, s * 0.113]} r={0.0045} len={0.008} mat={MAT.steel} />
              <Bolt pos={[-0.77, 0.83, s * 0.113]} r={0.0045} len={0.008} mat={MAT.steel} />
              <Bolt pos={[-0.78, 0.975, s * 0.04]} axis="y" r={0.005} len={0.012} mat={MAT.steelDark} />
              <Bolt pos={[-0.94, 1.008, s * 0.022]} axis="y" r={0.005} len={0.012} mat={MAT.steelDark} />
            </group>
          ))}
        </PickGroup>
      )}

      {/* ------------------------------ Seat -------------------------------- */}
      {state.seat !== 'removed' && (
        <PickGroup slot="seat" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          {state.seat === 'alt' ? (
            <Loft sections={WR_SEAT.map((s) => ({ ...s, cy: s.cy + 0.012, hh: s.hh + 0.014, hw: s.hw * 0.96 }))} mat={MAT.seatGrey} radial={20} />
          ) : (
            <>
              <Loft sections={WR_SEAT} mat={seatBlue} radial={22} />
              {/* piping seam along both sides */}
              {([1, -1] as const).map((s) => (
                <Cable
                  key={`seam${s}`}
                  points={[[0.19, 0.876, s * 0.033], [0.08, 0.872, s * 0.074], [-0.08, 0.86, s * 0.096], [-0.26, 0.85, s * 0.098], [-0.44, 0.852, s * 0.09], [-0.57, 0.874, s * 0.073], [-0.65, 0.898, s * 0.044]]}
                  r={0.003}
                  mat={seatPiping}
                />
              ))}
            </>
          )}
          {/* transverse seat seams */}
          {[0.06, -0.14, -0.34].map((x, i) => {
            const top = i === 0 ? 0.889 : i === 1 ? 0.877 : 0.871;
            return (
              <Cable
                key={`xs${i}`}
                points={[[x, top - 0.008, -0.078], [x, top + 0.002, -0.04], [x, top + 0.003, 0], [x, top + 0.002, 0.04], [x, top - 0.008, 0.078]]}
                r={0.0022}
                mat={seatPiping}
              />
            );
          })}
          <RB size={[0.6, 0.012, 0.15]} pos={[-0.27, 0.802, 0]} radius={0.006} mat={blackPlastic} />
        </PickGroup>
      )}

      {/* ------------------------------ Exhaust ----------------------------- */}
      {state.exhaust !== 'removed' && (
        <PickGroup slot="exhaust" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          {/* dark heat-tinted header curving down the front of the cylinder and under the engine */}
          <Tube
            points={[[0.2, 0.665, 0.03], [0.255, 0.57, 0.045], [0.245, 0.42, 0.07], [0.13, 0.335, 0.09], [-0.06, 0.335, 0.1], [-0.19, 0.4, 0.102], [-0.27, 0.55, 0.082], [-0.326, 0.655, muffZ]]}
            radius={0.018}
            mat={metal('#55504c', 0.4)}
            segments={44}
            radial={12}
          />
          {/* black silencer tucked in behind the black side panel + blue tail (stock/short); titanium only for race */}
          <Muffler
            from={muffFrom}
            to={muffTo}
            r0={0.039}
            r1={0.043}
            mat={state.exhaust === 'race' ? MAT.titanium : paint('#121518', { metal: 0.4, rough: 0.44, clear: 0.25 })}
            capMat={state.exhaust === 'race' ? MAT.aluDark : paint('#0d1013', { metal: 0.35, rough: 0.5 })}
            shieldMat={MAT.heatShieldDark}
            shield={false}
          />
          {/* heat shield on the header bend + clamp */}
          <RB size={[0.18, 0.03, 0.02]} pos={[0.235, 0.43, 0.085]} rot={[0, 0, -1.25]} radius={0.008} mat={MAT.heatShieldDark} />
          <Cyl radius={0.022} height={0.014} pos={[-0.326, 0.652, 0.07]} rot={[0, 0, Math.PI / 2 - 0.75]} radial={14} mat={MAT.steelDark} />
          {/* header flange, flange bolts and exhaust springs */}
          <RB size={[0.03, 0.062, 0.03]} pos={[0.205, 0.652, 0.038]} rot={[0, 0, 0.45]} radius={0.006} mat={MAT.steelDark} />
          <Bolt pos={[0.195, 0.674, 0.058]} r={0.005} len={0.014} mat={MAT.steel} />
          <Bolt pos={[0.228, 0.632, 0.058]} r={0.005} len={0.014} mat={MAT.steel} />
          <TensionSpring a={[0.212, 0.662, 0.08]} b={[0.25, 0.602, 0.072]} r={0.007} coils={6} />
          <TensionSpring a={[0.192, 0.64, 0.07]} b={[0.232, 0.585, 0.06]} r={0.006} coils={5} />
          {/* silencer cap rivets */}
          {[0.84, 0.9, 0.95].map((t, i) => {
            const r = 0.04 + 0.004 * t;
            return <Bolt key={`rv${i}`} pos={[muffFrom[0] + (muffTo[0] - muffFrom[0]) * t, muffFrom[1] + (muffTo[1] - muffFrom[1]) * t + 0.018, muffZ + r * 0.82]} r={0.0032} len={0.008} mat={MAT.steelDark} />;
          })}
        </PickGroup>
      )}

      {/* ------------------------------ Frame ------------------------------- */}
      <Cyl radius={0.027} height={0.18} pos={[0.37, 0.955, 0]} rot={[0, 0, (RAKE * Math.PI) / 180]} radial={18} mat={MAT.frameBlack} />
      {/* silver front downtubes (alu frame) + black crash-bar loop around the engine front */}
      <Tube points={[[0.375, 0.93, 0], [0.345, 0.78, 0.045], [0.26, 0.5, 0.065], [0.2, 0.36, 0.072], [0.08, 0.305, 0.072], [-0.06, 0.32, 0.072]]} radius={0.019} mat={frameSilver} segments={30} radial={10} />
      <Tube points={[[0.375, 0.93, 0], [0.345, 0.78, -0.045], [0.26, 0.5, -0.065], [0.2, 0.36, -0.072], [0.08, 0.305, -0.072], [-0.06, 0.32, -0.072]]} radius={0.019} mat={frameSilver} segments={30} radial={10} />
      {([1, -1] as const).map((s) => (
        <Tube key={`crash${s}`} points={[[0.295, 0.555, s * 0.08], [0.355, 0.5, s * 0.108], [0.385, 0.42, s * 0.11], [0.36, 0.345, s * 0.095], [0.3, 0.325, s * 0.075]]} radius={0.012} mat={MAT.frameBlack} segments={26} radial={8} />
      ))}
      <Tube points={[[0.37, 0.955, 0], [0.24, 0.918, 0], [0.08, 0.87, 0], [-0.04, 0.83, 0]]} radius={0.024} mat={MAT.frameBlack} segments={24} radial={10} />
      {([1, -1] as const).map((s) => (
        <group key={`sub${s}`}>
          <Tube points={[[0.0, 0.83, s * 0.065], [-0.28, 0.795, s * 0.08], [-0.58, 0.838, s * 0.075], [-0.81, 0.878, s * 0.048]]} radius={0.016} mat={MAT.frameBlack} segments={30} radial={8} />
          <Tube points={[[-0.2, 0.44, s * 0.088], [-0.33, 0.7, s * 0.085], [-0.46, 0.805, s * 0.08]]} radius={0.015} mat={MAT.frameBlack} segments={20} radial={8} />
          <RB size={[0.1, 0.17, 0.012]} pos={[-0.13, 0.45, s * 0.092]} radius={0.028} mat={MAT.frameBlack} />
        </group>
      ))}

      {/* ------------------------------ Engine (125 4T) --------------------- */}
      {/* silver aluminium crankcase (photo: light cast cases, black cylinder on top) */}
      <RB size={[0.30, 0.22, 0.215]} pos={[0.02, 0.468, 0]} radius={0.055} mat={casingMid} />
      <RB size={[0.235, 0.14, 0.195]} pos={[-0.025, 0.375, 0]} radius={0.045} mat={casingMid} />
      {/* black cylinder base / gearbox housing sitting proud of the grey cases */}
      <RB size={[0.185, 0.10, 0.20]} pos={[0.105, 0.578, 0]} radius={0.03} mat={engineBlack} />
      {/* black plastic air-duct housing on the right side of the engine front (photo) */}
      <RB size={[0.09, 0.16, 0.08]} pos={[0.15, 0.535, 0.072]} radius={0.03} mat={MAT.plasticMatte} />
      {/* finned cylinder + head */}
      <RB size={[0.14, 0.17, 0.15]} pos={[0.125, 0.672, 0]} rot={[0, 0, -0.18]} radius={0.026} mat={paint('#17191c', { metal: 0.35, rough: 0.42 })} />
      {Array.from({ length: 6 }).map((_, i) => (
        <RB key={`fin${i}`} size={[0.168, 0.008, 0.172]} pos={[0.128 + i * 0.005, 0.602 + i * 0.029, 0]} rot={[0, 0, -0.18]} radius={0.003} mat={MAT.aluDark} />
      ))}
      <RB size={[0.135, 0.052, 0.16]} pos={[0.163, 0.762, 0]} rot={[0, 0, -0.18]} radius={0.02} mat={metal('#a9aeb2', 0.38)} />
      {/* silver clutch cover (right) with YAMAHA lettering + small covers */}
      <Cyl radius={0.108} height={0.03} pos={[-0.005, 0.44, 0.124]} rot={[Math.PI / 2, 0, 0]} radial={30} mat={casingMat} />
      <Cyl radius={0.076} height={0.014} pos={[-0.005, 0.44, 0.14]} rot={[Math.PI / 2, 0, 0]} radial={26} mat={paint('#c6cace', { metal: 0.58, rough: 0.3 })} />
      <Cyl radius={0.016} height={0.02} pos={[-0.005, 0.44, 0.149]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steel} />
      <TextDecal text="YAMAHA" width={0.105} height={0.021} pos={[-0.005, 0.472, 0.1485]} color="#2f3438" italic={false} weight={800} font="sans" letterSpacing={0.04} />
      <Cyl radius={0.042} height={0.028} pos={[0.135, 0.405, 0.124]} rot={[Math.PI / 2, 0, 0]} radial={22} mat={casingMat} />
      {/* stator cover (left) */}
      <Cyl radius={0.098} height={0.028} pos={[0.0, 0.45, -0.124]} rot={[Math.PI / 2, 0, 0]} radial={30} mat={casingMat} />
      <Cyl radius={0.052} height={0.02} pos={[0.095, 0.49, -0.128]} rot={[Math.PI / 2, 0, 0]} radial={22} mat={metal('#a6abb0', 0.4)} />
      {/* coolant pump + hose stub, sprocket cover bolts */}
      <Cyl radius={0.036} height={0.02} pos={[0.16, 0.385, 0.118]} rot={[Math.PI / 2, 0, 0]} radial={18} mat={MAT.aluDark} />
      {/* throttle body / airbox behind cylinder */}
      <RB size={[0.11, 0.1, 0.13]} pos={[0.0, 0.755, 0]} radius={0.025} mat={MAT.plasticBlack} />
      <RB size={[0.3, 0.13, 0.2]} pos={[-0.1, 0.79, 0]} radius={0.035} mat={MAT.plasticBlack} />
      {/* radiator with guard grille + hoses */}
      <RB size={[0.04, 0.27, 0.25]} pos={[0.33, 0.72, 0]} rot={[0, 0, -0.12]} radius={0.01} mat={MAT.plasticMatte} />
      <RB size={[0.06, 0.035, 0.25]} pos={[0.318, 0.865, 0]} radius={0.01} mat={MAT.aluDark} />
      <RB size={[0.06, 0.035, 0.25]} pos={[0.335, 0.575, 0]} radius={0.01} mat={MAT.aluDark} />
      {Array.from({ length: 7 }).map((_, i) => (
        <RB key={`gr${i}`} size={[0.01, 0.245, 0.007]} pos={[0.351, 0.72, -0.09 + i * 0.03]} rot={[0, 0, -0.12]} radius={0.002} mat={MAT.aluDark} />
      ))}
      <Cable points={[[0.325, 0.875, 0.06], [0.25, 0.86, 0.06], [0.17, 0.785, 0.055]]} r={0.012} mat={MAT.rubberHose} />
      <Cable points={[[0.325, 0.58, 0.05], [0.25, 0.53, 0.05], [0.185, 0.47, 0.055]]} r={0.012} mat={MAT.rubberHose} />
      {/* cast-aluminium skid plate (toned down so it does not read as white) */}
      <RB size={[0.43, 0.02, 0.225]} pos={[0.07, 0.3, 0]} radius={0.012} mat={metal('#9fa4a8', 0.46, 0.85)} />
      <RB size={[0.028, 0.19, 0.225]} pos={[0.3, 0.385, 0]} rot={[0, 0, -0.28]} radius={0.01} mat={metal('#9fa4a8', 0.46, 0.85)} />
      {([0.23, -0.07] as const).map((bx) =>
        ([1, -1] as const).map((s) => <Bolt key={`sk${bx}${s}`} pos={[bx, 0.31, s * 0.075]} axis="y" r={0.006} len={0.012} mat={MAT.steel} />),
      )}
      {/* engine cover bolts, oil filler, spark plug cap, cylinder-head bolts */}
      <BoltCircle cx={-0.005} cy={0.44} z={0.148} radius={0.092} count={8} r={0.0045} len={0.008} />
      <BoltCircle cx={0.0} cy={0.45} z={-0.139} radius={0.084} count={7} r={0.0045} len={0.008} start={0.2} />
      <Cyl radius={0.017} height={0.012} pos={[0.035, 0.365, 0.137]} rot={[Math.PI / 2, 0, 0]} radial={16} mat={MAT.steelDark} />
      <RB size={[0.02, 0.008, 0.014]} pos={[0.035, 0.365, 0.146]} radius={0.003} mat={MAT.steel} />
      <Rod a={[0.2, 0.79, 0.015]} b={[0.22, 0.845, 0.03]} r={0.009} mat={MAT.rubberSoft} radial={10} />
      <RB size={[0.028, 0.032, 0.028]} pos={[0.222, 0.852, 0.031]} rot={[0, 0, -0.3]} radius={0.008} mat={MAT.plasticBlack} />
      <Cyl radius={0.006} height={0.012} pos={[0.14, 0.795, 0.062]} rot={[0, 0, -0.18]} radial={6} mat={MAT.steel} />
      <Cyl radius={0.006} height={0.012} pos={[0.19, 0.795, 0.062]} rot={[0, 0, -0.18]} radial={6} mat={MAT.steel} />
      <Cyl radius={0.006} height={0.012} pos={[0.14, 0.795, -0.062]} rot={[0, 0, -0.18]} radial={6} mat={MAT.steel} />
      <Cable points={[[0.222, 0.868, 0.034], [0.19, 0.86, 0.06], [0.12, 0.8, 0.072], [0.04, 0.78, 0.066]]} r={0.0032} mat={MAT.hose} />
      {/* engine hanger bolts + frame bolts */}
      {([1, -1] as const).map((s) => (
        <group key={`eh${s}`}>
          <Bolt pos={[0.33, 0.86, s * 0.088]} r={0.008} len={0.022} mat={MAT.steel} />
          <Bolt pos={[0.255, 0.49, s * 0.085]} r={0.008} len={0.022} mat={MAT.steel} />
          <Bolt pos={[0.21, 0.42, s * 0.1]} r={0.006} len={0.016} mat={MAT.steelDark} />
        </group>
      ))}
      {/* starter motor behind the crankcase + starter cable */}
      <Cyl radius={0.032} height={0.1} pos={[-0.12, 0.33, 0.045]} rot={[0, 0, Math.PI / 2]} radial={16} mat={MAT.steelDark} />
      <Cable points={[[-0.175, 0.33, 0.04], [-0.2, 0.44, 0.02], [-0.2, 0.58, 0.02]]} r={0.005} />
      {/* hose clamps */}
      <Cyl radius={0.0145} height={0.008} pos={[0.3, 0.869, 0.06]} rot={[0, 0, 1.25]} radial={12} mat={MAT.steel} />
      <Cyl radius={0.0145} height={0.008} pos={[0.22, 0.545, 0.052]} rot={[0, 0, 0.85]} radial={12} mat={MAT.steel} />

      {/* ------------------------------ Footpegs + stand -------------------- */}
      <Footpegs x={-0.1} y={0.365} z={0.15} bracketMat={MAT.aluDark} pegMat={MAT.steelDark} passenger={{ x: -0.47, y: 0.47 }} />
      <Rod a={[-0.15, 0.365, -0.13]} b={[-0.03, 0.045, -0.245]} r={0.011} mat={MAT.frameBlack} radial={10} />
      <RB size={[0.06, 0.012, 0.03]} pos={[-0.025, 0.04, -0.25]} radius={0.004} mat={MAT.steelDark} />
      <Spring a={[-0.13, 0.39, -0.135]} b={[-0.08, 0.29, -0.185]} radius={0.008} coils={6} wire={0.002} mat={MAT.steel} samples={10} />
      {/* brake-light switch + return spring at the right footpeg */}
      <RB size={[0.026, 0.022, 0.022]} pos={[-0.055, 0.392, 0.17]} radius={0.006} mat={MAT.plasticBlack} />
      <TensionSpring a={[-0.06, 0.4, 0.165]} b={[-0.045, 0.335, 0.18]} r={0.005} coils={5} />
    </group>
  );
}


/* ------------------------------------------------------------------ */
/* Yamaha YZ125 (2026, motocross)                                      */
/* ------------------------------------------------------------------ */

// Front fender hugs the 21" wheel (centre 0.7225 / 0.3467, outer radius 0.3467) with a curved blade.
const YZ_FENDER: LoftSection[] = [
  { x: 0.985, cy: 0.828, hh: 0.003, hw: 0.010 },
  { x: 0.945, cy: 0.858, hh: 0.004, hw: 0.028 },
  { x: 0.885, cy: 0.895, hh: 0.006, hw: 0.046 },
  { x: 0.805, cy: 0.925, hh: 0.007, hw: 0.058 },
  { x: 0.715, cy: 0.943, hh: 0.008, hw: 0.064 },
  { x: 0.610, cy: 0.950, hh: 0.008, hw: 0.064 },
  { x: 0.520, cy: 0.942, hh: 0.008, hw: 0.058 },
  { x: 0.450, cy: 0.920, hh: 0.008, hw: 0.048 },
  { x: 0.385, cy: 0.885, hh: 0.007, hw: 0.034 },
];

const YZ_TANK: LoftSection[] = [
  { x: 0.43, cy: 0.892, hh: 0.028, hw: 0.04 },
  { x: 0.32, cy: 0.9, hh: 0.048, hw: 0.076 },
  { x: 0.18, cy: 0.898, hh: 0.055, hw: 0.098 },
  { x: 0.04, cy: 0.884, hh: 0.05, hw: 0.088 },
  { x: -0.07, cy: 0.872, hh: 0.046, hw: 0.07 },
];

const YZ_SEAT: LoftSection[] = [
  { x: 0.33, cy: 0.925, hh: 0.018, hw: 0.032 },
  { x: 0.18, cy: 0.922, hh: 0.026, hw: 0.068 },
  { x: 0.02, cy: 0.920, hh: 0.028, hw: 0.094 },
  { x: -0.2, cy: 0.915, hh: 0.027, hw: 0.098 },
  { x: -0.42, cy: 0.912, hh: 0.026, hw: 0.088 },
  { x: -0.60, cy: 0.915, hh: 0.021, hw: 0.064 },
  { x: -0.70, cy: 0.925, hh: 0.014, hw: 0.036 },
];

const YZ_REAR_FENDER: LoftSection[] = [
  { x: -0.44, cy: 0.928, hh: 0.020, hw: 0.082 },
  { x: -0.60, cy: 0.938, hh: 0.017, hw: 0.090 },
  { x: -0.76, cy: 0.945, hh: 0.013, hw: 0.074 },
  { x: -0.90, cy: 0.940, hh: 0.009, hw: 0.050 },
  { x: -1.00, cy: 0.926, hh: 0.006, hw: 0.028 },
  { x: -1.06, cy: 0.912, hh: 0.003, hw: 0.010 },
];

const YZ_CHAMBER: { p: Vec3; r: number }[] = [
  { p: [0.21, 0.735, 0.035], r: 0.018 },
  { p: [0.282, 0.665, 0.058], r: 0.024 },
  { p: [0.298, 0.552, 0.082], r: 0.034 },
  { p: [0.255, 0.448, 0.098], r: 0.045 },
  { p: [0.14, 0.375, 0.112], r: 0.058 },
  { p: [-0.03, 0.378, 0.116], r: 0.062 },
  { p: [-0.13, 0.458, 0.12], r: 0.054 },
  { p: [-0.128, 0.575, 0.126], r: 0.04 },
  { p: [-0.075, 0.668, 0.14], r: 0.03 },
  { p: [-0.16, 0.672, 0.148], r: 0.026 },
  { p: [-0.28, 0.648, 0.152], r: 0.024 },
  { p: [-0.40, 0.628, 0.152], r: 0.022 },
  { p: [-0.50, 0.634, 0.152], r: 0.021 },
];

function Yz125({ state, decor, selectedSlot, onSelectSlot }: KitProps) {
  const lv = liveryFor(YZ_META, decor);
  const decorated = decor !== null;
  const altBody = state.bodywork === 'alt';
  const mainColor = altBody ? '#f0f2f3' : lv.primary;
  const mainMat = paint(mainColor, { metal: 0.42, rough: 0.26 });
  const gfxHex = decorated ? lv.accent : altBody ? lv.primary : '#f4f7fa';
  const cyanHex = decorated ? lv.accent : '#3fc1ea';
  const textHex = altBody ? '#f4f7fb' : mainColor;
  const tailGfxMat = paint(gfxHex, { metal: 0.1, rough: 0.32 });
  const darkMat = paint(decorated ? lv.secondary : '#101317', { metal: 0.3, rough: 0.4 });
  const blackPlastic = MAT.plasticBlack;
  const seatMat = plastic('#0c0e11', 0.74);
  const seatPiping = plastic('#394047', 0.7);
  const frameMat = metal('#c9cdd0', 0.32);
  const swingMat = metal('#ced2d5', 0.3);
  const casingMat = metal('#dfe2e4', 0.3);
  const rimBlue = paint(altBody ? '#b08a2e' : lv.primary, { metal: 0.6, rough: 0.28 });

  /* Dossier 5.1/5.2/5.4 */
  const FX = 0.7225;
  const RX = -0.7225;
  const fRim = rimRadius(21);
  const rRim = rimRadius(19);
  const fR = tyreRadius(21, 80, 100);
  const rR = tyreRadius(19, 100, 90);
  const FW = 0.082;
  const RW = 0.102;
  const RAKE = 26;
  const FORK_LEN = 0.92;
  const LEG = 0.1;
  const [ftx, fty] = forkTop(FX, fR, RAKE, FORK_LEN);
  const barX = ftx - 0.01;
  const barY = fty + 0.012;

  const tyreKind = state.tires === 'removed' ? null : state.tires === 'alt' ? 'dual' : 'knobby';
  const wheelsRemoved = state.wheels === 'removed';
  const castAlt = state.wheels === 'alt';
  const rearSprocketGear45 = state.drivetrain === 'gear45';
  const rearSprocket = { x: RX, y: rR, r: rearSprocketGear45 ? 0.115 : 0.102, z: -0.094 };
  const chainGold = state.drivetrain === 'gold' || (!decorated && !altBody && state.drivetrain === 'stock');
  const chamberMat = metal('#2b2e31', 0.55, 0.85);
  const headerMat = metal('#c3c7ca', 0.3);
  const silencerMat = metal('#cdd1d4', 0.28);
  const silencerCap = paint('#16181b', { metal: 0.45, rough: 0.4 });
  const forkGold = metal('#b99b60', 0.24);

  return (
    <group name="yamaha-yz125">
      {/* ------------------------------ Wheels ------------------------------ */}
      <PickGroup slot="wheels" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
        {wheelsRemoved ? (
          tyreKind && (
            <>
              <Tyre x={FX} y={fR} z={0} outerR={fR} rimR={fRim} width={FW} kind={tyreKind} />
              <Tyre x={RX} y={rR} z={0} outerR={rR} rimR={rRim} width={RW} kind={tyreKind} />
            </>
          )
        ) : (
          <>
            <Wheel
              x={FX}
              y={fR}
              outerR={fR}
              rimR={fRim}
              width={FW}
              rimWidth={0.042}
              tyre={tyreKind}
              rimStyle={castAlt ? 'cast' : 'spoke'}
              castDesign="sport10"
              rimMat={castAlt ? anodized('#2a2e33', 0.32) : rimBlue}
              spokeMat={MAT.steel}
              hubMat={metal('#8d9296', 0.4)}
              hubWidth={0.095}
              brakes={null}
            />
            <Wheel
              x={RX}
              y={rR}
              outerR={rR}
              rimR={rRim}
              width={RW}
              rimWidth={0.048}
              tyre={tyreKind}
              rimStyle={castAlt ? 'cast' : 'spoke'}
              castDesign="sport10"
              rimMat={castAlt ? anodized('#2a2e33', 0.32) : rimBlue}
              spokeMat={MAT.steel}
              hubMat={metal('#8d9296', 0.4)}
              hubWidth={0.11}
              brakes={null}
            />
            {([1, -1] as const).map((s) => (
              <group key={`valve${s}`}>
                <Cyl radius={0.004} height={0.036} pos={[FX + 0.2, fR - 0.175, s * 0.05]} rot={[Math.PI / 2, 0, 0.5]} radial={8} mat={MAT.steelDark} />
                <Cyl radius={0.004} height={0.036} pos={[RX + 0.2, rR - 0.175, s * 0.055]} rot={[Math.PI / 2, 0, 0.5]} radial={8} mat={MAT.steelDark} />
              </group>
            ))}
          </>
        )}
      </PickGroup>

      {/* ------------------------------ Brakes (wave) ----------------------- */}
      {state.brakes !== 'removed' && (
        <PickGroup slot="brakes" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          <DiscBrake x={FX} y={fR} radius={state.brakes === 'alt' ? 0.146 : 0.135} angle={152} caliperMat={MAT.caliperSilver} wave z={0.074} />
          <DiscBrake x={RX} y={rR} radius={0.12} angle={198} caliperMat={MAT.caliperSilver} wave z={0.08} />
          {/* front brake line routed down the fork */}
          <Cyl radius={0.007} height={0.014} pos={[0.607, 0.447, 0.118]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steel} />
          <Cable points={[[0.607, 0.455, 0.112], [0.598, 0.6, 0.105], [0.53, 0.8, 0.095], [0.44, 0.98, 0.1], [0.38, 1.12, 0.13], [0.33, 1.2, 0.2]]} r={0.004} />
          <RB size={[0.015, 0.02, 0.017]} pos={[0.525, 0.8, 0.102]} radius={0.005} mat={MAT.aluDark} />
          <RB size={[0.15, 0.022, 0.012]} pos={[-0.68, 0.35, 0.13]} rot={[0, 0, -0.3]} radius={0.006} mat={MAT.aluDark} />
          <Cable points={[[-0.79, 0.34, 0.115], [-0.66, 0.4, 0.125], [-0.5, 0.43, 0.14], [-0.34, 0.42, 0.15], [-0.2, 0.4, 0.16]]} r={0.004} />
          {/* brake hose guide clips on the blue fork guard */}
          <RB size={[0.022, 0.02, 0.026]} pos={[0.602, 0.6, 0.109]} radius={0.004} mat={MAT.steelDark} />
          <RB size={[0.022, 0.02, 0.026]} pos={[0.505, 0.8, 0.099]} radius={0.004} mat={MAT.steelDark} />
          {/* rear caliper bracket bolts */}
          <Bolt pos={[-0.75, 0.32, 0.128]} r={0.0055} len={0.014} mat={MAT.steel} />
          <Bolt pos={[-0.66, 0.41, 0.134]} r={0.0055} len={0.014} mat={MAT.steel} />
        </PickGroup>
      )}

      {/* ------------------------------ Fork + shock ------------------------ */}
      {state.suspension !== 'removed' && (
        <PickGroup slot="suspension" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          <FrontFork
            axleX={FX}
            axleY={fR}
            rakeDeg={RAKE}
            length={FORK_LEN}
            usd
            legOffset={LEG}
            upperMat={state.suspension === 'alt' ? MAT.aluPolished : forkGold}
            lowerMat={state.suspension === 'alt' ? MAT.aluPolished : forkGold}
            clampMat={MAT.alu}
            capMat={MAT.aluDark}
            gaiters="none"
            guards="blue"
            clampTop={0.92}
            clampLow={0.78}
          />
          {/* blue fork guard plates along the lower legs */}
          {([1, -1] as const).map((s) => (
            <RB key={`guard${s}`} size={[0.04, 0.46, 0.09]} pos={[0.575, 0.665, s * 0.111]} rot={[0, 0, (RAKE * Math.PI) / 180]} radius={0.016} mat={mainMat} />
          ))}
          {/* fork-guard bolts, KYB decal, axle nut and left axle cap */}
          {([1, -1] as const).map((s) => (
            <group key={`gb${s}`}>
              <Bolt pos={[0.518, 0.77, s * 0.156]} r={0.005} len={0.01} mat={MAT.steel} />
              <Bolt pos={[0.642, 0.5, s * 0.156]} r={0.005} len={0.01} mat={MAT.steel} />
              <TextDecal
                text="KYB"
                width={0.05}
                height={0.012}
                pos={[0.605, 0.597, s * 0.1565]}
                rot={[0, s === 1 ? 0 : Math.PI, (RAKE * Math.PI) / 180]}
                color="#f4f7fa"
                italic={false}
                weight={800}
                font="display"
                letterSpacing={0.04}
              />
            </group>
          ))}
          <Cyl radius={0.015} height={0.022} pos={[FX, fR, LEG + 0.03]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.steel} />
          <Cyl radius={0.012} height={0.018} pos={[FX, fR, -(LEG + 0.028)]} rot={[Math.PI / 2, 0, 0]} radial={12} mat={MAT.steelDark} />
          <Bolt pos={[FX - 0.02, fR + 0.028, LEG + 0.004]} r={0.005} len={0.012} mat={MAT.steelDark} />
          {/* shock with gold reservoir on the right */}
          <Monoshock top={[-0.22, 0.88]} bottom={[-0.07, 0.5]} springMat={metal('#b9b3a3', 0.34)} bodyMat={MAT.aluDark} reservoir={false} />
          <Cyl radius={0.03} height={0.13} pos={[-0.16, 0.66, 0.085]} rot={[0, 0, 0.32]} radial={20} mat={MAT.gold} />
          <Cyl radius={0.02} height={0.035} pos={[-0.178, 0.722, 0.085]} rot={[0, 0, 0.32]} radial={14} mat={MAT.aluDark} />
          <Cable points={[[-0.155, 0.6, 0.095], [-0.12, 0.54, 0.1], [-0.08, 0.52, 0.08]]} r={0.009} mat={MAT.rubberHose} />
          {([1, -1] as const).map((s) => (
            <RB key={`link${s}`} size={[0.15, 0.028, 0.014]} pos={[-0.1, 0.485, s * 0.088]} rot={[0, 0, -0.32]} radius={0.007} mat={blackPlastic} />
          ))}
          {/* high/low-speed adjuster on the reservoir + linkage bolts */}
          <Cyl radius={0.012} height={0.014} pos={[-0.186, 0.742, 0.085]} rot={[0, 0, 0.32]} radial={12} mat={MAT.goldDark} />
          {([1, -1] as const).map((s) => (
            <group key={`lb${s}`}>
              <Bolt pos={[-0.045, 0.508, s * 0.095]} r={0.007} len={0.016} mat={MAT.steel} />
              <Bolt pos={[-0.16, 0.462, s * 0.095]} r={0.007} len={0.016} mat={MAT.steel} />
            </group>
          ))}
        </PickGroup>
      )}

      {/* ------------------------------ Swingarm + chain -------------------- */}
      <Swingarm pivotX={-0.14} pivotY={0.47} axleX={RX} axleY={rR} armMat={swingMat} armWidth={0.072} armHeight={0.07} armThickness={0.03} brace />
      {/* black chain guard + slider */}
      <RB size={[0.4, 0.022, 0.034]} pos={[-0.42, 0.505, -0.097]} rot={[0, 0, 0.174]} radius={0.008} mat={blackPlastic} />
      <RB size={[0.07, 0.12, 0.036]} pos={[-0.15, 0.45, -0.097]} radius={0.01} mat={blackPlastic} />
      {/* rear axle nut + chain adjuster blocks and bolts (both sides) */}
      {([1, -1] as const).map((s) => (
        <group key={`adj${s}`}>
          {s === -1 && <Cyl radius={0.015} height={0.018} pos={[RX, rR, -0.103]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.steelDark} />}
          <RB size={[0.052, 0.028, 0.012]} pos={[RX - 0.005, rR, s * 0.094]} radius={0.005} mat={MAT.steelDark} />
          <Rod a={[RX - 0.09, rR + 0.006, s * 0.097]} b={[RX + 0.03, rR + 0.006, s * 0.097]} r={0.004} mat={MAT.steel} radial={8} />
          <Bolt pos={[RX - 0.092, rR + 0.006, s * 0.097]} r={0.006} len={0.016} mat={MAT.steelDark} />
        </group>
      ))}
      {/* lower chain roller + chain guide block under the swingarm */}
      <Cyl radius={0.023} height={0.03} pos={[-0.22, 0.365, -0.098]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={blackPlastic} />
      <Bolt pos={[-0.22, 0.365, -0.116]} r={0.006} len={0.008} mat={MAT.steel} />
      <RB size={[0.1, 0.03, 0.032]} pos={[-0.6, 0.3, -0.094]} rot={[0, 0, 0.21]} radius={0.008} mat={blackPlastic} />
      <TextDecal text="YAMAHA" width={0.15} height={0.028} pos={[-0.36, 0.437, 0.089]} rot={[0, 0, 0.174]} color="#15181b" italic={false} weight={800} font="display" letterSpacing={0.04} />
      {state.drivetrain !== 'removed' && (
        <PickGroup slot="drivetrain" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          <Sprocket x={rearSprocket.x} y={rearSprocket.y} z={rearSprocket.z} radius={rearSprocket.r} teeth={rearSprocketGear45 ? 52 : 49} mat={chainGold ? MAT.chainGold : MAT.steel} />
          <ChainDrive frontX={-0.09} frontY={0.465} frontR={0.037} rearX={rearSprocket.x} rearY={rearSprocket.y} rearR={rearSprocket.r} z={rearSprocket.z} gold={chainGold} pitch={0.0145} />
          <RB size={[0.11, 0.1, 0.028]} pos={[-0.09, 0.475, -0.112]} radius={0.02} mat={blackPlastic} />
          <Bolt pos={[-0.115, 0.5, -0.128]} r={0.005} len={0.008} />
          <Bolt pos={[-0.065, 0.45, -0.128]} r={0.005} len={0.008} />
          {/* rear sprocket mounting nuts + front sprocket bolt */}
          {Array.from({ length: 5 }).map((_, i) => {
            const a = (i / 5) * Math.PI * 2 + 0.25;
            return <Bolt key={`sn${i}`} pos={[RX + Math.cos(a) * 0.036, rR + Math.sin(a) * 0.036, rearSprocket.z - 0.011]} r={0.005} len={0.01} mat={MAT.steel} />;
          })}
          <Bolt pos={[-0.09, 0.465, -0.128]} r={0.008} len={0.014} mat={MAT.steel} />
        </PickGroup>
      )}

      {/* ------------------------------ Handlebars -------------------------- */}
      {state.handlebar !== 'removed' && (
        <PickGroup slot="handlebar" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          <Bars
            x={barX}
            y={barY}
            mode="mx"
            width={state.handlebar === 'alt' ? 0.76 : 0.8}
            mat={MAT.aluBlack}
            gripMat={MAT.rubber}
            rise={0.045}
            sweep={0.045}
            rakeDeg={RAKE}
            legOffset={LEG}
            padColor="#0d1013"
          />
          {/* lever perches, kill switch, cables */}
          {([1, -1] as const).map((s) => (
            <group key={`ctrl${s}`}>
              <Cyl radius={0.0185} height={0.008} pos={[barX - 0.045, barY + 0.054, s * 0.395]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.steelDark} />
              <RB size={[0.04, 0.042, 0.045]} pos={[barX + 0.02, barY + 0.06, s * 0.235]} radius={0.01} mat={MAT.plasticBlack} />
              <GripRibs x={barX - 0.049} y={barY + 0.053} zFrom={s * 0.275} zTo={s * 0.395} />
              <Cyl radius={0.007} height={0.02} pos={[barX, barY + 0.07, s * 0.26]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steel} />
              <Bolt pos={[barX - 0.002, barY + 0.056, s * 0.245]} r={0.005} len={0.016} mat={MAT.steel} />
              {s === 1 && (
                <>
                  <RB size={[0.034, 0.028, 0.048]} pos={[barX + 0.03, barY + 0.08, 0.235]} radius={0.009} mat={MAT.plasticBlack} />
                  <Cyl radius={0.011} height={0.01} pos={[barX + 0.03, barY + 0.096, 0.235]} radial={12} mat={MAT.steel} />
                  <RB size={[0.014, 0.01, 0.014]} pos={[barX + 0.046, barY + 0.08, 0.258]} radius={0.004} mat={MAT.caliperRed} />
                </>
              )}
            </group>
          ))}
          <Cable points={[[barX + 0.02, barY + 0.1, 0.235], [0.31, 0.98, 0.17], [0.33, 0.84, 0.12], [0.28, 0.74, 0.1], [0.2, 0.71, 0.09]]} r={0.0035} />
          <Cable points={[[barX - 0.01, barY + 0.03, -0.2], [0.3, 1.0, -0.13], [0.35, 0.86, -0.08], [0.3, 0.74, -0.06], [0.2, 0.72, -0.05]]} r={0.0035} />
        </PickGroup>
      )}

      {/* ------------------------------ Optional mirrors (swap only) -------- */}
      {state.mirrors === 'alt' && state.handlebar !== 'removed' && (
        <PickGroup slot="mirrors" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          <StalkMirrors x={barX - 0.045} y={barY + 0.05} half={0.38} rise={0.04} />
        </PickGroup>
      )}

      {/* ------------------------------ Optional lighting (swap only) ------- */}
      {state.lighting === 'alt' && (
        <PickGroup slot="lighting" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          <RB size={[0.05, 0.08, 0.13]} pos={[0.54, 1.12, 0]} rot={[0, 0, -0.22]} radius={0.015} mat={blackPlastic} />
          <RB size={[0.018, 0.055, 0.105]} pos={[0.567, 1.125, 0]} rot={[0, 0, -0.22]} radius={0.008} mat={MAT.ledWhite} />
        </PickGroup>
      )}

      {/* ------------------------------ Front fender ------------------------ */}
      {state.fender !== 'removed' && (
        <PickGroup slot="fender" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          {(() => {
            const secs = state.fender === 'alt' ? YZ_FENDER.slice(2) : YZ_FENDER;
            return (
              <>
                <Loft sections={secs} mat={mainMat} radial={18} />
                <Loft sections={secs.map((s) => ({ x: s.x, cy: s.cy + s.hh * 0.9, hh: 0.006, hw: s.hw * 0.28 }))} mat={mainMat} radial={12} />
              </>
            );
          })()}
          {/* slim down-turned side lips hugging the fender edge */}
          <SymPanel
            points={[[0.885, 0.872], [0.805, 0.9], [0.715, 0.918], [0.61, 0.925], [0.52, 0.917], [0.45, 0.895], [0.53, 0.888], [0.62, 0.904], [0.72, 0.9], [0.81, 0.875], [0.875, 0.848]]}
            z={0.062}
            depth={0.012}
            mat={mainMat}
            bevel={0.005}
            smooth
          />
          {/* black mounting bracket from the lower clamp down to the fender crown */}
          <RB size={[0.036, 0.135, 0.075]} pos={[0.408, 0.948, 0]} rot={[0, 0, 0.245]} radius={0.01} mat={blackPlastic} />
          <RB size={[0.095, 0.018, 0.115]} pos={[0.60, 0.915, 0]} rot={[0, 0, 0.22]} radius={0.006} mat={blackPlastic} />
          <Bolt pos={[0.615, 0.945, 0.044]} axis="y" r={0.005} len={0.012} mat={MAT.steelDark} />
          <Bolt pos={[0.615, 0.945, -0.044]} axis="y" r={0.005} len={0.012} mat={MAT.steelDark} />
        </PickGroup>
      )}

      {/* ------------------------------ Bodywork ---------------------------- */}
      {state.bodywork !== 'removed' && (
        <PickGroup slot="bodywork" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          {/* blue tank */}
          <Loft sections={YZ_TANK} mat={mainMat} radial={22} />
          <Cyl radius={0.027} height={0.014} pos={[0.26, 0.95, 0]} radial={20} mat={blackPlastic} />
          <Cyl radius={0.014} height={0.012} pos={[0.26, 0.958, 0]} radial={12} mat={MAT.steel} />
          {/* blue radiator shrouds: angular panels flowing from the tank down over the radiator */}
          <SymPanel
            points={[[0.468, 0.925], [0.482, 0.858], [0.452, 0.762], [0.398, 0.69], [0.33, 0.652], [0.255, 0.672], [0.135, 0.752], [0.025, 0.842], [-0.018, 0.895], [0.018, 0.93], [0.2, 0.938], [0.41, 0.934]]}
            z={0.118}
            depth={0.03}
            mat={mainMat}
            bevel={0.011}
            smooth
          />
          {/* raised outer shroud wing */}
          <SymPanel
            points={[[0.472, 0.918], [0.478, 0.858], [0.448, 0.775], [0.392, 0.712], [0.318, 0.682], [0.25, 0.70], [0.102, 0.80], [0.012, 0.888], [0.038, 0.928], [0.21, 0.935], [0.405, 0.932]]}
            z={0.142}
            depth={0.022}
            mat={mainMat}
            bevel={0.012}
            smooth
          />
                    {/* factory livery: white YZ wing + 125, cyan accents, lower white slash (canvas decal) */}
          <SideDecal
            id={`yz-shroud|${gfxHex}|${cyanHex}|${textHex}`}
            width={0.4}
            height={0.2}
            x={0.255}
            y={0.86}
            z={0.1585}
            draw={(ctx, w, h) => drawYzShroud(ctx, w, h, gfxHex, cyanHex, textHex)}
          />
          {/* black centre/airbox panel + radiator louvres */}
          <SymPanel
            points={[[0.0, 0.862], [-0.05, 0.795], [-0.17, 0.735], [-0.31, 0.715], [-0.39, 0.745], [-0.34, 0.812], [-0.2, 0.848], [-0.06, 0.864]]}
            z={0.088}
            depth={0.022}
            mat={darkMat}
            bevel={0.007}
            smooth
          />
          {/* blue rear side plates: large sail under the seat, lower edge following the silencer */}
          <SymPanel
            points={[[-0.11, 0.88], [-0.26, 0.898], [-0.46, 0.915], [-0.66, 0.92], [-0.84, 0.902], [-0.83, 0.862], [-0.70, 0.795], [-0.56, 0.712], [-0.47, 0.696], [-0.37, 0.74], [-0.25, 0.808], [-0.15, 0.852]]}
            z={0.104}
            depth={0.03}
            mat={mainMat}
            bevel={0.009}
            smooth
          />
          {/* small white slash on the otherwise plain blue side plate */}
          <SideGraphic points={[[-0.62, 0.882], [-0.56, 0.87], [-0.51, 0.888], [-0.53, 0.906], [-0.58, 0.894], [-0.62, 0.896]]} z={0.1215} mat={tailGfxMat} />
          {/* blue rear fender blade: slim and pointed */}
          <Loft sections={YZ_REAR_FENDER} mat={mainMat} radial={18} />
          <Loft sections={YZ_REAR_FENDER.map((s) => ({ x: s.x, cy: s.cy + s.hh * 0.9, hh: 0.005, hw: s.hw * 0.28 }))} mat={mainMat} radial={12} />
          {/* black inner fender + mud flap */}
          <RB size={[0.28, 0.018, 0.125]} pos={[-0.52, 0.9, 0]} rot={[0, 0, 0.12]} radius={0.009} mat={blackPlastic} />
          <RB size={[0.018, 0.10, 0.135]} pos={[-0.62, 0.865, 0]} rot={[0, 0, 0.3]} radius={0.007} mat={blackPlastic} />
          {/* front number plate: thin curved shield, leaning back over the fork below the bars */}
          <group position={[0.405, 1.065, 0]} rotation={[0, 0, 0.34]}>
            <Extrude
              shape={polygon([[-0.008, -0.112], [-0.002, -0.118], [0.008, -0.10], [0.016, -0.055], [0.022, 0.0], [0.022, 0.04], [0.014, 0.085], [0.004, 0.112], [0.0, 0.120], [-0.006, 0.112], [-0.018, 0.08], [-0.026, 0.03], [-0.026, -0.02], [-0.020, -0.07], [-0.012, -0.105]])}
              depth={0.2}
              mat={mainMat}
              bevel={0.008}
              bevelSeg={3}
              curveSegments={10}
            />
            {/* plain blue plate with smooth curved front (no number, like the studio bike) */}
            {/* plate mounting bolts + rear brace */}
            {([1, -1] as const).map((s) => (
              <group key={`nb${s}`}>
                <Bolt pos={[-0.012, -0.062, s * 0.1]} r={0.004} len={0.008} mat={MAT.steel} />
                <Bolt pos={[-0.012, 0.062, s * 0.1]} r={0.004} len={0.008} mat={MAT.steel} />
              </group>
            ))}
            <RB size={[0.012, 0.06, 0.12]} pos={[-0.03, 0.0, 0]} radius={0.004} mat={blackPlastic} />
          </group>
          {/* fork clamp bracket for the plate */}
          <RB size={[0.026, 0.07, 0.072]} pos={[0.375, 1.085, 0]} rot={[0, 0, -0.1]} radius={0.008} mat={blackPlastic} />
          <RB size={[0.09, 0.02, 0.078]} pos={[0.352, 1.095, 0]} rot={[0, 0, 0.12]} radius={0.006} mat={blackPlastic} />
          {/* tank pad, shroud / rear-panel bolts and rear-fender bolts */}
          <RB size={[0.075, 0.006, 0.048]} pos={[0.075, 0.939, 0]} rot={[0, 0, 0.02]} radius={0.003} mat={blackPlastic} />
          {[0, 1, 2].map((i) => (
            <RB key={`tp${i}`} size={[0.006, 0.004, 0.036]} pos={[0.05 + i * 0.022, 0.943, 0]} rot={[0, 0, 0.02]} radius={0.0015} mat={MAT.plasticDark} />
          ))}
          {([1, -1] as const).map((s) => (
            <group key={`bb${s}`}>
              <Bolt pos={[0.45, 0.905, s * 0.157]} r={0.0045} len={0.008} mat={MAT.steel} />
              <Bolt pos={[0.27, 0.782, s * 0.157]} r={0.0045} len={0.008} mat={MAT.steel} />
              <Bolt pos={[0.02, 0.905, s * 0.157]} r={0.0045} len={0.008} mat={MAT.steel} />
              <Bolt pos={[-0.30, 0.80, s * 0.1215]} r={0.0045} len={0.008} mat={MAT.steel} />
              <Bolt pos={[-0.74, 0.835, s * 0.1215]} r={0.0045} len={0.008} mat={MAT.steel} />
              <Bolt pos={[-0.62, 0.952, s * 0.05]} axis="y" r={0.005} len={0.012} mat={MAT.steelDark} />
              <Bolt pos={[-0.92, 0.938, s * 0.03]} axis="y" r={0.005} len={0.012} mat={MAT.steelDark} />
            </group>
          ))}
        </PickGroup>
      )}

      {/* ------------------------------ Seat -------------------------------- */}
      {state.seat !== 'removed' && (
        <PickGroup slot="seat" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          {state.seat === 'alt' ? (
            <Loft sections={YZ_SEAT.map((s) => ({ ...s, cy: s.cy + 0.012, hh: s.hh + 0.014, hw: s.hw * 0.96 }))} mat={MAT.seatGrey} radial={20} />
          ) : (
            <>
              <Loft sections={YZ_SEAT} mat={seatMat} radial={22} />
              {([1, -1] as const).map((s) => (
                <Cable
                  key={`seam${s}`}
                  points={[[0.31, 0.939, s * 0.024], [0.17, 0.945, s * 0.06], [0.02, 0.946, s * 0.088], [-0.2, 0.941, s * 0.092], [-0.42, 0.937, s * 0.086], [-0.59, 0.935, s * 0.062], [-0.69, 0.939, s * 0.036]]}
                  r={0.003}
                  mat={seatPiping}
                />
              ))}
            </>
          )}
          {/* transverse seat seams */}
          {[0.14, -0.05, -0.3].map((x, i) => {
            const top = i === 0 ? 0.944 : i === 1 ? 0.946 : 0.941;
            const hw = i === 0 ? 0.074 : 0.094;
            return (
              <Cable
                key={`xs${i}`}
                points={[[x, top - 0.008, -hw * 0.85], [x, top + 0.002, -hw * 0.45], [x, top + 0.003, 0], [x, top + 0.002, hw * 0.45], [x, top - 0.008, hw * 0.85]]}
                r={0.0022}
                mat={seatPiping}
              />
            );
          })}
          <RB size={[0.7, 0.014, 0.16]} pos={[-0.2, 0.888, 0]} radius={0.006} mat={blackPlastic} />
        </PickGroup>
      )}

      {/* ------------------------------ Exhaust (expansion chamber) --------- */}
      {state.exhaust !== 'removed' && (
        <PickGroup slot="exhaust" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          {/* silver header stub from the cylinder into the dark expansion chamber */}
          <Rod a={[0.175, 0.745, 0.03]} b={YZ_CHAMBER[0].p} r={0.022} r2={0.022} mat={headerMat} radial={18} />
          <Cyl radius={0.03} height={0.02} pos={[0.182, 0.75, 0.022]} rot={[0, 0, Math.PI / 2 - 0.5]} radial={16} mat={headerMat} />
          {YZ_CHAMBER.slice(0, -1).map((c, i) => {
            const n = YZ_CHAMBER[i + 1];
            return <Rod key={`ch${i}`} a={c.p} b={n.p} r={c.r} r2={n.r} mat={chamberMat} radial={22} />;
          })}
          {YZ_CHAMBER.slice(1, -1).map((c, i) => (
            <mesh key={`cj${i}`} position={c.p} material={chamberMat} castShadow>
              <sphereGeometry args={[c.r, 18, 12]} />
            </mesh>
          ))}
          {/* weld bands along the chamber */}
          {[2, 4, 6].map((i) => (
            <mesh key={`cb${i}`} position={YZ_CHAMBER[i].p} rotation={[0, 0.4, 0]} material={MAT.steelDark}>
              <torusGeometry args={[YZ_CHAMBER[i].r + 0.002, 0.003, 8, 22]} />
            </mesh>
          ))}
          {/* heat-tint bands on the chamber, flange block and exhaust springs */}
          {[3, 5].map((i) => (
            <mesh key={`ht${i}`} position={YZ_CHAMBER[i].p} rotation={[0, 0.9, 0.2]} material={metal('#8a6a4e', 0.34)}>
              <torusGeometry args={[YZ_CHAMBER[i].r + 0.0022, 0.0022, 8, 22]} />
            </mesh>
          ))}
          <RB size={[0.05, 0.05, 0.012]} pos={[0.182, 0.752, 0.055]} radius={0.008} mat={MAT.steelDark} />
          <TensionSpring a={[0.192, 0.708, 0.07]} b={[0.252, 0.672, 0.072]} r={0.007} coils={6} />
          <TensionSpring a={[0.206, 0.776, 0.056]} b={[0.268, 0.742, 0.065]} r={0.006} coils={6} />
          {/* silver aluminium silencer behind the rear side plate, angled up under the tail, black end cap */}
          {(() => {
            const from: Vec3 = [-0.50, 0.634, 0.152];
            const to: Vec3 = state.exhaust === 'short' ? [-0.70, 0.745, 0.152] : state.exhaust === 'race' ? [-0.72, 0.755, 0.152] : [-0.80, 0.79, 0.152];
            const ang = Math.atan2(to[1] - from[1], to[0] - from[0]);
            return (
              <>
                <Muffler
                  from={from}
                  to={to}
                  r0={0.044}
                  r1={0.05}
                  mat={state.exhaust === 'race' ? MAT.titanium : silencerMat}
                  capMat={silencerCap}
                  shield={false}
                  outlet={false}
                />
                {/* dark mounting strap around the silencer + hanger to the subframe */}
                <Cyl radius={0.054} height={0.014} pos={[from[0] + (to[0] - from[0]) * 0.55, from[1] + (to[1] - from[1]) * 0.55, 0.152]} rot={[0, 0, ang - Math.PI / 2]} radial={24} mat={MAT.steelDark} />
                <RB size={[0.016, 0.16, 0.016]} pos={[-0.66, 0.80, 0.13]} rot={[0, 0, 0.1]} radius={0.005} mat={MAT.steelDark} />
                {/* silencer end-cap rivets, strap bolt and joint spring (follows exhaust mode) */}
                {[0.86, 0.91, 0.96].map((t, i) => {
                  const rr = 0.044 + 0.006 * t;
                  return (
                    <Bolt
                      key={`sr${i}`}
                      pos={[from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t + 0.02, 0.152 + rr * 0.86]}
                      r={0.0032}
                      len={0.008}
                      mat={MAT.steelDark}
                    />
                  );
                })}
                <Bolt pos={[from[0] + (to[0] - from[0]) * 0.55, from[1] + (to[1] - from[1]) * 0.55 + 0.03, 0.202]} r={0.0045} len={0.012} mat={MAT.steelDark} />
                <TensionSpring a={[-0.47, 0.62, 0.176]} b={[-0.52, 0.655, 0.178]} r={0.006} coils={5} />
              </>
            );
          })()}
        </PickGroup>
      )}

      {/* ------------------------------ Frame (aluminium) ------------------- */}
      <Cyl radius={0.027} height={0.17} pos={[0.36, 1.02, 0]} rot={[0, 0, (RAKE * Math.PI) / 180]} radial={18} mat={frameMat} />
      {([1, -1] as const).map((s) => (
        <group key={`frame${s}`}>
          {/* silver main spars */}
          <Tube points={[[0.36, 0.99, s * 0.085], [0.28, 0.87, s * 0.1], [0.16, 0.76, s * 0.1], [-0.02, 0.64, s * 0.095], [-0.14, 0.48, s * 0.088]]} radius={0.027} mat={frameMat} segments={30} radial={10} />
          <Tube points={[[0.34, 0.95, s * 0.08], [0.27, 0.84, s * 0.095], [0.12, 0.78, s * 0.1], [-0.02, 0.72, s * 0.095]]} radius={0.02} mat={frameMat} segments={24} radial={8} />
          {/* black lower cradle */}
          <Tube points={[[0.36, 0.95, s * 0.04], [0.34, 0.74, s * 0.075], [0.27, 0.48, s * 0.085], [0.12, 0.33, s * 0.085], [-0.04, 0.335, s * 0.085], [-0.13, 0.42, s * 0.088]]} radius={0.019} mat={MAT.frameBlack} segments={30} radial={10} />
          {/* silver subframe rails */}
          <Tube points={[[-0.16, 0.63, s * 0.07], [-0.38, 0.83, s * 0.075], [-0.62, 0.885, s * 0.06], [-0.80, 0.905, s * 0.042]]} radius={0.015} mat={frameMat} segments={24} radial={8} />
          <RB size={[0.11, 0.18, 0.014]} pos={[-0.14, 0.47, s * 0.092]} radius={0.03} mat={frameMat} />
          <Bolt pos={[-0.14, 0.47, s * 0.104]} r={0.01} len={0.02} mat={MAT.steel} />
        </group>
      ))}

      {/* ------------------------------ Engine (125 2T, YPVS) --------------- */}
      <RB size={[0.3, 0.23, 0.22]} pos={[0.02, 0.52, 0]} radius={0.05} mat={paint('#141416', { metal: 0.3, rough: 0.45 })} />
      <RB size={[0.24, 0.15, 0.2]} pos={[-0.01, 0.42, 0]} radius={0.04} mat={paint('#101214', { metal: 0.3, rough: 0.5 })} />
      {/* cylinder + silver head with fins */}
      <RB size={[0.15, 0.17, 0.17]} pos={[0.135, 0.7, 0]} rot={[0, 0, -0.15]} radius={0.024} mat={paint('#17191c', { metal: 0.35, rough: 0.42 })} />
      {Array.from({ length: 4 }).map((_, i) => (
        <RB key={`fin${i}`} size={[0.185, 0.008, 0.19]} pos={[0.158 + i * 0.004, 0.755 + i * 0.022, 0]} rot={[0, 0, -0.15]} radius={0.003} mat={MAT.steelDark} />
      ))}
      <RB size={[0.165, 0.05, 0.18]} pos={[0.168, 0.805, 0]} radius={0.02} mat={casingMat} />
      {/* YPVS cover right, carburettor, reed block */}
      <RB size={[0.09, 0.075, 0.032]} pos={[0.105, 0.7, 0.105]} radius={0.02} mat={MAT.aluDark} />
      <RB size={[0.085, 0.09, 0.085]} pos={[-0.015, 0.67, 0.015]} radius={0.02} mat={MAT.steelDark} />
      {/* silver clutch cover (right) with YAMAHA lettering */}
      <Cyl radius={0.098} height={0.03} pos={[-0.01, 0.48, 0.12]} rot={[Math.PI / 2, 0, 0]} radial={30} mat={casingMat} />
      <Cyl radius={0.07} height={0.014} pos={[-0.01, 0.48, 0.135]} rot={[Math.PI / 2, 0, 0]} radial={26} mat={metal('#a6abb0', 0.4)} />
      <Cyl radius={0.015} height={0.02} pos={[-0.01, 0.48, 0.144]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steel} />
      <TextDecal text="YAMAHA" width={0.08} height={0.016} pos={[-0.01, 0.51, 0.1435]} color="#3f4448" italic={false} weight={800} font="sans" letterSpacing={0.04} />
      {/* crankcase cover (left) */}
      <Cyl radius={0.088} height={0.026} pos={[0.02, 0.5, -0.12]} rot={[Math.PI / 2, 0, 0]} radial={28} mat={casingMat} />
      <Cyl radius={0.045} height={0.018} pos={[0.09, 0.54, -0.125]} rot={[Math.PI / 2, 0, 0]} radial={20} mat={metal('#a6abb0', 0.4)} />
      {/* kickstarter (right) */}
      <Cyl radius={0.02} height={0.024} pos={[0.03, 0.47, 0.14]} rot={[Math.PI / 2, 0, 0]} radial={16} mat={MAT.aluDark} />
      <Rod a={[0.03, 0.47, 0.148]} b={[0.13, 0.6, 0.165]} r={0.009} mat={MAT.alu} radial={10} />
      <RB size={[0.035, 0.02, 0.05]} pos={[0.14, 0.61, 0.17]} radius={0.006} mat={MAT.aluDark} />
      {/* airbox + throttle cable */}
      <RB size={[0.28, 0.11, 0.19]} pos={[-0.12, 0.85, 0]} radius={0.03} mat={blackPlastic} />
      <Cable points={[[0.19, 0.85, 0.02], [0.08, 0.8, 0.03], [-0.02, 0.72, 0.03], [-0.03, 0.68, 0.02]]} r={0.004} />
      {/* twin radiators behind the shrouds */}
      {([1, -1] as const).map((s) => (
        <group key={`rad${s}`}>
          <RB size={[0.04, 0.25, 0.1]} pos={[0.31, 0.79, s * 0.078]} rot={[0, 0, -0.12]} radius={0.008} mat={MAT.plasticMatte} />
          <RB size={[0.055, 0.03, 0.1]} pos={[0.3, 0.925, s * 0.078]} radius={0.008} mat={MAT.aluDark} />
          <RB size={[0.055, 0.03, 0.1]} pos={[0.317, 0.655, s * 0.078]} radius={0.008} mat={MAT.aluDark} />
        </group>
      ))}
      <Cable points={[[0.3, 0.93, 0.06], [0.24, 0.9, 0.05], [0.18, 0.83, 0.05]]} r={0.011} mat={MAT.rubberHose} />
      <Cable points={[[0.31, 0.67, 0.06], [0.26, 0.62, 0.055], [0.2, 0.55, 0.055]]} r={0.011} mat={MAT.rubberHose} />
      {/* YPVS servo + wiring */}
      <RB size={[0.055, 0.065, 0.05]} pos={[0.02, 0.76, -0.06]} radius={0.014} mat={blackPlastic} />
      <Cable points={[[0.02, 0.735, -0.06], [-0.04, 0.7, -0.04], [-0.06, 0.64, -0.03], [0.02, 0.62, -0.01]]} r={0.004} mat={MAT.hose} />
      {/* engine cover bolts, oil check plug, spark plug cap, cylinder-head bolts, CDI + ignition lead */}
      <BoltCircle cx={-0.01} cy={0.48} z={0.137} radius={0.084} count={8} r={0.0042} len={0.008} />
      <BoltCircle cx={0.02} cy={0.5} z={-0.135} radius={0.076} count={7} r={0.0042} len={0.008} start={0.25} />
      <Cyl radius={0.014} height={0.01} pos={[0.06, 0.42, 0.135]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.steelDark} />
      <Rod a={[0.2, 0.82, 0.02]} b={[0.225, 0.87, 0.035]} r={0.009} mat={MAT.rubberSoft} radial={10} />
      <RB size={[0.028, 0.03, 0.028]} pos={[0.228, 0.877, 0.036]} rot={[0, 0, -0.3]} radius={0.008} mat={MAT.caliperRed} />
      <Cyl radius={0.006} height={0.012} pos={[0.2, 0.828, -0.062]} rot={[0, 0, -0.15]} radial={6} mat={MAT.steel} />
      <Cyl radius={0.006} height={0.012} pos={[0.145, 0.836, 0.062]} rot={[0, 0, -0.15]} radial={6} mat={MAT.steel} />
      <RB size={[0.07, 0.038, 0.05]} pos={[0.11, 0.82, -0.065]} radius={0.01} mat={blackPlastic} />
      <Cable points={[[0.228, 0.893, 0.04], [0.19, 0.9, 0.02], [0.15, 0.87, -0.03], [0.115, 0.845, -0.055]]} r={0.0034} mat={paint('#d6a11f', { metal: 0.1, rough: 0.5 })} />
      {/* engine hanger bolts + frame bolts */}
      {([1, -1] as const).map((s) => (
        <group key={`eh${s}`}>
          <Bolt pos={[0.325, 0.895, s * 0.1]} r={0.009} len={0.024} mat={MAT.steel} />
          <Bolt pos={[0.245, 0.66, s * 0.095]} r={0.008} len={0.02} mat={MAT.steel} />
          <Bolt pos={[0.31, 0.55, s * 0.088]} r={0.007} len={0.018} mat={MAT.steelDark} />
        </group>
      ))}
      {/* twin radiator cap, fine core fins and hose clamps */}
      <Cyl radius={0.016} height={0.014} pos={[0.3, 0.937, 0.075]} rot={[0, 0, -0.12]} radial={14} mat={MAT.steelDark} />
      {([1, -1] as const).map((s) =>
        Array.from({ length: 6 }).map((_, i) => (
          <RB key={`rf${s}${i}`} size={[0.012, 0.006, 0.088]} pos={[0.334, 0.685 + i * 0.04, s * 0.078]} rot={[0, 0, -0.12]} radius={0.002} mat={MAT.aluDark} />
        )),
      )}
      <Cyl radius={0.0135} height={0.008} pos={[0.3, 0.93, 0.06]} rot={[0, 0, 1.2]} radial={12} mat={MAT.steel} />
      <Cyl radius={0.0135} height={0.008} pos={[0.235, 0.555, 0.055]} rot={[0, 0, 0.9]} radial={12} mat={MAT.steel} />
      {/* rear brake master cylinder, reservoir hose and brake-light switch */}
      <RB size={[0.045, 0.08, 0.042]} pos={[-0.03, 0.47, 0.158]} radius={0.01} mat={blackPlastic} />
      <Cyl radius={0.013} height={0.022} pos={[-0.03, 0.522, 0.158]} rot={[0, 0, 0.2]} radial={12} mat={MAT.plasticDark} />
      <Cable points={[[-0.03, 0.535, 0.158], [-0.09, 0.56, 0.15], [-0.16, 0.52, 0.14], [-0.2, 0.42, 0.158]]} r={0.0036} />
      <TensionSpring a={[-0.05, 0.41, 0.15]} b={[-0.02, 0.47, 0.16]} r={0.0045} coils={5} />

      {/* ------------------------------ Footpegs (MX, no stand) ------------ */}
      <Footpegs x={-0.06} y={0.425} z={0.155} mx bracketMat={MAT.aluDark} pegMat={MAT.steelDark} />
      {([1, -1] as const).map((s) => (
        <Bolt key={`fpb${s}`} pos={[-0.06, 0.478, s * 0.123]} r={0.006} len={0.012} mat={MAT.steel} />
      ))}
    </group>
  );
}

export const YAMAHA_OFFROAD_MODELS: Record<string, KitEntry> = {
  'yamaha-wr125r': { Component: Wr125r, meta: WR_META },
  'yamaha-yz125': { Component: Yz125, meta: YZ_META },
};
