import { dbAll, dbGet } from './db';
import {
  PERSPECTIVES,
  PHOTO_PERSPECTIVE_KEYS,
  type CompatibilityResult,
  type CompatibilityStatus,
  type Configuration,
  type ConfigurationChange,
  type ConfigurationSnapshot,
  type DecorPattern,
  type Motorcycle,
  type Part,
  type PartSlot,
  type PerspectiveKey,
  type Project,
  type ProjectImage,
  type ProjectSummary,
  type SpecQuality,
  type TechnicalRow,
  type VehicleSpecs,
} from '../shared/types';

/* ------------------------------------------------------------------ */
/* Row types                                                           */
/* ------------------------------------------------------------------ */

export interface MotorcycleRow {
  id: string;
  slug: string;
  name: string;
  manufacturer_id: string;
  manufacturer_name: string;
  model: string;
  category_slug: string | null;
  category_label: string | null;
  category_cc: number | null;
  year_from: number | null;
  year_to: number | null;
  bike_type: string;
  description: string | null;
  image_url: string | null;
  power_kw: number | null;
  torque_nm: number | null;
  weight_kg: number | null;
  top_speed_kmh: number | null;
  spec_source: string | null;
  spec_quality: SpecQuality;
  status: 'published' | 'draft';
  featured: number;
  is_demo: number;
  data_status: 'demo' | 'unverified' | 'verified';
  data_source: string;
  model3d_key: string;
  configurator_note: string | null;
  compatibility_ready: number;
  created_at: string;
  updated_at: string;
}

export interface PartRow {
  id: string;
  name: string;
  manufacturer: string;
  slot: PartSlot;
  description: string;
  technical_notes: string | null;
  price_cents: number | null;
  currency: string;
  image_url: string | null;
  visual_key: string;
  is_original: number;
  data_source: string;
  verification_status: 'demo' | 'unverified' | 'verified';
  active: number;
  created_at: string;
  updated_at: string;
}

export interface DecorRow {
  id: string;
  motorcycle_id: string;
  name: string;
  description: string;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  pattern: DecorPattern;
  status: 'demo' | 'unverified' | 'verified';
  data_source: string;
  created_at?: string;
  updated_at?: string;
}

