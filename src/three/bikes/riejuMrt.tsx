import { useMemo } from 'react';
import * as THREE from 'three';
import type { ExhaustMode, KitEntry, KitProps, KitState, Vec3 } from './types';
import { liveryFor } from './types';
import { MAT, anodized, metal, paint } from './materials';
import { Cyl, Extrude, PickGroup, RB, Rod, Spring, TextDecal, Tube, deg, polygon, smoothShape } from './primitives';
import { GraphicDecal } from './graphics';
import type { Mat } from './primitives';
import { BrakeDisc, Caliper, Sprocket, Tyre, Wheel, rimRadius, tyreRadius, type BrakeSpec, type CastDesign, type TyreKind } from './wheels';
import { Bars, ChainDrive, Footpegs, FrontFork, Indicator, Monoshock, Swingarm, forkPoint } from './chassis';

/* ------------------------------------------------------------------ */
/* Dimensions (metres, 1:1)                                            */
/* ------------------------------------------------------------------ */

const F_RIM = rimRadius(17);
const R_RIM = rimRadius(17);
const F_OUT = tyreRadius(17, 100, 80);
const R_OUT = tyreRadius(17, 130, 70);
const FRONT_Y = F_OUT;
const REAR_Y = R_OUT;
const RAKE = 26.5;
const CHAIN_Z = -0.108;

/* shared detail materials (stitched seams, small rubber/label parts) */
const SEAM_MAT = paint('#3b4249', { metal: 0.08, rough: 0.56 });
const SEAM_DARK = paint('#262b31', { metal: 0.05, rough: 0.66 });
/** Deep black vinyl for the slim saddle: keeps the studio highlight from washing the top grey. */
const SEAT_MAT = new THREE.MeshPhysicalMaterial({
  color: '#0e1013',
  metalness: 0,
  roughness: 0.76,
  sheen: 0.28,
  sheenColor: new THREE.Color('#2f343a'),
  sheenRoughness: 0.62,
  envMapIntensity: 0.5,
});

/* ------------------------------------------------------------------ */
/* Variants                                                            */
/* ------------------------------------------------------------------ */

interface Variant {
  family: string;
  primary: string;
  secondary: string;
  accent: string;
  swashColor: string;
  stripeColor: string;
  iridescent?: boolean;
  matte?: boolean;
  wheelbase: number;
  forkUsd: boolean;
  forkUpper: Mat;
  forkLower: Mat;
  forkClamp: Mat;
  forkCap: Mat;
  forkKind: 'gold' | 'red' | 'black' | 'silver';
  wheelStyle: 'spoke' | 'cast';
  rimColor: string;
  spokeColor: string;
  hubColor: string;
  rimStripe?: string;
  frontDisc: number;
  rearDisc: number;
  wave: boolean;
  radial: boolean;
  caliper: Mat;
  silencer: 'steel' | 'alu' | 'red' | 'black';
  mask: 'sharp' | 'classic';
  /** colour of the lower fork guards */
  guard: 'body' | 'black' | 'red' | 'irid';
  /** outline colour for the big RIEJU wordmark (optional) */
  logoStroke?: string;
  /** offset drop-shadow colour behind the big wordmark */
  logoShadow?: string;
  /** ring colour of the round 50 badge (defaults to textColor) */
  badgeRing?: string;
  /** extra tail side panel title (e.g. TROPHY) */
  tailTitle?: string;
  /** colour of the small model line under the wordmark */
  subColor?: string;
  /** text colour on the front mask */
  maskText: string;
  handguards: boolean;
  handguardsWhite?: boolean;
  alloySwingarm: boolean;
  reservoir: boolean;
  springMat: Mat;
  seatY: number;
  forkLen: number;
  blinkersClear?: boolean;
  engineAccent?: string;
  chainGold?: boolean;
  barBlack?: boolean;
  decalSub: string;
  sideLabel: string;
  textColor: string;
  anchors: Record<string, Vec3>;
}

const VARIANTS: Record<string, Variant> = {
  'rieju-mrt-50-sm-trophy-mirage': {
    family: 'Rieju MRT 50 SM Trophy Mirage',
    primary: '#0b0c10', secondary: '#7a3cff', accent: '#24c8d8', swashColor: '#7a3cff', stripeColor: '#24c8d8', iridescent: true,
    guard: 'irid', subColor: '#5fd8ff', maskText: '#e8f3ff',
    wheelbase: 1.38,
    forkUsd: true, forkUpper: MAT.blackAno, forkLower: MAT.blackAno, forkClamp: MAT.alu, forkCap: MAT.aluDark, forkKind: 'black',
    wheelStyle: 'spoke', rimColor: '#101216', spokeColor: '#c7ccd1', hubColor: '#131519', rimStripe: '#7a3cff',
    frontDisc: 0.15, rearDisc: 0.10, wave: true, radial: false, caliper: MAT.caliperSilver,
    silencer: 'black', mask: 'sharp', handguards: true, alloySwingarm: false, reservoir: false, springMat: MAT.springYellow,
    seatY: 0.87, forkLen: 0.72, decalSub: 'TROPHY', sideLabel: 'MRT', textColor: '#eef2ff', barBlack: true,
    anchors: { exhaust: [-0.56, 0.68, 0.17], wheels: [0.69, 0.3, 0], seat: [-0.25, 0.9, 0], bodywork: [0.22, 0.72, 0.1], lighting: [0.5, 0.88, 0], handlebar: [0.36, 1.0, 0], suspension: [0.5, 0.66, 0.09], fender: [0.82, 0.76, 0], drivetrain: [-0.38, 0.36, -0.11], brakes: [0.57, 0.36, 0.11], mirrors: [0.36, 1.1, 0.31] },
  },
  'rieju-mrt-50-sm-trophy': {
    family: 'Rieju MRT 50 SM Trophy',
    primary: '#f2f2f2', secondary: '#14171b', accent: '#c81f26', swashColor: '#c81f26', stripeColor: '#14171b',
    guard: 'red', logoStroke: '#14171b', logoShadow: '#8b9299', tailTitle: 'TROPHY', subColor: '#14171b', maskText: '#14171b',
    wheelbase: 1.38,
    forkUsd: true, forkUpper: MAT.redAno, forkLower: MAT.redAno, forkClamp: MAT.alu, forkCap: MAT.redAno, forkKind: 'red',
    wheelStyle: 'spoke', rimColor: '#c81f26', spokeColor: '#d5d9dc', hubColor: '#c81f26',
    frontDisc: 0.15, rearDisc: 0.10, wave: true, radial: false, caliper: MAT.caliperRed,
    silencer: 'red', mask: 'sharp', handguards: true, handguardsWhite: true, alloySwingarm: false, reservoir: false, springMat: MAT.springYellow,
    seatY: 0.87, forkLen: 0.72, engineAccent: '#c81f26', chainGold: true, decalSub: 'MRT 50 SM', sideLabel: 'MRT', textColor: '#c81f26',
    anchors: { exhaust: [-0.56, 0.68, 0.17], wheels: [0.69, 0.3, 0], seat: [-0.25, 0.9, 0], bodywork: [0.22, 0.72, 0.1], lighting: [0.5, 0.88, 0], handlebar: [0.36, 1.0, 0], suspension: [0.5, 0.66, 0.09], fender: [0.82, 0.76, 0], drivetrain: [-0.38, 0.36, -0.11], brakes: [0.57, 0.36, 0.11], mirrors: [0.36, 1.1, 0.31] },
  },
  'rieju-mrt-50-sm-pro': {
    family: 'Rieju MRT 50 SM Pro',
    primary: '#0c0d10', secondary: '#6f7c88', accent: '#eef1f4', swashColor: '#6f7c88', stripeColor: '#eef1f4',
    guard: 'black', logoStroke: '#07090b', logoShadow: '#3a4859', badgeRing: '#c8201f', subColor: '#b6c3d1', maskText: '#dfe7ee',
    wheelbase: 1.405,
    forkUsd: true, forkUpper: MAT.gold, forkLower: MAT.blackAno, forkClamp: MAT.aluBlack, forkCap: MAT.gold, forkKind: 'gold',
    wheelStyle: 'cast', rimColor: '#0e1013', spokeColor: '#242a31', hubColor: '#15181c', rimStripe: '#c8201f',
    frontDisc: 0.15, rearDisc: 0.10, wave: true, radial: true, caliper: MAT.caliperSilver,
    silencer: 'alu', mask: 'sharp', handguards: true, alloySwingarm: true, reservoir: true, springMat: anodized('#d08a24', 0.34),
    seatY: 0.87, forkLen: 0.72, decalSub: 'MRT 50 SM PRO', sideLabel: 'MRT', textColor: '#a3b6ca', barBlack: true,
    anchors: { exhaust: [-0.56, 0.68, 0.17], wheels: [0.7025, 0.3, 0], seat: [-0.25, 0.9, 0], bodywork: [0.22, 0.72, 0.1], lighting: [0.5, 0.88, 0], handlebar: [0.36, 1.0, 0], suspension: [0.5, 0.66, 0.09], fender: [0.82, 0.76, 0], drivetrain: [-0.38, 0.36, -0.11], brakes: [0.57, 0.36, 0.11], mirrors: [0.36, 1.1, 0.31] },
  },
  'rieju-mrt-50-sm-low': {
    family: 'Rieju MRT 50 SM LOW',
    primary: '#f2f2f2', secondary: '#14171b', accent: '#c81f26', swashColor: '#c81f26', stripeColor: '#14171b',
    guard: 'body', logoStroke: '#5f656b', logoShadow: '#989ea3', subColor: '#5c6268', maskText: '#14171b',
    wheelbase: 1.38,
    forkUsd: false, forkUpper: metal('#d9dde0', 0.16), forkLower: metal('#b4babf', 0.34), forkClamp: MAT.aluDark, forkCap: MAT.steelDark, forkKind: 'silver',
    wheelStyle: 'cast', rimColor: '#0e1013', spokeColor: '#272d34', hubColor: '#15181c', rimStripe: '#c81f26',
    frontDisc: 0.13, rearDisc: 0.10, wave: false, radial: false, caliper: MAT.caliperSilver,
    silencer: 'steel', mask: 'sharp', handguards: false, alloySwingarm: false, reservoir: false, springMat: MAT.springBlack,
    seatY: 0.81, forkLen: 0.675, decalSub: 'MRT 50 SM', sideLabel: 'MRT', textColor: '#c81f26',
    anchors: { exhaust: [-0.56, 0.62, 0.17], wheels: [0.69, 0.3, 0], seat: [-0.25, 0.84, 0], bodywork: [0.22, 0.68, 0.1], lighting: [0.5, 0.83, 0], handlebar: [0.35, 0.94, 0], suspension: [0.5, 0.6, 0.09], fender: [0.82, 0.72, 0], drivetrain: [-0.38, 0.36, -0.11], brakes: [0.57, 0.36, 0.11], mirrors: [0.35, 1.03, 0.31] },
  },
  'rieju-mrt-50-sm-matt-grey': {
    family: 'Rieju MRT 50 SM Matt Grey',
    primary: '#b4b9bd', secondary: '#171a1e', accent: '#f2610c', swashColor: '#f2610c', stripeColor: '#171a1e', matte: true,
    guard: 'body', logoStroke: '#14171a', logoShadow: '#7c8287', subColor: '#14171a', maskText: '#14171b',
    wheelbase: 1.38,
    forkUsd: false, forkUpper: metal('#d9dde0', 0.16), forkLower: metal('#b4babf', 0.34), forkClamp: MAT.aluDark, forkCap: MAT.steelDark, forkKind: 'silver',
    wheelStyle: 'spoke', rimColor: '#111316', spokeColor: '#cbd0d4', hubColor: '#111316', rimStripe: '#f2610c',
    frontDisc: 0.13, rearDisc: 0.10, wave: false, radial: false, caliper: MAT.caliperSilver,
    silencer: 'steel', mask: 'sharp', handguards: false, alloySwingarm: false, reservoir: false, springMat: MAT.springBlack,
    seatY: 0.87, forkLen: 0.72, blinkersClear: true, decalSub: 'MRT 50 SM', sideLabel: 'MRT', textColor: '#f2610c',
    anchors: { exhaust: [-0.56, 0.67, 0.17], wheels: [0.69, 0.3, 0], seat: [-0.25, 0.9, 0], bodywork: [0.22, 0.72, 0.1], lighting: [0.5, 0.88, 0], handlebar: [0.36, 1.0, 0], suspension: [0.5, 0.66, 0.09], fender: [0.82, 0.76, 0], drivetrain: [-0.38, 0.36, -0.11], brakes: [0.57, 0.36, 0.11], mirrors: [0.36, 1.1, 0.31] },
  },
};

export const RIEJU_MODELS: Record<string, KitEntry> = Object.fromEntries(
  Object.entries(VARIANTS).map(([slug, v]) => [
    slug,
    {
      Component: RiejuMrt50,
      meta: {
        family: v.family,
        livery: { primary: v.primary, secondary: v.secondary, accent: v.accent },
        anchors: v.anchors,
        tagline: 'Rieju MRT 50 SM – 50 cm³ Zweitakt-Supermoto',
      },
    },
  ]),
);

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

/** Small hex bolt head used across the kit (radial 6 keeps draw cost low). */
function Bolt({ pos, rot = [0, 0, 0], r = 0.0055, h = 0.01, mat = MAT.steel }: { pos: Vec3; rot?: Vec3; r?: number; h?: number; mat?: Mat }) {
  return <Cyl radius={r} height={h} pos={pos} rot={rot} radial={6} mat={mat} />;
}

/** Euler rotation for a decal/panel on the left (side=-1) or right (side=+1) of the bike. */
function sideRot(side: number, tilt = 0): Vec3 {
  return side < 0 ? [0, Math.PI, -tilt] : [0, 0, tilt];
}

/** One cross-section station of a lofted solid (metres). x = station along the length, y = centre height, h/w = half height/width. */
interface LoftStation {
  x: number;
  y: number;
  h: number;
  w: number;
  /** droop of the cross-section edges (forms an arch over the tyre or a crowned tank). */
  camber?: number;
}

/**
 * Smooth lofted solid from superellipse cross-sections along X. Used for the slim
 * supermoto tank, saddle, front fender and tail: rounded, tapered, no box look.
 * Stations must be sorted by ascending x (rear to front).
 */
function Loft({
  stations,
  mat,
  seg = 18,
  power = 2.5,
  z = 0,
}: {
  stations: LoftStation[];
  mat: Mat;
  seg?: number;
  power?: number;
  z?: number;
}) {
  const key = JSON.stringify([stations, seg, power]);
  const geo = useMemo(() => {
    const S = stations.length;
    const positions: number[] = [];
    const indices: number[] = [];
    const exp = 2 / power;
    for (let i = 0; i < S; i++) {
      const st = stations[i];
      for (let j = 0; j < seg; j++) {
        const t = (j / seg) * Math.PI * 2;
        const c = Math.cos(t);
        const s = Math.sin(t);
        const dz = st.w * Math.sign(c) * Math.pow(Math.abs(c), exp);
        const dy = st.h * Math.sign(s) * Math.pow(Math.abs(s), exp);
        const cam = (st.camber ?? 0) * Math.pow(st.w > 0.0001 ? Math.abs(dz) / st.w : 0, 2);
        positions.push(st.x, st.y + dy - cam, dz);
      }
    }
    for (let i = 0; i < S - 1; i++) {
      for (let j = 0; j < seg; j++) {
        const a = i * seg + j;
        const b = i * seg + ((j + 1) % seg);
        const c = (i + 1) * seg + j;
        const d = (i + 1) * seg + ((j + 1) % seg);
        indices.push(a, c, b, b, c, d);
      }
    }
    const cap = (i: number, flip: boolean) => {
      const st = stations[i];
      const idx = positions.length / 3;
      positions.push(st.x, st.y, 0);
      for (let j = 0; j < seg; j++) {
        const a = i * seg + j;
        const b = i * seg + ((j + 1) % seg);
        if (flip) indices.push(idx, b, a);
        else indices.push(idx, a, b);
      }
    };
    cap(0, false);
    cap(S - 1, true);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, seg, power]);
  return <mesh geometry={geo} material={mat} position={[0, 0, z]} castShadow receiveShadow />;
}

/** 8-arm Y-spoke cast wheel face (16 rim joints) as used by the MRT 50 SM Pro and the Basis/LOW. */
function CastEightFace({
  rimR,
  rimWidth,
  mat,
  machinedMat,
}: {
  rimR: number;
  rimWidth: number;
  mat: Mat;
  machinedMat: Mat;
}) {
  const depth = Math.max(0.022, rimWidth * 0.46);
  const rOut = rimR - 0.011;
  const rSplit = rimR * 0.58;
  const items = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const r0 = 0.044;
    const rm = (r0 + rSplit) / 2;
    items.push(
      <RB key={`y-stem-${i}`} size={[rSplit - r0 + 0.012, 0.021, depth]} pos={[Math.cos(a) * rm, Math.sin(a) * rm, 0]} rot={[0, 0, a]} radius={0.006} smoothness={2} mat={mat} />,
    );
    for (const s of [-1, 1]) {
      const a2 = a + s * 0.165;
      const rs = rSplit - 0.014;
      const rm2 = (rs + rOut) / 2;
      items.push(
        <RB key={`y-arm-${i}-${s}`} size={[rOut - rs, 0.013, depth * 0.88]} pos={[Math.cos(a2) * rm2, Math.sin(a2) * rm2, 0]} rot={[0, 0, a2]} radius={0.0045} smoothness={2} mat={mat} />,
      );
      items.push(
        <RB
          key={`y-edge-${i}-${s}`}
          size={[rOut - rs - 0.045, 0.0032, 0.004]}
          pos={[Math.cos(a2) * (rm2 + 0.022) - Math.sin(a2) * 0.004, Math.sin(a2) * (rm2 + 0.022) + Math.cos(a2) * 0.004, depth / 2 + 0.0008]}
          rot={[0, 0, a2]}
          radius={0.001}
          mat={machinedMat}
        />,
      );
    }
  }
  return (
    <group>
      {items}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[0.05, 0.05, depth * 1.2, 28]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, 0, s * depth * 0.62]} rotation={[Math.PI / 2, 0, 0]} material={machinedMat} castShadow>
          <cylinderGeometry args={[0.027, 0.027, 0.012, 20]} />
        </mesh>
      ))}
    </group>
  );
}

/** Complete cast wheel with the Rieju 8-Y spoke face, 17 inch rim and tyre. */
function CastWheel({
  x,
  y,
  outerR,
  rimR,
  width,
  rimWidth,
  hubWidth,
  rimMat,
  spokeMat,
  machinedMat = MAT.aluPolished,
  tyre = null,
  tyreKind = 'street',
}: {
  x: number;
  y: number;
  outerR: number;
  rimR: number;
  width: number;
  rimWidth: number;
  hubWidth: number;
  rimMat: Mat;
  spokeMat: Mat;
  machinedMat?: Mat;
  tyre?: TyreKind | null;
  tyreKind?: TyreKind;
}) {
  return (
    <group position={[x, y, 0]}>
      {tyre && <Tyre x={0} y={0} z={0} outerR={outerR} rimR={rimR} width={width} kind={tyreKind} />}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={rimMat} castShadow receiveShadow>
        <cylinderGeometry args={[rimR - 0.008, rimR - 0.008, rimWidth * 0.84, 48, 1, true]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, 0, s * rimWidth * 0.42]} material={rimMat} castShadow>
          <torusGeometry args={[rimR - 0.009, 0.008, 10, 56]} />
        </mesh>
      ))}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={MAT.aluDark}>
        <cylinderGeometry args={[rimR - 0.018, rimR - 0.018, rimWidth * 0.78, 40, 1, true]} />
      </mesh>
      <CastEightFace rimR={rimR} rimWidth={rimWidth} mat={spokeMat} machinedMat={machinedMat} />
      <Rod a={[0, 0, -hubWidth / 2 - 0.045]} b={[0, 0, hubWidth / 2 + 0.045]} r={0.011} mat={MAT.steel} radial={12} />
      {[-1, 1].map((s) => (
        <mesh key={`nut${s}`} position={[0, 0, s * (hubWidth / 2 + 0.03)]} rotation={[Math.PI / 2, 0, 0]} material={MAT.alu}>
          <cylinderGeometry args={[0.019, 0.019, 0.014, 6]} />
        </mesh>
      ))}
    </group>
  );
}

