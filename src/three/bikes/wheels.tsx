import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { MAT, anodized, metal, rubber } from './materials';
import { RB, Rod, type Mat } from './primitives';

/* ------------------------------------------------------------------ */
/* Tyre sizing helpers                                                 */
/* ------------------------------------------------------------------ */

/** Outer tyre radius in metres from rim size (inch) and metric tyre size. */
export function tyreRadius(rimInch: number, widthMm: number, aspectPct: number): number {
  return rimInch * 0.0127 + (widthMm * aspectPct) / 100000;
}

/** Rim radius (bead seat) in metres from rim size in inches. */
export function rimRadius(rimInch: number): number {
  return rimInch * 0.0127;
}

export type TyreKind = 'street' | 'semi' | 'slick' | 'dual' | 'knobby';
export type CastDesign = 'y5' | 'sport10' | 'gixxer' | 'cast5' | 'cast7';

export interface BrakeSpec {
  /** disc outer radius in metres, e.g. 0.146 for a 292 mm disc */
  radius: number;
  wave?: boolean;
  side?: 'right' | 'left' | 'both';
  thickness?: number;
  carrier?: Mat;
  caliper?: Mat;
  /** caliper clock angle in degrees (0 = front of wheel, 90 = top), default 150 */
  caliperAngle?: number;
  radial?: boolean;
  hideCaliper?: boolean;
  caliperScale?: number;
}

export interface SprocketSpec {
  radius: number;
  teeth?: number;
  side?: 'left' | 'right';
  mat?: Mat;
}

const DARK_GROOVE = rubber('#060708');

/* ------------------------------------------------------------------ */
/* Tyre geometry                                                       */
/* ------------------------------------------------------------------ */

const tyreGeoCache = new Map<string, THREE.LatheGeometry>();

function makeTyreGeometry(outerR: number, rimR: number, width: number, kind: TyreKind): THREE.LatheGeometry {
  const key = `${outerR.toFixed(4)}|${rimR.toFixed(4)}|${width.toFixed(4)}|${kind}`;
  const hit = tyreGeoCache.get(key);
  if (hit) return hit;
  const h = Math.max(0.02, outerR - rimR);
  const half = width / 2;
  const crownFlat = kind === 'knobby' || kind === 'dual' ? 0.5 : kind === 'slick' || kind === 'semi' ? 0.22 : 0.34;
  const shoulder = kind === 'knobby' ? 0.94 : 0.9;
  const pts: [number, number][] = [
    [rimR + 0.002, -half * 0.62],
    [rimR + h * 0.12, -half * 0.84],
    [rimR + h * 0.4, -half * shoulder],
    [rimR + h * 0.72, -half * 0.98],
    [outerR - h * 0.14, -half * 0.9],
    [outerR - h * 0.035, -half * crownFlat],
    [outerR, -half * crownFlat * 0.55],
    [outerR, half * crownFlat * 0.55],
    [outerR - h * 0.035, half * crownFlat],
    [outerR - h * 0.14, half * 0.9],
    [rimR + h * 0.72, half * 0.98],
    [rimR + h * 0.4, half * shoulder],
    [rimR + h * 0.12, half * 0.84],
    [rimR + 0.002, half * 0.62],
  ];
  const geo = new THREE.LatheGeometry(
    pts.map(([r, y]) => new THREE.Vector2(r, y)),
    56,
  );
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  tyreGeoCache.set(key, geo);
  return geo;
}

