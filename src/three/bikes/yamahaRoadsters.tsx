import { useMemo } from 'react';
import * as THREE from 'three';
import type { KitEntry, KitMeta, KitProps, KitState, Vec3 } from './types';
import { liveryFor } from './types';
import { MAT, anodized, metal, paint } from './materials';
import { Box, Cyl, Extrude, PickGroup, RB, Ring, Rod, TextDecal, Tube, deg, hole, polygon, smoothShape } from './primitives';
import type { Mat } from './primitives';
import { Bars, ChainDrive, Footpegs, FrontFork, Indicator, Monoshock, Swingarm, forkPoint } from './chassis';
import { BrakeDisc, Caliper, Sprocket, Tyre, Wheel, rimRadius, tyreRadius } from './wheels';
import { GraphicDecal, drawSkewText } from './graphics';

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

function arcBand(rIn: number, rOut: number, a0: number, a1: number): THREE.Shape {
  const s = new THREE.Shape();
  const steps = 22;
  for (let i = 0; i <= steps; i++) {
    const a = deg(a0 + ((a1 - a0) * i) / steps);
    const x = Math.cos(a) * rOut;
    const y = Math.sin(a) * rOut;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  for (let i = steps; i >= 0; i--) {
    const a = deg(a0 + ((a1 - a0) * i) / steps);
    s.lineTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
  }
  s.closePath();
  return s;
}

function ellipse(rx: number, ry: number): THREE.Shape {
  const s = new THREE.Shape();
  s.absellipse(0, 0, rx, ry, 0, Math.PI * 2, false, 0);
  return s;
}

function Cable({ points, r = 0.0045, mat = MAT.hose }: { points: Vec3[]; r?: number; mat?: THREE.Material }) {
  return <Tube points={points} radius={r} mat={mat} segments={26} radial={6} />;
}

function lerp3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** Small hex-head fastener; axis is the direction the head points to. */
function Bolt({
  pos,
  axis = 'z',
  r = 0.005,
  h = 0.009,
  mat = MAT.steel,
}: {
  pos: Vec3;
  axis?: 'x' | 'y' | 'z';
  r?: number;
  h?: number;
  mat?: THREE.Material;
}) {
  const rot: Vec3 = axis === 'x' ? [0, 0, Math.PI / 2] : axis === 'y' ? [0, 0, 0] : [Math.PI / 2, 0, 0];
  return <Cyl radius={r} height={h} pos={pos} rot={rot} radial={6} mat={mat} />;
}

/** Fine detail around the handlebar: lever pivots, switch buttons, throttle/clutch cables, adjusters, master-cylinder hardware. */
function ControlsExtra({ x, y, width, sweep, rise }: { x: number; y: number; width: number; sweep: number; rise: number }) {
  const half = width / 2;
  const gy = y + rise;
  const gx = x - sweep;
  return (
    <group name="bar-controls-extra">
      {([-1, 1] as const).map((s) => (
        <group key={s}>
          {/* lever pivot bolt + perch clamp nut + switch rocker */}
          <Bolt pos={[gx + 0.03, gy - 0.013, s * (half - 0.172)]} axis="y" r={0.0042} h={0.009} mat={MAT.steelDark} />
          <Bolt pos={[gx + 0.006, gy + 0.024, s * (half - 0.135)]} axis="y" r={0.004} h={0.008} mat={MAT.steelDark} />
          <RB size={[0.014, 0.007, 0.012]} pos={[gx + 0.026, gy + 0.019, s * (half - 0.15)]} radius={0.003} mat={MAT.plasticBlack} />
          <RB size={[0.008, 0.005, 0.008]} pos={[gx + 0.026, gy + 0.0235, s * (half - 0.15)]} radius={0.002} mat={MAT.redAno} />
        </group>
      ))}
      {/* twin throttle cables from the right switch housing down under the tank to the throttle body */}
      <Tube points={[[gx + 0.006, gy - 0.008, half - 0.152], [gx - 0.03, gy - 0.045, half - 0.14], [0.32, 0.9, 0.132], [0.34, 0.85, 0.085], [0.29, 0.78, 0.042], [0.2, 0.7, 0.024], [0.075, 0.665, 0.008]]} radius={0.0032} mat={MAT.rubber} segments={34} radial={6} />
      <Tube points={[[gx + 0.004, gy - 0.006, half - 0.16], [gx - 0.035, gy - 0.04, half - 0.148], [0.315, 0.895, 0.122], [0.335, 0.845, 0.075], [0.285, 0.775, 0.034], [0.195, 0.695, 0.016], [0.075, 0.657, -0.002]]} radius={0.003} mat={MAT.rubber} segments={34} radial={6} />
      <Cyl radius={0.0058} height={0.02} pos={[gx + 0.004, gy - 0.008, half - 0.16]} rot={[0.5, 0, 1.0]} radial={8} mat={MAT.steel} />
      {/* clutch cable from the left switch housing via the headstock to the left engine cover */}
      <Tube points={[[gx + 0.006, gy - 0.008, -(half - 0.152)], [gx - 0.035, gy - 0.045, -(half - 0.14)], [0.31, 0.895, -0.13], [0.335, 0.84, -0.078], [0.3, 0.74, -0.055], [0.22, 0.6, -0.068], [0.13, 0.46, -0.104], [0.1, 0.4, -0.125]]} radius={0.0034} mat={MAT.rubber} segments={36} radial={6} />
      <Cyl radius={0.0058} height={0.022} pos={[gx + 0.004, gy - 0.008, -(half - 0.16)]} rot={[-0.5, 0, 1.0]} radial={8} mat={MAT.steel} />
      <Cyl radius={0.0065} height={0.018} pos={[0.112, 0.42, -0.12]} rot={[0, 0, 0.7]} radial={8} mat={MAT.alu} />
      <RB size={[0.03, 0.012, 0.026]} pos={[0.117, 0.407, -0.122]} radius={0.005} mat={MAT.aluDark} />
      {/* front brake banjo bolt + reservoir cap screws on the right master cylinder */}
      <Cyl radius={0.0062} height={0.012} pos={[gx + 0.026, gy + 0.028, half - 0.202]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steel} />
      <Bolt pos={[gx + 0.012, gy + 0.064, half - 0.222]} axis="y" r={0.0032} h={0.007} mat={MAT.steelDark} />
      <Bolt pos={[gx + 0.03, gy + 0.064, half - 0.208]} axis="y" r={0.0032} h={0.007} mat={MAT.steelDark} />
      {/* instrument loom down to the frame */}
      <Cable points={[[0.43, 0.94, 0.012], [0.4, 0.9, 0.03], [0.37, 0.84, 0.05], [0.35, 0.79, 0.06]]} r={0.0048} mat={MAT.rubber} />
    </group>
  );
}

/** Visible fine detail around the shared 125 engine: radiator guard, clamps, hoses, crankcase bolts, drain plug. */
function EngineExtras() {
  const caseBolts: Array<[number, number]> = [
    [0.196, 0.43], [0.205, 0.385], [0.19, 0.34], [0.135, 0.282], [0.035, 0.262], [-0.085, 0.31], [-0.09, 0.38], [-0.07, 0.445],
  ];
  return (
    <group name="engine-extras">
      {/* radiator guard slats + vertical bars + side screws */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <RB key={`rg${i}`} size={[0.006, 0.006, 0.236]} pos={[0.36, 0.505 + i * 0.038, 0]} radius={0.002} mat={MAT.steelDark} />
      ))}
      {([-1, 1] as const).map((s) => (
        <group key={`rgv${s}`}>
          <RB size={[0.008, 0.23, 0.008]} pos={[0.362, 0.6, s * 0.068]} radius={0.002} mat={MAT.steelDark} />
          <Bolt pos={[0.363, 0.495, s * 0.128]} axis="x" r={0.005} h={0.01} mat={MAT.steelDark} />
          <Bolt pos={[0.363, 0.705, s * 0.128]} axis="x" r={0.005} h={0.01} mat={MAT.steelDark} />
        </group>
      ))}
      {/* radiator cap + fan shroud screws */}
      <Cyl radius={0.017} height={0.014} pos={[0.328, 0.732, 0.068]} radial={14} mat={MAT.aluDark} />
      <RB size={[0.024, 0.007, 0.014]} pos={[0.328, 0.741, 0.068]} radius={0.003} mat={MAT.plasticBlack} />
      {[0, 1, 2].map((i) => {
        const a = deg(i * 120 + 30);
        return <Bolt key={`fans${i}`} pos={[0.298, 0.585 + Math.sin(a) * 0.085, Math.cos(a) * 0.085]} axis="x" r={0.0045} h={0.009} mat={MAT.steelDark} />;
      })}
      {/* hose clamps at the coolant hoses */}
      <Cyl radius={0.016} height={0.01} pos={[0.158, 0.318, 0.108]} rot={[-0.3, 0, 0.9]} radial={14} mat={MAT.steel} />
      <Cyl radius={0.014} height={0.01} pos={[0.223, 0.674, 0.086]} rot={[0.1, 0, 1.0]} radial={14} mat={MAT.steel} />
      {/* fuel hose from the tank to the throttle body + clip */}
      <Cable points={[[0.12, 0.705, 0.035], [0.11, 0.675, 0.025], [0.083, 0.648, 0.014]]} r={0.0048} mat={MAT.rubber} />
      <Cyl radius={0.0075} height={0.008} pos={[0.118, 0.694, 0.032]} rot={[0, 0, 0.5]} radial={10} mat={MAT.steel} />
      {/* crankcase half bolts on both sides */}
      {([-1, 1] as const).map((s) => (
        <group key={`cb${s}`}>
          {caseBolts.map(([bx, by], i) => (
            <Bolt key={i} pos={[bx, by, s * 0.1085]} axis="z" r={0.0046} h={0.009} mat={MAT.steelDark} />
          ))}
        </group>
      ))}
      {/* oil drain plug + breather box clip */}
      <Bolt pos={[0.11, 0.212, 0]} axis="y" r={0.009} h={0.012} mat={MAT.steelDark} />
      <RB size={[0.018, 0.016, 0.03]} pos={[0.155, 0.25, -0.055]} radius={0.005} mat={MAT.plasticBlack} />
    </group>
  );
}

/** Brake-hose guide clips, speed/ABS sensor lead and axle sensor on the right fork leg. */
function ForkLineExtras({ fX, fY, rakeDeg, length, legOffset }: { fX: number; fY: number; rakeDeg: number; length: number; legOffset: number }) {
  const pTop = forkPoint(fX, fY, rakeDeg, length, 0.64);
  const pMid = forkPoint(fX, fY, rakeDeg, length, 0.47);
  const pLow = forkPoint(fX, fY, rakeDeg, length, 0.3);
  const pAxle = forkPoint(fX, fY, rakeDeg, length, 0.07);
  return (
    <group name="fork-line-extras">
      {[pTop, pMid].map((p, i) => (
        <group key={i}>
          <RB size={[0.02, 0.014, 0.014]} pos={[p[0] + 0.018, p[1] + 0.018, legOffset + 0.026]} radius={0.004} mat={MAT.plasticBlack} />
          <Bolt pos={[p[0] + 0.018, p[1] + 0.018, legOffset + 0.036]} axis="z" r={0.0038} h={0.008} mat={MAT.steelDark} />
        </group>
      ))}
      <Tube points={[[pAxle[0] + 0.02, pAxle[1] + 0.02, legOffset + 0.024], [pLow[0] + 0.022, pLow[1] + 0.012, legOffset + 0.03], [pMid[0] + 0.02, pMid[1] + 0.012, legOffset + 0.032], [pTop[0] + 0.014, pTop[1] + 0.02, legOffset + 0.03], [pTop[0] - 0.035, pTop[1] + 0.075, legOffset + 0.015]]} radius={0.003} mat={MAT.rubber} segments={26} radial={6} />
      <Cyl radius={0.0075} height={0.014} pos={[pAxle[0] + 0.02, pAxle[1] + 0.018, legOffset + 0.03]} rot={[Math.PI / 2, 0, 0]} radial={10} mat={MAT.steelDark} />
    </group>
  );
}

/** Pivot caps, subframe end bolts and loom clips on the frame beams. */
function FrameExtras({ pivotX, pivotY, rearX }: { pivotX: number; pivotY: number; rearX: number }) {
  return (
    <group name="frame-extras">
      {([-1, 1] as const).map((s) => (
        <group key={s}>
          <Cyl radius={0.021} height={0.012} pos={[pivotX, pivotY, s * 0.108]} rot={[Math.PI / 2, 0, 0]} radial={18} mat={MAT.steelDark} />
          <Bolt pos={[pivotX, pivotY, s * 0.116]} axis="z" r={0.0075} h={0.008} mat={MAT.steel} />
          <Bolt pos={[rearX + 0.06, 0.772, s * 0.04]} axis="x" r={0.006} h={0.012} mat={MAT.steelDark} />
          <RB size={[0.018, 0.022, 0.012]} pos={[0.14, 0.764, s * 0.126]} rot={[0, 0, 0.36]} radius={0.004} mat={MAT.plasticBlack} />
          <Bolt pos={[0.14, 0.764, s * 0.136]} axis="z" r={0.0036} h={0.007} mat={MAT.steelDark} />
          <RB size={[0.018, 0.022, 0.012]} pos={[-0.02, 0.665, s * 0.127]} rot={[0, 0, 0.75]} radius={0.004} mat={MAT.plasticBlack} />
          <Bolt pos={[-0.02, 0.665, s * 0.137]} axis="z" r={0.0036} h={0.007} mat={MAT.steelDark} />
        </group>
      ))}
    </group>
  );
}

/** Rear torque-arm end bolts and brake hose clip on the swingarm (right side). */
function DriveExtras() {
  return (
    <group name="drive-extras">
      <Cyl radius={0.0075} height={0.012} pos={[-0.59, 0.325, 0.16]} rot={[Math.PI / 2, 0, 0]} radial={10} mat={MAT.steel} />
      <Cyl radius={0.0075} height={0.012} pos={[-0.42, 0.365, 0.158]} rot={[Math.PI / 2, 0, 0]} radial={10} mat={MAT.steel} />
      <RB size={[0.018, 0.014, 0.014]} pos={[-0.3, 0.397, 0.152]} radius={0.004} mat={MAT.plasticBlack} />
      <Bolt pos={[-0.3, 0.397, 0.161]} axis="z" r={0.0038} h={0.008} mat={MAT.steelDark} />
    </group>
  );
}

