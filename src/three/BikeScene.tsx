import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Grid, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { MotorcycleModel } from './MotorcycleModel';
import { KitModel } from './KitModel';
import { getModelKit } from './bikes';
import {
  ORBIT_TARGET,
  REAL_ORBIT_TARGET,
  getCameraGoal,
  getCameraFov,
  type CameraMode,
  type DetailAnchors,
} from './camera';
import type { BikeSceneProps, CameraRequest } from './types';

function CameraRig({
  controlsRef,
  request,
  autoRotate,
  cancelSignal,
  mode,
  anchors,
}: {
  controlsRef: React.MutableRefObject<any>;
  request?: CameraRequest | null;
  autoRotate: boolean;
  cancelSignal: number;
  mode: CameraMode;
  anchors?: DetailAnchors;
}) {
  const goal = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const presetRef = useRef(request?.preset ?? 'home');
  const fovGoal = useRef<number | null>(null);
  const cancelInit = useRef(true);
  const { camera } = useThree();

  useEffect(() => {
    fovGoal.current = getCameraFov(presetRef.current, mode);
  }, [mode]);

  useEffect(() => {
    if (!request) return;
    presetRef.current = request.preset;
    fovGoal.current = getCameraFov(request.preset, mode);
    const next = getCameraGoal(request.preset, request.slot, mode, anchors);
    goal.current = {
      pos: new THREE.Vector3(...next.pos),
      target: new THREE.Vector3(...next.target),
    };
    const controls = controlsRef.current;
    if (controls) controls.autoRotate = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request?.nonce, mode]);

  useEffect(() => {
    // The first run is the mount pass: keep a camera request that arrived with mount
    // (e.g. /modell-buehne/<slug>?view=front). Clear the goal only on user interaction.
    if (cancelInit.current) {
      cancelInit.current = false;
      return;
    }
    goal.current = null;
    const controls = controlsRef.current;
    if (controls) controls.autoRotate = autoRotate;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cancelSignal]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.autoRotateSpeed = 0.85;
    if (!goal.current) controls.autoRotate = autoRotate;
  }, [autoRotate, controlsRef]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = 1 - Math.exp(-dt * 5.6);
    // Ease the lens between the telephoto home view and the wide detail/preset views.
    const nextFov = fovGoal.current;
    if (nextFov !== null && (camera as THREE.PerspectiveCamera).isPerspectiveCamera) {
      const cam = camera as THREE.PerspectiveCamera;
      const diff = nextFov - cam.fov;
      if (Math.abs(diff) > 0.01) {
        cam.fov += diff * t;
        cam.updateProjectionMatrix();
      } else if (cam.fov !== nextFov) {
        cam.fov = nextFov;
        cam.updateProjectionMatrix();
      }
    }
    const target = goal.current;
    const controls = controlsRef.current;
    if (!target || !controls) return;
    camera.position.lerp(target.pos, t);
    controls.target.lerp(target.target, t);
    controls.update();
    if (camera.position.distanceTo(target.pos) < 0.018 && controls.target.distanceTo(target.target) < 0.018) {
      camera.position.copy(target.pos);
      controls.target.copy(target.target);
      controls.update();
      goal.current = null;
      if (autoRotate) controls.autoRotate = true;
    }
  });

  return null;
}

