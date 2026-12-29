// Helpers for the 1:1-scale (meter) procedural parts of the Rieju MRT 50 SM (300-part job).
// All dimensions in meters. Geometry helpers are plain three.js BufferGeometries.
import * as THREE from 'three';
import { add, mat } from './geometry.mjs';

export const AXROT = { x: [0, 0, Math.PI / 2], y: [0, 0, 0], z: [Math.PI / 2, 0, 0] };
const AXV = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };

/* ------------------------------------------------------------------ */
/* Materials                                                           */
/* ------------------------------------------------------------------ */

export const C = {
  paint: '#161b20',
  castAlu: '#969ea3',
  castAluDark: '#727b81',
  machinedAlu: '#c3c9cd',
  steel: '#b6bec4',
  steelDark: '#59636b',
  steelBlack: '#23292f',
  chrome: '#dfe4e7',
  spring: '#3a4650',
  brass: '#b08d4e',
  bronze: '#9c7a45',
  copper: '#b1704a',
  rubber: '#12171b',
  plastic: '#14191e',
  friction: '#8a6a4b',
  cavity: '#3c444a',
  gasket: '#2a2f33',
  plugWhite: '#ece7dc',
  carbon: '#0c0f12',
};

export const O = {
  paint: { metalness: 0.18, roughness: 0.44, clearcoat: 0.5 },
  cast: { metalness: 0.72, roughness: 0.56 },
  castMachined: { metalness: 0.85, roughness: 0.32 },
  steel: { metalness: 0.94, roughness: 0.24 },
  steelHeat: { metalness: 0.9, roughness: 0.34 },
  dark: { metalness: 0.8, roughness: 0.42 },
  blackOxide: { metalness: 0.7, roughness: 0.5 },
  plastic: { metalness: 0.04, roughness: 0.78 },
  rubber: { metalness: 0.02, roughness: 0.94 },
  spring: { metalness: 0.75, roughness: 0.32 },
  friction: { metalness: 0.02, roughness: 0.92 },
  brass: { metalness: 0.86, roughness: 0.32 },
  transparent: { metalness: 0, roughness: 0.08, transparent: true, opacity: 0.35 },
};

/* ------------------------------------------------------------------ */
/* Small utilities                                                     */
/* ------------------------------------------------------------------ */

export function grp(parent, name) {
  const g = new THREE.Group();
  g.name = name;
  parent.add(g);
  return g;
}

export function mesh(parent, geo, color, opts = O.steel, pos = [0, 0, 0], rot = [0, 0, 0], name) {
  return add(parent, geo, mat(color, opts), pos, rot, name);
}

/** Cylinder between two points with radius r (or [rA, rB]); uses a real material. */
export function rod(parent, a, b, r, color, opts = O.steel, radial = 16, name) {
  const start = new THREE.Vector3(...a);
  const end = new THREE.Vector3(...b);
  const dir = end.clone().sub(start);
  const len = dir.length();
  const rA = Array.isArray(r) ? r[0] : r;
  const rB = Array.isArray(r) ? r[1] : r;
  const m = add(parent, new THREE.CylinderGeometry(rB, rA, len, radial), mat(color, opts), [
    (a[0] + b[0]) / 2,
    (a[1] + b[1]) / 2,
    (a[2] + b[2]) / 2,
  ]);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  if (name) m.name = name;
  return m;
}

/** Cylinder along an axis centered at pos. */
export function pin(parent, { pos = [0, 0, 0], axis = 'z', r = 0.005, r2 = null, len = 0.01, color = C.steel, opts = O.steel, radial = 24, name }) {
  const geo = new THREE.CylinderGeometry(r2 ?? r, r, len, radial);
  const mesh2 = add(parent, geo, mat(color, opts), pos, AXROT[axis], name);
  return mesh2;
}

/** Round pad / boss: cylinder + optional dark bore. */
export function boss(parent, { pos, axis = 'z', r = 0.012, h = 0.008, boreR = 0, color = C.castAlu, opts = O.cast, boreColor = C.cavity, radial = 28, name }) {
  const g = pin(parent, { pos, axis, r, len: h, color, opts, radial, name });
  if (boreR > 0) {
    const v = AXV[axis];
    pin(parent, {
      pos: [pos[0] + v[0] * (h / 2 + 0.0002), pos[1] + v[1] * (h / 2 + 0.0002), pos[2] + v[2] * (h / 2 + 0.0002)],
      axis, r: boreR, len: 0.0024, color: boreColor, opts: { metalness: 0.3, roughness: 0.7 }, radial: 20,
    });
  }
  return g;
}

