import { memo, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { DecorPattern } from '../../shared/types';
import type { DecorStyle, VisualsMap } from './types';

export const REAR_X = -1.22;
export const FRONT_X = 1.32;
export const WHEEL_Y = 0.5;
export const WHEEL_R = 0.5;

type Vec3 = [number, number, number];

const GOLD = '#c4a15d';
const RUBBER = '#0d141a';
const METAL = '#7f909c';
const METAL_LIGHT = '#a7b6c0';
const DARK_METAL = '#263540';
const FRAME = '#4b5f6c';

/* ------------------------------------------------------------------ */
/* Selection wrapper with pulsing highlight                            */
/* ------------------------------------------------------------------ */

interface SelectableProps {
  slot: string;
  selected: boolean;
  onSelect?: (slot: string) => void;
  children: ReactNode;
  position?: Vec3;
  rotation?: Vec3;
}

function Selectable({ slot, selected, onSelect, children, position, rotation }: SelectableProps) {
  const ref = useRef<THREE.Group>(null);
  const wasSelected = useRef(false);

  useEffect(() => {
    return () => {
      if (onSelect) document.body.style.cursor = '';
    };
  }, [onSelect]);

  useFrame(({ clock }) => {
    const group = ref.current;
    if (!group) return;
    if (!selected && !wasSelected.current) return;
    const pulse = selected ? Math.sin(clock.getElapsedTime() * 4.4) * 0.5 + 0.5 : 0;
    group.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const material of materials) {
        const mat = material as THREE.MeshStandardMaterial;
        if (!mat || !mat.emissive) continue;
        if (mesh.userData.__baseEmissive === undefined) {
          mesh.userData.__baseEmissive = mat.emissive.getHex();
          mesh.userData.__baseEmissiveIntensity = mat.emissiveIntensity ?? 0;
        }
        if (selected) {
          mat.emissive.set('#a9d6e5');
          mat.emissiveIntensity = 0.26 + pulse * 0.44;
        } else {
          mat.emissive.setHex(mesh.userData.__baseEmissive);
          mat.emissiveIntensity = mesh.userData.__baseEmissiveIntensity;
        }
      }
    });
    wasSelected.current = selected;
  });

  return (
    <group
      ref={ref}
      position={position}
      rotation={rotation}
      onClick={
        onSelect
          ? (event) => {
              event.stopPropagation();
              onSelect(slot);
            }
          : undefined
      }
      onPointerOver={
        onSelect
          ? (event) => {
              event.stopPropagation();
              document.body.style.cursor = 'pointer';
            }
          : undefined
      }
      onPointerOut={
        onSelect
          ? () => {
              document.body.style.cursor = '';
            }
          : undefined
      }
    >
      {children}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Geometry helpers                                                    */
/* ------------------------------------------------------------------ */

function Segment({
  a,
  b,
  radius,
  color,
  metalness = 0.65,
  roughness = 0.42,
  radial = 12,
}: {
  a: Vec3;
  b: Vec3;
  radius: number;
  color: string;
  metalness?: number;
  roughness?: number;
  radial?: number;
}) {
  const { midpoint, quat, length } = useMemo(() => {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const dir = end.clone().sub(start);
    return {
      length: dir.length(),
      midpoint: start.clone().add(end).multiplyScalar(0.5),
      quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()),
    };
  }, [a[0], a[1], a[2], b[0], b[1], b[2]]);

  return (
    <mesh position={[midpoint.x, midpoint.y, midpoint.z]} quaternion={quat}>
      <cylinderGeometry args={[radius, radius, length, radial]} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
    </mesh>
  );
}

function CurveTube({
  points,
  radius,
  color,
  metalness = 0.88,
  roughness = 0.3,
  tubularSegments = 36,
}: {
  points: Vec3[];
  radius: number;
  color: string;
  metalness?: number;
  roughness?: number;
  tubularSegments?: number;
}) {
  const key = JSON.stringify(points);
  const curve = useMemo(
    () => new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );
  return (
    <mesh>
      <tubeGeometry args={[curve, tubularSegments, radius, 10, false]} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
    </mesh>
  );
}

