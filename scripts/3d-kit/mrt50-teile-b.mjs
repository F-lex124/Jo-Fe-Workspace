// Rieju MRT 50 SM (Euro 5) – parts 13–25 of the Canva 300-part job (Stufe A).
// 1:1 scale in meters. Every builder adds named meshes to the given root group.
// Geometry is derived from the part names on the board, the dimensions named there,
// and typical Minarelli AM6 / Rieju MRT 50 proportions. Not a certified CAD replica.
import * as THREE from 'three';
import { box, spring } from './geometry.mjs';
import {
  C, O, mat, grp, mesh, rod, pin, bolt, rivet, roundedPath, holeCircle, extrude, circleShape,
  arcWallGeo, latheGeo, gearGeo, addSplines, coilSpring,
} from './mrt50-helpers.mjs';

/* ================================================================== */
/* 13/14 – Kupplungskorb (Aluminium) und mit Primärrad Z = 20/71       */
/* ================================================================== */

function buildBasket(parent, { withGear = false } = {}) {
  const basket = grp(parent, 'kupplungskorb');
  const alu = { metalness: 0.88, roughness: 0.3 };
  // Boden Ø 100 mm, 5 mm dick, mit Mittelbohrung Ø 20 mm, 6 Erleichterungsbohrungen und 6 Nietbohrungen
  const base = circleShape(0.050);
  base.holes.push(holeCircle(0, 0, 0.010));
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    base.holes.push(holeCircle(Math.cos(a) * 0.030, Math.sin(a) * 0.030, 0.0065));
    if (!withGear) base.holes.push(holeCircle(Math.cos(a) * 0.0435, Math.sin(a) * 0.0435, 0.004));
  }
  mesh(basket, extrude(base, 0.005, { bevel: 0.0008, curveSegments: 48 }), C.machinedAlu, alu, [0, 0, 0], [0, 0, 0], 'korb-boden');
  // Nabe um die Mittelbohrung
  mesh(basket, arcWallGeo({ rO: 0.0165, rI: 0.010, z0: -0.0040, z1: 0.0045, seg: 44 }), C.machinedAlu, alu, [0, 0, 0], [0, 0, 0], 'korb-nabe');
  // 18 Mitnehmerfinger (Schlitze für die Belagscheiben-Laschen), 13,2° Finger / 6,8° Lücke
  for (let i = 0; i < 18; i += 1) {
    const a0 = (i / 18) * Math.PI * 2 + (3.4 * Math.PI) / 180;
    const a1 = a0 + (13.2 * Math.PI) / 180;
    mesh(basket, arcWallGeo({ rO: 0.052, rI: 0.048, z0: 0.0060, z1: 0.0340, a0, a1, seg: 6 }), C.machinedAlu, alu, [0, 0, 0], [0, 0, 0], 'mitnehmerfinger');
  }
  // durchgehender Ring am Fingerfuß
  mesh(basket, arcWallGeo({ rO: 0.052, rI: 0.048, z0: 0.0020, z1: 0.0060, seg: 80 }), C.machinedAlu, alu, [0, 0, 0], [0, 0, 0], 'fussring');
  if (!withGear) {
    // Nietbohrungen sichtbar (dunkel)
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      pin(basket, { pos: [Math.cos(a) * 0.0435, Math.sin(a) * 0.0435, 0.0028], axis: 'z', r: 0.0036, len: 0.0006, color: C.cavity, opts: { metalness: 0.3, roughness: 0.8 }, radial: 16, name: 'nietbohrung' });
    }
    return basket;
  }
  // Primärrad Z = 71 (Modul 1,5 mm), dahinter, mit 6 Nieten verbunden
  const holes = [];
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    holes.push({ x: Math.cos(a) * 0.030, y: Math.sin(a) * 0.030, r: 0.0065 });
  }
  mesh(basket, gearGeo({ teeth: 71, module: 0.0015, thickness: 0.009, bore: 0.010, holes, zCenter: -0.0065 }), C.steel, O.steelHeat, [0, 0, 0], [0, 0, 0], 'primaerrad-71z');
  mesh(basket, arcWallGeo({ rO: 0.020, rI: 0.010, z0: -0.0105, z1: 0.0025, seg: 40 }), C.steel, O.steelHeat, [0, 0, 0], [0, 0, 0], 'radnabe');
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const x = Math.cos(a) * 0.0435;
    const y = Math.sin(a) * 0.0435;
    rivet(basket, [x, y, 0.0030], 0.0046, 'z', 1, C.steel, 0.55);
    rivet(basket, [x, y, -0.0112], 0.0046, 'z', -1, C.steel, 0.55);
  }
  return basket;
}

