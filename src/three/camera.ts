import type { CameraPresetName } from './types';

export type Vec3 = [number, number, number];

export const ORBIT_TARGET: Vec3 = [0.04, 0.94, 0];

const HOME_POS: Vec3 = [4.35, 2.25, 5.35];

const PRESETS: Record<Exclude<CameraPresetName, 'detail'>, { pos: Vec3; target: Vec3 }> = {
  home: { pos: HOME_POS, target: ORBIT_TARGET },
  front: { pos: [6.25, 1.55, 0.12], target: [0.15, 0.98, 0] },
  rear: { pos: [-6.2, 1.5, -0.12], target: [-0.12, 0.95, 0] },
  left: { pos: [0.04, 1.22, -6.1], target: [0.04, 0.92, 0] },
  right: { pos: [0.04, 1.22, 6.1], target: [0.04, 0.92, 0] },
  top: { pos: [0.04, 7.3, 1.2], target: [0.04, 0.55, 0] },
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

export function getCameraGoal(preset: CameraPresetName, slot?: string | null): { pos: Vec3; target: Vec3 } {
  if (preset === 'detail') {
    const view = (slot && DETAIL_VIEWS[slot]) || DETAIL_VIEWS.bodywork;
    return {
      pos: [view.anchor[0] + view.offset[0], view.anchor[1] + view.offset[1], view.anchor[2] + view.offset[2]],
      target: view.anchor,
    };
  }
  return PRESETS[preset] ?? PRESETS.home;
}

export { HOME_POS };
