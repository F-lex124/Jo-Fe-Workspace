import { Component, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { Bounds, Center, OrbitControls, useGLTF } from '@react-three/drei';
import { Box, Rotate3d } from 'lucide-react';

function GlbModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene} />;
}

class GlbErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="scene-fallback" role="alert">
          <Box size={28} />
          <strong>GLB-Datei konnte nicht dargestellt werden</strong>
          <p>
            Die Datei ist gespeichert, konnte aber nicht als gültiges GLB-Modell geladen werden. Häufigste Ursache: unvollständige oder
            beschädigte Datei. Prüfe das Modell in einem GLB-Viewer und lade es erneut hoch.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * Displays a project's uploaded GLB file from the protected project endpoint.
 * Loads the file as a blob so the session cookie protects access.
 */
export function GlbViewer({ projectId, version }: { projectId: string; version: number }) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    setUrl(null);
    setError(null);

    fetch(`/api/projects/${projectId}/model`, { credentials: 'same-origin', headers: { Accept: 'model/gltf-binary, application/json' } })
      .then(async (response) => {
        if (!response.ok) {
          let message = `Das Modell konnte nicht geladen werden (Status ${response.status}).`;
          try {
            const data = (await response.json()) as { error?: string };
            if (data?.error) message = data.error;
          } catch {
            /* keep generic message */
          }
          throw new Error(message);
        }
        return response.blob();
      })
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Das Modell konnte nicht geladen werden.');
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [projectId, version]);

  return (
    <div className="glb-viewer scene-frame">
      {error ? (
        <div className="scene-fallback" role="alert">
          <Box size={28} />
          <strong>Modell nicht verfügbar</strong>
          <p>{error}</p>
        </div>
      ) : !url ? (
        <div className="scene-loading" role="status" aria-live="polite">
          <Rotate3d size={28} className="scene-loading__icon" />
          <span>GLB-Modell wird geladen …</span>
        </div>
      ) : (
        <GlbErrorBoundary key={url}>
          <Suspense
            fallback={
              <div className="scene-loading" role="status" aria-live="polite">
                <span className="spinner" aria-hidden="true" />
                <span>Modell wird verarbeitet …</span>
              </div>
            }
          >
            <Canvas
              dpr={[1, 1.75]}
              camera={{ position: [3.4, 2.2, 4.4], fov: 38, near: 0.05, far: 200 }}
              gl={{ antialias: true, alpha: true }}
              onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
            >
              <ambientLight intensity={0.9} />
              <hemisphereLight args={['#d5edf5', '#182631', 0.65]} />
              <directionalLight position={[4, 6, 4]} intensity={2.1} />
              <directionalLight position={[-4, 2.5, -4]} intensity={0.8} color="#a9d6e5" />
              <Bounds fit clip observe margin={1.15}>
                <Center>
                  <GlbModel url={url} />
                </Center>
              </Bounds>
              <OrbitControls makeDefault enableDamping dampingFactor={0.08} minDistance={1.2} maxDistance={40} />
            </Canvas>
          </Suspense>
        </GlbErrorBoundary>
      )}
      {url && !error && (
        <div className="glb-viewer__hint">
          <span>Ziehen: drehen · Mausrad / Pinch: zoomen</span>
          <span className="badge">Eigenes GLB · nicht maßstabsgeprüft</span>
        </div>
      )}
    </div>
  );
}
