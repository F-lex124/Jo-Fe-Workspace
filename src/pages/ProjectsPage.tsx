import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Box, Camera, CircleDashed, FolderKanban, Plus, ShieldCheck } from 'lucide-react';
import { formatDateTime, type ProjectSummary } from '../../shared/types';
import { useAuth } from '../context/AuthContext';
import { apiGet, errorMessage, isAbortError } from '../lib/api';
import { ErrorBlock, LoadingBlock, PageHead, ReviewBadge } from '../components/ui';

const COVERAGE_PERCENT: Record<ProjectSummary['coverageLevel'], number> = {
  none: 0,
  low: 28,
  partial: 60,
  complete: 100,
};

function projectMeta(project: ProjectSummary): string {
  const parts: string[] = [];
  if (project.year) parts.push(String(project.year));
  if (project.displacementCc) parts.push(`${project.displacementCc} cm³`);
  parts.push(project.bikeType);
  return parts.join(' · ');
}

export function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<ProjectSummary[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    apiGet<{ items: ProjectSummary[] }>('/api/projects', controller.signal)
      .then((response) => {
        if (controller.signal.aborted) return;
        setProjects(response.items);
        setLoading(false);
      })
      .catch((err) => {
        if (isAbortError(err)) return;
        setError(errorMessage(err));
        setLoading(false);
      });
    return () => controller.abort();
  }, [reloadKey]);

  const items = projects ?? [];
  const totalImages = items.reduce((sum, project) => sum + project.imageCount, 0);
  const withModel = items.filter((project) => project.hasModelUpload).length;
  const inReview = items.filter((project) => project.reviewStatus !== 'draft').length;

  return (
    <div className="projects-page">
      <PageHead
        index="05"
        eyebrow="Eigene Motorräder"
        title="Meine Projekte"
        lead={
          user
            ? `${user.name.split(' ')[0]}, hier verwaltest du deine eigenen Motorräder: Fahrzeugdaten, Fotos in sieben Perspektiven, GLB-Modell und Prüfstatus.`
            : 'Hier verwaltest du deine eigenen Motorräder, Fotos, GLB-Modelle und den Prüfstatus.'
        }
      >
        <div className="row projects-head-actions">
          <Link to="/projekte/neu" className="btn btn--primary">
            <Plus size={16} /> Motorrad anlegen
          </Link>
          <Link to="/konto" className="btn btn--secondary">
            Zu meinem Bereich
          </Link>
        </div>
      </PageHead>

      <section className="section section--tight">
        <div className="container">
          {loading ? (
            <LoadingBlock label="Projekte werden geladen …" />
          ) : error ? (
            <ErrorBlock message={error} onRetry={() => setReloadKey((key) => key + 1)} />
          ) : items.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state__icon">
                <FolderKanban size={28} />
              </span>
              <span className="eyebrow eyebrow--plain">Noch kein eigenes Motorrad</span>
              <h3>Lege dein erstes Motorradprojekt an.</h3>
              <p>
                Erfasse Hersteller, Modell und optionale Fahrzeugdaten, lade Fotos aus den Perspektiven hoch und behalte den Fortschritt in
                deinem Konto. Du kannst später jederzeit weitere Fotos ergänzen oder ein GLB-Modell zuordnen.
              </p>
              <div className="empty-state__actions">
                <Link to="/projekte/neu" className="btn btn--primary">
                  <Plus size={16} /> Motorrad anlegen
                </Link>
                <Link to="/motorraeder" className="btn btn--secondary">
                  Erst im Katalog stöbern
                </Link>
              </div>
              <ul className="project-empty-facts">
                <li>
                  <Camera size={15} /> 7 Pflichtperspektiven + bis zu 5 Detailfotos
                </li>
                <li>
                  <Box size={15} /> Eigenes GLB-Modell optional zuordnen
                </li>
                <li>
                  <ShieldCheck size={15} /> Einreichen ab 4 Pflichtperspektiven
                </li>
              </ul>
            </div>
          ) : (
            <>
              <div className="stat-row">
                <div className="stat-card surface">
                  <span className="mono muted">Projekte</span>
                  <strong>{items.length}</strong>
                  <span>in deinem Konto gespeichert</span>
                </div>
                <div className="stat-card surface">
                  <span className="mono muted">Fotos</span>
                  <strong>{totalImages}</strong>
                  <span>über alle Perspektiven</span>
                </div>
                <div className="stat-card surface">
                  <span className="mono muted">GLB-Modelle</span>
                  <strong>{withModel}</strong>
                  <span>hochgeladen und zugeordnet</span>
                </div>
                <div className="stat-card surface">
                  <span className="mono muted">Eingereicht / geprüft</span>
                  <strong>{inReview}</strong>
                  <span>Projekte mit Prüfstatus</span>
                </div>
              </div>

              <div className="project-list">
                {items.map((project) => (
                  <article key={project.id} className="project-card surface">
                    <div className="project-card__head">
                      <div className="row">
                        <ReviewBadge status={project.reviewStatus} />
                        <span className={`badge coverage-badge coverage-badge--${project.coverageLevel}`}>{project.coverageLabel}</span>
                        {project.hasModelUpload && (
                          <span className="badge badge--accent">
                            <Box size={12} /> GLB zugeordnet
                          </span>
                        )}
                      </div>
                      <h3>
                        {project.manufacturer} {project.model}
                      </h3>
                      <p className="project-card__meta">{projectMeta(project)}</p>
                    </div>

                    <div className="project-card__cover">
                      <div className="project-card__cover-head">
                        <span className="mono muted">Fotoabdeckung</span>
                        <span className="mono">{project.imageCount} Fotos</span>
                      </div>
                      <div className="coverage-bar" role="presentation">
                        <span style={{ width: `${COVERAGE_PERCENT[project.coverageLevel]}%` }} />
                      </div>
                      <p className="project-card__updated">Aktualisiert: {formatDateTime(project.updatedAt)}</p>
                    </div>

                    <div className="project-card__actions">
                      <Link to={`/projekte/${project.id}`} className="btn btn--primary btn--sm">
                        Öffnen <ArrowUpRight size={15} />
                      </Link>
                      <Link to={`/projekte/${project.id}/bearbeiten`} className="btn btn--secondary btn--sm">
                        Bearbeiten
                      </Link>
                    </div>
                  </article>
                ))}
              </div>

              <div className="projects-foot">
                <p className="muted">
                  Jedes Projekt gehört ausschließlich zu deinem Konto. Bilder und GLB-Dateien werden über geschützte Endpunkte ausgeliefert
                  und sind für andere Nutzer nicht abrufbar.
                </p>
                <Link to="/projekte/neu" className="btn btn--secondary btn--sm">
                  <Plus size={15} /> Weiteres Motorrad anlegen
                </Link>
              </div>
            </>
          )}

          {!loading && !error && items.length > 0 && (
            <p className="catalog-footnote">
              <CircleDashed size={13} /> Hinweis: Ein Projekt ist ein eigener Fahrzeugdatensatz mit Fotos – kein Katalogmodell und kein
              automatisch erzeugtes 3D-Modell. Die KI-Rekonstruktion ist vorbereitet, aber nur mit verbundenem Anbieter nutzbar.{' '}
              <Link to="/projekte/neu" className="text-link">
                Neues Projekt starten <ArrowRight size={14} />
              </Link>
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