export function buildKupplungskorb(g) {
  buildBasket(g, { withGear: false });
}

export function buildKupplungskorbPrimaerrad(g) {
  buildBasket(g, { withGear: true });
}

/* ================================================================== */
/* 15 – Kupplungsscheibe, Stahl, 1,2 mm dick                           */
/* ================================================================== */

export function buildKupplungsscheibeStahl(g) {
  const th = 0.0012;
  const shape = circleShape(0.0445);
  shape.holes.push(holeCircle(0, 0, 0.0325));
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    shape.holes.push(holeCircle(Math.cos(a) * 0.0385, Math.sin(a) * 0.0385, 0.0025));
  }
  mesh(g, extrude(shape, th, { curveSegments: 48 }), C.steel, { metalness: 0.96, roughness: 0.26 }, [0, 0, 0], [0, 0, 0], 'stahlscheibe');
  // 8 Innenlaschen für die Nabe
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    mesh(g, new THREE.BoxGeometry(0.0075, 0.0062, th), C.steel, { metalness: 0.96, roughness: 0.26 }, [Math.cos(a) * 0.0292, Math.sin(a) * 0.0292, 0], [0, 0, a], 'innenlasche');
  }
}

/* ================================================================== */
/* 16 – Kupplungsscheibe, belegt                                       */
/* ================================================================== */

export function buildKupplungsscheibeBelegt(g) {
  const coreTh = 0.0014;
  const liningTh = 0.0012;
  const core = circleShape(0.0442);
  core.holes.push(holeCircle(0, 0, 0.0325));
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    core.holes.push(holeCircle(Math.cos(a) * 0.0385, Math.sin(a) * 0.0385, 0.0025));
  }
  mesh(g, extrude(core, coreTh, { curveSegments: 48 }), C.steelDark, O.steelHeat, [0, 0, 0], [0, 0, 0], 'traegerblech');
  // 8 Außenlaschen (greifen in die Korbnuten)
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    mesh(g, new THREE.BoxGeometry(0.0075, 0.0064, coreTh), C.steelDark, O.steelHeat, [Math.cos(a) * 0.0472, Math.sin(a) * 0.0472, 0], [0, 0, a], 'aussenlasche');
  }
  // Belagsegmente beidseitig (4 Segmente je Seite, versetzt) mit Nut
  const pads = [[10, 80], [100, 170], [190, 260], [280, 350]];
  const padsB = [[55, 125], [145, 215], [235, 305], [325, 395]];
  const addPad = (deg, z0, z1, idx) => {
    const a0 = (deg[0] * Math.PI) / 180;
    const a1 = (deg[1] * Math.PI) / 180;
    mesh(g, arcWallGeo({ rO: 0.0438, rI: 0.0336, z0, z1, a0, a1, seg: 18 }), C.friction, O.friction, [0, 0, 0], [0, 0, 0], 'belag');
    const zm = (z0 + z1) / 2;
    mesh(g, arcWallGeo({ rO: 0.0412, rI: 0.0402, z0: zm - 0.00025, z1: zm + 0.00025, a0: a0 + 0.06, a1: a1 - 0.06, seg: 16 }), '#6c5239', { metalness: 0.02, roughness: 0.96 }, [0, 0, 0], [0, 0, 0], 'belagnut');
    mesh(g, arcWallGeo({ rO: 0.0362, rI: 0.0352, z0: zm - 0.00025, z1: zm + 0.00025, a0: a0 + 0.06, a1: a1 - 0.06, seg: 16 }), '#6c5239', { metalness: 0.02, roughness: 0.96 }, [0, 0, 0], [0, 0, 0], 'belagnut');
    void idx;
  };
  pads.forEach((p) => addPad(p, coreTh / 2, coreTh / 2 + liningTh, 0));
  padsB.forEach((p) => addPad(p, -coreTh / 2 - liningTh, -coreTh / 2, 1));
  // 4 Niete je Seite zur Fixierung der Beläge (angedeutet)
  for (const s of [1, -1]) {
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      pin(g, { pos: [Math.cos(a) * 0.0348, Math.sin(a) * 0.0348, s * (coreTh / 2 + 0.00015)], axis: 'z', r: 0.0016, len: 0.0005, color: C.steel, opts: O.steel, radial: 12, name: 'belagniet' });
    }
  }
}

