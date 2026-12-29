// Rieju MRT 50 SM (Euro 5) – parts 1–12 of the Canva 300-part job (Stufe A).
// 1:1 scale in meters. Every builder adds named meshes to the given root group.
// Geometry is derived from the part names on the board, the dimensions named there,
// and typical Minarelli AM6 / Rieju MRT 50 proportions. Not a certified CAD replica.
import * as THREE from 'three';
import { box, cyl, rbox, seg, sphere, torus, tube } from './geometry.mjs';
import {
  AXROT, C, O, add, mat, grp, mesh, rod, pin, boss, bolt, rivet, roundedPath, holeCircle, holeRounded,
  extrude, circleShape, roundedRectShape, arcWallGeo, latheGeo, gearGeo, addSplines, addBearing, addCirclip,
  coilSpring, arrowPatch,
} from './mrt50-helpers.mjs';

/** Annular wall with axis Y (height y0..y1), angles measured from +X toward +Z. */
function arcY({ rO, rI, y0, y1, a0 = 0, a1 = Math.PI * 2, seg = 72 }) {
  const geo = arcWallGeo({ rO, rI, z0: -y1, z1: -y0, a0, a1, seg });
  geo.rotateX(Math.PI / 2);
  return geo;
}

/** Extrude a 2D shape (XY) along +Y from y0 to y0 + height. */
function extrudeY(shape, height, y0 = 0, opts = {}) {
  const geo = extrude(shape, height, { ...opts, center: false });
  geo.rotateX(-Math.PI / 2); // extrusion z -> +Y, shape y -> -Z
  geo.translate(0, y0, 0);
  return geo;
}

/* ================================================================== */
/* 1 – Rahmen, komplett lackiert                                       */
/* ================================================================== */

export function buildRahmen(g) {
  const paint = { ...O.paint };
  const headTilt = 0.46;

  // Steuerkopfrohr (head tube) with bearing seats and steering stop.
  mesh(g, new THREE.CylinderGeometry(0.024, 0.024, 0.150, 40), C.paint, paint, [0.560, 0.830, 0], [0, 0, headTilt], 'steuerkopfrohr');
  for (const d of [-1, 1]) {
    mesh(g, new THREE.CylinderGeometry(0.0275, 0.0275, 0.012, 40), C.steelBlack, O.dark, [0.560 + d * 0.0333, 0.830 + d * 0.0672, 0], [0, 0, headTilt], 'lagersitz');
  }
  rbox(g, [0.030, 0.018, 0.050], 0.006, [0.603, 0.776, 0], [0, 0, headTilt], C.steelBlack, O.dark, 'lenkanschlag');

  // Hauptrahmen: zwei Ober- und zwei Unterzüge je Seite (Rohrrahmen).
  for (const s of [1, -1]) {
    tube(g, [[0.540, 0.885, s * 0.058], [0.460, 0.875, s * 0.120], [0.300, 0.820, s * 0.155], [0.100, 0.740, s * 0.160], [-0.060, 0.630, s * 0.150], [-0.160, 0.520, s * 0.140], [-0.170, 0.460, s * 0.135]], 0.016, C.paint, paint, 28, 14, 'oberzug');
    tube(g, [[0.585, 0.765, s * 0.058], [0.520, 0.680, s * 0.105], [0.380, 0.560, s * 0.140], [0.200, 0.470, s * 0.150], [0.020, 0.430, s * 0.150], [-0.100, 0.445, s * 0.140], [-0.165, 0.460, s * 0.135]], 0.015, C.paint, paint, 28, 14, 'unterzug');
    // Verstrebungen
    rod(g, [0.300, 0.820, s * 0.155], [0.380, 0.560, s * 0.140], 0.011, C.paint, paint, 12, 'strebe-vorne');
    rod(g, [0.100, 0.740, s * 0.160], [0.020, 0.430, s * 0.150], 0.012, C.paint, paint, 12, 'strebe-mitte');
    rod(g, [-0.060, 0.630, s * 0.150], [-0.100, 0.445, s * 0.140], 0.010, C.paint, paint, 12, 'strebe-hinten');
    // Schwingenaufnahme-Platte mit Loch und Erleichterungen
    const plate = roundedRectShape(0.115, 0.160, 0.028);
    plate.holes.push(holeCircle(0, 0, 0.013));
    for (const [hx, hy] of [[-0.034, 0.052], [0.030, 0.056], [0.022, -0.056], [-0.038, -0.050]]) plate.holes.push(holeCircle(hx, hy, 0.0065));
    mesh(g, extrude(plate, 0.010), C.paint, paint, [-0.160, 0.450, s * 0.133], [0, 0, 0], 'schwingenaufnahme');
    // Heckstrebe zum Heckrahmen (obere Aufnahme)
    rod(g, [-0.170, 0.545, s * 0.140], [-0.278, 0.560, s * 0.125], 0.013, C.paint, paint, 12, 'heckstrebe');
    // Aufnahmen Heckrahmen (oben/unten)
    const subUp = roundedRectShape(0.050, 0.042, 0.010);
    subUp.holes.push(holeCircle(0.010, 0, 0.0048));
    mesh(g, extrude(subUp, 0.012), C.steelBlack, O.dark, [-0.258, 0.562, s * 0.128], [0, 0, 0.04], 'heckrahmen-aufnahme-oben');
    const subLo = roundedRectShape(0.050, 0.042, 0.010);
    subLo.holes.push(holeCircle(0.010, 0, 0.0048));
    mesh(g, extrude(subLo, 0.012), C.steelBlack, O.dark, [-0.200, 0.498, s * 0.138], [0, 0, -0.08], 'heckrahmen-aufnahme-unten');
    // Motorhalter vorn/hinten (auf den Unterzügen)
    const engF = roundedRectShape(0.070, 0.050, 0.012);
    engF.holes.push(holeCircle(0.015, 0, 0.0062));
    mesh(g, extrude(engF, 0.010), C.steelBlack, O.dark, [0.368, 0.546, s * 0.140], [0, 0, 0.12], 'motorhalter-vorn');
    const engR = roundedRectShape(0.060, 0.055, 0.012);
    engR.holes.push(holeCircle(0, 0.004, 0.0062));
    mesh(g, extrude(engR, 0.010), C.steelBlack, O.dark, [0.012, 0.452, s * 0.147], [0, 0, 0], 'motorhalter-hinten');
    // Fußrastenaufnahme (am Unterzug)
    const peg = roundedRectShape(0.055, 0.050, 0.010);
    peg.holes.push(holeCircle(0, 0, 0.0052));
    mesh(g, extrude(peg, 0.012), C.steelBlack, O.dark, [-0.075, 0.432, s * 0.149], [0, 0, 0], 'fussrastenaufnahme');
    pin(g, { pos: [-0.075, 0.424, s * 0.164], axis: 'z', r: 0.010, len: 0.030, color: C.steelDark, opts: O.dark, name: 'fussrasten-bolzen' });
    pin(g, { pos: [-0.075, 0.424, s * 0.181], axis: 'z', r: 0.006, len: 0.008, color: C.steel, opts: O.steel, name: 'fussrasten-bolzen' });
    // Kabelhalter unter dem rechten Oberzug
    if (s === -1) {
      box(g, [0.020, 0.022, 0.014], [0.285, 0.806, -0.163], [0, 0, 0.1], C.plastic, O.plastic, 'kabelhalter');
      box(g, [0.020, 0.022, 0.014], [0.070, 0.733, -0.170], [0, 0, 0.2], C.plastic, O.plastic, 'kabelhalter');
    }
  }
  // Federbeinaufnahme oben (Querrohr + Laschen)
  for (const s of [1, -1]) {
    const tab = roundedRectShape(0.046, 0.064, 0.012);
    tab.holes.push(holeCircle(0, 0, 0.0065));
    mesh(g, extrude(tab, 0.008), C.steelBlack, O.dark, [-0.030, 0.868, s * 0.058], [0, 0, 0], 'federbein-lasche');
    rod(g, [-0.020, 0.850, s * 0.060], [0.115, 0.752, s * 0.158], 0.010, C.paint, paint, 12, 'federbein-strebe');
  }
  pin(g, { pos: [-0.030, 0.868, 0], axis: 'z', r: 0.007, len: 0.128, color: C.steelDark, opts: O.dark, name: 'federbein-aufnahme' });
  // Schwingenachse
  pin(g, { pos: [-0.160, 0.450, 0], axis: 'z', r: 0.013, len: 0.296, color: C.steelDark, opts: O.dark, name: 'schwingenachse' });
  for (const s of [1, -1]) pin(g, { pos: [-0.160, 0.450, s * 0.143], axis: 'z', r: 0.019, len: 0.008, color: C.steel, opts: O.steel, name: 'schwingenachse-kappe' });
  // Motor-Achse vorn, Seitenständer- und Kettenrollenhalter (links = +Z)
  pin(g, { pos: [0.368, 0.546, 0], axis: 'z', r: 0.009, len: 0.286, color: C.steelDark, opts: O.dark, name: 'motorhalter-achse' });
  pin(g, { pos: [-0.268, 0.560, 0], axis: 'z', r: 0.011, len: 0.250, color: C.paint, opts: paint, name: 'querrohr-hinten' });
  rbox(g, [0.040, 0.036, 0.012], 0.006, [0.022, 0.352, 0.150], [0, 0, -0.55], C.steelBlack, O.dark, 'seitenstaender-halter');
  rod(g, [0.020, 0.430, 0.150], [0.026, 0.356, 0.152], 0.009, C.paint, paint, 12, 'seitenstaender-strebe');
  pin(g, { pos: [0.036, 0.330, 0.166], axis: 'z', r: 0.006, len: 0.024, color: C.steel, opts: O.steel, name: 'seitenstaender-bolzen' });
  rbox(g, [0.030, 0.038, 0.010], 0.006, [-0.196, 0.398, 0.143], [0, 0, 0], C.steelBlack, O.dark, 'kettenrollen-halter');
  pin(g, { pos: [-0.205, 0.386, 0.156], axis: 'z', r: 0.0055, len: 0.030, color: C.steel, opts: O.steel, name: 'kettenrollen-bolzen' });
  // Typenschild rechts am Steuerkopf
  rbox(g, [0.045, 0.030, 0.002], 0.003, [0.560, 0.820, -0.0262], [0, 0, headTilt], C.steel, O.steel, 'typenschild');
}

