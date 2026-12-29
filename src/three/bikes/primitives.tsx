import { useMemo, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import type { Vec3 } from './types';

export type { Vec3 };
export type Mat = THREE.Material;

export const PI = Math.PI;
export const deg = (d: number) => (d * Math.PI) / 180;

/* ------------------------------------------------------------------ */
/* Tubes, rods, springs                                                */
/* ------------------------------------------------------------------ */

export function Tube({
  points,
  radius,
  mat,
  segments = 40,
  radial = 10,
  closed = false,
  tension = 0.5,
}: {
  points: Vec3[];
  radius: number;
  mat: Mat;
  segments?: number;
  radial?: number;
  closed?: boolean;
  tension?: number;
}) {
  const key = JSON.stringify(points);
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      points.map((p) => new THREE.Vector3(...p)),
      closed,
      'catmullrom',
      tension,
    );
    return new THREE.TubeGeometry(curve, segments, radius, radial, closed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, radius, segments, radial, closed, tension]);
  return <mesh geometry={geo} material={mat} castShadow receiveShadow />;
}

/** Straight cylinder between two points (tapered when r2 is given). */
export function Rod({
  a,
  b,
  r,
  r2,
  mat,
  radial = 14,
  capped = true,
}: {
  a: Vec3;
  b: Vec3;
  r: number;
  r2?: number;
  mat: Mat;
  radial?: number;
  capped?: boolean;
}) {
  const { mid, quat, len } = useMemo(() => {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const dir = end.clone().sub(start);
    const length = dir.length() || 0.0001;
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return { mid: start.clone().add(end).multiplyScalar(0.5), quat: q, len: length };
  }, [a[0], a[1], a[2], b[0], b[1], b[2]]);
  return (
    <mesh position={mid.toArray()} quaternion={quat} material={mat} castShadow receiveShadow>
      <cylinderGeometry args={[r2 ?? r, r, len, radial, 1, !capped]} />
    </mesh>
  );
}

/** Helical spring between two points. */
export function Spring({
  a,
  b,
  radius,
  coils,
  wire = 0.006,
  mat,
  samples = 24,
}: {
  a: Vec3;
  b: Vec3;
  radius: number;
  coils: number;
  wire?: number;
  mat: Mat;
  samples?: number;
}) {
  const geo = useMemo(() => {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const axis = end.clone().sub(start);
    const length = axis.length() || 0.0001;
    const dir = axis.clone().normalize();
    const helper = Math.abs(dir.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const u = new THREE.Vector3().crossVectors(dir, helper).normalize();
    const v = new THREE.Vector3().crossVectors(dir, u).normalize();
    const total = Math.max(8, Math.round(coils * samples));
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= total; i++) {
      const t = i / total;
      const ang = t * coils * Math.PI * 2;
      pts.push(
        start
          .clone()
          .addScaledVector(axis, t)
          .addScaledVector(u, Math.cos(ang) * radius)
          .addScaledVector(v, Math.sin(ang) * radius),
      );
    }
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
    return new THREE.TubeGeometry(curve, total * 2, wire, 7, false);
  }, [a[0], a[1], a[2], b[0], b[1], b[2], radius, coils, wire, samples]);
  return <mesh geometry={geo} material={mat} castShadow receiveShadow />;
}

/* ------------------------------------------------------------------ */
/* Boxes / rounded boxes                                               */
/* ------------------------------------------------------------------ */

export function RB({
  size,
  pos = [0, 0, 0],
  rot = [0, 0, 0],
  radius = 0.012,
  smoothness = 3,
  mat,
  scale,
}: {
  size: Vec3;
  pos?: Vec3;
  rot?: Vec3;
  radius?: number;
  smoothness?: number;
  mat: Mat;
  scale?: Vec3;
}) {
  const safeRadius = Math.max(0.0008, Math.min(radius, Math.min(size[0], size[1], size[2]) * 0.48));
  return (
    <RoundedBox
      args={size}
      radius={safeRadius}
      smoothness={smoothness}
      position={pos}
      rotation={rot}
      scale={scale}
      material={mat}
      castShadow
      receiveShadow
    />
  );
}

