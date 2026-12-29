// Part builders, file 2: handlebar, mirrors, bodywork, seat, exhaust, chassis, engine parts.
import * as THREE from 'three';
import { add, box, COLORS, cyl, DIM, mat, rbox, seg, spring, sphere, torus, tube } from './geometry.mjs';

const { REAR_X, FRONT_X, WHEEL_Y, FORK_ANGLE } = DIM;

/* ------------------------------------------------------------------ */
/* Handlebar                                                           */
/* ------------------------------------------------------------------ */

export function addHandlebar(g, { clipon = false, accent = '#a9d6e5', padColor = '#263540' }) {
  const group = new THREE.Group();
  group.name = 'handlebar';
  g.add(group);
  const metal = { metalness: 0.86, roughness: 0.3 };

  if (clipon) {
    for (const side of [1, -1]) {
      add(group, new THREE.CylinderGeometry(0.018, 0.018, 0.34, 14), mat(COLORS.metal, metal), [0.885, 1.635, side * 0.29], [Math.PI / 2, 0, 0]);
      add(group, new THREE.CylinderGeometry(0.029, 0.029, 0.125, 16), mat('#0c1319', { roughness: 0.92, metalness: 0.05 }), [0.885, 1.635, side * 0.39], [Math.PI / 2, 0, 0]);
      add(group, new THREE.CylinderGeometry(0.031, 0.031, 0.018, 16), mat(accent, { metalness: 0.55, roughness: 0.36 }), [0.885, 1.635, side * 0.458], [Math.PI / 2, 0, 0]);
      add(group, new THREE.CylinderGeometry(0.055, 0.055, 0.055, 18), mat('#263642', { metalness: 0.75, roughness: 0.4 }), [0.915, 1.655, side * 0.17], [Math.PI / 2, 0, 0]);
      add(group, new THREE.BoxGeometry(0.14, 0.012, 0.018), mat(COLORS.metalLight, metal), [0.925, 1.59, side * 0.27], [0, 0, 0.12]);
    }
    return;
  }

  const offset = new THREE.Group();
  offset.position.set(0.925, 1.72, 0);
  group.add(offset);
  for (const side of [1, -1]) {
    add(offset, new THREE.CylinderGeometry(0.03, 0.036, 0.11, 14), mat(COLORS.darkMetal, { metalness: 0.75, roughness: 0.4 }), [0, 0.05, side * 0.075]);
  }
  add(offset, new THREE.CylinderGeometry(0.018, 0.018, 0.82, 16), mat(COLORS.metal, metal), [0, 0.11, 0], [Math.PI / 2, 0, 0]);
  add(offset, new THREE.CylinderGeometry(0.014, 0.014, 0.56, 12), mat(accent, { metalness: 0.7, roughness: 0.34 }), [0.04, 0.19, 0], [Math.PI / 2, 0, 0]);
  for (const side of [1, -1]) {
    add(offset, new THREE.CylinderGeometry(0.022, 0.022, 0.18, 12), mat(COLORS.darkMetal, { metalness: 0.7, roughness: 0.42 }), [0.014, 0.15, side * 0.205], [Math.PI / 2, 0, 0]);
  }
  for (const side of [1, -1]) {
    add(offset, new THREE.CylinderGeometry(0.029, 0.029, 0.13, 16), mat('#0c1319', { roughness: 0.92, metalness: 0.05 }), [0, 0.11, side * 0.365], [Math.PI / 2, 0, 0]);
    add(offset, new THREE.CylinderGeometry(0.031, 0.031, 0.02, 16), mat(accent, { metalness: 0.55, roughness: 0.36 }), [0, 0.11, side * 0.437], [Math.PI / 2, 0, 0]);
    add(offset, new THREE.BoxGeometry(0.15, 0.012, 0.018), mat(COLORS.metalLight, metal), [0.07, 0.075, side * 0.265], [0, 0, 0.1]);
  }
  rbox(offset, [0.08, 0.045, 0.16], 0.02, [0, 0.115, 0], [0, 0, 0], padColor, { metalness: 0.7, roughness: 0.42 });
}

/* ------------------------------------------------------------------ */
/* Mirrors                                                             */
/* ------------------------------------------------------------------ */

