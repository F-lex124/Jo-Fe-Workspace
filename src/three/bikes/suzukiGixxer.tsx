import { useMemo, type ReactNode } from 'react';
import * as THREE from 'three';
import type { KitEntry, KitMeta, KitProps, KitState, Vec3 } from './types';
import { liveryFor } from './types';
import { MAT, anodized, glass, metal, paint, plastic } from './materials';
import { BadgeDecal, Cyl, Extrude, PickGroup, RB, Ring, Rod, TextDecal, Tube, deg, polygon, smoothShape } from './primitives';
import { GraphicDecal, drawSkewText } from './graphics';
import type { Mat } from './primitives';
import { BrakeDisc, Caliper, Sprocket, Tyre, Wheel, rimRadius, tyreRadius, type TyreKind } from './wheels';
import { Bars, ChainDrive, Footpegs, FrontFork, Indicator, Monoshock, Swingarm, forkPoint } from './chassis';

/* ------------------------------------------------------------------ */
/* Dimensions (metres, 1:1) – Gixxer 250 / Gixxer SF 250               */
/* ------------------------------------------------------------------ */

const FRONT_X = 0.6725;
const REAR_X = -0.6725;
const F_RIM = rimRadius(17);
const R_RIM = rimRadius(17);
const F_OUT = tyreRadius(17, 110, 70);
const R_OUT = tyreRadius(17, 150, 60);
const F_Y = F_OUT;
const R_Y = R_OUT;
const RAKE = 24.33; // 24°20' laut Dossier
const FORK_LEN = 0.69;
const LEG = 0.095;
const HUB_F = 0.11;
const HUB_R = 0.122;
const DISC_Z_F = HUB_F / 2 + 0.024;
const DISC_Z_R = HUB_R / 2 + 0.024;
const CHAIN_Z = -0.11;
const PIVOT: [number, number] = [-0.125, 0.435];
const FORK_TOP = forkPoint(FRONT_X, F_Y, RAKE, FORK_LEN, 1);
const SF_SLUG = 'suzuki-gixxer-sf-250';

const BLUE = '#1a68b6'; // Gixxer 250: Triton Blue Metallic
const SF_BLUE = '#1b64b2'; // SF 250: Triton Blue / Pearl Glacier White
const SF_WHITE = '#edefee';
const GRAPHIC_BLUE = '#1c56a6';
const LIME = '#b9d92e'; // Felgenrandstreifen 2026
const ENGINE_CASE = paint('#252a2f', { metal: 0.55, rough: 0.44 });
const ENGINE_CASE_DARK = paint('#15191d', { metal: 0.45, rough: 0.5 });
const CLUTCH_BRONZE = metal('#77675a', 0.48);
const CLUTCH_BRONZE_LIGHT = metal('#8d7c6c', 0.4);
const LIME_MAT = paint(LIME, { rough: 0.42 });
const SF_TRIM_DARK = paint('#101a2a', { rough: 0.4 });
const WHITE_DECAL_MAT = paint('#eef2f5', { rough: 0.4 });
const SF_STRIPE_LIGHT = paint('#9dbfe8', { rough: 0.4 });
const SF_STRIPE_NAVY = paint('#17346f', { rough: 0.4 });
const SEAT_MAT = plastic('#101216', 0.78);
const SF_SEAT_MAT = plastic('#0a0c0f', 0.84);
const GRAPHIC_RED = '#d3241d';
const GRAPHIC_NAVY = '#14264a';
const GRAPHIC_DEEP = '#1b52a2';
const SF_SCREEN = glass('#0c1319', 0.66, 0.04); // dunkel getöntes Windschild der SF 250 (Foto: rauchgrau, durchscheinend)

/* ------------------------------------------------------------------ */
/* Factory livery graphics (canvas textures on decal planes)           */
/* ------------------------------------------------------------------ */

/**
 * Gixxer 250: Werksgrafik auf dem blauen Shroud (Canvas 784x464 = Modell x 0.01..0.50, y 0.56..0.85).
 * Foto-Layout: SUZUKI groß oben rechts, fünf weiße Flügelbalken in der Mitte, GIXXER klein unten links.
 * Alle Schriften fallen wie im Foto nach vorn ab (Canvas-Drehung positiv).
 */
function drawNakedShroud(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const X0 = 0.01;
  const SX = 0.49;
  const Y0 = 0.85;
  const SY = 0.29;
  const k = w / SX;
  const P = (x: number, y: number): [number, number] => [((x - X0) / SX) * w, ((Y0 - y) / SY) * h];
  // fünf weiße Flügelbalken (schräg nach vorn abfallend)
  ctx.fillStyle = '#f2f6fa';
  for (let i = 0; i < 5; i++) {
    const cx = 0.320 - i * 0.011;
    const cy = 0.640 - i * 0.0115;
    const [px, py] = P(cx, cy);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(0.2);
    ctx.fillRect(-0.065 * k, -0.003 * k, 0.13 * k, 0.006 * k);
    ctx.restore();
  }
  // SUZUKI (groß, unten rechts, fällt nach vorn ab)
  ctx.save();
  const [sx, sy] = P(0.36, 0.664);
  ctx.translate(sx, sy);
  ctx.rotate(0.225);
  ctx.scale(0.78, 1);
  drawSkewText(ctx, 'SUZUKI', 0, 0, 44, '#f2f6fa', { italic: true, weight: 900, skew: 0.16, spacing: 2 });
  ctx.restore();
  // GIXXER (kleiner, unten links)
  ctx.save();
  const [gx, gy] = P(0.186, 0.586);
  ctx.translate(gx, gy);
  ctx.rotate(0.2);
  ctx.scale(0.82, 1);
  drawSkewText(ctx, 'GIXXER', 0, 0, 40, '#f2f6fa', { italic: true, weight: 900, skew: 0.16, spacing: 3 });
  ctx.restore();
}

/**
 * Gixxer SF 250: factory livery on the white side fairing (Foto: Suzuki-Z-Lackierung).
 * Canvas 682x506 maps model coords x 0.05..0.67, y 0.90..0.44 (top edge = 0.90).
 * The flat decal covers only the un-tapered part of the panel (x <= 0.64), so every
 * graphic stays on the panel surface instead of floating in front of the tapered nose.
 */
function drawSfFairing(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const X0 = 0.05;
  const SX = 0.62;
  const Y0 = 0.9;
  const SY = 0.46;
  const P = (x: number, y: number): [number, number] => [((x - X0) / SX) * w, ((Y0 - y) / SY) * h];
  const poly = (pts: [number, number][], fill: string) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      const [px, py] = P(x, y);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  };
  // royalblaues Z-Band (foto-vermessene Kontur): breiter Balken vom Tank zur Spitze, schmale Falte zurück nach unten
  poly(
    [
      [0.185, 0.822], [0.3, 0.803], [0.42, 0.774], [0.54, 0.741], [0.625, 0.71], [0.658, 0.69],
      [0.646, 0.672], [0.612, 0.66], [0.575, 0.632], [0.535, 0.592], [0.495, 0.55], [0.445, 0.507],
      [0.405, 0.496], [0.418, 0.534], [0.45, 0.574], [0.484, 0.612], [0.506, 0.65], [0.486, 0.674],
      [0.42, 0.699], [0.35, 0.728], [0.28, 0.762], [0.215, 0.795], [0.172, 0.812],
    ],
    '#1f3f9e',
  );
  // dunkelblaues Feld (Navy-Parallelogramm) schräg unter dem Z-Band, direkt über SUZUKI
  poly([[0.245, 0.668], [0.43, 0.658], [0.375, 0.598], [0.225, 0.606]], '#16265c');
  // SUZUKI (groß, schwarz, fällt nach vorn ab) – Foto: Mitte der weißen Flanke, x 0,14..0,40
  ctx.save();
  const [sx, sy] = P(0.265, 0.562);
  ctx.translate(sx, sy);
  ctx.rotate(0.29);
  ctx.scale(0.96, 1);
  drawSkewText(ctx, 'SUZUKI', 0, 0, 56, '#0c1016', { skew: 0.16, weight: 900, spacing: 2 });
  ctx.restore();
  // kleine Zeilen unter dem SUZUKI-Schriftzug (Foto: GIXXER / 250, grau, linksbündig)
  ctx.save();
  const [tx, ty] = P(0.148, 0.55);
  ctx.translate(tx, ty);
  ctx.rotate(0.29);
  drawSkewText(ctx, 'GIXXER', 0, 0, 13, '#7d8a9c', { align: 'left', skew: 0.14, weight: 800, spacing: 1, italic: false });
  drawSkewText(ctx, '250', 0, 0.014 * (h / SY), 13, '#7d8a9c', { align: 'left', skew: 0.14, weight: 800, spacing: 1, italic: false });
  ctx.restore();
  // GIXXER (silbrig-blau) + SF (rot) im weißen Streifen über dem Z-Band (Foto: schräg zur Spitze)
  ctx.save();
  const [gx, gy] = P(0.525, 0.772);
  ctx.translate(gx, gy);
  ctx.rotate(0.225);
  ctx.scale(0.94, 1);
  drawSkewText(ctx, 'GIXXER', -3, 0, 38, '#5d76a6', { align: 'right', skew: 0.14, weight: 900, spacing: 1 });
  drawSkewText(ctx, 'SF', 3, 0, 40, '#d3241d', { align: 'left', skew: 0.14, weight: 900, spacing: 1 });
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* Shared meta                                                         */
/* ------------------------------------------------------------------ */

const META_NAKED: KitMeta = {
  family: 'Suzuki Gixxer 250',
  livery: { primary: BLUE, secondary: '#14181d', accent: '#e4e9ed' },
  tagline: 'Naked Streetfighter mit 3-Segment-LED-Scheinwerfer und Under Cowl',
  anchors: { exhaust: [-0.4, 0.36, 0.17], bodywork: [0.2, 0.78, 0], seat: [-0.28, 0.82, 0], lighting: [0.66, 0.84, 0] },
};

const META_SF: KitMeta = {
  family: 'Suzuki Gixxer SF 250',
  livery: { primary: SF_BLUE, secondary: SF_WHITE, accent: '#101820' },
  tagline: 'Vollverkleidete Sportvariante mit Windschild und Clip-ons',
  anchors: { exhaust: [-0.42, 0.36, 0.17], bodywork: [0.55, 0.74, 0], seat: [-0.3, 0.84, 0], lighting: [0.92, 0.75, 0] },
};

/* ------------------------------------------------------------------ */
/* Small geometry helpers                                              */
/* ------------------------------------------------------------------ */