/* ================================================================== */
/* 2 – Heckrahmen MRT Euro 5, mit Nieten                               */
/* ================================================================== */

export function buildHeckrahmen(g) {
  const paint = { ...O.paint };
  for (const s of [1, -1]) {
    tube(g, [[0.000, 0.205, s * 0.095], [-0.200, 0.262, s * 0.104], [-0.460, 0.282, s * 0.096], [-0.660, 0.266, s * 0.080], [-0.722, 0.244, s * 0.070]], 0.014, C.paint, paint, 26, 12, 'oberholm');
    tube(g, [[-0.040, 0.004, s * 0.100], [-0.180, 0.060, s * 0.102], [-0.320, 0.150, s * 0.097], [-0.440, 0.232, s * 0.092]], 0.013, C.paint, paint, 22, 12, 'unterstrebe');
    rod(g, [-0.600, 0.258, s * 0.082], [-0.605, 0.258, 0.0], 0.010, C.paint, paint, 10, 'querstrebe');
    // Gussplatten an der Strebenverbindung (mit Nieten)
    const gus = roundedRectShape(0.070, 0.085, 0.016);
    mesh(g, extrude(gus, 0.006), C.steelBlack, O.dark, [-0.425, 0.238, s * 0.093], [0, 0, -0.42], 'gussplatte');
    for (const [rx, ry] of [[-0.020, 0.028], [0.000, 0.028], [-0.020, 0.010], [0.000, 0.010], [-0.020, -0.010], [0.000, -0.010]]) {
      rivet(g, [-0.425 + rx * Math.cos(-0.42) - ry * Math.sin(-0.42), 0.238 + rx * Math.sin(-0.42) + ry * Math.cos(-0.42), s * 0.0965], 0.0042, 'z', s, C.steel, 0.55);
    }
    // Aufnahmebolzen vorn
    const mount = roundedRectShape(0.062, 0.170, 0.014);
    mount.holes.push(holeCircle(0.0, 0.052, 0.005));
    mount.holes.push(holeCircle(0.0, -0.052, 0.005));
    mesh(g, extrude(mount, 0.008), C.steelBlack, O.dark, [0.004, 0.115, s * 0.096], [0, 0, 0], 'aufnahmeplatte');
    for (const by of [0.052, -0.052]) rivet(g, [0.004 - 0.022, 0.115 + by * 0.5, s * 0.1008], 0.004, 'z', s, C.steel, 0.55);
    // Nietreihe entlang des Oberholms
    for (let i = 0; i < 5; i += 1) {
      const t = i / 4;
      const x = -0.090 - t * 0.240;
      const y = 0.222 + t * 0.044;
      rivet(g, [x, y, s * 0.100], 0.004, 'z', s, C.steel, 0.55);
    }
  }
  // Querrohre
  pin(g, { pos: [-0.700, 0.252, 0], axis: 'z', r: 0.011, len: 0.152, color: C.paint, opts: paint, name: 'querrohr-hinten' });
  pin(g, { pos: [-0.460, 0.282, 0], axis: 'z', r: 0.010, len: 0.200, color: C.paint, opts: paint, name: 'querrohr-mitte' });
  pin(g, { pos: [-0.200, 0.262, 0], axis: 'z', r: 0.010, len: 0.216, color: C.paint, opts: paint, name: 'querrohr-vorn' });
  pin(g, { pos: [-0.165, 0.052, 0], axis: 'z', r: 0.010, len: 0.208, color: C.paint, opts: paint, name: 'querrohr-unten' });
  // Sitzauflagen (Gummi)
  for (const [x, y, z] of [[-0.150, 0.270, 0.104], [-0.150, 0.270, -0.104], [-0.540, 0.278, 0.092], [-0.540, 0.278, -0.092]]) {
    pin(g, { pos: [x, y + 0.004, z], axis: 'y', r: 0.012, len: 0.008, color: C.rubber, opts: O.rubber, name: 'sitzauflage' });
  }
  // Halter Rücklicht / Kennzeichen
  rbox(g, [0.040, 0.050, 0.110], 0.008, [-0.735, 0.225, 0], [0, 0, -0.2], C.steelBlack, O.dark, 'ruecklicht-halter');
  for (const s of [1, -1]) rivet(g, [-0.748, 0.226, s * 0.030], 0.004, 'x', -1, C.steel, 0.55);
}

/* ================================================================== */
/* 3 – Schwinge, komplett, schwarz (MRT 2018)                          */
/* ================================================================== */

