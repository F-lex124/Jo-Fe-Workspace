import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { Vec3 } from './types';

/**
 * Shared canvas-texture helpers for factory livery graphics (logos, stripes,
 * colour blocks painted onto tanks, shrouds and fairings).
 *
 * All textures are cached by key. Drawing happens on a transparent 2D canvas;
 * coordinates are pixels from the top-left corner of the canvas.
 */

const textureCache = new Map<string, THREE.CanvasTexture>();

export type DrawFn = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

export function getCanvasTexture(key: string, w: number, h: number, draw: DrawFn): THREE.CanvasTexture {
  const hit = textureCache.get(key);
  if (hit) return hit;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    draw(ctx, w, h);
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/** Hook variant: returns a cached texture for the given key and draw callback. */
export function useCanvasTexture(key: string, w: number, h: number, draw: DrawFn): THREE.CanvasTexture {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => getCanvasTexture(key, w, h, draw), [key, w, h]);
}

export interface GraphicDecalProps {
  /** Cache key (must be unique per distinct drawing). */
  id: string;
  /** Canvas size in pixels (default 512 x 256). */
  px?: [number, number];
  /** Physical size in metres. */
  width: number;
  height: number;
  pos: Vec3;
  rot?: Vec3;
  draw: DrawFn;
  opacity?: number;
  /** Use a lit PBR material (default) so the graphic picks up studio highlights. */
  lit?: boolean;
  renderOrder?: number;
}

/**
 * Flat decal plane in the XY plane (facing +Z before rotation), with a
 * procedurally drawn factory graphic. Use tiny offsets (0.001–0.003 m) from the
 * carrying panel to avoid z-fighting; polygonOffset is enabled as well.
 */
export function GraphicDecal({
  id,
  px = [512, 256],
  width,
  height,
  pos,
  rot = [0, 0, 0],
  draw,
  opacity = 1,
  lit = true,
  renderOrder = 5,
}: GraphicDecalProps) {
  const tex = useCanvasTexture(id, px[0], px[1], draw);
  useEffect(() => () => undefined, []);
  return (
    <mesh position={pos} rotation={rot} renderOrder={renderOrder}>
      <planeGeometry args={[width, height]} />
      {lit ? (
        <meshStandardMaterial
          map={tex}
          transparent
          opacity={opacity}
          roughness={0.36}
          metalness={0.2}
          envMapIntensity={1.05}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-5}
          polygonOffsetUnits={-5}
        />
      ) : (
        <meshBasicMaterial
          map={tex}
          transparent
          opacity={opacity}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-5}
          polygonOffsetUnits={-5}
          toneMapped={false}
        />
      )}
    </mesh>
  );
}

/** Helper: draw text along a baseline with optional skew (italic look) and tracking. */
export function drawSkewText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  px: number,
  color: string,
  opts: { font?: string; weight?: number; italic?: boolean; skew?: number; stroke?: string; strokeWidth?: number; align?: CanvasTextAlign; spacing?: number } = {},
) {
  const { font = '"Arial Black", Impact, "Helvetica Neue", sans-serif', weight = 900, italic = true, skew = 0, stroke, strokeWidth = 0, align = 'center', spacing = 0 } = opts;
  ctx.save();
  ctx.translate(x, y);
  if (skew) ctx.transform(1, 0, -skew, 1, 0, 0);
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.font = `${italic ? 'italic ' : ''}${weight} ${px}px ${font}`;
  ctx.letterSpacing = `${spacing}px`;
  if (stroke && strokeWidth > 0) {
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = stroke;
    ctx.lineJoin = 'round';
    ctx.strokeText(text, 0, 0);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}
