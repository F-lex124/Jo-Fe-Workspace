import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { BikeViewer } from '../three/BikeViewer';
import { getModelKit } from '../three/bikes';
import { ORIGINAL_VISUALS } from '../three/originalVisuals';
import type { CameraPresetName } from '../three/types';

const VIEWS: CameraPresetName[] = ['home', 'front', 'rear', 'left', 'right', 'top', 'detail'];

/**
 * Pure studio stage for one catalogue 3D model. Used to render the catalogue
 * thumbnails (static JPGs) and for look checks. It has no site chrome.
 */
export function ModelStagePage() {
  const { slug = '' } = useParams();
  const kit = getModelKit(slug);
  const params = new URLSearchParams(window.location.search);
  const viewParam = params.get('view') as CameraPresetName | null;
  const view: CameraPresetName = viewParam && VIEWS.includes(viewParam) ? viewParam : 'home';
  const slot = params.get('slot');

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  if (!kit) {
    return (
      <div className="model-stage model-stage--missing">
        <p>Für „{slug}“ gibt es kein 3D-Modell.</p>
      </div>
    );
  }

  return (
    <div className="model-stage">
      <div className="model-stage__canvas">
        <BikeViewer
          modelSlug={slug}
          visuals={ORIGINAL_VISUALS}
          cameraRequest={{ preset: view, nonce: 1, slot }}
          autoRotate={false}
        />
      </div>
    </div>
  );
}