/** Round ignition switch with chrome bezel, key slot and two clamp bolts on the top yoke. */
function IgnitionSwitch({ x, y, z = 0 }: { x: number; y: number; z?: number }) {
  return (
    <group position={[x, y, z]} name="ignition-switch">
      <Cyl radius={0.019} height={0.012} rot={[0, 0, 0.42]} radial={20} mat={MAT.aluDark} />
      <Cyl radius={0.015} height={0.006} pos={[0.003, 0.007, 0]} rot={[0, 0, 0.42]} radial={18} mat={MAT.chrome} />
      <RB size={[0.014, 0.004, 0.004]} pos={[0.004, 0.012, 0.002]} rot={[0, 0, 0.42]} radius={0.0015} mat={MAT.plasticBlack} />
      <Bolt pos={[0.026, -0.008, 0.013]} axis="y" r={0.0038} h={0.008} mat={MAT.steelDark} />
      <Bolt pos={[0.026, -0.008, -0.013]} axis="y" r={0.0038} h={0.008} mat={MAT.steelDark} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Lofted bodywork: closed superellipse sections along X               */
/* ------------------------------------------------------------------ */

interface LoftSection {
  x: number;
  y0: number;
  y1: number;
  w: number;
  /** superellipse exponent: 2 = ellipse, 3-4 = squarer shoulders */
  p?: number;
}

function buildLoft(sections: LoftSection[], seg: number): THREE.BufferGeometry {
  const N = seg;
  const pos: number[] = [];
  const idx: number[] = [];
  sections.forEach((s) => {
    const yc = (s.y0 + s.y1) / 2;
    const ry = (s.y1 - s.y0) / 2;
    const e = 2 / (s.p ?? 2.6);
    for (let j = 0; j < N; j++) {
      const a = (j / N) * Math.PI * 2;
      const cz = Math.cos(a);
      const sy = Math.sin(a);
      const z = s.w * Math.sign(cz) * Math.pow(Math.abs(cz), e);
      const y = yc + ry * Math.sign(sy) * Math.pow(Math.abs(sy), e);
      pos.push(s.x, y, z);
    }
  });
  for (let i = 0; i < sections.length - 1; i++) {
    for (let j = 0; j < N; j++) {
      const a = i * N + j;
      const b = i * N + ((j + 1) % N);
      const c = (i + 1) * N + j;
      const d = (i + 1) * N + ((j + 1) % N);
      idx.push(a, c, b, b, c, d);
    }
  }
  const cap = (i: number, front: boolean) => {
    const s = sections[i];
    const yc = (s.y0 + s.y1) / 2;
    const ci = pos.length / 3;
    pos.push(s.x, yc, 0);
    for (let j = 0; j < N; j++) {
      const a = i * N + j;
      const b = i * N + ((j + 1) % N);
      if (front) idx.push(ci, b, a);
      else idx.push(ci, a, b);
    }
  };
  cap(0, false);
  cap(sections.length - 1, true);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function Loft({ sections, mat, seg = 20 }: { sections: LoftSection[]; mat: Mat; seg?: number }) {
  const key = JSON.stringify(sections);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const geo = useMemo(() => buildLoft(sections, seg), [key, seg]);
  return <mesh geometry={geo} material={mat} castShadow receiveShadow />;
}

/** Thin curved graphic strip that hugs the side of a lofted panel. */
function SideStrip({
  points,
  z,
  side,
  width = 0.022,
  mat,
}: {
  points: [number, number][];
  z: number;
  side: 1 | -1;
  width?: number;
  mat: Mat;
}) {
  return (
    <group>
      {points.slice(0, -1).map((p, i) => {
        const q = points[i + 1];
        const dx = q[0] - p[0];
        const dy = q[1] - p[1];
        const len = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        return (
          <RB
            key={i}
            size={[len + width * 0.4, width, 0.006]}
            pos={[(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, side * z]}
            rot={[0, 0, ang]}
            radius={width * 0.28}
            mat={mat}
          />
        );
      })}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Meta                                                                */
/* ------------------------------------------------------------------ */

const MT_META: KitMeta = {
  family: 'Yamaha MT-125',
  livery: { primary: '#c9ccce', secondary: '#101214', accent: '#2378e0' },
  tagline: 'Hyper Naked 125 – Twin-Eye-LED, Deltabox, VVA-Motor',
  anchors: {
    exhaust: [-0.27, 0.42, 0.17],
    wheels: [0.6625, 0.296, 0],
    brakes: [0.56, 0.34, 0.12],
    suspension: [0.5, 0.62, 0],
    handlebar: [0.35, 0.965, 0],
    mirrors: [0.34, 1.07, 0.3],
    lighting: [0.6, 0.85, 0],
    bodywork: [0.2, 0.8, 0.14],
    seat: [-0.22, 0.83, 0],
    fender: [0.6625, 0.58, 0],
    drivetrain: [-0.46, 0.33, -0.11],
  },
};

const XSR_META: KitMeta = {
  family: 'Yamaha XSR125',
  livery: { primary: '#f3f1ec', secondary: '#cf2622', accent: '#c9a45a' },
  tagline: 'Retro-Halb-Naked – runder LED-Scheinwerfer, Tropfentank',
  anchors: {
    exhaust: [-0.32, 0.43, 0.18],
    wheels: [0.665, 0.298, 0],
    brakes: [0.56, 0.34, 0.12],
    suspension: [0.5, 0.62, 0],
    handlebar: [0.35, 0.965, 0],
    mirrors: [0.34, 1.06, 0.3],
    lighting: [0.6, 0.865, 0],
    bodywork: [0.16, 0.8, 0.14],
    seat: [-0.22, 0.83, 0],
    fender: [0.665, 0.58, 0],
    drivetrain: [-0.46, 0.33, -0.11],
  },
};

/* ------------------------------------------------------------------ */
/* Model-specific helpers                                              */
/* ------------------------------------------------------------------ */

function RoundIndicator({
  pos,
  side,
  stem = 0.038,
  size = 0.022,
  baseMat = MAT.plasticBlack,
  lensMat = MAT.ledAmber,
}: {
  pos: Vec3;
  side: 1 | -1;
  stem?: number;
  size?: number;
  baseMat?: Mat;
  lensMat?: Mat;
}) {
  const end: Vec3 = [pos[0], pos[1], pos[2] + side * stem];
  return (
    <group>
      <Rod a={pos} b={end} r={0.0052} mat={baseMat} radial={8} />
      <Cyl radius={size * 1.08} height={size * 1.3} pos={end} rot={[Math.PI / 2, 0, 0]} radial={20} mat={baseMat} />
      <Cyl radius={size} height={0.014} pos={[end[0], end[1], end[2] + side * size * 0.68]} rot={[Math.PI / 2, 0, 0]} radial={20} mat={lensMat} />
    </group>
  );
}

/** MT-125 front mask: angular body-colour cowl with upswept outer wings, a narrow black centre spine, twin recessed LED lens pods in the cheeks, a slim smoked flyscreen lip and a black lower duct. */
function MtMask({ x, y, bodyMat, lensOn = true }: { x: number; y: number; bodyMat: Mat; lensOn?: boolean }) {
  const housingMat = paint('#14181d', { metal: 0.42, rough: 0.34 });
  const visorMat = paint('#171b20', { metal: 0.45, rough: 0.3 });
  const reflectorMat = metal('#8f979e', 0.32);
  const posMat = lensOn ? MAT.ledPos : MAT.plasticLight;
  const whiteMat = lensOn ? MAT.ledWhite : MAT.lensWhite;
  const lensMat = lensOn ? MAT.glassClear : MAT.plasticLight;
  // Angular cheek profile: sharp front nose, flat top, swept lower edge (photo: wedge-shaped cowl).
  const cowlShape = polygon([
    [-0.072, 0.004], [-0.068, 0.030], [-0.030, 0.046], [0.020, 0.050], [0.058, 0.044], [0.084, 0.020],
    [0.080, -0.004], [0.058, -0.026], [0.020, -0.040], [-0.026, -0.046], [-0.062, -0.034], [-0.082, -0.014],
  ]);
  return (
    <group position={[x, y, 0]} rotation={[0, 0, -deg(12)]} scale={[0.9, 0.86, 0.92]}>
      {/* black inner housing behind the cowl */}
      <RB size={[0.115, 0.08, 0.135]} pos={[-0.024, -0.003, 0]} radius={0.024} smoothness={3} mat={housingMat} />
      {/* body-colour angular cowl cheeks */}
      <Extrude shape={cowlShape} depth={0.17} bevel={0.012} bevelSeg={3} mat={bodyMat} curveSegments={6} />
      {/* upswept body-colour wings at the outer top corners */}
      {([-1, 1] as const).map((s) => (
        <RB key={`wing${s}`} size={[0.08, 0.016, 0.07]} pos={[0.008, 0.05, s * 0.086]} rot={[-s * 0.36, -s * 0.3, 0]} radius={0.007} smoothness={3} mat={bodyMat} />
      ))}
      {/* narrow black centre spine from the top of the cowl down the nose */}
      <Extrude
        shape={polygon([[-0.018, 0.05], [0.03, 0.054], [0.07, 0.042], [0.098, 0.022], [0.094, -0.006], [0.07, -0.03], [0.03, -0.046], [-0.008, -0.044], [-0.016, -0.01]])}
        depth={0.072}
        bevel={0.008}
        bevelSeg={3}
        mat={housingMat}
      />
      {/* twin LED lens pods, one set into each cheek */}
      {([-1, 1] as const).map((s) => (
        <group key={`lens${s}`}>
          <RB size={[0.026, 0.04, 0.066]} pos={[0.074, -0.003, s * 0.051]} radius={0.012} smoothness={3} mat={housingMat} />
          <RB size={[0.016, 0.03, 0.054]} pos={[0.082, -0.003, s * 0.051]} radius={0.008} mat={reflectorMat} />
          <RB size={[0.006, 0.008, 0.044]} pos={[0.0905, 0.003, s * 0.051]} radius={0.0025} mat={whiteMat} />
          <RB size={[0.006, 0.005, 0.036]} pos={[0.0905, -0.011, s * 0.051]} radius={0.002} mat={posMat} />
          <RB size={[0.012, 0.034, 0.06]} pos={[0.088, -0.003, s * 0.051]} radius={0.009} mat={lensMat} />
        </group>
      ))}
      {/* slim smoked flyscreen lip rising above the rear of the cowl, swept back */}
      <Extrude
        shape={polygon([[-0.115, 0.03], [-0.098, 0.058], [-0.064, 0.078], [-0.024, 0.082], [0.012, 0.066], [0.03, 0.048], [0.004, 0.046], [-0.03, 0.05], [-0.066, 0.038], [-0.096, 0.016]])}
        depth={0.098}
        bevel={0.008}
        bevelSeg={3}
        mat={visorMat}
        curveSegments={6}
      />
      {([-1, 1] as const).map((s) => (
        <Bolt key={`vb${s}`} pos={[-0.05, 0.064, s * 0.036]} axis="y" r={0.0035} h={0.006} mat={MAT.steelDark} />
      ))}
      {/* black lower chin / air duct under the lamp */}
      <RB size={[0.06, 0.028, 0.09]} pos={[-0.008, -0.055, 0]} radius={0.012} mat={MAT.plasticMatte} />
      <RB size={[0.028, 0.014, 0.056]} pos={[0.026, -0.058, 0]} radius={0.005} mat={MAT.plasticBlack} />
      <Cyl radius={0.009} height={0.024} pos={[-0.08, 0.011, 0.024]} rot={[0, 0, Math.PI / 2]} radial={12} mat={MAT.plasticBlack} />
      <Cable points={[[-0.088, 0.019, 0.032], [-0.128, 0.04, 0.048], [-0.168, 0.056, 0.056]]} r={0.0045} mat={MAT.rubber} />
    </group>
  );
}

/** Front mudguard that hugs the tyre; light, tightly drawn arc like the series bikes. */
function TightFender({
  fX,
  fY,
  fR,
  a0,
  a1,
  mat,
  altA0,
  altA1,
  altMat,
  state,
  selectedSlot,
  onSelectSlot,
  bolts = true,
  depth = 0.05,
}: {
  fX: number;
  fY: number;
  fR: number;
  a0: number;
  a1: number;
  mat: Mat;
  altA0: number;
  altA1: number;
  altMat: Mat;
  state: KitState;
  selectedSlot?: string | null;
  onSelectSlot?: (slot: string) => void;
  bolts?: boolean;
  /** overall fender width in metres (centre spine + flanks) */
  depth?: number;
}) {
  if (state.fender === 'removed') return null;
  const alt = state.fender === 'alt';
  const useA0 = alt ? altA0 : a0;
  const useA1 = alt ? altA1 : a1;
  const useMat = alt ? altMat : mat;
  const rIn = fR + 0.016;
  const rOut = fR + 0.027;
  const midA = deg((useA0 + useA1) / 2);
  const flankZ = depth * 0.58;
  const flankDepth = depth * 0.42;
  return (
    <PickGroup slot="fender" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
      {/* centre spine with tapered tips */}
      <Extrude shape={arcBand(rIn + 0.004, rOut, useA0, useA1)} depth={depth} bevel={0.006} mat={useMat} pos={[fX, fY, 0]} />
      {/* flanks inset so the tips stay narrow */}
      {[-1, 1].map((s) => (
        <Extrude
          key={s}
          shape={arcBand(rIn, rOut - 0.0015, useA0 + 12, useA1 - 9)}
          depth={flankDepth}
          bevel={0.004}
          mat={useMat}
          pos={[fX, fY, s * flankZ]}
        />
      ))}
      {/* black inner liner */}
      <Extrude shape={arcBand(rIn - 0.004, rIn + 0.001, useA0 + 4, useA1 - 4)} depth={depth * 0.88} bevel={0.003} mat={MAT.plasticMatte} pos={[fX, fY, 0]} />
      {/* side mounting stays up to the fork lugs */}
      {[-1, 1].map((s) => {
        const a = deg(useA0 + 22);
        return (
          <Rod
            key={`st${s}`}
            a={[fX + Math.cos(a) * (rIn + 0.004), fY + Math.sin(a) * (rIn + 0.004), s * 0.056]}
            b={[fX + Math.cos(a + 0.28) * (rIn - 0.03), fY + Math.sin(a + 0.28) * (rIn - 0.03), s * 0.062]}
            r={0.006}
            mat={MAT.plasticBlack}
            radial={8}
          />
        );
      })}
      {bolts &&
        [useA0 + 20, useA1 - 18].flatMap((aDeg) =>
          [-1, 1].map((s) => {
            const a = deg(aDeg);
            const rr = rOut + 0.002;
            return (
              <Bolt
                key={`${aDeg}-${s}`}
                pos={[fX + Math.cos(a) * rr, fY + Math.sin(a) * rr, s * 0.036]}
                axis="z"
                r={0.0042}
                h={0.008}
                mat={MAT.steelDark}
              />
            );
          }),
        )}
    </PickGroup>
  );
}

/* ------------------------------------------------------------------ */
/* 125 cc VVA single cylinder engine (shared platform)                 */
/* ------------------------------------------------------------------ */

function Engine125() {
  const caseMat = paint('#2c3339', { metal: 0.58, rough: 0.36 });
  const coverMat = paint('#3b434b', { metal: 0.66, rough: 0.3 });
  const barrelMat = paint('#232930', { metal: 0.45, rough: 0.42 });
  const headMat = metal('#a7afb6', 0.34);
  const finMat = metal('#6c757d', 0.4);
  return (
    <group name="engine-vva-125">
      {/* crankcase */}
      <RB size={[0.3, 0.19, 0.215]} pos={[0.05, 0.375, 0]} radius={0.042} smoothness={3} mat={caseMat} />
      <RB size={[0.25, 0.09, 0.195]} pos={[0.04, 0.47, 0]} radius={0.03} mat={caseMat} />
      <RB size={[0.22, 0.055, 0.165]} pos={[0.05, 0.255, 0]} radius={0.02} mat={MAT.aluDark} />
      {/* cylinder + head, tilted forward */}
      <group position={[0.135, 0.55, 0]} rotation={[0, 0, -0.22]}>
        <RB size={[0.105, 0.19, 0.135]} pos={[0, 0, 0]} radius={0.016} mat={barrelMat} />
        {[-0.076, -0.053, -0.03, -0.007, 0.016, 0.039, 0.058].map((y) => (
          <RB key={y} size={[0.122, 0.007, 0.152]} pos={[0, y, 0]} radius={0.002} mat={finMat} />
        ))}
        <RB size={[0.13, 0.075, 0.168]} pos={[0.004, 0.135, 0]} radius={0.014} mat={headMat} />
        {[0.105, 0.128, 0.151].map((y) => (
          <RB key={`hf${y}`} size={[0.142, 0.006, 0.18]} pos={[0.004, y, 0]} radius={0.002} mat={finMat} />
        ))}
        <RB size={[0.105, 0.026, 0.14]} pos={[0.008, 0.185, 0]} radius={0.012} mat={coverMat} />
        {[-0.05, 0.05].map((z) => (
          <Cyl key={z} radius={0.007} height={0.014} pos={[0.05, 0.2, z]} radial={6} mat={MAT.steel} />
        ))}
        <Cyl radius={0.012} height={0.055} pos={[0.03, 0.225, 0.03]} radial={10} mat={MAT.plasticBlack} />
        <RB size={[0.055, 0.03, 0.04]} pos={[0.022, 0.26, 0.03]} radius={0.008} mat={MAT.plasticBlack} />
        <Cyl radius={0.016} height={0.04} pos={[-0.055, 0.135, 0.03]} rot={[0, 0, Math.PI / 2]} radial={10} mat={MAT.steelDark} />
      </group>
      {/* clutch cover, right side */}
      <group position={[0.015, 0.36, 0.112]}>
        <Cyl radius={0.093} height={0.036} rot={[Math.PI / 2, 0, 0]} radial={36} mat={coverMat} />
        <Ring radius={0.063} tube={0.006} pos={[0, 0, 0.019]} mat={MAT.aluBrushed} />
        <Cyl radius={0.032} height={0.014} pos={[0, 0, 0.022]} rot={[Math.PI / 2, 0, 0]} radial={22} mat={MAT.alu} />
        <Cyl radius={0.012} height={0.02} pos={[0, 0, 0.026]} rot={[Math.PI / 2, 0, 0]} radial={10} mat={MAT.steelDark} />
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <Cyl
              key={i}
              radius={0.0062}
              height={0.012}
              pos={[Math.cos(a) * 0.079, Math.sin(a) * 0.079, 0.02]}
              rot={[Math.PI / 2, 0, 0]}
              radial={6}
              mat={MAT.steel}
            />
          );
        })}
        <RB size={[0.062, 0.02, 0.012]} pos={[0.0, 0.0, 0.02]} radius={0.005} mat={MAT.aluDark} />
        <Cyl radius={0.02} height={0.014} pos={[0.045, 0.06, 0.022]} rot={[Math.PI / 2, 0, 0]} radial={12} mat={MAT.plasticBlack} />
        <Rod a={[0.05, -0.07, 0.022]} b={[0.078, -0.118, 0.032]} r={0.005} mat={MAT.alu} radial={8} />
        <TextDecal text="YAMAHA" width={0.088} height={0.02} pos={[0, 0.006, 0.0305]} color="#c9ced2" italic={false} font="sans" weight={800} letterSpacing={0.04} />
      </group>
      {/* stator cover, left side */}
      <group position={[0.02, 0.375, -0.112]}>
        <Cyl radius={0.085} height={0.032} rot={[Math.PI / 2, 0, 0]} radial={34} mat={MAT.aluDark} />
        <Ring radius={0.056} tube={0.0055} pos={[0, 0, -0.017]} mat={MAT.aluBrushed} />
        <Cyl radius={0.03} height={0.012} pos={[0, 0, -0.02]} rot={[Math.PI / 2, 0, 0]} radial={20} mat={MAT.alu} />
        <TextDecal text="YAMAHA" width={0.088} height={0.02} pos={[0, 0.004, -0.0268]} rot={[0, Math.PI, 0]} color="#c9ced2" italic={false} font="sans" weight={800} letterSpacing={0.04} />
      </group>
      {/* water pump, oil filter, starter, sprocket cover, shift shaft */}
      <Cyl radius={0.04} height={0.028} pos={[0.135, 0.295, 0.095]} rot={[Math.PI / 2, 0, 0]} radial={22} mat={MAT.aluCast} />
      <Cyl radius={0.014} height={0.036} pos={[0.135, 0.295, 0.1]} rot={[Math.PI / 2, 0, 0]} radial={12} mat={MAT.steelDark} />
      <Cyl radius={0.032} height={0.06} pos={[0.2, 0.315, 0.075]} rot={[0, 0, Math.PI / 2]} radial={20} mat={MAT.aluDark} />
      <Cyl radius={0.024} height={0.02} pos={[0.236, 0.315, 0.075]} rot={[0, 0, Math.PI / 2]} radial={6} mat={MAT.steel} />
      <Cyl radius={0.036} height={0.1} pos={[0.02, 0.29, -0.02]} rot={[0, 0, Math.PI / 2]} radial={20} mat={MAT.steelDark} />
      <RB size={[0.105, 0.12, 0.022]} pos={[0.02, 0.345, -0.106]} radius={0.025} mat={paint('#20262b', { metal: 0.45, rough: 0.42 })} />
      <Rod a={[0.0, 0.335, -0.125]} b={[0.06, 0.36, -0.15]} r={0.007} mat={MAT.aluDark} radial={8} />
      <RB size={[0.03, 0.014, 0.07]} pos={[0.065, 0.36, -0.158]} radius={0.006} mat={MAT.steelDark} />
      {/* oil filler, sight glass, breather */}
      <Cyl radius={0.016} height={0.02} pos={[0.06, 0.39, 0.128]} rot={[Math.PI / 2, 0, 0]} radial={16} mat={MAT.aluDark} />
      <Cyl radius={0.0065} height={0.004} pos={[0.02, 0.325, 0.132]} rot={[Math.PI / 2, 0, 0]} radial={12} mat={MAT.reflectorAmber} />
      <Cable points={[[0.085, 0.3, 0.125], [0.16, 0.36, 0.14], [0.2, 0.52, 0.115], [0.17, 0.69, 0.06]]} r={0.005} mat={MAT.steelDark} />
      {/* throttle body + airbox */}
      <RB size={[0.08, 0.07, 0.09]} pos={[0.03, 0.64, 0]} radius={0.016} mat={MAT.plasticDark} />
      <Cyl radius={0.024} height={0.07} pos={[0.045, 0.64, 0]} rot={[0, 0, Math.PI / 2]} radial={16} mat={MAT.aluDark} />
      <RB size={[0.25, 0.14, 0.185]} pos={[-0.1, 0.66, 0]} radius={0.03} mat={MAT.plasticMatte} />
      {/* radiator with fan and hoses */}
      <RB size={[0.05, 0.24, 0.26]} pos={[0.33, 0.6, 0]} radius={0.012} mat={MAT.plasticMatte} />
      {Array.from({ length: 9 }).map((_, i) => (
        <RB key={i} size={[0.014, 0.006, 0.24]} pos={[0.357, 0.495 + i * 0.026, 0]} radius={0.002} mat={MAT.aluDark} />
      ))}
      {[-1, 1].map((s) => (
        <RB key={s} size={[0.066, 0.25, 0.034]} pos={[0.33, 0.6, s * 0.145]} radius={0.013} mat={MAT.aluDark} />
      ))}
      <Cyl radius={0.08} height={0.024} pos={[0.298, 0.585, 0]} rot={[0, 0, Math.PI / 2]} radial={26} mat={MAT.plasticBlack} />
      {Array.from({ length: 5 }).map((_, i) => {
        const a = (i / 5) * Math.PI * 2 + 0.3;
        return (
          <RB key={`fan${i}`} size={[0.005, 0.068, 0.02]} pos={[0.284, 0.585 + Math.cos(a) * 0.042, Math.sin(a) * 0.042]} rot={[a, 0, 0]} radius={0.006} mat={MAT.plasticBlack} />
        );
      })}
      <Cable points={[[0.14, 0.3, 0.1], [0.23, 0.37, 0.135], [0.31, 0.5, 0.145]]} r={0.012} mat={MAT.rubberHose} />
      <Cable points={[[0.2, 0.66, 0.055], [0.27, 0.7, 0.1], [0.325, 0.72, 0.14]]} r={0.0105} mat={MAT.rubberHose} />
      <Cyl radius={0.014} height={0.01} pos={[0.31, 0.5, 0.146]} rot={[Math.PI / 2, 0, 0.15]} radial={10} mat={MAT.steel} />
      <Cyl radius={0.014} height={0.01} pos={[0.325, 0.72, 0.14]} rot={[Math.PI / 2, 0, 0.15]} radial={10} mat={MAT.steel} />
      {/* coolant reservoir left + horn + regulator */}
      <RB size={[0.055, 0.075, 0.035]} pos={[-0.085, 0.43, -0.1]} radius={0.014} mat={MAT.plasticWhite} />
      <Cyl radius={0.026} height={0.03} pos={[0.225, 0.56, 0.085]} rot={[0, 0, Math.PI / 2]} radial={18} mat={MAT.plasticBlack} />
      <RB size={[0.075, 0.06, 0.11]} pos={[-0.055, 0.5, -0.085]} radius={0.012} mat={MAT.plasticDark} />
      {/* VVA servo + cables */}
      <RB size={[0.075, 0.055, 0.06]} pos={[-0.03, 0.575, 0.07]} radius={0.014} mat={MAT.plasticBlack} />
      <Cable points={[[-0.005, 0.6, 0.08], [0.06, 0.64, 0.085], [0.115, 0.69, 0.06]]} r={0.003} />
      {/* engine mount lugs, bolts */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <RB size={[0.1, 0.035, 0.03]} pos={[0.26, 0.45, s * 0.1]} radius={0.008} mat={MAT.frameBlack} />
          <Bolt pos={[0.26, 0.45, s * 0.121]} r={0.009} h={0.012} />
          <Bolt pos={[0.02, 0.29, s * 0.122]} r={0.008} h={0.012} />
        </group>
      ))}
      {/* exhaust port flange */}
      <RB size={[0.014, 0.062, 0.07]} pos={[0.236, 0.648, 0.04]} radius={0.006} mat={MAT.steelDark} />
      {[-1, 1].map((s) => (
        <Bolt key={`ex${s}`} pos={[0.249, 0.648 + s * 0.022, 0.04]} axis="x" r={0.005} h={0.016} mat={MAT.steel} />
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Exhaust with muffler variants (MT: low short, XSR: stubby shield)   */
/* ------------------------------------------------------------------ */

function Muffler({
  a,
  b,
  rIn,
  rOut,
  mat,
  carbonTip = false,
  punch = false,
  boxy = false,
  carbonShield = false,
}: {
  a: Vec3;
  b: Vec3;
  rIn: number;
  rOut: number;
  mat: Mat;
  carbonTip?: boolean;
  punch?: boolean;
  boxy?: boolean;
  carbonShield?: boolean;
}) {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const p = (t: number): Vec3 => lerp3(a, b, t);
  const mid = p(0.5);
  const rMid = rIn + (rOut - rIn) * 0.5;
  const carbon = paint('#14171b', { metal: 0.25, rough: 0.3 });
  const tipMat = carbonTip ? carbon : mat;
  const punchedShieldMat = metal('#aeb5bb', 0.3);
  const endCapMat = metal('#a6adb3', 0.36);
  const shieldBaseMat = paint('#181c20', { metal: 0.3, rough: 0.5 });
  // MT-125 carbon blade heat shield: local can space (x along the can toward the rear, y up), hugging the front-lower flank.
  const shieldPts: Array<[number, number]> = [
    [-0.46 * len, 0.44 * rOut],
    [-0.21 * len, 0.62 * rOut],
    [0.05 * len, 0.38 * rOut],
    [0.1 * len, -0.12 * rOut],
    [-0.01 * len, -1.14 * rOut],
    [-0.33 * len, -0.8 * rOut],
    [-0.47 * len, -0.22 * rOut],
  ];
  const shieldShape = polygon(shieldPts);
  const shieldBBox = {
    x0: -0.47 * len,
    x1: 0.11 * len,
    y0: -1.16 * rOut,
    y1: 0.66 * rOut,
    w: 0.58 * len,
    h: 1.82 * rOut,
    cx: -0.18 * len,
    cy: -0.25 * rOut,
  };
  return (
    <group>
      {/* main can: round/tapered MT can with brushed end cap, or round can */}
      {boxy ? (
        <>
          <Rod a={a} b={p(0.16)} r={rIn * 0.7} r2={rIn} mat={mat} radial={32} />
          <Rod a={p(0.16)} b={p(0.82)} r={rIn} r2={rOut} mat={mat} radial={32} />
          <Rod a={p(0.82)} b={p(0.92)} r={rOut} r2={rOut + 0.001} mat={mat} radial={32} />
          {/* brushed aluminium end cap with dark outlet */}
          <Rod a={p(0.915)} b={p(0.98)} r={rOut + 0.005} r2={rOut * 0.84} mat={endCapMat} radial={32} />
          <Rod a={p(0.98)} b={p(1.0)} r={rOut * 0.84} r2={rOut * 0.62} mat={endCapMat} radial={32} />
          <Rod a={p(0.995)} b={p(1.025)} r={rOut * 0.34} r2={rOut * 0.3} mat={MAT.plasticBlack} radial={20} />
        </>
      ) : (
        <>
          <Rod a={a} b={p(0.3)} r={rIn * 0.86} r2={rIn} mat={mat} radial={28} />
          <Rod a={p(0.3)} b={p(0.78)} r={rIn} r2={rOut * 0.98} mat={mat} radial={28} />
          <Rod a={p(0.78)} b={b} r={rOut * 0.98} r2={rOut} mat={tipMat} radial={28} />
        </>
      )}
      {/* end cap + outlet ring */}
      {boxy ? (
        <>
          <Rod a={p(0.905)} b={p(0.915)} r={rOut + 0.008} r2={rOut + 0.008} mat={MAT.steelDark} radial={32} />
          <Rod a={p(1.018)} b={p(1.03)} r={rOut * 0.36} r2={rOut * 0.34} mat={MAT.steelDark} radial={20} />
        </>
      ) : (
        <>
          <Rod a={p(0.985)} b={p(1.03)} r={rOut + 0.004} r2={rOut - 0.002} mat={MAT.steelDark} radial={28} />
          <Rod a={p(1.02)} b={p(1.07)} r={rOut * 0.62} r2={rOut * 0.5} mat={MAT.plasticBlack} radial={20} />
        </>
      )}
      <Rod a={p(0.17)} b={p(0.2)} r={rIn + 0.003} mat={MAT.steelDark} radial={26} />
      <Rod a={p(0.3)} b={p(0.33)} r={rIn + 0.004} mat={MAT.steelDark} radial={26} />
      {carbonShield && (
        <group position={mid} rotation={[0, 0, ang]}>
          <group rotation={[-0.1, 0, 0]}>
            {/* MT-125: sculpted carbon-look blade heat shield covering the front-lower flank of the can (photo) */}
            <Extrude shape={shieldShape} depth={0.014} bevel={0.004} bevelSeg={2} mat={shieldBaseMat} pos={[0, 0, rOut * 0.8]} curveSegments={4} />
            <GraphicDecal
              id="mt125-exhaust-shield"
              px={[640, 280]}
              width={shieldBBox.w}
              height={shieldBBox.h}
              pos={[shieldBBox.cx, shieldBBox.cy, rOut * 0.8 + 0.0085]}
              draw={(ctx, w, h) => {
                const X = (v: number) => ((v - shieldBBox.x0) / shieldBBox.w) * w;
                const Y = (v: number) => ((shieldBBox.y1 - v) / shieldBBox.h) * h;
                ctx.beginPath();
                shieldPts.forEach(([px, py], i) => {
                  if (i === 0) ctx.moveTo(X(px), Y(py));
                  else ctx.lineTo(X(px), Y(py));
                });
                ctx.closePath();
                ctx.fillStyle = '#1b2025';
                ctx.fill();
                ctx.save();
                ctx.clip();
                // carbon twill weave: fine 45-degree cross-hatch
                for (let k = -h; k < w + h; k += 9) {
                  ctx.lineWidth = 4;
                  ctx.strokeStyle = k % 18 === 0 ? 'rgba(190,200,210,0.11)' : 'rgba(0,0,0,0.42)';
                  ctx.beginPath();
                  ctx.moveTo(k, 0);
                  ctx.lineTo(k + h, h);
                  ctx.stroke();
                  ctx.strokeStyle = k % 18 === 0 ? 'rgba(0,0,0,0.4)' : 'rgba(160,170,180,0.08)';
                  ctx.beginPath();
                  ctx.moveTo(k + h, 0);
                  ctx.lineTo(k, h);
                  ctx.stroke();
                }
                ctx.restore();
                ctx.strokeStyle = 'rgba(120,128,136,0.55)';
                ctx.lineWidth = 5;
                ctx.lineJoin = 'round';
                ctx.stroke();
              }}
            />
            {/* shield bolts */}
            {[[-0.43, 0.18], [-0.36, -0.45], [0.055, 0.14]].map(([bx, by], i) => (
              <Cyl
                key={`cbolt${i}`}
                radius={0.0055}
                height={0.01}
                pos={[bx * len, by * rOut, rOut * 0.8 + 0.012]}
                rot={[Math.PI / 2, 0, 0]}
                radial={10}
                mat={MAT.steel}
              />
            ))}
          </group>
        </group>
      )}
      {punch && (
        <>
          {/* XSR-125: fat perforated retro heat shield in brushed silver wrapping the top and outboard side */}
          <RB
            size={[len * 0.68, rMid * 1.62, 0.018]}
            pos={[mid[0], mid[1] + 0.014, mid[2] + rMid * 0.78]}
            rot={[0, 0, ang]}
            radius={0.032}
            mat={punchedShieldMat}
          />
          <RB
            size={[len * 0.64, 0.012, rMid * 1.5]}
            pos={[mid[0], mid[1] + rMid * 0.98 + 0.014, mid[2] - rMid * 0.05]}
            rot={[0, 0, ang]}
            radius={0.006}
            mat={punchedShieldMat}
          />
          {[-0.03, 0, 0.03].flatMap((dy) =>
            Array.from({ length: 9 }).map((_, i) => {
              const t = -0.285 + i * 0.071;
              return (
                <Cyl
                  key={`perf${dy}-${i}`}
                  radius={0.0085}
                  height={0.008}
                  pos={[mid[0] + t * len, mid[1] + 0.014 + dy, mid[2] + rMid * 0.78 + 0.011]}
                  rot={[Math.PI / 2, 0, 0]}
                  radial={12}
                  mat={paint('#3a4249', { metal: 0.35, rough: 0.55 })}
                />
              );
            }),
          )}
          {Array.from({ length: 5 }).map((_, i) => {
            const t = -0.24 + i * 0.12;
            return (
              <Cyl
                key={`ptop${i}`}
                radius={0.0085}
                height={0.008}
                pos={[mid[0] + t * len, mid[1] + rMid * 0.98 + 0.022, mid[2] - rMid * 0.28]}
                rot={[0, 0, 0]}
                radial={12}
                mat={paint('#3a4249', { metal: 0.35, rough: 0.55 })}
              />
            );
          })}
          {[-0.3, 0.3].map((t) => (
            <Cyl
              key={`pbolt${t}`}
              radius={0.006}
              height={0.012}
              pos={[mid[0] + t * len, mid[1] + 0.014 - rMid * 0.66, mid[2] + rMid * 0.86]}
              rot={[Math.PI / 2, 0, 0]}
              radial={8}
              mat={MAT.steel}
            />
          ))}
        </>
      )}
    </group>
  );
}

function Exhaust125({
  state,
  variant,
  selectedSlot,
  onSelectSlot,
}: {
  state: KitState;
  variant: 'mt' | 'xsr';
  selectedSlot?: string | null;
  onSelectSlot?: (slot: string) => void;
}) {
  if (state.exhaust === 'removed') return null;
  const race = state.exhaust === 'race';
  const short = state.exhaust === 'short';
  const headerMat = race ? MAT.titanium : metal('#262a2e', 0.42);
  const header: Vec3[] = [
    [0.225, 0.645, 0.04],
    [0.305, 0.585, 0.055],
    [0.355, 0.43, 0.068],
    [0.305, 0.27, 0.092],
    [0.15, 0.205, 0.122],
    [-0.04, 0.22, 0.145],
  ];
  let a: Vec3;
  let b: Vec3;
  let mIn: number;
  let mOut: number;
  let mMat: Mat;
  let punch = false;
  const carbon = paint('#14171b', { metal: 0.3, rough: 0.32 });
  const muffBlack = paint('#15181c', { metal: 0.5, rough: 0.4 });
  if (variant === 'mt') {
    if (race) {
      a = [-0.086, 0.375, 0.165];
      b = [-0.285, 0.468, 0.172];
      mIn = 0.042;
      mOut = 0.05;
      mMat = carbon;
    } else if (short) {
      a = [-0.1, 0.368, 0.168];
      b = [-0.315, 0.482, 0.175];
      mIn = 0.046;
      mOut = 0.054;
      mMat = MAT.titanium;
    } else {
      a = [-0.055, 0.33, 0.172];
      b = [-0.47, 0.49, 0.19];
      mIn = 0.05;
      mOut = 0.062;
      mMat = paint('#17191c', { metal: 0.42, rough: 0.5 });
    }
  } else {
    if (race) {
      a = [-0.08, 0.33, 0.165];
      b = [-0.3, 0.46, 0.172];
      mIn = 0.046;
      mOut = 0.055;
      mMat = carbon;
    } else if (short) {
      a = [-0.095, 0.31, 0.168];
      b = [-0.34, 0.445, 0.175];
      mIn = 0.05;
      mOut = 0.058;
      mMat = MAT.titanium;
    } else {
      a = [-0.09, 0.298, 0.162];
      b = [-0.44, 0.42, 0.178];
      mIn = 0.056;
      mOut = 0.068;
      mMat = muffBlack;
      punch = true;
    }
  }
  header.push(lerp3(a, b, 0.02));
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return (
    <PickGroup slot="exhaust" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
      <Tube points={header} radius={0.018} mat={headerMat} segments={56} radial={14} />
      <Rod a={[0.225, 0.645, 0.04]} b={[0.2, 0.66, 0.035]} r={0.026} mat={headerMat} radial={14} />
      <Rod a={[0.355, 0.43, 0.068]} b={[0.36, 0.44, 0.072]} r={0.027} mat={MAT.steelDark} radial={18} />
      <Cyl radius={0.011} height={0.022} pos={[0.353, 0.47, 0.083]} rot={[Math.PI / 2, 0, 0]} radial={10} mat={MAT.aluDark} />
      <Cable points={[[0.353, 0.47, 0.096], [0.32, 0.55, 0.105], [0.25, 0.63, 0.1]]} r={0.0035} />
      <Muffler a={a} b={b} rIn={mIn} rOut={mOut} mat={mMat} carbonTip={variant === 'mt' && !race && !short} punch={punch} boxy={variant === 'mt' && !race} carbonShield={variant === 'mt' && !race && !short} />
      {/* hanger strap + bolts */}
      <Rod a={lerp3(a, b, 0.55)} b={[lerp3(a, b, 0.55)[0], 0.48, lerp3(a, b, 0.55)[2] - 0.045]} r={0.007} mat={MAT.steelDark} radial={8} />
      <Bolt pos={[lerp3(a, b, 0.55)[0], 0.48, lerp3(a, b, 0.55)[2] - 0.058]} r={0.0065} h={0.012} />
      {/* clamp bands */}
      <Cyl radius={mIn + (variant === 'mt' ? 0.004 : 0.008)} height={0.008} pos={lerp3(a, b, 0.3)} rot={[0, 0, ang - Math.PI / 2]} radial={24} mat={variant === 'mt' ? MAT.steelDark : MAT.steel} />
      <Cyl radius={mOut + (variant === 'mt' ? 0.002 : 0.006)} height={0.008} pos={lerp3(a, b, 0.8)} rot={[0, 0, ang - Math.PI / 2]} radial={24} mat={MAT.steelDark} />
    </PickGroup>
  );
}

/* ------------------------------------------------------------------ */
/* Headlamps + instrument clusters                                     */
/* ------------------------------------------------------------------ */

function RoundHeadlamp({ x, y, bucketMat, lensOn = true, scale = 1 }: { x: number; y: number; bucketMat: Mat; lensOn?: boolean; scale?: number }) {
  const reflector = metal('#7f878e', 0.3);
  const drlMat = lensOn ? MAT.ledPos : MAT.plasticLight;
  const ledMat = lensOn ? MAT.ledWhite : MAT.lensWhite;
  return (
    <group position={[x, y, 0]} scale={scale}>
      {/* shallow painted bowl + tapered black rear bucket */}
      <Cyl radius={0.09} height={0.06} pos={[-0.036, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={40} mat={bucketMat} />
      <Cyl radius={0.09} radiusTop={0.05} height={0.05} pos={[-0.09, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={28} mat={MAT.plasticBlack} />
      {/* chrome bezel ring with dark inner step */}
      <Ring radius={0.092} tube={0.0075} pos={[0.0, 0, 0]} rot={[0, Math.PI / 2, 0]} mat={MAT.chrome} />
      <Ring radius={0.0845} tube={0.0032} pos={[0.004, 0, 0]} rot={[0, Math.PI / 2, 0]} mat={MAT.aluDark} />
      {/* clear lens */}
      <Cyl radius={0.088} height={0.012} pos={[0.012, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={40} mat={MAT.glassClear} />
      {/* bright reflector dish + LED DRL ring + central projector */}
      <Cyl radius={0.085} height={0.006} pos={[-0.008, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={36} mat={reflector} />
      <Ring radius={0.063} tube={0.0045} pos={[-0.002, 0, 0]} rot={[0, Math.PI / 2, 0]} mat={drlMat} />
      <Cyl radius={0.036} height={0.014} pos={[0.0, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={24} mat={MAT.plasticBlack} />
      <Ring radius={0.036} tube={0.003} pos={[0.006, 0, 0]} rot={[0, Math.PI / 2, 0]} mat={MAT.chrome} />
      <Cyl radius={0.016} height={0.008} pos={[0.006, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={22} mat={ledMat} />
      {/* horizontal chrome divider brow across the lens */}
      <RB size={[0.005, 0.007, 0.152]} pos={[0.0135, 0.004, 0]} radius={0.0025} mat={MAT.chrome} />
      {/* two small side marker pods inside the lens */}
      {[1, -1].map((s) => (
        <group key={s}>
          <Cyl radius={0.0095} height={0.012} pos={[-0.003, 0, s * 0.046]} rot={[0, 0, Math.PI / 2]} radial={14} mat={MAT.aluDark} />
          <Cyl radius={0.0065} height={0.008} pos={[0.004, 0, s * 0.046]} rot={[0, 0, Math.PI / 2]} radial={12} mat={ledMat} />
        </group>
      ))}
      {/* bucket seams + vent boss */}
      <Ring radius={0.088} tube={0.0028} pos={[-0.066, 0, 0]} rot={[0, Math.PI / 2, 0]} mat={MAT.plasticMatte} />
      <Cyl radius={0.011} height={0.02} pos={[-0.03, 0.078, 0.028]} rot={[0, 0, 0.5]} radial={12} mat={MAT.plasticBlack} />
      <Cyl radius={0.012} height={0.022} pos={[-0.115, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={12} mat={MAT.plasticBlack} />
      <Cable points={[[-0.12, 0.004, 0.012], [-0.155, 0.03, 0.045], [-0.195, 0.06, 0.07]]} r={0.005} mat={MAT.rubber} />
    </group>
  );
}

function AngularHeadlamp({ x, y }: { x: number; y: number }) {
  const housing = paint('#171b20', { metal: 0.35, rough: 0.4 });
  return (
    <group position={[x, y, 0]}>
      <RB size={[0.1, 0.12, 0.2]} pos={[-0.015, 0, 0]} radius={0.03} smoothness={3} mat={housing} />
      <RB size={[0.03, 0.07, 0.075]} pos={[0.04, -0.005, 0]} radius={0.012} mat={MAT.plasticBlack} />
      <RB size={[0.02, 0.05, 0.052]} pos={[0.055, -0.002, 0]} radius={0.01} mat={MAT.ledWhite} />
      <RB size={[0.012, 0.08, 0.09]} pos={[0.05, 0, 0]} radius={0.008} mat={MAT.glassClear} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <RB size={[0.03, 0.095, 0.036]} pos={[0.036, 0.012, s * 0.066]} rot={[s * 0.42, 0, 0.2]} radius={0.011} mat={housing} />
          <RB size={[0.018, 0.078, 0.016]} pos={[0.054, 0.016, s * 0.073]} rot={[s * 0.42, 0, 0.2]} radius={0.006} mat={MAT.ledPos} />
        </group>
      ))}
      <RB size={[0.085, 0.034, 0.16]} pos={[-0.03, -0.075, 0]} radius={0.014} mat={MAT.plasticMatte} />
      <RB size={[0.03, 0.03, 0.1]} pos={[0.02, -0.085, 0]} radius={0.008} mat={MAT.plasticBlack} />
      <RB size={[0.05, 0.09, 0.14]} pos={[-0.085, 0.0, 0]} radius={0.018} mat={MAT.plasticMatte} />
      <Cyl radius={0.024} height={0.02} pos={[0.066, -0.02, 0]} rot={[0, 0, Math.PI / 2]} radial={22} mat={MAT.plasticBlack} />
      <Ring radius={0.024} tube={0.0035} pos={[0.076, -0.02, 0]} rot={[0, Math.PI / 2, 0]} mat={MAT.chrome} />
    </group>
  );
}

function TftCluster({ x, y }: { x: number; y: number }) {
  return (
    <group position={[x, y, 0]}>
      <RB size={[0.042, 0.09, 0.11]} pos={[0.004, 0, 0]} rot={[0, 0, 0.38]} radius={0.016} mat={MAT.plasticDark} />
      <RB size={[0.036, 0.082, 0.102]} pos={[0, 0, 0]} rot={[0, 0, 0.38]} radius={0.014} mat={MAT.plasticBlack} />
      <RB size={[0.005, 0.06, 0.086]} pos={[-0.019, 0.0, 0]} rot={[0, 0, 0.38]} radius={0.004} mat={MAT.display} />
      <RB size={[0.003, 0.006, 0.056]} pos={[-0.0225, 0.02, 0]} rot={[0, 0, 0.38]} radius={0.0015} mat={MAT.ledWhite} />
      <RB size={[0.003, 0.006, 0.034]} pos={[-0.0225, 0.008, 0.011]} rot={[0, 0, 0.38]} radius={0.0015} mat={MAT.ledPos} />
      <Rod a={[0.02, -0.04, 0]} b={[0.05, -0.085, 0]} r={0.008} mat={MAT.plasticMatte} radial={8} />
      <Cable points={[[0.02, -0.052, 0.015], [0.035, -0.09, 0.035], [0.02, -0.135, 0.05], [0.0, -0.18, 0.04]]} r={0.005} mat={MAT.rubber} />
    </group>
  );
}

function RoundCluster({ x, y }: { x: number; y: number }) {
  return (
    <group position={[x, y, 0]} rotation={[0, 0, 0.22]}>
      <Cyl radius={0.052} height={0.042} rot={[0, 0, Math.PI / 2]} radial={30} mat={MAT.plasticBlack} />
      <Cyl radius={0.046} height={0.006} pos={[-0.023, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={28} mat={MAT.chrome} />
      <Cyl radius={0.041} height={0.006} pos={[-0.027, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={28} mat={MAT.display} />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = deg(i * 30 + 15);
        return (
          <RB
            key={i}
            size={[0.0025, 0.004, i % 3 === 0 ? 0.01 : 0.006]}
            pos={[-0.031, Math.sin(a) * 0.031, Math.cos(a) * 0.031]}
            rot={[-a, 0, 0]}
            radius={0.001}
            mat={MAT.aluPolished}
          />
        );
      })}
      <RB size={[0.003, 0.028, 0.0035]} pos={[-0.0315, 0.008, 0.004]} rot={[0, 0, -0.75]} radius={0.001} mat={MAT.ledWhite} />
      <Cyl radius={0.007} height={0.014} pos={[0, -0.014, 0.055]} rot={[Math.PI / 2, 0, 0]} radial={10} mat={MAT.aluDark} />
      <Cyl radius={0.012} height={0.02} pos={[0.022, 0.01, 0]} rot={[0, 0, Math.PI / 2]} radial={10} mat={MAT.plasticBlack} />
      <Rod a={[0.01, -0.045, 0]} b={[0.035, -0.08, 0]} r={0.008} mat={MAT.aluDark} radial={8} />
      <Cable points={[[0.02, -0.06, 0], [0.03, -0.1, 0.02], [0.0, -0.15, 0.035]]} r={0.005} mat={MAT.rubber} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Mirrors                                                             */
/* ------------------------------------------------------------------ */

function Mirrors({
  clipon,
  barEnd,
  round,
  x,
  y,
  width = 0.78,
  sweep = 0.05,
  rise = 0.035,
  rakeDeg = 26,
  legOffset = 0.095,
  selectedSlot,
  onSelectSlot,
}: {
  clipon: boolean;
  barEnd: boolean;
  round: boolean;
  x: number;
  y: number;
  width?: number;
  sweep?: number;
  rise?: number;
  rakeDeg?: number;
  legOffset?: number;
  selectedSlot?: string | null;
  onSelectSlot?: (slot: string) => void;
}) {
  const half = width / 2;
  const topY = y + rise;
  const stemMat = MAT.plasticBlack;
  return (
    <PickGroup slot="mirrors" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
      {([-1, 1] as const).map((side) => {
        let base: Vec3;
        let head: Vec3;
        let barEndPos: Vec3;
        if (clipon) {
          const cx = x + Math.sin(deg(rakeDeg)) * 0.03;
          const cy = y - 0.01;
          barEndPos = [cx - 0.07, cy - 0.075, side * (legOffset + 0.185)];
          base = [cx - 0.01, cy + 0.005, side * (legOffset + 0.03)];
          head = [base[0] - 0.03, base[1] + 0.1, side * (legOffset + 0.205)];
        } else {
          const gx = x - sweep - 0.004;
          const gy = topY + 0.008;
          barEndPos = [gx, gy, side * (half + 0.004)];
          base = [gx + 0.012, gy + 0.008, side * (half - 0.17)];
          head = [gx - 0.04, gy + 0.086, side * (half - 0.05)];
        }
        if (barEnd) {
          const stemTop: Vec3 = [barEndPos[0] - 0.01, barEndPos[1] + 0.075, barEndPos[2] + side * 0.03];
          return (
            <group key={side}>
              <Rod a={barEndPos} b={stemTop} r={0.006} mat={MAT.aluDark} radial={8} />
              <Cyl radius={0.04} height={0.022} pos={[stemTop[0] - 0.006, stemTop[1] + 0.032, stemTop[2]]} rot={[0, 0, Math.PI / 2]} radial={26} mat={stemMat} />
              <Cyl radius={0.035} height={0.006} pos={[stemTop[0] - 0.019, stemTop[1] + 0.032, stemTop[2]]} rot={[0, 0, Math.PI / 2]} radial={24} mat={MAT.mirrorGlass} />
              <Cyl radius={0.0075} height={0.026} pos={barEndPos} rot={[Math.PI / 2, 0, 0]} radial={10} mat={MAT.aluDark} />
            </group>
          );
        }
        const mid: Vec3 = [base[0] - 0.004, (base[1] + head[1]) / 2 + 0.02, base[2] + side * 0.05];
        return (
          <group key={side}>
            <Tube points={[base, mid, [head[0] + 0.004, head[1] - 0.038, head[2] - side * 0.004]]} radius={0.0058} mat={stemMat} segments={18} radial={8} />
            <Cyl radius={0.011} height={0.018} pos={base} radial={10} mat={MAT.plasticBlack} />
            <Cyl radius={0.0075} height={0.024} pos={[base[0] + 0.006, base[1] + 0.014, base[2] + side * 0.016]} rot={[0, 0, -side * 0.3]} radial={10} mat={MAT.rubber} />
            <Bolt pos={[base[0] - 0.002, base[1] - 0.01, base[2] + side * 0.004]} axis="y" r={0.005} h={0.012} />
            <Cyl radius={0.009} height={0.018} pos={mid} rot={[Math.PI / 2, 0, 0.3]} radial={10} mat={stemMat} />
            {round ? (
              <>
                <Cyl radius={0.038} height={0.024} pos={head} rot={[0, 0, Math.PI / 2]} radial={28} mat={stemMat} />
                <Ring radius={0.038} tube={0.003} pos={[head[0] - 0.011, head[1], head[2]]} rot={[0, Math.PI / 2, 0]} mat={MAT.steelDark} />
                <Cyl radius={0.033} height={0.005} pos={[head[0] - 0.016, head[1], head[2]]} rot={[0, 0, Math.PI / 2]} radial={26} mat={MAT.mirrorGlass} />
              </>
            ) : (
              <>
                <RB size={[0.022, 0.048, 0.086]} pos={head} rot={[0, 0, 0.12]} radius={0.021} smoothness={3} mat={stemMat} />
                <RB size={[0.004, 0.04, 0.076]} pos={[head[0] - 0.011, head[1], head[2]]} rot={[0, 0, 0.12]} radius={0.016} mat={MAT.mirrorGlass} />
              </>
            )}
          </group>
        );
      })}
    </PickGroup>
  );
}

/* ------------------------------------------------------------------ */
/* Frame, rolling chassis                                              */
/* ------------------------------------------------------------------ */

function RiderDetails({ x = -0.09, y = 0.355, z = 0.15 }: { x?: number; y?: number; z?: number }) {
  return (
    <group name="rider-controls">
      {/* rear brake master cylinder + reservoir */}
      <Cyl radius={0.017} height={0.08} pos={[x + 0.145, y + 0.1, z - 0.045]} rot={[0, 0, 0.42]} radial={16} mat={MAT.aluDark} />
      <Cyl radius={0.019} height={0.012} pos={[x + 0.16, y + 0.135, z - 0.045]} rot={[0, 0, 0.42]} radial={16} mat={MAT.alu} />
      <Cable points={[[x + 0.21, y + 0.14, z - 0.03], [x + 0.2, y + 0.17, z - 0.015], [x + 0.185, y + 0.19, z - 0.015]]} r={0.0038} />
      <RB size={[0.045, 0.05, 0.036]} pos={[x + 0.12, y + 0.195, z - 0.018]} radius={0.012} mat={MAT.plasticWhite} />
      <Cyl radius={0.014} height={0.012} pos={[x + 0.12, y + 0.225, z - 0.018]} radial={12} mat={MAT.plasticBlack} />
      {/* shift linkage with rose joints */}
      <Rod a={[x + 0.165, y + 0.01, -z - 0.005]} b={[x + 0.265, y - 0.065, -z - 0.015]} r={0.0055} mat={MAT.aluDark} radial={8} />
      <Bolt pos={[x + 0.165, y + 0.01, -z - 0.008]} axis="z" r={0.0065} h={0.014} />
      <Bolt pos={[x + 0.265, y - 0.065, -z - 0.018]} axis="z" r={0.0065} h={0.014} />
      {/* footrest bracket fasteners + pivot caps */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Bolt pos={[x + 0.025, y + 0.05, s * (z - 0.04)]} axis="z" r={0.0055} h={0.01} mat={MAT.alu} />
          <Bolt pos={[x - 0.025, y - 0.012, s * (z - 0.04)]} axis="z" r={0.0055} h={0.01} mat={MAT.alu} />
          <Cyl radius={0.014} height={0.008} pos={[x, y, s * (z - 0.028)]} rot={[Math.PI / 2, 0, 0]} radial={10} mat={MAT.steelDark} />
        </group>
      ))}
    </group>
  );
}

function BarDetails({ x, y, width = 0.78, sweep = 0.052, rise = 0.04 }: { x: number; y: number; width?: number; sweep?: number; rise?: number }) {
  const half = width / 2;
  const gy = y + rise;
  const gx = x - sweep;
  return (
    <group name="bar-details">
      {([-1, 1] as const).map((s) => (
        <group key={s}>
          <RB size={[0.034, 0.03, 0.044]} pos={[gx + 0.004, gy + 0.006, s * (half - 0.135)]} radius={0.011} mat={MAT.plasticBlack} />
          <Bolt pos={[gx + 0.028, gy + 0.006, s * (half - 0.13)]} axis="x" r={0.0042} h={0.008} mat={MAT.steelDark} />
          <Bolt pos={[gx + 0.028, gy + 0.006, s * (half - 0.16)]} axis="x" r={0.0042} h={0.008} mat={MAT.steelDark} />
          <RB size={[0.026, 0.014, 0.026]} pos={[gx + 0.006, gy + 0.016, s * (half - 0.195)]} radius={0.006} mat={MAT.aluDark} />
          <Bolt pos={[gx + 0.006, gy + 0.026, s * (half - 0.195)]} axis="y" r={0.0055} h={0.01} mat={MAT.steel} />
        </group>
      ))}
      {/* brake fluid cup on the right master cylinder */}
      <Cyl radius={0.014} height={0.026} pos={[gx + 0.02, gy + 0.038, half - 0.215]} radial={16} mat={MAT.plasticWhite} />
      <Cyl radius={0.01} height={0.01} pos={[gx + 0.02, gy + 0.056, half - 0.215]} radial={12} mat={MAT.plasticBlack} />
      <RB size={[0.03, 0.011, 0.03]} pos={[gx + 0.02, gy + 0.02, half - 0.215]} radius={0.005} mat={MAT.plasticBlack} />
      <Cable points={[[gx + 0.02, gy + 0.018, half - 0.215], [gx + 0.01, gy + 0.0, half - 0.19], [gx + 0.004, gy - 0.01, half - 0.16]]} r={0.0038} />
    </group>
  );
}

function FrameYamaha({ fX, fY, pivotX, pivotY, rearX }: { fX: number; fY: number; pivotX: number; pivotY: number; rearX: number }) {
  const hb = forkPoint(fX, fY, 26, 0.7, 0.8);
  const ht = forkPoint(fX, fY, 26, 0.7, 1.005);
  const subEndX = rearX + 0.06;
  return (
    <group name="deltabox-frame">
      <Rod a={[hb[0], hb[1], 0]} b={[ht[0], ht[1], 0]} r={0.034} mat={MAT.frameBlack} radial={20} />
      {/* broad Deltabox side beams under the tank */}
      {[-1, 1].map((s) => (
        <Extrude
          key={`beam${s}`}
          shape={smoothShape([[0.355, 0.725], [0.27, 0.69], [0.15, 0.605], [0.03, 0.515], [-0.07, 0.455], [-0.125, 0.425], [-0.135, 0.39], [-0.085, 0.375], [0.0, 0.405], [0.11, 0.475], [0.24, 0.565], [0.345, 0.635], [0.385, 0.675], [0.375, 0.705]], true)}
          depth={0.026}
          bevel={0.006}
          mat={MAT.frameBlack}
          pos={[0, 0, s * 0.098]}
        />
      ))}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Tube
            points={[
              [hb[0] - 0.01, hb[1] + 0.02, s * 0.058],
              [0.21, 0.79, s * 0.1],
              [0.05, 0.73, s * 0.108],
              [-0.09, 0.6, s * 0.102],
              [pivotX + 0.01, pivotY + 0.035, s * 0.092],
            ]}
            radius={0.026}
            mat={MAT.frameBlack}
            segments={28}
            radial={12}
          />
          <Tube
            points={[
              [0.315, 0.715, s * 0.06],
              [0.287, 0.55, s * 0.088],
              [0.24, 0.4, s * 0.094],
              [0.165, 0.302, s * 0.094],
              [0.03, 0.292, s * 0.094],
              [-0.085, 0.345, s * 0.094],
              [pivotX, pivotY, s * 0.092],
            ]}
            radius={0.017}
            mat={MAT.frameBlack}
            segments={28}
            radial={10}
          />
          <Tube
            points={[
              [-0.08, 0.712, s * 0.058],
              [-0.26, 0.738, s * 0.08],
              [-0.46, 0.754, s * 0.072],
              [subEndX, 0.772, s * 0.04],
            ]}
            radius={0.013}
            mat={MAT.frameBlack}
            segments={24}
            radial={10}
          />
          <Rod a={[-0.24, 0.742, s * 0.08]} b={[pivotX - 0.02, pivotY + 0.02, s * 0.088]} r={0.012} mat={MAT.frameBlack} radial={10} />
          <RB size={[0.08, 0.11, 0.012]} pos={[0.24, 0.5, s * 0.105]} radius={0.012} mat={MAT.frameBlack} />
          <Bolt pos={[0.24, 0.52, s * 0.114]} axis="z" r={0.008} h={0.014} mat={MAT.steel} />
          <Bolt pos={[0.24, 0.475, s * 0.114]} axis="z" r={0.008} h={0.014} mat={MAT.steel} />
        </group>
      ))}
      <Rod a={[0.21, 0.79, -0.1]} b={[0.21, 0.79, 0.1]} r={0.017} mat={MAT.frameBlack} radial={12} />
      <Rod a={[-0.09, 0.6, -0.102]} b={[-0.09, 0.6, 0.102]} r={0.016} mat={MAT.frameBlack} radial={12} />
      <Rod a={[-0.26, 0.738, -0.08]} b={[-0.26, 0.738, 0.08]} r={0.012} mat={MAT.frameBlack} radial={10} />
      {/* battery + fuse box + main loom */}
      <RB size={[0.14, 0.08, 0.105]} pos={[-0.37, 0.705, 0]} radius={0.014} mat={MAT.plasticBlack} />
      <RB size={[0.12, 0.008, 0.095]} pos={[-0.37, 0.748, 0]} radius={0.004} mat={MAT.plasticDark} />
      {[-1, 1].map((s) => (
        <group key={`bat${s}`}>
          <Cyl radius={0.01} height={0.014} pos={[-0.34, 0.752, s * 0.03]} radial={12} mat={MAT.plasticDark} />
          <Cyl radius={0.006} height={0.01} pos={[-0.34, 0.761, s * 0.03]} radial={10} mat={s === 1 ? MAT.redAno : MAT.steelDark} />
        </group>
      ))}
      <RB size={[0.05, 0.034, 0.044]} pos={[-0.265, 0.735, 0.04]} radius={0.008} mat={MAT.plasticBlack} />
      <Cyl radius={0.016} height={0.05} pos={[-0.28, 0.68, 0.084]} rot={[0, 0, Math.PI / 2]} radial={14} mat={MAT.steelDark} />
      <Cable points={[[-0.34, 0.762, 0.034], [-0.3, 0.74, 0.06], [-0.26, 0.69, 0.078]]} r={0.005} mat={MAT.redAno} />
      <Cable points={[[-0.265, 0.735, 0.04], [-0.2, 0.725, 0.07], [-0.1, 0.71, 0.085], [0.03, 0.73, 0.095], [0.18, 0.77, 0.085], [0.3, 0.8, 0.07]]} r={0.006} mat={MAT.rubber} />
      <Cable points={[[-0.26, 0.69, 0.078], [-0.18, 0.61, 0.098], [-0.08, 0.52, 0.09], [-0.02, 0.44, 0.08]]} r={0.005} mat={MAT.rubber} />
    </group>
  );
}

function RollingChassis({
  fX,
  fR,
  rX,
  rR,
  frontWidth,
  rearWidth,
  discF,
  discR,
  frontSprocket,
  state,
  xsrStyle = false,
  rimStock,
  spokeStock,
  hubStock,
  caliperStock,
  machinedStock,
  selectedSlot,
  onSelectSlot,
}: {
  fX: number;
  fR: number;
  rX: number;
  rR: number;
  frontWidth: number;
  rearWidth: number;
  discF: number;
  discR: number;
  frontSprocket: [number, number];
  state: KitState;
  xsrStyle?: boolean;
  rimStock?: Mat;
  spokeStock?: Mat;
  hubStock?: Mat;
  caliperStock?: Mat;
  machinedStock?: Mat;
  selectedSlot?: string | null;
  onSelectSlot?: (slot: string) => void;
}) {
  const rimR = rimRadius(17);
  const hubWF = 0.115;
  const hubWR = 0.14;
  const showTyre = state.tires !== 'removed';
  const showRim = state.wheels !== 'removed';
  const wheelAlt = state.wheels === 'alt';
  const tyreKind = state.tires === 'alt' ? 'semi' : 'street';
  const rimW = frontWidth * 0.72;
  const rimWr = rearWidth * 0.72;
  const rimMatStock = rimStock ?? anodized('#161a1e', 0.34);
  const spokeMatStock = spokeStock ?? anodized('#1b2025', 0.36);
  const rimMatAlt = anodized('#b98d2c', 0.32);
  const spokeMatAlt = metal('#d4d8db', 0.3);
  const zOffF = hubWF / 2 + 0.024;
  const zOffR = hubWR / 2 + 0.024;
  const brakeAlt = state.brakes === 'alt';
  const bF = brakeAlt ? discF + 0.012 : discF;
  const bR = brakeAlt ? discR + 0.006 : discR;
  const calMat = brakeAlt ? MAT.caliperGold : caliperStock ?? MAT.caliperBlack;
  const rotorMat = brakeAlt ? MAT.aluPolished : MAT.rotor;
  const gold = state.drivetrain === 'gold';
  const gear45 = state.drivetrain === 'gear45';
  const sprR = gear45 ? 0.102 : 0.088;
  return (
    <group name="rolling-chassis">
      <PickGroup slot="wheels" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
        {showRim ? (
          <>
            <Wheel
              x={fX}
              y={fR}
              outerR={fR}
              rimR={rimR}
              width={frontWidth}
              rimWidth={rimW}
              tyre={showTyre ? tyreKind : null}
              rimStyle={wheelAlt ? 'spoke' : 'cast'}
              castDesign="y5"
              rimMat={wheelAlt ? rimMatAlt : rimMatStock}
              spokeMat={wheelAlt ? spokeMatAlt : spokeMatStock}
              hubMat={wheelAlt ? rimMatAlt : hubStock ?? spokeMatStock}
              machinedMat={wheelAlt ? MAT.alu : machinedStock ?? MAT.aluDark}
              hubWidth={hubWF}
              brakes={null}
            />
            <Wheel
              x={rX}
              y={rR}
              outerR={rR}
              rimR={rimR}
              width={rearWidth}
              rimWidth={rimWr}
              tyre={showTyre ? tyreKind : null}
              rimStyle={wheelAlt ? 'spoke' : 'cast'}
              castDesign="y5"
              rimMat={wheelAlt ? rimMatAlt : rimMatStock}
              spokeMat={wheelAlt ? spokeMatAlt : spokeMatStock}
              hubMat={wheelAlt ? rimMatAlt : hubStock ?? spokeMatStock}
              machinedMat={wheelAlt ? MAT.alu : machinedStock ?? MAT.aluDark}
              hubWidth={hubWR}
              brakes={null}
            />
            {([[fX, fR, rimW], [rX, rR, rimWr]] as Array<[number, number, number]>).map(([wx, wy, va], i) => (
              <group key={`vv${i}`}>
                <Cyl
                  radius={0.0035}
                  height={0.028}
                  pos={[wx + Math.cos(va + 1) * (rimR - 0.026), wy + Math.sin(va + 1) * (rimR - 0.026), 0]}
                  rot={[0, 0, va + 1 - Math.PI / 2]}
                  radial={8}
                  mat={MAT.aluDark}
                />
              </group>
            ))}
          </>
        ) : (
          showTyre && (
            <>
              <Tyre x={fX} y={fR} outerR={fR} rimR={rimR} width={frontWidth} kind={tyreKind} />
              <Tyre x={rX} y={rR} outerR={rR} rimR={rimR} width={rearWidth} kind={tyreKind} />
            </>
          )
        )}
        <Bolt pos={[fX, fR, hubWF / 2 + 0.018]} axis="z" r={0.015} h={0.014} mat={MAT.steelDark} />
        <Bolt pos={[fX, fR, -hubWF / 2 - 0.018]} axis="z" r={0.015} h={0.014} mat={MAT.steelDark} />
        <Bolt pos={[rX, rR, hubWR / 2 + 0.018]} axis="z" r={0.017} h={0.014} mat={MAT.steelDark} />
        <Bolt pos={[rX, rR, -hubWR / 2 - 0.018]} axis="z" r={0.017} h={0.014} mat={MAT.steelDark} />
      </PickGroup>

      {state.brakes !== 'removed' && (
        <PickGroup slot="brakes" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          <BrakeDisc x={fX} y={fR} z={zOffF} radius={bF} wave={brakeAlt} rotorMat={rotorMat} />
          <Caliper x={fX} y={fR} z={zOffF + 0.036} radius={bF} angleDeg={205} mat={calMat} radial />
          <BrakeDisc x={rX} y={rR} z={zOffR} radius={bR} wave={brakeAlt} rotorMat={rotorMat} />
          <Caliper x={rX} y={rR} z={zOffR + 0.036} radius={bR} angleDeg={215} mat={calMat} />
          <Tube
            points={[[0.55, 0.39, 0.148], [0.52, 0.52, 0.14], [0.47, 0.7, 0.125], [0.41, 0.86, 0.112], [0.372, 0.92, 0.092]]}
            radius={0.0045}
            mat={MAT.hose}
            segments={26}
            radial={8}
          />
          <Cyl radius={0.008} height={0.014} pos={[0.55, 0.39, 0.148]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steel} />
          <RB size={[0.022, 0.03, 0.016]} pos={[0.474, 0.705, 0.123]} radius={0.006} mat={MAT.plasticBlack} />
          <Bolt pos={[0.474, 0.705, 0.133]} axis="z" r={0.004} h={0.008} mat={MAT.steelDark} />
          {/* rear brake hose + torque arm */}
          <Tube
            points={[[-0.595, 0.405, 0.155], [-0.48, 0.418, 0.16], [-0.31, 0.4, 0.155], [-0.16, 0.375, 0.142], [-0.04, 0.42, 0.12], [0.035, 0.462, 0.112]]}
            radius={0.0042}
            mat={MAT.hose}
            segments={26}
            radial={8}
          />
          <Rod a={[-0.59, 0.325, 0.152]} b={[-0.42, 0.365, 0.15]} r={0.008} mat={MAT.steelDark} radial={10} />
        </PickGroup>
      )}

      {state.drivetrain !== 'removed' && (
        <PickGroup slot="drivetrain" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          <Sprocket x={rX} y={rR} z={-0.11} radius={sprR} mat={gold ? MAT.chainGold : MAT.steelDark} side="left" />
          <Cyl radius={0.07} height={0.055} pos={[rX, rR, -0.088]} rot={[Math.PI / 2, 0, 0]} radial={26} mat={MAT.aluDark} />
          {Array.from({ length: 6 }).map((_, i) => {
            const a = (i / 6) * Math.PI * 2 + 0.2;
            return <Bolt key={i} pos={[rX + Math.cos(a) * 0.042, rR + Math.sin(a) * 0.042, -0.137]} axis="z" r={0.0062} h={0.014} mat={gold ? MAT.chainGold : MAT.steel} />;
          })}
          {/* chain slider + guard on the swingarm (left side) */}
          <RB size={[0.11, 0.022, 0.024]} pos={[-0.2, 0.432, -0.126]} rot={[0, 0, 0.14]} radius={0.008} mat={MAT.plasticBlack} />
          <RB size={[0.12, 0.02, 0.012]} pos={[-0.12, 0.442, -0.132]} rot={[0, 0, 0.12]} radius={0.006} mat={MAT.plasticMatte} />
          <ChainDrive
            frontX={frontSprocket[0]}
            frontY={frontSprocket[1]}
            rearX={rX}
            rearY={rR}
            frontR={0.036}
            rearR={sprR}
            z={-0.11}
            gold={gold}
            pitch={0.0155}
          />
        </PickGroup>
      )}
    </group>
  );
}

function RearHugger({ rX, rY, rR, mat = MAT.plasticMatte }: { rX: number; rY: number; rR: number; mat?: Mat }) {
  return (
    <group name="rear-hugger">
      <Extrude shape={arcBand(rR + 0.02, rR + 0.034, 68, 120)} depth={0.115} bevel={0.006} mat={mat} pos={[rX, rY, 0]} />
      <Extrude shape={arcBand(rR + 0.022, rR + 0.032, 118, 128)} depth={0.08} bevel={0.005} mat={MAT.plasticBlack} pos={[rX, rY, 0]} />
      <RB size={[0.1, 0.02, 0.085]} pos={[rX + 0.02, rY + rR + 0.046, 0]} radius={0.008} mat={MAT.plasticMatte} />
    </group>
  );
}

function SideStand({ x, y, z = -0.135 }: { x: number; y: number; z?: number }) {
  return (
    <group name="side-stand">
      <RB size={[0.03, 0.06, 0.03]} pos={[x, y, z]} radius={0.008} mat={MAT.frameBlack} />
      <Rod a={[x, y, z]} b={[x - 0.1, 0.024, z - 0.12]} r={0.0085} mat={MAT.steelDark} radial={10} />
      <RB size={[0.055, 0.012, 0.03]} pos={[x - 0.108, 0.018, z - 0.125]} radius={0.005} mat={MAT.steelDark} />
      <Bolt pos={[x, y, z + 0.018]} axis="z" r={0.008} h={0.014} mat={MAT.steelDark} />
      <Cable points={[[x - 0.03, y - 0.02, z - 0.02], [x - 0.065, y - 0.095, z - 0.068], [x - 0.1, y - 0.165, z - 0.115]]} r={0.004} mat={MAT.steelDark} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Yamaha MT-125                                                       */
/* ------------------------------------------------------------------ */

/* MT-125 tank profile (x, underside, top, half-width, superellipse exponent).
   The tank is the tall dome above the flank; the wide flat side flank with the factory graphic
   is the shroud panel below it (see shroudShape in Mt125), so the dome stays narrower than the
   shroud and never bulges over the graphic. */
const MT_TANK_SECTIONS: LoftSection[] = [
  { x: -0.03, y0: 0.742, y1: 0.842, w: 0.06, p: 3.2 },
  { x: 0.03, y0: 0.715, y1: 0.895, w: 0.108, p: 3.0 },
  { x: 0.12, y0: 0.703, y1: 0.936, w: 0.144, p: 3.0 },
  { x: 0.22, y0: 0.703, y1: 0.956, w: 0.156, p: 3.0 },
  { x: 0.31, y0: 0.72, y1: 0.936, w: 0.142, p: 3.1 },
  { x: 0.385, y0: 0.742, y1: 0.892, w: 0.102, p: 3.2 },
  { x: 0.44, y0: 0.772, y1: 0.846, w: 0.045, p: 3.0 },
];

/** Deep matte seat vinyl: the shared seat material picks up too much sheen and reads light grey under the studio light. */
const SEAT_MATTE = paint('#0c0e11', { metal: 0.02, rough: 0.9, clear: 0.04, clearRough: 0.85, envMapIntensity: 0.35 });

function Mt125({ state, decor, selectedSlot, onSelectSlot }: KitProps) {
  const liv = liveryFor(MT_META, decor);
  const fX = 0.6625;
  const fR = tyreRadius(17, 100, 80);
  const rX = -0.6625;
  const rR = tyreRadius(17, 140, 70);
  const widthF = 0.1;
  const widthR = 0.14;
  const rake = 26;
  const forkLen = 0.7;
  const legOffset = 0.095;
  const pivotX = -0.145;
  const pivotY = 0.395;
  const clipPt = forkPoint(fX, fR, rake, forkLen, 0.94);
  const primary = paint(liv.primary, { metal: 0.35, rough: 0.3 });
  const secondary = paint(liv.secondary, { metal: 0.3, rough: 0.44 });
  const accent = paint(liv.accent, { metal: 0.3, rough: 0.32 });
  const matte = paint('#15181c', { metal: 0.2, rough: 0.62 });
  const barsRemoved = state.handlebar === 'removed';
  const clipon = state.handlebar === 'alt';
  const forkAlt = state.suspension === 'alt';
  const rimBlue = anodized('#2588f0', 0.26);
  const seatRibs: Array<[number, number, number]> = [
    [-0.03, 0.8215, 0.066],
    [-0.09, 0.8205, 0.08],
    [-0.15, 0.8215, 0.08],
    [-0.27, 0.85, 0.066],
    [-0.36, 0.877, 0.062],
    [-0.46, 0.889, 0.055],
  ];
  // Big side shroud flank: white painted panel that forms the whole lower tank flank (photo) and ends in a pointed tip above the radiator.
  const shroudShape = polygon([
    [0.108, 0.792], [0.16, 0.824], [0.235, 0.846], [0.315, 0.842], [0.39, 0.81], [0.436, 0.772],
    [0.43, 0.726], [0.398, 0.686], [0.352, 0.646], [0.29, 0.664], [0.21, 0.688], [0.14, 0.72], [0.095, 0.752],
  ]);
  // Cast aluminium footrest hanger plate with lightening holes (silver on the photo).
  const mtHanger = smoothShape([[0.0, 0.42], [-0.08, 0.452], [-0.17, 0.428], [-0.19, 0.362], [-0.148, 0.314], [-0.06, 0.318], [0.0, 0.368]], true);
  mtHanger.holes.push(hole(-0.062, 0.402, 0.013), hole(-0.125, 0.415, 0.009), hole(-0.146, 0.36, 0.009));
  return (
    <group name="yamaha-mt-125">
      <RollingChassis
        fX={fX}
        fR={fR}
        rX={rX}
        rR={rR}
        frontWidth={widthF}
        rearWidth={widthR}
        discF={0.146}
        discR={0.11}
        frontSprocket={[0.02, 0.36]}
        state={state}
        rimStock={rimBlue}
        spokeStock={rimBlue}
        hubStock={rimBlue}
        caliperStock={MAT.caliperBlack}
        machinedStock={MAT.alu}
        selectedSlot={selectedSlot}
        onSelectSlot={onSelectSlot}
      />
      <FrameYamaha fX={fX} fY={fR} pivotX={pivotX} pivotY={pivotY} rearX={rX} />
      <FrameExtras pivotX={pivotX} pivotY={pivotY} rearX={rX} />
      <Engine125 />
      <EngineExtras />
      <Exhaust125 state={state} variant="mt" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot} />

      {/* rear suspension + swingarm */}
      <Swingarm pivotX={pivotX} pivotY={pivotY} axleX={rX} axleY={rR} armMat={MAT.alu} adjusterMat={MAT.aluDark} chainSide={-1} brace={false} underBrace />
      {state.suspension !== 'removed' && (
        <PickGroup slot="suspension" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          <FrontFork
            axleX={fX}
            axleY={fR}
            rakeDeg={rake}
            length={forkLen}
            usd
            legOffset={legOffset}
            upperMat={forkAlt ? MAT.gold : MAT.blackAno}
            lowerMat={MAT.blackAno}
            clampMat={MAT.aluBlack}
            capMat={forkAlt ? MAT.gold : MAT.alu}
          />
          <Monoshock
            top={[-0.19, 0.72]}
            bottom={[-0.14, 0.415]}
            springMat={forkAlt ? MAT.springYellow : MAT.springWhite}
            bodyMat={MAT.aluDark}
            springRadius={0.04}
          />
          <RB size={[0.09, 0.03, 0.05]} pos={[-0.155, 0.4, 0]} radius={0.01} mat={MAT.frameBlack} />
          {([-1, 1] as const).map((s) => {
            const pLow = forkPoint(fX, fR, rake, forkLen, 0.235);
            const pRef = forkPoint(fX, fR, rake, forkLen, 0.42);
            return (
              <group key={`fk${s}`}>
                <Bolt pos={[pLow[0], pLow[1] + 0.025, s * (legOffset + 0.024)]} axis="z" r={0.005} h={0.012} mat={MAT.steelDark} />
                <Bolt pos={[pLow[0] - 0.012, pLow[1] - 0.022, s * (legOffset + 0.024)]} axis="z" r={0.005} h={0.012} mat={MAT.steelDark} />
                <RB size={[0.016, 0.05, 0.008]} pos={[pRef[0] - 0.02, pRef[1], s * (legOffset + 0.03)]} radius={0.004} mat={MAT.reflectorAmber} />
              </group>
            );
          })}
        </PickGroup>
      )}
      <ForkLineExtras fX={fX} fY={fR} rakeDeg={rake} length={forkLen} legOffset={legOffset} />

      {/* handlebar + mirrors */}
      {!barsRemoved && (
        <PickGroup slot="handlebar" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          {clipon ? (
            <Bars x={clipPt[0]} y={clipPt[1]} mode="clipon" width={0.78} rakeDeg={rake} legOffset={legOffset} mat={MAT.aluBlack} clipDrop={0.04} />
          ) : (
            <Bars x={0.35} y={0.935} mode="wide" width={0.78} sweep={0.052} rise={0.04} mat={MAT.aluBlack} gripMat={MAT.rubber} />
          )}
          {!clipon && <BarDetails x={0.35} y={0.935} width={0.78} sweep={0.052} rise={0.04} />}
          {!clipon && <ControlsExtra x={0.35} y={0.935} width={0.78} sweep={0.052} rise={0.04} />}
        </PickGroup>
      )}
      {!barsRemoved && state.mirrors !== 'removed' && (
        <Mirrors
          clipon={clipon}
          barEnd={state.mirrors === 'alt'}
          round={false}
          x={clipon ? clipPt[0] : 0.35}
          y={clipon ? clipPt[1] : 0.935}
          width={0.78}
          sweep={0.052}
          rise={0.04}
          rakeDeg={rake}
          legOffset={legOffset}
          selectedSlot={selectedSlot}
          onSelectSlot={onSelectSlot}
        />
      )}

      {/* lighting */}
      {state.lighting !== 'removed' && (
        <PickGroup slot="lighting" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          {([-1, 1] as const).map((s) => (
            <group key={`stay${s}`}>
              <Rod a={[0.405, 0.86, s * 0.095]} b={[0.552, 0.868, s * 0.06]} r={0.008} mat={MAT.aluDark} radial={10} />
              <RB size={[0.036, 0.034, 0.046]} pos={[0.405, 0.86, s * 0.095]} radius={0.011} mat={MAT.aluBlack} />
              <Bolt pos={[0.405, 0.86, s * 0.122]} axis="z" r={0.005} h={0.01} mat={MAT.steelDark} />
            </group>
          ))}
          {state.lighting === 'alt' ? (
            <RoundHeadlamp x={0.545} y={0.862} bucketMat={secondary} />
          ) : (
            <MtMask x={0.545} y={0.868} bodyMat={primary} />
          )}
          {([-1, 1] as const).map((s) => (
            <RoundIndicator key={s} pos={[0.524, 0.93, s * 0.108]} side={s} stem={0.036} size={0.015} baseMat={MAT.plasticBlack} lensMat={MAT.lensAmber} />
          ))}
        </PickGroup>
      )}
      <TftCluster x={0.445} y={0.955} />
      <Rod a={[0.375, 0.925, 0]} b={[0.445, 0.935, 0]} r={0.009} mat={MAT.plasticMatte} radial={8} />
      <IgnitionSwitch x={0.395} y={0.925} z={0.052} />

      {/* front fender */}
      <TightFender
        fX={fX}
        fY={fR}
        fR={fR}
        a0={34}
        a1={132}
        mat={primary}
        altA0={16}
        altA1={152}
        altMat={accent}
        state={state}
        selectedSlot={selectedSlot}
        onSelectSlot={onSelectSlot}
      />

      {/* seat */}
      {state.seat !== 'removed' && (
        <PickGroup slot="seat" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          {state.seat === 'alt' ? (
            <>
              <Loft
                sections={[
                  { x: 0.05, y0: 0.785, y1: 0.828, w: 0.09, p: 2.8 },
                  { x: -0.05, y0: 0.785, y1: 0.838, w: 0.125, p: 2.8 },
                  { x: -0.16, y0: 0.79, y1: 0.832, w: 0.13, p: 2.8 },
                  { x: -0.28, y0: 0.8, y1: 0.852, w: 0.122, p: 2.8 },
                  { x: -0.4, y0: 0.81, y1: 0.874, w: 0.112, p: 2.8 },
                  { x: -0.56, y0: 0.832, y1: 0.878, w: 0.06, p: 2.8 },
                ]}
                mat={MAT.seatGrey}
              />
              {[-0.06, -0.18, -0.3, -0.42].map((x) => (
                <RB key={x} size={[0.007, 0.006, 0.2]} pos={[x, 0.86 + (x < -0.28 ? 0.016 : 0), 0]} radius={0.003} mat={MAT.seatGreyLight} />
              ))}
            </>
          ) : (
            <>
              <Loft
                sections={[
                  { x: 0.078, y0: 0.76, y1: 0.822, w: 0.07, p: 3.0 },
                  { x: -0.02, y0: 0.752, y1: 0.818, w: 0.113, p: 3.0 },
                  { x: -0.12, y0: 0.752, y1: 0.816, w: 0.123, p: 3.0 },
                  { x: -0.22, y0: 0.762, y1: 0.826, w: 0.118, p: 3.0 },
                  { x: -0.285, y0: 0.782, y1: 0.85, w: 0.104, p: 3.2 },
                  { x: -0.31, y0: 0.8, y1: 0.868, w: 0.1, p: 3.2 },
                  { x: -0.4, y0: 0.815, y1: 0.88, w: 0.096, p: 3.2 },
                  { x: -0.5, y0: 0.836, y1: 0.892, w: 0.08, p: 3.2 },
                  { x: -0.575, y0: 0.852, y1: 0.897, w: 0.05, p: 3.2 },
                ]}
                mat={SEAT_MATTE}
              />
              {/* subtle stitched seams pressed into the seat top */}
              {seatRibs.map(([x, y, w]) => (
                <RB key={x} size={[0.005, 0.004, w]} pos={[x, y, 0]} radius={0.0015} mat={paint('#2c3238', { metal: 0.1, rough: 0.6 })} />
              ))}
            </>
          )}
        </PickGroup>
      )}

      {/* bodywork: tank, shrouds, side panels, tail, plate */}
      {state.bodywork !== 'removed' && (
        <PickGroup slot="bodywork" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          {/* black tank base / airbox cover */}
          <Loft
            sections={[
              { x: -0.04, y0: 0.62, y1: 0.775, w: 0.1, p: 4.4 },
              { x: 0.06, y0: 0.605, y1: 0.79, w: 0.136, p: 4.2 },
              { x: 0.17, y0: 0.6, y1: 0.8, w: 0.146, p: 4.0 },
              { x: 0.28, y0: 0.61, y1: 0.79, w: 0.126, p: 4.2 },
              { x: 0.37, y0: 0.64, y1: 0.77, w: 0.086, p: 4.4 },
              { x: 0.43, y0: 0.69, y1: 0.79, w: 0.04, p: 4.6 },
            ]}
            mat={secondary}
          />
          {/* large black frame cover filling the flank between tank, seat and engine (photo: closed dark mid-section) */}
          {([-1, 1] as const).map((s) => (
            <group key={`fcover${s}`}>
              <Extrude
                shape={polygon([
                  [0.15, 0.668], [0.085, 0.708], [0.0, 0.722], [-0.08, 0.706], [-0.14, 0.662], [-0.176, 0.6],
                  [-0.188, 0.535], [-0.17, 0.472], [-0.13, 0.448], [-0.078, 0.455], [-0.03, 0.495], [0.015, 0.548],
                  [0.075, 0.602], [0.14, 0.63],
                ])}
                depth={0.03}
                bevel={0.008}
                bevelSeg={3}
                mat={MAT.plasticMatte}
                pos={[0, 0, s * 0.108]}
              />
              <Bolt pos={[-0.09, 0.655, s * 0.1245]} axis="z" r={0.0045} h={0.008} mat={MAT.steelDark} />
              <Bolt pos={[-0.125, 0.56, s * 0.1245]} axis="z" r={0.0045} h={0.008} mat={MAT.steelDark} />
              <Bolt pos={[-0.07, 0.5, s * 0.1245]} axis="z" r={0.0045} h={0.008} mat={MAT.steelDark} />
            </group>
          ))}
          {/* big rounded primary tank: tall shoulders, tapering back to the seat and forward to the steering head */}
          <Loft sections={MT_TANK_SECTIONS} mat={primary} />
          {/* black faceted tank front cover between tank and steering head */}
          <Loft
            sections={[
              { x: 0.3, y0: 0.872, y1: 0.932, w: 0.136, p: 3.4 },
              { x: 0.36, y0: 0.86, y1: 0.906, w: 0.112, p: 3.4 },
              { x: 0.42, y0: 0.832, y1: 0.872, w: 0.068, p: 3.6 },
              { x: 0.465, y0: 0.812, y1: 0.846, w: 0.036, p: 3.6 },
            ]}
            mat={MAT.plasticMatte}
          />
          {/* side shrouds: white painted wings carrying the grey/blue MT-125 factory graphic */}
          {([-1, 1] as const).map((s) => (
            <group key={s}>
              <Extrude shape={shroudShape} depth={0.034} bevel={0.008} bevelSeg={3} mat={primary} pos={[0, 0, s * 0.149]} />
              {/* factory livery graphic hugging the silver flank: one azure slash, a dark caption strip with the MT-125 wordmark and a large black mesh vent */}
              <GraphicDecal
                id="mt125-shroud-graphic"
                px={[1024, 572]}
                width={0.34}
                height={0.19}
                pos={[0.2655, 0.746, s * 0.1685]}
                rot={[0, s === 1 ? 0 : Math.PI, 0]}
                draw={(ctx) => {
                  // Breiter blauer Diagonalschnitt vom oberen Heck zum vorderen unteren Zipfel (Foto)
                  ctx.beginPath();
                  ctx.moveTo(392, 116);
                  ctx.lineTo(428, 84);
                  ctx.lineTo(732, 415);
                  ctx.lineTo(696, 446);
                  ctx.closePath();
                  ctx.fillStyle = '#4f9bea';
                  ctx.fill();
                  // dunklerer Azurstreifen entlang der hinteren Kante
                  ctx.save();
                  ctx.clip();
                  ctx.strokeStyle = '#1f6fd0';
                  ctx.lineWidth = 12;
                  ctx.beginPath();
                  ctx.moveTo(392, 116);
                  ctx.lineTo(696, 446);
                  ctx.stroke();
                  ctx.restore();
                  // großer silbergerahmter Mesheinlass (Dreieck, Spitze unten vorn) wie am Serienfahrzeug
                  const frame: Array<[number, number]> = [[606, 104], [860, 124], [884, 428]];
                  ctx.beginPath();
                  frame.forEach(([fx, fy], i) => (i === 0 ? ctx.moveTo(fx, fy) : ctx.lineTo(fx, fy)));
                  ctx.closePath();
                  ctx.fillStyle = '#b9bfc4';
                  ctx.fill();
                  ctx.strokeStyle = '#b9bfc4';
                  ctx.lineWidth = 22;
                  ctx.lineJoin = 'round';
                  ctx.stroke();
                  const mesh: Array<[number, number]> = [[644, 134], [818, 146], [838, 396]];
                  ctx.beginPath();
                  mesh.forEach(([fx, fy], i) => (i === 0 ? ctx.moveTo(fx, fy) : ctx.lineTo(fx, fy)));
                  ctx.closePath();
                  ctx.fillStyle = '#0f1215';
                  ctx.fill();
                  ctx.save();
                  ctx.clip();
                  for (let k = -320; k < 1300; k += 10) {
                    ctx.strokeStyle = k % 20 === 0 ? 'rgba(122,132,142,0.55)' : 'rgba(70,78,86,0.55)';
                    ctx.lineWidth = 1.6;
                    ctx.beginPath();
                    ctx.moveTo(k, 90);
                    ctx.lineTo(k + 360, 450);
                    ctx.stroke();
                    ctx.beginPath();
                    ctx.moveTo(k + 360, 90);
                    ctx.lineTo(k, 450);
                    ctx.stroke();
                  }
                  ctx.restore();
                  ctx.strokeStyle = 'rgba(10,12,14,0.85)';
                  ctx.lineWidth = 5;
                  ctx.lineJoin = 'round';
                  ctx.stroke();
                  // kleines MT-125 entlang des blauen Bands zwischen Band und Rahmen
                  ctx.save();
                  ctx.translate(652, 262);
                  ctx.rotate(0.83);
                  drawSkewText(ctx, 'MT-125', 0, 0, 36, '#15273f', { skew: 0.14, italic: true, weight: 800, spacing: 2 });
                  ctx.restore();
                }}
              />
              {/* round Yamaha badge on the shroud flank above the graphic */}
              <Cyl radius={0.018} height={0.008} pos={[0.205, 0.812, s * 0.168]} rot={[Math.PI / 2, 0, 0]} radial={24} mat={MAT.chrome} />
              <Cyl radius={0.0125} height={0.005} pos={[0.205, 0.812, s * 0.1725]} rot={[Math.PI / 2, 0, 0]} radial={22} mat={MAT.plasticBlack} />
              {/* shroud fasteners (seated on the outer panel face) */}
              <Bolt pos={[0.408, 0.772, s * 0.1685]} axis="z" r={0.004} h={0.007} mat={MAT.steelDark} />
              <Bolt pos={[0.165, 0.735, s * 0.1685]} axis="z" r={0.004} h={0.007} mat={MAT.steelDark} />
              <Bolt pos={[0.25, 0.702, s * 0.1685]} axis="z" r={0.004} h={0.007} mat={MAT.steelDark} />
              {liv.decorated && (decor?.pattern === 'diagonal' || decor?.pattern === 'stripes') && (
                <RB size={[0.22, 0.045, 0.008]} pos={[0.25, 0.735, s * 0.171]} rot={[0, 0, 0.42]} radius={0.006} mat={accent} />
              )}
              {/* matt side panel under the seat: compact, tucked between tank/shroud and tail, with diagonal vent slots */}
              <Extrude
                shape={polygon([[0.05, 0.764], [0.025, 0.702], [-0.04, 0.648], [-0.14, 0.618], [-0.235, 0.628], [-0.315, 0.668], [-0.345, 0.722], [-0.32, 0.764], [-0.22, 0.776], [-0.06, 0.78]])}
                depth={0.016}
                bevel={0.005}
                bevelSeg={2}
                mat={MAT.plasticMatte}
                pos={[0, 0, s * 0.108]}
              />
              {[0, 1, 2, 3].map((i) => (
                <RB key={i} size={[0.11, 0.0065, 0.005]} pos={[-0.15, 0.728 - i * 0.018, s * 0.1175]} rot={[0, 0, 0.2]} radius={0.002} mat={MAT.plasticBlack} />
              ))}
              <Bolt pos={[0.03, 0.748, s * 0.1175]} axis="z" r={0.004} h={0.008} mat={MAT.steelDark} />
              <Bolt pos={[-0.315, 0.722, s * 0.1175]} axis="z" r={0.004} h={0.008} mat={MAT.steelDark} />
              <Bolt pos={[-0.125, 0.632, s * 0.1175]} axis="z" r={0.004} h={0.008} mat={MAT.steelDark} />
              <Bolt pos={[-0.255, 0.66, s * 0.1175]} axis="z" r={0.004} h={0.008} mat={MAT.steelDark} />
            </group>
          ))}
          {/* tank filler cap (black, sunk into the front tank top) */}
          <Cyl radius={0.044} height={0.01} pos={[0.245, 0.949, 0]} rot={[0, 0, -0.18]} radial={26} mat={MAT.aluDark} />
          <Cyl radius={0.033} height={0.012} pos={[0.245, 0.954, 0]} rot={[0, 0, -0.18]} radial={22} mat={MAT.plasticBlack} />
          {Array.from({ length: 6 }).map((_, i) => {
            const a = (i / 6) * Math.PI * 2 + 0.3;
            const bx = Math.cos(a) * 0.024;
            return <Bolt key={i} pos={[0.245 + bx, 0.96 - bx * 0.18, Math.sin(a) * 0.024]} axis="y" r={0.0035} h={0.007} mat={MAT.steelDark} />;
          })}
          {/* filler cap hinge + lock barrel */}
          <RB size={[0.02, 0.008, 0.02]} pos={[0.212, 0.948, 0]} rot={[0, 0, -0.18]} radius={0.003} mat={MAT.steelDark} />
          <RB size={[0.014, 0.004, 0.004]} pos={[0.266, 0.958, 0]} rot={[0, 0, -0.18]} radius={0.0015} mat={MAT.steel} />
          {/* belly pan */}
          <Extrude
            shape={smoothShape([[-0.105, 0.305], [-0.09, 0.26], [-0.02, 0.226], [0.11, 0.205], [0.24, 0.208], [0.315, 0.24], [0.34, 0.31], [0.315, 0.36], [0.26, 0.30], [0.14, 0.262], [0.0, 0.285], [-0.075, 0.31]], true)}
            depth={0.256}
            bevel={0.014}
            mat={MAT.plasticMatte}
          />
          {([-1, 1] as const).flatMap((s) =>
            [[-0.06, 0.275], [0.06, 0.232], [0.19, 0.222], [0.3, 0.262]].map(([bx, by], i) => (
              <Bolt key={`bp${s}-${i}`} pos={[bx, by, s * 0.13]} axis="z" r={0.005} h={0.01} mat={MAT.steelDark} />
            )),
          )}
          {([-1, 1] as const).map((s) => (
            <group key={`bv${s}`}>
              {[0, 1, 2].map((i) => (
                <RB key={i} size={[0.08, 0.006, 0.008]} pos={[0.2, 0.238 + i * 0.012, s * 0.131]} rot={[0, 0, 0.14]} radius={0.002} mat={MAT.plasticBlack} />
              ))}
            </group>
          ))}
          {/* alt bodywork: front cowl + larger belly fairing */}
          {state.bodywork === 'alt' && (
            <>
              <Extrude
                shape={smoothShape([[0.42, 0.76], [0.52, 0.87], [0.62, 0.95], [0.66, 0.93], [0.59, 0.84], [0.5, 0.72]], true)}
                depth={0.24}
                bevel={0.025}
                mat={primary}
              />
              <RB size={[0.1, 0.04, 0.22]} pos={[0.626, 0.928, 0]} radius={0.018} mat={MAT.glassSmoke} />
              <Extrude
                shape={smoothShape([[-0.08, 0.27], [0.04, 0.21], [0.24, 0.2], [0.33, 0.27], [0.31, 0.33], [0.18, 0.27], [0.0, 0.3]], true)}
                depth={0.27}
                bevel={0.014}
                mat={primary}
              />
            </>
          )}
          {/* tail: compact charcoal tail body that continues the seat line, with slim light-grey side trims */}
          {/* Kompaktes dunkles Heck, das der Sitzlinie folgt */}
          <Loft
            sections={[
              { x: -0.4, y0: 0.742, y1: 0.814, w: 0.075, p: 3.4 },
              { x: -0.5, y0: 0.752, y1: 0.85, w: 0.068, p: 3.4 },
              { x: -0.58, y0: 0.775, y1: 0.862, w: 0.058, p: 3.4 },
              { x: -0.65, y0: 0.8, y1: 0.874, w: 0.05, p: 3.4 },
            ]}
            mat={matte}
          />
          {/* kurze silbergraue Heck-Spitze wie am Foto (flach, kein Aufbau) */}
          <Loft
            sections={[
              { x: -0.615, y0: 0.808, y1: 0.876, w: 0.052, p: 3.4 },
              { x: -0.67, y0: 0.828, y1: 0.884, w: 0.042, p: 3.4 },
              { x: -0.725, y0: 0.846, y1: 0.888, w: 0.028, p: 3.4 },
              { x: -0.758, y0: 0.86, y1: 0.89, w: 0.015, p: 3.4 },
              { x: -0.782, y0: 0.872, y1: 0.89, w: 0.004, p: 3.4 },
            ]}
            mat={paint('#c9cdd0', { metal: 0.45, rough: 0.3 })}
          />
          {([-1, 1] as const).map((s) => (
            <Bolt key={`tb${s}`} pos={[-0.64, 0.856, s * 0.042]} axis="z" r={0.004} h={0.008} mat={MAT.steelDark} />
          ))}
          <RB size={[0.018, 0.02, 0.046]} pos={[-0.77, 0.884, 0]} radius={0.006} mat={MAT.ledRed} />
          <RB size={[0.01, 0.026, 0.056]} pos={[-0.779, 0.884, 0]} radius={0.006} mat={MAT.glassSmoke} />
          {/* slim black grab rails hugging the tail edge */}
          {([-1, 1] as const).map((s) => (
            <Tube
              key={`grab${s}`}
              points={[[-0.44, 0.842, s * 0.086], [-0.56, 0.868, s * 0.076], [-0.68, 0.886, s * 0.048], [-0.768, 0.892, s * 0.014]]}
              radius={0.0065}
              mat={MAT.plasticBlack}
              segments={18}
              radial={8}
            />
          ))}
          {([-1, 1] as const).map((s) => (
            <Bolt key={`ghb${s}`} pos={[-0.622, 0.886, s * 0.05]} axis="z" r={0.0045} h={0.009} mat={MAT.steelDark} />
          ))}
          {/* rear licence arm + plate hanging below its end */}
          <Extrude
            shape={polygon([[-0.69, 0.848], [-0.79, 0.836], [-0.9, 0.814], [-0.906, 0.798], [-0.8, 0.82], [-0.685, 0.83]])}
            depth={0.022}
            bevel={0.006}
            mat={matte}
          />
          <RB size={[0.016, 0.15, 0.046]} pos={[-0.882, 0.735, 0]} rot={[0, 0, -0.3]} radius={0.006} mat={MAT.plasticMatte} />
          <RB size={[0.012, 0.15, 0.19]} pos={[-0.918, 0.662, 0]} rot={[0, 0, -0.22]} radius={0.006} mat={MAT.plasticBlack} />
          <RB size={[0.006, 0.122, 0.174]} pos={[-0.926, 0.657, 0]} rot={[0, 0, -0.22]} radius={0.003} mat={MAT.plasticWhite} />
          <RB size={[0.016, 0.02, 0.056]} pos={[-0.894, 0.774, 0]} radius={0.005} mat={MAT.plasticBlack} />
          <RB size={[0.01, 0.01, 0.034]} pos={[-0.902, 0.772, 0]} radius={0.003} mat={MAT.ledWhite} />
          <RB size={[0.014, 0.024, 0.066]} pos={[-0.906, 0.59, 0]} rot={[0, 0, -0.22]} radius={0.004} mat={MAT.reflectorRed} />
          {([-1, 1] as const).map((s) => (
            <RoundIndicator key={`ri${s}`} pos={[-0.775, 0.848, s * 0.055]} side={s} stem={0.04} size={0.013} baseMat={MAT.plasticBlack} lensMat={MAT.lensAmber} />
          ))}
          {/* plate bolts, lamp housing screws, indicator wiring and seat lock */}
          {([-1, 1] as const).map((s) => (
            <group key={`tld${s}`}>
              <RB size={[0.006, 0.011, 0.022]} pos={[-0.912, 0.702, s * 0.06]} rot={[0, 0, -0.22]} radius={0.002} mat={MAT.steel} />
              <Bolt pos={[-0.886, 0.78, s * 0.022]} axis="x" r={0.0035} h={0.007} mat={MAT.steelDark} />
              <Cable points={[[-0.775, 0.848, s * 0.06], [-0.8, 0.836, s * 0.055], [-0.828, 0.816, s * 0.045], [-0.85, 0.798, s * 0.034]]} r={0.0028} mat={MAT.rubber} />
            </group>
          ))}
          <Cyl radius={0.0115} height={0.012} pos={[-0.33, 0.72, -0.128]} rot={[Math.PI / 2, 0, 0]} radial={16} mat={MAT.chrome} />
          <RB size={[0.004, 0.011, 0.003]} pos={[-0.33, 0.72, -0.1345]} radius={0.001} mat={MAT.plasticBlack} />
        </PickGroup>
      )}

      {/* running gear, hugger, guard, pegs, cables */}
      <RearHugger rX={rX} rY={rR} rR={rR} />
      <Footpegs x={-0.09} y={0.355} z={0.15} bracketMat={MAT.aluBrushed} pegMat={MAT.steelDark} passenger={{ x: -0.38, y: 0.47 }} />
      {([-1, 1] as const).map((s) => (
        <group key={`mtHanger${s}`}>
          <Extrude shape={mtHanger} depth={0.018} bevel={0.005} mat={MAT.aluBrushed} pos={[0, 0, s * 0.142]} />
          <Cyl radius={0.011} height={0.016} pos={[-0.095, 0.355, s * 0.154]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.steelDark} />
        </group>
      ))}
      <SideStand x={-0.12} y={0.3} />
      <RiderDetails x={-0.09} y={0.355} z={0.15} />
      {state.brakes !== 'removed' && <DriveExtras />}
      <Cable points={[[0.295, 0.975, 0.2], [0.35, 0.915, 0.155], [0.4, 0.78, 0.12], [0.43, 0.65, 0.085], [0.36, 0.59, 0.055]]} r={0.0036} mat={MAT.rubber} />
      <Cable points={[[0.292, 0.972, -0.2], [0.35, 0.9, -0.14], [0.38, 0.76, -0.08], [0.33, 0.68, -0.03]]} r={0.0038} mat={MAT.rubber} />
      <Cable points={[[0.285, 0.962, -0.155], [0.2, 0.86, -0.11], [0.08, 0.78, -0.09], [-0.04, 0.73, -0.11]]} r={0.0033} mat={MAT.rubber} />
      <Cable points={[[0.325, 0.993, 0.15], [0.4, 0.875, 0.128], [0.46, 0.7, 0.112], [0.53, 0.46, 0.108], [0.52, 0.29, 0.11]]} r={0.0042} />
      <Cable points={[[0.29, 0.958, -0.235], [0.37, 0.78, -0.135], [0.42, 0.56, -0.085], [0.3, 0.44, -0.07]]} r={0.0038} mat={MAT.rubber} />
      <Cable points={[[-0.44, 0.38, 0.12], [-0.56, 0.385, 0.115], [-0.6, 0.41, 0.108]]} r={0.0034} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Yamaha XSR125                                                       */
/* ------------------------------------------------------------------ */

function Xsr125({ state, decor, selectedSlot, onSelectSlot }: KitProps) {
  const liv = liveryFor(XSR_META, decor);
  const fX = 0.665;
  const fR = tyreRadius(17, 110, 70);
  const rX = -0.665;
  const rR = tyreRadius(17, 140, 70);
  const widthF = 0.11;
  const widthR = 0.14;
  const rake = 26;
  const forkLen = 0.7;
  const legOffset = 0.088;
  const pivotX = -0.145;
  const pivotY = 0.395;
  const clipPt = forkPoint(fX, fR, rake, forkLen, 0.94);
  const primary = paint(liv.primary, { metal: 0.35, rough: 0.3 });
  const secondary = paint(liv.secondary, { metal: 0.25, rough: 0.36 });
  const accent = paint(liv.accent, { metal: 0.45, rough: 0.32 });
  const matte = paint('#15181c', { metal: 0.2, rough: 0.62 });
  const bodyMat = liv.decorated ? primary : secondary;
  const barsRemoved = state.handlebar === 'removed';
  const clipon = state.handlebar === 'alt';
  const forkAlt = state.suspension === 'alt';
  const rimStock = anodized('#1a1c1f', 0.34);
  const logoBg = liv.decorated ? liv.accent : '#c8241f';
  const seatRibs: Array<[number, number]> = [
    [-0.27, 0.836],
    [-0.34, 0.844],
    [-0.41, 0.855],
    [-0.465, 0.86],
  ];
  const hanger = smoothShape([[-0.32, 0.6], [-0.42, 0.625], [-0.465, 0.575], [-0.43, 0.515], [-0.345, 0.55]], true);
  hanger.holes.push(hole(-0.372, 0.578, 0.011), hole(-0.405, 0.593, 0.009), hole(-0.43, 0.56, 0.009));
  const coverShape = polygon([[-0.03, 0.786], [-0.045, 0.74], [-0.085, 0.694], [-0.15, 0.664], [-0.225, 0.656], [-0.29, 0.676], [-0.322, 0.714], [-0.316, 0.752], [-0.27, 0.778], [-0.165, 0.792], [-0.085, 0.794]]);
  return (
    <group name="yamaha-xsr125">
      <RollingChassis
        fX={fX}
        fR={fR}
        rX={rX}
        rR={rR}
        frontWidth={widthF}
        rearWidth={widthR}
        discF={0.1335}
        discR={0.11}
        frontSprocket={[0.02, 0.36]}
        state={state}
        xsrStyle
        rimStock={rimStock}
        spokeStock={rimStock}
        hubStock={rimStock}
        caliperStock={MAT.caliperBlack}
        selectedSlot={selectedSlot}
        onSelectSlot={onSelectSlot}
      />
      <FrameYamaha fX={fX} fY={fR} pivotX={pivotX} pivotY={pivotY} rearX={rX} />
      <FrameExtras pivotX={pivotX} pivotY={pivotY} rearX={rX} />
      <Engine125 />
      <EngineExtras />
      <Exhaust125 state={state} variant="xsr" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot} />

      <Swingarm pivotX={pivotX} pivotY={pivotY} axleX={rX} axleY={rR} armMat={MAT.aluBlack} adjusterMat={MAT.aluDark} chainSide={-1} brace={false} underBrace />
      {state.suspension !== 'removed' && (
        <PickGroup slot="suspension" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          <FrontFork
            axleX={fX}
            axleY={fR}
            rakeDeg={rake}
            length={forkLen}
            usd
            legOffset={legOffset}
            upperMat={forkAlt ? MAT.gold : MAT.blackAno}
            lowerMat={MAT.blackAno}
            clampMat={MAT.aluBlack}
            capMat={forkAlt ? MAT.gold : MAT.alu}
          />
          <Monoshock
            top={[-0.19, 0.72]}
            bottom={[-0.14, 0.415]}
            springMat={forkAlt ? MAT.springYellow : MAT.springWhite}
            bodyMat={MAT.aluDark}
            springRadius={0.036}
          />
          <RB size={[0.09, 0.03, 0.05]} pos={[-0.155, 0.4, 0]} radius={0.01} mat={MAT.frameBlack} />
          {([-1, 1] as const).map((s) => {
            const pLow = forkPoint(fX, fR, rake, forkLen, 0.235);
            const pRef = forkPoint(fX, fR, rake, forkLen, 0.42);
            return (
              <group key={`fk${s}`}>
                <Bolt pos={[pLow[0], pLow[1] + 0.024, s * (legOffset + 0.024)]} axis="z" r={0.005} h={0.012} mat={MAT.steelDark} />
                <Bolt pos={[pLow[0] - 0.012, pLow[1] - 0.02, s * (legOffset + 0.024)]} axis="z" r={0.005} h={0.012} mat={MAT.steelDark} />
                <RB size={[0.016, 0.05, 0.008]} pos={[pRef[0] - 0.02, pRef[1], s * (legOffset + 0.028)]} radius={0.004} mat={MAT.reflectorAmber} />
              </group>
            );
          })}
        </PickGroup>
      )}
      <ForkLineExtras fX={fX} fY={fR} rakeDeg={rake} length={forkLen} legOffset={legOffset} />

      {!barsRemoved && (
        <PickGroup slot="handlebar" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          {clipon ? (
            <Bars x={clipPt[0]} y={clipPt[1]} mode="clipon" width={0.78} rakeDeg={rake} legOffset={legOffset} mat={MAT.aluBlack} clipDrop={0.04} />
          ) : (
            <Bars x={0.35} y={0.922} mode="wide" width={0.76} sweep={0.055} rise={0.03} mat={MAT.aluBlack} gripMat={MAT.rubber} />
          )}
          {!clipon && <BarDetails x={0.35} y={0.922} width={0.76} sweep={0.055} rise={0.03} />}
          {!clipon && <ControlsExtra x={0.35} y={0.922} width={0.76} sweep={0.055} rise={0.03} />}
        </PickGroup>
      )}
      {!barsRemoved && state.mirrors !== 'removed' && (
        <Mirrors
          clipon={clipon}
          barEnd={state.mirrors === 'alt'}
          round
          x={clipon ? clipPt[0] : 0.35}
          y={clipon ? clipPt[1] : 0.922}
          width={0.76}
          sweep={0.055}
          rise={0.03}
          rakeDeg={rake}
          legOffset={legOffset}
          selectedSlot={selectedSlot}
          onSelectSlot={onSelectSlot}
        />
      )}

      {state.lighting !== 'removed' && (
        <PickGroup slot="lighting" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          {([-1, 1] as const).map((s) => (
            <group key={`hc${s}`}>
              <Rod a={[0.398, 0.858, s * 0.093]} b={[0.558, 0.866, s * 0.074]} r={0.008} mat={MAT.aluBrushed} radial={10} />
              <RB size={[0.034, 0.032, 0.046]} pos={[0.398, 0.858, s * 0.093]} radius={0.01} mat={MAT.aluBrushed} />
              <Bolt pos={[0.398, 0.858, s * 0.12]} axis="z" r={0.005} h={0.01} mat={MAT.steelDark} />
              <Bolt pos={[0.558, 0.866, s * 0.084]} axis="z" r={0.0045} h={0.009} mat={MAT.steelDark} />
            </group>
          ))}
          {state.lighting === 'alt' ? (
            <AngularHeadlamp x={0.6} y={0.862} />
          ) : (
            <RoundHeadlamp x={0.598} y={0.862} bucketMat={MAT.plasticBlack} scale={1.03} />
          )}
          {([-1, 1] as const).map((s) => (
            <RoundIndicator key={s} pos={[0.548, 0.79, s * 0.1]} side={s} stem={0.024} size={0.016} baseMat={MAT.plasticBlack} lensMat={MAT.lensAmber} />
          ))}
        </PickGroup>
      )}
      <RoundCluster x={0.492} y={0.955} />
      <Tube points={[[0.375, 0.928, 0], [0.445, 0.945, 0], [0.492, 0.955, 0]]} radius={0.008} mat={MAT.aluDark} segments={12} radial={8} />
      <IgnitionSwitch x={0.395} y={0.925} z={0.052} />

      <TightFender
        fX={fX}
        fY={fR}
        fR={fR}
        a0={42}
        a1={138}
        mat={bodyMat}
        altA0={58}
        altA1={122}
        altMat={accent}
        state={state}
        selectedSlot={selectedSlot}
        onSelectSlot={onSelectSlot}
        depth={0.043}
      />

      {state.seat !== 'removed' && (
        <PickGroup slot="seat" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          {state.seat === 'alt' ? (
            <>
              <Loft
                sections={[
                  { x: 0.04, y0: 0.785, y1: 0.825, w: 0.09, p: 2.8 },
                  { x: -0.04, y0: 0.782, y1: 0.835, w: 0.12, p: 2.8 },
                  { x: -0.16, y0: 0.786, y1: 0.842, w: 0.13, p: 2.8 },
                  { x: -0.3, y0: 0.795, y1: 0.852, w: 0.128, p: 2.8 },
                  { x: -0.4, y0: 0.808, y1: 0.864, w: 0.104, p: 2.8 },
                  { x: -0.5, y0: 0.826, y1: 0.872, w: 0.06, p: 2.8 },
                ]}
                mat={MAT.seatBrown}
              />
              {[-0.06, -0.18, -0.3, -0.42].map((x) => (
                <RB key={x} size={[0.007, 0.006, 0.21]} pos={[x, 0.872 + (x < -0.28 ? 0.016 : 0), 0]} radius={0.003} mat={MAT.seatTan} />
              ))}
            </>
          ) : (
            <>
              <Loft
                sections={[
                  { x: 0.06, y0: 0.77, y1: 0.806, w: 0.082, p: 3.0 },
                  { x: -0.02, y0: 0.764, y1: 0.812, w: 0.112, p: 3.0 },
                  { x: -0.11, y0: 0.768, y1: 0.82, w: 0.12, p: 3.0 },
                  { x: -0.22, y0: 0.774, y1: 0.828, w: 0.122, p: 3.0 },
                  { x: -0.33, y0: 0.784, y1: 0.842, w: 0.116, p: 3.0 },
                  { x: -0.43, y0: 0.8, y1: 0.856, w: 0.098, p: 3.0 },
                  { x: -0.51, y0: 0.818, y1: 0.862, w: 0.06, p: 3.0 },
                ]}
                mat={SEAT_MATTE}
              />
              {/* ribbed front seating section */}
              {[
                [0.045, 0.8075, 0.076],
                [0.015, 0.81, 0.09],
                [-0.015, 0.8122, 0.094],
                [-0.045, 0.815, 0.097],
                [-0.075, 0.818, 0.099],
                [-0.105, 0.82, 0.101],
              ].map(([x, y, w]) => (
                <RB key={`fr${x}`} size={[0.009, 0.005, w]} pos={[x, y, 0]} radius={0.0025} mat={paint('#2c3238', { metal: 0.1, rough: 0.58 })} />
              ))}
              <RB size={[0.008, 0.006, 0.134]} pos={[-0.17, 0.826, 0]} radius={0.0025} mat={MAT.seatGreyLight} />
              {seatRibs.map(([x, y]) => (
                <RB key={x} size={[0.005, 0.004, 0.095]} pos={[x, y, 0]} radius={0.0015} mat={paint('#2c3238', { metal: 0.1, rough: 0.6 })} />
              ))}
              {/* ribbed front knee pad section on the seat edge */}
              {[0, 1, 2, 3].map((i) => (
                <RB key={`kp${i}`} size={[0.008, 0.03, 0.016]} pos={[-0.03 - i * 0.018, 0.79, 0.112 - i * 0.004]} radius={0.004} mat={MAT.seatGrey} />
              ))}
            </>
          )}
        </PickGroup>
      )}

      {state.bodywork !== 'removed' && (
        <PickGroup slot="bodywork" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
          {/* large teardrop tank, pearl white */}
          <Loft
            sections={[
              { x: -0.07, y0: 0.778, y1: 0.832, w: 0.072, p: 3.0 },
              { x: 0.0, y0: 0.738, y1: 0.862, w: 0.126, p: 2.9 },
              { x: 0.09, y0: 0.712, y1: 0.892, w: 0.151, p: 2.8 },
              { x: 0.19, y0: 0.706, y1: 0.897, w: 0.149, p: 2.8 },
              { x: 0.28, y0: 0.718, y1: 0.878, w: 0.128, p: 2.9 },
              { x: 0.36, y0: 0.744, y1: 0.826, w: 0.092, p: 3.0 },
              { x: 0.415, y0: 0.76, y1: 0.804, w: 0.05, p: 3.0 },
            ]}
            mat={primary}
          />
          {/* chrome filler cap + tank seam ridge */}
          <Cyl radius={0.046} height={0.014} pos={[0.2, 0.894, 0]} radial={28} mat={MAT.aluDark} />
          <Cyl radius={0.038} height={0.012} pos={[0.2, 0.902, 0]} radial={26} mat={MAT.chrome} />
          <Cyl radius={0.024} height={0.008} pos={[0.2, 0.909, 0]} radial={20} mat={MAT.aluDark} />
          {Array.from({ length: 6 }).map((_, i) => {
            const a = (i / 6) * Math.PI * 2 + 0.4;
            return <Bolt key={i} pos={[0.2 + Math.cos(a) * 0.041, 0.9, Math.sin(a) * 0.041]} axis="y" r={0.0038} h={0.008} mat={MAT.steelDark} />;
          })}
          {/* filler cap hinge + lock barrel */}
          <RB size={[0.022, 0.009, 0.03]} pos={[0.157, 0.902, 0]} radius={0.003} mat={MAT.steelDark} />
          <RB size={[0.012, 0.004, 0.004]} pos={[0.224, 0.908, 0]} radius={0.0015} mat={MAT.steel} />
          {/* red YAMAHA rounded badge with silver frame painted onto both tank flanks */}
          {([-1, 1] as const).map((s) => (
            <group key={`tank${s}`}>
              <GraphicDecal
                id="xsr-tank-badge"
                px={[768, 286]}
                width={0.102}
                height={0.038}
                pos={[0.145, 0.803, s * 0.154]}
                rot={[0, s === 1 ? 0 : Math.PI, 0]}
                draw={(ctx, w, h) => {
                  ctx.fillStyle = '#b3bac0';
                  roundedRect(ctx, 3, 3, w - 6, h - 6, 32);
                  ctx.fill();
                  ctx.fillStyle = logoBg;
                  roundedRect(ctx, 16, 16, w - 32, h - 32, 20);
                  ctx.fill();
                  ctx.fillStyle = 'rgba(255,255,255,0.16)';
                  roundedRect(ctx, 28, 22, w - 56, 12, 6);
                  ctx.fill();
                  drawSkewText(ctx, 'YAMAHA', w / 2, h / 2 + 5, 104, '#ffffff', { italic: false, weight: 800, spacing: 8, font: '"Helvetica Neue", Arial, sans-serif' });
                }}
              />
              {liv.decorated && (
                <RB size={[0.16, 0.035, 0.008]} pos={[0.2, 0.745, s * 0.138]} rot={[0, 0, 0.32]} radius={0.006} mat={accent} />
              )}
            </group>
          ))}
          {/* body-coloured side covers with XSR roundel + ribbed air-intake grilles */}
          {([-1, 1] as const).map((s) => (
            <group key={`cover${s}`}>
              <Extrude shape={coverShape} depth={0.03} bevel={0.012} bevelSeg={3} mat={bodyMat} pos={[0, 0, s * 0.125]} />
              {/* black rubber knee pad on the upper front of the cover */}
              <RB size={[0.058, 0.028, 0.008]} pos={[-0.098, 0.732, s * 0.1445]} rot={[0, 0, -0.5]} radius={0.009} mat={paint('#101317', { metal: 0.1, rough: 0.72 })} />
              <Cyl radius={0.016} height={0.008} pos={[-0.145, 0.744, s * 0.1435]} rot={[Math.PI / 2, 0, 0]} radial={24} mat={MAT.chrome} />
              <Cyl radius={0.0105} height={0.005} pos={[-0.145, 0.744, s * 0.1475]} rot={[Math.PI / 2, 0, 0]} radial={20} mat={MAT.plasticBlack} />
              <TextDecal
                text="XSR"
                width={0.062}
                pos={[-0.2, 0.69, s * 0.1435]}
                rot={[0, s === 1 ? 0 : Math.PI, 0.05]}
                color={liv.decorated ? liv.accent : '#f6f3ec'}
                font="display"
              />
              {[0, 1, 2].map((i) => (
                <RB key={`sv${i}`} size={[0.036, 0.0045, 0.005]} pos={[-0.25, 0.708 - i * 0.011, s * 0.1435]} rot={[0, 0, -0.32]} radius={0.0018} mat={MAT.plasticBlack} />
              ))}
              <Bolt pos={[-0.075, 0.754, s * 0.1425]} axis="z" r={0.0042} h={0.008} mat={MAT.steelDark} />
              <Bolt pos={[-0.286, 0.712, s * 0.1415]} axis="z" r={0.0042} h={0.008} mat={MAT.steelDark} />
              {/* black ribbed air-intake panel on the frame below the tank front */}
              <Extrude shape={polygon([[0.392, 0.722], [0.33, 0.696], [0.268, 0.664], [0.262, 0.62], [0.314, 0.632], [0.372, 0.662], [0.398, 0.692]])} depth={0.016} bevel={0.006} mat={MAT.plasticMatte} pos={[0, 0, s * 0.102]} />
              {[0, 1, 2, 3].map((i) => (
                <RB key={`ig${i}`} size={[0.088, 0.008, 0.006]} pos={[0.338, 0.69 - i * 0.014, s * 0.112]} rot={[0, 0, -0.35]} radius={0.002} mat={MAT.plasticBlack} />
              ))}
            </group>
          ))}
          {/* belly pan with slats */}
          <Extrude
            shape={smoothShape([[-0.05, 0.27], [0.02, 0.228], [0.19, 0.22], [0.27, 0.252], [0.272, 0.296], [0.19, 0.26], [0.02, 0.272]], true)}
            depth={0.228}
            bevel={0.014}
            mat={MAT.plasticMatte}
          />
          {[[-0.02, 0.262], [0.115, 0.232], [0.232, 0.244]].map(([bx, by], i) => (
            <Bolt key={`xg${i}`} pos={[bx, by, 0.117]} axis="z" r={0.0045} h={0.009} mat={MAT.steelDark} />
          ))}
          {([-1, 1] as const).map((s) => (
            <group key={`sl${s}`}>
              {[0, 1, 2].map((i) => (
                <RB key={i} size={[0.085, 0.006, 0.008]} pos={[-0.005 + i * 0.01, 0.245 + i * 0.012, s * 0.12]} rot={[0, 0, 0.28]} radius={0.002} mat={MAT.plasticBlack} />
              ))}
            </group>
          ))}
          {state.bodywork === 'alt' && (
            <>
              <Extrude
                shape={smoothShape([[0.4, 0.76], [0.51, 0.88], [0.6, 0.955], [0.645, 0.93], [0.58, 0.84], [0.49, 0.73]], true)}
                depth={0.24}
                bevel={0.025}
                mat={primary}
              />
              <RB size={[0.1, 0.04, 0.22]} pos={[0.612, 0.93, 0]} radius={0.018} mat={MAT.glassSmoke} />
              <Extrude
                shape={smoothShape([[-0.09, 0.28], [0.04, 0.21], [0.23, 0.2], [0.33, 0.27], [0.31, 0.335], [0.18, 0.275], [0.0, 0.31]], true)}
                depth={0.27}
                bevel={0.014}
                mat={primary}
              />
            </>
          )}
          {/* tail: compact rounded undertail + red cowl sweeping up under the seat */}
          <Loft
            sections={[
              { x: -0.36, y0: 0.734, y1: 0.786, w: 0.078, p: 3.2 },
              { x: -0.47, y0: 0.75, y1: 0.802, w: 0.066, p: 3.2 },
              { x: -0.57, y0: 0.776, y1: 0.826, w: 0.05, p: 3.2 },
              { x: -0.655, y0: 0.804, y1: 0.842, w: 0.03, p: 3.2 },
              { x: -0.71, y0: 0.826, y1: 0.85, w: 0.014, p: 3.2 },
            ]}
            mat={matte}
          />
          <Loft
            sections={[
              { x: -0.3, y0: 0.752, y1: 0.79, w: 0.098, p: 3.4 },
              { x: -0.4, y0: 0.764, y1: 0.81, w: 0.092, p: 3.4 },
              { x: -0.5, y0: 0.78, y1: 0.832, w: 0.078, p: 3.4 },
              { x: -0.59, y0: 0.804, y1: 0.852, w: 0.056, p: 3.4 },
              { x: -0.67, y0: 0.828, y1: 0.868, w: 0.03, p: 3.4 },
              { x: -0.715, y0: 0.84, y1: 0.864, w: 0.012, p: 3.4 },
            ]}
            mat={bodyMat}
          />
          {/* compact round tail lamp */}
          <Cyl radius={0.034} height={0.04} pos={[-0.718, 0.853, 0]} rot={[0, 0, Math.PI / 2]} radial={24} mat={MAT.plasticBlack} />
          <Cyl radius={0.027} height={0.012} pos={[-0.742, 0.853, 0]} rot={[0, 0, Math.PI / 2]} radial={22} mat={MAT.ledRed} />
          <Ring radius={0.03} tube={0.004} pos={[-0.74, 0.853, 0]} rot={[0, Math.PI / 2, 0]} mat={MAT.chrome} />
          {/* passenger grab strap bolts under the tail edge */}
          {([-1, 1] as const).map((s) => (
            <Bolt key={`grb${s}`} pos={[-0.46, 0.81, s * 0.07]} axis="z" r={0.0045} h={0.009} mat={MAT.steelDark} />
          ))}
          {/* slim rear licence arm + plate */}
          <Extrude
            shape={polygon([[-0.62, 0.824], [-0.74, 0.79], [-0.88, 0.712], [-0.892, 0.694], [-0.8, 0.746], [-0.62, 0.8]])}
            depth={0.024}
            bevel={0.006}
            mat={matte}
          />
          <RB size={[0.012, 0.15, 0.188]} pos={[-0.9, 0.638, 0]} rot={[0, 0, -0.34]} radius={0.006} mat={MAT.plasticBlack} />
          <RB size={[0.006, 0.124, 0.174]} pos={[-0.908, 0.633, 0]} rot={[0, 0, -0.34]} radius={0.003} mat={MAT.plasticWhite} />
          <RB size={[0.016, 0.02, 0.056]} pos={[-0.878, 0.73, 0]} radius={0.005} mat={MAT.plasticBlack} />
          <RB size={[0.01, 0.01, 0.034]} pos={[-0.886, 0.728, 0]} radius={0.003} mat={MAT.ledWhite} />
          <RB size={[0.014, 0.024, 0.066]} pos={[-0.892, 0.546, 0]} rot={[0, 0, -0.34]} radius={0.004} mat={MAT.reflectorRed} />
          {([-1, 1] as const).map((s) => (
            <RoundIndicator key={`ri${s}`} pos={[-0.705, 0.822, s * 0.062]} side={s} stem={0.04} size={0.014} baseMat={MAT.plasticBlack} lensMat={MAT.lensAmber} />
          ))}
          {/* plate bolts, lamp housing screws, indicator wiring and seat lock */}
          {([-1, 1] as const).map((s) => (
            <group key={`tld${s}`}>
              <RB size={[0.006, 0.011, 0.022]} pos={[-0.888, 0.674, s * 0.06]} rot={[0, 0, -0.34]} radius={0.002} mat={MAT.steel} />
              <Bolt pos={[-0.87, 0.735, s * 0.022]} axis="x" r={0.0035} h={0.007} mat={MAT.steelDark} />
              <Cable points={[[-0.705, 0.822, s * 0.064], [-0.67, 0.834, s * 0.056], [-0.635, 0.836, s * 0.044], [-0.61, 0.832, s * 0.03]]} r={0.0028} mat={MAT.rubber} />
            </group>
          ))}
          <Cyl radius={0.0115} height={0.012} pos={[-0.24, 0.716, -0.143]} rot={[Math.PI / 2, 0, 0]} radial={16} mat={MAT.chrome} />
          <RB size={[0.004, 0.011, 0.003]} pos={[-0.24, 0.716, -0.1495]} radius={0.001} mat={MAT.plasticBlack} />
        </PickGroup>
      )}

      <RearHugger rX={rX} rY={rR} rR={rR} />
      {([-1, 1] as const).map((s) => (
        <Extrude key={`hg${s}`} shape={hanger} depth={0.02} bevel={0.005} mat={MAT.aluBrushed} pos={[0, 0, s * 0.136]} />
      ))}
      <Footpegs x={-0.09} y={0.355} z={0.15} bracketMat={MAT.aluBrushed} pegMat={MAT.steelDark} passenger={{ x: -0.38, y: 0.47 }} />
      <SideStand x={-0.12} y={0.3} />
      <RiderDetails x={-0.09} y={0.355} z={0.15} />
      {state.brakes !== 'removed' && <DriveExtras />}
      <Cable points={[[0.295, 0.975, 0.205], [0.35, 0.915, 0.16], [0.4, 0.78, 0.12], [0.43, 0.66, 0.085], [0.35, 0.59, 0.055]]} r={0.0036} mat={MAT.rubber} />
      <Cable points={[[0.292, 0.972, -0.205], [0.35, 0.9, -0.14], [0.38, 0.76, -0.08], [0.33, 0.68, -0.03]]} r={0.0038} mat={MAT.rubber} />
      <Cable points={[[0.285, 0.962, -0.155], [0.2, 0.86, -0.11], [0.08, 0.78, -0.09], [-0.04, 0.73, -0.11]]} r={0.0033} mat={MAT.rubber} />
      <Cable points={[[0.325, 0.993, 0.15], [0.4, 0.875, 0.128], [0.46, 0.7, 0.112], [0.52, 0.46, 0.106], [0.51, 0.3, 0.108]]} r={0.0042} />
      <Cable points={[[0.29, 0.958, -0.235], [0.37, 0.78, -0.135], [0.42, 0.56, -0.085], [0.3, 0.44, -0.07]]} r={0.0038} mat={MAT.rubber} />
      <Cable points={[[-0.44, 0.38, 0.12], [-0.56, 0.385, 0.115], [-0.6, 0.41, 0.108]]} r={0.0034} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Entry                                                               */
/* ------------------------------------------------------------------ */

function YamahaRoadster(props: KitProps) {
  return props.slug === 'yamaha-xsr125' ? <Xsr125 {...props} /> : <Mt125 {...props} />;
}

export const YAMAHA_ROADSTER_MODELS: Record<string, KitEntry> = {
  'yamaha-mt-125': { Component: YamahaRoadster, meta: MT_META },
  'yamaha-xsr125': { Component: YamahaRoadster, meta: XSR_META },
};
