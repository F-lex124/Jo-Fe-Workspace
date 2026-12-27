import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Box,
  Camera,
  Check,
  CircleDashed,
  Clock,
  CloudUpload,
  Eye,
  EyeOff,
  FileCheck2,
  Info,
  Lock,
  Pencil,
  Rotate3d,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ApiError,
  formatDateTime,
  MAX_GLB_BYTES,
  MAX_PROJECT_IMAGES,
  PERSPECTIVES,
  type Capabilities,
  type Project,
  type ProjectImage,
  type ReviewStatus,
} from '../../shared/types';
import { useToast } from '../context/ToastContext';
import { apiGet, apiPost, apiDelete, errorMessage, isAbortError } from '../lib/api';
import { Breadcrumbs, ErrorBlock, LoadingBlock, Modal, PageHead, ReviewBadge } from '../components/ui';

const LazyGlbViewer = lazy(() => import('../components/GlbViewer').then((module) => ({ default: module.GlbViewer })));

const PERSPECTIVE_LABELS: Record<string, string> = {
  ...Object.fromEntries(PERSPECTIVES.map((perspective) => [perspective.key, perspective.label])),
  detail_extra: 'Zusatzfoto / Detail',
};

const REVIEW_EXPLANATION: Record<ReviewStatus, string> = {
  draft: 'Das Projekt ist ein Entwurf. Du kannst Daten und Fotos weiter bearbeiten und es zur Prüfung einreichen.',
  submitted: 'Das Projekt wurde eingereicht und wartet auf die Sichtung durch die Administration.',
  in_review: 'Die Administration prüft das Projekt. Während der Prüfung sind keine Änderungen an Daten und Fotos möglich, ohne den Status zurückzusetzen.',
  approved: 'Das Projekt wurde von der Administration freigegeben. Die Freigabe bestätigt die Vollständigkeit der Angaben, keine technische Unbedenklichkeit.',
  rejected: 'Die Administration hat das Projekt mit einer Begründung zurückgegeben. Ergänze die fehlenden Angaben und reiche es erneut ein.',
};

const COVERAGE_PERCENT: Record<Project['coverage']['level'], number> = {
  none: 0,
  low: 28,
  partial: 60,
  complete: 100,
};

