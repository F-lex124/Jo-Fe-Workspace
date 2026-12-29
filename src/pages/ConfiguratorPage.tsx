import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Check,
  ChevronRight,
  Focus,
  Info,
  Layers,
  Lock,
  Minus,
  Palette,
  Plus,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Undo2,
} from 'lucide-react';
import {
  ApiError,
  formatPrice,
  SLOT_GROUPS,
  type CompatibilityResult,
  type Configuration,
  type ConfiguratorBootstrap,
  type Decor,
  type Part,
  type PartSlot,
  type SpecQuality,
} from '../../shared/types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiGet, apiPost, apiPut, errorMessage, isAbortError } from '../lib/api';
import { Logo } from '../components/Logo';
import { CompatBadge, LoadingBlock, Modal } from '../components/ui';
import { BikeViewer } from '../three/BikeViewer';
import { BikePhoto3D } from '../components/BikePhoto3D';
import { hasModelKit, modelPhotoPath } from '../three/bikes';
import type { CameraPresetName, CameraRequest, DecorStyle, VisualsMap } from '../three/types';

const PENDING_KEY = 'jofe_pending_config';
const MOBILE_QUERY = '(max-width: 980px)';

const VIEW_BUTTONS: Array<{ preset: CameraPresetName; label: string }> = [
  { preset: 'home', label: '3D-Ansicht' },
  { preset: 'front', label: 'Vorn' },
  { preset: 'rear', label: 'Hinten' },
  { preset: 'left', label: 'Links' },
  { preset: 'right', label: 'Rechts' },
  { preset: 'top', label: 'Oben' },
];

const ORIGINAL_SWATCHES = ['#7f97a6', '#182631', '#a9d6e5'];

const PATTERN_LABELS: Record<string, string> = {
  solid: 'Uni',
  diagonal: 'Diagonale',
  split: 'Zweiteilung',
  stripes: 'Streifen',
};

const QUALITY_LABELS: Record<SpecQuality, string> = {
  unknown: 'Unbekannt',
  manufacturer: 'Herstellerangabe',
  measured: 'Gemessen',
  estimated: 'Berechnete Schätzung',
};

const VERIFICATION_LABELS: Record<Part['verificationStatus'], string> = {
  demo: 'Demo / Testteil – nicht verifiziert',
  unverified: 'Nicht verifiziert',
  verified: 'Verifiziert',
};

interface PendingDraft {
  slug: string;
  parts: Record<string, string | null>;
  decorId: string | null;
  name: string;
  notes: string;
  savedConfigId: string | null;
}

interface UndoSnapshot {
  parts: Record<string, string | null>;
  decorId: string | null;
}

interface ChangeEntry {
  key: string;
  slot: PartSlot | null;
  label: string;
  from: string;
  to: string;
}

function compatOf(part: Part): CompatibilityResult {
  return (
    part.compatibility ?? {
      status: 'unknown',
      label: 'Kompatibilität unbekannt',
      description: 'Für diese Kombination liegt keine belastbare Kompatibilitätsangabe vor.',
      installable: false,
      source: null,
      note: null,
    }
  );
}

function normalizeParts(raw: unknown, boot: ConfiguratorBootstrap): Record<string, string | null> {
  const result: Record<string, string | null> = { ...boot.originals };
  const source = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  for (const slot of boot.slots) {
    if (!(slot.key in source)) continue;
    const value = source[slot.key];
    if (value === null) {
      result[slot.key] = null;
      continue;
    }
    if (typeof value === 'string') {
      const candidate = boot.parts.find((part) => part.id === value && part.slot === slot.key);
      if (candidate && compatOf(candidate).installable) result[slot.key] = candidate.id;
    }
  }
  return result;
}

function shortPartName(parts: Part[], id: string | null | undefined): string {
  if (!id) return 'Ausgebaut';
  return parts.find((part) => part.id === id)?.name ?? 'Unbekanntes Bauteil';
}