function arcShape(cx: number, cy: number, rOut: number, rIn: number, a0: number, a1: number, segs = 26): THREE.Shape {
  const s = new THREE.Shape();
  for (let i = 0; i <= segs; i++) {
    const a = deg(a0 + ((a1 - a0) * i) / segs);
    const x = cx + Math.cos(a) * rOut;
    const y = cy + Math.sin(a) * rOut;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  for (let i = segs; i >= 0; i--) {
    const a = deg(a0 + ((a1 - a0) * i) / segs);
    s.lineTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
  }
  s.closePath();
  return s;
}

/** Curved mudguard panel wrapped around a wheel (extruded arc band). */
function ArcFender({
  cx,
  cy,
  rOut,
  rIn,
  a0,
  a1,
  width,
  mat,
  bevel = 0.006,
}: {
  cx: number;
  cy: number;
  rOut: number;
  rIn: number;
  a0: number;
  a1: number;
  width: number;
  mat: Mat;
  bevel?: number;
}) {
  const shape = useMemo(() => arcShape(cx, cy, rOut, rIn, a0, a1), [cx, cy, rOut, rIn, a0, a1]);
  return <Extrude shape={shape} depth={width} mat={mat} bevel={bevel} bevelSeg={2} curveSegments={10} />;
}

/**
 * Front mudguard with crowned surface and rounded, tapered edges.
 * Angle convention (radians): 0 = +X (front), PI/2 = top, PI = rear.
 */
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

/** Hex bolt head (short cylinder) for visible fasteners. */
function Bolt({
  pos,
  r = 0.006,
  h = 0.008,
  rot = [0, 0, 0],
  mat = MAT.steel,
}: {
  pos: Vec3;
  r?: number;
  h?: number;
  rot?: Vec3;
  mat?: Mat;
}) {
  return <Cyl radius={r} height={h} pos={pos} rot={rot} radial={6} mat={mat} />;
}

/** Brake disc + caliper on the right side of a wheel. */
function BrakeSet({
  x,
  y,
  radius,
  wave,
  caliper,
  radial = false,
  angleDeg = 150,
  z,
}: {
  x: number;
  y: number;
  radius: number;
  wave?: boolean;
  caliper: Mat;
  radial?: boolean;
  angleDeg?: number;
  z: number;
}) {
  return (
    <group>
      <BrakeDisc x={x} y={y} z={z} radius={radius} wave={wave} carrierMat={MAT.blackAno} rotorMat={MAT.rotor} />
      <Caliper x={x} y={y} z={z + 0.036} radius={radius} angleDeg={angleDeg} mat={caliper} radial={radial} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Loft: smooth closed shells along X (tank, nose, tail)                */
/* ------------------------------------------------------------------ */

interface LoftSection {
  x: number;
  top: number;
  bot: number;
  halfW: number;
  n?: number;
  z?: number;
}

/** Superellipse cross-sections along X; gives soft, moulded body panels. */
function Loft({ sections, mat, seg = 26 }: { sections: LoftSection[]; mat: Mat; seg?: number }) {
  const key = JSON.stringify(sections);
  const geo = useMemo(() => {
    const pos: number[] = [];
    const idx: number[] = [];
    const ring = seg;
    const pw = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);
    sections.forEach((s) => {
      const cy = (s.top + s.bot) / 2;
      const ry = (s.top - s.bot) / 2;
      const e = 2 / (s.n ?? 2.6);
      const zc = s.z ?? 0;
      for (let j = 0; j < ring; j++) {
        const t = (j / ring) * Math.PI * 2;
        pos.push(s.x, cy + ry * pw(Math.sin(t), e), zc + s.halfW * pw(Math.cos(t), e));
      }
    });
    for (let i = 0; i < sections.length - 1; i++) {
      for (let j = 0; j < ring; j++) {
        const a = i * ring + j;
        const b = i * ring + ((j + 1) % ring);
        const c = (i + 1) * ring + j;
        const d = (i + 1) * ring + ((j + 1) % ring);
        idx.push(a, c, b, b, c, d);
      }
    }
    const first = sections[0];
    const capStart = pos.length / 3;
    pos.push(first.x, (first.top + first.bot) / 2, first.z ?? 0);
    for (let j = 0; j < ring; j++) idx.push(capStart, j, (j + 1) % ring);
    const last = sections[sections.length - 1];
    const capEnd = pos.length / 3;
    pos.push(last.x, (last.top + last.bot) / 2, last.z ?? 0);
    const base = (sections.length - 1) * ring;
    for (let j = 0; j < ring; j++) idx.push(capEnd, base + ((j + 1) % ring), base + j);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, seg]);
  return <mesh geometry={geo} material={mat} castShadow receiveShadow />;
}

/* ------------------------------------------------------------------ */
/* Frame (steel diamond frame + subframe)                              */
/* ------------------------------------------------------------------ */

function GixxerFrame() {
  const head = forkPoint(FRONT_X, F_Y, RAKE, FORK_LEN, 0.88);
  return (
    <group>
      {/* steering head tube */}
      <Cyl radius={0.036} height={0.13} pos={[forkPoint(FRONT_X, F_Y, RAKE, FORK_LEN, 0.9)[0], forkPoint(FRONT_X, F_Y, RAKE, FORK_LEN, 0.9)[1], 0]} rot={[0, 0, deg(RAKE)]} radial={18} mat={MAT.frameBlack} />

      {/* twin main spars */}
      {[-1, 1].map((s) => (
        <Tube
          key={s}
          points={[
            [head[0] - 0.01, head[1] + 0.005, s * 0.05],
            [head[0] - 0.015, head[1] - 0.06, s * 0.078],
            [0.27, 0.8, s * 0.086],
            [0.1, 0.66, s * 0.09],
            [-0.04, 0.52, s * 0.09],
            [PIVOT[0], PIVOT[1] + 0.01, s * 0.086],
          ]}
          radius={0.027}
          mat={MAT.frameBlack}
          segments={28}
          radial={12}
        />
      ))}
      {/* down tube + lower cradle */}
      <Tube
        points={[
          [head[0] + 0.01, head[1] - 0.09, 0],
          [0.39, 0.69, 0],
          [0.365, 0.5, 0],
          [0.32, 0.36, 0],
          [0.22, 0.27, 0],
          [0.04, 0.255, 0],
          [-0.075, 0.325, 0],
          [PIVOT[0], PIVOT[1] - 0.005, 0],
        ]}
        radius={0.024}
        mat={MAT.frameBlack}
        segments={40}
        radial={12}
      />
      {/* gusset plate under the tank */}
      <Extrude shape={smoothShape([[0.36, 0.86], [0.2, 0.77], [0.0, 0.62], [0.04, 0.57], [0.24, 0.7], [0.4, 0.79]])} depth={0.03} mat={MAT.frameBlack} bevel={0.006} pos={[0, 0, 0]} />
      {/* pivot plates */}
      {[-1, 1].map((s) => (
        <RB key={s} size={[0.125, 0.135, 0.014]} pos={[PIVOT[0] + 0.005, PIVOT[1] + 0.01, s * 0.086]} radius={0.02} mat={MAT.frameBlack} />
      ))}
      {/* subframe under the seat */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Tube
            points={[
              [PIVOT[0] + 0.01, PIVOT[1] + 0.04, s * 0.072],
              [-0.24, 0.68, s * 0.082],
              [-0.4, 0.79, s * 0.078],
              [-0.6, 0.835, s * 0.066],
            ]}
            radius={0.017}
            mat={MAT.frameBlack}
            segments={24}
            radial={10}
          />
          <Rod a={[PIVOT[0] + 0.01, PIVOT[1] + 0.04, s * 0.072]} b={[-0.3, 0.55, s * 0.075]} r={0.012} mat={MAT.frameBlack} radial={10} />
        </group>
      ))}
      <Rod a={[-0.6, 0.835, -0.066]} b={[-0.6, 0.835, 0.066]} r={0.015} mat={MAT.frameBlack} radial={10} />
      <Rod a={[-0.36, 0.775, -0.08]} b={[-0.36, 0.775, 0.08]} r={0.013} mat={MAT.frameBlack} radial={10} />

      {/* weld collars on the steering head + stem cap */}
      {[-1, 1].map((s) => {
        const p = forkPoint(FRONT_X, F_Y, RAKE, FORK_LEN, 0.9 + s * 0.064);
        return <Cyl key={`weld${s}`} radius={0.039} height={0.008} pos={[p[0], p[1], 0]} rot={[0, 0, deg(RAKE)]} radial={18} mat={MAT.steelDark} />;
      })}
      {(() => {
        const p = forkPoint(FRONT_X, F_Y, RAKE, FORK_LEN, 0.972);
        return (
          <group>
            <Cyl radius={0.018} height={0.014} pos={[p[0], p[1], 0]} rot={[0, 0, deg(RAKE)]} radial={14} mat={MAT.aluDark} />
            <Bolt pos={[p[0] + 0.004, p[1] + 0.008, 0]} r={0.009} h={0.008} rot={[0, 0, deg(RAKE)]} mat={MAT.alu} />
          </group>
        );
      })()}

      {/* brake line / cable clamps on the down tube */}
      {[[0.385, 0.63], [0.348, 0.43]].map(([cx, cy]) => (
        <group key={`clamp${cx}`}>
          <RB size={[0.034, 0.036, 0.054]} pos={[cx, cy, 0]} radius={0.008} mat={MAT.steelDark} />
          <Bolt pos={[cx + 0.004, cy, 0.029]} r={0.005} h={0.007} rot={[Math.PI / 2, 0, 0]} mat={MAT.steel} />
          <RB size={[0.012, 0.018, 0.02]} pos={[cx - 0.012, cy - 0.008, 0.032]} radius={0.003} mat={MAT.rubber} />
        </group>
      ))}

      {/* gusset plate bolts */}
      {[-1, 1].map((s) => (
        <group key={`gb${s}`}>
          {[[0.31, 0.795], [0.21, 0.73], [0.11, 0.655]].map(([bx, by]) => (
            <Bolt key={bx} pos={[bx, by, s * 0.017]} r={0.0055} h={0.008} rot={[Math.PI / 2, 0, 0]} mat={MAT.steel} />
          ))}
        </group>
      ))}

      {/* pivot plate bolts + subframe bolts */}
      {[-1, 1].map((s) => (
        <group key={`pb${s}`}>
          {[[-0.165, 0.485], [-0.165, 0.405], [-0.08, 0.42]].map(([bx, by]) => (
            <Bolt key={by} pos={[bx, by, s * 0.094]} r={0.007} h={0.009} rot={[Math.PI / 2, 0, 0]} mat={MAT.steel} />
          ))}
          <Bolt pos={[-0.6, 0.835, s * 0.074]} r={0.008} h={0.01} rot={[Math.PI / 2, 0, 0]} mat={MAT.steel} />
          <Bolt pos={[-0.36, 0.775, s * 0.084]} r={0.007} h={0.009} rot={[Math.PI / 2, 0, 0]} mat={MAT.steel} />
        </group>
      ))}
      {/* pivot shaft end caps */}
      {[-1, 1].map((s) => (
        <Cyl key={`pc${s}`} radius={0.02} height={0.01} pos={[PIVOT[0], PIVOT[1], s * 0.1]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.aluDark} />
      ))}

      {/* main wiring loom along the right frame spar */}
      <Tube
        points={[[0.31, 0.835, 0.07], [0.24, 0.765, 0.1], [0.08, 0.635, 0.105], [-0.08, 0.545, 0.1], [-0.2, 0.615, 0.088], [-0.31, 0.7, 0.072]]}
        radius={0.008}
        mat={MAT.hose}
        segments={34}
        radial={8}
      />
      <Tube points={[[0.3, 0.85, -0.06], [0.18, 0.76, -0.09], [0.02, 0.63, -0.1], [-0.1, 0.57, -0.092]]} radius={0.006} mat={MAT.hose} segments={24} radial={6} />

      {/* ECU, fuse box and connectors under the seat */}
      <RB size={[0.095, 0.036, 0.07]} pos={[-0.16, 0.735, 0.045]} radius={0.008} mat={MAT.plasticBlack} />
      <RB size={[0.028, 0.014, 0.046]} pos={[-0.105, 0.735, 0.045]} radius={0.004} mat={MAT.plasticGrey} />
      <RB size={[0.05, 0.05, 0.04]} pos={[-0.27, 0.715, -0.05]} radius={0.006} mat={MAT.plasticDark} />
      <Tube points={[[-0.11, 0.742, 0.05], [-0.03, 0.69, 0.078], [0.03, 0.63, 0.09]]} radius={0.006} mat={MAT.hose} segments={14} radial={6} />
      <Tube points={[[-0.26, 0.72, -0.05], [-0.3, 0.7, -0.04], [-0.36, 0.74, -0.01]]} radius={0.0045} mat={MAT.hose} segments={10} radial={6} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Engine: 249 cc oil-cooled single (SOCS)                             */
/* ------------------------------------------------------------------ */

function GixxerEngine() {
  const fins: ReactNode[] = [];
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    fins.push(
      <RB
        key={`fin${i}`}
        size={[0.2 - (i > 8 ? (i - 8) * 0.006 : 0), 0.0055, 0.212 - (i > 9 ? 0.012 : 0)]}
        pos={[0.208 + 0.048 * t, 0.487 + 0.155 * t, 0]}
        rot={[0, 0, -0.3]}
        radius={0.0025}
        mat={i % 2 ? MAT.steelDark : MAT.aluDark}
      />,
    );
  }
  return (
    <group>
      {/* crankcase */}
      <RB size={[0.36, 0.2, 0.215]} pos={[0.1, 0.395, 0]} radius={0.045} smoothness={3} mat={ENGINE_CASE} />
      <RB size={[0.3, 0.095, 0.225]} pos={[0.12, 0.315, 0]} radius={0.03} mat={ENGINE_CASE_DARK} />
      <RB size={[0.22, 0.055, 0.17]} pos={[0.1, 0.262, 0]} radius={0.02} mat={MAT.steelBlack} />
      {/* oil drain bolt + filter */}
      <Cyl radius={0.016} height={0.02} pos={[0.02, 0.245, 0.03]} rot={[Math.PI, 0, 0]} radial={6} mat={MAT.steel} />
      <Rod a={[0.25, 0.34, -0.11]} b={[0.25, 0.34, -0.155]} r={0.032} mat={MAT.alu} radial={16} />
      {/* clutch cover (right) */}
      <Cyl radius={0.108} height={0.04} pos={[0.075, 0.39, 0.118]} rot={[Math.PI / 2, 0, 0]} radial={36} mat={CLUTCH_BRONZE} />
      <Cyl radius={0.075} height={0.014} pos={[0.075, 0.39, 0.142]} rot={[Math.PI / 2, 0, 0]} radial={32} mat={CLUTCH_BRONZE_LIGHT} />
      <Cyl radius={0.022} height={0.02} pos={[0.075, 0.39, 0.15]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.aluDark} />
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2 + 0.2;
        return (
          <Cyl
            key={`bolt${i}`}
            radius={0.006}
            height={0.012}
            pos={[0.075 + Math.cos(a) * 0.097, 0.39 + Math.sin(a) * 0.097, 0.139]}
            rot={[Math.PI / 2, 0, 0]}
            radial={6}
            mat={MAT.steel}
          />
        );
      })}
      {/* stator cover (left) */}
      <Cyl radius={0.1} height={0.032} pos={[0.1, 0.4, -0.117]} rot={[Math.PI / 2, 0, 0]} radial={34} mat={MAT.aluCast} />
      <Cyl radius={0.058} height={0.012} pos={[0.1, 0.4, -0.137]} rot={[Math.PI / 2, 0, 0]} radial={26} mat={MAT.aluDark} />
      {/* sprocket cover (left, front) */}
      <RB size={[0.09, 0.11, 0.03]} pos={[0.015, 0.345, -0.108]} radius={0.02} mat={ENGINE_CASE_DARK} />
      {/* starter motor + wiring */}
      <Rod a={[0.24, 0.33, -0.06]} b={[0.24, 0.33, 0.05]} r={0.026} mat={MAT.steelBlack} radial={14} />

      {/* cylinder + fins + head (inclined forward) */}
      <RB size={[0.135, 0.17, 0.15]} pos={[0.212, 0.545, 0]} rot={[0, 0, -0.3]} radius={0.02} mat={ENGINE_CASE_DARK} />
      {fins}
      <RB size={[0.175, 0.06, 0.195]} pos={[0.25, 0.652, 0]} rot={[0, 0, -0.3]} radius={0.018} mat={MAT.aluDark} />
      <RB size={[0.125, 0.026, 0.16]} pos={[0.265, 0.688, 0]} rot={[0, 0, -0.3]} radius={0.012} mat={MAT.steelBlack} />
      {/* spark plug + ignition coil */}
      <Rod a={[0.275, 0.69, 0.02]} b={[0.315, 0.72, 0.075]} r={0.009} mat={MAT.alu} radial={10} />
      <RB size={[0.042, 0.034, 0.042]} pos={[0.33, 0.7, 0.092]} radius={0.01} mat={MAT.plasticBlack} />
      {/* throttle body + intake boot */}
      <RB size={[0.085, 0.085, 0.08]} pos={[0.07, 0.59, 0]} rot={[0, 0, 0.35]} radius={0.018} mat={MAT.aluDark} />
      <Tube points={[[0.05, 0.61, 0.0], [0.012, 0.635, 0.0], [-0.04, 0.63, 0.0]]} radius={0.032} mat={MAT.rubberSoft} segments={12} radial={12} />

      {/* oil cooler (SOCS) in front of the engine */}
      <group>
        <RB size={[0.052, 0.19, 0.21]} pos={[0.39, 0.505, 0]} rot={[0, 0, -0.22]} radius={0.012} mat={MAT.steelBlack} />
        {Array.from({ length: 7 }).map((_, i) => (
          <RB key={`oc${i}`} size={[0.058, 0.008, 0.212]} pos={[0.386 + i * 0.004, 0.43 + i * 0.024, 0]} rot={[0, 0, -0.22]} radius={0.002} mat={MAT.steelDark} />
        ))}
        <RB size={[0.064, 0.03, 0.222]} pos={[0.405, 0.59, 0]} rot={[0, 0, -0.22]} radius={0.008} mat={MAT.aluDark} />
        <RB size={[0.064, 0.03, 0.222]} pos={[0.365, 0.42, 0]} rot={[0, 0, -0.22]} radius={0.008} mat={MAT.aluDark} />
        {/* oil lines */}
        <Tube points={[[0.4, 0.58, 0.07], [0.37, 0.56, 0.1], [0.3, 0.48, 0.115], [0.2, 0.44, 0.11]]} radius={0.0085} mat={MAT.hose} segments={16} radial={8} />
        <Tube points={[[0.36, 0.43, -0.07], [0.33, 0.39, -0.1], [0.24, 0.35, -0.11], [0.16, 0.33, -0.1]]} radius={0.0085} mat={MAT.hose} segments={16} radial={8} />
      </group>
      {/* crankcase breather + coolant-less sensor wires */}
      <Tube points={[[0.1, 0.5, 0.08], [0.06, 0.56, 0.06], [0.02, 0.6, 0.04]]} radius={0.004} mat={MAT.hose} segments={10} radial={6} />

      {/* crankcase split seam + mount bolts */}
      <RB size={[0.33, 0.005, 0.218]} pos={[0.1, 0.349, 0]} radius={0.002} mat={MAT.steelDark} />
      {[-1, 1].map((s) => (
        <group key={`mount${s}`}>
          <Cyl radius={0.012} height={0.018} pos={[0.165, 0.47, s * 0.12]} rot={[Math.PI / 2, 0, 0]} radial={10} mat={MAT.steelDark} />
          <Cyl radius={0.014} height={0.016} pos={[0.15, 0.3, s * 0.114]} rot={[Math.PI / 2, 0, 0]} radial={10} mat={MAT.steelDark} />
        </group>
      ))}

      {/* clutch cover extras: oil filler cap, sight glass, inner bolts */}
      <Cyl radius={0.021} height={0.016} pos={[0.02, 0.447, 0.141]} rot={[Math.PI / 2, 0, 0]} radial={16} mat={MAT.blackAno} />
      <RB size={[0.032, 0.008, 0.008]} pos={[0.02, 0.447, 0.151]} radius={0.003} mat={MAT.blackAno} />
      <Cyl radius={0.012} height={0.006} pos={[0.128, 0.345, 0.151]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.steelDark} />
      <Cyl radius={0.008} height={0.007} pos={[0.128, 0.345, 0.153]} rot={[Math.PI / 2, 0, 0]} radial={12} mat={MAT.glassDark} />
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + 0.78;
        return (
          <Bolt
            key={`icb${i}`}
            pos={[0.075 + Math.cos(a) * 0.05, 0.39 + Math.sin(a) * 0.05, 0.151]}
            r={0.0055}
            h={0.009}
            rot={[Math.PI / 2, 0, 0]}
          />
        );
      })}

      {/* stator cover bolts + centre hub */}
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        return (
          <Bolt
            key={`sb${i}`}
            pos={[0.1 + Math.cos(a) * 0.086, 0.4 + Math.sin(a) * 0.086, -0.135]}
            r={0.006}
            h={0.01}
            rot={[Math.PI / 2, 0, 0]}
          />
        );
      })}
      <Cyl radius={0.02} height={0.014} pos={[0.1, 0.4, -0.145]} rot={[Math.PI / 2, 0, 0]} radial={12} mat={MAT.aluDark} />

      {/* gear shift shaft + arm, sprocket cover bolts */}
      <Rod a={[0.05, 0.345, -0.118]} b={[0.05, 0.345, -0.135]} r={0.011} mat={MAT.steel} radial={10} />
      <Rod a={[0.05, 0.345, -0.137]} b={[0.093, 0.392, -0.142]} r={0.0065} mat={MAT.aluDark} radial={8} />
      <Cyl radius={0.009} height={0.014} pos={[0.095, 0.395, -0.143]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steel} />
      <Bolt pos={[0.015, 0.383, -0.125]} r={0.005} h={0.008} rot={[Math.PI / 2, 0, 0]} />
      <Bolt pos={[0.015, 0.307, -0.125]} r={0.005} h={0.008} rot={[Math.PI / 2, 0, 0]} />

      {/* valve cover bolts + inspection caps (inclined with the head) */}
      {[-1, 1].map((sx) => (
        <group key={`vb${sx}`}>
          {[-1, 1].map((sz) => (
            <Bolt key={sz} pos={[0.25 + sx * 0.0565 + 0.011, 0.686 - sx * 0.017, sz * 0.074]} r={0.0065} h={0.011} rot={[0, 0, -0.3]} />
          ))}
        </group>
      ))}
      {[-1, 1].map((s) => (
        <Cyl
          key={`vc${s}`}
          radius={0.017}
          height={0.009}
          pos={[0.25 + s * 0.0287 + 0.013, 0.695 - s * 0.0088, 0.04]}
          rot={[0, 0, -0.3]}
          radial={14}
          mat={MAT.aluDark}
        />
      ))}

      {/* exhaust port flange + stud nuts on the cylinder head */}
      <RB size={[0.014, 0.062, 0.068]} pos={[0.272, 0.632, 0.102]} rot={[0, 0, -0.3]} radius={0.004} mat={MAT.aluDark} />
      {[-1, 1].map((s) => (
        <Bolt key={`fn${s}`} pos={[0.283, 0.632 + s * 0.023, 0.102]} r={0.007} h={0.012} rot={[0, 0, Math.PI / 2]} />
      ))}

      {/* starter end cap, battery cable, oil pressure sensor wire */}
      <Cyl radius={0.028} height={0.02} pos={[0.24, 0.33, 0.058]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.steelDark} />
      <Tube points={[[0.24, 0.348, 0.06], [0.215, 0.42, 0.072], [0.165, 0.52, 0.062], [0.14, 0.62, 0.03]]} radius={0.0065} mat={MAT.hose} segments={18} radial={8} />
      <Cyl radius={0.011} height={0.016} pos={[-0.015, 0.34, -0.096]} rot={[0, 0, Math.PI / 2]} radial={10} mat={MAT.aluDark} />
      <Tube points={[[-0.02, 0.342, -0.1], [-0.045, 0.4, -0.11], [-0.04, 0.5, -0.085], [-0.06, 0.6, -0.06]]} radius={0.0035} mat={MAT.hose} segments={16} radial={6} />

      {/* spark plug HT lead, fuel hose to throttle body */}
      <Tube points={[[0.33, 0.702, 0.094], [0.35, 0.745, 0.1], [0.33, 0.795, 0.07], [0.27, 0.83, 0.03]]} radius={0.004} mat={MAT.hose} segments={16} radial={6} />
      <Tube points={[[0.245, 0.74, 0.02], [0.18, 0.685, 0.03], [0.11, 0.635, 0.02], [0.075, 0.6, 0.02]]} radius={0.006} mat={MAT.hose} segments={16} radial={8} />
      <Cyl radius={0.008} height={0.012} pos={[0.082, 0.602, 0.02]} rot={[0, 0, 0.5]} radial={8} mat={MAT.steel} />

      {/* oil cooler stone guard + banjo fittings */}
      {[0, 1, 2, 3, 4].map((i) => {
        const yl = -0.076 + i * 0.038;
        return (
          <RB
            key={`og${i}`}
            size={[0.008, 0.006, 0.216]}
            pos={[0.39 + 0.0312 + 0.218 * yl, 0.505 - 0.007 + 0.976 * yl, 0]}
            rot={[0, 0, -0.22]}
            radius={0.002}
            mat={MAT.steelDark}
          />
        );
      })}
      {[-1, 1].map((s) => (
        <RB key={`ov${s}`} size={[0.008, 0.198, 0.006]} pos={[0.4212, 0.498, s * 0.062]} rot={[0, 0, -0.22]} radius={0.002} mat={MAT.steelDark} />
      ))}
      {[-1, 1].map((s) => (
        <Bolt key={`ob${s}`} pos={[0.418, 0.498, s * 0.1]} r={0.006} h={0.01} rot={[0, 0, -0.22]} mat={MAT.steel} />
      ))}
      <Cyl radius={0.013} height={0.022} pos={[0.2, 0.44, 0.112]} rot={[Math.PI / 2, 0, 0]} radial={10} mat={MAT.steel} />
      <Cyl radius={0.013} height={0.022} pos={[0.16, 0.33, -0.104]} rot={[Math.PI / 2, 0, 0]} radial={10} mat={MAT.steel} />

      {/* Schriftzüge auf Kupplungs- und Lichtmaschinendeckel */}
      <TextDecal text="SUZUKI" width={0.062} height={0.012} pos={[0.075, 0.474, 0.14]} color="#e6dfd2" font="display" letterSpacing={0.02} italic={false} />
      <TextDecal text="SUZUKI" width={0.058} height={0.0115} pos={[0.1, 0.478, -0.1346]} rot={[0, Math.PI, 0]} color="#d5dadf" font="display" letterSpacing={0.02} italic={false} />
      <TextDecal text="SOCS" width={0.04} height={0.009} pos={[0.224, 0.346, 0.1142]} color="#b3bac1" font="display" italic={false} />
      <TextDecal text="249cc" width={0.036} height={0.009} pos={[0.226, 0.326, 0.1142]} color="#b3bac1" font="display" italic={false} />

      {/* Schlauchschellen an den Ölleitungen */}
      {([[0.365, 0.573, 0.1, 0.55] as const, [0.325, 0.392, -0.099, -0.6] as const, [0.238, 0.356, -0.108, 0.2] as const]).map(([cx, cy, cz, ca], i) => (
        <RB key={`hc${i}`} size={[0.016, 0.02, 0.02]} pos={[cx, cy, cz]} rot={[0, 0, ca]} radius={0.004} mat={MAT.steel} />
      ))}

      {/* Kupplungsausrückhebel mit Bowdenzug nach oben */}
      <RB size={[0.036, 0.012, 0.01]} pos={[0.15, 0.312, 0.137]} rot={[0, 0, -0.45]} radius={0.004} mat={MAT.aluDark} />
      <Rod a={[0.166, 0.298, 0.135]} b={[0.17, 0.284, 0.133]} r={0.0055} mat={MAT.steel} radial={8} />
      <Tube points={[[0.17, 0.286, 0.133], [0.2, 0.4, 0.122], [0.25, 0.56, 0.104], [0.3, 0.7, 0.09], [0.33, 0.88, 0.115]]} radius={0.0035} mat={MAT.hose} segments={26} radial={6} />

      {/* Gehäuseschrauben + Verschlussstopfen auf der rechten Motorseite */}
      {([[0.262, 0.446, 0.11], [0.258, 0.318, 0.109], [0.242, 0.282, 0.106]] as const).map(([bx, by, bz], i) => (
        <Bolt key={`ecb${i}`} pos={[bx, by, bz]} r={0.006} h={0.01} rot={[Math.PI / 2, 0, 0]} mat={MAT.steel} />
      ))}
      <Cyl radius={0.011} height={0.01} pos={[0.205, 0.33, 0.1138]} rot={[Math.PI / 2, 0, 0]} radial={12} mat={MAT.aluDark} />
      <RB size={[0.05, 0.012, 0.06]} pos={[0.2, 0.694, 0]} rot={[0, 0, -0.3]} radius={0.004} mat={MAT.aluDark} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Exhaust: header + short muffler with DUAL end cap (right)           */
