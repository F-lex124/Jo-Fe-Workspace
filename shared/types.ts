// Shared data contracts between frontend and server.
// All motorcycle data is served from the SQLite database through these shapes.

export type Role = 'user' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
}

export type PartSlot =
  | 'tires'
  | 'wheels'
  | 'brakes'
  | 'suspension'
  | 'handlebar'
  | 'mirrors'
  | 'lighting'
  | 'bodywork'
  | 'seat'
  | 'exhaust'
  | 'fender'
  | 'drivetrain'
  | 'engine';

export type CompatibilityStatus = 'compatible' | 'demo' | 'incompatible' | 'unknown';

export interface CompatibilityResult {
  status: CompatibilityStatus;
  label: string;
  description: string;
  installable: boolean;
  source: string | null;
  note: string | null;
}

export interface Part {
  id: string;
  name: string;
  manufacturer: string;
  slot: PartSlot;
  description: string;
  technicalNotes: string | null;
  priceCents: number | null;
  currency: string;
  imageUrl: string | null;
  visualKey: string;
  isOriginal: boolean;
  dataSource: string;
  verificationStatus: 'demo' | 'unverified' | 'verified';
  active: boolean;
  compatibility?: CompatibilityResult;
  createdAt?: string;
  updatedAt?: string;
}

export interface SlotDefinition {
  key: PartSlot;
  label: string;
  group: string;
  description: string;
  selectableIn3d: boolean;
}

export interface SlotGroup {
  key: string;
  label: string;
  slots: PartSlot[];
}

export interface Category {
  slug: string;
  label: string;
  shortLabel: string;
  displacementCc: number;
  sortOrder: number;
  description: string;
  active: boolean;
  count?: number;
}

export interface Manufacturer {
  id: string;
  name: string;
  slug: string;
  isTest: boolean;
  createdAt?: string;
}

export interface VehicleSpecs {
  powerKw: number | null;
  torqueNm: number | null;
  weightKg: number | null;
  topSpeedKmh: number | null;
}

export type SpecQuality = 'unknown' | 'manufacturer' | 'measured' | 'estimated';

