import type { CameraPresetName } from './types';
import type { KitSlot, Vec3 as KitVec3 } from './bikes/types';

export type Vec3 = [number, number, number];
export type CameraMode = 'test' | 'real';

export const ORBIT_TARGET: Vec3 = [0.04, 0.94, 0];

/** Orbit target for the real-size (1:1 metre) catalogue motorcycle models. */
export const REAL_ORBIT_TARGET: Vec3 = [0, 0.64, 0];

const HOME_POS: Vec3 = [4.35, 2.25, 5.35];

const PRESETS: Record<Exclude<CameraPresetName, 'detail'>, { pos: Vec3; target: Vec3 }> = {
  home: { pos: HOME_POS, target: ORBIT_TARGET },
  front: { pos: [6.25, 1.55, 0.12], target: [0.15, 0.98, 0] },
  rear: { pos: [-6.2, 1.5, -0.12], target: [-0.12, 0.95, 0] },
  left: { pos: [0.04, 1.22, -6.1], target: [0.04, 0.92, 0] },
  right: { pos: [0.04, 1.22, 6.1], target: [0.04, 0.92, 0] },
  top: { pos: [0.04, 7.3, 1.2], target: [0.04, 0.55, 0] },
};

/**
 * Catalogue models use a longer lens for the 3/4 product view. Same framing as the old
 * 30° camera at 3.0 m, but at 10.3 m distance the front wheel no longer looks ~30 % bigger
 * than the rear wheel (reference photos are near-orthographic, ~5 %).
 */
export const HOME_FOV_REAL = 9;

const REAL_PRESETS: Record<Exclude<CameraPresetName, 'detail'>, { pos: Vec3; target: Vec3 }> = {
  home: { pos: [6.08, 2.2, 8.17], target: [0.02, 0.67, 0] },
  front: { pos: [4.0, 0.92, 0.14], target: [0.16, 0.64, 0] },
  rear: { pos: [-4.0, 0.9, -0.14], target: [-0.16, 0.62, 0] },
  left: { pos: [0.0, 0.8, -3.9], target: [0.0, 0.62, 0] },
  right: { pos: [0.0, 0.8, 3.9], target: [0.0, 0.62, 0] },
  top: { pos: [0.0, 4.4, 0.8], target: [0.0, 0.42, 0] },
};

const DETAIL_VIEWS: Record<string, { anchor: Vec3; offset: Vec3 }> = {
  tires: { anchor: [1.32, 0.52, 0], offset: [1.45, 0.85, 2.35] },
  wheels: { anchor: [1.32, 0.52, 0], offset: [1.3, 0.8, 2.25] },
  brakes: { anchor: [1.28, 0.56, 0.08], offset: [1.05, 0.72, 1.95] },
  suspension: { anchor: [1.02, 1.0, 0], offset: [1.65, 0.62, 2.45] },
  handlebar: { anchor: [0.92, 1.76, 0], offset: [1.25, 0.72, 2.05] },
  mirrors: { anchor: [0.9, 1.86, 0.1], offset: [1.35, 0.62, 2.2] },
  lighting: { anchor: [1.08, 1.32, 0], offset: [1.65, 0.55, 2.1] },
  bodywork: { anchor: [0.3, 1.14, 0], offset: [1.35, 1.0, 2.6] },
  seat: { anchor: [-0.35, 1.16, 0], offset: [1.2, 1.05, 2.55] },
  exhaust: { anchor: [-0.95, 0.84, 0.22], offset: [0.6, 0.8, 2.35] },
  fender: { anchor: [1.45, 0.88, 0], offset: [1.3, 0.72, 2.15] },
  drivetrain: { anchor: [-0.72, 0.58, -0.12], offset: [0.2, 0.72, -2.35] },
};

/** Default detail camera anchors for 1:1 metre models (front axle near x ≈ +0.66). */
const REAL_DETAIL_VIEWS: Record<string, { anchor: Vec3; offset: Vec3 }> = {
  tires: { anchor: [0.66, 0.31, 0], offset: [1.0, 0.5, 1.7] },
  wheels: { anchor: [0.66, 0.31, 0], offset: [0.92, 0.48, 1.65] },
  brakes: { anchor: [0.64, 0.34, 0.08], offset: [0.8, 0.42, 1.45] },
  suspension: { anchor: [0.52, 0.68, 0], offset: [1.25, 0.48, 1.85] },
  handlebar: { anchor: [0.34, 0.98, 0], offset: [0.92, 0.48, 1.5] },
  mirrors: { anchor: [0.36, 1.04, 0.1], offset: [1.0, 0.42, 1.6] },
  lighting: { anchor: [0.74, 0.86, 0], offset: [1.3, 0.32, 1.42] },
  bodywork: { anchor: [0.14, 0.72, 0], offset: [1.05, 0.7, 1.95] },
  seat: { anchor: [-0.26, 0.82, 0], offset: [0.95, 0.72, 1.85] },
  exhaust: { anchor: [-0.44, 0.42, 0.14], offset: [0.55, 0.5, 1.7] },
  fender: { anchor: [0.78, 0.58, 0], offset: [0.92, 0.42, 1.55] },
  drivetrain: { anchor: [-0.54, 0.31, -0.08], offset: [0.22, 0.48, -1.75] },
};

export type DetailAnchors = Partial<Record<KitSlot, KitVec3>> | null | undefined;

export function getCameraGoal(
  preset: CameraPresetName,
  slot?: string | null,
  mode: CameraMode = 'test',
  anchors?: DetailAnchors,
): { pos: Vec3; target: Vec3 } {
  if (preset === 'detail') {
    if (mode === 'real') {
      const base = (slot && REAL_DETAIL_VIEWS[slot]) || REAL_DETAIL_VIEWS.bodywork;
      const custom = slot && anchors ? anchors[slot as KitSlot] : undefined;
      const anchor: Vec3 = custom ? [custom[0], custom[1], custom[2]] : base.anchor;
      return {
        pos: [anchor[0] + base.offset[0], anchor[1] + base.offset[1], anchor[2] + base.offset[2]],
        target: anchor,
      };
    }
    const view = (slot && DETAIL_VIEWS[slot]) || DETAIL_VIEWS.bodywork;
    return {
      pos: [view.anchor[0] + view.offset[0], view.anchor[1] + view.offset[1], view.anchor[2] + view.offset[2]],
      target: view.anchor,
    };
  }
  const set = mode === 'real' ? REAL_PRESETS : PRESETS;
  return set[preset] ?? set.home;
}

/** Vertical FOV per camera preset: the real-size home view is telephoto, everything else stays 30°. */
export function getCameraFov(preset: CameraPresetName, mode: CameraMode = 'test'): number {
  return mode === 'real' && preset === 'home' ? HOME_FOV_REAL : 30;
}

export { HOME_POS };