function Spring({
  a,
  b,
  radius,
  coils,
  tube,
  color,
}: {
  a: Vec3;
  b: Vec3;
  radius: number;
  coils: number;
  tube: number;
  color: string;
}) {
  const key = `${a.join(',')}-${b.join(',')}-${radius}-${coils}`;
  const curve = useMemo(() => {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const dir = end.clone().sub(start);
    const length = dir.length();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    const pts: THREE.Vector3[] = [];
    const steps = coils * 16;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const angle = t * coils * Math.PI * 2;
      const local = new THREE.Vector3(Math.cos(angle) * radius, t * length, Math.sin(angle) * radius);
      pts.push(local.applyQuaternion(quat).add(start));
    }
    return new THREE.CatmullRomCurve3(pts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return (
    <mesh>
      <tubeGeometry args={[curve, coils * 20, tube, 8, false]} />
      <meshStandardMaterial color={color} metalness={0.55} roughness={0.38} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* Wheels                                                              */
/* ------------------------------------------------------------------ */

function TirePiece({
  x,
  width,
  slick,
  selected,
  onSelect,
}: {
  x: number;
  width: number;
  slick: boolean;
  selected: boolean;
  onSelect?: (slot: string) => void;
}) {
  const treadCount = 26;
  const zScale = width / 0.2;
  return (
    <Selectable slot="tires" selected={selected} onSelect={onSelect} position={[x, WHEEL_Y, 0]}>
      <mesh scale={[1, 1, zScale]}>
        <torusGeometry args={[WHEEL_R - 0.1, 0.1, 16, 56]} />
        <meshStandardMaterial color={RUBBER} roughness={0.94} metalness={0.04} />
      </mesh>
      {!slick &&
        Array.from({ length: treadCount }, (_, index) => {
          const angle = (index / treadCount) * Math.PI * 2 + 0.08;
          const r = WHEEL_R - 0.004;
          return (
            <mesh
              key={index}
              position={[Math.cos(angle) * r, Math.sin(angle) * r, 0]}
              rotation={[0, 0, angle + (index % 2 === 0 ? 0.34 : -0.34)]}
            >
              <boxGeometry args={[0.062, 0.027, width * 0.78]} />
              <meshStandardMaterial color="#18222b" roughness={0.95} metalness={0.02} />
            </mesh>
          );
        })}
      {slick && (
        <>
          <mesh scale={[1, 1, zScale + 0.03]}>
            <torusGeometry args={[WHEEL_R - 0.045, 0.008, 8, 56]} />
            <meshStandardMaterial color="#a9d6e5" roughness={0.55} metalness={0.15} />
          </mesh>
          <mesh scale={[1, 1, zScale + 0.02]} position={[0, 0, 0]}>
            <torusGeometry args={[WHEEL_R - 0.17, 0.004, 6, 48]} />
            <meshStandardMaterial color="#2a3945" roughness={0.8} metalness={0.05} />
          </mesh>
        </>
      )}
    </Selectable>
  );
}

function RimPiece({
  x,
  cast,
  selected,
  onSelect,
}: {
  x: number;
  cast: boolean;
  selected: boolean;
  onSelect?: (slot: string) => void;
}) {
  return (
    <Selectable slot="wheels" selected={selected} onSelect={onSelect} position={[x, WHEEL_Y, 0]}>
      <mesh>
        <torusGeometry args={[0.312, 0.03, 12, 48]} />
        <meshStandardMaterial color={cast ? '#40525f' : METAL} metalness={0.88} roughness={0.3} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.078, 0.078, 0.14, 20]} />
        <meshStandardMaterial color={DARK_METAL} metalness={0.8} roughness={0.4} />
      </mesh>
      {cast
        ? Array.from({ length: 5 }, (_, index) => {
            const angle = (index / 5) * Math.PI * 2 + 0.28;
            return (
              <mesh key={index} position={[Math.cos(angle) * 0.175, Math.sin(angle) * 0.175, 0]} rotation={[0, 0, angle]}>
                <boxGeometry args={[0.245, 0.072, 0.046]} />
                <meshStandardMaterial color="#40525f" metalness={0.86} roughness={0.32} />
              </mesh>
            );
          })
        : Array.from({ length: 16 }, (_, index) => {
            const angle = (index / 16) * Math.PI * 2 + 0.1;
            return (
              <mesh key={index} position={[Math.cos(angle) * 0.175, Math.sin(angle) * 0.175, 0]} rotation={[0, 0, angle]}>
                <boxGeometry args={[0.235, 0.0085, 0.0085]} />
                <meshStandardMaterial color={METAL_LIGHT} metalness={0.9} roughness={0.28} />
              </mesh>
            );
          })}
      {[1, -1].map((side) => (
        <mesh key={side} position={[0, 0, side * 0.078]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.038, 0.038, 0.022, 16]} />
          <meshStandardMaterial color="#a9d6e5" metalness={0.55} roughness={0.35} />
        </mesh>
      ))}
    </Selectable>
  );
}

function BrakePiece({
  x,
  radius,
  wave,
  caliperAngle,
  selected,
  onSelect,
}: {
  x: number;
  radius: number;
  wave: boolean;
  caliperAngle: number;
  selected: boolean;
  onSelect?: (slot: string) => void;
}) {
  const caliperX = x + Math.cos(caliperAngle) * radius * 1.07;
  const caliperY = WHEEL_Y + Math.sin(caliperAngle) * radius * 1.07;
  return (
    <Selectable slot="brakes" selected={selected} onSelect={onSelect}>
      <group position={[x, WHEEL_Y, 0.082]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[radius, radius, 0.014, 36]} />
          <meshStandardMaterial color={wave ? GOLD : METAL_LIGHT} metalness={0.92} roughness={0.27} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[radius * 0.52, radius * 0.52, 0.027, 24]} />
          <meshStandardMaterial color={DARK_METAL} metalness={0.8} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.018]}>
          <torusGeometry args={[radius * 0.86, 0.011, 8, 40]} />
          <meshStandardMaterial color="#536673" metalness={0.8} roughness={0.4} />
        </mesh>
        {wave &&
          Array.from({ length: 10 }, (_, index) => {
            const angle = (index / 10) * Math.PI * 2;
            return (
              <mesh key={index} position={[Math.cos(angle) * radius * 0.97, Math.sin(angle) * radius * 0.97, 0]} rotation={[0, 0, angle]}>
                <boxGeometry args={[0.03, 0.035, 0.027]} />
                <meshStandardMaterial color="#3a4a56" metalness={0.8} roughness={0.4} />
              </mesh>
            );
          })}
      </group>
      <group position={[caliperX, caliperY, 0.108]} rotation={[0, 0, caliperAngle + Math.PI / 2]}>
        <mesh>
          <boxGeometry args={[0.085, 0.16, 0.06]} />
          <meshStandardMaterial color="#17242e" metalness={0.55} roughness={0.45} />
        </mesh>
        <mesh position={[0.02, 0.02, 0.036]}>
          <boxGeometry args={[0.022, 0.09, 0.012]} />
          <meshStandardMaterial color="#a9d6e5" metalness={0.5} roughness={0.4} />
        </mesh>
      </group>
    </Selectable>
  );
}

/* ------------------------------------------------------------------ */
/* Drivetrain                                                          */
/* ------------------------------------------------------------------ */

function DrivetrainPart({
  gold,
  gear45,
  selected,
  onSelect,
}: {
  gold: boolean;
  gear45: boolean;
  selected: boolean;
  onSelect?: (slot: string) => void;
}) {
  const sprocketRadius = gear45 ? 0.185 : 0.155;
  const chainColor = gold ? '#c4a15d' : '#4c5a63';
  const front: Vec3 = [-0.03, 0.64, -0.11];
  const rear: Vec3 = [REAR_X, WHEEL_Y, -0.11];
  const angle = Math.atan2(rear[1] - front[1], rear[0] - front[0]);
  const length = Math.hypot(rear[0] - front[0], rear[1] - front[1]);
  const base = gold ? '#b89453' : '#5b6c78';
  return (
    <Selectable slot="drivetrain" selected={selected} onSelect={onSelect}>
      <mesh position={[REAR_X, WHEEL_Y, -0.118]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[sprocketRadius, sprocketRadius, 0.022, 32]} />
        <meshStandardMaterial color={base} metalness={0.86} roughness={0.34} />
      </mesh>
      <mesh position={[REAR_X, WHEEL_Y, -0.132]}>
        <torusGeometry args={[sprocketRadius + 0.012, 0.013, 6, 36]} />
        <meshStandardMaterial color={base} metalness={0.86} roughness={0.34} />
      </mesh>
      <mesh position={[REAR_X, WHEEL_Y, -0.134]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[sprocketRadius * 0.45, sprocketRadius * 0.45, 0.026, 20]} />
        <meshStandardMaterial color={DARK_METAL} metalness={0.75} roughness={0.42} />
      </mesh>
      {[0.045, -0.045].map((offset, index) => {
        const nx = -Math.sin(angle) * offset;
        const ny = Math.cos(angle) * offset;
        return (
          <mesh key={index} position={[(front[0] + rear[0]) / 2 + nx, (front[1] + rear[1]) / 2 + ny, -0.118]} rotation={[0, 0, angle]}>
            <boxGeometry args={[length - 0.05, 0.02, 0.02]} />
            <meshStandardMaterial color={chainColor} metalness={0.82} roughness={0.36} />
          </mesh>
        );
      })}
      <mesh position={[-0.03, 0.64, -0.1]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.085, 0.085, 0.05, 24]} />
        <meshStandardMaterial color="#24333e" metalness={0.75} roughness={0.42} />
      </mesh>
      <mesh position={[-0.03, 0.64, -0.13]}>
        <torusGeometry args={[0.06, 0.014, 8, 24]} />
        <meshStandardMaterial color={base} metalness={0.8} roughness={0.36} />
      </mesh>
    </Selectable>
  );
}

/* ------------------------------------------------------------------ */
/* Front end                                                           */
/* ------------------------------------------------------------------ */

const FORK_ANGLE = 0.32;

