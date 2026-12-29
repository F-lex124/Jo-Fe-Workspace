import { useMemo } from 'react';
import * as THREE from 'three';
import type { KitEntry, KitMeta, KitProps } from './types';
import { liveryFor } from './types';
import { MAT, glass, metal, paint, plastic } from './materials';
import { Cyl, Extrude, PickGroup, RB, Ring, Rod, TextDecal, Tube, polygon, smoothShape } from './primitives';
import { GraphicDecal, type DrawFn } from './graphics';
import type { Mat, Vec3 } from './primitives';
import { BrakeDisc, Caliper, Sprocket, Tyre, Wheel, rimRadius, tyreRadius } from './wheels';
import type { TyreKind } from './wheels';
import { Bars, ChainDrive, Footpegs, FrontFork, Indicator, Monoshock, Swingarm, forkPoint } from './chassis';

/* ------------------------------------------------------------------ */
/* Suzuki V-Strom 250SX (2026) — rebuilt after the archive references   */
/* +X forward, +Y up, +Z right side, ground at y = 0 (metres, 1:1)      */
/* Wheelbase 1440 mm, 19"/17" wheels, 835 mm seat, 1355 mm height       */
/* ------------------------------------------------------------------ */

const FACTORY = { primary: '#F2CE00', secondary: '#101316', accent: '#1E4FA8' };

const META: KitMeta = {
  family: 'Suzuki V-Strom 250SX',
  livery: FACTORY,
  tagline: 'Champion Yellow · Adventure 250',
  anchors: {
    tires: [0.72, 0.331, 0],
    wheels: [0.72, 0.331, 0],
    brakes: [0.72, 0.34, -0.12],
    suspension: [0.5, 0.78, 0.04],
    handlebar: [0.36, 1.06, 0.2],
    mirrors: [0.34, 1.14, 0.25],
    lighting: [0.66, 1.03, 0],
    bodywork: [0.26, 0.76, 0.17],
    seat: [-0.26, 0.84, 0],
    exhaust: [-0.36, 0.38, 0.19],
    fender: [0.72, 0.69, 0],
    drivetrain: [-0.4, 0.34, -0.11],
  },
};

const FRONT_X = 0.72;
const REAR_X = -0.72;
const RAKE = 27;
const FORK_LEN = 0.72;
const LEG = 0.105;
const F_RIM = rimRadius(19);
const R_RIM = rimRadius(17);
const F_OUT = tyreRadius(19, 100, 90);
const R_OUT = tyreRadius(17, 140, 70);
const F_Y = F_OUT;
const R_Y = R_OUT;
const CHAIN_Z = -0.19;
const PIVOT_X = -0.08;
const PIVOT_Y = 0.44;
const BAR_X = 0.36;
const BAR_Y = 1.018;
const BAR_W = 0.82;

const M_BLOCK = metal('#22272b', 0.5, 0.55);
const M_DARK = metal('#343a3f', 0.42, 0.75);
const M_ALLOY = metal('#6d7378', 0.48, 0.72);
const M_ALLOY_DK = metal('#565c61', 0.5, 0.72);
const M_CASE = metal('#7f7466', 0.42, 0.72);
const M_CASE_DK = metal('#2a2f33', 0.4, 0.7);
const M_HEADER = metal('#34383c', 0.42, 0.8);
const M_SILVER = metal('#c3c7ca', 0.3);
const M_SEAT = paint('#15171a', { metal: 0.05, rough: 0.68 });
const M_COWL = paint('#111417', { metal: 0.25, rough: 0.52 });
const M_COWL2 = plastic('#1d2227', 0.5);
const M_PAD = plastic('#2c3136', 0.66);
const M_CAN = metal('#22262a', 0.46, 0.45);

/* ------------------------------------------------------------------ */
/* Factory livery graphic for the yellow tank / radiator shroud        */
/* ------------------------------------------------------------------ */

const LIV_X0 = 0.08;
const LIV_X1 = 0.52;
const LIV_Y0 = 0.46;
const LIV_Y1 = 1.0;
const LIV_W = 792; // 0.44 m at 1800 px/m
const LIV_H = 972; // 0.54 m at 1800 px/m

/** Draws the 'SUZUKI / SX 250 / V-STROM / ABS' block and blue/black slashes for one side. */
function shroudLivery(side: 1 | -1): DrawFn {
  return (ctx, w, h) => {
    const sx = w / (LIV_X1 - LIV_X0);
    const sy = h / (LIV_Y1 - LIV_Y0);
    const X = (wx: number) => (side === 1 ? wx - LIV_X0 : LIV_X1 - wx) * sx;
    const Y = (wy: number) => (LIV_Y1 - wy) * sy;
    // Canvas rotation is mirrored on the left side so every slash follows the photo.
    const A = (r: number) => (side === 1 ? r : -r);
    const INK = '#111316';
    const YELLOW = '#f4cf00';
    const BLUE = '#1b4ea6';
    const poly = (pts: [number, number][], fill: string) => {
      ctx.beginPath();
      pts.forEach(([wx, wy], i) => {
        if (i === 0) ctx.moveTo(X(wx), Y(wy));
        else ctx.lineTo(X(wx), Y(wy));
      });
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    };
    const label = (
      text: string,
      wx: number,
      wy: number,
      px: number,
      color: string,
      opts: { rot?: number; italic?: boolean; weight?: number; font?: string; spacing?: number; maxW?: number } = {},
    ) => {
      ctx.save();
      ctx.translate(X(wx), Y(wy));
      ctx.rotate(A(opts.rot ?? 0));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `${opts.italic === false ? '' : 'italic '}${opts.weight ?? 900} ${px}px ${
        opts.font ?? '"Arial Narrow", "Helvetica Neue", Arial, sans-serif'
      }`;
      ctx.letterSpacing = `${opts.spacing ?? 0}px`;
      const measured = ctx.measureText(text).width || 1;
      const maxPx = opts.maxW ? opts.maxW * sx : 0;
      if (maxPx && measured > maxPx) ctx.scale(maxPx / measured, maxPx / measured);
      ctx.fillStyle = color;
      ctx.fillText(text, 0, 0);
      ctx.restore();
    };
    const tag = (text: string, wx: number, wy: number, len: number, ht: number, rot: number, bg: string, fg: string, px: number) => {
      ctx.save();
      ctx.translate(X(wx), Y(wy));
      ctx.rotate(A(rot));
      ctx.fillStyle = bg;
      ctx.fillRect((-len * sx) / 2, (-ht * sy) / 2, len * sx, ht * sy);
      ctx.fillStyle = fg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `italic 900 ${px}px "Arial Narrow", "Helvetica Neue", Arial, sans-serif`;
      ctx.fillText(text, 0, 2);
      ctx.restore();
    };

    // Studio-bike layout, measured from the photo crop (all on the yellow tank/shroud):
    // 'SUZUKI' rising slightly to the right, the big italic 'SX' with the '250' bar
    // below-right, black brush slashes, then 'V-STROM' + ABS tag and the blue/black
    // speed stripes running down-right to the shroud tip.
    const P0: [number, number] = [0.218, 0.754];
    const D: [number, number] = [0.070, -0.132];
    const N: [number, number] = [0.883, 0.468]; // unit normal of the stripe direction
    const stripe = (off: number, w: number, fill: string) => {
      const a: [number, number] = [P0[0] + N[0] * off, P0[1] + N[1] * off];
      const b: [number, number] = [a[0] + D[0], a[1] + D[1]];
      poly([a, [a[0] + N[0] * w, a[1] + N[1] * w], [b[0] + N[0] * w, b[1] + N[1] * w], b], fill);
    };
    stripe(0, 0.014, INK);
    stripe(0.017, 0.011, BLUE);
    stripe(0.031, 0.011, BLUE);
    stripe(0.045, 0.015, INK);
    // black chevron wedge at the bottom of the shroud and the brush slashes near 'SX'
    poly([[0.268, 0.568], [0.294, 0.582], [0.318, 0.548], [0.292, 0.53]], INK);
    poly([[0.148, 0.790], [0.200, 0.822], [0.196, 0.780], [0.158, 0.757]], INK);
    poly([[0.214, 0.772], [0.232, 0.780], [0.288, 0.724], [0.270, 0.716]], INK);
    // '250' on a black bar
    tag('250', 0.335, 0.780, 0.086, 0.034, 0.24, INK, YELLOW, 44);
    // small 'V-STROM' lettering and the black ABS tag
    label('V-STROM', 0.312, 0.720, 36, INK, { rot: 0.32, maxW: 0.062 });
    tag('ABS', 0.312, 0.692, 0.052, 0.021, 0.32, INK, YELLOW, 26);
    // big wordmarks directly on the yellow tank
    label('SX', 0.266, 0.812, 185, INK, { rot: 0.15, maxW: 0.155 });
    label('SUZUKI', 0.320, 0.895, 66, INK, {
      rot: 0.17,
      italic: false,
      font: '"Arial Black", "Helvetica Neue", Arial, sans-serif',
      maxW: 0.165,
      spacing: 2,
    });
  };
}

function textOn(color: string): string {
  const hex = color.replace('#', '');
  if (hex.length < 6) return '#ffffff';
  const r = parseInt(hex.slice(0, 2), 16) / 255;
  const g = parseInt(hex.slice(2, 4), 16) / 255;
  const b = parseInt(hex.slice(4, 6), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.55 ? '#0c0f12' : '#ffffff';
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

interface LoftSection {
  x: number;
  yc: number;
  w: number;
  h: number;
  n?: number;
}

/** Closed body lofted along X with superellipse cross-sections (YZ). */
function Loft({ sections, mat, radial = 28 }: { sections: LoftSection[]; mat: Mat; radial?: number }) {
  const key = JSON.stringify(sections);
  const geo = useMemo(() => {
    const N = radial;
    const pos: number[] = [];
    const idx: number[] = [];
    const secs = [...sections].sort((a, b) => a.x - b.x);
    secs.forEach((s) => {
      const n = s.n ?? 2.6;
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2;
        const c = Math.cos(a);
        const sn = Math.sin(a);
        const z = s.w * Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
        const y = s.yc + s.h * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / n);
        pos.push(s.x, y, z);
      }
    });
    for (let k = 0; k < secs.length - 1; k++) {
      for (let i = 0; i < N; i++) {
        const a = k * N + i;
        const b = k * N + ((i + 1) % N);
        const c = (k + 1) * N + i;
        const d = (k + 1) * N + ((i + 1) % N);
        idx.push(a, c, b, b, c, d);
      }
    }
    const cap = (k: number, flip: boolean) => {
      const s = secs[k];
      const ci = pos.length / 3;
      pos.push(s.x, s.yc, 0);
      for (let i = 0; i < N; i++) {
        const a = k * N + i;
        const b = k * N + ((i + 1) % N);
        if (flip) idx.push(ci, a, b);
        else idx.push(ci, b, a);
      }
    };
    cap(0, false);
    cap(secs.length - 1, true);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, radial]);
  return <mesh geometry={geo} material={mat} castShadow receiveShadow />;
}

