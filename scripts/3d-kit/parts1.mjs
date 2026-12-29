// Part builders, file 1: wheels, tires, brakes, drivetrain, suspension, fender, lighting.
import * as THREE from 'three';
import { add, box, COLORS, cyl, DIM, mat, rbox, seg, spring, sphere, torus, tube } from './geometry.mjs';

const { REAR_X, FRONT_X, WHEEL_Y, WHEEL_R, FORK_ANGLE } = DIM;

/* ------------------------------------------------------------------ */
/* Tires                                                               */
/* ------------------------------------------------------------------ */

export function addTire(g, { x, width = 0.2, profile = 'profile' }) {
  const slick = profile === 'slick';
  const knobby = profile === 'knobby';
  const treadCount = slick ? 0 : knobby ? 32 : 26;
  const zScale = width / 0.2;
  const group = new THREE.Group();
  group.name = 'tire';
  group.position.set(x, WHEEL_Y, 0);
  g.add(group);

  add(group, new THREE.TorusGeometry(WHEEL_R - 0.1, 0.1, 14, 52), mat(COLORS.rubber, { roughness: 0.94, metalness: 0.04 }), [0, 0, 0], [0, 0, 0]).scale.set(1, 1, zScale);

  if (slick) {
    add(group, new THREE.TorusGeometry(WHEEL_R - 0.045, 0.008, 8, 52), mat('#a9d6e5', { roughness: 0.55, metalness: 0.15 })).scale.set(1, 1, zScale + 0.03);
    add(group, new THREE.TorusGeometry(WHEEL_R - 0.17, 0.004, 6, 48), mat('#2a3945', { roughness: 0.8, metalness: 0.05 })).scale.set(1, 1, zScale + 0.02);
    return;
  }

  for (let index = 0; index < treadCount; index += 1) {
    const angle = (index / treadCount) * Math.PI * 2 + 0.08;
    const r = WHEEL_R - (knobby ? 0.002 : 0.004);
    const blockW = knobby ? 0.085 : 0.062;
    const blockH = knobby ? 0.042 : 0.027;
    const blockD = width * (knobby ? 0.5 : 0.78);
    add(
      group,
      new THREE.BoxGeometry(blockW, blockH, blockD),
      mat(COLORS.rubberLight, { roughness: 0.95, metalness: 0.02 }),
      [Math.cos(angle) * r, Math.sin(angle) * r, 0],
      [0, 0, angle + (index % 2 === 0 ? 0.34 : -0.34)],
    );
  }
}

/* ------------------------------------------------------------------ */
/* Rims                                                                */
/* ------------------------------------------------------------------ */

export function addRim(g, { x, cast = false, rimColor = COLORS.metal, spokeColor = null, hubColor = COLORS.darkMetal }) {
  const group = new THREE.Group();
  group.name = 'rim';
  group.position.set(x, WHEEL_Y, 0);
  g.add(group);
  const metalOpts = { metalness: 0.88, roughness: 0.3 };
  const castOpts = { metalness: 0.86, roughness: 0.32 };

  add(group, new THREE.TorusGeometry(0.312, 0.03, 12, 48), mat(rimColor, metalOpts));
  add(group, new THREE.CylinderGeometry(0.078, 0.078, 0.14, 20), mat(hubColor, { metalness: 0.8, roughness: 0.4 }), [0, 0, 0], [Math.PI / 2, 0, 0]);

  if (cast) {
    for (let index = 0; index < 5; index += 1) {
      const angle = (index / 5) * Math.PI * 2 + 0.28;
      add(
        group,
        new THREE.BoxGeometry(0.245, 0.072, 0.046),
        mat(spokeColor ?? rimColor, castOpts),
        [Math.cos(angle) * 0.175, Math.sin(angle) * 0.175, 0],
        [0, 0, angle],
      );
    }
  } else {
    for (let index = 0; index < 16; index += 1) {
      const angle = (index / 16) * Math.PI * 2 + 0.1;
      add(
        group,
        new THREE.BoxGeometry(0.235, 0.0085, 0.0085),
        mat(spokeColor ?? COLORS.metalLight, { metalness: 0.9, roughness: 0.28 }),
        [Math.cos(angle) * 0.175, Math.sin(angle) * 0.175, 0],
        [0, 0, angle],
      );
    }
  }

  for (const side of [1, -1]) {
    add(group, new THREE.CylinderGeometry(0.038, 0.038, 0.022, 16), mat('#a9d6e5', { metalness: 0.55, roughness: 0.35 }), [0, 0, side * 0.078], [Math.PI / 2, 0, 0]);
  }
}