function SuspensionPart({
  gold,
  selected,
  onSelect,
}: {
  gold: boolean;
  selected: boolean;
  onSelect?: (slot: string) => void;
}) {
  return (
    <Selectable slot="suspension" selected={selected} onSelect={onSelect} position={[FRONT_X, WHEEL_Y, 0]} rotation={[0, 0, FORK_ANGLE]}>
      {[1, -1].map((side) => (
        <group key={side}>
          <mesh position={[0, 0.37, side * 0.145]}>
            <cylinderGeometry args={[0.052, 0.056, 0.74, 16]} />
            <meshStandardMaterial color="#2d3c47" metalness={0.82} roughness={0.36} />
          </mesh>
          <mesh position={[0, 0.94, side * 0.145]}>
            <cylinderGeometry args={[0.037, 0.04, 0.62, 16]} />
            <meshStandardMaterial color={gold ? GOLD : '#7e909c'} metalness={0.9} roughness={0.26} />
          </mesh>
          <mesh position={[0, 0.69, side * 0.145]}>
            <cylinderGeometry args={[0.058, 0.058, 0.045, 16]} />
            <meshStandardMaterial color="#0f181f" metalness={0.4} roughness={0.7} />
          </mesh>
          <mesh position={[0, 1.265, side * 0.145]}>
            <cylinderGeometry args={[0.033, 0.037, 0.035, 16]} />
            <meshStandardMaterial color={gold ? '#d7b977' : '#9cabb5'} metalness={0.85} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.06, side * 0.19]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.028, 0.028, 0.035, 12]} />
            <meshStandardMaterial color="#a9d6e5" metalness={0.6} roughness={0.36} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.044, 0.044, 0.4, 16]} />
        <meshStandardMaterial color={DARK_METAL} metalness={0.82} roughness={0.36} />
      </mesh>
      {[1.0, 1.215].map((y) => (
        <RoundedBox key={y} args={[0.13, 0.055, 0.41]} radius={0.025} smoothness={3} position={[0, y, 0]}>
          <meshStandardMaterial color="#334551" metalness={0.75} roughness={0.4} />
        </RoundedBox>
      ))}
    </Selectable>
  );
}

function FenderPart({
  short,
  accent,
  selected,
  onSelect,
}: {
  short: boolean;
  accent: string;
  selected: boolean;
  onSelect?: (slot: string) => void;
}) {
  const radius = short ? 0.55 : 0.575;
  const tube = short ? 0.044 : 0.048;
  const arc = short ? 1.0 : 1.72;
  const rot = short ? 0.5 : 0.24;
  return (
    <Selectable slot="fender" selected={selected} onSelect={onSelect} position={[FRONT_X, WHEEL_Y, 0]}>
      <mesh rotation={[0, 0, rot]}>
        <torusGeometry args={[radius, tube, 8, 30, arc]} />
        <meshStandardMaterial color="#1d2b35" roughness={0.5} metalness={0.35} />
      </mesh>
      <mesh rotation={[0, 0, rot]} position={[0, 0, 0]}>
        <torusGeometry args={[radius + tube * 0.96, 0.013, 6, 30, arc]} />
        <meshStandardMaterial color={accent} roughness={0.42} metalness={0.35} />
      </mesh>
      <mesh rotation={[0, 0, rot]} position={[0, 0, 0]}>
        <torusGeometry args={[radius - tube * 0.96, 0.011, 6, 30, arc]} />
        <meshStandardMaterial color="#344956" roughness={0.6} metalness={0.3} />
      </mesh>
    </Selectable>
  );
}

function LightingPart({
  led,
  selected,
  onSelect,
}: {
  led: boolean;
  selected: boolean;
  onSelect?: (slot: string) => void;
}) {
  return (
    <Selectable slot="lighting" selected={selected} onSelect={onSelect} position={[1.085, 1.325, 0]} rotation={[0, 0, 0.08]}>
      {!led ? (
        <>
          <RoundedBox args={[0.2, 0.31, 0.31]} radius={0.07} smoothness={4} rotation={[0, 0, -0.24]} position={[0.02, 0, 0]}>
            <meshStandardMaterial color="#18252f" metalness={0.6} roughness={0.42} />
          </RoundedBox>
          <mesh position={[0.02, 0.0, 0.155]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.135, 0.022, 10, 32]} />
            <meshStandardMaterial color="#31434f" metalness={0.7} roughness={0.38} />
          </mesh>
          <mesh position={[0.02, 0, 0.165]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.113, 0.012, 8, 32]} />
            <meshStandardMaterial color="#a9d6e5" metalness={0.5} roughness={0.3} />
          </mesh>
          <mesh position={[0.02, 0, 0.145]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.125, 0.125, 0.03, 28]} />
            <meshStandardMaterial color="#e5f2f8" emissive="#d5edf5" emissiveIntensity={1.5} roughness={0.15} metalness={0.1} />
          </mesh>
          <mesh position={[0.162, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.145, 0.16, 0.1, 24]} />
            <meshStandardMaterial color="#24343f" metalness={0.7} roughness={0.4} />
          </mesh>
          <mesh position={[-0.035, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.125, 0.125, 0.015, 24]} />
            <meshStandardMaterial color="#334652" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[-0.035, 0.03, 0.008]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.105, 0.105, 0.012, 24]} />
            <meshStandardMaterial color="#e5f2f8" emissive="#d5edf5" emissiveIntensity={1.2} roughness={0.2} />
          </mesh>
          {/* flyscreen */}
          <mesh position={[-0.025, 0.245, 0]} rotation={[0, 0, -0.36]}>
            <boxGeometry args={[0.018, 0.24, 0.27]} />
            <meshPhysicalMaterial color="#0f1a22" roughness={0.14} metalness={0.25} transparent opacity={0.78} />
          </mesh>
          <mesh position={[-0.015, 0.355, 0]} rotation={[0, 0, -0.36]}>
            <boxGeometry args={[0.024, 0.022, 0.28]} />
            <meshStandardMaterial color="#a9d6e5" metalness={0.5} roughness={0.4} />
          </mesh>
        </>
      ) : (
        <>
          <RoundedBox args={[0.15, 0.26, 0.34]} radius={0.045} smoothness={3} rotation={[0, 0, -0.2]} position={[0.02, 0, 0]}>
            <meshStandardMaterial color="#17242e" metalness={0.64} roughness={0.4} />
          </RoundedBox>
          <mesh position={[-0.03, 0.17, 0]} rotation={[0, 0, -0.42]}>
            <boxGeometry args={[0.022, 0.3, 0.31]} />
            <meshStandardMaterial color="#22333f" metalness={0.55} roughness={0.42} />
          </mesh>
          {/* two angular light blades */}
          {[1, -1].map((side) => (
            <mesh key={side} position={[0.105, -0.015, side * 0.088]} rotation={[0, 0, -0.22]}>
              <boxGeometry args={[0.03, 0.185, 0.07]} />
              <meshStandardMaterial color="#e8f5fb" emissive="#d5edf5" emissiveIntensity={1.9} roughness={0.14} metalness={0.1} />
            </mesh>
          ))}
          <mesh position={[0.095, 0.092, 0]} rotation={[0, 0, -0.22]}>
            <boxGeometry args={[0.028, 0.022, 0.24]} />
            <meshStandardMaterial color="#e8f5fb" emissive="#a9d6e5" emissiveIntensity={1.7} roughness={0.15} />
          </mesh>
          <mesh position={[0.108, -0.01, 0]} rotation={[0, 0, -0.22]}>
            <boxGeometry args={[0.02, 0.025, 0.07]} />
            <meshStandardMaterial color="#0d141a" roughness={0.5} />
          </mesh>
        </>
      )}
      <pointLight position={[0.45, 0.03, 0]} intensity={2.4} distance={2.4} decay={2} color="#d5edf5" />
    </Selectable>
  );
}