function TreadLugs({ outerR, width, kind, mat }: { outerR: number; width: number; kind: 'knobby' | 'dual'; mat: Mat }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const half = width / 2;
  const rows =
    kind === 'knobby'
      ? [
          { z: 0, stagger: 0, h: 0.013 },
          { z: -half * 0.55, stagger: 0.5, h: 0.012 },
          { z: half * 0.55, stagger: 0.5, h: 0.012 },
        ]
      : [
          { z: -half * 0.38, stagger: 0, h: 0.007 },
          { z: half * 0.38, stagger: 0.5, h: 0.007 },
        ];
  const perRow = kind === 'knobby' ? 34 : 28;
  const count = rows.length * perRow;
  const geo = useMemo(() => new THREE.BoxGeometry(0.022, 1, kind === 'knobby' ? 0.024 : 0.04), [kind]);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const p = new THREE.Vector3();
    const s = new THREE.Vector3();
    let idx = 0;
    for (const row of rows) {
      for (let i = 0; i < perRow; i++) {
        const a = ((i + row.stagger) / perRow) * Math.PI * 2;
        const r = outerR - (kind === 'knobby' ? 0.002 : 0.001) + row.h * 0.35;
        p.set(Math.cos(a) * r, Math.sin(a) * r, row.z);
        q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), a - Math.PI / 2);
        s.set(1, row.h, 1);
        m.compose(p, q, s);
        mesh.setMatrixAt(idx++, m);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [outerR, kind, rows, perRow, half]);
  return <instancedMesh ref={ref} args={[geo, mat, count]} castShadow receiveShadow />;
}