export function Box({
  size,
  pos = [0, 0, 0],
  rot = [0, 0, 0],
  mat,
}: {
  size: Vec3;
  pos?: Vec3;
  rot?: Vec3;
  mat: Mat;
}) {
  return (
    <mesh position={pos} rotation={rot} material={mat} castShadow receiveShadow>
      <boxGeometry args={size} />
    </mesh>
  );
}

/** Plain cylinder, axis Y by default. */
export function Cyl({
  radius,
  radiusTop,
  height,
  pos = [0, 0, 0],
  rot = [0, 0, 0],
  radial = 24,
  open = false,
  mat,
  scale,
}: {
  radius: number;
  radiusTop?: number;
  height: number;
  pos?: Vec3;
  rot?: Vec3;
  radial?: number;
  open?: boolean;
  mat: Mat;
  scale?: Vec3;
}) {
  return (
    <mesh position={pos} rotation={rot} material={mat} scale={scale} castShadow receiveShadow>
      <cylinderGeometry args={[radiusTop ?? radius, radius, height, radial, 1, open]} />
    </mesh>
  );
}

/** Flat disc (short cylinder), axis Z by default. */
export function Disc({
  radius,
  thickness,
  pos = [0, 0, 0],
  rot = [0, 0, 0],
  radial = 32,
  mat,
  inner,
}: {
  radius: number;
  thickness: number;
  pos?: Vec3;
  rot?: Vec3;
  radial?: number;
  mat: Mat;
  inner?: number;
}) {
  return (
    <mesh position={pos} rotation={rot} material={mat} castShadow receiveShadow>
      <cylinderGeometry args={[radius, radius, thickness, radial, 1, false]} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* Extrusions & lathe                                                  */
/* ------------------------------------------------------------------ */

export function Extrude({
  shape,
  depth,
  mat,
  bevel = 0.004,
  bevelSeg = 3,
  pos = [0, 0, 0],
  rot = [0, 0, 0],
  scale,
  curveSegments = 16,
  center = true,
}: {
  shape: THREE.Shape;
  depth: number;
  mat: Mat;
  bevel?: number;
  bevelSeg?: number;
  pos?: Vec3;
  rot?: Vec3;
  scale?: Vec3;
  curveSegments?: number;
  center?: boolean;
}) {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.0006, depth - bevel * 2),
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelOffset: 0,
      bevelSegments: bevel > 0 ? bevelSeg : 0,
      curveSegments,
      steps: 1,
    });
    if (center) g.translate(0, 0, -(depth - bevel * 2) / 2);
    g.computeVertexNormals();
    return g;
  }, [shape, depth, bevel, bevelSeg, curveSegments, center]);
  return <mesh geometry={geo} material={mat} position={pos} rotation={rot} scale={scale} castShadow receiveShadow />;
}

/** Surface of revolution around Y, then optionally rotated. Points are [radius, height]. */
export function Lathe({
  profile,
  mat,
  segments = 40,
  phiStart = 0,
  phiLength = Math.PI * 2,
  pos = [0, 0, 0],
  rot = [0, 0, 0],
  scale,
}: {
  profile: [number, number][];
  mat: Mat;
  segments?: number;
  phiStart?: number;
  phiLength?: number;
  pos?: Vec3;
  rot?: Vec3;
  scale?: Vec3;
}) {
  const key = JSON.stringify(profile);
  const geo = useMemo(() => {
    const pts = profile.map(([r, y]) => new THREE.Vector2(Math.max(0.0005, r), y));
    return new THREE.LatheGeometry(pts, segments, phiStart, phiLength);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, segments, phiStart, phiLength]);
  return <mesh geometry={geo} material={mat} position={pos} rotation={rot} scale={scale} castShadow receiveShadow />;
}

/** Torus in the XY plane (axis Z), e.g. ring around a wheel or disc. */
export function Ring({
  radius,
  tube,
  pos = [0, 0, 0],
  rot = [0, 0, 0],
  arc = Math.PI * 2,
  radial = 12,
  tubular = 40,
  mat,
}: {
  radius: number;
  tube: number;
  pos?: Vec3;
  rot?: Vec3;
  arc?: number;
  radial?: number;
  tubular?: number;
  mat: Mat;
}) {
  return (
    <mesh position={pos} rotation={rot} material={mat} castShadow receiveShadow>
      <torusGeometry args={[radius, tube, radial, tubular, arc]} />
    </mesh>
  );
}