function HandlebarPart({
  clipon,
  selected,
  onSelect,
}: {
  clipon: boolean;
  selected: boolean;
  onSelect?: (slot: string) => void;
}) {
  if (clipon) {
    return (
      <Selectable slot="handlebar" selected={selected} onSelect={onSelect}>
        {[1, -1].map((side) => (
          <group key={side}>
            <mesh position={[0.885, 1.635, side * 0.29]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.018, 0.018, 0.34, 14]} />
              <meshStandardMaterial color={METAL} metalness={0.86} roughness={0.3} />
            </mesh>
            <mesh position={[0.885, 1.635, side * 0.39]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.029, 0.029, 0.125, 16]} />
              <meshStandardMaterial color="#0c1319" roughness={0.92} metalness={0.05} />
            </mesh>
            <mesh position={[0.885, 1.635, side * 0.458]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.031, 0.031, 0.018, 16]} />
              <meshStandardMaterial color="#a9d6e5" metalness={0.55} roughness={0.36} />
            </mesh>
            <mesh position={[0.915, 1.655, side * 0.17]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.055, 0.055, 0.055, 18]} />
              <meshStandardMaterial color="#263642" metalness={0.75} roughness={0.4} />
            </mesh>
            <mesh position={[0.925, 1.59, side * 0.27]} rotation={[0, 0, 0.12]}>
              <boxGeometry args={[0.14, 0.012, 0.018]} />
              <meshStandardMaterial color={METAL_LIGHT} metalness={0.88} roughness={0.3} />
            </mesh>
          </group>
        ))}
      </Selectable>
    );
  }
  return (
    <Selectable slot="handlebar" selected={selected} onSelect={onSelect} position={[0.925, 1.72, 0]}>
      {[1, -1].map((side) => (
        <mesh key={side} position={[0, 0.05, side * 0.075]}>
          <cylinderGeometry args={[0.03, 0.036, 0.11, 14]} />
          <meshStandardMaterial color={DARK_METAL} metalness={0.75} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[0, 0.11, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.82, 16]} />
        <meshStandardMaterial color={METAL} metalness={0.86} roughness={0.3} />
      </mesh>
      <mesh position={[0.04, 0.19, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 0.56, 12]} />
        <meshStandardMaterial color="#a9d6e5" metalness={0.7} roughness={0.34} />
      </mesh>
      {[1, -1].map((side) => (
        <mesh key={`pad-${side}`} position={[0.014, 0.15, side * 0.205]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.18, 12]} />
          <meshStandardMaterial color={DARK_METAL} metalness={0.7} roughness={0.42} />
        </mesh>
      ))}
      {[1, -1].map((side) => (
        <group key={`grip-${side}`}>
          <mesh position={[0, 0.11, side * 0.365]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.029, 0.029, 0.13, 16]} />
            <meshStandardMaterial color="#0c1319" roughness={0.92} metalness={0.05} />
          </mesh>
          <mesh position={[0, 0.11, side * 0.437]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.031, 0.031, 0.02, 16]} />
            <meshStandardMaterial color="#a9d6e5" metalness={0.55} roughness={0.36} />
          </mesh>
          <mesh position={[0.07, 0.075, side * 0.265]} rotation={[0, 0, 0.1]}>
            <boxGeometry args={[0.15, 0.012, 0.018]} />
            <meshStandardMaterial color={METAL_LIGHT} metalness={0.88} roughness={0.3} />
          </mesh>
        </group>
      ))}
      <RoundedBox args={[0.08, 0.045, 0.16]} radius={0.02} smoothness={2} position={[0, 0.115, 0]}>
        <meshStandardMaterial color={DARK_METAL} metalness={0.7} roughness={0.42} />
      </RoundedBox>
    </Selectable>
  );
}

function MirrorsPart({
  barEnd,
  clipon,
  selected,
  onSelect,
}: {
  barEnd: boolean;
  clipon: boolean;
  selected: boolean;
  onSelect?: (slot: string) => void;
}) {
  const barY = clipon ? 1.635 : 1.83;
  const barX = clipon ? 0.885 : 0.925;
  if (barEnd) {
    const zEnd = clipon ? 0.475 : 0.47;
    return (
      <Selectable slot="mirrors" selected={selected} onSelect={onSelect}>
        {[1, -1].map((side) => (
          <group key={side}>
            <Segment a={[barX, barY + 0.02, side * zEnd]} b={[barX - 0.035, barY + 0.15, side * (zEnd + 0.02)]} radius={0.012} color={METAL} metalness={0.85} />
            <mesh position={[barX - 0.048, barY + 0.215, side * (zEnd + 0.025)]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.075, 0.075, 0.022, 24]} />
              <meshStandardMaterial color="#18252f" metalness={0.6} roughness={0.4} />
            </mesh>
            <mesh position={[barX - 0.062, barY + 0.215, side * (zEnd + 0.025)]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.061, 0.061, 0.008, 24]} />
              <meshStandardMaterial color="#9bb7c4" metalness={0.92} roughness={0.14} />
            </mesh>
          </group>
        ))}
      </Selectable>
    );
  }
  return (
    <Selectable slot="mirrors" selected={selected} onSelect={onSelect}>
      {[1, -1].map((side) => (
        <group key={side}>
          <Segment
            a={[barX, barY, side * 0.27]}
            b={[barX - 0.05, barY + 0.31, side * 0.355]}
            radius={0.013}
            color={METAL}
            metalness={0.82}
          />
          <mesh position={[barX - 0.058, barY + 0.365, side * 0.365]} scale={[0.05, 0.1, 0.085]}>
            <sphereGeometry args={[1, 20, 14]} />
            <meshStandardMaterial color="#1a2832" metalness={0.55} roughness={0.36} />
          </mesh>
          <mesh position={[barX - 0.098, barY + 0.365, side * 0.365]} scale={[0.018, 0.076, 0.062]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial color="#a9d6e5" metalness={0.92} roughness={0.14} />
          </mesh>
        </group>
      ))}
    </Selectable>
  );
}

/* ------------------------------------------------------------------ */
/* Bodywork, seat, exhaust                                             */
/* ------------------------------------------------------------------ */

function paintMaterialProps(primary: string) {
  return { color: primary, roughness: 0.3, metalness: 0.32 };
}

