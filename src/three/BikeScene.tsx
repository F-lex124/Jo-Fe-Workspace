import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Grid, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { MotorcycleModel } from './MotorcycleModel';
import { HOME_POS, ORBIT_TARGET, getCameraGoal } from './camera';
import type { BikeSceneProps, CameraRequest } from './types';

function CameraRig({
  controlsRef,
  request,
  autoRotate,
  cancelSignal,
}: {
  controlsRef: React.MutableRefObject<any>;
  request?: CameraRequest | null;
  autoRotate: boolean;
  cancelSignal: number;
}) {
  const goal = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const { camera } = useThree();

  useEffect(() => {
    if (!request) return;
    const next = getCameraGoal(request.preset, request.slot);
    goal.current = {
      pos: new THREE.Vector3(...next.pos),
      target: new THREE.Vector3(...next.target),
    };
    const controls = controlsRef.current;
    if (controls) controls.autoRotate = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request?.nonce]);

  useEffect(() => {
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
    const target = goal.current;
    const controls = controlsRef.current;
    if (!target || !controls) return;
    const dt = Math.min(delta, 0.05);
    const t = 1 - Math.exp(-dt * 5.6);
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

export default function BikeScene({ visuals, decor = null, selectedSlot = null, onSelectSlot, cameraRequest, autoRotate = false, preview = false, onReady }: BikeSceneProps) {
  const controlsRef = useRef<any>(null);
  const [cancelSignal, setCancelSignal] = useState(0);

  return (
    <Canvas
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: 30, near: 0.1, far: 80, position: HOME_POS }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.08;
        gl.setClearColor(0x000000, 0);
        onReady?.();
      }}
      style={{ width: '100%', height: '100%', touchAction: 'none' }}
    >
      <ambientLight intensity={0.34} color="#bdd7e5" />
      <directionalLight position={[4.5, 6, 4]} intensity={2.7} color="#f0f7fb" />
      <directionalLight position={[-5, 3.5, -3.5]} intensity={1.7} color="#7fa6bb" />
      <spotLight position={[-1.5, 5.5, 2.5]} angle={0.55} penumbra={1} intensity={95} distance={18} decay={2} color="#a9d6e5" />

      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3.2} color="#d5edf5" position={[4, 5, 3]} scale={[8, 4, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#526b7a" position={[-5, 2, -4]} scale={[6, 3, 1]} />
        <Lightformer form="circle" intensity={2.4} color="#a9d6e5" position={[0, 6, -2]} scale={4} />
        <Lightformer form="rect" intensity={1.1} color="#8fa9b8" position={[0, 1, 6]} scale={[6, 2, 1]} />
      </Environment>

      <MotorcycleModel visuals={visuals} decor={decor} selectedSlot={selectedSlot} onSelectSlot={onSelectSlot} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.006, 0]}>
        <circleGeometry args={[7.5, 64]} />
        <meshStandardMaterial color="#0c151d" roughness={0.88} metalness={0.22} />
      </mesh>
      <Grid
        position={[0, 0.001, 0]}
        args={[22, 22]}
        cellSize={0.5}
        cellThickness={0.55}
        cellColor="#2a3b47"
        sectionSize={2}
        sectionThickness={0.8}
        sectionColor="#4d6372"
        fadeDistance={10.5}
        fadeStrength={1.2}
        infiniteGrid={false}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.007, 0]}>
        <ringGeometry args={[2.45, 2.47, 96]} />
        <meshBasicMaterial color="#526b7a" transparent opacity={0.58} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.007, 0]}>
        <ringGeometry args={[3.15, 3.165, 96]} />
        <meshBasicMaterial color="#344956" transparent opacity={0.42} />
      </mesh>
      <ContactShadows position={[0, 0.012, 0]} opacity={0.7} scale={8.5} blur={2.1} far={2.2} resolution={512} color="#03070a" />

      <OrbitControls
        ref={controlsRef}
        makeDefault
        target={ORBIT_TARGET}
        enableDamping
        dampingFactor={0.08}
        enablePan={false}
        minDistance={preview ? 4.2 : 2.1}
        maxDistance={preview ? 10 : 9.5}
        minPolarAngle={0.1}
        maxPolarAngle={Math.PI / 2 - 0.035}
        rotateSpeed={0.72}
        zoomSpeed={0.82}
        autoRotate={autoRotate}
        autoRotateSpeed={0.85}
        onStart={() => setCancelSignal((value) => value + 1)}
      />
      <CameraRig controlsRef={controlsRef} request={cameraRequest} autoRotate={autoRotate} cancelSignal={cancelSignal} />
    </Canvas>
  );
}