export interface Motorcycle {
  id: string;
  slug: string;
  name: string;
  manufacturerId: string;
  manufacturerName: string;
  model: string;
  categorySlug: string | null;
  categoryLabel: string | null;
  displacementCc: number | null;
  yearFrom: number | null;
  yearTo: number | null;
  bikeType: string;
  description: string | null;
  imageUrl: string | null;
  specs: VehicleSpecs;
  specSource: string | null;
  specQuality: SpecQuality;
  status: 'published' | 'draft';
  featured: boolean;
  isDemo: boolean;
  dataStatus: 'demo' | 'unverified' | 'verified';
  dataSource: string;
  model3dKey: string;
  configuratorNote: string | null;
  compatibilityReady: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MotorcycleFacets {
  manufacturers: string[];
  categories: Array<{ slug: string; label: string }>;
  types: string[];
  years: number[];
}

export interface MotorcycleListResponse {
  items: Motorcycle[];
  total: number;
  facets: MotorcycleFacets;
}

export type DecorPattern = 'solid' | 'diagonal' | 'split' | 'stripes';

export interface Decor {
  id: string;
  motorcycleId: string;
  name: string;
  description: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  pattern: DecorPattern;
  status: 'demo' | 'unverified' | 'verified';
  dataSource: string;
}

export interface Asset3DInfo {
  key: string;
  name: string;
  kind: 'procedural-test-carrier';
  isTestCarrier: boolean;
  status: string;
  note: string;
}

export interface ConfiguratorBootstrap {
  motorcycle: Motorcycle;
  asset: Asset3DInfo;
  slots: SlotDefinition[];
  slotGroups: SlotGroup[];
  parts: Part[];
  decors: Decor[];
  originals: Record<string, string | null>;
  notes: {
    modelNotice: string;
    compatibilityNotice: string;
  };
}

export interface ConfigurationChange {
  slot: PartSlot;
  slotLabel: string;
  kind: 'swapped' | 'removed' | 'reset' | 'unchanged';
  fromPartId: string | null;
  fromPartName: string | null;
  toPartId: string | null;
  toPartName: string | null;
}

export interface TechnicalRow {
  key: string;
  label: string;
  unit: string;
  original: number | null;
  current: number | null;
  quality: SpecQuality;
  note: string;
}

export interface ConfigurationSnapshot {
  motorcycleId: string;
  motorcycleName: string;
  originalParts: Record<string, string | null>;
  parts: Record<string, string | null>;
  decorId: string | null;
  decorName: string | null;
  changes: ConfigurationChange[];
  changedCount: number;
  technicalRows: TechnicalRow[];
  dataNotice: string;
  savedAt: string;
}

export interface Configuration {
  id: string;
  name: string;
  notes: string | null;
  motorcycleId: string;
  motorcycleSlug: string | null;
  motorcycleName: string | null;
  manufacturerName: string | null;
  parts: Record<string, string | null>;
  decorId: string | null;
  snapshot: ConfigurationSnapshot;
  createdAt: string;
  updatedAt: string;
}

export interface ConfiguratorPayload {
  motorcycleId: string;
  name: string;
  notes?: string | null;
  parts: Record<string, string | null>;
  decorId: string | null;
}

export type PerspectiveKey =
  | 'front'
  | 'rear'
  | 'left'
  | 'right'
  | 'front_three_quarter'
  | 'rear_three_quarter'
  | 'detail';

export interface PerspectiveDefinition {
  key: string;
  label: string;
  hint: string;
  required: boolean;
}

export interface ProjectImage {
  id: string;
  perspective: string;
  originalName: string;
  mime: string;
  size: number;
  createdAt: string;
  url: string;
}

export type ReviewStatus = 'draft' | 'submitted' | 'in_review' | 'approved' | 'rejected';

export interface Project {
  id: string;
  userId?: string;
  ownerName?: string;
  ownerEmail?: string;
  manufacturer: string;
  model: string;
  year: number | null;
  displacementCc: number | null;
  bikeType: string;
  vin: string | null;
  notes: string | null;
  reviewStatus: ReviewStatus;
  reviewNote: string | null;
  images: ProjectImage[];
  coverage: {
    present: string[];
    missing: string[];
    requiredTotal: number;
    requiredPresent: number;
    totalImages: number;
    level: 'none' | 'low' | 'partial' | 'complete';
    label: string;
    detail: string;
  };
  model3d: {
    assignedAssetKey: string | null;
    hasUpload: boolean;
    originalName: string | null;
    size: number | null;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ProjectSummary {
  id: string;
  manufacturer: string;
  model: string;
  year: number | null;
  displacementCc: number | null;
  bikeType: string;
  reviewStatus: ReviewStatus;
  imageCount: number;
  coverageLevel: Project['coverage']['level'];
  coverageLabel: string;
  hasModelUpload: boolean;
  updatedAt: string;
  createdAt: string;
  ownerName?: string;
  ownerEmail?: string;
}

export interface AdminStats {
  motorcycles: number;
  parts: number;
  users: number;
  configurations: number;
  projects: number;
  compatibilityRules: number;
  decors: number;
  recentProjects: ProjectSummary[];
}

export interface CompatibilityRule {
  id: string;
  motorcycleId: string;
  motorcycleName: string;
  partId: string;
  partName: string;
  partSlot: PartSlot;
  status: Exclude<CompatibilityStatus, 'unknown'> | 'unknown';
  note: string | null;
  source: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AiStatus {
  configured: boolean;
  model: string | null;
  providerLabel: string;
  mode: 'openai-compatible' | 'none';
}

export interface ReconstructionStatus {
  configured: boolean;
  providerLabel: string;
}

export interface Capabilities {
  ai: AiStatus;
  reconstruction: ReconstructionStatus;
  demoMode: boolean;
  uploadMaxMb: number;
  maxProjectImages: number;
  requiredPhotoCount: number;
}

export interface ApiErrorBody {
  error: string;
  code?: string;
  fields?: Record<string, string>;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  fields?: Record<string, string>;
  constructor(status: number, body: ApiErrorBody) {
    super(body.error);
    this.status = status;
    this.code = body.code;
    this.fields = body.fields;
  }
}

export const PART_SLOT_KEYS: PartSlot[] = [
  'tires',
  'wheels',
  'brakes',
  'suspension',
  'handlebar',
  'mirrors',
  'lighting',
  'bodywork',
  'seat',
  'exhaust',
  'fender',
  'drivetrain',
  'engine',
];

export const SLOT_GROUPS: Array<{ key: string; label: string; slots: PartSlot[] }> = [
  { key: 'chassis', label: 'Räder & Fahrwerk', slots: ['tires', 'wheels', 'brakes', 'suspension'] },
  { key: 'body', label: 'Aufbau & Ergonomie', slots: ['handlebar', 'mirrors', 'lighting', 'bodywork', 'seat', 'fender'] },
  { key: 'tech', label: 'Antrieb & Technik', slots: ['exhaust', 'drivetrain', 'engine'] },
];

export const SLOT_DEFINITIONS: SlotDefinition[] = [
  { key: 'tires', label: 'Reifen', group: 'chassis', description: 'Profil und Breite der Bereifung im 3D-Testträger.', selectableIn3d: true },
  { key: 'wheels', label: 'Felgen', group: 'chassis', description: 'Speichen- oder Gussrad im 3D-Testträger.', selectableIn3d: true },
  { key: 'brakes', label: 'Bremsanlage', group: 'chassis', description: 'Bremsscheiben-Optik. Keine Bremsenfreigabe.', selectableIn3d: true },
  { key: 'suspension', label: 'Fahrwerk', group: 'chassis', description: 'Gabel-Optik des Testträgers.', selectableIn3d: true },
  { key: 'handlebar', label: 'Lenker', group: 'body', description: 'Breiter Lenker oder Stummellenker.', selectableIn3d: true },
  { key: 'mirrors', label: 'Spiegel', group: 'body', description: 'Stielspiegel oder Lenkerendspiegel.', selectableIn3d: true },
  { key: 'lighting', label: 'Beleuchtung', group: 'body', description: 'Runde Leuchte oder LED-Keil.', selectableIn3d: true },
  { key: 'bodywork', label: 'Verkleidung', group: 'body', description: 'Tankverkleidung oder Naked-Tank in Dekorfarben.', selectableIn3d: true },
  { key: 'seat', label: 'Sitzbank', group: 'body', description: 'Durchgehende Bank oder zweistufige Sitzbank.', selectableIn3d: true },
  { key: 'fender', label: 'Kotflügel', group: 'body', description: 'Langer oder kurzer Vorderkotflügel.', selectableIn3d: true },
  { key: 'exhaust', label: 'Auspuff', group: 'tech', description: 'Langer oder kurzer Endschalldämpfer.', selectableIn3d: true },
  { key: 'drivetrain', label: 'Antrieb', group: 'tech', description: 'Kettenkit in Serien- oder Gold-Optik.', selectableIn3d: true },
  { key: 'engine', label: 'Motor', group: 'tech', description: 'Nur Teilebibliothek: nicht als eigenes Bauteil im 3D-Testträger verbaut.', selectableIn3d: false },
];

export const KNOWN_VISUAL_KEYS: Record<PartSlot, string[]> = {
  tires: ['tires.profile', 'tires.slick'],
  wheels: ['wheels.spoke', 'wheels.cast'],
  brakes: ['brakes.standard', 'brakes.wave'],
  suspension: ['suspension.standard', 'suspension.gold'],
  handlebar: ['handlebar.wide', 'handlebar.clipon'],
  mirrors: ['mirrors.standard', 'mirrors.barEnd'],
  lighting: ['lighting.round', 'lighting.led'],
  bodywork: ['bodywork.shrouds', 'bodywork.naked'],
  seat: ['seat.bench', 'seat.comfort'],
  exhaust: ['exhaust.stock', 'exhaust.short', 'exhaust.race'],
  fender: ['fender.long', 'fender.short'],
  drivetrain: ['drivetrain.stock', 'drivetrain.gold', 'drivetrain.gear45'],
  engine: ['engine.piston', 'engine.cylinder80'],
};

export const BIKE_TYPES = ['Supermoto', 'Sport', 'Naked', 'Enduro', 'Motocross', 'Adventure', 'Retro'];

export const PERSPECTIVES: PerspectiveDefinition[] = [
  { key: 'front', label: 'Vorne', hint: 'Frontal, gesamtes Fahrzeug', required: true },
  { key: 'rear', label: 'Hinten', hint: 'Heckansicht, gesamtes Fahrzeug', required: true },
  { key: 'left', label: 'Linke Seite', hint: 'Seitenprofil bei Tageslicht', required: true },
  { key: 'right', label: 'Rechte Seite', hint: 'Seitenprofil bei Tageslicht', required: true },
  { key: 'front_three_quarter', label: 'Schräg von vorn', hint: '45°-Blick auf die Front', required: true },
  { key: 'rear_three_quarter', label: 'Schräg von hinten', hint: '45°-Blick auf das Heck', required: true },
  { key: 'detail', label: 'Detailaufnahme', hint: 'Motor, Cockpit oder Anbauteile', required: true },
];

export const PHOTO_PERSPECTIVE_KEYS = PERSPECTIVES.map((p) => p.key);
export const MAX_PROJECT_IMAGES = 12;
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const MAX_GLB_BYTES = 30 * 1024 * 1024;

export function formatPrice(cents: number | null, currency = 'EUR'): string {
  if (cents === null) return 'Preis nicht hinterlegt';
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency }).format(cents / 100);
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '–';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '–';
  return new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: 'short', year: 'numeric' }).format(d);
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '–';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '–';
  return new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function classLabel(motorcycle: Pick<Motorcycle, 'displacementCc' | 'categoryLabel'>): string {
  if (motorcycle.categoryLabel) return motorcycle.categoryLabel;
  if (motorcycle.displacementCc) return `${motorcycle.displacementCc} cm³`;
  return 'Hubraumklasse offen';
}

export function yearLabel(motorcycle: Pick<Motorcycle, 'yearFrom' | 'yearTo'>): string {
  if (!motorcycle.yearFrom && !motorcycle.yearTo) return 'Baujahr nicht hinterlegt';
  if (motorcycle.yearFrom && motorcycle.yearTo && motorcycle.yearFrom !== motorcycle.yearTo) {
    return `${motorcycle.yearFrom}–${motorcycle.yearTo}`;
  }
  return String(motorcycle.yearFrom ?? motorcycle.yearTo);
}