function DecorDecals({
  pattern,
  primary,
  secondary,
  accent,
}: {
  pattern: DecorPattern;
  primary: string;
  secondary: string;
  accent: string;
}) {
  void primary;
  return (
    <>
      {[1, -1].map((side) => (
        <group key={side}>
          {pattern === 'diagonal' && (
            <>
              <RoundedBox
                args={[0.36, 0.078, 0.014]}
                radius={0.01}
                smoothness={2}
                position={[0.33, 1.185, side * 0.197]}
                rotation={[0, 0, -0.58]}
              >
                <meshStandardMaterial color={accent} roughness={0.3} metalness={0.35} />
              </RoundedBox>
              <RoundedBox
                args={[0.3, 0.085, 0.013]}
                radius={0.01}
                smoothness={2}
                position={[0.27, 1.105, side * 0.197]}
                rotation={[0, 0, -0.58]}
              >
                <meshStandardMaterial color={secondary} roughness={0.34} metalness={0.3} />
              </RoundedBox>
            </>
          )}
          {pattern === 'split' && (
            <>
              <RoundedBox
                args={[0.5, 0.12, 0.014]}
                radius={0.012}
                smoothness={2}
                position={[0.31, 1.085, side * 0.196]}
              >
                <meshStandardMaterial color={secondary} roughness={0.34} metalness={0.3} />
              </RoundedBox>
              <RoundedBox
                args={[0.34, 0.022, 0.015]}
                radius={0.008}
                smoothness={2}
                position={[0.33, 1.155, side * 0.198]}
              >
                <meshStandardMaterial color={accent} roughness={0.3} metalness={0.35} />
              </RoundedBox>
            </>
          )}
          {pattern === 'stripes' && (
            <>
              <RoundedBox
                args={[0.4, 0.038, 0.014]}
                radius={0.009}
                smoothness={2}
                position={[0.34, 1.2, side * 0.199]}
                rotation={[0, 0, -0.48]}
              >
                <meshStandardMaterial color={accent} roughness={0.3} metalness={0.35} />
              </RoundedBox>
              <RoundedBox
                args={[0.33, 0.03, 0.014]}
                radius={0.009}
                smoothness={2}
                position={[0.3, 1.135, side * 0.198]}
                rotation={[0, 0, -0.48]}
              >
                <meshStandardMaterial color={accent} roughness={0.3} metalness={0.35} />
              </RoundedBox>
            </>
          )}
          {pattern === 'solid' && (
            <RoundedBox
              args={[0.46, 0.02, 0.014]}
              radius={0.008}
              smoothness={2}
              position={[0.32, 1.13, side * 0.199]}
              rotation={[0, 0, -0.08]}
            >
              <meshStandardMaterial color={accent} roughness={0.3} metalness={0.35} />
            </RoundedBox>
          )}
        </group>
      ))}
    </>
  );
}

function ShroudDecals({
  pattern,
  secondary,
  accent,
}: {
  pattern: DecorPattern;
  secondary: string;
  accent: string;
}) {
  return (
    <>
      {[1, -1].map((side) => (
        <group key={side} position={[0.47, 1.075, side * 0.252]} rotation={[0, -side * 0.24, -0.22]}>
          {pattern === 'diagonal' && (
            <>
              <RoundedBox args={[0.33, 0.075, 0.018]} radius={0.012} smoothness={2} position={[0.01, 0.035, side * 0.006]} rotation={[0, 0, -0.42]}>
                <meshStandardMaterial color={accent} roughness={0.3} metalness={0.35} />
              </RoundedBox>
              <RoundedBox args={[0.24, 0.065, 0.017]} radius={0.012} smoothness={2} position={[-0.05, -0.06, side * 0.006]} rotation={[0, 0, -0.42]}>
                <meshStandardMaterial color={secondary} roughness={0.34} metalness={0.3} />
              </RoundedBox>
            </>
          )}
          {pattern === 'split' && (
            <>
              <RoundedBox args={[0.4, 0.115, 0.018]} radius={0.014} smoothness={2} position={[0, -0.06, side * 0.006]}>
                <meshStandardMaterial color={secondary} roughness={0.34} metalness={0.3} />
              </RoundedBox>
              <RoundedBox args={[0.3, 0.024, 0.019]} radius={0.009} smoothness={2} position={[0.02, 0.02, side * 0.008]}>
                <meshStandardMaterial color={accent} roughness={0.3} metalness={0.35} />
              </RoundedBox>
            </>
          )}
          {pattern === 'stripes' && (
            <>
              <RoundedBox args={[0.34, 0.04, 0.018]} radius={0.01} smoothness={2} position={[0, 0.05, side * 0.006]} rotation={[0, 0, -0.5]}>
                <meshStandardMaterial color={accent} roughness={0.3} metalness={0.35} />
              </RoundedBox>
              <RoundedBox args={[0.3, 0.032, 0.018]} radius={0.01} smoothness={2} position={[-0.03, -0.035, side * 0.006]} rotation={[0, 0, -0.5]}>
                <meshStandardMaterial color={accent} roughness={0.3} metalness={0.35} />
              </RoundedBox>
            </>
          )}
          {pattern === 'solid' && (
            <RoundedBox args={[0.36, 0.022, 0.018]} radius={0.009} smoothness={2} position={[0.02, -0.02, side * 0.006]}>
              <meshStandardMaterial color={accent} roughness={0.3} metalness={0.35} />
            </RoundedBox>
          )}
        </group>
      ))}
    </>
  );
}

function BodyworkPart({
  decor,
  shrouds,
  selected,
  onSelect,
}: {
  decor: DecorStyle;
  shrouds: boolean;
  selected: boolean;
  onSelect?: (slot: string) => void;
}) {
  const { primaryColor, secondaryColor, accentColor, pattern } = decor;
  return (
    <Selectable slot="bodywork" selected={selected} onSelect={onSelect}>
      {/* tank */}
      <RoundedBox args={[0.74, 0.3, 0.38]} radius={0.115} smoothness={5} position={[0.3, 1.16, 0]} rotation={[0, 0, -0.07]}>
        <meshPhysicalMaterial {...paintMaterialProps(primaryColor)} clearcoat={0.65} clearcoatRoughness={0.24} />
      </RoundedBox>
      <RoundedBox args={[0.3, 0.13, 0.22]} radius={0.055} smoothness={4} position={[0.4, 1.292, 0]} rotation={[0, 0, -0.08]}>
        <meshPhysicalMaterial {...paintMaterialProps(primaryColor)} clearcoat={0.65} clearcoatRoughness={0.24} />
      </RoundedBox>
      <mesh position={[0.36, 1.345, 0]}>
        <cylinderGeometry args={[0.042, 0.046, 0.025, 20]} />
        <meshStandardMaterial color={DARK_METAL} metalness={0.7} roughness={0.4} />
      </mesh>

      {shrouds ? (
        <>
          {[1, -1].map((side) => (
            <group key={side}>
              <RoundedBox
                args={[0.47, 0.285, 0.048]}
                radius={0.04}
                smoothness={4}
                position={[0.475, 1.07, side * 0.228]}
                rotation={[0, -side * 0.24, -0.22]}
              >
                <meshPhysicalMaterial {...paintMaterialProps(primaryColor)} clearcoat={0.55} clearcoatRoughness={0.28} />
              </RoundedBox>
              <RoundedBox
                args={[0.16, 0.06, 0.14]}
                radius={0.025}
                smoothness={3}
                position={[0.63, 0.995, side * 0.206]}
                rotation={[0, 0, -0.3]}
              >
                <meshStandardMaterial color="#17242e" metalness={0.5} roughness={0.48} />
              </RoundedBox>
            </group>
          ))}
          <ShroudDecals pattern={pattern} secondary={secondaryColor} accent={accentColor} />
        </>
      ) : (
        <>
          {[1, -1].map((side) => (
            <group key={side}>
              <RoundedBox
                args={[0.28, 0.11, 0.065]}
                radius={0.035}
                smoothness={3}
                position={[0.49, 1.0, side * 0.19]}
                rotation={[0, 0, -0.25]}
              >
                <meshStandardMaterial color="#1b2933" metalness={0.55} roughness={0.46} />
              </RoundedBox>
              <mesh position={[0.28, 0.99, side * 0.225]}>
                <torusGeometry args={[0.075, 0.016, 8, 20, Math.PI * 1.3]} />
                <meshStandardMaterial color={accentColor} metalness={0.5} roughness={0.4} />
              </mesh>
            </group>
          ))}
        </>
      )}
      <DecorDecals pattern={pattern} primary={primaryColor} secondary={secondaryColor} accent={accentColor} />

      {/* tail */}
      <RoundedBox args={[0.72, 0.16, 0.3]} radius={0.06} smoothness={4} position={[-0.93, 1.15, 0]} rotation={[0, 0, -0.14]}>
        <meshPhysicalMaterial {...paintMaterialProps(primaryColor)} clearcoat={0.55} clearcoatRoughness={0.28} />
      </RoundedBox>
      <RoundedBox args={[0.56, 0.055, 0.22]} radius={0.025} smoothness={3} position={[-0.9, 1.075, 0]}>
        <meshStandardMaterial color="#16232d" metalness={0.45} roughness={0.52} />
      </RoundedBox>
      <RoundedBox args={[0.36, 0.06, 0.31]} radius={0.025} smoothness={3} position={[-0.62, 1.115, 0]} rotation={[0, 0, -0.08]}>
        <meshStandardMaterial color={primaryColor} metalness={0.32} roughness={0.34} />
      </RoundedBox>
      <mesh position={[-1.302, 1.205, 0]} rotation={[0, 0, -0.14]}>
        <boxGeometry args={[0.035, 0.05, 0.17]} />
        <meshStandardMaterial color="#e79084" emissive="#e79084" emissiveIntensity={1.3} roughness={0.25} />
      </mesh>
      <Segment a={[-1.31, 1.15, 0]} b={[-1.43, 0.975, 0]} radius={0.016} color="#263540" metalness={0.55} roughness={0.5} />
      <RoundedBox args={[0.02, 0.13, 0.18]} radius={0.008} smoothness={2} position={[-1.455, 0.91, 0]} rotation={[0, 0, -0.3]}>
        <meshStandardMaterial color="#c8d2d8" roughness={0.6} metalness={0.15} />
      </RoundedBox>
      <RoundedBox args={[0.022, 0.025, 0.185]} radius={0.006} smoothness={2} position={[-1.447, 0.872, 0]} rotation={[0, 0, -0.3]}>
        <meshStandardMaterial color="#344956" roughness={0.6} metalness={0.2} />
      </RoundedBox>
      <mesh position={[-1.28, 1.075, 0]} rotation={[0, 0, -0.28]}>
        <boxGeometry args={[0.02, 0.22, 0.2]} />
        <meshStandardMaterial color="#1b2933" metalness={0.4} roughness={0.55} />
      </mesh>
    </Selectable>
  );
}

