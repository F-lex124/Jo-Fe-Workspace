import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  CircleDashed,
  FlaskConical,
  Info,
  Lock,
  Palette,
  ShieldQuestion,
  Wrench,
} from 'lucide-react';
import {
  ApiError,
  classLabel,
  formatPrice,
  SLOT_DEFINITIONS,
  yearLabel,
  type DecorPattern,
  type Motorcycle,
  type Part,
  type SpecQuality,
  type TechnicalRow,
} from '../../shared/types';
import { apiGet, errorMessage, isAbortError } from '../lib/api';
import { BikeArt } from '../components/BikeArt';
import { BikePhoto3D } from '../components/BikePhoto3D';
import { BikeViewer } from '../three/BikeViewer';
import { ORIGINAL_VISUALS } from '../three/originalVisuals';
import { hasModelKit, modelPhotoPath } from '../three/bikes';
import { Breadcrumbs, CompatBadge, ErrorBlock, LoadingBlock } from '../components/ui';

interface RawDecor {
  id: string;
  name: string;
  description: string;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  pattern: DecorPattern;
  status: 'demo' | 'unverified' | 'verified';
  data_source: string;
}

interface MotorcycleDetailResponse {
  motorcycle: Motorcycle;
  compatibleParts: Part[];
  unknownPartCount: number;
  incompatiblePartCount: number;
  decors: RawDecor[];
  compatibilityRuleCount: number;
  technicalRows: TechnicalRow[];
}

const SLOT_LABELS: Record<string, string> = Object.fromEntries(SLOT_DEFINITIONS.map((slot) => [slot.key, slot.label]));

const QUALITY_LABELS: Record<SpecQuality, string> = {
  unknown: 'Unbekannt',
  manufacturer: 'Herstellerangabe',
  measured: 'Gemessen',
  estimated: 'Berechnete Schätzung',
};

const STATUS_LABELS: Record<string, string> = {
  demo: 'Demo',
  unverified: 'Nicht verifiziert',
  verified: 'Verifiziert',
};

const PATTERN_LABELS: Record<string, string> = {
  solid: 'Uni',
  diagonal: 'Diagonale',
  split: 'Zweiteilung',
  stripes: 'Streifen',
};

function DataStatusBadge({ status }: { status: Motorcycle['dataStatus'] }) {
  const tone = status === 'verified' ? 'badge--ok' : status === 'demo' ? 'badge--warn' : '';
  return <span className={`badge ${tone}`}>{STATUS_LABELS[status] ?? status}</span>;
}