export function ConfiguratorPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadErrorStatus, setLoadErrorStatus] = useState(0);
  const [bootstrap, setBootstrap] = useState<ConfiguratorBootstrap | null>(null);

  const [parts, setParts] = useState<Record<string, string | null>>({});
  const [decorId, setDecorId] = useState<string | null>(null);
  const [history, setHistory] = useState<UndoSnapshot[]>([]);
  const [activeTab, setActiveTab] = useState<'parts' | 'decor'>('parts');
  const [activeSlot, setActiveSlot] = useState<PartSlot | null>('exhaust');
  const [selectionSlot, setSelectionSlot] = useState<string | null>(null);
  const [focusPartId, setFocusPartId] = useState<string | null>(null);
  const [manufacturerFilter, setManufacturerFilter] = useState('all');
  const [onlyCompatible, setOnlyCompatible] = useState(false);
  const [cameraRequest, setCameraRequest] = useState<CameraRequest | null>(null);
  const [mobileTab, setMobileTab] = useState<'parts' | 'details'>('parts');
  const [viewMode, setViewMode] = useState<'photo' | '3d'>('photo');

  const [savedConfigId, setSavedConfigId] = useState<string | null>(null);
  const [configName, setConfigName] = useState('');
  const [notes, setNotes] = useState('');

  const [saveOpen, setSaveOpen] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [saveNotes, setSaveNotes] = useState('');
  const [saveAsNew, setSaveAsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const partsRef = useRef(parts);
  partsRef.current = parts;
  const decorRef = useRef(decorId);
  decorRef.current = decorId;

  const nonceRef = useRef(0);
  const nextNonce = () => {
    nonceRef.current += 1;
    return nonceRef.current;
  };

  useEffect(() => {
    setViewMode('photo');
  }, [bootstrap?.motorcycle.slug]);

  /* Sobald Bauteile oder Dekor geändert werden, zeigt die Vorschau das 3D-Modell:
     das freigestellte Foto kann Dekor- und Anbauänderungen nicht darstellen. */
  const lastVisualKey = useRef<string | null>(null);
  const visualKey = bootstrap
    ? `${bootstrap.motorcycle.slug}|${JSON.stringify(parts)}|${decorId ?? ''}`
    : null;
  useEffect(() => {
    if (!bootstrap || !visualKey) return;
    const slug = bootstrap.motorcycle.slug;
    const previous = lastVisualKey.current;
    lastVisualKey.current = visualKey;
    if (previous === null || !previous.startsWith(`${slug}|`)) return;
    if (previous !== visualKey && hasModelKit(slug)) setViewMode('3d');
  }, [bootstrap, visualKey]);

  /* ------------------------- Initial loading ------------------------- */

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        let slug = params.get('motorrad') || 'testtraeger-tm-01';
        let loadedConfig: Configuration | null = null;
        const configParam = params.get('konfiguration');

        if (configParam) {
          const response = await apiGet<{ configuration: Configuration }>(`/api/configurations/${configParam}`, controller.signal);
          loadedConfig = response.configuration;
          if (loadedConfig.motorcycleSlug) slug = loadedConfig.motorcycleSlug;
        }

        const boot = await apiGet<ConfiguratorBootstrap>(`/api/motorcycles/${encodeURIComponent(slug)}/configurator`, controller.signal);
        if (controller.signal.aborted) return;

        let initialParts = { ...boot.originals };
        let initialDecor: string | null = null;
        let initialName = '';
        let initialNotes = '';
        let initialSavedId: string | null = null;
        let restoredDraft = false;

        if (loadedConfig) {
          initialParts = normalizeParts(loadedConfig.parts, boot);
          initialDecor = loadedConfig.decorId && boot.decors.some((d) => d.id === loadedConfig?.decorId) ? loadedConfig.decorId : null;
          initialName = loadedConfig.name;
          initialNotes = loadedConfig.notes ?? '';
          initialSavedId = loadedConfig.id;
        }

        if (params.get('restore') === '1') {
          const raw = sessionStorage.getItem(PENDING_KEY);
          sessionStorage.removeItem(PENDING_KEY);
          if (raw) {
            try {
              const draft = JSON.parse(raw) as PendingDraft;
              if (draft && draft.slug === boot.motorcycle.slug) {
                initialParts = normalizeParts(draft.parts, boot);
                initialDecor = draft.decorId && boot.decors.some((d) => d.id === draft.decorId) ? draft.decorId : null;
                initialName = typeof draft.name === 'string' ? draft.name : '';
                initialNotes = typeof draft.notes === 'string' ? draft.notes : '';
                initialSavedId = typeof draft.savedConfigId === 'string' ? draft.savedConfigId : null;
                restoredDraft = true;
              }
            } catch {
              /* ignore a broken draft */
            }
          }
          window.history.replaceState({}, '', `/konfigurator?motorrad=${encodeURIComponent(boot.motorcycle.slug)}`);
        }

        const slotParam = params.get('slot');
        const initialSlot: PartSlot = slotParam && boot.slots.some((slot) => slot.key === slotParam) ? (slotParam as PartSlot) : 'exhaust';

        setBootstrap(boot);
        setParts(initialParts);
        setDecorId(initialDecor);
        setConfigName(initialName);
        setNotes(initialNotes);
        setSavedConfigId(initialSavedId);
        setHistory([]);
        setActiveTab('parts');
        setActiveSlot(initialSlot);
        setSelectionSlot(loadedConfig || params.get('restore') === '1' ? null : initialSlot);
        setFocusPartId(initialParts[initialSlot] ?? null);
        setMobileTab('parts');
        setCameraRequest({ preset: 'home', nonce: nextNonce() });
        setLoadState('ready');

        if (restoredDraft) toast('Dein Entwurf wurde nach der Anmeldung wiederhergestellt.', 'success');
        if (params.get('speichern') === '1') {
          window.setTimeout(() => setSaveOpen(true), 250);
          window.history.replaceState({}, '', `/konfigurator?motorrad=${encodeURIComponent(boot.motorcycle.slug)}`);
        }
      } catch (error) {
        if (isAbortError(error)) return;
        setLoadErrorStatus(error instanceof ApiError ? error.status : 0);
        setLoadError(errorMessage(error));
        setLoadState('error');
      }
    };

    void load();
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toast]);

  /* --------------------------- Derived state ------------------------- */

  const partById = useMemo(() => new Map((bootstrap?.parts ?? []).map((part) => [part.id, part])), [bootstrap]);

  const visuals = useMemo<VisualsMap>(() => {
    const map: VisualsMap = {};
    for (const slot of ['tires', 'wheels', 'brakes', 'suspension', 'handlebar', 'mirrors', 'lighting', 'bodywork', 'seat', 'exhaust', 'fender', 'drivetrain']) {
      const partId = parts[slot] ?? null;
      map[slot] = partId ? partById.get(partId)?.visualKey ?? null : null;
    }
    return map;
  }, [parts, partById]);

  const decorStyle = useMemo<DecorStyle | null>(() => {
    if (!decorId || !bootstrap) return null;
    const decor = bootstrap.decors.find((item) => item.id === decorId);
    return decor
      ? { primaryColor: decor.primaryColor, secondaryColor: decor.secondaryColor, accentColor: decor.accentColor, pattern: decor.pattern }
      : null;
  }, [decorId, bootstrap]);

  const activeSlotDef = useMemo(() => bootstrap?.slots.find((slot) => slot.key === activeSlot) ?? null, [bootstrap, activeSlot]);
  const focusPart = useMemo(() => (focusPartId ? partById.get(focusPartId) ?? null : null), [focusPartId, partById]);
  const installedPart = activeSlot ? (parts[activeSlot] ? partById.get(parts[activeSlot] as string) ?? null : null) : null;
  const focusCompat = focusPart ? compatOf(focusPart) : null;
  const installedCompat = installedPart ? compatOf(installedPart) : null;

  const slotParts = useMemo(() => {
    if (!bootstrap || !activeSlot) return [];
    return bootstrap.parts.filter((part) => part.slot === activeSlot);
  }, [bootstrap, activeSlot]);

  const manufacturerOptions = useMemo(
    () => Array.from(new Set(slotParts.map((part) => part.manufacturer))).sort((a, b) => a.localeCompare(b, 'de')),
    [slotParts],
  );

  const visibleParts = useMemo(
    () =>
      slotParts.filter((part) => {
        if (manufacturerFilter !== 'all' && part.manufacturer !== manufacturerFilter) return false;
        if (onlyCompatible && !compatOf(part).installable) return false;
        return true;
      }),
    [slotParts, manufacturerFilter, onlyCompatible],
  );

  const changes = useMemo<ChangeEntry[]>(() => {
    if (!bootstrap) return [];
    const list: ChangeEntry[] = [];
    for (const slot of bootstrap.slots) {
      const original = bootstrap.originals[slot.key] ?? null;
      const current = parts[slot.key] ?? null;
      if (original === current) continue;
      list.push({
        key: slot.key,
        slot: slot.key,
        label: slot.label,
        from: shortPartName(bootstrap.parts, original),
        to: shortPartName(bootstrap.parts, current),
      });
    }
    if (decorId !== null) {
      const decor = bootstrap.decors.find((item) => item.id === decorId);
      if (decor) {
        list.push({
          key: 'decor',
          slot: null,
          label: 'Dekor',
          from: 'Original-Lackierung',
          to: decor.name,
        });
      }
    }
    return list;
  }, [bootstrap, parts, decorId]);

  const changesRef = useRef(changes);
  changesRef.current = changes;

  const specRows = useMemo(() => {
    if (!bootstrap) return [];
    const specs = bootstrap.motorcycle.specs;
    return [
      { key: 'powerKw', label: 'Leistung', unit: 'kW', value: specs.powerKw },
      { key: 'torqueNm', label: 'Drehmoment', unit: 'Nm', value: specs.torqueNm },
      { key: 'weightKg', label: 'Gewicht', unit: 'kg', value: specs.weightKg },
      { key: 'topSpeedKmh', label: 'Höchstgeschwindigkeit', unit: 'km/h', value: specs.topSpeedKmh },
    ];
  }, [bootstrap]);

  const currentDecor = useMemo<Decor | null>(() => {
    if (!bootstrap || !decorId) return null;
    return bootstrap.decors.find((item) => item.id === decorId) ?? null;
  }, [bootstrap, decorId]);

  const compatReady = Boolean(bootstrap?.motorcycle.compatibilityReady);
  const canUndo = history.length > 0;
  const hasChanges = changes.length > 0;
  const slotChanged = Boolean(activeSlot && bootstrap && (parts[activeSlot] ?? null) !== (bootstrap.originals[activeSlot] ?? null));
  const detailSlot = selectionSlot && selectionSlot !== 'engine' ? selectionSlot : null;

  /* ------------------------------ Effects ---------------------------- */

  useEffect(() => {
    if (activeTab === 'parts' && activeSlot) {
      setFocusPartId(parts[activeSlot] ?? null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parts, activeSlot, activeTab]);

  useEffect(() => {
    setManufacturerFilter('all');
  }, [activeSlot]);

  /* ------------------------------ Helpers ---------------------------- */

  const isMobile = () => typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches;

  const doCamera = useCallback((preset: CameraPresetName, slot?: string | null) => {
    setCameraRequest({ preset, nonce: nextNonce(), slot: slot ?? null });
  }, []);

  const pushHistory = () => {
    setHistory((current) => [...current.slice(-29), { parts: { ...partsRef.current }, decorId: decorRef.current }]);
  };

  const clearDraftAndGoToLogin = () => {
    if (!bootstrap) return;
    const draft: PendingDraft = {
      slug: bootstrap.motorcycle.slug,
      parts,
      decorId,
      name: configName,
      notes,
      savedConfigId,
    };
    try {
      sessionStorage.setItem(PENDING_KEY, JSON.stringify(draft));
    } catch {
      /* sessionStorage can be unavailable in private modes */
    }
    setSaveOpen(false);
    navigate(`/anmelden?weiter=${encodeURIComponent(`/konfigurator?motorrad=${bootstrap.motorcycle.slug}&restore=1`)}`);
  };

  const selectSlot = (slot: PartSlot) => {
    setActiveTab('parts');
    setActiveSlot(slot);
    setSelectionSlot(slot);
    setFocusPartId(parts[slot] ?? null);
    if (isMobile()) setMobileTab('parts');
  };

  const handleSelectFrom3d = useCallback(
    (slot: string) => {
      setActiveTab('parts');
      setActiveSlot(slot as PartSlot);
      setSelectionSlot(slot);
      setFocusPartId(partsRef.current[slot] ?? null);
      if (isMobile()) setMobileTab('parts');
    },
    [],
  );

  const openPartDetails = (part: Part) => {
    setFocusPartId(part.id);
    if (isMobile()) setMobileTab('details');
  };

  const installPart = (part: Part) => {
    const compat = compatOf(part);
    if (!compat.installable) {
      toast(`${part.name} kann nicht eingebaut werden: ${compat.label}.`, 'error');
      return;
    }
    if (parts[part.slot] === part.id) return;
    pushHistory();
    setParts((current) => ({ ...current, [part.slot]: part.id }));
    setActiveTab('parts');
    setActiveSlot(part.slot);
    setSelectionSlot(part.slot);
    setFocusPartId(part.id);
    toast(`${part.name} eingebaut.`, 'success');
  };

  const removePart = (slot: PartSlot) => {
    if (!parts[slot]) return;
    pushHistory();
    setParts((current) => ({ ...current, [slot]: null }));
    setSelectionSlot(slot);
    setFocusPartId(null);
    toast('Bauteil ausgebaut. Du kannst es über die Liste wieder einbauen.', 'info');
  };

  const resetSlot = (slot: PartSlot) => {
    if (!bootstrap) return;
    const original = bootstrap.originals[slot] ?? null;
    if ((parts[slot] ?? null) === original) return;
    pushHistory();
    setParts((current) => ({ ...current, [slot]: original }));
    setSelectionSlot(slot);
    setFocusPartId(original);
    toast('Bauteil auf den Originalzustand zurückgesetzt.', 'info');
  };

  const applyDecor = (nextDecorId: string | null) => {
    if (decorRef.current === nextDecorId) return;
    pushHistory();
    setDecorId(nextDecorId);
    setSelectionSlot(null);
    const decor = bootstrap?.decors.find((item) => item.id === nextDecorId);
    toast(nextDecorId === null ? 'Original-Lackierung aktiv.' : `Dekor „${decor?.name ?? ''}“ angewendet.`, 'success');
  };

  const undo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((current) => current.slice(0, -1));
    setParts(previous.parts);
    setDecorId(previous.decorId);
    toast('Letzte Änderung rückgängig gemacht.', 'info');
  };

  const resetAll = () => {
    if (!bootstrap || changesRef.current.length === 0) return;
    pushHistory();
    setParts({ ...bootstrap.originals });
    setDecorId(null);
    setSelectionSlot(null);
    setActiveTab('parts');
    toast('Originalzustand wiederhergestellt. Mit „Rückgängig“ holst du deine Änderung zurück.', 'info');
  };

  const restoreChange = (change: ChangeEntry) => {
    if (!bootstrap) return;
    if (change.key === 'decor') {
      applyDecor(null);
      return;
    }
    resetSlot(change.key as PartSlot);
  };

  const beginSave = () => {
    if (!bootstrap) return;
    if (!compatReady) {
      toast('Speichern ist erst möglich, wenn für dieses Modell Kompatibilitätsdaten gepflegt sind.', 'error');
      return;
    }
    if (!user) {
      clearDraftAndGoToLogin();
      toast('Bitte melde dich an. Dein Entwurf wird danach wiederhergestellt.', 'info');
      return;
    }
    setSaveName(configName || `${bootstrap.motorcycle.name} – Variante`);
    setSaveNotes(notes);
    setSaveAsNew(false);
    setSaveError(null);
    setSaveOpen(true);
  };

  const submitSave = async () => {
    if (!bootstrap) return;
    const name = saveName.trim();
    if (name.length < 2) {
      setSaveError('Bitte gib einen Namen mit mindestens 2 Zeichen ein.');
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      const payload = { name, notes: saveNotes.trim() ? saveNotes.trim() : null, parts, decorId };
      let response: { configuration: Configuration };
      if (savedConfigId && !saveAsNew) {
        response = await apiPut<{ configuration: Configuration }>(`/api/configurations/${savedConfigId}`, payload);
      } else {
        response = await apiPost<{ configuration: Configuration }>('/api/configurations', { ...payload, motorcycleId: bootstrap.motorcycle.id });
      }
      const configuration = response.configuration;
      setSavedConfigId(configuration.id);
      setConfigName(configuration.name);
      setNotes(configuration.notes ?? '');
      setSaveOpen(false);
      window.history.replaceState(
        {},
        '',
        `/konfigurator?motorrad=${encodeURIComponent(bootstrap.motorcycle.slug)}&konfiguration=${encodeURIComponent(configuration.id)}`,
      );
      toast(saveAsNew || !savedConfigId ? `Konfiguration „${configuration.name}“ gespeichert.` : 'Änderungen gespeichert.', 'success');
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        clearDraftAndGoToLogin();
        return;
      }
      setSaveError(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  /* --------------------------- Loading / error ----------------------- */

  if (loadState !== 'ready' || !bootstrap) {
    if (loadState === 'loading') {
      return (
        <div className="configurator configurator--center">
          <LoadingBlock label="Konfigurator und 3D-Modell werden geladen …" />
        </div>
      );
    }
    const isAuthError = loadErrorStatus === 401 || loadErrorStatus === 403;
    const next = encodeURIComponent(`/konfigurator${window.location.search}`);
    return (
      <div className="configurator configurator--center">
        <div className="cfg-fatal">
          <span className="eyebrow eyebrow--plain">Konfigurator</span>
          <h1 className="display-md">{isAuthError ? 'Anmeldung erforderlich' : 'Konfigurator konnte nicht geöffnet werden'}</h1>
          <p className="muted">
            {isAuthError
              ? 'Diese gespeicherte Konfiguration gehört zu einem Konto. Bitte melde dich mit dem passenden Konto an.'
              : loadError ?? 'Das Motorrad oder die Konfiguration wurde nicht gefunden.'}
          </p>
          <div className="form-actions">
            {isAuthError ? (
              <Link to={`/anmelden?weiter=${next}`} className="btn btn--primary">
                Anmelden
              </Link>
            ) : (
              <Link to="/konfigurator" className="btn btn--primary">
                Testträger öffnen
              </Link>
            )}
            <Link to="/motorraeder" className="btn btn--secondary">
              Zum Katalog
            </Link>
            <Link to="/" className="btn btn--ghost">
              Zur Startseite
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const motorcycle = bootstrap.motorcycle;
  const modelKit = hasModelKit(motorcycle.slug);
  const decorMismatch = activeTab === 'decor' && !decorId;

  /* ------------------------------ Render ----------------------------- */

  return (
    <div className="configurator">
      <header className="cfg-topbar">
        <div className="cfg-topbar__left">
          <Logo />
          <span className="cfg-topbar__divider" aria-hidden="true" />
          <div className="cfg-topbar__title">
            <span className="mono">
              Konfigurator{configName ? ` · ${configName}` : ''}
            </span>
            <strong>{motorcycle.name}</strong>
          </div>
        </div>
        <div className="cfg-topbar__actions">
          {!compatReady && <span className="badge cfg-topbar__viewonly">Nur Ansicht</span>}
          {savedConfigId && user && <span className="badge badge--ok cfg-topbar__saved">Gespeichert</span>}
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={undo}
            disabled={!canUndo}
            title="Letzte Änderung rückgängig machen"
            aria-label="Rückgängig"
          >
            <Undo2 size={16} />
            <span className="cfg-hide-sm">Rückgängig</span>
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={resetAll}
            disabled={!hasChanges}
            title="Auf Originalzustand zurücksetzen"
            aria-label="Originalzustand wiederherstellen"
          >
            <RotateCcw size={16} />
            <span className="cfg-hide-sm">Original</span>
          </button>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={beginSave}
            disabled={!compatReady}
            title={compatReady ? 'Konfiguration speichern' : 'Speichern erst mit gepflegten Kompatibilitätsdaten möglich'}
          >
            <Save size={16} />
            <span>Speichern</span>
          </button>
        </div>
      </header>

      <div className="cfg-workspace">
        {/* ----------------------------- Left ---------------------------- */}
        <aside className="cfg-left" data-mobile-visible={mobileTab === 'parts'}>
          <div className="cfg-left__head">
            <div className="cfg-tabs" role="tablist" aria-label="Konfigurator-Bereiche">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'parts'}
                className={`cfg-tab ${activeTab === 'parts' ? 'is-active' : ''}`}
                onClick={() => setActiveTab('parts')}
              >
                <Layers size={15} /> Bauteile
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'decor'}
                className={`cfg-tab ${activeTab === 'decor' ? 'is-active' : ''}`}
                onClick={() => {
                  setActiveTab('decor');
                  setSelectionSlot(null);
                }}
              >
                <Palette size={15} /> Dekor <span className="cfg-tab__count">{bootstrap.decors.length}</span>
              </button>
            </div>
            <p className="cfg-left__hint">
              {activeTab === 'parts'
                ? modelKit && viewMode === 'photo'
                  ? 'Kategorie wählen und Bauteil einbauen – sichtbar im 3D-Modell.'
                  : 'Bauteil im 3D-Modell anklicken oder Kategorie wählen.'
                : 'Dekor wird im 3D-Modell angezeigt – die Vorschau wechselt beim Auswählen automatisch.'}
            </p>
          </div>

          {activeTab === 'parts' ? (
            <>
              <div className="cfg-categories">
                {SLOT_GROUPS.map((group) => (
                  <div className="cfg-group" key={group.key}>
                    <span className="cfg-group__label">{group.label}</span>
                    <div className="cfg-slot-grid">
                      {group.slots.map((slotKey) => {
                        const slotDef = bootstrap.slots.find((slot) => slot.key === slotKey);
                        if (!slotDef) return null;
                        const changed = (parts[slotKey] ?? null) !== (bootstrap.originals[slotKey] ?? null);
                        const isActive = activeSlot === slotKey;
                        return (
                          <button
                            key={slotKey}
                            type="button"
                            className={`cfg-slot ${isActive ? 'is-active' : ''} ${changed ? 'is-changed' : ''}`}
                            onClick={() => selectSlot(slotKey)}
                            aria-pressed={isActive}
                          >
                            <span>{slotDef.label}</span>
                            {changed && <i className="cfg-slot__dot" aria-label="geändert" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="cfg-parts">
                <div className="cfg-parts__head">
                  <div>
                    <span className="mono muted">Kategorie</span>
                    <h2>{activeSlotDef?.label ?? 'Bauteil'}</h2>
                  </div>
                  <span className="cfg-parts__count">
                    {visibleParts.length} / {slotParts.length}
                  </span>
                </div>

                {activeSlotDef && !activeSlotDef.selectableIn3d && (
                  <p className="cfg-inline-note">
                    <Info size={14} /> Dieser Bereich ist im 3D-Modell nicht als eigenes Bauteil verbaut. Die Teile dienen der
                    Information und Kompatibilitätsprüfung.
                  </p>
                )}

                {!compatReady && (
                  <p className="cfg-inline-note cfg-inline-note--warn">
                    <Lock size={14} /> Für {motorcycle.name} fehlen Kompatibilitätsdaten. Teile bleiben auf „unbekannt“ und lassen sich
                    nicht einbauen.
                  </p>
                )}

                <div className="cfg-filters">
                  <label className="field cfg-filters__select">
                    <span className="sr-only">Hersteller filtern</span>
                    <select className="select" value={manufacturerFilter} onChange={(event) => setManufacturerFilter(event.target.value)}>
                      <option value="all">Alle Hersteller</option>
                      {manufacturerOptions.map((manufacturer) => (
                        <option key={manufacturer} value={manufacturer}>
                          {manufacturer}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="cfg-check">
                    <input type="checkbox" checked={onlyCompatible} onChange={(event) => setOnlyCompatible(event.target.checked)} />
                    <span>Nur einbaubare Teile</span>
                  </label>
                </div>

                <div className="cfg-parts__list">
                  {visibleParts.length === 0 ? (
                    <div className="cfg-empty cfg-empty--small">
                      <h3>Keine Teile für diesen Filter</h3>
                      <p>Setze den Herstellerfilter zurück oder zeige auch nicht einbaubare Teile an.</p>
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        onClick={() => {
                          setManufacturerFilter('all');
                          setOnlyCompatible(false);
                        }}
                      >
                        Filter zurücksetzen
                      </button>
                    </div>
                  ) : (
                    visibleParts.map((part) => {
                      const compat = compatOf(part);
                      const isInstalled = parts[part.slot] === part.id;
                      const isFocused = focusPartId === part.id;
                      return (
                        <div
                          key={part.id}
                          className={`cfg-part ${isFocused ? 'is-focused' : ''} ${isInstalled ? 'is-installed' : ''}`.trim()}
                        >
                          <button type="button" className="cfg-part__main" onClick={() => openPartDetails(part)} aria-pressed={isFocused}>
                            <span className="cfg-part__title">
                              {part.name}
                              {part.isOriginal && <span className="cfg-part__original">Original</span>}
                            </span>
                            <span className="cfg-part__meta">{part.manufacturer}</span>
                            <span className="cfg-part__badges">
                              <CompatBadge status={compat.status} label={compat.label} />
                              {isInstalled && (
                                <span className="badge badge--solid">
                                  <Check size={11} /> Verbaut
                                </span>
                              )}
                            </span>
                          </button>
                          <div className="cfg-part__action">
                            <button
                              type="button"
                              className={`btn btn--sm ${isInstalled ? 'btn--secondary' : 'btn--primary'}`}
                              disabled={isInstalled || !compat.installable}
                              onClick={(event) => {
                                event.stopPropagation();
                                installPart(part);
                              }}
                              title={
                                isInstalled
                                  ? 'Dieses Bauteil ist bereits eingebaut.'
                                  : compat.installable
                                    ? `${part.name} einbauen`
                                    : `Nicht einbaubar: ${compat.label}`
                              }
                            >
                              {isInstalled ? (
                                <>
                                  <Check size={14} /> Verbaut
                                </>
                              ) : compat.installable ? (
                                <>
                                  <Plus size={14} /> Einbauen
                                </>
                              ) : (
                                <>
                                  <Lock size={13} /> Gesperrt
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="cfg-decors">
              <button
                type="button"
                className={`cfg-decor ${decorId === null ? 'is-active' : ''}`}
                onClick={() => applyDecor(null)}
                aria-pressed={decorId === null}
              >
                <span className="cfg-decor__swatches" aria-hidden="true">
                  {ORIGINAL_SWATCHES.map((color) => (
                    <i key={color} style={{ background: color }} />
                  ))}
                </span>
                <span className="cfg-decor__text">
                  <strong>Original-Lackierung</strong>
                  <small>Grau-Blau, ohne zusätzliches Dekor</small>
                </span>
                {decorId === null && <Check size={17} className="cfg-decor__check" />}
              </button>

              {bootstrap.decors.length === 0 ? (
                <div className="cfg-empty cfg-empty--small">
                  <h3>Keine Dekore hinterlegt</h3>
                  <p>
                    Dekore gelten immer für ein bestimmtes Motorrad. Für {motorcycle.name} sind noch keine Dekore gepflegt.
                  </p>
                </div>
              ) : (
                bootstrap.decors.map((decor) => (
                  <button
                    key={decor.id}
                    type="button"
                    className={`cfg-decor ${decorId === decor.id ? 'is-active' : ''}`}
                    onClick={() => applyDecor(decor.id)}
                    aria-pressed={decorId === decor.id}
                  >
                    <span className="cfg-decor__swatches" aria-hidden="true">
                      <i style={{ background: decor.primaryColor }} />
                      <i style={{ background: decor.secondaryColor }} />
                      <i style={{ background: decor.accentColor }} />
                    </span>
                    <span className="cfg-decor__text">
                      <strong>{decor.name}</strong>
                      <small>{decor.description}</small>
                      <span className="cfg-decor__tags">
                        <span className="badge badge--warn">Demo-Dekor</span>
                        <span className="badge">{PATTERN_LABELS[decor.pattern] ?? decor.pattern}</span>
                      </span>
                    </span>
                    {decorId === decor.id && <Check size={17} className="cfg-decor__check" />}
                  </button>
                ))
              )}
              <p className="cfg-inline-note">
                <Info size={14} /> Dekore sind modellspezifisch. Neue Dekore werden im Adminbereich einem Motorrad zugeordnet.
              </p>
            </div>
          )}
        </aside>

        {/* ---------------------------- Center --------------------------- */}
        <section className="cfg-center" aria-label="3D-Ansicht">
          <div className="cfg-viewport scene-frame">
            {modelKit && viewMode === 'photo' ? (
              <BikePhoto3D
                className="cfg-photo"
                src={modelPhotoPath(motorcycle.slug)}
                alt={`${motorcycle.name} – 3D-Foto`}
                intensity={16}
              />
            ) : (
              <BikeViewer
                modelSlug={motorcycle.slug}
                visuals={visuals}
                decor={decorStyle}
                selectedSlot={selectionSlot}
                onSelectSlot={handleSelectFrom3d}
                cameraRequest={cameraRequest}
              />
            )}

            <div className="cfg-viewport__top">
              <div className="cfg-viewport__ident">
                <span className="badge badge--accent" title={modelKit ? motorcycle.name : 'Neutraler Testträger TM-101'}>
                  <span className="status-dot" />{' '}
                  {modelKit ? (viewMode === 'photo' ? '3D-Foto' : '3D-Modell') : '3D-Testträger TM-01'}
                </span>
                <span className="badge">
                  {bootstrap.slots.filter((slot) => slot.selectableIn3d && (parts[slot.key] ?? null) !== null).length} / 12 Bauteile
                  verbaut
                </span>
              </div>
              <div className="cfg-viewport__topright">
                <span className={`badge ${compatReady ? 'badge--warn' : ''}`}>
                  {compatReady ? 'Testregeln aktiv · nicht geprüft' : 'Nur Ansicht · Kompatibilität unbekannt'}
                </span>
                {modelKit && (
                  <div className="cfg-view-toggle" role="group" aria-label="Ansicht wählen">
                    <button
                      type="button"
                      className={viewMode === 'photo' ? 'is-active' : ''}
                      aria-pressed={viewMode === 'photo'}
                      onClick={() => setViewMode('photo')}
                    >
                      3D-Foto
                    </button>
                    <button
                      type="button"
                      className={viewMode === '3d' ? 'is-active' : ''}
                      aria-pressed={viewMode === '3d'}
                      onClick={() => setViewMode('3d')}
                    >
                      3D-Modell
                    </button>
                  </div>
                )}
              </div>
            </div>

            {(!modelKit || viewMode === '3d') && (
              <div className="cfg-camera" role="group" aria-label="Kameraperspektiven">
                {VIEW_BUTTONS.map((view) => (
                  <button
                    key={view.preset}
                    type="button"
                    className={`cfg-camera__btn ${view.preset === 'home' ? 'cfg-camera__btn--home' : ''}`}
                    onClick={() => doCamera(view.preset)}
                  >
                    {view.label}
                  </button>
                ))}
                <span className="cfg-camera__sep" aria-hidden="true" />
                <button
                  type="button"
                  className="cfg-camera__btn cfg-camera__btn--detail"
                  onClick={() => doCamera('detail', detailSlot ?? activeSlot)}
                  disabled={!detailSlot && (!activeSlot || activeSlot === 'engine')}
                  title="Nahansicht des ausgewählten Bauteils"
                >
                  <Focus size={14} /> Bauteil
                </button>
              </div>
            )}

            <div className="cfg-viewport__hint">
              <span>
                {modelKit && viewMode === 'photo'
                  ? changes.length > 0
                    ? `${changes.length} Änderung${changes.length === 1 ? '' : 'en'} aktiv – auf „3D-Modell“ wechseln, um sie zu sehen · Mauszeiger neigt das Foto`
                    : 'Foto-Ansicht · Mauszeiger neigt das Motorrad · 3D-Modell für Bauteile, Dekore & Perspektiven'
                  : 'Bauteil anklicken · ziehen zum Drehen · Mausrad / Pinch zum Zoomen'}
              </span>
            </div>
          </div>

          <div className="cfg-centerbar">
            <div className="cfg-centerbar__notice">
              <Info size={14} />
              <span>
                {modelKit
                  ? viewMode === 'photo'
                    ? `Freigestelltes Foto des ${motorcycle.name} in 3D-Ansicht. Für Bauteil-Picking, Dekore und Kameraperspektiven auf „3D-Modell“ wechseln – das Modell ist eine prozedurale Näherung. ${compatReady ? 'Demo-Regeln: nicht technisch geprüft.' : 'Nur Ansicht – Kompatibilitätsdaten fehlen.'}`
                    : `Detailliertes 3D-Modell des ${motorcycle.name}. ${compatReady ? 'Gezeigt werden die Demo-Regeln – nicht technisch geprüft.' : 'Nur Ansicht – für dieses Modell fehlen Kompatibilitätsdaten.'}`
                  : bootstrap.notes.modelNotice}
              </span>
            </div>
            <div className="cfg-centerbar__meta">
              <span className="mono">{visualsIdentity(parts, modelKit)}</span>
            </div>
          </div>
        </section>

        {/* -------------------------- Mobile tabs ------------------------ */}
        <div className="cfg-mobile-tabs" role="tablist" aria-label="Konfigurator-Ansicht">
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'parts'}
            className={`cfg-mobile-tab ${mobileTab === 'parts' ? 'is-active' : ''}`}
            onClick={() => setMobileTab('parts')}
          >
            <Layers size={16} /> Bauteile &amp; Dekor
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'details'}
            className={`cfg-mobile-tab ${mobileTab === 'details' ? 'is-active' : ''}`}
            onClick={() => setMobileTab('details')}
          >
            <SlidersHorizontal size={16} /> Auswahl &amp; Vergleich
            {hasChanges && <span className="cfg-mobile-tab__count">{changes.length}</span>}
          </button>
        </div>

        {/* ----------------------------- Right --------------------------- */}
        <aside className="cfg-right" data-mobile-visible={mobileTab === 'details'}>
          <div className="cfg-right__head">
            <span className="eyebrow eyebrow--plain">Auswahl &amp; Vergleich</span>
            <span className="mono muted">{activeSlotDef?.label ?? 'Übersicht'}</span>
          </div>

          <div className="cfg-right__scroll">
            {activeTab === 'decor' || decorMismatch ? (
              <div className="cfg-partinfo">
                <div className="row row--between">
                  <span className="mono muted">Dekor</span>
                  {currentDecor ? <span className="badge badge--warn">Demo-Dekor</span> : <span className="badge">Original</span>}
                </div>
                <h3>{currentDecor ? currentDecor.name : 'Original-Lackierung'}</h3>
                <p className="cfg-partinfo__desc">
                  {currentDecor
                    ? currentDecor.description
                    : modelKit
                      ? 'Das Modell bleibt in der werkseitigen Lackierung. Wähle links ein Dekor, um Tank und Verkleidung zu verändern.'
                      : 'Der Testträger bleibt in der neutralen grau-blauen Werkslackierung. Wähle links ein Dekor, um Tank und Verkleidung zu verändern.'}
                </p>
                {currentDecor && (
                  <>
                    <div className="cfg-decor-preview" aria-hidden="true">
                      <span style={{ background: currentDecor.primaryColor }} />
                      <span style={{ background: currentDecor.secondaryColor }} />
                      <span style={{ background: currentDecor.accentColor }} />
                    </div>
                    <dl className="cfg-kv">
                      <div>
                        <dt>Muster</dt>
                        <dd>{PATTERN_LABELS[currentDecor.pattern] ?? currentDecor.pattern}</dd>
                      </div>
                      <div>
                        <dt>Farbwerte</dt>
                        <dd>{`${currentDecor.primaryColor} · ${currentDecor.secondaryColor} · ${currentDecor.accentColor}`}</dd>
                      </div>
                      <div>
                        <dt>Datenstatus</dt>
                        <dd>Demo-Dekor · nicht technisch geprüft</dd>
                      </div>
                      <div>
                        <dt>Quelle</dt>
                        <dd>{currentDecor.dataSource}</dd>
                      </div>
                    </dl>
                    <div className="cfg-partinfo__actions">
                      <button type="button" className="btn btn--secondary" onClick={() => applyDecor(null)}>
                        <RotateCcw size={15} /> Original-Lackierung
                      </button>
                    </div>
                  </>
                )}
                <div className="cfg-compatbox cfg-compatbox--demo">
                  <strong>Modellspezifisches Dekor</strong>
                  <p>
                    Dieses Dekor ist {motorcycle.name} zugeordnet und wird auf dem 3D-Modell als Farb- und Musterwechsel dargestellt.
                    Es ist kein finales Design-Asset.
                  </p>
                </div>
              </div>
            ) : focusPart && activeSlotDef ? (
              <div className="cfg-partinfo">
                <div className="row row--between">
                  <span className="mono muted">{activeSlotDef.label}</span>
                  {focusCompat && <CompatBadge status={focusCompat.status} label={focusCompat.label} />}
                </div>
                <h3>{focusPart.name}</h3>
                <p className="cfg-partinfo__mfr">
                  {focusPart.manufacturer}
                  {focusPart.isOriginal ? ' · Originalbauteil' : ' · Alternativteil'}
                  {installedPart?.id === focusPart.id ? ' · aktuell verbaut' : ''}
                </p>
                <p className="cfg-partinfo__desc">{focusPart.description}</p>

                <dl className="cfg-kv">
                  <div>
                    <dt>Preis</dt>
                    <dd className={focusPart.priceCents === null ? 'is-missing' : ''}>{formatPrice(focusPart.priceCents, focusPart.currency)}</dd>
                  </div>
                  <div>
                    <dt>Technik</dt>
                    <dd>{focusPart.technicalNotes ?? 'Keine technischen Angaben hinterlegt.'}</dd>
                  </div>
                  <div>
                    <dt>Datenstatus</dt>
                    <dd>{VERIFICATION_LABELS[focusPart.verificationStatus]}</dd>
                  </div>
                  <div>
                    <dt>Quelle</dt>
                    <dd>{focusPart.dataSource}</dd>
                  </div>
                </dl>

                {focusCompat && (
                  <div className={`cfg-compatbox cfg-compatbox--${focusCompat.status}`}>
                    <strong>{focusCompat.label}</strong>
                    <p>{focusCompat.description}</p>
                    {focusCompat.note && <p className="cfg-compatbox__note">{focusCompat.note}</p>}
                    {focusCompat.source && <span className="mono">Quelle: {focusCompat.source}</span>}
                  </div>
                )}

                <div className="cfg-partinfo__actions">
                  {installedPart?.id !== focusPart.id ? (
                    <button
                      type="button"
                      className="btn btn--primary"
                      onClick={() => installPart(focusPart)}
                      disabled={!focusCompat?.installable}
                      title={focusCompat?.installable ? 'Bauteil einbauen' : 'Einbau nicht erlaubt'}
                    >
                      {focusCompat?.installable ? <Plus size={16} /> : <Lock size={15} />}
                      {focusCompat?.installable ? 'Einbauen' : 'Einbau nicht erlaubt'}
                    </button>
                  ) : (
                    <span className="badge badge--solid cfg-installed-badge">
                      <Check size={12} /> Verbaut
                    </span>
                  )}
                  {installedPart && activeSlot && (
                    <button type="button" className="btn btn--secondary" onClick={() => removePart(activeSlot)}>
                      <Minus size={15} /> Entfernen
                    </button>
                  )}
                  {activeSlot && slotChanged && (
                    <button type="button" className="btn btn--ghost" onClick={() => resetSlot(activeSlot)}>
                      <RotateCcw size={15} /> Original
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="cfg-partinfo">
                <div className="row row--between">
                  <span className="mono muted">{activeSlotDef?.label ?? 'Bauteil'}</span>
                  {installedCompat && <CompatBadge status={installedCompat.status} label={installedCompat.label} />}
                </div>
                {activeSlot && (parts[activeSlot] ?? null) === null ? (
                  <>
                    <h3>Bauteil ist ausgebaut</h3>
                    <p className="cfg-partinfo__desc">
                      Für diesen Platz ist derzeit kein Bauteil eingebaut. Wähle links ein passendes Teil oder setze das Originalbauteil
                      wieder ein.
                    </p>
                    {bootstrap.originals[activeSlot] && (
                      <div className="cfg-partinfo__actions">
                        <button type="button" className="btn btn--primary" onClick={() => resetSlot(activeSlot)}>
                          <RotateCcw size={15} /> Original einbauen
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <h3>Bauteil auswählen</h3>
                    <p className="cfg-partinfo__desc">
                      Klicke ein Bauteil im 3D-Modell an oder wähle links eine Kategorie und ein Teil aus. Hier erscheinen Beschreibung,
                      Kompatibilität und Preisangabe.
                    </p>
                  </>
                )}
              </div>
            )}

            {!compatReady && (
              <div className="cfg-inline-note cfg-inline-note--warn cfg-right__notice">
                <Lock size={14} />
                <span>
                  Speichern ist deaktiviert: Für {motorcycle.name} fehlen Kompatibilitätsregeln. Die 3D-Ansicht zeigt{' '}
                  {modelKit ? 'das detaillierte Modell im Serienzustand ohne Teileaustausch' : 'den Testträger zur Orientierung, nicht das reale Fahrzeug'}.
                </span>
              </div>
            )}

            {/* Changes */}
            <section className="cfg-block">
              <div className="cfg-block__head">
                <h3>Änderungen</h3>
                <span className="badge">{changes.length === 0 ? 'Originalzustand' : `${changes.length} geändert`}</span>
              </div>
              {changes.length === 0 ? (
                <p className="cfg-block__empty">
                  Noch keine Änderungen. Das Modell entspricht dem Ausgangszustand.
                  {configName ? ` Gespeicherte Variante: „${configName}“.` : ''}
                </p>
              ) : (
                <ul className="cfg-changes">
                  {changes.map((change) => (
                    <li key={change.key}>
                      <div className="cfg-change__text">
                        <span className="cfg-change__label">{change.label}</span>
                        <span className="cfg-change__value">
                          {change.from} <ChevronRight size={12} /> <strong>{change.to}</strong>
                        </span>
                      </div>
                      <button
                        type="button"
                        className="icon-btn cfg-change__reset"
                        onClick={() => restoreChange(change)}
                        title={`${change.label} auf Original zurücksetzen`}
                        aria-label={`${change.label} auf Original zurücksetzen`}
                      >
                        <RotateCcw size={15} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {hasChanges && (
                <div className="cfg-block__actions">
                  <button type="button" className="btn btn--ghost btn--sm" onClick={undo} disabled={!canUndo}>
                    <Undo2 size={14} /> Rückgängig
                  </button>
                  <button type="button" className="btn btn--ghost btn--sm" onClick={resetAll}>
                    <RotateCcw size={14} /> Alles zurücksetzen
                  </button>
                </div>
              )}
            </section>

            {/* Comparison */}
            <section className="cfg-block">
              <div className="cfg-block__head">
                <h3>Technischer Vergleich</h3>
                <span className="badge">Datenstatus: {QUALITY_LABELS[motorcycle.specQuality] ?? 'Unbekannt'}</span>
              </div>

              <div className="cfg-compare" role="table" aria-label="Vergleich Original und neue Konfiguration">
                <div className="cfg-compare__row cfg-compare__row--head" role="row">
                  <span role="columnheader">Kennwert</span>
                  <span role="columnheader">Original</span>
                  <span role="columnheader">Neu</span>
                </div>
                <div className="cfg-compare__row" role="row">
                  <span role="cell">Bauteile geändert</span>
                  <span role="cell">0</span>
                  <span role="cell" className={changes.filter((c) => c.slot).length > 0 ? 'is-accent' : ''}>
                    {changes.filter((c) => c.slot).length}
                  </span>
                </div>
                <div className="cfg-compare__row" role="row">
                  <span role="cell">Dekor</span>
                  <span role="cell">Original</span>
                  <span role="cell" className={currentDecor ? 'is-accent' : ''}>{currentDecor?.name ?? 'Original'}</span>
                </div>
                {specRows.map((row) => (
                  <div className="cfg-compare__row" role="row" key={row.key}>
                    <span role="cell">
                      {row.label}
                      {row.unit ? <small> ({row.unit})</small> : null}
                    </span>
                    <span role="cell" className={row.value === null ? 'is-missing' : ''}>
                      {row.value === null ? 'Nicht hinterlegt' : `${row.value} ${row.unit}`}
                    </span>
                    <span role="cell" className={row.value === null ? 'is-missing' : ''}>
                      {row.value === null ? 'Nicht hinterlegt' : `${row.value} ${row.unit}`}
                    </span>
                  </div>
                ))}
              </div>

              <div className="cfg-data-notice">
                <Info size={15} />
                <p>
                  {motorcycle.specs.powerKw !== null ||
                  motorcycle.specs.torqueNm !== null ||
                  motorcycle.specs.weightKg !== null ||
                  motorcycle.specs.topSpeedKmh !== null
                    ? `Quelle der Leistungswerte: ${motorcycle.specSource ?? 'nicht angegeben'} · ${QUALITY_LABELS[motorcycle.specQuality]}. Werte werden nicht aus Bauteilen hochgerechnet.`
                    : 'Keine belastbaren Leistungsdaten verfügbar. Es werden keine Schätzwerte für Leistung, Drehmoment, Gewicht oder Höchstgeschwindigkeit erzeugt.'}
                </p>
              </div>
              <p className="cfg-quality-legend">
                Herstellerangabe · Gemessen · Berechnete Schätzung · Unbekannt. In Phase 1 sind alle Leistungswerte unbekannt.
              </p>
            </section>
          </div>
        </aside>
      </div>

      {/* ---------------------------- Save modal ------------------------- */}
      <Modal
        open={saveOpen}
        onClose={() => {
          if (!saving) setSaveOpen(false);
        }}
        eyebrow="Konfiguration"
        title={savedConfigId && !saveAsNew ? 'Änderungen speichern' : 'Neue Variante speichern'}
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setSaveOpen(false)} disabled={saving}>
              Abbrechen
            </button>
            <button type="submit" form="cfg-save-form" className={`btn btn--primary ${saving ? 'is-loading' : ''}`} disabled={saving}>
              {saving ? 'Speichert …' : savedConfigId && !saveAsNew ? 'Änderungen speichern' : 'Variante speichern'}
            </button>
          </>
        }
      >
        <form
          id="cfg-save-form"
          className="stack"
          onSubmit={(event) => {
            event.preventDefault();
            void submitSave();
          }}
        >
          {saveError && (
            <div className="form-error" role="alert">
              {saveError}
            </div>
          )}
          <div className="field">
            <label className="field__label" htmlFor="cfg-save-name">
              Name der Variante <em>*</em>
            </label>
            <input
              id="cfg-save-name"
              className="input"
              value={saveName}
              onChange={(event) => setSaveName(event.target.value)}
              maxLength={80}
              placeholder="z. B. Stadt-Setup oder Variante A"
              autoFocus
            />
            <span className="field__hint">Mehrere Varianten desselben Motorrads bleiben getrennt voneinander erhalten.</span>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="cfg-save-notes">
              Notiz <small>optional</small>
            </label>
            <textarea
              id="cfg-save-notes"
              className="textarea"
              value={saveNotes}
              onChange={(event) => setSaveNotes(event.target.value)}
              maxLength={600}
              placeholder="Was ist das Ziel dieser Variante?"
              rows={3}
            />
          </div>
          {savedConfigId && (
            <label className="checkbox">
              <input type="checkbox" checked={saveAsNew} onChange={(event) => setSaveAsNew(event.target.checked)} />
              <span>Als neue Variante speichern (bisherige gespeicherte Konfiguration nicht überschreiben)</span>
            </label>
          )}
          <div className="form-info">
            <Info size={16} />
            <span>
              Gespeichert werden Motorrad, alle Bauteile, Dekor, Name und die Vergleichsübersicht. Die Server-API prüft jede Kombination
              erneut.
            </span>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function visualsIdentity(parts: Record<string, string | null>, modelKit: boolean): string {
  const count = Object.keys(parts).filter((key) => key !== 'engine' && parts[key]).length;
  return modelKit ? `${count} Bauteile im 3D-Modell` : `${count} Bauteile im Träger · TM-01`;
}