/** Thin flat shape panel (no depth, double sided) from a 2D outline. */
export function Panel({
  shape,
  mat,
  pos = [0, 0, 0],
  rot = [0, 0, 0],
  curveSegments = 16,
}: {
  shape: THREE.Shape;
  mat: Mat;
  pos?: Vec3;
  rot?: Vec3;
  curveSegments?: number;
}) {
  const geo = useMemo(() => {
    const g = new THREE.ShapeGeometry(shape, curveSegments);
    g.computeVertexNormals();
    return g;
  }, [shape, curveSegments]);
  return <mesh geometry={geo} material={mat} position={pos} rotation={rot} castShadow receiveShadow />;
}

/* ------------------------------------------------------------------ */
/* Selection wrapper                                                   */
/* ------------------------------------------------------------------ */

export function PickGroup({
  slot,
  selectedSlot,
  onSelectSlot,
  children,
}: {
  slot: string;
  selectedSlot?: string | null;
  onSelectSlot?: (slot: string) => void;
  children: ReactNode;
}) {
  const active = selectedSlot === slot;
  return (
    <group
      name={`slot-${slot}${active ? ' selected' : ''}`}
      onClick={
        onSelectSlot
          ? (event) => {
              event.stopPropagation();
              onSelectSlot(slot);
            }
          : undefined
      }
      onPointerOver={
        onSelectSlot
          ? (event) => {
              event.stopPropagation();
              document.body.style.cursor = 'pointer';
            }
          : undefined
      }
      onPointerOut={onSelectSlot ? () => (document.body.style.cursor = '') : undefined}
    >
      {children}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Canvas text decals (no external font files)                         */
/* ------------------------------------------------------------------ */

const decalTextureCache = new Map<string, THREE.CanvasTexture>();

export interface TextDecalProps {
  text: string;
  width: number;
  pos: Vec3;
  rot?: Vec3;
  height?: number;
  color?: string;
  bg?: string | null;
  weight?: number;
  italic?: boolean;
  font?: 'sans' | 'condensed' | 'display';
  opacity?: number;
  stroke?: string;
  strokeWidth?: number;
  letterSpacing?: number;
  /** two-line layout with smaller second line */
  sub?: string;
}

function fontStack(font: TextDecalProps['font']): string {
  if (font === 'condensed') return '"Arial Narrow", "Helvetica Neue", Arial, sans-serif';
  if (font === 'display') return '"Arial Black", "Archivo", Impact, sans-serif';
  return '"Helvetica Neue", Arial, sans-serif';
}

export function TextDecal({
  text,
  sub,
  width,
  height,
  pos,
  rot = [0, 0, 0],
  color = '#ffffff',
  bg = null,
  weight = 900,
  italic = true,
  font = 'display',
  opacity = 1,
  stroke,
  strokeWidth = 0,
  letterSpacing = 0,
}: TextDecalProps) {
  const h = height ?? width * 0.28;
  const key = JSON.stringify([text, sub ?? '', color, bg, weight, italic, font, stroke ?? '', strokeWidth, letterSpacing]);
  const tex = useMemo(() => {
    const hit = decalTextureCache.get(key);
    if (hit) return hit;
    const W = 1024;
    const H = sub ? 512 : 256;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, W, H);
      if (bg) {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);
      }
      const stack = fontStack(font);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lines = sub ? [text, sub] : [text];
      // fit each line
      let size = sub ? H * 0.5 : H * 0.82;
      for (const line of lines) {
        ctx.font = `${italic ? 'italic ' : ''}${weight} 100px ${stack}`;
        const m = ctx.measureText(line).width || 1;
        const spacing = letterSpacing * 100;
        const avail = W * 0.9 - spacing * Math.max(0, line.length - 1);
        size = Math.min(size, (avail / m) * 100);
      }
      lines.forEach((line, i) => {
        const y = sub ? (i === 0 ? H * 0.33 : H * 0.76) : H * 0.5;
        const px = i === 0 ? size : size * 0.5;
        ctx.font = `${italic ? 'italic ' : ''}${weight} ${px}px ${stack}`;
        ctx.letterSpacing = `${letterSpacing * px}px`;
        if (stroke && strokeWidth > 0) {
          ctx.lineWidth = strokeWidth * px;
          ctx.strokeStyle = stroke;
          ctx.lineJoin = 'round';
          ctx.strokeText(line, W / 2, y);
        }
        ctx.fillStyle = color;
        ctx.fillText(line, W / 2, y);
      });
    }
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.needsUpdate = true;
    decalTextureCache.set(key, t);
    return t;
  }, [key]);
  return (
    <mesh position={pos} rotation={rot} renderOrder={4}>
      <planeGeometry args={[width, h]} />
      <meshBasicMaterial
        map={tex}
        transparent
        opacity={opacity}
        depthWrite={false}
        polygonOffset
        polygonOffsetFactor={-4}
        polygonOffsetUnits={-4}
        toneMapped={false}
      />
    </mesh>
  );
}