/* ================================================================== */
/* 17 – Kupplungsdruckstange Ø 1,5 × 116,6 mm                          */
/* ================================================================== */

export function buildKupplungsdruckstange(g) {
  const R = 0.00075;
  const L = 0.1166;
  const profile = [[0.0, -L / 2], [R * 0.55, -L / 2 + 0.00004], [R * 0.9, -L / 2 + 0.0002], [R, -L / 2 + 0.0005], [R, L / 2 - 0.0005], [R * 0.9, L / 2 - 0.0002], [R * 0.55, L / 2 - 0.00004], [0.0, L / 2]];
  mesh(g, latheGeo(profile, { seg: 24, axis: 'z' }), C.chrome, { metalness: 0.98, roughness: 0.12 }, [0, 0, 0], [0, 0, 0], 'druckstange');
}

/* ================================================================== */
/* 18 – Kupplungsnadel Ø 1,5 mm                                        */
/* ================================================================== */

export function buildKupplungsnadel(g) {
  const R = 0.00075;
  const L = 0.0098; // Länge angenähert (DIN 5402: 1,5 × 9,8 mm)
  const profile = [[0.0, -L / 2], [R * 0.5, -L / 2 + 0.00005], [R * 0.88, -L / 2 + 0.00025], [R, -L / 2 + 0.0006], [R, L / 2 - 0.0006], [R * 0.88, L / 2 - 0.00025], [R * 0.5, L / 2 - 0.00005], [0.0, L / 2]];
  mesh(g, latheGeo(profile, { seg: 24, axis: 'z' }), C.chrome, { metalness: 0.98, roughness: 0.12 }, [0, 0, 0], [0, 0, 0], 'nadelrolle');
}

/* ================================================================== */
/* 19 – Schaltmechanik, komplett (AM6, Kick-/E-Starter)                */
/* ================================================================== */