/* ------------------------------------------------------------------ */
/* Brakes                                                              */
/* ------------------------------------------------------------------ */

export function addBrake(g, { x, radius, wave = false, caliperAngle, discColor = COLORS.metalLight }) {
  const caliperX = x + Math.cos(caliperAngle) * radius * 1.07;
  const caliperY = WHEEL_Y + Math.sin(caliperAngle) * radius * 1.07;

  const disc = new THREE.Group();
  disc.name = 'brake-disc';
  disc.position.set(x, WHEEL_Y, 0.082);
  g.add(disc);
  add(disc, new THREE.CylinderGeometry(radius, radius, 0.014, 36), mat(wave ? COLORS.gold : discColor, { metalness: 0.92, roughness: 0.27 }), [0, 0, 0], [Math.PI / 2, 0, 0]);
  add(disc, new THREE.CylinderGeometry(radius * 0.52, radius * 0.52, 0.027, 24), mat(COLORS.darkMetal, { metalness: 0.8, roughness: 0.4 }), [0, 0, 0], [Math.PI / 2, 0, 0]);
  add(disc, new THREE.TorusGeometry(radius * 0.86, 0.011, 8, 40), mat('#536673', { metalness: 0.8, roughness: 0.4 }), [0, 0, 0.018]);
  if (wave) {
    for (let index = 0; index < 10; index += 1) {
      const angle = (index / 10) * Math.PI * 2;
      add(disc, new THREE.BoxGeometry(0.03, 0.035, 0.027), mat('#3a4a56', { metalness: 0.8, roughness: 0.4 }), [Math.cos(angle) * radius * 0.97, Math.sin(angle) * radius * 0.97, 0], [0, 0, angle]);
    }
  }

  const caliper = new THREE.Group();
  caliper.name = 'brake-caliper';
  caliper.position.set(caliperX, caliperY, 0.108);
  caliper.rotation.set(0, 0, caliperAngle + Math.PI / 2);
  g.add(caliper);
  add(caliper, new THREE.BoxGeometry(0.085, 0.16, 0.06), mat('#17242e', { metalness: 0.55, roughness: 0.45 }));
  add(caliper, new THREE.BoxGeometry(0.022, 0.09, 0.012), mat('#a9d6e5', { metalness: 0.5, roughness: 0.4 }), [0.02, 0.02, 0.036]);
}

/* ------------------------------------------------------------------ */
/* Drivetrain                                                          */
/* ------------------------------------------------------------------ */

export function addDrivetrain(g, { style = 'stock' }) {
  const gold = style === 'gold' || style === 'gear45';
  const gear45 = style === 'gear45';
  const sprocketRadius = gear45 ? 0.185 : 0.155;
  const chainColor = gold ? '#c4a15d' : '#4c5a63';
  const base = gold ? '#b89453' : '#5b6c78';
  const front = [-0.03, 0.64, -0.11];
  const rear = [REAR_X, WHEEL_Y, -0.11];
  const angle = Math.atan2(rear[1] - front[1], rear[0] - front[0]);
  const length = Math.hypot(rear[0] - front[0], rear[1] - front[1]);
  const group = new THREE.Group();
  group.name = 'drivetrain';
  g.add(group);

  add(group, new THREE.CylinderGeometry(sprocketRadius, sprocketRadius, 0.022, 32), mat(base, { metalness: 0.86, roughness: 0.34 }), [REAR_X, WHEEL_Y, -0.118], [Math.PI / 2, 0, 0]);
  add(group, new THREE.TorusGeometry(sprocketRadius + 0.012, 0.013, 6, 36), mat(base, { metalness: 0.86, roughness: 0.34 }), [REAR_X, WHEEL_Y, -0.132]);
  add(group, new THREE.CylinderGeometry(sprocketRadius * 0.45, sprocketRadius * 0.45, 0.026, 20), mat(COLORS.darkMetal, { metalness: 0.75, roughness: 0.42 }), [REAR_X, WHEEL_Y, -0.134], [Math.PI / 2, 0, 0]);
  for (const [index, offset] of [0.045, -0.045].entries()) {
    const nx = -Math.sin(angle) * offset;
    const ny = Math.cos(angle) * offset;
    add(
      group,
      new THREE.BoxGeometry(length - 0.05, 0.02, 0.02),
      mat(chainColor, { metalness: 0.82, roughness: 0.36 }),
      [(front[0] + rear[0]) / 2 + nx, (front[1] + rear[1]) / 2 + ny, -0.118],
      [0, 0, angle],
    );
    void index;
  }
  add(group, new THREE.CylinderGeometry(0.085, 0.085, 0.05, 24), mat('#24333e', { metalness: 0.75, roughness: 0.42 }), [-0.03, 0.64, -0.1], [Math.PI / 2, 0, 0]);
  add(group, new THREE.TorusGeometry(0.06, 0.014, 8, 24), mat(base, { metalness: 0.8, roughness: 0.36 }), [-0.03, 0.64, -0.13]);
}