function arcShape(cx: number, cy: number, rOut: number, rIn: number, a0: number, a1: number, segs = 26): THREE.Shape {
  const s = new THREE.Shape();
  for (let i = 0; i <= segs; i++) {
    const a = a0 + ((a1 - a0) * i) / segs;
    const x = cx + Math.cos(a) * rOut;
    const y = cy + Math.sin(a) * rOut;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  for (let i = segs; i >= 0; i--) {
    const a = a0 + ((a1 - a0) * i) / segs;
    s.lineTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
  }
  s.closePath();
  return s;
}

function Bolt({ pos, rot = [0, 0, 0], r = 0.006, h = 0.012, mat = MAT.steel }: { pos: Vec3; rot?: Vec3; r?: number; h?: number; mat?: Mat }) {
  return <Cyl radius={r} height={h} pos={pos} rot={rot} radial={8} mat={mat} />;
}

/** Small coil spring between two points (exhaust flange springs, stand spring). */
function Spring({ a, b, r = 0.004, coils = 6, mat = MAT.steel }: { a: Vec3; b: Vec3; r?: number; coils?: number; mat?: Mat }) {
  const pts = useMemo<Vec3[]>(() => {
    const A = new THREE.Vector3(...a);
    const B = new THREE.Vector3(...b);
    const dir = B.clone().sub(A);
    const axis = dir.clone().normalize();
    const ref = Math.abs(axis.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const u = new THREE.Vector3().crossVectors(axis, ref).normalize();
    const v = new THREE.Vector3().crossVectors(axis, u).normalize();
    const out: Vec3[] = [];
    const N = coils * 8;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const ang = t * coils * Math.PI * 2;
      const p = A.clone()
        .addScaledVector(dir, t)
        .addScaledVector(u, Math.cos(ang) * r)
        .addScaledVector(v, Math.sin(ang) * r);
      out.push([p.x, p.y, p.z]);
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(a), JSON.stringify(b), r, coils]);
  return <Tube points={pts} radius={Math.max(0.0012, r * 0.36)} mat={mat} segments={coils * 8} radial={5} />;
}

/* ------------------------------------------------------------------ */
/* Frame & subframe                                                    */
/* ------------------------------------------------------------------ */

function Frame() {
  const mSteel = MAT.steelBlack;
  return (
    <group>
      {/* steering head */}
      <Rod a={[0.475, 0.81, 0]} b={[0.4, 0.965, 0]} r={0.029} mat={mSteel} radial={18} />
      {/* main spars */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Tube
            points={[
              [0.43, 0.855, s * 0.05],
              [0.34, 0.775, s * 0.1],
              [0.2, 0.655, s * 0.115],
              [0.06, 0.53, s * 0.108],
              [-0.08, 0.44, s * 0.102],
            ]}
            radius={0.024}
            mat={mSteel}
            segments={28}
            radial={12}
          />
          {/* subframe rails */}
          <Tube
            points={[
              [-0.05, 0.465, s * 0.098],
              [-0.16, 0.6, s * 0.112],
              [-0.36, 0.72, s * 0.118],
              [-0.62, 0.8, s * 0.1],
              [-0.86, 0.84, s * 0.06],
            ]}
            radius={0.017}
            mat={mSteel}
            segments={28}
            radial={10}
          />
          <Tube
            points={[
              [0.03, 0.61, s * 0.1],
              [-0.12, 0.745, s * 0.11],
              [-0.34, 0.8, s * 0.108],
              [-0.62, 0.825, s * 0.094],
            ]}
            radius={0.014}
            mat={mSteel}
            segments={24}
            radial={10}
          />
          <RB size={[0.105, 0.12, 0.022]} pos={[-0.075, 0.445, s * 0.1]} radius={0.02} mat={mSteel} />
        </group>
      ))}
      {/* down tube + lower cradle */}
      <Tube
        points={[
          [0.44, 0.83, 0],
          [0.475, 0.68, 0],
          [0.445, 0.52, 0],
          [0.36, 0.42, 0.03],
          [0.24, 0.36, 0.06],
        ]}
        radius={0.026}
        mat={mSteel}
        segments={24}
        radial={12}
      />
      {/* cross members */}
      {([-0.2, -0.46, -0.7] as const).map((x) => (
        <Rod key={x} a={[x, x === -0.2 ? 0.655 : x === -0.46 ? 0.775 : 0.82, -0.1]} b={[x, x === -0.2 ? 0.655 : x === -0.46 ? 0.775 : 0.82, 0.1]} r={0.013} mat={mSteel} radial={10} />
      ))}
      <Rod a={[0.36, 0.775, -0.1]} b={[0.36, 0.775, 0.1]} r={0.016} mat={mSteel} radial={10} />
      <Rod a={[0.18, 0.635, -0.115]} b={[0.18, 0.635, 0.115]} r={0.015} mat={mSteel} radial={10} />
      {/* battery box */}
      <RB size={[0.16, 0.11, 0.16]} pos={[-0.2, 0.69, 0]} radius={0.02} mat={MAT.plasticBlack} />
      {/* side stand */}
      <Tube points={[[-0.07, 0.36, -0.19], [-0.13, 0.19, -0.24], [-0.2, 0.035, -0.27]]} radius={0.013} mat={mSteel} segments={18} radial={10} />
      <RB size={[0.075, 0.02, 0.045]} pos={[-0.205, 0.027, -0.272]} radius={0.008} mat={MAT.steelDark} />
      <Rod a={[-0.1, 0.34, -0.17]} b={[-0.155, 0.17, -0.23]} r={0.006} mat={MAT.steel} radial={8} />
      {/* side-stand pivot bolt + return spring */}
      <Cyl radius={0.011} height={0.036} pos={[-0.07, 0.36, -0.19]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.steelDark} />
      <Spring a={[-0.115, 0.345, -0.198]} b={[-0.16, 0.195, -0.24]} r={0.006} coils={8} mat={MAT.steelDark} />
      {/* subframe and engine hanger bolt heads */}
      {([-1, 1] as const).map((s) => (
        <group key={`fb${s}`}>
          <Bolt pos={[-0.621, 0.8, s * 0.099]} rot={[Math.PI / 2, 0, 0]} r={0.008} h={0.016} mat={MAT.steel} />
          <Bolt pos={[-0.335, 0.742, s * 0.112]} rot={[Math.PI / 2, 0, 0]} r={0.007} h={0.014} mat={MAT.steel} />
          <Bolt pos={[-0.2, 0.655, s * 0.1]} rot={[Math.PI / 2, 0, 0]} r={0.008} h={0.016} mat={MAT.steel} />
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Engine, radiator, cooler                                            */
/* ------------------------------------------------------------------ */

function Engine() {
  return (
    <group>
      {/* crankcase — silver aluminium castings as on the studio bike */}
      <RB size={[0.38, 0.22, 0.24]} pos={[0.12, 0.335, 0]} radius={0.04} mat={M_ALLOY} />
      <RB size={[0.24, 0.12, 0.245]} pos={[-0.01, 0.255, 0]} radius={0.028} mat={M_ALLOY_DK} />
      {/* cylinder, tilted forward */}
      <group position={[0.255, 0.535, 0]} rotation={[0, 0, -0.16]}>
        <RB size={[0.17, 0.25, 0.19]} pos={[0, 0, 0]} radius={0.03} mat={M_BLOCK} />
        {[-0.075, -0.045, -0.015, 0.015, 0.045, 0.075].map((y, i) => (
          <RB key={i} size={[0.2, 0.009, 0.212]} pos={[0, y, 0]} radius={0.003} mat={M_DARK} />
        ))}
        <RB size={[0.18, 0.062, 0.208]} pos={[0, 0.13, 0]} radius={0.022} mat={M_DARK} />
        <RB size={[0.13, 0.036, 0.16]} pos={[0, 0.168, 0]} radius={0.014} mat={M_CASE} />
        <Cyl radius={0.013} height={0.055} pos={[0.015, 0.21, 0.03]} mat={MAT.steel} />
        <Bolt pos={[-0.055, 0.17, 0.06]} rot={[0, 0, 0]} r={0.008} h={0.03} mat={MAT.steel} />
        {/* intake / throttle body behind cylinder */}
        <RB size={[0.11, 0.1, 0.12]} pos={[-0.13, 0.08, 0]} radius={0.02} mat={M_DARK} />
      </group>
      {/* clutch cover (right) — small bronze-grey cover tucked behind the skid plate line */}
      <Cyl radius={0.072} height={0.03} pos={[0.115, 0.35, 0.124]} rot={[Math.PI / 2, 0, 0]} radial={36} mat={metal('#7f7466', 0.42, 0.75)} />
      <Cyl radius={0.052} height={0.036} pos={[0.112, 0.348, 0.128]} rot={[Math.PI / 2, 0, 0]} radial={32} mat={metal('#8c8070', 0.4, 0.78)} />
      <Cyl radius={0.02} height={0.038} pos={[0.112, 0.348, 0.13]} rot={[Math.PI / 2, 0, 0]} radial={22} mat={M_CASE_DK} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i / 8) * Math.PI * 2 + 0.2;
        return <Bolt key={i} pos={[0.115 + Math.cos(a) * 0.058, 0.35 + Math.sin(a) * 0.058, 0.141]} rot={[Math.PI / 2, 0, 0]} r={0.005} h={0.014} mat={MAT.steel} />;
      })}
      {/* left covers */}
      <Cyl radius={0.086} height={0.034} pos={[0.1, 0.33, -0.134]} rot={[Math.PI / 2, 0, 0]} radial={30} mat={M_CASE_DK} />
      <Cyl radius={0.036} height={0.044} pos={[0.1, 0.33, -0.138]} rot={[Math.PI / 2, 0, 0]} radial={20} mat={M_DARK} />
      <RB size={[0.16, 0.15, 0.036]} pos={[0.01, 0.32, -0.138]} radius={0.025} mat={M_CASE_DK} />
      {/* starter + oil filter */}
      <Cyl radius={0.036} height={0.13} pos={[0.02, 0.25, 0.03]} rot={[0, 0, Math.PI / 2]} radial={20} mat={M_ALLOY_DK} />
      <Cyl radius={0.038} height={0.07} pos={[0.3, 0.265, 0.055]} rot={[0, 0, Math.PI / 2]} radial={20} mat={MAT.steel} />
      <RB size={[0.09, 0.18, 0.24]} pos={[0.36, 0.36, 0]} radius={0.02} mat={M_ALLOY_DK} />
      {/* oil cooler with braided lines */}
      <group position={[0.475, 0.535, 0.01]}>
        <RB size={[0.042, 0.095, 0.18]} radius={0.012} mat={MAT.plasticBlack} />
        {[-0.03, -0.015, 0, 0.015, 0.03].map((y) => (
          <RB key={y} size={[0.048, 0.006, 0.17]} pos={[0.004, y, 0]} radius={0.002} mat={MAT.steelDark} />
        ))}
      </group>
      <Tube points={[[0.475, 0.58, 0.07], [0.43, 0.52, 0.105], [0.34, 0.44, 0.125], [0.24, 0.4, 0.13]]} radius={0.0075} mat={metal('#9aa0a4', 0.36)} segments={20} radial={8} />
      <Tube points={[[0.47, 0.5, 0.08], [0.4, 0.42, 0.115], [0.28, 0.34, 0.125], [0.16, 0.28, 0.128]]} radius={0.0075} mat={metal('#9aa0a4', 0.36)} segments={20} radial={8} />
      {/* radiator behind front wheel */}
      <group position={[0.495, 0.635, 0]} rotation={[0, 0, 0.14]}>
        <RB size={[0.04, 0.25, 0.3]} radius={0.012} mat={MAT.plasticBlack} />
        {[-0.095, -0.06, -0.025, 0.01, 0.045, 0.08].map((y) => (
          <RB key={y} size={[0.046, 0.007, 0.27]} pos={[0.004, y, 0]} radius={0.002} mat={M_DARK} />
        ))}
        {[-1, 1].map((s) => (
          <RB key={s} size={[0.056, 0.25, 0.028]} pos={[0, 0, s * 0.152]} radius={0.008} mat={MAT.plasticMatte} />
        ))}
      </group>
      <Tube points={[[0.475, 0.73, 0.04], [0.42, 0.75, 0.05], [0.34, 0.69, 0.05], [0.3, 0.65, 0.045]]} radius={0.011} mat={MAT.hose} segments={18} radial={8} />
      <Tube points={[[0.47, 0.53, -0.05], [0.4, 0.47, -0.07], [0.3, 0.44, -0.075], [0.24, 0.46, -0.07]]} radius={0.011} mat={MAT.hose} segments={18} radial={8} />
      {/* shift shaft + brake pedal pivot */}
      <Rod a={[0.06, 0.3, -0.15]} b={[0.06, 0.3, -0.185]} r={0.008} mat={MAT.steel} radial={8} />
      {/* --- detail pass: cover lettering, bolts, caps, clamps, relay --- */}
      <TextDecal text="SUZUKI" width={0.06} height={0.012} pos={[0.115, 0.386, 0.1475]} color="#2b241b" italic={false} weight={800} letterSpacing={0.04} />
      <Cyl radius={0.012} height={0.014} pos={[0.152, 0.312, 0.146]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.steelDark} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i / 8) * Math.PI * 2 + 0.2;
        return <Bolt key={`lb${i}`} pos={[0.1 + Math.cos(a) * 0.071, 0.33 + Math.sin(a) * 0.071, -0.1528]} rot={[Math.PI / 2, 0, 0]} r={0.005} h={0.012} mat={MAT.steel} />;
      })}
      <TextDecal text="SUZUKI" width={0.082} height={0.017} pos={[0.01, 0.352, -0.1578]} rot={[0, Math.PI, 0]} color="#8f979c" italic={false} weight={800} letterSpacing={0.04} />
      {([-1, 1] as const).map((s) => (
        <group key={`cb${s}`}>
          {[0.02, 0.08, 0.14, 0.2, 0.26, 0.3].map((x) => (
            <Bolt key={x} pos={[x, 0.228, s * 0.121]} rot={[Math.PI / 2, 0, 0]} r={0.0045} h={0.01} mat={MAT.steel} />
          ))}
          <Bolt pos={[0.31, 0.43, s * 0.117]} rot={[Math.PI / 2, 0, 0]} r={0.008} h={0.014} mat={MAT.steel} />
          <Bolt pos={[0.1, 0.268, s * 0.127]} rot={[Math.PI / 2, 0, 0]} r={0.008} h={0.014} mat={MAT.steel} />
        </group>
      ))}
      {/* coolant hose clamps */}
      <Cyl radius={0.0145} height={0.011} pos={[0.418, 0.746, 0.05]} rot={[0, 0, 1.2]} radial={12} mat={MAT.steelDark} />
      <Cyl radius={0.0145} height={0.011} pos={[0.335, 0.688, 0.05]} rot={[0, 0, 2.2]} radial={12} mat={MAT.steelDark} />
      <Cyl radius={0.0145} height={0.011} pos={[0.402, 0.471, -0.067]} rot={[0, 0, 2.25]} radial={12} mat={MAT.steelDark} />
      <Cyl radius={0.0145} height={0.011} pos={[0.292, 0.445, -0.074]} rot={[0, 0, 1.86]} radial={12} mat={MAT.steelDark} />
      {/* oil drain plug + starter relay with cable */}
      <Cyl radius={0.009} height={0.014} pos={[0.19, 0.222, 0.02]} radial={8} mat={MAT.steel} />
      <RB size={[0.06, 0.045, 0.065]} pos={[-0.09, 0.545, 0.088]} radius={0.01} mat={MAT.plasticBlack} />
      <RB size={[0.03, 0.014, 0.03]} pos={[-0.09, 0.574, 0.088]} radius={0.004} mat={MAT.lensRed} />
      <Tube points={[[-0.09, 0.576, 0.088], [-0.04, 0.55, 0.092], [0.03, 0.5, 0.096], [0.08, 0.42, 0.1]]} radius={0.004} mat={MAT.hose} segments={14} radial={6} />
      {/* breather hose from crankcase to airbox */}
      <Tube points={[[0.03, 0.235, -0.09], [-0.06, 0.3, -0.102], [-0.12, 0.42, -0.1], [-0.13, 0.55, -0.085]]} radius={0.0055} mat={MAT.hose} segments={18} radial={6} />
    </group>
  );
}

