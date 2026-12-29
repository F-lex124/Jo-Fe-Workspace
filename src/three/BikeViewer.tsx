import { Component, Suspense, lazy, type ReactNode } from 'react';
import { Box, Rotate3d } from 'lucide-react';
import type { BikeSceneProps } from './types';

const LazyBikeScene = lazy(() => import('./BikeScene'));

class SceneErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="scene-fallback" role="alert">
          <Box size={30} />
          <strong>3D-Ansicht nicht verfügbar</strong>
          <p>Dein Browser oder Gerät konnte die WebGL-Szene nicht starten. Alle übrigen Funktionen bleiben nutzbar.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

function SceneLoading() {
  return (
    <div className="scene-loading" role="status" aria-live="polite">
      <Rotate3d size={28} className="scene-loading__icon" />
      <span>3D-Modell wird geladen …</span>
    </div>
  );
}

/**
 * Shared lazy-loaded 3D viewer used by the home preview, detail pages and the configurator.
 * The WebGL code only loads when a scene is actually rendered or scrolled into view.
 */
export function BikeViewer(props: BikeSceneProps) {
  return (
    <SceneErrorBoundary>
      <Suspense fallback={<SceneLoading />}>
        <LazyBikeScene {...props} />
      </Suspense>
    </SceneErrorBoundary>
  );
}
