import { useMemo } from 'react';
import type { DecorStyle, VisualsMap } from './types';
import { resolveKitState, type KitEntry } from './bikes/types';

/**
 * Renders one of the detailed procedural catalogue motorcycle kits and maps the
 * configurator's visual keys (stock / alternative / removed) onto the model.
 */
export function KitModel({
  kit,
  slug,
  visuals,
  decor,
  selectedSlot,
  onSelectSlot,
}: {
  kit: KitEntry;
  slug: string;
  visuals: VisualsMap;
  decor: DecorStyle | null;
  selectedSlot?: string | null;
  onSelectSlot?: (slot: string) => void;
}) {
  const state = useMemo(() => resolveKitState(visuals), [visuals]);
  const Component = kit.Component;
  return (
    <group name={`bike-kit-${slug}`}>
      <Component slug={slug} state={state} decor={decor} selectedSlot={selectedSlot} onSelectSlot={onSelectSlot} />
    </group>
  );
}