/* ------------------------------------------------------------------ */

function GixxerExhaust({ mode, inFairing = false }: { mode: 'stock' | 'short' | 'race'; inFairing?: boolean }) {
  const isStock = mode === 'stock';
  const isRace = mode === 'race';
  const start: Vec3 = [0.272, 0.632, 0.095];
  // Bei der SF läuft der Krümmer innerhalb der Vollverkleidung (kleineres z), damit er nicht
  // durch das weiße Seitenpanel sticht; hinter der Verkleidungskante (x < 0.075) tritt er wieder heraus.
  const mid: Vec3[] = inFairing
    ? [
        start,
        [0.345, 0.632, 0.086],
        [0.39, 0.555, 0.088],
        [0.396, 0.43, 0.096],
        [0.338, 0.305, 0.108],
        [0.17, 0.262, 0.126],
        [-0.06, 0.288, 0.146],
      ]
    : [
        start,
        [0.345, 0.632, 0.118],
        [0.39, 0.555, 0.134],
        [0.396, 0.43, 0.144],
        [0.338, 0.305, 0.15],
        [0.17, 0.262, 0.154],
        [-0.06, 0.288, 0.158],
      ];
  /** Krümmer-Anbauteile bei der SF nach innen in die Verkleidung versetzen. */
  const hz = (z: number) => (inFairing ? z - 0.036 : z);
  /* Serienauspuff laut Foto: kurzer, dunkler Dämpfer tief hinter dem Motor (nicht der große helle Zylinder). */
  const endX = isStock ? -0.5 : isRace ? -0.42 : -0.44;
  const startX = isStock ? -0.2 : -0.21;
  const startY = isStock ? 0.35 : 0.36;
  const endY = isStock ? 0.445 : isRace ? 0.44 : 0.42;
  const r = isStock ? 0.04 : isRace ? 0.048 : 0.042;
  const headerMat = isRace ? MAT.titanium : metal('#6b6c6d', 0.52);
  const canMat = isRace ? paint('#17191d', { matte: true, metal: 0.3 }) : mode === 'short' ? MAT.titanium : metal('#343a40', 0.42);
  const dir = new THREE.Vector3(endX - startX, endY - startY, 0);
  const len = dir.length();
  dir.normalize();
  const capA: Vec3 = [endX - dir.x * 0.012, endY - dir.y * 0.012, 0.166];
  const capB: Vec3 = [endX + dir.x * 0.002, endY + dir.y * 0.002, 0.166];
  const rotZ = Math.atan2(dir.y, dir.x) - Math.PI / 2;
  const at = (t: number): Vec3 => [startX + (endX - startX) * t, startY + (endY - startY) * t, 0.166];
  return (
    <group>
      <Tube points={[...mid, [startX + 0.02, startY, 0.164]]} radius={0.0125} mat={headerMat} segments={60} radial={12} />
      {/* header heat shield / clamp */}
      <RB size={[0.07, 0.01, 0.04]} pos={[0.392, 0.49, hz(0.15)]} rot={[0, 0, 0.12]} radius={0.004} mat={MAT.steelDark} />
      {/* header clamp collars + spring hooks */}
      <RB size={[0.028, 0.012, 0.046]} pos={[0.372, 0.638, hz(0.121)]} rot={[0, 0, 0.12]} radius={0.004} mat={MAT.steelDark} />
      <Bolt pos={[0.372, 0.647, hz(0.122)]} r={0.006} h={0.009} rot={[0, 0, 0.12]} />
      <RB size={[0.026, 0.012, 0.048]} pos={[0.397, 0.6, hz(0.135)]} rot={[0, 0, 0.95]} radius={0.004} mat={MAT.steelDark} />
      <Bolt pos={[0.41, 0.6, hz(0.142)]} r={0.006} h={0.009} rot={[0, 0, 0.95]} />
      {/* O2 / lambda sensor in the header with signal wire */}
      <Cyl radius={0.009} height={0.028} pos={[0.392, 0.5, hz(0.158)]} rot={[Math.PI / 2, 0, 0]} radial={10} mat={MAT.aluDark} />
      <Cyl radius={0.006} height={0.012} pos={[0.392, 0.5, hz(0.176)]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steel} />
      <Tube
        points={inFairing ? [[0.392, 0.5, 0.132], [0.378, 0.56, 0.128], [0.34, 0.63, 0.112], [0.28, 0.71, 0.085]] : [[0.392, 0.5, 0.182], [0.378, 0.56, 0.183], [0.34, 0.63, 0.155], [0.28, 0.71, 0.1]]}
        radius={0.0035}
        mat={MAT.hose}
        segments={16}
        radial={6}
      />
      {/* muffler body */}
      <Rod a={[startX, startY, 0.166]} b={[endX, endY, 0.166]} r={r} r2={r * 0.94} mat={canMat} radial={26} />
      {/* inlet cone (Serie: gebürstetes Alu wie der Hitzeschild) */}
      <Rod a={[startX + 0.035, startY - 0.008, 0.166]} b={[startX, startY, 0.166]} r={r * 0.62} r2={r} mat={isStock ? MAT.aluBrushed : headerMat} radial={22} />
      {/* brushed band + end cap */}
      <Cyl radius={r * 0.97} height={0.03} pos={[endX - dir.x * 0.035, endY - dir.y * 0.035, 0.166]} rot={[0, 0, Math.atan2(dir.y, dir.x) - Math.PI / 2]} radial={26} mat={isStock ? MAT.aluBrushed : MAT.aluDark} />
      <Cyl radius={r * 0.98} height={0.022} pos={[capA[0], capA[1], 0.166]} rot={[0, 0, Math.atan2(dir.y, dir.x) - Math.PI / 2]} radial={28} mat={isRace ? MAT.plasticMatte : isStock ? MAT.aluBrushed : MAT.steelDark} />
      <Cyl radius={r * 0.8} height={0.012} pos={[capB[0] - dir.x * 0.004, capB[1] - dir.y * 0.004, 0.166]} rot={[0, 0, Math.atan2(dir.y, dir.x) - Math.PI / 2]} radial={26} mat={MAT.blackAno} />
      {/* dual exit ports */}
      {[-1, 1].map((s) => (
        <Cyl
          key={s}
          radius={r * 0.33}
          height={0.02}
          pos={[capB[0] + dir.x * 0.009, capB[1] + dir.y * 0.009, 0.166 + s * r * 0.4]}
          rot={[0, 0, Math.atan2(dir.y, dir.x) - Math.PI / 2]}
          radial={16}
          mat={MAT.heatShieldDark}
        />
      ))}
      {/* Serien-Hitzeschild: polierte Alu-Blende auf dem dunklen Dämpfer (wie im Foto) */}
      {isStock && (
        <>
          <Extrude
            shape={smoothShape([[-0.228, 0.372], [-0.234, 0.41], [-0.3, 0.442], [-0.396, 0.474], [-0.448, 0.466], [-0.442, 0.434], [-0.35, 0.396], [-0.258, 0.352]])}
            depth={0.014}
            mat={MAT.aluBrushed}
            bevel={0.004}
            pos={[0, 0, 0.202]}
            curveSegments={10}
          />
          {[-0.268, -0.334, -0.4].map((sx, i) => (
            <RB key={i} size={[0.046, 0.007, 0.006]} pos={[sx, 0.392 + i * 0.026, 0.211]} rot={[0, 0, -0.33]} radius={0.002} mat={MAT.steelDark} />
          ))}
        </>
      )}
      {/* mounting strap + bolt */}
      <Cyl radius={r + 0.004} height={0.022} pos={[(startX + endX) / 2, (startY + endY) / 2, 0.166]} rot={[0, 0, Math.atan2(dir.y, dir.x) - Math.PI / 2]} radial={26} mat={MAT.steelDark} />
      <Rod a={[(startX + endX) / 2, (startY + endY) / 2 + r, 0.13]} b={[(startX + endX) / 2, (startY + endY) / 2 + r + 0.025, 0.09]} r={0.009} mat={MAT.steelDark} radial={8} />
      {/* heat shield (nur Kurzvariante; Serienmäßig glatter Alu-Dämpfer) */}
      {mode === 'short' && (
        <>
          <RB size={[len * 0.52, 0.014, r * 1.15]} pos={[(startX + endX) / 2 + 0.01, (startY + endY) / 2 + r * 0.96, 0.166]} rot={[0, 0, Math.atan2(dir.y, dir.x)]} radius={0.006} mat={mode === 'short' ? MAT.heatShieldGold : MAT.heatShieldDark} />
          {[0, 1, 2].map((i) => (
            <RB key={i} size={[len * 0.36, 0.006, 0.016]} pos={[(startX + endX) / 2 + 0.01, (startY + endY) / 2 + r * 0.96 + 0.008, 0.166 - r * 0.24 + i * r * 0.24]} rot={[0, 0, Math.atan2(dir.y, dir.x)]} radius={0.003} mat={MAT.heatShieldDark} />
          ))}
          {/* heat shield fasteners */}
          {[-1, 1].map((s) => (
            <group key={`hsb${s}`}>
              {[-1, 1].map((k) => (
                <Bolt
                  key={k}
                  pos={[(startX + endX) / 2 + 0.01 + s * len * 0.2, (startY + endY) / 2 + r * 0.96 + 0.008, 0.166 + k * r * 0.44]}
                  r={0.005}
                  h={0.007}
                  rot={[0, 0, Math.atan2(dir.y, dir.x)]}
                />
              ))}
            </group>
          ))}
        </>
      )}
      {/* rivet bands around the muffler body */}
      <Cyl radius={r + 0.0022} height={0.009} pos={at(0.14)} rot={[0, 0, rotZ]} radial={26} mat={MAT.steelDark} />
      {/* rivets around the end cap face */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        return (
          <Bolt
            key={`rv${i}`}
            pos={[endX + dir.x * 0.004, endY + dir.y * 0.004 + Math.sin(a) * (r * 0.82), 0.166 + Math.cos(a) * (r * 0.82)]}
            r={0.0045}
            h={0.008}
            rot={[0, 0, rotZ]}
            mat={MAT.steel}
          />
        );
      })}
      {/* hanger bracket with bolt on the subframe side */}
      <RB size={[0.05, 0.028, 0.01]} pos={[(startX + endX) / 2 - 0.01, (startY + endY) / 2 + r + 0.03, 0.078]} rot={[0, 0, 0.28]} radius={0.005} mat={MAT.steelDark} />
      <Bolt pos={[(startX + endX) / 2 - 0.01, (startY + endY) / 2 + r + 0.03, 0.084]} r={0.007} h={0.009} rot={[Math.PI / 2, 0, 0]} />
      {/* inner sleeves of the dual outlet ports */}
      {[-1, 1].map((s) => (
        <Cyl
          key={`sleeve${s}`}
          radius={r * 0.23}
          height={0.016}
          pos={[capB[0] + dir.x * 0.018, capB[1] + dir.y * 0.018, 0.166 + s * r * 0.4]}
          rot={[0, 0, rotZ]}
          radial={14}
          mat={MAT.blackAno}
        />
      ))}
      {/* Nieten am schwarzen Serien-Hitzeschild */}
      {isStock &&
        ([[-0.262, 0.392], [-0.318, 0.43], [-0.388, 0.458], [-0.434, 0.456]] as const).map(([hx, hy], i) => (
          <Bolt key={`hsr${i}`} pos={[hx, hy, 0.2135]} r={0.0045} h={0.006} rot={[Math.PI / 2, 0, 0]} mat={MAT.steelDark} />
        ))}
      {/* Lochblech in den Auslassöffnungen */}
      {[-1, 1].map((s) => (
        <Cyl key={`mesh${s}`} radius={r * 0.2} height={0.006} pos={[capB[0] + dir.x * 0.021, capB[1] + dir.y * 0.021, 0.166 + s * r * 0.4]} rot={[0, 0, rotZ]} radial={14} mat={MAT.steelDark} />
      ))}
      {/* Schellen-Schraube am Dämpferband */}
      <Bolt pos={[at(0.14)[0], at(0.14)[1] + r + 0.004, 0.166]} r={0.005} h={0.01} mat={MAT.steel} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Mirrors                                                             */
/* ------------------------------------------------------------------ */

type MirrorVariant = 'stalk' | 'fairing' | 'barEnd';

function MirrorSet({
  variant,
  state,
  selectedSlot,
  onSelectSlot,
}: {
  variant: MirrorVariant;
  state: KitState;
  selectedSlot?: string | null;
  onSelectSlot?: (slot: string) => void;
}) {
  if (state.mirrors === 'removed' || state.handlebar === 'removed') return null;
  const mode: MirrorVariant = state.mirrors === 'alt' ? 'barEnd' : variant;
  return (
    <PickGroup slot="mirrors" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
      {mode === 'barEnd' &&
        [-1, 1].map((s) => (
          <group key={s}>
            <Rod a={[0.272, 1.008, s * 0.392]} b={[0.258, 1.03, s * 0.425]} r={0.006} mat={MAT.aluDark} radial={8} />
            <RB size={[0.026, 0.05, 0.1]} pos={[0.246, 1.04, s * 0.435]} radius={0.022} mat={MAT.plasticBlack} />
            <RB size={[0.005, 0.04, 0.086]} pos={[0.232, 1.04, s * 0.435]} radius={0.016} mat={MAT.mirrorGlass} />
          </group>
        ))}
      {mode === 'stalk' &&
        [-1, 1].map((s) => (
          <group key={s}>
            <Rod a={[0.292, 1.008, s * 0.275]} b={[0.28, 1.062, s * 0.33]} r={0.0065} mat={MAT.plasticBlack} radial={8} />
            <Rod a={[0.28, 1.062, s * 0.33]} b={[0.262, 1.08, s * 0.352]} r={0.0065} mat={MAT.plasticBlack} radial={8} />
            <RB size={[0.02, 0.052, 0.104]} pos={[0.25, 1.086, s * 0.368]} rot={[0, -s * 0.28, 0.16]} radius={0.024} smoothness={4} mat={MAT.plasticBlack} />
            <RB size={[0.004, 0.038, 0.086]} pos={[0.236, 1.084, s * 0.368]} rot={[0, -s * 0.28, 0.16]} radius={0.016} mat={MAT.mirrorGlass} />
            <RB size={[0.024, 0.026, 0.022]} pos={[0.292, 1.006, s * 0.272]} radius={0.008} mat={MAT.plasticBlack} />
          </group>
        ))}
      {mode === 'fairing' &&
        [-1, 1].map((s) => (
          <group key={s}>
            {/* Spiegel stehen auf der blauen Nasenhaube neben dem Windschild und reichen bis ~1,05 m (Foto) */}
            <RB size={[0.03, 0.018, 0.04]} pos={[0.775, 0.886, s * 0.09]} radius={0.008} mat={MAT.plasticBlack} />
            <Tube
              points={[[0.775, 0.892, s * 0.092], [0.755, 0.945, s * 0.128], [0.73, 0.995, s * 0.168], [0.712, 1.03, s * 0.19]]}
              radius={0.0064}
              mat={MAT.plasticBlack}
              segments={16}
              radial={8}
            />
            <RB size={[0.014, 0.04, 0.082]} pos={[0.7, 1.045, s * 0.206]} rot={[0, -s * 0.3, 0.14]} radius={0.022} smoothness={4} mat={MAT.plasticBlack} />
            <RB size={[0.004, 0.03, 0.07]} pos={[0.689, 1.044, s * 0.204]} rot={[0, -s * 0.3, 0.14]} radius={0.016} mat={MAT.mirrorGlass} />
            <RB size={[0.018, 0.016, 0.026]} pos={[0.71, 1.028, s * 0.192]} radius={0.006} mat={MAT.plasticBlack} />
          </group>
        ))}
    </PickGroup>
  );
}

