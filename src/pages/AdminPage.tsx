import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Bike,
  Box,
  Check,
  ClipboardCheck,
  Info,
  Layers,
  LayoutDashboard,
  Palette,
  Pencil,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Wrench,
} from 'lucide-react';
import {
  ApiError,
  BIKE_TYPES,
  formatDateTime,
  formatPrice,
  KNOWN_VISUAL_KEYS,
  PART_SLOT_KEYS,
  SLOT_DEFINITIONS,
  type AdminStats,
  type Category,
  type CompatibilityRule,
  type CompatibilityStatus,
  type Decor,
  type DecorPattern,
  type Motorcycle,
  type Part,
  type PartSlot,
  type Project,
  type ProjectSummary,
  type ReviewStatus,
  type SpecQuality,
} from '../../shared/types';
import { useToast } from '../context/ToastContext';
import { apiDelete, apiGet, apiPatch, apiPost, apiPut, errorMessage, isAbortError } from '../lib/api';
import { CompatBadge, ErrorBlock, LoadingBlock, Modal, PageHead, ReviewBadge } from '../components/ui';

/* ------------------------------------------------------------------ */
/* Types & constants                                                   */
/* ------------------------------------------------------------------ */

type AdminTab = 'uebersicht' | 'motorcycles' | 'parts' | 'compat' | 'decors' | 'classes' | 'projects' | 'assets';

const ADMIN_TABS: Array<{ key: AdminTab; label: string; short: string; icon: ReactNode }> = [
  { key: 'uebersicht', label: 'Übersicht', short: 'Übersicht', icon: <LayoutDashboard size={16} /> },
  { key: 'motorcycles', label: 'Motorräder', short: 'Motorräder', icon: <Bike size={16} /> },
  { key: 'parts', label: 'Teile', short: 'Teile', icon: <Wrench size={16} /> },
  { key: 'compat', label: 'Kompatibilität', short: 'Kompatibilität', icon: <ShieldCheck size={16} /> },
  { key: 'decors', label: 'Dekore', short: 'Dekore', icon: <Palette size={16} /> },
  { key: 'classes', label: 'Klassen & Hersteller', short: 'Klassen', icon: <Layers size={16} /> },
  { key: 'projects', label: 'Projekte & Prüfung', short: 'Prüfung', icon: <ClipboardCheck size={16} /> },
  { key: 'assets', label: '3D-Assets', short: '3D-Assets', icon: <Box size={16} /> },
];

const SLOT_LABELS: Record<string, string> = Object.fromEntries(SLOT_DEFINITIONS.map((slot) => [slot.key, slot.label]));
const SLOT_ORDER: PartSlot[] = PART_SLOT_KEYS;
const PERSPECTIVE_LABELS: Record<string, string> = {
  front: 'Vorne',
  rear: 'Hinten',
  left: 'Linke Seite',
  right: 'Rechte Seite',
  front_three_quarter: 'Schräg von vorn',
  rear_three_quarter: 'Schräg von hinten',
  detail: 'Detailaufnahme',
  detail_extra: 'Zusatzfoto',
};

const VERIFICATION_LABELS: Record<Part['verificationStatus'], string> = {
  demo: 'Demo / Testteil',
  unverified: 'Nicht verifiziert',
  verified: 'Verifiziert',
};

const DATA_STATUS_LABELS: Record<string, string> = {
  demo: 'Demo',
  unverified: 'Nicht verifiziert',
  verified: 'Verifiziert',
};

const SPEC_QUALITY_LABELS: Record<SpecQuality, string> = {
  unknown: 'Unbekannt',
  manufacturer: 'Herstellerangabe',
  measured: 'Gemessen',
  estimated: 'Berechnete Schätzung',
};

const PATTERN_LABELS: Record<DecorPattern, string> = {
  solid: 'Uni',
  diagonal: 'Diagonale',
  split: 'Zweiteilung',
  stripes: 'Streifen',
};

const COMPAT_STATUS_LABELS: Record<string, string> = {
  compatible: 'Kompatibel (Quelle nötig)',
  demo: 'Testkompatibilität (Demo)',
  incompatible: 'Nicht kompatibel',
  unknown: 'Unbekannt',
};

const REVIEW_STATUS_LABELS: Record<ReviewStatus, string> = {
  draft: 'Entwurf',
  submitted: 'Eingereicht',
  in_review: 'In Prüfung',
  approved: 'Freigegeben',
  rejected: 'Abgelehnt',
};

interface AdminCategory extends Category {
  usageCount: number;
}

interface AdminManufacturer {
  id: string;
  name: string;
  slug: string;
  isTest: boolean;
  usageCount: number;
  createdAt: string;
}

interface AdminDecorRow {
  id: string;
  motorcycle_id: string;
  motorcycle_name: string;
  name: string;
  description: string;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  pattern: DecorPattern;
  status: 'demo' | 'unverified' | 'verified';
  data_source: string;
}

interface AdminData {
  stats: AdminStats;
  categories: AdminCategory[];
  manufacturers: AdminManufacturer[];
  motorcycles: Motorcycle[];
  parts: Part[];
  compat: CompatibilityRule[];
  decors: AdminDecorRow[];
  projects: ProjectSummary[];
  assets: Array<Record<string, unknown>>;
  assetsNote: string;
}

interface ConfirmState {
  eyebrow: string;
  title: string;
  message: ReactNode;
  confirmLabel: string;
  run: () => Promise<void>;
}

type ModalState =
  | { type: 'motorcycle'; item: Motorcycle | null }
  | { type: 'part'; item: Part | null }
  | { type: 'compat'; item: CompatibilityRule | null }
  | { type: 'decor'; item: AdminDecorRow | null }
  | { type: 'category'; item: AdminCategory | null }
  | { type: 'manufacturer'; item: AdminManufacturer | null };

type FieldErrors = Record<string, string>;

function apiFields(error: unknown): FieldErrors {
  return error instanceof ApiError && error.fields ? error.fields : {};
}

function parseNum(raw: string): number | null | 'invalid' {
  const text = raw.trim().replace(',', '.');
  if (!text) return null;
  const value = Number(text);
  return Number.isFinite(value) ? value : 'invalid';
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <span className="field__error">{message}</span>;
}

