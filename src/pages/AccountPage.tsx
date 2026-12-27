import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  FolderKanban,
  KeyRound,
  Layers,
  Mail,
  Pencil,
  Plus,
  Save,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserRound,
} from 'lucide-react';
import {
  ApiError,
  formatDateTime,
  type Configuration,
  type ProjectSummary,
  type User,
} from '../../shared/types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiDelete, apiGet, apiPost, errorMessage, isAbortError } from '../lib/api';
import { ErrorBlock, LoadingBlock, Modal, PageHead, ReviewBadge } from '../components/ui';

type TabKey = 'uebersicht' | 'konfigurationen' | 'projekte' | 'profil';

const TABS: Array<{ key: TabKey; label: string }> = [
  { key: 'uebersicht', label: 'Übersicht' },
  { key: 'konfigurationen', label: 'Konfigurationen' },
  { key: 'projekte', label: 'Meine Motorräder' },
  { key: 'profil', label: 'Profil & Passwort' },
];

const ROLE_LABELS: Record<User['role'], string> = { user: 'Nutzerkonto', admin: 'Administrator' };

function fieldErrorsFrom(error: unknown): Record<string, string> {
  return error instanceof ApiError && error.fields ? error.fields : {};
}

function projectMeta(project: ProjectSummary): string {
  const parts: string[] = [];
  if (project.year) parts.push(String(project.year));
  if (project.displacementCc) parts.push(`${project.displacementCc} cm³`);
  parts.push(project.bikeType);
  return parts.join(' · ');
}