export function addMirrors(g, { kind = 'standard', clipon = false, fairing = false, accent = '#a9d6e5' }) {
  if (kind === 'none') return;
  const group = new THREE.Group();
  group.name = 'mirrors';
  g.add(group);
  const barY = clipon ? 1.635 : 1.83;
  const barX = clipon ? 0.885 : 0.925;

  if (kind === 'barEnd') {
    const zEnd = clipon ? 0.475 : 0.47;
    for (const side of [1, -1]) {
      seg(group, [barX, barY + 0.02, side * zEnd], [barX - 0.035, barY + 0.15, side * (zEnd + 0.02)], 0.012, COLORS.metal, { metalness: 0.85 });
      add(group, new THREE.CylinderGeometry(0.075, 0.075, 0.022, 24), mat('#18252f', { metalness: 0.6, roughness: 0.4 }), [barX - 0.048, barY + 0.215, side * (zEnd + 0.025)], [0, 0, Math.PI / 2]);
      add(group, new THREE.CylinderGeometry(0.061, 0.061, 0.008, 24), mat('#9bb7c4', { metalness: 0.92, roughness: 0.14 }), [barX - 0.062, barY + 0.215, side * (zEnd + 0.025)], [0, 0, Math.PI / 2]);
    }
    return;
  }

  if (fairing) {
    // Small mirrors mounted on the upper fairing.
    for (const side of [1, -1]) {
      seg(group, [1.0, 1.42, side * 0.2], [0.96, 1.5, side * 0.33], 0.013, '#101820', { metalness: 0.5, roughness: 0.4 });
      sphere(group, 1, [0.95, 1.52, side * 0.35], [0.075, 0.045, 0.1], '#101820', { metalness: 0.55, roughness: 0.36 });
      sphere(group, 1, [0.9, 1.52, side * 0.35], [0.02, 0.034, 0.075], accent, { metalness: 0.9, roughness: 0.15 });
    }
    return;
  }

  const round = kind === 'round';
  for (const side of [1, -1]) {
    seg(group, [barX, barY, side * 0.27], [barX - 0.05, barY + 0.31, side * 0.355], 0.013, COLORS.metal, { metalness: 0.82 });
    if (round) {
      add(group, new THREE.CylinderGeometry(0.08, 0.08, 0.03, 22), mat('#1a2832', { metalness: 0.55, roughness: 0.36 }), [barX - 0.06, barY + 0.37, side * 0.365], [0, 0, Math.PI / 2]);
      add(group, new THREE.CylinderGeometry(0.066, 0.066, 0.01, 22), mat('#9bb7c4', { metalness: 0.92, roughness: 0.14 }), [barX - 0.078, barY + 0.37, side * 0.365], [0, 0, Math.PI / 2]);
    } else {
      sphere(group, 1, [barX - 0.058, barY + 0.365, side * 0.365], [0.05, 0.1, 0.085], '#1a2832', { metalness: 0.55, roughness: 0.36 });
      sphere(group, 1, [barX - 0.098, barY + 0.365, side * 0.365], [0.018, 0.076, 0.062], accent, { metalness: 0.92, roughness: 0.14 });
    }
  }
}

/* ------------------------------------------------------------------ */
/* Bodywork                                                            */
/* ------------------------------------------------------------------ */

function decalStrip(group, side, pattern, secondary, accent, x, y, z, baseRot = -0.22) {
  const paint = { roughness: 0.32, metalness: 0.35 };
  const list =
    pattern === 'diagonal'
      ? [
          [0.33, 0.075, 0, 0.035, -0.42, accent],
          [0.24, 0.065, -0.06, -0.06, -0.42, secondary],
        ]
      : pattern === 'split'
        ? [
            [0.4, 0.115, 0, -0.06, 0, secondary],
            [0.3, 0.024, 0.02, 0.02, 0, accent],
          ]
        : pattern === 'stripes'
          ? [
              [0.34, 0.04, 0, 0.05, -0.5, accent],
              [0.3, 0.032, -0.03, -0.035, -0.5, accent],
            ]
          : [[0.36, 0.022, 0.02, -0.02, 0, accent]];
  for (const [w, h, dx, dy, rz, color] of list) {
    rbox(group, [w, h, 0.018], 0.01, [dx, dy, side * 0.008], [0, 0, rz], color, paint);
  }
  void x;
  void y;
  void z;
  void baseRot;
}