export function buildSchwinge(g) {
  const paint = { ...O.paint };
  for (const s of [1, -1]) {
    const arm = roundedPath([[0.028, 0.034], [0.028, -0.036], [-0.120, -0.046], [-0.500, -0.024], [-0.556, -0.022], [-0.556, 0.022], [-0.500, 0.024], [-0.120, 0.042], [0.028, 0.034]], 0.014);
    mesh(g, extrude(arm, 0.034, { bevel: 0.003 }), C.paint, paint, [0, 0, s * 0.112], [0, 0, 0], 'schwingenarm');
    // Kettenführungs-Bolzen oben links
    if (s === 1) {
      pin(g, { pos: [-0.055, 0.040, 0.118], axis: 'y', r: 0.007, len: 0.008, color: C.steel, opts: O.steel, name: 'kettenfuehrung-bolzen' });
      pin(g, { pos: [-0.160, 0.040, 0.118], axis: 'y', r: 0.007, len: 0.008, color: C.steel, opts: O.steel, name: 'kettenfuehrung-bolzen' });
      pin(g, { pos: [-0.260, 0.024, 0.132], axis: 'z', r: 0.006, len: 0.010, color: C.steel, opts: O.steel, name: 'kettenschutz-bolzen' });
      pin(g, { pos: [-0.480, 0.014, 0.132], axis: 'z', r: 0.006, len: 0.010, color: C.steel, opts: O.steel, name: 'kettenschutz-bolzen' });
    } else {
      // Bremsleitungsführung rechts
      for (const x of [-0.300, -0.480]) {
        torus(g, 0.011, 0.0022, [x, -0.026, -0.136], [0, 0, 0], C.steelDark, O.dark, Math.PI * 1.5, 6, 20, 'bremsleitung-fuehrung');
      }
    }
  }
  // Achsblöcke hinten mit Langloch, Achse und Kettenspanner
  for (const s of [1, -1]) {
    rbox(g, [0.076, 0.058, 0.046], 0.010, [-0.540, 0.0, s * 0.112], [0, 0, 0], C.paint, paint, 'achsblock');
    box(g, [0.062, 0.015, 0.048], [-0.552, 0, s * 0.112], [0, 0, 0], C.steelBlack, O.dark, 'achs-langloch');
    pin(g, { pos: [-0.537, 0, s * 0.112], axis: 'z', r: 0.0075, len: 0.050, color: C.steel, opts: O.steel, name: 'achsbohrung' });
    pin(g, { pos: [-0.590, 0, s * 0.112], axis: 'x', r: 0.004, len: 0.062, color: C.steel, opts: O.steel, name: 'kettenspanner-schraube' });
    bolt(g, { pos: [-0.574, 0, s * 0.112], axis: 'x', dir: -1, d: 0.0065, headD: 0.0115, headH: 0.0045, color: C.steel, opts: O.steel, name: 'kettenspanner-kontermutter' });
  }
  // Schwingenlagerrohr + Querbrücke
  pin(g, { pos: [0, 0, 0], axis: 'z', r: 0.017, len: 0.296, color: C.steelDark, opts: O.dark, name: 'lagerrohr' });
  for (const s of [1, -1]) pin(g, { pos: [0, 0, s * 0.150], axis: 'z', r: 0.022, len: 0.006, color: C.steel, opts: O.steel, name: 'lagerrohr-bund' });
  rbox(g, [0.066, 0.070, 0.200], 0.014, [-0.060, 0.002, 0], [0, 0, 0], C.paint, paint, 'querbruecke');
  // Umlenkung / Federbeinaufnahme unten
  for (const s of [1, -1]) {
    const tab = roundedRectShape(0.040, 0.044, 0.010);
    tab.holes.push(holeCircle(-0.010, -0.006, 0.005));
    mesh(g, extrude(tab, 0.007), C.paint, paint, [-0.095, -0.040, s * 0.022], [0, 0, 0], 'umlenkung-lasche');
  }
  pin(g, { pos: [-0.105, -0.046, 0], axis: 'z', r: 0.005, len: 0.060, color: C.steel, opts: O.steel, name: 'umlenkung-bolzen' });
}

/* ================================================================== */
/* 4 – Schwingenschoner (Kettengleitschutz)                            */
/* ================================================================== */

export function buildSchwingenschoner(g) {
  // Profil in XY (x = Breite -> -Z, y = Höhe), dann um Y gedreht: Länge entlang X.
  const section = roundedPath([
    [-0.022, 0.000], [-0.022, 0.026], [-0.014, 0.034], [0.014, 0.034], [0.022, 0.026], [0.022, 0.000],
    [0.016, 0.000], [0.016, 0.024], [0.010, 0.0285], [-0.010, 0.0285], [-0.016, 0.024], [-0.016, 0.000],
  ], 0.003);
  const body = extrude(section, 0.150, { center: true });
  body.rotateY(Math.PI / 2);
  mesh(g, body, C.plastic, { metalness: 0.05, roughness: 0.72 }, [0, 0, 0], [0, 0, 0], 'schoner-koerper');
  // Querrippen oben
  for (const x of [-0.050, -0.020, 0.010, 0.040]) {
    rbox(g, [0.008, 0.004, 0.038], 0.002, [x, 0.0345, 0], [0, 0, 0], C.plastic, { metalness: 0.05, roughness: 0.7 }, 'querrippe');
  }
  // Senkbohrungen für die Befestigung
  for (const x of [-0.058, 0.058]) {
    pin(g, { pos: [x, 0.0345, 0], axis: 'y', r: 0.0042, len: 0.0016, color: C.cavity, opts: { metalness: 0.2, roughness: 0.8 }, name: 'befestigungsloch' });
    pin(g, { pos: [x, 0.0315, 0], axis: 'y', r: 0.0022, len: 0.005, color: C.steelDark, opts: O.dark, name: 'befestigungsloch' });
  }
  // Einlaufzunge vorn und Schleißrippen an den Flanken
  rbox(g, [0.022, 0.018, 0.036], 0.005, [0.082, 0.020, 0], [0, 0, -0.42], C.plastic, { metalness: 0.05, roughness: 0.7 }, 'einlaufzunge');
  for (const s of [1, -1]) {
    rbox(g, [0.110, 0.010, 0.003], 0.0015, [-0.005, 0.014, s * 0.0228], [0, 0, 0], C.plastic, { metalness: 0.05, roughness: 0.66 }, 'schleissrippe');
  }
}

/* ================================================================== */
/* 5 – Kurbelgehäuse, Paar (AM6, Kickstarter)                          */
/* ================================================================== */