/** Tyre only (centred at x,y,z with rotation axis Z). */
export function Tyre({
  x,
  y,
  z = 0,
  outerR,
  rimR,
  width,
  kind = 'street',
}: {
  x: number;
  y: number;
  z?: number;
  outerR: number;
  rimR: number;
  width: number;
  kind?: TyreKind;
}) {
  const geo = useMemo(() => makeTyreGeometry(outerR, rimR, width, kind), [outerR, rimR, width, kind]);
  const half = width / 2;
  const grooveRows = kind === 'street' ? [-0.36, 0.0, 0.36] : kind === 'semi' ? [-0.4, 0.4] : [];
  return (
    <group position={[x, y, z]}>
      <mesh geometry={geo} material={MAT.rubber} dispose={null} castShadow receiveShadow />
      {(kind === 'knobby' || kind === 'dual') && <TreadLugs outerR={outerR} width={width} kind={kind} mat={MAT.rubber} />}
      {grooveRows.map((row) => (
        <mesh key={row} position={[0, 0, half * row]} material={DARK_GROOVE} dispose={null}>
          <torusGeometry args={[outerR - 0.0008, 0.0019, 6, 64]} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Spoked wheel                                                        */
/* ------------------------------------------------------------------ */

function SpokeSet({
  rimR,
  hubR,
  hubWidth,
  flangeR,
  spokeMat,
  nippleMat,
}: {
  rimR: number;
  hubR: number;
  hubWidth: number;
  flangeR: number;
  spokeMat: Mat;
  nippleMat: Mat;
}) {
  const count = 36;
  const spokeRef = useRef<THREE.InstancedMesh>(null);
  const nippleRef = useRef<THREE.InstancedMesh>(null);
  const spokeGeo = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 6), []);
  const nippleGeo = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 6), []);
  useLayoutEffect(() => {
    const spokes = spokeRef.current;
    const nipples = nippleRef.current;
    if (!spokes || !nipples) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const p = new THREE.Vector3();
    const s = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const d = new THREE.Vector3();
    const zFlange = hubWidth * 0.3;
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const n = Math.floor(i / 2);
      const hubAngle = (n / (count / 2)) * Math.PI * 2;
      const lace = n % 2 === 0 ? 0.5 : -0.5;
      const rimAngle = hubAngle + lace;
      a.set(Math.cos(hubAngle) * flangeR, Math.sin(hubAngle) * flangeR, side * zFlange);
      b.set(Math.cos(rimAngle) * (rimR - 0.022), Math.sin(rimAngle) * (rimR - 0.022), side * 0.006);
      d.subVectors(b, a);
      const len = d.length();
      d.normalize();
      p.addVectors(a, b).multiplyScalar(0.5);
      q.setFromUnitVectors(up, d);
      spokes.setMatrixAt(i, m.compose(p, q, s.set(0.0021, len, 0.0021)));
      // nipple at rim end
      const nc = new THREE.Vector3(Math.cos(rimAngle) * (rimR - 0.012), Math.sin(rimAngle) * (rimR - 0.012), side * 0.005);
      q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), rimAngle);
      nipples.setMatrixAt(i, m.compose(nc, q, s.set(0.0042, 0.02, 0.0042)));
    }
    spokes.instanceMatrix.needsUpdate = true;
    spokes.computeBoundingSphere();
    nipples.instanceMatrix.needsUpdate = true;
    nipples.computeBoundingSphere();
  }, [rimR, hubWidth, flangeR, count]);
  return (
    <>
      <instancedMesh ref={spokeRef} args={[spokeGeo, spokeMat, count]} castShadow />
      <instancedMesh ref={nippleRef} args={[nippleGeo, nippleMat, count]} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Cast wheel face                                                     */
/* ------------------------------------------------------------------ */

function CastSpoke({
  angle,
  r0,
  r1,
  width,
  depth,
  mat,
  z = 0,
}: {
  angle: number;
  r0: number;
  r1: number;
  width: number;
  depth: number;
  mat: Mat;
  z?: number;
}) {
  const rm = (r0 + r1) / 2;
  return (
    <RB
      size={[r1 - r0, width, depth]}
      pos={[Math.cos(angle) * rm, Math.sin(angle) * rm, z]}
      rot={[0, 0, angle]}
      radius={Math.min(width * 0.32, 0.008)}
      smoothness={2}
      mat={mat}
    />
  );
}

function CastFace({
  rimR,
  rimWidth,
  design,
  spokeMat,
  machinedMat,
}: {
  rimR: number;
  rimWidth: number;
  design: CastDesign;
  spokeMat: Mat;
  machinedMat: Mat;
}) {
  const depth = Math.max(0.018, rimWidth * 0.5);
  const rOut = rimR - 0.012;
  const items: ReactNode[] = [];
  if (design === 'y5') {
    const rMid = rimR * 0.56;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + Math.PI / 10;
      items.push(<CastSpoke key={`stem${i}`} angle={a} r0={0.04} r1={rMid + 0.012} width={0.026} depth={depth} mat={spokeMat} />);
      for (const s of [-1, 1]) {
        const a2 = a + s * 0.19;
        const rStart = rMid - 0.01;
        items.push(
          <CastSpoke
            key={`arm${i}-${s}`}
            angle={a2}
            r0={Math.cos(a2 - a) * rStart}
            r1={rOut}
            width={0.017}
            depth={depth * 0.92}
            mat={spokeMat}
          />,
        );
        items.push(
          <RB
            key={`armEdge${i}-${s}`}
            size={[rOut - rStart - 0.03, 0.004, 0.004]}
            pos={[
              Math.cos(a2) * ((rStart + rOut) / 2 + 0.015) + 0.004,
              Math.sin(a2) * ((rStart + rOut) / 2 + 0.015) + 0.004,
              depth / 2 + 0.001,
            ]}
            rot={[0, 0, a2]}
            radius={0.001}
            mat={machinedMat}
          />,
        );
      }
    }
  } else if (design === 'sport10' || design === 'gixxer') {
    const n = 10;
    const w = design === 'gixxer' ? 0.0135 : 0.0165;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.PI / n;
      items.push(<CastSpoke key={`sp${i}`} angle={a} r0={0.036} r1={rOut} width={w} depth={depth} mat={spokeMat} />);
      // machined bright edge on the outer half of every spoke
      const r1e = rOut - 0.012;
      const r0e = Math.max(0.09, rimR * 0.5);
      const rm = (r0e + r1e) / 2;
      const off = w * 0.28;
      items.push(
        <RB
          key={`edge${i}`}
          size={[r1e - r0e, 0.0042, 0.005]}
          pos={[Math.cos(a) * rm - Math.sin(a) * off, Math.sin(a) * rm + Math.cos(a) * off, depth / 2 + 0.0008]}
          rot={[0, 0, a]}
          radius={0.0012}
          mat={machinedMat}
        />,
      );
      if (design === 'sport10') {
        items.push(
          <RB
            key={`edge2${i}`}
            size={[r1e - r0e, 0.0042, 0.005]}
            pos={[Math.cos(a) * rm + Math.sin(a) * off, Math.sin(a) * rm - Math.cos(a) * off, depth / 2 + 0.0008]}
            rot={[0, 0, a]}
            radius={0.0012}
            mat={machinedMat}
          />,
        );
      }
    }
  } else {
    const n = design === 'cast5' ? 5 : 7;
    const w = design === 'cast5' ? 0.04 : 0.022;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.PI / n;
      items.push(<CastSpoke key={`sp${i}`} angle={a} r0={0.046} r1={rOut} width={w} depth={depth} mat={spokeMat} />);
      const r1e = rOut - 0.014;
      const rm = (0.11 + r1e) / 2;
      items.push(
        <RB
          key={`edge${i}`}
          size={[r1e - 0.11, 0.005, 0.005]}
          pos={[Math.cos(a) * rm, Math.sin(a) * rm, depth / 2 + 0.0008]}
          rot={[0, 0, a]}
          radius={0.0015}
          mat={machinedMat}
        />,
      );
    }
  }
  return (
    <group>
      {items}
      {/* hub body + cover */}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={spokeMat} castShadow receiveShadow>
        <cylinderGeometry args={[design === 'cast5' ? 0.068 : 0.056, design === 'cast5' ? 0.068 : 0.056, depth * 1.08, 28]} />
      </mesh>
      <mesh position={[0, 0, depth * 0.56]} rotation={[Math.PI / 2, 0, 0]} material={machinedMat} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 0.012, 20]} />
      </mesh>
      <mesh position={[0, 0, -depth * 0.56]} rotation={[Math.PI / 2, 0, 0]} material={machinedMat}>
        <cylinderGeometry args={[0.03, 0.03, 0.012, 20]} />
      </mesh>
      {/* valve stem */}
      <Rod a={[Math.cos(-1.1) * (rimR - 0.03), Math.sin(-1.1) * (rimR - 0.03), 0]} b={[Math.cos(-1.1) * (rimR - 0.065), Math.sin(-1.1) * (rimR - 0.065), 0]} r={0.0045} mat={MAT.rubberGrey} radial={8} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Brake discs & calipers                                              */