/* ------------------------------------------------------------------ */
/* Suspension                                                          */
/* ------------------------------------------------------------------ */

export function addSuspension(g, { usd = false, upperColor = '#2d3c47', lowerColor = COLORS.metal, clampColor = '#334551' }) {
  const group = new THREE.Group();
  group.name = 'front-fork';
  group.position.set(FRONT_X, WHEEL_Y, 0);
  group.rotation.set(0, 0, FORK_ANGLE);
  g.add(group);

  for (const side of [1, -1]) {
    const z = side * 0.145;
    const upperR = usd ? 0.052 : 0.04;
    const lowerR = usd ? 0.04 : 0.052;
    const upperMat = { metalness: 0.88, roughness: 0.3 };
    const lowerMat = { metalness: 0.82, roughness: 0.36 };
    if (usd) {
      // Upper USD tube (colored) slides inside the lower slider.
      add(group, new THREE.CylinderGeometry(upperR, upperR, 0.74, 16), mat(upperColor, upperMat), [0, 0.37, z]);
      add(group, new THREE.CylinderGeometry(lowerR, lowerR, 0.62, 16), mat(lowerColor, lowerMat), [0, 0.94, z]);
    } else {
      // Conventional telescopic fork: thin colored stanchion below, thicker slider above.
      add(group, new THREE.CylinderGeometry(0.04, 0.044, 0.74, 16), mat(lowerColor, lowerMat), [0, 0.37, z]);
      add(group, new THREE.CylinderGeometry(upperR + 0.008, upperR, 0.62, 16), mat(upperColor, upperMat), [0, 0.94, z]);
    }
    add(group, new THREE.CylinderGeometry(0.058, 0.058, 0.045, 16), mat('#0f181f', { metalness: 0.4, roughness: 0.7 }), [0, 0.69, z]);
    add(group, new THREE.CylinderGeometry(0.033, 0.037, 0.035, 16), mat('#9cabb5', { metalness: 0.85, roughness: 0.3 }), [0, 1.265, z]);
    add(group, new THREE.CylinderGeometry(0.028, 0.028, 0.035, 12), mat('#a9d6e5', { metalness: 0.6, roughness: 0.36 }), [0, 0.06, side * 0.19], [Math.PI / 2, 0, 0]);
  }
  // Lower yoke/axle block and upper/lower triple clamps.
  add(group, new THREE.CylinderGeometry(0.044, 0.044, 0.4, 16), mat(COLORS.darkMetal, { metalness: 0.82, roughness: 0.36 }), [0, 0, 0], [Math.PI / 2, 0, 0]);
  for (const y of [1.0, 1.215]) {
    rbox(group, [0.13, 0.055, 0.41], 0.025, [0, y, 0], [0, 0, 0], clampColor, { metalness: 0.75, roughness: 0.4 });
  }
}

/* ------------------------------------------------------------------ */
/* Fender                                                              */
/* ------------------------------------------------------------------ */

