import { useMemo } from 'react';
import * as THREE from 'three';
import type { KitEntry, KitProps, Livery } from './types';
import { liveryFor } from './types';
import { MAT, anodized, glass, metal, paint, plastic } from './materials';
import { BadgeDecal, Cyl, Extrude, PickGroup, RB, Ring, Rod, Spring, TextDecal, Tube, polygon, smoothShape } from './primitives';
import { GraphicDecal, drawSkewText, useCanvasTexture, type DrawFn } from './graphics';
import { Bars, ChainDrive, Footpegs, FrontFork, Indicator, Monoshock, Swingarm, forkPoint, forkTop } from './chassis';
import { Sprocket, Tyre, Wheel, rimRadius, tyreRadius, type BrakeSpec, type TyreKind } from './wheels';

/* ------------------------------------------------------------------ */
/* GSX250R – Suzuki, 248 cm³ Parallel-Twin, Sport-Tourer (Vollverkleidung) */
/* ------------------------------------------------------------------ */

const RAKE = 25.2;
const FORK_LEN = 0.72;
const FRONT_X = 0.715;
const REAR_X = -0.715;
const FRONT_R = tyreRadius(17, 110, 80); // 110/80-17
const REAR_R = tyreRadius(17, 140, 70); // 140/70-17
const FRONT_RIM = rimRadius(17);
const REAR_RIM = rimRadius(17);
const FRONT_Y = FRONT_R;
const REAR_Y = REAR_R;
const PIVOT_X = -0.085;
const PIVOT_Y = 0.43;

const FACTORY: Livery = { primary: '#135CBE', secondary: '#17191c', accent: '#c9ced3', decorated: false };

/* ------------------------------------------------------------------ */
/* Small geometry helpers                                              */
/* ------------------------------------------------------------------ */

/**
 * Curved mudguard with a crowned surface and rounded, tapered edges.
 * Angle convention: 0 = +X (front), PI/2 = top, PI = rear. `r` is the inner base radius at the edges.
 */