export function buildKurbelgehaeuse(g) {
  const outline = [[-0.050, 0.132], [0.100, 0.132], [0.140, 0.095], [0.148, 0.020], [0.128, -0.050], [0.080, -0.105], [0.010, -0.118], [-0.080, -0.108], [-0.140, -0.060], [-0.156, 0.010], [-0.130, 0.075], [-0.085, 0.118]];
  const holes = () => [
    holeCircle(-0.005, 0.030, 0.045),
    holeRounded([[-0.120, -0.035], [-0.060, -0.035], [-0.060, 0.075], [-0.120, 0.075]], 0.010),
    holeCircle(0.094, -0.056, 0.016),
  ];
  const OUTER_Z = 0.068;
  const INNER_Z = 0.026;

  for (const s of [1, -1]) {
    const side = grp(g, s === 1 ? 'gehaeuse-links' : 'gehaeuse-rechts');
    const at = (d) => s * (OUTER_Z - d); // Abstand d von der Außenfläche nach innen
    // Außenwand (5 mm) + Ringwand mit Hohlräumen (35 mm)
    const plateShape = roundedPath(outline, 0.018);
    mesh(side, extrude(plateShape, 0.005, { center: false }), C.castAlu, O.cast, [0, 0, s === 1 ? OUTER_Z - 0.005 : -OUTER_Z], [0, 0, 0], 'aussenwand');
    const rimShape = roundedPath(outline, 0.018);
    holes().forEach((h) => rimShape.holes.push(h));
    mesh(side, extrude(rimShape, OUTER_Z - INNER_Z - 0.005, { center: false }), C.castAlu, O.cast, [0, 0, s === 1 ? INNER_Z : -(OUTER_Z - 0.005)], [0, 0, 0], 'gehaeusewand');
    // Umlaufender Gehäuseflansch an der Trennfläche (breiter Rand mit Schraubendomen)
    const fcx = -0.003;
    const fcz = 0.012;
    const flangeShape = roundedPath(outline.map(([x, z]) => [fcx + (x - fcx) * 1.045, fcz + (z - fcz) * 1.09]), 0.018);
    flangeShape.holes.push(roundedPath(outline, 0.018));
    mesh(side, extrude(flangeShape, 0.009, { center: false }), C.castAlu, O.castMachined, [0, 0, s === 1 ? INNER_Z - 0.001 : -(INNER_Z + 0.008)], [0, 0, 0], 'gehaeuse-flansch');
    // Dunkler Hohlraum-Boden
    pin(side, { pos: [-0.005, 0.030, at(0.0055)], axis: 'z', r: 0.0445, len: 0.0012, color: C.cavity, opts: { metalness: 0.3, roughness: 0.75 }, radial: 36, name: 'kurbelraum' });
    rbox(side, [0.058, 0.108, 0.0012], 0.010, [-0.090, 0.020, at(0.0055)], [0, 0, 0], C.cavity, { metalness: 0.3, roughness: 0.75 }, 'getriebeeraum');
    pin(side, { pos: [0.094, -0.056, at(0.0055)], axis: 'z', r: 0.0155, len: 0.0012, color: C.cavity, opts: { metalness: 0.3, roughness: 0.75 }, radial: 24, name: 'oelpumpenraum' });

    // Zylinderauflage oben mit Stehbolzenbohrungen
    rbox(side, [0.150, 0.012, 0.040], 0.004, [0.025, 0.137, s * 0.047], [0, 0, 0], C.castAlu, O.castMachined, 'zylinderauflage');
    for (const dx of [-0.045, 0.045]) {
      for (const dz of [-0.011, 0.011]) {
        pin(side, { pos: [0.025 + dx, 0.1432, s * 0.047 + dz], axis: 'y', r: 0.0036, len: 0.001, color: C.cavity, opts: { metalness: 0.3, roughness: 0.8 }, name: 'stehbolzenloch' });
      }
    }
    pin(side, { pos: [-0.045, 0.1455, s * 0.061], axis: 'y', r: 0.004, len: 0.007, color: C.steel, opts: O.steel, name: 'passhuelse' });
    pin(side, { pos: [0.100, 0.1455, s * 0.032], axis: 'y', r: 0.004, len: 0.007, color: C.steel, opts: O.steel, name: 'passhuelse' });

    // Kurbelwellen-Lagerauge
    pin(side, { pos: [-0.005, 0.030, at(-0.004)], axis: 'z', r: 0.027, len: 0.008, color: C.castAlu, opts: O.cast, name: 'kurbelwellen-lagersitz' });
    pin(side, { pos: [-0.005, 0.030, at(-0.0083)], axis: 'z', r: 0.017, len: 0.0016, color: C.cavity, opts: { metalness: 0.3, roughness: 0.8 }, name: 'lagerbohrung' });
    // Getriebewellen-Lagersitze (Primär-/Sekundärwelle)
    for (const [bx, by, br, brr] of [[-0.090, 0.058, 0.017, 0.009], [-0.090, -0.018, 0.017, 0.009], [-0.075, 0.090, 0.011, 0.0055]]) {
      pin(side, { pos: [bx, by, at(-0.0035)], axis: 'z', r: br, len: 0.007, color: C.castAlu, opts: O.cast, name: 'getriebe-lagersitz' });
      pin(side, { pos: [bx, by, at(-0.0073)], axis: 'z', r: brr, len: 0.0014, color: C.cavity, opts: { metalness: 0.3, roughness: 0.8 }, name: 'lagerbohrung' });
    }
    // Ölpumpe (nur linke Hälfte)
    if (s === 1) {
      pin(side, { pos: [0.094, -0.056, at(-0.004)], axis: 'z', r: 0.019, len: 0.008, color: C.castAlu, opts: O.cast, name: 'oelpumpen-sitz' });
      pin(side, { pos: [0.094, -0.056, at(-0.0083)], axis: 'z', r: 0.0075, len: 0.0016, color: C.cavity, opts: { metalness: 0.3, roughness: 0.8 }, name: 'oelpumpen-bohrung' });
    } else {
      // Kickstarterwelle (rechte Hälfte): Sitz, Dichtring, Welle
      pin(side, { pos: [-0.112, 0.034, at(-0.0045)], axis: 'z', r: 0.016, len: 0.009, color: C.castAlu, opts: O.cast, name: 'kickstarter-sitz' });
      torus(side, 0.0095, 0.0018, [-0.112, 0.034, at(-0.0098)], [0, 0, 0], C.rubber, O.rubber, Math.PI * 2, 8, 24, 'kickstarter-simmerring');
      pin(side, { pos: [-0.112, 0.034, at(-0.0100)], axis: 'z', r: 0.0065, len: 0.0016, color: C.steel, opts: O.steel, name: 'kickstarterwelle' });
    }
    // Gehäusedeckel-Verschraubungen (8 Muttern am Rand)
    const ringBolts = [[0.125, 0.078], [0.141, 0.018], [0.120, -0.046], [0.072, -0.096], [-0.020, -0.111], [-0.094, -0.096], [-0.140, -0.040], [-0.144, 0.032], [-0.113, 0.094]];
    for (const [bx, by] of ringBolts) {
      pin(side, { pos: [bx, by, at(-0.0035)], axis: 'z', r: 0.0075, len: 0.007, color: C.castAlu, opts: O.cast, name: 'schraubendom' });
      pin(side, { pos: [bx, by, at(-0.0080)], axis: 'z', r: 0.0036, len: 0.0018, color: C.cavity, opts: { metalness: 0.3, roughness: 0.8 }, name: 'schraubendurchgang' });
    }
    // Verstärkungsrippen auf der Außenfläche
    rbox(side, [0.006, 0.066, 0.005], 0.002, [0.060, 0.070, at(-0.0025)], [0, 0, 0.42], C.castAlu, O.cast, 'rippe');
    rbox(side, [0.006, 0.072, 0.005], 0.002, [-0.036, 0.070, at(-0.0025)], [0, 0, -0.35], C.castAlu, O.cast, 'rippe');
    rbox(side, [0.052, 0.006, 0.005], 0.002, [0.080, -0.020, at(-0.0025)], [0, 0, -0.55], C.castAlu, O.cast, 'rippe');
    rbox(side, [0.044, 0.006, 0.005], 0.002, [-0.070, -0.086, at(-0.0025)], [0, 0, 0.28], C.castAlu, O.cast, 'rippe');
    // Ölablassschraube (rechte Hälfte) und Öleinfüllschraube (linke Hälfte)
    if (s === -1) {
      bolt(side, { pos: [-0.100, -0.086, at(-0.007)], axis: 'z', dir: -1, d: 0.012, headD: 0.020, headH: 0.007, washerR: 0.013, color: C.steel, opts: O.dark, name: 'oelablassschraube' });
    } else {
      bolt(side, { pos: [-0.030, 0.104, at(-0.004)], axis: 'z', dir: 1, d: 0.011, headD: 0.019, headH: 0.007, washerR: 0.012, color: C.brass, opts: O.brass, name: 'oel-einfuellschraube' });
    }
    // Kupplungsdeckel-Passstifte in der Trennfläche
    for (const [dx, dy] of [[0.070, 0.100], [-0.120, -0.030]]) {
      pin(side, { pos: [dx, dy, s * 0.019], axis: 'z', r: 0.004, len: 0.014, color: C.steel, opts: O.steel, name: 'passstift' });
    }
  }
  // Kupplungs-/Lichtmaschinen-Seite: Andeutung der Gehäusedichtung in der Mitte
  mesh(g, extrude(roundedPath(outline, 0.018), 0.0012, { center: false }), C.gasket, { metalness: 0.1, roughness: 0.85 }, [0, 0, 0.0], [0, 0, 0], 'gehaeusedichtung');
}