export function buildSchaltmechanik(g) {
  // Grundplatte (hinten, z = -0.016)
  const plate = roundedPath([[-0.046, -0.040], [0.040, -0.040], [0.052, -0.010], [0.045, 0.035], [0.015, 0.048], [-0.030, 0.045], [-0.052, 0.015], [-0.056, -0.020]], 0.010);
  for (const [hx, hy, hr] of [[0.040, 0.020, 0.004], [-0.040, -0.028, 0.004], [-0.045, 0.026, 0.004], [0, 0, 0.008]]) plate.holes.push(holeCircle(hx, hy, hr));
  mesh(g, extrude(plate, 0.006, { zCenter: -0.016 }), C.steelDark, O.blackOxide, [0, 0, 0], [0, 0, 0], 'grundplatte');
  for (const [hx, hy] of [[0.040, 0.020], [-0.040, -0.028], [-0.045, 0.026]]) {
    bolt(g, { pos: [hx, hy, -0.013], axis: 'z', dir: 1, d: 0.006, headD: 0.0105, headH: 0.004, color: C.steel, opts: O.dark, name: 'befestigungsschraube' });
  }

  // Schaltschiene (6-zackiger Stern) auf der Schaltwalze, z = -0.008
  const star = new THREE.Shape();
  let first = true;
  const starPt = (r, a) => {
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (first) {
      star.moveTo(x, y);
      first = false;
    } else star.lineTo(x, y);
  };
  for (let i = 0; i < 6; i += 1) {
    const c = (i / 6) * Math.PI * 2;
    starPt(0.0215, c - 0.52);
    starPt(0.0295, c - 0.30);
    starPt(0.0305, c - 0.10);
    starPt(0.0305, c + 0.10);
    starPt(0.0295, c + 0.30);
    starPt(0.0215, c + 0.52);
  }
  star.closePath();
  mesh(g, extrude(star, 0.005, { zCenter: -0.008, curveSegments: 8 }), C.steel, O.steelHeat, [0, 0, 0], [0, 0, 0], 'schaltschiene');
  mesh(g, arcWallGeo({ rO: 0.013, rI: 0.0055, z0: -0.0105, z1: -0.0055, seg: 36 }), C.steel, O.steelHeat, [0, 0, 0], [0, 0, 0], 'sternnabe');
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    pin(g, { pos: [Math.cos(a) * 0.015, Math.sin(a) * 0.015, -0.0053], axis: 'z', r: 0.0024, len: 0.0006, color: C.cavity, opts: { metalness: 0.4, roughness: 0.6 }, radial: 12, name: 'sternschraube' });
  }

  // Schaltwelle mit Hebel (außen, +Z)
  pin(g, { pos: [0, 0, 0.014], axis: 'z', r: 0.0055, len: 0.072, color: C.steel, opts: O.steel, radial: 28, name: 'schaltwelle' });
  addSplines(g, { pos: [0, 0, 0.044], r: 0.0055, len: 0.016, n: 10, ribR: 0.0010, ribW: 0.0018, color: C.steel, opts: O.steel, axis: 'z', name: 'schaltwellen-verzahnung' });
  mesh(g, arcWallGeo({ rO: 0.0095, rI: 0.0055, z0: 0.036, z1: 0.048, seg: 32 }), C.steelDark, O.dark, [0, 0, 0], [0, 0, 0], 'hebel-klemmstueck');
  mesh(g, extrude(roundedPath([[0.004, -0.008], [0.070, -0.006], [0.070, 0.006], [0.004, 0.008]], 0.005), 0.0065, { zCenter: 0.042 }), C.steelDark, O.dark, [0, 0, 0], [0, 0, 0], 'schalthebel');
  pin(g, { pos: [0.062, 0, 0.038], axis: 'z', r: 0.0034, len: 0.014, color: C.steel, opts: O.steel, radial: 18, name: 'gestaenge-zapfen' });
  bolt(g, { pos: [0, 0.011, 0.042], axis: 'y', dir: 1, d: 0.005, headD: 0.0088, headH: 0.0038, shank: 0.026, color: C.steel, opts: O.dark, name: 'klemmschraube' });
  bolt(g, { pos: [0, -0.011, 0.042], axis: 'y', dir: -1, d: 0.005, headD: 0.0088, headH: 0.0038, color: C.steel, opts: O.dark, name: 'klemmschraube-mutter' });
  box(g, [0.010, 0.0022, 0.0068], [0.0085, 0, 0.042], [0, 0, 0], C.cavity, { metalness: 0.3, roughness: 0.8 }, 'klemm-schlitz');

  // Mitnehmer (Pawl) mit Federn auf der Sternvorderseite, z = -0.0025
  mesh(g, arcWallGeo({ rO: 0.0115, rI: 0.0055, z0: -0.0050, z1: -0.0005, seg: 32 }), C.steelDark, O.dark, [0, 0, 0], [0, 0, 0], 'mitnehmer-nabe');
  for (const s of [1, -1]) {
    mesh(g, extrude(roundedPath([[0.0, 0.006], [0.032, 0.004], [0.032, -0.004], [0.0, -0.006]], 0.003), 0.004, { zCenter: -0.0025 }), C.steelDark, O.dark, [0, s * 0.012, 0], [0, 0, s * 0.32], 'mitnehmer-arm');
    // Mitnehmerklaue: Drehpunkt (0,022 | s*0,030), Spitze zum Stern
    const ang = s === 1 ? Math.atan2(-0.010, -0.016) : Math.atan2(0.010, -0.016);
    mesh(g, extrude(roundedPath([[-0.006, -0.004], [0.026, -0.0032], [0.028, 0.0032], [-0.006, 0.004]], 0.002), 0.004, { zCenter: -0.0025 }), C.steel, O.steelHeat, [0.014, s * 0.025, 0], [0, 0, ang], 'mitnehmerklaue');
    pin(g, { pos: [0.022, s * 0.030, -0.0025], axis: 'z', r: 0.0030, len: 0.016, color: C.steel, opts: O.steel, radial: 16, name: 'klauenbolzen' });
    const ks = coilSpring(g, { r: 0.0028, height: 0.0070, wire: 0.0006, coils: 4, color: C.spring, name: 'klauenfeder' });
    ks.position.set(0.022, s * 0.030, -0.0105);
    ks.rotation.x = Math.PI / 2;
  }

  // Sperrarm mit Rolle (rastet in die Sternkerbe) und Zugfeder
  const armAng = Math.atan2(-0.033, 0.0139);
  mesh(g, extrude(roundedPath([[-0.022, -0.0045], [0.022, -0.0045], [0.022, 0.0045], [-0.022, 0.0045]], 0.004), 0.005, { zCenter: -0.0015 }), C.steelDark, O.dark, [-0.03305, 0.0095, 0], [0, 0, armAng], 'sperrarm');
  pin(g, { pos: [-0.040, 0.026, -0.004], axis: 'z', r: 0.0045, len: 0.020, color: C.steel, opts: O.steel, radial: 20, name: 'sperrarm-bolzen' });
  pin(g, { pos: [-0.0261, -0.0070, -0.0015], axis: 'z', r: 0.0056, len: 0.007, color: C.chrome, opts: O.steel, radial: 24, name: 'sperrrolle' });
  pin(g, { pos: [-0.0261, -0.0070, -0.0025], axis: 'z', r: 0.0024, len: 0.012, color: C.steel, opts: O.dark, radial: 14, name: 'rollenbolzen' });
  pin(g, { pos: [-0.046, -0.012, -0.004], axis: 'z', r: 0.0030, len: 0.016, color: C.steel, opts: O.steel, radial: 14, name: 'federbolzen' });
  spring(g, [-0.041, 0.011, -0.0015], [-0.046, -0.012, -0.0015], 0.0032, 7, 0.0007, C.spring, O.spring);
  // Lagerbuchse der Schaltwelle in der Platte
  mesh(g, arcWallGeo({ rO: 0.0105, rI: 0.0055, z0: -0.0195, z1: -0.013, seg: 32 }), C.brass, O.brass, [0, 0, 0], [0, 0, 0], 'lagerbuchse');
}

