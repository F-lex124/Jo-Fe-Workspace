import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { MAT, metal } from './materials';
import { Cyl, RB, Rod, Spring, Tube, deg, type Mat, type Vec3 } from './primitives';

/* ------------------------------------------------------------------ */
/* Geometry helpers for steering axis                                 */
/* ------------------------------------------------------------------ */

/** Point on the fork axis: t = 0 at axle, t = 1 at fork top. */
export function forkPoint(axleX: number, axleY: number, rakeDeg: number, length: number, t: number): [number, number] {
  const th = deg(rakeDeg);
  return [axleX - Math.sin(th) * length * t, axleY + Math.cos(th) * length * t];
}

/** Point on the steering axis, extended beyond the fork top (e.g. for bars). */
export function forkTop(axleX: number, axleY: number, rakeDeg: number, length: number): [number, number] {
  return forkPoint(axleX, axleY, rakeDeg, length, 1);
}

/* ------------------------------------------------------------------ */
/* Front fork                                                          */
/* ------------------------------------------------------------------ */

export interface ForkProps {
  axleX: number;
  axleY: number;
  rakeDeg?: number;
  length?: number;
  usd?: boolean;
  legOffset?: number;
  /** upper tube colour (USD: anodised outer tube, telescopic: upper tube) */
  upperMat?: Mat;
  lowerMat?: Mat;
  clampMat?: Mat;
  capMat?: Mat;
  gaiters?: 'none' | 'rubber' | 'boots';
  guards?: 'none' | 'white' | 'black' | 'blue';
  clampTop?: number;
  clampLow?: number;
  hideClamps?: boolean;
}