export function addBodywork(g, { style = 'shrouds', primary = '#7f97a6', secondary = '#182631', accent = '#a9d6e5', pattern = 'solid', windscreen = false, numberPlate = false, rack = false }) {
  const group = new THREE.Group();
  group.name = 'bodywork';
  g.add(group);
  const paint = { color: primary, roughness: 0.3, metalness: 0.32 };
  const paintMat = () => mat(primary, { ...paint, clearcoat: 0.6 });
  const darkMat = { metalness: 0.5, roughness: 0.48 };

  // Tank (classic rounded tank shape) + filler cap.
  rbox(group, [0.74, 0.3, 0.38], 0.115, [0.3, 1.16, 0], [0, 0, -0.07], primary, { ...paint, clearcoat: 0.6 });
  rbox(group, [0.3, 0.13, 0.22], 0.055, [0.4, 1.292, 0], [0, 0, -0.08], primary, { ...paint, clearcoat: 0.6 });
  cyl(group, 0.042, 0.046, 0.025, [0.36, 1.345, 0], [0, 0, 0], COLORS.darkMetal, { metalness: 0.7, roughness: 0.4 }, 20);
  void paintMat;

  if (style === 'shrouds') {
    for (const side of [1, -1]) {
      rbox(group, [0.47, 0.285, 0.048], 0.04, [0.475, 1.07, side * 0.228], [0, -side * 0.24, -0.22], primary, { ...paint, clearcoat: 0.55 });
      rbox(group, [0.16, 0.06, 0.14], 0.025, [0.63, 0.995, side * 0.206], [0, 0, -0.3], '#17242e', darkMat);
      const decal = new THREE.Group();
      decal.position.set(0.47, 1.075, side * 0.252);
      decal.rotation.set(0, -side * 0.24, -0.22);
      group.add(decal);
      decalStrip(decal, side, pattern, secondary, accent);
    }
  } else if (style === 'naked') {
    for (const side of [1, -1]) {
      rbox(group, [0.3, 0.13, 0.075], 0.035, [0.5, 1.0, side * 0.2], [0, 0, -0.25], secondary, { ...darkMat, metalness: 0.55, roughness: 0.46 });
      torus(group, 0.075, 0.016, [0.28, 0.99, side * 0.225], [0, 0, 0], accent, { metalness: 0.5, roughness: 0.4 }, Math.PI * 1.3);
      // Radiator spoiler panel below the tank.
      rbox(group, [0.34, 0.2, 0.04], 0.03, [0.56, 0.9, side * 0.24], [0, -side * 0.2, -0.18], primary, { ...paint, clearcoat: 0.4 });
    }
  } else {
    // Full sport fairing.
    for (const side of [1, -1]) {
      rbox(group, [0.66, 0.4, 0.05], 0.045, [0.62, 0.94, side * 0.23], [0, -side * 0.18, -0.16], primary, { ...paint, clearcoat: 0.55 });
      rbox(group, [0.34, 0.2, 0.06], 0.035, [0.73, 1.15, side * 0.19], [0, -side * 0.26, -0.3], primary, { ...paint, clearcoat: 0.55 });
      rbox(group, [0.5, 0.12, 0.055], 0.03, [0.5, 0.71, side * 0.19], [0, 0, 0.06], '#101820', { metalness: 0.4, roughness: 0.55 });
      rbox(group, [0.2, 0.09, 0.03], 0.02, [0.72, 0.98, side * 0.252], [0, 0, -0.28], '#101820', { metalness: 0.35, roughness: 0.6 });
      const decal = new THREE.Group();
      decal.position.set(0.62, 0.95, side * 0.262);
      decal.rotation.set(0, -side * 0.18, -0.16);
      group.add(decal);
      decalStrip(decal, side, pattern, secondary, accent);
    }
    // Nose panel joining both fairing halves.
    rbox(group, [0.28, 0.34, 0.34], 0.1, [0.99, 1.2, 0], [0, 0, -0.18], primary, { ...paint, clearcoat: 0.55 });
    rbox(group, [0.42, 0.03, 0.3], 0.02, [0.6, 0.63, 0], [0, 0, 0.05], '#101820', { metalness: 0.4, roughness: 0.55 });
  }

  // Side tank decals (all styles).
  for (const side of [1, -1]) {
    const decal = new THREE.Group();
    decal.position.set(0.32, 1.14, side * 0.199);
    decal.rotation.set(0, 0, -0.07);
    group.add(decal);
    decalStrip(decal, side, pattern, secondary, accent);
  }

  // Tail unit, brake light, plate holder.
  rbox(group, [0.72, 0.16, 0.3], 0.06, [-0.93, 1.15, 0], [0, 0, -0.14], primary, { ...paint, clearcoat: 0.55 });
  rbox(group, [0.56, 0.055, 0.22], 0.025, [-0.9, 1.075, 0], [0, 0, 0], '#16232d', darkMat);
  rbox(group, [0.36, 0.06, 0.31], 0.025, [-0.62, 1.115, 0], [0, 0, -0.08], primary, { metalness: 0.32, roughness: 0.34 });
  box(group, [0.035, 0.05, 0.17], [-1.302, 1.205, 0], [0, 0, -0.14], '#e79084', { emissive: '#e79084', emissiveIntensity: 1.3, roughness: 0.25 });
  seg(group, [-1.31, 1.15, 0], [-1.43, 0.975, 0], 0.016, '#263540', { metalness: 0.55, roughness: 0.5 });
  rbox(group, [0.02, 0.13, 0.18], 0.008, [-1.455, 0.91, 0], [0, 0, -0.3], '#c8d2d8', { roughness: 0.6, metalness: 0.15 });
  rbox(group, [0.022, 0.025, 0.185], 0.006, [-1.447, 0.872, 0], [0, 0, -0.3], '#344956', { roughness: 0.6, metalness: 0.2 });
  rbox(group, [0.02, 0.22, 0.2], 0.008, [-1.28, 1.075, 0], [0, 0, -0.28], '#1b2933', { metalness: 0.4, roughness: 0.55 });

  if (numberPlate) {
    // Motocross: tall front number plate and side plates instead of lights/plate.
    rbox(group, [0.03, 0.32, 0.3], 0.015, [1.06, 1.47, 0], [0, 0, 0.22], primary, { ...paint, roughness: 0.45 });
    for (const side of [1, -1]) {
      rbox(group, [0.34, 0.24, 0.02], 0.012, [-0.86, 1.14, side * 0.17], [0, 0, 0], primary, { ...paint, roughness: 0.45 });
    }
  }

  if (windscreen) {
    box(group, [0.022, 0.3, 0.34], [1.03, 1.56, 0], [0, 0, -0.42], '#dbe8ef', { roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.42 });
    box(group, [0.028, 0.022, 0.35], [0.99, 1.7, 0], [0, 0, -0.42], '#22333f', { metalness: 0.5, roughness: 0.4 });
  }
  if (rack) {
    rbox(group, [0.42, 0.03, 0.26], 0.012, [-1.22, 1.2, 0], [0, 0, -0.08], '#b9c4cb', { metalness: 0.85, roughness: 0.3 });
    for (const side of [1, -1]) seg(group, [-1.22, 1.2, side * 0.1], [-0.95, 1.13, side * 0.1], 0.012, '#b9c4cb', { metalness: 0.85, roughness: 0.3 });
  }
}