function FormError({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <div className="form-error" role="alert">
      <ShieldAlert size={16} />
      <span>{message}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Confirm dialog                                                      */
/* ------------------------------------------------------------------ */

function ConfirmDialog({ state, onClose }: { state: ConfirmState; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirm = async () => {
    setBusy(true);
    setError(null);
    try {
      await state.run();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      onClose={() => {
        if (!busy) onClose();
      }}
      eyebrow={state.eyebrow}
      title={state.title}
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>
            Abbrechen
          </button>
          <button type="button" className={`btn btn--danger-solid ${busy ? 'is-loading' : ''}`} onClick={confirm} disabled={busy}>
            {busy ? 'Wird ausgeführt …' : state.confirmLabel}
          </button>
        </>
      }
    >
      <FormError message={error} />
      <div className="confirm-text">{state.message}</div>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Category form                                                       */
/* ------------------------------------------------------------------ */

function CategoryFormModal({
  item,
  onClose,
  onSaved,
}: {
  item: AdminCategory | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [slug, setSlug] = useState(item?.slug ?? '');
  const [label, setLabel] = useState(item?.label ?? '');
  const [shortLabel, setShortLabel] = useState(item?.shortLabel ?? '');
  const [displacementCc, setDisplacementCc] = useState(item ? String(item.displacementCc) : '');
  const [sortOrder, setSortOrder] = useState(item ? String(item.sortOrder) : '');
  const [description, setDescription] = useState(item?.description ?? '');
  const [active, setActive] = useState(item?.active ?? true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<FieldErrors>({});

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setFields({});
    const local: FieldErrors = {};
    if (label.trim().length < 2) local.label = 'Bezeichnung angeben (mindestens 2 Zeichen).';
    if (shortLabel.trim().length < 2) local.shortLabel = 'Kurzname angeben (mindestens 2 Zeichen).';
    const cc = parseNum(displacementCc);
    if (cc === null || cc === 'invalid' || !Number.isInteger(cc) || cc < 1 || cc > 3000) {
      local.displacementCc = 'Hubraum als ganze Zahl zwischen 1 und 3000 angeben.';
    }
    const order = parseNum(sortOrder);
    if (order === 'invalid' || (order !== null && (!Number.isInteger(order) || order < 0 || order > 9999))) {
      local.sortOrder = 'Sortierung als ganze Zahl zwischen 0 und 9999 angeben.';
    }
    if (Object.keys(local).length > 0) {
      setFields(local);
      setError('Bitte prüfe die markierten Eingaben.');
      return;
    }
    const payload = {
      slug: slug.trim() || null,
      label: label.trim(),
      shortLabel: shortLabel.trim(),
      displacementCc: cc as number,
      sortOrder: order === null ? undefined : (order as number),
      description: description.trim(),
      active,
    };
    setBusy(true);
    try {
      if (item) await apiPut(`/api/admin/categories/${encodeURIComponent(item.slug)}`, payload);
      else await apiPost('/api/admin/categories', payload);
      onSaved(item ? 'Klasse aktualisiert.' : 'Klasse angelegt.');
    } catch (err) {
      setError(errorMessage(err));
      setFields(apiFields(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      onClose={() => {
        if (!busy) onClose();
      }}
      eyebrow="Klassen"
      title={item ? 'Hubraumklasse bearbeiten' : 'Neue Hubraumklasse'}
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>
            Abbrechen
          </button>
          <button type="submit" form="admin-category-form" className={`btn btn--primary ${busy ? 'is-loading' : ''}`} disabled={busy}>
            {busy ? 'Speichert …' : 'Klasse speichern'}
          </button>
        </>
      }
    >
      <form id="admin-category-form" className="stack" onSubmit={submit} noValidate>
        <FormError message={error} />
        <div className="form-grid">
          <div className="field">
            <label className="field__label" htmlFor="cat-label">
              Bezeichnung <em>*</em>
            </label>
            <input id="cat-label" className={`input ${fields.label ? 'has-error' : ''}`} value={label} onChange={(e) => setLabel(e.target.value)} placeholder="z. B. 400 cm³" maxLength={40} />
            <FieldError message={fields.label} />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="cat-short">
              Kurzname <em>*</em>
            </label>
            <input id="cat-short" className={`input ${fields.shortLabel ? 'has-error' : ''}`} value={shortLabel} onChange={(e) => setShortLabel(e.target.value)} placeholder="z. B. 400cc" maxLength={20} />
            <FieldError message={fields.shortLabel} />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="cat-cc">
              Hubraum in cm³ <em>*</em>
            </label>
            <input id="cat-cc" className={`input ${fields.displacementCc ? 'has-error' : ''}`} type="number" min={1} max={3000} value={displacementCc} onChange={(e) => setDisplacementCc(e.target.value)} />
            <FieldError message={fields.displacementCc} />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="cat-sort">
              Sortierung <small>optional</small>
            </label>
            <input id="cat-sort" className={`input ${fields.sortOrder ? 'has-error' : ''}`} type="number" min={0} max={9999} value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} placeholder="z. B. 400" />
            <FieldError message={fields.sortOrder} />
          </div>
          <div className="field span-all">
            <label className="field__label" htmlFor="cat-slug">
              Slug <small>{item ? 'ändert die URL der Klasse' : 'optional – wird sonst automatisch erzeugt'}</small>
            </label>
            <input id="cat-slug" className={`input ${fields.slug ? 'has-error' : ''}`} value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="z. B. 400" maxLength={30} />
            <FieldError message={fields.slug} />
          </div>
          <div className="field span-all">
            <label className="field__label" htmlFor="cat-desc">
              Beschreibung <small>optional</small>
            </label>
            <textarea id="cat-desc" className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} maxLength={400} />
          </div>
        </div>
        <label className="checkbox">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
          <span>Aktiv – erscheint im Katalog und in der Navigation</span>
        </label>
        {item && item.usageCount > 0 && (
          <p className="field__hint">
            <Info size={13} /> Diese Klasse wird von {item.usageCount} Motorrad/Motorrädern verwendet. Ein Löschen ist deshalb blockiert.
          </p>
        )}
      </form>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Manufacturer form                                                   */
/* ------------------------------------------------------------------ */

function ManufacturerFormModal({
  item,
  onClose,
  onSaved,
}: {
  item: AdminManufacturer | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [name, setName] = useState(item?.name ?? '');
  const [isTest, setIsTest] = useState(item?.isTest ?? false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<FieldErrors>({});

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setFields({});
    if (name.trim().length < 2) {
      setFields({ name: 'Herstellername angeben (mindestens 2 Zeichen).' });
      setError('Bitte prüfe die markierten Eingaben.');
      return;
    }
    setBusy(true);
    try {
      const payload = { name: name.trim(), isTest };
      if (item) await apiPut(`/api/admin/manufacturers/${item.id}`, payload);
      else await apiPost('/api/admin/manufacturers', payload);
      onSaved(item ? 'Hersteller aktualisiert.' : 'Hersteller angelegt.');
    } catch (err) {
      setError(errorMessage(err));
      setFields(apiFields(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      onClose={() => {
        if (!busy) onClose();
      }}
      eyebrow="Hersteller"
      title={item ? 'Hersteller bearbeiten' : 'Neuer Hersteller'}
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>
            Abbrechen
          </button>
          <button type="submit" form="admin-manufacturer-form" className={`btn btn--primary ${busy ? 'is-loading' : ''}`} disabled={busy}>
            {busy ? 'Speichert …' : 'Hersteller speichern'}
          </button>
        </>
      }
    >
      <form id="admin-manufacturer-form" className="stack" onSubmit={submit} noValidate>
        <FormError message={error} />
        <div className="field">
          <label className="field__label" htmlFor="mfr-name">
            Name <em>*</em>
          </label>
          <input id="mfr-name" className={`input ${fields.name ? 'has-error' : ''}`} value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="z. B. Honda" />
          <FieldError message={fields.name} />
          <span className="field__hint">Der Slug wird automatisch aus dem Namen erzeugt. Umbenennen ändert ihn bei Bedarf mit.</span>
        </div>
        <label className="checkbox">
          <input type="checkbox" checked={isTest} onChange={(e) => setIsTest(e.target.checked)} />
          <span>Testhersteller (nur für Demo- und Testdaten)</span>
        </label>
      </form>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Motorcycle form                                                     */
/* ------------------------------------------------------------------ */

interface MotoForm {
  name: string;
  slug: string;
  manufacturerId: string;
  model: string;
  categorySlug: string;
  bikeType: string;
  yearFrom: string;
  yearTo: string;
  description: string;
  imageUrl: string;
  powerKw: string;
  torqueNm: string;
  weightKg: string;
  topSpeedKmh: string;
  specSource: string;
  specQuality: SpecQuality;
  status: 'published' | 'draft';
  featured: boolean;
  isDemo: boolean;
  dataStatus: 'demo' | 'unverified' | 'verified';
  dataSource: string;
  model3dKey: string;
  configuratorNote: string;
}

function motoDefaults(item: Motorcycle | null, manufacturers: AdminManufacturer[]): MotoForm {
  const num = (value: number | null | undefined) => (value === null || value === undefined ? '' : String(value));
  return {
    name: item?.name ?? '',
    slug: item?.slug ?? '',
    manufacturerId: item?.manufacturerId ?? manufacturers[0]?.id ?? '',
    model: item?.model ?? '',
    categorySlug: item?.categorySlug ?? '',
    bikeType: item?.bikeType ?? 'Naked',
    yearFrom: num(item?.yearFrom),
    yearTo: num(item?.yearTo),
    description: item?.description ?? '',
    imageUrl: item?.imageUrl ?? '',
    powerKw: num(item?.specs.powerKw),
    torqueNm: num(item?.specs.torqueNm),
    weightKg: num(item?.specs.weightKg),
    topSpeedKmh: num(item?.specs.topSpeedKmh),
    specSource: item?.specSource ?? '',
    specQuality: item?.specQuality ?? 'unknown',
    status: item?.status ?? 'published',
    featured: item?.featured ?? false,
    isDemo: item?.isDemo ?? false,
    dataStatus: item?.dataStatus ?? 'unverified',
    dataSource: item?.dataSource ?? 'Admin-Eingabe (nicht verifiziert)',
    model3dKey: item?.model3dKey ?? 'test_carrier',
    configuratorNote: item?.configuratorNote ?? '',
  };
}

function MotorcycleFormModal({
  item,
  manufacturers,
  categories,
  assets,
  onClose,
  onSaved,
}: {
  item: Motorcycle | null;
  manufacturers: AdminManufacturer[];
  categories: AdminCategory[];
  assets: Array<Record<string, unknown>>;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [form, setForm] = useState<MotoForm>(() => motoDefaults(item, manufacturers));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<FieldErrors>({});
  const [activeSection, setActiveSection] = useState<'base' | 'tech' | 'publish'>('base');

  const update = <K extends keyof MotoForm>(key: K, value: MotoForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const assetKeys = assets.map((asset) => String(asset.key ?? '')).filter(Boolean);
  const assetOptions = Array.from(new Set([...assetKeys, form.model3dKey].filter(Boolean)));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setFields({});
    setActiveSection('base');
    const local: FieldErrors = {};
    if (form.name.trim().length < 2) local.name = 'Name angeben (mindestens 2 Zeichen).';
    if (!form.manufacturerId) local.manufacturerId = 'Hersteller auswählen.';
    if (form.model.trim().length < 1) local.model = 'Modell angeben.';
    const yearFrom = parseNum(form.yearFrom);
    const yearTo = parseNum(form.yearTo);
    if (yearFrom === 'invalid' || (yearFrom !== null && (!Number.isInteger(yearFrom) || yearFrom < 1900 || yearFrom > 2100))) {
      local.yearFrom = 'Baujahr von als ganze Zahl zwischen 1900 und 2100 angeben.';
    }
    if (yearTo === 'invalid' || (yearTo !== null && (!Number.isInteger(yearTo) || yearTo < 1900 || yearTo > 2100))) {
      local.yearTo = 'Baujahr bis als ganze Zahl zwischen 1900 und 2100 angeben.';
    }
    if (typeof yearFrom === 'number' && typeof yearTo === 'number' && yearTo < yearFrom) {
      local.yearTo = 'Baujahr bis muss größer oder gleich Baujahr von sein.';
    }
    const specKeys: Array<[keyof MotoForm, string, string]> = [
      ['powerKw', 'Leistung (kW)', 'powerKw'],
      ['torqueNm', 'Drehmoment (Nm)', 'torqueNm'],
      ['weightKg', 'Gewicht (kg)', 'weightKg'],
      ['topSpeedKmh', 'Höchstgeschwindigkeit (km/h)', 'topSpeedKmh'],
    ];
    const specs: Record<string, number | null> = {};
    let hasInvalidSpec = false;
    for (const [formKey, labelText, payloadKey] of specKeys) {
      const parsed = parseNum(String(form[formKey]));
      if (parsed === 'invalid' || (parsed !== null && parsed < 0)) {
        local[formKey] = `${labelText}: gültige, nicht negative Zahl angeben.`;
        hasInvalidSpec = true;
      } else {
        specs[payloadKey] = parsed;
      }
    }
    const hasAnySpec = Object.values(specs).some((value) => value !== null);
    if (hasAnySpec && !form.specSource.trim()) {
      local.specSource = 'Für technische Werte ist eine Quelle erforderlich.';
      setActiveSection('tech');
    }
    if (hasAnySpec && form.specQuality === 'unknown') {
      local.specQuality = 'Datenqualität für technische Werte angeben.';
      setActiveSection('tech');
    }
    if (hasInvalidSpec) setActiveSection('tech');
    if (Object.keys(local).length > 0) {
      setFields(local);
      setError('Bitte prüfe die markierten Eingaben.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || null,
      manufacturerId: form.manufacturerId,
      model: form.model.trim(),
      categorySlug: form.categorySlug || null,
      yearFrom: yearFrom === 'invalid' ? null : yearFrom,
      yearTo: yearTo === 'invalid' ? null : yearTo,
      bikeType: form.bikeType.trim(),
      description: form.description.trim() || null,
      imageUrl: form.imageUrl.trim() || null,
      specs: {
        powerKw: specs.powerKw ?? null,
        torqueNm: specs.torqueNm ?? null,
        weightKg: specs.weightKg ?? null,
        topSpeedKmh: specs.topSpeedKmh ?? null,
      },
      specSource: form.specSource.trim() || null,
      specQuality: form.specQuality,
      status: form.status,
      featured: form.featured,
      isDemo: form.isDemo,
      dataStatus: form.dataStatus,
      dataSource: form.dataSource.trim() || 'Admin-Eingabe (nicht verifiziert)',
      model3dKey: form.model3dKey,
      configuratorNote: form.configuratorNote.trim() || null,
    };

    setBusy(true);
    try {
      if (item) await apiPut(`/api/admin/motorcycles/${item.id}`, payload);
      else await apiPost('/api/admin/motorcycles', payload);
      onSaved(item ? 'Motorrad aktualisiert.' : 'Motorrad angelegt und veröffentlicht.');
    } catch (err) {
      const errorFields = apiFields(err);
      setFields(errorFields);
      setError(errorMessage(err));
      if (errorFields.specSource || errorFields.specQuality) setActiveSection('tech');
      else if (errorFields.imageUrl || errorFields.status) setActiveSection('publish');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      size="xwide"
      onClose={() => {
        if (!busy) onClose();
      }}
      eyebrow="Motorräder"
      title={item ? `${item.name} bearbeiten` : 'Neues Motorrad'}
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>
            Abbrechen
          </button>
          <button type="submit" form="admin-motorcycle-form" className={`btn btn--primary ${busy ? 'is-loading' : ''}`} disabled={busy}>
            {busy ? 'Speichert …' : item ? 'Änderungen speichern' : 'Motorrad anlegen'}
          </button>
        </>
      }
    >
      <form id="admin-motorcycle-form" className="stack admin-form" onSubmit={submit} noValidate>
        <FormError message={error} />

        <div className="admin-form-tabs" role="tablist" aria-label="Formularbereiche">
          <button type="button" role="tab" aria-selected={activeSection === 'base'} className={`admin-form-tab ${activeSection === 'base' ? 'is-active' : ''}`} onClick={() => setActiveSection('base')}>
            Stammdaten
          </button>
          <button type="button" role="tab" aria-selected={activeSection === 'tech'} className={`admin-form-tab ${activeSection === 'tech' ? 'is-active' : ''}`} onClick={() => setActiveSection('tech')}>
            Technik &amp; Datenqualität
          </button>
          <button type="button" role="tab" aria-selected={activeSection === 'publish'} className={`admin-form-tab ${activeSection === 'publish' ? 'is-active' : ''}`} onClick={() => setActiveSection('publish')}>
            Bild, 3D &amp; Status
          </button>
        </div>

        {activeSection === 'base' && (
          <div className="form-grid">
            {manufacturers.length === 0 && (
              <div className="form-error span-all">
                Es ist kein Hersteller angelegt. Lege zuerst unter „Klassen &amp; Hersteller“ einen Hersteller an.
              </div>
            )}
            <div className="field">
              <label className="field__label" htmlFor="mc-name">
                Anzeigename <em>*</em>
              </label>
              <input id="mc-name" className={`input ${fields.name ? 'has-error' : ''}`} value={form.name} onChange={(e) => update('name', e.target.value)} maxLength={120} placeholder="z. B. Yamaha MT-125" />
              <FieldError message={fields.name} />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="mc-slug">
                Slug <small>optional – URL-Kürzel</small>
              </label>
              <input id="mc-slug" className={`input ${fields.slug ? 'has-error' : ''}`} value={form.slug} onChange={(e) => update('slug', e.target.value)} maxLength={100} placeholder="wird aus dem Namen erzeugt" />
              <FieldError message={fields.slug} />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="mc-manufacturer">
                Hersteller <em>*</em>
              </label>
              <select id="mc-manufacturer" className={`select ${fields.manufacturerId ? 'has-error' : ''}`} value={form.manufacturerId} onChange={(e) => update('manufacturerId', e.target.value)}>
                <option value="">Hersteller wählen …</option>
                {manufacturers.map((manufacturer) => (
                  <option key={manufacturer.id} value={manufacturer.id}>
                    {manufacturer.name}
                  </option>
                ))}
              </select>
              <FieldError message={fields.manufacturerId} />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="mc-model">
                Modellbezeichnung <em>*</em>
              </label>
              <input id="mc-model" className={`input ${fields.model ? 'has-error' : ''}`} value={form.model} onChange={(e) => update('model', e.target.value)} maxLength={80} placeholder="z. B. MT-125" />
              <FieldError message={fields.model} />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="mc-category">
                Hubraumklasse
              </label>
              <select id="mc-category" className={`select ${fields.categorySlug ? 'has-error' : ''}`} value={form.categorySlug} onChange={(e) => update('categorySlug', e.target.value)}>
                <option value="">Keine Klasse</option>
                {categories.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.label} {category.active ? '' : '(inaktiv)'}
                  </option>
                ))}
              </select>
              <FieldError message={fields.categorySlug} />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="mc-type">
                Fahrzeugtyp <em>*</em>
              </label>
              <input id="mc-type" className={`input ${fields.bikeType ? 'has-error' : ''}`} list="mc-bike-types" value={form.bikeType} onChange={(e) => update('bikeType', e.target.value)} maxLength={40} />
              <datalist id="mc-bike-types">
                {BIKE_TYPES.map((type) => (
                  <option key={type} value={type} />
                ))}
              </datalist>
              <FieldError message={fields.bikeType} />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="mc-year-from">
                Baujahr von <small>optional</small>
              </label>
              <input id="mc-year-from" className={`input ${fields.yearFrom ? 'has-error' : ''}`} type="number" min={1900} max={2100} value={form.yearFrom} onChange={(e) => update('yearFrom', e.target.value)} placeholder="z. B. 2019" />
              <FieldError message={fields.yearFrom} />
            </div>
            <div className="field">
              <label className="field__label" htmlFor="mc-year-to">
                Baujahr bis <small>optional</small>
              </label>
              <input id="mc-year-to" className={`input ${fields.yearTo ? 'has-error' : ''}`} type="number" min={1900} max={2100} value={form.yearTo} onChange={(e) => update('yearTo', e.target.value)} placeholder="z. B. 2025" />
              <FieldError message={fields.yearTo} />
            </div>
            <div className="field span-all">
              <label className="field__label" htmlFor="mc-desc">
                Beschreibung <small>optional</small>
              </label>
              <textarea id="mc-desc" className="textarea" rows={3} value={form.description} onChange={(e) => update('description', e.target.value)} maxLength={2000} placeholder="Kurzbeschreibung des Modells. Keine unbelegten Leistungsangaben." />
            </div>
          </div>
        )}

        {activeSection === 'tech' && (
          <div className="stack">
            <div className="form-info">
              <Info size={16} />
              <span>
                Trage technische Werte nur mit belastbarer Quelle ein. Sobald ein Wert gefüllt ist, müssen Quelle und Datenqualität angegeben
                werden. Leere Felder bleiben „nicht hinterlegt“.
              </span>
            </div>
            <div className="form-grid form-grid--3">
              <div className="field">
                <label className="field__label" htmlFor="mc-power">
                  Leistung (kW)
                </label>
                <input id="mc-power" className={`input ${fields.powerKw ? 'has-error' : ''}`} type="number" step="any" min={0} value={form.powerKw} onChange={(e) => update('powerKw', e.target.value)} />
                <FieldError message={fields.powerKw} />
              </div>
              <div className="field">
                <label className="field__label" htmlFor="mc-torque">
                  Drehmoment (Nm)
                </label>
                <input id="mc-torque" className={`input ${fields.torqueNm ? 'has-error' : ''}`} type="number" step="any" min={0} value={form.torqueNm} onChange={(e) => update('torqueNm', e.target.value)} />
                <FieldError message={fields.torqueNm} />
              </div>
              <div className="field">
                <label className="field__label" htmlFor="mc-weight">
                  Gewicht (kg)
                </label>
                <input id="mc-weight" className={`input ${fields.weightKg ? 'has-error' : ''}`} type="number" step="any" min={0} value={form.weightKg} onChange={(e) => update('weightKg', e.target.value)} />
                <FieldError message={fields.weightKg} />
              </div>
              <div className="field">
                <label className="field__label" htmlFor="mc-top">
                  Höchstgeschwindigkeit (km/h)
                </label>
                <input id="mc-top" className={`input ${fields.topSpeedKmh ? 'has-error' : ''}`} type="number" step="any" min={0} value={form.topSpeedKmh} onChange={(e) => update('topSpeedKmh', e.target.value)} />
                <FieldError message={fields.topSpeedKmh} />
              </div>
              <div className="field">
                <label className="field__label" htmlFor="mc-spec-quality">
                  Datenqualität
                </label>
                <select id="mc-spec-quality" className={`select ${fields.specQuality ? 'has-error' : ''}`} value={form.specQuality} onChange={(e) => update('specQuality', e.target.value as SpecQuality)}>
                  {(Object.keys(SPEC_QUALITY_LABELS) as SpecQuality[]).map((quality) => (
                    <option key={quality} value={quality}>
                      {SPEC_QUALITY_LABELS[quality]}
                    </option>
                  ))}
                </select>
                <FieldError message={fields.specQuality} />
              </div>
              <div className="field">
                <label className="field__label" htmlFor="mc-spec-source">
                  Quelle der technischen Werte
                </label>
                <input id="mc-spec-source" className={`input ${fields.specSource ? 'has-error' : ''}`} value={form.specSource} onChange={(e) => update('specSource', e.target.value)} maxLength={200} placeholder="z. B. Herstellerprospekt 2024, Seite 12" />
                <FieldError message={fields.specSource} />
              </div>
            </div>
            {item && (
              <p className="field__hint">
                Hinweis: Leistungswerte werden niemals aus Bauteilen hochgerechnet. Sie werden hier nur als belegte Modellangabe gepflegt.
              </p>
            )}
          </div>
        )}

        {activeSection === 'publish' && (
          <div className="stack">
            <div className="form-grid">
              <div className="field span-all">
                <label className="field__label" htmlFor="mc-image">
                  Bild-URL <small>optional – http(s):// oder /pfad</small>
                </label>
                <input id="mc-image" className={`input ${fields.imageUrl ? 'has-error' : ''}`} value={form.imageUrl} onChange={(e) => update('imageUrl', e.target.value)} maxLength={800} placeholder="Leer lassen für den technischen Bildplatzhalter" />
                <FieldError message={fields.imageUrl} />
              </div>
              <div className="field">
                <label className="field__label" htmlFor="mc-asset">
                  3D-Asset
                </label>
                <select id="mc-asset" className={`select ${fields.model3dKey ? 'has-error' : ''}`} value={form.model3dKey} onChange={(e) => update('model3dKey', e.target.value)}>
                  {assetOptions.map((key) => (
                    <option key={key} value={key}>
                      {key}
                    </option>
                  ))}
                </select>
                <FieldError message={fields.model3dKey} />
                <span className="field__hint">Aktuell ist nur der prozedurale Testträger aktiv. Modellspezifische GLB-Katalogmodelle folgen.</span>
              </div>
              <div className="field">
                <label className="field__label" htmlFor="mc-status">
                  Veröffentlichungsstatus
                </label>
                <select id="mc-status" className="select" value={form.status} onChange={(e) => update('status', e.target.value as MotoForm['status'])}>
                  <option value="published">Veröffentlicht</option>
                  <option value="draft">Entwurf (nur im Admin sichtbar)</option>
                </select>
              </div>
              <div className="field">
                <label className="field__label" htmlFor="mc-data-status">
                  Datenstatus
                </label>
                <select id="mc-data-status" className="select" value={form.dataStatus} onChange={(e) => update('dataStatus', e.target.value as MotoForm['dataStatus'])}>
                  <option value="demo">Demo</option>
                  <option value="unverified">Nicht verifiziert</option>
                  <option value="verified">Verifiziert</option>
                </select>
              </div>
              <div className="field">
                <label className="field__label" htmlFor="mc-data-source">
                  Datenquelle
                </label>
                <input id="mc-data-source" className="input" value={form.dataSource} onChange={(e) => update('dataSource', e.target.value)} maxLength={200} />
              </div>
              <div className="field span-all">
                <label className="field__label" htmlFor="mc-config-note">
                  Hinweis im Konfigurator <small>optional</small>
                </label>
                <textarea id="mc-config-note" className="textarea" rows={2} value={form.configuratorNote} onChange={(e) => update('configuratorNote', e.target.value)} maxLength={600} placeholder="z. B. Besonderheiten dieses Modells im Konfigurator" />
              </div>
            </div>
            <div className="admin-checks">
              <label className="checkbox">
                <input type="checkbox" checked={form.featured} onChange={(e) => update('featured', e.target.checked)} />
                <span>Hervorgehoben auf der Startseite (maximal 3 werden dort angezeigt)</span>
              </label>
              <label className="checkbox">
                <input type="checkbox" checked={form.isDemo} onChange={(e) => update('isDemo', e.target.checked)} />
                <span>Demo-/Testfahrzeug – wird als Testträger gekennzeichnet und ist nicht als reales Modell zu verstehen</span>
              </label>
            </div>
            <div className="form-info">
              <Info size={16} />
              <span>
                Kompatibilitätsregeln werden separat im Reiter „Kompatibilität“ gepflegt. Ohne Regeln bleibt jedes Teil für dieses Modell
                „unbekannt“ und gesperrt – Speichern von Konfigurationen ist dann nicht möglich.
              </span>
            </div>
          </div>
        )}
      </form>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Part form                                                           */
/* ------------------------------------------------------------------ */

interface PartFormState {
  name: string;
  manufacturer: string;
  slot: PartSlot;
  visualKey: string;
  description: string;
  technicalNotes: string;
  price: string;
  isOriginal: boolean;
  verificationStatus: Part['verificationStatus'];
  dataSource: string;
  active: boolean;
  imageUrl: string;
}

function PartFormModal({
  item,
  onClose,
  onSaved,
}: {
  item: Part | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [form, setForm] = useState<PartFormState>(() => ({
    name: item?.name ?? '',
    manufacturer: item?.manufacturer ?? '',
    slot: item?.slot ?? 'exhaust',
    visualKey: item?.visualKey ?? KNOWN_VISUAL_KEYS.exhaust[0],
    description: item?.description ?? '',
    technicalNotes: item?.technicalNotes ?? '',
    price: item?.priceCents !== null && item?.priceCents !== undefined ? (item.priceCents / 100).toFixed(2) : '',
    isOriginal: item?.isOriginal ?? false,
    verificationStatus: item?.verificationStatus ?? 'unverified',
    dataSource: item?.dataSource ?? 'Admin-Eingabe (nicht verifiziert)',
    active: item?.active ?? true,
    imageUrl: item?.imageUrl ?? '',
  }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<FieldErrors>({});

  const update = <K extends keyof PartFormState>(key: K, value: PartFormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const visualOptions = KNOWN_VISUAL_KEYS[form.slot] ?? [];

  const changeSlot = (slot: PartSlot) => {
    const allowed = KNOWN_VISUAL_KEYS[slot] ?? [];
    setForm((current) => ({
      ...current,
      slot,
      visualKey: allowed.includes(current.visualKey) ? current.visualKey : allowed[0] ?? '',
    }));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setFields({});
    const local: FieldErrors = {};
    if (form.name.trim().length < 2) local.name = 'Name angeben (mindestens 2 Zeichen).';
    if (form.manufacturer.trim().length < 2) local.manufacturer = 'Teilehersteller angeben.';
    if (!visualOptions.includes(form.visualKey)) local.visualKey = '3D-Darstellung für diese Kategorie wählen.';
    const priceValue = parseNum(form.price);
    if (priceValue === 'invalid' || (priceValue !== null && priceValue < 0)) {
      local.priceCents = 'Preis als nicht negative Zahl in Euro angeben (optional).';
    }
    if (Object.keys(local).length > 0) {
      setFields(local);
      setError('Bitte prüfe die markierten Eingaben.');
      return;
    }
    const payload = {
      name: form.name.trim(),
      manufacturer: form.manufacturer.trim(),
      slot: form.slot,
      description: form.description.trim(),
      technicalNotes: form.technicalNotes.trim() || null,
      priceCents: priceValue === null ? null : Math.round((priceValue as number) * 100),
      currency: 'EUR',
      imageUrl: form.imageUrl.trim() || null,
      visualKey: form.visualKey,
      isOriginal: form.isOriginal,
      dataSource: form.dataSource.trim() || 'Admin-Eingabe (nicht verifiziert)',
      verificationStatus: form.verificationStatus,
      active: form.active,
    };
    setBusy(true);
    try {
      if (item) await apiPut(`/api/admin/parts/${item.id}`, payload);
      else await apiPost('/api/admin/parts', payload);
      onSaved(item ? 'Teil aktualisiert.' : 'Teil angelegt.');
    } catch (err) {
      setError(errorMessage(err));
      setFields(apiFields(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      size="wide"
      onClose={() => {
        if (!busy) onClose();
      }}
      eyebrow="Teilebibliothek"
      title={item ? `${item.name} bearbeiten` : 'Neues Teil'}
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>
            Abbrechen
          </button>
          <button type="submit" form="admin-part-form" className={`btn btn--primary ${busy ? 'is-loading' : ''}`} disabled={busy}>
            {busy ? 'Speichert …' : 'Teil speichern'}
          </button>
        </>
      }
    >
      <form id="admin-part-form" className="stack" onSubmit={submit} noValidate>
        <FormError message={error} />
        <div className="form-grid">
          <div className="field">
            <label className="field__label" htmlFor="part-name">
              Name <em>*</em>
            </label>
            <input id="part-name" className={`input ${fields.name ? 'has-error' : ''}`} value={form.name} onChange={(e) => update('name', e.target.value)} maxLength={120} placeholder="z. B. Testauspuff kurz" />
            <FieldError message={fields.name} />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="part-manufacturer">
              Teilehersteller <em>*</em>
            </label>
            <input id="part-manufacturer" className={`input ${fields.manufacturer ? 'has-error' : ''}`} value={form.manufacturer} onChange={(e) => update('manufacturer', e.target.value)} maxLength={80} placeholder="z. B. JO-FE Testlabor" />
            <FieldError message={fields.manufacturer} />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="part-slot">
              Kategorie <em>*</em>
            </label>
            <select id="part-slot" className="select" value={form.slot} onChange={(e) => changeSlot(e.target.value as PartSlot)}>
              {PART_SLOT_KEYS.map((slot) => (
                <option key={slot} value={slot}>
                  {SLOT_LABELS[slot] ?? slot}
                </option>
              ))}
            </select>
            <span className="field__hint">Die Kategorie bestimmt den Einbauplatz und die möglichen 3D-Darstellungen.</span>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="part-visual">
              3D-Darstellung <em>*</em>
            </label>
            <select id="part-visual" className={`select ${fields.visualKey ? 'has-error' : ''}`} value={form.visualKey} onChange={(e) => update('visualKey', e.target.value)}>
              {visualOptions.map((key) => (
                <option key={key} value={key}>
                  {key}
                </option>
              ))}
            </select>
            <FieldError message={fields.visualKey} />
          </div>
          <div className="field span-all">
            <label className="field__label" htmlFor="part-desc">
              Beschreibung
            </label>
            <textarea id="part-desc" className="textarea" rows={2} value={form.description} onChange={(e) => update('description', e.target.value)} maxLength={1200} />
          </div>
          <div className="field span-all">
            <label className="field__label" htmlFor="part-tech">
              Technische Notizen <small>optional</small>
            </label>
            <textarea id="part-tech" className="textarea" rows={2} value={form.technicalNotes} onChange={(e) => update('technicalNotes', e.target.value)} maxLength={800} placeholder="Nur belegte Angaben. Keine erfundenen Leistungs- oder Freigabewerte." />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="part-price">
              Preis in EUR <small>optional</small>
            </label>
            <input id="part-price" className={`input ${fields.priceCents ? 'has-error' : ''}`} type="number" step="0.01" min={0} value={form.price} onChange={(e) => update('price', e.target.value)} placeholder="Leer = Preis nicht hinterlegt" />
            <FieldError message={fields.priceCents} />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="part-verification">
              Datenprüfung
            </label>
            <select id="part-verification" className="select" value={form.verificationStatus} onChange={(e) => update('verificationStatus', e.target.value as PartFormState['verificationStatus'])}>
              <option value="demo">Demo / Testteil</option>
              <option value="unverified">Nicht verifiziert</option>
              <option value="verified">Verifiziert (Quelle nötig)</option>
            </select>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="part-source">
              Datenquelle
            </label>
            <input id="part-source" className={`input ${fields.dataSource ? 'has-error' : ''}`} value={form.dataSource} onChange={(e) => update('dataSource', e.target.value)} maxLength={200} />
            <FieldError message={fields.dataSource} />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="part-image">
              Produktbild-URL <small>optional</small>
            </label>
            <input id="part-image" className={`input ${fields.imageUrl ? 'has-error' : ''}`} value={form.imageUrl} onChange={(e) => update('imageUrl', e.target.value)} maxLength={800} placeholder="http(s):// oder /pfad" />
            <FieldError message={fields.imageUrl} />
          </div>
        </div>
        <div className="admin-checks">
          <label className="checkbox">
            <input type="checkbox" checked={form.isOriginal} onChange={(e) => update('isOriginal', e.target.checked)} />
            <span>Originalbauteil – löst das bisherige Original in dieser Kategorie ab (Ausgangszustand des Testträgers)</span>
          </label>
          <label className="checkbox">
            <input type="checkbox" checked={form.active} onChange={(e) => update('active', e.target.checked)} />
            <span>Aktiv – erscheint in Bibliothek und Konfigurator</span>
          </label>
        </div>
      </form>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Compatibility form                                                  */
/* ------------------------------------------------------------------ */

function CompatFormModal({
  item,
  motorcycles,
  parts,
  onClose,
  onSaved,
}: {
  item: CompatibilityRule | null;
  motorcycles: Motorcycle[];
  parts: Part[];
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const sortedParts = [...parts].sort(
    (a, b) => SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot) || a.name.localeCompare(b.name, 'de'),
  );
  const [motorcycleId, setMotorcycleId] = useState(item?.motorcycleId ?? motorcycles[0]?.id ?? '');
  const [partId, setPartId] = useState(item?.partId ?? sortedParts[0]?.id ?? '');
  const [status, setStatus] = useState<CompatibilityStatus>(item?.status ?? 'demo');
  const [note, setNote] = useState(item?.note ?? '');
  const [source, setSource] = useState(item?.source ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<FieldErrors>({});

  const selectedPart = parts.find((part) => part.id === partId) ?? null;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setFields({});
    const local: FieldErrors = {};
    if (!motorcycleId) local.motorcycleId = 'Motorrad auswählen.';
    if (!partId) local.partId = 'Teil auswählen.';
    if (status === 'compatible' && !source.trim()) local.source = 'Für bestätigte Kompatibilität ist eine belastbare Quelle erforderlich.';
    if (Object.keys(local).length > 0) {
      setFields(local);
      setError('Bitte prüfe die markierten Eingaben.');
      return;
    }
    const payload = {
      motorcycleId,
      partId,
      status,
      note: note.trim() || null,
      source: source.trim() || null,
    };
    setBusy(true);
    try {
      if (item) await apiPut(`/api/admin/compat/${item.id}`, payload);
      else await apiPost('/api/admin/compat', payload);
      onSaved(
        item
          ? 'Kompatibilitätsregel aktualisiert.'
          : status === 'demo'
            ? 'Regel als Testkompatibilität gespeichert.'
            : 'Kompatibilitätsregel gespeichert.',
      );
    } catch (err) {
      setError(errorMessage(err));
      setFields(apiFields(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      size="wide"
      onClose={() => {
        if (!busy) onClose();
      }}
      eyebrow="Kompatibilität"
      title={item ? 'Regel bearbeiten' : 'Neue Kompatibilitätsregel'}
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>
            Abbrechen
          </button>
          <button type="submit" form="admin-compat-form" className={`btn btn--primary ${busy ? 'is-loading' : ''}`} disabled={busy}>
            {busy ? 'Speichert …' : 'Regel speichern'}
          </button>
        </>
      }
    >
      <form id="admin-compat-form" className="stack" onSubmit={submit} noValidate>
        <FormError message={error} />
        <div className="form-info">
          <Info size={16} />
          <span>
            Regeln gelten immer für ein Motorrad und ein Teil. Fehlt eine Regel, bleibt die Kombination <strong>unbekannt</strong> und wird
            nicht eingebaut. Status <strong>Kompatibel</strong> erfordert eine belastbare Quelle; <strong>Testkompatibilität</strong> ist eine
            Demo-Freigabe.
          </span>
        </div>
        {motorcycles.length === 0 || parts.length === 0 ? (
          <div className="form-error">Es müssen mindestens ein Motorrad und ein Teil vorhanden sein.</div>
        ) : null}
        <div className="form-grid">
          <div className="field">
            <label className="field__label" htmlFor="compat-motorcycle">
              Motorrad <em>*</em>
            </label>
            <select id="compat-motorcycle" className={`select ${fields.motorcycleId ? 'has-error' : ''}`} value={motorcycleId} onChange={(e) => setMotorcycleId(e.target.value)}>
              <option value="">Motorrad wählen …</option>
              {motorcycles.map((motorcycle) => (
                <option key={motorcycle.id} value={motorcycle.id}>
                  {motorcycle.name}
                  {motorcycle.status === 'draft' ? ' (Entwurf)' : ''}
                </option>
              ))}
            </select>
            <FieldError message={fields.motorcycleId} />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="compat-part">
              Teil <em>*</em>
            </label>
            <select id="compat-part" className={`select ${fields.partId ? 'has-error' : ''}`} value={partId} onChange={(e) => setPartId(e.target.value)}>
              <option value="">Teil wählen …</option>
              {sortedParts.map((part) => (
                <option key={part.id} value={part.id}>
                  {SLOT_LABELS[part.slot] ?? part.slot} · {part.name} ({part.manufacturer}){part.active ? '' : ' – inaktiv'}
                </option>
              ))}
            </select>
            <FieldError message={fields.partId} />
            {selectedPart && (
              <span className="field__hint">
                Kategorie: {SLOT_LABELS[selectedPart.slot] ?? selectedPart.slot} · Original: {selectedPart.isOriginal ? 'ja' : 'nein'}
              </span>
            )}
          </div>
          <div className="field">
            <label className="field__label" htmlFor="compat-status">
              Status <em>*</em>
            </label>
            <select id="compat-status" className="select" value={status} onChange={(e) => setStatus(e.target.value as CompatibilityStatus)}>
              {(['demo', 'incompatible', 'compatible', 'unknown'] as CompatibilityStatus[]).map((value) => (
                <option key={value} value={value}>
                  {COMPAT_STATUS_LABELS[value]}
                </option>
              ))}
            </select>
            <span className="field__hint">
              {status === 'compatible' && 'Bestätigte Kompatibilität: Quelle ist Pflicht.'}
              {status === 'demo' && 'Demo-Freigabe: Teil wird im Konfigurator als Testkompatibilität einbaubar.'}
              {status === 'incompatible' && 'Explizit ausgeschlossen: Teil bleibt gesperrt.'}
              {status === 'unknown' && 'Unbekannt: Teil bleibt gesperrt. Nützlich, um eine frühere Freigabe zu widerrufen.'}
            </span>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="compat-source">
              Quelle <small>{status === 'compatible' ? 'Pflicht' : 'optional'}</small>
            </label>
            <input id="compat-source" className={`input ${fields.source ? 'has-error' : ''}`} value={source} onChange={(e) => setSource(e.target.value)} maxLength={240} placeholder="z. B. Gutachten, Herstellerfreigabe, Teilegutachten-Nr." />
            <FieldError message={fields.source} />
          </div>
          <div className="field span-all">
            <label className="field__label" htmlFor="compat-note">
              Notiz <small>optional</small>
            </label>
            <textarea id="compat-note" className="textarea" rows={2} value={note} onChange={(e) => setNote(e.target.value)} maxLength={600} placeholder="Hinweise zur Einbaubarkeit, Auflagen oder Demo-Charakter" />
          </div>
        </div>
      </form>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Decor form                                                          */
/* ------------------------------------------------------------------ */

function ColorInput({
  id,
  label,
  value,
  onChange,
  error,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  const isHex = /^#[0-9a-fA-F]{6}$/.test(value);
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <div className="color-input-row">
        <input type="color" value={isHex ? value : '#000000'} onChange={(e) => onChange(e.target.value.toUpperCase())} aria-label={`${label} Farbwähler`} />
        <input id={id} className={`input mono mono--case ${error ? 'has-error' : ''}`} value={value} onChange={(e) => onChange(e.target.value)} maxLength={7} placeholder="#RRGGBB" />
      </div>
      <FieldError message={error} />
    </div>
  );
}

function DecorFormModal({
  item,
  motorcycles,
  onClose,
  onSaved,
}: {
  item: AdminDecorRow | null;
  motorcycles: Motorcycle[];
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [motorcycleId, setMotorcycleId] = useState(item?.motorcycle_id ?? motorcycles[0]?.id ?? '');
  const [name, setName] = useState(item?.name ?? '');
  const [description, setDescription] = useState(item?.description ?? '');
  const [primaryColor, setPrimaryColor] = useState(item?.primary_color ?? '#A9D6E5');
  const [secondaryColor, setSecondaryColor] = useState(item?.secondary_color ?? '#182631');
  const [accentColor, setAccentColor] = useState(item?.accent_color ?? '#F3F6F8');
  const [pattern, setPattern] = useState<DecorPattern>(item?.pattern ?? 'diagonal');
  const [status, setStatus] = useState<Decor['status']>(item?.status ?? 'demo');
  const [dataSource, setDataSource] = useState(item?.data_source ?? 'Admin-Eingabe');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<FieldErrors>({});

  const hexRe = /^#[0-9a-fA-F]{6}$/;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setFields({});
    const local: FieldErrors = {};
    if (!motorcycleId) local.motorcycleId = 'Motorrad auswählen.';
    if (name.trim().length < 2) local.name = 'Dekorname angeben (mindestens 2 Zeichen).';
    if (!hexRe.test(primaryColor)) local.primaryColor = 'Hex-Farbe im Format #RRGGBB angeben.';
    if (!hexRe.test(secondaryColor)) local.secondaryColor = 'Hex-Farbe im Format #RRGGBB angeben.';
    if (!hexRe.test(accentColor)) local.accentColor = 'Hex-Farbe im Format #RRGGBB angeben.';
    if (Object.keys(local).length > 0) {
      setFields(local);
      setError('Bitte prüfe die markierten Eingaben.');
      return;
    }
    const payload = {
      motorcycleId,
      name: name.trim(),
      description: description.trim(),
      primaryColor,
      secondaryColor,
      accentColor,
      pattern,
      status,
      dataSource: dataSource.trim() || 'Admin-Eingabe',
    };
    setBusy(true);
    try {
      if (item) await apiPut(`/api/admin/decors/${item.id}`, payload);
      else await apiPost('/api/admin/decors', payload);
      onSaved(item ? 'Dekor aktualisiert.' : 'Dekor angelegt.');
    } catch (err) {
      setError(errorMessage(err));
      setFields(apiFields(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      size="wide"
      onClose={() => {
        if (!busy) onClose();
      }}
      eyebrow="Dekore"
      title={item ? `${item.name} bearbeiten` : 'Neues Dekor'}
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>
            Abbrechen
          </button>
          <button type="submit" form="admin-decor-form" className={`btn btn--primary ${busy ? 'is-loading' : ''}`} disabled={busy}>
            {busy ? 'Speichert …' : 'Dekor speichern'}
          </button>
        </>
      }
    >
      <form id="admin-decor-form" className="stack" onSubmit={submit} noValidate>
        <FormError message={error} />
        <div className="form-info">
          <Info size={16} />
          <span>
            Dekore werden einem Motorrad zugeordnet und im 3D-Testträger als Farb- und Musterwechsel auf Tank und Verkleidung dargestellt.
            Eigene Dekorbild-Dateien können vorbereitet später ergänzt werden; aktuell werden Farbwerte und Muster verwendet.
          </span>
        </div>
        <div className="form-grid">
          <div className="field">
            <label className="field__label" htmlFor="decor-motorcycle">
              Motorrad <em>*</em>
            </label>
            <select id="decor-motorcycle" className={`select ${fields.motorcycleId ? 'has-error' : ''}`} value={motorcycleId} onChange={(e) => setMotorcycleId(e.target.value)}>
              <option value="">Motorrad wählen …</option>
              {motorcycles.map((motorcycle) => (
                <option key={motorcycle.id} value={motorcycle.id}>
                  {motorcycle.name}
                </option>
              ))}
            </select>
            <FieldError message={fields.motorcycleId} />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="decor-name">
              Name <em>*</em>
            </label>
            <input id="decor-name" className={`input ${fields.name ? 'has-error' : ''}`} value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="z. B. Night Shift" />
            <FieldError message={fields.name} />
          </div>
          <div className="field span-all">
            <label className="field__label" htmlFor="decor-desc">
              Beschreibung
            </label>
            <textarea id="decor-desc" className="textarea" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={400} />
          </div>
          <ColorInput id="decor-primary" label="Primärfarbe" value={primaryColor} onChange={setPrimaryColor} error={fields.primaryColor} />
          <ColorInput id="decor-secondary" label="Sekundärfarbe" value={secondaryColor} onChange={setSecondaryColor} error={fields.secondaryColor} />
          <ColorInput id="decor-accent" label="Akzentfarbe" value={accentColor} onChange={setAccentColor} error={fields.accentColor} />
          <div className="field">
            <label className="field__label" htmlFor="decor-pattern">
              Muster
            </label>
            <select id="decor-pattern" className="select" value={pattern} onChange={(e) => setPattern(e.target.value as DecorPattern)}>
              {(Object.keys(PATTERN_LABELS) as DecorPattern[]).map((value) => (
                <option key={value} value={value}>
                  {PATTERN_LABELS[value]}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="decor-status">
              Status
            </label>
            <select id="decor-status" className="select" value={status} onChange={(e) => setStatus(e.target.value as Decor['status'])}>
              <option value="demo">Demo-Dekor</option>
              <option value="unverified">Nicht verifiziert</option>
              <option value="verified">Verifiziert</option>
            </select>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="decor-source">
              Datenquelle
            </label>
            <input id="decor-source" className="input" value={dataSource} onChange={(e) => setDataSource(e.target.value)} maxLength={200} />
          </div>
          <div className="field span-all">
            <span className="field__label">Vorschau der Farbkombination</span>
            <div className="decor-preview-strip" aria-hidden="true">
              <span style={{ background: primaryColor }} />
              <span style={{ background: secondaryColor }} />
              <span style={{ background: accentColor }} />
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Project review modal                                                */
/* ------------------------------------------------------------------ */

function ProjectReviewModal({
  project,
  onClose,
  onUpdated,
}: {
  project: Project;
  onClose: () => void;
  onUpdated: (project: Project) => Promise<void> | void;
}) {
  const { toast } = useToast();
  const [reviewStatus, setReviewStatus] = useState<ReviewStatus>(project.reviewStatus);
  const [reviewNote, setReviewNote] = useState(project.reviewNote ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<FieldErrors>({});

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setFields({});
    if (reviewStatus === 'rejected' && !reviewNote.trim()) {
      setFields({ reviewNote: 'Für eine Ablehnung ist eine kurze Begründung erforderlich.' });
      setError('Bitte gib eine Begründung für die Ablehnung an.');
      return;
    }
    setBusy(true);
    try {
      const response = await apiPatch<{ project: Project }>(`/api/admin/projects/${project.id}/review`, {
        reviewStatus,
        reviewNote: reviewNote.trim() || null,
      });
      toast(`Prüfstatus auf „${REVIEW_STATUS_LABELS[reviewStatus]}“ gesetzt.`, 'success');
      await onUpdated(response.project);
    } catch (err) {
      setError(errorMessage(err));
      setFields(apiFields(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      size="wide"
      onClose={() => {
        if (!busy) onClose();
      }}
      eyebrow="Upload-Prüfung"
      title={`${project.manufacturer} ${project.model}`}
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>
            Schließen
          </button>
          <button type="submit" form="admin-review-form" className={`btn btn--primary ${busy ? 'is-loading' : ''}`} disabled={busy}>
            {busy ? 'Speichert …' : 'Prüfstatus speichern'}
          </button>
        </>
      }
    >
      <div className="review-detail">
        <div className="review-detail__head">
          <ReviewBadge status={project.reviewStatus} />
          <span className={`badge coverage-badge coverage-badge--${project.coverage.level}`}>{project.coverage.label}</span>
          <span className="badge">{project.images.length} Fotos</span>
          {project.model3d.hasUpload && (
            <span className="badge badge--accent">
              <Box size={12} /> GLB: {project.model3d.originalName ?? 'hochgeladen'}
            </span>
          )}
        </div>

        <dl className="kv">
          <dt>Besitzer</dt>
          <dd>
            {project.ownerName ?? 'Unbekannt'}
            {project.ownerEmail ? ` · ${project.ownerEmail}` : ''}
          </dd>
          <dt>Fahrzeug</dt>
          <dd>
            {[project.year ?? 'Baujahr offen', project.displacementCc ? `${project.displacementCc} cm³` : 'Hubraum offen', project.bikeType].join(' · ')}
          </dd>
          <dt>FIN / VIN</dt>
          <dd>{project.vin ?? 'Nicht angegeben'}</dd>
          <dt>Beschreibung</dt>
          <dd>{project.notes ?? 'Keine Beschreibung'}</dd>
          <dt>Fotoabdeckung</dt>
          <dd>
            {project.coverage.requiredPresent} / {project.coverage.requiredTotal} Pflichtperspektiven · {project.coverage.detail}
          </dd>
          <dt>Fehlende Perspektiven</dt>
          <dd>{project.coverage.missing.length === 0 ? 'Keine' : project.coverage.missing.join(', ')}</dd>
          <dt>Angelegt / geändert</dt>
          <dd>
            {formatDateTime(project.createdAt)} / {formatDateTime(project.updatedAt)}
          </dd>
        </dl>

        {project.images.length > 0 ? (
          <div className="review-images">
            {project.images.map((image) => (
              <figure key={image.id} className="review-image">
                <img src={image.url} alt={`${project.manufacturer} ${project.model}: ${image.perspective}`} loading="lazy" />
                <figcaption>{PERSPECTIVE_LABELS[image.perspective] ?? image.perspective}</figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="form-info">
            <Info size={16} />
            <span>Für dieses Projekt sind keine Fotos hochgeladen.</span>
          </div>
        )}

        <form id="admin-review-form" className="stack admin-review-form" onSubmit={submit} noValidate>
          <FormError message={error} />
          <div className="form-grid">
            <div className="field">
              <label className="field__label" htmlFor="review-status">
                Prüfstatus
              </label>
              <select id="review-status" className="select" value={reviewStatus} onChange={(e) => setReviewStatus(e.target.value as ReviewStatus)}>
                {(Object.keys(REVIEW_STATUS_LABELS) as ReviewStatus[]).map((value) => (
                  <option key={value} value={value}>
                    {REVIEW_STATUS_LABELS[value]}
                  </option>
                ))}
              </select>
            </div>
            <div className="field span-all">
              <label className="field__label" htmlFor="review-note">
                Prüfnotiz <small>{reviewStatus === 'rejected' ? 'Pflicht bei Ablehnung' : 'optional, für den Besitzer sichtbar'}</small>
              </label>
              <textarea
                id="review-note"
                className={`textarea ${fields.reviewNote ? 'has-error' : ''}`}
                rows={3}
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                maxLength={1000}
                placeholder="z. B. Bitte Fotos der rechten Seite ergänzen."
              />
              <FieldError message={fields.reviewNote} />
            </div>
          </div>
          <p className="field__hint">
            Die Prüfung betrifft ausschließlich die Vollständigkeit der Uploads. Sie ist keine Freigabe der Fahrzeugtechnik oder eine
            rechtliche Bewertung. Der Besitzer sieht Status und Prüfnotiz in seinem Projekt.
          </p>
        </form>
      </div>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Admin page                                                          */
/* ------------------------------------------------------------------ */

export function AdminPage() {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const tab: AdminTab = ADMIN_TABS.some((item) => item.key === tabParam) ? (tabParam as AdminTab) : 'uebersicht';

  const setTab = (next: AdminTab) => {
    const params = new URLSearchParams(searchParams);
    if (next === 'uebersicht') params.delete('tab');
    else params.set('tab', next);
    setSearchParams(params, { replace: true });
  };

  const [data, setData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [modal, setModal] = useState<ModalState | null>(null);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  const [reviewProject, setReviewProject] = useState<Project | null>(null);
  const [reviewLoadingId, setReviewLoadingId] = useState<string | null>(null);

  const loadAll = useCallback(async (signal?: AbortSignal): Promise<AdminData> => {
    const [stats, cat, mfr, moto, prt, compat, decors, projects, assets] = await Promise.all([
      apiGet<AdminStats>('/api/admin/stats', signal),
      apiGet<{ items: AdminCategory[] }>('/api/admin/categories', signal),
      apiGet<{ items: AdminManufacturer[] }>('/api/admin/manufacturers', signal),
      apiGet<{ items: Motorcycle[] }>('/api/admin/motorcycles', signal),
      apiGet<{ items: Part[] }>('/api/admin/parts', signal),
      apiGet<{ items: CompatibilityRule[] }>('/api/admin/compat', signal),
      apiGet<{ items: AdminDecorRow[] }>('/api/admin/decors', signal),
      apiGet<{ items: ProjectSummary[] }>('/api/admin/projects', signal),
      apiGet<{ items: Array<Record<string, unknown>>; note: string }>('/api/admin/assets', signal),
    ]);
    return {
      stats,
      categories: cat.items,
      manufacturers: mfr.items,
      motorcycles: moto.items,
      parts: prt.items,
      compat: compat.items,
      decors: decors.items,
      projects: projects.items,
      assets: assets.items,
      assetsNote: assets.note,
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    loadAll(controller.signal)
      .then((fresh) => {
        if (controller.signal.aborted) return;
        setData(fresh);
        setLoading(false);
      })
      .catch((err) => {
        if (isAbortError(err)) return;
        setError(errorMessage(err));
        setLoading(false);
      });
    return () => controller.abort();
  }, [loadAll, reloadKey]);

  const refresh = async () => {
    try {
      const fresh = await loadAll();
      setData(fresh);
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
  };

  const handleSaved = async (message: string) => {
    setModal(null);
    toast(message, 'success');
    await refresh();
  };

  const openReview = async (summary: ProjectSummary) => {
    setReviewLoadingId(summary.id);
    try {
      const response = await apiGet<{ project: Project }>(`/api/admin/projects/${summary.id}`);
      setReviewProject(response.project);
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setReviewLoadingId(null);
    }
  };

  const handleReviewUpdated = async (updated: Project) => {
    setReviewProject(updated);
    await refresh();
  };

  const openDelete = (opts: { url: string; eyebrow: string; title: string; message: ReactNode; confirmLabel: string; successMessage: string }) => {
    setConfirm({
      eyebrow: opts.eyebrow,
      title: opts.title,
      message: opts.message,
      confirmLabel: opts.confirmLabel,
      run: async () => {
        await apiDelete(opts.url);
        setConfirm(null);
        toast(opts.successMessage, 'info');
        await refresh();
      },
    });
  };

  if (loading && !data) {
    return (
      <div className="container section">
        <LoadingBlock label="Administrationsdaten werden geladen …" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container section">
        <ErrorBlock message={error ?? 'Administrationsdaten konnten nicht geladen werden.'} onRetry={() => setReloadKey((key) => key + 1)} />
      </div>
    );
  }

  const { stats, categories, manufacturers, motorcycles, parts, compat, decors, projects, assets } = data;

  const tabCount = (key: AdminTab): number | null => {
    switch (key) {
      case 'motorcycles':
        return motorcycles.length;
      case 'parts':
        return parts.length;
      case 'compat':
        return compat.length;
      case 'decors':
        return decors.length;
      case 'projects':
        return projects.filter((project) => project.reviewStatus === 'submitted' || project.reviewStatus === 'in_review').length || null;
      default:
        return null;
    }
  };

  return (
    <div className="admin-page">
      <PageHead
        index="A"
        eyebrow="Administration"
        title="Verwaltung"
        lead="Motorräder, Teile, Kompatibilitäten, Dekore, Klassen und Uploads pflegen. Jede Änderung wird serverseitig auf Administratorrechte und Datenregeln geprüft."
      >
        <div className="row">
          <span className="badge badge--accent">
            <ShieldCheck size={12} /> Adminbereich
          </span>
          <span className="badge">Datenstand: {formatDateTime(new Date().toISOString())}</span>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => setReloadKey((key) => key + 1)}>
            <RefreshCw size={14} /> Daten neu laden
          </button>
        </div>
      </PageHead>

      <section className="section section--tight">
        <div className="container">
          <div className="tabs admin-tabs" role="tablist" aria-label="Administrationsbereiche">
            {ADMIN_TABS.map((item) => {
              const count = tabCount(item.key);
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.key}
                  className={`tab ${tab === item.key ? 'is-active' : ''}`}
                  onClick={() => setTab(item.key)}
                >
                  {item.icon}
                  <span className="admin-tab__label">{item.label}</span>
                  {count !== null && <span className="tab__count">{count}</span>}
                </button>
              );
            })}
          </div>

          <div className="admin-body">
            {/* --------------------------- Übersicht -------------------------- */}
            {tab === 'uebersicht' && (
              <div className="admin-stack">
                <div className="stat-row">
                  <div className="stat-card surface">
                    <span className="mono muted">Motorräder</span>
                    <strong>{stats.motorcycles}</strong>
                    <span>{motorcycles.filter((m) => m.status === 'draft').length} Entwürfe · {motorcycles.filter((m) => m.compatibilityReady).length} mit Kompatibilitätsdaten</span>
                  </div>
                  <div className="stat-card surface">
                    <span className="mono muted">Teile</span>
                    <strong>{stats.parts}</strong>
                    <span>{parts.filter((p) => p.active).length} aktiv · {parts.filter((p) => p.verificationStatus === 'verified').length} verifiziert</span>
                  </div>
                  <div className="stat-card surface">
                    <span className="mono muted">Kompatibilitätsregeln</span>
                    <strong>{stats.compatibilityRules}</strong>
                    <span>{compat.filter((rule) => rule.status === 'compatible').length} bestätigt · {compat.filter((rule) => rule.status === 'demo').length} Demo</span>
                  </div>
                  <div className="stat-card surface">
                    <span className="mono muted">Dekore</span>
                    <strong>{stats.decors}</strong>
                    <span>modellspezifisch zugeordnet</span>
                  </div>
                  <div className="stat-card surface">
                    <span className="mono muted">Nutzer</span>
                    <strong>{stats.users}</strong>
                    <span>Konten in dieser Instanz</span>
                  </div>
                  <div className="stat-card surface">
                    <span className="mono muted">Konfigurationen</span>
                    <strong>{stats.configurations}</strong>
                    <span>gespeicherte Varianten</span>
                  </div>
                  <div className="stat-card surface">
                    <span className="mono muted">Projekte</span>
                    <strong>{stats.projects}</strong>
                    <span>{projects.filter((p) => p.reviewStatus === 'submitted' || p.reviewStatus === 'in_review').length} in Prüfung / eingereicht</span>
                  </div>
                </div>

                <div className="admin-overview-grid">
                  <section className="surface admin-panel">
                    <div className="admin-panel__head">
                      <div>
                        <span className="eyebrow eyebrow--plain">Zuletzt bearbeitete Uploads</span>
                        <h2 className="display-sm">Projekte &amp; Prüfung</h2>
                      </div>
                      <button type="button" className="btn btn--secondary btn--sm" onClick={() => setTab('projects')}>
                        Alle Projekte
                      </button>
                    </div>
                    {stats.recentProjects.length === 0 ? (
                      <p className="muted">Noch keine Projekte von Nutzern vorhanden.</p>
                    ) : (
                      <div className="table-wrap">
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th>Fahrzeug</th>
                              <th>Besitzer</th>
                              <th>Fotos</th>
                              <th>Status</th>
                              <th>Aktion</th>
                            </tr>
                          </thead>
                          <tbody>
                            {stats.recentProjects.map((project) => (
                              <tr key={project.id}>
                                <td>
                                  <strong>
                                    {project.manufacturer} {project.model}
                                  </strong>
                                  <span className="data-table__sub">{formatDateTime(project.updatedAt)}</span>
                                </td>
                                <td>
                                  {project.ownerName ?? '–'}
                                  <span className="data-table__sub">{project.ownerEmail ?? ''}</span>
                                </td>
                                <td>{project.imageCount}</td>
                                <td>
                                  <ReviewBadge status={project.reviewStatus} />
                                </td>
                                <td>
                                  <button
                                    type="button"
                                    className={`btn btn--secondary btn--sm ${reviewLoadingId === project.id ? 'is-loading' : ''}`}
                                    onClick={() => void openReview(project)}
                                    disabled={reviewLoadingId === project.id}
                                  >
                                    Prüfen
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>

                  <section className="surface admin-panel">
                    <div className="admin-panel__head">
                      <div>
                        <span className="eyebrow eyebrow--plain">Schnellzugriff</span>
                        <h2 className="display-sm">Anlegen &amp; pflegen</h2>
                      </div>
                    </div>
                    <div className="admin-quick">
                      <button type="button" className="admin-quick__btn" onClick={() => setModal({ type: 'motorcycle', item: null })}>
                        <Plus size={16} />
                        <span>
                          <strong>Motorrad anlegen</strong>
                          <small>Stammdaten, technische Werte mit Quelle, Bild &amp; 3D-Schlüssel</small>
                        </span>
                      </button>
                      <button type="button" className="admin-quick__btn" onClick={() => setModal({ type: 'part', item: null })}>
                        <Plus size={16} />
                        <span>
                          <strong>Testteil anlegen</strong>
                          <small>Kategorie, 3D-Darstellung, Preis und Datenstatus</small>
                        </span>
                      </button>
                      <button type="button" className="admin-quick__btn" onClick={() => setModal({ type: 'compat', item: null })}>
                        <Plus size={16} />
                        <span>
                          <strong>Kompatibilitätsregel anlegen</strong>
                          <small>Modell + Teil, Status Demo / kompatibel / inkompatibel</small>
                        </span>
                      </button>
                      <button type="button" className="admin-quick__btn" onClick={() => setModal({ type: 'decor', item: null })}>
                        <Plus size={16} />
                        <span>
                          <strong>Dekor anlegen</strong>
                          <small>Farben, Muster und Zuordnung zu einem Motorrad</small>
                        </span>
                      </button>
                    </div>
                    <div className="form-info">
                      <Info size={16} />
                      <span>
                        Gelöschte Datensätze lassen sich nicht wiederherstellen. Originalteile, verwendete Hersteller/Klassen und Motorräder mit
                        gespeicherten Konfigurationen sind serverseitig gegen Löschen geschützt.
                      </span>
                    </div>
                  </section>
                </div>
              </div>
            )}

            {/* --------------------------- Motorräder ------------------------- */}
            {tab === 'motorcycles' && (
              <div className="admin-stack">
                <div className="admin-section-head">
                  <div>
                    <span className="eyebrow">Motorräder</span>
                    <h2 className="display-md">Katalogmodelle verwalten</h2>
                    <p className="lead">
                      Neue Modelle erscheinen nach dem Veröffentlichen automatisch im Katalog und in ihrer Hubraumklasse. Technische Werte
                      erfordern immer Quelle und Datenqualität.
                    </p>
                  </div>
                  <button type="button" className="btn btn--primary" onClick={() => setModal({ type: 'motorcycle', item: null })}>
                    <Plus size={16} /> Motorrad hinzufügen
                  </button>
                </div>

                {motorcycles.length === 0 ? (
                  <div className="empty-state">
                    <span className="empty-state__icon">
                      <Bike size={26} />
                    </span>
                    <h3>Noch keine Motorräder angelegt</h3>
                    <p>Lege das erste Modell an. Es wird zentral gespeichert und von Katalog, Detailseite und Konfigurator gemeinsam genutzt.</p>
                    <div className="empty-state__actions">
                      <button type="button" className="btn btn--primary" onClick={() => setModal({ type: 'motorcycle', item: null })}>
                        <Plus size={16} /> Motorrad hinzufügen
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="table-wrap surface">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Motorrad</th>
                          <th>Klasse / Typ</th>
                          <th>Baujahr</th>
                          <th>Status</th>
                          <th>Daten</th>
                          <th>Kompatibilität</th>
                          <th className="data-table__actions">Aktionen</th>
                        </tr>
                      </thead>
                      <tbody>
                        {motorcycles.map((bike) => (
                          <tr key={bike.id}>
                            <td>
                              <strong>{bike.name}</strong>
                              <span className="data-table__sub">
                                {bike.manufacturerName} · {bike.model}
                              </span>
                              <span className="data-table__sub mono mono--case">/motorraeder/{bike.slug}</span>
                            </td>
                            <td>
                              {bike.categoryLabel ?? 'Klasse offen'}
                              <span className="data-table__sub">{bike.bikeType}</span>
                            </td>
                            <td>
                              {bike.yearFrom || bike.yearTo ? `${bike.yearFrom ?? '–'}${bike.yearTo && bike.yearTo !== bike.yearFrom ? `–${bike.yearTo}` : ''}` : '–'}
                            </td>
                            <td>
                              <div className="data-table__badges">
                                <span className={`badge ${bike.status === 'published' ? 'badge--ok' : ''}`}>{bike.status === 'published' ? 'Veröffentlicht' : 'Entwurf'}</span>
                                {bike.featured && <span className="badge badge--accent">Featured</span>}
                                {bike.isDemo && <span className="badge badge--warn">Testträger</span>}
                              </div>
                            </td>
                            <td>
                              <span className={`badge ${bike.dataStatus === 'verified' ? 'badge--ok' : bike.dataStatus === 'demo' ? 'badge--warn' : ''}`}>
                                {DATA_STATUS_LABELS[bike.dataStatus] ?? bike.dataStatus}
                              </span>
                              <span className="data-table__sub">
                                {bike.specs.powerKw !== null || bike.specs.torqueNm !== null || bike.specs.weightKg !== null || bike.specs.topSpeedKmh !== null
                                  ? `Werte: ${SPEC_QUALITY_LABELS[bike.specQuality]}`
                                  : 'Keine Leistungswerte'}
                              </span>
                            </td>
                            <td>
                              {bike.compatibilityReady ? (
                                <span className="badge badge--warn">
                                  {compat.filter((rule) => rule.motorcycleId === bike.id).length} Regeln
                                </span>
                              ) : (
                                <span className="badge">keine Regeln</span>
                              )}
                            </td>
                            <td className="data-table__actions">
                              <div className="table-actions">
                                <button
                                  type="button"
                                  className="icon-btn icon-btn--sm"
                                  title="Bearbeiten"
                                  aria-label={`${bike.name} bearbeiten`}
                                  onClick={() => setModal({ type: 'motorcycle', item: bike })}
                                >
                                  <Pencil size={15} />
                                </button>
                                <button
                                  type="button"
                                  className="icon-btn icon-btn--sm icon-btn--danger"
                                  title="Löschen"
                                  aria-label={`${bike.name} löschen`}
                                  onClick={() =>
                                    openDelete({
                                      url: `/api/admin/motorcycles/${bike.id}`,
                                      eyebrow: 'Motorrad löschen',
                                      title: `${bike.name} löschen?`,
                                      message: (
                                        <p>
                                          Das Motorrad wird aus dem Katalog entfernt. Kompatibilitätsregeln und Dekore des Modells werden mit
                                          gelöscht. Gespeicherte Konfigurationen verhindern das Löschen serverseitig.
                                        </p>
                                      ),
                                      confirmLabel: 'Motorrad löschen',
                                      successMessage: 'Motorrad gelöscht.',
                                    })
                                  }
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* ------------------------------ Teile --------------------------- */}
            {tab === 'parts' && (
              <div className="admin-stack">
                <div className="admin-section-head">
                  <div>
                    <span className="eyebrow">Teilebibliothek</span>
                    <h2 className="display-md">Testteile &amp; Komponenten</h2>
                    <p className="lead">
                      Jedes Teil gehört in genau eine Kategorie und nutzt eine passende 3D-Darstellung des Testträgers. Originalteile definieren
                      den Ausgangszustand und können nicht gelöscht werden.
                    </p>
                  </div>
                  <button type="button" className="btn btn--primary" onClick={() => setModal({ type: 'part', item: null })}>
                    <Plus size={16} /> Teil hinzufügen
                  </button>
                </div>

                {parts.length === 0 ? (
                  <div className="empty-state">
                    <span className="empty-state__icon">
                      <Wrench size={26} />
                    </span>
                    <h3>Noch keine Teile angelegt</h3>
                    <p>Lege Testteile an, um den Konfigurator und das Kompatibilitätssystem zu nutzen.</p>
                  </div>
                ) : (
                  <div className="table-wrap surface">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Teil</th>
                          <th>Kategorie</th>
                          <th>3D-Darstellung</th>
                          <th>Preis</th>
                          <th>Status</th>
                          <th className="data-table__actions">Aktionen</th>
                        </tr>
                      </thead>
                      <tbody>
                        {parts.map((part) => (
                          <tr key={part.id}>
                            <td>
                              <strong>{part.name}</strong>
                              <span className="data-table__sub">
                                {part.manufacturer}
                                {part.isOriginal ? ' · Originalbauteil' : ''}
                              </span>
                              <span className="data-table__sub">{part.dataSource}</span>
                            </td>
                            <td>{SLOT_LABELS[part.slot] ?? part.slot}</td>
                            <td>
                              <code className="admin-code">{part.visualKey}</code>
                            </td>
                            <td className={part.priceCents === null ? 'muted' : ''}>{formatPrice(part.priceCents, part.currency)}</td>
                            <td>
                              <div className="data-table__badges">
                                <span className={`badge ${part.verificationStatus === 'verified' ? 'badge--ok' : part.verificationStatus === 'demo' ? 'badge--warn' : ''}`}>
                                  {VERIFICATION_LABELS[part.verificationStatus]}
                                </span>
                                {!part.active && <span className="badge badge--danger">Inaktiv</span>}
                              </div>
                            </td>
                            <td className="data-table__actions">
                              <div className="table-actions">
                                <button
                                  type="button"
                                  className="icon-btn icon-btn--sm"
                                  title="Bearbeiten"
                                  aria-label={`${part.name} bearbeiten`}
                                  onClick={() => setModal({ type: 'part', item: part })}
                                >
                                  <Pencil size={15} />
                                </button>
                                <button
                                  type="button"
                                  className="icon-btn icon-btn--sm icon-btn--danger"
                                  title={part.isOriginal ? 'Originalteile können nicht gelöscht werden – stattdessen deaktivieren.' : 'Löschen'}
                                  aria-label={`${part.name} löschen`}
                                  disabled={part.isOriginal}
                                  onClick={() =>
                                    openDelete({
                                      url: `/api/admin/parts/${part.id}`,
                                      eyebrow: 'Teil löschen',
                                      title: `${part.name} löschen?`,
                                      message: (
                                        <p>
                                          Das Teil wird dauerhaft aus der Bibliothek entfernt. Bestehende Kompatibilitätsregeln verlieren ihren
                                          Bezug; in Konfigurationen verwendete Teile blockieren das Löschen serverseitig.
                                        </p>
                                      ),
                                      confirmLabel: 'Teil löschen',
                                      successMessage: 'Teil gelöscht.',
                                    })
                                  }
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* -------------------------- Kompatibilität --------------------- */}
            {tab === 'compat' && (
              <div className="admin-stack">
                <div className="admin-section-head">
                  <div>
                    <span className="eyebrow">Kompatibilität</span>
                    <h2 className="display-md">Regeln pro Motorrad &amp; Teil</h2>
                    <p className="lead">
                      Ohne Regel bleibt eine Kombination unbekannt. Bestätigte Kompatibilität erfordert eine Quelle. Regeln werden im
                      Konfigurator und bei jeder Speicherung serverseitig durchgesetzt.
                    </p>
                  </div>
                  <button type="button" className="btn btn--primary" onClick={() => setModal({ type: 'compat', item: null })}>
                    <Plus size={16} /> Regel anlegen
                  </button>
                </div>

                <div className="admin-legend">
                  <CompatBadge status="compatible" label="Kompatibel" />
                  <span>Mit Quelle belegt und einbaubar</span>
                  <CompatBadge status="demo" label="Testkompatibilität" />
                  <span>Demo-Freigabe, nicht geprüft</span>
                  <CompatBadge status="incompatible" label="Nicht kompatibel" />
                  <span>gesperrt</span>
                  <CompatBadge status="unknown" label="Unbekannt" />
                  <span>keine Regel – gesperrt</span>
                </div>

                {compat.length === 0 ? (
                  <div className="empty-state">
                    <span className="empty-state__icon">
                      <ShieldCheck size={26} />
                    </span>
                    <h3>Noch keine Kompatibilitätsregeln</h3>
                    <p>Ohne Regeln stehen alle Teile auf „unbekannt“ und können in keinem Modell eingebaut werden.</p>
                    <div className="empty-state__actions">
                      <button type="button" className="btn btn--primary" onClick={() => setModal({ type: 'compat', item: null })}>
                        <Plus size={16} /> Erste Regel anlegen
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="table-wrap surface">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Motorrad</th>
                          <th>Teil</th>
                          <th>Status</th>
                          <th>Notiz / Quelle</th>
                          <th className="data-table__actions">Aktionen</th>
                        </tr>
                      </thead>
                      <tbody>
                        {compat.map((rule) => (
                          <tr key={rule.id}>
                            <td>
                              <strong>{rule.motorcycleName}</strong>
                            </td>
                            <td>
                              <strong>{rule.partName}</strong>
                              <span className="data-table__sub">{SLOT_LABELS[rule.partSlot] ?? rule.partSlot}</span>
                            </td>
                            <td>
                              <CompatBadge status={rule.status} label={rule.status === 'compatible' ? 'Kompatibel' : rule.status === 'demo' ? 'Testkompatibilität' : rule.status === 'incompatible' ? 'Nicht kompatibel' : 'Unbekannt'} />
                            </td>
                            <td>
                              {rule.note ?? <span className="muted">Keine Notiz</span>}
                              <span className="data-table__sub">
                                {rule.source ? `Quelle: ${rule.source}` : 'Keine Quelle hinterlegt'}
                              </span>
                            </td>
                            <td className="data-table__actions">
                              <div className="table-actions">
                                <button
                                  type="button"
                                  className="icon-btn icon-btn--sm"
                                  title="Bearbeiten"
                                  aria-label="Regel bearbeiten"
                                  onClick={() => setModal({ type: 'compat', item: rule })}
                                >
                                  <Pencil size={15} />
                                </button>
                                <button
                                  type="button"
                                  className="icon-btn icon-btn--sm icon-btn--danger"
                                  title="Regel löschen"
                                  aria-label="Regel löschen"
                                  onClick={() =>
                                    openDelete({
                                      url: `/api/admin/compat/${rule.id}`,
                                      eyebrow: 'Kompatibilität',
                                      title: 'Regel löschen?',
                                      message: (
                                        <p>
                                          Ohne diese Regel wird die Kombination <strong>{rule.motorcycleName}</strong> +{' '}
                                          <strong>{rule.partName}</strong> wieder als „unbekannt“ behandelt und ist nicht einbaubar. Bestehende
                                          gespeicherte Konfigurationen bleiben gespeichert, lassen sich aber ohne gültige Regel nicht erneut
                                          speichern.
                                        </p>
                                      ),
                                      confirmLabel: 'Regel löschen',
                                      successMessage: 'Kompatibilitätsregel gelöscht.',
                                    })
                                  }
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* ------------------------------ Dekore -------------------------- */}
            {tab === 'decors' && (
              <div className="admin-stack">
                <div className="admin-section-head">
                  <div>
                    <span className="eyebrow">Dekore</span>
                    <h2 className="display-md">Dekorvarianten je Motorrad</h2>
                    <p className="lead">
                      Dekore sind immer einem Motorrad zugeordnet. Im 3D-Konfigurator werden Primär-, Sekundär- und Akzentfarbe sowie das
                      Muster auf Tank und Verkleidung übertragen.
                    </p>
                  </div>
                  <button type="button" className="btn btn--primary" onClick={() => setModal({ type: 'decor', item: null })}>
                    <Plus size={16} /> Dekor hinzufügen
                  </button>
                </div>

                {decors.length === 0 ? (
                  <div className="empty-state">
                    <span className="empty-state__icon">
                      <Palette size={26} />
                    </span>
                    <h3>Noch keine Dekore angelegt</h3>
                    <p>Lege ein Dekor an und ordne es einem Motorrad zu, damit es im Konfigurator auswählbar ist.</p>
                    <div className="empty-state__actions">
                      <button type="button" className="btn btn--primary" onClick={() => setModal({ type: 'decor', item: null })}>
                        <Plus size={16} /> Dekor hinzufügen
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="table-wrap surface">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Motorrad</th>
                          <th>Dekor</th>
                          <th>Farben</th>
                          <th>Muster</th>
                          <th>Status</th>
                          <th className="data-table__actions">Aktionen</th>
                        </tr>
                      </thead>
                      <tbody>
                        {decors.map((decor) => (
                          <tr key={decor.id}>
                            <td>
                              <strong>{decor.motorcycle_name}</strong>
                            </td>
                            <td>
                              <strong>{decor.name}</strong>
                              <span className="data-table__sub">{decor.description || 'Keine Beschreibung'}</span>
                            </td>
                            <td>
                              <div className="swatch-row" aria-label={`Farben: ${decor.primary_color}, ${decor.secondary_color}, ${decor.accent_color}`}>
                                <span style={{ background: decor.primary_color }} title={decor.primary_color} />
                                <span style={{ background: decor.secondary_color }} title={decor.secondary_color} />
                                <span style={{ background: decor.accent_color }} title={decor.accent_color} />
                              </div>
                            </td>
                            <td>{PATTERN_LABELS[decor.pattern] ?? decor.pattern}</td>
                            <td>
                              <span className={`badge ${decor.status === 'demo' ? 'badge--warn' : decor.status === 'verified' ? 'badge--ok' : ''}`}>
                                {DATA_STATUS_LABELS[decor.status] ?? decor.status}
                              </span>
                              <span className="data-table__sub">{decor.data_source}</span>
                            </td>
                            <td className="data-table__actions">
                              <div className="table-actions">
                                <button
                                  type="button"
                                  className="icon-btn icon-btn--sm"
                                  title="Bearbeiten"
                                  aria-label={`${decor.name} bearbeiten`}
                                  onClick={() => setModal({ type: 'decor', item: decor })}
                                >
                                  <Pencil size={15} />
                                </button>
                                <button
                                  type="button"
                                  className="icon-btn icon-btn--sm icon-btn--danger"
                                  title="Löschen"
                                  aria-label={`${decor.name} löschen`}
                                  onClick={() =>
                                    openDelete({
                                      url: `/api/admin/decors/${decor.id}`,
                                      eyebrow: 'Dekor löschen',
                                      title: `${decor.name} löschen?`,
                                      message: (
                                        <p>
                                          Das Dekor steht im Konfigurator von <strong>{decor.motorcycle_name}</strong> nicht mehr zur Auswahl.
                                          Gespeicherte Konfigurationen mit diesem Dekor fallen beim Öffnen auf die Original-Lackierung zurück.
                                        </p>
                                      ),
                                      confirmLabel: 'Dekor löschen',
                                      successMessage: 'Dekor gelöscht.',
                                    })
                                  }
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* ------------------------- Klassen & Hersteller ----------------- */}
            {tab === 'classes' && (
              <div className="admin-stack">
                <div className="admin-section-head">
                  <div>
                    <span className="eyebrow">Klassen &amp; Hersteller</span>
                    <h2 className="display-md">Katalogstruktur pflegen</h2>
                    <p className="lead">
                      Hubraumklassen und Hersteller sind die Basis für Katalogfilter, Klassenseiten und die Motorradverwaltung. Neue Klassen
                      wie 400cc oder 500cc lassen sich hier ohne Codeänderung ergänzen.
                    </p>
                  </div>
                </div>

                <section className="surface admin-panel">
                  <div className="admin-panel__head">
                    <div>
                      <span className="eyebrow eyebrow--plain">Hubraumklassen</span>
                      <h3 className="display-sm">{categories.length} Klassen</h3>
                    </div>
                    <button type="button" className="btn btn--primary btn--sm" onClick={() => setModal({ type: 'category', item: null })}>
                      <Plus size={15} /> Klasse hinzufügen
                    </button>
                  </div>
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Klasse</th>
                          <th>Hubraum</th>
                          <th>Slug</th>
                          <th>Sortierung</th>
                          <th>Modelle</th>
                          <th>Status</th>
                          <th className="data-table__actions">Aktionen</th>
                        </tr>
                      </thead>
                      <tbody>
                        {categories.map((category) => (
                          <tr key={category.slug}>
                            <td>
                              <strong>{category.label}</strong>
                              <span className="data-table__sub">{category.description || 'Keine Beschreibung'}</span>
                            </td>
                            <td>{category.displacementCc} cm³</td>
                            <td>
                              <code className="admin-code">{category.slug}</code>
                            </td>
                            <td>{category.sortOrder}</td>
                            <td>{category.usageCount}</td>
                            <td>
                              <span className={`badge ${category.active ? 'badge--ok' : ''}`}>{category.active ? 'Aktiv' : 'Inaktiv'}</span>
                            </td>
                            <td className="data-table__actions">
                              <div className="table-actions">
                                <button
                                  type="button"
                                  className="icon-btn icon-btn--sm"
                                  title="Bearbeiten"
                                  aria-label={`${category.label} bearbeiten`}
                                  onClick={() => setModal({ type: 'category', item: category })}
                                >
                                  <Pencil size={15} />
                                </button>
                                <button
                                  type="button"
                                  className="icon-btn icon-btn--sm icon-btn--danger"
                                  title={category.usageCount > 0 ? 'Klasse wird noch verwendet und kann nicht gelöscht werden.' : 'Löschen'}
                                  aria-label={`${category.label} löschen`}
                                  disabled={category.usageCount > 0}
                                  onClick={() =>
                                    openDelete({
                                      url: `/api/admin/categories/${encodeURIComponent(category.slug)}`,
                                      eyebrow: 'Klasse löschen',
                                      title: `Klasse ${category.label} löschen?`,
                                      message: <p>Die Klasse wird dauerhaft entfernt. Die zugehörige Klassenseite ist danach nicht mehr erreichbar.</p>,
                                      confirmLabel: 'Klasse löschen',
                                      successMessage: 'Klasse gelöscht.',
                                    })
                                  }
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="surface admin-panel">
                  <div className="admin-panel__head">
                    <div>
                      <span className="eyebrow eyebrow--plain">Hersteller</span>
                      <h3 className="display-sm">{manufacturers.length} Hersteller</h3>
                    </div>
                    <button type="button" className="btn btn--primary btn--sm" onClick={() => setModal({ type: 'manufacturer', item: null })}>
                      <Plus size={15} /> Hersteller hinzufügen
                    </button>
                  </div>
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Hersteller</th>
                          <th>Slug</th>
                          <th>Modelle</th>
                          <th>Typ</th>
                          <th className="data-table__actions">Aktionen</th>
                        </tr>
                      </thead>
                      <tbody>
                        {manufacturers.map((manufacturer) => (
                          <tr key={manufacturer.id}>
                            <td>
                              <strong>{manufacturer.name}</strong>
                            </td>
                            <td>
                              <code className="admin-code">{manufacturer.slug}</code>
                            </td>
                            <td>{manufacturer.usageCount}</td>
                            <td>
                              <span className={`badge ${manufacturer.isTest ? 'badge--warn' : ''}`}>{manufacturer.isTest ? 'Testhersteller' : 'Hersteller'}</span>
                            </td>
                            <td className="data-table__actions">
                              <div className="table-actions">
                                <button
                                  type="button"
                                  className="icon-btn icon-btn--sm"
                                  title="Bearbeiten"
                                  aria-label={`${manufacturer.name} bearbeiten`}
                                  onClick={() => setModal({ type: 'manufacturer', item: manufacturer })}
                                >
                                  <Pencil size={15} />
                                </button>
                                <button
                                  type="button"
                                  className="icon-btn icon-btn--sm icon-btn--danger"
                                  title={manufacturer.usageCount > 0 ? 'Hersteller wird noch verwendet und kann nicht gelöscht werden.' : 'Löschen'}
                                  aria-label={`${manufacturer.name} löschen`}
                                  disabled={manufacturer.usageCount > 0}
                                  onClick={() =>
                                    openDelete({
                                      url: `/api/admin/manufacturers/${manufacturer.id}`,
                                      eyebrow: 'Hersteller löschen',
                                      title: `${manufacturer.name} löschen?`,
                                      message: <p>Der Hersteller wird dauerhaft entfernt.</p>,
                                      confirmLabel: 'Hersteller löschen',
                                      successMessage: 'Hersteller gelöscht.',
                                    })
                                  }
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>
            )}

            {/* ------------------------- Projekte & Prüfung ------------------- */}
            {tab === 'projects' && (
              <div className="admin-stack">
                <div className="admin-section-head">
                  <div>
                    <span className="eyebrow">Uploads &amp; Prüfung</span>
                    <h2 className="display-md">Eingereichte Motorradprojekte</h2>
                    <p className="lead">
                      Hier siehst du alle Projekte aller Nutzer. Öffne ein Projekt, um Fotos, Abdeckung, Fahrzeugdaten und GLB-Status zu
                      prüfen und den Prüfstatus zu setzen.
                    </p>
                  </div>
                </div>

                {projects.length === 0 ? (
                  <div className="empty-state">
                    <span className="empty-state__icon">
                      <ClipboardCheck size={26} />
                    </span>
                    <h3>Noch keine Nutzerprojekte</h3>
                    <p>Sobald Nutzer eigene Motorräder anlegen, erscheinen sie hier zur Sichtung.</p>
                  </div>
                ) : (
                  <div className="table-wrap surface">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Fahrzeug</th>
                          <th>Besitzer</th>
                          <th>Fotos / Abdeckung</th>
                          <th>3D</th>
                          <th>Prüfstatus</th>
                          <th>Aktualisiert</th>
                          <th className="data-table__actions">Aktion</th>
                        </tr>
                      </thead>
                      <tbody>
                        {projects.map((project) => (
                          <tr key={project.id}>
                            <td>
                              <strong>
                                {project.manufacturer} {project.model}
                              </strong>
                              <span className="data-table__sub">
                                {[project.year ?? 'Baujahr offen', project.displacementCc ? `${project.displacementCc} cm³` : 'Hubraum offen', project.bikeType].join(' · ')}
                              </span>
                            </td>
                            <td>
                              {project.ownerName ?? '–'}
                              <span className="data-table__sub">{project.ownerEmail ?? ''}</span>
                            </td>
                            <td>
                              {project.imageCount} Fotos
                              <span className="data-table__sub">
                                <span className={`badge coverage-badge coverage-badge--${project.coverageLevel}`}>{project.coverageLabel}</span>
                              </span>
                            </td>
                            <td>{project.hasModelUpload ? <span className="badge badge--accent">GLB</span> : <span className="muted">–</span>}</td>
                            <td>
                              <ReviewBadge status={project.reviewStatus} />
                            </td>
                            <td>{formatDateTime(project.updatedAt)}</td>
                            <td className="data-table__actions">
                              <button
                                type="button"
                                className={`btn btn--secondary btn--sm ${reviewLoadingId === project.id ? 'is-loading' : ''}`}
                                onClick={() => void openReview(project)}
                                disabled={reviewLoadingId === project.id}
                              >
                                {reviewLoadingId === project.id ? 'Lädt …' : 'Ansehen & prüfen'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* ---------------------------- 3D-Assets ------------------------ */}
            {tab === 'assets' && (
              <div className="admin-stack">
                <div className="admin-section-head">
                  <div>
                    <span className="eyebrow">3D-Assets</span>
                    <h2 className="display-md">Modellträger &amp; GLB-Strategie</h2>
                    <p className="lead">
                      Aktuell ist der prozedurale Testträger TM-01 aktiv. Katalogweite GLB-Uploads sind noch nicht angebunden; eigene
                      GLB-Dateien werden pro Nutzerprojekt hochgeladen und privat ausgeliefert.
                    </p>
                  </div>
                </div>

                <div className="notice">
                  <Info size={17} />
                  <span>{data.assetsNote}</span>
                </div>

                <div className="table-wrap surface">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Key</th>
                        <th>Name</th>
                        <th>Art</th>
                        <th>Status</th>
                        <th>Hinweis</th>
                      </tr>
                    </thead>
                    <tbody>
                      {assets.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="muted">
                            Keine 3D-Assets registriert.
                          </td>
                        </tr>
                      ) : (
                        assets.map((asset, index) => {
                          const key = String(asset.key ?? `asset-${index}`);
                          return (
                            <tr key={key}>
                              <td>
                                <code className="admin-code">{key}</code>
                              </td>
                              <td>
                                <strong>{String(asset.name ?? '–')}</strong>
                              </td>
                              <td>{String(asset.kind ?? '–')}</td>
                              <td>
                                <span className="badge badge--warn">{String(asset.status ?? 'unbekannt')}</span>
                              </td>
                              <td>{String(asset.note ?? '–')}</td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="surface admin-panel">
                  <div className="admin-panel__head">
                    <div>
                      <span className="eyebrow eyebrow--plain">Erweiterung</span>
                      <h3 className="display-sm">So werden künftige 3D-Modelle angebunden</h3>
                    </div>
                  </div>
                  <ul className="admin-info-list">
                    <li>
                      <Check size={15} /> <span>Katalogmodelle erhalten einen 3D-Schlüssel, der auf einen modularen Szenen-Renderer zeigt. Der Testträger bleibt als Fallback erhalten.</span>
                    </li>
                    <li>
                      <Check size={15} /> <span>Je Bauteil-Kategorie kann eine eigene GLB-Komponente geladen werden, damit der Austausch im Konfigurator erhalten bleibt.</span>
                    </li>
                    <li>
                      <Check size={15} /> <span>Eigene Nutzermodelle werden bereits heute als GLB gespeichert, per Session geschützt ausgeliefert und in einer isolierten Vorschau dargestellt.</span>
                    </li>
                    <li>
                      <Check size={15} /> <span>KI-Rekonstruktionen bleiben ein optionaler Adapter. Ohne Anbieter wird kein Modell erzeugt oder Genauigkeit versprochen.</span>
                    </li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ----------------------------- Modals ------------------------------ */}
      {modal?.type === 'category' && <CategoryFormModal item={modal.item} onClose={() => setModal(null)} onSaved={(message) => void handleSaved(message)} />}
      {modal?.type === 'manufacturer' && <ManufacturerFormModal item={modal.item} onClose={() => setModal(null)} onSaved={(message) => void handleSaved(message)} />}
      {modal?.type === 'motorcycle' && (
        <MotorcycleFormModal
          item={modal.item}
          manufacturers={manufacturers}
          categories={categories}
          assets={assets}
          onClose={() => setModal(null)}
          onSaved={(message) => void handleSaved(message)}
        />
      )}
      {modal?.type === 'part' && <PartFormModal item={modal.item} onClose={() => setModal(null)} onSaved={(message) => void handleSaved(message)} />}
      {modal?.type === 'compat' && (
        <CompatFormModal
          item={modal.item}
          motorcycles={motorcycles}
          parts={parts}
          onClose={() => setModal(null)}
          onSaved={(message) => void handleSaved(message)}
        />
      )}
      {modal?.type === 'decor' && (
        <DecorFormModal
          item={modal.item}
          motorcycles={motorcycles}
          onClose={() => setModal(null)}
          onSaved={(message) => void handleSaved(message)}
        />
      )}
      {confirm && <ConfirmDialog state={confirm} onClose={() => setConfirm(null)} />}
      {reviewProject && (
        <ProjectReviewModal
          project={reviewProject}
          onClose={() => setReviewProject(null)}
          onUpdated={handleReviewUpdated}
        />
      )}
    </div>
  );
}