export function FrontFork({
  axleX,
  axleY,
  rakeDeg = 26,
  length = 0.7,
  usd = true,
  legOffset = 0.095,
  upperMat = MAT.blackAno,
  lowerMat = MAT.aluDark,
  clampMat = MAT.aluBlack,
  capMat = MAT.alu,
  gaiters = 'none',
  guards = 'none',
  clampTop = 0.965,
  clampLow = 0.82,
  hideClamps = false,
}: ForkProps) {
  const th = deg(rakeDeg);
  const top = forkPoint(axleX, axleY, rakeDeg, length, 1);
  const at = (t: number, side: number, zOff = 0): Vec3 => {
    const [px, py] = forkPoint(axleX, axleY, rakeDeg, length, t);
    return [px, py, side * legOffset + zOff];
  };
  const rotZ: Vec3 = [0, 0, th];
  const upperFrom = usd ? 0.34 : 0.42;
  const lowerTo = usd ? 0.39 : 0.48;
  const upperR = usd ? 0.0225 : 0.0192;
  const lowerR = usd ? 0.0185 : 0.0235;
  const guardMat = guards === 'white' ? MAT.plasticWhite : guards === 'black' ? MAT.plasticBlack : guards === 'blue' ? MAT.plasticBlue : null;
  const guardGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.03, -0.13),
      new THREE.Vector2(0.034, -0.09),
      new THREE.Vector2(0.034, 0.09),
      new THREE.Vector2(0.03, 0.13),
    ];
    return new THREE.LatheGeometry(pts, 14, Math.PI * 0.95, Math.PI * 0.95);
  }, []);

  return (
    <group>
      {[-1, 1].map((side) => {
        const fromU = forkPoint(axleX, axleY, rakeDeg, length, upperFrom);
        const toU = forkPoint(axleX, axleY, rakeDeg, length, 1.015);
        const fromL = forkPoint(axleX, axleY, rakeDeg, length, 0.0);
        const toL = forkPoint(axleX, axleY, rakeDeg, length, lowerTo);
        const z = side * legOffset;
        const pg = forkPoint(axleX, axleY, rakeDeg, length, 0.045);
        const seal = forkPoint(axleX, axleY, rakeDeg, length, usd ? 0.365 : 0.455);
        return (
          <group key={side}>
            <Rod a={[fromU[0], fromU[1], z]} b={[toU[0], toU[1], z]} r={upperR} mat={upperMat} radial={20} />
            <Rod a={[fromL[0], fromL[1], z]} b={[toL[0], toL[1], z]} r={lowerR} mat={lowerMat} radial={20} />
            {/* dust seal */}
            <Cyl radius={lowerR + 0.0035} height={0.016} pos={[seal[0], seal[1], z]} rot={rotZ} radial={20} mat={MAT.blackAno} />
            {/* fork cap + adjuster */}
            <Cyl radius={0.016} height={0.018} pos={[top[0], top[1] + 0.004, z]} rot={rotZ} radial={16} mat={capMat} />
            <Cyl radius={0.008} height={0.012} pos={[top[0], top[1] + 0.018, z]} rot={rotZ} radial={10} mat={capMat} />
            {/* axle lug */}
            <RB size={[0.052, 0.075, 0.032]} pos={[pg[0], pg[1], z]} rot={rotZ} radius={0.012} mat={lowerMat} />
            <Cyl radius={0.02} height={0.036} pos={[pg[0], pg[1], z]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.steelDark} />
            {/* pinch bolts */}
            <Cyl radius={0.005} height={0.012} pos={[pg[0] + 0.01, pg[1] + 0.024, z + side * 0.02]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steel} />
            {gaiters !== 'none' &&
              Array.from({ length: 7 }).map((_, i) => {
                const g = forkPoint(axleX, axleY, rakeDeg, length, (gaiters === 'boots' ? 0.46 : 0.5) + i * 0.052);
                return (
                  <mesh key={i} position={[g[0], g[1], z]} rotation={rotZ} material={MAT.rubberSoft} castShadow>
                    <torusGeometry args={[lowerR + 0.004 + (i % 2 ? 0.003 : 0), 0.0075, 8, 20]} />
                  </mesh>
                );
              })}
            {guardMat && (
              <mesh
                geometry={guardGeo}
                material={guardMat}
                position={[forkPoint(axleX, axleY, rakeDeg, length, 0.2)[0], forkPoint(axleX, axleY, rakeDeg, length, 0.2)[1], z]}
                rotation={[0, 0, th]}
                castShadow
              />
            )}
          </group>
        );
      })}

      {!hideClamps && (
        <>
          {[clampTop, clampLow].map((ct, i) => {
            const p = forkPoint(axleX, axleY, rakeDeg, length, ct);
            return (
              <group key={i}>
                <RB size={[0.082, 0.03, legOffset * 2 + 0.075]} pos={[p[0], p[1], 0]} rot={rotZ} radius={0.013} smoothness={3} mat={clampMat} />
                {/* clamp bolts */}
                {[-1, 1].map((s) => (
                  <Cyl key={s} radius={0.006} height={legOffset * 2 + 0.08} pos={[p[0] + 0.036, p[1] + 0.002, 0]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steelDark} />
                ))}
              </group>
            );
          })}
          {/* steering stem + top nut */}
          <Rod
            a={[...(forkPoint(axleX, axleY, rakeDeg, length, clampLow) as [number, number]), 0]}
            b={[...(forkPoint(axleX, axleY, rakeDeg, length, clampTop + 0.06) as [number, number]), 0]}
            r={0.015}
            mat={MAT.steelDark}
            radial={16}
          />
          <Cyl
            radius={0.018}
            height={0.018}
            pos={[forkPoint(axleX, axleY, rakeDeg, length, clampTop + 0.062)[0], forkPoint(axleX, axleY, rakeDeg, length, clampTop + 0.062)[1], 0]}
            rot={rotZ}
            radial={6}
            mat={capMat}
          />
        </>
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Swingarm                                                            */
/* ------------------------------------------------------------------ */

export interface SwingarmProps {
  pivotX: number;
  pivotY: number;
  axleX: number;
  axleY: number;
  armMat?: Mat;
  armWidth?: number;
  armHeight?: number;
  armThickness?: number;
  brace?: boolean;
  chainSide?: -1 | 1;
  adjusterMat?: Mat;
  underBrace?: boolean;
}

export function Swingarm({
  pivotX,
  pivotY,
  axleX,
  axleY,
  armMat = MAT.aluBlack,
  armWidth = 0.086,
  armHeight = 0.072,
  armThickness = 0.03,
  brace = true,
  chainSide = -1,
  adjusterMat,
  underBrace = false,
}: SwingarmProps) {
  const dx = axleX - pivotX;
  const dy = axleY - pivotY;
  const len = Math.hypot(dx, dy);
  const ang = Math.atan2(dy, dx);
  const mx = (pivotX + axleX) / 2;
  const my = (pivotY + axleY) / 2;
  const perpX = -Math.sin(ang);
  const perpY = Math.cos(ang);
  const braceT = 0.3;
  const bx = pivotX + dx * braceT;
  const by = pivotY + dy * braceT;
  return (
    <group>
      {[-1, 1].map((side) => (
        <group key={side}>
          <RB
            size={[len + 0.055, armHeight, armThickness]}
            pos={[mx + Math.cos(ang) * 0.018, my + Math.sin(ang) * 0.018, side * armWidth]}
            rot={[0, 0, ang]}
            radius={0.012}
            smoothness={3}
            mat={armMat}
          />
          {/* adjuster block */}
          <RB size={[0.085, 0.042, armThickness + 0.012]} pos={[axleX - 0.005, axleY, side * armWidth]} rot={[0, 0, ang]} radius={0.008} mat={adjusterMat ?? MAT.alu} />
          <Rod a={[axleX - 0.06, axleY, side * armWidth]} b={[axleX - 0.005, axleY, side * armWidth]} r={0.0055} mat={MAT.steel} radial={8} />
          {/* chain slider on top of left arm */}
          {side === chainSide && (
            <RB
              size={[len * 0.36, 0.02, armThickness + 0.018]}
              pos={[pivotX + dx * 0.3, pivotY + dy * 0.3 + armHeight / 2 + 0.012, side * armWidth]}
              rot={[0, 0, ang]}
              radius={0.008}
              mat={MAT.plasticBlack}
            />
          )}
        </group>
      ))}
      {/* pivot tube */}
      <Cyl radius={0.028} height={armWidth * 2 + 0.05} pos={[pivotX, pivotY, 0]} rot={[Math.PI / 2, 0, 0]} radial={22} mat={armMat} />
      {[-1, 1].map((s) => (
        <Cyl key={s} radius={0.017} height={0.016} pos={[pivotX, pivotY, s * (armWidth + 0.03)]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steel} />
      ))}
      {(brace || underBrace) && (
        <RB
          size={[0.04, 0.042, armWidth * 2 + 0.0]}
          pos={[bx + (underBrace ? perpX * (armHeight * 0.42) : 0), by + (underBrace ? perpY * (armHeight * 0.42) : 0), 0]}
          rot={[0, 0, ang]}
          radius={0.011}
          mat={armMat}
        />
      )}
      {/* axle through the blocks */}
      <Rod a={[axleX, axleY, -armWidth - 0.045]} b={[axleX, axleY, armWidth + 0.045]} r={0.0115} mat={MAT.steel} radial={12} />
      {/* axle nut on right side */}
      <Cyl radius={0.02} height={0.016} pos={[axleX, axleY, armWidth + 0.05]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steel} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Monoshock                                                           */
/* ------------------------------------------------------------------ */

export interface MonoshockProps {
  top: [number, number];
  bottom: [number, number];
  z?: number;
  springMat?: Mat;
  bodyMat?: Mat;
  reservoir?: boolean;
  reservoirSide?: 1 | -1;
  springRadius?: number;
  rodMat?: Mat;
}

export function Monoshock({
  top,
  bottom,
  z = 0,
  springMat = MAT.springYellow,
  bodyMat = MAT.aluDark,
  reservoir = false,
  reservoirSide = 1,
  springRadius = 0.044,
  rodMat = MAT.chrome,
}: MonoshockProps) {
  const A: Vec3 = [bottom[0], bottom[1], z];
  const B: Vec3 = [top[0], top[1], z];
  const lerp = (t: number): Vec3 => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, z];
  return (
    <group>
      <Rod a={A} b={lerp(0.58)} r={0.027} mat={bodyMat} radial={20} />
      <Rod a={lerp(0.5)} b={B} r={0.0095} mat={rodMat} radial={14} />
      <Rod a={[lerp(0.1)[0], lerp(0.1)[1], z - springRadius - 0.012]} b={[lerp(0.1)[0], lerp(0.1)[1], z + springRadius + 0.012]} r={0.009} mat={MAT.steelDark} />
      <Spring a={lerp(0.14)} b={lerp(0.86)} radius={springRadius} coils={7} wire={0.007} mat={springMat} />
      <Rod a={lerp(0.11)} b={lerp(0.17)} r={springRadius + 0.006} mat={MAT.aluDark} radial={22} />
      <Rod a={lerp(0.82)} b={lerp(0.9)} r={springRadius + 0.006} mat={MAT.aluDark} radial={22} />
      <Rod a={[B[0] - 0.022, B[1], z]} b={[B[0] + 0.022, B[1], z]} r={0.013} mat={bodyMat} radial={14} />
      <Rod a={[A[0] - 0.02, A[1], z]} b={[A[0] + 0.02, A[1], z]} r={0.014} mat={bodyMat} radial={14} />
      {reservoir && (
        <>
          <Rod
            a={[lerp(0.8)[0], lerp(0.8)[1], z + reservoirSide * 0.075]}
            b={[lerp(0.8)[0], lerp(0.8)[1] + 0.03, z + reservoirSide * 0.12]}
            r={0.011}
            mat={MAT.rubberHose}
            radial={10}
          />
          <Rod
            a={[lerp(0.8)[0], lerp(0.8)[1] + 0.02, z + reservoirSide * 0.125]}
            b={[lerp(0.8)[0] - 0.07, lerp(0.8)[1] + 0.05, z + reservoirSide * 0.13]}
            r={0.021}
            mat={bodyMat}
            radial={18}
          />
          <Rod
            a={[lerp(0.8)[0] - 0.07, lerp(0.8)[1] + 0.05, z + reservoirSide * 0.13]}
            b={[lerp(0.8)[0] - 0.085, lerp(0.8)[1] + 0.062, z + reservoirSide * 0.13]}
            r={0.012}
            mat={MAT.alu}
            radial={12}
          />
        </>
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Chain drive                                                         */
/* ------------------------------------------------------------------ */

export interface ChainDriveProps {
  frontX: number;
  frontY: number;
  rearX: number;
  rearY: number;
  frontR: number;
  rearR: number;
  z?: number;
  gold?: boolean;
  pitch?: number;
  hideSprocket?: boolean;
}

export function ChainDrive({
  frontX,
  frontY,
  rearX,
  rearY,
  frontR,
  rearR,
  z = -0.086,
  gold = false,
  pitch = 0.0155,
  hideSprocket = false,
}: ChainDriveProps) {
  const { linkMatrices, rollerMatrices, count } = useMemo(() => {
    const F = new THREE.Vector2(frontX, frontY);
    const R = new THREE.Vector2(rearX, rearY);
    const u = R.clone().sub(F).normalize();
    const n = new THREE.Vector2(u.y, -u.x); // points up for a bike facing +X (u points rearwards)
    const ft = F.clone().addScaledVector(n, frontR);
    const rt = R.clone().addScaledVector(n, rearR);
    const fb = F.clone().addScaledVector(n, -frontR);
    const rb = R.clone().addScaledVector(n, -rearR);
    const pts: THREE.Vector2[] = [];
    // top run F -> R
    pts.push(ft.clone(), rt.clone());
    // rear arc from rt to rb around the rear sprocket (going around the back)
    const aTop = Math.atan2(rt.y - R.y, rt.x - R.x);
    let aBot = Math.atan2(rb.y - R.y, rb.x - R.x);
    // go the long way around the back: if aBot > aTop, subtract 2PI
    if (aBot > aTop) aBot -= Math.PI * 2;
    const rearSteps = 14;
    for (let i = 1; i <= rearSteps; i++) {
      const a = aTop + ((aBot - aTop) * i) / rearSteps;
      pts.push(new THREE.Vector2(R.x + Math.cos(a) * rearR, R.y + Math.sin(a) * rearR));
    }
    // bottom run R -> F
    pts.push(fb.clone());
    // front arc from fb to ft around the front sprocket (around the front)
    const bTop = Math.atan2(ft.y - F.y, ft.x - F.x);
    const bBot = Math.atan2(fb.y - F.y, fb.x - F.x);
    const fStart = bBot;
    let fEnd = bTop;
    if (fEnd < fStart) fEnd += Math.PI * 2;
    const frontSteps = 8;
    for (let i = 1; i <= frontSteps; i++) {
      const a = fStart + ((fEnd - fStart) * i) / frontSteps;
      pts.push(new THREE.Vector2(F.x + Math.cos(a) * frontR, F.y + Math.sin(a) * frontR));
    }
    // resample by arc length
    const cum: number[] = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
    const total = cum[cum.length - 1];
    const links = Math.round(total / pitch);
    const step = total / links;
    const linkM: THREE.Matrix4[] = [];
    const rollerM: THREE.Matrix4[] = [];
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const scale = new THREE.Vector3(1, 1, 1);
    const zAxis = new THREE.Vector3(0, 0, 1);
    const at = (s: number) => {
      let i = 1;
      while (i < cum.length - 2 && cum[i] < s) i++;
      const t = (s - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
      return { p: pts[i - 1].clone().lerp(pts[i], t), d: pts[i].clone().sub(pts[i - 1]).normalize() };
    };
    for (let k = 0; k < links; k++) {
      const { p, d } = at(k * step);
      const ang = Math.atan2(d.y, d.x);
      pos.set(p.x, p.y, z);
      quat.setFromAxisAngle(zAxis, ang);
      scale.set(1, k % 2 === 0 ? 1 : 0.86, 1);
      linkM.push(new THREE.Matrix4().compose(pos, quat, scale));
      pos.set(p.x, p.y, z);
      scale.set(1, 1, 1);
      rollerM.push(new THREE.Matrix4().compose(pos, quat, scale));
    }
    return { linkMatrices: linkM, rollerMatrices: rollerM, count: links };
  }, [frontX, frontY, rearX, rearY, frontR, rearR, z, pitch]);

  const plateRef = useRef<THREE.InstancedMesh>(null);
  const innerRef = useRef<THREE.InstancedMesh>(null);
  const rollerRef = useRef<THREE.InstancedMesh>(null);
  const plateGeo = useMemo(() => new THREE.BoxGeometry(pitch * 0.94, 0.011, 0.0045), [pitch]);
  const innerGeo = useMemo(() => new THREE.BoxGeometry(pitch * 0.94, 0.0085, 0.003), [pitch]);
  const rollerGeo = useMemo(() => new THREE.CylinderGeometry(0.0042, 0.0042, 0.021, 8), []);
  useLayoutEffect(() => {
    const meshes = [plateRef.current, innerRef.current, rollerRef.current];
    if (meshes.some((m) => !m)) return;
    const [p1, p2, p3] = meshes as THREE.InstancedMesh[];
    const m = new THREE.Matrix4();
    const zm1 = new THREE.Matrix4().makeTranslation(0, 0, 0.0095);
    const zm2 = new THREE.Matrix4().makeTranslation(0, 0, -0.0095);
    const zm3 = new THREE.Matrix4().makeTranslation(0, 0, 0);
    for (let k = 0; k < count; k++) {
      p1.setMatrixAt(k, m.copy(linkMatrices[k]).multiply(zm1));
      p2.setMatrixAt(k, m.copy(linkMatrices[k]).multiply(zm2));
      const rq = new THREE.Matrix4().makeRotationX(Math.PI / 2);
      p3.setMatrixAt(k, m.copy(rollerMatrices[k]).multiply(rq).multiply(zm3));
    }
    p1.instanceMatrix.needsUpdate = true;
    p2.instanceMatrix.needsUpdate = true;
    p3.instanceMatrix.needsUpdate = true;
    p1.computeBoundingSphere();
    p2.computeBoundingSphere();
    p3.computeBoundingSphere();
  }, [linkMatrices, rollerMatrices, count]);

  const plateMat = gold ? MAT.chainGold : MAT.chainSteel;
  return (
    <group>
      <instancedMesh ref={plateRef} args={[plateGeo, plateMat, count]} castShadow />
      <instancedMesh ref={innerRef} args={[innerGeo, plateMat, count]} castShadow />
      <instancedMesh ref={rollerRef} args={[rollerGeo, gold ? MAT.chainGold : MAT.steelDark, count]} />
      {!hideSprocket && (
        <mesh position={[frontX, frontY, z]} rotation={[Math.PI / 2, 0, 0]} material={MAT.steelDark} castShadow>
          <cylinderGeometry args={[frontR, frontR, 0.006, 24]} />
        </mesh>
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Handlebars: wide, motocross, clip-ons                               */
/* ------------------------------------------------------------------ */

export interface BarsProps {
  x: number;
  y: number;
  mode?: 'wide' | 'mx' | 'clipon';
  width?: number;
  mat?: Mat;
  gripMat?: Mat;
  leverMat?: Mat;
  rakeDeg?: number;
  legOffset?: number;
  sweep?: number;
  rise?: number;
  clipDrop?: number;
  padColor?: string | null;
  hideLevers?: boolean;
}

export function Bars({
  x,
  y,
  mode = 'wide',
  width = 0.76,
  mat = MAT.aluBlack,
  gripMat = MAT.rubber,
  leverMat = MAT.alu,
  rakeDeg = 26,
  legOffset = 0.095,
  sweep = 0.045,
  rise = 0.03,
  clipDrop = 0.05,
  padColor = null,
  hideLevers = false,
}: BarsProps) {
  const half = width / 2;
  if (mode === 'clipon') {
    const th = deg(rakeDeg);
    const dirBack: Vec3 = [-Math.sin(th) * 0.5, -Math.cos(th) * 0.5, 0];
    return (
      <group>
        {[-1, 1].map((side) => {
          const clampPos: Vec3 = [x + Math.sin(th) * 0.03, y - 0.01, side * legOffset];
          const inner: Vec3 = [clampPos[0], clampPos[1], clampPos[2]];
          const outer: Vec3 = [clampPos[0] - 0.075, clampPos[1] - 0.03 - clipDrop, clampPos[2] + side * 0.19];
          const dir = new THREE.Vector3(outer[0] - inner[0], outer[1] - inner[1], outer[2] - inner[2]);
          const len = dir.length();
          dir.normalize();
          const gripStart: Vec3 = [outer[0] - dir.x * 0.02, outer[1] - dir.y * 0.02, outer[2] - dir.z * 0.02];
          const gripEnd: Vec3 = [gripStart[0] + dir.x * 0.115, gripStart[1] + dir.y * 0.115, gripStart[2] + dir.z * 0.115];
          // tube from clamp ring to grip start; if width is larger than default, extend
          const tubeEnd: Vec3 = [
            inner[0] + dir.x * Math.max(0.16, half - 0.085),
            inner[1] + dir.y * Math.max(0.16, half - 0.085) - 0.005,
            inner[2] + dir.z * Math.max(0.16, half - 0.085),
          ];
          const gs: Vec3 = [tubeEnd[0], tubeEnd[1], tubeEnd[2]];
          const ge: Vec3 = [gs[0] + dir.x * 0.118, gs[1] + dir.y * 0.118, gs[2] + dir.z * 0.118];
          return (
            <group key={side}>
              {/* clamp collar around fork tube */}
              <Cyl radius={0.031} height={0.032} pos={clampPos} rot={[0, 0, th]} radial={18} mat={MAT.aluDark} />
              <Rod a={inner} b={tubeEnd} r={0.0115} mat={mat} radial={12} />
              <Rod a={gs} b={ge} r={0.0165} mat={gripMat} radial={14} />
              <Cyl radius={0.018} height={0.008} pos={ge} radial={12} mat={MAT.aluDark} />
              {!hideLevers && (
                <>
                  <Rod
                    a={[gs[0] + 0.02, gs[1] + 0.01, gs[2] - side * 0.012]}
                    b={[ge[0] + 0.075, ge[1] - 0.006, ge[2] + side * 0.02]}
                    r={0.0055}
                    mat={leverMat}
                    radial={8}
                  />
                  <RB size={[0.035, 0.03, 0.028]} pos={[gs[0] + 0.005, gs[1] + 0.01, gs[2] - side * 0.028]} radius={0.006} mat={MAT.aluDark} />
                </>
              )}
              {/* switch housing */}
              <RB size={[0.038, 0.03, 0.03]} pos={[gs[0] - dir.x * 0.02, gs[1] - dir.y * 0.02, gs[2] - dir.z * 0.02]} radius={0.008} mat={MAT.plasticBlack} />
            </group>
          );
        })}
      </group>
    );
  }

  // wide / mx bar: rises from the clamps, sweeps back to the grips
  const topY = y + rise;
  const path: Vec3[] = [
    [x - sweep, topY + 0.008, -half],
    [x - sweep * 0.7, topY + 0.006, -half * 0.62],
    [x - sweep * 0.2, topY, -half * 0.28],
    [x, topY, 0],
    [x - sweep * 0.2, topY, half * 0.28],
    [x - sweep * 0.7, topY + 0.006, half * 0.62],
    [x - sweep, topY + 0.008, half],
  ];
  return (
    <group>
      {/* clamps + risers */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Cyl radius={0.017} height={0.05} pos={[x, y + rise * 0.35, s * 0.035]} radial={14} mat={MAT.aluDark} />
          <RB size={[0.05, 0.026, 0.032]} pos={[x, topY, s * 0.035]} radius={0.008} mat={MAT.aluDark} />
          <Cyl radius={0.005} height={0.032} pos={[x, topY + 0.02, s * 0.035]} radial={6} mat={MAT.steel} />
        </group>
      ))}
      <Tube points={path} radius={mode === 'mx' ? 0.0125 : 0.0115} mat={mat} segments={40} radial={12} />
      {mode === 'mx' && <Rod a={[x - sweep * 0.45, topY + 0.004, -half * 0.44]} b={[x - sweep * 0.45, topY + 0.004, half * 0.44]} r={0.011} mat={mat} radial={10} />}
      {mode === 'mx' && padColor && (
        <RB size={[0.05, 0.04, 0.24]} pos={[x - sweep * 0.1, topY + 0.022, 0]} radius={0.012} mat={MAT.seatBlack} />
      )}
      {[-1, 1].map((s) => {
        const gz = s * (half - 0.065);
        const gx = x - sweep - 0.004;
        const gy = topY + 0.008;
        return (
          <group key={s}>
            {/* grip */}
            <Rod a={[gx, gy, gz - s * 0.065]} b={[gx, gy, gz + s * 0.065]} r={0.017} mat={gripMat} radial={14} />
            <Cyl radius={0.019} height={0.01} pos={[gx, gy, s * (half - 0.004)]} rot={[Math.PI / 2, 0, 0]} radial={12} mat={MAT.aluDark} />
            {/* switch housing + lever */}
            <RB size={[0.042, 0.034, 0.034]} pos={[gx + 0.004, gy + 0.002, s * (half - 0.14)]} radius={0.008} mat={MAT.plasticBlack} />
            {!hideLevers && (
              <>
                <Rod
                  a={[gx + 0.03, gy + 0.008, s * (half - 0.16)]}
                  b={[gx + 0.085, gy - 0.004, s * (half - 0.095)]}
                  r={0.0058}
                  mat={leverMat}
                  radial={8}
                />
                <RB size={[0.03, 0.028, 0.03]} pos={[gx + 0.028, gy + 0.008, s * (half - 0.17)]} radius={0.006} mat={MAT.aluDark} />
              </>
            )}
          </group>
        );
      })}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Footpegs                                                            */
/* ------------------------------------------------------------------ */

export function Footpegs({
  x,
  y,
  z = 0.14,
  mx = false,
  bracketMat = MAT.aluDark,
  pegMat = MAT.steelDark,
  passenger,
}: {
  x: number;
  y: number;
  z?: number;
  mx?: boolean;
  bracketMat?: Mat;
  pegMat?: Mat;
  passenger?: { x: number; y: number } | null;
}) {
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <RB size={[0.075, 0.11, 0.012]} pos={[x, y + 0.025, s * (z - 0.035)]} radius={0.01} mat={bracketMat} />
          {mx ? (
            <RB size={[0.085, 0.022, 0.09]} pos={[x - 0.015, y, s * (z + 0.035)]} radius={0.006} mat={pegMat} />
          ) : (
            <>
              <Rod a={[x, y, s * (z - 0.03)]} b={[x, y, s * (z + 0.095)]} r={0.014} mat={MAT.rubber} radial={12} />
              <Cyl radius={0.016} height={0.012} pos={[x, y, s * (z + 0.095)]} rot={[Math.PI / 2, 0, 0]} radial={12} mat={pegMat} />
            </>
          )}
          {/* heel guard */}
          <RB size={[0.006, 0.07, 0.09]} pos={[x - 0.04, y + 0.07, s * (z - 0.02)]} radius={0.002} mat={MAT.alu} />
        </group>
      ))}
      {passenger && (
        <>
          {[-1, 1].map((s) => (
            <group key={`p${s}`}>
              <Rod a={[passenger.x, passenger.y + 0.03, s * (z - 0.06)]} b={[passenger.x - 0.06, passenger.y, s * (z - 0.02)]} r={0.008} mat={bracketMat} radial={8} />
              <Rod a={[passenger.x - 0.07, passenger.y, s * (z - 0.04)]} b={[passenger.x - 0.07, passenger.y, s * (z + 0.03)]} r={0.012} mat={MAT.rubberSoft} radial={10} />
            </group>
          ))}
        </>
      )}
      {/* shift lever (left) + brake pedal (right) */}
      <Rod a={[x + 0.04, y + 0.012, -z + 0.03]} b={[x + 0.15, y + 0.035, -z + 0.075]} r={0.006} mat={MAT.aluDark} radial={8} />
      <Cyl radius={0.011} height={0.055} pos={[x + 0.155, y + 0.036, -z + 0.088]} rot={[0, 0, 0]} radial={10} mat={MAT.rubber} />
      <Rod a={[x + 0.04, y + 0.012, z - 0.03]} b={[x + 0.14, y + 0.04, z - 0.07]} r={0.007} mat={MAT.aluDark} radial={8} />
      <RB size={[0.055, 0.018, 0.045]} pos={[x + 0.165, y + 0.045, z - 0.06]} radius={0.006} mat={MAT.aluDark} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Universal small details                                             */
/* ------------------------------------------------------------------ */

/** Small cylinder hose between two points. */
export function Hose({ a, b, r = 0.009, mat = MAT.hose }: { a: Vec3; b: Vec3; r?: number; mat?: Mat }) {
  return <Rod a={a} b={b} r={r} mat={mat} radial={8} />;
}

/** Indicator lamp: stem + amber lens. */
export function Indicator({
  pos,
  dir = [0, 0, 1],
  stem = 0.045,
  lensMat = MAT.lensAmber,
  baseMat = MAT.plasticBlack,
  size = 0.022,
}: {
  pos: Vec3;
  dir?: Vec3;
  stem?: number;
  lensMat?: Mat;
  baseMat?: Mat;
  size?: number;
}) {
  const end: Vec3 = [pos[0] + dir[0] * stem, pos[1] + dir[1] * stem, pos[2] + dir[2] * stem];
  return (
    <group>
      <Rod a={pos} b={end} r={0.006} mat={baseMat} radial={8} />
      <RB size={[size, size * 0.9, size * 1.3]} pos={end} radius={size * 0.3} mat={baseMat} />
      <RB size={[size * 0.86, size * 0.78, size * 0.5]} pos={[end[0] + dir[0] * size * 0.45, end[1], end[2] + dir[2] * size * 0.45]} radius={size * 0.22} mat={lensMat} />
    </group>
  );
}

/** Exported material shortcut for custom parts. */
export const CHROME = MAT.chrome;
export const TITANIUM = metal('#c6bfb3', 0.28);