/* ------------------------------------------------------------------ */

const rotorCache = new Map<string, THREE.ExtrudeGeometry>();

function makeRotorGeometry(radius: number, wave: boolean, thickness: number): THREE.ExtrudeGeometry {
  const key = `${radius.toFixed(4)}|${wave}|${thickness}`;
  const hit = rotorCache.get(key);
  if (hit) return hit;
  const shape = new THREE.Shape();
  const steps = 160;
  const petals = 8;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const r = wave ? radius * (0.925 + 0.075 * Math.cos(petals * a)) : radius;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const inner = new THREE.Path();
  inner.absarc(0, 0, radius * 0.635, 0, Math.PI * 2, true);
  shape.holes.push(inner);
  // drilled holes (hexagonal paths)
  const rows = wave ? [0.75, 0.87] : [0.73, 0.85];
  const perRow = wave ? 16 : 22;
  const hr = radius * 0.026;
  rows.forEach((row, ri) => {
    for (let i = 0; i < perRow; i++) {
      const a = ((i + (ri === 1 ? 0.5 : 0)) / perRow) * Math.PI * 2;
      const cx = Math.cos(a) * radius * row;
      const cy = Math.sin(a) * radius * row;
      const h = new THREE.Path();
      for (let k = 0; k < 6; k++) {
        const b = (k / 6) * Math.PI * 2;
        const x = cx + Math.cos(b) * hr;
        const y = cy + Math.sin(b) * hr;
        if (k === 0) h.moveTo(x, y);
        else h.lineTo(x, y);
      }
      h.closePath();
      shape.holes.push(h);
    }
  });
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 8, steps: 1 });
  geo.translate(0, 0, -thickness / 2);
  geo.computeVertexNormals();
  rotorCache.set(key, geo);
  return geo;
}

