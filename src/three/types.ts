import type { DecorPattern } from '../../shared/types';

export type DecorStyle = {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  pattern: DecorPattern;
};

export type VisualsMap = Record<string, string | null | undefined>;

export type CameraPresetName = 'home' | 'front' | 'rear' | 'left' | 'right' | 'top' | 'detail';

export interface CameraRequest {
  preset: CameraPresetName;
  nonce: number;
  slot?: string | null;
}

export interface BikeSceneProps {
  /** motorcycle slug; selects the detailed catalogue model kit when one exists */
  modelSlug?: string | null;
  visuals: VisualsMap;
  decor?: DecorStyle | null;
  selectedSlot?: string | null;
  onSelectSlot?: (slot: string) => void;
  cameraRequest?: CameraRequest | null;
  autoRotate?: boolean;
  preview?: boolean;
  onReady?: () => void;
}