/* ------------------------------------------------------------------ */
/* Seat                                                                */
/* ------------------------------------------------------------------ */

export function addSeat(g, { style = 'bench', accent = '#a9d6e5' }) {
  const group = new THREE.Group();
  group.name = 'seat';
  g.add(group);
  const leather = { roughness: 0.93, metalness: 0.04 };
  if (style === 'comfort') {
    rbox(group, [0.56, 0.105, 0.33], 0.048, [-0.02, 1.17, 0], [0, 0, 0.02], '#101820', leather);
    rbox(group, [0.4, 0.14, 0.31], 0.052, [-0.585, 1.235, 0], [0, 0, 0.05], '#0d141a', leather);
    rbox(group, [0.035, 0.013, 0.335], 0.006, [0.015, 1.232, 0], [0, 0, 0.02], accent, { roughness: 0.6, metalness: 0.15 });
    rbox(group, [0.29, 0.013, 0.322], 0.006, [-0.585, 1.31, 0], [0, 0, 0.05], '#2e404d', { roughness: 0.85, metalness: 0.05 });
  } else {
    rbox(group, [0.94, 0.085, 0.31], 0.042, [-0.28, 1.16, 0], [0, 0, 0.015], '#0d141a', leather);
    for (const side of [1, -1]) {
      rbox(group, [0.8, 0.012, 0.012], 0.005, [-0.28, 1.13, side * 0.153], [0, 0, 0.015], '#49606f', { roughness: 0.8, metalness: 0.05 });
    }
    rbox(group, [0.035, 0.012, 0.28], 0.005, [-0.52, 1.207, 0], [0, 0, 0.015], accent, { roughness: 0.6, metalness: 0.15 });
  }
}