export function BrakeDisc({
  x,
  y,
  z,
  radius,
  wave = false,
  thickness = 0.0048,
  carrierMat = MAT.blackAno,
  rotorMat = MAT.rotor,
}: {
  x: number;
  y: number;
  z: number;
  radius: number;
  wave?: boolean;
  thickness?: number;
  carrierMat?: Mat;
  rotorMat?: Mat;
}) {
  const geo = useMemo(() => makeRotorGeometry(radius, wave, thickness), [radius, wave, thickness]);
  const bobbinR = radius * 0.655;
  const bobbins: ReactNode[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.13;
    bobbins.push(
      <mesh key={i} position={[Math.cos(a) * bobbinR, Math.sin(a) * bobbinR, z + 0.0038]} rotation={[Math.PI / 2, 0, 0]} material={MAT.alu} castShadow>
        <cylinderGeometry args={[radius * 0.045, radius * 0.045, 0.005, 10]} />
      </mesh>,
    );
  }
  const armCount = 5;
  const arms: ReactNode[] = [];
  for (let i = 0; i < armCount; i++) {
    const a = (i / armCount) * Math.PI * 2;
    arms.push(
      <RB
        key={i}
        size={[radius * 0.42, radius * 0.17, 0.005]}
        pos={[Math.cos(a) * radius * 0.43, Math.sin(a) * radius * 0.43, z - 0.0032]}
        rot={[0, 0, a]}
        radius={radius * 0.035}
        mat={carrierMat}
      />,
    );
  }
  return (
    <group>
      <mesh geometry={geo} material={rotorMat} position={[x, y, z]} dispose={null} castShadow receiveShadow />
      <mesh position={[x, y, z - 0.0036]} rotation={[Math.PI / 2, 0, 0]} material={carrierMat} castShadow>
        <cylinderGeometry args={[radius * 0.63, radius * 0.63, 0.004, 36]} />
      </mesh>
      <group position={[x, y, 0]}>
        {arms}
        {bobbins}
      </group>
      {/* hub mounting flange */}
      <mesh position={[x, y, z - 0.006]} rotation={[Math.PI / 2, 0, 0]} material={MAT.steelDark}>
        <cylinderGeometry args={[radius * 0.24, radius * 0.24, 0.012, 20]} />
      </mesh>
    </group>
  );
}

