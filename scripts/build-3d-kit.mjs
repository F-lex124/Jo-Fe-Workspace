// Generates the procedural 3D kit (motorcycles + individual parts) as GLB files
// under Motorradteile/3d-modelle/. The GLBs can be imported into Spline or any
// glTF 2.0 tool. Run: node scripts/build-3d-kit.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { DIM, recenter } from './3d-kit/geometry.mjs';
import { addBrake, addDrivetrain, addFender, addLighting, addRim, addSuspension, addTire } from './3d-kit/parts1.mjs';
import { addBodywork, addChassis, addCylinder80, addExhaust, addHandlebar, addMirrors, addPiston, addSeat } from './3d-kit/parts2.mjs';
import { BIKES, PARTS } from './3d-kit/configs.mjs';

// Minimal FileReader polyfill for GLTFExporter's binary path in Node.
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class FileReader {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buffer) => {
        this.result = buffer;
        if (this.onloadend) this.onloadend();
      });
    }
    readAsDataURL(blob) {
      blob.arrayBuffer().then((buffer) => {
        const type = blob.type || 'application/octet-stream';
        this.result = `data:${type};base64,${Buffer.from(buffer).toString('base64')}`;
        if (this.onloadend) this.onloadend();
      });
    }
  };
}

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'Motorradteile', '3d-modelle');
const { REAR_X, FRONT_X, WHEEL_Y } = DIM;

function group(parent, name) {
  const g = new THREE.Group();
  g.name = name;
  parent.add(g);
  return g;
}

function buildBike(cfg) {
  const root = new THREE.Group();
  root.name = `bike-${cfg.slug}`;
  const c = cfg.colors;
  const knobby = cfg.tire === 'knobby';

  const tires = group(root, 'tires');
  addTire(tires, { x: FRONT_X, width: knobby ? 0.13 : 0.19, profile: cfg.tire });
  addTire(tires, { x: REAR_X, width: knobby ? 0.17 : 0.22, profile: cfg.tire });

  const wheels = group(root, 'wheels');
  for (const x of [FRONT_X, REAR_X]) addRim(wheels, { x, cast: cfg.wheel.type === 'cast', rimColor: cfg.wheel.rim, spokeColor: cfg.wheel.spoke, hubColor: cfg.wheel.hub });

  const brakes = group(root, 'brakes');
  addBrake(brakes, { x: FRONT_X, radius: 0.205, wave: cfg.brake === 'wave', caliperAngle: 2.1 });
  addBrake(brakes, { x: REAR_X, radius: 0.155, wave: cfg.brake === 'wave', caliperAngle: 2.35 });

  const drive = group(root, 'drivetrain');
  addDrivetrain(drive, { style: cfg.drivetrain });

  const fork = group(root, 'suspension');
  addSuspension(fork, { usd: cfg.fork.usd, upperColor: cfg.fork.upper, lowerColor: cfg.fork.lower, clampColor: cfg.fork.clamp });

  const fender = group(root, 'fender');
  addFender(fender, { kind: cfg.fender.kind, color: cfg.fender.color ?? c.primary, accent: cfg.fender.accent ?? c.accent });

  const lighting = group(root, 'lighting');
  addLighting(lighting, { kind: cfg.light, windscreen: Boolean(cfg.windscreen) && cfg.body !== 'fairing' });

  const bar = group(root, 'handlebar');
  addHandlebar(bar, { clipon: cfg.handlebar.clipon, accent: cfg.handlebar.accent, padColor: cfg.handlebar.pad });

  const mirrors = group(root, 'mirrors');
  addMirrors(mirrors, { kind: cfg.mirrors, clipon: cfg.handlebar.clipon, fairing: cfg.mirrors === 'fairing', accent: c.accent });

  const bodywork = group(root, 'bodywork');
  addBodywork(bodywork, {
    style: cfg.body,
    primary: c.primary,
    secondary: c.secondary,
    accent: c.accent,
    pattern: c.pattern,
    windscreen: Boolean(cfg.windscreen) && cfg.body === 'fairing',
    numberPlate: Boolean(cfg.numberPlate),
    rack: Boolean(cfg.rack),
  });

  const seat = group(root, 'seat');
  addSeat(seat, { style: cfg.seat, accent: c.accent });

  const exhaust = group(root, 'exhaust');
  addExhaust(exhaust, { kind: cfg.exhaust.kind, canisterColor: cfg.exhaust.canister, bandColor: cfg.exhaust.band, headerColor: cfg.exhaust.header ?? undefined });

  // Static frame/engine/swingarm stays at root level as its own named group.
  addChassis(root, {
    frameColor: cfg.chassis.frame,
    swingarmColor: cfg.chassis.swingarm,
    engineAccent: cfg.chassis.engineAccent,
    springColor: cfg.chassis.spring,
    sideStand: cfg.chassis.sideStand !== false,
  });

  void WHEEL_Y;
  return root;
}