function formatFileSize(bytes: number | null | undefined): string {
  if (!bytes) return 'Größe unbekannt';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

class ModelPreviewBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="scene-fallback" role="alert">
          <Box size={28} />
          <strong>3D-Vorschau nicht verfügbar</strong>
          <p>Die Vorschau konnte nicht gestartet werden. Die GLB-Datei bleibt gespeichert und kann erneut heruntergeladen werden.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

function groupImages(images: ProjectImage[]): Array<{ image: ProjectImage; label: string }> {
  return images.map((image) => ({
    image,
    label: PERSPECTIVE_LABELS[image.perspective] ?? image.perspective,
  }));
}

export function ProjectDetailPage() {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);

  const [capabilities, setCapabilities] = useState<Capabilities | null>(null);

  const [submitBusy, setSubmitBusy] = useState(false);
  const [modelBusy, setModelBusy] = useState(false);
  const [modelError, setModelError] = useState<string | null>(null);
  const [showModel, setShowModel] = useState(false);
  const [modelVersion, setModelVersion] = useState(0);
  const modelInputRef = useRef<HTMLInputElement | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [removeModelOpen, setRemoveModelOpen] = useState(false);

  const [reconBusy, setReconBusy] = useState(false);
  const [reconResult, setReconResult] = useState<{ tone: 'ok' | 'error' | 'info'; text: string } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    apiGet<{ project: Project }>(`/api/projects/${encodeURIComponent(id)}`, controller.signal)
      .then((response) => {
        if (controller.signal.aborted) return;
        setProject(response.project);
        setShowModel(false);
        setModelVersion(0);
        setLoading(false);
      })
      .catch((err) => {
        if (isAbortError(err)) return;
        setErrorStatus(err instanceof ApiError ? err.status : 0);
        setError(errorMessage(err));
        setLoading(false);
      });
    return () => controller.abort();
  }, [id, reloadKey]);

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

  const submitForReview = async () => {
    if (!project) return;
    setSubmitBusy(true);
    try {
      const response = await apiPost<{ project: Project }>(`/api/projects/${project.id}/submit`, {});
      setProject(response.project);
      toast('Projekt wurde zur Prüfung eingereicht.', 'success');
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setSubmitBusy(false);
    }
  };

  const uploadModel = async (file: File) => {
    if (!project) return;
    setModelError(null);
    if (!file.name.toLowerCase().endsWith('.glb')) {
      setModelError('Bitte eine GLB-Datei (.glb) auswählen. Andere 3D-Formate werden nicht unterstützt.');
      return;
    }
    if (file.size > MAX_GLB_BYTES) {
      setModelError(`Die Datei ist ${formatFileSize(file.size)} groß. Maximal erlaubt sind ${MAX_GLB_BYTES / (1024 * 1024)} MB.`);
      return;
    }
    setModelBusy(true);
    try {
      const formData = new FormData();
      formData.append('model', file, file.name);
      const response = await apiPost<{ project: Project }>(`/api/projects/${project.id}/model`, formData);
      setProject(response.project);
      setModelVersion((current) => current + 1);
      setShowModel(true);
      toast('GLB-Modell gespeichert. Der Prüfstatus ist jetzt „Entwurf“.', 'success');
    } catch (err) {
      setModelError(errorMessage(err));
    } finally {
      setModelBusy(false);
      if (modelInputRef.current) modelInputRef.current.value = '';
    }
  };

  const removeModel = async () => {
    if (!project) return;
    setModelBusy(true);
    setModelError(null);
    try {
      const response = await apiDelete<{ project: Project }>(`/api/projects/${project.id}/model`);
      setProject(response.project);
      setShowModel(false);
      setRemoveModelOpen(false);
      setModelVersion(0);
      toast('GLB-Modell entfernt.', 'info');
    } catch (err) {
      setModelError(errorMessage(err));
      setRemoveModelOpen(false);
    } finally {
      setModelBusy(false);
    }
  };

  const deleteProject = async () => {
    if (!project) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await apiDelete(`/api/projects/${project.id}`);
      toast('Projekt und zugehörige Dateien wurden gelöscht.', 'info');
      navigate('/projekte', { replace: true });
    } catch (err) {
      setDeleteError(errorMessage(err));
      setDeleting(false);
    }
  };

  const requestReconstruction = async () => {
    if (!project) return;
    setReconBusy(true);
    setReconResult(null);
    try {
      const response = await apiPost<{ result: unknown }>(`/api/projects/${project.id}/reconstruction`, {});
      setReconResult({
        tone: 'info',
        text: `Der Anbieter hat die Anfrage angenommen. Antwort: ${JSON.stringify(response.result)}. Das Ergebnis ist ungeprüft und nicht automatisch maßstabsgetreu.`,
      });
    } catch (err) {
      setReconResult({ tone: 'error', text: errorMessage(err) });
    } finally {
      setReconBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="container section">
        <LoadingBlock label="Projekt wird geladen …" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="container section">
        {errorStatus === 404 ? (
          <div className="empty-state">
            <span className="empty-state__icon">
              <CircleDashed size={26} />
            </span>
            <span className="eyebrow">Nicht gefunden</span>
            <h3>Dieses Projekt wurde nicht gefunden.</h3>
            <p>Es existiert nicht oder gehört zu einem anderen Konto. Projekte sind ausschließlich für den Besitzer sichtbar.</p>
            <div className="empty-state__actions">
              <Link to="/projekte" className="btn btn--primary">
                Zu meinen Projekten
              </Link>
            </div>
          </div>
        ) : (
          <ErrorBlock message={error ?? 'Projekt konnte nicht geladen werden.'} onRetry={() => setReloadKey((key) => key + 1)} />
        )}
      </div>
    );
  }

  const { coverage, images, model3d, reviewStatus } = project;
  const gallery = groupImages(images);
  const requiredPresent = coverage.requiredPresent;
  const minRequired = 4;
  const canSubmit = requiredPresent >= minRequired && (reviewStatus === 'draft' || reviewStatus === 'rejected');
  const missingLabels = coverage.missing.map((key) => PERSPECTIVE_LABELS[key] ?? key);
  const reconConfigured = Boolean(capabilities?.reconstruction.configured);

  return (
    <div className="project-detail">
      <div className="container detail-crumbs">
        <Breadcrumbs
          items={[
            { label: 'Start', to: '/' },
            { label: 'Projekte', to: '/projekte' },
            { label: `${project.manufacturer} ${project.model}` },
          ]}
        />
      </div>

      <PageHead
        index="P"
        eyebrow="Eigenes Motorrad"
        title={`${project.manufacturer} ${project.model}`}
        lead={
          project.notes ??
          'Eigenes Motorradprojekt ohne Beschreibung. Ergänze bei Bedarf Fahrzeugdaten, Fotos und ein GLB-Modell im Bearbeiten-Assistenten.'
        }
      >
        <div className="row project-detail__badges">
          <ReviewBadge status={reviewStatus} />
          <span className={`badge coverage-badge coverage-badge--${coverage.level}`}>{coverage.label}</span>
          <span className="badge">{images.length} / {MAX_PROJECT_IMAGES} Fotos</span>
          {model3d.hasUpload && (
            <span className="badge badge--accent">
              <FileCheck2 size={12} /> GLB zugeordnet
            </span>
          )}
        </div>
        <div className="form-actions project-detail__actions">
          <Link to={`/projekte/${project.id}/bearbeiten`} className="btn btn--primary">
            <Pencil size={16} /> Daten &amp; Fotos bearbeiten
          </Link>
          <Link to="/projekte" className="btn btn--secondary">
            <ArrowLeft size={16} /> Alle Projekte
          </Link>
          <button type="button" className="btn btn--danger" onClick={() => setDeleteOpen(true)}>
            <Trash2 size={16} /> Projekt löschen
          </button>
        </div>
        <p className="project-detail__timestamps">
          Angelegt {formatDateTime(project.createdAt)} · Zuletzt geändert {formatDateTime(project.updatedAt)}
        </p>
      </PageHead>

      <section className="section section--tight">
        <div className="container">
          {/* ------------------------- Status & coverage ------------------------ */}
          <div className="pd-status-grid">
            <div className="surface pd-card">
              <div className="pd-card__head">
                <span className="eyebrow eyebrow--plain">Prüfstatus</span>
                <ReviewBadge status={reviewStatus} />
              </div>
              <h2 className="display-sm">{REVIEW_EXPLANATION[reviewStatus]}</h2>
              {project.reviewNote && (
                <div className={`notice ${reviewStatus === 'rejected' ? 'notice--danger' : ''}`}>
                  <Info size={17} />
                  <span>
                    <strong>Prüfnotiz der Administration:</strong> {project.reviewNote}
                  </span>
                </div>
              )}
              {reviewStatus === 'draft' || reviewStatus === 'rejected' ? (
                <>
                  <p className="pd-card__hint">
                    {requiredPresent >= minRequired
                      ? `Einreichen möglich: ${requiredPresent} von ${coverage.requiredTotal} Pflichtperspektiven vorhanden.`
                      : `Einreichen erst ab ${minRequired} Pflichtperspektiven möglich. Aktuell vorhanden: ${requiredPresent} von ${coverage.requiredTotal}.`}
                  </p>
                  <button
                    type="button"
                    className={`btn btn--primary ${submitBusy ? 'is-loading' : ''}`}
                    onClick={submitForReview}
                    disabled={!canSubmit || submitBusy}
                    title={canSubmit ? 'Projekt zur Prüfung einreichen' : `Mindestens ${minRequired} Pflichtperspektiven erforderlich`}
                  >
                    {submitBusy ? 'Wird eingereicht …' : reviewStatus === 'rejected' ? 'Erneut zur Prüfung einreichen' : 'Zur Prüfung einreichen'}
                    {!submitBusy && <Send size={15} />}
                  </button>
                </>
              ) : (
                <div className="notice notice--ok">
                  <ShieldCheck size={17} />
                  <span>
                    {reviewStatus === 'approved'
                      ? 'Freigegeben – Änderungen an Daten oder Fotos setzen den Status zurück auf Entwurf.'
                      : 'Aktuell ist keine Aktion nötig. Änderungen an Daten oder Fotos setzen den Status auf Entwurf zurück.'}
                  </span>
                </div>
              )}
              <p className="pd-card__note">
                Daten und Fotos kannst du jederzeit im Bearbeiten-Assistenten ändern. Eine Einreichung wird serverseitig erneut auf die
                Mindestabdeckung geprüft; eine Freigabe ist keine technische oder rechtliche Unbedenklichkeitserklärung.
              </p>
            </div>

            <div className="surface pd-card">
              <div className="pd-card__head">
                <span className="eyebrow eyebrow--plain">Fotoabdeckung</span>
                <span className="mono muted">
                  {requiredPresent} / {coverage.requiredTotal} Pflicht · {images.length} Fotos gesamt
                </span>
              </div>
              <div className="coverage-bar coverage-bar--wide" role="presentation">
                <span style={{ width: `${COVERAGE_PERCENT[coverage.level]}%` }} />
              </div>
              <p className="pd-card__hint">{coverage.detail}</p>
              <ul className="coverage-list">
                {PERSPECTIVES.map((perspective, index) => {
                  const present = !coverage.missing.includes(perspective.key);
                  return (
                    <li key={perspective.key} className={present ? 'is-present' : 'is-missing'}>
                      <span className="coverage-list__num mono">{String(index + 1).padStart(2, '0')}</span>
                      <span className="coverage-list__label">
                        <strong>{perspective.label}</strong>
                        <small>{perspective.hint}</small>
                      </span>
                      <span className={`badge ${present ? 'badge--ok' : ''}`}>
                        {present ? (
                          <>
                            <Check size={12} /> vorhanden
                          </>
                        ) : (
                          <>
                            <CircleDashed size={12} /> fehlt
                          </>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {images.length === 0 && (
            <div className="notice notice--warn pd-empty-notice">
              <Camera size={17} />
              <span>
                Es sind noch keine Fotos gespeichert. Für eine Einreichung brauchst du mindestens {minRequired} Pflichtperspektiven.{' '}
                <Link to={`/projekte/${project.id}/bearbeiten`} className="text-link">
                  Jetzt Fotos hochladen <ArrowUpRight size={14} />
                </Link>
              </span>
            </div>
          )}

          {/* ----------------------------- Gallery ---------------------------- */}
          <div className="section-head pd-section-head">
            <div className="section-head__copy">
              <span className="eyebrow">01 / Galerie</span>
              <h2 className="display-md">Fotos deines Motorrads</h2>
              <p className="lead">
                Bilder werden privat über einen geschützten Endpunkt ausgeliefert. Neue Fotos, Ersetzen und Entfernen verwaltest du im
                Bearbeiten-Assistenten.
              </p>
            </div>
            <div className="section-head__aside">
              <Link to={`/projekte/${project.id}/bearbeiten`} className="text-link">
                <Camera size={15} /> Fotos bearbeiten
              </Link>
            </div>
          </div>

          {gallery.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state__icon">
                <Camera size={26} />
              </span>
              <h3>Noch keine Fotos</h3>
              <p>Lade Fotos in den sieben Perspektiven hoch, damit dein Motorrad vollständig dokumentiert ist.</p>
              <div className="empty-state__actions">
                <Link to={`/projekte/${project.id}/bearbeiten`} className="btn btn--primary">
                  Fotos hinzufügen
                </Link>
              </div>
            </div>
          ) : (
            <div className="project-gallery">
              {gallery.map(({ image, label }) => (
                <figure key={image.id} className="gallery-item surface">
                  <div className="gallery-item__media">
                    <img src={image.url} alt={`${project.manufacturer} ${project.model} – ${label}`} loading="lazy" />
                  </div>
                  <figcaption>
                    <span className="gallery-item__label">{label}</span>
                    <span className="gallery-item__meta" title={image.originalName}>
                      {formatFileSize(image.size)} · {image.originalName}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}

          {/* ------------------------------ 3D -------------------------------- */}
          <div className="section-head pd-section-head">
            <div className="section-head__copy">
              <span className="eyebrow">02 / 3D-Modell</span>
              <h2 className="display-md">GLB-Modell &amp; Rekonstruktion</h2>
              <p className="lead">
                Eigene GLB-Dateien werden privat gespeichert und direkt im Browser dargestellt. Die KI-Rekonstruktion aus Fotos ist
                vorbereitet – ohne Anbieter wird nichts erzeugt.
              </p>
            </div>
          </div>

          <div className="pd-3d-grid">
            <div className="surface pd-card">
              <div className="pd-card__head">
                <span className="eyebrow eyebrow--plain">Eigenes GLB-Modell</span>
                {model3d.hasUpload ? (
                  <span className="badge badge--ok">
                    <FileCheck2 size={12} /> zugeordnet
                  </span>
                ) : (
                  <span className="badge">nicht zugeordnet</span>
                )}
              </div>

              {model3d.hasUpload ? (
                <>
                  <div className="pd-model-info">
                    <span className="pd-model-info__icon">
                      <Box size={22} />
                    </span>
                    <div>
                      <strong>{model3d.originalName ?? 'Modell.glb'}</strong>
                      <span className="mono muted">{formatFileSize(model3d.size)} · Binary glTF</span>
                    </div>
                  </div>
                  <p className="pd-card__note">
                    Das Modell wird unverändert gespeichert und lokal dargestellt. JO-FE prüft weder Maßstab noch technische Korrektheit.
                    Materialien und Texturen erscheinen nur, wenn sie in der GLB-Datei enthalten sind.
                  </p>
                  <div className="form-actions">
                    <button type="button" className="btn btn--primary" onClick={() => setShowModel((current) => !current)}>
                      {showModel ? <EyeOff size={16} /> : <Eye size={16} />}
                      {showModel ? '3D-Vorschau ausblenden' : '3D-Vorschau anzeigen'}
                    </button>
                    <label htmlFor="pd-model-input" className={`btn btn--secondary ${modelBusy ? 'is-loading' : ''}`}>
                      {!modelBusy && <Upload size={16} />} GLB ersetzen
                    </label>
                    <input
                      ref={modelInputRef}
                      id="pd-model-input"
                      type="file"
                      accept=".glb,model/gltf-binary"
                      className="sr-only"
                      disabled={modelBusy}
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) void uploadModel(file);
                      }}
                    />
                    <button type="button" className="btn btn--danger" onClick={() => setRemoveModelOpen(true)} disabled={modelBusy}>
                      <Trash2 size={16} /> Entfernen
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h3 className="display-sm">Eigenes 3D-Modell zuordnen</h3>
                  <p className="pd-card__note">
                    Lade eine GLB-Datei (Binary glTF, maximal {MAX_GLB_BYTES / (1024 * 1024)} MB) hoch. Sie wird als Projektmodell gespeichert
                    und kann hier gedreht und gezoomt werden. Für die Darstellung gelten die Grenzen deines Geräts; große Modelle können auf
                    Smartphones langsam laden.
                  </p>
                  <div className="form-actions">
                    <label htmlFor="pd-model-input" className={`btn btn--primary ${modelBusy ? 'is-loading' : ''}`}>
                      {!modelBusy && <CloudUpload size={16} />} GLB-Modell hochladen
                    </label>
                    <input
                      ref={modelInputRef}
                      id="pd-model-input"
                      type="file"
                      accept=".glb,model/gltf-binary"
                      className="sr-only"
                      disabled={modelBusy}
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) void uploadModel(file);
                      }}
                    />
                  </div>
                  <p className="field__hint">
                    Hinweis: Der Upload ersetzt ein vorhandenes Modell und setzt den Prüfstatus des Projekts auf „Entwurf“.
                  </p>
                </>
              )}

              {modelError && (
                <div className="form-error" role="alert">
                  <ShieldAlert size={16} />
                  <span>{modelError}</span>
                </div>
              )}

              {showModel && model3d.hasUpload && (
                <ModelPreviewBoundary key={modelVersion}>
                  <Suspense
                    fallback={
                      <div className="glb-viewer scene-frame">
                        <div className="scene-loading">
                          <Rotate3d size={28} className="scene-loading__icon" />
                          <span>3D-Vorschau wird geladen …</span>
                        </div>
                      </div>
                    }
                  >
                    <LazyGlbViewer projectId={project.id} version={modelVersion} />
                  </Suspense>
                </ModelPreviewBoundary>
              )}
            </div>

            <div className="surface pd-card">
              <div className="pd-card__head">
                <span className="eyebrow eyebrow--plain">KI-Rekonstruktion</span>
                <span className={`badge ${reconConfigured ? 'badge--ok' : 'badge--warn'}`}>
                  {reconConfigured ? (
                    <>
                      <Check size={12} /> Anbieter verbunden
                    </>
                  ) : (
                    <>
                      <Lock size={12} /> vorbereitet, nicht verbunden
                    </>
                  )}
                </span>
              </div>
              <h3 className="display-sm">{reconConfigured ? 'Rekonstruktion anfragen' : 'Noch kein Rekonstruktionsanbieter'}</h3>
              {capabilities ? (
                reconConfigured ? (
                  <p className="pd-card__note">
                    Verbunden mit <strong>{capabilities.reconstruction.providerLabel}</strong>. Die Anfrage sendet Fahrzeugdaten, die
                    Fotoabdeckung und Bildverweise. Fehlende Perspektiven werden mitgeteilt. Das Ergebnis ist ein ungeprüfter Entwurf und
                    keine Garantie für Maßstab oder Genauigkeit.
                  </p>
                ) : (
                  <p className="pd-card__note">
                    Die Schnittstelle ist vorbereitet, aber es ist kein Anbieter konfiguriert. Es wurde und wird kein 3D-Modell aus deinen
                    Fotos erzeugt. Ein einzelnes Foto ist nie eine belastbare Grundlage für ein maßstabsgetreues Modell; für eine Anfrage
                    müssen aussagekräftige Perspektiven vorhanden sein.
                  </p>
                )
              ) : (
                <p className="pd-card__note">Anbieterstatus wird geladen …</p>
              )}

              <div className="recon-coverage">
                <div className="row row--between">
                  <span className="mono muted">Übermittelte Fotoabdeckung</span>
                  <strong>
                    {requiredPresent} / {coverage.requiredTotal} Pflichtperspektiven
                  </strong>
                </div>
                {missingLabels.length > 0 ? (
                  <p className="recon-coverage__missing">Fehlende Perspektiven würden mitgeteilt: {missingLabels.join(', ')}</p>
                ) : (
                  <p className="recon-coverage__complete">
                    <Check size={14} /> Alle Pflichtperspektiven vorhanden – dennoch bleibt die Rekonstruktion eine Schätzung.
                  </p>
                )}
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className={`btn btn--secondary ${reconBusy ? 'is-loading' : ''}`}
                  onClick={requestReconstruction}
                  disabled={!reconConfigured || reconBusy || images.length === 0}
                  title={
                    !reconConfigured
                      ? 'Kein Rekonstruktionsanbieter verbunden – es wird kein Modell erzeugt.'
                      : images.length === 0
                        ? 'Zuerst Fotos hochladen.'
                        : 'Rekonstruktion beim verbundenen Anbieter anfragen'
                  }
                >
                  {reconBusy ? 'Anfrage läuft …' : 'Rekonstruktion anfragen'}
                  {!reconBusy && <Sparkles size={15} />}
                </button>
              </div>
              {!reconConfigured && (
                <p className="field__hint">
                  Konfiguration für Betreiber: <code>RECONSTRUCTION_API_URL</code> und <code>RECONSTRUCTION_API_KEY</code> als
                  Umgebungsvariablen setzen. Ohne sie antwortet die API ehrlich mit Status 503.
                </p>
              )}
              {reconResult && (
                <div className={`form-${reconResult.tone === 'error' ? 'error' : 'info'}`} role="status">
                  <Info size={16} />
                  <span>{reconResult.text}</span>
                </div>
              )}
            </div>
          </div>

          <div className="projects-foot">
            <p className="muted">
              <Clock size={14} /> Letzte Aktualisierung {formatDateTime(project.updatedAt)}. Fahrzeugdaten und Fotos können jederzeit über
              „Bearbeiten“ geändert werden.
            </p>
            <Link to={`/projekte/${project.id}/bearbeiten`} className="btn btn--secondary btn--sm">
              <Pencil size={15} /> Bearbeiten
            </Link>
          </div>
        </div>
      </section>

      {/* ----------------------------- Modals ------------------------------ */}
      <Modal
        open={deleteOpen}
        onClose={() => {
          if (!deleting) setDeleteOpen(false);
        }}
        eyebrow="Projekt löschen"
        title="Projekt endgültig löschen?"
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setDeleteOpen(false)} disabled={deleting}>
              Abbrechen
            </button>
            <button type="button" className={`btn btn--danger-solid ${deleting ? 'is-loading' : ''}`} onClick={deleteProject} disabled={deleting}>
              {deleting ? 'Wird gelöscht …' : 'Endgültig löschen'}
            </button>
          </>
        }
      >
        {deleteError && (
          <div className="form-error" role="alert">
            {deleteError}
          </div>
        )}
        <p>
          Dabei werden <strong>{project.manufacturer} {project.model}</strong>, alle {images.length} Fotos und ein eventuell vorhandenes
          GLB-Modell dauerhaft entfernt. Dieser Schritt kann nicht rückgängig gemacht werden.
        </p>
      </Modal>

      <Modal
        open={removeModelOpen}
        onClose={() => {
          if (!modelBusy) setRemoveModelOpen(false);
        }}
        eyebrow="3D-Modell"
        title="GLB-Modell entfernen?"
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setRemoveModelOpen(false)} disabled={modelBusy}>
              Abbrechen
            </button>
            <button type="button" className={`btn btn--danger-solid ${modelBusy ? 'is-loading' : ''}`} onClick={removeModel} disabled={modelBusy}>
              {modelBusy ? 'Wird entfernt …' : 'Modell entfernen'}
            </button>
          </>
        }
      >
        <p>
          Die Datei <strong>{model3d.originalName ?? 'Modell.glb'}</strong> wird vom Server gelöscht. Fahrzeugdaten und Fotos bleiben
          erhalten. Der Prüfstatus wird auf „Entwurf“ zurückgesetzt.
        </p>
      </Modal>
    </div>
  );
}