/* ================================================================== */
/* 6 – Kurbelwelle, komplett                                           */
/* ================================================================== */

export function buildKurbelwelle(g) {
  const pinX = 0;
  const pinY = -0.0195; // Hub 39 mm -> Kurbelzapfenradius 19,5 mm
  // Kurbelwangen (unten abgeflacht, mit Erleichterungsbohrungen)
  const flatY = -0.0285; // unten abgeflachte Wangen, damit das Pleuel sichtbar bleibt
  const a0 = Math.asin(flatY / 0.039);
  for (const s of [1, -1]) {
    const web = new THREE.Shape();
    web.absarc(0, 0, 0.039, a0, Math.PI - a0, false);
    web.lineTo(Math.cos(a0) * 0.039, flatY);
    web.closePath();
    web.holes.push(holeCircle(-0.016, 0.013, 0.0075));
    web.holes.push(holeCircle(0.016, 0.013, 0.0075));
    mesh(g, extrude(web, 0.014, { zCenter: s * 0.016 }), C.steel, O.steelHeat, [0, 0, 0], [0, 0, 0], 'kurbelwange');
  }
  // Kurbelzapfen
  pin(g, { pos: [pinX, pinY, 0], axis: 'z', r: 0.008, len: 0.060, color: C.chrome, opts: O.steel, name: 'kurbelzapfen' });
  for (const s of [1, -1]) sphere(g, 0.008, [pinX, pinY, s * 0.0235], [1, 1, 0.35], C.steel, O.steel, 'kurbelzapfen-pilzkopf');
  // Pleuel auf dem Zapfen, senkrecht nach oben (Kurbelradius + 80 mm)
  const smallY = pinY + 0.080;
  mesh(g, arcWallGeo({ rO: 0.0155, rI: 0.0110, z0: -0.006, z1: 0.006, seg: 40 }), C.steel, O.steelHeat, [pinX, pinY, 0], [0, 0, 0], 'pleuel-grossauge');
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    mesh(g, new THREE.CylinderGeometry(0.0016, 0.0016, 0.011, 10), C.chrome, O.steel, [pinX + Math.cos(a) * 0.0095, pinY + Math.sin(a) * 0.0095, 0], [Math.PI / 2, 0, 0], 'nadelrolle');
  }
  const rodShape = roundedPath([[-0.0115, 0.012], [0.0115, 0.012], [0.0075, 0.052], [0.0072, 0.073], [-0.0072, 0.073], [-0.0075, 0.052]], 0.004);
  rodShape.holes.push(holeRounded([[-0.0035, 0.022], [0.0035, 0.022], [0.0035, 0.056], [-0.0035, 0.056]], 0.003));
  for (const s of [1, -1]) {
    const geo = extrude(rodShape, 0.0026, { zCenter: s * 0.0033 });
    geo.translate(0, pinY, 0);
    mesh(g, geo, C.steel, O.steelHeat, [0, 0, 0], [0, 0, 0], 'pleuel-schaft');
  }
  rbox(g, [0.0065, 0.060, 0.0042], 0.002, [0, pinY + 0.041, 0], [0, 0, 0], C.steel, O.steelHeat, 'pleuel-steg');
  mesh(g, arcWallGeo({ rO: 0.0080, rI: 0.0070, z0: -0.007, z1: 0.007, seg: 32 }), C.steel, O.steelHeat, [0, smallY, 0], [0, 0, 0], 'pleuel-kleinauge');
  mesh(g, arcWallGeo({ rO: 0.0070, rI: 0.0060, z0: -0.007, z1: 0.007, seg: 32 }), C.bronze, O.brass, [0, smallY, 0], [0, 0, 0], 'pleuel-buchse');

  // Kupplungsseite (+Z): Primärrad Z = 20, Lager, Gewinde + Mutter
  mesh(g, gearGeo({ teeth: 20, module: 0.0015, thickness: 0.010, bore: 0.0088, zCenter: 0.040 }), C.steel, O.steelHeat, [0, 0, 0], [0, 0, 0], 'primaerrad-20z');
  addBearing(g, { pos: [0, 0, 0.056], axis: 'z', od: 0.040, id: 0.017, w: 0.011, balls: 9, name: 'hauptlager-links' });
  const shaftL = latheGeo([[0.0088, 0.023], [0.0095, 0.024], [0.0095, 0.048], [0.0085, 0.050], [0.0085, 0.070], [0.0075, 0.071], [0.0075, 0.084], [0.0055, 0.085], [0.0, 0.085]], { seg: 36 });
  mesh(g, shaftL, C.steel, O.steel, [0, 0, 0], [0, 0, 0], 'kurbelwelle-links');
  pin(g, { pos: [0, 0, 0.0705], axis: 'z', r: 0.011, len: 0.003, color: C.steel, opts: O.steel, name: 'unterlegscheibe' });
  mesh(g, new THREE.CylinderGeometry(0.011, 0.011, 0.008, 6), C.steel, O.dark, [0, 0, 0.078], [Math.PI / 2, 0, 0], 'mutter');
  addCirclip(g, { pos: [0, 0, 0.031], r: 0.0105, tube: 0.0008, gap: 0.7, name: 'sicherungsring' });

  // Lichtmaschinenseite (−Z): Kegel, Gewinde, Lager
  const shaftR = latheGeo([[0.0035, -0.092], [0.0045, -0.091], [0.0070, -0.082], [0.0080, -0.066], [0.0088, -0.063], [0.0088, -0.023], [0.0, -0.022]], { seg: 36 });
  mesh(g, shaftR, C.steel, O.steel, [0, 0, 0], [0, 0, 0], 'kurbelwelle-rechts');
  addBearing(g, { pos: [0, 0, -0.052], axis: 'z', od: 0.040, id: 0.017, w: 0.011, balls: 9, name: 'hauptlager-rechts' });
  box(g, [0.003, 0.0042, 0.014], [0.0074, 0, -0.064], [0, 0, 0], C.cavity, { metalness: 0.3, roughness: 0.8 }, 'scheibenfeder-nut');
  addCirclip(g, { pos: [0, 0, -0.038], r: 0.0105, tube: 0.0008, gap: 0.7, name: 'sicherungsring' });
}

/* ================================================================== */
/* 7 – Pleuel, komplett (Durchmesser 16 mm)                            */
/* ================================================================== */

