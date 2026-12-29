import * as THREE from 'three';

/**
 * Shared PBR material library for the realistic motorcycle kits.
 * Materials are cached by key so hundreds of meshes share a handful of GPU materials.
 * Do not mutate cached materials (selection highlighting must not change them).
 */

const cache = new Map<string, THREE.Material>();

function cached<T extends THREE.Material>(key: string, make: () => T): T {
  const found = cache.get(key) as T | undefined;
  if (found) return found;
  const created = make();
  cache.set(key, created);
  return created;
}

export interface PaintOptions {
  /** 0..1, default 0.55 for metallic paint, 0.05 for solid paint */
  metal?: number;
  /** base roughness, default 0.34 */
  rough?: number;
  /** matte paint: no gloss, high roughness */
  matte?: boolean;
  /** clearcoat strength, default 1 (0.1 for matte) */
  clear?: number;
  /** clearcoat roughness, default 0.055 */
  clearRough?: number;
  envMapIntensity?: number;
}

/** Automotive paint with clearcoat. Use for tanks, fairings, fenders, painted covers. */
export function paint(color: string, opts: PaintOptions = {}): THREE.MeshPhysicalMaterial {
  const metal = opts.metal ?? 0.45;
  const rough = opts.rough ?? (opts.matte ? 0.56 : 0.34);
  const clear = opts.clear ?? (opts.matte ? 0.12 : 1);
  const clearRough = opts.clearRough ?? (opts.matte ? 0.6 : 0.055);
  const env = opts.envMapIntensity ?? 1.15;
  const key = `paint|${color}|${metal}|${rough}|${clear}|${clearRough}|${env}`;
  return cached(
    key,
    () =>
      new THREE.MeshPhysicalMaterial({
        color,
        metalness: opts.matte ? Math.min(metal, 0.2) : metal,
        roughness: rough,
        clearcoat: clear,
        clearcoatRoughness: clearRough,
        envMapIntensity: env,
      }),
  );
}

/** Anodised aluminium (fork tubes, rims, adjusters). */
export function anodized(color: string, rough = 0.3): THREE.MeshPhysicalMaterial {
  return cached(
    `ano|${color}|${rough}`,
    () =>
      new THREE.MeshPhysicalMaterial({
        color,
        metalness: 0.95,
        roughness: rough,
        clearcoat: 0.55,
        clearcoatRoughness: 0.22,
        envMapIntensity: 1.2,
      }),
  );
}

/** Raw cast / machined metal. */
export function metal(color: string, rough = 0.4, metalness = 1): THREE.MeshPhysicalMaterial {
  return cached(
    `metal|${color}|${rough}|${metalness}`,
    () =>
      new THREE.MeshPhysicalMaterial({
        color,
        metalness,
        roughness: rough,
        envMapIntensity: 1.25,
      }),
  );
}

/** Molded plastic (unpainted panels, airboxes, mirror housings). */
export function plastic(color: string, rough = 0.5, metalness = 0): THREE.MeshPhysicalMaterial {
  return cached(
    `plastic|${color}|${rough}|${metalness}`,
    () =>
      new THREE.MeshPhysicalMaterial({
        color,
        metalness,
        roughness: rough,
        clearcoat: 0.3,
        clearcoatRoughness: 0.35,
        envMapIntensity: 0.9,
      }),
  );
}

/** Vinyl / leather seat cover with sheen. */
export function vinyl(color: string, rough = 0.68): THREE.MeshPhysicalMaterial {
  return cached(
    `vinyl|${color}|${rough}`,
    () =>
      new THREE.MeshPhysicalMaterial({
        color,
        metalness: 0,
        roughness: rough,
        sheen: 0.55,
        sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.35),
        sheenRoughness: 0.6,
        envMapIntensity: 0.7,
      }),
  );
}

/** Tyre rubber with soft sheen. */
export function rubber(color = '#0c0d0f'): THREE.MeshPhysicalMaterial {
  return cached(
    `rubber|${color}`,
    () =>
      new THREE.MeshPhysicalMaterial({
        color,
        metalness: 0,
        roughness: 0.84,
        sheen: 0.3,
        sheenColor: new THREE.Color('#33373b'),
        sheenRoughness: 0.8,
        envMapIntensity: 0.55,
      }),
  );
}

/** Lens / polycarbonate cover. `opacity` 1 gives clear glass; 0.5 smoked glass. */
export function glass(color: string, opacity = 0.34, rough = 0.06): THREE.MeshPhysicalMaterial {
  const transparent = opacity < 0.98;
  return cached(
    `glass|${color}|${opacity}|${rough}`,
    () =>
      new THREE.MeshPhysicalMaterial({
        color,
        metalness: 0.05,
        roughness: rough,
        clearcoat: 1,
        clearcoatRoughness: 0.03,
        transparent,
        opacity,
        depthWrite: !transparent,
        envMapIntensity: 1.4,
        side: THREE.DoubleSide,
      }),
  );
}

/** Self-luminous surface (LEDs, displays, reflectors). */
export function glow(color: string, intensity = 1.6, base = '#101418'): THREE.MeshStandardMaterial {
  return cached(
    `glow|${color}|${intensity}|${base}`,
    () =>
      new THREE.MeshStandardMaterial({
        color: base,
        emissive: color,
        emissiveIntensity: intensity,
        roughness: 0.3,
        metalness: 0.1,
        toneMapped: false,
      }),
  );
}

