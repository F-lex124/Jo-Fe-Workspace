import type { KitEntry } from './types';
import { RIEJU_MODELS } from './riejuMrt';
import { R125_MODELS } from './yamahaR125';
import { YAMAHA_ROADSTER_MODELS } from './yamahaRoadsters';
import { YAMAHA_OFFROAD_MODELS } from './yamahaOffroad';
import { GIXXER_MODELS } from './suzukiGixxer';
import { GSX250R_MODELS } from './suzukiGsx250r';
import { VSTROM_MODELS } from './suzukiVstrom';

/** All catalog motorcycles with a dedicated procedural 3D model, keyed by motorcycle slug. */
export const MODEL_KITS: Record<string, KitEntry> = {
  ...RIEJU_MODELS,
  ...R125_MODELS,
  ...YAMAHA_ROADSTER_MODELS,
  ...YAMAHA_OFFROAD_MODELS,
  ...GIXXER_MODELS,
  ...GSX250R_MODELS,
  ...VSTROM_MODELS,
};

export const MODEL_KIT_SLUGS = Object.keys(MODEL_KITS);

export function getModelKit(slug?: string | null): KitEntry | null {
  if (!slug) return null;
  return MODEL_KITS[slug] ?? null;
}

export function hasModelKit(slug?: string | null): boolean {
  return Boolean(slug && MODEL_KITS[slug]);
}

/** Static studio render of a 3D model (generated from the model stage). */
export function modelRenderPath(slug: string): string {
  return `/models/renders/${slug}.jpg`;
}

/** Freigestelltes Studiofoto aus dem Referenzarchiv (transparentes WebP, mit Erlaubnis des Betreibers). */
export function modelPhotoPath(slug: string): string {
  return `/models/photos/${slug}.webp`;
}

export type { KitEntry, KitProps, KitState } from './types';