/** Thin coloured rim stripe on both rim lips (as on the Rieju MRT cast and spoked wheels). */
function RimStripe({ x, y, rimR, rimWidth, color }: { x: number; y: number; rimR: number; rimWidth: number; color: string }) {
  const mat = useMemo(() => paint(color, { metal: 0.15, rough: 0.35 }), [color]);
  return (
    <group position={[x, y, 0]}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, 0, s * rimWidth * 0.445]} material={mat}>
          <torusGeometry args={[rimR - 0.013, 0.0038, 6, 64]} />
        </mesh>
      ))}
    </group>
  );
}

/** Brake disc + caliper set for one wheel (separately pickable from the wheel). */
function BrakeSet({ x, y, hubWidth, spec }: { x: number; y: number; hubWidth: number; spec: BrakeSpec }) {
  const sign = (spec.side ?? 'right') === 'left' ? -1 : 1;
  const dz = sign * (hubWidth / 2 + 0.024);
  const r = spec.radius;
  return (
    <>
      <BrakeDisc x={x} y={y} z={dz} radius={r} wave={spec.wave} thickness={spec.thickness} carrierMat={spec.carrier ?? MAT.blackAno} rotorMat={MAT.rotor} />
      {!spec.hideCaliper && (
        <Caliper x={x} y={y} z={dz + sign * 0.04} radius={r} angleDeg={spec.caliperAngle ?? 150} mat={spec.caliper ?? MAT.caliperGold} radial={spec.radial} />
      )}
    </>
  );
}