function SeatPart({
  comfort,
  accent,
  selected,
  onSelect,
}: {
  comfort: boolean;
  accent: string;
  selected: boolean;
  onSelect?: (slot: string) => void;
}) {
  return (
    <Selectable slot="seat" selected={selected} onSelect={onSelect}>
      {!comfort ? (
        <>
          <RoundedBox args={[0.94, 0.085, 0.31]} radius={0.042} smoothness={4} position={[-0.28, 1.16, 0]} rotation={[0, 0, 0.015]}>
            <meshStandardMaterial color="#0d141a" roughness={0.93} metalness={0.04} />
          </RoundedBox>
          {[1, -1].map((side) => (
            <RoundedBox key={side} args={[0.8, 0.012, 0.012]} radius={0.005} smoothness={2} position={[-0.28, 1.13, side * 0.153]} rotation={[0, 0, 0.015]}>
              <meshStandardMaterial color="#49606f" roughness={0.8} metalness={0.05} />
            </RoundedBox>
          ))}
          <RoundedBox args={[0.035, 0.012, 0.28]} radius={0.005} smoothness={2} position={[-0.52, 1.207, 0]} rotation={[0, 0, 0.015]}>
            <meshStandardMaterial color={accent} roughness={0.6} metalness={0.15} />
          </RoundedBox>
        </>
      ) : (
        <>
          <RoundedBox args={[0.56, 0.105, 0.33]} radius={0.048} smoothness={4} position={[-0.02, 1.17, 0]} rotation={[0, 0, 0.02]}>
            <meshStandardMaterial color="#101820" roughness={0.92} metalness={0.04} />
          </RoundedBox>
          <RoundedBox args={[0.4, 0.14, 0.31]} radius={0.052} smoothness={4} position={[-0.585, 1.235, 0]} rotation={[0, 0, 0.05]}>
            <meshStandardMaterial color="#0d141a" roughness={0.93} metalness={0.04} />
          </RoundedBox>
          <RoundedBox args={[0.035, 0.013, 0.335]} radius={0.006} smoothness={2} position={[0.015, 1.232, 0]} rotation={[0, 0, 0.02]}>
            <meshStandardMaterial color={accent} roughness={0.6} metalness={0.15} />
          </RoundedBox>
          <RoundedBox args={[0.29, 0.013, 0.322]} radius={0.006} smoothness={2} position={[-0.585, 1.31, 0]} rotation={[0, 0, 0.05]}>
            <meshStandardMaterial color="#2e404d" roughness={0.85} metalness={0.05} />
          </RoundedBox>
        </>
      )}
    </Selectable>
  );
}

function ExhaustPart({
  kind,
  selected,
  onSelect,
}: {
  kind: 'long' | 'short';
  selected: boolean;
  onSelect?: (slot: string) => void;
}) {
  const config = useMemo(() => {
    if (kind === 'short') {
      const header: Vec3[] = [
        [0.24, 0.77, 0.08],
        [0.42, 0.56, 0.12],
        [0.22, 0.34, 0.16],
        [-0.2, 0.39, 0.2],
        [-0.47, 0.67, 0.245],
      ];
      const start = new THREE.Vector3(-0.45, 0.66, 0.245);
      const end = new THREE.Vector3(-1.04, 0.86, 0.3);
      return { header, start, end, radius: 0.115, bodyColor: '#7f909c', bandColor: '#a9d6e5', long: false };
    }
    const header: Vec3[] = [
      [0.24, 0.77, 0.08],
      [0.42, 0.56, 0.12],
      [0.2, 0.34, 0.16],
      [-0.25, 0.38, 0.19],
      [-0.55, 0.65, 0.22],
    ];
    return {
      header,
      start: new THREE.Vector3(-0.52, 0.63, 0.22),
      end: new THREE.Vector3(-1.42, 1.0, 0.26),
      radius: 0.1,
      bodyColor: '#202c34',
      bandColor: '#3d5160',
      long: true,
    };
  }, [kind]);

  const { midpoint, quat, length } = useMemo(() => {
    const dir = config.end.clone().sub(config.start);
    const len = dir.length();
    return {
      length: len,
      midpoint: config.start.clone().add(config.end).multiplyScalar(0.5),
      quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()),
    };
  }, [config]);

  return (
    <Selectable slot="exhaust" selected={selected} onSelect={onSelect}>
      <CurveTube points={config.header} radius={0.03} color="#98a8b2" metalness={0.9} roughness={0.28} />
      <group position={[midpoint.x, midpoint.y, midpoint.z]} quaternion={quat}>
        <mesh>
          <cylinderGeometry args={[config.radius, config.radius * 0.94, length, 24]} />
          <meshStandardMaterial color={config.bodyColor} metalness={0.72} roughness={0.36} />
        </mesh>
        <mesh position={[0, length * 0.26, 0]}>
          <cylinderGeometry args={[config.radius + 0.008, config.radius + 0.008, config.long ? 0.22 : 0.17, 24]} />
          <meshStandardMaterial color={config.bandColor} metalness={0.68} roughness={0.36} />
        </mesh>
        <mesh position={[0, length / 2 - 0.055, 0]}>
          <cylinderGeometry args={[config.radius * 0.9, config.radius * 0.97, 0.11, 24]} />
          <meshStandardMaterial color="#131d25" metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh position={[0, length / 2 + 0.012, 0]}>
          <cylinderGeometry args={[config.radius * 0.58, config.radius * 0.68, 0.04, 20]} />
          <meshStandardMaterial color="#8fa3b0" metalness={0.92} roughness={0.25} />
        </mesh>
        <mesh position={[0, -length / 2 - 0.02, 0]}>
          <cylinderGeometry args={[config.radius * 0.95, config.radius * 0.55, 0.1, 20]} />
          <meshStandardMaterial color="#6f828e" metalness={0.88} roughness={0.3} />
        </mesh>
        <mesh position={[config.radius * 0.98, 0, 0]}>
          <boxGeometry args={[0.012, length * 0.46, 0.035]} />
          <meshStandardMaterial color={config.long ? '#a9d6e5' : '#344956'} metalness={0.6} roughness={0.38} />
        </mesh>
      </group>
      <Segment
        a={[config.end.x + 0.28, config.end.y + 0.035, config.end.z]}
        b={[-1.02, 1.12, 0.11]}
        radius={0.014}
        color="#3d4f5c"
        metalness={0.7}
        roughness={0.42}
      />
    </Selectable>
  );
}

