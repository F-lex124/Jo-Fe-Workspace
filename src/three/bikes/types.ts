import type { ReactNode } from 'react';
import type { DecorStyle, VisualsMap } from '../types';

export type Vec3 = [number, number, number];

export const KIT_SLOTS = [
  'tires',
  'wheels',
  'brakes',
  'suspension',
  'handlebar',
  'mirrors',
  'lighting',
  'bodywork',
  'seat',
  'exhaust',
  'fender',
  'drivetrain',
] as const;

export type KitSlot = (typeof KIT_SLOTS)[number];

/** Global original visual key per slot (as stored in the database for the test carrier). */
export const ORIGINAL_KEY: Record<KitSlot, string> = {
  tires: 'tires.profile',
  wheels: 'wheels.spoke',
  brakes: 'brakes.standard',
  suspension: 'suspension.standard',
  handlebar: 'handlebar.wide',
  mirrors: 'mirrors.standard',
  lighting: 'lighting.round',
  bodywork: 'bodywork.shrouds',
  seat: 'seat.bench',
  exhaust: 'exhaust.stock',
  fender: 'fender.long',
  drivetrain: 'drivetrain.stock',
};

/** For a model kit a slot is either in its authentic stock configuration, in an alternative configuration, or removed. */
export type SlotMode = 'stock' | 'alt' | 'removed';
export type ExhaustMode = 'stock' | 'short' | 'race' | 'removed';
export type DrivetrainMode = 'stock' | 'gold' | 'gear45' | 'removed';

export interface KitState {
  modes: Record<KitSlot, SlotMode>;
  keys: Record<KitSlot, string | null>;
  exhaust: ExhaustMode;
  drivetrain: DrivetrainMode;
  tires: SlotMode;
  wheels: SlotMode;
  brakes: SlotMode;
  suspension: SlotMode;
  handlebar: SlotMode;
  mirrors: SlotMode;
  lighting: SlotMode;
  bodywork: SlotMode;
  seat: SlotMode;
  fender: SlotMode;
}

export function resolveKitState(visuals: VisualsMap): KitState {
  const modes = {} as Record<KitSlot, SlotMode>;
  const keys = {} as Record<KitSlot, string | null>;
  for (const slot of KIT_SLOTS) {
    const present = slot in visuals;
    const raw = present ? visuals[slot] ?? null : ORIGINAL_KEY[slot];
    keys[slot] = raw;
    modes[slot] = raw === null ? 'removed' : raw === ORIGINAL_KEY[slot] ? 'stock' : 'alt';
  }
  const exhaust: ExhaustMode =
    keys.exhaust === null ? 'removed' : keys.exhaust === 'exhaust.race' ? 'race' : keys.exhaust === 'exhaust.short' ? 'short' : 'stock';
  const drivetrain: DrivetrainMode =
    keys.drivetrain === null
      ? 'removed'
      : keys.drivetrain === 'drivetrain.gold'
        ? 'gold'
        : keys.drivetrain === 'drivetrain.gear45'
          ? 'gear45'
          : 'stock';
  return {
    modes,
    keys,
    exhaust,
    drivetrain,
    tires: modes.tires,
    wheels: modes.wheels,
    brakes: modes.brakes,
    suspension: modes.suspension,
    handlebar: modes.handlebar,
    mirrors: modes.mirrors,
    lighting: modes.lighting,
    bodywork: modes.bodywork,
    seat: modes.seat,
    fender: modes.fender,
  };
}

export interface KitProps {
  /** motorcycle slug (selects the variant inside a family builder) */
  slug: string;
  state: KitState;
  decor: DecorStyle | null;
  selectedSlot?: string | null;
  onSelectSlot?: (slot: string) => void;
}

export type KitComponent = (props: KitProps) => ReactNode;

export interface KitEntry {
  Component: KitComponent;
  meta: KitMeta;
}

export interface Livery {
  primary: string;
  secondary: string;
  accent: string;
  decorated: boolean;
}

export interface KitMeta {
  family: string;
  /** factory livery colours shown when no decor is active */
  livery: { primary: string; secondary: string; accent: string };
  /** anchor points for the detail camera, in model coordinates (metres) */
  anchors?: Partial<Record<KitSlot, Vec3>>;
  tagline?: string;
}

export function liveryFor(meta: KitMeta, decor: DecorStyle | null): Livery {
  if (!decor) return { ...meta.livery, decorated: false };
  return { primary: decor.primaryColor, secondary: decor.secondaryColor, accent: decor.accentColor, decorated: true };
}

/** Matte/gloss paint helper for two-tone decors: returns primary or secondary depending on pattern. */
export function splitColors(livery: Livery): { upper: string; lower: string; graphic: string } {
  return { upper: livery.primary, lower: livery.secondary, graphic: livery.accent };
}