export function addFender(g, { kind = 'short', color = '#1d2b35', accent = '#a9d6e5' }) {
  const group = new THREE.Group();
  group.name = 'front-fender';
  group.position.set(FRONT_X, WHEEL_Y, 0);
  g.add(group);

  if (kind === 'beak') {
    // Adventure beak reaching forward above the wheel plus a short hugger.
    rbox(group, [0.46, 0.05, 0.22], 0.02, [0.22, 0.5, 0], [0, 0, -0.28], color, { metalness: 0.3, roughness: 0.4 });
    rbox(group, [0.24, 0.035, 0.16], 0.015, [0.52, 0.62, 0], [0, 0, -0.42], color, { metalness: 0.3, roughness: 0.4 });
    add(group, new THREE.TorusGeometry(0.56, 0.035, 8, 26, 0.95), mat('#1b2933', { roughness: 0.5, metalness: 0.35 }), [0, 0, 0], [0, 0, 0.25]);
    return;
  }

  const long = kind === 'long';
  const radius = long ? 0.6 : 0.55;
  const tubeR = long ? 0.048 : 0.044;
  const arc = long ? 1.55 : 1.0;
  const rot = long ? 0.62 : 0.42;
  add(group, new THREE.TorusGeometry(radius, tubeR, 8, 30, arc), mat(color, { roughness: 0.5, metalness: 0.35 }), [0, 0, 0], [0, 0, rot]);
  add(group, new THREE.TorusGeometry(radius + tubeR * 0.96, 0.013, 6, 30, arc), mat(accent, { roughness: 0.42, metalness: 0.35 }), [0, 0, 0], [0, 0, rot]);
  add(group, new THREE.TorusGeometry(radius - tubeR * 0.96, 0.011, 6, 30, arc), mat('#344956', { roughness: 0.6, metalness: 0.3 }), [0, 0, 0], [0, 0, rot]);
}

/* ------------------------------------------------------------------ */
/* Lighting                                                            */
/* ------------------------------------------------------------------ */

export function addLighting(g, { kind = 'round', windscreen = false }) {
  if (kind === 'none') return;
  const group = new THREE.Group();
  group.name = 'headlight';
  group.position.set(1.085, 1.325, 0);
  group.rotation.set(0, 0, 0.08);
  g.add(group);

  if (kind === 'round') {
    rbox(group, [0.2, 0.31, 0.31], 0.07, [0.02, 0, 0], [0, 0, -0.24], '#18252f', { metalness: 0.6, roughness: 0.42 });
    torus(group, 0.135, 0.022, [0.02, 0, 0.155], [Math.PI / 2, 0, 0], '#31434f', { metalness: 0.7, roughness: 0.38 });
    torus(group, 0.113, 0.012, [0.02, 0, 0.165], [Math.PI / 2, 0, 0], '#a9d6e5', { metalness: 0.5, roughness: 0.3 });
    // Round lens faces forward (+X), not sideways.
    add(group, new THREE.CylinderGeometry(0.125, 0.125, 0.03, 28), mat('#e5f2f8', { emissive: '#d5edf5', emissiveIntensity: 1.5, roughness: 0.15, metalness: 0.1 }), [0.165, 0, 0], [0, 0, Math.PI / 2]);
    add(group, new THREE.CylinderGeometry(0.145, 0.16, 0.1, 24), mat('#24343f', { metalness: 0.7, roughness: 0.4 }), [0.21, 0, 0], [0, 0, Math.PI / 2]);
    torus(group, 0.135, 0.014, [0.165, 0, 0], [0, Math.PI / 2, 0], '#a9d6e5', { metalness: 0.5, roughness: 0.3 });
  } else {
    rbox(group, [0.15, 0.26, 0.34], 0.045, [0.02, 0, 0], [0, 0, -0.2], '#17242e', { metalness: 0.64, roughness: 0.4 });
    box(group, [0.022, 0.3, 0.31], [-0.03, 0.17, 0], [0, 0, -0.42], '#22333f', { metalness: 0.55, roughness: 0.42 });
    for (const side of [1, -1]) {
      box(group, [0.03, 0.185, 0.07], [0.105, -0.015, side * 0.088], [0, 0, -0.22], '#e8f5fb', { emissive: '#d5edf5', emissiveIntensity: 1.9, roughness: 0.14, metalness: 0.1 });
    }
    box(group, [0.028, 0.022, 0.24], [0.095, 0.092, 0], [0, 0, -0.22], '#e8f5fb', { emissive: '#a9d6e5', emissiveIntensity: 1.7, roughness: 0.15 });
    box(group, [0.02, 0.025, 0.07], [0.108, -0.01, 0], [0, 0, -0.22], '#0d141a', { roughness: 0.5 });
  }

  if (windscreen) {
    // Clear, short windscreen above the mask.
    box(group, [0.02, 0.3, 0.32], [-0.02, 0.36, 0], [0, 0, -0.46], '#dbe8ef', { roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.42 });
    box(group, [0.026, 0.02, 0.33], [-0.055, 0.5, 0], [0, 0, -0.46], '#22333f', { metalness: 0.5, roughness: 0.4 });
  }
}

export { mat, sphere, seg, spring, tube, cyl };
