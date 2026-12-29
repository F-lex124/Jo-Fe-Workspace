// Shared geometry/material helpers for the procedural 3D kit (motorcycles + parts).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const materialCache = new Map();

export function mat(color, opts = {}) {
  const key = `${color}|${JSON.stringify(opts)}`;
  const cached = materialCache.get(key);
  if (cached) return cached;
  const {
    metalness = 0.6,
    roughness = 0.42,
    emissive = null,
    emissiveIntensity = 1,
    transparent = false,
    opacity = 1,
    clearcoat,
    side,
  } = opts;
  const base = {
    color,
    metalness,
    roughness,
    transparent,
    opacity,
    side: side ?? THREE.FrontSide,
  };
  const material =
    clearcoat !== undefined
      ? new THREE.MeshPhysicalMaterial({ ...base, clearcoat, clearcoatRoughness: 0.26 })
      : new THREE.MeshStandardMaterial(base);
  if (emissive) {
    material.emissive.set(emissive);
    material.emissiveIntensity = emissiveIntensity;
  }
  material.name = key.slice(0, 40);
  materialCache.set(key, material);
  return material;
}

export function add(parent, geometry, material, pos = [0, 0, 0], rot = [0, 0, 0], name) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.rotation.set(rot[0], rot[1], rot[2]);
  if (name) mesh.name = name;
  parent.add(mesh);
  return mesh;
}

export function rbox(parent, size, radius, pos, rot, color, opts = {}, name) {
  const geometry =
    radius > 0
      ? new RoundedBoxGeometry(size[0], size[1], size[2], 3, Math.min(radius, size[0] / 2, size[1] / 2, size[2] / 2))
      : new THREE.BoxGeometry(size[0], size[1], size[2]);
  return add(parent, geometry, mat(color, opts), pos, rot, name);
}

export function box(parent, size, pos, rot, color, opts = {}, name) {
  return add(parent, new THREE.BoxGeometry(size[0], size[1], size[2]), mat(color, opts), pos, rot, name);
}

export function cyl(parent, rt, rb, h, pos, rot, color, opts = {}, radial = 18, name) {
  return add(parent, new THREE.CylinderGeometry(rt, rb, h, radial), mat(color, opts), pos, rot, name);
}

export function sphere(parent, r, pos, scale, color, opts = {}, name) {
  const mesh = add(parent, new THREE.SphereGeometry(r, 18, 12), mat(color, opts), pos, [0, 0, 0], name);
  if (scale) mesh.scale.set(scale[0], scale[1], scale[2]);
  return mesh;
}

export function torus(parent, r, tube, pos, rot, color, opts = {}, arc = Math.PI * 2, radial = 10, tubular = 40, name) {
  return add(parent, new THREE.TorusGeometry(r, tube, radial, tubular, arc), mat(color, opts), pos, rot, name);
}

export function seg(parent, a, b, r, color, opts = {}, radial = 12, name) {
  const start = new THREE.Vector3(a[0], a[1], a[2]);
  const end = new THREE.Vector3(b[0], b[1], b[2]);
  const dir = end.clone().sub(start);
  const len = dir.length();
  const mesh = add(parent, new THREE.CylinderGeometry(r, r, len, radial), mat(color, opts), [
    (a[0] + b[0]) / 2,
    (a[1] + b[1]) / 2,
    (a[2] + b[2]) / 2,
  ]);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  if (name) mesh.name = name;
  return mesh;
}

export function tube(parent, points, r, color, opts = {}, tubular = 36, radial = 10, name) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  return add(parent, new THREE.TubeGeometry(curve, tubular, r, radial, false), mat(color, opts), [0, 0, 0], [0, 0, 0], name);
}

export function spring(parent, a, b, radius, coils, tubeR, color, opts = {}) {
  const start = new THREE.Vector3(a[0], a[1], a[2]);
  const end = new THREE.Vector3(b[0], b[1], b[2]);
  const dir = end.clone().sub(start);
  const len = dir.length();
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  const pts = [];
  const steps = coils * 14;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const angle = t * coils * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(angle) * radius, t * len, Math.sin(angle) * radius).applyQuaternion(quat).add(start));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return add(parent, new THREE.TubeGeometry(curve, coils * 18, tubeR, 7, false), mat(color, opts));
}

/** Center a group's geometry around the origin (used for standalone part files). */
export function recenter(group) {
  group.updateMatrixWorld(true);
  const box3 = new THREE.Box3().setFromObject(group);
  const center = box3.getCenter(new THREE.Vector3());
  group.position.set(-center.x, -center.y, -center.z);
  group.updateMatrixWorld(true);
  return group;
}

export const DIM = {
  REAR_X: -1.22,
  FRONT_X: 1.32,
  WHEEL_Y: 0.5,
  WHEEL_R: 0.5,
  FORK_ANGLE: 0.32,
};

export const COLORS = {
  rubber: '#0d141a',
  rubberLight: '#18222b',
  metal: '#7f909c',
  metalLight: '#a7b6c0',
  darkMetal: '#263540',
  frame: '#4b5f6c',
  black: '#101820',
  ice: '#a9d6e5',
  gold: '#c4a15d',
  white: '#e7ecef',
};