export function buildPleuel(g) {
  const L = 0.080; // Mitte–Mitte (AM6-typisch, angenähert)
  // Großauge (unten) mit Nadelkäfig für Ø 16 mm Kurbelzapfen
  mesh(g, arcWallGeo({ rO: 0.0155, rI: 0.0110, z0: -0.007, z1: 0.007, seg: 48 }), C.steel, O.steelHeat, [0, 0, 0], [0, 0, 0], 'grossauge');
  for (let i = 0; i < 18; i += 1) {
    const a = (i / 18) * Math.PI * 2;
    mesh(g, new THREE.CylinderGeometry(0.0016, 0.0016, 0.0125, 10), C.chrome, O.steel, [Math.cos(a) * 0.0095, Math.sin(a) * 0.0095, 0], [Math.PI / 2, 0, 0], 'nadelrolle');
  }
  for (const s of [1, -1]) {
    mesh(g, arcWallGeo({ rO: 0.0109, rI: 0.0102, z0: 0, z1: 0.0018, seg: 36 }), C.steelDark, O.dark, [0, 0, s === 1 ? 0.0042 : -0.006], [0, 0, 0], 'nadelkaefig');
  }
  // Schaft als I-Profil mit Erleichterungstasche
  const shank = roundedPath([[-0.012, 0.012], [0.012, 0.012], [0.0078, 0.050], [0.0072, 0.073], [-0.0072, 0.073], [-0.0078, 0.050]], 0.004);
  shank.holes.push(holeRounded([[-0.0036, 0.022], [0.0036, 0.022], [0.0036, 0.056], [-0.0036, 0.056]], 0.0032));
  for (const s of [1, -1]) mesh(g, extrude(shank, 0.0028, { zCenter: s * 0.0035 }), C.steel, O.steelHeat, [0, 0, 0], [0, 0, 0], 'schaft-flansch');
  rbox(g, [0.0065, 0.060, 0.0044], 0.002, [0, 0.041, 0], [0, 0, 0], C.steel, O.steelHeat, 'schaft-steg');
  // Kleines Auge: Außen-Ø 16 mm, Bohrung Ø 12 mm mit Bronzebuchse
  mesh(g, arcWallGeo({ rO: 0.0080, rI: 0.0070, z0: -0.007, z1: 0.007, seg: 40 }), C.steel, O.steelHeat, [0, L, 0], [0, 0, 0], 'kleinauge');
  mesh(g, arcWallGeo({ rO: 0.0070, rI: 0.0060, z0: -0.007, z1: 0.007, seg: 40 }), C.bronze, O.brass, [0, L, 0], [0, 0, 0], 'bronzebuchse');
  pin(g, { pos: [0, L + 0.0086, 0], axis: 'y', r: 0.0011, len: 0.0012, color: C.cavity, opts: { metalness: 0.3, roughness: 0.8 }, name: 'oelbohrung' });
}

/* ================================================================== */
/* 9 – Kolben, komplett, Ø 40,3 mm  (Builder, auch in Teil 8 genutzt)  */
/* ================================================================== */

export function makePiston(parent, { pos = [0, 0, 0], name = 'kolben' } = {}) {
  const p = grp(parent, name);
  p.position.set(pos[0], pos[1], pos[2]);
  const R = 0.02015; // Ø 40,3 mm
  const skirtOpts = { metalness: 0.86, roughness: 0.3 };
  // Kolbenboden + Ringzone als Drehkörper (Ringnuten 1,2 mm bei y 17,6–18,8 und 20,0–21,2 mm)
  const bodyProfile = [
    [0.0172, -0.0040], [0.0201, -0.0040], [R, 0.0176], [0.01865, 0.0176], [0.01865, 0.0188], [R, 0.0188],
    [R, 0.0200], [0.01865, 0.0200], [0.01865, 0.0212], [R, 0.0212], [R, 0.0228], [0.0192, 0.0238],
    [0.0170, 0.0241], [0.0, 0.0243],
  ];
  mesh(p, latheGeo(bodyProfile, { seg: 56, axis: 'y' }), C.castAlu, { ...O.castMachined, side: THREE.DoubleSide }, [0, 0, 0], [0, 0, 0], 'kolbenkoerper');
  // Kolbenhemd: oberes Band voll, unteres Band mit Einlass- und Auslassfenster
  mesh(p, arcY({ rO: R, rI: 0.0176, y0: -0.012, y1: -0.004, a0: 0, a1: Math.PI * 2, seg: 64 }), C.castAlu, skirtOpts, [0, 0, 0], [0, 0, 0], 'hemd-oben');
  mesh(p, arcY({ rO: R, rI: 0.0176, y0: -0.020, y1: -0.012, a0: 0.87, a1: 2.27, seg: 28 }), C.castAlu, skirtOpts, [0, 0, 0], [0, 0, 0], 'hemd-seite');
  mesh(p, arcY({ rO: R, rI: 0.0176, y0: -0.020, y1: -0.012, a0: 4.01, a1: 5.41, seg: 28 }), C.castAlu, skirtOpts, [0, 0, 0], [0, 0, 0], 'hemd-seite');
  mesh(p, arcY({ rO: R, rI: 0.0176, y0: -0.020, y1: -0.012, a0: -0.62, a1: 0.52, seg: 22 }), C.castAlu, skirtOpts, [0, 0, 0], [0, 0, 0], 'hemd-auslassseite');
  // Kolbenbolzen-Augen
  for (const s of [1, -1]) {
    pin(p, { pos: [0, 0, s * 0.0135], axis: 'z', r: 0.0078, len: 0.010, color: C.castAlu, opts: O.castMachined, radial: 24, name: 'bolzenauge' });
    rbox(p, [0.012, 0.014, 0.010], 0.003, [0.011, 0, s * 0.0135], [0, 0, 0], C.castAlu, O.cast, 'bolzenauge-steg');
    rbox(p, [0.012, 0.014, 0.010], 0.003, [-0.011, 0, s * 0.0135], [0, 0, 0], C.castAlu, O.cast, 'bolzenauge-steg');
  }
  // Kolbenbolzen Ø 12 × 40 mm, hohl
  pin(p, { pos: [0, 0, 0], axis: 'z', r: 0.006, len: 0.040, color: C.chrome, opts: O.steel, radial: 28, name: 'kolbenbolzen' });
  for (const s of [1, -1]) pin(p, { pos: [0, 0, s * 0.0201], axis: 'z', r: 0.0036, len: 0.0006, color: C.cavity, opts: { metalness: 0.5, roughness: 0.5 }, name: 'bolzenbohrung' });
  // Sicherungsringe (Sprengringe) in den Nuten
  for (const s of [1, -1]) {
    mesh(p, new THREE.TorusGeometry(0.0067, 0.00075, 6, 28, Math.PI * 1.75), C.steel, O.spring, [0, 0, s * 0.0178], [0, 0, s > 0 ? 0.6 : 2.2], 'kolbenbolzen-sicherungsring');
  }
  // Montierte Kolbenringe (1,2 mm) in den Nuten, Stoß versetzt
  mesh(p, arcY({ rO: 0.0203, rI: 0.0184, y0: 0.0200, y1: 0.0212, a0: 0.16, a1: Math.PI * 2 - 0.16, seg: 64 }), C.steelBlack, O.steelHeat, [0, 0, 0], [0, 0, 0], 'kolbenring-oben');
  mesh(p, arcY({ rO: 0.0203, rI: 0.0184, y0: 0.0176, y1: 0.0188, a0: Math.PI + 0.16, a1: Math.PI * 3 - 0.16, seg: 64 }), C.steelBlack, O.steelHeat, [0, 0, 0], [0, 0, 0], 'kolbenring-unten');
  // Eingeprägter Pfeil (Einbaurichtung nach vorn)
  arrowPatch(p, { pos: [0.006, 0.02445, 0], size: 0.0034, rot: [0, 0, 0], color: C.cavity });
  return p;
}