/* ================================================================== */
/* 20 – Primärwelle                                                    */
/* ================================================================== */

export function buildPrimaerwelle(g) {
  const profile = [
    [0.0, -0.0665], [0.0040, -0.0665], [0.0058, -0.0650], [0.0058, -0.0600], [0.0085, -0.0595], [0.0085, -0.0520],
    [0.0115, -0.0515], [0.0115, -0.0460], [0.0105, -0.0455], [0.0105, -0.0080], [0.0135, -0.0075], [0.0135, 0.0040],
    [0.0100, 0.0045], [0.0100, 0.0300], [0.0085, 0.0305], [0.0085, 0.0580], [0.0065, 0.0590], [0.0065, 0.0660],
    [0.0040, 0.0665], [0.0, 0.0665],
  ];
  mesh(g, latheGeo(profile, { seg: 48, axis: 'z' }), C.steel, O.steel, [0, 0, 0], [0, 0, 0], 'welle');
  // Kupplungsseite: 14er-Verzahnung
  addSplines(g, { pos: [0, 0, 0.045], r: 0.0085, len: 0.022, n: 14, ribR: 0.0012, ribW: 0.0018, color: C.steel, opts: O.steel, axis: 'z', name: 'kupplungs-verzahnung' });
  // Sicherungsringnuten
  for (const z of [-0.0050, 0.0010, 0.0312]) {
    mesh(g, new THREE.TorusGeometry(0.0136, 0.0005, 6, 40), C.cavity, { metalness: 0.3, roughness: 0.8 }, [0, 0, z], [0, 0, 0], 'sicherungsringnut');
  }
  // Ölbohrungen
  for (const [x, y, z] of [[0.0104, 0, -0.032], [-0.0104, 0, -0.020], [0, 0.0104, 0.016]]) {
    pin(g, { pos: [x, y, z], axis: Math.abs(x) > 0.005 ? 'x' : 'y', r: 0.0018, len: 0.0012, color: C.cavity, opts: { metalness: 0.3, roughness: 0.8 }, radial: 12, name: 'oelbohrung' });
  }
  // Gewindeandeutung an beiden Enden
  for (const z of [-0.0640, -0.0624, -0.0608, 0.0605, 0.0621, 0.0637]) {
    const r = z < 0 ? 0.0060 : 0.0067;
    mesh(g, new THREE.TorusGeometry(r, 0.00035, 5, 28), C.steelDark, O.dark, [0, 0, z], [0, 0, 0], 'gewinde');
  }
}

/* ================================================================== */
/* 21 – Sekundärwelle                                                  */
/* ================================================================== */