function Mudguard({
  cx,
  cy,
  z = 0,
  r,
  width,
  a0,
  a1,
  thickness = 0.011,
  crown = 0.012,
  mat,
}: {
  cx: number;
  cy: number;
  z?: number;
  r: number;
  width: number;
  a0: number;
  a1: number;
  thickness?: number;
  crown?: number;
  mat: THREE.Material;
}) {
  const geo = useMemo(() => {
    const segA = 28;
    const segW = 8;
    const half = width / 2;
    const pos: number[] = [];
    const idx: number[] = [];
    // layer 0 = outer skin, layer 1 = inner skin
    for (let layer = 0; layer < 2; layer++) {
      for (let i = 0; i <= segA; i++) {
        const th = a0 + ((a1 - a0) * i) / segA;
        for (let j = 0; j <= segW; j++) {
          const u = (j / segW) * 2 - 1;
          const arch = crown * (1 - u * u);
          const edge = 1 - Math.pow(Math.abs(u), 6);
          const t = thickness * (0.5 + 0.5 * edge);
          const rr = layer === 0 ? r + arch : r + arch - t;
          pos.push(cx + Math.cos(th) * rr, cy + Math.sin(th) * rr, z + u * half);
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
    // side edge strips
    for (let i = 0; i < segA; i++) {
      const a = i * row;
      const b = a + row;
      idx.push(a, layerSize + a, b, b, layerSize + a, layerSize + b);
      const e = i * row + segW;
      const f = e + row;
      idx.push(e, f, layerSize + e, f, layerSize + f, layerSize + e);
    }
    // front and rear end caps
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
  }, [cx, cy, z, r, width, a0, a1, thickness, crown]);
  return <mesh geometry={geo} material={mat} castShadow receiveShadow />;
}

/** Oval sport silencer, local +X runs from inlet to outlet. */
function Silencer({
  from,
  angle,
  length,
  radius = 0.054,
  bodyMat,
  capMat,
  outletMat = MAT.steelDark,
  shield = true,
  shieldMat = MAT.heatShield,
  twinOutlet = false,
}: {
  from: [number, number, number];
  angle: number;
  length: number;
  radius?: number;
  bodyMat: THREE.Material;
  capMat: THREE.Material;
  outletMat?: THREE.Material;
  shield?: boolean;
  shieldMat?: THREE.Material;
  twinOutlet?: boolean;
}) {
  return (
    <group position={from} rotation={[0, 0, angle]}>
      {/* inlet cone + clamp */}
      <Rod a={[-0.11, 0, 0]} b={[0.03, 0, 0]} r={0.023} r2={radius * 0.8} mat={bodyMat} radial={16} />
      <Cyl radius={radius * 0.86} height={0.022} pos={[0.015, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={20} mat={outletMat} />
      {/* oval body */}
      <mesh position={[length / 2 + 0.02, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1.1, 1, 0.8]} material={bodyMat} castShadow receiveShadow>
        <cylinderGeometry args={[radius * 1.03, radius, length, 30]} />
      </mesh>
      {/* end cap */}
      <mesh position={[length + 0.038, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1.13, 1, 0.84]} material={capMat} castShadow>
        <cylinderGeometry args={[radius * 0.99, radius * 1.06, 0.062, 30]} />
      </mesh>
      {/* end-cap rivets */}
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2 + 0.25;
        return (
          <Cyl
            key={`rv${i}`}
            radius={0.0032}
            height={0.006}
            pos={[length + 0.061, Math.cos(a) * radius * 0.88, Math.sin(a) * radius * 0.68]}
            rot={[0, 0, Math.PI / 2]}
            radial={6}
            mat={MAT.steelDark}
          />
        );
      })}
      {twinOutlet ? (
        <>
          {[-1, 1].map((s) => (
            <group key={s}>
              <Rod a={[length + 0.05, 0, s * radius * 0.36]} b={[length + 0.095, 0, s * radius * 0.36]} r={0.018} mat={outletMat} radial={14} />
              <Cyl radius={0.013} height={0.004} pos={[length + 0.097, 0, s * radius * 0.36]} rot={[0, 0, Math.PI / 2]} radial={14} mat={MAT.plasticBlack} />
            </group>
          ))}
        </>
      ) : (
        <>
          <Rod a={[length + 0.045, 0, 0]} b={[length + 0.074, 0, 0]} r={0.024} r2={0.026} mat={outletMat} radial={16} />
          <Cyl radius={0.019} height={0.004} pos={[length + 0.076, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={16} mat={MAT.plasticBlack} />
          {/* Innenrohr / Endsieb im Auslass */}
          <Cyl radius={0.014} height={0.006} pos={[length + 0.0785, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={16} mat={MAT.steelDark} />
          <Cyl radius={0.0095} height={0.007} pos={[length + 0.081, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={14} mat={MAT.plasticBlack} />
        </>
      )}
      {/* schmale dunkle Haltebänder */}
      {[0.26, 0.72].map((t) => (
        <mesh key={t} position={[0.02 + length * t, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={MAT.steelDark} castShadow>
          <torusGeometry args={[radius * 1.045, 0.0045, 8, 26]} />
        </mesh>
      ))}
      {shield && (
        <>
          {/* große schwarze Hitzeschutzabdeckung: Außenseite + Oberseite als zusammenhängende Hülle */}
          <RB size={[length * 0.76, radius * 1.86, 0.026]} pos={[0.02 + length * 0.47, radius * 0.10, radius * 0.84]} radius={0.012} mat={shieldMat} />
          <RB size={[length * 0.70, 0.016, radius * 1.56]} pos={[0.02 + length * 0.47, radius * 0.94, 0.0]} radius={0.007} mat={shieldMat} />
          <RB size={[length * 0.30, 0.016, radius * 0.92]} pos={[0.02 + length * 0.80, radius * 0.02, radius * 0.62]} radius={0.007} mat={shieldMat} />
          {[-0.16, 0.16].map((o) => (
            <Cyl key={o} radius={0.005} height={0.014} pos={[0.02 + length * 0.47 + o, 0.0, radius * 0.99]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steelDark} />
          ))}
          {/* Emblem-Platte + weitere Schrauben auf der Hitzeschutzabdeckung */}
          <RB size={[0.092, 0.030, 0.005]} pos={[0.02 + length * 0.30, radius * 0.10, radius * 0.84 + 0.015]} radius={0.002} mat={MAT.aluDark} />
          {[-0.032, 0.032].map((o) => (
            <Cyl key={`bb${o}`} radius={0.0032} height={0.007} pos={[0.02 + length * 0.30 + o, radius * 0.10, radius * 0.84 + 0.018]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steel} />
          ))}
          {[0.25, 0.40, 0.56, 0.70].map((t) => (
            <Cyl key={`sb${t}`} radius={0.0035} height={0.008} pos={[0.02 + length * t, radius + 0.009, 0]} radial={6} mat={MAT.steelDark} />
          ))}
        </>
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Miniature fasteners                                                 */
/* ------------------------------------------------------------------ */

function BoltRing({
  radius,
  count,
  y,
  z,
  x = 0,
  mat = MAT.steel,
  boltR = 0.006,
}: {
  radius: number;
  count: number;
  y: number;
  z: number;
  x?: number;
  mat?: THREE.Material;
  boltR?: number;
}) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const a = (i / count) * Math.PI * 2;
        return (
          <Cyl
            key={i}
            radius={boltR}
            height={0.01}
            pos={[x + Math.cos(a) * radius, y + Math.sin(a) * radius, z]}
            rot={[Math.PI / 2, 0, 0]}
            radial={6}
            mat={mat}
          />
        );
      })}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 248 cm³ parallel twin engine                                        */
/* ------------------------------------------------------------------ */

const ENGINE_BLOCK = metal('#22272c', 0.5, 0.65);
const ENGINE_CASE = metal('#70787f', 0.36, 0.95);
const ENGINE_CASE_DARK = metal('#2c3238', 0.42, 0.8);
const ENGINE_FIN = metal('#4a5259', 0.46, 0.9);
const HEADER_MAT = metal('#bdb5a9', 0.27, 1);
const CAT_MAT = metal('#9b9388', 0.36, 0.95);

function ParallelTwin({ z = 0 }: { z?: number }) {
  const fins = Array.from({ length: 7 });
  return (
    <group position={[0, 0, z]}>
      {/* upper/lower crankcase */}
      <RB size={[0.35, 0.17, 0.335]} pos={[0.045, 0.365, 0]} radius={0.035} smoothness={3} mat={ENGINE_BLOCK} />
      <RB size={[0.27, 0.09, 0.29]} pos={[0.02, 0.265, 0]} radius={0.025} smoothness={3} mat={ENGINE_CASE_DARK} />
      {/* oil pan + drain bolt */}
      <RB size={[0.19, 0.045, 0.2]} pos={[0.02, 0.21, 0]} radius={0.014} mat={ENGINE_BLOCK} />
      <Cyl radius={0.012} height={0.018} pos={[0.02, 0.185, 0]} radial={6} mat={MAT.steel} />
      {/* cylinder banks (parallel twin, staggered across Z) */}
      {[-1, 1].map((side) => (
        <group key={side} position={[0.105, 0.43, side * 0.078]} rotation={[0, 0, -0.2]}>
          <RB size={[0.155, 0.16, 0.125]} pos={[0, 0.09, 0]} radius={0.014} mat={ENGINE_BLOCK} />
          {fins.map((_, i) => (
            <RB key={i} size={[0.178, 0.0065, 0.147]} pos={[0.002, 0.026 + i * 0.021, 0]} radius={0.0025} mat={ENGINE_FIN} />
          ))}
          {/* cylinder head + cam cover */}
          <RB size={[0.165, 0.055, 0.135]} pos={[0.004, 0.195, 0]} radius={0.012} mat={ENGINE_CASE_DARK} />
          <RB size={[0.172, 0.04, 0.14]} pos={[0.006, 0.24, 0]} radius={0.014} mat={ENGINE_CASE} />
          {/* cam cover bolts */}
          {[-0.06, 0, 0.06].map((bz) => (
            <Cyl key={bz} radius={0.006} height={0.014} pos={[0.006, 0.262, bz]} radial={6} mat={MAT.steelDark} />
          ))}
          {/* spark plug cap */}
          <Cyl radius={0.011} height={0.045} pos={[0.0, 0.28, 0.04]} rot={[0, 0, -0.2]} radial={10} mat={MAT.plasticBlack} />
          {/* exhaust port flange */}
          <RB size={[0.03, 0.055, 0.07]} pos={[0.088, 0.195, 0]} radius={0.008} mat={ENGINE_CASE_DARK} />
        </group>
      ))}
      {/* throttle bodies + airbox */}
      <RB size={[0.09, 0.075, 0.21]} pos={[0.035, 0.615, 0]} radius={0.018} mat={MAT.aluDark} />
      <RB size={[0.21, 0.105, 0.255]} pos={[-0.13, 0.63, 0]} radius={0.03} mat={MAT.plasticBlack} />
      {/* Einspritzleiste + Einspritzventile */}
      <Rod a={[0.075, 0.6, -0.075]} b={[0.075, 0.6, 0.075]} r={0.009} mat={MAT.alu} radial={10} />
      {[-1, 1].map((s) => (
        <group key={`inj${s}`}>
          <Cyl radius={0.011} height={0.042} pos={[0.094, 0.575, s * 0.05]} rot={[0, 0, 0.55]} radial={12} mat={MAT.plasticBlack} />
          <Cyl radius={0.013} height={0.014} pos={[0.078, 0.6, s * 0.05]} rot={[Math.PI / 2, 0, 0]} radial={10} mat={MAT.aluDark} />
        </group>
      ))}
      <Tube points={[[0.078, 0.6, 0.08], [0.1, 0.64, 0.11], [0.06, 0.69, 0.13], [0.0, 0.68, 0.15]]} radius={0.006} mat={MAT.rubberHose} segments={20} radial={6} />
      {/* Zündkabel von den Stick Coils unter den Tank */}
      {[-1, 1].map((s) => (
        <Tube
          key={`zc${s}`}
          points={[
            [0.16, 0.706, s === 1 ? 0.118 : -0.038],
            [0.1, 0.72, s * 0.15],
            [0.03, 0.678, s * 0.16],
            [-0.03, 0.66, s * 0.14],
          ]}
          radius={0.0045}
          mat={MAT.hose}
          segments={20}
          radial={6}
        />
      ))}
      {/* Kühlmittel-Ausgleichsbehälter + Überlaufschlauch */}
      <RB size={[0.055, 0.07, 0.045]} pos={[-0.055, 0.5, 0.15]} radius={0.014} mat={MAT.plasticWhite} />
      <Cyl radius={0.014} height={0.014} pos={[-0.055, 0.542, 0.15]} radial={12} mat={MAT.plasticBlack} />
      <Tube points={[[-0.055, 0.542, 0.162], [-0.1, 0.5, 0.17], [-0.16, 0.42, 0.17], [-0.2, 0.3, 0.17]]} radius={0.005} mat={MAT.hose} segments={20} radial={6} />

      {/* clutch cover (right side, large) */}
      <Cyl radius={0.102} height={0.032} pos={[0.02, 0.345, 0.172]} rot={[Math.PI / 2, 0, 0]} radial={36} mat={ENGINE_CASE} />
      <Cyl radius={0.062} height={0.042} pos={[0.035, 0.34, 0.176]} rot={[Math.PI / 2, 0, 0]} radial={28} mat={ENGINE_CASE_DARK} />
      <BoltRing radius={0.088} count={9} y={0.345} z={0.19} x={0.02} boltR={0.0065} />
      <Cyl radius={0.018} height={0.02} pos={[0.035, 0.34, 0.2]} rot={[Math.PI / 2, 0, 0]} radial={12} mat={MAT.steel} />
      {/* oil filler cap */}
      <Cyl radius={0.018} height={0.02} pos={[-0.03, 0.39, 0.19]} rot={[Math.PI / 2, 0, 0]} radial={12} mat={MAT.plasticBlack} />
      {/* stator cover (left side) */}
      <Cyl radius={0.084} height={0.028} pos={[0.05, 0.355, -0.172]} rot={[Math.PI / 2, 0, 0]} radial={32} mat={ENGINE_CASE_DARK} />
      <Cyl radius={0.05} height={0.038} pos={[0.055, 0.35, -0.176]} rot={[Math.PI / 2, 0, 0]} radial={24} mat={ENGINE_CASE} />
      <BoltRing radius={0.07} count={8} y={0.355} z={-0.19} x={0.05} boltR={0.006} />
      {/* water pump + hoses */}
      <Cyl radius={0.044} height={0.032} pos={[0.175, 0.30, 0.165]} rot={[Math.PI / 2, 0, 0]} radial={22} mat={ENGINE_CASE} />
      <BoltRing radius={0.033} count={5} y={0.30} z={0.183} x={0.175} boltR={0.005} />
      {/* Schlauchklemme am Wasserpumpenstutzen */}
      <Cyl radius={0.018} height={0.012} pos={[0.205, 0.3, 0.166]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.steelDark} />
      {/* starter motor + sprocket cover */}
      <RB size={[0.07, 0.12, 0.04]} pos={[0.115, 0.355, -0.115]} radius={0.012} mat={MAT.plasticDark} />
      <Cyl radius={0.033} height={0.1} pos={[0.0, 0.275, 0.06]} rot={[Math.PI / 2, 0, 0]} radial={16} mat={ENGINE_CASE_DARK} />
      {/* oil filter */}
      <Cyl radius={0.034} height={0.055} pos={[0.2, 0.26, 0.0]} rot={[0, 0, Math.PI / 2]} radial={18} mat={MAT.plasticBlack} />
      {/* coolant hoses */}
      <Tube points={[[0.205, 0.59, 0.055], [0.26, 0.62, 0.05], [0.31, 0.63, 0.035], [0.335, 0.60, 0.02]]} radius={0.012} mat={MAT.rubberHose} segments={24} radial={8} />
      <Tube points={[[0.2, 0.3, 0.166], [0.25, 0.31, 0.14], [0.3, 0.35, 0.11], [0.33, 0.385, 0.08]]} radius={0.011} mat={MAT.rubberHose} segments={24} radial={8} />
      <Tube points={[[0.17, 0.31, 0.165], [0.13, 0.25, 0.14], [0.08, 0.2, 0.1]]} radius={0.009} mat={MAT.rubberHose} segments={18} radial={8} />
      {/* gear position sensor wires / clutch cable */}
      <Tube points={[[0.1, 0.46, 0.12], [0.16, 0.5, 0.12], [0.22, 0.56, 0.1], [0.27, 0.64, 0.07]]} radius={0.004} mat={MAT.hose} segments={20} radial={6} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Radiator with fan + guard                                           */
/* ------------------------------------------------------------------ */

function Radiator({ topHose = 0.09, hideHorn = false }: { topHose?: number; hideHorn?: boolean }) {
  return (
    <group position={[0.335, 0.49, 0]} rotation={[0, 0, 0.08]}>
      {/* core */}
      <RB size={[0.042, 0.29, 0.30]} pos={[0, 0, 0]} radius={0.008} mat={MAT.aluDark} />
      {/* fins on front face */}
      {Array.from({ length: 13 }).map((_, i) => (
        <RB key={i} size={[0.008, 0.265, 0.006]} pos={[0.026, 0, -0.132 + i * 0.022]} radius={0.002} mat={MAT.steelDark} />
      ))}
      {/* Schutzgitter vor dem Kühler + Lüfterkabel */}
      {Array.from({ length: 8 }).map((_, i) => (
        <RB key={`g${i}`} size={[0.008, 0.006, 0.24]} pos={[0.033, -0.105 + i * 0.03, 0]} radius={0.002} mat={MAT.steelDark} />
      ))}
      <Tube points={[[-0.045, -0.055, 0.085], [-0.075, -0.085, 0.11], [-0.055, -0.15, 0.12]]} radius={0.004} mat={MAT.hose} segments={12} radial={6} />
      {/* side tanks */}
      {[-1, 1].map((s) => (
        <RB key={s} size={[0.058, 0.305, 0.03]} pos={[0.002, 0, s * 0.16]} radius={0.012} mat={MAT.plasticBlack} />
      ))}
      {/* top/bottom tanks */}
      <RB size={[0.06, 0.03, 0.31]} pos={[0.002, 0.155, 0]} radius={0.01} mat={MAT.aluDark} />
      <RB size={[0.06, 0.028, 0.31]} pos={[0.002, -0.155, 0]} radius={0.01} mat={MAT.aluDark} />
      {/* filler cap */}
      <Cyl radius={0.02} height={0.018} pos={[0.004, 0.172, 0.11]} radial={14} mat={MAT.steel} />
      {/* fan (behind core) */}
      <group position={[-0.045, -0.01, 0.02]}>
        <Cyl radius={0.078} height={0.014} rot={[0, 0, Math.PI / 2]} radial={28} mat={MAT.plasticBlack} />
        <Cyl radius={0.022} height={0.03} rot={[0, 0, Math.PI / 2]} radial={14} mat={MAT.plasticDark} />
        {Array.from({ length: 6 }).map((_, i) => (
          <RB key={i} size={[0.006, 0.062, 0.026]} pos={[-0.018, Math.sin((i / 6) * Math.PI * 2) * 0.042, Math.cos((i / 6) * Math.PI * 2) * 0.042]} rot={[-(i / 6) * Math.PI * 2, 0, 0]} radius={0.004} mat={MAT.plasticDark} />
        ))}
        {[-0.08, 0.08].map((oz) => (
          <Rod key={oz} a={[-0.02, 0.085, oz]} b={[0.01, 0.085, oz]} r={0.005} mat={MAT.steelDark} />
        ))}
      </group>
      {/* guard brackets to frame */}
      <Rod a={[0.03, 0.15, 0.145]} b={[0.09, topHose, 0.1]} r={0.006} mat={MAT.steelDark} />
      <Rod a={[0.03, -0.15, 0.145]} b={[0.09, -0.11, 0.1]} r={0.006} mat={MAT.steelDark} />
      {/* horn (bei Vollverkleidung dahinter versteckt) */}
      {!hideHorn && (
        <>
          <Cyl radius={0.028} height={0.03} pos={[-0.02, 0.05, 0.175]} rot={[Math.PI / 2, 0, 0]} radial={18} mat={MAT.plasticBlack} />
          <Cyl radius={0.02} height={0.006} pos={[-0.02, 0.05, 0.192]} rot={[Math.PI / 2, 0, 0]} radial={18} mat={MAT.steelDark} />
        </>
      )}
    </group>
  );
}

type P3 = [number, number, number];

/* ------------------------------------------------------------------ */
/* Lofted body shells (superellipse sections along X)                  */
/* ------------------------------------------------------------------ */

interface LoftSection {
  x: number;
  yc: number;
  h: number;
  w: number;
  n?: number;
}

function Loft({ sections, mat, seg = 14 }: { sections: LoftSection[]; mat: THREE.Material; seg?: number }) {
  const key = JSON.stringify(sections);
  const geo = useMemo(() => {
    const rows = sections.length;
    const cols = seg * 2;
    const pos: number[] = [];
    const idx: number[] = [];
    sections.forEach((s) => {
      const n = s.n ?? 3;
      for (let j = 0; j < cols; j++) {
        const t = (j / cols) * Math.PI * 2;
        const c = Math.cos(t);
        const sn = Math.sin(t);
        const z = s.w * Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
        const y = s.yc + s.h * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / n);
        pos.push(s.x, y, z);
      }
    });
    for (let i = 0; i < rows - 1; i++) {
      for (let j = 0; j < cols; j++) {
        const a = i * cols + j;
        const b = i * cols + ((j + 1) % cols);
        const c = a + cols;
        const d = b + cols;
        idx.push(a, c, b, b, c, d);
      }
    }
    const last = (rows - 1) * cols;
    for (let j = 1; j < cols - 1; j++) {
      idx.push(0, j, j + 1);
      idx.push(last, last + j + 1, last + j);
    }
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
/* Static profile shapes (side view XY, extruded across Z later)       */
/* ------------------------------------------------------------------ */

/** Große blaue Hauptverkleidung: bedeckt die Motorseite fast vollständig (Nase bis Rahmen, Tank bis Bauch). */
const SIDE_BLUE = polygon([
  [0.734, 0.790],
  [0.748, 0.808],
  [0.732, 0.830],
  [0.692, 0.846],
  [0.612, 0.838],
  [0.520, 0.814],
  [0.430, 0.786],
  [0.340, 0.750],
  [0.255, 0.714],
  [0.175, 0.676],
  [0.110, 0.630],
  [0.062, 0.574],
  [0.040, 0.520],
  [0.075, 0.474],
  [0.135, 0.436],
  [0.215, 0.398],
  [0.305, 0.364],
  [0.390, 0.340],
  [0.445, 0.330],
  [0.505, 0.410],
  [0.575, 0.520],
  [0.650, 0.615],
  [0.692, 0.664],
  [0.722, 0.698],
  [0.740, 0.742],
]);

/** Schwarze Bauchwanne / Motorraumabdeckung mit Platz für den großen SUZUKI-Schriftzug. */
const BELLY_SIDE = polygon([
  [-0.060, 0.470],
  [0.020, 0.455],
  [0.075, 0.484],
  [0.135, 0.446],
  [0.215, 0.408],
  [0.305, 0.378],
  [0.390, 0.350],
  [0.448, 0.338],
  [0.470, 0.300],
  [0.445, 0.248],
  [0.392, 0.206],
  [0.320, 0.176],
  [0.230, 0.158],
  [0.140, 0.168],
  [0.050, 0.212],
  [-0.030, 0.284],
  [-0.070, 0.360],
  [-0.078, 0.430],
]);

/** Schwarzes Mittelband der Verkleidung (Trägerin des S-Emblems): spitzer Heckausläufer,
 *  oben schmal unter der blauen Oberkante, vorn Keil bis knapp unter die Nose. */
const BLACK_TOP = polygon([
  [0.166, 0.666],
  [0.210, 0.688],
  [0.262, 0.714],
  [0.300, 0.724],
  [0.360, 0.742],
  [0.430, 0.770],
  [0.480, 0.786],
  [0.472, 0.734],
  [0.444, 0.684],
  [0.400, 0.648],
  [0.360, 0.648],
  [0.330, 0.640],
  [0.290, 0.630],
  [0.240, 0.626],
  [0.195, 0.628],
  [0.170, 0.640],
]);

/** Silbernes Hauptband auf der Flanke: geschwungener Pfeil/Band vom Heck der Verkleidung
 *  mit Scheitelpunkt unter dem S-Emblem und spitzem Ende vorn (wie am Foto). */
const SILVER_UPPER = polygon([
  [0.125, 0.616],
  [0.158, 0.612],
  [0.200, 0.600],
  [0.240, 0.587],
  [0.282, 0.579],
  [0.318, 0.582],
  [0.348, 0.586],
  [0.380, 0.589],
  [0.420, 0.593],
  [0.462, 0.599],
  [0.516, 0.607],
  [0.464, 0.619],
  [0.422, 0.633],
  [0.382, 0.643],
  [0.350, 0.642],
  [0.318, 0.636],
  [0.282, 0.626],
  [0.240, 0.622],
  [0.204, 0.622],
  [0.168, 0.625],
]);

/** Silberner Keil unten vorn an der Verkleidung (über der schwarzen Bauchwanne). */
const SILVER_LOWER = polygon([
  [0.238, 0.474],
  [0.300, 0.462],
  [0.345, 0.454],
  [0.392, 0.432],
  [0.386, 0.390],
  [0.352, 0.360],
  [0.300, 0.392],
  [0.256, 0.436],
]);

/* Factory-style canvas decals (transparent 2D canvases, see ./graphics) */
const INK = '#f3f6f8';

/** Schwarzes Keilfeld mit großem weißem GSX-Schriftzug und rotem 250R (vorn oben auf der Verkleidung).
 *  Das Feld ist Teil des Decals; es liegt auf der blauen Flanke vor dem silbernen Band. */
const drawGsxBadge: DrawFn = (ctx, w, h) => {
  ctx.fillStyle = '#0c0f13';
  ctx.beginPath();
  ctx.moveTo(w * 0.015, h * 0.30);
  ctx.lineTo(w * 0.60, h * 0.055);
  ctx.lineTo(w * 0.975, h * 0.13);
  ctx.lineTo(w * 1.0, h * 0.80);
  ctx.lineTo(w * 0.90, h * 0.94);
  ctx.lineTo(w * 0.34, h * 0.90);
  ctx.lineTo(w * 0.10, h * 0.66);
  ctx.closePath();
  ctx.fill();
  // silberner Pfeil links vor dem Schriftzug
  ctx.fillStyle = '#dfe5ea';
  ctx.beginPath();
  ctx.moveTo(w * 0.075, h * 0.44);
  ctx.lineTo(w * 0.235, h * 0.33);
  ctx.lineTo(w * 0.27, h * 0.42);
  ctx.lineTo(w * 0.12, h * 0.55);
  ctx.closePath();
  ctx.fill();
  // großer weißer GSX-Schriftzug + rotes 250R darunter, fallen nach vorn ab
  drawSkewText(ctx, 'GSX', w * 0.60, h * 0.38, h * 0.47, INK, { skew: 0.22, italic: true, weight: 900, spacing: 2 });
  drawSkewText(ctx, '250R', w * 0.645, h * 0.74, h * 0.30, '#e3272c', { skew: 0.22, italic: true, weight: 900, spacing: 1 });
};

/** Tank-Grafik: hellblaues Keilschwungfeld auf der oberen vorderen Tankflanke mit dunklem
 *  SUZUKI-Schriftzug, der dem Schulterverlauf nach vorn folgt (wie am Serienmotorrad). */
const drawTankSuzuki: DrawFn = (ctx, w, h) => {
  // Großer weißer, leicht schräger SUZUKI-Schriftzug auf der oberen vorderen Tankflanke (wie am Foto).
  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  ctx.rotate(-0.10);
  drawSkewText(ctx, 'SUZUKI', 0, 0, h * 0.52, '#f3f6f8', { skew: 0.2, italic: true, weight: 900, spacing: 4 });
  ctx.restore();
};

/** Variante für Sonderdekore: gleicher weißer SUZUKI-Schriftzug auf der Tankflanke. */
const drawTankSuzukiDecor: DrawFn = (ctx, w, h) => {
  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  ctx.rotate(-0.10);
  drawSkewText(ctx, 'SUZUKI', 0, 0, h * 0.52, '#ffffff', { skew: 0.2, italic: true, weight: 900, spacing: 4 });
  ctx.restore();
};

/** Großer weißer, stark geneigter SUZUKI-Schriftzug für die schwarze Bauchwanne. */
const drawBellySuzuki: DrawFn = (ctx, w, h) => {
  ctx.font = 'italic 900 100px "Arial Black", Impact, "Helvetica Neue", sans-serif';
  const m = ctx.measureText('SUZUKI').width || 1;
  const px = Math.min(h * 0.82, (w * 0.92 * 100) / m);
  drawSkewText(ctx, 'SUZUKI', w / 2, h * 0.52, px, INK, { skew: 0.24, italic: true, weight: 900 });
};

/** Short clear windscreen outline in local (width, height) coordinates. */
/* Hohes, klares Windschild wie am Serienfoto: schmaler Sockel, stark nach hinten geneigt. */
const SCREEN_LOCAL = smoothShape([
  [-0.112, 0],
  [0.112, 0],
  [0.118, 0.060],
  [0.112, 0.140],
  [0.094, 0.215],
  [0.064, 0.276],
  [0, 0.318],
  [-0.064, 0.276],
  [-0.094, 0.215],
  [-0.112, 0.140],
  [-0.118, 0.060],
]);

/* Body section tables */
const TANK_SECTIONS: LoftSection[] = [
  { x: -0.170, w: 0.076, yc: 0.798, h: 0.036, n: 2.6 },
  { x: -0.130, w: 0.108, yc: 0.806, h: 0.060, n: 2.8 },
  { x: -0.060, w: 0.140, yc: 0.818, h: 0.100, n: 3.0 },
  { x: 0.040, w: 0.156, yc: 0.828, h: 0.138, n: 3.1 },
  { x: 0.140, w: 0.160, yc: 0.830, h: 0.155, n: 3.1 },
  { x: 0.240, w: 0.152, yc: 0.824, h: 0.140, n: 3.1 },
  { x: 0.330, w: 0.130, yc: 0.815, h: 0.105, n: 3.0 },
  { x: 0.410, w: 0.100, yc: 0.806, h: 0.064, n: 2.8 },
  { x: 0.455, w: 0.066, yc: 0.806, h: 0.032, n: 2.6 },
];

/* Schmale, keilfoermige Nase: der Dachverlauf faellt zur kompakten, steilen Frontfläche ab
   (Front bei x≈0.82 wie am Foto). Der Scheinwerfer sitzt bündig in dieser Front. */
const NOSE_SECTIONS: LoftSection[] = [
  { x: 0.340, w: 0.112, yc: 0.802, h: 0.098, n: 2.8 },
  { x: 0.430, w: 0.144, yc: 0.802, h: 0.102, n: 2.9 },
  { x: 0.540, w: 0.152, yc: 0.802, h: 0.102, n: 3.0 },
  { x: 0.640, w: 0.146, yc: 0.800, h: 0.100, n: 3.0 },
  { x: 0.720, w: 0.134, yc: 0.796, h: 0.094, n: 3.0 },
  { x: 0.775, w: 0.118, yc: 0.788, h: 0.084, n: 2.9 },
  { x: 0.800, w: 0.104, yc: 0.774, h: 0.070, n: 2.7 },
  { x: 0.814, w: 0.088, yc: 0.752, h: 0.052, n: 2.5 },
  { x: 0.820, w: 0.070, yc: 0.734, h: 0.036, n: 2.3 },
];

const BELLY_PAN_SECTIONS: LoftSection[] = [
  { x: -0.060, w: 0.096, yc: 0.336, h: 0.128, n: 3.0 },
  { x: 0.060, w: 0.134, yc: 0.304, h: 0.126, n: 3.4 },
  { x: 0.180, w: 0.142, yc: 0.268, h: 0.094, n: 3.4 },
  { x: 0.300, w: 0.132, yc: 0.245, h: 0.070, n: 3.4 },
  { x: 0.400, w: 0.108, yc: 0.243, h: 0.056, n: 3.2 },
  { x: 0.462, w: 0.070, yc: 0.268, h: 0.044, n: 3.0 },
];

/* Heckkörper: reicht jetzt vom Heckabschluss (x≈-0.89, höher und spitzer als zuvor) bis unter
   die Sitzbank (x≈0.05). Die blaue Sitzbank-Unterblende ist damit Teil des Hecks statt einer
   separaten, seitlich abstehenden Platte. */
const TAIL_SECTIONS: LoftSection[] = [
  { x: 0.050, w: 0.086, yc: 0.698, h: 0.060, n: 2.8 },
  { x: -0.020, w: 0.104, yc: 0.697, h: 0.086, n: 3.1 },
  { x: -0.120, w: 0.110, yc: 0.690, h: 0.086, n: 3.2 },
  { x: -0.240, w: 0.112, yc: 0.692, h: 0.084, n: 3.2 },
  { x: -0.400, w: 0.104, yc: 0.703, h: 0.078, n: 3.1 },
  { x: -0.470, w: 0.092, yc: 0.748, h: 0.042, n: 2.8 },
  { x: -0.510, w: 0.106, yc: 0.842, h: 0.056, n: 3.0 },
  { x: -0.590, w: 0.104, yc: 0.894, h: 0.068, n: 3.0 },
  { x: -0.675, w: 0.092, yc: 0.932, h: 0.056, n: 3.0 },
  { x: -0.750, w: 0.080, yc: 0.960, h: 0.040, n: 2.8 },
  { x: -0.810, w: 0.060, yc: 0.986, h: 0.024, n: 2.6 },
  { x: -0.855, w: 0.042, yc: 1.000, h: 0.018, n: 2.4 },
  { x: -0.888, w: 0.024, yc: 1.004, h: 0.011, n: 2.1 },
];

const TAIL_UNDER_SECTIONS: LoftSection[] = [
  { x: -0.400, w: 0.088, yc: 0.748, h: 0.020, n: 2.8 },
  { x: -0.505, w: 0.084, yc: 0.786, h: 0.024, n: 2.8 },
  { x: -0.610, w: 0.070, yc: 0.836, h: 0.028, n: 2.6 },
  { x: -0.720, w: 0.050, yc: 0.900, h: 0.024, n: 2.4 },
  { x: -0.820, w: 0.028, yc: 0.958, h: 0.013, n: 2.2 },
  { x: -0.862, w: 0.012, yc: 0.976, h: 0.006, n: 2.0 },
];

const RIDER_SEAT_SECTIONS: LoftSection[] = [
  { x: -0.468, w: 0.066, yc: 0.788, h: 0.016, n: 2.6 },
  { x: -0.440, w: 0.092, yc: 0.786, h: 0.022, n: 2.8 },
  { x: -0.360, w: 0.116, yc: 0.776, h: 0.024, n: 3.0 },
  { x: -0.240, w: 0.126, yc: 0.768, h: 0.024, n: 3.0 },
  { x: -0.140, w: 0.116, yc: 0.776, h: 0.022, n: 2.8 },
  { x: -0.082, w: 0.088, yc: 0.790, h: 0.016, n: 2.6 },
];

/* Soziussitz: flaches, dunkles Polster auf dem ansteigenden Heckbuckel (x≈-0.80 bis -0.52). */
const PASSENGER_SEAT_SECTIONS: LoftSection[] = [
  { x: -0.800, w: 0.036, yc: 1.008, h: 0.008, n: 2.4 },
  { x: -0.745, w: 0.064, yc: 0.998, h: 0.014, n: 2.8 },
  { x: -0.690, w: 0.082, yc: 0.996, h: 0.018, n: 3.0 },
  { x: -0.625, w: 0.092, yc: 0.970, h: 0.022, n: 3.0 },
  { x: -0.565, w: 0.094, yc: 0.932, h: 0.022, n: 3.0 },
  { x: -0.520, w: 0.086, yc: 0.900, h: 0.016, n: 2.8 },
];

const HEAD_LENS = glass('#e8f1f7', 0.32, 0.04);
/* Klares, leicht getöntes Windschild wie am Serienfoto. */
const SCREEN_MAT = glass('#b7c4cd', 0.40, 0.05);
const EU_BLUE = paint('#1d4f9e', { rough: 0.4 });

/**
 * Folien-Decals, die der Tankoberfläche folgen: Gitternetz über die Superellipsen-
 * Schnitte von TANK_SECTIONS, damit die Tankgrafik nicht in der Wölbung verschwindet
 * oder als flache Platte daneben schwebt.
 */
function TankDecal({
  id,
  px,
  x0,
  x1,
  y0,
  y1,
  side,
  draw,
}: {
  id: string;
  px: [number, number];
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  side: 1 | -1;
  draw: DrawFn;
}) {
  const nx = 28;
  const ny = 20;
  const geo = useMemo(() => {
    const sectionAt = (x: number) => {
      for (let i = 0; i < TANK_SECTIONS.length - 1; i++) {
        const a = TANK_SECTIONS[i];
        const b = TANK_SECTIONS[i + 1];
        if (x >= a.x && x <= b.x) {
          const t = (x - a.x) / (b.x - a.x);
          return {
            w: a.w + (b.w - a.w) * t,
            yc: a.yc + (b.yc - a.yc) * t,
            h: a.h + (b.h - a.h) * t,
            n: (a.n ?? 3) + ((b.n ?? 3) - (a.n ?? 3)) * t,
          };
        }
      }
      const s = x < TANK_SECTIONS[0].x ? TANK_SECTIONS[0] : TANK_SECTIONS[TANK_SECTIONS.length - 1];
      return { w: s.w, yc: s.yc, h: s.h, n: s.n ?? 3 };
    };
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    for (let j = 0; j <= ny; j++) {
      for (let i = 0; i <= nx; i++) {
        const u = i / nx;
        const v = j / ny;
        const x = x0 + (x1 - x0) * u;
        const s = sectionAt(x);
        // an der Tankoberseite begrenzen, damit keine Punkte über die Schulter hinauslaufen
        const topY = s.yc + s.h - 0.0015;
        const y = Math.min(y0 + (y1 - y0) * v, topY);
        const r = Math.min(0.999, Math.abs(y - s.yc) / s.h);
        const z = s.w * Math.pow(1 - Math.pow(r, s.n), 1 / s.n) + 0.0035;
        pos.push(x, y, side * z);
        uv.push(side === 1 ? u : 1 - u, v);
      }
    }
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const a = j * (nx + 1) + i;
        const b = a + 1;
        const c = a + nx + 1;
        const d = c + 1;
        if (side === 1) idx.push(a, b, c, b, d, c);
        else idx.push(a, c, b, b, c, d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [x0, x1, y0, y1, side]);
  const tex = useCanvasTexture(id, px[0], px[1], draw);
  return (
    <mesh geometry={geo} renderOrder={4}>
      <meshStandardMaterial
        map={tex}
        transparent
        roughness={0.34}
        metalness={0.2}
        envMapIntensity={1.05}
        depthWrite={false}
        polygonOffset
        polygonOffsetFactor={-4}
        polygonOffsetUnits={-4}
      />
    </mesh>
  );
}


function Gsx250r({ state, decor, selectedSlot, onSelectSlot }: KitProps) {
  const liv = liveryFor(META, decor);
  const primary = paint(liv.primary, { metal: liv.decorated ? 0.4 : 0.55, rough: 0.28 });
  const secondary = paint(liv.secondary, { metal: 0.35, rough: 0.34 });
  const accent = paint(liv.accent, { metal: 0.12, rough: 0.35 });
  const pattern = decor?.pattern ?? 'solid';

  /* ------------------------------ palette ----------------------------- */
  const decorated = liv.decorated;
  const hx = liv.primary.replace('#', '');
  const pr = parseInt(hx.slice(0, 2), 16) || 0;
  const pg = parseInt(hx.slice(2, 4), 16) || 0;
  const pb = parseInt(hx.slice(4, 6), 16) || 0;
  const isRed = pr > 110 && pr > pg * 1.6 && pr > pb * 1.6;
  const silverMat = decorated ? paint(liv.accent, { metal: 0.45, rough: 0.3 }) : paint('#c3c8cd', { metal: 0.55, rough: 0.3 });
  const bellyMat = MAT.plasticMatte;
  const rimStripeMat = metal(isRed ? '#c3252a' : '#2f7fe0', 0.34);
  const decalInk = '#f3f6f8';
  /* Sitzbank: mattes, tiefes Schwarz ohne hellen Sheen (sonst wirkt sie im Studiolicht grau) */
  const seatMat = plastic('#0b0c0e', 0.78);

  /* ------------------------------ states ------------------------------ */
  const fair = state.bodywork === 'stock';
  const bodyOn = state.bodywork !== 'removed';
  const showSeat = state.seat !== 'removed';
  const comfortSeat = state.seat === 'alt';
  const showFender = state.fender !== 'removed';
  const showWheels = state.wheels !== 'removed';
  const showTyre = state.tires !== 'removed';
  const showBrakes = state.brakes !== 'removed' && showWheels;
  const altWheels = state.wheels === 'alt';
  const tyreKind: TyreKind = state.tires === 'alt' ? 'semi' : 'street';
  const forkUpper = state.suspension === 'alt' ? MAT.gold : metal('#2e343a', 0.34);
  const springMat = state.suspension === 'alt' ? MAT.springYellow : MAT.springBlack;
  const clipDrop = state.handlebar === 'alt' ? 0.045 : 0.012;
  const useRoundLamp = state.lighting === 'alt' || !fair;
  const showMirrors = state.mirrors !== 'removed';
  const barEndMirrors = state.mirrors === 'alt' || !fair;
  const fenderMat = state.fender === 'alt' ? primary : plastic('#101317', 0.34);

  /* ------------------------------ wheels ------------------------------ */
  const rimMat = altWheels ? anodized('#c9a13b', 0.3) : anodized('#0e1114', 0.42);
  const spokeMat = altWheels ? metal('#d4d9dc', 0.26) : metal('#2e343a', 0.36);
  const machinedMat = altWheels ? MAT.aluPolished : metal('#4a5259', 0.34);
  const caliperMat = state.brakes === 'alt' ? MAT.caliperRed : MAT.caliperBlack;
  const frontBrake: BrakeSpec = {
    radius: state.brakes === 'alt' ? 0.152 : 0.145,
    wave: true,
    side: 'right',
    caliper: caliperMat,
    caliperAngle: 150,
  };
  const rearBrake: BrakeSpec = {
    radius: state.brakes === 'alt' ? 0.126 : 0.12,
    wave: true,
    side: 'right',
    caliper: caliperMat,
    caliperAngle: 128,
  };
  const wheelBase = {
    rimStyle: 'cast' as const,
    castDesign: 'sport10' as const,
    rimMat,
    spokeMat,
    machinedMat,
    hubMat: anodized('#15191d', 0.42),
  };
  const frontStyle = altWheels ? ({ ...wheelBase, rimStyle: 'spoke' as const } as const) : wheelBase;

  /* ------------------------------ drive ------------------------------- */
  const showDrive = state.drivetrain !== 'removed';
  const goldDrive = state.drivetrain === 'gold';
  const gear45 = state.drivetrain === 'gear45';
  const rearSprocketR = gear45 ? 0.102 : 0.092;
  const chainZ = -0.088;
  const frontSprocketX = 0.105;
  const frontSprocketY = 0.35;
  const frontSprocketR = 0.037;

  /* ------------------------------ fork axis --------------------------- */
  const barTop = forkTop(FRONT_X, FRONT_Y, RAKE, FORK_LEN);
  const clampTopP = forkPoint(FRONT_X, FRONT_Y, RAKE, FORK_LEN, 0.955);
  const clampLowP = forkPoint(FRONT_X, FRONT_Y, RAKE, FORK_LEN, 0.795);
  const lampX = fair ? 0.800 : 0.600;
  const lampY = fair ? 0.756 : 0.865;

  /* ------------------------------ exhaust ----------------------------- */
  const ex = state.exhaust;
  const showExhaust = ex !== 'removed';
  const silencerFrom: P3 = ex === 'stock' ? [-0.168, 0.202, 0.176] : [-0.265, 0.345, 0.180];
  const silencerAngle = ex === 'stock' ? Math.atan2(0.228, -0.578) : Math.atan2(0.16, -0.36);
  const silencerLength = ex === 'short' ? 0.27 : ex === 'race' ? 0.33 : 0.52;
  const silencerRadius = ex === 'stock' ? 0.068 : 0.046;
  const silencerBody = ex === 'short' ? MAT.titanium : ex === 'race' ? plastic('#14171b', 0.42) : metal('#a6acb1', 0.32);
  const silencerCap = ex === 'race' ? MAT.titanium : ex === 'stock' ? metal('#d2d7db', 0.22) : MAT.steelDark;
  const silencerShield = ex === 'stock';

  /* ------------------------------ lighting ---------------------------- */
  const roundLampAt = (x: number, y: number, rad: number) => (
    <group position={[x, y, 0]}>
      <Cyl radius={rad + 0.012} height={0.07} pos={[-0.045, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={26} mat={MAT.plasticBlack} />
      <Ring radius={rad} tube={0.009} pos={[0.005, 0, 0]} rot={[0, Math.PI / 2, 0]} mat={MAT.chrome} />
      <Cyl radius={rad - 0.006} height={0.022} pos={[0.004, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={28} mat={MAT.glassClear} />
      <Cyl radius={rad * 0.62} height={0.012} pos={[-0.012, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={24} mat={MAT.chrome} />
      <Cyl radius={rad * 0.36} height={0.016} pos={[0.0, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={20} mat={MAT.ledBright} />
    </group>
  );

  /* Scheinwerfer sitzt bündig und schmal in der steilen Nasenfront (kein vorstehender Kasten). */
  const twinLamp = (
    <group position={[0.808, 0.760, 0]} rotation={[0, 0, 0.22]} scale={[0.84, 0.72, 0.86]}>
      <group rotation={[0, Math.PI / 2, 0]}>
        {/* dunkler Grundrahmen des Scheinwerfers, bündig in die Nasenspitze integriert */}
        <Extrude
          shape={polygon([
            [-0.076, 0.050],
            [0.076, 0.050],
            [0.090, 0.014],
            [0.064, -0.038],
            [0.030, -0.060],
            [-0.030, -0.060],
            [-0.064, -0.038],
            [-0.090, 0.014],
          ])}
          depth={0.036}
          bevel={0.009}
          bevelSeg={3}
          mat={MAT.plasticBlack}
          pos={[0, 0, -0.012]}
        />
        {/* Klarglas-Abdeckscheibe */}
        <Extrude
          shape={polygon([
            [-0.064, 0.040],
            [0.064, 0.040],
            [0.076, 0.012],
            [0.054, -0.030],
            [0.024, -0.046],
            [-0.024, -0.046],
            [-0.054, -0.030],
            [-0.076, 0.012],
          ])}
          depth={0.014}
          bevel={0.005}
          bevelSeg={2}
          mat={HEAD_LENS}
          pos={[0, 0, 0.014]}
        />
        {/* zwei Reflektorkammern mit LED-Bändern (Abblend- / Fernlicht) */}
        {[0.020, -0.016].map((ly) => (
          <group key={ly} position={[0, ly, 0]}>
            <RB size={[0.096, 0.026, 0.014]} pos={[0, 0, 0.004]} radius={0.006} mat={MAT.chrome} />
            <RB size={[0.078, 0.015, 0.010]} pos={[0, 0, 0.012]} radius={0.004} mat={MAT.plasticDark} />
            {[-0.026, 0, 0.026].map((lx) => (
              <RB key={lx} size={[0.020, 0.010, 0.006]} pos={[lx, 0, 0.018]} radius={0.003} mat={MAT.ledBright} />
            ))}
          </group>
        ))}
        {/* schmale LED-Positionslicht-Winkel an den Flanken */}
        {[-1, 1].map((s) => (
          <RB key={`v${s}`} size={[0.011, 0.060, 0.008]} pos={[s * 0.086, 0.012, 0.004]} rot={[0, 0, s * 0.34]} radius={0.004} mat={MAT.ledPos} />
        ))}
        {/* Chromkante oben, Gehäuseschrauben und feine Streuscheiben-Rippen */}
        <RB size={[0.120, 0.006, 0.010]} pos={[0, 0.049, 0.004]} radius={0.002} mat={MAT.chrome} />
        {[-1, 1].map((s) => (
          <Cyl key={`adj${s}`} radius={0.005} height={0.014} pos={[s * 0.052, -0.050, 0.002]} radial={8} mat={MAT.steelDark} />
        ))}
        {[-0.036, -0.012, 0.012, 0.036].map((lx) => (
          <RB key={`fl${lx}`} size={[0.0025, 0.040, 0.004]} pos={[lx, 0.002, 0.0225]} radius={0.001} mat={MAT.chrome} />
        ))}
      </group>
    </group>
  );

  /* ------------------------------ seats ------------------------------- */
  const riderSections = useMemo(
    () =>
      comfortSeat
        ? RIDER_SEAT_SECTIONS.map((s) => ({ ...s, w: s.w + 0.012, yc: s.yc + 0.012, h: s.h + 0.02 }))
        : RIDER_SEAT_SECTIONS,
    [comfortSeat],
  );
  const passengerSections = useMemo(
    () =>
      comfortSeat
        ? PASSENGER_SEAT_SECTIONS.map((s) => ({ ...s, w: s.w + 0.01, yc: s.yc + 0.01, h: s.h + 0.016 }))
        : PASSENGER_SEAT_SECTIONS,
    [comfortSeat],
  );

  const seatNode = showSeat ? (
    <PickGroup slot="seat" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
      <Loft sections={riderSections} mat={seatMat} />
      <Loft sections={passengerSections} mat={seatMat} />
      {/* Gurt über der Soziusbank, folgt dem ansteigenden Buckel */}
      <RB size={[0.024, 0.006, comfortSeat ? 0.170 : 0.150]} pos={[-0.578, comfortSeat ? 0.976 : 0.964, 0]} rot={[0, 0, -0.56]} radius={0.003} mat={MAT.seatGreyLight} />
      {/* Trennnaht am Heckbuckel-Ende hinter der Fahrersitzbank */}
      <RB size={[0.007, 0.007, comfortSeat ? 0.20 : 0.175]} pos={[-0.476, comfortSeat ? 0.828 : 0.806, 0]} rot={[0, 0, -0.50]} radius={0.003} mat={MAT.seatGrey} />
      {/* Sitzbankschloss */}
      <Cyl radius={0.011} height={0.016} pos={[-0.430, 0.766, 0.080]} rot={[0, 0, 0.15]} radial={10} mat={MAT.steelDark} />
      {/* Sitzbank-Nieten / Halteband */}
      {[-1, 1].map((s) => (
        <Cyl key={s} radius={0.005} height={0.01} pos={[-0.578, comfortSeat ? 0.974 : 0.962, s * 0.070]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steelDark} />
      ))}
      {/* Sitzbank-Nähte (quer) und Seitenkeder */}
      {[-0.165, -0.235, -0.305].map((sx) => (
        <RB key={`st${sx}`} size={[0.0035, 0.0035, comfortSeat ? 0.155 : 0.140]} pos={[sx, comfortSeat ? 0.827 : 0.795, 0]} radius={0.0014} mat={MAT.seatGrey} />
      ))}
      {[-1, 1].map((s) => (
        <RB key={`sk${s}`} size={[0.345, 0.004, 0.005]} pos={[-0.270, comfortSeat ? 0.792 : 0.780, s * (comfortSeat ? 0.136 : 0.124)]} rot={[0, 0, -0.012]} radius={0.0016} mat={MAT.seatGrey} />
      ))}
      {/* Soziusbank-Nähte (folgen dem ansteigenden Polster) */}
      <RB size={[0.0035, 0.0035, comfortSeat ? 0.125 : 0.112]} pos={[-0.600, comfortSeat ? 0.990 : 0.980, 0]} radius={0.0014} mat={MAT.seatGrey} />
      <RB size={[0.0035, 0.0035, comfortSeat ? 0.130 : 0.118]} pos={[-0.545, comfortSeat ? 0.937 : 0.925, 0]} radius={0.0014} mat={MAT.seatGrey} />
    </PickGroup>
  ) : null;

  /* ------------------------------ frame ------------------------------- */
  const frameNode = (
    <group>
      {[-1, 1].map((side) => (
        <group key={side}>
          {/* Hauptrahmen (Semi-Double-Cradle, schwarz) */}
          <Tube
            points={[
              [0.44, 0.845, side * 0.072],
              [0.33, 0.80, side * 0.102],
              [0.18, 0.72, side * 0.122],
              [0.02, 0.62, side * 0.128],
              [-0.08, 0.55, side * 0.122],
              [-0.10, 0.47, side * 0.116],
            ]}
            radius={0.024}
            mat={MAT.frameBlack}
            segments={40}
            radial={12}
          />
          <Tube
            points={[
              [0.43, 0.80, side * 0.05],
              [0.39, 0.62, side * 0.06],
              [0.33, 0.40, side * 0.075],
              [0.26, 0.22, side * 0.085],
              [0.12, 0.155, side * 0.092],
              [-0.04, 0.17, side * 0.10],
            ]}
            radius={0.017}
            mat={MAT.frameBlack}
            segments={44}
            radial={10}
          />
          <RB size={[0.11, 0.17, 0.02]} pos={[-0.105, 0.46, side * 0.118]} radius={0.022} mat={MAT.frameBlack} />
          {/* Heckrahmen unter Sitzbank/Heck, folgt dem steileren Heck */}
          <Tube
            points={[
              [-0.06, 0.60, side * 0.10],
              [-0.20, 0.66, side * 0.088],
              [-0.42, 0.742, side * 0.072],
              [-0.60, 0.796, side * 0.052],
              [-0.76, 0.862, side * 0.032],
              [-0.835, 0.915, side * 0.024],
            ]}
            radius={0.014}
            mat={MAT.frameBlack}
            segments={40}
            radial={10}
          />
          <Tube
            points={[
              [-0.08, 0.54, side * 0.10],
              [-0.22, 0.60, side * 0.09],
              [-0.38, 0.66, side * 0.078],
            ]}
            radius={0.012}
            mat={MAT.frameBlack}
            segments={24}
            radial={8}
          />
          {/* Motorhalteplatten (dunkelgrau) */}
          <RB size={[0.085, 0.105, 0.014]} pos={[0.2, 0.47, side * 0.136]} radius={0.018} mat={MAT.frameGrey} />
          <RB size={[0.07, 0.085, 0.014]} pos={[-0.055, 0.39, side * 0.136]} radius={0.018} mat={MAT.frameGrey} />
        </group>
      ))}
      <Rod a={[clampLowP[0], clampLowP[1], 0]} b={[clampTopP[0], clampTopP[1], 0]} r={0.031} mat={MAT.frameBlack} radial={20} />
      <Rod a={[0.33, 0.40, 0.075]} b={[0.33, 0.40, -0.075]} r={0.013} mat={MAT.frameBlack} radial={10} />
      <Rod a={[0.12, 0.155, 0.092]} b={[0.12, 0.155, -0.092]} r={0.014} mat={MAT.frameBlack} radial={10} />
      <Rod a={[-0.04, 0.17, 0.10]} b={[-0.04, 0.17, -0.10]} r={0.014} mat={MAT.frameBlack} radial={10} />
      <Rod a={[-0.42, 0.742, 0.072]} b={[-0.42, 0.742, -0.072]} r={0.012} mat={MAT.frameBlack} radial={10} />
      <Rod a={[-0.62, 0.800, 0.050]} b={[-0.62, 0.800, -0.050]} r={0.011} mat={MAT.frameBlack} radial={10} />
      <Cyl radius={0.027} height={0.265} pos={[PIVOT_X, PIVOT_Y, 0]} rot={[Math.PI / 2, 0, 0]} radial={20} mat={MAT.frameBlack} />
      {/* Batterie + ECU unter der Sitzbank */}
      <RB size={[0.19, 0.09, 0.14]} pos={[-0.17, 0.65, 0]} radius={0.018} mat={MAT.plasticBlack} />
      <RB size={[0.085, 0.055, 0.11]} pos={[-0.30, 0.665, 0.01]} radius={0.012} mat={MAT.plasticDark} />
      <RB size={[0.05, 0.04, 0.08]} pos={[0.1, 0.2, -0.115]} radius={0.01} mat={MAT.plasticBlack} />
      {[0, 1, 2].map((i) => (
        <RB key={`gf${i}`} size={[0.05, 0.006, 0.008]} pos={[0.1, 0.184 + i * 0.012, -0.158]} radius={0.002} mat={MAT.aluDark} />
      ))}
      <Tube points={[[0.1, 0.22, -0.12], [0.0, 0.3, -0.15], [-0.1, 0.5, -0.14], [-0.18, 0.62, -0.1]]} radius={0.006} mat={MAT.hose} segments={24} radial={6} />
      {/* Motorhalterungs- und Achsbolzen */}
      {[-1, 1].map((s) => (
        <group key={`fb${s}`}>
          <Cyl radius={0.011} height={0.014} pos={[0.2, 0.47, s * 0.148]} rot={[Math.PI / 2, 0, 0]} radial={12} mat={MAT.steel} />
          <Cyl radius={0.01} height={0.014} pos={[-0.055, 0.39, s * 0.148]} rot={[Math.PI / 2, 0, 0]} radial={12} mat={MAT.steel} />
          <Cyl radius={0.012} height={0.016} pos={[PIVOT_X, PIVOT_Y, s * 0.125]} rot={[Math.PI / 2, 0, 0]} radial={12} mat={MAT.steelDark} />
        </group>
      ))}
      <RB size={[0.06, 0.02, 0.06]} pos={[-0.12, 0.652, 0]} radius={0.008} mat={MAT.rubberSoft} />
    </group>
  );

  /* ------------------------------ wheels ------------------------------ */
  const frontWheelNode = showWheels ? (
    <PickGroup slot="wheels" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
      <Wheel
        x={FRONT_X}
        y={FRONT_Y}
        outerR={FRONT_R}
        rimR={FRONT_RIM}
        width={0.11}
        tyre={showTyre ? tyreKind : null}
        {...frontStyle}
        hubWidth={0.108}
        brakes={showBrakes ? frontBrake : null}
      />
      {!altWheels &&
        [-1, 1].map((s) => (
          <Ring
            key={`fs${s}`}
            radius={FRONT_RIM - 0.012}
            tube={0.0035}
            pos={[FRONT_X, FRONT_Y, s * 0.041]}
            mat={rimStripeMat}
            radial={6}
            tubular={48}
          />
        ))}
      {/* Ventilschaft am Vorderrad */}
      {showTyre && (
        <Cyl
          radius={0.0038}
          height={0.030}
          pos={[FRONT_X + Math.cos(2.15) * (FRONT_RIM - 0.028), FRONT_Y + Math.sin(2.15) * (FRONT_RIM - 0.028), 0.016]}
          rot={[0, 0, 2.15 - Math.PI / 2]}
          radial={8}
          mat={MAT.steelDark}
        />
      )}
    </PickGroup>
  ) : showTyre ? (
    <PickGroup slot="tires" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
      <Tyre x={FRONT_X} y={FRONT_Y} outerR={FRONT_R} rimR={FRONT_RIM} width={0.11} kind={tyreKind} />
    </PickGroup>
  ) : null;

  const rearWheelNode = showWheels ? (
    <PickGroup slot="wheels" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
      <Wheel
        x={REAR_X}
        y={REAR_Y}
        outerR={REAR_R}
        rimR={REAR_RIM}
        width={0.14}
        tyre={showTyre ? tyreKind : null}
        {...frontStyle}
        hubWidth={0.125}
        brakes={showBrakes ? rearBrake : null}
      />
      {!altWheels &&
        [-1, 1].map((s) => (
          <Ring
            key={`rs${s}`}
            radius={REAR_RIM - 0.012}
            tube={0.0035}
            pos={[REAR_X, REAR_Y, s * 0.049]}
            mat={rimStripeMat}
            radial={6}
            tubular={48}
          />
        ))}
      {/* Ventilschaft am Hinterrad */}
      {showTyre && (
        <Cyl
          radius={0.0038}
          height={0.030}
          pos={[REAR_X + Math.cos(1.0) * (REAR_RIM - 0.028), REAR_Y + Math.sin(1.0) * (REAR_RIM - 0.028), 0.02]}
          rot={[0, 0, 1.0 - Math.PI / 2]}
          radial={8}
          mat={MAT.steelDark}
        />
      )}
    </PickGroup>
  ) : showTyre ? (
    <PickGroup slot="tires" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
      <Tyre x={REAR_X} y={REAR_Y} outerR={REAR_R} rimR={REAR_RIM} width={0.14} kind={tyreKind} />
    </PickGroup>
  ) : null;

  /* ------------------------------ front fender ------------------------ */
  const fenderNode = showFender ? (
    <PickGroup slot="fender" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
      <Mudguard
        cx={FRONT_X}
        cy={FRONT_Y}
        r={FRONT_R + 0.010}
        width={0.102}
        a0={state.fender === 'alt' ? 1.00 : 0.90}
        a1={state.fender === 'alt' ? 1.94 : 2.04}
        thickness={0.007}
        crown={0.008}
        mat={fenderMat}
      />
      {/* Gabelschutz-Streben + Schrauben */}
      {[-1, 1].map((s) => {
        const stayAngle = 1.94;
        const fr = FRONT_R + 0.020;
        const fx = FRONT_X + Math.cos(stayAngle) * fr;
        const fy = FRONT_Y + Math.sin(stayAngle) * fr;
        const leg = forkPoint(FRONT_X, FRONT_Y, RAKE, FORK_LEN, 0.30);
        return (
          <group key={s}>
            <Rod a={[leg[0], leg[1], s * 0.098]} b={[fx, fy, s * 0.062]} r={0.008} mat={MAT.aluDark} radial={8} />
            <RB size={[0.034, 0.044, 0.016]} pos={[fx, fy, s * 0.068]} rot={[0, 0, stayAngle]} radius={0.006} mat={fenderMat} />
            <Cyl radius={0.007} height={0.018} pos={[leg[0], leg[1], s * 0.102]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steel} />
            <Cyl radius={0.006} height={0.014} pos={[fx, fy, s * 0.078]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steel} />
          </group>
        );
      })}
    </PickGroup>
  ) : null;

  /* ------------------------------ suspension -------------------------- */
  const suspensionNode =
    state.suspension !== 'removed' ? (
      <PickGroup slot="suspension" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
        <FrontFork
          axleX={FRONT_X}
          axleY={FRONT_Y}
          rakeDeg={RAKE}
          length={FORK_LEN}
          usd={false}
          legOffset={0.095}
          upperMat={forkUpper}
          lowerMat={MAT.blackAno}
          clampMat={MAT.aluBlack}
          capMat={MAT.alu}
          clampTop={0.955}
          clampLow={0.795}
        />
        <Monoshock
          top={[-0.2, 0.705]}
          bottom={[-0.05, 0.405]}
          z={0}
          springMat={springMat}
          bodyMat={MAT.aluDark}
          reservoir={state.suspension === 'alt'}
          reservoirSide={-1}
          springRadius={0.043}
        />
        <RB size={[0.09, 0.026, 0.06]} pos={[-0.03, 0.425, 0]} rot={[0, 0, 0.55]} radius={0.008} mat={MAT.aluDark} />
        <RB size={[0.05, 0.09, 0.06]} pos={[-0.085, 0.455, 0]} radius={0.008} mat={MAT.aluDark} />
        {/* amberfarbene Gabelreflektoren an beiden Holmen */}
        {[-1, 1].map((s) => {
          const pR = forkPoint(FRONT_X, FRONT_Y, RAKE, FORK_LEN, 0.52);
          return (
            <RB key={`fr${s}`} size={[0.018, 0.056, 0.008]} pos={[pR[0] + 0.004, pR[1], s * 0.124]} rot={[0, 0, 0.10]} radius={0.003} mat={MAT.lensAmber} />
          );
        })}
      </PickGroup>
    ) : null;

  /* ------------------------------ swingarm ---------------------------- */
  const swingarmNode = (
    <group>
      <Swingarm
        pivotX={PIVOT_X}
        pivotY={PIVOT_Y}
        axleX={REAR_X}
        axleY={REAR_Y}
        armMat={MAT.blackAno}
        armWidth={0.098}
        armHeight={0.078}
        armThickness={0.032}
        brace
        chainSide={-1}
        adjusterMat={MAT.steelDark}
      />
      <RB size={[0.07, 0.14, 0.012]} pos={[PIVOT_X - 0.03, PIVOT_Y - 0.04, 0.112]} radius={0.012} mat={MAT.blackAno} />
      <RB size={[0.14, 0.02, 0.032]} pos={[-0.16, 0.484, -0.094]} radius={0.006} mat={MAT.plasticBlack} />
      <RB size={[0.07, 0.05, 0.014]} pos={[-0.65, 0.362, 0.098]} rot={[0, 0, -0.35]} radius={0.01} mat={MAT.aluDark} />
      <Cyl radius={0.012} height={0.018} pos={[REAR_X, REAR_Y, -0.132]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steel} />
      {/* Bremsankerstrebe, Schlauchklemme und Halterungen am Heckarm */}
      <Rod a={[-0.752, 0.370, 0.114]} b={[-0.556, 0.373, 0.112]} r={0.008} mat={MAT.steelDark} radial={10} />
      <Cyl radius={0.011} height={0.016} pos={[-0.752, 0.370, 0.118]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steel} />
      <Cyl radius={0.010} height={0.014} pos={[-0.556, 0.373, 0.115]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steel} />
      <RB size={[0.022, 0.022, 0.014]} pos={[-0.300, 0.420, 0.114]} radius={0.005} mat={MAT.plasticBlack} />
      <Cyl radius={0.0055} height={0.012} pos={[-0.665, 0.345, 0.117]} rot={[Math.PI / 2, 0, 0]} radial={7} mat={MAT.steel} />
      <Cyl radius={0.0055} height={0.012} pos={[-0.545, 0.378, 0.117]} rot={[Math.PI / 2, 0, 0]} radial={7} mat={MAT.steel} />
    </group>
  );

  /* ------------------------------ drivetrain -------------------------- */
  const drivetrainNode = showDrive ? (
    <PickGroup slot="drivetrain" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
      <ChainDrive
        frontX={frontSprocketX}
        frontY={frontSprocketY}
        rearX={REAR_X}
        rearY={REAR_Y}
        frontR={frontSprocketR}
        rearR={rearSprocketR}
        z={chainZ}
        gold={goldDrive}
        pitch={0.0155}
        hideSprocket
      />
      <Sprocket x={REAR_X} y={REAR_Y} radius={rearSprocketR} z={chainZ} mat={goldDrive ? MAT.chainGold : MAT.steel} teeth={gear45 ? 50 : 45} />
      <RB size={[0.46, 0.022, 0.028]} pos={[-0.43, 0.412, -0.108]} rot={[0, 0, 0.18]} radius={0.01} mat={MAT.plasticBlack} />
      <RB size={[0.11, 0.11, 0.035]} pos={[0.115, 0.372, -0.113]} radius={0.014} mat={MAT.plasticDark} />
      <Cyl radius={0.022} height={0.03} pos={[0.115, 0.372, -0.094]} rot={[Math.PI / 2, 0, 0]} radial={16} mat={MAT.aluDark} />
      {[[0.075, 0.41], [0.155, 0.41], [0.075, 0.335], [0.155, 0.335]].map(([sx, sy], i) => (
        <Cyl key={i} radius={0.005} height={0.01} pos={[sx, sy, -0.133]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steel} />
      ))}
      <Cyl radius={0.055} height={0.03} pos={[REAR_X, REAR_Y, -0.078]} rot={[Math.PI / 2, 0, 0]} radial={24} mat={MAT.aluDark} />
    </PickGroup>
  ) : null;

  /* ------------------------------ exhaust ----------------------------- */
  const exhaustNode = showExhaust ? (
    <PickGroup slot="exhaust" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
      {/* Krümmer 1 (vorderer Zylinder, rechts außen, deutlich vor dem Motor sichtbar) */}
      <Tube
        points={[
          [0.225, 0.555, 0.070],
          [0.325, 0.530, 0.082],
          [0.402, 0.440, 0.088],
          [0.398, 0.300, 0.082],
          [0.300, 0.205, 0.068],
          [0.115, 0.163, 0.045],
          [0.0, 0.158, 0.026],
        ]}
        radius={0.022}
        mat={HEADER_MAT}
        segments={64}
        radial={12}
      />
      {/* Krümmer 2 (innerer Zylinder, links) */}
      <Tube
        points={[
          [0.225, 0.520, -0.070],
          [0.315, 0.480, -0.078],
          [0.360, 0.345, -0.066],
          [0.310, 0.220, -0.034],
          [0.13, 0.148, 0.0],
          [-0.03, 0.158, 0.02],
        ]}
        radius={0.022}
        mat={HEADER_MAT}
        segments={64}
        radial={12}
      />
      <RB size={[0.018, 0.065, 0.075]} pos={[0.248, 0.555, 0.070]} radius={0.006} mat={MAT.steelDark} />
      <RB size={[0.018, 0.065, 0.075]} pos={[0.248, 0.520, -0.070]} radius={0.006} mat={MAT.steelDark} />
      {([[0.555, 0.070], [0.520, -0.070]] as [number, number][]).map(([fy, fz], i) => (
        <group key={`fn${i}`}>
          {[-0.026, 0.026].map((dz) => (
            <group key={dz}>
              <Cyl radius={0.006} height={0.014} pos={[0.262, fy + 0.023, fz + dz]} rot={[0, 0, Math.PI / 2]} radial={8} mat={MAT.steel} />
              <Cyl radius={0.006} height={0.014} pos={[0.262, fy - 0.023, fz + dz]} rot={[0, 0, Math.PI / 2]} radial={8} mat={MAT.steel} />
              {/* Zugfedern an den Krümmerflanschen */}
              <Spring a={[0.274, fy + 0.024, fz + dz]} b={[0.296, fy + 0.014, fz + dz]} radius={0.007} coils={5} wire={0.0016} mat={MAT.steelDark} samples={10} />
              <Spring a={[0.274, fy - 0.024, fz + dz]} b={[0.296, fy - 0.034, fz + dz]} radius={0.007} coils={5} wire={0.0016} mat={MAT.steelDark} samples={10} />
            </group>
          ))}
        </group>
      ))}
      {/* Hitzeschutzbänder am vorderen Krümmer + O2-Sensor mit Leitung */}
      <Cyl radius={0.0265} height={0.016} pos={[0.400, 0.372, 0.085]} rot={[0.06, 0, 0.12]} radial={14} mat={MAT.steelDark} />
      <Cyl radius={0.0265} height={0.016} pos={[0.401, 0.335, 0.083]} rot={[0.04, 0, 0.08]} radial={14} mat={MAT.steelDark} />
      <Cyl radius={0.011} height={0.026} pos={[0.352, 0.248, 0.076]} rot={[0.5, 0, 0.35]} radial={10} mat={MAT.aluDark} />
      <Tube points={[[0.352, 0.256, 0.082], [0.332, 0.310, 0.088], [0.303, 0.370, 0.084], [0.288, 0.440, 0.074]]} radius={0.0028} mat={MAT.hose} segments={14} radial={5} />
      <Cyl radius={0.009} height={0.055} pos={[0.345, 0.43, 0.025]} rot={[0.9, 0, 0.3]} radial={8} mat={MAT.plasticBlack} />
      <Tube points={[[0.35, 0.46, 0.03], [0.31, 0.52, 0.045], [0.26, 0.6, 0.05], [0.22, 0.64, 0.03]]} radius={0.003} mat={MAT.hose} segments={18} radial={6} />
      {/* Katalysator unter dem Motor */}
      <RB size={[0.21, 0.105, 0.18]} pos={[0.0, 0.153, 0.02]} radius={0.03} mat={CAT_MAT} />
      <RB size={[0.15, 0.02, 0.10]} pos={[0.0, 0.205, 0.02]} radius={0.006} mat={MAT.heatShieldDark} />
      <Ring radius={0.034} tube={0.006} pos={[-0.075, 0.155, 0.065]} rot={[0, Math.PI / 2, 0.4]} mat={MAT.steelDark} />
      {/* Verbindungsrohr zum Dämpfer (mündet in den Einlasskonus des neuen Dämpfers) */}
      <Tube
        points={[
          [-0.09, 0.158, 0.055],
          [-0.086, 0.160, 0.110],
          [-0.074, 0.160, 0.156],
          [-0.060, 0.160, 0.176],
        ]}
        radius={0.024}
        mat={HEADER_MAT}
        segments={24}
        radial={12}
      />
      <Silencer
        from={silencerFrom}
        angle={silencerAngle}
        length={silencerLength}
        radius={silencerRadius}
        bodyMat={silencerBody}
        capMat={silencerCap}
        shield={silencerShield}
        shieldMat={MAT.plasticMatte}
      />
      {/* filigraner Halter vom Heckrahmen an die Hitzeschutz-Hülle */}
      <Rod a={[-0.40, 0.730, 0.070]} b={[-0.518, 0.412, 0.198]} r={0.009} mat={MAT.steelDark} radial={10} />
      <RB size={[0.052, 0.026, 0.030]} pos={[-0.522, 0.410, 0.204]} radius={0.007} mat={MAT.steelDark} />
      {[-0.013, 0.013].map((bx) => (
        <Cyl key={bx} radius={0.006} height={0.011} pos={[-0.522 + bx, 0.413, 0.221]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steel} />
      ))}
    </PickGroup>
  ) : null;

  /* ------------------------------ bars / mirrors / dash ---------------- */
  const barsNode =
    state.handlebar !== 'removed' ? (
      <PickGroup slot="handlebar" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
        <Bars
          x={barTop[0]}
          y={barTop[1]}
          mode="clipon"
          rakeDeg={RAKE}
          legOffset={0.095}
          width={state.handlebar === 'alt' ? 0.56 : 0.52}
          clipDrop={clipDrop}
          mat={state.handlebar === 'alt' ? MAT.aluPolished : MAT.aluBlack}
        />
        <RB size={[0.036, 0.03, 0.046]} pos={[barTop[0] - 0.06, barTop[1] - 0.035 - clipDrop, 0.2]} radius={0.009} mat={MAT.aluDark} />
        <Cyl radius={0.021} height={0.044} pos={[barTop[0] - 0.095, barTop[1] - 0.008 - clipDrop, 0.212]} radial={14} mat={MAT.plasticBlack} />
        <Cyl radius={0.018} height={0.008} pos={[barTop[0] - 0.095, barTop[1] + 0.017 - clipDrop, 0.212]} radial={14} mat={MAT.aluDark} />
        <Cyl radius={0.007} height={0.03} pos={[barTop[0] - 0.03, barTop[1] - 0.02 - clipDrop, 0.2]} rot={[0, 0, Math.PI / 2]} radial={8} mat={MAT.steelDark} />
        {/* Zündschloss mit Schlitz + Deckelschrauben am Bremsflüssigkeitsbehälter */}
        <Cyl radius={0.016} height={0.012} pos={[barTop[0] + 0.030, barTop[1] + 0.018, 0]} radial={14} mat={MAT.steelDark} />
        <Cyl radius={0.007} height={0.005} pos={[barTop[0] + 0.032, barTop[1] + 0.025, 0]} radial={10} mat={MAT.plasticBlack} />
        {[-0.009, 0.009].map((oz) => (
          <Cyl key={`rc${oz}`} radius={0.004} height={0.006} pos={[barTop[0] - 0.095, barTop[1] + 0.023 - clipDrop, 0.212 + oz]} radial={6} mat={MAT.steel} />
        ))}
      </PickGroup>
    ) : null;

  const mirrorsNode = showMirrors ? (
    <PickGroup slot="mirrors" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
      {barEndMirrors
        ? [-1, 1].map((s) => {
            const bx = barTop[0] - 0.16;
            const by = barTop[1] - 0.02 - clipDrop + 0.035;
            const bz = s * 0.33;
            return (
              <group key={s}>
                <Rod a={[bx + 0.04, by - 0.03, bz - s * 0.02]} b={[bx, by + 0.035, bz]} r={0.007} mat={MAT.aluDark} radial={8} />
                <Cyl radius={0.043} height={0.016} pos={[bx, by + 0.04, bz]} rot={[0, 0, Math.PI / 2]} radial={24} mat={MAT.plasticBlack} />
                <Cyl radius={0.036} height={0.006} pos={[bx - 0.011, by + 0.04, bz]} rot={[0, 0, Math.PI / 2]} radial={24} mat={MAT.mirrorGlass} />
              </group>
            );
          })
        : [-1, 1].map((s) => (
            <group key={s}>
              {/* Spiegelarm an der Verkleidungsschulter neben dem Windschild, Kopf knapp über Scheibenmitte */}
              <RB size={[0.036, 0.022, 0.028]} pos={[0.658, 0.876, s * 0.116]} rot={[0, 0, -0.16]} radius={0.009} mat={MAT.plasticDark} />
              <Rod a={[0.658, 0.880, s * 0.118]} b={[0.648, 0.926, s * 0.180]} r={0.0075} mat={MAT.plasticBlack} radial={10} />
              <Rod a={[0.648, 0.926, s * 0.180]} b={[0.630, 0.964, s * 0.256]} r={0.0065} mat={MAT.plasticBlack} radial={10} />
              {/* schlanker, tropfenförmiger Spiegelkopf, etwas tiefer, Glas zeigt nach hinten */}
              <group position={[0.620, 0.982, s * 0.284]} rotation={[-0.12, -s * 0.42, s * 0.10]}>
                <RB size={[0.024, 0.046, 0.114]} radius={0.017} smoothness={4} mat={MAT.plasticBlack} />
                <RB size={[0.026, 0.010, 0.088]} pos={[0.004, 0.023, 0]} radius={0.005} mat={MAT.plasticDark} />
                <RB size={[0.005, 0.036, 0.094]} pos={[-0.011, 0, 0]} radius={0.005} mat={MAT.mirrorGlass} />
              </group>
            </group>
          ))}
    </PickGroup>
  ) : null;

  const dashNode = (
    <group>
      {/* kompakter Instrumententräger dicht hinter dem Windschild */}
      <RB size={[0.066, 0.028, 0.140]} pos={[0.668, 0.868, 0]} radius={0.013} mat={MAT.plasticBlack} />
      {/* LCD-Einheit (geneigt, zum Fahrer zeigend) */}
      <group position={[0.660, 0.886, 0]} rotation={[0, 0, 0.62]}>
        <RB size={[0.070, 0.028, 0.146]} radius={0.010} mat={MAT.plasticBlack} />
        <RB size={[0.050, 0.008, 0.128]} pos={[0.004, 0.016, 0]} radius={0.004} mat={MAT.plasticDark} />
        <RB size={[0.044, 0.005, 0.118]} pos={[0.004, 0.021, 0]} radius={0.002} mat={MAT.display} />
        {[-1, 1].map((k) => (
          <Cyl key={k} radius={0.004} height={0.012} pos={[0.020, 0.023, k * 0.052]} radial={8} mat={k === 1 ? MAT.ledPos : MAT.ledAmber} />
        ))}
      </group>
      <Tube points={[[0.60, 0.868, 0.02], [0.55, 0.852, 0.035], [0.48, 0.83, 0.05], [0.40, 0.78, 0.06], [0.36, 0.76, 0.07]]} radius={0.005} mat={MAT.hose} segments={20} radial={6} />
      <Rod a={[0.682, 0.858, 0.05]} b={[0.63, 0.852, 0.06]} r={0.006} mat={MAT.aluDark} radial={8} />
    </group>
  );

  /* ------------------------------ tank -------------------------------- */
  const tankNode = bodyOn ? (
    <group>
      <Loft sections={TANK_SECTIONS} mat={primary} seg={18} />
            {/* schwarzer Tank-Vorderteil (Übergang zur Verkleidung, sitzt in der Senke vor der Nase) */}
      <RB size={[0.135, 0.016, 0.170]} pos={[0.408, 0.892, 0]} rot={[0, 0, -0.34]} radius={0.008} mat={MAT.plasticMatte} />
      {([-1, 1] as const).map((s) => (
        <group key={s}>
          {/* schwarzes Kniepad am hinteren Tankrand (laut Foto ohne Emblem) */}
          <RB size={[0.150, 0.086, 0.014]} pos={[0.105, 0.716, s * 0.138]} rot={[0, 0, 0.18]} radius={0.022} mat={MAT.plasticMatte} />
          {/* Tankgrafik: hellblaues Schwungfeld mit dunklem SUZUKI auf der oberen vorderen
              Tankflanke — als Gitternetz-Decor, damit sie der Wölbung folgt (Serie) bzw.
              nur weißer Schriftzug bei Sonderdekor. */}
          <TankDecal
            id={decor ? 'gsx250r-tank-suzuki-decor' : 'gsx250r-tank-suzuki'}
            px={[1024, 420]}
            x0={0.12}
            x1={0.33}
            y0={0.842}
            y1={0.928}
            side={s}
            draw={decor ? drawTankSuzukiDecor : drawTankSuzuki}
          />
          {pattern === 'stripes' && (
            <>
              <RB size={[0.24, 0.02, 0.006]} pos={[0.16, 0.900, s * 0.158]} rot={[0, 0, -0.06]} radius={0.003} mat={accent} />
              <RB size={[0.20, 0.012, 0.006]} pos={[0.16, 0.878, s * 0.160]} rot={[0, 0, -0.06]} radius={0.003} mat={accent} />
            </>
          )}
        </group>
      ))}
      {/* Tankdeckel */}
      <Cyl radius={0.042} height={0.013} pos={[0.15, 0.991, 0]} radial={28} mat={MAT.steelDark} />
      <Cyl radius={0.030} height={0.016} pos={[0.15, 0.997, 0]} radial={24} mat={MAT.alu} />
      {/* schwarzer Übergang Tank / Sitzbank */}
      <RB size={[0.085, 0.035, 0.105]} pos={[-0.108, 0.780, 0]} radius={0.012} mat={MAT.plasticMatte} />
      {[0, 72, 144, 216, 288].map((a) => (
        <Cyl
          key={a}
          radius={0.0055}
          height={0.012}
          pos={[0.15 + Math.cos((a * Math.PI) / 180) * 0.036, 0.990, Math.sin((a * Math.PI) / 180) * 0.036]}
          radial={6}
          mat={MAT.steel}
        />
      ))}
      {/* Tankpad (Gummi) mit Rippen, Tankdeckel-Scharnier und Schließzylinder */}
      <RB size={[0.105, 0.007, 0.074]} pos={[-0.005, 0.952, 0]} rot={[0, 0, 0.40]} radius={0.004} mat={MAT.plasticMatte} />
      {[-0.03, -0.005, 0.02].map((px) => (
        <RB key={`tp${px}`} size={[0.004, 0.003, 0.056]} pos={[-0.005 + px * 0.92, 0.956 + px * 0.40, 0]} rot={[0, 0, 0.40]} radius={0.0015} mat={MAT.rubberSoft} />
      ))}
      <RB size={[0.017, 0.008, 0.030]} pos={[0.200, 0.981, 0]} rot={[0, 0, -0.18]} radius={0.004} mat={MAT.steelDark} />
      <Cyl radius={0.006} height={0.006} pos={[0.15, 1.008, 0]} radial={10} mat={MAT.plasticBlack} />
      <Tube points={[[0.1, 0.960, 0.045], [0.118, 0.86, 0.12], [0.1, 0.74, 0.132], [0.08, 0.65, 0.10]]} radius={0.005} mat={MAT.hose} segments={22} radial={6} />
    </group>
  ) : null;

  /* ------------------------------ fairing ----------------------------- */
  const pat = (side: number) => {
    const z = side * 0.1685;
    if (pattern === 'diagonal') {
      return (
        <>
          <RB size={[0.26, 0.046, 0.005]} pos={[0.36, 0.60, z]} rot={[0, 0, 0.50]} radius={0.002} mat={accent} />
          <RB size={[0.19, 0.024, 0.005]} pos={[0.39, 0.53, z]} rot={[0, 0, 0.50]} radius={0.002} mat={secondary} />
        </>
      );
    }
    if (pattern === 'stripes') {
      return (
        <>
          <RB size={[0.28, 0.018, 0.005]} pos={[0.40, 0.660, z]} rot={[0, 0, -0.30]} radius={0.002} mat={accent} />
          <RB size={[0.23, 0.011, 0.005]} pos={[0.39, 0.632, z]} rot={[0, 0, -0.30]} radius={0.002} mat={accent} />
        </>
      );
    }
    if (pattern === 'split') {
      return <RB size={[0.34, 0.028, 0.005]} pos={[0.38, 0.46, z]} rot={[0, 0, 0.34]} radius={0.002} mat={accent} />;
    }
    return null;
  };

  const fairingNode = fair ? (
    <group>
      {/* Zentrale Nasen-/Oberverkleidung und Bauchwanne */}
      <Loft sections={NOSE_SECTIONS} mat={primary} seg={18} />
      <Loft sections={BELLY_PAN_SECTIONS} mat={bellyMat} seg={16} />
      {[-1, 1].map((side) => (
        <group key={side}>
          {/* blaue Hauptverkleidung (große Seitenfläche); die Sitzbank-Unterblende gehört jetzt zum Heck-Loft */}
          <Extrude shape={SIDE_BLUE} depth={0.040} bevel={0.014} bevelSeg={5} mat={primary} pos={[0, 0, side * 0.142]} curveSegments={12} />
          {/* schwarze Bauchwanne / Motorraumabdeckung */}
          <Extrude shape={BELLY_SIDE} depth={0.012} bevel={0.004} bevelSeg={2} mat={MAT.plasticMatte} pos={[0, 0, side * 0.164]} curveSegments={8} />
          <GraphicDecal
            id="gsx250r-belly-suzuki"
            px={[512, 128]}
            width={0.285}
            height={0.068}
            pos={[0.248, 0.242, side * 0.1745]}
            rot={[0, side === 1 ? 0 : Math.PI, -0.06]}
            draw={drawBellySuzuki}
          />
          {/* schwarzes Mittelband (Träger des S-Emblems) + geschwungenes silbernes Hauptband
              + silberner Keil vorn unten; liegen knapp über der blauen Fläche (kein Klotz-Effekt) */}
          <Extrude shape={BLACK_TOP} depth={0.010} bevel={0.003} bevelSeg={2} mat={MAT.plasticMatte} pos={[0, 0, side * 0.1685]} curveSegments={10} />
          <Extrude shape={SILVER_UPPER} depth={0.010} bevel={0.003} bevelSeg={2} mat={silverMat} pos={[0, 0, side * 0.1685]} curveSegments={10} />
          <Extrude shape={SILVER_LOWER} depth={0.010} bevel={0.003} bevelSeg={2} mat={silverMat} pos={[0, 0, side * 0.1685]} curveSegments={10} />
          {/* feine helle Trennlinie am vorderen unteren Verkleidungseck (wie am Foto) */}
          <RB size={[0.165, 0.008, 0.006]} pos={[0.430, 0.328, side * 0.165]} rot={[0, 0, 0.98]} radius={0.002} mat={silverMat} />
          {/* schmale silberne Zierklinge auf der Noseflanke (wie am Foto) */}
          <RB size={[0.120, 0.009, 0.006]} pos={[0.696, 0.738, side * 0.1665]} rot={[0, 0, -0.28]} radius={0.003} mat={silverMat} />
          {/* S-Emblem auf dem schwarzen Mittelband */}
          <TextDecal
            text="S"
            width={0.034}
            height={0.046}
            pos={[0.312, 0.688, side * 0.1745]}
            rot={[0, side === 1 ? 0 : Math.PI, 0.06]}
            color={decalInk}
            font="display"
            weight={900}
          />
          {/* GSX-Schriftzug (groß, weiß) mit rotem 250R auf schwarzem Keilfeld vorn oben */}
          <GraphicDecal
            id="gsx250r-gsx-badge"
            px={[640, 256]}
            width={0.185}
            height={0.074}
            pos={[0.575, 0.672, side * 0.1745]}
            rot={[0, side === 1 ? 0 : Math.PI, -0.20]}
            draw={drawGsxBadge}
          />
          {/* Schriftzug direkt unter dem silbernen Band, auf blauem Lack, fällt nach vorn ab */}
          <TextDecal
            text="THE URBAN ATHLETE"
            width={0.190}
            height={0.016}
            pos={[0.335, 0.562, side * 0.1665]}
            rot={[0, side === 1 ? 0 : Math.PI, -0.10]}
            color={decalInk}
            font="sans"
            weight={700}
            italic={false}
            letterSpacing={0.06}
          />
          {/* Verkleidungsschrauben (nur auf blauen Flächen) */}
          {[[0.712, 0.760], [0.640, 0.745], [0.540, 0.786], [0.430, 0.772], [0.470, 0.540], [0.390, 0.498], [0.560, 0.505], [0.650, 0.565]].map(([bx, by], i) => (
            <Cyl key={i} radius={0.0052} height={0.010} pos={[bx, by, side * 0.1645]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steelDark} />
          ))}
          {/* Auslass-Lamellen unten an der blauen Flanke */}
          {[0, 1, 2].map((i) => (
            <RB key={`vl${i}`} size={[0.052, 0.006, 0.006]} pos={[0.405, 0.484 - i * 0.013, side * 0.165]} rot={[0, 0, 0.42]} radius={0.002} mat={MAT.plasticBlack} />
          ))}
          {/* Schrauben auf der schwarzen Bauchwanne */}
          {[[0.185, 0.192], [0.300, 0.198], [0.425, 0.256]].map(([bx, by], i) => (
            <Cyl key={`bb${i}`} radius={0.0048} height={0.010} pos={[bx, by, side * 0.170]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steelDark} />
          ))}
          <TextDecal
            text="ABS"
            width={0.036}
            height={0.016}
            pos={[0.426, 0.318, side * 0.177]}
            rot={[0, side === 1 ? 0 : Math.PI, -0.12]}
            color={decalInk}
            font="display"
            weight={900}
            italic={false}
            letterSpacing={0.04}
          />
          {pat(side)}
        </group>
      ))}
      {/* dunkle Cockpit-Abdeckung auf dem Nasenrücken (zwischen Tank und Windschild) */}
      <RB size={[0.140, 0.010, 0.128]} pos={[0.700, 0.885, 0]} rot={[0, 0, -0.20]} radius={0.005} mat={MAT.plasticMatte} />
      {/* hohes, klares Windschild (stark nach hinten geneigt, wie am Serienfoto) */}
      <group position={[0.778, 0.860, 0]} rotation={[0, 0, 0.92]}>
        <group rotation={[0, Math.PI / 2, 0]}>
          <Extrude shape={SCREEN_LOCAL} depth={0.006} bevel={0.002} bevelSeg={2} mat={SCREEN_MAT} curveSegments={18} />
        </group>
      </group>
      {/* Windschild-Sockelleiste (Gummi) */}
      <RB size={[0.014, 0.013, 0.200]} pos={[0.782, 0.856, 0]} rot={[0, 0, 0.90]} radius={0.005} mat={MAT.plasticBlack} />
      {[[-0.088, 0.752, 0.862], [0.088, 0.752, 0.862], [-0.050, 0.735, 0.884], [0.050, 0.735, 0.884]].map(([z, x, y], i) => (
        <Cyl key={i} radius={0.0055} height={0.011} pos={[x, y, z]} rot={[0, 0, Math.PI / 2]} radial={8} mat={MAT.steelDark} />
      ))}
      {[-1, 1].map((s) => (
        <Rod key={s} a={[0.716, 0.868, s * 0.076]} b={[0.700, 0.918, s * 0.054]} r={0.007} mat={MAT.aluDark} radial={8} />
      ))}
      {/* kurze dunkle Kinnlippe bündig unter dem Scheinwerfer (kein vorstehender Schnabel) */}
      <RB size={[0.048, 0.014, 0.086]} pos={[0.800, 0.696, 0]} rot={[0, 0, -0.50]} radius={0.007} mat={MAT.plasticMatte} />
    </group>
  ) : null;

  /* ------------------------------ tail -------------------------------- */
  const tailNode = bodyOn ? (
    <group>
      <Loft sections={TAIL_SECTIONS} mat={primary} seg={18} />
      <Loft sections={TAIL_UNDER_SECTIONS} mat={MAT.plasticMatte} seg={14} />
      {/* silberne Heckgrafiken: Diagonale auf der Sitzbank-Unterblende + schmale Streifen am Heckbuckel */}
      {[-1, 1].map((s) => (
        <group key={`tg${s}`}>
          <RB size={[0.130, 0.022, 0.007]} pos={[-0.200, 0.735, s * 0.107]} rot={[0, 0, 0.18]} radius={0.004} mat={silverMat} />
          <RB size={[0.105, 0.022, 0.007]} pos={[-0.094, 0.748, s * 0.098]} rot={[0, 0, 0.16]} radius={0.004} mat={silverMat} />
          <RB size={[0.200, 0.026, 0.008]} pos={[-0.588, 0.918, s * 0.105]} rot={[0, 0, -0.50]} radius={0.004} mat={silverMat} />
          <RB size={[0.100, 0.017, 0.008]} pos={[-0.490, 0.846, s * 0.105]} rot={[0, 0, -0.62]} radius={0.003} mat={silverMat} />
        </group>
      ))}
      {[-1, 1].map((s) => (
        <group key={s}>
          {/* schlanker Soziushaltegriff */}
          <RB size={[0.086, 0.012, 0.016]} pos={[-0.716, 0.974, s * 0.080]} rot={[0, 0, -0.48]} radius={0.005} mat={MAT.plasticBlack} />
          <Rod a={[-0.664, 0.936, s * 0.092]} b={[-0.700, 0.966, s * 0.080]} r={0.005} mat={MAT.steelDark} radial={8} />
          <TextDecal
            text="GSX"
            width={0.058}
            height={0.018}
            pos={[-0.724, 0.958, s * 0.086]}
            rot={[0, s === 1 ? 0 : Math.PI, -0.45]}
            color={decalInk}
            font="display"
            weight={900}
          />
        </group>
      ))}
      {/* Gepäckhaken links/rechts am Heck */}
      {[-1, 1].map((s) => (
        <RB key={`bh${s}`} size={[0.020, 0.010, 0.012]} pos={[-0.655, 0.902, s * 0.096]} rot={[0, 0, -0.5]} radius={0.004} mat={MAT.steelDark} />
      ))}
      {/* filigraner Heckabschluss / Kennzeichenhalter */}
      <RB size={[0.14, 0.026, 0.045]} pos={[-0.952, 0.940, 0]} rot={[0, 0, -0.80]} radius={0.01} mat={MAT.plasticBlack} />
      <RB size={[0.06, 0.020, 0.100]} pos={[-0.895, 0.998, 0]} rot={[0, 0, -0.30]} radius={0.008} mat={MAT.plasticBlack} />
      <RB size={[0.16, 0.018, 0.055]} pos={[-1.000, 0.806, 0]} rot={[0, 0, -1.15]} radius={0.007} mat={MAT.plasticBlack} />
      {/* Kennzeichen mit schmalem schwarzem Rahmen, kleinerem Format und tiefem Sitz */}
      <RB size={[0.010, 0.122, 0.172]} pos={[-1.016, 0.656, 0]} rot={[0, 0, -0.22]} radius={0.006} mat={MAT.plasticBlack} />
      <RB size={[0.006, 0.112, 0.158]} pos={[-1.024, 0.656, 0]} rot={[0, 0, -0.22]} radius={0.004} mat={MAT.plasticWhite} />
      <TextDecal text="SUZUKI" width={0.115} height={0.026} pos={[-1.029, 0.658, 0]} rot={[0, -Math.PI / 2, -0.22]} color="#14171a" font="display" weight={900} />
      {/* blauer EU-Streifen links auf dem Kennzeichen */}
      <RB size={[0.004, 0.104, 0.022]} pos={[-1.0285, 0.656, 0.064]} rot={[0, 0, -0.22]} radius={0.0015} mat={EU_BLUE} />
      <RB size={[0.014, 0.022, 0.050]} pos={[-1.032, 0.732, 0]} rot={[0, 0, -0.45]} radius={0.005} mat={MAT.reflectorRed} />
      <RB size={[0.028, 0.018, 0.065]} pos={[-0.990, 0.812, 0]} rot={[0, 0, -0.6]} radius={0.006} mat={MAT.plasticBlack} />
      <RB size={[0.008, 0.008, 0.042]} pos={[-1.006, 0.806, 0]} rot={[0, 0, -0.6]} radius={0.003} mat={MAT.ledWhite} />
      {[-0.048, 0.048].map((bz) => (
        <Cyl key={bz} radius={0.0055} height={0.011} pos={[-1.034, 0.664, bz]} rot={[0, 0, Math.PI / 2]} radial={8} mat={MAT.steelDark} />
      ))}
      {/* schmaler Schmutzfänger unter dem Kennzeichen */}
      <RB size={[0.016, 0.09, 0.042]} pos={[-0.992, 0.566, 0]} rot={[0, 0, -0.32]} radius={0.007} mat={MAT.plasticMatte} />
      {/* Hinterrad-Innenabdeckung */}
      <Mudguard cx={REAR_X} cy={REAR_Y} r={REAR_R + 0.024} width={0.17} a0={0.95} a1={2.45} thickness={0.01} crown={0.008} mat={MAT.plasticMatte} />
    </group>
  ) : null;

  /* ------------------------------ lighting ---------------------------- */
  const lightingNode =
    state.lighting !== 'removed' ? (
      <PickGroup slot="lighting" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
        {useRoundLamp ? roundLampAt(lampX, lampY, fair ? 0.058 : 0.086) : twinLamp}
        {fair && (
          <>
            {[-1, 1].map((s) => (
              <group key={`fi${s}`}>
                {/* runder Klarglas-Blinker mit Chromring auf der blauen Oberverkleidung */}
                <Cyl radius={0.021} height={0.012} pos={[0.655, 0.790, s * 0.161]} rot={[Math.PI / 2, 0, 0]} radial={22} mat={MAT.chrome} />
                <Cyl radius={0.0155} height={0.014} pos={[0.655, 0.790, s * 0.166]} rot={[Math.PI / 2, 0, 0]} radial={20} mat={MAT.lensWhite} />
                <Cyl radius={0.006} height={0.012} pos={[0.655, 0.790, s * 0.172]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.ledAmber} />
              </group>
            ))}
          </>
        )}
        {bodyOn && (
          <group>
            {/* schmales LED-Rücklicht am schlanken Heckabschluss */}
            <RB size={[0.040, 0.040, 0.072]} pos={[-0.892, 1.000, 0]} rot={[0, 0, -0.30]} radius={0.010} mat={MAT.plasticBlack} />
            {[-1, 1].map((s) => (
              <RB key={s} size={[0.013, 0.018, 0.030]} pos={[-0.911, 1.001, s * 0.019]} rot={[s * 0.35, 0, -0.30]} radius={0.005} mat={MAT.ledRed} />
            ))}
            <RB size={[0.011, 0.006, 0.044]} pos={[-0.902, 0.972, 0]} rot={[0, 0, -0.30]} radius={0.004} mat={MAT.ledRedSoft} />
            {/* klare Blinker am Heck */}
            <Indicator pos={[-0.952, 0.852, 0.056]} dir={[-0.25, -0.35, 1]} stem={0.042} lensMat={MAT.lensWhite} size={0.019} />
            <Indicator pos={[-0.952, 0.852, -0.056]} dir={[-0.25, -0.35, -1]} stem={0.042} lensMat={MAT.lensWhite} size={0.019} />
          </group>
        )}
      </PickGroup>
    ) : null;

  /* ------------------------------ naked headlight pod ------------------ */
  const podNode = !fair ? (
    <group>
      <RB size={[0.085, 0.105, 0.20]} pos={[0.545, 0.865, 0]} radius={0.03} mat={MAT.plasticBlack} />
      {bodyOn && <RB size={[0.03, 0.09, 0.16]} pos={[0.59, 0.865, 0]} radius={0.016} mat={primary} />}
      <Rod a={[clampTopP[0], clampTopP[1] - 0.02, 0.095]} b={[0.55, 0.865, 0.078]} r={0.009} mat={MAT.aluDark} radial={10} />
      <Rod a={[clampTopP[0], clampTopP[1] - 0.02, -0.095]} b={[0.55, 0.865, -0.078]} r={0.009} mat={MAT.aluDark} radial={10} />
    </group>
  ) : null;

  /* ------------------------------ return ------------------------------ */
  return (
    <group name="suzuki-gsx250r">
      {frameNode}
      {suspensionNode}
      {swingarmNode}
      {frontWheelNode}
      {rearWheelNode}
      {fenderNode}
      {exhaustNode}
      {drivetrainNode}
      {/* Motor und Kühler etwas schmaler skalieren, damit sie hinter der neuen Vollverkleidung bleiben */}
      <group scale={[1, 1, 0.8]}>
        <ParallelTwin />
      </group>
      <group scale={[1, 1, fair ? 0.74 : 0.86]}>
        <Radiator hideHorn={fair} />
      </group>
      {barsNode}
      {dashNode}
      {podNode}
      {mirrorsNode}
      <PickGroup slot="bodywork" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>
        {tankNode}
        {fairingNode}
        {tailNode}
      </PickGroup>
      {lightingNode}
      {seatNode}
      <Footpegs x={-0.09} y={0.36} z={0.155} bracketMat={MAT.aluDark} pegMat={MAT.steelDark} passenger={{ x: -0.36, y: 0.515 }} />
      {/* Seitenständer */}
      <group>
        <Rod a={[-0.02, 0.30, -0.135]} b={[-0.13, 0.03, -0.245]} r={0.012} mat={MAT.steelDark} radial={10} />
        <RB size={[0.08, 0.016, 0.045]} pos={[-0.15, 0.022, -0.26]} rot={[0, 0.4, 0]} radius={0.006} mat={MAT.steelDark} />
        <Spring a={[-0.04, 0.26, -0.155]} b={[-0.09, 0.16, -0.195]} radius={0.012} coils={8} wire={0.0035} mat={MAT.steelDark} />
        <Cyl radius={0.022} height={0.02} pos={[-0.02, 0.30, -0.125]} rot={[Math.PI / 2, 0, 0]} radial={12} mat={MAT.steelDark} />
      </group>
      {/* Hinterrad-Bremszylinder + Vorratsbehälter */}
      <Cyl radius={0.018} height={0.05} pos={[-0.04, 0.42, 0.165]} radial={14} mat={MAT.plasticBlack} />
      <Tube points={[[-0.04, 0.45, 0.165], [-0.02, 0.5, 0.16], [0.03, 0.54, 0.15]]} radius={0.005} mat={MAT.hose} segments={16} radial={6} />
      {/* Bremsleitungen, Kupplungs- und Gaszüge */}
      <Tube points={[[barTop[0] - 0.06, barTop[1] - 0.045 - clipDrop, 0.21], [0.44, 0.865, 0.105], [0.47, 0.74, 0.055], [0.53, 0.56, 0.0], [0.60, 0.42, -0.085], [0.648, 0.35, -0.115]]} radius={0.0045} mat={MAT.hose} segments={40} radial={6} />
      <Tube points={[[barTop[0] - 0.13, barTop[1] - 0.03 - clipDrop, -0.215], [0.36, 0.86, -0.14], [0.30, 0.72, -0.135], [0.22, 0.55, -0.14], [0.13, 0.42, -0.148]]} radius={0.004} mat={MAT.hose} segments={36} radial={6} />
      <Tube points={[[barTop[0] - 0.12, barTop[1] - 0.03 - clipDrop, 0.215], [0.37, 0.84, 0.12], [0.30, 0.70, 0.06], [0.22, 0.62, 0.03], [0.18, 0.60, 0.02]]} radius={0.0035} mat={MAT.hose} segments={32} radial={6} />
      <Tube points={[[-0.04, 0.435, 0.165], [-0.12, 0.43, 0.155], [-0.25, 0.415, 0.13], [-0.45, 0.40, 0.122], [-0.60, 0.385, 0.118]]} radius={0.0045} mat={MAT.hose} segments={32} radial={6} />
      <Tube points={[[0.70, 0.30, 0.10], [0.66, 0.42, 0.10], [0.62, 0.56, 0.09], [0.57, 0.76, 0.07], [0.50, 0.88, 0.045]]} radius={0.0035} mat={MAT.hose} segments={28} radial={6} />
      {/* ABS-Sensorringe + Geber */}
      <Ring radius={0.034} tube={0.0032} pos={[FRONT_X, FRONT_Y, 0.058]} mat={MAT.steelDark} radial={6} tubular={28} />
      <Cyl radius={0.009} height={0.03} pos={[FRONT_X - 0.008, FRONT_Y + 0.036, 0.064]} rot={[Math.PI / 2, 0, 0]} radial={10} mat={MAT.plasticBlack} />
      <Ring radius={0.032} tube={0.0032} pos={[REAR_X, REAR_Y, 0.058]} mat={MAT.steelDark} radial={6} tubular={28} />
      <Cyl radius={0.009} height={0.03} pos={[REAR_X + 0.008, REAR_Y + 0.034, 0.064]} rot={[Math.PI / 2, 0, 0]} radial={10} mat={MAT.plasticBlack} />
      {/* Soziusrasten-Halter */}
      {[-1, 1].map((s) => (
        <RB key={`ph${s}`} size={[0.045, 0.085, 0.014]} pos={[-0.375, 0.53, s * 0.118]} rot={[0, 0, -0.2]} radius={0.01} mat={MAT.aluDark} />
      ))}
      {/* Gabelschutz-Bolzen + vordere Bremsleitungs-Banjo */}
      <Cyl radius={0.007} height={0.018} pos={[0.64, 0.36, -0.118]} rot={[0.4, 0, -0.5]} radial={8} mat={MAT.steel} />
      {[-1, 1].map((s) => (
        <RB key={`fg${s}`} size={[0.03, 0.09, 0.012]} pos={[0.66, 0.34, s * 0.106]} rot={[0, 0, 0.4]} radius={0.006} mat={MAT.plasticBlack} />
      ))}
      {/* Kettenschutz-Schrauben */}
      {[-0.3, -0.42, -0.54].map((cx) => (
        <Cyl key={cx} radius={0.006} height={0.01} pos={[cx, 0.424 + (cx + 0.42) * 0.18, -0.108]} rot={[Math.PI / 2, 0, 0]} radial={8} mat={MAT.steel} />
      ))}
    </group>
  );
}

const META: KitEntry['meta'] = {
  family: 'Suzuki GSX250R',
  livery: { primary: FACTORY.primary, secondary: FACTORY.secondary, accent: FACTORY.accent },
  tagline: 'Sport-Tourer, 248 cm³ Parallel-Twin, Vollverkleidung',
  anchors: {
    tires: [FRONT_X, FRONT_Y, 0],
    wheels: [FRONT_X, FRONT_Y, 0],
    brakes: [FRONT_X, 0.30, 0.09],
    suspension: [0.44, 0.84, 0],
    handlebar: [0.41, 0.95, 0],
    mirrors: [0.620, 0.982, 0.284],
    lighting: [0.826, 0.752, 0],
    bodywork: [0.35, 0.52, 0.16],
    seat: [-0.26, 0.80, 0],
    exhaust: [-0.48, 0.36, 0.20],
    fender: [0.72, 0.60, 0.03],
    drivetrain: [-0.42, 0.30, -0.10],
  },
};

export const GSX250R_MODELS: Record<string, KitEntry> = {
  'suzuki-gsx250r': { Component: Gsx250r, meta: META },
};