function BellyPan({ mat }: { mat: Mat }) {
  // Slim matte-black skid plate hugging the engine underside (photo).
  const shape = smoothShape(
    [
      [0.405, 0.335],
      [0.425, 0.275],
      [0.39, 0.205],
      [0.325, 0.17],
      [0.17, 0.158],
      [0.04, 0.163],
      [-0.06, 0.19],
      [-0.085, 0.235],
      [-0.03, 0.27],
      [0.1, 0.3],
      [0.25, 0.322],
    ],
    true,
  );
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Extrude shape={shape} depth={0.03} mat={mat} bevel={0.007} bevelSeg={2} pos={[0, 0, s * 0.123]} />
          <Bolt pos={[0.35, 0.24, s * 0.1405]} rot={[Math.PI / 2, 0, 0]} r={0.0045} h={0.008} mat={MAT.steel} />
          <Bolt pos={[0.08, 0.18, s * 0.1405]} rot={[Math.PI / 2, 0, 0]} r={0.0045} h={0.008} mat={MAT.steel} />
        </group>
      ))}
      <RB size={[0.45, 0.016, 0.2]} pos={[0.165, 0.156, 0]} rot={[0, 0, 0.02]} radius={0.006} mat={mat} />
      <RB size={[0.026, 0.15, 0.2]} pos={[0.408, 0.27, 0]} rot={[0, 0, 0.34]} radius={0.008} mat={mat} />
      {/* slim vent slots on the front of the skid plate */}
      {[-0.05, 0, 0.05].map((z) => (
        <RB key={z} size={[0.1, 0.028, 0.006]} pos={[0.365, 0.255, z]} rot={[0, 0, 0.34]} radius={0.003} mat={MAT.plasticMatte} />
      ))}
      <Bolt pos={[0.405, 0.3, 0.068]} rot={[Math.PI / 2, 0, 0]} r={0.005} h={0.012} mat={MAT.steel} />
      <Bolt pos={[0.405, 0.3, -0.068]} rot={[Math.PI / 2, 0, 0]} r={0.005} h={0.012} mat={MAT.steel} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Exhaust: header under the engine, black right-side muffler with a   */
/* brushed heat shield and a silver end cap (stock)                    */
/* ------------------------------------------------------------------ */