export function buildSekundaerwelle(g) {
  const profile = [
    [0.0, -0.0655], [0.0040, -0.0655], [0.0060, -0.0640], [0.0060, -0.0580], [0.0085, -0.0575], [0.0085, -0.0500],
    [0.0115, -0.0495], [0.0115, -0.0440], [0.0105, -0.0435], [0.0105, -0.0080], [0.0135, -0.0075], [0.0135, 0.0020],
    [0.0100, 0.0025], [0.0100, 0.0260], [0.0085, 0.0265], [0.0085, 0.0520], [0.0110, 0.0525], [0.0110, 0.0580],
    [0.0075, 0.0585], [0.0075, 0.0640], [0.0040, 0.0655], [0.0, 0.0655],
  ];
  mesh(g, latheGeo(profile, { seg: 48, axis: 'z' }), C.steel, O.steel, [0, 0, 0], [0, 0, 0], 'welle');
  // Kettenrad-Verzahnung (13 Zähne)
  addSplines(g, { pos: [0, 0, 0.0395], r: 0.0085, len: 0.023, n: 13, ribR: 0.0013, ribW: 0.0020, color: C.steel, opts: O.steel, axis: 'z', name: 'kettenrad-verzahnung' });
  // Sicherungsringnuten
  for (const z of [-0.0045, 0.0235, 0.0540]) {
    mesh(g, new THREE.TorusGeometry(0.0136, 0.0005, 6, 40), C.cavity, { metalness: 0.3, roughness: 0.8 }, [0, 0, z], [0, 0, 0], 'sicherungsringnut');
  }
  // Passfeder-Nut / Fläche an der Kettenradverzahnung
  box(g, [0.0030, 0.0008, 0.016], [0, 0.0093, 0.0395], [0, 0, 0], C.cavity, { metalness: 0.3, roughness: 0.8 }, 'passfedernut');
  // Ölbohrungen
  for (const [x, y, z] of [[0.0104, 0, -0.030], [-0.0104, 0, -0.018], [0, 0.0104, 0.012]]) {
    pin(g, { pos: [x, y, z], axis: Math.abs(x) > 0.005 ? 'x' : 'y', r: 0.0018, len: 0.0012, color: C.cavity, opts: { metalness: 0.3, roughness: 0.8 }, radial: 12, name: 'oelbohrung' });
  }
  // Gewindeandeutung
  for (const z of [-0.0630, -0.0614, -0.0598, 0.0600, 0.0616, 0.0632]) {
    const r = z < 0 ? 0.0062 : 0.0077;
    mesh(g, new THREE.TorusGeometry(r, 0.00035, 5, 28), C.steelDark, O.dark, [0, 0, z], [0, 0, 0], 'gewinde');
  }
}

/* ================================================================== */
/* 22 – Schaltwelle                                                    */
/* ================================================================== */

