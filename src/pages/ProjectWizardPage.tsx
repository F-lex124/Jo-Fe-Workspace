import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Camera,
  Check,
  CircleDashed,
  CloudUpload,
  FileCheck2,
  ImagePlus,
  Info,
  Lock,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  ApiError,
  BIKE_TYPES,
  MAX_IMAGE_BYTES,
  MAX_PROJECT_IMAGES,
  PERSPECTIVES,
  type Capabilities,
  type Project,
  type ProjectImage,
} from '../../shared/types';
import { useToast } from '../context/ToastContext';
import { apiGet, apiPost, apiPut, errorMessage, isAbortError } from '../lib/api';
import { Breadcrumbs, ErrorBlock, LoadingBlock, PageHead } from '../components/ui';

const WIZARD_BIKE_TYPES = [...BIKE_TYPES, 'Sonstige'];
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const STEPS = [
  { number: 1, label: 'Fahrzeugdaten', hint: 'Hersteller, Modell & Optionen' },
  { number: 2, label: 'Fotos', hint: '7 Perspektiven + Details' },
  { number: 3, label: '3D-Modell', hint: 'GLB & Rekonstruktion' },
  { number: 4, label: 'Speichern', hint: 'Übersicht & Prüfung' },
];

interface FormState {
  manufacturer: string;
  model: string;
  year: string;
  displacementCc: string;
  bikeType: string;
  vin: string;
  notes: string;
}

interface NewFileEntry {
  file: File;
  url: string;
}

interface ExtraEntry extends NewFileEntry {
  id: string;
}

const EMPTY_FORM: FormState = {
  manufacturer: '',
  model: '',
  year: '',
  displacementCc: '',
  bikeType: 'Naked',
  vin: '',
  notes: '',
};

function formFromProject(project: Project): FormState {
  return {
    manufacturer: project.manufacturer,
    model: project.model,
    year: project.year ? String(project.year) : '',
    displacementCc: project.displacementCc ? String(project.displacementCc) : '',
    bikeType: WIZARD_BIKE_TYPES.includes(project.bikeType) ? project.bikeType : 'Sonstige',
    vin: project.vin ?? '',
    notes: project.notes ?? '',
  };
}

function parseOptionalInt(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  return Number(trimmed);
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function validateFile(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return `„${file.name}“: Erlaubt sind nur JPG, PNG und WebP.`;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `„${file.name}“ ist größer als 8 MB. Bitte verkleinere das Foto.`;
  }
  return null;
}

function validateForm(form: FormState): Record<string, string> {
  const errors: Record<string, string> = {};
  if (form.manufacturer.trim().length < 2) errors.manufacturer = 'Hersteller angeben (mindestens 2 Zeichen).';
  if (form.model.trim().length < 1) errors.model = 'Modell angeben.';
  if (form.year.trim()) {
    const year = Number(form.year);
    if (!Number.isInteger(year) || year < 1900 || year > new Date().getFullYear() + 1) {
      errors.year = `Baujahr zwischen 1900 und ${new Date().getFullYear() + 1} angeben.`;
    }
  }
  if (form.displacementCc.trim()) {
    const cc = Number(form.displacementCc);
    if (!Number.isInteger(cc) || cc < 1 || cc > 3000) errors.displacementCc = 'Hubraum zwischen 1 und 3000 cm³ angeben.';
  }
  if (!form.bikeType) errors.bikeType = 'Fahrzeugtyp auswählen.';
  if (form.vin.trim().length > 40) errors.vin = 'FIN darf maximal 40 Zeichen haben.';
  if (form.notes.trim().length > 2000) errors.notes = 'Beschreibung darf maximal 2000 Zeichen haben.';
  return errors;
}

function statusNoteForCoverage(present: number): string {
  if (present === 0) return 'Noch keine Pflichtperspektive vorhanden.';
  if (present < 4) return 'Für das Einreichen fehlen noch Pflichtperspektiven (mindestens 4 nötig).';
  if (present < PERSPECTIVES.length) return 'Einreichen möglich – vollständige Abdeckung verbessert die Vergleichbarkeit.';
  return 'Alle sieben Pflichtperspektiven sind vorhanden.';
}