/* ------------------------------------------------------------------ */
/* Exhaust                                                             */
/* ------------------------------------------------------------------ */

export function addExhaust(g, { kind = 'long', canisterColor = '#202c34', bandColor = '#3d5160', headerColor = '#98a8b2' }) {
  const group = new THREE.Group();
  group.name = 'exhaust';
  g.add(group);
  const short = kind !== 'long';
  const race = kind === 'race';

  let header;
  let start;
  let end;
  let radius;
  if (short) {
    header = [
      [0.24, 0.77, 0.08],
      [0.42, 0.56, 0.12],
      [0.22, 0.34, 0.16],
      [-0.2, 0.39, 0.2],
      [-0.47, 0.67, 0.245],
    ];
    start = new THREE.Vector3(-0.45, 0.66, 0.245);
    end = new THREE.Vector3(-1.04, 0.86, 0.3);
    radius = 0.115;
  } else {
    header = [
      [0.24, 0.77, 0.08],
      [0.42, 0.56, 0.12],
      [0.2, 0.34, 0.16],
      [-0.25, 0.38, 0.19],
      [-0.55, 0.65, 0.22],
    ];
    start = new THREE.Vector3(-0.52, 0.63, 0.22);
    end = new THREE.Vector3(-1.42, 1.0, 0.26);
    radius = 0.1;
  }

  tube(group, header, 0.03, headerColor, { metalness: 0.9, roughness: 0.28 });
  // Expansion chamber bulge for two-strokes / short race pipes.
  if (short) {
    sphere(group, 1, [-0.05, 0.42, 0.19], [0.22, 0.17, 0.15], headerColor, { metalness: 0.88, roughness: 0.3 });
  }

  const dir = end.clone().sub(start);
  const len = dir.length();
  const midpoint = start.clone().add(end).multiplyScalar(0.5);
  const barrel = new THREE.Group();
  barrel.position.set(midpoint.x, midpoint.y, midpoint.z);
  barrel.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  group.add(barrel);

  add(barrel, new THREE.CylinderGeometry(radius, radius * 0.94, len, 24), mat(canisterColor, { metalness: 0.72, roughness: 0.36 }));
  add(barrel, new THREE.CylinderGeometry(radius + 0.008, radius + 0.008, short ? 0.17 : 0.22, 24), mat(bandColor, { metalness: 0.68, roughness: 0.36 }), [0, len * 0.26, 0]);
  add(barrel, new THREE.CylinderGeometry(radius * 0.9, radius * 0.97, 0.11, 24), mat('#131d25', { metalness: 0.6, roughness: 0.4 }), [0, len / 2 - 0.055, 0]);
  add(barrel, new THREE.CylinderGeometry(radius * (race ? 0.7 : 0.58), radius * 0.68, 0.04, 20), mat('#8fa3b0', { metalness: 0.92, roughness: 0.25 }), [0, len / 2 + 0.012, 0]);
  add(barrel, new THREE.CylinderGeometry(radius * 0.95, radius * 0.55, 0.1, 20), mat('#6f828e', { metalness: 0.88, roughness: 0.3 }), [0, -len / 2 - 0.02, 0]);
  add(barrel, new THREE.BoxGeometry(0.012, len * 0.46, 0.035), mat(short ? '#344956' : '#a9d6e5', { metalness: 0.6, roughness: 0.38 }), [radius * 0.98, 0, 0]);
  if (race) {
    // Open race tip without the closed end cap.
    add(barrel, new THREE.CylinderGeometry(radius * 0.8, radius * 0.8, 0.06, 20), mat('#2b3a45', { metalness: 0.8, roughness: 0.35 }), [0, len / 2 + 0.05, 0]);
    add(barrel, new THREE.CylinderGeometry(radius * 0.66, radius * 0.66, 0.065, 20), mat('#05090c', { roughness: 0.9, metalness: 0.1 }), [0, len / 2 + 0.055, 0]);
  }

  seg(group, [end.x + 0.28, end.y + 0.035, end.z], [-1.02, 1.12, 0.11], 0.014, '#3d4f5c', { metalness: 0.7, roughness: 0.42 });
}

/* ------------------------------------------------------------------ */
/* Static chassis (frame, engine, swingarm, radiator, shock, pegs)     */
/* ------------------------------------------------------------------ */