function buildPart(visualKey) {
  const root = new THREE.Group();
  root.name = visualKey.replace(/\./g, '-');
  const g = group(root, 'part');

  switch (visualKey) {
    case 'tires.profile':
      addTire(g, { x: 0, width: 0.19, profile: 'profile' });
      break;
    case 'tires.slick':
      addTire(g, { x: 0, width: 0.26, profile: 'slick' });
      break;
    case 'wheels.spoke':
      addRim(g, { x: 0, cast: false });
      break;
    case 'wheels.cast':
      addRim(g, { x: 0, cast: true, rimColor: '#40525f', spokeColor: '#40525f' });
      break;
    case 'brakes.standard':
      addBrake(g, { x: 0, radius: 0.205, wave: false, caliperAngle: 2.1 });
      break;
    case 'brakes.wave':
      addBrake(g, { x: 0, radius: 0.205, wave: true, caliperAngle: 2.1 });
      break;
    case 'suspension.standard':
      addSuspension(g, { usd: true, upperColor: '#2d3c47', lowerColor: '#7e909c', clampColor: '#334551' });
      break;
    case 'suspension.gold':
      addSuspension(g, { usd: true, upperColor: '#c4a15d', lowerColor: '#d7b977', clampColor: '#334551' });
      break;
    case 'handlebar.wide':
      addHandlebar(g, { clipon: false });
      break;
    case 'handlebar.clipon':
      addHandlebar(g, { clipon: true });
      break;
    case 'mirrors.standard':
      addMirrors(g, { kind: 'standard' });
      break;
    case 'mirrors.barEnd':
      addMirrors(g, { kind: 'barEnd' });
      break;
    case 'lighting.round':
      addLighting(g, { kind: 'round' });
      break;
    case 'lighting.led':
      addLighting(g, { kind: 'led' });
      break;
    case 'bodywork.shrouds':
      addBodywork(g, { style: 'shrouds', primary: '#7f97a6', secondary: '#182631', accent: '#a9d6e5', pattern: 'diagonal' });
      break;
    case 'bodywork.naked':
      addBodywork(g, { style: 'naked', primary: '#7f97a6', secondary: '#182631', accent: '#a9d6e5', pattern: 'diagonal', numberPlate: true });
      break;
    case 'seat.bench':
      addSeat(g, { style: 'bench' });
      break;
    case 'seat.comfort':
      addSeat(g, { style: 'comfort' });
      break;
    case 'exhaust.stock':
      addExhaust(g, { kind: 'long' });
      break;
    case 'exhaust.short':
      addExhaust(g, { kind: 'short' });
      break;
    case 'exhaust.race':
      addExhaust(g, { kind: 'race', canisterColor: '#b9c4cb', bandColor: '#7f909c' });
      break;
    case 'fender.long':
      addFender(g, { kind: 'long' });
      break;
    case 'fender.short':
      addFender(g, { kind: 'short' });
      break;
    case 'drivetrain.stock':
      addDrivetrain(g, { style: 'stock' });
      break;
    case 'drivetrain.gold':
      addDrivetrain(g, { style: 'gold' });
      break;
    case 'drivetrain.gear45':
      addDrivetrain(g, { style: 'gear45' });
      break;
    case 'engine.piston':
      addPiston(g);
      break;
    case 'engine.cylinder80':
      addCylinder80(g);
      break;
    default:
      throw new Error(`Unknown visual key: ${visualKey}`);
  }
  recenter(root);
  return root;
}