export function buildSchaltwelle(g) {
  const profile = [
    [0.0, -0.0585], [0.0045, -0.0585], [0.0055, -0.0570], [0.0055, -0.0340], [0.0060, -0.0335], [0.0060, -0.0160],
    [0.0055, -0.0155], [0.0055, 0.0160], [0.0060, 0.0165], [0.0060, 0.0320], [0.0055, 0.0325], [0.0055, 0.0470],
    [0.0045, 0.0480], [0.0, 0.0480],
  ];
  mesh(g, latheGeo(profile, { seg: 40, axis: 'z' }), C.steel, O.steel, [0, 0, 0], [0, 0, 0], 'welle');
  // Verzahnung innen (für den inneren Schalthebel) und außen (Klemmstück)
  addSplines(g, { pos: [0, 0, -0.045], r: 0.0055, len: 0.022, n: 10, ribR: 0.0010, ribW: 0.0016, color: C.steel, opts: O.steel, axis: 'z', name: 'innen-verzahnung' });
  addSplines(g, { pos: [0, 0, 0.0405], r: 0.0055, len: 0.011, n: 10, ribR: 0.0010, ribW: 0.0016, color: C.steel, opts: O.steel, axis: 'z', name: 'aussen-verzahnung' });
  // Klemmstück + Hebelarm
  mesh(g, arcWallGeo({ rO: 0.0098, rI: 0.0055, z0: 0.0345, z1: 0.0470, seg: 36 }), C.steelDark, O.dark, [0, 0, 0], [0, 0, 0], 'klemmstueck');
  const lever = roundedPath([[0.006, -0.0080], [0.070, -0.0062], [0.070, 0.0062], [0.006, 0.0080]], 0.005);
  mesh(g, extrude(lever, 0.0065, { zCenter: 0.0410 }), C.steelDark, O.dark, [0, 0, 0], [0, 0, 0], 'schalthebel');
  box(g, [0.010, 0.0022, 0.0072], [0.0095, 0, 0.0410], [0, 0, 0], C.cavity, { metalness: 0.3, roughness: 0.8 }, 'klemm-schlitz');
  // Klemmschraube mit Mutter
  pin(g, { pos: [0, 0, 0.0410], axis: 'y', r: 0.0026, len: 0.028, color: C.steel, opts: O.steel, radial: 16, name: 'klemmschraube' });
  bolt(g, { pos: [0, 0.0115, 0.0410], axis: 'y', dir: 1, d: 0.0055, headD: 0.0095, headH: 0.004, color: C.steel, opts: O.dark, name: 'klemmschraube-kopf' });
  bolt(g, { pos: [0, -0.0115, 0.0410], axis: 'y', dir: -1, d: 0.0055, headD: 0.0095, headH: 0.004, color: C.steel, opts: O.dark, name: 'klemmschraube-mutter' });
  // Zapfen für das Schaltgestänge
  pin(g, { pos: [0.060, 0, 0.0345], axis: 'z', r: 0.0034, len: 0.015, color: C.steel, opts: O.steel, radial: 18, name: 'gestaenge-zapfen' });
  // Dichtlauf- und Lagerstellen leicht abdunkeln (Markierung)
  for (const z of [-0.0330, 0.0162]) {
    mesh(g, new THREE.TorusGeometry(0.0062, 0.0004, 5, 28), C.steelDark, O.dark, [0, 0, z], [0, 0, 0], 'laufspur');
  }
}

/* ================================================================== */
/* 23 – Schaltwalze (Drum)                                             */
/* ================================================================== */

export function buildSchaltwalze(g) {
  // Trommel Ø 36 × 62 mm
  mesh(g, latheGeo([[0.0, -0.031], [0.0165, -0.031], [0.018, -0.0295], [0.018, 0.0295], [0.0165, 0.031], [0.0, 0.031]], { seg: 64, axis: 'z' }), C.steel, O.steelHeat, [0, 0, 0], [0, 0, 0], 'trommel');
  // Lagerzapfen beidseitig
  for (const s of [1, -1]) {
    pin(g, { pos: [0, 0, s * 0.0360], axis: 'z', r: 0.0060, len: 0.010, color: C.steel, opts: O.steel, radial: 28, name: 'lagerzapfen' });
    pin(g, { pos: [0, 0, s * 0.0440], axis: 'z', r: 0.0045, len: 0.006, color: C.steel, opts: O.steel, radial: 24, name: 'zapfenende' });
  }
  // 6 Schaltkulissen (geschlossene Kurvennuten) auf der Mantelfläche
  for (let k = 0; k < 6; k += 1) {
    const z0 = -0.0200 + k * 0.0080;
    const pts = [];
    const n = 64;
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2;
      const z = z0 + 0.0026 * Math.sin(a + k * 0.9 + 0.4);
      const r = 0.0177;
      pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    mesh(g, new THREE.TubeGeometry(curve, 128, 0.00125, 6, true), C.cavity, { metalness: 0.35, roughness: 0.7 }, [0, 0, 0], [0, 0, 0], 'schaltkulisse');
  }
  // Mitnehmerflansch zur Schaltschiene (+Z) mit 6 Bolzen
  mesh(g, arcWallGeo({ rO: 0.020, rI: 0.006, z0: 0.0300, z1: 0.0340, seg: 48 }), C.steel, O.steelHeat, [0, 0, 0], [0, 0, 0], 'mitnehmerflansch');
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    pin(g, { pos: [Math.cos(a) * 0.0135, Math.sin(a) * 0.0135, 0.0358], axis: 'z', r: 0.0030, len: 0.006, color: C.steelDark, opts: O.dark, radial: 14, name: 'mitnehmerbolzen' });
  }
  // Leichtbohrungen (4 radiale Sacklöcher)
  for (const [a, z] of [[0.4, -0.0255], [2.0, 0.0255], [3.5, -0.0255], [5.1, 0.0255]]) {
    rod(g, [0, 0, z], [Math.cos(a) * 0.0182, Math.sin(a) * 0.0182, z], 0.0032, C.cavity, { metalness: 0.3, roughness: 0.8 }, 14, 'leichtbohrung');
  }
}