/* ------------------------------------------------------------------ */
/* Static chassis, engine, swingarm                                    */
/* ------------------------------------------------------------------ */

const StaticAssembly = memo(function StaticAssembly() {
  const framePairs: Array<[Vec3, Vec3]> = [
    [[0.985, 1.43, 0.09], [0.43, 1.05, 0.14]],
    [[0.985, 1.43, -0.09], [0.43, 1.05, -0.14]],
    [[0.43, 1.05, 0.14], [-0.3, 1.07, 0.13]],
    [[0.43, 1.05, -0.14], [-0.3, 1.07, -0.13]],
    [[0.95, 1.37, 0.06], [0.63, 0.64, 0.11]],
    [[0.95, 1.37, -0.06], [0.63, 0.64, -0.11]],
    [[0.63, 0.64, 0.11], [-0.22, 0.58, 0.14]],
    [[0.63, 0.64, -0.11], [-0.22, 0.58, -0.14]],
    [[-0.22, 0.58, 0.14], [-0.4, 0.86, 0.15]],
    [[-0.22, 0.58, -0.14], [-0.4, 0.86, -0.15]],
    [[-0.3, 1.07, 0.11], [-1.14, 1.13, 0.09]],
    [[-0.3, 1.07, -0.11], [-1.14, 1.13, -0.09]],
    [[-0.42, 0.88, 0.11], [-0.82, 1.07, 0.1]],
    [[-0.42, 0.88, -0.11], [-0.82, 1.07, -0.1]],
    [[-0.46, 0.86, 0.1], [-0.46, 0.86, -0.1]],
    [[-0.82, 1.07, 0.1], [-0.82, 1.07, -0.1]],
  ];

  return (
    <group name="static-chassis">
      {/* steering head */}
      <Segment a={[1.0, 1.38, 0]} b={[0.95, 1.57, 0]} radius={0.048} color="#3d4f5c" metalness={0.78} roughness={0.38} />
      {framePairs.map(([a, b], index) => (
        <Segment key={index} a={a} b={b} radius={index < 4 ? 0.03 : 0.024} color={FRAME} metalness={0.72} roughness={0.4} />
      ))}
      {[1, -1].map((side) => (
        <RoundedBox key={side} args={[0.22, 0.24, 0.036]} radius={0.04} smoothness={3} position={[-0.38, 0.74, side * 0.158]}>
          <meshStandardMaterial color="#3f5360" metalness={0.75} roughness={0.4} />
        </RoundedBox>
      ))}

      {/* swingarm */}
      {[1, -1].map((side) => (
        <Segment key={side} a={[-0.4, 0.67, side * 0.155]} b={[REAR_X, WHEEL_Y, side * 0.148]} radius={0.04} color="#6c7f8c" metalness={0.82} roughness={0.34} />
      ))}
      <Segment a={[-0.8, 0.59, -0.145]} b={[-0.8, 0.59, 0.145]} radius={0.028} color="#526672" metalness={0.8} roughness={0.36} />
      <RoundedBox args={[0.13, 0.085, 0.06]} radius={0.025} smoothness={3} position={[REAR_X + 0.05, WHEEL_Y + 0.01, 0.152]}>
        <meshStandardMaterial color="#2c3d49" metalness={0.72} roughness={0.4} />
      </RoundedBox>

      {/* engine */}
      <RoundedBox args={[0.58, 0.37, 0.34]} radius={0.075} smoothness={4} position={[-0.03, 0.65, 0]}>
        <meshStandardMaterial color="#263642" metalness={0.68} roughness={0.42} />
      </RoundedBox>
      <RoundedBox args={[0.27, 0.34, 0.29]} radius={0.055} smoothness={4} position={[0.13, 0.88, 0]} rotation={[0, 0, -0.22]}>
        <meshStandardMaterial color="#334754" metalness={0.72} roughness={0.38} />
      </RoundedBox>
      <RoundedBox args={[0.3, 0.1, 0.31]} radius={0.04} smoothness={3} position={[0.165, 1.0, 0]} rotation={[0, 0, -0.22]}>
        <meshStandardMaterial color="#5e7280" metalness={0.82} roughness={0.32} />
      </RoundedBox>
      <RoundedBox args={[0.16, 0.14, 0.19]} radius={0.045} smoothness={3} position={[0.12, 1.075, 0.01]} rotation={[0, 0, -0.25]}>
        <meshStandardMaterial color="#1b2a34" metalness={0.5} roughness={0.48} />
      </RoundedBox>
      {/* clutch cover (right) */}
      <mesh position={[-0.07, 0.63, 0.196]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.055, 28]} />
        <meshStandardMaterial color="#6f8390" metalness={0.82} roughness={0.32} />
      </mesh>
      <mesh position={[-0.07, 0.63, 0.23]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.058, 0.058, 0.018, 20]} />
        <meshStandardMaterial color="#263642" metalness={0.72} roughness={0.38} />
      </mesh>
      <mesh position={[-0.07, 0.63, 0.224]}>
        <torusGeometry args={[0.097, 0.012, 8, 28]} />
        <meshStandardMaterial color="#a9d6e5" metalness={0.55} roughness={0.36} />
      </mesh>
      <mesh position={[0.14, 0.6, 0.196]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 0.04, 20]} />
        <meshStandardMaterial color="#485d6b" metalness={0.75} roughness={0.36} />
      </mesh>
      {[1, -1].map((side) => (
        <mesh key={side} position={[0.24, 0.82, side * 0.175]}>
          <boxGeometry args={[0.04, 0.26, 0.03]} />
          <meshStandardMaterial color="#405462" metalness={0.7} roughness={0.42} />
        </mesh>
      ))}
      {/* skid plate */}
      <RoundedBox args={[0.64, 0.035, 0.31]} radius={0.025} smoothness={3} position={[0.01, 0.45, 0]} rotation={[0, 0, 0.04]}>
        <meshStandardMaterial color="#3d505d" metalness={0.7} roughness={0.42} />
      </RoundedBox>

      {/* radiator */}
      <group position={[0.69, 0.93, 0]} rotation={[0, 0, -0.12]}>
        <RoundedBox args={[0.06, 0.33, 0.37]} radius={0.02} smoothness={2}>
          <meshStandardMaterial color="#1b2933" metalness={0.55} roughness={0.48} />
        </RoundedBox>
        {[-0.1, -0.045, 0.01, 0.065, 0.12].map((y) => (
          <mesh key={y} position={[0.034, y, 0]}>
            <boxGeometry args={[0.012, 0.018, 0.31]} />
            <meshStandardMaterial color="#5a7080" metalness={0.75} roughness={0.38} />
          </mesh>
        ))}
      </group>

      {/* rear shock */}
      <Segment a={[-0.55, 0.68, 0.025]} b={[-0.34, 1.07, 0.025]} radius={0.024} color="#40535f" metalness={0.75} roughness={0.38} />
      <Spring a={[-0.51, 0.72, 0.025]} b={[-0.38, 1.02, 0.025]} radius={0.046} coils={6} tube={0.012} color="#8ea7b5" />

      {/* footpegs + side stand */}
      {[1, -1].map((side) => (
        <group key={side}>
          <Segment a={[-0.17, 0.37, side * 0.17]} b={[-0.17, 0.37, side * 0.39]} radius={0.021} color="#31424e" metalness={0.7} roughness={0.42} />
          <Segment a={[-0.2, 0.47, side * 0.18]} b={[-0.17, 0.375, side * 0.2]} radius={0.016} color="#455966" metalness={0.7} roughness={0.42} />
        </group>
      ))}
      <Segment a={[-0.25, 0.52, -0.16]} b={[-0.42, 0.045, -0.25]} radius={0.016} color="#374a57" metalness={0.7} roughness={0.42} />
      <mesh position={[-0.43, 0.035, -0.255]} rotation={[0, 0.2, 0]}>
        <boxGeometry args={[0.11, 0.02, 0.045]} />
        <meshStandardMaterial color="#2c3d49" metalness={0.6} roughness={0.45} />
      </mesh>
    </group>
  );
});