/** Hex-head bolt (head + optional shank + washer) at pos, pointing along +axis*dir. */
export function bolt(parent, { pos, axis = 'z', dir = 1, d = 0.006, headD = null, headH = null, shank = 0, washerR = 0, color = C.steel, opts = O.steel, name }) {
  const hd = headD ?? d * 1.7;
  const hh = headH ?? d * 0.65;
  const v = AXV[axis].map((x) => x * dir);
  const at = (dist) => [pos[0] + v[0] * dist, pos[1] + v[1] * dist, pos[2] + v[2] * dist];
  let z0 = 0;
  if (washerR > 0) {
    mesh(parent, new THREE.CylinderGeometry(washerR, washerR, 0.0014, 20), color, opts, at(0.0007), AXROT[axis], name ? `${name}-washer` : undefined);
    z0 = 0.0014;
  }
  const head = mesh(parent, new THREE.CylinderGeometry(hd / 2, hd / 2, hh, 6), color, opts, at(z0 + hh / 2), AXROT[axis], name);
  if (shank > 0) mesh(parent, new THREE.CylinderGeometry(d / 2 * 0.92, d / 2 * 0.92, shank, 16), color, opts, at(-shank / 2), AXROT[axis]);
  return head;
}

/** Dome-head rivet. */
export function rivet(parent, pos, r = 0.0042, axis = 'z', dir = 1, color = C.steel, flat = 0.55, seg = 14) {
  const v = AXV[axis].map((x) => x * dir);
  const m = mesh(parent, new THREE.SphereGeometry(r, seg, 10), color, { metalness: 0.9, roughness: 0.28 }, pos);
  const s = [1, 1, 1];
  s[axis === 'x' ? 0 : axis === 'y' ? 1 : 2] = flat;
  m.scale.set(s[0], s[1], s[2]);
  void v;
  return m;
}

/* ------------------------------------------------------------------ */
/* 2D shapes → extrusions                                              */
/* ------------------------------------------------------------------ */

export function traceRounded(path, pts, r = 0) {
  const v = pts.map(([x, y]) => new THREE.Vector2(x, y));
  const n = v.length;
  if (!r) {
    path.moveTo(v[0].x, v[0].y);
    for (let i = 1; i < n; i += 1) path.lineTo(v[i].x, v[i].y);
    path.closePath();
    return path;
  }
  for (let i = 0; i < n; i += 1) {
    const prev = v[(i - 1 + n) % n];
    const cur = v[i];
    const next = v[(i + 1) % n];
    const a = cur.clone().sub(prev);
    const b = next.clone().sub(cur);
    const ra = Math.min(r, a.length() / 2);
    const rb = Math.min(r, b.length() / 2);
    const pIn = cur.clone().sub(a.normalize().multiplyScalar(ra));
    const pOut = cur.clone().add(b.normalize().multiplyScalar(rb));
    if (i === 0) path.moveTo(pIn.x, pIn.y);
    else path.lineTo(pIn.x, pIn.y);
    path.quadraticCurveTo(cur.x, cur.y, pOut.x, pOut.y);
  }
  path.closePath();
  return path;
}

export function roundedPath(pts, r = 0) {
  return traceRounded(new THREE.Shape(), pts, r);
}

export function holeCircle(cx, cy, r, clockwise = true) {
  const p = new THREE.Path();
  p.absarc(cx, cy, r, 0, Math.PI * 2, clockwise);
  return p;
}

export function holeRounded(pts, r = 0, clockwise = true) {
  const p = new THREE.Path();
  const list = clockwise ? [...pts].reverse() : pts;
  traceRounded(p, list, r);
  return p;
}

/** Extrude a Shape along Z. Returns geometry centered at z = zCenter by default. */
export function extrude(shape, depth, { bevel = 0, curveSegments = 28, center = true, zCenter = 0 } = {}) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    steps: 1,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments,
  });
  if (center) geo.translate(0, 0, zCenter - depth / 2);
  else geo.translate(0, 0, zCenter);
  return geo;
}

export function circleShape(r, cx = 0, cy = 0) {
  const s = new THREE.Shape();
  s.absarc(cx, cy, r, 0, Math.PI * 2, false);
  return s;
}