export function Caliper({
  x,
  y,
  z,
  radius,
  angleDeg = 150,
  mat = MAT.caliperGold,
  radial = false,
}: {
  x: number;
  y: number;
  z: number;
  radius: number;
  angleDeg?: number;
  mat?: Mat;
  radial?: boolean;
}) {
  const a = (angleDeg * Math.PI) / 180;
  const rCal = radius - radius * 0.12;
  const pos: [number, number, number] = [x + Math.cos(a) * rCal, y + Math.sin(a) * rCal, z];
  const rotZ = a - Math.PI / 2;
  return (
    <group position={pos} rotation={[0, 0, rotZ]}>
      <RB size={[radius * 0.44, radius * 0.36, 0.058]} radius={0.012} smoothness={3} mat={mat} />
      <RB size={[radius * 0.34, radius * 0.2, 0.07]} pos={[0, 0.012, 0]} radius={0.01} smoothness={2} mat={mat} />
      {/* bridge / stiffening rib */}
      <RB size={[radius * 0.2, radius * 0.06, 0.072]} pos={[0, radius * 0.13, 0]} radius={0.006} mat={mat} />
      {/* pistons visible on the outer face */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, s * radius * 0.085, 0.034]} rotation={[Math.PI / 2, 0, 0]} material={MAT.steel} castShadow>
          <cylinderGeometry args={[radius * 0.085, radius * 0.085, 0.012, 18]} />
        </mesh>
      ))}
      {/* pad back plate hint */}
      <RB size={[radius * 0.3, radius * 0.24, 0.006]} pos={[0, 0, 0.036]} radius={0.003} mat={MAT.steelDark} />
      {/* mounting bolts */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * radius * 0.2, radius * 0.01, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={MAT.steel}>
          <cylinderGeometry args={[0.006, 0.006, 0.062, 8]} />
        </mesh>
      ))}
      {radial && (
        <>
          <RB size={[0.022, radius * 0.42, 0.03]} pos={[radius * 0.2, -radius * 0.06, -0.03]} radius={0.004} mat={MAT.aluDark} />
          <RB size={[0.022, radius * 0.42, 0.03]} pos={[-radius * 0.2, -radius * 0.06, -0.03]} radius={0.004} mat={MAT.aluDark} />
        </>
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Sprocket                                                            */
/* ------------------------------------------------------------------ */

export function Sprocket({
  x,
  y,
  z,
  radius,
  teeth,
  mat = MAT.steel,
  side = 'left',
}: {
  x: number;
  y: number;
  z?: number;
  radius: number;
  teeth?: number;
  mat?: Mat;
  side?: 'left' | 'right';
}) {
  const count = teeth ?? Math.max(28, Math.round(radius * 480));
  const ref = useRef<THREE.InstancedMesh>(null);
  const toothGeo = useMemo(() => new THREE.BoxGeometry(0.011, 0.016, 0.005), []);
  const pitch = (Math.PI * 2 * (radius + 0.004)) / count;
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const p = new THREE.Vector3();
    const s = new THREE.Vector3(1, 1, 1);
    const zAxis = new THREE.Vector3(0, 0, 1);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      p.set(Math.cos(a) * (radius + 0.004), Math.sin(a) * (radius + 0.004), 0);
      q.setFromAxisAngle(zAxis, a - Math.PI / 2);
      s.set(Math.min(1.25, pitch / 0.011), 1, 1);
      mesh.setMatrixAt(i, m.compose(p, q, s));
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [count, radius, pitch]);
  const zz = z ?? (side === 'left' ? -0.075 : 0.075);
  return (
    <group position={[x, y, zz]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={mat} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, 0.0055, 44]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={MAT.aluDark}>
        <cylinderGeometry args={[radius * 0.52, radius * 0.52, 0.014, 24]} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * radius * 0.58, Math.sin(a) * radius * 0.58, 0]} rotation={[Math.PI / 2, 0, 0]} material={MAT.steelDark}>
            <cylinderGeometry args={[radius * 0.13, radius * 0.13, 0.008, 12]} />
          </mesh>
        );
      })}
      <instancedMesh ref={ref} args={[toothGeo, mat, count]} castShadow />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Complete wheel                                                      */
/* ------------------------------------------------------------------ */

export interface WheelProps {
  x: number;
  y: number;
  z?: number;
  outerR: number;
  rimR: number;
  width: number;
  rimWidth?: number;
  tyre?: TyreKind | null;
  rimStyle?: 'cast' | 'spoke';
  castDesign?: CastDesign;
  rimColor?: string;
  rimMat?: Mat;
  spokeColor?: string;
  spokeMat?: Mat;
  hubColor?: string;
  hubMat?: Mat;
  machinedMat?: Mat;
  hubWidth?: number;
  brakes?: BrakeSpec | BrakeSpec[] | null;
  rotorMat?: Mat;
}