/* ------------------------------------------------------------------ */
/* Front lights                                                        */
/* ------------------------------------------------------------------ */

function RoundLamp({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <group position={[x, y, 0]} scale={scale}>
      <Cyl radius={0.088} height={0.1} pos={[-0.045, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={30} mat={MAT.plasticBlack} />
      <mesh position={[0.006, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={MAT.chrome} castShadow>
        <torusGeometry args={[0.088, 0.008, 10, 40]} />
      </mesh>
      <Cyl radius={0.081} height={0.012} pos={[0.004, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={32} mat={MAT.glassClear} />
      <mesh position={[0.012, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={MAT.ledWhite}>
        <torusGeometry args={[0.062, 0.007, 8, 36]} />
      </mesh>
      <Cyl radius={0.03} height={0.02} pos={[0.006, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={18} mat={MAT.chrome} />
      <Cyl radius={0.026} height={0.012} pos={[-0.02, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={18} mat={MAT.ledPos} />
    </group>
  );
}

function NakedLamp({ state }: { state: KitState }) {
  if (state.lighting === 'removed') return null;
  if (state.lighting === 'alt') {
    return (
      <group>
        <RoundLamp x={0.64} y={0.845} />
        {/* brackets */}
        {[-1, 1].map((s) => (
          <Rod key={s} a={[0.57, 0.845, s * 0.06]} b={[0.6, 0.845, s * 0.075]} r={0.008} mat={MAT.aluDark} radial={8} />
        ))}
        {[1, -1].map((s) => (
          <Indicator key={s} pos={[0.585, 0.8, s * 0.105]} dir={[0, 0, s]} stem={0.05} size={0.022} lensMat={MAT.lensAmber} />
        ))}
      </group>
    );
  }
  return (
    <group>
      {/* kompakte, abgerundete LED-Einheit direkt unter dem kleinen blauen Stirnschild */}
      <RB size={[0.085, 0.104, 0.116]} pos={[0.566, 0.821, 0]} rot={[0, 0, 0.12]} radius={0.042} smoothness={5} mat={MAT.plasticBlack} />
      <RB size={[0.03, 0.09, 0.098]} pos={[0.604, 0.82, 0]} rot={[0, 0, 0.12]} radius={0.026} smoothness={4} mat={MAT.blackAno} />
      {/* dunkle Frontblende + klares Abdeckglas bündig in der Lampenfront */}
      <RB size={[0.012, 0.078, 0.086]} pos={[0.617, 0.819, 0]} rot={[0, 0, 0.12]} radius={0.016} mat={MAT.plasticDark} />
      <RB size={[0.008, 0.074, 0.084]} pos={[0.625, 0.819, 0]} rot={[0, 0, 0.12]} radius={0.018} mat={MAT.glassClear} />
      {/* obere, durchgehende LED-Tagfahrlichtleiste */}
      <RB size={[0.006, 0.011, 0.066]} pos={[0.626, 0.848, 0]} rot={[0, 0, 0.12]} radius={0.004} mat={MAT.ledPos} />
      {/* mittlerer LED-Projektor */}
      <Cyl radius={0.018} height={0.01} pos={[0.621, 0.805, 0]} rot={[0, 0, Math.PI / 2 + 0.12]} radial={20} mat={MAT.chrome} />
      <Cyl radius={0.014} height={0.01} pos={[0.624, 0.805, 0]} rot={[0, 0, Math.PI / 2 + 0.12]} radial={20} mat={MAT.ledWhite} />
      {/* kleine Positionsleuchten unten links/rechts */}
      {[-1, 1].map((s) => (
        <RB key={`pos${s}`} size={[0.005, 0.011, 0.014]} pos={[0.626, 0.786, s * 0.027]} rot={[0, s * 0.15, 0.12]} radius={0.004} mat={MAT.ledPos} />
      ))}
      {[-1, 1].map((s) => (
        <RB key={`se${s}`} size={[0.008, 0.014, 0.02]} pos={[0.603, 0.863, s * 0.05]} radius={0.005} mat={MAT.lensAmber} />
      ))}
      {/* Halter am Gabeljoch */}
      {[-1, 1].map((s) => (
        <group key={`br${s}`}>
          <Rod a={[0.545, 0.8, s * 0.052]} b={[0.59, 0.795, s * 0.068]} r={0.009} mat={MAT.plasticBlack} radial={8} />
          <Rod a={[0.545, 0.885, s * 0.066]} b={[0.558, 0.848, s * 0.066]} r={0.008} mat={MAT.plasticBlack} radial={8} />
        </group>
      ))}
      {/* kleine Stielblinker neben dem Scheinwerfer */}
      {[-1, 1].map((s) => (
        <Indicator key={`ind${s}`} pos={[0.59, 0.752, s * 0.1]} dir={[0.1, 0, s]} stem={0.036} size={0.018} lensMat={MAT.lensAmber} />
      ))}
      {/* Kabelbaum hinter dem Scheinwerfer */}
      <Tube points={[[0.55, 0.83, 0.03], [0.5, 0.87, 0.05], [0.44, 0.885, 0.055]]} radius={0.005} mat={MAT.hose} segments={12} radial={6} />
    </group>
  );
}

function SFLamp({ state, round }: { state: KitState; round: boolean }) {
  if (state.lighting === 'removed') return null;
  if (round) {
    return (
      <group>
        <RoundLamp x={0.922} y={0.735} scale={0.86} />
        <RB size={[0.06, 0.03, 0.1]} pos={[0.888, 0.735, 0]} radius={0.01} mat={MAT.blackAno} />
        {[-1, 1].map((s) => (
          <Indicator key={s} pos={[0.68, 0.755, s * 0.128]} dir={[0.08, 0.0, s]} stem={0.035} size={0.016} lensMat={MAT.lensAmber} />
        ))}
      </group>
    );
  }
  return (
    <group>
      {/* große, bündig in der Nasenspitze sitzende LED-Lampeneinheit: dunkler Rahmen, Klarglas, Twin-Projektoren */}
      <RB size={[0.062, 0.078, 0.132]} pos={[0.898, 0.736, 0]} rot={[0, 0, 0.05]} radius={0.024} mat={MAT.plasticBlack} />
      <RB size={[0.014, 0.062, 0.112]} pos={[0.929, 0.734, 0]} rot={[0, 0, 0.05]} radius={0.014} mat={MAT.blackAno} />
      <RB size={[0.008, 0.056, 0.102]} pos={[0.938, 0.734, 0]} rot={[0, 0, 0.05]} radius={0.012} mat={MAT.glassClear} />
      {/* durchgehende LED-Tagfahrlichtleiste oben, an den Enden leicht nach oben gezogen */}
      {[-1, 1].map((s) => (
        <RB key={`drl${s}`} size={[0.007, 0.008, 0.052]} pos={[0.945, 0.756, s * 0.026]} rot={[s * -0.14, 0, 0.05]} radius={0.003} mat={MAT.ledPos} />
      ))}
      {/* zwei LED-Projektoren nebeneinander (Twin-LED) */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <RB size={[0.012, 0.04, 0.044]} pos={[0.938, 0.722, s * 0.03]} radius={0.01} mat={MAT.blackAno} />
          <Cyl radius={0.018} height={0.012} pos={[0.943, 0.722, s * 0.03]} rot={[0, 0, Math.PI / 2]} radial={20} mat={MAT.chrome} />
          <Cyl radius={0.013} height={0.009} pos={[0.949, 0.722, s * 0.03]} rot={[0, 0, Math.PI / 2]} radial={20} mat={MAT.lensWhite} />
          <Cyl radius={0.007} height={0.007} pos={[0.953, 0.722, s * 0.03]} rot={[0, 0, Math.PI / 2]} radial={14} mat={MAT.ledWhite} />
        </group>
      ))}
      {/* Mittelsteg zwischen den Projektoren */}
      <RB size={[0.006, 0.036, 0.008]} pos={[0.947, 0.722, 0]} radius={0.003} mat={MAT.blackAno} />
      {/* schmale Kinnlippe unter dem Scheinwerfer */}
      <RB size={[0.03, 0.012, 0.108]} pos={[0.898, 0.692, 0]} rot={[0, 0, -0.2]} radius={0.005} mat={MAT.plasticBlack} />
      {/* bündige Oval-Blinker an der Spitze des blauen Z-Bandes (Foto: klares Oval bei x≈0,53 / y≈0,67) */}
      {[-1, 1].map((s) => (
        <group key={`ind${s}`}>
          <Cyl radius={0.02} height={0.008} pos={[0.53, 0.67, s * 0.154]} rot={[Math.PI / 2, 0, 0]} radial={22} mat={MAT.plasticBlack} />
          <Cyl radius={0.015} height={0.009} pos={[0.53, 0.67, s * 0.156]} rot={[Math.PI / 2, 0, 0]} radial={20} mat={MAT.lensWhite} />
          <Cyl radius={0.0075} height={0.01} pos={[0.53, 0.67, s * 0.1575]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.lensAmber} />
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Tail lights, plate holder, grab rail                                */
/* ------------------------------------------------------------------ */

function TailLights({ isSF }: { isSF: boolean }) {
  const tx = isSF ? -0.825 : -0.835;
  const ty = 0.918;
  return (
    <group>
      {/* kompakter Kennzeichenhalter: schräger Arm vom Heck nach unten */}
      {[-1, 1].map((s) => (
        <Tube
          key={s}
          points={[[tx + 0.03, 0.862, s * 0.045], [-0.83, 0.73, s * 0.042], [-0.885, 0.655, s * 0.04]]}
          radius={0.009}
          mat={MAT.plasticBlack}
          segments={14}
          radial={8}
        />
      ))}
      <RB size={[0.014, 0.13, 0.07]} pos={[-0.862, 0.69, 0]} rot={[0, 0, 0.75]} radius={0.006} mat={MAT.plasticBlack} />
      <RB size={[0.014, 0.12, 0.2]} pos={[-0.905, 0.585, 0]} rot={[0, 0, 0.14]} radius={0.005} mat={MAT.plasticBlack} />
      <RB size={[0.007, 0.1, 0.178]} pos={[-0.912, 0.584, 0]} rot={[0, 0, 0.14]} radius={0.004} mat={MAT.plasticWhite} />
      {/* schwarzer Kennzeichenrahmen + Schrauben */}
      <RB size={[0.006, 0.114, 0.192]} pos={[-0.9175, 0.584, 0]} rot={[0, 0, 0.14]} radius={0.004} mat={MAT.plasticBlack} />
      {[[-0.923, 0.628, 0.072], [-0.923, 0.628, -0.072], [-0.923, 0.54, 0.072], [-0.923, 0.54, -0.072]].map(([bx, by, bz], i) => (
        <Bolt key={`ps${i}`} pos={[bx, by, bz]} r={0.004} h={0.006} rot={[0, 0, Math.PI / 2 + 0.14]} mat={MAT.steelDark} />
      ))}
      <RB size={[0.008, 0.024, 0.058]} pos={[-0.888, 0.652, 0]} radius={0.003} mat={MAT.reflectorRed} />
      {/* Kennzeichenleuchte */}
      <RB size={[0.02, 0.014, 0.04]} pos={[-0.852, 0.71, 0]} radius={0.004} mat={MAT.plasticBlack} />
      <RB size={[0.008, 0.014, 0.022]} pos={[-0.845, 0.702, 0]} radius={0.003} mat={MAT.ledWhite} />
      {/* kleines LED-Rücklicht am Heckspitz */}
      <RB size={[0.036, 0.036, isSF ? 0.13 : 0.11]} pos={[tx + 0.012, ty, 0]} radius={0.012} mat={MAT.plasticBlack} />
      <RB size={[0.022, 0.026, isSF ? 0.114 : 0.094]} pos={[tx - 0.01, ty, 0]} radius={0.01} mat={MAT.lensRed} />
      <RB size={[0.007, 0.009, isSF ? 0.098 : 0.078]} pos={[tx - 0.024, ty + 0.002, 0]} radius={0.003} mat={MAT.ledRed} />
      {[-1, 1].map((s) => (
        <RB key={`tb${s}`} size={[0.007, 0.02, 0.008]} pos={[tx - 0.024, ty + 0.002, s * 0.036]} radius={0.002} mat={MAT.ledRed} />
      ))}
      {/* Blinker am Kennzeichenhalter */}
      {[-1, 1].map((s) => (
        <Indicator key={s} pos={[-0.845, 0.725, s * 0.075]} dir={[-0.1, 0, s]} stem={0.04} size={0.018} lensMat={MAT.lensAmber} />
      ))}
      {/* Helmhalter am Heckrahmen (links) + Heckhaken */}
      <RB size={[0.032, 0.03, 0.012]} pos={[-0.345, 0.72, -0.1]} radius={0.006} mat={MAT.plasticBlack} />
      <Cyl radius={0.009} height={0.01} pos={[-0.345, 0.72, -0.108]} rot={[Math.PI / 2, 0, 0]} radial={10} mat={MAT.steel} />
      {[-1, 1].map((s) => (
        <RB key={`hk${s}`} size={[0.022, 0.012, 0.01]} pos={[-0.676, 0.868, s * 0.06]} rot={[0, 0, 0.3]} radius={0.004} mat={MAT.steelDark} />
      ))}
      {/* Kabel + Seitenreflektoren */}
      <Tube points={[[tx + 0.15, 0.865, 0.025], [tx + 0.27, 0.85, 0.045], [tx + 0.38, 0.8, 0.05]]} radius={0.004} mat={MAT.hose} segments={12} radial={6} />
      {[-1, 1].map((s) => (
        <RB key={`sr${s}`} size={[0.008, 0.026, 0.012]} pos={[-0.874, 0.545, s * 0.108]} radius={0.003} mat={MAT.lensAmber} />
      ))}
      {/* Sitzbankschloss + Haken */}
      <Cyl radius={0.011} height={0.012} pos={[-0.42, 0.768, 0.108]} rot={[Math.PI / 2, 0, 0]} radial={12} mat={MAT.steelDark} />
      <RB size={[0.03, 0.013, 0.014]} pos={[-0.5, 0.798, 0.088]} radius={0.004} mat={MAT.steelDark} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Painted bodywork: tank, shrouds / fairing, belly, tail              */
/* ------------------------------------------------------------------ */

/* Loft sections run rear -> front (ascending X) so normals face outward. */
/* Foto-vermessene Höhen (Seitenansicht, Radstand 1,345 m): Tankkrone ~0,97 m (naked) bzw. ~1,00 m (SF),
 * Sitzbank tiefster Punkt ~0,81 m, Heckoberseite ~0,97 m – deutlich höher als in der ersten Fassung. */
const SF_TANK_SECTIONS: LoftSection[] = [
  { x: -0.21, top: 0.862, bot: 0.826, halfW: 0.07, n: 2.3 },
  { x: -0.155, top: 0.905, bot: 0.815, halfW: 0.112, n: 2.6 },
  { x: -0.07, top: 0.968, bot: 0.8, halfW: 0.144, n: 2.8 },
  { x: 0.05, top: 0.998, bot: 0.8, halfW: 0.158, n: 3.0 },
  { x: 0.17, top: 0.996, bot: 0.8, halfW: 0.156, n: 3.0 },
  { x: 0.27, top: 0.966, bot: 0.8, halfW: 0.14, n: 2.8 },
  { x: 0.35, top: 0.918, bot: 0.81, halfW: 0.112, n: 2.6 },
  { x: 0.41, top: 0.878, bot: 0.83, halfW: 0.08, n: 2.4 },
];
/* SF 250: weiße Verkleidungs-Schale der Nase (trägt die weißen Wangen bis zur Lampenspitze). */
const SF_NOSE_SECTIONS: LoftSection[] = [
  { x: 0.41, top: 0.868, bot: 0.7, halfW: 0.12, n: 2.9 },
  { x: 0.52, top: 0.9, bot: 0.676, halfW: 0.142, n: 3.2 },
  { x: 0.64, top: 0.9, bot: 0.668, halfW: 0.146, n: 3.4 },
  { x: 0.76, top: 0.88, bot: 0.678, halfW: 0.128, n: 3.3 },
  { x: 0.85, top: 0.852, bot: 0.688, halfW: 0.104, n: 3.2 },
  { x: 0.915, top: 0.808, bot: 0.7, halfW: 0.082, n: 3.0 },
];
/* SF 250: blaue obere Nasenhaube (sitzt als Schale auf der weißen Nase, wie im Foto: blaue Kappe + weiße Wangen). */
const SF_NOSE_CAP_SECTIONS: LoftSection[] = [
  { x: 0.43, top: 0.9, bot: 0.82, halfW: 0.126, n: 2.8 },
  { x: 0.54, top: 0.92, bot: 0.836, halfW: 0.148, n: 3.0 },
  { x: 0.65, top: 0.915, bot: 0.83, halfW: 0.15, n: 3.2 },
  { x: 0.77, top: 0.898, bot: 0.806, halfW: 0.132, n: 3.2 },
  { x: 0.86, top: 0.868, bot: 0.786, halfW: 0.104, n: 3.1 },
  { x: 0.925, top: 0.822, bot: 0.772, halfW: 0.07, n: 2.9 },
];
const NK_TANK_SECTIONS: LoftSection[] = [
  { x: -0.175, top: 0.845, bot: 0.782, halfW: 0.074, n: 2.5 },
  { x: -0.12, top: 0.892, bot: 0.752, halfW: 0.118, n: 3.2 },
  { x: -0.05, top: 0.938, bot: 0.724, halfW: 0.15, n: 3.7 },
  { x: 0.04, top: 0.968, bot: 0.708, halfW: 0.163, n: 3.9 },
  { x: 0.14, top: 0.97, bot: 0.706, halfW: 0.16, n: 3.8 },
  { x: 0.25, top: 0.94, bot: 0.714, halfW: 0.146, n: 3.5 },
  { x: 0.34, top: 0.885, bot: 0.732, halfW: 0.116, n: 3.1 },
  { x: 0.405, top: 0.835, bot: 0.754, halfW: 0.08, n: 2.8 },
];
const SF_TAIL_SECTIONS: LoftSection[] = [
  { x: -0.885, top: 0.868, bot: 0.842, halfW: 0.016, n: 2.2 },
  { x: -0.83, top: 0.945, bot: 0.845, halfW: 0.044, n: 2.4 },
  { x: -0.75, top: 0.986, bot: 0.8, halfW: 0.068, n: 2.5 },
  { x: -0.6, top: 0.982, bot: 0.745, halfW: 0.088, n: 2.6 },
  { x: -0.44, top: 0.918, bot: 0.712, halfW: 0.102, n: 2.6 },
  { x: -0.26, top: 0.858, bot: 0.705, halfW: 0.112, n: 2.6 },
  { x: -0.09, top: 0.82, bot: 0.705, halfW: 0.118, n: 2.6 },
];
const NK_TAIL_SECTIONS: LoftSection[] = [
  { x: -0.865, top: 0.925, bot: 0.9, halfW: 0.017, n: 2.2 },
  { x: -0.8, top: 0.947, bot: 0.86, halfW: 0.044, n: 2.4 },
  { x: -0.72, top: 0.96, bot: 0.812, halfW: 0.066, n: 2.5 },
  { x: -0.58, top: 0.95, bot: 0.752, halfW: 0.084, n: 2.6 },
  { x: -0.44, top: 0.874, bot: 0.714, halfW: 0.1, n: 2.6 },
  { x: -0.26, top: 0.822, bot: 0.705, halfW: 0.111, n: 2.6 },
  { x: -0.09, top: 0.802, bot: 0.705, halfW: 0.118, n: 2.6 },
];

/*
 * SF 250: weiße Seitenverkleidung der Vollverkleidung (Foto: obere Platte mit schräger Hinterkante,
 * Aussparung für Kupplungsdeckel/Rahmendreieck, untere Platte bis unter den Motor, Radausschnitt vorn).
 */
/* Saubere, konvexe Kontur: die hintere Kante läuft schräg von der Tankecke (0.245, 0.70)
 * nach unten-hinten (0.095, 0.262), wie im Foto; der Kupplungsdeckel bleibt dahinter sichtbar. */
/* Foto-Outline: Spitze hinten oben (0,135 / 0,848), Oberkante bis zur Nase, Hinterkante mit
 * Aussparung für das schwarze Rahmendreieck (Knick bei 0,278 / 0,755), Unterkante bei ~0,25. */
const SF_LOWER = polygon([
  [0.135, 0.848], [0.19, 0.857], [0.27, 0.866], [0.36, 0.874], [0.46, 0.882], [0.56, 0.883], [0.66, 0.869],
  [0.77, 0.845], [0.86, 0.816], [0.905, 0.788], [0.912, 0.756],
  /* Radausschnitt vorn (Foto): schräge Kante dicht hinter dem Vorderrad, unten weiter zurück -> schlankere Flanke */
  [0.893, 0.722], [0.862, 0.675], [0.832, 0.612], [0.79, 0.552], [0.735, 0.508], [0.678, 0.452],
  [0.617, 0.382], [0.563, 0.318], [0.515, 0.276], [0.468, 0.256],
  [0.405, 0.247], [0.305, 0.249], [0.205, 0.262], [0.115, 0.279], [0.05, 0.3],
  [0.03, 0.318], [0.062, 0.34], [0.098, 0.358],
  [0.128, 0.392], [0.148, 0.432], [0.14, 0.47], [0.112, 0.512], [0.09, 0.55], [0.078, 0.588], [0.088, 0.622], [0.112, 0.646],
  [0.16, 0.664], [0.205, 0.69], [0.252, 0.724], [0.278, 0.755], [0.224, 0.785], [0.176, 0.812], [0.15, 0.834],
]);
/* Schwarze Bauchwanne: schmale Lippe, die nur unter der weißen Unterverkleidung hervorschaut. */
const SF_BELLY = smoothShape([[0.56, 0.268], [0.52, 0.21], [0.42, 0.185], [0.28, 0.18], [0.14, 0.198], [0.06, 0.235], [0.05, 0.285], [0.12, 0.3], [0.3, 0.275], [0.48, 0.268]]);
/* SF 250: weißes Heck-Seitenpanel (foto-vermessene Kontur). Der blaue Heck-Loft bleibt an der Oberseite und
 * bildet das breite blaue Diagonband (Sash) von hinten oben nach vorn unten; das Panel umschließt es unten/vorn. */
const SF_TAIL_FLANK = polygon([
  [-0.868, 0.866], [-0.845, 0.845], [-0.80, 0.83], [-0.75, 0.807], [-0.70, 0.788], [-0.64, 0.763], [-0.56, 0.741], [-0.46, 0.718], [-0.40, 0.712],
  [-0.375, 0.728], [-0.368, 0.77], [-0.382, 0.80], [-0.40, 0.832], [-0.415, 0.855], [-0.425, 0.88],
  [-0.47, 0.905], [-0.54, 0.938], [-0.60, 0.965], [-0.612, 0.968],
  /* obere Kante des blauen Diagonbandes (vorn) */
  [-0.604, 0.945], [-0.578, 0.905], [-0.556, 0.865], [-0.53, 0.832], [-0.505, 0.803], [-0.48, 0.776], [-0.458, 0.748],
  /* untere Kante des blauen Diagonbandes zurück nach hinten oben */
  [-0.486, 0.756], [-0.52, 0.768], [-0.555, 0.782], [-0.59, 0.798], [-0.62, 0.822], [-0.655, 0.842], [-0.68, 0.86],
  [-0.702, 0.876], [-0.73, 0.892], [-0.765, 0.907], [-0.79, 0.916],
  [-0.82, 0.915], [-0.848, 0.892], [-0.866, 0.878],
]);
/** Halbe Heckbreite aus SF_TAIL_SECTIONS (für das Anlegen der Heckpaneele an die Loft-Fläche). */
const sfTailHW = (x: number) => {
  const pts: [number, number][] = [[-0.885, 0.016], [-0.83, 0.044], [-0.75, 0.068], [-0.6, 0.088], [-0.44, 0.102], [-0.26, 0.112], [-0.09, 0.118]];
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 0; i < pts.length - 1; i++) {
    if (x <= pts[i + 1][0]) {
      const t = (x - pts[i][0]) / (pts[i + 1][0] - pts[i][0]);
      return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t;
    }
  }
  return pts[pts.length - 1][1];
};
const sfTailK = (x: number) => (sfTailHW(x) + 0.001) / 0.086;
/* SF 250: Breitenfaktor der weißen Seitenverkleidung – volle Breite bis x 0.64, danach läuft die Platte zur Nasenspitze zusammen. */
const sfK = (x: number) => 1 - 0.53 * Math.pow(Math.min(1, Math.max(0, (x - 0.64) / 0.305)), 2.19);
const sfFairOuter = (x: number) => 0.152 * sfK(x);

/** Seitliche Verkleidungsplatte, deren Z-Position und -Dicke mit zK(x) zur Nase hin schmaler werden. */
function TaperedPanel({
  shape,
  depth,
  mat,
  side,
  zBase,
  zK,
  bevel = 0.011,
  bevelSeg = 4,
  curveSegments = 26,
}: {
  shape: THREE.Shape;
  depth: number;
  mat: Mat;
  side: 1 | -1;
  zBase: number;
  zK: (x: number) => number;
  bevel?: number;
  bevelSeg?: number;
  curveSegments?: number;
}) {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.002, depth - bevel * 2),
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelOffset: 0,
      bevelSegments: bevel > 0 ? bevelSeg : 0,
      curveSegments,
      steps: 1,
    });
    g.translate(0, 0, -(depth - bevel * 2) / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      p.setZ(i, zK(x) * (zBase + p.getZ(i)));
    }
    p.needsUpdate = true;
    g.computeVertexNormals();
    return g;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shape, depth, bevel, bevelSeg, curveSegments]);
  // Die linke Seite entsteht durch Spiegeln am Mesh (scale z = -1); Three.js dreht dabei die Windungsrichtung automatisch um.
  return <mesh geometry={geo} material={mat} scale={[1, 1, side]} castShadow receiveShadow />;
}
/* Naked: große blaue Tank-/Seitenverkleidung (Shroud), schwarze Innenpaneele, Bauchspoiler, Maske */
/* Gixxer 250: großer schwarzer Knie-/Airbox-Panel unter dem Tank, großer blauer Pfeil-Shroud darunter */
/* Naked: großer schwarzer Knie-/Airbox-Panel unter dem Tank (Foto: füllt das Rahmendreieck bis zum Motor) */
const NK_KNEE = polygon([[-0.02, 0.78], [-0.085, 0.745], [-0.15, 0.72], [-0.2, 0.66], [-0.175, 0.575], [-0.11, 0.52], [-0.02, 0.53], [0.09, 0.565], [0.17, 0.6], [0.2, 0.66], [0.13, 0.72], [0.05, 0.775]]);
/* Gixxer 250: großer blauer Shroud mit Spitze vorn (0,478 / 0,668) und bauchiger Unterkante (Foto) */
const NK_SHROUD = polygon([[0.478, 0.668], [0.47, 0.705], [0.438, 0.752], [0.392, 0.792], [0.325, 0.815], [0.21, 0.805], [0.11, 0.762], [0.05, 0.716], [0.028, 0.672], [0.038, 0.632], [0.07, 0.592], [0.118, 0.562], [0.18, 0.542], [0.25, 0.538], [0.32, 0.545], [0.395, 0.574], [0.448, 0.612], [0.47, 0.644]]);
const NK_COWL = smoothShape([[0.355, 0.832], [0.4, 0.862], [0.468, 0.878], [0.548, 0.872], [0.606, 0.848], [0.596, 0.82], [0.52, 0.81], [0.45, 0.806], [0.395, 0.814]]);
/* flacher, kurzer Bauchspoiler, der die Motorunterseite umschließt (kein Kegel vor dem Motor) */
const NK_UNDER = smoothShape([[0.372, 0.33], [0.39, 0.295], [0.368, 0.25], [0.31, 0.22], [0.232, 0.21], [0.148, 0.215], [0.088, 0.245], [0.072, 0.288], [0.102, 0.325], [0.19, 0.34], [0.29, 0.342], [0.345, 0.338]]);
const NK_SIDECOVER = polygon([[0.12, 0.63], [0.05, 0.675], [-0.06, 0.69], [-0.165, 0.655], [-0.15, 0.59], [-0.05, 0.558], [0.05, 0.578], [0.118, 0.6]]);

/* SF 250: getöntes Windschild (parametrische Fläche, dünne Schale) – sitzt kompakt und flach auf der Nasenhaube */
function SFScreen({ mat }: { mat: Mat }) {
  const geo = useMemo(() => {
    const cols = 16;
    const rows = 10;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    // Basis auf der blauen Nasenhaube (x≈0,84, y≈0,86), Oberkante ca. 0,12 m höher und nach hinten geneigt.
    for (let r = 0; r <= rows; r++) {
      const v = r / rows;
      const y = 0.862 + 0.118 * v;
      const halfW = 0.09 - 0.032 * Math.pow(v, 1.15);
      const xBase = 0.838 - 0.092 * Math.pow(v, 1.05);
      for (let c = 0; c <= cols; c++) {
        const u = (c / cols) * 2 - 1;
        const x = xBase + 0.018 * (1 - u * u) * (0.35 + 0.65 * v);
        positions.push(x, y, u * halfW);
        uvs.push(c / cols, v);
      }
    }
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const a = r * (cols + 1) + c;
        const b = a + 1;
        const d = a + cols + 1;
        const e = d + 1;
        indices.push(a, d, b, b, d, e);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }, []);
  return <mesh geometry={geo} material={mat} castShadow />;
}

function GixxerBodyworkV2({
  isSF,
  state,
  liv,
  paintMain,
  paintSec,
  accentMat,
  decorated,
  pattern,
  selectedSlot,
  onSelectSlot,
}: {
  isSF: boolean;
  state: KitState;
  liv: { primary: string; secondary: string; accent: string };
  paintMain: Mat;
  paintSec: Mat;
  accentMat: Mat;
  decorated: boolean;
  pattern: string;
  selectedSlot?: string | null;
  onSelectSlot?: (slot: string) => void;
}) {
  if (state.bodywork === 'removed') return null;
  const nakedLook = !isSF || state.bodywork === 'alt';
  const decalColor = decorated ? liv.accent : '#eef3f8';
  const showStripes = decorated && (pattern === 'diagonal' || pattern === 'stripes' || pattern === 'split');
  const tankSections = isSF ? SF_TANK_SECTIONS : NK_TANK_SECTIONS;
  const tailSections = isSF ? SF_TAIL_SECTIONS : NK_TAIL_SECTIONS;
  const stripeMat = decorated ? accentMat : LIME_MAT;

  return (
    <PickGroup slot="bodywork" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
      {/* ---------- Tank (Loft, weich modelliert) ---------- */}
      <Loft sections={tankSections} mat={paintMain} />
      {(() => {
        const capX = 0.1;
        const capY = isSF ? 0.996 : 0.968;
        return (
          <>
            <Cyl radius={0.044} height={0.018} pos={[capX, capY, 0]} radial={26} mat={MAT.aluDark} />
            <mesh position={[capX, capY + 0.011, 0]} rotation={[Math.PI / 2, 0, 0]} material={MAT.alu} castShadow>
              <torusGeometry args={[0.046, 0.007, 8, 28]} />
            </mesh>
            <Cyl radius={0.02} height={0.01} pos={[capX, capY + 0.014, 0]} radial={14} mat={MAT.steelDark} />
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const a = (i / 6) * Math.PI * 2 + 0.3;
              return <Bolt key={`fcb${i}`} pos={[capX + Math.cos(a) * 0.055, capY + 0.005, Math.sin(a) * 0.055]} r={0.005} h={0.006} mat={MAT.steel} />;
            })}
          </>
        );
      })()}
      <Tube points={[[0.3, 0.94, 0.03], [0.3, 0.88, -0.06], [0.16, 0.76, -0.09]]} radius={0.0035} mat={MAT.hose} segments={12} radial={6} />
      {/* Tankpad mit Gummirippen + Tankdeckel-Halteschlaufe (folgt der Tankoberseite) */}
      <RB size={[0.125, 0.008, 0.096]} pos={[-0.082, 0.913, 0]} rot={[0, 0, 0.57]} radius={0.004} mat={MAT.plasticMatte} />
      {[-0.122, -0.102, -0.082, -0.062, -0.042].map((rx) => (
        <RB key={`tpr${rx}`} size={[0.007, 0.0035, 0.086]} pos={[rx, 0.914 + (rx + 0.082) * 0.64 + 0.0045, 0]} rot={[0, 0, 0.57]} radius={0.0015} mat={MAT.rubber} />
      ))}
      <RB size={[0.03, 0.006, 0.008]} pos={[0.213, 0.956, 0.03]} rot={[0, 0.5, 0]} radius={0.002} mat={MAT.steelDark} />
      <Cyl radius={0.005} height={0.008} pos={[0.226, 0.951, 0.042]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steel} />
      {/* SF 250: flaches Gummikniepolster, bündig auf der Tankflanke (kein vorstehender Kasten) */}
      {!nakedLook &&
        [-1, 1].map((s) => (
          <RB key={`kp${s}`} size={[0.125, 0.048, 0.01]} pos={[0.05, 0.838, s * 0.146]} rot={[0, 0, 0.08]} radius={0.02} mat={MAT.plasticMatte} />
        ))}
      {!decorated &&
        [-1, 1].map((s) => (
          <BadgeDecal key={`em${s}`} text="S" size={isSF ? 0.036 : 0.034} pos={isSF ? [0.21, 0.922, s * 0.1515] : [0.26, 0.905, s * 0.13]} rot={[0, s === 1 ? 0 : Math.PI, 0]} bg={isSF ? '#12285c' : '#174c92'} ring="#e9eef2" color="#f3f6f9" />
        ))}
      {showStripes &&
        [-1, 1].map((s) => (
          <group key={s}>
            <RB size={[0.22, 0.04, 0.012]} pos={[0.14, 0.862, s * (isSF ? 0.153 : 0.163)]} rot={[0, 0, 0.42]} radius={0.004} mat={accentMat} />
            <RB size={[0.1, 0.018, 0.012]} pos={[0.11, 0.9, s * (isSF ? 0.15 : 0.156)]} rot={[0, 0, 0.42]} radius={0.004} mat={paintSec} />
          </group>
        ))}

      {nakedLook ? (
        <>
          {/* ---------- Naked: große blaue Shrouds mit SUZUKI/GIXXER-Grafik ---------- */}
          {[-1, 1].map((s) => (
            <group key={s}>
              {/* großer schwarzer Innenpanel (Knie/Airbox) unter dem Tank, leicht hinter dem Shroud */}
              <Extrude shape={NK_KNEE} depth={0.026} mat={MAT.plasticMatte} bevel={0.008} bevelSeg={3} pos={[0, 0, s * 0.13]} curveSegments={14} />
              {/* großer blauer Shroud (weich gerundet) mit SUZUKI/GIXXER-Grafik */}
              <Extrude shape={NK_SHROUD} depth={0.04} mat={paintMain} bevel={0.013} bevelSeg={4} pos={[0, 0, s * 0.136]} curveSegments={24} />
              {/* dunkler Lufteinlass vorn unten im Shroud */}
              <RB size={[0.095, 0.02, 0.01]} pos={[0.442, 0.68, s * 0.159]} rot={[0, 0, -0.52]} radius={0.006} mat={MAT.plasticBlack} />
              {!decorated && (
                /* Werksgrafik: SUZUKI oben rechts, weiße Wing-Bars mittig, GIXXER unten links (Foto-Layout) */
                <GraphicDecal
                  id={`gx-shroud-decal-${s}`}
                  px={[784, 464]}
                  width={0.49}
                  height={0.29}
                  pos={[0.255, 0.705, s * 0.1585]}
                  rot={[0, s === 1 ? 0 : Math.PI, 0]}
                  draw={drawNakedShroud}
                />
              )}
              {decorated && <RB size={[0.11, 0.024, 0.008]} pos={[0.3, 0.70, s * 0.159]} rot={[0, 0, 0.35]} radius={0.004} mat={accentMat} />}
              {/* Lamellen im Lufteinlass des Shrouds */}
              {[0, 1, 2].map((i) => (
                <RB key={`ms${s}-${i}`} size={[0.082, 0.0035, 0.006]} pos={[0.441 + i * 0.004, 0.675 + i * 0.006, s * 0.165]} rot={[0, 0, -0.52]} radius={0.0015} mat={MAT.steelDark} />
              ))}
              {/* Schrauben */}
              {[[0.44, 0.7], [0.3, 0.572], [0.085, 0.628], [0.458, 0.665]].map(([bx, by]) => (
                <Bolt key={bx} pos={[bx, by, s * 0.16]} r={0.005} h={0.007} rot={[Math.PI / 2, 0, 0]} mat={MAT.steel} />
              ))}
            </group>
          ))}
          {/* kleines blaues Stirnschild über dem Scheinwerfer + Wangen + schwarze Lampenaufnahme */}
          <Extrude shape={NK_COWL} depth={0.13} mat={paintMain} bevel={0.012} bevelSeg={4} curveSegments={22} />
          {[-1, 1].map((s) => (
            <RB key={`chk${s}`} size={[0.085, 0.07, 0.014]} pos={[0.548, 0.818, s * 0.066]} rot={[0, 0, 0.14]} radius={0.012} mat={paintMain} />
          ))}
          <RB size={[0.14, 0.062, 0.108]} pos={[0.505, 0.822, 0]} rot={[0, 0, 0.14]} radius={0.022} mat={MAT.plasticBlack} />
          <RB size={[0.085, 0.04, 0.07]} pos={[0.43, 0.845, 0]} rot={[0, 0, 0.2]} radius={0.016} mat={MAT.plasticBlack} />
          {[-1, 1].map((s) => (
            <group key={`sc${s}`}>
              <Extrude shape={NK_SIDECOVER} depth={0.024} mat={MAT.plasticMatte} bevel={0.007} pos={[0, 0, s * 0.128]} curveSegments={10} />
              {[-0.05, -0.01, 0.03].map((vx, i) => (
                <RB key={i} size={[0.058, 0.008, 0.006]} pos={[vx, 0.652 - i * 0.02, s * 0.141]} rot={[0, 0, 1.0]} radius={0.002} mat={MAT.plasticBlack} />
              ))}
            </group>
          ))}
          {/* flacher blauer Bauchspoiler (Under Cowl), der die Motorunterseite umschließt, mit Gitter */}
          <Extrude shape={NK_UNDER} depth={0.24} mat={paintMain} bevel={0.014} bevelSeg={4} curveSegments={22} />
          <RB size={[0.012, 0.042, 0.108]} pos={[0.385, 0.276, 0]} rot={[0, 0, -0.55]} radius={0.005} mat={MAT.plasticBlack} />
          {[0, 1, 2, 3].map((i) => (
            <RB key={`gr${i}`} size={[0.006, 0.035, 0.005]} pos={[0.388, 0.276, -0.036 + i * 0.024]} rot={[0, 0, -0.55]} radius={0.002} mat={MAT.steelDark} />
          ))}
          {[-1, 1].map((s) => (
            <group key={`ucb${s}`}>
              <Bolt pos={[0.29, 0.288, s * 0.123]} r={0.005} h={0.008} rot={[Math.PI / 2, 0, 0]} />
              <Bolt pos={[0.16, 0.276, s * 0.123]} r={0.005} h={0.008} rot={[Math.PI / 2, 0, 0]} />
            </group>
          ))}
          {isSF && state.bodywork === 'alt' && (
            <RB size={[0.2, 0.028, 0.01]} pos={[0.24, 0.34, 0.11]} radius={0.005} mat={accentMat} />
          )}
        </>
      ) : (
        <>
          {/* ---------- SF 250: Vollverkleidung ---------- */}
          {/* schwarzer Rahmen-/Airbox-Innenabschluss zwischen Verkleidung und Heck (verdeckt das Federbein wie im Foto) */}
          {[-1, 1].map((s) => (
            <Extrude
              key={`sf-infill-${s}`}
              shape={polygon([[-0.03, 0.75], [0.06, 0.78], [0.16, 0.76], [0.21, 0.72], [0.22, 0.67], [0.15, 0.63], [0.06, 0.59], [-0.03, 0.555], [-0.12, 0.525], [-0.25, 0.52], [-0.34, 0.56], [-0.37, 0.66], [-0.35, 0.74], [-0.26, 0.755], [-0.14, 0.75]])}
              depth={0.014}
              mat={MAT.plasticBlack}
              bevel={0.004}
              bevelSeg={1}
              pos={[0, 0, s * 0.072]}
              curveSegments={14}
            />
          ))}
          {/* weiße Nasenschale (Wangen bis zur Lampenspitze) + blaue Nasenhaube obendrauf (Foto: blau oben, weiß unten) */}
          <Loft sections={SF_NOSE_SECTIONS} mat={paintSec} />
          <Loft sections={SF_NOSE_CAP_SECTIONS} mat={paintMain} />
          {/* dunkle Frontlippe unter der Nase, damit die Verkleidung sauber abschließt */}
          <RB size={[0.1, 0.03, 0.125]} pos={[0.63, 0.67, 0]} radius={0.018} mat={MAT.plasticMatte} />
          {/* kompaktes, getöntes Windschild mit dunkler Sockelleiste auf der Nasenhaube */}
          <SFScreen mat={SF_SCREEN} />
          <RB size={[0.042, 0.014, 0.192]} pos={[0.838, 0.868, 0]} rot={[0, 0, 0.1]} radius={0.006} mat={MAT.plasticBlack} />
          {[-1, 1].map((s) => (
            <Bolt key={`sb${s}`} pos={[0.826, 0.876, s * 0.07]} r={0.005} h={0.012} rot={[Math.PI / 2, 0, 0]} mat={MAT.steelDark} />
          ))}
          {[-1, 1].map((s) => (
            <group key={s}>
              {/* große weiße Seitenverkleidung (Oberteil + Unterteil mit Aussparung für Kupplungsdeckel) */}
              <TaperedPanel shape={SF_LOWER} depth={0.034} mat={paintSec} side={s === 1 ? 1 : -1} zBase={0.135} zK={sfK} bevel={0.011} bevelSeg={4} curveSegments={26} />
              {/* Werksgrafik der Vollverkleidung: blaues Z-Band, Navy-Feld, GIXXER SF, SUZUKI, 250 */}
              {!decorated && (
                <GraphicDecal
                  id={`gx-sf-fairing-${s}`}
                  px={[682, 506]}
                  width={0.62}
                  height={0.46}
                  pos={[0.36, 0.67, s * 0.1542]}
                  rot={[0, s === 1 ? 0 : Math.PI, 0]}
                  draw={drawSfFairing}
                />
              )}
              {/* Tank-Zierlinien (drei helle Streifen auf der Tankflanke, nur Serienlackierung) */}
              {!decorated && (
                <>
                  <RB size={[0.13, 0.007, 0.012]} pos={[0.135, 0.896, s * 0.154]} rot={[0, 0, 0.35]} radius={0.003} mat={WHITE_DECAL_MAT} />
                  <RB size={[0.09, 0.005, 0.012]} pos={[0.155, 0.878, s * 0.151]} rot={[0, 0, 0.35]} radius={0.003} mat={SF_STRIPE_LIGHT} />
                  <RB size={[0.07, 0.004, 0.012]} pos={[0.14, 0.862, s * 0.15]} rot={[0, 0, 0.35]} radius={0.003} mat={SF_STRIPE_NAVY} />
                </>
              )}
              {showStripes && <RB size={[0.2, 0.03, 0.008]} pos={[0.36, 0.66, s * 0.153]} rot={[0, 0, -0.4]} radius={0.004} mat={accentMat} />}
              {/* Fugenlinie entlang der Oberkante der weißen Platte */}
              <Tube points={[[0.16, 0.85, s * 0.1535], [0.27, 0.862, s * 0.1535], [0.4, 0.876, s * 0.1535], [0.52, 0.88, s * 0.1535], [0.62, 0.876, s * 0.1535]]} radius={0.0022} mat={MAT.plasticDark} segments={18} radial={5} />
              {/* Fugenlinie der unteren weißen Unterverkleidung (Foto: horizontale Naht bei ~0,34 m) */}
              <Tube points={[[0.12, 0.352, s * 0.1535], [0.24, 0.342, s * 0.1535], [0.38, 0.338, s * 0.1535], [0.5, 0.342, s * 0.1535]]} radius={0.0018} mat={MAT.plasticDark} segments={18} radial={5} />
              {/* Verkleidungsschrauben mit Unterlegscheiben (auf die neue Radausschnitt-Kontur gesetzt) */}
              {[[0.86, 0.775], [0.755, 0.68], [0.695, 0.49], [0.52, 0.315], [0.455, 0.268], [0.32, 0.267], [0.19, 0.282], [0.175, 0.45], [0.2, 0.52]].map(([bx, by]) => (
                <group key={bx}>
                  <Bolt pos={[bx, by, s * (sfFairOuter(bx) + 0.002)]} r={0.0048} h={0.007} rot={[Math.PI / 2, 0, 0]} mat={MAT.steel} />
                  <Cyl radius={0.0085} height={0.002} pos={[bx, by, s * (sfFairOuter(bx) + 0.0005)]} rot={[Math.PI / 2, 0, 0]} radial={12} mat={MAT.blackAno} />
                </group>
              ))}
            </group>
          ))}
          {/* schwarze Unterverkleidung / Bugspoiler unter dem Motor */}
          <Extrude shape={SF_BELLY} depth={0.25} mat={MAT.plasticBlack} bevel={0.016} bevelSeg={3} curveSegments={16} />
          <RB size={[0.016, 0.05, 0.12]} pos={[0.47, 0.31, 0]} rot={[0, 0, -0.65]} radius={0.006} mat={MAT.steelDark} />
          {[0, 1, 2, 3].map((i) => (
            <RB key={`bg${i}`} size={[0.006, 0.042, 0.005]} pos={[0.474, 0.31, -0.042 + i * 0.028]} rot={[0, 0, -0.65]} radius={0.002} mat={MAT.steel} />
          ))}
          {/* dunkler Lufteinlass unter dem Scheinwerfer */}
          <RB size={[0.05, 0.012, 0.08]} pos={[0.93, 0.716, 0]} rot={[0, 0, -0.35]} radius={0.005} mat={MAT.plasticBlack} />
          <RB size={[0.016, 0.022, 0.03]} pos={[0.6, 0.92, 0]} rot={[0, 0, 0.3]} radius={0.006} mat={MAT.plasticBlack} />
        </>
      )}

      {/* ---------- Heck (Loft, spitz nach hinten) ---------- */}
      <Loft sections={tailSections} mat={paintMain} />
      {/* schmale Sitzbank-Unterlage */}
      <RB size={[0.42, 0.02, 0.15]} pos={[-0.27, 0.775, 0]} radius={0.01} mat={MAT.plasticMatte} />
      {/* SF 250: großes weißes Heck-Seitenpanel, das der Loft-Kontur folgt (zK = Heckbreite),
          mit blauen Z-Grafiken (Foto: blau oben, weiß/Blau an der Flanke). */}
      {isSF &&
        [-1, 1].map((s) => (
          <TaperedPanel
            key={`tw${s}`}
            shape={SF_TAIL_FLANK}
            depth={0.01}
            mat={paintSec}
            side={s === 1 ? 1 : -1}
            zBase={0.086}
            zK={sfTailK}
            bevel={0.003}
            bevelSeg={2}
            curveSegments={16}
          />
        ))}
      {showStripes &&
        [-1, 1].map((s) => (
          <RB key={s} size={[0.2, 0.03, 0.008]} pos={[-0.46, 0.895, s * (isSF ? 0.108 : 0.098)]} rot={[0, 0, 0.14]} radius={0.004} mat={accentMat} />
        ))}
      {/* Sozius-Griff: SF mit sichtbarem schwarzem Bügel hinter dem Soziussitz, Naked mit flacher Haltebrücke */}
      {isSF ? (
        <group>
          <Tube
            points={[[-0.78, 0.945, -0.054], [-0.805, 0.962, -0.048], [-0.832, 0.97, 0], [-0.805, 0.962, 0.048], [-0.78, 0.945, 0.054]]}
            radius={0.0115}
            mat={MAT.plasticBlack}
            segments={22}
            radial={10}
          />
          <RB size={[0.04, 0.016, 0.07]} pos={[-0.832, 0.962, 0]} radius={0.006} mat={MAT.plasticBlack} />
          {[-1, 1].map((s) => (
            <Bolt key={`grb${s}`} pos={[-0.78, 0.94, s * 0.054]} r={0.0055} h={0.008} mat={MAT.steelDark} />
          ))}
        </group>
      ) : (
        <RB size={[0.06, 0.014, 0.06]} pos={[-0.79, 0.94, 0]} rot={[0, 0, 0.1]} radius={0.007} mat={MAT.plasticBlack} />
      )}
      {[-1, 1].map((s) => {
        const pts: Vec3[] = isSF
          ? [[-0.5, 0.905, s * 0.1], [-0.62, 0.925, s * 0.088], [-0.72, 0.935, s * 0.075], [-0.8, 0.94, s * 0.045]]
          : [[-0.47, 0.885, s * 0.092], [-0.58, 0.905, s * 0.086], [-0.7, 0.92, s * 0.075], [-0.78, 0.93, s * 0.04]];
        return (
          <group key={`grab${s}`}>
            <Tube points={pts} radius={0.0055} mat={MAT.plasticBlack} segments={20} radial={10} />
            <Rod a={[-0.72, 0.918, s * 0.068]} b={[-0.72, 0.932, s * 0.068]} r={0.005} mat={MAT.plasticBlack} radial={8} />
          </group>
        );
      })}
    </PickGroup>
  );
}

/* ------------------------------------------------------------------ */
/* Seats (two-piece; alt = comfort version)                            */
/* ------------------------------------------------------------------ */

function GixxerSeat({
  state,
  accentMat,
  isSF = false,
  selectedSlot,
  onSelectSlot,
}: {
  state: KitState;
  accentMat: Mat;
  isSF?: boolean;
  selectedSlot?: string | null;
  onSelectSlot?: (slot: string) => void;
}) {
  const comfort = state.seat === 'alt';
  /* Foto-Sitzbank: Fahrersitz fällt zur Mitte auf ~0,81 m ab (Stufe bei x -0,50), Soziuspolster liegt
   * hoch auf dem Heck (Oberkante ~0,98 m naked / ~1,00 m SF). Bevel 0,018–0,02 m kommt obendrauf. */
  const rider = useMemo(
    () =>
      comfort
        ? smoothShape([[-0.015, 0.83], [-0.12, 0.872], [-0.28, 0.888], [-0.39, 0.878], [-0.42, 0.84], [-0.4, 0.78], [-0.28, 0.746], [-0.09, 0.74], [0.0, 0.77]])
        : smoothShape([[-0.04, 0.885], [-0.07, 0.878], [-0.1, 0.862], [-0.14, 0.838], [-0.185, 0.808], [-0.24, 0.79], [-0.29, 0.793], [-0.36, 0.812], [-0.42, 0.838], [-0.47, 0.862], [-0.505, 0.878], [-0.52, 0.84], [-0.5, 0.79], [-0.44, 0.752], [-0.3, 0.74], [-0.12, 0.752], [-0.04, 0.775], [-0.02, 0.83]]),
    [comfort],
  );
  const pillion = useMemo(
    () =>
      comfort
        ? smoothShape([[-0.8, 0.93], [-0.79, 0.972], [-0.7, 0.988], [-0.6, 0.98], [-0.52, 0.955], [-0.47, 0.92], [-0.48, 0.87], [-0.56, 0.85], [-0.68, 0.86], [-0.77, 0.885]])
        : isSF
          ? smoothShape([[-0.79, 0.958], [-0.76, 0.978], [-0.69, 0.982], [-0.61, 0.972], [-0.545, 0.955], [-0.5, 0.938], [-0.488, 0.905], [-0.52, 0.882], [-0.6, 0.874], [-0.7, 0.884], [-0.77, 0.905]])
          : smoothShape([[-0.8, 0.938], [-0.765, 0.962], [-0.7, 0.962], [-0.62, 0.95], [-0.555, 0.934], [-0.512, 0.92], [-0.495, 0.895], [-0.52, 0.874], [-0.6, 0.868], [-0.7, 0.876], [-0.78, 0.896]]),
    [comfort, isSF],
  );
  if (state.seat === 'removed') return null;
  const cover = comfort ? MAT.seatGrey : isSF ? SF_SEAT_MAT : SEAT_MAT;
  const stitchMat = comfort ? accentMat : MAT.seatGreyLight;
  const topRider: Vec3[] = comfort
    ? [[-0.015, 0.856, 0], [-0.12, 0.898, 0], [-0.28, 0.914, 0], [-0.39, 0.904, 0], [-0.42, 0.866, 0]]
    : [[-0.055, 0.898, 0], [-0.11, 0.878, 0], [-0.15, 0.853, 0], [-0.19, 0.826, 0], [-0.245, 0.810, 0], [-0.285, 0.813, 0], [-0.36, 0.832, 0], [-0.42, 0.858, 0], [-0.475, 0.882, 0], [-0.5, 0.896, 0]];
  const topPillion: Vec3[] = comfort
    ? [[-0.47, 0.942, 0], [-0.52, 0.977, 0], [-0.6, 1.002, 0], [-0.7, 1.01, 0], [-0.79, 0.994, 0]]
    : isSF
      ? [[-0.5, 0.956, 0], [-0.545, 0.973, 0], [-0.61, 0.99, 0], [-0.69, 1.0, 0], [-0.78, 0.995, 0]]
      : [[-0.51, 0.938, 0], [-0.555, 0.952, 0], [-0.62, 0.968, 0], [-0.7, 0.98, 0], [-0.78, 0.982, 0], [-0.8, 0.96, 0]];
  const strapX = comfort ? -0.49 : -0.515;
  const yOn = (pts: Vec3[], x: number) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      if (x <= a[0] && x >= b[0]) return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1);
    }
    return pts[0][1];
  };
  return (
    <PickGroup slot="seat" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
      {/* seat base pan (schmal, verschwindet unter der Sitzbank) */}
      <RB size={[0.44, 0.02, 0.14]} pos={[-0.28, 0.772, 0]} rot={[0, 0, 0.02]} radius={0.01} mat={MAT.plasticBlack} />
      <Extrude shape={rider} depth={comfort ? 0.23 : 0.21} mat={cover} bevel={comfort ? 0.026 : 0.02} bevelSeg={4} curveSegments={18} />
      <Extrude shape={pillion} depth={comfort ? 0.18 : 0.156} mat={cover} bevel={comfort ? 0.022 : 0.018} bevelSeg={4} curveSegments={18} />
      <Tube points={topRider} radius={0.0024} mat={stitchMat} segments={24} radial={5} />
      <Tube points={topPillion} radius={0.0022} mat={stitchMat} segments={18} radial={5} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Tube
            points={topRider.map(([x, y]) => [x, y - 0.004, s * (comfort ? 0.118 : 0.1)] as Vec3)}
            radius={0.0032}
            mat={comfort ? stitchMat : MAT.seatGrey}
            segments={22}
            radial={5}
          />
          <Tube
            points={topPillion.map(([x, y]) => [x, y - 0.003, s * (comfort ? 0.09 : 0.076)] as Vec3)}
            radius={0.003}
            mat={comfort ? stitchMat : MAT.seatGrey}
            segments={16}
            radial={5}
          />
        </group>
      ))}
      {/* transverse comfort seams on rider seat */}
      {[-0.1, -0.19, -0.27].map((x) => {
        const y = yOn(topRider, x) + 0.002;
        return (
          <Tube key={`cs${x}`} points={[[x, y - 0.005, -0.088], [x, y + 0.002, 0], [x, y - 0.005, 0.088]]} radius={0.002} mat={stitchMat} segments={10} radial={5} />
        );
      })}
      {/* pillion cross seam + grab strap */}
      <Tube
        points={[[-0.53, yOn(topPillion, -0.53) + 0.002, -0.062], [-0.53, yOn(topPillion, -0.53) + 0.008, 0], [-0.53, yOn(topPillion, -0.53) + 0.002, 0.062]]}
        radius={0.002}
        mat={stitchMat}
        segments={10}
        radial={5}
      />
      <RB size={[0.03, 0.006, comfort ? 0.158 : 0.134]} pos={[strapX, yOn(topPillion, strapX) + 0.006, 0]} radius={0.003} mat={MAT.plasticBlack} />
      <RB size={[0.01, 0.012, 0.02]} pos={[strapX, yOn(topPillion, strapX) + 0.004, 0.076]} radius={0.003} mat={MAT.steelDark} />
      {/* geprägter Schriftzug auf den Soziusflanken + Gurtverschlüsse + Haken */}
      {[-1, 1].map((s) => (
        <group key={`sx${s}`}>
          <TextDecal text="GIXXER" width={0.082} height={0.015} pos={[-0.575, yOn(topPillion, -0.575) - 0.028, s * 0.079]} rot={[0, s === 1 ? 0 : Math.PI, 0.1]} color="#3a4048" font="display" italic />
          <Bolt pos={[strapX, yOn(topPillion, strapX) + 0.002, s * 0.07]} r={0.005} h={0.008} rot={[Math.PI / 2, 0, 0]} mat={MAT.steel} />
          <RB size={[0.026, 0.012, 0.01]} pos={[-0.52, 0.835, s * 0.092]} radius={0.004} mat={MAT.steelDark} />
        </group>
      ))}
      {/* seat lock / strap */}
      <RB size={[0.028, 0.06, 0.06]} pos={[-0.365, 0.785, 0.06]} radius={0.008} mat={MAT.plasticBlack} />
    </PickGroup>
  );
}

/* ------------------------------------------------------------------ */
/* Wheels, brakes and chain drive                                      */
/* ------------------------------------------------------------------ */

function GixxerWheels({
  state,
  stripeMat,
  selectedSlot,
  onSelectSlot,
}: {
  state: KitState;
  stripeMat: Mat;
  selectedSlot?: string | null;
  onSelectSlot?: (slot: string) => void;
}) {
  const tyreKind: TyreKind = state.tires === 'alt' ? 'semi' : 'street';
  const wheelAlt = state.wheels === 'alt';
  const rimStyle = wheelAlt ? 'spoke' : 'cast';
  const rimColor = wheelAlt ? '#b58a35' : '#14171b';
  const spokeColor = wheelAlt ? '#d7dce0' : '#2a3036';
  const hubColor = wheelAlt ? '#b58a35' : '#181c20';
  const brakeAlt = state.brakes === 'alt';
  const goldDrive = state.drivetrain === 'gold';
  const sprocketR = state.drivetrain === 'gear45' ? 0.106 : 0.092;
  return (
    <group>
      {/* ---------- wheels / tyres ---------- */}
      {state.wheels === 'removed' && state.tires !== 'removed' && (
        <>
          <Tyre x={FRONT_X} y={F_Y} outerR={F_OUT} rimR={F_RIM} width={0.11} kind={tyreKind} />
          <Tyre x={REAR_X} y={R_Y} outerR={R_OUT} rimR={R_RIM} width={0.15} kind={tyreKind} />
        </>
      )}
      {state.wheels !== 'removed' && (
        <PickGroup slot="wheels" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          <Wheel
            x={FRONT_X}
            y={F_Y}
            outerR={F_OUT}
            rimR={F_RIM}
            width={0.11}
            rimWidth={0.078}
            rimStyle={rimStyle}
            castDesign="gixxer"
            rimColor={rimColor}
            spokeColor={spokeColor}
            hubColor={hubColor}
            machinedMat={wheelAlt ? MAT.alu : MAT.steelDark}
            hubWidth={HUB_F}
            tyre={state.tires === 'removed' ? null : tyreKind}
            brakes={null}
          />
          <Wheel
            x={REAR_X}
            y={R_Y}
            outerR={R_OUT}
            rimR={R_RIM}
            width={0.15}
            rimWidth={0.112}
            rimStyle={rimStyle}
            castDesign="gixxer"
            rimColor={rimColor}
            spokeColor={spokeColor}
            hubColor={hubColor}
            machinedMat={wheelAlt ? MAT.alu : MAT.steelDark}
            hubWidth={HUB_R}
            tyre={state.tires === 'removed' ? null : tyreKind}
            brakes={null}
          />
        </PickGroup>
      )}

      {/* rim pinstripes + valve stems */}
      {state.wheels !== 'removed' && (
        <group>
          {[-1, 1].map((s) => (
            <group key={s}>
              <Ring radius={F_RIM - 0.011} tube={0.0026} pos={[FRONT_X, F_Y, s * 0.045]} radial={6} tubular={48} mat={stripeMat} />
              <Ring radius={R_RIM - 0.011} tube={0.0028} pos={[REAR_X, R_Y, s * 0.06]} radial={6} tubular={48} mat={stripeMat} />
            </group>
          ))}
          {([[FRONT_X, F_Y, F_RIM, 2.45] as const, [REAR_X, R_Y, R_RIM, 0.7] as const]).map(([wx, wy, rr, ang], i) => {
            const bx = wx + Math.cos(ang) * (rr + 0.004);
            const by = wy + Math.sin(ang) * (rr + 0.004);
            const ex = wx + Math.cos(ang) * (rr - 0.026);
            const ey = wy + Math.sin(ang) * (rr - 0.026);
            return (
              <group key={i}>
                <Rod a={[bx, by, 0]} b={[ex, ey, 0]} r={0.004} mat={MAT.steelDark} radial={8} />
                <Cyl radius={0.006} height={0.014} pos={[bx, by, 0]} rot={[0, 0, ang - Math.PI / 2]} radial={8} mat={MAT.steel} />
              </group>
            );
          })}
        </group>
      )}

      {/* Vorderachs-Distanzhülsen */}
      {state.suspension !== 'removed' && state.wheels !== 'removed' && (
        <>
          {[-1, 1].map((s) => (
            <Cyl key={`fsp${s}`} radius={0.02} height={0.014} pos={[FRONT_X, F_Y, s * (LEG - 0.012)]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.aluDark} />
          ))}
        </>
      )}

      {/* ---------- brakes ---------- */}
      {state.brakes !== 'removed' && (
        <PickGroup slot="brakes" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          <BrakeSet
            x={FRONT_X}
            y={F_Y}
            radius={brakeAlt ? 0.158 : 0.15}
            wave={brakeAlt}
            caliper={brakeAlt ? MAT.caliperGold : MAT.caliperBlack}
            radial={brakeAlt}
            z={DISC_Z_F}
          />
          <BrakeSet
            x={REAR_X}
            y={R_Y}
            radius={brakeAlt ? 0.114 : 0.11}
            wave={brakeAlt}
            caliper={brakeAlt ? MAT.caliperGold : MAT.caliperBlack}
            angleDeg={35}
            z={DISC_Z_R}
          />
          {/* caliper mounting bolts + brake line banjo bolts */}
          {[-1, 1].map((s) => (
            <Bolt key={`cb${s}`} pos={[0.54 - s * 0.022, 0.368 + s * 0.023, 0.118]} r={0.007} h={0.011} rot={[Math.PI / 2, 0, 0]} mat={MAT.aluDark} />
          ))}
          <Bolt pos={[0.575, 0.385, 0.123]} r={0.007} h={0.013} rot={[Math.PI / 2, 0, 0]} mat={MAT.steel} />
          <Bolt pos={[-0.6, 0.358, 0.142]} r={0.007} h={0.013} rot={[Math.PI / 2, 0, 0]} mat={MAT.steel} />
          {/* rear caliper torque arm to the swingarm */}
          <Rod a={[-0.565, 0.352, 0.132]} b={[-0.47, 0.356, 0.054]} r={0.007} mat={MAT.steelDark} radial={8} />
          {/* front ABS / speed sensor ring with sensor and cable */}
          <Ring radius={0.052} tube={0.005} pos={[FRONT_X, F_Y, -0.062]} radial={6} tubular={36} mat={MAT.steelDark} />
          <RB size={[0.034, 0.026, 0.022]} pos={[FRONT_X - 0.018, F_Y + 0.06, -0.07]} rot={[0, 0, 0.25]} radius={0.006} mat={MAT.plasticBlack} />
          <Tube
            points={[[FRONT_X - 0.024, F_Y + 0.075, -0.074], [FRONT_X - 0.05, F_Y + 0.2, -0.092], [FRONT_X - 0.1, F_Y + 0.4, -0.09]]}
            radius={0.003}
            mat={MAT.hose}
            segments={14}
            radial={6}
          />
        </PickGroup>
      )}

      {/* ---------- chain drive ---------- */}
      {state.drivetrain !== 'removed' && (
        <PickGroup slot="drivetrain" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          <Sprocket x={REAR_X} y={R_Y} z={CHAIN_Z} radius={sprocketR} mat={goldDrive ? MAT.gold : MAT.steel} side="left" />
          <ChainDrive
            frontX={0.02}
            frontY={0.335}
            rearX={REAR_X}
            rearY={R_Y}
            frontR={0.037}
            rearR={sprocketR}
            z={CHAIN_Z}
            gold={goldDrive}
          />
          {/* upper chain guard */}
          <RB size={[0.24, 0.02, 0.04]} pos={[-0.29, 0.437, CHAIN_Z - 0.012]} rot={[0, 0, 0.1]} radius={0.008} mat={MAT.plasticBlack} />
          <Rod a={[-0.18, 0.43, CHAIN_Z - 0.012]} b={[-0.18, 0.45, CHAIN_Z - 0.045]} r={0.006} mat={MAT.steelDark} radial={6} />
          <RB size={[0.07, 0.022, 0.03]} pos={[0.005, 0.288, CHAIN_Z]} rot={[0, 0, 0.18]} radius={0.006} mat={MAT.plasticBlack} />
          {/* unterer Kettenschutz hinten + Schraube */}
          <RB size={[0.12, 0.012, 0.03]} pos={[-0.42, 0.228, CHAIN_Z]} rot={[0, 0, -0.077]} radius={0.005} mat={MAT.plasticBlack} />
          <Bolt pos={[-0.36, 0.236, CHAIN_Z - 0.018]} r={0.005} h={0.008} rot={[Math.PI / 2, 0, 0]} mat={MAT.steel} />
          {/* sprocket mounting bolts */}
          {[0, 1, 2, 3, 4].map((i) => {
            const a = (i / 5) * Math.PI * 2 + 0.3;
            return (
              <Bolt
                key={`spb${i}`}
                pos={[REAR_X + Math.cos(a) * 0.042, R_Y + Math.sin(a) * 0.042, CHAIN_Z - 0.006]}
                r={0.0065}
                h={0.01}
                rot={[Math.PI / 2, 0, 0]}
              />
            );
          })}
        </PickGroup>
      )}

      {/* rear hugger (swingarm-mounted) */}
      <ArcFender cx={REAR_X} cy={R_Y} rOut={R_OUT + 0.032} rIn={R_OUT + 0.019} a0={72} a1={132} width={0.15} mat={MAT.plasticBlack} />
      {/* hugger mounts + side bolts */}
      <Rod a={[REAR_X + 0.12, R_Y + 0.28, -0.068]} b={[REAR_X + 0.15, R_Y + 0.26, -0.082]} r={0.006} mat={MAT.steelDark} radial={6} />
      <Rod a={[REAR_X + 0.12, R_Y + 0.28, 0.068]} b={[REAR_X + 0.15, R_Y + 0.26, 0.082]} r={0.006} mat={MAT.steelDark} radial={6} />
      {[-1, 1].map((s) => (
        <Bolt key={`hb${s}`} pos={[REAR_X + 0.06, R_Y + 0.322, s * 0.077]} r={0.005} h={0.008} rot={[Math.PI / 2, 0, 0]} mat={MAT.steel} />
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Cockpit controls: master cylinder reservoirs, switch gear buttons   */
/* ------------------------------------------------------------------ */

function CockpitControls({ clipMode }: { clipMode: boolean }) {
  const brakeRes: Vec3 = clipMode ? [0.314, 0.934, 0.228] : [0.338, 1.028, 0.228];
  const brakeLink: Vec3[] = clipMode
    ? [[0.314, 0.914, 0.226], [0.322, 0.922, 0.17], [0.33, 0.95, 0.12]]
    : [[0.338, 1.008, 0.226], [0.342, 0.975, 0.19], [0.336, 0.95, 0.14], [0.33, 0.95, 0.12]];
  const buttons: Vec3[] = clipMode ? [[0.298, 0.913, 0.273], [0.297, 0.911, 0.289]] : [[0.292, 1.0, 0.248], [0.292, 1.0, 0.264]];
  const perch: Vec3 = clipMode ? [0.3, 0.9, -0.245] : [0.302, 0.992, -0.243];
  const perchCap: Vec3 = clipMode ? [0.296, 0.906, -0.262] : [0.298, 0.998, -0.26];
  return (
    <group>
      {/* front brake fluid reservoir with cap, sight glass and bracket */}
      <RB size={[0.044, 0.04, 0.052]} pos={brakeRes} rot={[0, 0, 0.3]} radius={0.01} mat={MAT.plasticMatte} />
      <Cyl radius={0.017} height={0.01} pos={[brakeRes[0], brakeRes[1] + 0.026, brakeRes[2]]} rot={[0, 0, 0.3]} radial={14} mat={MAT.blackAno} />
      <Cyl radius={0.008} height={0.006} pos={[brakeRes[0], brakeRes[1] + 0.031, brakeRes[2]]} rot={[0, 0, 0.3]} radial={10} mat={MAT.steel} />
      <RB size={[0.012, 0.012, 0.02]} pos={[brakeRes[0], brakeRes[1] - 0.002, brakeRes[2] + 0.028]} radius={0.004} mat={MAT.glassDark} />
      <Rod
        a={[brakeRes[0] - 0.004, brakeRes[1] - 0.02, brakeRes[2]]}
        b={clipMode ? [brakeRes[0] - 0.02, brakeRes[1] - 0.034, brakeRes[2] - 0.024] : [brakeRes[0] - 0.03, brakeRes[1] - 0.05, brakeRes[2] - 0.022]}
        r={0.008}
        mat={MAT.aluDark}
        radial={8}
      />
      <Bolt pos={[brakeRes[0] - 0.012, brakeRes[1] - 0.026, brakeRes[2] - 0.03]} r={0.005} h={0.008} />
      <Tube points={brakeLink} radius={0.005} mat={MAT.hose} segments={18} radial={8} />
      {/* switch gear buttons */}
      <RB size={[0.012, 0.006, 0.009]} pos={buttons[0]} radius={0.003} mat={MAT.redAno} />
      <RB size={[0.012, 0.006, 0.009]} pos={buttons[1]} radius={0.003} mat={MAT.plasticGrey} />
      {/* clutch lever perch with cable adjuster */}
      <Cyl radius={0.009} height={0.02} pos={perch} rot={[0, 0, 0.6]} radial={10} mat={MAT.aluDark} />
      <Cyl radius={0.012} height={0.006} pos={perchCap} rot={[0, 0, 0.6]} radial={10} mat={MAT.blackAno} />
      <Rod a={[perchCap[0], perchCap[1] - 0.004, perchCap[2] - 0.004]} b={[perchCap[0] - 0.02, perchCap[1] - 0.05, perchCap[2] - 0.03]} r={0.003} mat={MAT.hose} radial={6} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Complete model                                                      */
/* ------------------------------------------------------------------ */

export function Gixxer250({ slug, state, decor, selectedSlot, onSelectSlot }: KitProps) {
  const isSF = slug === SF_SLUG;
  const meta = isSF ? META_SF : META_NAKED;
  const liv = liveryFor(meta, decor);
  const decorated = decor !== null;
  const pattern = decor?.pattern ?? 'solid';
  const paintMain = paint(liv.primary, { metal: 0.62, rough: 0.3 });
  const paintSec = paint(liv.secondary, { metal: decorated ? 0.35 : 0.18, rough: 0.36 });
  const accentMat = paint(liv.accent, { metal: 0.2, rough: 0.38 });
  const forkAlt = state.suspension === 'alt';
  const bodyNaked = !isSF || state.bodywork === 'alt';



  const bars =
    bodyNaked && state.handlebar !== 'alt' ? (
      <Bars x={0.36} y={0.945} mode="wide" width={0.8} rise={0.055} sweep={0.09} mat={MAT.aluBlack} gripMat={MAT.rubber} leverMat={MAT.alu} />
    ) : state.handlebar === 'alt' ? (
      <Bars
        x={FORK_TOP[0]}
        y={FORK_TOP[1] - 0.018}
        mode="clipon"
        rakeDeg={RAKE}
        legOffset={LEG}
        clipDrop={isSF ? 0.09 : 0.06}
        width={0.62}
        mat={MAT.aluBrushed}
        gripMat={MAT.rubber}
        leverMat={MAT.alu}
      />
    ) : (
      <Bars
        x={FORK_TOP[0]}
        y={FORK_TOP[1] - 0.03}
        mode="clipon"
        rakeDeg={RAKE}
        legOffset={LEG}
        clipDrop={0.06}
        width={isSF ? 0.56 : 0.6}
        mat={MAT.aluDark}
        gripMat={MAT.rubber}
        leverMat={MAT.alu}
      />
    );

  return (
    <group name={`kit-${slug}`}>
      <GixxerFrame />
      <GixxerEngine />
      <GixxerWheels state={state} stripeMat={decorated ? accentMat : LIME_MAT} selectedSlot={selectedSlot} onSelectSlot={onSelectSlot} />

      {/* ---------- suspension ---------- */}
      {state.suspension !== 'removed' && (
        <PickGroup slot="suspension" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          <FrontFork
            axleX={FRONT_X}
            axleY={F_Y}
            rakeDeg={RAKE}
            length={FORK_LEN}
            usd={false}
            legOffset={LEG}
            upperMat={forkAlt ? MAT.gold : MAT.blackAno}
            lowerMat={forkAlt ? MAT.goldDark : MAT.blackAno}
            clampMat={MAT.aluBlack}
            capMat={forkAlt ? MAT.gold : MAT.alu}
            clampTop={0.93}
            clampLow={0.78}
          />
          <Monoshock top={[-0.255, 0.7]} bottom={[-0.165, 0.39]} springMat={forkAlt ? MAT.springRed : isSF ? MAT.springBlack : MAT.springYellow} bodyMat={MAT.aluDark} />
          {/* shock linkage + pivot bolt */}
          <Rod a={[-0.165, 0.385, -0.07]} b={[-0.21, 0.33, -0.07]} r={0.011} mat={MAT.aluDark} radial={8} />
          <Rod a={[-0.21, 0.33, -0.07]} b={[-0.16, 0.3, -0.06]} r={0.011} mat={MAT.aluDark} radial={8} />
          <Cyl radius={0.014} height={0.03} pos={[-0.165, 0.385, -0.085]} rot={[Math.PI / 2, 0, 0]} radial={10} mat={MAT.steel} />
          {/* fork dust seals, axle clamp bolts, amber side reflectors */}
          {[-1, 1].map((s) => {
            const seal = forkPoint(FRONT_X, F_Y, RAKE, FORK_LEN, 0.62);
            const clamp = forkPoint(FRONT_X, F_Y, RAKE, FORK_LEN, 0.055);
            const refl = forkPoint(FRONT_X, F_Y, RAKE, FORK_LEN, 0.36);
            return (
              <group key={`fk${s}`}>
                <Cyl radius={0.031} height={0.022} pos={[seal[0], seal[1], s * LEG]} rot={[0, 0, deg(RAKE)]} radial={16} mat={MAT.blackAno} />
                <Bolt pos={[clamp[0], clamp[1], s * (LEG + 0.026)]} r={0.008} h={0.012} rot={[Math.PI / 2, 0, 0]} mat={MAT.steel} />
                <RB size={[0.02, 0.046, 0.008]} pos={[refl[0] - 0.012, refl[1], s * (LEG + 0.024)]} radius={0.003} mat={MAT.plasticBlack} />
                <RB size={[0.014, 0.038, 0.014]} pos={[refl[0] - 0.012, refl[1], s * (LEG + 0.032)]} radius={0.005} mat={MAT.lensAmber} />
              </group>
            );
          })}
          {/* shock preload collars + linkage bolts */}
          {[0.8, 0.86].map((t) => (
            <Cyl key={t} radius={0.036} height={0.012} pos={[-0.165 - 0.09 * t, 0.39 + 0.31 * t, 0]} rot={[0, 0, 0.283]} radial={18} mat={MAT.steelDark} />
          ))}
          <Bolt pos={[-0.21, 0.33, -0.088]} r={0.008} h={0.014} rot={[Math.PI / 2, 0, 0]} />
          <Bolt pos={[-0.16, 0.3, -0.078]} r={0.007} h={0.012} rot={[Math.PI / 2, 0, 0]} />
          {/* front axle nuts */}
          {[-1, 1].map((s) => (
            <Cyl key={`fa${s}`} radius={0.012} height={0.016} pos={[FRONT_X, F_Y, s * 0.126]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steel} />
          ))}
          {/* Gabel-Abschlusskappen mit Vorspannungs-Versteller + Bremsleitungsklemme */}
          {[-1, 1].map((s) => {
            const top = forkPoint(FRONT_X, F_Y, RAKE, FORK_LEN, 1.0);
            return (
              <group key={`cap${s}`}>
                <Cyl radius={0.024} height={0.016} pos={[top[0], top[1] + 0.008, s * LEG]} rot={[0, 0, deg(RAKE)]} radial={18} mat={forkAlt ? MAT.gold : MAT.alu} />
                <Cyl radius={0.011} height={0.012} pos={[top[0], top[1] + 0.02, s * LEG]} rot={[0, 0, deg(RAKE)]} radial={14} mat={MAT.blackAno} />
                <Cyl radius={0.007} height={0.006} pos={[top[0], top[1] + 0.027, s * LEG]} rot={[0, 0, deg(RAKE)]} radial={10} mat={s === 1 ? MAT.redAno : MAT.steel} />
              </group>
            );
          })}
          {(() => {
            const clip = forkPoint(FRONT_X, F_Y, RAKE, FORK_LEN, 0.47);
            return (
              <group>
                <RB size={[0.026, 0.018, 0.026]} pos={[clip[0] + 0.012, clip[1], LEG + 0.02]} radius={0.006} mat={MAT.steelDark} />
                <Bolt pos={[clip[0] + 0.014, clip[1], LEG + 0.03]} r={0.0045} h={0.007} rot={[Math.PI / 2, 0, 0]} mat={MAT.steel} />
              </group>
            );
          })()}
          {/* Entlüftungsnippel am vorderen Bremssattel */}
          <Cyl radius={0.0045} height={0.012} pos={[0.588, 0.372, 0.12]} rot={[0, 0, 0.6]} radial={8} mat={MAT.steel} />
        </PickGroup>
      )}

      {/* ---------- swingarm ---------- */}
      <Swingarm
        pivotX={PIVOT[0]}
        pivotY={PIVOT[1]}
        axleX={REAR_X}
        axleY={R_Y}
        armMat={MAT.frameBlack}
        armWidth={0.09}
        armHeight={0.078}
        armThickness={0.036}
        chainSide={-1}
        adjusterMat={MAT.aluBrushed}
      />
      {/* rear axle nut / nut on the sprocket side */}
      <Cyl radius={0.018} height={0.016} pos={[REAR_X, R_Y, 0.133]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steel} />
      <Cyl radius={0.014} height={0.016} pos={[REAR_X, R_Y, -0.124]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steel} />

      {/* ---------- front fender ---------- */}
      {state.fender !== 'removed' && (
        <PickGroup slot="fender" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          <CurvedFender
            cx={FRONT_X}
            cy={F_Y}
            r={F_OUT + 0.012}
            a0={state.fender === 'alt' ? 0.84 : 0.74}
            a1={state.fender === 'alt' ? 1.96 : 2.12}
            width={0.112}
            thickness={0.007}
            crown={0.008}
            mat={isSF ? MAT.frameBlack : paintMain}
          />
          {/* fork-side stays + bolts */}
          {[-1, 1].map((s) => {
            const stayAngle = 2.02;
            const fr = F_OUT + 0.036;
            const fx = FRONT_X + Math.cos(stayAngle) * fr;
            const fy = F_Y + Math.sin(stayAngle) * fr;
            const leg = forkPoint(FRONT_X, F_Y, RAKE, FORK_LEN, 0.29);
            return (
              <group key={s}>
                <Rod a={[leg[0], leg[1], s * (LEG + 0.003)]} b={[fx, fy, s * 0.062]} r={0.008} mat={MAT.steelDark} radial={8} />
                <RB size={[0.02, 0.03, 0.012]} pos={[fx, fy, s * 0.058]} rot={[0, 0, stayAngle]} radius={0.005} mat={MAT.steelDark} />
                <Cyl radius={0.005} height={0.014} pos={[fx, fy, s * 0.065]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steel} />
              </group>
            );
          })}
        </PickGroup>
      )}

      {/* ---------- exhaust ---------- */}
      {state.exhaust !== 'removed' && (
        <PickGroup slot="exhaust" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          <GixxerExhaust mode={state.exhaust} inFairing={!bodyNaked} />
        </PickGroup>
      )}

      {/* ---------- handlebar ---------- */}
      {state.handlebar !== 'removed' && (
        <PickGroup slot="handlebar" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          {bars}
          <CockpitControls clipMode={!(bodyNaked && state.handlebar !== 'alt')} />
        </PickGroup>
      )}

      {/* ---------- bodywork + seat ---------- */}
      <GixxerBodyworkV2
        isSF={isSF}
        state={state}
        liv={liv}
        paintMain={paintMain}
        paintSec={paintSec}
        accentMat={accentMat}
        decorated={decorated}
        pattern={pattern}
        selectedSlot={selectedSlot}
        onSelectSlot={onSelectSlot}
      />
      <GixxerSeat state={state} accentMat={accentMat} isSF={isSF} selectedSlot={selectedSlot} onSelectSlot={onSelectSlot} />

      {/* ---------- front lighting ---------- */}
      <PickGroup slot="lighting" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
        {bodyNaked ? <NakedLamp state={state} /> : <SFLamp state={state} round={state.lighting === 'alt'} />}
      </PickGroup>

      {/* ---------- mirrors ---------- */}
      <MirrorSet variant={bodyNaked ? 'stalk' : 'fairing'} state={state} selectedSlot={selectedSlot} onSelectSlot={onSelectSlot} />

      {/* ---------- tail lights & plate ---------- */}
      <TailLights isSF={isSF} />

      {/* ---------- instrument cluster ---------- */}
      <group>
        <RB size={bodyNaked ? [0.034, 0.064, 0.108] : [0.03, 0.08, 0.135]} pos={bodyNaked ? [0.475, 0.962, 0] : [0.525, 0.972, 0]} rot={[0, 0, bodyNaked ? 0.28 : 0.45]} radius={0.016} mat={MAT.plasticBlack} />
        <RB size={bodyNaked ? [0.007, 0.048, 0.09] : [0.007, 0.06, 0.114]} pos={bodyNaked ? [0.492, 0.967, 0] : [0.541, 0.969, 0]} rot={[0, 0, bodyNaked ? 0.28 : 0.45]} radius={0.006} mat={MAT.display} />
        <RB size={bodyNaked ? [0.003, 0.052, 0.096] : [0.003, 0.064, 0.12]} pos={bodyNaked ? [0.496, 0.968, 0] : [0.545, 0.97, 0]} rot={[0, 0, bodyNaked ? 0.28 : 0.45]} radius={0.002} mat={MAT.glassClear} />
        <RB size={[0.006, 0.008, 0.06]} pos={bodyNaked ? [0.493, 0.997, 0] : [0.545, 1.014, 0]} rot={[0, 0, bodyNaked ? 0.28 : 0.45]} radius={0.003} mat={MAT.ledRed} />
        {[-1, 1].map((s) => (
          <RB key={`btn${s}`} size={[0.01, 0.012, 0.02]} pos={bodyNaked ? [0.48, 0.928, s * 0.03] : [0.53, 0.932, s * 0.035]} rot={[0, 0, bodyNaked ? 0.28 : 0.45]} radius={0.004} mat={s === 1 ? MAT.plasticGrey : MAT.redAno} />
        ))}
        {[-1, 1].map((s) => (
          <Rod key={s} a={bodyNaked ? [0.44, 0.918, s * 0.04] : [0.46, 0.958, s * 0.045]} b={bodyNaked ? [0.468, 0.94, s * 0.035] : [0.505, 0.962, s * 0.035]} r={0.007} mat={MAT.aluDark} radial={8} />
        ))}
        <Tube points={[[0.48, 0.875, 0.02], [0.45, 0.848, 0.06], [0.41, 0.81, 0.075]]} radius={0.004} mat={MAT.hose} segments={12} radial={6} />
      </group>

      {/* ---------- footpegs, stand, hydraulics ---------- */}
      <Footpegs x={-0.14} y={0.345} z={0.15} bracketMat={MAT.alu} pegMat={MAT.steelDark} passenger={{ x: -0.44, y: 0.6 }} />
      {/* footpeg and pillion bracket bolts */}
      {[-1, 1].map((s) => (
        <group key={`fp${s}`}>
          <Bolt pos={[-0.162, 0.405, s * 0.123]} r={0.006} h={0.008} rot={[Math.PI / 2, 0, 0]} />
          <Bolt pos={[-0.115, 0.335, s * 0.123]} r={0.006} h={0.008} rot={[Math.PI / 2, 0, 0]} />
          <Bolt pos={[-0.44, 0.63, s * 0.092]} r={0.006} h={0.008} rot={[Math.PI / 2, 0, 0]} />
        </group>
      ))}
      {/* Seitenständer: eingeklappt entlang der Schwinge */}
      <Rod a={[-0.15, 0.33, -0.102]} b={[-0.4, 0.25, -0.128]} r={0.011} mat={MAT.steelDark} radial={10} />
      <Cyl radius={0.015} height={0.026} pos={[-0.15, 0.33, -0.105]} rot={[Math.PI / 2, 0, 0]} radial={12} mat={MAT.steelDark} />
      <RB size={[0.05, 0.014, 0.03]} pos={[-0.42, 0.248, -0.13]} radius={0.005} mat={MAT.steelDark} />
      <Rod a={[-0.155, 0.34, -0.108]} b={[-0.33, 0.28, -0.124]} r={0.005} mat={MAT.steel} radial={6} />
      {/* rear brake master cylinder + reservoir + hose */}
      <RB size={[0.05, 0.065, 0.042]} pos={[-0.2, 0.375, 0.112]} radius={0.01} mat={MAT.aluDark} />
      <RB size={[0.034, 0.048, 0.03]} pos={[-0.178, 0.432, 0.114]} radius={0.008} mat={MAT.plasticMatte} />
      <Cyl radius={0.013} height={0.008} pos={[-0.178, 0.46, 0.114]} radial={12} mat={MAT.blackAno} />
      <Tube points={[[-0.178, 0.412, 0.116], [-0.186, 0.4, 0.114], [-0.196, 0.398, 0.113]]} radius={0.004} mat={MAT.hose} segments={8} radial={6} />
      <Tube points={[[-0.19, 0.4, 0.115], [-0.32, 0.405, 0.14], [-0.47, 0.375, 0.145], [-0.6, 0.355, 0.14]]} radius={0.0045} mat={MAT.hose} segments={26} radial={8} />
      {/* front brake hose */}
      <Tube points={[[0.33, 0.95, 0.12], [0.41, 0.86, 0.128], [0.46, 0.68, 0.125], [0.52, 0.47, 0.12], [0.575, 0.385, 0.118]]} radius={0.0045} mat={MAT.hose} segments={30} radial={8} />
      {/* throttle + clutch cables */}
      <Tube points={[[0.33, 0.95, 0.05], [0.3, 0.86, 0.03], [0.2, 0.7, 0.0], [0.08, 0.63, 0.02]]} radius={0.0038} mat={MAT.hose} segments={22} radial={6} />
      <Tube points={[[0.31, 0.93, -0.11], [0.26, 0.78, -0.06], [0.16, 0.62, -0.08], [0.09, 0.55, -0.08]]} radius={0.0038} mat={MAT.hose} segments={22} radial={6} />
      {/* Hupe hinter dem Lenkkopf, Ölkühler-Halterungen, Zündschloss mit Schlüssel */}
      <group>
        <Cyl radius={0.03} height={0.026} pos={[0.452, 0.628, 0.078]} rot={[Math.PI / 2, 0, 0]} radial={20} mat={MAT.plasticBlack} />
        <Cyl radius={0.02} height={0.01} pos={[0.452, 0.628, 0.094]} rot={[Math.PI / 2, 0, 0]} radial={16} mat={MAT.steelDark} />
        <RB size={[0.03, 0.022, 0.03]} pos={[0.452, 0.66, 0.06]} radius={0.006} mat={MAT.steelDark} />
        <Tube points={[[0.45, 0.642, 0.07], [0.42, 0.7, 0.078], [0.36, 0.78, 0.085], [0.3, 0.83, 0.075]]} radius={0.003} mat={MAT.hose} segments={16} radial={6} />
        {[-1, 1].map((s) => (
          <group key={`orb${s}`}>
            <Rod a={[0.4, 0.58, s * 0.09]} b={[0.41, 0.66, s * 0.076]} r={0.006} mat={MAT.steelDark} radial={8} />
            <Bolt pos={[0.405, 0.6, s * 0.09]} r={0.005} h={0.008} rot={[Math.PI / 2, 0, 0]} mat={MAT.steel} />
          </group>
        ))}
        {(() => {
          const kx = bodyNaked ? 0.468 : 0.402;
          const ky = bodyNaked ? 0.916 : 0.934;
          const kz = bodyNaked ? 0.058 : 0.048;
          return (
            <>
              <RB size={[0.042, 0.016, 0.056]} pos={[kx, ky, kz]} rot={[0, 0, 0.25]} radius={0.006} mat={MAT.plasticBlack} />
              <Cyl radius={0.011} height={0.01} pos={[kx + 0.004, ky + 0.009, kz + 0.004]} rot={[0, 0, 0.25]} radial={12} mat={MAT.steelDark} />
              <Rod a={[kx + 0.004, ky + 0.009, kz + 0.004]} b={[kx + 0.034, ky - 0.004, kz + 0.024]} r={0.003} mat={MAT.steel} radial={6} />
              <Ring radius={0.016} tube={0.0022} pos={[kx + 0.024, ky, kz + 0.018]} rot={[0.9, 0.3, 0.3]} radial={6} tubular={20} mat={MAT.steel} />
              <RB size={[0.036, 0.012, 0.024]} pos={[kx + 0.044, ky - 0.014, kz + 0.03]} rot={[0, 0.45, 0.2]} radius={0.004} mat={MAT.rubber} />
            </>
          );
        })()}
      </group>
      {/* battery box / airbox hint under seat */}
      <RB size={[0.24, 0.09, 0.15]} pos={[-0.2, 0.7, 0]} radius={0.025} mat={MAT.plasticMatte} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Registry                                                            */
/* ------------------------------------------------------------------ */

export const GIXXER_MODELS: Record<string, KitEntry> = {
  'suzuki-gixxer-250': { Component: Gixxer250, meta: META_NAKED },
  'suzuki-gixxer-sf-250': { Component: Gixxer250, meta: META_SF },
};