export function roundedRectShape(w, h, r = 0, cx = 0, cy = 0) {
  const x = w / 2;
  const y = h / 2;
  return roundedPath([[cx - x, cy - y], [cx + x, cy - y], [cx + x, cy + y], [cx - x, cy + y]], r);
}

/** Ring sector (annular wall) with rectangular cross-section, axis Z, flat-shaded. */
export function arcWallGeo({ rO, rI, z0, z1, a0 = 0, a1 = Math.PI * 2, seg = 64, caps = true }) {
  const pos = [];
  const P = (r, a, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
  const quad = (a, b, c, d) => {
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    pos.push(a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]);
  };
  for (let i = 0; i < seg; i += 1) {
    const t0 = a0 + ((a1 - a0) * i) / seg;
    const t1 = a0 + ((a1 - a0) * (i + 1)) / seg;
    const i0 = P(rI, t0, z0), o0 = P(rO, t0, z0), o1 = P(rO, t1, z0), i1 = P(rI, t1, z0);
    const I0 = P(rI, t0, z1), O0 = P(rO, t0, z1), O1 = P(rO, t1, z1), I1 = P(rI, t1, z1);
    quad(o0, o1, O1, O0); // outer
    quad(I0, I1, i1, i0); // inner
    quad(I0, O0, O1, I1); // top (z1)
    quad(i0, i1, o1, o0); // bottom (z0)
  }
  if (caps && Math.abs(a1 - a0 - Math.PI * 2) > 1e-6) {
    const t0 = a0, t1 = a1;
    const b0 = P(rI, t0, z0), B0 = P(rO, t0, z0), T0 = P(rO, t0, z1), U0 = P(rI, t0, z1);
    const b1 = P(rI, t1, z0), B1 = P(rO, t1, z0), T1 = P(rO, t1, z1), U1 = P(rI, t1, z1);
    quad(b0, B0, T0, U0); // start cap
    quad(b1, U1, T1, B1); // end cap
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  return geo;
}

/** Lathe geometry. profile = [[radius, axial], ...] from low axial to high axial. Axis Z by default. */
export function latheGeo(profile, { seg = 48, axis = 'z' } = {}) {
  const pts = profile.map(([r, a]) => new THREE.Vector2(Math.max(r, 1e-5), a));
  const geo = new THREE.LatheGeometry(pts, seg);
  if (axis === 'z') geo.rotateX(Math.PI / 2);
  else if (axis === 'x') geo.rotateZ(-Math.PI / 2);
  return geo;
}

/* ------------------------------------------------------------------ */
/* Gears, splines, bearings                                            */
/* ------------------------------------------------------------------ */

/**
 * Spur gear with trapezoid teeth, axis Z, centered at z = zCenter.
 * holes: [{ x, y, r }] extra through holes.
 */
export function gearGeo({ teeth, module: m, thickness, bore = 0, holes = [], zCenter = 0, rootDrop = 1.25, tipAdd = 1.0, shape: customShape = null }) {
  const rp = (m * teeth) / 2;
  const rr = rp - rootDrop * m;
  const ra = rp + tipAdd * m;
  const step = (Math.PI * 2) / teeth;
  const shape = new THREE.Shape();
  let first = true;
  const pt = (r, a) => {
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (first) {
      shape.moveTo(x, y);
      first = false;
    } else shape.lineTo(x, y);
  };
  for (let i = 0; i < teeth; i += 1) {
    const c = i * step;
    pt(rr, c - 0.30 * step);
    pt(rp, c - 0.22 * step);
    pt(ra, c - 0.12 * step);
    pt(ra, c + 0.12 * step);
    pt(rp, c + 0.22 * step);
    pt(rr, c + 0.30 * step);
    pt(rr, c + 0.50 * step);
  }
  shape.closePath();
  if (bore > 0) shape.holes.push(holeCircle(0, 0, bore));
  for (const h of holes) shape.holes.push(holeCircle(h.x, h.y, h.r));
  void customShape;
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, steps: 1, bevelEnabled: false, curveSegments: 24 });
  geo.translate(0, 0, zCenter - thickness / 2);
  geo.computeVertexNormals();
  return geo;
}