export function Wheel({
  x,
  y,
  z = 0,
  outerR,
  rimR,
  width,
  rimWidth,
  tyre = 'street',
  rimStyle = 'cast',
  castDesign = 'sport10',
  rimColor = '#121518',
  rimMat,
  spokeColor = '#c8cdd1',
  spokeMat,
  hubColor,
  hubMat,
  machinedMat = MAT.aluPolished,
  hubWidth = 0.115,
  brakes = null,
  rotorMat = MAT.rotor,
}: WheelProps) {
  const rimW = rimWidth ?? width * (tyre === 'knobby' ? 0.56 : tyre === 'dual' ? 0.64 : 0.72);
  const rimM = rimMat ?? anodized(rimColor, 0.34);
  const spokeM = spokeMat ?? metal(spokeColor, 0.32);
  const hubM = hubMat ?? anodized(hubColor ?? rimColor, 0.4);
  const brakeList: BrakeSpec[] = brakes ? (Array.isArray(brakes) ? brakes : [brakes]) : [];
  return (
    <group position={[x, y, z]}>
      {tyre && <Tyre x={0} y={0} z={0} outerR={outerR} rimR={rimR} width={width} kind={tyre} />}

      {/* rim barrel + lips */}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={rimM} castShadow receiveShadow>
        <cylinderGeometry args={[rimR - 0.008, rimR - 0.008, rimW * 0.86, 48, 1, true]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, 0, s * rimW * 0.43]} material={rimM} castShadow>
          <torusGeometry args={[rimR - 0.009, 0.008, 10, 56]} />
        </mesh>
      ))}
      {/* inner rim wall (darker) */}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={MAT.aluDark}>
        <cylinderGeometry args={[rimR - 0.018, rimR - 0.018, rimW * 0.8, 40, 1, true]} />
      </mesh>

      {rimStyle === 'spoke' ? (
        <>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={hubM} castShadow receiveShadow>
            <cylinderGeometry args={[0.032, 0.032, hubWidth, 20]} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[0, 0, s * hubWidth * 0.3]} rotation={[Math.PI / 2, 0, 0]} material={hubM} castShadow>
              <cylinderGeometry args={[0.054, 0.054, 0.014, 24]} />
            </mesh>
          ))}
          <SpokeSet rimR={rimR} hubR={0.032} hubWidth={hubWidth} flangeR={0.05} spokeMat={spokeM} nippleMat={MAT.steel} />
        </>
      ) : (
        <CastFace rimR={rimR} rimWidth={rimW} design={castDesign} spokeMat={spokeM} machinedMat={machinedMat} />
      )}

      {/* axle + bearing caps */}
      <Rod a={[0, 0, -hubWidth / 2 - 0.045]} b={[0, 0, hubWidth / 2 + 0.045]} r={0.011} mat={MAT.steel} radial={12} />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, 0, s * (hubWidth / 2 + 0.03)]} rotation={[Math.PI / 2, 0, 0]} material={MAT.alu}>
          <cylinderGeometry args={[0.019, 0.019, 0.014, 6]} />
        </mesh>
      ))}

      {/* brakes */}
      {brakeList.map((spec, idx) => {
        const sideMode = spec.side ?? 'right';
        const sides: Array<'left' | 'right'> = sideMode === 'both' ? ['left', 'right'] : [sideMode === 'left' ? 'left' : 'right'];
        const zOff = hubWidth / 2 + 0.024;
        return sides.map((side) => {
          const sign = side === 'right' ? 1 : -1;
          const dz = sign * zOff;
          return (
            <group key={`${idx}-${side}`}>
              <BrakeDisc
                x={0}
                y={0}
                z={dz}
                radius={spec.radius}
                wave={spec.wave}
                thickness={spec.thickness}
                carrierMat={spec.carrier ?? MAT.blackAno}
                rotorMat={rotorMat}
              />
              {!spec.hideCaliper && (
                <Caliper
                  x={0}
                  y={0}
                  z={dz + sign * 0.036}
                  radius={spec.radius}
                  angleDeg={spec.caliperAngle ?? 150}
                  mat={spec.caliper ?? MAT.caliperGold}
                  radial={spec.radial}
                />
              )}
            </group>
          );
        });
      })}
    </group>
  );
}