/* ================================================================== */
/* 24 – Zahnrad 2. Gang auf Primärwelle                                */
/* ================================================================== */

export function buildZahnrad2Gang(g) {
  // Z = 21, Modul 2 mm, Breite 12 mm, Bohrung Ø 21,5 mm (Gleitlager auf der Primärwelle)
  mesh(g, gearGeo({ teeth: 21, module: 0.002, thickness: 0.012, bore: 0.01075, zCenter: 0 }), C.steel, O.steelHeat, [0, 0, 0], [0, 0, 0], 'zahnrad');
  // Schaltgabel-Nut (Bund mit zwei Ringen), Ø 38 mm – kleiner als das Zahnrad (Ø 46 mm)
  mesh(g, arcWallGeo({ rO: 0.0155, rI: 0.01075, z0: 0.0060, z1: 0.0170, seg: 56 }), C.steel, O.steelHeat, [0, 0, 0], [0, 0, 0], 'gabelbund');
  for (const [z0, z1] of [[0.0060, 0.0088], [0.0142, 0.0170]]) {
    mesh(g, arcWallGeo({ rO: 0.0190, rI: 0.01075, z0, z1, seg: 56 }), C.steel, O.steelHeat, [0, 0, 0], [0, 0, 0], 'gabelbund-ring');
  }
  // 4 Mitnehmerklauen auf der Gegenseite (−Z)
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    mesh(g, arcWallGeo({ rO: 0.0175, rI: 0.0115, z0: -0.0125, z1: -0.0060, a0: a - 0.23, a1: a + 0.23, seg: 8 }), C.steel, O.steelHeat, [0, 0, 0], [0, 0, 0], 'mitnehmerklaue');
  }
  // Ölnut in der Bohrung
  mesh(g, new THREE.TorusGeometry(0.01085, 0.0004, 6, 40), C.cavity, { metalness: 0.3, roughness: 0.8 }, [0, 0, 0.0], [0, 0, 0], 'oelnut');
}

/* ================================================================== */
/* 25 – Zahnrad 3./4. Gang auf Primärwelle                             */
/* ================================================================== */

export function buildZahnrad34Gang(g) {
  // Nabe mit Bohrung Ø 21,5 mm
  mesh(g, arcWallGeo({ rO: 0.0140, rI: 0.01075, z0: -0.0160, z1: 0.0145, seg: 48 }), C.steel, O.steelHeat, [0, 0, 0], [0, 0, 0], 'nabe');
  // 3. Gang: Z = 23, Modul 2 mm, Breite 11 mm (Außen-Ø 50 mm)
  mesh(g, gearGeo({ teeth: 23, module: 0.002, thickness: 0.011, bore: 0.0140, zCenter: -0.0090 }), C.steel, O.steelHeat, [0, 0, 0], [0, 0, 0], 'zahnrad-3-gang');
  // 4. Gang: Z = 26, Modul 2 mm, Breite 10 mm (Außen-Ø 56 mm)
  mesh(g, gearGeo({ teeth: 26, module: 0.002, thickness: 0.010, bore: 0.0140, zCenter: 0.0065 }), C.steel, O.steelHeat, [0, 0, 0], [0, 0, 0], 'zahnrad-4-gang');
  // Trennring zwischen den Rädern
  mesh(g, arcWallGeo({ rO: 0.0170, rI: 0.0140, z0: -0.0035, z1: 0.0015, seg: 48 }), C.steelDark, O.dark, [0, 0, 0], [0, 0, 0], 'trennring');
  // 4 Mitnehmerklauen auf der −Z-Seite
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    mesh(g, arcWallGeo({ rO: 0.0150, rI: 0.0110, z0: -0.0205, z1: -0.0145, a0: a - 0.26, a1: a + 0.26, seg: 8 }), C.steel, O.steelHeat, [0, 0, 0], [0, 0, 0], 'mitnehmerklaue');
  }
  // Ölnut in der Bohrung
  mesh(g, new THREE.TorusGeometry(0.01085, 0.0004, 6, 40), C.cavity, { metalness: 0.3, roughness: 0.8 }, [0, 0, 0.0], [0, 0, 0], 'oelnut');
}