/* ------------------------------------------------------------------ */
/* Complete model                                                      */
/* ------------------------------------------------------------------ */

export interface MotorcycleModelProps {
  visuals: VisualsMap;
  decor: DecorStyle | null;
  selectedSlot?: string | null;
  onSelectSlot?: (slot: string) => void;
}

const BASE_DECOR: DecorStyle = {
  primaryColor: '#7f97a6',
  secondaryColor: '#182631',
  accentColor: '#a9d6e5',
  pattern: 'solid',
};

export function MotorcycleModel({ visuals, decor, selectedSlot = null, onSelectSlot }: MotorcycleModelProps) {
  const style = decor ?? BASE_DECOR;
  const keyOf = (slot: string, fallback: string): string | null => {
    if (!(slot in visuals)) return fallback;
    return visuals[slot] ?? null;
  };

  const tireKey = keyOf('tires', 'tires.profile');
  const wheelKey = keyOf('wheels', 'wheels.spoke');
  const brakeKey = keyOf('brakes', 'brakes.standard');
  const suspensionKey = keyOf('suspension', 'suspension.standard');
  const handlebarKey = keyOf('handlebar', 'handlebar.wide');
  const mirrorKey = keyOf('mirrors', 'mirrors.standard');
  const lightingKey = keyOf('lighting', 'lighting.round');
  const bodyKey = keyOf('bodywork', 'bodywork.shrouds');
  const seatKey = keyOf('seat', 'seat.bench');
  const exhaustKey = keyOf('exhaust', 'exhaust.stock');
  const fenderKey = keyOf('fender', 'fender.long');
  const drivetrainKey = keyOf('drivetrain', 'drivetrain.stock');

  const slick = tireKey === 'tires.slick';
  const cast = wheelKey === 'wheels.cast';
  const wave = brakeKey === 'brakes.wave';
  const goldFork = suspensionKey === 'suspension.gold';
  const clipon = handlebarKey === 'handlebar.clipon';
  const barEnd = mirrorKey === 'mirrors.barEnd';
  const led = lightingKey === 'lighting.led';
  const shrouds = bodyKey !== 'bodywork.naked';
  const comfort = seatKey === 'seat.comfort';
  const fenderShort = fenderKey === 'fender.short';
  const exhaustKind: 'long' | 'short' = exhaustKey === 'exhaust.short' || exhaustKey === 'exhaust.race' ? 'short' : 'long';
  const goldDrive = drivetrainKey === 'drivetrain.gold';
  const gear45 = drivetrainKey === 'drivetrain.gear45';

  const select = (slot: string) => selectedSlot === slot;
  const handler = (slot: string) => (onSelectSlot ? () => onSelectSlot(slot) : undefined);

  return (
    <group name="test-carrier-tm-01">
      <StaticAssembly />

      {tireKey !== null && (
        <>
          <TirePiece x={FRONT_X} width={slick ? 0.24 : 0.19} slick={slick} selected={select('tires')} onSelect={handler('tires')} />
          <TirePiece x={REAR_X} width={slick ? 0.3 : 0.22} slick={slick} selected={select('tires')} onSelect={handler('tires')} />
        </>
      )}

      {wheelKey !== null && (
        <>
          <RimPiece x={FRONT_X} cast={cast} selected={select('wheels')} onSelect={handler('wheels')} />
          <RimPiece x={REAR_X} cast={cast} selected={select('wheels')} onSelect={handler('wheels')} />
        </>
      )}

      {brakeKey !== null && (
        <>
          <BrakePiece x={FRONT_X} radius={0.205} wave={wave} caliperAngle={2.1} selected={select('brakes')} onSelect={handler('brakes')} />
          <BrakePiece x={REAR_X} radius={0.155} wave={wave} caliperAngle={2.35} selected={select('brakes')} onSelect={handler('brakes')} />
        </>
      )}

      {drivetrainKey !== null && <DrivetrainPart gold={goldDrive} gear45={gear45} selected={select('drivetrain')} onSelect={handler('drivetrain')} />}

      {suspensionKey !== null && <SuspensionPart gold={goldFork} selected={select('suspension')} onSelect={handler('suspension')} />}

      {fenderKey !== null && <FenderPart short={fenderShort} accent={style.accentColor} selected={select('fender')} onSelect={handler('fender')} />}

      {lightingKey !== null && <LightingPart led={led} selected={select('lighting')} onSelect={handler('lighting')} />}

      {handlebarKey !== null && <HandlebarPart clipon={clipon} selected={select('handlebar')} onSelect={handler('handlebar')} />}

      {mirrorKey !== null && <MirrorsPart barEnd={barEnd} clipon={clipon} selected={select('mirrors')} onSelect={handler('mirrors')} />}

      {bodyKey !== null && <BodyworkPart decor={style} shrouds={shrouds} selected={select('bodywork')} onSelect={handler('bodywork')} />}

      {seatKey !== null && <SeatPart comfort={comfort} accent={style.accentColor} selected={select('seat')} onSelect={handler('seat')} />}

      {exhaustKey !== null && <ExhaustPart kind={exhaustKind} selected={select('exhaust')} onSelect={handler('exhaust')} />}
    </group>
  );
}