/** Splined section along Z: n ribs on a cylinder. Returns a Group of meshes. */
export function addSplines(parent, { pos = [0, 0, 0], r = 0.008, len = 0.02, n = 12, ribR = 0.0012, ribW = 0.0022, color = C.steel, opts = O.steel, axis = 'z', name = 'splines' }) {
  const g = grp(parent, name);
  g.position.set(pos[0], pos[1], pos[2]);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 24), mat(color, opts));
  core.rotation.set(...AXROT[axis]);
  g.add(core);
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2;
    // Länge entlang Z, Dicke radial (lokal X), Breite tangential (lokal Y)
    const rib = new THREE.Mesh(new THREE.BoxGeometry(ribR, ribW, len * 0.96), mat(color, opts));
    const x = Math.cos(a) * (r + ribR * 0.32);
    const y = Math.sin(a) * (r + ribR * 0.32);
    rib.position.set(x, y, 0);
    rib.rotation.z = a;
    g.add(rib);
  }
  if (axis === 'x') g.rotation.y = Math.PI / 2;
  else if (axis === 'y') g.rotation.x = -Math.PI / 2;
  return g;
}

/** Ball bearing built from two rings and visible balls; axis Z local then rotated. */
export function addBearing(parent, { pos = [0, 0, 0], axis = 'z', od = 0.038, id = 0.017, w = 0.011, balls = 9, color = C.steel, name = 'bearing' }) {
  const g = grp(parent, name);
  g.position.set(pos[0], pos[1], pos[2]);
  const wall = (od - id) * 0.16;
  const ringOpts = { metalness: 0.95, roughness: 0.22 };
  g.add(new THREE.Mesh(arcWallGeo({ rO: od / 2, rI: od / 2 - wall, z0: -w / 2, z1: w / 2, seg: 44 }), mat(color, ringOpts)));
  g.add(new THREE.Mesh(arcWallGeo({ rO: id / 2 + wall, rI: id / 2, z0: -w / 2, z1: w / 2, seg: 36 }), mat(color, ringOpts)));
  const rBallC = (id / 2 + wall + od / 2 - wall) / 2;
  const gap = od / 2 - wall - (id / 2 + wall);
  const ballR = Math.min(gap * 0.48, w * 0.3);
  for (let i = 0; i < balls; i += 1) {
    const a = (i / balls) * Math.PI * 2;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(ballR, 12, 8), mat(C.chrome, { metalness: 0.98, roughness: 0.1 }));
    ball.position.set(Math.cos(a) * rBallC, Math.sin(a) * rBallC, 0);
    g.add(ball);
  }
  if (axis === 'x') g.rotation.set(0, Math.PI / 2, 0);
  else if (axis === 'y') g.rotation.set(-Math.PI / 2, 0, 0);
  g.userData.isBearing = true;
  return g;
}

/** Simple circlip-like open ring around Z. */
export function addCirclip(parent, { pos = [0, 0, 0], r = 0.009, tube = 0.0008, gap = 0.5, color = C.steelDark, name = 'circlip' }) {
  const geo = new THREE.TorusGeometry(r, tube, 6, 40, Math.PI * 2 - gap);
  const m = new THREE.Mesh(geo, mat(color, O.steel));
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.z = gap / 2;
  if (name) m.name = name;
  parent.add(m);
  return m;
}

/** Coil spring along +Y from y0 to y1 at (x,z). */
export function coilSpring(parent, { pos = [0, 0, 0], r = 0.004, height = 0.016, wire = 0.0009, coils = 5, color = C.spring, name = 'spring' }) {
  const g = grp(parent, name);
  g.position.set(pos[0], pos[1], pos[2]);
  const pts = [];
  const steps = coils * 16;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const a = t * coils * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * r, t * height, Math.sin(a) * r));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, coils * 18, wire, 6, false), mat(color, O.spring)));
  return g;
}

/** Text-free stamped arrow on a plane (for piston crown). */
export function arrowPatch(parent, { pos, size = 0.004, rot = [0, 0, 0], color = C.cavity }) {
  const s = new THREE.Shape();
  s.moveTo(size, 0);
  s.lineTo(-size * 0.5, size * 0.6);
  s.lineTo(-size * 0.2, 0);
  s.lineTo(-size * 0.5, -size * 0.6);
  s.closePath();
  const geo = new THREE.ShapeGeometry(s);
  geo.rotateX(-Math.PI / 2);
  return mesh(parent, geo, color, { metalness: 0.3, roughness: 0.8 }, pos, rot, 'orientation-arrow');
}

export { add, mat, THREE };