const exporter = new GLTFExporter();

async function exportGlb(object, file) {
  const result = await exporter.parseAsync(object, { binary: true, onlyVisible: true });
  const buffer = Buffer.from(result);
  await fs.writeFile(file, buffer);
  return buffer.length;
}

function countTriangles(object) {
  let tris = 0;
  let meshes = 0;
  object.traverse((node) => {
    if (node.isMesh) {
      meshes += 1;
      const g = node.geometry;
      const index = g.getIndex();
      const count = index ? index.count : g.getAttribute('position')?.count ?? 0;
      tris += Math.floor(count / 3);
    }
  });
  return { meshes, tris };
}

async function main() {
  await fs.mkdir(path.join(OUT, 'motorraeder'), { recursive: true });
  await fs.mkdir(path.join(OUT, 'teile'), { recursive: true });
  const index = {
    stand: new Date().toISOString().slice(0, 10),
    generator: 'scripts/build-3d-kit.mjs',
    einheit: 'Meter (Y oben, +X vorne)',
    hinweis:
      'Vereinfachte prozedurale 3D-Modelle auf Basis der Recherche-Archive (merkmale_fuer_3d, farben). Keine maßhaltigen Repliken; keine technische Freigabe. Import in Spline über „Import file“ (.glb).',
    motorraeder: [],
    teile: [],
  };

  let totalBytes = 0;
  for (const cfg of BIKES) {
    const object = buildBike(cfg);
    const stats = countTriangles(object);
    const file = path.join(OUT, 'motorraeder', `${cfg.slug}.glb`);
    const bytes = await exportGlb(object, file);
    totalBytes += bytes;
    index.motorraeder.push({
      slug: cfg.slug,
      name: cfg.name,
      archiv: cfg.archiv,
      typ: cfg.typ,
      datei: `motorraeder/${cfg.slug}.glb`,
      groesseBytes: bytes,
      meshes: stats.meshes,
      dreiecke: stats.tris,
      farben: cfg.colors,
      teile: {
        tires: cfg.tire,
        wheels: cfg.wheel.type,
        brakes: cfg.brake,
        suspension: cfg.fork.usd ? 'usd' : 'telescopic',
        handlebar: cfg.handlebar.clipon ? 'clipon' : 'wide',
        mirrors: cfg.mirrors,
        lighting: cfg.light,
        bodywork: cfg.body,
        seat: cfg.seat,
        exhaust: cfg.exhaust.kind,
        fender: cfg.fender.kind,
        drivetrain: cfg.drivetrain,
      },
    });
    console.log(`bike  ${cfg.slug.padEnd(32)} ${String(Math.round(bytes / 1024)).padStart(4)} KB  ${stats.meshes} meshes  ${stats.tris} tris`);
  }

  for (const part of PARTS) {
    const object = buildPart(part.visualKey);
    const stats = countTriangles(object);
    const file = path.join(OUT, 'teile', `${part.visualKey}.glb`);
    const bytes = await exportGlb(object, file);
    totalBytes += bytes;
    index.teile.push({
      id: part.id,
      name: part.name,
      slot: part.slot,
      visualKey: part.visualKey,
      datei: `teile/${part.visualKey}.glb`,
      groesseBytes: bytes,
      meshes: stats.meshes,
      dreiecke: stats.tris,
    });
    console.log(`part  ${part.visualKey.padEnd(32)} ${String(Math.round(bytes / 1024)).padStart(4)} KB  ${stats.meshes} meshes  ${stats.tris} tris`);
  }

  await fs.writeFile(path.join(OUT, 'index.json'), `${JSON.stringify(index, null, 2)}\n`, 'utf8');
  console.log(`\nFertig: ${index.motorraeder.length} Motorräder, ${index.teile.length} Teile, ${Math.round(totalBytes / 1024)} KB gesamt -> ${path.relative(ROOT, OUT)}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