function Exhaust({ mode }: { mode: 'stock' | 'short' | 'race' | 'removed' }) {
  if (mode === 'removed') return null;
  const short = mode === 'short';
  const race = mode === 'race';
  const canLen = race ? 0.27 : short ? 0.32 : 0.45;
  const startX = race ? -0.16 : -0.135;
  const endX = startX - canLen;
  const cy = race ? 0.415 : short ? 0.4 : 0.388;
  const cz = 0.208;
  // The can rises towards the tail: negative Z rotation lifts the rear (-X) end.
  const tilt = race ? -0.22 : short ? -0.19 : -0.17;
  // stock: black satin muffler with a brushed heat shield and silver end cap
  const canMat = race ? metal('#7a756d', 0.3, 0.85) : short ? metal('#b9bec2', 0.32, 0.9) : M_CAN;
  const shieldMat = race ? MAT.heatShieldGold : metal('#b6bbbf', 0.32, 0.9);
  const capMat = race ? MAT.titanium : metal('#c3c7ca', 0.28, 0.92);
  return (
    <group>
      {/* header from cylinder head, under the engine, up to the muffler */}
      <Tube
        points={[
          [0.36, 0.6, 0.03],
          [0.435, 0.55, 0.07],
          [0.45, 0.42, 0.105],
          [0.385, 0.26, 0.112],
          [0.22, 0.2, 0.12],
          [0.04, 0.225, 0.155],
          [-0.11, 0.3, 0.195],
        ]}
        radius={0.021}
        mat={M_HEADER}
        segments={44}
        radial={12}
      />
      <RB size={[0.022, 0.082, 0.082]} pos={[0.37, 0.604, 0.032]} radius={0.008} mat={MAT.steelDark} />
      <Bolt pos={[0.36, 0.63, 0.058]} rot={[0, 0, Math.PI / 2]} r={0.006} h={0.026} mat={MAT.steel} />
      <Bolt pos={[0.36, 0.584, 0.01]} rot={[0, 0, Math.PI / 2]} r={0.006} h={0.026} mat={MAT.steel} />
      <Spring a={[0.384, 0.59, 0.044]} b={[0.402, 0.57, 0.055]} r={0.0055} coils={5} />
      <Spring a={[0.388, 0.602, 0.02]} b={[0.406, 0.585, 0.03]} r={0.005} coils={5} />
      <Rod a={[0.24, 0.43, 0.1]} b={[0.235, 0.5, 0.09]} r={0.006} mat={MAT.steelDark} radial={8} />
      {/* O2 sensor in the header with wiring up under the tank */}
      <Cyl radius={0.009} height={0.03} pos={[0.443, 0.503, 0.093]} rot={[0.5, 0, -0.55]} radial={10} mat={MAT.steelDark} />
      <Tube points={[[0.448, 0.52, 0.1], [0.44, 0.6, 0.085], [0.42, 0.66, 0.05], [0.385, 0.69, 0.02]]} radius={0.003} mat={MAT.hose} segments={16} radial={6} />
      {/* muffler can */}
      <group position={[(startX + endX) / 2, cy, cz]} rotation={[0, 0, tilt]}>
        {/* oval three-dimensional can body */}
        <Cyl radius={0.056} height={canLen} pos={[0, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={30} mat={canMat} scale={[1.08, 1, 1.0]} />
        {/* front cap towards the engine + clamp band */}
        <Cyl radius={0.05} height={0.03} pos={[canLen / 2 - 0.016, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={24} mat={MAT.plasticMatte} scale={[1.06, 1, 1.0]} />
        <Cyl radius={0.06} height={0.012} pos={[canLen / 2 - 0.04, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={28} mat={capMat} scale={[1.07, 1, 1.02]} />
        <Bolt pos={[canLen / 2 - 0.04, 0.062, 0.02]} rot={[0, 0, 0]} r={0.0045} h={0.012} mat={MAT.steel} />
        {/* silver end cap, rim ring and oval outlet */}
        <Cyl radius={0.054} height={0.034} pos={[-canLen / 2 + 0.014, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={28} mat={capMat} scale={[1.08, 1, 1.02]} />
        <Ring radius={0.053} tube={0.006} pos={[-canLen / 2 - 0.003, 0, 0]} rot={[0, Math.PI / 2, 0]} radial={10} tubular={34} mat={MAT.steelDark} />
        <Cyl radius={0.031} height={0.02} pos={[-canLen / 2 - 0.012, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={22} mat={MAT.plasticBlack} scale={[1.12, 1, 1.0]} />
        {/* brushed heat shield wrapped on the upper outer face */}
        {!race && (
          <>
            <RB
              size={[canLen * 0.5, 0.008, 0.05]}
              pos={[canLen * 0.1, 0.036, 0.04]}
              rot={[-0.72, 0, 0]}
              radius={0.003}
              mat={shieldMat}
            />
            <Bolt pos={[canLen * 0.1 - 0.075, 0.05, 0.0445]} rot={[-0.72, 0, 0]} r={0.005} h={0.012} mat={MAT.steelDark} />
            <Bolt pos={[canLen * 0.1 + 0.075, 0.05, 0.0445]} rot={[-0.72, 0, 0]} r={0.005} h={0.012} mat={MAT.steelDark} />
            {[-0.045, -0.015, 0.015, 0.045].map((dx) => (
              <RB
                key={`v${dx}`}
                size={[0.022, 0.004, 0.006]}
                pos={[canLen * 0.1 + dx, 0.061 - dx * 0.06, 0.052]}
                rot={[-0.3, 0, 0]}
                radius={0.002}
                mat={MAT.plasticBlack}
              />
            ))}
          </>
        )}
        {/* belly-side seam and rivets on the outer face */}
        {[-0.1, 0.0, 0.1].map((dx) => (
          <Bolt key={`rv${dx}`} pos={[dx, -0.02, 0.057]} rot={[Math.PI / 2, 0, 0]} r={0.004} h={0.01} mat={MAT.steelDark} />
        ))}
      </group>
      {/* hanger bracket + clamp */}
      <Rod a={[-0.36, 0.445, 0.17]} b={[-0.35, 0.505, 0.212]} r={0.009} mat={MAT.steelDark} radial={8} />
      <RB size={[0.05, 0.065, 0.014]} pos={[-0.352, 0.515, 0.218]} radius={0.008} mat={MAT.steelDark} />
      <Bolt pos={[-0.352, 0.515, 0.228]} rot={[Math.PI / 2, 0, 0]} r={0.006} h={0.012} mat={MAT.steel} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Front fender (black, raised adventure blade over the 19" tyre)       */
/* ------------------------------------------------------------------ */

function FrontFender({ short, mat }: { short: boolean; mat: Mat }) {
  // Slim black adventure blade hugging the 19" tyre closely (photo: wraps from the
  // front down near the axle up over the crown to the rear of the tyre).
  // Photo-measured blade: rises behind the fork (≈159°), crowns the tyre and ends in a long
  // pointed tip ahead of the wheel (≈57°). The old arc reached down to the tyre front.
  const a0 = short ? 1.02 : 0.99;
  const a1 = short ? 2.42 : 2.78;
  const rO = 0.364;
  const rI = 0.35;
  const boltAngles = short ? [1.2, 1.65, 2.05] : [1.25, 1.75, 2.25];
  return (
    <group>
      <Extrude shape={arcShape(FRONT_X, F_Y, rO, rI, a0, a1)} depth={0.136} mat={mat} bevel={0.009} bevelSeg={2} />
      <Extrude shape={arcShape(FRONT_X, F_Y, rO + 0.009, rI + 0.008, a0 + 0.34, a1 - 0.32)} depth={0.05} mat={mat} bevel={0.007} bevelSeg={2} />
      {/* slim side ridges */}
      {([-1, 1] as const).map((s) => (
        <Extrude key={s} shape={arcShape(FRONT_X, F_Y, rO + 0.001, rI + 0.011, a0 + 0.1, a1 - 0.1)} depth={0.01} mat={mat} bevel={0.004} bevelSeg={2} pos={[0, 0, s * 0.063]} />
      ))}
      {/* rear fender bridge to the fork legs */}
      <RB size={[0.12, 0.022, 0.15]} pos={[0.535, 0.645, 0]} rot={[0, 0, 0.66]} radius={0.008} mat={MAT.plasticMatte} />
      {([-1, 1] as const).map((s) => (
        <group key={s}>
          <Bolt pos={[0.522, 0.654, s * 0.074]} rot={[0, 0, 0.66]} r={0.006} h={0.02} mat={MAT.steelDark} />
          {boltAngles.map((a) => (
            <Bolt
              key={a}
              pos={[FRONT_X + Math.cos(a) * rO, F_Y + Math.sin(a) * rO, s * 0.07]}
              rot={[Math.PI / 2, 0, 0]}
              r={0.004}
              h={0.008}
              mat={MAT.steel}
            />
          ))}
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Front headlight: slim vertical LED cluster (stock) / round lamp (alt) */
/* ------------------------------------------------------------------ */

const LAMP_LENS = glass('#dfe9ee', 0.34, 0.04);

const LAMP_GLASS = glass('#e7f0f4', 0.4, 0.04);

function FrontLamp({ round }: { round: boolean }) {
  if (round) {
    return (
      <group position={[0.564, 1.03, 0]} scale={0.64}>
        {/* black housing pod with ribbed back shell */}
        <RB size={[0.07, 0.15, 0.12]} pos={[-0.055, 0, 0]} radius={0.022} mat={M_COWL} />
        <Cyl radius={0.098} height={0.085} pos={[-0.005, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={36} mat={MAT.plasticBlack} />
        {/* chrome trim ring + dark inner bezel */}
        <Ring radius={0.085} tube={0.0065} pos={[0.037, 0, 0]} rot={[0, Math.PI / 2, 0]} radial={12} tubular={44} mat={MAT.chrome} />
        <Cyl radius={0.079} height={0.012} pos={[0.032, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={34} mat={MAT.aluDark} />
        {/* clear lens with LED ring DRL, polished reflector ring and central projector */}
        <Cyl radius={0.073} height={0.012} pos={[0.043, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={34} mat={LAMP_GLASS} />
        <Ring radius={0.06} tube={0.0045} pos={[0.049, 0, 0]} rot={[0, Math.PI / 2, 0]} radial={10} tubular={40} mat={MAT.aluPolished} />
        <Ring radius={0.051} tube={0.0032} pos={[0.05, 0, 0]} rot={[0, Math.PI / 2, 0]} radial={8} tubular={40} arc={Math.PI * 1.35} mat={MAT.ledWhite} />
        <Cyl radius={0.027} height={0.02} pos={[0.046, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={22} mat={MAT.chrome} />
        <Cyl radius={0.017} height={0.01} pos={[0.055, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={20} mat={MAT.ledBright} />
        {[0.6, 2.2, 3.8, 5.4].map((a) => (
          <Bolt key={a} pos={[0.034, Math.cos(a) * 0.092, Math.sin(a) * 0.092]} rot={[0, 0, Math.PI / 2]} r={0.0045} h={0.012} mat={MAT.steelDark} />
        ))}
      </group>
    );
  }
  // Stock: compact round LED headlight set flush into the front of the slim black cowl.
  return (
    <group position={[0.582, 1.032, 0]} scale={0.92}>
      {/* black housing ring bolted to the cowl nose */}
      <Cyl radius={0.058} height={0.034} pos={[-0.012, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={30} mat={M_COWL2} />
      <Ring radius={0.051} tube={0.0065} pos={[0.006, 0, 0]} rot={[0, Math.PI / 2, 0]} radial={10} tubular={36} mat={MAT.steelDark} />
      {/* clear lens, polished reflector, LED DRL ring and central projector */}
      <Cyl radius={0.046} height={0.012} pos={[0.011, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={30} mat={LAMP_GLASS} />
      <Cyl radius={0.037} height={0.01} pos={[0.013, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={28} mat={MAT.chrome} />
      <Ring radius={0.031} tube={0.0032} pos={[0.0185, 0, 0]} rot={[0, Math.PI / 2, 0]} radial={8} tubular={30} mat={MAT.ledPos} />
      <Cyl radius={0.019} height={0.01} pos={[0.0175, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={22} mat={MAT.aluPolished} />
      <Cyl radius={0.012} height={0.008} pos={[0.0235, 0, 0]} rot={[0, 0, Math.PI / 2]} radial={18} mat={MAT.ledBright} />
      {/* bezel screws */}
      {[0.7, 2.3, 3.9, 5.5].map((a) => (
        <Bolt key={a} pos={[0.003, Math.cos(a) * 0.054, Math.sin(a) * 0.054]} rot={[0, 0, Math.PI / 2]} r={0.004} h={0.01} mat={MAT.steelDark} />
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Windscreen: tall clear curved screen, top at y = 1.355              */
/* ------------------------------------------------------------------ */

const SCREEN_MAT = glass('#d6e4ea', 0.27, 0.04);

function screenPoint(u: number, t: number): Vec3 {
  // Tall clear screen sitting on the front of the cowl top (≈0.566, 1.070) and
  // leaning back with a strong rake to (≈0.451, 1.355).
  const y = 1.070 + 0.285 * t;
  const xc = 0.566 - 0.105 * Math.pow(t, 0.95) - 0.01 * t * t;
  const hw = 0.116 - 0.028 * t + 0.008 * Math.sin(Math.PI * Math.min(1, t * 1.15));
  const x = xc - 0.03 * u * u * (0.15 + 0.85 * t);
  return [x, y, u * hw];
}

function Windscreen() {
  const geo = useMemo(() => {
    const ROWS = 9;
    const COLS = 12;
    const pos: number[] = [];
    const idx: number[] = [];
    for (let r = 0; r <= ROWS; r++) {
      for (let c = 0; c <= COLS; c++) {
        const p = screenPoint((c / COLS) * 2 - 1, r / ROWS);
        pos.push(p[0], p[1], p[2]);
      }
    }
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const a = r * (COLS + 1) + c;
        const b = a + 1;
        const d = a + COLS + 1;
        const e = d + 1;
        idx.push(a, d, b, b, d, e);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, []);
  const topEdge: Vec3[] = [];
  for (let c = 0; c <= 10; c++) topEdge.push(screenPoint((c / 10) * 2 - 1, 1));
  const edgeMat = MAT.plasticBlack;
  return (
    <group>
      <mesh geometry={geo} material={SCREEN_MAT} />
      <Tube points={topEdge} radius={0.0045} mat={edgeMat} segments={30} radial={8} />
      {([-1, 1] as const).map((s) => {
        const side: Vec3[] = [];
        for (let r = 0; r <= 8; r++) side.push(screenPoint(s, r / 8));
        return <Tube key={s} points={side} radius={0.004} mat={edgeMat} segments={24} radial={6} />;
      })}
      {/* dark base trim tying the screen into the cowl top */}
      <RB size={[0.03, 0.016, 0.165]} pos={[0.558, 1.082, 0]} rot={[0, 0, 0.26]} radius={0.007} mat={edgeMat} />
      {/* two black mounting brackets with bolts behind the screen */}
      {([-1, 1] as const).map((s) => (
        <group key={`br${s}`}>
          <RB size={[0.01, 0.036, 0.012]} pos={[0.55, 1.1, s * 0.046]} rot={[0, 0, 0.3]} radius={0.004} mat={MAT.plasticBlack} />
          <Bolt pos={[0.553, 1.112, s * 0.046 + 0.007]} rot={[0, 0, 0.3]} r={0.005} h={0.014} mat={MAT.steel} />
          <Bolt pos={[0.563, 1.083, s * 0.046 + 0.007]} rot={[0, 0, 0.3]} r={0.005} h={0.014} mat={MAT.steel} />
        </group>
      ))}
      {/* upper screen bolts with dark rubber washers */}
      {([-1, 1] as const).map((s) => (
        <group key={`ub${s}`}>
          <RB size={[0.012, 0.016, 0.016]} pos={[0.497, 1.236, s * 0.048]} rot={[0, 0, 0.34]} radius={0.004} mat={MAT.plasticBlack} />
          <Bolt pos={[0.499, 1.237, s * 0.048]} rot={[0, 0, 1.22]} r={0.005} h={0.016} mat={MAT.steel} />
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Main model                                                          */
/* ------------------------------------------------------------------ */

export function SuzukiVStrom({ state, decor, selectedSlot, onSelectSlot }: KitProps) {
  const liv = liveryFor(META, decor);
  const mPrimary = paint(liv.primary, { metal: 0.12, rough: 0.34 });
  const mAccent = paint(liv.accent, { metal: 0.4, rough: 0.34 });
  const mCowl = M_COWL;
  const pick = (slot: string) => ({ slot, selectedSlot, onSelectSlot });

  const wheelsOn = state.wheels !== 'removed';
  const spokeAlt = state.wheels === 'alt';
  const tyresOn = state.tires !== 'removed';
  const tyreKind: TyreKind = state.tires === 'alt' ? 'street' : 'dual';
  const brakesOn = state.brakes !== 'removed';
  const waveAlt = state.brakes === 'alt';
  const forkOn = state.suspension !== 'removed';
  const forkGold = state.suspension === 'alt';
  const barsOn = state.handlebar !== 'removed';
  const barsClip = state.handlebar === 'alt';
  const mirrorsOn = state.mirrors !== 'removed' && barsOn;
  const mirrorsAlt = state.mirrors === 'alt';
  const lightingOn = state.lighting !== 'removed';
  const lightRound = state.lighting === 'alt';
  const bodyOn = state.bodywork !== 'removed';
  const naked = state.bodywork === 'alt';
  const seatOn = state.seat !== 'removed';
  const seatAlt = state.seat === 'alt';
  const fenderOn = state.fender !== 'removed';
  const fenderShort = state.fender === 'alt';
  const driveOn = state.drivetrain !== 'removed';
  const goldDrive = state.drivetrain === 'gold';
  const sprocketR = state.drivetrain === 'gear45' ? 0.111 : 0.098;

  const frontRotorR = waveAlt ? 0.162 : 0.155;
  const rearRotorR = waveAlt ? 0.126 : 0.12;
  const rimM = paint(spokeAlt ? '#c9a23a' : '#14171a', { metal: 0.55, rough: 0.34 });
  const spokeM = spokeAlt ? MAT.alu : metal('#2b3137', 0.42, 0.85);

  /* --- bodywork shapes (XY side profiles, extruded across Z) --- */
  /* Yellow tank + radiator shroud: one faceted shell measured from the product photo.
     Tank peak y≈1.02 at x≈0.06, front shoulder at (0.466, 1.00), pointed shroud tip at (0.27, 0.50). */
  const tankShape = polygon([
    [-0.150, 0.705],
    [-0.152, 0.790],
    [-0.148, 0.855],
    [-0.135, 0.900],
    [-0.115, 0.930],
    [-0.085, 0.957],
    [-0.050, 0.980],
    [-0.010, 1.000],
    [0.030, 1.010],
    [0.065, 1.016],
    [0.100, 1.012],
    [0.150, 1.003],
    [0.200, 0.995],
    [0.260, 0.986],
    [0.320, 0.981],
    [0.380, 0.986],
    [0.428, 0.998],
    [0.466, 1.000],
    [0.492, 0.986],
    [0.503, 0.958],
    [0.494, 0.915],
    [0.474, 0.880],
    [0.456, 0.835],
    [0.436, 0.800],
    [0.418, 0.730],
    [0.402, 0.665],
    [0.385, 0.600],
    [0.362, 0.545],
    [0.334, 0.51],
    [0.304, 0.494],
    [0.272, 0.506],
    [0.256, 0.55],
    [0.236, 0.598],
    [0.21, 0.635],
    [0.192, 0.68],
    [0.176, 0.722],
    [0.150, 0.752],
    [0.118, 0.773],
    [0.086, 0.791],
    [0.055, 0.798],
    [0.000, 0.806],
    [-0.040, 0.806],
    [-0.070, 0.785],
    [-0.102, 0.757],
    [-0.130, 0.730],
  ]);
  /* Rounded tank crown above the side shells (lofted along X, Y/Z superellipses). */
  const tankCrown: LoftSection[] = [
    { x: -0.15, yc: 0.854, w: 0.076, h: 0.042, n: 2.8 },
    { x: -0.10, yc: 0.898, w: 0.110, h: 0.052, n: 3.0 },
    { x: -0.03, yc: 0.920, w: 0.144, h: 0.084, n: 3.1 },
    { x: 0.05, yc: 0.928, w: 0.16, h: 0.092, n: 3.2 },
    { x: 0.15, yc: 0.918, w: 0.166, h: 0.088, n: 3.2 },
    { x: 0.27, yc: 0.902, w: 0.162, h: 0.086, n: 3.2 },
    { x: 0.38, yc: 0.900, w: 0.15, h: 0.086, n: 3.0 },
    { x: 0.45, yc: 0.918, w: 0.126, h: 0.082, n: 2.8 },
    { x: 0.495, yc: 0.918, w: 0.096, h: 0.064, n: 2.6 },
    { x: 0.52, yc: 0.912, w: 0.062, h: 0.042, n: 2.4 },
  ];
  /* Matte black knee inset with honeycomb embossing under the rear half of the tank. */
  const kneeShape = polygon([
    [-0.128, 0.722],
    [-0.106, 0.764],
    [-0.058, 0.792],
    [0.002, 0.808],
    [0.058, 0.798],
    [0.118, 0.773],
    [0.152, 0.75],
    [0.18, 0.722],
    [0.214, 0.65],
    [0.226, 0.592],
    [0.15, 0.57],
    [0.06, 0.582],
    [-0.02, 0.62],
    [-0.088, 0.67],
  ]);
  /* Drei schmale, dunkle Lüftungsschlitze auf dem matten Kniepanel (statt Wabenraster). */
  const kneeSlots: [number, number][] = [
    [0.065, 0.7],
    [0.095, 0.668],
    [0.125, 0.638],
  ];
  /* Matte black inner shroud backing closing the gap between shell, radiator and frame. */
  const shroudBack = polygon([
    [0.192, 0.6],
    [0.25, 0.506],
    [0.306, 0.548],
    [0.362, 0.66],
    [0.42, 0.79],
    [0.452, 0.86],
    [0.38, 0.858],
    [0.298, 0.742],
    [0.228, 0.64],
  ]);
  /* Yellow beak: thick wedge rising to the tank-front shoulder (y ≈ 1.00 at x 0.46)
     and tapering to a point above the front wheel (photo tip ≈ (0.735, 0.800)). */
  const beakSections: LoftSection[] = [
    { x: 0.44, yc: 0.945, w: 0.135, h: 0.055, n: 2.8 },
    { x: 0.50, yc: 0.908, w: 0.125, h: 0.067, n: 2.7 },
    { x: 0.54, yc: 0.887, w: 0.112, h: 0.061, n: 2.6 },
    { x: 0.58, yc: 0.870, w: 0.098, h: 0.045, n: 2.5 },
    { x: 0.62, yc: 0.851, w: 0.078, h: 0.030, n: 2.4 },
    { x: 0.66, yc: 0.828, w: 0.056, h: 0.018, n: 2.3 },
    { x: 0.70, yc: 0.810, w: 0.036, h: 0.011, n: 2.2 },
    { x: 0.735, yc: 0.800, w: 0.012, h: 0.0035, n: 2.0 },
  ];
  /* Large matte black mid side panel bridging tank and seat. */
  const midPanelShape = polygon([
    [-0.600, 0.822],
    [-0.592, 0.755],
    [-0.558, 0.700],
    [-0.495, 0.660],
    [-0.40, 0.640],
    [-0.30, 0.628],
    [-0.2, 0.614],
    [-0.06, 0.574],
    [0.055, 0.604],
    [0.075, 0.7],
    [0.04, 0.79],
    [-0.1, 0.8],
    [-0.3, 0.8],
    [-0.42, 0.8],
    [-0.50, 0.808],
    [-0.565, 0.815],
  ]);
  /* Small yellow / blue slash insert on the black mid flank under the pillion seat (photo x≈-0.55..-0.45). */
  const tailSlashY = polygon([
    [-0.549, 0.752],
    [-0.535, 0.767],
    [-0.445, 0.687],
    [-0.459, 0.672],
  ]);
  const tailSlashB = polygon([
    [-0.535, 0.767],
    [-0.523, 0.778],
    [-0.431, 0.698],
    [-0.445, 0.688],
  ]);
  /* Compact black adventure cowl with the pointed rear fin behind the screen (photo tip ≈ (0.435, 1.20)). */
  const cowlCoreShape = polygon([
    [0.452, 0.955],
    [0.430, 1.000],
    [0.412, 1.040],
    [0.426, 1.090],
    [0.424, 1.145],
    [0.436, 1.198],
    [0.472, 1.172],
    [0.510, 1.132],
    [0.548, 1.100],
    [0.574, 1.070],
    [0.590, 1.035],
    [0.592, 0.990],
    [0.578, 0.955],
    [0.552, 0.930],
    [0.508, 0.920],
    [0.468, 0.925],
  ]);
  /* Faceted side cheeks flanking the lamp and blending into the tank. */
  const cowlWingShape = polygon([
    [0.462, 0.985],
    [0.476, 1.045],
    [0.5, 1.09],
    [0.53, 1.108],
    [0.556, 1.09],
    [0.564, 1.03],
    [0.548, 0.982],
    [0.506, 0.958],
  ]);
  /* Black tail side cover under the pillion seat. */
  const tailShape = polygon([
    [-0.455, 0.886],
    [-0.52, 0.9],
    [-0.6, 0.908],
    [-0.69, 0.905],
    [-0.755, 0.892],
    [-0.72, 0.858],
    [-0.64, 0.835],
    [-0.565, 0.82],
    [-0.505, 0.818],
    [-0.46, 0.84],
  ]);
  const holderShape = smoothShape(
    [
      [-0.88, 0.885],
      [-0.985, 0.865],
      [-1.03, 0.79],
      [-1.045, 0.7],
      [-1.045, 0.45],
      [-1.018, 0.41],
      [-0.985, 0.45],
      [-0.995, 0.64],
      [-0.955, 0.71],
      [-0.9, 0.755],
      [-0.84, 0.8],
    ],
    true,
  );
  const hgShape = (s: 1 | -1) =>
    smoothShape(
      (
        [
          [0.36, 0.295],
          [0.42, 0.315],
          [0.465, 0.37],
          [0.45, 0.435],
          [0.40, 0.465],
          [0.34, 0.46],
          [0.30, 0.42],
          [0.325, 0.36],
        ] as [number, number][]
      ).map(([x, z]) => [x, z * s] as [number, number]),
      true,
    );
  const mirrorShape = smoothShape(
    [
      [-0.068, 0.012],
      [-0.045, 0.04],
      [0.02, 0.046],
      [0.072, 0.016],
      [0.072, -0.016],
      [0.035, -0.042],
      [-0.035, -0.04],
      [-0.066, -0.015],
    ],
    true,
  );
  /* Seat heights measured from the photo: rider dip 0.837 m, raised pillion hump up to 0.965 m. */
  const riderSeat: LoftSection[] = seatAlt
    ? [
        { x: -0.045, yc: 0.872, w: 0.125, h: 0.042, n: 2.8 },
        { x: -0.14, yc: 0.866, w: 0.148, h: 0.042, n: 2.8 },
        { x: -0.27, yc: 0.853, w: 0.148, h: 0.04, n: 2.8 },
        { x: -0.39, yc: 0.86, w: 0.138, h: 0.04, n: 2.8 },
        { x: -0.47, yc: 0.872, w: 0.122, h: 0.038, n: 2.8 },
      ]
    : [
        { x: -0.045, yc: 0.862, w: 0.115, h: 0.034, n: 2.8 },
        { x: -0.11, yc: 0.856, w: 0.138, h: 0.032, n: 2.8 },
        { x: -0.22, yc: 0.822, w: 0.148, h: 0.03, n: 2.8 },
        { x: -0.32, yc: 0.812, w: 0.142, h: 0.028, n: 2.8 },
        { x: -0.43, yc: 0.838, w: 0.124, h: 0.032, n: 2.8 },
        { x: -0.49, yc: 0.842, w: 0.112, h: 0.03, n: 2.8 },
      ];
  const pillionSeat: LoftSection[] = seatAlt
    ? [
        { x: -0.47, yc: 0.952, w: 0.118, h: 0.036, n: 2.8 },
        { x: -0.55, yc: 0.962, w: 0.124, h: 0.04, n: 2.8 },
        { x: -0.66, yc: 0.962, w: 0.112, h: 0.04, n: 2.8 },
        { x: -0.77, yc: 0.95, w: 0.088, h: 0.034, n: 2.6 },
        { x: -0.835, yc: 0.93, w: 0.062, h: 0.026, n: 2.5 },
      ]
    : [
        { x: -0.485, yc: 0.895, w: 0.112, h: 0.026, n: 2.8 },
        { x: -0.55, yc: 0.915, w: 0.118, h: 0.036, n: 2.8 },
        { x: -0.68, yc: 0.925, w: 0.112, h: 0.04, n: 2.8 },
        { x: -0.79, yc: 0.918, w: 0.09, h: 0.038, n: 2.6 },
        { x: -0.845, yc: 0.9, w: 0.06, h: 0.028, n: 2.5 },
      ];

  /** Top surface height of a lofted seat at (x, z) — for stitched seams that hug the foam. */
  const seatTop = (sections: LoftSection[], x: number, z: number): number => {
    const secs = [...sections].sort((a, b) => a.x - b.x);
    let k = 0;
    while (k < secs.length - 2 && x > secs[k + 1].x) k++;
    const a = secs[k];
    const b = secs[k + 1];
    const t = Math.max(0, Math.min(1, (x - a.x) / (b.x - a.x)));
    const yc = a.yc + (b.yc - a.yc) * t;
    const w = a.w + (b.w - a.w) * t;
    const h = a.h + (b.h - a.h) * t;
    const n = b.n ?? 2.8;
    const q = Math.min(1, Math.abs(z) / w);
    return yc + h * Math.pow(Math.max(0, 1 - Math.pow(q, n)), 1 / n);
  };

  return (
    <group name="kit-suzuki-v-strom-250sx">
      <Frame />

      {/* ------------------------------ Engine ------------------------------ */}
      <Engine />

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
              rimWidth={0.064}
              hubWidth={0.12}
              tyre={null}
              rimStyle={spokeAlt ? 'spoke' : 'cast'}
              castDesign="gixxer"
              rimMat={rimM}
              rimColor={spokeAlt ? '#c9a23a' : '#14171a'}
              spokeMat={spokeM}
              spokeColor={spokeAlt ? '#d8b24a' : '#2a3036'}
              hubMat={MAT.steelDark}
              hubColor="#2b3035"
              machinedMat={MAT.aluDark}
            />
            <Wheel
              x={REAR_X}
              y={R_Y}
              outerR={R_OUT}
              rimR={R_RIM}
              width={0.14}
              rimWidth={0.094}
              hubWidth={0.13}
              tyre={null}
              rimStyle={spokeAlt ? 'spoke' : 'cast'}
              castDesign="gixxer"
              rimMat={rimM}
              rimColor={spokeAlt ? '#c9a23a' : '#14171a'}
              spokeMat={spokeM}
              spokeColor={spokeAlt ? '#d8b24a' : '#2a3036'}
              hubMat={MAT.steelDark}
              hubColor="#2b3035"
              machinedMat={MAT.aluDark}
            />
            {/* tyre valves */}
            <Cyl radius={0.0035} height={0.03} pos={[FRONT_X, F_Y + F_RIM + 0.012, 0.026]} rot={[0.5, 0, 0]} radial={8} mat={MAT.steelDark} />
            <Cyl radius={0.0035} height={0.03} pos={[REAR_X, R_Y + R_RIM + 0.012, 0.036]} rot={[0.5, 0, 0]} radial={8} mat={MAT.steelDark} />
          </>
        )}
      </PickGroup>

      <PickGroup {...pick('tires')}>
        {tyresOn && (
          <>
            <Tyre x={FRONT_X} y={F_Y} outerR={F_OUT} rimR={F_RIM} width={0.1} kind={tyreKind} />
            <Tyre x={REAR_X} y={R_Y} outerR={R_OUT} rimR={R_RIM} width={0.14} kind={tyreKind} />
          </>
        )}
      </PickGroup>

      {/* ------------------------------ Brakes ------------------------------ */}
      <PickGroup {...pick('brakes')}>
        {brakesOn && (
          <>
            <BrakeDisc x={FRONT_X} y={F_Y} z={-0.07} radius={frontRotorR} wave={waveAlt} carrierMat={MAT.aluBlack} />
            <Caliper x={FRONT_X} y={F_Y} z={-0.104} radius={frontRotorR} angleDeg={150} mat={waveAlt ? MAT.caliperGold : MAT.caliperBlack} />
            <BrakeDisc x={REAR_X} y={R_Y} z={0.08} radius={rearRotorR} wave={waveAlt} carrierMat={MAT.aluBlack} />
            <Caliper x={REAR_X} y={R_Y} z={0.104} radius={rearRotorR} angleDeg={42} mat={waveAlt ? MAT.caliperGold : MAT.caliperBlack} />
            <Ring radius={0.05} tube={0.004} pos={[FRONT_X, F_Y, -0.056]} radial={6} tubular={40} mat={MAT.steelDark} />
            <Ring radius={0.05} tube={0.004} pos={[REAR_X, R_Y, 0.068]} radial={6} tubular={40} mat={MAT.steelDark} />
            {/* front brake hose along the left fork leg */}
            <Tube
              points={[
                [0.33, 1.04, -0.27],
                [0.4, 0.93, -0.17],
                [0.5, 0.76, -0.125],
                [0.6, 0.56, -0.122],
                [0.66, 0.43, -0.09],
                [0.703, 0.375, -0.094],
              ]}
              radius={0.0045}
              mat={MAT.hose}
              segments={34}
              radial={6}
            />
            <Bolt pos={[0.703, 0.375, -0.096]} rot={[0.6, 0, 0.4]} r={0.007} h={0.02} mat={MAT.steel} />
            {/* rear brake hose, clips and rear ABS sensor cable */}
            <Tube
              points={[
                [-0.02, 0.47, 0.125],
                [-0.2, 0.42, 0.115],
                [-0.45, 0.39, 0.1],
                [-0.66, 0.35, 0.09],
                [-0.71, 0.335, 0.092],
              ]}
              radius={0.0042}
              mat={MAT.hose}
              segments={26}
              radial={6}
            />
            <RB size={[0.022, 0.014, 0.012]} pos={[-0.36, 0.402, 0.103]} radius={0.004} mat={MAT.plasticBlack} />
            <Bolt pos={[-0.36, 0.4, 0.11]} rot={[Math.PI / 2, 0, 0]} r={0.004} h={0.008} mat={MAT.steel} />
            <RB size={[0.026, 0.02, 0.014]} pos={[-0.6, 0.315, 0.086]} radius={0.004} mat={MAT.plasticBlack} />
            <Tube
              points={[[-0.6, 0.31, 0.08], [-0.5, 0.36, 0.075], [-0.36, 0.42, 0.07], [-0.15, 0.47, 0.06], [-0.02, 0.49, 0.05]]}
              radius={0.003}
              mat={MAT.hose}
              segments={22}
              radial={6}
            />
            <Bolt pos={[-0.712, 0.336, 0.09]} rot={[Math.PI / 2, 0, 0]} r={0.006} h={0.016} mat={MAT.steel} />
          </>
        )}
      </PickGroup>

      {/* ------------------------------ Suspension ------------------------------ */}
      <PickGroup {...pick('suspension')}>
        {forkOn && (
          <>
            <FrontFork
              axleX={FRONT_X}
              axleY={F_Y}
              rakeDeg={RAKE}
              length={FORK_LEN}
              usd={false}
              legOffset={LEG}
              upperMat={forkGold ? MAT.gold : metal('#2c3238', 0.36, 0.85)}
              lowerMat={MAT.blackAno}
              clampMat={MAT.aluBlack}
              capMat={MAT.steelDark}
              gaiters="none"
              guards="none"
              clampTop={0.93}
              clampLow={0.76}
            />
            {/* slim black fork protectors on the lower legs */}
            {([-1, 1] as const).map((s) => {
              const p = forkPoint(FRONT_X, F_Y, RAKE, FORK_LEN, 0.2);
              return (
                <group key={s}>
                  <RB size={[0.058, 0.23, 0.018]} pos={[p[0] + 0.02, p[1], s * LEG]} rot={[0, 0, 0.471]} radius={0.008} mat={MAT.plasticMatte} />
                  <Bolt pos={[p[0] + 0.05, p[1] + 0.06, s * (LEG + 0.012)]} rot={[Math.PI / 2, 0, 0.471]} r={0.006} h={0.012} mat={MAT.steel} />
                  <Bolt pos={[p[0] + 0.036, p[1] - 0.06, s * (LEG + 0.012)]} rot={[Math.PI / 2, 0, 0.471]} r={0.006} h={0.012} mat={MAT.steel} />
                </group>
              );
            })}
            {/* amber fork reflectors */}
            {([-1, 1] as const).map((s) => (
              <Cyl key={s} radius={0.017} height={0.012} pos={[0.6, 0.49, s * (LEG - 0.02)]} rot={[0, 0, 0.3]} radial={16} mat={MAT.reflectorAmber} />
            ))}
            {/* axle ends, nuts, top caps / preload adjusters */}
            {([-1, 1] as const).map((s) => (
              <group key={`ax${s}`}>
                <Cyl radius={0.016} height={0.022} pos={[FRONT_X, F_Y, s * (LEG + 0.026)]} rot={[Math.PI / 2, 0, 0]} radial={16} mat={MAT.steelDark} />
                <Cyl radius={0.019} height={0.014} pos={[FRONT_X, F_Y, s * (LEG + 0.044)]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steel} />
                <Cyl radius={0.014} height={0.02} pos={[0.388, 0.987, s * LEG]} rot={[0, 0, 0.47]} radial={14} mat={MAT.steelDark} />
                <Cyl radius={0.007} height={0.008} pos={[0.392, 0.997, s * LEG]} rot={[0, 0, 0.47]} radial={10} mat={MAT.steel} />
              </group>
            ))}
            <Bolt pos={[0.716, F_Y, 0]} rot={[0.3, 0, Math.PI / 2]} r={0.01} h={0.014} mat={MAT.steel} />
          </>
        )}
        <Monoshock top={[-0.2, 0.735]} bottom={[-0.095, 0.445]} springMat={MAT.springWhite} bodyMat={MAT.aluDark} springRadius={0.043} reservoir reservoirSide={1} />
        {/* linkage + shock mounts, mounting bolts */}
        <Rod a={[-0.095, 0.445, -0.05]} b={[-0.16, 0.4, -0.05]} r={0.012} mat={MAT.steelDark} radial={10} />
        <Rod a={[-0.06, 0.42, -0.09]} b={[-0.06, 0.42, 0.09]} r={0.012} mat={MAT.steelDark} radial={10} />
        {([-1, 1] as const).map((s) => (
          <group key={`sb${s}`}>
            <Bolt pos={[-0.095, 0.445, s * 0.06]} rot={[Math.PI / 2, 0, 0]} r={0.009} h={0.016} mat={MAT.steel} />
            <Bolt pos={[-0.2, 0.735, s * 0.06]} rot={[Math.PI / 2, 0, 0]} r={0.009} h={0.016} mat={MAT.steel} />
            <Bolt pos={[-0.16, 0.4, s * 0.062]} rot={[Math.PI / 2, 0, 0]} r={0.008} h={0.014} mat={MAT.steel} />
          </group>
        ))}
      </PickGroup>

      {/* swingarm, chain and rear sprocket */}
      <Swingarm pivotX={PIVOT_X} pivotY={PIVOT_Y} axleX={REAR_X} axleY={R_Y} armMat={MAT.steelBlack} armWidth={0.15} armHeight={0.062} armThickness={0.032} brace chainSide={-1} adjusterMat={MAT.steel} />
      {/* swingarm pivot and rear axle nuts */}
      <Cyl radius={0.018} height={0.022} pos={[REAR_X, R_Y, 0.172]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steel} />
      <Cyl radius={0.011} height={0.018} pos={[REAR_X, R_Y, 0.188]} rot={[Math.PI / 2, 0, 0]} radial={14} mat={MAT.steelDark} />
      <Cyl radius={0.016} height={0.018} pos={[REAR_X, R_Y, -0.172]} rot={[Math.PI / 2, 0, 0]} radial={6} mat={MAT.steelDark} />
      <Bolt pos={[PIVOT_X, PIVOT_Y, 0.169]} rot={[Math.PI / 2, 0, 0]} r={0.012} h={0.016} mat={MAT.steel} />
      <Bolt pos={[PIVOT_X, PIVOT_Y, -0.169]} rot={[Math.PI / 2, 0, 0]} r={0.012} h={0.016} mat={MAT.steel} />
      <TextDecal text="SUZUKI" width={0.11} height={0.02} pos={[-0.4, 0.386, 0.168]} rot={[0, 0, 0.17]} color="#cfd4d8" italic={false} weight={800} letterSpacing={0.03} />
      <PickGroup {...pick('drivetrain')}>
        {driveOn && (
          <>
            <ChainDrive frontX={0.055} frontY={0.36} frontR={0.038} rearX={REAR_X} rearY={R_Y} rearR={sprocketR} z={CHAIN_Z} gold={goldDrive} />
            <Sprocket x={REAR_X} y={R_Y} z={CHAIN_Z + 0.014} radius={sprocketR} mat={goldDrive ? MAT.chainGold : MAT.steelDark} />
            <RB size={[0.26, 0.034, 0.012]} pos={[-0.43, 0.44, CHAIN_Z]} rot={[0, 0, 0.08]} radius={0.006} mat={MAT.plasticMatte} />
          </>
        )}
      </PickGroup>

      {/* ------------------------------ Exhaust ------------------------------ */}
      <PickGroup {...pick('exhaust')}>
        <Exhaust mode={state.exhaust} />
      </PickGroup>

      {/* ------------------------------ Fender ------------------------------ */}
      <PickGroup {...pick('fender')}>
        {fenderOn && <FrontFender short={fenderShort} mat={M_COWL} />}
      </PickGroup>

      {/* ------------------------------ Handlebar, handguards, mirrors ------------------------------ */}
      <PickGroup {...pick('handlebar')}>
        {barsOn &&
          (barsClip ? (
            <Bars x={0.41} y={0.955} mode="clipon" width={0.66} clipDrop={0.05} rakeDeg={RAKE} legOffset={LEG} mat={MAT.blackAno} leverMat={MAT.aluBlack} />
          ) : (
            <>
              <Bars x={BAR_X} y={BAR_Y} mode="wide" width={BAR_W} rise={0.04} sweep={0.055} mat={MAT.blackAno} gripMat={MAT.rubber} leverMat={MAT.aluBlack} />
              {/* black knuckle covers */}
              {([1, -1] as const).map((s) => (
                <group key={s}>
                  <Extrude shape={hgShape(s)} depth={0.03} rot={[Math.PI / 2, 0, 0]} pos={[0, 1.07, 0]} mat={M_COWL} bevel={0.009} bevelSeg={2} />
                  <Rod a={[0.3, 1.05, s * 0.4]} b={[0.41, 1.072, s * 0.44]} r={0.011} mat={MAT.plasticBlack} radial={10} />
                  <Rod a={[0.345, 1.062, s * 0.3]} b={[0.345, 1.058, s * 0.34]} r={0.008} mat={MAT.plasticBlack} radial={8} />
                  <RB size={[0.026, 0.03, 0.022]} pos={[0.31, 1.062, s * 0.296]} radius={0.006} mat={MAT.plasticBlack} />
                  <Bolt pos={[0.36, 1.086, s * 0.33]} r={0.004} h={0.008} mat={MAT.steel} />
                  <Bolt pos={[0.42, 1.086, s * 0.42]} r={0.004} h={0.008} mat={MAT.steel} />
                </group>
              ))}
              {/* rubber grip ribs */}
              {([1, -1] as const).map((s) => (
                <group key={`gr${s}`}>
                  {[0.315, 0.335, 0.355, 0.375].map((z) => (
                    <Ring key={z} radius={0.0177} tube={0.0014} pos={[0.297, 1.066, s * z]} radial={6} tubular={16} mat={MAT.plasticMatte} />
                  ))}
                </group>
              ))}
              {/* front brake fluid reservoir with cap screws and hose */}
              <RB size={[0.032, 0.028, 0.046]} pos={[0.313, 1.094, 0.252]} radius={0.007} mat={MAT.plasticBlack} />
              <RB size={[0.024, 0.008, 0.036]} pos={[0.313, 1.112, 0.252]} radius={0.003} mat={MAT.aluDark} />
              <Bolt pos={[0.313, 1.117, 0.24]} r={0.0025} h={0.004} mat={MAT.steel} />
              <Bolt pos={[0.313, 1.117, 0.264]} r={0.0025} h={0.004} mat={MAT.steel} />
              <Tube points={[[0.322, 1.086, 0.245], [0.334, 1.07, 0.262], [0.35, 1.056, 0.298]]} radius={0.0034} mat={MAT.hose} segments={10} radial={6} />
              <Bolt pos={[0.351, 1.054, 0.302]} rot={[0.4, 0, 0.5]} r={0.005} h={0.012} mat={MAT.steel} />
              {/* ignition switch with key and ring near the top clamp */}
              <Cyl radius={0.021} height={0.012} pos={[0.41, 0.985, 0.056]} rot={[0.35, 0, 0.47]} radial={18} mat={MAT.steelDark} />
              <Cyl radius={0.013} height={0.01} pos={[0.412, 0.992, 0.056]} rot={[0.35, 0, 0.47]} radial={14} mat={MAT.chrome} />
              <RB size={[0.04, 0.006, 0.013]} pos={[0.43, 1.0, 0.066]} rot={[0.35, 0.55, 0.47]} radius={0.003} mat={MAT.steel} />
              <Ring radius={0.011} tube={0.0022} pos={[0.453, 1.008, 0.079]} rot={[0.35, 0.55, 0.47]} radial={6} tubular={16} mat={MAT.steel} />
            </>
          ))}
      </PickGroup>

      <PickGroup {...pick('mirrors')}>
        {mirrorsOn &&
          ([1, -1] as const).map((s) =>
            mirrorsAlt ? (
              <group key={s}>
                <Tube points={[[0.3, 1.06, s * 0.405], [0.285, 1.12, s * 0.43], [0.27, 1.17, s * 0.44]]} radius={0.008} mat={MAT.blackAno} segments={14} radial={8} />
                <RB size={[0.03, 0.075, 0.12]} pos={[0.262, 1.19, s * 0.445]} rot={[0, 0.25, 0]} radius={0.014} mat={M_COWL} />
                <RB size={[0.006, 0.06, 0.1]} pos={[0.248, 1.19, s * 0.448]} rot={[0, 0.25, 0]} radius={0.002} mat={MAT.mirrorGlass} />
              </group>
            ) : (
              <group key={s}>
                <Tube points={[[0.36, 1.055, s * 0.10], [0.35, 1.105, s * 0.15], [0.328, 1.155, s * 0.20]]} radius={0.007} mat={MAT.blackAno} segments={18} radial={8} />
                <RB size={[0.04, 0.038, 0.032]} pos={[0.36, 1.055, s * 0.098]} radius={0.01} mat={MAT.blackAno} />
                <group position={[0.318, 1.165, s * 0.232]} rotation={[0, -Math.PI / 2 + s * 0.35, 0]} scale={[0.84, 0.84, 0.9]}>
                  <Extrude shape={mirrorShape} depth={0.04} mat={M_COWL} bevel={0.01} bevelSeg={3} />
                  <mesh position={[0, 0.004, 0.022]} material={MAT.mirrorGlass}>
                    <planeGeometry args={[0.105, 0.058]} />
                  </mesh>
                </group>
              </group>
            ),
          )}
      </PickGroup>

      {/* cockpit display, tucked behind the cowl */}
      <group position={[0.402, 1.02, 0]} rotation={[0, 0, 0.58]}>
        <RB size={[0.028, 0.082, 0.108]} radius={0.011} mat={MAT.plasticBlack} />
        <RB size={[0.005, 0.056, 0.084]} pos={[0.015, 0.004, 0]} radius={0.004} mat={MAT.display} />
        <RB size={[0.024, 0.014, 0.104]} pos={[-0.003, 0.043, 0]} radius={0.006} mat={MAT.plasticMatte} />
        {([-1, 1] as const).map((s) => (
          <RB key={s} size={[0.005, 0.007, 0.014]} pos={[0.018, 0.029, s * 0.03]} radius={0.002} mat={s === 1 ? MAT.ledAmber : MAT.ledRedSoft} />
        ))}
        {([-1, 1] as const).map((s) => (
          <RB key={`btn${s}`} size={[0.008, 0.01, 0.014]} pos={[0.011, -0.034, s * 0.028]} radius={0.003} mat={MAT.plasticMatte} />
        ))}
        <Bolt pos={[0.0175, 0.032, 0]} rot={[0, 0, Math.PI / 2]} r={0.004} h={0.005} mat={MAT.steel} />
      </group>

      {/* ------------------------------ Bodywork: cowl, tank, panels ------------------------------ */}
      <PickGroup {...pick('bodywork')}>
        {bodyOn && (
          <>
            <BellyPan mat={mCowl} />
            {/* compact black adventure cowl with faceted side cheeks */}
            <Extrude shape={cowlCoreShape} depth={0.08} mat={M_COWL} bevel={0.011} bevelSeg={3} />
            {([1, -1] as const).map((s) => (
              <Extrude key={`wing${s}`} shape={cowlWingShape} depth={0.018} mat={M_COWL2} bevel={0.005} bevelSeg={2} pos={[0, 0, s * 0.041]} />
            ))}
            {/* yellow tank crown (also visible in the naked variant) */}
            <Loft sections={tankCrown} mat={mPrimary} />
            {/* black rubber tank pad + filler cap + tread strips */}
            <RB size={[0.085, 0.01, 0.07]} pos={[-0.02, 1.006, 0]} rot={[0, 0, -0.03]} radius={0.005} mat={MAT.plasticMatte} />
            <Cyl radius={0.05} height={0.012} pos={[0.255, 0.992, 0]} radial={28} mat={MAT.steel} />
            <Cyl radius={0.041} height={0.018} pos={[0.255, 0.999, 0]} radial={26} mat={MAT.aluBlack} />
            <Cyl radius={0.016} height={0.022} pos={[0.255, 1.005, 0]} radial={16} mat={MAT.steel} />
            <Bolt pos={[0.296, 1.001, 0.018]} r={0.006} h={0.012} mat={MAT.steel} />
            {[0.7, 2.27, 3.84, 5.41].map((a) => (
              <Bolt key={`fc${a}`} pos={[0.255 + Math.cos(a) * 0.045, 0.998, Math.sin(a) * 0.045]} r={0.0035} h={0.005} mat={MAT.steelDark} />
            ))}
            {([0.045, 0.10, 0.155] as const).map((x, i) => (
              <RB key={`tr${x}`} size={[0.014, 0.005, 0.06]} pos={[x, [1.020, 1.016, 1.007][i], 0]} rot={[0, 0, -0.02 - i * 0.02]} radius={0.002} mat={metal('#34383c', 0.2, 0.65)} />
            ))}
            {/* matte grey knee pads with slim vent slots under the tank */}
            {([1, -1] as const).map((s) => (
              <group key={s}>
                <Extrude shape={kneeShape} depth={0.014} mat={M_PAD} bevel={0.005} bevelSeg={3} pos={[0, 0, s * 0.164]} />
                {kneeSlots.map(([hx, hy], i) => (
                  <RB
                    key={i}
                    size={[0.085, 0.007, 0.004]}
                    pos={[hx, hy, s * 0.1715]}
                    rot={[0, 0, -0.72]}
                    radius={0.003}
                    mat={metal('#23282d', 0.55, 0.2)}
                  />
                ))}
              </group>
            ))}
            {/* matte black mid side panels bridging tank and seat */}
            {([1, -1] as const).map((s) => (
              <group key={`mid${s}`}>
                <Extrude shape={midPanelShape} depth={0.03} mat={MAT.plasticMatte} bevel={0.011} bevelSeg={2} pos={[0, 0, s * 0.108]} />
                {([[-0.4, 0.765], [-0.24, 0.662], [-0.08, 0.635]] as [number, number][]).map(([bx, by]) => (
                  <Bolt key={`mb${bx}`} pos={[bx, by, s * 0.125]} rot={[Math.PI / 2, 0, 0]} r={0.0045} h={0.008} mat={MAT.steelDark} />
                ))}
              </group>
            ))}
          </>
        )}

        {bodyOn && !naked && (
          <>
            {/* inner black shroud backing closing the gap between shell, radiator and frame */}
            {([1, -1] as const).map((s) => (
              <Extrude key={`sbk${s}`} shape={shroudBack} depth={0.03} mat={M_COWL} bevel={0.006} bevelSeg={2} pos={[0, 0, s * 0.086]} />
            ))}
            {([1, -1] as const).map((s) => (
              <group key={s}>
                {/* faceted yellow tank / shroud shell (outer face at z = ±0.178) */}
                <Extrude shape={tankShape} depth={0.058} mat={mPrimary} bevel={0.014} bevelSeg={3} pos={[0, 0, s * 0.149]} />
                {/* dark trim line along the tank lower edge and the shroud rear edge */}
                <Tube
                  points={[
                    [-0.144, 0.715, s * 0.177],
                    [-0.102, 0.758, s * 0.1785],
                    [-0.07, 0.786, s * 0.1785],
                    [-0.04, 0.806, s * 0.1785],
                    [0.0, 0.807, s * 0.1785],
                    [0.055, 0.799, s * 0.1785],
                    [0.086, 0.792, s * 0.1785],
                    [0.118, 0.774, s * 0.1785],
                    [0.15, 0.753, s * 0.1785],
                    [0.176, 0.723, s * 0.1785],
                    [0.19, 0.681, s * 0.1785],
                    [0.21, 0.636, s * 0.1785],
                    [0.236, 0.599, s * 0.1785],
                    [0.256, 0.551, s * 0.1785],
                    [0.272, 0.507, s * 0.1785],
                    [0.304, 0.495, s * 0.1785],
                  ]}
                  radius={0.0036}
                  mat={MAT.plasticMatte}
                  segments={44}
                  radial={6}
                />
                {decor && (
                  <Extrude
                    shape={polygon([[0.302, 0.865], [0.352, 0.875], [0.316, 0.615], [0.283, 0.625]])}
                    depth={0.006}
                    mat={mAccent}
                    bevel={0.002}
                    pos={[0, 0, s * 0.181]}
                  />
                )}
                {([[0.432, 0.842], [0.322, 0.55], [0.224, 0.624]] as [number, number][]).map(([bx, by]) => (
                  <Bolt key={`sb${bx}`} pos={[bx, by, s * 0.1785]} rot={[Math.PI / 2, 0, 0]} r={0.0045} h={0.009} mat={MAT.steelDark} />
                ))}
              </group>
            ))}
            {/* factory livery on both shell sides: SUZUKI / SX 250 / V-STROM / ABS */}
            {!decor &&
              ([1, -1] as const).map((s) => (
                <GraphicDecal
                  key={`liv${s}`}
                  id={`vstrom-livery-${s}`}
                  px={[LIV_W, LIV_H]}
                  width={LIV_X1 - LIV_X0}
                  height={LIV_Y1 - LIV_Y0}
                  pos={[(LIV_X0 + LIV_X1) / 2, (LIV_Y0 + LIV_Y1) / 2, s * 0.1805]}
                  rot={[0, s === 1 ? 0 : Math.PI, 0]}
                  draw={shroudLivery(s)}
                />
              ))}
            {/* yellow beak with a dark accent strip along its top edge */}
            <Loft sections={beakSections} mat={mPrimary} radial={24} />
            <RB size={[0.2, 0.004, 0.036]} pos={[0.6, 0.9, 0]} rot={[0, 0, -0.66]} radius={0.002} mat={MAT.plasticMatte} />
            <Windscreen />
          </>
        )}
      </PickGroup>

      {/* ------------------------------ Headlight & front indicators ------------------------------ */}
      <PickGroup {...pick('lighting')}>
        {lightingOn && (
          <>
            <FrontLamp round={lightRound || naked} />
            {!naked && (
              <>
                <Indicator pos={[0.566, 0.985, 0.066]} dir={[0.35, -0.05, 0.94]} stem={0.03} lensMat={MAT.lensAmber} baseMat={MAT.plasticBlack} size={0.018} />
                <Indicator pos={[0.566, 0.985, -0.066]} dir={[0.35, -0.05, -0.94]} stem={0.03} lensMat={MAT.lensAmber} baseMat={MAT.plasticBlack} size={0.018} />
              </>
            )}
          </>
        )}
      </PickGroup>

      {/* ------------------------------ Seat ------------------------------ */}
      <PickGroup {...pick('seat')}>
        {seatOn && (
          <>
            <Loft sections={riderSeat} mat={M_SEAT} />
            <Loft sections={pillionSeat} mat={M_SEAT} />
            <RB size={[0.6, 0.026, 0.165]} pos={[-0.38, 0.778, 0]} rot={[0, 0, -0.02]} radius={0.011} mat={MAT.plasticBlack} />
            {([1, -1] as const).map((s) => (
              <Tube
                key={s}
                points={[
                  [-0.03, 0.845, s * 0.112],
                  [-0.12, 0.835, s * 0.134],
                  [-0.24, 0.805, s * 0.142],
                  [-0.36, 0.805, s * 0.134],
                  [-0.47, 0.835, s * 0.114],
                  [-0.55, 0.885, s * 0.112],
                  [-0.64, 0.905, s * 0.104],
                  [-0.74, 0.896, s * 0.088],
                  [-0.82, 0.88, s * 0.058],
                ]}
                radius={0.003}
                mat={MAT.seatGrey}
                segments={34}
                radial={6}
              />
            ))}
            {seatAlt &&
              ([1, -1] as const).map((s) => (
                <Tube
                  key={`alt${s}`}
                  points={[
                    [-0.05, 0.9, s * 0.118],
                    [-0.16, 0.902, s * 0.142],
                    [-0.28, 0.888, s * 0.14],
                    [-0.4, 0.895, s * 0.128],
                    [-0.48, 0.94, s * 0.12],
                    [-0.62, 0.948, s * 0.104],
                    [-0.74, 0.932, s * 0.084],
                    [-0.82, 0.912, s * 0.058],
                  ]}
                  radius={0.004}
                  mat={MAT.plasticWhite}
                  segments={30}
                  radial={6}
                />
              ))}
            {/* stitched seams hugging the seat foam */}
            {[-0.16, -0.25, -0.34].map((x) => {
              const pts: Vec3[] = [];
              for (let i = 0; i <= 10; i++) {
                const z = -0.102 + (i / 10) * 0.204;
                pts.push([x, seatTop(riderSeat, x, z) + 0.0012, z]);
              }
              return <Tube key={`rs${x}`} points={pts} radius={0.0022} mat={MAT.seatGrey} segments={14} radial={5} />;
            })}
            {[-0.53, -0.63].map((x) => {
              const pts: Vec3[] = [];
              for (let i = 0; i <= 8; i++) {
                const z = -0.082 + (i / 8) * 0.164;
                pts.push([x, seatTop(pillionSeat, x, z) + 0.0012, z]);
              }
              return <Tube key={`ps${x}`} points={pts} radius={0.002} mat={MAT.seatGrey} segments={12} radial={5} />;
            })}
            {/* pillion grab strap */}
            <RB size={[0.026, 0.006, 0.17]} pos={[-0.555, seatTop(pillionSeat, -0.555, 0) + 0.002, 0]} radius={0.0025} mat={MAT.plasticBlack} />
            {([-1, 1] as const).map((s) => (
              <Bolt key={`st${s}`} pos={[-0.555, seatTop(pillionSeat, -0.555, s * 0.082) + 0.003, s * 0.082]} r={0.004} h={0.006} mat={MAT.steel} />
            ))}
          </>
        )}
      </PickGroup>

      {/* ------------------------------ Rear hugger, tail, rack, plate ------------------------------ */}
      <Extrude shape={arcShape(REAR_X, R_Y, 0.354, 0.336, 1.05, 2.46)} depth={0.11} mat={M_COWL} bevel={0.007} bevelSeg={2} />
      {bodyOn && (
        <>
          {/* black under-seat / tail body */}
          <Loft
            sections={[
              { x: -0.4, yc: 0.815, w: 0.106, h: 0.058, n: 2.8 },
              { x: -0.55, yc: 0.838, w: 0.112, h: 0.066, n: 2.8 },
              { x: -0.72, yc: 0.87, w: 0.102, h: 0.068, n: 2.8 },
              { x: -0.88, yc: 0.89, w: 0.078, h: 0.06, n: 2.6 },
              { x: -0.985, yc: 0.9, w: 0.05, h: 0.044, n: 2.4 },
            ]}
            mat={M_COWL}
          />
          {/* inner black filler panel above the rear wheel */}
          <Extrude
            shape={smoothShape([[-0.45, 0.78], [-0.78, 0.802], [-0.92, 0.804], [-0.885, 0.72], [-0.76, 0.69], [-0.62, 0.696], [-0.52, 0.726]], true)}
            depth={0.118}
            mat={M_COWL}
            bevel={0.012}
            bevelSeg={2}
          />
          {!naked &&
            ([1, -1] as const).map((s) => (
              <group key={s}>
                <Extrude shape={tailShape} depth={0.03} mat={M_COWL} bevel={0.009} bevelSeg={3} pos={[0, 0, s * 0.098]} />
                {/* small yellow / blue flash on the black mid flank (photo x≈-0.43..-0.32) */}
                <Extrude shape={tailSlashB} depth={0.008} mat={mAccent} bevel={0.002} bevelSeg={2} pos={[0, 0, s * 0.124]} />
                <Extrude shape={tailSlashY} depth={0.008} mat={mPrimary} bevel={0.002} bevelSeg={2} pos={[0, 0, s * 0.1265]} />
                <Bolt pos={[-0.5, 0.862, s * 0.114]} rot={[Math.PI / 2, 0, 0]} r={0.004} h={0.008} mat={MAT.steelDark} />
                <Bolt pos={[-0.64, 0.862, s * 0.114]} rot={[Math.PI / 2, 0, 0]} r={0.004} h={0.008} mat={MAT.steelDark} />
              </group>
            ))}
          {/* rear mudguard / plate holder */}
          <Extrude shape={holderShape} depth={0.046} mat={M_COWL} bevel={0.009} bevelSeg={2} />
          {/* dark show plate with light SUZUKI lettering + reflector (the studio bike shows a dark plate) */}
          <RB size={[0.008, 0.14, 0.175]} pos={[-1.028, 0.612, 0]} rot={[0, 0, -0.1]} radius={0.006} mat={MAT.plasticMatte} />
          <TextDecal text="SUZUKI" width={0.135} height={0.032} pos={[-1.0345, 0.62, 0]} rot={[0, -Math.PI / 2, -0.1]} color="#d5d9dc" italic={false} weight={900} />
          <RB size={[0.008, 0.032, 0.052]} pos={[-1.03, 0.478, 0]} rot={[0, 0, -0.1]} radius={0.004} mat={MAT.reflectorRed} />
          {/* plate screws, EU strip, plate light, holder bolts */}
          {([-0.065, 0.065] as const).map((z) =>
            ([0.662, 0.562] as const).map((y) => (
              <Bolt key={`pl${z}-${y}`} pos={[-1.0345, y, z]} rot={[0, 0, Math.PI / 2]} r={0.004} h={0.006} mat={MAT.steel} />
            )),
          )}
          <RB size={[0.004, 0.026, 0.036]} pos={[-1.0325, 0.66, 0.068]} radius={0.001} mat={paint('#1d3f9a', { metal: 0.1 })} />
          <RB size={[0.028, 0.016, 0.052]} pos={[-1.024, 0.692, 0]} radius={0.005} mat={MAT.plasticBlack} />
          <RB size={[0.006, 0.006, 0.028]} pos={[-1.037, 0.688, 0]} radius={0.002} mat={MAT.ledWhite} />
          {([-1, 1] as const).map((s) => (
            <Bolt key={`hl${s}`} pos={[-0.992, 0.655, s * 0.027]} rot={[Math.PI / 2, 0, 0]} r={0.004} h={0.008} mat={MAT.steel} />
          ))}
        </>
      )}

      {/* slim LED tail light set into the tail end under the rack */}
      <Extrude
        shape={polygon([[-0.066, 0.018], [0.066, 0.018], [0.042, -0.014], [0.016, -0.032], [-0.016, -0.032], [-0.042, -0.014]])}
        depth={0.022}
        rot={[0, -Math.PI / 2, 0]}
        pos={[-1.0, 0.886, 0]}
        mat={MAT.lensRed}
        bevel={0.004}
        bevelSeg={2}
      />
      <Extrude
        shape={polygon([[-0.046, 0.011], [0.046, 0.011], [0.028, -0.01], [0.01, -0.022], [-0.01, -0.022], [-0.028, -0.01]])}
        depth={0.008}
        rot={[0, -Math.PI / 2, 0]}
        pos={[-1.013, 0.886, 0]}
        mat={MAT.ledRed}
        bevel={0.002}
      />
      <Indicator pos={[-0.985, 0.8, 0.058]} dir={[-0.5, 0.04, 0.85]} stem={0.07} lensMat={MAT.lensAmber} baseMat={MAT.plasticBlack} size={0.024} />
      <Indicator pos={[-0.985, 0.8, -0.058]} dir={[-0.5, 0.04, -0.85]} stem={0.07} lensMat={MAT.lensAmber} baseMat={MAT.plasticBlack} size={0.024} />

      {/* silberner Soziushaltegriff / Gepäckträger: flache Schiene am Heck (y≈0.965) mit Arm zum Sitz */}
      <group>
        {([1, -1] as const).map((s) => (
          <group key={s}>
            <Tube
              points={[
                [-0.70, 0.862, s * 0.108],
                [-0.77, 0.895, s * 0.104],
                [-0.84, 0.925, s * 0.096],
                [-0.91, 0.948, s * 0.084],
                [-0.975, 0.962, s * 0.066],
                [-1.035, 0.968, s * 0.04],
                [-1.065, 0.966, 0],
              ]}
              radius={0.01}
              mat={M_SILVER}
              segments={30}
              radial={10}
            />
            <Tube
              points={[
                [-0.89, 0.945, s * 0.08],
                [-0.888, 0.915, s * 0.072],
                [-0.886, 0.888, s * 0.062],
              ]}
              radius={0.0065}
              mat={M_SILVER}
              segments={14}
              radial={8}
            />
            <Rod a={[-1.035, 0.963, s * 0.04]} b={[-1.035, 0.922, s * 0.038]} r={0.005} mat={M_SILVER} radial={8} />
            <Bolt pos={[-0.705, 0.862, s * 0.112]} rot={[Math.PI / 2, 0, 0]} r={0.005} h={0.01} mat={MAT.steel} />
          </group>
        ))}
        <RB size={[0.19, 0.014, 0.11]} pos={[-0.958, 0.969, 0]} radius={0.006} mat={M_SILVER} />
        <Rod a={[-0.86, 0.932, -0.090]} b={[-0.86, 0.932, 0.090]} r={0.006} mat={M_SILVER} radial={8} />
      </group>

      {/* footpegs + controls + cables */}
      <Footpegs x={0.02} y={0.36} z={0.155} bracketMat={MAT.aluBlack} pegMat={MAT.rubber} passenger={{ x: -0.33, y: 0.475 }} />
      {/* hoses dive from the levers behind the mask instead of lying across the tank flank */}
      <Tube points={[[0.34, 1.03, -0.26], [0.41, 0.99, -0.17], [0.455, 0.96, -0.11], [0.47, 0.93, -0.06]]} radius={0.0038} mat={MAT.hose} segments={24} radial={6} />
      <Tube points={[[0.34, 1.03, 0.26], [0.41, 0.99, 0.17], [0.455, 0.96, 0.11], [0.47, 0.93, 0.06]]} radius={0.0038} mat={MAT.hose} segments={24} radial={6} />
      <Tube points={[[0.35, 1.02, 0.3], [0.43, 0.985, 0.2], [0.47, 0.95, 0.13], [0.482, 0.92, 0.07]]} radius={0.0036} mat={MAT.hose} segments={22} radial={6} />
      <RB size={[0.045, 0.05, 0.035]} pos={[0.01, 0.4, 0.15]} radius={0.01} mat={MAT.plasticBlack} />
      <Cyl radius={0.016} height={0.05} pos={[-0.055, 0.36, 0.16]} rot={[0, 0, 0.3]} radial={12} mat={MAT.plasticBlack} />
      <Rod a={[-0.07, 0.36, 0.16]} b={[-0.12, 0.33, 0.155]} r={0.006} mat={MAT.steelDark} radial={8} />
      <Bolt pos={[0.3, 0.72, 0.125]} rot={[Math.PI / 2, 0, 0]} r={0.007} h={0.016} mat={MAT.steel} />
      <Bolt pos={[-0.075, 0.445, 0.113]} rot={[Math.PI / 2, 0, 0]} r={0.011} h={0.018} mat={MAT.steel} />
    </group>
  );
}

export const VSTROM_MODELS: Record<string, KitEntry> = {
  'suzuki-v-strom-250sx': { Component: SuzukiVStrom, meta: META },
};