export function ProjectWizardPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { toast } = useToast();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [existing, setExisting] = useState<Project | null>(null);
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadErrorStatus, setLoadErrorStatus] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);

  const [requiredFiles, setRequiredFiles] = useState<Partial<Record<string, NewFileEntry>>>({});
  const [extraFiles, setExtraFiles] = useState<ExtraEntry[]>([]);
  const [removedImageIds, setRemovedImageIds] = useState<string[]>([]);

  const [capabilities, setCapabilities] = useState<Capabilities | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [reconBusy, setReconBusy] = useState(false);
  const [reconResult, setReconResult] = useState<{ tone: 'ok' | 'error' | 'info'; text: string } | null>(null);
  const topRef = useRef<HTMLDivElement | null>(null);

  const extraIdRef = useRef(0);

  /* ------------------------------ Loading --------------------------- */

  useEffect(() => {
    const controller = new AbortController();
    apiGet<Capabilities>('/api/capabilities', controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setCapabilities(data);
      })
      .catch(() => {
        /* capability display is optional */
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!isEdit || !id) return;
    const controller = new AbortController();
    setLoading(true);
    setLoadError(null);
    apiGet<{ project: Project }>(`/api/projects/${id}`, controller.signal)
      .then((response) => {
        if (controller.signal.aborted) return;
        setExisting(response.project);
        setForm(formFromProject(response.project));
        setLoading(false);
      })
      .catch((err) => {
        if (isAbortError(err)) return;
        setLoadErrorStatus(err instanceof ApiError ? err.status : 0);
        setLoadError(errorMessage(err));
        setLoading(false);
      });
    return () => controller.abort();
  }, [id, isEdit, reloadKey]);

  /* --------------------------- Derived state ------------------------ */

  const removedSet = useMemo(() => new Set(removedImageIds), [removedImageIds]);

  const existingRequired = useMemo(() => {
    const map: Record<string, ProjectImage | undefined> = {};
    for (const image of existing?.images ?? []) {
      if (removedSet.has(image.id)) continue;
      if (image.perspective === 'detail_extra') continue;
      if (!map[image.perspective]) map[image.perspective] = image;
    }
    return map;
  }, [existing, removedSet]);

  const existingExtras = useMemo(
    () => (existing?.images ?? []).filter((image) => image.perspective === 'detail_extra' && !removedSet.has(image.id)),
    [existing, removedSet],
  );

  const presence = useMemo(() => {
    const map: Record<string, { kind: 'new'; name: string } | { kind: 'existing'; image: ProjectImage } | undefined> = {};
    for (const perspective of PERSPECTIVES) {
      if (requiredFiles[perspective.key]) map[perspective.key] = { kind: 'new', name: requiredFiles[perspective.key]!.file.name };
      else if (existingRequired[perspective.key]) map[perspective.key] = { kind: 'existing', image: existingRequired[perspective.key]! };
      else map[perspective.key] = undefined;
    }
    return map;
  }, [requiredFiles, existingRequired]);

  const presentCount = PERSPECTIVES.filter((perspective) => presence[perspective.key]).length;
  const missingPerspectives = PERSPECTIVES.filter((perspective) => !presence[perspective.key]);
  const extrasCount = existingExtras.length + extraFiles.length;
  const plannedTotal = presentCount + extrasCount;

  const updateForm = (key: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  /* ------------------------- Photo handlers ------------------------- */

  const assignRequiredFile = (key: string, file: File | undefined) => {
    setPhotoError(null);
    if (!file) return;
    const problem = validateFile(file);
    if (problem) {
      setPhotoError(problem);
      return;
    }
    const hasCurrent = Boolean(requiredFiles[key] || existingRequired[key]);
    if (!hasCurrent && plannedTotal >= MAX_PROJECT_IMAGES) {
      setPhotoError(`Maximal ${MAX_PROJECT_IMAGES} Fotos pro Motorrad. Entferne zuerst ein anderes Foto.`);
      return;
    }
    setRequiredFiles((current) => {
      const previous = current[key];
      if (previous) URL.revokeObjectURL(previous.url);
      return { ...current, [key]: { file, url: URL.createObjectURL(file) } };
    });
  };

  const discardRequiredFile = (key: string) => {
    setRequiredFiles((current) => {
      const previous = current[key];
      if (previous) URL.revokeObjectURL(previous.url);
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  const removeExistingRequired = (imageId: string) => {
    setRemovedImageIds((current) => (current.includes(imageId) ? current : [...current, imageId]));
  };

  const addExtraFiles = (files: FileList | null) => {
    setPhotoError(null);
    if (!files || files.length === 0) return;
    let projected = plannedTotal;
    const additions: ExtraEntry[] = [];
    for (const file of Array.from(files)) {
      const problem = validateFile(file);
      if (problem) {
        setPhotoError(problem);
        continue;
      }
      if (projected >= MAX_PROJECT_IMAGES) {
        setPhotoError(`Maximal ${MAX_PROJECT_IMAGES} Fotos pro Motorrad. Nicht alle ausgewählten Detailfotos wurden übernommen.`);
        break;
      }
      extraIdRef.current += 1;
      additions.push({ id: `extra-${extraIdRef.current}`, file, url: URL.createObjectURL(file) });
      projected += 1;
    }
    if (additions.length > 0) setExtraFiles((current) => [...current, ...additions]);
  };

  const removeNewExtra = (entryId: string) => {
    setExtraFiles((current) => {
      const entry = current.find((item) => item.id === entryId);
      if (entry) URL.revokeObjectURL(entry.url);
      return current.filter((item) => item.id !== entryId);
    });
  };

  const removeExistingExtra = (imageId: string) => {
    setRemovedImageIds((current) => (current.includes(imageId) ? current : [...current, imageId]));
  };

  /* --------------------------- Navigation --------------------------- */

  const scrollTop = () => {
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const goToStep = (next: number) => {
    setStep(next);
    setFormError(null);
    scrollTop();
  };

  const nextFromData = () => {
    const errors = validateForm(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setFormError('Bitte prüfe die markierten Fahrzeugdaten.');
      return;
    }
    setFormError(null);
    goToStep(2);
  };

  const submitProject = async () => {
    setFormError(null);
    const errors = validateForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError('Bitte prüfe die Fahrzeugdaten. Einige Pflichtangaben fehlen oder sind ungültig.');
      setStep(1);
      scrollTop();
      return;
    }
    if (plannedTotal > MAX_PROJECT_IMAGES) {
      setFormError(`Es sind ${plannedTotal} Fotos geplant. Maximal erlaubt sind ${MAX_PROJECT_IMAGES}.`);
      setStep(2);
      return;
    }

    const data = {
      manufacturer: form.manufacturer.trim(),
      model: form.model.trim(),
      year: parseOptionalInt(form.year),
      displacementCc: parseOptionalInt(form.displacementCc),
      bikeType: form.bikeType,
      vin: form.vin.trim() || null,
      notes: form.notes.trim() || null,
    };

    const formData = new FormData();
    formData.append('data', JSON.stringify(data));
    for (const perspective of PERSPECTIVES) {
      const entry = requiredFiles[perspective.key];
      if (entry) formData.append(`perspective_${perspective.key}`, entry.file, entry.file.name);
    }
    extraFiles.forEach((entry, index) => {
      formData.append(`extra_${index}`, entry.file, entry.file.name);
    });
    if (isEdit && removedImageIds.length > 0) formData.append('removeImages', JSON.stringify(removedImageIds));

    setSaving(true);
    try {
      const response = isEdit && id
        ? await apiPut<{ project: Project }>(`/api/projects/${id}`, formData)
        : await apiPost<{ project: Project }>('/api/projects', formData);
      for (const entry of Object.values(requiredFiles)) if (entry) URL.revokeObjectURL(entry.url);
      for (const entry of extraFiles) URL.revokeObjectURL(entry.url);
      toast(isEdit ? 'Änderungen gespeichert. Das Projekt ist wieder im Status Entwurf.' : 'Projekt gespeichert. Du kannst jetzt Fotos ergänzen oder ein GLB zuordnen.', 'success');
      navigate(`/projekte/${response.project.id}`, { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        setFieldErrors(error.fields ?? {});
        const hasDataError = Object.keys(error.fields ?? {}).some((key) =>
          ['manufacturer', 'model', 'year', 'displacementCc', 'bikeType', 'vin', 'notes', 'data'].includes(key),
        );
        if (hasDataError) setStep(1);
        setFormError(error.message);
      } else {
        setFormError(errorMessage(error));
      }
      scrollTop();
    } finally {
      setSaving(false);
    }
  };

  const requestReconstruction = async () => {
    if (!existing || !id) return;
    setReconBusy(true);
    setReconResult(null);
    try {
      const response = await apiPost<{ result: unknown }>(`/api/projects/${id}/reconstruction`, {});
      setReconResult({
        tone: 'info',
        text: `Der Rekonstruktionsanbieter hat die Anfrage angenommen. Antwort: ${JSON.stringify(response.result)}. Prüfe das Ergebnis auf Genauigkeit – es wurde nicht von JO-FE verifiziert.`,
      });
    } catch (error) {
      setReconResult({ tone: 'error', text: errorMessage(error) });
    } finally {
      setReconBusy(false);
    }
  };

  /* --------------------------- Loading / error ---------------------- */

  if (isEdit && loading) {
    return (
      <div className="container section">
        <LoadingBlock label="Projekt wird geladen …" />
      </div>
    );
  }

  if (isEdit && !existing) {
    return (
      <div className="container section">
        {loadErrorStatus === 404 ? (
          <div className="empty-state">
            <span className="empty-state__icon">
              <CircleDashed size={26} />
            </span>
            <span className="eyebrow">Nicht gefunden</span>
            <h3>Dieses Projekt wurde nicht gefunden.</h3>
            <p>Es existiert nicht oder gehört zu einem anderen Konto. Projekte sind nur für den Besitzer sichtbar.</p>
            <div className="empty-state__actions">
              <Link to="/projekte" className="btn btn--primary">
                Zu meinen Projekten
              </Link>
            </div>
          </div>
        ) : (
          <ErrorBlock message={loadError ?? 'Projekt konnte nicht geladen werden.'} onRetry={() => setReloadKey((key) => key + 1)} />
        )}
      </div>
    );
  }

  const statusResetNote = isEdit && existing && existing.reviewStatus !== 'draft';

  /* ------------------------------ Render ---------------------------- */

  return (
    <div className="wizard-page">
      <div className="container detail-crumbs">
        <Breadcrumbs
          items={[
            { label: 'Start', to: '/' },
            { label: 'Projekte', to: '/projekte' },
            ...(isEdit && existing ? [{ label: `${existing.manufacturer} ${existing.model}`, to: `/projekte/${existing.id}` }] : []),
            { label: isEdit ? 'Bearbeiten' : 'Neu' },
          ]}
        />
      </div>

      <PageHead
        index={isEdit ? 'E' : 'N'}
        eyebrow="Upload-Assistent"
        title={isEdit ? 'Projekt bearbeiten' : 'Eigenes Motorrad anlegen'}
        lead={
          isEdit
            ? 'Fahrzeugdaten, Fotos und Zuordnung aktualisieren. Beim Speichern werden vorhandene Fotos nur ersetzt oder entfernt, wenn du es ausdrücklich auswählst.'
            : 'In vier Schritten zum eigenen Motorradprojekt: Daten erfassen, Fotos aus sieben Perspektiven hochladen, 3D-Status prüfen und im Konto speichern.'
        }
      />

      <section className="section section--tight">
        <div className="container" ref={topRef}>
          <ol className="wizard-steps" aria-label="Fortschritt">
            {STEPS.map((item) => (
              <li key={item.number}>
                <button
                  type="button"
                  className={`wizard-step ${step === item.number ? 'is-active' : ''} ${step > item.number ? 'is-done' : ''}`}
                  onClick={() => goToStep(item.number)}
                  aria-current={step === item.number ? 'step' : undefined}
                >
                  <span className="wizard-step__num">{step > item.number ? <Check size={15} /> : `0${item.number}`}</span>
                  <span className="wizard-step__text">
                    <strong>{item.label}</strong>
                    <small>{item.hint}</small>
                  </span>
                </button>
              </li>
            ))}
          </ol>

          <div className="wizard-grid">
            <div className="wizard-main surface">
              {formError && (
                <div className="form-error wizard-main__error" role="alert">
                  <ShieldAlert size={17} />
                  <span>{formError}</span>
                </div>
              )}

              {/* ------------------------- Step 1 ------------------------ */}
              {step === 1 && (
                <div className="wizard-panel">
                  <div className="wizard-panel__head">
                    <span className="eyebrow">Schritt 1 / 4</span>
                    <h2 className="display-sm">Fahrzeugdaten</h2>
                    <p className="muted">
                      Pflicht sind Hersteller, Modell und Fahrzeugtyp. Baujahr, Hubraum, FIN und Beschreibung sind optional und werden nicht
                      erzwungen.
                    </p>
                  </div>

                  <div className="form-grid">
                    <div className="field">
                      <label className="field__label" htmlFor="wiz-manufacturer">
                        Hersteller <em>*</em>
                      </label>
                      <input
                        id="wiz-manufacturer"
                        className={`input ${fieldErrors.manufacturer ? 'has-error' : ''}`}
                        value={form.manufacturer}
                        onChange={(event) => updateForm('manufacturer', event.target.value)}
                        maxLength={80}
                        placeholder="z. B. Rieju"
                        autoComplete="off"
                      />
                      {fieldErrors.manufacturer && <span className="field__error">{fieldErrors.manufacturer}</span>}
                    </div>
                    <div className="field">
                      <label className="field__label" htmlFor="wiz-model">
                        Modell <em>*</em>
                      </label>
                      <input
                        id="wiz-model"
                        className={`input ${fieldErrors.model ? 'has-error' : ''}`}
                        value={form.model}
                        onChange={(event) => updateForm('model', event.target.value)}
                        maxLength={80}
                        placeholder="z. B. MRT 50 SM"
                        autoComplete="off"
                      />
                      {fieldErrors.model && <span className="field__error">{fieldErrors.model}</span>}
                    </div>
                    <div className="field">
                      <label className="field__label" htmlFor="wiz-type">
                        Fahrzeugtyp <em>*</em>
                      </label>
                      <select
                        id="wiz-type"
                        className={`select ${fieldErrors.bikeType ? 'has-error' : ''}`}
                        value={form.bikeType}
                        onChange={(event) => updateForm('bikeType', event.target.value)}
                      >
                        {WIZARD_BIKE_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.bikeType && <span className="field__error">{fieldErrors.bikeType}</span>}
                    </div>
                    <div className="field">
                      <label className="field__label" htmlFor="wiz-year">
                        Baujahr <small>optional</small>
                      </label>
                      <input
                        id="wiz-year"
                        className={`input ${fieldErrors.year ? 'has-error' : ''}`}
                        type="number"
                        inputMode="numeric"
                        min={1900}
                        max={new Date().getFullYear() + 1}
                        value={form.year}
                        onChange={(event) => updateForm('year', event.target.value)}
                        placeholder="z. B. 2024"
                      />
                      {fieldErrors.year && <span className="field__error">{fieldErrors.year}</span>}
                    </div>
                    <div className="field">
                      <label className="field__label" htmlFor="wiz-cc">
                        Hubraum in cm³ <small>optional</small>
                      </label>
                      <input
                        id="wiz-cc"
                        className={`input ${fieldErrors.displacementCc ? 'has-error' : ''}`}
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={3000}
                        value={form.displacementCc}
                        onChange={(event) => updateForm('displacementCc', event.target.value)}
                        placeholder="z. B. 50"
                      />
                      {fieldErrors.displacementCc && <span className="field__error">{fieldErrors.displacementCc}</span>}
                    </div>
                    <div className="field">
                      <label className="field__label" htmlFor="wiz-vin">
                        FIN / VIN <small>optional</small>
                      </label>
                      <input
                        id="wiz-vin"
                        className={`input ${fieldErrors.vin ? 'has-error' : ''}`}
                        value={form.vin}
                        onChange={(event) => updateForm('vin', event.target.value)}
                        maxLength={40}
                        placeholder="Fahrzeug-Identifikationsnummer"
                        autoComplete="off"
                      />
                      {fieldErrors.vin ? (
                        <span className="field__error">{fieldErrors.vin}</span>
                      ) : (
                        <span className="field__hint">Wird nur in deinem Projekt gespeichert und nicht veröffentlicht.</span>
                      )}
                    </div>
                    <div className="field span-all">
                      <label className="field__label" htmlFor="wiz-notes">
                        Beschreibung / Umbauziel <small>optional</small>
                      </label>
                      <textarea
                        id="wiz-notes"
                        className={`textarea ${fieldErrors.notes ? 'has-error' : ''}`}
                        value={form.notes}
                        onChange={(event) => updateForm('notes', event.target.value)}
                        maxLength={2000}
                        rows={4}
                        placeholder="z. B. Umbau auf Supermoto, geplante Änderungen, bekannte Vorgeschichte …"
                      />
                      {fieldErrors.notes ? (
                        <span className="field__error">{fieldErrors.notes}</span>
                      ) : (
                        <span className="field__hint">{form.notes.length} / 2000 Zeichen</span>
                      )}
                    </div>
                  </div>

                  <div className="wizard-panel__foot">
                    <Link to={isEdit && id ? `/projekte/${id}` : '/projekte'} className="btn btn--ghost">
                      Abbrechen
                    </Link>
                    <button type="button" className="btn btn--primary" onClick={nextFromData}>
                      Weiter zu den Fotos <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              )}

              {/* ------------------------- Step 2 ------------------------ */}
              {step === 2 && (
                <div className="wizard-panel">
                  <div className="wizard-panel__head">
                    <span className="eyebrow">Schritt 2 / 4</span>
                    <h2 className="display-sm">Fotos hochladen</h2>
                    <p className="muted">
                      Sieben Pflichtperspektiven plus bis zu fünf Detailfotos. JPG, PNG oder WebP, maximal 8 MB pro Bild und insgesamt maximal{' '}
                      {MAX_PROJECT_IMAGES} Fotos. Du kannst fehlende Perspektiven auch später ergänzen.
                    </p>
                  </div>

                  {photoError && (
                    <div className="form-error" role="alert">
                      <ShieldAlert size={16} />
                      <span>{photoError}</span>
                    </div>
                  )}

                  <div className="photo-progress">
                    <div>
                      <span className="mono muted">Pflichtperspektiven</span>
                      <strong>
                        {presentCount} / {PERSPECTIVES.length} vorhanden
                      </strong>
                    </div>
                    <div className="coverage-bar coverage-bar--wide" role="presentation">
                      <span style={{ width: `${(presentCount / PERSPECTIVES.length) * 100}%` }} />
                    </div>
                    <span className="photo-progress__total">
                      {plannedTotal} / {MAX_PROJECT_IMAGES} Fotos geplant
                    </span>
                  </div>

                  <div className="perspective-grid">
                    {PERSPECTIVES.map((perspective, index) => {
                      const entry = presence[perspective.key];
                      const newFile = requiredFiles[perspective.key];
                      const existingImage = existingRequired[perspective.key];
                      const inputId = `wiz-photo-${perspective.key}`;
                      return (
                        <div
                          key={perspective.key}
                          className={`perspective-tile surface ${entry ? 'is-present' : 'is-missing'}`}
                          data-perspective={perspective.key}
                        >
                          <div className="perspective-tile__head">
                            <span className="perspective-tile__num mono">{String(index + 1).padStart(2, '0')}</span>
                            <div>
                              <strong>{perspective.label}</strong>
                              <small>{perspective.hint}</small>
                            </div>
                            <span className={`badge ${entry ? 'badge--ok' : ''}`}>
                              {entry ? (
                                <>
                                  <Check size={12} /> vorhanden
                                </>
                              ) : (
                                <>
                                  <CircleDashed size={12} /> fehlt
                                </>
                              )}
                            </span>
                          </div>

                          <div className="perspective-tile__preview">
                            {newFile ? (
                              <img src={newFile.url} alt={`Neue Aufnahme: ${perspective.label}`} />
                            ) : existingImage ? (
                              <img src={existingImage.url} alt={`Gespeicherte Aufnahme: ${perspective.label}`} />
                            ) : (
                              <div className="perspective-tile__empty">
                                <ImagePlus size={26} />
                                <span>Noch kein Foto für „{perspective.label}“</span>
                              </div>
                            )}
                          </div>

                          <div className="perspective-tile__foot">
                            <span className="perspective-tile__file" title={newFile ? newFile.file.name : existingImage?.originalName}>
                              {newFile
                                ? `Neu: ${newFile.file.name}`
                                : existingImage
                                  ? `Gespeichert: ${existingImage.originalName}`
                                  : 'Kein Bild ausgewählt'}
                            </span>
                            <div className="perspective-tile__actions">
                              <label htmlFor={inputId} className="btn btn--secondary btn--sm perspective-file-btn">
                                {entry ? <RotateCcw size={14} /> : <Plus size={14} />}
                                {entry ? 'Ersetzen' : 'Foto wählen'}
                              </label>
                              <input
                                id={inputId}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="sr-only perspective-file-input"
                                onChange={(event) => {
                                  const file = event.target.files?.[0];
                                  assignRequiredFile(perspective.key, file);
                                  event.target.value = '';
                                }}
                              />
                              {newFile && (
                                <button type="button" className="icon-btn icon-btn--sm" onClick={() => discardRequiredFile(perspective.key)} title="Neue Auswahl verwerfen" aria-label="Neue Auswahl verwerfen">
                                  <X size={15} />
                                </button>
                              )}
                              {!newFile && existingImage && (
                                <button
                                  type="button"
                                  className="icon-btn icon-btn--sm"
                                  onClick={() => removeExistingRequired(existingImage.id)}
                                  title="Gespeichertes Foto entfernen"
                                  aria-label="Gespeichertes Foto entfernen"
                                >
                                  <Trash2 size={15} />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="extras-block">
                    <div className="extras-block__head">
                      <div>
                        <span className="eyebrow eyebrow--plain">Zusatzfotos</span>
                        <h3 className="display-sm">Detail- und Komponentenaufnahmen</h3>
                        <p className="muted">
                          Optional, maximal {MAX_PROJECT_IMAGES - PERSPECTIVES.length} Zusatzfotos. Gespeichert als Detailaufnahmen, ohne feste
                          Perspektive.
                        </p>
                      </div>
                      <label htmlFor="wiz-photo-extra" className="btn btn--secondary">
                        <Camera size={16} /> Detailfotos hinzufügen
                      </label>
                      <input
                        id="wiz-photo-extra"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        className="sr-only"
                        onChange={(event) => {
                          addExtraFiles(event.target.files);
                          event.target.value = '';
                        }}
                      />
                    </div>

                    {existingExtras.length === 0 && extraFiles.length === 0 ? (
                      <p className="extras-block__empty muted">Noch keine Zusatzfotos ausgewählt.</p>
                    ) : (
                      <div className="extra-grid">
                        {existingExtras.map((image) => (
                          <figure key={image.id} className="extra-tile surface">
                            <img src={image.url} alt={`Gespeichertes Detailfoto: ${image.originalName}`} />
                            <figcaption>
                              <span title={image.originalName}>Gespeichert: {image.originalName}</span>
                              <button
                                type="button"
                                className="icon-btn icon-btn--sm"
                                onClick={() => removeExistingExtra(image.id)}
                                aria-label="Detailfoto entfernen"
                                title="Detailfoto entfernen"
                              >
                                <Trash2 size={15} />
                              </button>
                            </figcaption>
                          </figure>
                        ))}
                        {extraFiles.map((entry) => (
                          <figure key={entry.id} className="extra-tile surface">
                            <img src={entry.url} alt={`Neues Detailfoto: ${entry.file.name}`} />
                            <figcaption>
                              <span title={entry.file.name}>Neu: {entry.file.name}</span>
                              <button
                                type="button"
                                className="icon-btn icon-btn--sm"
                                onClick={() => removeNewExtra(entry.id)}
                                aria-label="Detailfoto entfernen"
                                title="Detailfoto entfernen"
                              >
                                <Trash2 size={15} />
                              </button>
                            </figcaption>
                          </figure>
                        ))}
                      </div>
                    )}
                  </div>

                  {missingPerspectives.length > 0 && (
                    <p className="wizard-hint">
                      <Info size={14} /> Fehlende Pflichtperspektiven:{' '}
                      <strong>{missingPerspectives.map((perspective) => perspective.label).join(', ')}</strong>. Für das Einreichen zur
                      Prüfung sind mindestens 4 Pflichtperspektiven nötig.
                    </p>
                  )}

                  <div className="wizard-panel__foot">
                    <button type="button" className="btn btn--ghost" onClick={() => goToStep(1)}>
                      <ArrowLeft size={16} /> Zurück
                    </button>
                    <button type="button" className="btn btn--primary" onClick={() => goToStep(3)}>
                      Weiter zum 3D-Status <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              )}

              {/* ------------------------- Step 3 ------------------------ */}
              {step === 3 && (
                <div className="wizard-panel">
                  <div className="wizard-panel__head">
                    <span className="eyebrow">Schritt 3 / 4</span>
                    <h2 className="display-sm">3D-Modell &amp; Rekonstruktion</h2>
                    <p className="muted">
                      Die KI-gestützte 3D-Rekonstruktion ist technisch vorbereitet. Ohne verbundenen Anbieter wird kein Modell erzeugt und
                      keine Genauigkeit versprochen.
                    </p>
                  </div>

                  <div className="recon-status surface">
                    <div className="recon-status__head">
                      <span className={`badge ${capabilities?.reconstruction.configured ? 'badge--ok' : 'badge--warn'}`}>
                        {capabilities?.reconstruction.configured ? (
                          <>
                            <Check size={12} /> Anbieter verbunden
                          </>
                        ) : (
                          <>
                            <Lock size={12} /> Nicht verbunden
                          </>
                        )}
                      </span>
                      <span className="mono muted">Rekonstruktion</span>
                    </div>
                    {capabilities?.reconstruction.configured ? (
                      <p>
                        Verbunden mit <strong>{capabilities.reconstruction.providerLabel}</strong>. Eine Anfrage sendet Fahrzeugdaten, die
                        Fotoabdeckung und Bildverweise an den Anbieter. Das Ergebnis wird nicht als maßstabsgetreu oder geprüft bezeichnet.
                      </p>
                    ) : (
                      <p>
                        Es ist kein Rekonstruktionsanbieter konfiguriert (<code>RECONSTRUCTION_API_URL</code> /{' '}
                        <code>RECONSTRUCTION_API_KEY</code>). Daher kann weder aus einzelnen Fotos noch aus vollständigen Sätzen ein 3D-Modell
                        erzeugt werden. Ein einzelnes Foto wäre ohnehin keine belastbare Grundlage für ein maßstabsgetreues Modell.
                      </p>
                    )}
                  </div>

                  <div className="wizard-3d-grid">
                    <div className="surface wizard-3d-card">
                      <span className="eyebrow eyebrow--plain">Fotoabdeckung</span>
                      <strong className="wizard-3d-card__value">
                        {presentCount} / {PERSPECTIVES.length} Pflichtperspektiven
                      </strong>
                      <p className="muted">{statusNoteForCoverage(presentCount)}</p>
                      {missingPerspectives.length > 0 && (
                        <p className="wizard-3d-card__missing">
                          Fehlt: {missingPerspectives.map((perspective) => perspective.label).join(', ')}
                        </p>
                      )}
                      <span className="mono muted">Insgesamt {plannedTotal} Fotos geplant</span>
                    </div>

                    <div className="surface wizard-3d-card">
                      <span className="eyebrow eyebrow--plain">Eigenes GLB-Modell</span>
                      {isEdit && existing ? (
                        existing.model3d.hasUpload ? (
                          <>
                            <strong className="wizard-3d-card__value">
                              <FileCheck2 size={18} /> GLB zugeordnet
                            </strong>
                            <p className="muted">
                              {existing.model3d.originalName ?? 'Modell'} · {existing.model3d.size ? formatFileSize(existing.model3d.size) : 'Größe unbekannt'}
                            </p>
                            <p className="wizard-3d-card__missing">Austauschen oder entfernen kannst du die Datei im Projektdetail.</p>
                          </>
                        ) : (
                          <>
                            <strong className="wizard-3d-card__value">
                              <Box size={18} /> Noch kein GLB
                            </strong>
                            <p className="muted">
                              Nach dem Speichern kannst du im Projektdetail eine GLB-Datei (maximal 30 MB) hochladen, ansehen und wieder
                              entfernen.
                            </p>
                          </>
                        )
                      ) : (
                        <>
                          <strong className="wizard-3d-card__value">
                            <Box size={18} /> Nach dem Speichern
                          </strong>
                          <p className="muted">
                            Lege zuerst das Projekt an. Im Projektdetail kannst du anschließend ein eigenes GLB-Modell hochladen und in der
                            Vorschau drehen.
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  {isEdit && existing && (
                    <div className="recon-actions">
                      <button
                        type="button"
                        className={`btn btn--secondary ${reconBusy ? 'is-loading' : ''}`}
                        onClick={requestReconstruction}
                        disabled={!capabilities?.reconstruction.configured || reconBusy || presentCount === 0}
                        title={
                          capabilities?.reconstruction.configured
                            ? presentCount === 0
                              ? 'Zuerst mindestens ein Foto hochladen oder speichern.'
                              : 'Rekonstruktion beim verbundenen Anbieter anfragen'
                            : 'Kein Rekonstruktionsanbieter verbunden – es wird kein Modell erzeugt.'
                        }
                      >
                        <Sparkles size={16} /> Rekonstruktion anfragen
                      </button>
                      <Link to={`/projekte/${existing.id}`} className="btn btn--ghost">
                        Zum Projektdetail (GLB verwalten) <ArrowRight size={15} />
                      </Link>
                      {!capabilities?.reconstruction.configured && (
                        <span className="field__hint">
                          Hinweis: Ein Wechsel zum Projektdetail verwirft nicht gespeicherte Änderungen dieses Assistenten.
                        </span>
                      )}
                    </div>
                  )}

                  {reconResult && (
                    <div className={`form-${reconResult.tone === 'error' ? 'error' : 'info'}`} role="status">
                      <Info size={16} />
                      <span>{reconResult.text}</span>
                    </div>
                  )}

                  <div className="wizard-panel__foot">
                    <button type="button" className="btn btn--ghost" onClick={() => goToStep(2)}>
                      <ArrowLeft size={16} /> Zurück
                    </button>
                    <button type="button" className="btn btn--primary" onClick={() => goToStep(4)}>
                      Weiter zur Übersicht <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              )}

              {/* ------------------------- Step 4 ------------------------ */}
              {step === 4 && (
                <div className="wizard-panel">
                  <div className="wizard-panel__head">
                    <span className="eyebrow">Schritt 4 / 4</span>
                    <h2 className="display-sm">{isEdit ? 'Änderungen prüfen und speichern' : 'Projekt prüfen und anlegen'}</h2>
                    <p className="muted">
                      Das Projekt wird als Entwurf in deinem Konto gespeichert. Einreichen zur Prüfung kannst du es später im Projektdetail,
                      sobald mindestens 4 Pflichtperspektiven vorhanden sind.
                    </p>
                  </div>

                  {statusResetNote && (
                    <div className="notice notice--warn">
                      <Info size={16} />
                      <span>
                        Beim Speichern wird der bisherige Prüfstatus ({existing?.reviewStatus}) auf <strong>Entwurf</strong> zurückgesetzt,
                        weil sich Daten oder Fotos ändern können.
                      </span>
                    </div>
                  )}

                  <div className="wizard-summary">
                    <div className="wizard-summary__block surface">
                      <div className="wizard-summary__head">
                        <span className="mono muted">Fahrzeugdaten</span>
                        <button type="button" className="text-link text-link--small" onClick={() => goToStep(1)}>
                          Bearbeiten
                        </button>
                      </div>
                      <dl className="kv">
                        <dt>Hersteller</dt>
                        <dd>{form.manufacturer.trim() || <span className="is-missing">Fehlt</span>}</dd>
                        <dt>Modell</dt>
                        <dd>{form.model.trim() || <span className="is-missing">Fehlt</span>}</dd>
                        <dt>Fahrzeugtyp</dt>
                        <dd>{form.bikeType}</dd>
                        <dt>Baujahr</dt>
                        <dd>{form.year.trim() || <span className="is-missing">Nicht angegeben</span>}</dd>
                        <dt>Hubraum</dt>
                        <dd>{form.displacementCc.trim() ? `${form.displacementCc.trim()} cm³` : <span className="is-missing">Nicht angegeben</span>}</dd>
                        <dt>FIN / VIN</dt>
                        <dd>{form.vin.trim() || <span className="is-missing">Nicht angegeben</span>}</dd>
                        <dt>Beschreibung</dt>
                        <dd>{form.notes.trim() || <span className="is-missing">Keine Beschreibung</span>}</dd>
                      </dl>
                    </div>

                    <div className="wizard-summary__block surface">
                      <div className="wizard-summary__head">
                        <span className="mono muted">Fotos</span>
                        <button type="button" className="text-link text-link--small" onClick={() => goToStep(2)}>
                          Bearbeiten
                        </button>
                      </div>
                      <dl className="kv">
                        <dt>Pflichtperspektiven</dt>
                        <dd className={presentCount === 0 ? 'is-missing' : ''}>
                          {presentCount} / {PERSPECTIVES.length} vorhanden
                        </dd>
                        <dt>Zusatzfotos</dt>
                        <dd>{extrasCount}</dd>
                        <dt>Gesamt</dt>
                        <dd>{plannedTotal} / {MAX_PROJECT_IMAGES} Fotos</dd>
                        <dt>Fehlende Perspektiven</dt>
                        <dd className={missingPerspectives.length > 0 ? 'is-missing' : ''}>
                          {missingPerspectives.length === 0 ? 'Keine – vollständig' : missingPerspectives.map((p) => p.label).join(', ')}
                        </dd>
                      </dl>
                      <p className="field__hint">{statusNoteForCoverage(presentCount)}</p>
                    </div>
                  </div>

                  <div className="wizard-summary__block surface">
                    <div className="wizard-summary__head">
                      <span className="mono muted">3D &amp; Speicherung</span>
                      <button type="button" className="text-link text-link--small" onClick={() => goToStep(3)}>
                        Ansehen
                      </button>
                    </div>
                    <ul className="wizard-save-list">
                      <li>
                        <Check size={15} /> Fahrzeugdaten und Fotos werden serverseitig validiert (Typ, Größe, Perspektiven, Maximalanzahl).
                      </li>
                      <li>
                        <Check size={15} /> Projekt und Dateien gehören ausschließlich zu deinem Konto.
                      </li>
                      <li>
                        <Box size={15} /> GLB-Modell: {isEdit && existing?.model3d.hasUpload ? 'bereits zugeordnet' : 'nach dem Speichern im Projektdetail hochladbar'}.
                      </li>
                      <li>
                        <Sparkles size={15} /> Rekonstruktion:{' '}
                        {capabilities?.reconstruction.configured ? 'Anbieter verbunden' : 'nicht verbunden – es wird kein Modell erzeugt'}.
                      </li>
                    </ul>
                  </div>

                  <div className="wizard-panel__foot">
                    <button type="button" className="btn btn--ghost" onClick={() => goToStep(3)} disabled={saving}>
                      <ArrowLeft size={16} /> Zurück
                    </button>
                    <button type="button" className={`btn btn--primary ${saving ? 'is-loading' : ''}`} onClick={submitProject} disabled={saving}>
                      {saving ? 'Wird gespeichert …' : isEdit ? 'Änderungen speichern' : 'Projekt anlegen'}
                      {!saving && <Save size={16} />}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* ----------------------------- Aside --------------------------- */}
            <aside className="wizard-aside">
              <div className="surface wizard-aside__card">
                <span className="eyebrow eyebrow--plain">Live-Übersicht</span>
                <h3>Dein Fortschritt</h3>
                <div className="wizard-aside__progress">
                  <div className="row row--between">
                    <span className="muted">Pflichtperspektiven</span>
                    <strong>
                      {presentCount} / {PERSPECTIVES.length}
                    </strong>
                  </div>
                  <div className="coverage-bar">
                    <span style={{ width: `${(presentCount / PERSPECTIVES.length) * 100}%` }} />
                  </div>
                  <div className="row row--between">
                    <span className="muted">Fotos gesamt</span>
                    <strong>
                      {plannedTotal} / {MAX_PROJECT_IMAGES}
                    </strong>
                  </div>
                </div>
                <ul className="wizard-aside__list">
                  {PERSPECTIVES.map((perspective) => {
                    const present = Boolean(presence[perspective.key]);
                    return (
                      <li key={perspective.key} className={present ? 'is-present' : ''}>
                        {present ? <Check size={14} /> : <CircleDashed size={14} />}
                        <span>{perspective.label}</span>
                      </li>
                    );
                  })}
                </ul>
                <button type="button" className="btn btn--secondary btn--block btn--sm" onClick={() => goToStep(2)}>
                  <CloudUpload size={15} /> Fotos verwalten
                </button>
              </div>

              <div className="surface wizard-aside__card wizard-aside__card--quiet">
                <span className="eyebrow eyebrow--plain">Gut zu wissen</span>
                <p>
                  Fotos werden nicht veröffentlicht. Sie dienen der Dokumentation in deinem Konto und – bei verbundenem Anbieter – als
                  Eingabe für eine 3D-Rekonstruktion.
                </p>
                <p>
                  Eine Rekonstruktion aus Fotos ist nie automatisch maßstabsgetreu. Fehlende Perspektiven und unsichere Bereiche werden
                  gekennzeichnet, nicht kaschiert.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