export function AccountPage() {
  const { user, updateProfile } = useAuth();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const tabParam = searchParams.get('tab');
  const tab: TabKey = TABS.some((item) => item.key === tabParam) ? (tabParam as TabKey) : 'uebersicht';
  const setTab = (next: TabKey) => {
    const params = new URLSearchParams(searchParams);
    if (next === 'uebersicht') params.delete('tab');
    else params.set('tab', next);
    setSearchParams(params, { replace: true });
  };

  const [configs, setConfigs] = useState<Configuration[]>([]);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [deleteTarget, setDeleteTarget] = useState<Configuration | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [profileName, setProfileName] = useState(user?.name ?? '');
  const [profileEmail, setProfileEmail] = useState(user?.email ?? '');
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileFields, setProfileFields] = useState<Record<string, string>>({});
  const [profileDone, setProfileDone] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPassword2, setNewPassword2] = useState('');
  const [pwBusy, setPwBusy] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwFields, setPwFields] = useState<Record<string, string>>({});
  const [pwDone, setPwDone] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setProfileName(user.name);
    setProfileEmail(user.email);
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    Promise.all([
      apiGet<{ items: Configuration[] }>('/api/configurations', controller.signal),
      apiGet<{ items: ProjectSummary[] }>('/api/projects', controller.signal),
    ])
      .then(([configResponse, projectResponse]) => {
        if (controller.signal.aborted) return;
        setConfigs(configResponse.items);
        setProjects(projectResponse.items);
        setLoading(false);
      })
      .catch((err) => {
        if (isAbortError(err)) return;
        setError(errorMessage(err));
        setLoading(false);
      });
    return () => controller.abort();
  }, [user, reloadKey]);

  const photoCount = useMemo(() => projects.reduce((sum, project) => sum + project.imageCount, 0), [projects]);

  if (!user) {
    return (
      <div className="container section">
        <LoadingBlock label="Kontodaten werden geladen …" />
      </div>
    );
  }

  const firstName = user.name.trim().split(/\s+/)[0] || user.name;

  const openConfigHref = (config: Configuration) =>
    config.motorcycleSlug ? `/konfigurator?motorrad=${encodeURIComponent(config.motorcycleSlug)}&konfiguration=${encodeURIComponent(config.id)}` : null;

  const confirmDeleteConfig = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await apiDelete(`/api/configurations/${deleteTarget.id}`);
      setConfigs((current) => current.filter((config) => config.id !== deleteTarget.id));
      toast(`Konfiguration „${deleteTarget.name}“ gelöscht.`, 'info');
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(errorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault();
    setProfileError(null);
    setProfileFields({});
    setProfileDone(false);
    if (profileName.trim().length < 2) {
      setProfileFields({ name: 'Name angeben (mindestens 2 Zeichen).' });
      return;
    }
    setProfileBusy(true);
    try {
      const updated = await updateProfile(profileName.trim(), profileEmail.trim());
      setProfileName(updated.name);
      setProfileEmail(updated.email);
      setProfileDone(true);
      toast('Profil gespeichert.', 'success');
    } catch (err) {
      setProfileError(errorMessage(err));
      setProfileFields(fieldErrorsFrom(err));
    } finally {
      setProfileBusy(false);
    }
  };

  const savePassword = async (event: FormEvent) => {
    event.preventDefault();
    setPwError(null);
    setPwFields({});
    setPwDone(null);
    if (newPassword.length < 8) {
      setPwFields({ newPassword: 'Neues Passwort muss mindestens 8 Zeichen haben.' });
      return;
    }
    if (newPassword !== newPassword2) {
      setPwFields({ newPassword2: 'Die beiden Passwörter stimmen nicht überein.' });
      return;
    }
    setPwBusy(true);
    try {
      const response = await apiPost<{ ok: boolean; message?: string }>('/api/auth/change-password', {
        currentPassword,
        newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setNewPassword2('');
      setPwDone(response.message ?? 'Passwort aktualisiert. Andere Sitzungen wurden abgemeldet.');
      toast('Passwort geändert.', 'success');
    } catch (err) {
      setPwError(errorMessage(err));
      setPwFields(fieldErrorsFrom(err));
    } finally {
      setPwBusy(false);
    }
  };

  const latestConfigs = configs.slice(0, 3);
  const latestProjects = projects.slice(0, 3);

  return (
    <div className="account-page">
      <PageHead
        index="K"
        eyebrow="Persönlicher Bereich"
        title={`Hallo, ${firstName}.`}
        lead="Hier findest du deine gespeicherten Konfigurationen, eigenen Motorradprojekte und Kontoeinstellungen."
      >
        <div className="row account-head-meta">
          <span className="badge badge--accent">
            <UserRound size={12} /> {ROLE_LABELS[user.role]}
          </span>
          <span className="badge">
            <Mail size={12} /> {user.email}
          </span>
          {user.role === 'admin' && (
            <Link to="/admin" className="btn btn--secondary btn--sm">
              <ShieldCheck size={15} /> Zur Administration
            </Link>
          )}
        </div>
      </PageHead>

      <section className="section section--tight">
        <div className="container">
          <div className="tabs account-tabs" role="tablist" aria-label="Kontobereiche">
            {TABS.map((item) => {
              const count = item.key === 'konfigurationen' ? configs.length : item.key === 'projekte' ? projects.length : null;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.key}
                  className={`tab ${tab === item.key ? 'is-active' : ''}`}
                  onClick={() => setTab(item.key)}
                >
                  {item.label}
                  {count !== null && !loading && <span className="tab__count">{count}</span>}
                </button>
              );
            })}
          </div>

          <div className="account-body">
            {loading && tab !== 'profil' ? (
              <LoadingBlock label="Kontodaten werden geladen …" />
            ) : error && tab !== 'profil' ? (
              <ErrorBlock message={error} onRetry={() => setReloadKey((key) => key + 1)} />
            ) : tab === 'uebersicht' ? (
              <>
                <div className="stat-row">
                  <button type="button" className="stat-card stat-card--btn surface" onClick={() => setTab('konfigurationen')}>
                    <span className="mono muted">Konfigurationen</span>
                    <strong>{configs.length}</strong>
                    <span>gespeicherte Varianten</span>
                    <ArrowUpRight size={16} className="stat-card__arrow" />
                  </button>
                  <button type="button" className="stat-card stat-card--btn surface" onClick={() => setTab('projekte')}>
                    <span className="mono muted">Eigene Motorräder</span>
                    <strong>{projects.length}</strong>
                    <span>Projekte in deinem Konto</span>
                    <ArrowUpRight size={16} className="stat-card__arrow" />
                  </button>
                  <div className="stat-card surface">
                    <span className="mono muted">Fotos</span>
                    <strong>{photoCount}</strong>
                    <span>in eigenen Projekten</span>
                  </div>
                  <button type="button" className="stat-card stat-card--btn surface" onClick={() => setTab('profil')}>
                    <span className="mono muted">Konto</span>
                    <strong>{ROLE_LABELS[user.role] === 'Administrator' ? 'Admin' : 'Nutzer'}</strong>
                    <span>Profil &amp; Passwort verwalten</span>
                    <ArrowUpRight size={16} className="stat-card__arrow" />
                  </button>
                </div>

                <div className="account-grid">
                  <section className="surface account-panel">
                    <div className="account-panel__head">
                      <div>
                        <span className="eyebrow eyebrow--plain">Meine Konfigurationen</span>
                        <h2 className="display-sm">Zuletzt gespeicherte Varianten</h2>
                      </div>
                      <Link to="/konfigurator" className="btn btn--primary btn--sm">
                        <Box size={15} /> Neue Variante
                      </Link>
                    </div>
                    {latestConfigs.length === 0 ? (
                      <div className="account-empty">
                        <span className="empty-state__icon">
                          <Layers size={24} />
                        </span>
                        <h3>Noch keine Konfiguration gespeichert</h3>
                        <p>Öffne den 3D-Testträger, tausche Bauteile und speichere deine erste Variante im Konto.</p>
                        <Link to="/konfigurator" className="btn btn--primary btn--sm">
                          Konfigurator öffnen <ArrowRight size={15} />
                        </Link>
                      </div>
                    ) : (
                      <ul className="account-mini-list">
                        {latestConfigs.map((config) => {
                          const href = openConfigHref(config);
                          return (
                            <li key={config.id}>
                              <div>
                                <strong>{config.name}</strong>
                                <span className="muted">
                                  {config.motorcycleName ?? 'Motorrad'} · {config.snapshot.changedCount} Änderung(en)
                                  {config.snapshot.decorName ? ` · Dekor: ${config.snapshot.decorName}` : ''}
                                </span>
                                <span className="mono muted">Geändert {formatDateTime(config.updatedAt)}</span>
                              </div>
                              {href ? (
                                <Link to={href} className="btn btn--secondary btn--sm">
                                  Öffnen <ArrowUpRight size={14} />
                                </Link>
                              ) : (
                                <span className="badge">Motorrad nicht verfügbar</span>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                    {configs.length > 3 && (
                      <button type="button" className="text-link account-panel__more" onClick={() => setTab('konfigurationen')}>
                        Alle {configs.length} Konfigurationen ansehen <ArrowRight size={15} />
                      </button>
                    )}
                  </section>

                  <section className="surface account-panel">
                    <div className="account-panel__head">
                      <div>
                        <span className="eyebrow eyebrow--plain">Meine Motorräder</span>
                        <h2 className="display-sm">Eigene Projekte</h2>
                      </div>
                      <Link to="/projekte/neu" className="btn btn--primary btn--sm">
                        <Plus size={15} /> Anlegen
                      </Link>
                    </div>
                    {latestProjects.length === 0 ? (
                      <div className="account-empty">
                        <span className="empty-state__icon">
                          <FolderKanban size={24} />
                        </span>
                        <h3>Noch kein eigenes Motorrad</h3>
                        <p>Lege ein Projekt mit Fotos in sieben Perspektiven an. Alles bleibt privat in deinem Konto.</p>
                        <Link to="/projekte/neu" className="btn btn--primary btn--sm">
                          Motorrad anlegen <ArrowRight size={15} />
                        </Link>
                      </div>
                    ) : (
                      <ul className="account-mini-list">
                        {latestProjects.map((project) => (
                          <li key={project.id}>
                            <div>
                              <strong>
                                {project.manufacturer} {project.model}
                              </strong>
                              <span className="muted">
                                {projectMeta(project)} · {project.imageCount} Fotos · {project.coverageLabel}
                              </span>
                              <span className="mono muted">Aktualisiert {formatDateTime(project.updatedAt)}</span>
                            </div>
                            <div className="row account-mini-list__actions">
                              <ReviewBadge status={project.reviewStatus} />
                              <Link to={`/projekte/${project.id}`} className="btn btn--secondary btn--sm">
                                Öffnen
                              </Link>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                    {projects.length > 3 && (
                      <button type="button" className="text-link account-panel__more" onClick={() => setTab('projekte')}>
                        Alle {projects.length} Projekte ansehen <ArrowRight size={15} />
                      </button>
                    )}
                  </section>
                </div>

                <div className="surface account-profile-strip">
                  <div className="row">
                    <span className="account-avatar" aria-hidden="true">
                      {user.name
                        .trim()
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((part) => part[0]?.toUpperCase() ?? '')
                        .join('')}
                    </span>
                    <div>
                      <strong>{user.name}</strong>
                      <span className="muted">{user.email}</span>
                    </div>
                  </div>
                  <div className="row">
                    <span className="mono muted">Mitglied seit {formatDateTime(user.createdAt)}</span>
                    <button type="button" className="btn btn--secondary btn--sm" onClick={() => setTab('profil')}>
                      <Pencil size={15} /> Profil bearbeiten
                    </button>
                  </div>
                </div>
              </>
            ) : tab === 'konfigurationen' ? (
              <div className="account-stack">
                <div className="account-section-head">
                  <div>
                    <span className="eyebrow">Konfigurationen</span>
                    <h2 className="display-md">Gespeicherte Varianten</h2>
                    <p className="lead">
                      Jede Variante enthält Motorrad, Bauteile, Dekor und die Vergleichsübersicht. Öffne sie im Konfigurator, um
                      weiterzubauen oder eine neue Variante daraus zu speichern.
                    </p>
                  </div>
                  <Link to="/konfigurator" className="btn btn--primary">
                    <Box size={16} /> Neue Variante konfigurieren
                  </Link>
                </div>

                {configs.length === 0 ? (
                  <div className="empty-state">
                    <span className="empty-state__icon">
                      <Layers size={26} />
                    </span>
                    <h3>Noch keine gespeicherte Konfiguration</h3>
                    <p>Öffne den Testträger oder ein Modell mit Testregeln, baue Bauteile um und speichere deine erste Variante.</p>
                    <div className="empty-state__actions">
                      <Link to="/konfigurator" className="btn btn--primary">
                        Testträger öffnen
                      </Link>
                      <Link to="/motorraeder/rieju-mrt-50-sm-trophy-mirage" className="btn btn--secondary">
                        Rieju-Demo ansehen
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="config-list">
                    {configs.map((config) => {
                      const href = openConfigHref(config);
                      const changes = config.snapshot.changes.filter((change) => change.kind !== 'unchanged');
                      return (
                        <article key={config.id} className="config-card surface">
                          <div className="config-card__main">
                            <div className="row">
                              <span className="badge badge--accent">{config.manufacturerName ?? 'Motorrad'}</span>
                              <span className="badge">{config.snapshot.changedCount} Änderung(en)</span>
                              {config.snapshot.decorName && <span className="badge">Dekor: {config.snapshot.decorName}</span>}
                            </div>
                            <h3>{config.name}</h3>
                            <p className="config-card__bike">{config.snapshot.motorcycleName ?? config.motorcycleName ?? 'Unbekanntes Motorrad'}</p>
                            {config.notes && <p className="config-card__notes">{config.notes}</p>}
                            {changes.length > 0 && (
                              <ul className="config-card__changes">
                                {changes.slice(0, 4).map((change) => (
                                  <li key={change.slot}>
                                    <span className="mono muted">{change.slotLabel}</span>
                                    <span>
                                      {change.fromPartName ?? 'Ausgebaut'} <ArrowRight size={12} /> {change.toPartName ?? 'Ausgebaut'}
                                    </span>
                                  </li>
                                ))}
                                {changes.length > 4 && <li className="muted">… und {changes.length - 4} weitere Änderung(en)</li>}
                              </ul>
                            )}
                            <p className="config-card__meta">
                              Erstellt {formatDateTime(config.createdAt)} · Zuletzt geändert {formatDateTime(config.updatedAt)} · Technische
                              Vergleichsdaten: {config.snapshot.technicalRows.some((row) => row.current !== null) ? 'vorhanden' : 'keine belastbaren Daten verfügbar'}
                            </p>
                          </div>
                          <div className="config-card__actions">
                            {href ? (
                              <Link to={href} className="btn btn--primary btn--sm">
                                Öffnen &amp; weiterbauen <ArrowUpRight size={15} />
                              </Link>
                            ) : (
                              <span className="badge badge--warn">Motorrad nicht verfügbar</span>
                            )}
                            <button
                              type="button"
                              className="btn btn--danger btn--sm"
                              onClick={() => {
                                setDeleteError(null);
                                setDeleteTarget(config);
                              }}
                            >
                              <Trash2 size={15} /> Löschen
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : tab === 'projekte' ? (
              <div className="account-stack">
                <div className="account-section-head">
                  <div>
                    <span className="eyebrow">Meine Motorräder</span>
                    <h2 className="display-md">Eigene Projekte</h2>
                    <p className="lead">
                      Jedes eigene Motorrad ist ein Projekt mit Fahrzeugdaten, Fotos, optionalem GLB-Modell und Prüfstatus.
                    </p>
                  </div>
                  <Link to="/projekte/neu" className="btn btn--primary">
                    <Plus size={16} /> Motorrad anlegen
                  </Link>
                </div>

                {projects.length === 0 ? (
                  <div className="empty-state">
                    <span className="empty-state__icon">
                      <FolderKanban size={26} />
                    </span>
                    <h3>Noch kein eigenes Motorrad</h3>
                    <p>Lege dein erstes Projekt an und dokumentiere es mit Fotos aus sieben Perspektiven.</p>
                    <div className="empty-state__actions">
                      <Link to="/projekte/neu" className="btn btn--primary">
                        Projekt starten
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="config-list">
                    {projects.map((project) => (
                      <article key={project.id} className="config-card surface">
                        <div className="config-card__main">
                          <div className="row">
                            <ReviewBadge status={project.reviewStatus} />
                            <span className={`badge coverage-badge coverage-badge--${project.coverageLevel}`}>{project.coverageLabel}</span>
                            {project.hasModelUpload && (
                              <span className="badge badge--accent">
                                <Box size={12} /> GLB
                              </span>
                            )}
                          </div>
                          <h3>
                            {project.manufacturer} {project.model}
                          </h3>
                          <p className="config-card__bike">{projectMeta(project)}</p>
                          <p className="config-card__meta">
                            {project.imageCount} Fotos · Aktualisiert {formatDateTime(project.updatedAt)}
                          </p>
                        </div>
                        <div className="config-card__actions">
                          <Link to={`/projekte/${project.id}`} className="btn btn--primary btn--sm">
                            Öffnen <ArrowUpRight size={15} />
                          </Link>
                          <Link to={`/projekte/${project.id}/bearbeiten`} className="btn btn--secondary btn--sm">
                            <Pencil size={15} /> Bearbeiten
                          </Link>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
                <p className="catalog-footnote">
                  <Link to="/projekte" className="text-link">
                    Zur vollständigen Projektübersicht <ArrowRight size={14} />
                  </Link>
                </p>
              </div>
            ) : (
              <div className="account-stack">
                <div className="account-section-head">
                  <div>
                    <span className="eyebrow">Kontoeinstellungen</span>
                    <h2 className="display-md">Profil &amp; Passwort</h2>
                    <p className="lead">Änderungen werden serverseitig geprüft und sofort in deinem Konto gespeichert.</p>
                  </div>
                  <span className="badge badge--accent">
                    <ShieldCheck size={12} /> {ROLE_LABELS[user.role]}
                  </span>
                </div>

                <div className="account-profile-grid">
                  <form className="surface account-panel" onSubmit={saveProfile} noValidate>
                    <div className="account-panel__head">
                      <div>
                        <span className="eyebrow eyebrow--plain">Profil</span>
                        <h3 className="display-sm">Persönliche Angaben</h3>
                      </div>
                      <UserRound size={20} className="muted" />
                    </div>
                    {profileError && (
                      <div className="form-error" role="alert">
                        {profileError}
                      </div>
                    )}
                    {profileDone && (
                      <div className="form-success" role="status">
                        Profil gespeichert.
                      </div>
                    )}
                    <div className="field">
                      <label className="field__label" htmlFor="acc-name">
                        Name
                      </label>
                      <input
                        id="acc-name"
                        className={`input ${profileFields.name ? 'has-error' : ''}`}
                        value={profileName}
                        onChange={(event) => setProfileName(event.target.value)}
                        maxLength={80}
                        autoComplete="name"
                      />
                      {profileFields.name && <span className="field__error">{profileFields.name}</span>}
                    </div>
                    <div className="field">
                      <label className="field__label" htmlFor="acc-email">
                        E-Mail-Adresse
                      </label>
                      <input
                        id="acc-email"
                        className={`input ${profileFields.email ? 'has-error' : ''}`}
                        type="email"
                        value={profileEmail}
                        onChange={(event) => setProfileEmail(event.target.value)}
                        autoComplete="email"
                      />
                      {profileFields.email && <span className="field__error">{profileFields.email}</span>}
                    </div>
                    <dl className="kv account-kv">
                      <dt>Rolle</dt>
                      <dd>{ROLE_LABELS[user.role]}</dd>
                      <dt>Mitglied seit</dt>
                      <dd>{formatDateTime(user.createdAt)}</dd>
                      <dt>Konto-ID</dt>
                      <dd className="mono mono--case">{user.id}</dd>
                    </dl>
                    <div className="form-actions">
                      <button type="submit" className={`btn btn--primary ${profileBusy ? 'is-loading' : ''}`} disabled={profileBusy}>
                        {profileBusy ? 'Speichert …' : 'Profil speichern'} {!profileBusy && <Save size={15} />}
                      </button>
                    </div>
                  </form>

                  <form className="surface account-panel" onSubmit={savePassword} noValidate>
                    <div className="account-panel__head">
                      <div>
                        <span className="eyebrow eyebrow--plain">Sicherheit</span>
                        <h3 className="display-sm">Passwort ändern</h3>
                      </div>
                      <KeyRound size={20} className="muted" />
                    </div>
                    {pwError && (
                      <div className="form-error" role="alert">
                        {pwError}
                      </div>
                    )}
                    {pwDone && (
                      <div className="form-success" role="status">
                        {pwDone}
                      </div>
                    )}
                    <input type="text" name="username" autoComplete="username" value={user.email} readOnly hidden />
                    <div className="field">
                      <label className="field__label" htmlFor="acc-current-pw">
                        Aktuelles Passwort
                      </label>
                      <input
                        id="acc-current-pw"
                        className={`input ${pwFields.currentPassword ? 'has-error' : ''}`}
                        type="password"
                        value={currentPassword}
                        onChange={(event) => setCurrentPassword(event.target.value)}
                        autoComplete="current-password"
                      />
                      {pwFields.currentPassword && <span className="field__error">{pwFields.currentPassword}</span>}
                    </div>
                    <div className="field">
                      <label className="field__label" htmlFor="acc-new-pw">
                        Neues Passwort
                      </label>
                      <input
                        id="acc-new-pw"
                        className={`input ${pwFields.newPassword ? 'has-error' : ''}`}
                        type="password"
                        value={newPassword}
                        onChange={(event) => setNewPassword(event.target.value)}
                        autoComplete="new-password"
                      />
                      {pwFields.newPassword ? (
                        <span className="field__error">{pwFields.newPassword}</span>
                      ) : (
                        <span className="field__hint">Mindestens 8 Zeichen. Andere Sitzungen werden danach abgemeldet.</span>
                      )}
                    </div>
                    <div className="field">
                      <label className="field__label" htmlFor="acc-new-pw2">
                        Neues Passwort wiederholen
                      </label>
                      <input
                        id="acc-new-pw2"
                        className={`input ${pwFields.newPassword2 ? 'has-error' : ''}`}
                        type="password"
                        value={newPassword2}
                        onChange={(event) => setNewPassword2(event.target.value)}
                        autoComplete="new-password"
                      />
                      {pwFields.newPassword2 && <span className="field__error">{pwFields.newPassword2}</span>}
                    </div>
                    <div className="form-actions">
                      <button type="submit" className={`btn btn--secondary ${pwBusy ? 'is-loading' : ''}`} disabled={pwBusy}>
                        {pwBusy ? 'Speichert …' : 'Passwort ändern'}
                        {!pwBusy && <KeyRound size={15} />}
                      </button>
                    </div>
                    <p className="field__hint">
                      <ShieldAlert size={13} /> Aus Sicherheitsgründen werden bestehende Sitzungen auf anderen Geräten beendet. Deine aktuelle
                      Sitzung bleibt aktiv.
                    </p>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        eyebrow="Konfiguration löschen"
        title="Gespeicherte Variante löschen?"
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setDeleteTarget(null)} disabled={deleting}>
              Abbrechen
            </button>
            <button type="button" className={`btn btn--danger-solid ${deleting ? 'is-loading' : ''}`} onClick={confirmDeleteConfig} disabled={deleting}>
              {deleting ? 'Wird gelöscht …' : 'Variante löschen'}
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
          Die Variante <strong>„{deleteTarget?.name}“</strong> für {deleteTarget?.motorcycleName ?? 'dieses Motorrad'} wird dauerhaft
          gelöscht. Andere Varianten und das Motorrad selbst bleiben erhalten. Dieser Schritt kann nicht rückgängig gemacht werden.
        </p>
      </Modal>
    </div>
  );
}