export default function BikeScene({
  modelSlug = null,
  visuals,
  decor = null,
  selectedSlot = null,
  onSelectSlot,
  cameraRequest,
  autoRotate = false,
  preview = false,
  onReady,
}: BikeSceneProps) {
  const controlsRef = useRef<any>(null);
  const [cancelSignal, setCancelSignal] = useState(0);
  const kit = getModelKit(modelSlug);
  const mode: CameraMode = kit ? 'real' : 'test';
  const home = getCameraGoal('home', null, mode);
  const target = mode === 'real' ? REAL_ORBIT_TARGET : ORBIT_TARGET;
  // Contact shadow is re-baked only when the bike changes (static scene, one shadow pass instead of continuous).
  const shadowKey = useMemo(
    () =>
      `${modelSlug ?? 'test'}|${JSON.stringify(visuals)}|${
        decor ? `${decor.primaryColor}${decor.secondaryColor}${decor.accentColor}${decor.pattern}` : 'orig'
      }`,
    [modelSlug, visuals, decor],
  );

  // Static studio stage renders (catalogue thumbnails, QA shots) are supersampled at 2x for crisp edges.
  const hiResStage = typeof window !== 'undefined' && window.location.pathname.startsWith('/modell-buehne');

  return (
    <Canvas
      dpr={hiResStage ? 2 : [1, 1.6]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: getCameraFov(cameraRequest?.preset ?? 'home', mode), near: 0.05, far: 80, position: home.pos }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.14;
        gl.setClearColor(0x000000, 0);
        onReady?.();
      }}
      style={{ width: '100%', height: '100%', touchAction: 'none' }}
    >
      <ambientLight intensity={0.3} color="#e4edf2" />
      <directionalLight position={[4.5, 6, 4]} intensity={3.1} color="#ffffff" />
      <directionalLight position={[-5, 3.5, -3.5]} intensity={1.75} color="#b4d5e4" />
      <spotLight position={[-1.5, 5.5, 2.5]} angle={0.55} penumbra={1} intensity={85} distance={18} decay={2} color="#cfe8f2" />

      <Environment resolution={192} frames={1}>
        <Lightformer form="rect" intensity={3.2} color="#e8f6fb" position={[4, 5, 3]} scale={[8, 4, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#526b7a" position={[-5, 2, -4]} scale={[6, 3, 1]} />
        <Lightformer form="circle" intensity={2.4} color="#b9e3f0" position={[0, 6, -2]} scale={4} />
        <Lightformer form="rect" intensity={1.1} color="#b2c9d6" position={[0, 1, 6]} scale={[6, 2, 1]} />
        {/* long studio strips for crisp clearcoat highlights on tank and fairings */}
        <Lightformer form="rect" intensity={2.6} color="#ffffff" position={[0, 5.4, 0.6]} scale={[7, 0.65, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#f6ead9" position={[3.6, 1.5, 3.6]} scale={[4.5, 0.5, 1]} />
        <Lightformer form="rect" intensity={1.15} color="#a9c8d8" position={[-4, 1.8, 2]} scale={[4.5, 0.6, 1]} />
      </Environment>

      {kit && modelSlug ? (
        <KitModel
          kit={kit}
          slug={modelSlug}
          visuals={visuals}
          decor={decor}
          selectedSlot={selectedSlot}
          onSelectSlot={onSelectSlot}
        />
      ) : (
        <MotorcycleModel visuals={visuals} decor={decor} selectedSlot={selectedSlot} onSelectSlot={onSelectSlot} />
      )}

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.006, 0]}>
        <circleGeometry args={[7.5, 64]} />
        <meshStandardMaterial color="#2b4152" roughness={0.88} metalness={0.22} />
      </mesh>
      <Grid
        position={[0, 0.001, 0]}
        args={[22, 22]}
        cellSize={0.5}
        cellThickness={0.55}
        cellColor="#3b5466"
        sectionSize={2}
        sectionThickness={0.8}
        sectionColor="#5d8398"
        fadeDistance={10.5}
        fadeStrength={1.2}
        infiniteGrid={false}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.007, 0]}>
        <ringGeometry args={[2.45, 2.47, 96]} />
        <meshBasicMaterial color="#8fb0c2" transparent opacity={0.62} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.007, 0]}>
        <ringGeometry args={[3.15, 3.165, 96]} />
        <meshBasicMaterial color="#4a6b80" transparent opacity={0.46} />
      </mesh>
      <ContactShadows
        key={shadowKey}
        frames={1}
        position={[0, 0.012, 0]}
        opacity={0.78}
        scale={mode === 'real' ? 6.2 : 8.5}
        blur={1.9}
        far={mode === 'real' ? 1.7 : 2.2}
        resolution={mode === 'real' ? 384 : 512}
        color="#03070a"
      />

      <OrbitControls
        ref={controlsRef}
        makeDefault
        target={target}
        enableDamping
        dampingFactor={0.08}
        enablePan={false}
        minDistance={mode === 'real' ? (preview ? 2.4 : 1.35) : preview ? 4.2 : 2.1}
        maxDistance={mode === 'real' ? 11.5 : preview ? 10 : 9.5}
        minPolarAngle={0.1}
        maxPolarAngle={Math.PI / 2 - 0.035}
        rotateSpeed={0.72}
        zoomSpeed={0.82}
        autoRotate={autoRotate}
        autoRotateSpeed={0.85}
        onStart={() => setCancelSignal((value) => value + 1)}
      />
      <CameraRig
        controlsRef={controlsRef}
        request={cameraRequest}
        autoRotate={autoRotate}
        cancelSignal={cancelSignal}
        mode={mode}
        anchors={kit?.meta.anchors}
      />
    </Canvas>
  );
}