export function buildKolben(g) {
  makePiston(g, { name: 'kolben' });
}

/* ================================================================== */
/* 8 – Zylinder/Kolben Ø 40,3 mm, grau (T1) – Satz (auseinandergezogen)*/
/* ================================================================== */

export function buildZylinderKolbenSet(g) {
  const zyl = grp(g, 'zylinder');
  // Dichtung + Fußflansch
  rbox(zyl, [0.094, 0.0015, 0.082], 0.012, [0, 0.00075, 0], [0, 0, 0], C.gasket, { metalness: 0.1, roughness: 0.85 }, 'fussdichtung');
  rbox(zyl, [0.096, 0.009, 0.084], 0.016, [0, 0.0055, 0], [0, 0, 0], C.castAlu, O.cast, 'fussflansch');
  // Zylinderkörper (grau, T1) mit Wassermantel-Band
  mesh(zyl, extrudeY(roundedRectShape(0.068, 0.062, 0.018), 0.060, 0.010), C.castAlu, O.cast, [0, 0, 0], [0, 0, 0], 'zylinderkoerper');
  rbox(zyl, [0.074, 0.020, 0.068], 0.020, [0, 0.048, 0], [0, 0, 0], C.castAlu, O.cast, 'wassermantel');
  // Gehäusedeckfläche oben, gehont
  rbox(zyl, [0.078, 0.008, 0.070], 0.012, [0, 0.0705, 0], [0, 0, 0], C.castAlu, O.castMachined, 'deckflaeche');
  rbox(zyl, [0.074, 0.0012, 0.066], 0.010, [0, 0.0751, 0], [0, 0, 0], C.machinedAlu, O.castMachined, 'deckflaeche-gehont');
  // Bohrung Ø 40,3 mm (dunkle Öffnung mit Laufbuchsenrand)
  pin(zyl, { pos: [0, 0.0759, 0], axis: 'y', r: 0.0201, len: 0.001, color: C.cavity, opts: { metalness: 0.4, roughness: 0.6 }, radial: 48, name: 'bohrung' });
  torus(zyl, 0.02015, 0.0016, [0, 0.0759, 0], [Math.PI / 2, 0, 0], C.steelDark, O.steelHeat, Math.PI * 2, 8, 56, 'laufbuchse');
  // Auslassflansch vorn mit Stehbolzen
  rbox(zyl, [0.010, 0.034, 0.046], 0.004, [0.037, 0.040, 0], [0, 0, 0], C.castAlu, O.cast, 'auslassflansch');
  pin(zyl, { pos: [0.0422, 0.040, 0], axis: 'x', r: 0.0125, len: 0.002, color: C.carbon, opts: { metalness: 0.2, roughness: 0.85 }, radial: 32, name: 'auslasskanal' });
  for (const z of [-0.017, 0.017]) {
    pin(zyl, { pos: [0.036, 0.040, z], axis: 'x', r: 0.0032, len: 0.020, color: C.steelDark, opts: O.dark, name: 'auslass-stehbolzen' });
  }
  // Membran-Einlass hinten mit 4 Schrauben
  rbox(zyl, [0.010, 0.040, 0.050], 0.004, [-0.037, 0.038, 0], [0, 0, 0], C.castAlu, O.cast, 'einlassflansch');
  box(zyl, [0.003, 0.024, 0.036], [-0.0428, 0.038, 0], [0, 0, 0], C.carbon, { metalness: 0.2, roughness: 0.85 }, 'einlasskanal');
  for (const dy of [-0.016, 0.016]) {
    for (const dz of [-0.020, 0.020]) {
      bolt(zyl, { pos: [-0.042, 0.038 + dy, dz], axis: 'x', dir: -1, d: 0.0048, headD: 0.008, headH: 0.0035, color: C.steel, opts: O.dark, name: 'einlassschraube' });
    }
  }
  // Kernloch-Verschlussstopfen (Messing) seitlich am Wassermantel
  for (const s of [1, -1]) pin(zyl, { pos: [0, 0.048, s * 0.0345], axis: 'z', r: 0.0075, len: 0.0018, color: C.brass, opts: O.brass, radial: 20, name: 'kernlochstopfen' });
  // 4 Stehbolzen mit Muttern
  for (const dx of [-0.032, 0.032]) {
    for (const dz of [-0.026, 0.026]) {
      pin(zyl, { pos: [dx, 0.0475, dz], axis: 'y', r: 0.0035, len: 0.095, color: C.steelDark, opts: O.dark, name: 'stehbolzen' });
      bolt(zyl, { pos: [dx, 0.0757, dz], axis: 'y', dir: 1, d: 0.008, headD: 0.013, headH: 0.0055, washerR: 0.0082, color: C.steel, opts: O.dark, name: 'stehbolzenmutter' });
    }
  }
  // Kolben (auseinandergezogen unter dem Zylinder), komplett mit Ringen, Bolzen, Ringen
  makePiston(g, { pos: [0, -0.052, 0], name: 'kolben' });
}

/* ================================================================== */
/* 10 – Zylinderkopf, komplett                                         */
/* ================================================================== */