export function MotorcycleDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const [data, setData] = useState<MotorcycleDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [mediaMode, setMediaMode] = useState<'photo' | '3d'>('photo');

  useEffect(() => {
    setMediaMode('photo');
  }, [slug]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    apiGet<MotorcycleDetailResponse>(`/api/motorcycles/${encodeURIComponent(slug)}`, controller.signal)
      .then((response) => {
        if (controller.signal.aborted) return;
        setData(response);
        setLoading(false);
      })
      .catch((err) => {
        if (isAbortError(err)) return;
        setErrorStatus(err instanceof ApiError ? err.status : 0);
        setError(errorMessage(err));
        setLoading(false);
      });
    return () => controller.abort();
  }, [slug, reloadKey]);

  if (loading) {
    return (
      <div className="container section">
        <LoadingBlock label="Motorraddetails werden geladen …" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container section">
        {errorStatus === 404 ? (
          <div className="empty-state">
            <span className="empty-state__icon">
              <CircleDashed size={26} />
            </span>
            <span className="eyebrow">Nicht gefunden</span>
            <h3>Dieses Motorrad gibt es nicht – oder es ist noch nicht veröffentlicht.</h3>
            <p>{error ?? 'Das Modell wurde im Katalog nicht gefunden.'}</p>
            <div className="empty-state__actions">
              <Link to="/motorraeder" className="btn btn--primary">
                Zum Katalog
              </Link>
              <Link to="/konfigurator" className="btn btn--secondary">
                Testträger öffnen
              </Link>
            </div>
          </div>
        ) : (
          <ErrorBlock message={error ?? 'Die Details konnten nicht geladen werden.'} onRetry={() => setReloadKey((key) => key + 1)} />
        )}
      </div>
    );
  }

  const { motorcycle: bike, compatibleParts, decors, technicalRows } = data;
  const hasKit = hasModelKit(bike.slug);
  const configHref = `/konfigurator?motorrad=${encodeURIComponent(bike.slug)}`;
  const hasSpecs = technicalRows.some((row) => row.key !== 'configReference' && row.current !== null);

  return (
    <div className="bike-detail">
      <div className="container detail-crumbs">
        <Breadcrumbs items={[{ label: 'Start', to: '/' }, { label: 'Motorräder', to: '/motorraeder' }, { label: bike.name }]} />
      </div>

      {/* ------------------------------ Hero ------------------------------ */}
      <header className="container detail-hero">
        <div className="detail-hero__media scene-frame">
          {bike.imageUrl ? (
            <img src={bike.imageUrl} alt={bike.name} />
          ) : hasKit ? (
            mediaMode === '3d' ? (
              <div className="detail-hero__viewer">
                <BikeViewer modelSlug={bike.slug} visuals={ORIGINAL_VISUALS} preview autoRotate />
              </div>
            ) : (
              <BikePhoto3D
                className="detail-hero__photo"
                src={modelPhotoPath(bike.slug)}
                alt={`${bike.name} – 3D-Darstellung`}
                intensity={16}
              />
            )
          ) : (
            <BikeArt bikeType={bike.bikeType} label={bike.categorySlug ?? '3D'} />
          )}
          <div className="detail-hero__badges">
            <span className="badge badge--solid">{classLabel(bike)}</span>
            <span className="badge">{bike.bikeType}</span>
            {bike.isDemo && (
              <span className="badge badge--warn">
                <FlaskConical size={12} /> Testträger
              </span>
            )}
          </div>
          {!bike.imageUrl && (
            <span className="detail-hero__media-note">
              {hasKit
                ? mediaMode === 'photo'
                  ? 'Herstellerfoto · freigestellt in 3D'
                  : 'Interaktives 3D-Modell · prozedurale Näherung'
                : 'Bildplatzhalter · finales Motorradbild folgt'}
            </span>
          )}
          {!bike.imageUrl && hasKit && (
            <div className="detail-hero__media-toggle" role="group" aria-label="Ansicht wählen">
              <button
                type="button"
                className={mediaMode === 'photo' ? 'is-active' : ''}
                aria-pressed={mediaMode === 'photo'}
                onClick={() => setMediaMode('photo')}
              >
                3D-Foto
              </button>
              <button
                type="button"
                className={mediaMode === '3d' ? 'is-active' : ''}
                aria-pressed={mediaMode === '3d'}
                onClick={() => setMediaMode('3d')}
              >
                3D-Modell
              </button>
            </div>
          )}
        </div>

        <div className="detail-hero__copy">
          <span className="eyebrow eyebrow--plain">
            {bike.manufacturerName} · {bike.model}
          </span>
          <h1 className="display-lg">{bike.name}</h1>
          <p className="lead">
            {bike.description ??
              'Basiseintrag aus der Projektplanung. Eine ausführliche Modellbeschreibung, Bilder und belastbare technische Daten werden ergänzt, sobald sie vorliegen.'}
          </p>

          <div className="detail-tags">
            <DataStatusBadge status={bike.dataStatus} />
            <span className="badge">{yearLabel(bike)}</span>
            {bike.compatibilityReady ? (
              <span className="badge badge--warn">
                <FlaskConical size={12} /> Testkompatibilitäten hinterlegt
              </span>
            ) : (
              <span className="badge">Daten folgen</span>
            )}
          </div>

          <div className="form-actions detail-hero__actions">
            <Link to={configHref} className="btn btn--primary btn--lg">
              Jetzt konfigurieren <ArrowUpRight size={17} />
            </Link>
            <Link to="/teile" className="btn btn--secondary btn--lg">
              <Wrench size={17} /> Teilebibliothek
            </Link>
          </div>

          <div className={`notice ${bike.compatibilityReady ? '' : 'notice--warn'} detail-hero__notice`}>
            {bike.compatibilityReady ? <Info size={17} /> : <Lock size={17} />}
            <span>
              {bike.compatibilityReady
                ? hasKit
                  ? 'Für dieses Modell sind Demo-Kompatibilitätsregeln hinterlegt. Sie sind nicht technisch, rechtlich oder für den Straßenverkehr geprüft. Der 3D-Konfigurator zeigt das detaillierte 3D-Modell mit austauschbaren Bauteilen.'
                  : 'Für dieses Modell sind Demo-Kompatibilitätsregeln hinterlegt. Sie sind nicht technisch, rechtlich oder für den Straßenverkehr geprüft. Im 3D-Konfigurator wird weiterhin der neutrale Testträger TM-01 gezeigt.'
                : hasKit
                  ? 'Für dieses Modell fehlen Kompatibilitätsdaten. Du kannst das interaktive 3D-Modell ansehen, aber derzeit keine Teile einbauen und keine Konfiguration speichern.'
                  : 'Für dieses Modell fehlen Kompatibilitätsdaten. Du kannst die 3D-Vorschau mit dem Testträger öffnen, aber keine Teile einbauen und keine Konfiguration speichern.'}
            </span>
          </div>
        </div>
      </header>

      {/* --------------------------- Grunddaten --------------------------- */}
      <section className="section section--tight">
        <div className="container">
          <div className="section-head">
            <div className="section-head__copy">
              <span className="eyebrow">01 / Grunddaten</span>
              <h2 className="display-md">Datenbasis – ohne Erfindungen.</h2>
              <p className="lead">
                Alle Angaben stammen aus dem zentralen Datenbestand. Nicht gepflegte Werte bleiben leer und werden nicht geschätzt.
              </p>
            </div>
          </div>

          <div className="detail-facts-grid">
            <dl className="kv detail-kv surface">
              <dt>Hersteller</dt>
              <dd>{bike.manufacturerName}</dd>
              <dt>Modell</dt>
              <dd>{bike.model}</dd>
              <dt>Hubraumklasse</dt>
              <dd>{classLabel(bike)}</dd>
              <dt>Baujahr</dt>
              <dd className={yearLabel(bike).startsWith('Baujahr') ? 'is-missing' : ''}>{yearLabel(bike)}</dd>
              <dt>Motorradtyp</dt>
              <dd>{bike.bikeType}</dd>
              <dt>Datenstatus</dt>
              <dd>
                {STATUS_LABELS[bike.dataStatus] ?? bike.dataStatus}
                {bike.isDemo ? ' · Demo-Testträger' : ''}
              </dd>
              <dt>Datenquelle</dt>
              <dd>{bike.dataSource}</dd>
              <dt>3D-Modell</dt>
              <dd>Neutraler Testträger TM-01 (kein modellspezifisches GLB)</dd>
            </dl>

            <div className="surface detail-specs">
              <div className="detail-specs__head">
                <div>
                  <span className="eyebrow eyebrow--plain">Technische Werte</span>
                  <h3 className="display-sm">Leistung &amp; Gewicht</h3>
                </div>
                <span className="badge">Datenqualität: {QUALITY_LABELS[bike.specQuality] ?? 'Unbekannt'}</span>
              </div>
              <div className="spec-table" role="table" aria-label="Technische Grunddaten">
                {technicalRows.map((row) => (
                  <div className="spec-table__row" role="row" key={row.key}>
                    <span role="rowheader" className="spec-table__label">
                      {row.label}
                      {row.unit ? ` (${row.unit})` : ''}
                    </span>
                    <span role="cell" className={`spec-table__value ${row.current === null ? 'is-missing' : ''}`}>
                      {row.current === null ? 'Nicht hinterlegt' : `${row.current} ${row.unit}`}
                    </span>
                    <span role="cell" className="spec-table__quality">
                      {row.key === 'configReference' ? 'Hinweis' : QUALITY_LABELS[row.quality] ?? 'Unbekannt'}
                    </span>
                  </div>
                ))}
              </div>
              <div className="cfg-data-notice detail-specs__notice">
                <Info size={15} />
                <p>
                  {hasSpecs
                    ? `Quelle: ${bike.specSource ?? 'nicht angegeben'} · ${QUALITY_LABELS[bike.specQuality]}. Werte werden nicht aus Bauteilen hochgerechnet.`
                    : 'Keine belastbaren Leistungsdaten verfügbar. Für dieses Modell sind Leistung, Drehmoment, Gewicht und Höchstgeschwindigkeit nicht gepflegt. Es werden keine PS-Zahlen oder Schätzwerte erfunden.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------- Konfigurationsmöglichkeiten ----------------- */}
      <section className="section section--panel">
        <div className="container">
          <div className="section-head">
            <div className="section-head__copy">
              <span className="eyebrow">02 / Konfigurationsmöglichkeiten</span>
              <h2 className="display-md">Was sich für dieses Modell umbauen lässt.</h2>
              <p className="lead">
                Die Verfügbarkeit ist modellspezifisch. Bestätigte Kompatibilität erfordert eine belastbare Quelle; Demo-Regeln sind
                ausdrücklich als Test gekennzeichnet.
              </p>
            </div>
            <div className="section-head__aside">
              <Link to={configHref} className="text-link">
                Konfigurator öffnen <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          <div className="detail-cap-grid">
            <div className="detail-cap-card surface">
              <span className="detail-cap-card__icon">
                <FlaskConical size={19} />
              </span>
              <span className="mono muted">Kompatibilität</span>
              <strong>{bike.compatibilityReady ? `${compatibleParts.length} einbaubare Testteile` : 'Keine Regeln gepflegt'}</strong>
              <p>
                {bike.compatibilityReady
                  ? `${data.compatibilityRuleCount} Regeln hinterlegt · ${data.unknownPartCount} Teile unbekannt · ${data.incompatiblePartCount} nicht kompatibel.`
                  : 'Ohne Kompatibilitätsregeln bleibt jedes Teil „unbekannt“ und gesperrt.'}
              </p>
            </div>
            <div className="detail-cap-card surface">
              <span className="detail-cap-card__icon">
                <Palette size={19} />
              </span>
              <span className="mono muted">Dekore</span>
              <strong>{decors.length > 0 ? `${decors.length} ${decors.length === 1 ? 'Dekor' : 'Dekore'} zugeordnet` : 'Keine Dekore hinterlegt'}</strong>
              <p>Dekore werden immer einem konkreten Motorrad zugeordnet und direkt im 3D-Konfigurator auf dem Testträger gezeigt.</p>
            </div>
            <div className="detail-cap-card surface">
              <span className="detail-cap-card__icon">
                <Box size={19} />
              </span>
              <span className="mono muted">3D-Darstellung</span>
              <strong>Neutraler Testträger TM-01</strong>
              <p>Zwölf sichtbare Bauteile zum Tauschen, Entfernen und Zurücksetzen. Ein modellspezifisches GLB folgt später.</p>
            </div>
          </div>

          <div className="detail-parts-head">
            <h3 className="display-sm">Einbaubare Teile &amp; Testkompatibilitäten</h3>
            <span className="badge">{compatibleParts.length} Teile</span>
          </div>

          {!bike.compatibilityReady ? (
            <div className="notice notice--warn">
              <ShieldQuestion size={17} />
              <span>
                <strong>Kompatibilität unbekannt:</strong> Für {bike.name} sind keine Regeln gepflegt. Von den {data.unknownPartCount + data.incompatiblePartCount + compatibleParts.length}{' '}
                aktiven Testteilen ist keines als einbaubar markiert. Die 3D-Ansicht dient nur als Vorschau.
              </span>
            </div>
          ) : compatibleParts.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state__icon">
                <CircleDashed size={24} />
              </span>
              <h3>Noch keine einbaubaren Teile</h3>
              <p>Für dieses Modell sind Regeln vorhanden, aber kein Teil ist als einbaubar markiert.</p>
            </div>
          ) : (
            <div className="mini-part-grid">
              {compatibleParts.map((part) => (
                <Link key={part.id} to={`${configHref}&slot=${part.slot}`} className="mini-part surface">
                  <div className="mini-part__top">
                    <span className="mono muted">{SLOT_LABELS[part.slot] ?? part.slot}</span>
                    <CompatBadge status={part.compatibility?.status ?? 'unknown'} label={part.compatibility?.label} />
                  </div>
                  <strong>{part.name}</strong>
                  <span className="mini-part__meta">
                    {part.manufacturer}
                    {part.isOriginal ? ' · Original' : ''}
                  </span>
                  <div className="mini-part__foot">
                    <span>{formatPrice(part.priceCents, part.currency)}</span>
                    <span className="mini-part__link">
                      Im Konfigurator <ArrowUpRight size={14} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {bike.compatibilityReady && (data.unknownPartCount > 0 || data.incompatiblePartCount > 0) && (
            <p className="detail-muted-note">
              {data.unknownPartCount} weitere Teile haben den Status <strong>unbekannt</strong>, {data.incompatiblePartCount} sind als{' '}
              <strong>nicht kompatibel</strong> markiert. Sie werden im Konfigurator nicht zum Einbau angeboten.
            </p>
          )}

          <div className="detail-parts-head detail-parts-head--spaced">
            <h3 className="display-sm">Dekore für {bike.name}</h3>
            <span className="badge">{decors.length} Dekore</span>
          </div>

          {decors.length === 0 ? (
            <p className="detail-muted-note">Für dieses Modell sind noch keine Dekore hinterlegt.</p>
          ) : (
            <div className="decor-grid">
              {decors.map((decor) => (
                <article key={decor.id} className="decor-card surface">
                  <div className="decor-card__swatches" aria-hidden="true">
                    <span style={{ background: decor.primary_color }} />
                    <span style={{ background: decor.secondary_color }} />
                    <span style={{ background: decor.accent_color }} />
                  </div>
                  <div className="decor-card__body">
                    <div className="row row--between">
                      <strong>{decor.name}</strong>
                      <span className="badge badge--warn">{STATUS_LABELS[decor.status] ?? decor.status}</span>
                    </div>
                    <p>{decor.description}</p>
                    <div className="decor-card__meta">
                      <span className="mono">{PATTERN_LABELS[decor.pattern] ?? decor.pattern}</span>
                      <span className="mono">{decor.data_source}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ------------------------------ CTA ------------------------------- */}
      <section className="section section--tight">
        <div className="container">
          <div className="cta-band">
            <div className="cta-band__copy">
              <span className="eyebrow">Nächster Schritt</span>
              <h2 className="display-lg">
                {bike.compatibilityReady ? (
                  <>
                    Teste den Umbau <span className="accent-text">im 3D-Modell.</span>
                  </>
                ) : (
                  <>
                    Sieh dir den <span className="accent-text">Testträger an.</span>
                  </>
                )}
              </h2>
              <p className="lead">
                {bike.compatibilityReady
                  ? 'Tausche Bauteile, wähle ein Dekor und speichere deine Variante im Konto. Jede Kombination wird serverseitig geprüft.'
                  : 'Die 3D-Vorschau lässt sich frei drehen und zoomen. Einbaubare Teile werden erst mit gepflegten Kompatibilitätsregeln freigeschaltet.'}
              </p>
            </div>
            <div className="cta-band__actions">
              <Link to={configHref} className="btn btn--primary btn--lg">
                <Box size={17} /> Konfigurator öffnen
              </Link>
              <Link to="/motorraeder" className="btn btn--secondary btn--lg">
                Zurück zum Katalog
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