/** Small circular badge decal (e.g. brand roundel). */
export function BadgeDecal({
  text,
  size = 0.1,
  pos,
  rot = [0, 0, 0],
  color = '#ffffff',
  bg = '#0b0d10',
  ring = '#ffffff',
  opacity = 1,
}: {
  text: string;
  size?: number;
  pos: Vec3;
  rot?: Vec3;
  color?: string;
  bg?: string;
  ring?: string;
  opacity?: number;
}) {
  const key = `badge|${text}|${color}|${bg}|${ring}`;
  const tex = useMemo(() => {
    const hit = decalTextureCache.get(key);
    if (hit) return hit;
    const S = 256;
    const canvas = document.createElement('canvas');
    canvas.width = S;
    canvas.height = S;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, S, S);
      ctx.beginPath();
      ctx.arc(S / 2, S / 2, S * 0.47, 0, Math.PI * 2);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = S * 0.045;
      ctx.strokeStyle = ring;
      ctx.stroke();
      let px = S * 0.42;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const chars = text.length;
      px = Math.min(px, (S * 0.66) / Math.max(1, chars * 0.62));
      ctx.font = `italic 900 ${px}px ${fontStack('display')}`;
      ctx.fillStyle = color;
      ctx.fillText(text, S / 2, S / 2 + px * 0.05);
    }
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    decalTextureCache.set(key, t);
    return t;
  }, [key]);
  return (
    <mesh position={pos} rotation={rot} renderOrder={4}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial
        map={tex}
        transparent
        opacity={opacity}
        depthWrite={false}
        polygonOffset
        polygonOffsetFactor={-4}
        polygonOffsetUnits={-4}
        toneMapped={false}
      />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* Shape helpers                                                       */
/* ------------------------------------------------------------------ */

/** Polygon shape from 2D points. */
export function polygon(points: [number, number][]): THREE.Shape {
  const s = new THREE.Shape();
  points.forEach(([x, y], i) => {
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  });
  s.closePath();
  return s;
}

/** Smooth closed/open shape through points (quadratic midpoints). */
export function smoothShape(points: [number, number][], closed = true): THREE.Shape {
  const s = new THREE.Shape();
  const n = points.length;
  if (n < 3) return polygon(points);
  const mid = (a: [number, number], b: [number, number]): [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (closed) {
    const start = mid(points[n - 1], points[0]);
    s.moveTo(start[0], start[1]);
    for (let i = 0; i < n; i++) {
      const p = points[i];
      const q = points[(i + 1) % n];
      const m = mid(p, q);
      s.quadraticCurveTo(p[0], p[1], m[0], m[1]);
    }
    s.closePath();
  } else {
    s.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < n - 1; i++) {
      const p = points[i];
      const q = points[i + 1];
      const m = mid(p, q);
      s.quadraticCurveTo(p[0], p[1], m[0], m[1]);
    }
    s.lineTo(points[n - 1][0], points[n - 1][1]);
  }
  return s;
}

/** Circular/elliptical hole path. */
export function hole(cx: number, cy: number, rx: number, ry = rx, clockwise = true): THREE.Path {
  const p = new THREE.Path();
  p.absellipse(cx, cy, rx, ry, 0, Math.PI * 2, clockwise, 0);
  return p;
}

export { useRef };