/** Tapered aluminium/steel silencer along the axis a -> b with a curved black heat shield on its outer (+Z) side. */
function Silencer({
  a,
  b,
  mat,
  capMat = MAT.blackAno,
  shieldMat = MAT.heatShieldDark,
  collarMat,
  rMax = 0.058,
  inletR = 0.022,
  outletR = 0.024,
  shield = true,
  sleeveMat,
}: {
  a: Vec3;
  b: Vec3;
  mat: Mat;
  capMat?: Mat;
  shieldMat?: Mat;
  /** coloured clamp collar near the inlet */
  collarMat?: Mat;
  rMax?: number;
  inletR?: number;
  outletR?: number;
  shield?: boolean;
  /** bare aluminium inlet sleeve wrapped round the front of the can (stock bikes on the photos) */
  sleeveMat?: Mat;
}) {
  const { mid, quat, len } = useMemo(() => {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const dir = end.clone().sub(start);
    const length = dir.length() || 0.001;
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return { mid: start.clone().add(end).multiplyScalar(0.5), quat: q, len: length };
  }, [a[0], a[1], a[2], b[0], b[1], b[2]]);
  const bodyProfile: [number, number][] = [
    [inletR, -len / 2],
    [inletR * 1.35, -len / 2 + 0.024],
    [rMax * 0.86, -len / 2 + 0.055],
    [rMax, -len / 2 + 0.085],
    [rMax, len / 2 - 0.08],
    [rMax * 0.95, len / 2 - 0.04],
    [rMax * 0.72, len / 2 - 0.012],
    [outletR * 1.4, len / 2],
    [outletR, len / 2 + 0.012],
  ];
  const bodyGeo = useMemo(() => {
    const g = new THREE.LatheGeometry(bodyProfile.map(([r, y]) => new THREE.Vector2(Math.max(0.0005, r), y)), 32);
    g.computeVertexNormals();
    return g;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [len, rMax, inletR, outletR]);
  return (
    <group position={mid.toArray()} quaternion={quat}>
      <mesh geometry={bodyGeo} material={mat} castShadow receiveShadow />
      <Cyl radius={inletR * 1.12} height={0.028} pos={[0, -len / 2 - 0.006, 0]} radial={16} mat={capMat} />
      {sleeveMat && (
        <>
          <Cyl radius={rMax * 0.99} height={len * 0.2} pos={[0, -len / 2 + len * 0.105, 0]} radial={26} mat={sleeveMat} />
          <mesh position={[0, -len / 2 + len * 0.205, 0]} rotation={[Math.PI / 2, 0, 0]} material={MAT.steelDark}>
            <torusGeometry args={[rMax * 0.995, 0.0034, 6, 26]} />
          </mesh>
        </>
      )}
      {collarMat && (
        <Cyl radius={rMax * 0.93} height={0.024} pos={[0, -len / 2 + 0.068, 0]} radial={26} mat={collarMat} />
      )}
      <Cyl radius={outletR * 1.02} height={0.05} pos={[0, len / 2 - 0.008, 0]} radial={18} mat={MAT.steelDark} />
      <Cyl radius={outletR * 0.76} height={0.014} pos={[0, len / 2 + 0.018, 0]} radial={14} mat={MAT.steel} />
      <Cyl radius={outletR + 0.008} height={0.034} pos={[0, len / 2 - 0.03, 0]} radial={20} mat={capMat} />
      {/* clamp bands */}
      {[-len * 0.3, len * 0.26].map((t) => (
        <mesh key={t} position={[0, t, 0]} rotation={[Math.PI / 2, 0, 0]} material={MAT.steelDark} castShadow>
          <torusGeometry args={[rMax + 0.002, 0.0042, 6, 32]} />
        </mesh>
      ))}
      {shield && (
        <>
          {/* curved heat shield hugging the outer (+Z) half of the can */}
          <mesh position={[0, len * 0.02, 0]} material={shieldMat} castShadow receiveShadow>
            <cylinderGeometry args={[rMax + 0.007, rMax + 0.007, len * 0.72, 24, 1, true, -0.95, 1.9]} />
          </mesh>
          {/* shield end rims */}
          {[-0.335, 0.375].map((t) => (
            <mesh key={t} position={[0, len * t, 0]} rotation={[Math.PI / 2, 0, 0]} material={MAT.plasticBlack} castShadow>
              <torusGeometry args={[rMax + 0.008, 0.0045, 6, 30]} />
            </mesh>
          ))}
          {/* two vent slots stamped into the shield + mounting bolts */}
          {[-0.03, 0.2].map((t) => (
            <RB key={t} size={[0.052, 0.036, 0.006]} pos={[0, len * t, rMax + 0.011]} radius={0.008} mat={MAT.plasticBlack} />
          ))}
          {[-0.19, 0.29].map((t) => (
            <Cyl key={t} radius={0.0055} height={0.01} pos={[0, len * t, rMax + 0.012]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steel} />
          ))}
        </>
      )}
      {/* inlet clamp + spring hook */}
      <mesh position={[0, -len / 2 + 0.038, 0]} rotation={[Math.PI / 2, 0, 0]} material={MAT.steel} castShadow>
        <torusGeometry args={[rMax * 0.86, 0.0038, 6, 24]} />
      </mesh>
      <Cyl radius={0.005} height={0.01} pos={[rMax * 0.86 + 0.004, -len / 2 + 0.038, 0]} radial={6} mat={MAT.steelDark} />
      {/* cap screws around the outlet end cap */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const ang = (i / 6) * Math.PI * 2 + 0.3;
        return <Cyl key={i} radius={0.0038} height={0.012} pos={[Math.cos(ang) * rMax * 0.74, len / 2 - 0.052, Math.sin(ang) * rMax * 0.74]} radial={6} mat={MAT.steel} />;
      })}
      {/* rivets around the inlet cone + small heat-shield fasteners */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const ang = (i / 6) * Math.PI * 2 + 0.15;
        return <RB key={`in${i}`} size={[0.006, 0.006, 0.006]} pos={[Math.cos(ang) * inletR * 1.38, -len / 2 + 0.024, Math.sin(ang) * inletR * 1.38]} radius={0.002} mat={MAT.steel} />;
      })}
      {shield &&
        [-0.13, 0.3].map((t) => (
          <Cyl key={`sh${t}`} radius={0.003} height={0.01} pos={[0.031, len * t, 0.0507]} rot={[Math.PI / 2, 0.55, 0]} radial={6} mat={MAT.steelDark} />
        ))}
      {/* embossed RIEJU lettering on the outer heat shield, between the vent slots */}
      {shield && (
        <TextDecal text="RIEJU" width={0.06} height={0.022} pos={[0, len * 0.085, rMax + 0.0088]} rot={[0, 0, -Math.PI / 2]} color="#c9ced3" opacity={0.9} font="display" italic />
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Front mask / headlight                                              */
/* ------------------------------------------------------------------ */

function RiejuMask({
  x,
  y,
  style,
  blinkersClear,
  selectedSlot,
  onSelectSlot,
  bodyMat,
  accentMat,
  sailMat,
  labelColor = '#f4f7fa',
  subLabel,
}: {
  x: number;
  y: number;
  style: 'sharp' | 'classic';
  blinkersClear?: boolean;
  selectedSlot?: string | null;
  onSelectSlot?: (slot: string) => void;
  bodyMat: Mat;
  accentMat: Mat;
  sailMat?: Mat;
  labelColor?: string;
  subLabel?: string;
}) {
  const sharp = style === 'sharp';
  /* slim vertical shield as on the photos: narrow, tall, pointed at the bottom */
  const shape = useMemo(
    () =>
      sharp
        ? polygon([[0, 0.134], [0.036, 0.12], [0.066, 0.074], [0.074, 0.012], [0.066, -0.048], [0.048, -0.094], [0.02, -0.128], [-0.02, -0.128], [-0.048, -0.094], [-0.066, -0.048], [-0.074, 0.012], [-0.066, 0.074], [-0.036, 0.12]])
        : smoothShape([[-0.052, 0.062], [-0.022, 0.084], [0.022, 0.084], [0.052, 0.062], [0.064, 0.022], [0.058, -0.028], [0.034, -0.07], [0, -0.086], [-0.034, -0.07], [-0.058, -0.028], [-0.064, 0.022]]),
    [sharp],
  );
  const sailShape = useMemo(
    () => polygon([[-0.05, 0.104], [-0.03, 0.13], [0, 0.15], [0.03, 0.13], [0.05, 0.104], [0.036, 0.09], [0, 0.118], [-0.036, 0.09]]),
    [],
  );
  const classicPeak = useMemo(
    () => smoothShape([[-0.034, 0.072], [0, 0.098], [0.034, 0.072], [0.026, 0.058], [0, 0.076], [-0.026, 0.058]]),
    [],
  );
  /* compact vertical headlight lens + black bezel outlines (photo: small clear lamp low on the shield) */
  const lampShape = useMemo(
    () => polygon([[-0.02, 0.018], [0.014, 0.028], [0.028, 0.004], [0.024, -0.048], [0.008, -0.082], [-0.014, -0.086], [-0.028, -0.05], [-0.03, -0.008]]),
    [],
  );
  const bezelShape = useMemo(
    () => polygon([[-0.028, 0.026], [0.02, 0.038], [0.036, 0.008], [0.032, -0.056], [0.012, -0.094], [-0.02, -0.098], [-0.036, -0.058], [-0.038, -0.01]]),
    [],
  );
  /* slim accent bands along the shield edges */
  const slashShape = useMemo(() => polygon([[-0.058, 0.04], [-0.048, 0.05], [-0.044, -0.03], [-0.055, -0.05]]), []);
  const slashShapeB = useMemo(() => polygon([[0.058, 0.04], [0.048, 0.05], [0.044, -0.03], [0.055, -0.05]]), []);
  return (
    <PickGroup slot="lighting" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
      {/* mask is raked back with the fork axis and faces +X */}
      <group position={[x, y, 0]} rotation={[0, 0, deg(sharp ? 22 : 19)]}>
        <group rotation={[0, Math.PI / 2, 0]}>
          <Extrude shape={shape} depth={sharp ? 0.072 : 0.08} bevel={sharp ? 0.01 : 0.02} bevelSeg={sharp ? 3 : 5} mat={bodyMat} />
          {sharp ? (
            <>
              {/* slim peaked flyscreen visor on top of the mask */}
              <Extrude shape={sailShape} depth={0.018} bevel={0.004} bevelSeg={2} mat={sailMat ?? bodyMat} pos={[0, 0.004, 0.024]} />
              {/* slim accent bands on the shield edges */}
              <Extrude shape={slashShape} depth={0.004} bevel={0} mat={accentMat} pos={[0, 0, 0.0375]} />
              <Extrude shape={slashShapeB} depth={0.004} bevel={0} mat={accentMat} pos={[0, 0, 0.0375]} />
              {/* vertical RIEJU lettering along the lamp, as on the photos */}
              <TextDecal text="RIEJU" width={0.082} height={0.014} pos={[-0.0355, 0.046, 0.038]} rot={[0, 0, Math.PI / 2]} color={labelColor} font="display" italic />
              {subLabel && <TextDecal text={subLabel} width={0.036} height={0.006} pos={[0.024, -0.106, 0.038]} color={labelColor} opacity={0.9} font="sans" weight={800} italic={false} />}
              {/* compact vertical headlight: black bezel, chrome reflector, clear lens and bulb */}
              <Extrude shape={bezelShape} depth={0.02} bevel={0.005} bevelSeg={2} mat={MAT.plasticBlack} pos={[0, 0, 0.04]} />
              <Extrude shape={lampShape} depth={0.014} bevel={0.003} bevelSeg={2} mat={MAT.chrome} pos={[0, 0, 0.048]} />
              <Extrude shape={lampShape} depth={0.006} bevel={0.0015} bevelSeg={2} mat={MAT.lensWhite} pos={[0, 0, 0.055]} />
              <Cyl radius={0.0135} height={0.005} pos={[-0.002, -0.028, 0.059]} rot={[Math.PI / 2, 0, 0]} radial={18} mat={MAT.chrome} />
              <Cyl radius={0.0085} height={0.005} pos={[-0.002, -0.028, 0.061]} rot={[Math.PI / 2, 0, 0]} radial={16} mat={MAT.ledWhite} />
              <Cyl radius={0.0032} height={0.004} pos={[-0.002, -0.028, 0.063]} rot={[Math.PI / 2, 0, 0]} radial={10} mat={MAT.ledPos} />
            </>
          ) : (
            <>
              {/* compact rounded headlight shell: peaked top visor, RIEJU label, slimmer lamp */}
              <Extrude shape={classicPeak} depth={0.05} bevel={0.009} bevelSeg={3} mat={bodyMat} pos={[0, 0, 0.006]} />
              <TextDecal text="RIEJU" width={0.046} height={0.0095} pos={[0, 0.066, 0.0425]} color={labelColor} font="display" italic />
              {/* accent slashes left and right of the headlight */}
              <Extrude shape={slashShape} depth={0.004} bevel={0} mat={accentMat} pos={[0, 0, 0.041]} />
              <Extrude shape={slashShapeB} depth={0.004} bevel={0} mat={accentMat} pos={[0, 0, 0.041]} />
              {/* classic round headlight: black housing, chrome bezel, clear lens, reflector and bulb */}
              <Cyl radius={0.05} height={0.026} pos={[0, -0.012, 0.03]} rot={[Math.PI / 2, 0, 0]} radial={28} mat={MAT.plasticBlack} />
              <Cyl radius={0.045} height={0.014} pos={[0, -0.012, 0.041]} rot={[Math.PI / 2, 0, 0]} radial={28} mat={MAT.chrome} />
              <Cyl radius={0.0395} height={0.009} pos={[0, -0.012, 0.048]} rot={[Math.PI / 2, 0, 0]} radial={28} mat={MAT.lensWhite} />
              <Cyl radius={0.032} height={0.007} pos={[0, -0.012, 0.0525]} rot={[Math.PI / 2, 0, 0]} radial={24} mat={MAT.chrome} />
              <Cyl radius={0.017} height={0.007} pos={[0, -0.012, 0.056]} rot={[Math.PI / 2, 0, 0]} radial={20} mat={MAT.ledWhite} />
              <Cyl radius={0.007} height={0.005} pos={[0, -0.012, 0.06]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.ledPos} />
              {/* two dark vent slashes at the bottom of the shield */}
              {[-1, 1].map((s) => (
                <RB key={`vent${s}`} size={[0.024, 0.005, 0.007]} pos={[s * 0.012, -0.072, 0.032]} rot={[0, 0, s * 0.5]} radius={0.0025} mat={MAT.plasticBlack} />
              ))}
            </>
          )}
          {/* small LED / bulb indicators on short stalks */}
          {[-1, 1].map((s) => (
            <group key={`ind${s}`}>
              <Rod a={[s * (sharp ? 0.064 : 0.06), -0.008, 0.004]} b={[s * (sharp ? 0.09 : 0.104), -0.008, 0.006]} r={0.0046} mat={MAT.plasticBlack} radial={8} />
              <RB size={[0.018, 0.015, 0.022]} pos={[s * (sharp ? 0.094 : 0.108), -0.008, 0.008]} radius={0.007} smoothness={3} mat={blinkersClear ? MAT.lensWhite : MAT.plasticBlack} />
              <RB size={[0.011, 0.01, 0.016]} pos={[s * (sharp ? 0.101 : 0.115), -0.008, 0.014]} radius={0.004} mat={blinkersClear ? MAT.ledPos : MAT.ledAmber} />
            </group>
          ))}
          {/* amber side reflectors with black bezel on the mask flanks */}
          {[-1, 1].map((s) => (
            <group key={`refl${s}`}>
              <Cyl radius={0.0115} height={0.007} pos={[s * (sharp ? 0.0795 : 0.061), -0.032, -0.004]} rot={[0, 0, Math.PI / 2]} radial={16} mat={MAT.plasticBlack} />
              <Cyl radius={0.0086} height={0.005} pos={[s * (sharp ? 0.084 : 0.0645), -0.032, -0.004]} rot={[0, 0, Math.PI / 2]} radial={16} mat={MAT.reflectorAmber} />
            </group>
          ))}
          {/* visor fixing bolts, small LED badge and rubber blinker boots */}
          {[-1, 1].map((s) => (
            <group key={`vb${s}`}>
              <Cyl radius={0.0032} height={0.008} pos={[s * (sharp ? 0.034 : 0.03), sharp ? 0.1 : 0.093, sharp ? 0.0375 : 0.03]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steelDark} />
              <mesh position={[s * (sharp ? 0.066 : 0.062), -0.008, 0.004]} rotation={[0, Math.PI / 2, 0]} material={MAT.rubberSoft}>
                <torusGeometry args={[0.0058, 0.0022, 6, 12]} />
              </mesh>
            </group>
          ))}
          {/* mounting brackets to the fork clamps (behind the shield) */}
          {[-1, 1].map((s) => (
            <Rod key={`br${s}`} a={[s * 0.035, 0.03, -0.03]} b={[s * 0.055, 0.046, -0.115]} r={0.0065} mat={MAT.steelDark} radial={8} />
          ))}
          <RB size={[0.05, 0.02, 0.026]} pos={[0, 0.04, -0.036]} radius={0.006} mat={MAT.plasticBlack} />
        </group>
      </group>
    </PickGroup>
  );
}

/* ------------------------------------------------------------------ */
/* Exhaust: 2-stroke expansion chamber + right silencer                */
/* ------------------------------------------------------------------ */

function RiejuExhaust({
  v,
  mode,
  selectedSlot,
  onSelectSlot,
}: {
  v: Variant;
  mode: ExhaustMode;
  selectedSlot?: string | null;
  onSelectSlot?: (slot: string) => void;
}) {
  if (mode === 'removed') return null;
  const race = mode !== 'stock';
  // Stock expansion chamber and header are bare, heat-tinted steel on the photos.
  const headerMat = race ? MAT.titanium : metal('#5a544d', 0.4, 0.9);
  const chamberMat = race ? MAT.titanium : metal('#4a4642', 0.46, 0.85);
  // Stock silencer bodies follow the photos: dark grey cover (LOW, Matt Grey, Mirage), red on the Trophy,
  // bare aluminium on the Pro; every stock can carries a bare aluminium inlet sleeve.
  const silMat =
    mode === 'race'
      ? MAT.plasticMatte
      : mode === 'short'
        ? MAT.titanium
        : v.silencer === 'alu'
          ? MAT.aluBrushed
          : v.silencer === 'black'
            ? metal('#23272c', 0.5, 0.5)
            : v.silencer === 'red'
              ? paint('#b01c20', { metal: 0.45, rough: 0.32 })
              : metal('#3e444a', 0.5, 0.52);
  const capMat = mode === 'stock' ? MAT.blackAno : MAT.aluDark;
  const shieldMat = mode === 'stock' ? MAT.plasticMatte : MAT.heatShieldDark;
  const collarMat = v.silencer === 'red' && mode === 'stock' ? MAT.aluBrushed : undefined;
  const silShield = mode === 'stock' && v.silencer === 'alu';
  return (
    <PickGroup slot="exhaust" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
      {/* exhaust flange at the cylinder */}
      <Cyl radius={0.03} height={0.022} pos={[0.142, 0.6, 0.02]} rot={[0, 0, Math.PI / 2]} radial={16} mat={MAT.steelDark} />
      {/* header pipe sweeping forward, down and around the cylinder */}
      <Tube
        points={[[0.15, 0.6, 0.04], [0.205, 0.588, 0.085], [0.258, 0.52, 0.118], [0.262, 0.43, 0.14], [0.225, 0.345, 0.152], [0.15, 0.295, 0.158]]}
        radius={0.021}
        mat={headerMat}
        segments={42}
        radial={14}
      />
      {/* two tension springs on the flange */}
      <Rod a={[0.15, 0.624, 0.04]} b={[0.185, 0.612, 0.062]} r={0.0032} mat={MAT.steel} radial={6} />
      <Rod a={[0.15, 0.576, 0.042]} b={[0.19, 0.586, 0.066]} r={0.0032} mat={MAT.steel} radial={6} />
      <Bolt pos={[0.148, 0.625, 0.036]} rot={[Math.PI / 2, 0, 0]} r={0.005} h={0.008} mat={MAT.steelDark} />
      <Bolt pos={[0.148, 0.575, 0.038]} rot={[Math.PI / 2, 0, 0]} r={0.005} h={0.008} mat={MAT.steelDark} />
      {/* fat expansion chamber belly under the engine */}
      <Tube
        points={[[0.155, 0.29, 0.15], [0.07, 0.246, 0.152], [-0.02, 0.246, 0.148], [-0.08, 0.292, 0.142], [-0.115, 0.37, 0.14]]}
        radius={0.05}
        mat={chamberMat}
        segments={30}
        radial={20}
      />
      <Tube points={[[0.16, 0.295, 0.15], [0.185, 0.315, 0.146]]} radius={0.038} mat={chamberMat} segments={8} radial={16} />
      <mesh position={[0.02, 0.246, 0.15]} rotation={[0, Math.PI / 2, 0]} material={MAT.steelDark} castShadow>
        <torusGeometry args={[0.0505, 0.0026, 6, 28]} />
      </mesh>
      <mesh position={[-0.055, 0.259, 0.146]} rotation={[0, Math.PI / 2, 0]} material={MAT.steelDark} castShadow>
        <torusGeometry args={[0.049, 0.0024, 6, 26]} />
      </mesh>
      {/* stinger rising behind the cylinder to the silencer (dark coated like the chamber) */}
      <Tube
        points={[[-0.115, 0.37, 0.14], [-0.118, 0.45, 0.144], [-0.15, 0.53, 0.15], [-0.235, 0.576, 0.155], [-0.31, 0.598, 0.158]]}
        radius={0.017}
        mat={chamberMat}
        segments={30}
        radial={12}
      />
      {/* black heat shield over the expansion chamber on the right side */}
      {!race && (
        <>
          <Extrude
            shape={polygon([[0.226, 0.588], [0.198, 0.602], [0.166, 0.558], [0.146, 0.492], [0.138, 0.424], [0.148, 0.364], [0.172, 0.336], [0.194, 0.36], [0.2, 0.418], [0.21, 0.488], [0.238, 0.548]])}
            depth={0.016}
            bevel={0.007}
            bevelSeg={3}
            mat={shieldMat}
            pos={[0, 0, 0.196]}
          />
          {[[0.202, 0.57], [0.166, 0.374]].map(([bx, by], i) => (
            <Cyl key={i} radius={0.007} height={0.01} pos={[bx, by, 0.207]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steel} />
          ))}
          {[[0.183, 0.5], [0.176, 0.44]].map(([bx, by], i) => (
            <RB key={i} size={[0.008, 0.048, 0.006]} pos={[bx, by, 0.205]} rot={[0, 0, -0.2]} radius={0.003} mat={MAT.plasticBlack} />
          ))}
        </>
      )}
      {/* additional weld seams on the expansion chamber + heat-shield rivets and lettering */}
      <mesh position={[0.115, 0.262, 0.151]} rotation={[0, Math.PI / 2, 0.16]} material={MAT.steelDark} castShadow>
        <torusGeometry args={[0.047, 0.0022, 6, 28]} />
      </mesh>
      <mesh position={[-0.105, 0.35, 0.141]} rotation={[0, Math.PI / 2, 0.55]} material={MAT.steelDark} castShadow>
        <torusGeometry args={[0.044, 0.0022, 6, 26]} />
      </mesh>
      {[[0.21, 0.578], [0.158, 0.386], [0.15, 0.452]].map(([bx, by], i) => (
        <Cyl key={`riv${i}`} radius={0.0036} height={0.008} pos={[bx, by, 0.207]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steelDark} />
      ))}
      {!race && (
        <TextDecal text="RIEJU" width={0.056} height={0.013} pos={[0.186, 0.468, 0.2055]} rot={[0, 0, deg(-68)]} color="#d5dade" opacity={0.8} font="display" italic />
      )}
      {/* high-mounted silencer tucked under the rear side panel */}
      {mode === 'stock' ? (
        <Silencer a={[-0.325, 0.604, 0.158]} b={[-0.762, 0.8, 0.164]} mat={silMat} capMat={capMat} shieldMat={shieldMat} collarMat={collarMat} shield={silShield} sleeveMat={MAT.aluBrushed} rMax={0.046} />
      ) : mode === 'short' ? (
        <Silencer a={[-0.345, 0.608, 0.158]} b={[-0.665, 0.742, 0.166]} mat={MAT.titanium} capMat={MAT.aluDark} shield={false} rMax={0.046} />
      ) : (
        <Silencer a={[-0.345, 0.608, 0.158]} b={[-0.70, 0.758, 0.166]} mat={MAT.plasticMatte} capMat={MAT.aluDark} shield={false} rMax={0.05} />
      )}
      {/* hanger rods to the subframe, bolts, rubber damper and exhaust springs */}
      <Rod a={[-0.5, 0.815, 0.085]} b={[-0.485, 0.722, 0.168]} r={0.0075} mat={MAT.steelDark} radial={8} />
      <Rod a={[-0.68, 0.868, 0.075]} b={[-0.66, 0.792, 0.168]} r={0.007} mat={MAT.steelDark} radial={8} />
      <Bolt pos={[-0.5, 0.815, 0.085]} rot={[Math.PI / 2, 0, 0]} r={0.006} h={0.012} mat={MAT.steel} />
      <Bolt pos={[-0.68, 0.868, 0.075]} rot={[Math.PI / 2, 0, 0]} r={0.006} h={0.012} mat={MAT.steel} />
      <Cyl radius={0.012} height={0.02} pos={[-0.485, 0.722, 0.168]} rot={[Math.PI / 2, 0, 0]} radial={10} mat={MAT.rubberSoft} />
      <Rod a={[-0.302, 0.58, 0.148]} b={[-0.328, 0.622, 0.158]} r={0.0055} mat={MAT.steel} radial={6} />
      <Rod a={[-0.298, 0.587, 0.172]} b={[-0.326, 0.624, 0.176]} r={0.005} mat={MAT.steel} radial={6} />
    </PickGroup>
  );
}

/* ------------------------------------------------------------------ */
/* Minarelli AM6 two-stroke engine, radiator, hoses, airbox           */
/* ------------------------------------------------------------------ */

function RiejuEngine({ v }: { v: Variant }) {
  const caseMat = metal('#2c3136', 0.46);
  const caseDark = metal('#1a1d20', 0.52);
  const cylMat = metal('#3b4147', 0.5);
  const coverMat = v.engineAccent ? paint(v.engineAccent, { metal: 0.5, rough: 0.3 }) : anodized('#181a1d', 0.36);
  const headMat = coverMat;
  const logoColor = v.engineAccent ? '#f3f4f5' : '#9aa3ab';
  const coverBolts = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.25;
    coverBolts.push(
      <Cyl key={i} radius={0.0058} height={0.012} pos={[0.035 + Math.cos(a) * 0.079, 0.405 + Math.sin(a) * 0.079, 0.088]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steel} />,
    );
  }
  return (
    <group>
      {/* compact Minarelli NG crankcase, dark painted cases */}
      <RB size={[0.25, 0.175, 0.14]} pos={[0.06, 0.415, 0]} radius={0.042} smoothness={4} mat={caseMat} />
      <RB size={[0.19, 0.068, 0.12]} pos={[0.05, 0.318, 0]} radius={0.022} mat={caseDark} />
      <RB size={[0.09, 0.10, 0.128]} pos={[-0.055, 0.40, 0]} radius={0.026} mat={caseMat} />
      {/* round clutch cover (right) with RIEJU cast lettering */}
      <Cyl radius={0.092} height={0.016} pos={[0.035, 0.405, 0.072]} rot={[Math.PI / 2, 0, 0]} radial={34} mat={caseDark} />
      <Cyl radius={0.086} height={0.03} pos={[0.035, 0.405, 0.082]} rot={[Math.PI / 2, 0, 0]} radial={36} mat={coverMat} />
      <Cyl radius={0.027} height={0.014} pos={[0.07, 0.42, 0.095]} rot={[Math.PI / 2, 0, 0]} radial={20} mat={caseDark} />
      <Cyl radius={0.012} height={0.008} pos={[0.07, 0.42, 0.104]} rot={[Math.PI / 2, 0, 0]} radial={12} mat={MAT.steel} />
      {coverBolts}
      <Cyl radius={0.017} height={0.012} pos={[0.105, 0.475, 0.092]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.blackAno} />
      <TextDecal text="RIEJU" width={0.066} height={0.014} pos={[0.03, 0.373, 0.0995]} color={logoColor} font="display" italic />
      {/* oil/water pump housing on the right lower case */}
      <Cyl radius={0.03} height={0.03} pos={[0.125, 0.345, 0.074]} rot={[Math.PI / 2, 0, 0]} radial={22} mat={MAT.aluDark} />
      <Cyl radius={0.017} height={0.016} pos={[0.125, 0.345, 0.092]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.alu} />
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2 + 0.5;
        return <Bolt key={i} pos={[0.125 + Math.cos(a) * 0.024, 0.345 + Math.sin(a) * 0.024, 0.094]} rot={[Math.PI / 2, 0, 0]} r={0.004} h={0.008} />;
      })}
      {/* oil feed line + banjo */}
      <Tube points={[[-0.02, 0.6, 0.02], [0.015, 0.56, 0.06], [0.07, 0.47, 0.088], [0.12, 0.38, 0.092]]} radius={0.0055} mat={MAT.rubberHose} segments={22} radial={6} />
      <Bolt pos={[0.12, 0.385, 0.094]} rot={[Math.PI / 2, 0, 0]} r={0.0065} h={0.01} mat={MAT.goldSoft} />
      {/* crankcase perimeter bolts (right + left) */}
      {([[-0.075, 0.445], [-0.02, 0.495], [0.155, 0.478], [0.165, 0.365]] as [number, number][]).map(([bx, by], i) => (
        <group key={i}>
          <Bolt pos={[bx, by, 0.071]} rot={[Math.PI / 2, 0, 0]} r={0.005} h={0.01} mat={MAT.steel} />
          <Bolt pos={[bx, by, -0.071]} rot={[Math.PI / 2, 0, 0]} r={0.005} h={0.01} mat={MAT.steel} />
        </group>
      ))}
      {/* stator / ignition cover (left) */}
      <Cyl radius={0.074} height={0.026} pos={[0.02, 0.41, -0.076]} rot={[Math.PI / 2, 0, 0]} radial={32} mat={caseDark} />
      <Cyl radius={0.026} height={0.018} pos={[0.02, 0.41, -0.092]} rot={[Math.PI / 2, 0, 0]} radial={18} mat={caseMat} />
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2 + 0.2;
        return <Bolt key={i} pos={[0.02 + Math.cos(a) * 0.058, 0.41 + Math.sin(a) * 0.058, -0.09]} rot={[Math.PI / 2, 0, 0]} r={0.0045} h={0.01} mat={MAT.steel} />;
      })}
      {/* gearbox sprocket cover (left) + shift shaft */}
      <RB size={[0.072, 0.072, 0.026]} pos={[-0.025, 0.40, -0.08]} radius={0.018} mat={MAT.plasticMatte} />
      <Rod a={[0.055, 0.355, -0.09]} b={[0.055, 0.355, -0.106]} r={0.011} mat={MAT.steelDark} radial={10} />
      {/* cylinder with cooling fins + painted head */}
      <RB size={[0.088, 0.125, 0.095]} pos={[0.085, 0.562, 0]} radius={0.016} mat={cylMat} />
      {[0.512, 0.538, 0.564, 0.59, 0.616].map((y) => (
        <RB key={y} size={[0.104, 0.007, 0.108]} pos={[0.085, y, 0]} radius={0.003} mat={MAT.aluDark} />
      ))}
      <RB size={[0.09, 0.005, 0.097]} pos={[0.085, 0.497, 0]} radius={0.002} mat={MAT.steelDark} />
      <RB size={[0.1, 0.044, 0.104]} pos={[0.085, 0.645, 0]} radius={0.012} mat={headMat} />
      {[0.632, 0.66].map((fy) => (
        <RB key={fy} size={[0.112, 0.005, 0.114]} pos={[0.085, fy, 0]} radius={0.0025} mat={MAT.aluDark} />
      ))}
      {([[0.045, 0.036], [0.045, -0.036], [-0.045, 0.036], [-0.045, -0.036]] as [number, number][]).map(([dx, dz], i) => (
        <Cyl key={i} radius={0.0055} height={0.016} pos={[0.085 + dx, 0.67, dz]} radial={6} mat={MAT.steel} />
      ))}
      {/* coolant temperature sensor + wire */}
      <Cyl radius={0.007} height={0.022} pos={[0.138, 0.648, 0.028]} rot={[0, 0, Math.PI / 2]} radial={10} mat={MAT.goldSoft} />
      <Tube points={[[0.15, 0.648, 0.028], [0.2, 0.68, 0.03], [0.24, 0.73, 0.05]]} radius={0.003} mat={MAT.hose} segments={10} radial={6} />
      {/* reed cage, intake manifold + Dell'Orto carburettor (left, behind cylinder) */}
      <RB size={[0.055, 0.07, 0.06]} pos={[0.02, 0.58, -0.055]} radius={0.016} mat={MAT.aluDark} />
      <Rod a={[0.01, 0.585, -0.06]} b={[-0.03, 0.59, -0.075]} r={0.024} mat={MAT.rubberHose} radial={14} />
      <RB size={[0.055, 0.062, 0.05]} pos={[-0.04, 0.6, -0.075]} radius={0.014} mat={MAT.aluDark} />
      <Cyl radius={0.017} height={0.014} pos={[-0.04, 0.635, -0.075]} radial={14} mat={MAT.alu} />
      <Cyl radius={0.0045} height={0.012} pos={[-0.012, 0.61, -0.075]} rot={[0, 0, Math.PI / 2]} radial={8} mat={MAT.steel} />
      {/* fuel line from tank to carburettor */}
      <Tube points={[[0.36, 0.785, 0.03], [0.3, 0.74, 0.0], [0.17, 0.7, -0.02], [0.05, 0.67, -0.05], [-0.02, 0.648, -0.072]]} radius={0.0042} mat={MAT.rubberHose} segments={28} radial={6} />
      {/* spark plug, cap, ignition coil and HT lead */}
      <Cyl radius={0.008} height={0.036} pos={[0.085, 0.684, 0.018]} radial={10} mat={MAT.plasticWhite} />
      <RB size={[0.022, 0.026, 0.022]} pos={[0.085, 0.708, 0.018]} radius={0.006} mat={MAT.plasticBlack} />
      <RB size={[0.05, 0.036, 0.04]} pos={[-0.01, 0.715, -0.05]} radius={0.01} mat={MAT.plasticBlack} />
      <Tube points={[[0.085, 0.716, 0.014], [0.05, 0.732, -0.02], [0.015, 0.722, -0.045]]} radius={0.005} mat={MAT.rubberSoft} segments={12} radial={8} />
      {/* kick starter lever (right, in front of the clutch cover) */}
      <Cyl radius={0.014} height={0.02} pos={[0.082, 0.345, 0.094]} rot={[Math.PI / 2, 0, 0]} radial={12} mat={MAT.steelDark} />
      <Rod a={[0.082, 0.345, 0.102]} b={[0.14, 0.315, 0.132]} r={0.0075} mat={MAT.alu} radial={10} />
      <RB size={[0.048, 0.016, 0.026]} pos={[0.145, 0.31, 0.136]} rot={[0, 0.2, 0.3]} radius={0.006} mat={MAT.alu} />
      {/* airbox + battery under the tank/seat */}
      <RB size={[0.2, 0.11, 0.13]} pos={[-0.03, 0.70, 0]} radius={0.03} mat={MAT.plasticMatte} />
      <RB size={[0.08, 0.06, 0.085]} pos={[-0.09, 0.68, 0]} radius={0.01} mat={MAT.plasticDark} />
      <RB size={[0.06, 0.048, 0.026]} pos={[-0.04, 0.6, -0.085]} radius={0.008} mat={MAT.plasticBlack} />
      {/* oil tank / breather on the left + line to the pump */}
      <RB size={[0.075, 0.1, 0.045]} pos={[-0.03, 0.65, -0.065]} radius={0.018} mat={MAT.plasticDark} />
      <Tube points={[[-0.03, 0.6, -0.065], [0.0, 0.53, -0.075], [0.06, 0.46, -0.085]]} radius={0.006} mat={MAT.rubberHose} segments={12} radial={8} />
      {/* twin radiators behind the shrouds with fins, tanks and stubs */}
      {[-1, 1].map((sd) => (
        <group key={sd} position={[0.305, 0.69, sd * 0.076]}>
          <RB size={[0.04, 0.235, 0.09]} radius={0.01} mat={MAT.plasticBlack} />
          <RB size={[0.01, 0.2, 0.076]} pos={[0.022, 0, 0]} radius={0.003} mat={MAT.aluDark} />
          {[0.085, 0.055, 0.025, -0.005, -0.035, -0.065, -0.085].map((y) => (
            <RB key={y} size={[0.006, 0.006, 0.08]} pos={[0.028, y, 0]} radius={0.002} mat={MAT.steel} />
          ))}
          {[-0.032, -0.016, 0, 0.016, 0.032].map((fz) => (
            <RB key={fz} size={[0.005, 0.195, 0.005]} pos={[0.029, 0, fz]} radius={0.002} mat={MAT.steelDark} />
          ))}
          <RB size={[0.045, 0.028, 0.094]} pos={[0, 0.122, 0]} radius={0.01} mat={MAT.plasticBlack} />
          <RB size={[0.045, 0.028, 0.094]} pos={[0, -0.122, 0]} radius={0.01} mat={MAT.plasticBlack} />
          <Cyl radius={0.01} height={0.028} pos={[0.004, 0.14, -sd * 0.03]} radial={10} mat={MAT.aluDark} />
          <Cyl radius={0.01} height={0.028} pos={[0.004, -0.14, sd * 0.03]} radial={10} mat={MAT.aluDark} />
          {sd === 1 && <Cyl radius={0.015} height={0.012} pos={[0.004, 0.14, 0.03]} radial={14} mat={MAT.alu} />}
        </group>
      ))}
      {/* coolant hoses: head -> right radiator, left radiator -> head, pump loop */}
      <Tube points={[[0.13, 0.66, 0.03], [0.19, 0.72, 0.06], [0.26, 0.79, 0.08], [0.3, 0.815, 0.076]]} radius={0.0105} mat={MAT.rubberHose} segments={18} radial={10} />
      <Tube points={[[0.13, 0.66, -0.02], [0.2, 0.74, -0.05], [0.27, 0.81, -0.07], [0.3, 0.815, -0.078]]} radius={0.0105} mat={MAT.rubberHose} segments={18} radial={10} />
      <Tube points={[[0.125, 0.345, 0.09], [0.19, 0.41, 0.105], [0.26, 0.53, 0.09], [0.3, 0.57, 0.078]]} radius={0.011} mat={MAT.rubberHose} segments={18} radial={10} />
      <Tube points={[[0.12, 0.345, -0.075], [0.19, 0.4, -0.085], [0.26, 0.53, -0.085], [0.3, 0.57, -0.078]]} radius={0.011} mat={MAT.rubberHose} segments={18} radial={10} />
      {/* engine mounting bolts, drain plug, earth strap */}
      {([[-0.075, 0.43], [0.2, 0.38]] as [number, number][]).map(([mx, my], i) =>
        [-1, 1].map((sd) => <Bolt key={`${i}-${sd}`} pos={[mx, my, sd * 0.078]} rot={[Math.PI / 2, 0, 0]} r={0.0075} h={0.012} mat={MAT.steel} />),
      )}
      <Cyl radius={0.011} height={0.012} pos={[0.04, 0.282, 0]} radial={10} mat={MAT.steelDark} />
      {/* clutch-cover radial ribs, oil filler plug and engine type lettering */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2 + 0.72;
        return (
          <RB
            key={`cvr${i}`}
            size={[0.032, 0.005, 0.004]}
            pos={[0.035 + Math.cos(a) * 0.056, 0.405 + Math.sin(a) * 0.056, 0.0978]}
            rot={[0, 0, a]}
            radius={0.002}
            mat={v.engineAccent ? caseDark : MAT.aluDark}
          />
        );
      })}
      <Cyl radius={0.0125} height={0.012} pos={[0.062, 0.332, 0.0985]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.alu} />
      <TextDecal text="AM6" width={0.034} height={0.01} pos={[-0.002, 0.452, 0.0992]} color={logoColor} opacity={0.85} font="display" italic={false} />
      {/* stator wiring loom, gear sensor and crankcase breather hose */}
      <Tube points={[[0.02, 0.345, -0.09], [0.06, 0.315, -0.1], [0.16, 0.33, -0.092], [0.26, 0.43, -0.08], [0.3, 0.55, -0.076]]} radius={0.0042} mat={MAT.hose} segments={24} radial={6} />
      <RB size={[0.024, 0.018, 0.014]} pos={[-0.03, 0.455, -0.08]} radius={0.004} mat={MAT.plasticBlack} />
      <Tube points={[[-0.03, 0.455, -0.086], [-0.055, 0.5, -0.084], [-0.06, 0.56, -0.07]]} radius={0.0028} mat={MAT.hose} segments={10} radial={6} />
      <Tube points={[[-0.05, 0.69, 0.035], [-0.02, 0.6, 0.055], [0.04, 0.52, 0.064], [0.075, 0.465, 0.07]]} radius={0.0052} mat={MAT.rubberHose} segments={16} radial={8} />
      {/* carburettor details: choke knob, idle screw, drain hose, intake clamps */}
      <Cyl radius={0.009} height={0.018} pos={[-0.075, 0.605, -0.075]} rot={[0, 0, Math.PI / 2]} radial={12} mat={MAT.plasticBlack} />
      <Cyl radius={0.004} height={0.014} pos={[-0.092, 0.605, -0.075]} rot={[0, 0, Math.PI / 2]} radial={8} mat={MAT.alu} />
      <Cyl radius={0.0038} height={0.016} pos={[-0.018, 0.575, -0.092]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.goldSoft} />
      <Tube points={[[-0.04, 0.572, -0.075], [-0.055, 0.52, -0.082], [-0.035, 0.45, -0.078], [-0.05, 0.405, -0.07]]} radius={0.0032} mat={MAT.rubberHose} segments={16} radial={6} />
      <mesh position={[-0.008, 0.59, -0.062]} rotation={[0.3, 0, 0.35]} material={MAT.steel}>
        <torusGeometry args={[0.0225, 0.0022, 6, 18]} />
      </mesh>
      <mesh position={[0.012, 0.584, -0.06]} rotation={[0.3, 0, 0.35]} material={MAT.steel}>
        <torusGeometry args={[0.023, 0.0022, 6, 18]} />
      </mesh>
      {/* coolant hose clamps at the cylinder head and water pump */}
      <Cyl radius={0.0128} height={0.01} pos={[0.146, 0.674, 0.034]} rot={[0.65, 0, 0.35]} radial={12} mat={MAT.steel} />
      <Cyl radius={0.0128} height={0.01} pos={[0.148, 0.668, -0.026]} rot={[-0.6, 0, 0.35]} radial={12} mat={MAT.steel} />
      <Cyl radius={0.0132} height={0.01} pos={[0.137, 0.352, 0.088]} rot={[0.3, 0, 0.6]} radial={12} mat={MAT.steel} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Factory livery graphics (canvas textures)                           */