/** Glass-fibre matte black (inner fairing, mudguard liners). */
export const MAT = {
  rubber: rubber('#0c0d0f'),
  rubberSoft: rubber('#131518'),
  rubberGrey: rubber('#2b2f33'),

  seatBlack: vinyl('#101215'),
  seatGrey: vinyl('#2b2f34'),
  seatGreyLight: vinyl('#4a5056'),
  seatBrown: vinyl('#4f3322'),
  seatTan: vinyl('#8a5a34'),
  seatBlue: vinyl('#1b2f4d'),

  plasticBlack: plastic('#0b0e11', 0.46),
  plasticMatte: plastic('#14181c', 0.76),
  plasticDark: plastic('#22282e', 0.58),
  plasticGrey: plastic('#4d565e', 0.52),
  plasticLight: plastic('#aeb6bc', 0.45),
  plasticWhite: plastic('#eef1f3', 0.38),
  plasticBlue: plastic('#143b82', 0.4),
  glassFibre: plastic('#0d1013', 0.82),
  underbody: plastic('#0a0c0e', 0.88),
  mirrorGlass: glass('#aebcc4', 0.95, 0.04),

  frameBlack: paint('#0d1013', { metal: 0.4, rough: 0.36 }),
  frameGrey: paint('#3a444c', { metal: 0.42, rough: 0.38 }),
  frameBlue: paint('#123a7c', { metal: 0.4, rough: 0.3 }),
  frameAlloy: metal('#b9c0c5', 0.42),
  frameWhite: paint('#e9edef', { metal: 0.1, rough: 0.34 }),

  alu: metal('#c8cdd1', 0.36),
  aluCast: metal('#98a1a8', 0.52),
  aluDark: metal('#4b545b', 0.5),
  aluPolished: metal('#e6eaec', 0.14),
  aluBrushed: metal('#b3bbc1', 0.3),
  aluBlack: metal('#2a3036', 0.42, 0.85),
  chrome: metal('#eef1f2', 0.045),
  steel: metal('#b8bdc0', 0.3),
  steelDark: metal('#555c62', 0.42),
  steelBlue: metal('#3d4750', 0.4),
  steelBlack: metal('#181c20', 0.45, 0.8),
  titanium: metal('#c6bfb3', 0.28),
  rotor: metal('#b4babf', 0.26),
  rotorDark: metal('#6d7479', 0.36),
  chainSteel: metal('#6f767c', 0.42),
  chainGold: metal('#c89a3c', 0.3),

  gold: anodized('#caa23a'),
  goldDark: anodized('#9c7a2c'),
  goldSoft: metal('#b28c40', 0.34),
  copper: anodized('#b86a3a', 0.36),
  redAno: anodized('#b2271e'),
  orangeAno: anodized('#d2691c'),
  blueAno: anodized('#2b5fb5'),
  blackAno: anodized('#23282d', 0.34),
  purpleAno: anodized('#5b3aa0'),

  springYellow: paint('#e2b31d', { metal: 0.25, rough: 0.32 }),
  springRed: paint('#c4261c', { metal: 0.25, rough: 0.34 }),
  springBlue: paint('#1f5fb2', { metal: 0.25, rough: 0.32 }),
  springBlack: paint('#15181b', { metal: 0.3, rough: 0.4 }),
  springWhite: paint('#e6e9eb', { metal: 0.1, rough: 0.34 }),

  caliperGold: paint('#b58a2f', { metal: 0.62, rough: 0.34 }),
  caliperSilver: metal('#a9b0b6', 0.42),
  caliperBlack: paint('#14171a', { metal: 0.4, rough: 0.38 }),
  caliperRed: paint('#b3241c', { metal: 0.45, rough: 0.32 }),
  caliperBlue: paint('#1d4fa0', { metal: 0.45, rough: 0.32 }),

  glassClear: glass('#e8f3f8', 0.26),
  glassSmoke: glass('#141c22', 0.55),
  glassDark: glass('#0b1014', 0.78),
  lensRed: glass('#b31419', 0.8, 0.05),
  lensAmber: glass('#d97a12', 0.8, 0.05),
  lensWhite: glass('#e9eef0', 0.45, 0.04),
  mirrorLens: glass('#f2f7fa', 0.55, 0.02),
  screenTint: glass('#1a242b', 0.62, 0.05),
  screenBlue: glass('#3a6fa8', 0.5, 0.05),

  hose: plastic('#101316', 0.72),
  rubberHose: rubber('#17191b'),
  foam: plastic('#1a1d20', 0.95),
  goldFoil: metal('#d5b46a', 0.22),
  heatShield: metal('#c3c7ca', 0.24),
  heatShieldDark: metal('#2d3237', 0.5),
  heatShieldGold: metal('#c7a053', 0.25),

  ledWhite: glow('#f4fbff', 1.35, '#dfeaf0'),
  ledBright: glow('#ffffff', 2.6, '#f4fbff'),
  ledRed: glow('#ff2a20', 2.1, '#3a0806'),
  ledRedSoft: glow('#e0241c', 1.1, '#5a0e0a'),
  ledAmber: glow('#ff8a1a', 1.9, '#4a2404'),
  ledPos: glow('#eaf7ff', 1.15, '#b9cad4'),
  display: glow('#7fd4ff', 1.25, '#0b1a24'),
  displayGreen: glow('#8ff0b4', 1.1, '#0c1c12'),
  reflectorRed: plastic('#b5121a', 0.18, 0.1),
  reflectorAmber: plastic('#d9781c', 0.18, 0.1),
  reflectorWhite: plastic('#e4e8e9', 0.2, 0.1),
} as const;

export type MaterialName = keyof typeof MAT;