export function addChassis(g, { frameColor = '#4b5f6c', swingarmColor = '#6c7f8c', engineColor = '#263642', engineAccent = null, sideStand = true, springColor = '#8ea7b5', showEngine = true } = {}) {
  const group = new THREE.Group();
  group.name = 'static-chassis';
  g.add(group);
  const frameOpts = { metalness: 0.72, roughness: 0.4 };
  const framePairs = [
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
  seg(group, [1.0, 1.38, 0], [0.95, 1.57, 0], 0.048, '#3d4f5c', { metalness: 0.78, roughness: 0.38 });
  framePairs.forEach(([a, b], index) => {
    seg(group, a, b, index < 4 ? 0.03 : 0.024, frameColor, frameOpts);
  });
  for (const side of [1, -1]) {
    rbox(group, [0.22, 0.24, 0.036], 0.04, [-0.38, 0.74, side * 0.158], [0, 0, 0], frameColor, frameOpts);
  }

  // Swingarm.
  for (const side of [1, -1]) {
    seg(group, [-0.4, 0.67, side * 0.155], [REAR_X, WHEEL_Y, side * 0.148], 0.04, swingarmColor, { metalness: 0.82, roughness: 0.34 });
  }
  seg(group, [-0.8, 0.59, -0.145], [-0.8, 0.59, 0.145], 0.028, swingarmColor, { metalness: 0.8, roughness: 0.36 });
  rbox(group, [0.13, 0.085, 0.06], 0.025, [REAR_X + 0.05, WHEEL_Y + 0.01, 0.152], [0, 0, 0], '#2c3d49', { metalness: 0.72, roughness: 0.4 });

  // Engine.
  const engineOpts = { metalness: 0.68, roughness: 0.42 };
  rbox(group, [0.58, 0.37, 0.34], 0.075, [-0.03, 0.65, 0], [0, 0, 0], engineColor, engineOpts);
  rbox(group, [0.27, 0.34, 0.29], 0.055, [0.13, 0.88, 0], [0, 0, -0.22], engineAccent ?? '#334754', { metalness: 0.72, roughness: 0.38 });
  rbox(group, [0.3, 0.1, 0.31], 0.04, [0.165, 1.0, 0], [0, 0, -0.22], '#5e7280', { metalness: 0.82, roughness: 0.32 });
  rbox(group, [0.16, 0.14, 0.19], 0.045, [0.12, 1.075, 0.01], [0, 0, -0.25], '#1b2a34', { metalness: 0.5, roughness: 0.48 });
  const coverColor = engineAccent ?? '#6f8390';
  add(group, new THREE.CylinderGeometry(0.13, 0.13, 0.055, 28), mat(coverColor, { metalness: 0.82, roughness: 0.32 }), [-0.07, 0.63, 0.196], [Math.PI / 2, 0, 0]);
  add(group, new THREE.CylinderGeometry(0.058, 0.058, 0.018, 20), mat('#263642', { metalness: 0.72, roughness: 0.38 }), [-0.07, 0.63, 0.23], [Math.PI / 2, 0, 0]);
  add(group, new THREE.TorusGeometry(0.097, 0.012, 8, 28), mat('#a9d6e5', { metalness: 0.55, roughness: 0.36 }), [-0.07, 0.63, 0.224]);
  add(group, new THREE.CylinderGeometry(0.055, 0.055, 0.04, 20), mat('#485d6b', { metalness: 0.75, roughness: 0.36 }), [0.14, 0.6, 0.196], [Math.PI / 2, 0, 0]);
  for (const side of [1, -1]) {
    box(group, [0.04, 0.26, 0.03], [0.24, 0.82, side * 0.175], [0, 0, 0], '#405462', { metalness: 0.7, roughness: 0.42 });
  }
  rbox(group, [0.64, 0.035, 0.31], 0.025, [0.01, 0.45, 0], [0, 0, 0.04], '#3d505d', { metalness: 0.7, roughness: 0.42 });
  if (!showEngine) group.children.slice(-7).forEach((child) => (child.visible = false));

  // Radiator.
  const radiator = new THREE.Group();
  radiator.position.set(0.69, 0.93, 0);
  radiator.rotation.set(0, 0, -0.12);
  group.add(radiator);
  rbox(radiator, [0.06, 0.33, 0.37], 0.02, [0, 0, 0], [0, 0, 0], '#1b2933', { metalness: 0.55, roughness: 0.48 });
  for (const y of [-0.1, -0.045, 0.01, 0.065, 0.12]) {
    box(radiator, [0.012, 0.018, 0.31], [0.034, y, 0], [0, 0, 0], '#5a7080', { metalness: 0.75, roughness: 0.38 });
  }

  // Rear shock.
  seg(group, [-0.55, 0.68, 0.025], [-0.34, 1.07, 0.025], 0.024, '#40535f', { metalness: 0.75, roughness: 0.38 });
  spring(group, [-0.51, 0.72, 0.025], [-0.38, 1.02, 0.025], 0.046, 6, 0.012, springColor);

  // Footpegs + optional side stand.
  for (const side of [1, -1]) {
    seg(group, [-0.17, 0.37, side * 0.17], [-0.17, 0.37, side * 0.39], 0.021, '#31424e', { metalness: 0.7, roughness: 0.42 });
    seg(group, [-0.2, 0.47, side * 0.18], [-0.17, 0.375, side * 0.2], 0.016, '#455966', { metalness: 0.7, roughness: 0.42 });
  }
  if (sideStand) {
    seg(group, [-0.25, 0.52, -0.16], [-0.42, 0.045, -0.25], 0.016, '#374a57', { metalness: 0.7, roughness: 0.42 });
    box(group, [0.11, 0.02, 0.045], [-0.43, 0.035, -0.255], [0, 0.2, 0], '#2c3d49', { metalness: 0.6, roughness: 0.45 });
  }
  void FORK_ANGLE;
  void FRONT_X;
}

/* ------------------------------------------------------------------ */
/* Engine parts (standalone)                                           */
/* ------------------------------------------------------------------ */

export function addPiston(g) {
  const group = new THREE.Group();
  group.name = 'piston';
  g.add(group);
  add(group, new THREE.CylinderGeometry(0.24, 0.24, 0.3, 32), mat('#9aa9b3', { metalness: 0.92, roughness: 0.24 }), [0, 0, 0]);
  for (const y of [-0.12, -0.06, 0.0]) {
    add(group, new THREE.TorusGeometry(0.242, 0.01, 6, 40), mat('#2b3a45', { metalness: 0.8, roughness: 0.35 }), [0, y, 0], [Math.PI / 2, 0, 0]);
  }
  add(group, new THREE.CylinderGeometry(0.055, 0.055, 0.56, 18), mat('#7f909c', { metalness: 0.86, roughness: 0.3 }), [0, -0.38, 0]);
  add(group, new THREE.CylinderGeometry(0.2, 0.12, 0.14, 24), mat('#5e7280', { metalness: 0.8, roughness: 0.34 }), [0, -0.2, 0]);
  add(group, new THREE.TorusGeometry(0.09, 0.03, 8, 24), mat('#334754', { metalness: 0.7, roughness: 0.4 }), [0, -0.06, 0], [Math.PI / 2, 0, 0]);
}

export function addCylinder80(g) {
  const group = new THREE.Group();
  group.name = 'cylinder-80';
  g.add(group);
  add(group, new THREE.CylinderGeometry(0.26, 0.27, 0.42, 32), mat('#8d9da8', { metalness: 0.9, roughness: 0.26 }), [0, 0.0, 0]);
  for (let index = 0; index < 7; index += 1) {
    add(group, new THREE.CylinderGeometry(0.3, 0.3, 0.022, 32), mat('#a7b6c0', { metalness: 0.9, roughness: 0.28 }), [0, 0.13 - index * 0.045, 0]);
  }
  add(group, new THREE.CylinderGeometry(0.22, 0.22, 0.1, 28), mat('#5e7280', { metalness: 0.82, roughness: 0.32 }), [0, -0.24, 0]);
  add(group, new THREE.CylinderGeometry(0.09, 0.09, 0.16, 20), mat('#7f909c', { metalness: 0.86, roughness: 0.3 }), [0.24, 0.02, 0], [0, 0, Math.PI / 2]);
  add(group, new THREE.BoxGeometry(0.16, 0.14, 0.2), mat('#334754', { metalness: 0.72, roughness: 0.38 }), [-0.26, 0.04, 0]);
}

export { COLORS, DIM, mat, rbox, box, cyl, seg, sphere, torus, tube, spring, add, WHEEL_Y, REAR_X, FRONT_X };