/* ------------------------------------------------------------------ */

type FillSpec = string | [string, string, string, string];

interface ShroudLiverySpec {
  key: string;
  fill: FillSpec;
  outline: string;
  shadow?: string;
  stripeA: string;
  stripeB: string;
  stripeC?: string;
  sub: string;
  subText: string;
  stripeCount: number;
  badgeBg: string;
  badgeRing: string;
  badgeText: string;
}

/** World rectangle covered by the shroud livery decal plane. */
const SHROUD_TEX = { x0: -0.16, x1: 0.46, y0: 0.54, y1: 0.86, w: 1240, h: 640 };
const FONT_DISPLAY = '"Arial Black", "Archivo Black", Impact, "Helvetica Neue", Arial, sans-serif';
const FONT_COND = '"Arial Narrow", "Helvetica Neue", Arial, sans-serif';

function fillStyleFor(ctx: CanvasRenderingContext2D, fill: FillSpec, x0: number, x1: number): string | CanvasGradient {
  if (typeof fill === 'string') return fill;
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, fill[0]);
  g.addColorStop(0.34, fill[1]);
  g.addColorStop(0.68, fill[2]);
  g.addColorStop(1, fill[3]);
  return g;
}

function drawShroudLivery(ctx: CanvasRenderingContext2D, W: number, H: number, s: ShroudLiverySpec) {
  const sx = W / (SHROUD_TEX.x1 - SHROUD_TEX.x0);
  const sy = H / (SHROUD_TEX.y1 - SHROUD_TEX.y0);
  const X = (x: number) => (x - SHROUD_TEX.x0) * sx;
  const Y = (y: number) => (SHROUD_TEX.y1 - y) * sy;

  /* italic-ended slanted stripe bar in world coordinates */
  const bar = (cx: number, cy: number, len: number, th: number, tiltDeg: number, color: string) => {
    ctx.save();
    ctx.translate(X(cx), Y(cy));
    ctx.rotate((-tiltDeg * Math.PI) / 180);
    ctx.transform(1, 0, -0.42, 1, 0, 0);
    ctx.fillStyle = color;
    const L = len * sx;
    const T = Math.max(2, th * sy);
    ctx.beginPath();
    ctx.moveTo(-L / 2 + T * 0.35, -T / 2);
    ctx.lineTo(L / 2 + T * 0.35, -T / 2);
    ctx.lineTo(L / 2 - T * 0.35, T / 2);
    ctx.lineTo(-L / 2 - T * 0.35, T / 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  /* twin (or triple) accent stripes along the upper shroud edge */
  if (s.stripeCount >= 1) bar(0.135, 0.797, 0.34, 0.014, 6.5, s.stripeA);
  if (s.stripeCount >= 2) bar(0.16, 0.777, 0.25, 0.008, 6.5, s.stripeB);
  if (s.stripeCount >= 3) bar(0.265, 0.755, 0.13, 0.006, 6.5, s.stripeC ?? s.stripeB);

  /* big italic RIEJU wordmark with offset drop shadow and thick outline */
  ctx.save();
  ctx.translate(X(0.135), Y(0.705));
  ctx.rotate((-9 * Math.PI) / 180);
  let size = 200;
  ctx.font = `italic 900 ${size}px ${FONT_DISPLAY}`;
  const mw = ctx.measureText('RIEJU').width || 1;
  size *= (0.335 * sx) / mw;
  ctx.font = `italic 900 ${size}px ${FONT_DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.transform(1, 0, -0.14, 1, 0, 0);
  ctx.lineJoin = 'round';
  if (s.shadow) {
    ctx.fillStyle = s.shadow;
    ctx.fillText('RIEJU', size * 0.048, size * 0.075);
  }
  ctx.lineWidth = size * 0.095;
  ctx.strokeStyle = s.outline;
  ctx.strokeText('RIEJU', 0, 0);
  ctx.fillStyle = fillStyleFor(ctx, s.fill, -size * 1.75, size * 1.3);
  ctx.fillText('RIEJU', 0, 0);
  ctx.restore();

  /* model line under the wordmark */
  ctx.save();
  ctx.translate(X(0.12), Y(0.641));
  ctx.rotate((-6 * Math.PI) / 180);
  ctx.transform(1, 0, -0.12, 1, 0, 0);
  let subPx = 46;
  ctx.font = `800 ${subPx}px ${FONT_COND}`;
  const subW = ctx.measureText(s.subText).width || 1;
  subPx = Math.min(46, (subPx * 0.152 * sx) / subW);
  ctx.font = `800 ${subPx}px ${FONT_COND}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.letterSpacing = '3px';
  ctx.fillStyle = s.sub;
  ctx.fillText(s.subText, 0, 0);
  ctx.restore();

  /* round 50 cm³ badge on the upper front flank */
  const bx = X(0.366);
  const by = Y(0.791);
  const br = 0.03 * sx;
  ctx.beginPath();
  ctx.arc(bx, by, br, 0, Math.PI * 2);
  ctx.fillStyle = s.badgeBg;
  ctx.fill();
  ctx.lineWidth = br * 0.18;
  ctx.strokeStyle = s.badgeRing;
  ctx.stroke();
  ctx.font = `italic 900 ${br * 1.08}px ${FONT_DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = s.badgeText;
  ctx.fillText('50', bx, by + br * 0.06);
}

interface FenderGraphicSpec {
  key: string;
  stripeA: string;
  stripeB: string;
  text: string;
}

/** Front fender flank decal: covers dx ∈ [-0.11, 0.19] around frontX + 0.04 and y ∈ [0.6905, 0.7655]. */
function drawFenderLivery(ctx: CanvasRenderingContext2D, W: number, H: number, s: FenderGraphicSpec) {
  const x0 = -0.095;
  const x1 = 0.245;
  const y0 = 0.652;
  const y1 = 0.722;
  const sx = W / (x1 - x0);
  const sy = H / (y1 - y0);
  const X = (dx: number) => (dx - x0) * sx;
  const Y = (y: number) => (y1 - y) * sy;
  const stripe = (dxA: number, yA: number, dxB: number, yB: number, th: number, color: string) => {
    const nx = -(yB - yA);
    const ny = dxB - dxA;
    const nl = Math.hypot(nx, ny) || 1;
    const ox = (nx / nl) * (th / 2);
    const oy = (ny / nl) * (th / 2);
    ctx.beginPath();
    ctx.moveTo(X(dxA + ox), Y(yA + oy));
    ctx.lineTo(X(dxB + ox), Y(yB + oy));
    ctx.lineTo(X(dxB - ox), Y(yB - oy));
    ctx.lineTo(X(dxA - ox), Y(yA - oy));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };
  stripe(-0.035, 0.699, 0.175, 0.677, 0.0095, s.stripeA);
  stripe(-0.025, 0.7085, 0.115, 0.692, 0.0045, s.stripeB);
  ctx.save();
  ctx.translate(X(-0.05), Y(0.695));
  ctx.rotate((4 * Math.PI) / 180);
  let size = 40;
  ctx.font = `italic 900 ${size}px ${FONT_DISPLAY}`;
  const mw = ctx.measureText('RIEJU').width || 1;
  size *= (0.07 * sx) / mw;
  ctx.font = `italic 900 ${size}px ${FONT_DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = s.text;
  ctx.fillText('RIEJU', 0, 0);
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* Bodywork: tank, radiator shrouds, side panels, graphics              */
/* ------------------------------------------------------------------ */

function RiejuBodywork({
  v,
  state,
  liv,
  decorated,
  pattern,
  bodyMat,
  iridMat,
  selectedSlot,
  onSelectSlot,
}: {
  v: Variant;
  state: KitState;
  liv: ReturnType<typeof liveryFor>;
  decorated: boolean;
  pattern: string | null;
  bodyMat: Mat;
  iridMat: Mat;
  selectedSlot?: string | null;
  onSelectSlot?: (slot: string) => void;
}) {
  /* side profile of the slim, tall fuel tank (rear to front) */
  const tankStations: LoftStation[] = useMemo(
    () => [
      { x: 0.01, y: 0.792, h: 0.048, w: 0.078, camber: 0.002 },
      { x: 0.07, y: 0.806, h: 0.058, w: 0.098, camber: 0.004 },
      { x: 0.15, y: 0.816, h: 0.064, w: 0.112, camber: 0.006 },
      { x: 0.24, y: 0.82, h: 0.064, w: 0.116, camber: 0.007 },
      { x: 0.33, y: 0.806, h: 0.056, w: 0.104, camber: 0.006 },
      { x: 0.4, y: 0.78, h: 0.048, w: 0.084, camber: 0.004 },
      { x: 0.445, y: 0.753, h: 0.036, w: 0.062, camber: 0.002 },
    ],
    [],
  );
  /* large angular radiator shroud flowing back under the seat (body-colour flank) */
  const shroudShape = useMemo(
    () =>
      polygon([
        [0.452, 0.792], [0.432, 0.826], [0.35, 0.846], [0.22, 0.85], [0.08, 0.836], [-0.06, 0.806],
        [-0.155, 0.762], [-0.13, 0.706], [-0.055, 0.662], [0.05, 0.622], [0.14, 0.588], [0.225, 0.548],
        [0.288, 0.564], [0.345, 0.625], [0.4, 0.71],
      ]),
    [],
  );
  /* raised outer island of the shroud – sculpted, layered profile instead of a flat plank */
  const shroudIsland = useMemo(
    () =>
      polygon([
        [0.446, 0.791], [0.427, 0.82], [0.347, 0.84], [0.22, 0.844], [0.082, 0.83], [-0.055, 0.8],
        [-0.146, 0.758], [-0.122, 0.708], [-0.05, 0.667], [0.055, 0.628], [0.142, 0.594], [0.226, 0.556],
        [0.285, 0.571], [0.34, 0.63], [0.394, 0.712],
      ]),
    [],
  );
  /* carbon-look vent insert at the lower front of the shroud */
  const ventShape = useMemo(
    () => polygon([[0.393, 0.72], [0.36, 0.66], [0.302, 0.595], [0.243, 0.564], [0.207, 0.588], [0.24, 0.642], [0.295, 0.708], [0.352, 0.756]]),
    [],
  );
  /* accent slashes on the shroud front wedge and lower rear */
  const frontSlash = useMemo(() => polygon([[0.444, 0.792], [0.428, 0.82], [0.36, 0.726], [0.37, 0.69]]), []);
  /* rear side panel flowing from under the seat down around the shock to the tail tip */
  const sideShape = useMemo(
    () =>
      polygon([
        [-0.085, 0.786], [-0.2, 0.806], [-0.36, 0.828], [-0.52, 0.84], [-0.63, 0.849], [-0.7, 0.859], [-0.765, 0.866],
        [-0.82, 0.882], [-0.865, 0.896], [-0.905, 0.905],
        [-0.905, 0.888], [-0.865, 0.874], [-0.81, 0.852], [-0.74, 0.822], [-0.66, 0.798], [-0.58, 0.775],
        [-0.5, 0.75], [-0.43, 0.722], [-0.36, 0.697], [-0.30, 0.678], [-0.235, 0.668], [-0.15, 0.662], [-0.095, 0.694], [-0.068, 0.75],
      ]),
    [],
  );
  const sideIsland = useMemo(
    () =>
      polygon([
        [-0.105, 0.78], [-0.22, 0.80], [-0.36, 0.82], [-0.52, 0.832], [-0.63, 0.841], [-0.70, 0.851], [-0.765, 0.858],
        [-0.818, 0.873], [-0.86, 0.886], [-0.892, 0.895],
        [-0.892, 0.889], [-0.855, 0.877], [-0.803, 0.858], [-0.735, 0.83], [-0.658, 0.806], [-0.58, 0.783],
        [-0.502, 0.758], [-0.432, 0.73], [-0.363, 0.705], [-0.303, 0.687], [-0.238, 0.679], [-0.158, 0.674], [-0.112, 0.70], [-0.09, 0.752],
      ]),
    [],
  );
  /* black inner cover filling the opening between frame, shock and swingarm */
  const innerPanelShape = useMemo(
    () => polygon([[-0.01, 0.73], [-0.1, 0.70], [-0.21, 0.70], [-0.33, 0.72], [-0.44, 0.755], [-0.46, 0.69], [-0.38, 0.615], [-0.25, 0.58], [-0.14, 0.585], [-0.045, 0.63]]),
    [],
  );
  /* graphics on the rear panel: long accent ribbon under the seat, companion stripe and tail slash */
  const rearRibbon = useMemo(
    () => polygon([[-0.1, 0.78], [-0.2, 0.80], [-0.36, 0.822], [-0.52, 0.834], [-0.63, 0.843], [-0.70, 0.853], [-0.765, 0.86], [-0.82, 0.875], [-0.865, 0.888], [-0.892, 0.897], [-0.872, 0.884], [-0.82, 0.864], [-0.745, 0.846], [-0.66, 0.83], [-0.53, 0.816], [-0.4, 0.806], [-0.22, 0.784], [-0.115, 0.762]]),
    [],
  );
  const rearRibbon2 = useMemo(
    () => polygon([[-0.14, 0.755], [-0.26, 0.768], [-0.44, 0.79], [-0.58, 0.806], [-0.7, 0.828], [-0.672, 0.814], [-0.56, 0.792], [-0.42, 0.772], [-0.26, 0.752], [-0.15, 0.745]]),
    [],
  );
  const rearSlash = useMemo(() => polygon([[-0.80, 0.866], [-0.888, 0.894], [-0.894, 0.886], [-0.812, 0.856]]), []);

  const stripeMat = useMemo(() => paint(decorated ? liv.secondary : v.stripeColor, { metal: 0.32 }), [liv.secondary, v.stripeColor, decorated]);
  const slashMat: Mat = v.iridescent && !decorated ? iridMat : paint(decorated ? liv.accent : v.swashColor, { metal: 0.38, rough: 0.3 });
  const decalColor = decorated ? liv.accent : v.textColor;
  const logoStrokeColor = decorated ? undefined : v.logoStroke;
  const ventMat: Mat = paint(decorated ? '#1a2026' : v.iridescent ? '#141a21' : '#1c2229', { metal: 0.45, rough: 0.42 });
  const ventSlatMat: Mat = metal(decorated ? '#55606b' : v.iridescent ? '#586678' : '#4b555f', 0.4);
  const tankMat: Mat = decorated ? bodyMat : paint('#0c0e11', { metal: 0.22, rough: 0.22 });
  const tank = useMemo(() => <Loft stations={tankStations} mat={tankMat} seg={20} power={2.7} />, [tankMat, tankStations]);
  const outerShroud = 0.1205;
  const outerSide = 0.0965;

  const showTank = state.bodywork !== 'removed';
  const showShrouds = state.bodywork === 'stock';
  const showPanels = state.bodywork !== 'removed';
  const stripes = decorated && pattern !== 'solid';
  const mir = v.iridescent && !decorated;

  /* complete factory livery for the flank decal: stripes, big wordmark, model line, 50 badge */
  const shroudSpec: ShroudLiverySpec = useMemo(() => {
    if (decorated) {
      return {
        key: `decor|${liv.primary}|${liv.secondary}|${liv.accent}|${pattern}`,
        fill: liv.accent,
        outline: '#0e1318',
        shadow: liv.secondary,
        stripeA: liv.secondary,
        stripeB: liv.accent,
        stripeC: liv.primary,
        sub: liv.accent,
        subText: v.decalSub,
        stripeCount: pattern === 'solid' ? 0 : 2,
        badgeBg: '#10151b',
        badgeRing: liv.accent,
        badgeText: '#f4f7fa',
      };
    }
    if (mir) {
      return {
        key: 'mirage',
        fill: ['#35e0c8', '#3a9dff', '#8a55ff', '#e06bff'] as [string, string, string, string],
        outline: '#090d15',
        shadow: '#1d2a52',
        stripeA: '#24c8d8',
        stripeB: '#7a3cff',
        stripeC: '#4fd36b',
        sub: '#5fd8ff',
        subText: v.decalSub,
        stripeCount: 3,
        badgeBg: '#0c1018',
        badgeRing: '#5fd8ff',
        badgeText: '#f2f6ff',
      };
    }
    return {
      key: `v|${v.textColor}|${v.logoStroke ?? ''}|${v.logoShadow ?? ''}|${v.stripeColor}|${v.swashColor}|${v.subColor ?? ''}|${v.decalSub}|${v.badgeRing ?? ''}`,
      fill: v.textColor,
      outline: v.logoStroke ?? '#11161b',
      shadow: v.logoShadow,
      stripeA: v.stripeColor,
      stripeB: v.swashColor,
      sub: v.subColor ?? v.stripeColor,
      subText: v.decalSub,
      stripeCount: 2,
      badgeBg: '#10151b',
      badgeRing: v.badgeRing ?? v.textColor,
      badgeText: '#f4f7fa',
    };
  }, [decorated, mir, liv.primary, liv.secondary, liv.accent, pattern, v]);

  return (
    <PickGroup slot="bodywork" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
      {/* slim fuel tank (gloss black plastic, body colour when a custom decor is active) */}
      {showTank && (
        <>
          {tank}
          {/* fuel filler cap with ring and six bolts */}
          <Cyl radius={0.044} height={0.012} pos={[0.285, 0.878, 0]} radial={26} mat={MAT.plasticBlack} />
          <Cyl radius={0.036} height={0.014} pos={[0.285, 0.887, 0]} radial={24} mat={MAT.aluDark} />
          <Cyl radius={0.02} height={0.012} pos={[0.285, 0.896, 0]} radial={18} mat={MAT.steelDark} />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2 + 0.3;
            return <Cyl key={i} radius={0.0042} height={0.008} pos={[0.285 + Math.cos(a) * 0.04, 0.887, Math.sin(a) * 0.04]} radial={6} mat={MAT.steel} />;
          })}
          {/* tank vent + fuel petcock under the tank */}
          <Cyl radius={0.014} height={0.024} pos={[0.4, 0.735, 0.02]} radial={12} mat={MAT.aluDark} />
          <Cyl radius={0.01} height={0.012} pos={[0.4, 0.721, 0.036]} rot={[0, 0, Math.PI / 2]} radial={10} mat={MAT.plasticBlack} />
          {/* carbon-look tank top pad in front of the seat nose */}
          <RB size={[0.07, 0.008, 0.09]} pos={[0.215, 0.884, 0]} rot={[0, 0, -0.1]} radius={0.004} mat={MAT.plasticMatte} />
          {/* filler cap hinge, lock slot, overflow hose and rubber tank mounts */}
          <RB size={[0.018, 0.007, 0.024]} pos={[0.333, 0.892, 0]} radius={0.003} mat={MAT.steelDark} />
          <RB size={[0.005, 0.004, 0.015]} pos={[0.285, 0.897, 0]} radius={0.0015} mat={MAT.plasticBlack} />
          <Tube points={[[0.303, 0.889, 0.02], [0.325, 0.867, 0.045], [0.35, 0.855, 0.072], [0.37, 0.848, 0.086]]} radius={0.003} mat={MAT.rubberHose} segments={16} radial={6} />
          {[-1, 1].map((sd) => (
            <Cyl key={`tm${sd}`} radius={0.011} height={0.014} pos={[0.03, 0.743, sd * 0.05]} rot={[Math.PI / 2, 0, 0]} radial={10} mat={MAT.steelDark} />
          ))}
        </>
      )}

      {/* radiator shrouds with the big diagonal RIEJU graphic */}
      {showShrouds &&
        [-1, 1].map((side) => (
          <group key={side}>
            <Extrude shape={shroudShape} depth={0.032} bevel={0.012} bevelSeg={4} mat={bodyMat} pos={[0, 0, side * 0.088]} />
            {/* raised outer island of the shroud for a sculpted, layered profile */}
            <Extrude shape={shroudIsland} depth={0.02} bevel={0.008} bevelSeg={3} mat={bodyMat} pos={[0, 0, side * 0.108]} />
            {/* dark radiator duct tucked behind the shroud */}
            <RB size={[0.2, 0.095, 0.02]} pos={[0.25, 0.675, side * 0.066]} radius={0.01} mat={MAT.plasticMatte} />
            {/* carbon-look vent insert at the lower front edge with slats */}
            <Extrude shape={ventShape} depth={0.005} bevel={0} mat={ventMat} pos={[0, 0, side * (outerShroud + 0.0008)]} />
            {[0.22, 0.42, 0.62, 0.82].map((t) => (
              <RB key={t} size={[0.008, 0.062, 0.004]} pos={[0.225 + t * 0.15, 0.576 + t * 0.164, side * (outerShroud + 0.0032)]} rot={[0, 0, 0.8]} radius={0.003} mat={ventSlatMat} />
            ))}
            {/* graphic slash at the front wedge */}
            <Extrude shape={frontSlash} depth={0.004} bevel={0} mat={slashMat} pos={[0, 0, side * (outerShroud + 0.001)]} />
            {/* full factory livery: stripes, big diagonal RIEJU wordmark, model line and 50 roundel */}
            <GraphicDecal
              id={`rieju-shroud-${shroudSpec.key}`}
              px={[SHROUD_TEX.w, SHROUD_TEX.h]}
              width={SHROUD_TEX.x1 - SHROUD_TEX.x0}
              height={SHROUD_TEX.y1 - SHROUD_TEX.y0}
              pos={[0.15, 0.7, side * (outerShroud + 0.0068)]}
              rot={sideRot(side, 0)}
              draw={(ctx, w, h) => drawShroudLivery(ctx, w, h, shroudSpec)}
            />
            {/* shroud bolts and edge rivets */}
            <Bolt pos={[0.39, 0.788, side * (outerShroud + 0.001)]} rot={[Math.PI / 2, 0, 0]} r={0.005} h={0.008} mat={MAT.steelDark} />
            <Bolt pos={[0.085, 0.792, side * (outerShroud + 0.001)]} rot={[Math.PI / 2, 0, 0]} r={0.005} h={0.008} mat={MAT.steelDark} />
            <Bolt pos={[-0.09, 0.728, side * (outerShroud + 0.001)]} rot={[Math.PI / 2, 0, 0]} r={0.005} h={0.008} mat={MAT.steelDark} />
            <Bolt pos={[0.225, 0.83, side * (outerShroud + 0.001)]} rot={[Math.PI / 2, 0, 0]} r={0.0038} h={0.007} mat={MAT.steelDark} />
            <Bolt pos={[-0.02, 0.787, side * (outerShroud + 0.001)]} rot={[Math.PI / 2, 0, 0]} r={0.0038} h={0.007} mat={MAT.steelDark} />
            <Bolt pos={[0.3, 0.688, side * (outerShroud + 0.001)]} rot={[Math.PI / 2, 0, 0]} r={0.0038} h={0.007} mat={MAT.steelDark} />
          </group>
        ))}

      {/* rear side panels with graphics, vents and tail extension */}
      {showPanels &&
        [-1, 1].map((side) => (
          <group key={side}>
            <Extrude shape={innerPanelShape} depth={0.02} bevel={0.006} bevelSeg={3} mat={MAT.plasticMatte} pos={[0, 0, side * 0.058]} />
            <Extrude shape={sideShape} depth={0.022} bevel={0.008} bevelSeg={4} mat={bodyMat} pos={[0, 0, side * 0.08]} />
            <Extrude shape={sideIsland} depth={0.009} bevel={0.005} bevelSeg={3} mat={bodyMat} pos={[0, 0, side * 0.091]} />
            {/* long accent ribbon under the seat edge + companion stripe and tail slash */}
            <Extrude shape={rearRibbon} depth={0.004} bevel={0} mat={slashMat} pos={[0, 0, side * outerSide]} />
            <Extrude shape={rearRibbon2} depth={0.004} bevel={0} mat={stripeMat} pos={[0, 0, side * (outerSide + 0.0005)]} />
            <Extrude shape={rearSlash} depth={0.004} bevel={0} mat={slashMat} pos={[0, 0, side * outerSide]} />
            {mir && (
              <Extrude shape={rearRibbon2} depth={0.003} bevel={0} mat={paint('#39d3c8', { metal: 0.45 })} pos={[0, 0, side * (outerSide + 0.0012)]} />
            )}
            {stripes && (
              <RB size={[0.2, 0.014, 0.005]} pos={[-0.4, 0.782, side * (outerSide + 0.004)]} rot={[0, 0, pattern === 'stripes' ? 0.1 : -0.42]} radius={0.003} mat={stripeMat} />
            )}
            <TextDecal
              text={v.sideLabel}
              width={v.sideLabel.length > 2 ? 0.09 : 0.115}
              height={0.034}
              pos={[-0.47, 0.762, side * (outerSide + 0.004)]}
              rot={sideRot(side, deg(6))}
              color={decalColor}
              stroke={logoStrokeColor}
              strokeWidth={logoStrokeColor ? 0.06 : 0}
              font="display"
              italic
            />
            {v.tailTitle && !mir && (
              <TextDecal
                text={v.tailTitle}
                width={0.1}
                height={0.02}
                pos={[-0.60, 0.796, side * (outerSide + 0.004)]}
                rot={sideRot(side, deg(6))}
                color={decalColor}
                stroke={logoStrokeColor}
                strokeWidth={logoStrokeColor ? 0.05 : 0}
                font="display"
                italic
              />
            )}
            <TextDecal
              text="RIEJU"
              width={0.075}
              height={0.017}
              pos={[-0.71, 0.836, side * (outerSide + 0.004)]}
              rot={sideRot(side, deg(7))}
              color={decalColor}
              stroke={logoStrokeColor}
              strokeWidth={logoStrokeColor ? 0.05 : 0}
              opacity={0.95}
              font="display"
              italic
            />
            {mir && (
              <TextDecal text="TROPHY" width={0.13} height={0.03} pos={[-0.575, 0.79, side * (outerSide + 0.004)]} rot={sideRot(side, deg(6))} color="#9a6bff" font="display" italic />
            )}
            {/* vent slots near the tail */}
            <RB size={[0.05, 0.01, 0.006]} pos={[-0.62, 0.7975, side * (outerSide + 0.002)]} rot={[0, 0, deg(6)]} radius={0.004} mat={MAT.plasticBlack} />
            <RB size={[0.03, 0.008, 0.006]} pos={[-0.56, 0.7805, side * (outerSide + 0.002)]} rot={[0, 0, deg(6)]} radius={0.003} mat={MAT.plasticBlack} />
            {/* white type sticker on the lower flank */}
            <group position={[-0.315, 0.714, side * (outerSide + 0.0012)]} rotation={[0, 0, deg(12)]}>
              <RB size={[0.064, 0.032, 0.002]} radius={0.002} mat={MAT.plasticWhite} />
              <TextDecal text="MRT 50 SM" width={0.054} height={0.012} pos={[0, 0.005, side * 0.0018]} rot={side < 0 ? [0, Math.PI, 0] : [0, 0, 0]} color="#15181c" font="condensed" weight={900} italic={false} />
              <TextDecal text="50 cm³ · 2T" width={0.042} height={0.0078} pos={[0, -0.008, side * 0.0018]} rot={side < 0 ? [0, Math.PI, 0] : [0, 0, 0]} color="#2c3238" font="sans" weight={800} italic={false} />
            </group>
            {/* panel bolts */}
            <Bolt pos={[-0.13, 0.762, side * (outerSide + 0.001)]} rot={[Math.PI / 2, 0, 0]} r={0.005} h={0.008} mat={MAT.steelDark} />
            <Bolt pos={[-0.36, 0.79, side * (outerSide + 0.001)]} rot={[Math.PI / 2, 0, 0]} r={0.005} h={0.008} mat={MAT.steelDark} />
            <Bolt pos={[-0.75, 0.848, side * (outerSide + 0.001)]} rot={[Math.PI / 2, 0, 0]} r={0.0045} h={0.008} mat={MAT.steelDark} />
          </group>
        ))}
    </PickGroup>
  );
}

/* ------------------------------------------------------------------ */
/* Seat                                                                */
/* ------------------------------------------------------------------ */

function RiejuSeat({
  v,
  state,
  liv,
  selectedSlot,
  onSelectSlot,
}: {
  v: Variant;
  state: KitState;
  liv: ReturnType<typeof liveryFor>;
  selectedSlot?: string | null;
  onSelectSlot?: (slot: string) => void;
}) {
  const removed = state.seat === 'removed';
  const comfort = state.seat === 'alt';
  const d = v.seatY - 0.87;
  const decorated = liv.decorated;
  /* slim banana saddle: base top line per station, then converted to centre/half-height */
  const stations: LoftStation[] = useMemo(() => {
    const base: [number, number, number, number][] = [
      [-0.8, 0.893, 0.012, 0.024],
      [-0.765, 0.902, 0.02, 0.04],
      [-0.7, 0.906, 0.024, 0.052],
      [-0.63, 0.899, 0.026, 0.058],
      [-0.51, 0.889, 0.027, 0.064],
      [-0.35, 0.885, 0.028, 0.07],
      [-0.23, 0.879, 0.027, 0.071],
      [-0.12, 0.862, 0.024, 0.068],
      [-0.05, 0.862, 0.023, 0.066],
      [0.04, 0.876, 0.023, 0.064],
      [0.1, 0.88, 0.022, 0.061],
      [0.145, 0.866, 0.018, 0.055],
      [0.172, 0.848, 0.014, 0.045],
    ];
    return base.map(([x, top, h, w]) => {
      const lift = comfort && x < -0.28 ? 0.026 * Math.min(1, (-0.28 - x) / 0.12) : 0;
      return { x, y: top - h + d + lift, h: h + (lift ? 0.004 : 0), w, camber: 0.004 };
    });
  }, [d, comfort]);
  const stripe = useMemo(() => {
    const xs: [number, number, number][] = [
      [-0.75, 0.9, 0.05],
      [-0.63, 0.898, 0.06],
      [-0.51, 0.888, 0.07],
      [-0.35, 0.884, 0.077],
      [-0.23, 0.878, 0.078],
      [-0.12, 0.862, 0.074],
      [-0.05, 0.862, 0.07],
      [0.04, 0.876, 0.066],
      [0.1, 0.88, 0.062],
    ];
    return xs.map(([x, top, w]) => ({ x, y: top + d + 0.0006, h: 0.002, w: Math.min(0.024, w * 0.3), camber: 0.004 }));
  }, [d]);
  if (removed) return null;
  const mir = v.iridescent && !decorated;
  const bandMat = (c: string) => paint(c, { metal: 0.45, rough: 0.28 });
  const topAt = (x: number) => {
    const S = stations;
    for (let i = 0; i < S.length - 1; i++) {
      if (x >= S[i].x && x <= S[i + 1].x) {
        const t = (x - S[i].x) / Math.max(1e-6, S[i + 1].x - S[i].x);
        const h = S[i].h + (S[i + 1].h - S[i].h) * t;
        return {
          y: S[i].y + (S[i + 1].y - S[i].y) * t + h,
          h,
          w: S[i].w + (S[i + 1].w - S[i].w) * t,
        };
      }
    }
    const s = x < S[0].x ? S[0] : S[S.length - 1];
    return { y: s.y + s.h, h: s.h, w: s.w };
  };
  return (
    <PickGroup slot="seat" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
      <Loft stations={stations} mat={SEAT_MAT} seg={20} power={2.55} />
      {/* stitched seam piping along both flanks + cross seams across the saddle top */}
      {[-1, 1].map((sd) => (
        <Tube
          key={`seam${sd}`}
          points={[-0.785, -0.72, -0.64, -0.54, -0.42, -0.3, -0.2, -0.1, 0.0, 0.07, 0.135].map((x) => {
            const tp = topAt(x);
            return [x, tp.y - 0.48 * tp.h - 0.003, sd * tp.w * 0.92] as Vec3;
          })}
          radius={0.0014}
          mat={SEAM_MAT}
          segments={40}
          radial={5}
        />
      ))}
      {[-0.6, -0.52, -0.44, -0.36, -0.28, -0.2, -0.03, 0.05, 0.115].map((x) => {
        const tp = topAt(x);
        const hw = tp.w * 0.42;
        return <Rod key={`cs${x}`} a={[x, tp.y - 0.0012, -hw]} b={[x, tp.y - 0.0012, hw]} r={0.0015} mat={SEAM_DARK} radial={5} />;
      })}
      {/* seat pan lip under the saddle */}
      <Loft stations={stations.map((st) => ({ x: st.x, y: st.y - st.h - 0.004, h: 0.008, w: st.w * 0.92, camber: 0.002 }))} mat={MAT.plasticMatte} seg={14} power={3} />
      {/* Mirage: printed graphic bands running across the seat top */}
      {mir && (
        <>
          <Loft stations={stripe} mat={bandMat('#7a3cff')} seg={12} z={-0.05} />
          <Loft stations={stripe} mat={bandMat('#24c8d8')} seg={12} z={0} />
          <Loft stations={stripe} mat={bandMat('#4fd36b')} seg={12} z={0.05} />
          {[-1, 1].map((sd) => (
            <group key={sd}>
              <TextDecal text="RIEJU" width={0.115} height={0.02} pos={[-0.16, 0.84 + d, sd * 0.0785]} rot={sideRot(sd, deg(-2))} color="#eef2ff" font="display" italic />
              <TextDecal text="TROPHY" width={0.095} height={0.016} pos={[-0.46, 0.852 + d, sd * 0.0745]} rot={sideRot(sd, deg(-5))} color="#dfe6ff" font="sans" weight={800} italic={false} />
            </group>
          ))}
        </>
      )}
      {/* embossed RIEJU lettering on the seat flanks */}
      {!mir &&
        [-1, 1].map((sd) => (
          <TextDecal key={`se${sd}`} text="RIEJU" width={0.105} height={0.019} pos={[-0.2, 0.836 + d, sd * 0.0785]} rot={sideRot(sd, deg(-2))} color="#e2e7eb" opacity={0.92} font="display" italic />
        ))}
      {/* seat mounting bolts / side tabs */}
      {[-1, 1].map((sd) => (
        <group key={`sb${sd}`}>
          <Bolt pos={[-0.665, 0.884 + d, sd * 0.05]} rot={[Math.PI / 2, 0, 0]} r={0.0055} h={0.008} mat={MAT.steelDark} />
          <Bolt pos={[0.13, 0.858 + d, sd * 0.055]} rot={[Math.PI / 2, 0, 0]} r={0.0045} h={0.008} mat={MAT.steelDark} />
        </group>
      ))}
      {/* comfort variant: raised pillion step with stitched panel and piping */}
      {comfort && (
        <>
          {[-1, 1].map((sd) => (
            <Rod key={sd} a={[0.02, 0.874 + d, sd * 0.074]} b={[-0.64, 0.894 + d, sd * 0.062]} r={0.0035} mat={paint(decorated ? liv.accent : v.accent, { metal: 0.2 })} radial={8} />
          ))}
          <RB size={[0.26, 0.012, 0.088]} pos={[-0.5, 0.908 + d, 0]} radius={0.006} mat={MAT.seatGrey} />
        </>
      )}
    </PickGroup>
  );
}

/* ------------------------------------------------------------------ */
/* Mirrors                                                             */
/* ------------------------------------------------------------------ */

function RiejuMirrors({
  state,
  barX,
  barY,
  barHalf,
  rise,
  sweep,
  selectedSlot,
  onSelectSlot,
}: {
  state: KitState;
  barX: number;
  barY: number;
  barHalf: number;
  rise: number;
  sweep: number;
  selectedSlot?: string | null;
  onSelectSlot?: (slot: string) => void;
}) {
  /* slim teardrop mirror housing + glass (2D outline, extruded and turned to face the rider) */
  const housing = useMemo(
    () => smoothShape([[-0.028, 0.0], [-0.025, 0.03], [-0.008, 0.05], [0.014, 0.047], [0.028, 0.02], [0.027, -0.018], [0.008, -0.044], [-0.012, -0.038]]),
    [],
  );
  const glassShape = useMemo(
    () => smoothShape([[-0.021, 0.0], [-0.019, 0.023], [-0.006, 0.039], [0.011, 0.037], [0.021, 0.015], [0.02, -0.014], [0.006, -0.034], [-0.009, -0.03]]),
    [],
  );
  if (state.mirrors === 'removed' || state.handlebar === 'removed') return null;
  const topY = barY + rise;
  const barEnd = state.mirrors === 'alt';
  return (
    <PickGroup slot="mirrors" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
      {[-1, 1].map((side) => {
        const mx = barEnd ? barX - sweep - 0.012 : barX - 0.068;
        const my = barEnd ? topY + 0.06 : topY + 0.066;
        const mz = side * (barEnd ? barHalf + 0.03 : 0.298);
        const scale = barEnd ? 0.58 : 0.64;
        const stalkA: Vec3 = barEnd ? [barX - sweep - 0.006, topY + 0.004, side * (barHalf - 0.004)] : [barX - sweep * 0.42, topY + 0.006, side * 0.242];
        const stalkB: Vec3 = barEnd ? [mx, my - 0.028 * scale, mz] : [mx - 0.004, my - 0.03 * scale, mz - side * 0.004];
        return (
          <group key={side}>
            <Tube
              points={barEnd ? [stalkA, stalkB] : [stalkA, [barX - sweep * 0.58 - 0.008, topY + 0.036, side * 0.276], stalkB]}
              radius={0.0045}
              mat={MAT.steelDark}
              segments={barEnd ? 4 : 14}
              radial={8}
            />
            <Cyl radius={0.008} height={0.014} pos={stalkA} radial={10} mat={MAT.blackAno} />
            <mesh position={[stalkA[0], stalkA[1] + 0.005, stalkA[2]]} material={MAT.rubberSoft}>
              <torusGeometry args={[0.0095, 0.003, 8, 14]} />
            </mesh>
            <Bolt pos={[stalkA[0], stalkA[1] + 0.002, stalkA[2]]} r={0.0042} h={0.008} mat={MAT.steel} />
            <group position={[mx, my, mz]} rotation={[0, side * 0.34, 0]}>
              <group rotation={[0, Math.PI / 2, 0]} scale={[scale, scale, scale]}>
                <Extrude shape={housing} depth={0.03} bevel={0.009} bevelSeg={3} mat={MAT.plasticBlack} pos={[0, 0, 0.002]} />
                <Extrude shape={glassShape} depth={0.006} bevel={0.002} mat={MAT.mirrorGlass} pos={[0, 0, -0.0165]} />
                <Cyl radius={0.007} height={0.012} pos={[0.008, -0.034, -0.017]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steelDark} />
              </group>
            </group>
          </group>
        );
      })}
    </PickGroup>
  );
}

/* ------------------------------------------------------------------ */
/* Complete model                                                      */
/* ------------------------------------------------------------------ */

export function RiejuMrt50({ slug, state, decor, selectedSlot, onSelectSlot }: KitProps) {
  const v = VARIANTS[slug] ?? VARIANTS['rieju-mrt-50-sm-trophy-mirage'];
  const meta = RIEJU_MODELS[slug]?.meta ?? RIEJU_MODELS['rieju-mrt-50-sm-trophy-mirage'].meta;
  const liv = liveryFor(meta, decor);
  const decorated = liv.decorated;
  const pattern = decor?.pattern ?? null;
  const frontX = v.wheelbase / 2;
  const rearX = -frontX;
  const drop = v.seatY - 0.87;

  const paints = useMemo(
    () => ({
      body: paint(liv.primary, { metal: v.matte ? 0.1 : 0.42, matte: v.matte && !decorated }),
      secondary: paint(liv.secondary, { metal: 0.38 }),
      accent: paint(liv.accent, { metal: 0.38 }),
    }),
    [liv.primary, liv.secondary, liv.accent, v.matte, decorated],
  );
  const iridMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#5b46ff',
        metalness: 0.78,
        roughness: 0.22,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        iridescence: 1,
        iridescenceIOR: 1.8,
        iridescenceThicknessRange: [180, 640],
        envMapIntensity: 1.35,
      }),
    [],
  );
  const bodyMat: Mat = paints.body;
  const accentMat = paints.accent;
  const stripeMat = paints.secondary;
  const frameMat = MAT.frameBlack;

  /* fork + steering geometry */
  const forkLen = v.forkLen;
  const forkTopPt = forkPoint(frontX, FRONT_Y, RAKE, forkLen, 1);
  const topPt = forkPoint(frontX, FRONT_Y, RAKE, forkLen, 0.965);
  const barX = topPt[0] - 0.004;
  const barY = topPt[1] + 0.026;
  const rise = 0.046;
  const sweep = 0.065;
  const barHalf = 0.4;
  const clip = state.handlebar === 'alt';
  const forkUsd = v.forkUsd || state.suspension === 'alt';
  const forkUpper = state.suspension === 'alt' ? (v.forkKind === 'gold' ? MAT.alu : MAT.gold) : v.forkUpper;
  const forkLower = state.suspension === 'alt' ? (v.forkKind === 'gold' ? MAT.blackAno : MAT.aluDark) : v.forkLower;
  const forkClamp = state.suspension === 'alt' ? MAT.aluDark : v.forkClamp;
  const forkCap = state.suspension === 'alt' ? (v.forkKind === 'gold' ? MAT.alu : MAT.gold) : v.forkCap;
  /* All MRT 50 SM variants use the angular supermoto mask (2026 LED mask). */
  const maskStyle: 'sharp' | 'classic' = 'sharp';
  const maskX = frontX - 0.196;
  const maskY = forkTopPt[1] - 0.076;

  /* wheels */
  const altWheel = state.wheels === 'alt';
  const wheelStyle = altWheel ? (v.wheelStyle === 'spoke' ? 'cast' : 'spoke') : v.wheelStyle;
  const spokeMode = wheelStyle === 'spoke';
  const rimColor = altWheel ? '#c9a23c' : v.rimColor;
  const spokeColor = altWheel ? '#d4d8db' : v.spokeColor;
  const hubColor = altWheel ? '#c9a23c' : v.hubColor;
  const rimMat = anodized(rimColor, 0.3);
  const faceMat = metal(spokeColor, 0.34);
  const hubMat = spokeMode ? anodized(hubColor, 0.36) : faceMat;
  const rimStripe = altWheel ? '#c9a23c' : v.rimStripe;
  const frontTyreKind: TyreKind = state.tires === 'alt' ? 'semi' : 'street';
  const showTyres = state.tires !== 'removed';
  const showRims = state.wheels !== 'removed';
  const frontRimW = 0.07;
  const rearRimW = 0.088;

  /* brakes */
  const altBrakes = state.brakes === 'alt';
  const frontDiscR = altBrakes ? 0.15 : v.frontDisc;
  const rearDiscR = altBrakes ? 0.105 : v.rearDisc;
  const frontWave = altBrakes || v.wave;
  const frontRadial = altBrakes || v.radial;
  const frontCaliper = altBrakes ? (v.caliper === MAT.caliperRed ? MAT.caliperGold : MAT.caliperRed) : v.caliper;
  const frontBrake: BrakeSpec = { radius: frontDiscR, wave: frontWave, side: 'right', radial: frontRadial, caliper: frontCaliper, caliperAngle: 152 };
  const rearBrake: BrakeSpec = { radius: rearDiscR, wave: altBrakes || v.wave, side: 'right', caliper: frontCaliper, caliperAngle: 40 };
  const showBrakes = state.brakes !== 'removed';
  const calX = frontX + Math.cos(deg(152)) * frontDiscR;
  const calY = FRONT_Y + Math.sin(deg(152)) * frontDiscR;
  const rearCalX = rearX + Math.cos(deg(40)) * rearDiscR;
  const rearCalY = REAR_Y + Math.sin(deg(40)) * rearDiscR;

  /* drivetrain + suspension + fender */
  const sprocketR = state.drivetrain === 'gear45' ? 0.104 : 0.094;
  const goldDrive = state.drivetrain === 'gold' || Boolean(v.chainGold);
  const showDrive = state.drivetrain !== 'removed' && showRims;
  const showSuspension = state.suspension !== 'removed';
  const showFender = state.fender !== 'removed';
  const fenderShort = state.fender === 'alt';
  const swingMat = v.alloySwingarm ? MAT.aluBrushed : MAT.frameBlack;
  const swingAdj = v.alloySwingarm ? MAT.aluDark : MAT.steelDark;
  const silMode = state.exhaust === 'removed' ? 'removed' : state.exhaust === 'stock' ? 'stock' : state.exhaust;

  /* mirror anchor follows the selected handlebar layout */
  const mir = clip
    ? { x: topPt[0] - 0.055, y: forkTopPt[1] - 0.15, half: 0.42, rise: 0, sweep: 0.02 }
    : { x: barX, y: barY, half: barHalf, rise, sweep };
  const topY = barY + rise;
  const brakeStart: Vec3 = clip ? [topPt[0] - 0.06, forkTopPt[1] - 0.12, 0.26] : [barX - sweep + 0.02, topY + 0.028, 0.21];
  const clutchStart: Vec3 = clip ? [topPt[0] - 0.06, forkTopPt[1] - 0.12, -0.26] : [barX - sweep + 0.02, topY + 0.028, -0.21];

  const frontHubW = 0.105;
  const rearHubW = 0.13;

  /* front fender: high-mounted, angular supermoto blade over the 17" front wheel */
  const fenderShape = useMemo(() => {
    const top: [number, number][] = fenderShort
      ? [[-0.155, 0.672], [-0.085, 0.706], [0.0, 0.718], [0.085, 0.71], [0.16, 0.69], [0.225, 0.668]]
      : [[-0.155, 0.678], [-0.075, 0.708], [0.02, 0.717], [0.115, 0.71], [0.205, 0.688], [0.28, 0.657]];
    const bottom: [number, number][] = fenderShort
      ? [[0.212, 0.652], [0.15, 0.67], [0.085, 0.68], [0.0, 0.69], [-0.07, 0.677], [-0.15, 0.656]]
      : [[0.268, 0.64], [0.21, 0.662], [0.12, 0.682], [0.025, 0.69], [-0.065, 0.677], [-0.145, 0.656]];
    return polygon([...top, ...bottom].map(([dx, y]) => [frontX + dx, y] as [number, number]));
  }, [frontX, fenderShort]);
  const fenderRidgeShape = useMemo(() => {
    const top: [number, number][] = fenderShort
      ? [[-0.11, 0.694], [-0.05, 0.714], [0.01, 0.722], [0.08, 0.713], [0.135, 0.698], [0.172, 0.682]]
      : [[-0.1, 0.696], [-0.05, 0.712], [0.025, 0.72], [0.10, 0.713], [0.18, 0.694], [0.245, 0.669]];
    const bottom: [number, number][] = fenderShort
      ? [[0.16, 0.672], [0.118, 0.686], [0.065, 0.697], [0.01, 0.703], [-0.05, 0.694], [-0.1, 0.677]]
      : [[0.225, 0.658], [0.17, 0.68], [0.10, 0.695], [0.03, 0.702], [-0.045, 0.694], [-0.095, 0.68]];
    return polygon([...top, ...bottom].map(([dx, y]) => [frontX + dx, y] as [number, number]));
  }, [frontX, fenderShort]);
  const fenderSlashShape = useMemo(
    () =>
      fenderShort
        ? polygon([[frontX + 0.185, 0.686], [frontX + 0.222, 0.666], [frontX + 0.208, 0.652], [frontX + 0.172, 0.672]])
        : polygon([[frontX + 0.238, 0.672], [frontX + 0.276, 0.652], [frontX + 0.262, 0.638], [frontX + 0.226, 0.658]]),
    [frontX, fenderShort],
  );

  /* fork guards on the lower legs */
  const guardMid = forkPoint(frontX, FRONT_Y, RAKE, forkLen, 0.27);
  const forkGuardShape = useMemo(
    () => polygon([[-0.043, -0.12], [-0.05, 0.0], [-0.038, 0.105], [-0.016, 0.146], [0.016, 0.146], [0.038, 0.1], [0.048, 0.0], [0.042, -0.1], [0.022, -0.14], [-0.016, -0.144]]),
    [],
  );
  const forkGuardRib = useMemo(
    () => polygon([[-0.021, -0.105], [-0.025, 0.0], [-0.017, 0.092], [-0.005, 0.118], [0.007, 0.118], [0.018, 0.084], [0.025, 0.0], [0.02, -0.09], [0.008, -0.118], [-0.008, -0.12]]),
    [],
  );
  const forkGuardSlash = useMemo(() => polygon([[0.01, 0.12], [0.043, 0.075], [0.038, 0.015], [0.013, 0.068]]), []);
  const guardMat: Mat =
    v.guard === 'body'
      ? bodyMat
      : v.guard === 'red'
        ? paint('#c4201f', { metal: 0.4, rough: 0.3 })
        : v.guard === 'irid'
          ? iridMat
          : MAT.plasticBlack;
  const guardRibMat: Mat = v.guard === 'irid' ? MAT.blackAno : v.guard === 'red' ? paint('#8f1414', { metal: 0.35, rough: 0.36 }) : MAT.plasticDark;
  const guardTextColor = v.guard === 'body' ? '#15181b' : '#f2f5f8';
  const guardSlashMat: Mat = v.guard === 'body' ? accentMat : v.guard === 'black' ? paint('#7d90a4', { metal: 0.32, rough: 0.36 }) : MAT.blackAno;
  const fenderAccentMat: Mat = v.iridescent && !decorated ? iridMat : paint(decorated ? liv.accent : v.swashColor, { metal: 0.38, rough: 0.32 });
  /* flank graphic of the front fender: twin stripes + small RIEJU wordmark */
  const fenderGraphicSpec: FenderGraphicSpec = useMemo(() => {
    if (decorated) {
      return { key: `decor|${liv.secondary}|${liv.accent}`, stripeA: liv.accent, stripeB: liv.secondary, text: liv.accent };
    }
    if (v.iridescent) {
      return { key: 'mirage', stripeA: '#24c8d8', stripeB: '#7a3cff', text: '#5fd8ff' };
    }
    return { key: `v|${v.swashColor}|${v.stripeColor}|${v.textColor}`, stripeA: v.swashColor, stripeB: v.stripeColor, text: v.textColor };
  }, [decorated, liv.secondary, liv.accent, v.iridescent, v.swashColor, v.stripeColor, v.textColor]);

  /* tail fender/tip (body colour) following the seat line – shorter and steeper */
  const tailStations: LoftStation[] = useMemo(
    () => [
      { x: -0.905, y: 0.895 + drop, h: 0.008, w: 0.016, camber: 0.002 },
      { x: -0.87, y: 0.89 + drop, h: 0.014, w: 0.032, camber: 0.003 },
      { x: -0.82, y: 0.882 + drop, h: 0.02, w: 0.052, camber: 0.004 },
      { x: -0.76, y: 0.876 + drop, h: 0.024, w: 0.062, camber: 0.004 },
      { x: -0.67, y: 0.878 + drop, h: 0.026, w: 0.067, camber: 0.004 },
      { x: -0.575, y: 0.878 + drop, h: 0.028, w: 0.07, camber: 0.004 },
    ],
    [drop],
  );

  /* black licence-plate bracket arm sloping down behind the tail, with an elongated slot (photo) */
  const licenceArmShape = useMemo(() => {
    const s = polygon([[-0.872, 0.9 + drop], [-0.84, 0.882 + drop], [-0.972, 0.686 + drop], [-1.004, 0.706 + drop]]);
    const cx = -0.926;
    const cy = 0.792 + drop;
    const ux = -0.547;
    const uy = -0.837;
    const nx = 0.837;
    const ny = -0.547;
    const hl = 0.05;
    const hw = 0.0075;
    const hole = new THREE.Path(
      ([[1, 1], [-1, 1], [-1, -1], [1, -1]] as [number, number][]).map(
        ([a, b]) => new THREE.Vector2(cx + ux * hl * a + nx * hw * b, cy + uy * hl * a + ny * hw * b),
      ),
    );
    s.holes.push(hole);
    return s;
  }, [drop]);

  const guardShape = useMemo(
    () => smoothShape([[-0.044, -0.008], [-0.033, 0.018], [-0.004, 0.034], [0.042, 0.034], [0.08, 0.02], [0.1, 0.0], [0.078, -0.02], [0.04, -0.03], [0.0, -0.028], [-0.03, -0.022]]),
    [],
  );
  const guardInner = useMemo(
    () => smoothShape([[-0.029, -0.004], [-0.02, 0.012], [0.004, 0.023], [0.038, 0.023], [0.066, 0.012], [0.08, 0.0], [0.062, -0.013], [0.035, -0.021], [0.002, -0.019], [-0.019, -0.015]]),
    [],
  );
  const forkDecalText = v.forkKind === 'gold' ? 'OLLE' : v.forkKind === 'red' ? 'R16V' : v.forkKind === 'silver' ? 'RIEJU' : 'MRT';
  const forkTextColor = v.forkKind === 'silver' ? '#15181b' : '#f2f4f6';
  const swingDecalColor = v.alloySwingarm ? '#15181b' : v.iridescent ? '#c8d2ff' : v.swashColor;

  return (
    <group name={`rieju-mrt50-${slug}`}>
      {/* ======================= FRONT WHEEL ======================= */}
      <PickGroup slot="tires" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
        {showTyres && <Tyre x={frontX} y={FRONT_Y} outerR={F_OUT} rimR={F_RIM} width={0.1} kind={frontTyreKind} />}
      </PickGroup>
      <PickGroup slot="wheels" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
        {showRims &&
          (spokeMode ? (
            <Wheel
              x={frontX}
              y={FRONT_Y}
              outerR={F_OUT}
              rimR={F_RIM}
              width={0.1}
              rimWidth={frontRimW}
              tyre={null}
              rimStyle="spoke"
              rimMat={rimMat}
              spokeMat={faceMat}
              hubMat={hubMat}
              machinedMat={MAT.aluPolished}
              hubWidth={frontHubW}
              brakes={null}
            />
          ) : (
            <Wheel
              x={frontX}
              y={FRONT_Y}
              outerR={F_OUT}
              rimR={F_RIM}
              width={0.1}
              rimWidth={frontRimW}
              tyre={null}
              rimStyle="cast"
              castDesign="y5"
              rimMat={rimMat}
              spokeMat={faceMat}
              hubMat={faceMat}
              machinedMat={MAT.aluPolished}
              hubWidth={frontHubW}
              brakes={null}
            />
          ))}
        {showRims && rimStripe && <RimStripe x={frontX} y={FRONT_Y} rimR={F_RIM} rimWidth={frontRimW} color={rimStripe} />}
      </PickGroup>
      <PickGroup slot="brakes" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
        {showBrakes && <BrakeSet x={frontX} y={FRONT_Y} hubWidth={frontHubW} spec={frontBrake} />}
      </PickGroup>
      {showRims && (
        <>
          <Cyl radius={0.019} height={0.014} pos={[frontX, FRONT_Y, 0.127]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steel} />
          <Cyl radius={0.019} height={0.014} pos={[frontX, FRONT_Y, -0.127]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steel} />
        </>
      )}
      {showBrakes && (
        <>
          <Bolt pos={[calX + 0.022, calY + 0.03, 0.146]} rot={[Math.PI / 2, 0, 0]} r={0.0065} h={0.014} mat={MAT.steel} />
          <Bolt pos={[calX - 0.02, calY - 0.03, 0.146]} rot={[Math.PI / 2, 0, 0]} r={0.0065} h={0.014} mat={MAT.steel} />
          {/* brake-disc carrier bolts on both wheels (visible inside the rotor ring) */}
          {[0, 1].map((wi) => {
            const wx = wi === 0 ? frontX : rearX;
            const wy = wi === 0 ? FRONT_Y : REAR_Y;
            const r = wi === 0 ? frontDiscR : rearDiscR;
            const wz = (wi === 0 ? frontHubW : rearHubW) / 2 + 0.024 + 0.0012;
            return (
              <group key={`rot${wi}`}>
                {[0, 1, 2, 3, 4].map((i) => {
                  const a = (i / 5) * Math.PI * 2 + 0.15;
                  return <Cyl key={i} radius={r * 0.05} height={0.008} pos={[wx + Math.cos(a) * r * 0.2, wy + Math.sin(a) * r * 0.2, wz]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steelDark} />;
                })}
              </group>
            );
          })}
        </>
      )}

      {/* ======================= REAR WHEEL ======================== */}
      <PickGroup slot="tires" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
        {showTyres && <Tyre x={rearX} y={REAR_Y} outerR={R_OUT} rimR={R_RIM} width={0.13} kind={frontTyreKind === 'semi' ? 'semi' : 'street'} />}
      </PickGroup>
      <PickGroup slot="wheels" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
        {showRims &&
          (spokeMode ? (
            <Wheel
              x={rearX}
              y={REAR_Y}
              outerR={R_OUT}
              rimR={R_RIM}
              width={0.13}
              rimWidth={rearRimW}
              tyre={null}
              rimStyle="spoke"
              rimMat={rimMat}
              spokeMat={faceMat}
              hubMat={hubMat}
              machinedMat={MAT.aluPolished}
              hubWidth={rearHubW}
              brakes={null}
            />
          ) : (
            <Wheel
              x={rearX}
              y={REAR_Y}
              outerR={R_OUT}
              rimR={R_RIM}
              width={0.13}
              rimWidth={rearRimW}
              tyre={null}
              rimStyle="cast"
              castDesign="y5"
              rimMat={rimMat}
              spokeMat={faceMat}
              hubMat={faceMat}
              machinedMat={MAT.aluPolished}
              hubWidth={rearHubW}
              brakes={null}
            />
          ))}
        {showRims && rimStripe && <RimStripe x={rearX} y={REAR_Y} rimR={R_RIM} rimWidth={rearRimW} color={rimStripe} />}
      </PickGroup>
      <PickGroup slot="brakes" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
        {showBrakes && <BrakeSet x={rearX} y={REAR_Y} hubWidth={rearHubW} spec={rearBrake} />}
      </PickGroup>

      {/* tyres: sidewall lettering and size marking on both sides, plus valve stems */}
      <group>
        {(showTyres
          ? [
              { x: frontX, y: FRONT_Y, r: F_OUT, half: 0.05, size: '100/80-17', base: 58 },
              { x: rearX, y: REAR_Y, r: R_OUT, half: 0.065, size: '130/70-17', base: 66 },
            ]
          : []
        ).map((wh, wi) => (
          <group key={`tw${wi}`} position={[wh.x, wh.y, 0]}>
            {[-1, 1].map((sd) => (
              <group key={sd}>
                <group rotation={[0, 0, deg(wh.base)]}>
                  <TextDecal
                    text="MITAS"
                    width={0.088}
                    height={0.016}
                    pos={[wh.r - 0.036, 0, sd * (wh.half * 0.97 + 0.0015)]}
                    rot={sd > 0 ? [0, 0, -Math.PI / 2] : [0, Math.PI, Math.PI / 2]}
                    color="#cfd4d7"
                    opacity={0.72}
                    font="display"
                    italic={false}
                  />
                </group>
                <group rotation={[0, 0, deg(wh.base - 92)]}>
                  <TextDecal
                    text={wh.size}
                    width={0.07}
                    height={0.011}
                    pos={[wh.r - 0.034, 0, sd * (wh.half * 0.97 + 0.0015)]}
                    rot={sd > 0 ? [0, 0, -Math.PI / 2] : [0, Math.PI, Math.PI / 2]}
                    color="#c6cbce"
                    opacity={0.58}
                    font="sans"
                    weight={800}
                    italic={false}
                  />
                </group>
              </group>
            ))}
          </group>
        ))}
        {showRims &&
          [
            { x: frontX, y: FRONT_Y, rim: F_RIM, a: 112 },
            { x: rearX, y: REAR_Y, rim: R_RIM, a: 104 },
          ].map((wh, i) => {
            const a = deg(wh.a);
            return (
              <group key={`vs${i}`}>
                <Cyl radius={0.0042} height={0.026} pos={[wh.x + Math.cos(a) * (wh.rim - 0.021), wh.y + Math.sin(a) * (wh.rim - 0.021), 0.012]} rot={[0, 0, a - Math.PI / 2]} radial={8} mat={MAT.plasticBlack} />
                <Cyl radius={0.0054} height={0.008} pos={[wh.x + Math.cos(a) * (wh.rim - 0.035), wh.y + Math.sin(a) * (wh.rim - 0.035), 0.012]} rot={[0, 0, a - Math.PI / 2]} radial={8} mat={MAT.steel} />
              </group>
            );
          })}
      </group>

      {/* ======================= DRIVETRAIN ======================== */}
      <PickGroup slot="drivetrain" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
        {showDrive && (
          <>
            <Sprocket x={rearX} y={REAR_Y} z={CHAIN_Z} radius={sprocketR} teeth={45} mat={goldDrive ? MAT.chainGold : MAT.steelDark} />
            <ChainDrive frontX={-0.02} frontY={0.4} rearX={rearX} rearY={REAR_Y} frontR={0.033} rearR={sprocketR} z={CHAIN_Z} gold={goldDrive} pitch={0.0127} />
            {/* chain guide, upper slider, roller, sprocket carrier and bolts */}
            <RB size={[0.07, 0.05, 0.026]} pos={[-0.44, 0.36, CHAIN_Z - 0.008]} radius={0.012} mat={MAT.plasticBlack} />
            <RB size={[0.18, 0.012, 0.018]} pos={[-0.5, 0.423, CHAIN_Z - 0.01]} rot={[0, 0, -0.14]} radius={0.005} mat={MAT.plasticBlack} />
            <Bolt pos={[-0.405, 0.384, CHAIN_Z - 0.022]} rot={[Math.PI / 2, 0, 0]} r={0.0045} h={0.008} mat={MAT.steel} />
            <Cyl radius={0.021} height={0.026} pos={[-0.3, 0.292, CHAIN_Z - 0.006]} rot={[Math.PI / 2, 0, 0]} radial={12} mat={MAT.rubberSoft} />
            <Cyl radius={0.007} height={0.036} pos={[-0.3, 0.292, CHAIN_Z - 0.006]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steelDark} />
            <Rod a={[-0.245, 0.39, CHAIN_Z - 0.008]} b={[-0.3, 0.31, CHAIN_Z - 0.008]} r={0.006} mat={MAT.steelDark} radial={6} />
            <Rod a={[rearX, REAR_Y, CHAIN_Z]} b={[rearX, REAR_Y, -0.052]} r={0.03} mat={MAT.aluDark} radial={16} />
            {[0, 1, 2, 3, 4].map((i) => {
              const a = (i / 5) * Math.PI * 2 + 0.3;
              return <Bolt key={i} pos={[rearX + Math.cos(a) * 0.045, REAR_Y + Math.sin(a) * 0.045, CHAIN_Z - 0.009]} rot={[Math.PI / 2, 0, 0]} r={0.007} h={0.012} mat={goldDrive ? MAT.chainGold : MAT.steel} />;
            })}
            {/* rear upper chain guard with fixing bolts and sprocket nuts */}
            <RB size={[0.215, 0.012, 0.036]} pos={[-0.562, 0.418, CHAIN_Z - 0.002]} rot={[0, 0, 0.048]} radius={0.005} mat={MAT.plasticBlack} />
            {[-0.5, -0.62].map((bx) => (
              <Bolt key={`cb${bx}`} pos={[bx, 0.418 + (bx + 0.562) * 0.048 + 0.006, CHAIN_Z - 0.021]} rot={[Math.PI / 2, 0, 0]} r={0.0042} h={0.007} mat={MAT.steel} />
            ))}
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const a = (i / 6) * Math.PI * 2 + 0.15;
              return <Cyl key={`sn${i}`} radius={0.0055} height={0.008} pos={[rearX + Math.cos(a) * 0.06, REAR_Y + Math.sin(a) * 0.06, CHAIN_Z - 0.008]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steel} />;
            })}
          </>
        )}
      </PickGroup>

      {/* ======================= SUSPENSION ======================== */}
      <PickGroup slot="suspension" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
        {showSuspension && (
          <>
            <FrontFork
              axleX={frontX}
              axleY={FRONT_Y}
              rakeDeg={RAKE}
              length={forkLen}
              usd={forkUsd}
              legOffset={0.095}
              upperMat={forkUpper}
              lowerMat={forkLower}
              clampMat={forkClamp}
              capMat={forkCap}
              gaiters="none"
            />
            {/* body-coloured fork guards on the lower legs */}
            {[-1, 1].map((sd) => (
              <group key={`fg${sd}`} position={[guardMid[0], guardMid[1], sd * 0.123]} rotation={[0, 0, deg(RAKE)]}>
                <Extrude shape={forkGuardShape} depth={0.016} bevel={0.005} bevelSeg={2} mat={guardMat} />
                <Extrude shape={forkGuardRib} depth={0.006} bevel={0.002} mat={guardRibMat} pos={[0, 0, sd * 0.009]} />
                <Extrude shape={forkGuardSlash} depth={0.003} bevel={0} mat={guardSlashMat} pos={[0, 0, sd * 0.0105]} />
                <TextDecal text="RIEJU" width={0.082} height={0.016} pos={[0.002, 0.012, sd * 0.0145]} rot={sideRot(sd, 0)} color={guardTextColor} font="display" italic />
              </group>
            ))}
            <Monoshock
              top={[-0.13, v.seatY - 0.075]}
              bottom={[-0.19, 0.47]}
              z={0}
              springMat={v.springMat}
              bodyMat={MAT.aluDark}
              reservoir={v.reservoir}
              reservoirSide={1}
              springRadius={0.042}
            />
            {/* shock linkage, rocker and pivot plates */}
            <Rod a={[-0.19, 0.47, 0.028]} b={[-0.265, 0.415, 0.028]} r={0.011} mat={MAT.aluDark} radial={10} />
            <Rod a={[-0.19, 0.47, -0.028]} b={[-0.265, 0.415, -0.028]} r={0.011} mat={MAT.aluDark} radial={10} />
            <RB size={[0.07, 0.04, 0.062]} pos={[-0.2, 0.43, 0]} radius={0.012} mat={frameMat} />
            <Bolt pos={[-0.265, 0.415, 0.04]} rot={[Math.PI / 2, 0, 0]} r={0.0075} h={0.012} mat={MAT.steel} />
            <Bolt pos={[-0.265, 0.415, -0.04]} rot={[Math.PI / 2, 0, 0]} r={0.0075} h={0.012} mat={MAT.steel} />
            {/* second axle-lug pinch bolt and fork top adjuster clickers */}
            {[-1, 1].map((sd) => {
              const lug = forkPoint(frontX, FRONT_Y, RAKE, forkLen, 0.03);
              const tp = forkPoint(frontX, FRONT_Y, RAKE, forkLen, 1.0);
              return (
                <group key={`fk${sd}`}>
                  <Bolt pos={[lug[0] - 0.014, lug[1] + 0.006, sd * 0.116]} rot={[Math.PI / 2, 0, 0]} r={0.0052} h={0.009} mat={MAT.steel} />
                  <Cyl radius={0.0062} height={0.007} pos={[tp[0] - 0.003, tp[1] + 0.027, sd * 0.095]} rot={[0, 0, deg(RAKE)]} radial={10} mat={MAT.goldSoft} />
                </group>
              );
            })}
          </>
        )}
      </PickGroup>

      {/* ======================= SWINGARM + FRAME ================== */}
      <Swingarm
        pivotX={-0.2}
        pivotY={0.43}
        axleX={rearX}
        axleY={REAR_Y}
        armMat={swingMat}
        armWidth={0.064}
        armHeight={0.054}
        armThickness={0.022}
        brace={false}
        adjusterMat={swingAdj}
        chainSide={-1}
      />
      {/* rear axle nut (left), chain adjusters, caliper bracket + hose clips */}
      <Cyl radius={0.018} height={0.014} pos={[rearX, REAR_Y, -0.118]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steelDark} />
      {[-1, 1].map((sd) => (
        <Bolt key={sd} pos={[rearX - 0.05, REAR_Y, sd * 0.081]} rot={[Math.PI / 2, 0, 0]} r={0.0058} h={0.01} mat={MAT.steel} />
      ))}
      {/* chain-adjuster end plates with etched index marks */}
      {[-1, 1].map((sd) => (
        <RB key={`cae${sd}`} size={[0.03, 0.02, 0.004]} pos={[rearX - 0.022, REAR_Y, sd * 0.084]} radius={0.003} mat={MAT.aluDark} />
      ))}
      {[-0.008, 0, 0.008].map((dx) => (
        <RB key={`mk${dx}`} size={[0.0018, 0.012, 0.0012]} pos={[rearX - 0.022 + dx, REAR_Y, 0.0865]} radius={0.0004} mat={MAT.plasticWhite} />
      ))}
      {showBrakes && (
        <>
          <RB size={[0.075, 0.032, 0.018]} pos={[rearX + 0.1, REAR_Y + 0.02, 0.1]} rot={[0, 0, 0.35]} radius={0.008} mat={MAT.aluDark} />
          <Rod a={[rearX + 0.095, REAR_Y + 0.02, 0.092]} b={[rearX + 0.16, REAR_Y + 0.09, 0.088]} r={0.007} mat={MAT.aluDark} radial={8} />
          <Bolt pos={[rearCalX, rearCalY, 0.157]} rot={[Math.PI / 2, 0, 0]} r={0.0065} h={0.012} mat={MAT.steel} />
        </>
      )}

      {/* steering head, perimeter frame spars, cradle and subframe */}
      <Rod a={[0.452, 0.785, 0]} b={[0.4, 0.9, 0]} r={0.028} mat={frameMat} radial={18} />
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <Tube
            points={[[0.43, 0.795, sd * 0.062], [0.34, 0.735, sd * 0.088], [0.2, 0.675, sd * 0.092], [0.05, 0.595, sd * 0.09], [-0.1, 0.52, sd * 0.086], [-0.2, 0.435, sd * 0.082]]}
            radius={0.019}
            mat={frameMat}
            segments={30}
            radial={12}
          />
          <Tube
            points={[[0.425, 0.745, sd * 0.058], [0.39, 0.58, sd * 0.078], [0.29, 0.35, sd * 0.084], [0.1, 0.265, sd * 0.084], [-0.06, 0.3, sd * 0.082], [-0.14, 0.4, sd * 0.08]]}
            radius={0.0155}
            mat={frameMat}
            segments={34}
            radial={12}
          />
          <Tube
            points={[[-0.1, 0.63, sd * 0.07], [-0.28, 0.72, sd * 0.074], [-0.5, 0.82, sd * 0.066], [-0.72, 0.858, sd * 0.048]]}
            radius={0.011}
            mat={frameMat}
            segments={26}
            radial={10}
          />
          <Rod a={[-0.33, 0.755, sd * 0.073]} b={[-0.385, 0.59, sd * 0.1]} r={0.009} mat={frameMat} radial={8} />
          <RB size={[0.06, 0.085, 0.012]} pos={[0.225, 0.38, sd * 0.084]} radius={0.01} mat={frameMat} />
          <RB size={[0.09, 0.07, 0.012]} pos={[0.408, 0.755, sd * 0.07]} rot={[0, 0, -0.65]} radius={0.01} mat={frameMat} />
          <Bolt pos={[0.385, 0.788, sd * 0.08]} rot={[Math.PI / 2, 0, 0]} r={0.006} h={0.01} mat={MAT.steelDark} />
          <Bolt pos={[0.345, 0.732, sd * 0.102]} rot={[Math.PI / 2, 0, 0]} r={0.006} h={0.01} mat={MAT.steelDark} />
        </group>
      ))}
      <Rod a={[-0.2, 0.43, -0.09]} b={[-0.2, 0.43, 0.09]} r={0.019} mat={frameMat} radial={12} />
      <Rod a={[0.1, 0.6, -0.09]} b={[0.1, 0.6, 0.09]} r={0.016} mat={frameMat} radial={12} />
      <Rod a={[-0.5, 0.82, -0.066]} b={[-0.5, 0.82, 0.066]} r={0.01} mat={frameMat} radial={10} />
      <Rod a={[-0.72, 0.858, -0.048]} b={[-0.72, 0.858, 0.048]} r={0.01} mat={frameMat} radial={10} />
      {/* main wiring loom along the right frame spar */}
      <Tube points={[[0.45, 0.85, 0.04], [0.41, 0.79, 0.065], [0.34, 0.72, 0.092], [0.2, 0.64, 0.1], [0.05, 0.56, 0.096], [-0.1, 0.5, 0.09]]} radius={0.006} mat={MAT.hose} segments={30} radial={6} />
      <RB size={[0.014, 0.028, 0.022]} pos={[0.29, 0.68, 0.104]} radius={0.004} mat={MAT.plasticBlack} />
      <RB size={[0.014, 0.028, 0.022]} pos={[0.07, 0.57, 0.104]} radius={0.004} mat={MAT.plasticBlack} />
      {/* swingarm pivot nut and subframe bolts */}
      <Cyl radius={0.017} height={0.012} pos={[-0.2, 0.43, 0.096]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steelDark} />
      {[-1, 1].map((sd) => (
        <group key={`frb${sd}`}>
          <Bolt pos={[-0.5, 0.82, sd * 0.071]} rot={[Math.PI / 2, 0, 0]} r={0.005} h={0.009} mat={MAT.steel} />
          <Bolt pos={[-0.72, 0.858, sd * 0.054]} rot={[Math.PI / 2, 0, 0]} r={0.0045} h={0.008} mat={MAT.steel} />
          <Bolt pos={[-0.335, 0.75, sd * 0.083]} rot={[Math.PI / 2, 0, 0]} r={0.0055} h={0.01} mat={MAT.steelDark} />
        </group>
      ))}

      {/* engine, radiators, airbox, hoses */}
      <RiejuEngine v={v} />

      {/* ======================= EXHAUST =========================== */}
      <RiejuExhaust v={v} mode={silMode} selectedSlot={selectedSlot} onSelectSlot={onSelectSlot} />

      {/* ======================= FRONT FENDER ====================== */}
      <PickGroup slot="fender" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
        {showFender && (
          <>
            {/* slim, sharply tapered supermoto blade with a raised centre crest */}
            <Extrude shape={fenderShape} depth={0.078} bevel={0.013} bevelSeg={4} mat={bodyMat} pos={[0, 0, 0]} />
            <Extrude shape={fenderRidgeShape} depth={0.02} bevel={0.006} bevelSeg={3} mat={bodyMat} pos={[0, 0.002, 0]} />
            {[-1, 1].map((sd) => (
              <group key={sd}>
                {/* tip slash extruded in the model graphics colours */}
                <Extrude shape={fenderSlashShape} depth={0.004} bevel={0} mat={fenderAccentMat} pos={[0, 0, sd * 0.0415]} />
                {/* printed flank graphic: twin stripes following the blade line + small RIEJU wordmark */}
                <GraphicDecal
                  id={`rieju-fender-${fenderGraphicSpec.key}`}
                  px={[768, 192]}
                  width={0.34}
                  height={0.07}
                  pos={[frontX + 0.075, 0.688, sd * 0.0415]}
                  rot={sideRot(sd, 0)}
                  draw={(ctx, w, h) => drawFenderLivery(ctx, w, h, fenderGraphicSpec)}
                />
                {/* small tip lip for depth */}
                <RB size={[0.05, 0.01, 0.01]} pos={[frontX + (fenderShort ? 0.196 : 0.25), fenderShort ? 0.66 : 0.648, sd * 0.036]} rot={[0, 0, -0.35]} radius={0.004} mat={bodyMat} />
              </group>
            ))}
            {/* fender braces from the fork sliders */}
            {[-1, 1].map((sd) => {
              const p = forkPoint(frontX, FRONT_Y, RAKE, forkLen, 0.56);
              return (
                <group key={sd}>
                  <Rod a={[p[0], p[1], sd * 0.1]} b={[frontX - 0.066, 0.672, sd * 0.038]} r={0.0058} mat={MAT.steelDark} radial={8} />
                  <RB size={[0.026, 0.016, 0.026]} pos={[frontX - 0.066, 0.668, sd * 0.038]} radius={0.006} mat={MAT.plasticBlack} />
                </group>
              );
            })}
          </>
        )}
      </PickGroup>

      {/* ======================= REAR FENDER + TAIL ================ */}
      <Loft stations={tailStations} mat={bodyMat} seg={16} power={2.8} />
      {/* black licence-plate bracket arm sloping down behind the tail, round amber reflector, tail light and indicators */}
      <Extrude shape={licenceArmShape} depth={0.026} bevel={0.005} bevelSeg={2} mat={MAT.plasticBlack} />
      <Cyl radius={0.027} height={0.016} pos={[-0.878, 0.878 + drop, 0]} rot={[0, 0, Math.PI / 2]} radial={22} mat={MAT.plasticBlack} />
      <Cyl radius={0.022} height={0.008} pos={[-0.889, 0.878 + drop, 0]} rot={[0, 0, Math.PI / 2]} radial={20} mat={MAT.reflectorAmber} />
      <RB size={[0.032, 0.022, 0.05]} pos={[-0.892, 0.888 + drop, 0]} radius={0.008} mat={MAT.plasticBlack} />
      <RB size={[0.01, 0.014, 0.04]} pos={[-0.908, 0.888 + drop, 0]} radius={0.004} mat={MAT.lensRed} />
      <RB size={[0.006, 0.008, 0.03]} pos={[-0.914, 0.888 + drop, 0]} radius={0.002} mat={MAT.ledRed} />
      {/* plate-holder foot + bolts at the lower end of the arm */}
      <RB size={[0.05, 0.02, 0.075]} pos={[-0.986, 0.694 + drop, 0]} rot={[0, 0, 0.57]} radius={0.006} mat={MAT.plasticBlack} />
      {[-1, 1].map((sd) => (
        <group key={`arm${sd}`}>
          <Bolt pos={[-0.986, 0.694 + drop, sd * 0.039]} rot={[0, 0, Math.PI / 2]} r={0.0048} h={0.01} mat={MAT.steelDark} />
          <Indicator pos={[-0.862, 0.852 + drop, sd * 0.058]} dir={[-0.25, 0.02, sd * 1]} stem={0.04} size={0.018} lensMat={v.blinkersClear ? MAT.ledPos : MAT.lensAmber} />
          <mesh position={[-0.862, 0.852 + drop, sd * 0.06]} material={MAT.rubberSoft}>
            <torusGeometry args={[0.0068, 0.0024, 6, 12]} />
          </mesh>
          <Bolt pos={[-0.8, 0.868 + drop, sd * 0.0985]} rot={[Math.PI / 2, 0, 0]} r={0.004} h={0.008} mat={MAT.steelDark} />
        </group>
      ))}
      {/* inner rear mudguard under the tail */}
      <Loft
        stations={[
          { x: -0.9, y: 0.868 + drop, h: 0.01, w: 0.028, camber: 0.006 },
          { x: -0.84, y: 0.83 + drop, h: 0.012, w: 0.044, camber: 0.01 },
          { x: -0.74, y: 0.775 + drop, h: 0.014, w: 0.056, camber: 0.012 },
          { x: -0.6, y: 0.715 + drop, h: 0.012, w: 0.06, camber: 0.012 },
        ]}
        mat={MAT.plasticMatte}
        seg={14}
        power={3}
      />

      {/* ======================= HEADLIGHT MASK ==================== */}
      {state.lighting !== 'removed' && (
        <RiejuMask
          x={maskX}
          y={maskY}
          style={maskStyle}
          blinkersClear={v.blinkersClear}
          selectedSlot={selectedSlot}
          onSelectSlot={onSelectSlot}
          bodyMat={bodyMat}
          sailMat={v.iridescent && !decorated ? iridMat : bodyMat}
          accentMat={v.iridescent && !decorated ? iridMat : paint(decorated ? liv.accent : v.swashColor, { metal: 0.4, rough: 0.3 })}
          labelColor={v.maskText}
          subLabel={v.iridescent && !decorated ? 'TROPHY' : undefined}
        />
      )}
      {/* fork decals */}
      {showSuspension &&
        [-1, 1].map((sd) => {
          const p0 = forkPoint(frontX, FRONT_Y, RAKE, forkLen, 0.24);
          const p1 = forkPoint(frontX, FRONT_Y, RAKE, forkLen, 0.66);
          return (
            <group key={`fd${sd}`}>
              <TextDecal text="RIEJU" width={0.115} height={0.022} pos={[p0[0], p0[1], sd * 0.1185]} rot={sideRot(sd, deg(-RAKE))} color={forkTextColor} font="display" italic />
              {forkUsd && <TextDecal text={forkDecalText} width={0.07} height={0.016} pos={[p1[0], p1[1], sd * 0.1182]} rot={sideRot(sd, deg(-RAKE))} color={forkTextColor} font="display" italic />}
            </group>
          );
        })}

      {/* ======================= HANDLEBAR ========================= */}
      <PickGroup slot="handlebar" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
        {state.handlebar !== 'removed' &&
          (clip ? (
            <Bars
              x={topPt[0] - Math.sin(deg(RAKE)) * 0.03}
              y={forkTopPt[1] + 0.01}
              mode="clipon"
              width={0.74}
              mat={MAT.aluBlack}
              rakeDeg={RAKE}
              legOffset={0.095}
              clipDrop={0.03}
            />
          ) : (
            <Bars
              x={barX}
              y={barY}
              mode="wide"
              width={barHalf * 2}
              mat={v.barBlack ? MAT.aluBlack : MAT.aluBrushed}
              sweep={sweep}
              rise={rise}
              gripMat={MAT.rubber}
              leverMat={MAT.alu}
            />
          ))}
        {/* ribbed grip rings and bar-end bolts */}
        {state.handlebar !== 'removed' && !clip && (
          <>
            {[-1, 1].map((s) => (
              <group key={`gr${s}`}>
                {[-0.042, -0.021, 0, 0.021, 0.042].map((dz) => (
                  <mesh key={dz} position={[barX - sweep - 0.004, topY + 0.008, s * (barHalf - 0.065 + dz)]} material={MAT.rubberGrey}>
                    <torusGeometry args={[0.0173, 0.0013, 5, 16]} />
                  </mesh>
                ))}
                <Cyl radius={0.0062} height={0.006} pos={[barX - sweep - 0.004, topY + 0.008, s * (barHalf + 0.003)]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steel} />
              </group>
            ))}
          </>
        )}
      </PickGroup>
      {/* brake master cylinder + reservoir (right), clutch perch (left), handlebar pad on the Trophy */}
      {state.handlebar !== 'removed' && !clip && (
        <>
          <RB size={[0.042, 0.03, 0.044]} pos={[barX - sweep + 0.012, topY + 0.024, 0.222]} radius={0.008} mat={MAT.plasticBlack} />
          <RB size={[0.032, 0.028, 0.032]} pos={[barX - sweep + 0.008, topY + 0.046, 0.225]} radius={0.008} mat={MAT.plasticMatte} />
          <Cyl radius={0.01} height={0.008} pos={[barX - sweep + 0.008, topY + 0.062, 0.225]} radial={10} mat={MAT.aluDark} />
          <Rod a={[barX - sweep + 0.02, topY + 0.04, 0.235]} b={[barX - sweep + 0.062, topY + 0.024, 0.24]} r={0.0042} mat={MAT.alu} radial={8} />
          <RB size={[0.03, 0.022, 0.03]} pos={[barX - sweep + 0.004, topY + 0.012, -0.222]} radius={0.006} mat={MAT.aluDark} />
          <Bolt pos={[barX - sweep + 0.004, topY + 0.026, -0.222]} r={0.005} h={0.01} mat={MAT.steel} />
          {v.engineAccent && (
            <>
              <RB size={[0.2, 0.04, 0.05]} pos={[barX - sweep - 0.01, topY + 0.024, 0]} radius={0.015} mat={MAT.plasticWhite} />
              <TextDecal text="RIEJU" width={0.1} height={0.02} pos={[barX - sweep - 0.01, topY + 0.024, 0.027]} color="#14171b" font="display" italic />
            </>
          )}
          {/* banjo bolt, reservoir screws, lever adjuster, perch clamp bolts, throttle housing & choke knob */}
          <Cyl radius={0.006} height={0.014} pos={[barX - sweep + 0.028, topY + 0.036, 0.222]} rot={[0, 0, 0.6]} radial={8} mat={MAT.steel} />
          <Bolt pos={[barX - sweep - 0.004, topY + 0.06, 0.214]} r={0.0035} h={0.006} mat={MAT.steel} />
          <Bolt pos={[barX - sweep + 0.02, topY + 0.06, 0.214]} r={0.0035} h={0.006} mat={MAT.steel} />
          <Cyl radius={0.0042} height={0.012} pos={[barX - sweep + 0.036, topY + 0.046, 0.226]} rot={[0.4, 0, 0.5]} radial={6} mat={MAT.goldSoft} />
          <Bolt pos={[barX - sweep - 0.008, topY + 0.012, -0.238]} rot={[Math.PI / 2, 0, 0]} r={0.0042} h={0.008} mat={MAT.steel} />
          <Bolt pos={[barX - sweep + 0.016, topY + 0.012, -0.238]} rot={[Math.PI / 2, 0, 0]} r={0.0042} h={0.008} mat={MAT.steel} />
          <Cyl radius={0.005} height={0.016} pos={[barX - sweep + 0.004, topY + 0.032, -0.224]} rot={[0.5, 0, 0.4]} radial={8} mat={MAT.steelDark} />
          <RB size={[0.03, 0.02, 0.02]} pos={[barX - sweep + 0.01, topY + 0.006, 0.168]} radius={0.005} mat={MAT.plasticBlack} />
          <Cyl radius={0.006} height={0.009} pos={[barX - sweep, topY - 0.004, -0.169]} rot={[0, 0, Math.PI / 2]} radial={8} mat={MAT.plasticBlack} />
        </>
      )}
      {/* hand guards: slim curved Polisport-style blades hugging grip and lever, with small lettering */}
      {v.handguards && state.handlebar !== 'removed' && !clip && (
        <>
          {[-1, 1].map((sd) => (
            <group key={`hg${sd}`}>
              <group position={[barX - sweep + 0.04, topY + 0.008, sd * (barHalf - 0.045)]} rotation={[0.05, -sd * 0.12, -0.03]}>
                <Extrude shape={guardShape} depth={0.012} bevel={0.004} bevelSeg={3} mat={v.handguardsWhite ? MAT.plasticWhite : MAT.plasticBlack} />
                <Extrude shape={guardInner} depth={0.005} bevel={0.0015} bevelSeg={2} mat={v.handguardsWhite ? paint('#f2f3f4', { metal: 0.1, rough: 0.32 }) : MAT.plasticMatte} pos={[0, 0, sd * 0.007]} />
                <TextDecal text="POLISPORT" width={0.044} height={0.007} pos={[0.032, 0.008, sd * 0.0105]} rot={sideRot(sd, 0)} color={v.handguardsWhite ? '#c4201f' : '#eef2f5'} font="sans" weight={900} italic />
              </group>
              {/* alloy wrap-around hoop from the grip clamp to the bar end */}
              <Tube
                points={[
                  [barX - sweep + 0.006, topY + 0.002, sd * (barHalf - 0.118)],
                  [barX - sweep + 0.064, topY + 0.012, sd * (barHalf - 0.115)],
                  [barX - sweep + 0.098, topY + 0.008, sd * (barHalf - 0.062)],
                  [barX - sweep + 0.028, topY - 0.002, sd * (barHalf - 0.008)],
                  [barX - sweep - 0.012, topY + 0.002, sd * (barHalf - 0.024)],
                ]}
                radius={0.0042}
                mat={MAT.aluDark}
                segments={18}
                radial={7}
              />
              <RB size={[0.022, 0.022, 0.024]} pos={[barX - sweep - 0.006, topY + 0.002, sd * (barHalf - 0.03)]} radius={0.006} mat={MAT.aluDark} />
              <Bolt pos={[barX - sweep - 0.006, topY + 0.014, sd * (barHalf - 0.03)]} r={0.0045} h={0.008} mat={MAT.steel} />
            </group>
          ))}
        </>
      )}
      {/* small LCD cockpit above the mask with bracket and wiring */}
      {state.lighting !== 'removed' && (
        <>
          <RB size={[0.07, 0.03, 0.09]} pos={[topPt[0] + 0.006, topPt[1] + 0.036, 0]} rot={[0, 0, 0.55]} radius={0.01} smoothness={3} mat={MAT.plasticBlack} />
          <RB size={[0.05, 0.004, 0.07]} pos={[topPt[0] - 0.004, topPt[1] + 0.051, 0]} rot={[0, 0, 0.55]} radius={0.002} mat={MAT.display} />
          <Rod a={[topPt[0] + 0.02, topPt[1] + 0.022, 0]} b={[topPt[0] + 0.035, topPt[1] - 0.02, 0]} r={0.008} mat={MAT.steelDark} radial={8} />
          <Tube points={[[topPt[0] + 0.03, topPt[1] + 0.04, 0.02], [0.44, topPt[1], 0.035], [0.42, maskY + 0.02, 0]]} radius={0.0048} mat={MAT.hose} segments={14} radial={6} />
          {/* ignition lock with key on the right side of the steering head */}
          <RB size={[0.03, 0.032, 0.014]} pos={[topPt[0] + 0.03, topPt[1] - 0.042, 0.028]} rot={[0, 0, 0.3]} radius={0.005} mat={MAT.frameBlack} />
          <Cyl radius={0.0125} height={0.014} pos={[topPt[0] + 0.032, topPt[1] - 0.044, 0.042]} rot={[Math.PI / 2, 0, 0]} radial={16} mat={MAT.aluDark} />
          <Cyl radius={0.0085} height={0.006} pos={[topPt[0] + 0.032, topPt[1] - 0.044, 0.051]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.steelDark} />
          <RB size={[0.004, 0.012, 0.02]} pos={[topPt[0] + 0.03, topPt[1] - 0.055, 0.064]} rot={[0.3, 0, 0.2]} radius={0.0015} mat={MAT.steel} />
          <RB size={[0.014, 0.018, 0.006]} pos={[topPt[0] + 0.027, topPt[1] - 0.068, 0.073]} rot={[0.3, 0, 0.2]} radius={0.003} mat={MAT.plasticBlack} />
        </>
      )}
      <RiejuMirrors state={state} barX={mir.x} barY={mir.y} barHalf={mir.half} rise={mir.rise} sweep={mir.sweep} selectedSlot={selectedSlot} onSelectSlot={onSelectSlot} />

      {/* ======================= BODYWORK + SEAT =================== */}
      <RiejuBodywork v={v} state={state} liv={liv} decorated={decorated} pattern={pattern} bodyMat={bodyMat} iridMat={iridMat} selectedSlot={selectedSlot} onSelectSlot={onSelectSlot} />
      <RiejuSeat v={v} state={state} liv={liv} selectedSlot={selectedSlot} onSelectSlot={onSelectSlot} />

      {/* ======================= CONTROLS + DETAILS ================= */}
      <Footpegs x={-0.155} y={0.36} z={0.14} bracketMat={MAT.aluDark} pegMat={MAT.steelDark} passenger={{ x: -0.385, y: 0.58 }} />
      {[-1, 1].map((sd) => (
        <group key={`peg${sd}`}>
          <Bolt pos={[-0.18, 0.422, sd * 0.112]} rot={[Math.PI / 2, 0, 0]} r={0.0055} h={0.01} mat={MAT.steel} />
          <Bolt pos={[-0.128, 0.422, sd * 0.112]} rot={[Math.PI / 2, 0, 0]} r={0.0055} h={0.01} mat={MAT.steel} />
          <Bolt pos={[-0.118, 0.372, sd * 0.112]} rot={[Math.PI / 2, 0, 0]} r={0.006} h={0.012} mat={MAT.steel} />
          {/* footpeg end pins (rider + pillion) */}
          <Cyl radius={0.0055} height={0.009} pos={[-0.155, 0.36, sd * 0.241]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steel} />
          <Cyl radius={0.005} height={0.008} pos={[-0.455, 0.58, sd * 0.176]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steel} />
        </group>
      ))}
      {/* brake pedal ribs, gear lever pivot, side-stand bracket + spring, brake-light switch */}
      {[-0.002, 0.008, 0.018].map((bx) => (
        <RB key={`bp${bx}`} size={[0.004, 0.004, 0.036]} pos={[bx, 0.4175, 0.08]} radius={0.0012} mat={MAT.steelDark} />
      ))}
      <Bolt pos={[-0.115, 0.372, -0.112]} rot={[Math.PI / 2, 0, 0]} r={0.006} h={0.012} mat={MAT.steel} />
      <RB size={[0.036, 0.03, 0.012]} pos={[-0.158, 0.325, -0.094]} radius={0.006} mat={MAT.frameBlack} />
      <Bolt pos={[-0.158, 0.325, -0.086]} rot={[Math.PI / 2, 0, 0]} r={0.006} h={0.01} mat={MAT.steel} />
      <Spring a={[-0.168, 0.318, -0.114]} b={[-0.212, 0.14, -0.175]} radius={0.009} coils={16} wire={0.0022} mat={MAT.steel} />
      <RB size={[0.014, 0.018, 0.012]} pos={[-0.19, 0.428, 0.088]} radius={0.004} mat={MAT.plasticBlack} />
      <Rod a={[-0.155, 0.377, 0.086]} b={[-0.19, 0.419, 0.088]} r={0.0026} mat={MAT.steel} radial={6} />
      <Cyl radius={0.0042} height={0.007} pos={[-0.19, 0.439, 0.088]} radial={8} mat={MAT.plasticBlack} />
      {/* shift rod (left) + brake pushrod (right), side stand (left) */}
      <Rod a={[0.055, 0.355, -0.11]} b={[-0.1, 0.372, -0.118]} r={0.0042} mat={MAT.steel} radial={6} />
      <RB size={[0.05, 0.012, 0.01]} pos={[0.03, 0.36, -0.126]} rot={[0, 0, -0.15]} radius={0.004} mat={MAT.aluDark} />
      <Bolt pos={[0.055, 0.355, -0.138]} rot={[Math.PI / 2, 0, 0]} r={0.006} h={0.01} mat={MAT.steelDark} />
      <Rod a={[-0.185, 0.376, 0.108]} b={[-0.085, 0.392, 0.094]} r={0.0042} mat={MAT.steel} radial={6} />
      <Bolt pos={[-0.185, 0.376, 0.118]} rot={[Math.PI / 2, 0, 0]} r={0.0055} h={0.01} mat={MAT.steelDark} />
      <Rod a={[-0.16, 0.33, -0.1]} b={[-0.235, 0.03, -0.215]} r={0.0105} mat={MAT.steelDark} radial={10} />
      <RB size={[0.065, 0.014, 0.034]} pos={[-0.238, 0.022, -0.218]} radius={0.005} mat={MAT.steelDark} />
      <Rod a={[-0.155, 0.34, -0.106]} b={[-0.2, 0.12, -0.185]} r={0.0048} mat={MAT.steel} radial={6} />
      {/* rear brake master cylinder with reservoir and hose */}
      <RB size={[0.042, 0.055, 0.036]} pos={[-0.195, 0.39, 0.1]} radius={0.01} mat={MAT.aluDark} />
      <Cyl radius={0.012} height={0.012} pos={[-0.195, 0.424, 0.1]} radial={10} mat={MAT.plasticBlack} />
      <Bolt pos={[-0.195, 0.39, 0.122]} rot={[Math.PI / 2, 0, 0]} r={0.006} h={0.01} mat={MAT.steel} />
      <Rod a={[-0.19, 0.366, 0.104]} b={[-0.155, 0.352, 0.092]} r={0.0032} mat={MAT.steel} radial={6} />
      <Tube points={[[-0.195, 0.418, 0.11], [-0.24, 0.44, 0.13], [-0.42, 0.42, 0.132], [-0.58, 0.38, 0.128], [rearCalX, rearCalY, 0.118]]} radius={0.0042} mat={MAT.hose} segments={26} radial={8} />
      {/* swingarm decals on both sides */}
      {[-1, 1].map((sd) => (
        <group key={`swd${sd}`}>
          <TextDecal text="RIEJU" width={0.09} height={0.018} pos={[-0.44, 0.37, sd * 0.0795]} rot={sideRot(sd, deg(15.3))} color={swingDecalColor} font="display" italic />
          <TextDecal text={v.alloySwingarm ? 'PRO' : 'MRT'} width={0.05} height={0.014} pos={[-0.345, 0.395, sd * 0.0795]} rot={sideRot(sd, deg(15.3))} color={swingDecalColor} font="sans" weight={800} italic={false} />
        </group>
      ))}
      {/* front brake hose, throttle + clutch cables */}
      <Tube points={[brakeStart, [barX - 0.07, topY - 0.045, 0.16], [0.45, 0.8, 0.105], [0.49, 0.62, 0.1], [calX + 0.02, calY + 0.055, 0.115], [calX, calY + 0.012, 0.122]]} radius={0.0045} mat={MAT.hose} segments={34} radial={8} />
      <Tube points={[[barX - sweep + 0.02, topY + 0.02, 0.19], [0.3, 0.86, 0.04], [0.16, 0.72, 0.0], [0.0, 0.665, -0.04]]} radius={0.0038} mat={MAT.hose} segments={26} radial={6} />
      <Tube points={[clutchStart, [barX - 0.1, topY - 0.02, -0.17], [0.3, 0.75, -0.08], [0.14, 0.58, -0.09], [0.06, 0.42, -0.098]]} radius={0.0038} mat={MAT.hose} segments={26} radial={6} />
      {/* front caliper brake line guide on the fork */}
      <RB size={[0.026, 0.012, 0.03]} pos={[forkPoint(frontX, FRONT_Y, RAKE, forkLen, 0.3)[0] + 0.02, forkPoint(frontX, FRONT_Y, RAKE, forkLen, 0.3)[1], 0.108]} radius={0.004} mat={MAT.plasticBlack} />
    </group>
  );
}