export function buildZylinderkopf(g) {
  // Dichtfläche + Kopfkörper
  mesh(g, extrudeY(roundedRectShape(0.078, 0.070, 0.016), 0.0015, 0.0000), C.gasket, { metalness: 0.1, roughness: 0.85 }, [0, 0, 0], [0, 0, 0], 'kopfdichtung');
  mesh(g, extrudeY(roundedRectShape(0.080, 0.072, 0.018), 0.035, 0.0015), C.castAlu, O.cast, [0, 0, 0], [0, 0, 0], 'kopfkoerper');
  // Brennraum-Andeutung unten
  pin(g, { pos: [0, -0.0005, 0], axis: 'y', r: 0.0205, len: 0.0012, color: C.cavity, opts: { metalness: 0.45, roughness: 0.55 }, radial: 40, name: 'brennraum' });
  torus(g, 0.0205, 0.0012, [0, 0.0002, 0], [Math.PI / 2, 0, 0], C.copper, O.brass, Math.PI * 2, 6, 48, 'brennraumdichtung');
  // 4 Stehbolzen mit Unterlegscheiben und Muttern
  for (const dx of [-0.032, 0.032]) {
    for (const dz of [-0.026, 0.026]) {
      pin(g, { pos: [dx, 0.025, dz], axis: 'y', r: 0.0035, len: 0.052, color: C.steelDark, opts: O.dark, name: 'stehbolzen' });
      bolt(g, { pos: [dx, 0.0365, dz], axis: 'y', dir: 1, d: 0.008, headD: 0.013, headH: 0.0055, washerR: 0.0082, color: C.steel, opts: O.dark, name: 'stehbolzenmutter' });
    }
  }
  // Zündkerze M14: Gewinde, Sechskant, Dichtring, Isolator, Anschluss
  pin(g, { pos: [0, 0.0395, 0], axis: 'y', r: 0.007, len: 0.012, color: C.steelDark, opts: O.dark, radial: 24, name: 'zuendkerze-gewinde' });
  pin(g, { pos: [0, 0.0366, 0], axis: 'y', r: 0.009, len: 0.0016, color: C.copper, opts: O.brass, radial: 24, name: 'zuendkerze-dichtring' });
  mesh(g, new THREE.CylinderGeometry(0.0112, 0.0112, 0.010, 6), C.steel, O.dark, [0, 0.0505, 0], [0, 0, 0], 'zuendkerze-sechskant');
  const iso = latheGeo([[0.0064, 0.0555], [0.0058, 0.0590], [0.0058, 0.0610], [0.0050, 0.0620], [0.0050, 0.0650], [0.0057, 0.0660], [0.0047, 0.0700], [0.0053, 0.0710], [0.0042, 0.0750], [0.0046, 0.0770], [0.0036, 0.0810], [0.0030, 0.0830], [0.0, 0.0832]], { seg: 36, axis: 'y' });
  mesh(g, iso, C.plugWhite, { metalness: 0.05, roughness: 0.32 }, [0, 0, 0], [0, 0, 0], 'zuendkerze-isolator');
  pin(g, { pos: [0, 0.0855, 0], axis: 'y', r: 0.0022, len: 0.0065, color: C.steel, opts: O.steel, radial: 16, name: 'zuendkerze-anschluss' });
  pin(g, { pos: [0, 0.0815, 0], axis: 'y', r: 0.0034, len: 0.003, color: C.steel, opts: O.dark, radial: 16, name: 'zuendkerze-anschlussmutter' });
  // Kühlmittelstutzen / Thermostatgehäuse oben vorn rechts
  rbox(g, [0.036, 0.008, 0.034], 0.006, [0.020, 0.0400, -0.018], [0, 0, 0], C.castAlu, O.cast, 'thermostatflansch');
  pin(g, { pos: [0.020, 0.055, -0.018], axis: 'y', r: 0.011, len: 0.024, color: C.castAlu, opts: O.cast, radial: 28, name: 'kuehlmittelstutzen' });
  torus(g, 0.0112, 0.0015, [0.020, 0.0605, -0.018], [Math.PI / 2, 0, 0], C.castAlu, O.cast, Math.PI * 2, 8, 32, 'schlauchwulst');
  pin(g, { pos: [0.020, 0.0672, -0.018], axis: 'y', r: 0.0085, len: 0.0012, color: C.cavity, opts: { metalness: 0.3, roughness: 0.8 }, radial: 24, name: 'kuehlmitteloeffnung' });
  for (const dx of [-0.015, 0.015]) {
    bolt(g, { pos: [0.020 + dx, 0.0438, -0.018], axis: 'y', dir: 1, d: 0.0048, headD: 0.008, headH: 0.0035, color: C.steel, opts: O.dark, name: 'thermostat-schraube' });
  }
  // Temperatursensor seitlich rechts (+Z)
  pin(g, { pos: [-0.022, 0.022, 0.0375], axis: 'z', r: 0.009, len: 0.005, color: C.castAlu, opts: O.cast, name: 'sensor-sitz' });
  bolt(g, { pos: [-0.022, 0.022, 0.0395], axis: 'z', dir: 1, d: 0.010, headD: 0.016, headH: 0.006, color: C.brass, opts: O.brass, name: 'temperatursensor' });
  pin(g, { pos: [-0.022, 0.022, 0.0475], axis: 'z', r: 0.0045, len: 0.010, color: C.plastic, opts: O.plastic, name: 'temperatursensor-stecker' });
  pin(g, { pos: [-0.022, 0.022, 0.0535], axis: 'z', r: 0.0014, len: 0.004, color: C.brass, opts: O.brass, name: 'temperatursensor-kontakt' });
  // Kernlochstopfen vorn
  for (const z of [-0.018, 0.018]) pin(g, { pos: [0.0405, 0.022, z], axis: 'x', r: 0.006, len: 0.0018, color: C.brass, opts: O.brass, radial: 20, name: 'kernlochstopfen' });
}

/* ================================================================== */
/* 11 – Kolbenring-Set Ø 40,3 × 1,2 mm                                 */
/* ================================================================== */

export function buildKolbenringSet(g) {
  const R = 0.02015;
  const rings = [
    { y0: 0.0055, y1: 0.0067, gap: 0.14 },
    { y0: -0.0067, y1: -0.0055, gap: Math.PI + 0.14 },
  ];
  rings.forEach((r, i) => {
    const gr = grp(g, `kolbenring-${i + 1}`);
    mesh(gr, arcY({ rO: R, rI: 0.01795, y0: r.y0, y1: r.y1, a0: r.gap, a1: r.gap + Math.PI * 2 - 0.28, seg: 96 }), C.steelBlack, O.steelHeat, [0, 0, 0], [0, 0, 0], 'ringkoerper');
    mesh(gr, arcY({ rO: R + 0.00012, rI: R - 0.0001, y0: r.y0 + 0.00018, y1: r.y1 - 0.00018, a0: r.gap, a1: r.gap + Math.PI * 2 - 0.28, seg: 96 }), C.chrome, O.steel, [0, 0, 0], [0, 0, 0], 'laufschicht');
  });
}

/* ================================================================== */
/* 12 – Kupplungsdruckplatte, komplett                                 */
/* ================================================================== */

export function buildKupplungsdruckplatte(g) {
  // Druckplatte Ø 96 mm, 6 mm dick, mit Fase
  const profile = [[0.0, -0.003], [0.0475, -0.003], [0.0485, -0.002], [0.0485, 0.002], [0.0475, 0.003], [0.0, 0.003]];
  mesh(g, latheGeo(profile, { seg: 64, axis: 'z' }), C.steel, O.steelHeat, [0, 0, 0], [0, 0, 0], 'druckplatte');
  // Druckstangen-Aufnahme in der Mitte
  pin(g, { pos: [0, 0, 0.0040], axis: 'z', r: 0.021, len: 0.0022, color: C.steel, opts: O.steel, radial: 40, name: 'druckstangen-aufnahme' });
  pin(g, { pos: [0, 0, 0.0053], axis: 'z', r: 0.0030, len: 0.0008, color: C.cavity, opts: { metalness: 0.5, roughness: 0.5 }, radial: 20, name: 'druckstangen-sitz' });
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    box(g, [0.018, 0.0022, 0.0016], [Math.cos(a) * 0.012, Math.sin(a) * 0.012, 0.0043], [0, 0, a], C.cavity, { metalness: 0.3, roughness: 0.8 }, 'oelnut');
  }
  // 4 Federaufnahmen mit Federn und Schrauben
  const towers = [0.785, 2.356, 3.927, 5.498];
  towers.forEach((a, i) => {
    const x = Math.cos(a) * 0.032;
    const y = Math.sin(a) * 0.032;
    pin(g, { pos: [x, y, 0.0080], axis: 'z', r: 0.0085, len: 0.010, color: C.steel, opts: O.steelHeat, radial: 28, name: 'federdom' });
    pin(g, { pos: [x, y, 0.0136], axis: 'z', r: 0.0098, len: 0.0014, color: C.steelDark, opts: O.dark, radial: 28, name: 'feder-teller' });
    const sp = coilSpring(g, { r: 0.0058, height: 0.0155, wire: 0.0011, coils: 5.5, color: C.spring, name: `druckfeder-${i + 1}` });
    sp.position.set(x, y, 0.0143);
    sp.rotation.x = Math.PI / 2; // lokale Y-Achse -> +Z
    bolt(g, { pos: [x, y, 0.0298], axis: 'z', dir: 1, d: 0.006, headD: 0.0105, headH: 0.0045, shank: 0.024, washerR: 0.0082, color: C.steel, opts: O.dark, name: 'druckplatten-schraube' });
  });
  // Erleichterungsbohrungen
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2;
    pin(g, { pos: [Math.cos(a) * 0.042, Math.sin(a) * 0.042, 0.0028], axis: 'z', r: 0.004, len: 0.0012, color: C.cavity, opts: { metalness: 0.3, roughness: 0.8 }, radial: 20, name: 'erleichterungsbohrung' });
  }
}