export interface CompatibilityRuleRow {
  id: string;
  motorcycle_id: string;
  part_id: string;
  status: string;
  note: string | null;
  source: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectRow {
  id: string;
  user_id: string;
  owner_name?: string;
  owner_email?: string;
  manufacturer: string;
  model: string;
  year: number | null;
  displacement_cc: number | null;
  bike_type: string;
  vin: string | null;
  notes: string | null;
  review_status: Project['reviewStatus'];
  review_note: string | null;
  assigned_asset_key: string | null;
  model_stored_name: string | null;
  model_original_name: string | null;
  model_size: number | null;
  model_mime: string | null;
  created_at: string;
  updated_at: string;
  image_count?: number;
}

/* ------------------------------------------------------------------ */
/* Motorcycle mapping                                                  */
/* ------------------------------------------------------------------ */

export const MOTORCYCLE_SELECT = `
  SELECT m.*, mf.name AS manufacturer_name,
         c.label AS category_label, c.displacement_cc AS category_cc,
         (
           EXISTS(SELECT 1 FROM compatibility_rules cr WHERE cr.motorcycle_id = m.id)
           AND NOT EXISTS (
             SELECT 1 FROM parts p
             WHERE p.is_original = 1 AND p.active = 1
               AND NOT EXISTS (
                 SELECT 1 FROM compatibility_rules cr2
                 WHERE cr2.motorcycle_id = m.id AND cr2.part_id = p.id AND cr2.status IN ('compatible', 'demo')
               )
           )
         ) AS compatibility_ready
  FROM motorcycles m
  JOIN manufacturers mf ON mf.id = m.manufacturer_id
  LEFT JOIN categories c ON c.slug = m.category_slug
`;

export function mapMotorcycleRow(row: MotorcycleRow): Motorcycle {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    manufacturerId: row.manufacturer_id,
    manufacturerName: row.manufacturer_name,
    model: row.model,
    categorySlug: row.category_slug,
    categoryLabel: row.category_label,
    displacementCc: row.category_cc ?? null,
    yearFrom: row.year_from,
    yearTo: row.year_to,
    bikeType: row.bike_type,
    description: row.description,
    imageUrl: row.image_url,
    specs: {
      powerKw: row.power_kw,
      torqueNm: row.torque_nm,
      weightKg: row.weight_kg,
      topSpeedKmh: row.top_speed_kmh,
    },
    specSource: row.spec_source,
    specQuality: row.spec_quality,
    status: row.status,
    featured: Boolean(row.featured),
    isDemo: Boolean(row.is_demo),
    dataStatus: row.data_status,
    dataSource: row.data_source,
    model3dKey: row.model3d_key,
    configuratorNote: row.configurator_note,
    compatibilityReady: Boolean(row.compatibility_ready),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function getMotorcycleById(id: string): Motorcycle | null {
  const row = dbGet<MotorcycleRow>(`${MOTORCYCLE_SELECT} WHERE m.id = ?`, id);
  return row ? mapMotorcycleRow(row) : null;
}

export function getMotorcycleBySlug(slug: string, includeDrafts = false): Motorcycle | null {
  const row = dbGet<MotorcycleRow>(
    `${MOTORCYCLE_SELECT} WHERE m.slug = ? ${includeDrafts ? '' : "AND m.status = 'published'"}`,
    slug,
  );
  return row ? mapMotorcycleRow(row) : null;
}

/* ------------------------------------------------------------------ */
/* Parts & compatibility                                               */
/* ------------------------------------------------------------------ */

export function mapPartRow(row: PartRow): Part {
  return {
    id: row.id,
    name: row.name,
    manufacturer: row.manufacturer,
    slot: row.slot,
    description: row.description,
    technicalNotes: row.technical_notes,
    priceCents: row.price_cents,
    currency: row.currency,
    imageUrl: row.image_url,
    visualKey: row.visual_key,
    isOriginal: Boolean(row.is_original),
    dataSource: row.data_source,
    verificationStatus: row.verification_status,
    active: Boolean(row.active),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const COMPAT_LABELS: Record<CompatibilityStatus, { label: string; description: string; installable: boolean }> = {
  compatible: {
    label: 'Kompatibel',
    description: 'Die Kompatibilität ist durch eine hinterlegte, belastbare Quelle belegt.',
    installable: true,
  },
  demo: {
    label: 'Testkompatibilität',
    description: 'Im Demo-System als passend hinterlegt. Nicht technisch, rechtlich oder für den Straßenverkehr geprüft.',
    installable: true,
  },
  incompatible: {
    label: 'Nicht kompatibel',
    description: 'Für diese Kombination ist keine Freigabe hinterlegt.',
    installable: false,
  },
  unknown: {
    label: 'Kompatibilität unbekannt',
    description: 'Für diese Kombination liegt keine belastbare Kompatibilitätsangabe vor. Sie wird nicht als passend behandelt.',
    installable: false,
  },
};

const VALID_RULE_STATUSES: CompatibilityStatus[] = ['compatible', 'demo', 'incompatible', 'unknown'];

export function getCompatibility(motorcycleId: string, partId: string): CompatibilityResult {
  const rule = dbGet<CompatibilityRuleRow>(
    `SELECT * FROM compatibility_rules WHERE motorcycle_id = ? AND part_id = ?`,
    motorcycleId,
    partId,
  );
  const status: CompatibilityStatus =
    rule && VALID_RULE_STATUSES.includes(rule.status as CompatibilityStatus)
      ? (rule.status as CompatibilityStatus)
      : 'unknown';
  const meta = COMPAT_LABELS[status];
  return {
    status,
    label: meta.label,
    description: meta.description,
    installable: meta.installable,
    source: rule?.source ?? null,
    note: rule?.note ?? null,
  };
}

export function listPartsForMotorcycle(motorcycleId: string, includeInactive = false): Part[] {
  const rows = dbAll<PartRow>(
    `SELECT * FROM parts ${includeInactive ? '' : 'WHERE active = 1'} ORDER BY slot, is_original DESC, name`,
  );
  return rows.map((row) => ({
    ...mapPartRow(row),
    compatibility: getCompatibility(motorcycleId, row.id),
  }));
}

export function listAllParts(): Part[] {
  const rows = dbAll<PartRow>(`SELECT * FROM parts ORDER BY active DESC, slot, is_original DESC, name`);
  return rows.map(mapPartRow);
}

export function listDecorsForMotorcycle(motorcycleId: string): DecorRow[] {
  return dbAll<DecorRow>(`SELECT * FROM decors WHERE motorcycle_id = ? ORDER BY name`, motorcycleId);
}

// Originalteile gelten global je Bauteilplatz. Der Adminbereich stellt sicher, dass aktive
// Originalteile nicht deaktiviert, umgehängt oder ohne einbaubare Regel zum Original werden.
// Für jedes Motorrad mit Kompatibilitätsdaten ist damit der Ausgangszustand gesichert.
export function buildOriginalPartsMap(_motorcycleId: string): Record<string, string | null> {
  const rows = dbAll<{ slot: string; id: string }>(
    `SELECT slot, id FROM parts WHERE is_original = 1 AND active = 1 ORDER BY slot`,
  );
  const originals: Record<string, string | null> = {};
  for (const slot of [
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
  ]) {
    originals[slot] = null;
  }
  for (const row of rows) originals[row.slot] = row.id;
  return originals;
}

/* ------------------------------------------------------------------ */
/* Configuration snapshots                                             */
/* ------------------------------------------------------------------ */

const SLOT_LABELS: Record<string, string> = {
  tires: 'Reifen',
  wheels: 'Felgen',
  brakes: 'Bremsanlage',
  suspension: 'Fahrwerk',
  handlebar: 'Lenker',
  mirrors: 'Spiegel',
  lighting: 'Beleuchtung',
  bodywork: 'Verkleidung & Tank',
  seat: 'Sitzbank',
  exhaust: 'Auspuff',
  fender: 'Kotflügel',
  drivetrain: 'Antrieb',
  engine: 'Motor',
};

const SPEC_QUALITY_LABELS: Record<SpecQuality, string> = {
  unknown: 'Unbekannt',
  manufacturer: 'Herstellerangabe',
  measured: 'Gemessen',
  estimated: 'Berechnete Schätzung',
};

export function normalizePartsMap(input: unknown): Record<string, string | null> {
  const result: Record<string, string | null> = {};
  const source = input && typeof input === 'object' ? (input as Record<string, unknown>) : {};
  for (const slot of Object.keys(SLOT_LABELS)) {
    const value = source[slot];
    result[slot] = typeof value === 'string' && value.length > 0 ? value : null;
  }
  return result;
}

export function buildTechnicalRows(motorcycle: Motorcycle): TechnicalRow[] {
  const quality = motorcycle.specQuality ?? 'unknown';
  const note =
    quality === 'unknown' || motorcycle.specSource === null
      ? 'Keine belastbaren Daten verfügbar.'
      : `Quelle: ${motorcycle.specSource} · ${SPEC_QUALITY_LABELS[quality]}`;
  const defs: Array<{ key: string; label: string; unit: string; value: number | null }> = [
    { key: 'powerKw', label: 'Leistung', unit: 'kW', value: motorcycle.specs.powerKw },
    { key: 'torqueNm', label: 'Drehmoment', unit: 'Nm', value: motorcycle.specs.torqueNm },
    { key: 'weightKg', label: 'Gewicht', unit: 'kg', value: motorcycle.specs.weightKg },
    { key: 'topSpeedKmh', label: 'Höchstgeschwindigkeit', unit: 'km/h', value: motorcycle.specs.topSpeedKmh },
  ];
  const rows: TechnicalRow[] = defs.map((d) => ({
    key: d.key,
    label: d.label,
    unit: d.unit,
    original: d.value,
    current: d.value,
    quality: d.value === null ? 'unknown' : quality,
    note: d.value === null ? 'Keine belastbaren Daten verfügbar.' : note,
  }));
  // Add a configuration reference row that is always factual and verifiable.
  rows.push({
    key: 'configReference',
    label: 'Bezugsbasis',
    unit: '',
    original: null,
    current: null,
    quality: 'unknown',
    note: 'Geänderte Bauteile werden unten separat aufgeführt. Leistungswerte werden nicht aus Bauteilen geschätzt.',
  });
  return rows;
}

export interface SnapshotInput {
  motorcycle: Motorcycle;
  parts: Record<string, string | null>;
  decorId: string | null;
}

export function buildConfigurationSnapshot({ motorcycle, parts, decorId }: SnapshotInput): ConfigurationSnapshot {
  const originals = buildOriginalPartsMap(motorcycle.id);
  const partRows = dbAll<PartRow>(`SELECT * FROM parts`);
  const byId = new Map(partRows.map((p) => [p.id, p]));
  const decors = listDecorsForMotorcycle(motorcycle.id);
  const decor = decorId ? decors.find((d) => d.id === decorId) ?? null : null;

  const changes: ConfigurationChange[] = [];
  for (const slot of Object.keys(SLOT_LABELS)) {
    const originalId = originals[slot] ?? null;
    const currentId = parts[slot] ?? null;
    if (originalId === currentId) continue;
    const originalPart = originalId ? byId.get(originalId) : null;
    const currentPart = currentId ? byId.get(currentId) : null;
    changes.push({
      slot: slot as PartSlot,
      slotLabel: SLOT_LABELS[slot],
      kind: currentId === null ? 'removed' : 'swapped',
      fromPartId: originalId,
      fromPartName: originalPart?.name ?? null,
      toPartId: currentId,
      toPartName: currentPart?.name ?? null,
    });
  }

  const hasAnySpec = Object.values(motorcycle.specs).some((v) => v !== null);
  const dataNotice = hasAnySpec
    ? `Datenstatus der Leistungswerte: ${SPEC_QUALITY_LABELS[motorcycle.specQuality] ?? 'Unbekannt'}. Werte werden nicht aus einzelnen Bauteilen hochgerechnet.`
    : 'Keine belastbaren Leistungsdaten hinterlegt. Es werden keine Schätzwerte für Leistung, Drehmoment, Gewicht oder Höchstgeschwindigkeit erzeugt.';

  return {
    motorcycleId: motorcycle.id,
    motorcycleName: motorcycle.name,
    originalParts: originals,
    parts,
    decorId: decor?.id ?? null,
    decorName: decor?.name ?? null,
    changes,
    changedCount: changes.length,
    technicalRows: buildTechnicalRows(motorcycle),
    dataNotice,
    savedAt: new Date().toISOString(),
  };
}

export interface ConfigurationJoinRow {
  id: string;
  user_id: string;
  motorcycle_id: string;
  name: string;
  notes: string | null;
  parts_json: string;
  decor_id: string | null;
  snapshot_json: string;
  created_at: string;
  updated_at: string;
  motorcycle_slug?: string | null;
  motorcycle_name?: string | null;
  manufacturer_name?: string | null;
}

export function mapConfigurationRow(row: ConfigurationJoinRow): Configuration {
  let parts: Record<string, string | null> = {};
  let snapshot: ConfigurationSnapshot | null = null;
  try {
    parts = normalizePartsMap(JSON.parse(row.parts_json));
  } catch {
    parts = {};
  }
  try {
    snapshot = JSON.parse(row.snapshot_json) as ConfigurationSnapshot;
  } catch {
    snapshot = null;
  }
  if (!snapshot) {
    snapshot = {
      motorcycleId: row.motorcycle_id,
      motorcycleName: row.motorcycle_name ?? '',
      originalParts: {},
      parts,
      decorId: row.decor_id,
      decorName: null,
      changes: [],
      changedCount: 0,
      technicalRows: [],
      dataNotice: 'Keine belastbaren Daten verfügbar.',
      savedAt: row.updated_at,
    };
  }
  return {
    id: row.id,
    name: row.name,
    notes: row.notes,
    motorcycleId: row.motorcycle_id,
    motorcycleSlug: row.motorcycle_slug ?? null,
    motorcycleName: row.motorcycle_name ?? null,
    manufacturerName: row.manufacturer_name ?? null,
    parts,
    decorId: row.decor_id,
    snapshot,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const CONFIGURATION_SELECT = `
  SELECT cfg.*, m.slug AS motorcycle_slug, m.name AS motorcycle_name, mf.name AS manufacturer_name
  FROM configurations cfg
  JOIN motorcycles m ON m.id = cfg.motorcycle_id
  JOIN manufacturers mf ON mf.id = m.manufacturer_id
`;

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

export function computeCoverage(imagePerspectives: string[], totalImages: number): Project['coverage'] {
  const presentSet = new Set(imagePerspectives.filter((p) => PHOTO_PERSPECTIVE_KEYS.includes(p as PerspectiveKey)));
  const requiredKeys = PERSPECTIVES.filter((p) => p.required).map((p) => p.key);
  const present = requiredKeys.filter((k) => presentSet.has(k));
  const missing = requiredKeys.filter((k) => !presentSet.has(k));
  const requiredTotal = requiredKeys.length;
  const requiredPresent = present.length;
  let level: Project['coverage']['level'] = 'none';
  if (totalImages > 0) {
    if (requiredPresent >= requiredTotal) level = 'complete';
    else if (requiredPresent >= 4) level = 'partial';
    else level = 'low';
  }
  const labels: Record<Project['coverage']['level'], { label: string; detail: string }> = {
    none: {
      label: 'Keine Fotos',
      detail: 'Lade Fotos aus den geforderten Perspektiven hoch, um die Grundlage für eine spätere Rekonstruktion zu verbessern.',
    },
    low: {
      label: 'Geringe Abdeckung',
      detail: 'Nur wenige Perspektiven vorhanden. Eine räumliche Rekonstruktion wäre damit nicht belastbar.',
    },
    partial: {
      label: 'Teilweise abgedeckt',
      detail: 'Mehrere Perspektiven vorhanden, aber es fehlen noch Ansichten für eine vollständige Grundlage.',
    },
    complete: {
      label: 'Alle Perspektiven vorhanden',
      detail: 'Alle geforderten Perspektiven sind vorhanden. Das ist eine gute Datenbasis, garantiert aber keine maßstabsgetreue Rekonstruktion.',
    },
  };
  return {
    present,
    missing,
    requiredTotal,
    requiredPresent,
    totalImages,
    level,
    label: labels[level].label,
    detail: labels[level].detail,
  };
}

export function mapProjectRow(row: ProjectRow, images: ProjectImage[]): Project {
  const coverage = computeCoverage(
    images.map((i) => i.perspective),
    images.length,
  );
  return {
    id: row.id,
    userId: row.user_id,
    ownerName: row.owner_name,
    ownerEmail: row.owner_email,
    manufacturer: row.manufacturer,
    model: row.model,
    year: row.year,
    displacementCc: row.displacement_cc,
    bikeType: row.bike_type,
    vin: row.vin,
    notes: row.notes,
    reviewStatus: row.review_status,
    reviewNote: row.review_note,
    images,
    coverage,
    model3d: {
      assignedAssetKey: row.assigned_asset_key,
      hasUpload: Boolean(row.model_stored_name),
      originalName: row.model_original_name,
      size: row.model_size,
    },
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function getProjectImages(projectId: string): ProjectImage[] {
  const rows = dbAll<{
    id: string;
    perspective: string;
    original_name: string;
    mime: string;
    size: number;
    created_at: string;
  }>(`SELECT id, perspective, original_name, mime, size, created_at FROM project_images WHERE project_id = ? ORDER BY created_at, id`, projectId);
  return rows.map((r) => ({
    id: r.id,
    perspective: r.perspective,
    originalName: r.original_name,
    mime: r.mime,
    size: r.size,
    createdAt: r.created_at,
    url: `/api/projects/${projectId}/images/${r.id}`,
  }));
}

export function getProjectById(id: string, opts: { withOwner?: boolean } | boolean = {}): Project | null {
  const withOwner = typeof opts === 'boolean' ? opts : Boolean(opts.withOwner);
  const row = withOwner
    ? dbGet<ProjectRow>(
        `SELECT p.*, u.name AS owner_name, u.email AS owner_email FROM projects p JOIN users u ON u.id = p.user_id WHERE p.id = ?`,
        id,
      )
    : dbGet<ProjectRow>(`SELECT * FROM projects WHERE id = ?`, id);
  if (!row) return null;
  const images = getProjectImages(id);
  return mapProjectRow(row, images);
}

export function getProjectSummary(row: ProjectRow): ProjectSummary {
  const images = dbAll<{ perspective: string }>(`SELECT perspective FROM project_images WHERE project_id = ?`, row.id);
  const coverage = computeCoverage(
    images.map((i) => i.perspective),
    images.length,
  );
  return {
    id: row.id,
    manufacturer: row.manufacturer,
    model: row.model,
    year: row.year,
    displacementCc: row.displacement_cc,
    bikeType: row.bike_type,
    reviewStatus: row.review_status,
    imageCount: images.length,
    coverageLevel: coverage.level,
    coverageLabel: coverage.label,
    hasModelUpload: Boolean(row.model_stored_name),
    updatedAt: row.updated_at,
    createdAt: row.created_at,
    ownerName: row.owner_name,
    ownerEmail: row.owner_email,
  };
}

export function getSlotLabels(): Record<string, string> {
  return { ...SLOT_LABELS };
}

export type { VehicleSpecs };
