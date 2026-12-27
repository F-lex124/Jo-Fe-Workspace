import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Box,
  Camera,
  Check,
  CircleDashed,
  FlaskConical,
  FolderKanban,
  Layers,
  Palette,
  Save,
  ShieldCheck,
} from 'lucide-react';
import type { Category, Motorcycle } from '../../shared/types';
import { PERSPECTIVES } from '../../shared/types';
import { apiGet, errorMessage, isAbortError } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { BikeCard } from '../components/BikeCard';
import { OpeningFilm } from '../components/OpeningFilm';
import { OpeningStage } from '../components/OpeningStage';
import { Reveal } from '../components/Reveal';
import { ErrorBlock } from '../components/ui';
import { STORYBOARD } from '../data/storyboard';
import { BikeViewer } from '../three/BikeViewer';
import { ORIGINAL_VISUALS } from '../three/originalVisuals';

interface CatalogSummary {
  categories: Category[];
  featured: Motorcycle[];
  counts: { motorcycles: number; parts: number; decors: number; compatiblePairs: number };
  testCarrierSlug: string;
  notice: string;
}

const FEATURE_CARDS = [
  {
    icon: <Layers size={21} />,
    status: 'Aktiv',
    tone: 'badge--ok',
    title: 'Modularer 3D-Konfigurator',
    text: 'Zwölf sichtbare Bauteile im Testträger, einzeln anklickbar, austauschbar und entnehmbar. Jede Änderung erscheint sofort im Modell.',
    to: '/konfigurator',
  },
  {
    icon: <ShieldCheck size={21} />,
    status: 'Demo-Regeln',
    tone: 'badge--warn',
    title: 'Kompatibilitätssystem',
    text: 'Der Server prüft jede Kombination. Unbekannt bleibt unbekannt. Für den Testträger und die Rieju Trophy Mirage liegen Demo-Regeln vor.',
    to: '/teile',
  },
  {
    icon: <Palette size={21} />,
    status: 'Demo-Dekore',
    tone: 'badge--warn',
    title: 'Dekor-Konfigurator',
    text: 'Farbvarianten und Muster wechseln direkt auf Tank und Verkleidung des 3D-Testträgers. Weitere Dekore lassen sich im Adminbereich pflegen.',
    to: '/konfigurator',
  },
  {
    icon: <Camera size={21} />,
    status: 'Aktiv',
    tone: 'badge--ok',
    title: 'Eigenes Motorrad',
    text: 'Fahrzeugdaten erfassen, Fotos in sieben Perspektiven hochladen, Lücken sehen und ein eigenes GLB-Modell zuordnen. Alles bleibt im Konto.',
    to: '/projekte',
  },
  {
    icon: <Save size={21} />,
    status: 'Aktiv',
    tone: 'badge--ok',
    title: 'Account & Varianten',
    text: 'Registrierung, Anmeldung, Passwort-Reset und Profil. Mehrere Konfigurationen pro Motorrad werden serverseitig gespeichert und wiederhergestellt.',
    to: '/konto',
  },
  {
    icon: <Bot size={21} />,
    status: 'Vorbereitet',
    tone: '',
    title: 'KI-Schnittstelle',
    text: 'Chatoberfläche und modularer Anbieter-Adapter sind eingebaut. Ohne verbundenes Modell wird keine Antwort und keine Rekonstruktion vorgetäuscht.',
    to: '/assistent',
  },
];

function Preview3D() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '240px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="home-scene scene-frame" ref={ref}>
      <div className="home-scene__viewport">
        {inView ? (
          <BikeViewer visuals={ORIGINAL_VISUALS} preview autoRotate />
        ) : (
          <div className="scene-loading" aria-hidden="true">
            <span className="spinner" />
            <span>3D-Vorschau wird vorbereitet …</span>
          </div>
        )}
      </div>
      <div className="scene-overlay scene-overlay--top">
        <span className="badge badge--accent">
          <span className="status-dot" /> Live-Szene · Testträger TM-01
        </span>
        <span className="badge">Auto-Rotation</span>
      </div>
      <div className="scene-overlay scene-overlay--bottom">
        <span className="scene-hint">Ziehen: drehen · Mausrad / Pinch: zoomen</span>
        <Link to="/konfigurator" className="btn btn--primary btn--sm scene-cta">
          Im Konfigurator öffnen <ArrowUpRight size={15} />
        </Link>
      </div>
    </div>
  );
}

function SkeletonCards() {
  return (
    <div className="bike-grid" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="bike-card bike-card--skeleton">
          <div className="skeleton" style={{ aspectRatio: '16 / 10', width: '100%' }} />
          <div className="bike-card__body">
            <span className="skeleton skeleton--text" style={{ width: '38%' }} />
            <span className="skeleton skeleton--text" style={{ width: '72%', height: 24 }} />
            <span className="skeleton skeleton--text" style={{ width: '54%' }} />
            <span className="skeleton skeleton--text" style={{ width: '100%', height: 46, marginTop: 8 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function HomePage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<CatalogSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    apiGet<CatalogSummary>('/api/catalog/summary', controller.signal)
      .then((data) => {
        setSummary(data);
        setLoading(false);
      })
      .catch((err) => {
        if (isAbortError(err)) return;
        setError(errorMessage(err));
        setLoading(false);
      });
    return () => controller.abort();
  }, [reloadKey]);

  const counts = summary?.counts;
  const startProjectPath = user ? '/projekte/neu' : `/anmelden?weiter=${encodeURIComponent('/projekte/neu')}`;

  return (
    <div className="home">
      {/* ------------------------------ Hero ------------------------------ */}
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__copy">
            <span className="eyebrow">Motorradwerk · Phase 1</span>
            <h1 className="hero__title">
              Dein Motorrad.
              <br />
              <span className="hero__title-outline">Stück für Stück.</span>
            </h1>
            <p className="lead">
              Entdecke Motorräder, tausche einzelne Bauteile direkt im 3D-Modell, prüfe Varianten und speichere deine Umbauten im Konto.
              Transparent, modular – und ohne erfundene Leistungswerte.
            </p>
            <div className="hero__actions">
              <Link to="/motorraeder" className="btn btn--primary btn--lg">
                Motorräder entdecken <ArrowRight size={17} />
              </Link>
              <Link to="/konfigurator" className="btn btn--secondary btn--lg">
                <Box size={17} /> Zum Konfigurator
              </Link>
            </div>
            <div className="hero__proof">
              <div>
                <strong>{counts ? counts.motorcycles : '–'}</strong>
                <span>Basismodelle im Katalog</span>
              </div>
              <div>
                <strong>{counts ? counts.parts : '–'}</strong>
                <span>Testteile in der Bibliothek</span>
              </div>
              <div>
                <strong>0</strong>
                <span>erfundene PS-Zahlen</span>
              </div>
            </div>
          </div>

          <div className="hero__visual">
            <div className="hero__frame">
              <OpeningStage scene={STORYBOARD[0]} compact />
            </div>
            <div className="hero__frame-caption">
              <span className="mono">Platzhalter für die Eröffnungsanimation</span>
              <span className="mono">Kamera &amp; Assets vorbereitet</span>
            </div>
          </div>
        </div>

        <div className="container">
          <div className="hero__rail">
            <div className="hero__rail-item">
              <span className="mono">01 / Klassen</span>
              <strong>50 · 125 · 250 · 300 cm³</strong>
              <span>Erweiterbar über die Datenbank</span>
            </div>
            <div className="hero__rail-item">
              <span className="mono">02 / Konfigurator</span>
              <strong>Modularer 3D-Testträger</strong>
              <span>Bauteile tauschen, entfernen, zurücksetzen</span>
            </div>
            <div className="hero__rail-item">
              <span className="mono">03 / Konto</span>
              <strong>Varianten &amp; Projekte</strong>
              <span>Servergespeichert und geschützt</span>
            </div>
            <div className="hero__rail-item">
              <span className="mono">04 / Prinzip</span>
              <strong>Unbekannt bleibt unbekannt</strong>
              <span>Keine erfundenen Daten oder Freigaben</span>
            </div>
          </div>
        </div>
      </section>

      {/* --------------------------- Categories --------------------------- */}
      <section className="section" id="klassen">
        <div className="container">
          <Reveal>
            <div className="section-head">
              <div className="section-head__copy">
                <span className="eyebrow">01 / Hubraumklassen</span>
                <h2 className="display-lg">
                  Erst die Klasse. <span className="muted">Dann dein Umbau.</span>
                </h2>
                <p className="lead">
                  Jede Klasse hat ihre eigene Übersicht mit Hersteller-, Hubraum-, Baujahr- und Typfiltern. Weitere Klassen lassen sich im
                  Adminbereich ergänzen.
                </p>
              </div>
              <div className="section-head__aside">
                <Link to="/motorraeder" className="text-link">
                  Alle Modelle ansehen <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </Reveal>

          {error ? (
            <ErrorBlock message={error} onRetry={() => setReloadKey((key) => key + 1)} />
          ) : (
            <div className="category-grid">
              {loading
                ? [0, 1, 2, 3].map((i) => (
                    <div key={i} className="category-card category-card--skeleton" aria-hidden="true">
                      <span className="skeleton skeleton--text" style={{ width: '22%' }} />
                      <span className="skeleton" style={{ width: '46%', height: 80 }} />
                      <span className="skeleton skeleton--text" style={{ width: '85%' }} />
                    </div>
                  ))
                : summary?.categories.map((category, index) => (
                    <Reveal key={category.slug} delay={index * 60}>
                      <Link to={`/klassen/${category.slug}`} className="category-card">
                        <div className="category-card__top">
                          <span className="mono">K{String(index + 1).padStart(2, '0')}</span>
                          <span className="category-card__count">
                            {category.count === 0 ? 'Kategorie vorbereitet' : `${category.count} ${category.count === 1 ? 'Modell' : 'Modelle'}`}
                          </span>
                        </div>
                        <div className="category-card__number">
                          <strong>{category.displacementCc}</strong>
                          <span>cc</span>
                        </div>
                        <div className="category-card__foot">
                          <div>
                            <h3>{category.label}</h3>
                            <p>{category.description}</p>
                          </div>
                          <span className="category-card__arrow" aria-hidden="true">
                            <ArrowUpRight size={19} />
                          </span>
                        </div>
                      </Link>
                    </Reveal>
                  ))}
            </div>
          )}
        </div>
      </section>

      {/* --------------------------- Featured ----------------------------- */}
      <section className="section section--panel" id="modelle">
        <div className="container">
          <Reveal>
            <div className="section-head">
              <div className="section-head__copy">
                <span className="eyebrow">02 / Katalog</span>
                <h2 className="display-lg">
                  Ausgewählte <span className="muted">Basismodelle.</span>
                </h2>
                <p className="lead">
                  Die Basisangaben stammen aus deiner Projektplanung. Bilder und technische Daten sind noch nicht gepflegt – die Karten
                  bleiben deshalb ehrlich als Platzhalter erkennbar.
                </p>
              </div>
              <div className="section-head__aside">
                <Link to="/motorraeder" className="text-link">
                  Gesamten Katalog öffnen <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </Reveal>

          {summary?.notice && (
            <Reveal>
              <div className="notice home-notice">
                <FlaskConical size={17} />
                <span>
                  <strong>Datenstatus:</strong> {summary.notice}
                </span>
              </div>
            </Reveal>
          )}

          <div className="mt-3">
            {loading ? (
              <SkeletonCards />
            ) : error ? (
              <ErrorBlock message={error} onRetry={() => setReloadKey((key) => key + 1)} />
            ) : summary && summary.featured.length > 0 ? (
              <div className="bike-grid">
                {summary.featured.map((bike, index) => (
                  <Reveal key={bike.id} delay={index * 70}>
                    <BikeCard bike={bike} />
                  </Reveal>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <span className="empty-state__icon">
                  <CircleDashed size={26} />
                </span>
                <h3>Noch keine Modelle hervorgehoben</h3>
                <p>Im Katalog sind derzeit keine veröffentlichten Motorräder vorhanden. Lege neue Modelle im Adminbereich an.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ------------------------ 3D Config preview ----------------------- */}
      <section className="section" id="konfigurator">
        <div className="container">
          <Reveal>
            <div className="section-head">
              <div className="section-head__copy">
                <span className="eyebrow">03 / 3D-Konfigurator</span>
                <h2 className="display-lg">
                  Dreh ihn. Bau ihn um. <span className="muted">Behalt den Überblick.</span>
                </h2>
              </div>
              <div className="section-head__aside">
                <Link to="/konfigurator" className="text-link">
                  Testträger konfigurieren <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </Reveal>

          <div className="config-preview-grid">
            <Reveal>
              <Preview3D />
            </Reveal>
            <Reveal delay={100}>
              <div className="config-steps">
                <div className="config-step">
                  <span className="config-step__num">01</span>
                  <div>
                    <h3>Bauteil im 3D-Modell wählen</h3>
                    <p>
                      Klicke Reifen, Auspuff, Sitzbank oder Tank direkt im Modell an – oder nutze die Kategorien links. Das gewählte
                      Bauteil leuchtet pastell-azurblau auf.
                    </p>
                  </div>
                </div>
                <div className="config-step">
                  <span className="config-step__num">02</span>
                  <div>
                    <h3>Variante prüfen und tauschen</h3>
                    <p>
                      Jede Alternative zeigt ihren Kompatibilitätsstatus. Nur freigegebene oder als Test gekennzeichnete Teile lassen sich
                      einbauen. Unbekanntes wird nicht als passend verkauft.
                    </p>
                  </div>
                </div>
                <div className="config-step">
                  <span className="config-step__num">03</span>
                  <div>
                    <h3>Variante speichern und weiterbauen</h3>
                    <p>
                      Speichere mehrere Varianten in deinem Konto. Beim Öffnen werden Bauteile, Dekor und die technische Vergleichsanzeige
                      exakt wiederhergestellt.
                    </p>
                  </div>
                </div>
                <div className="config-step__cta">
                  <Link to="/konfigurator" className="btn btn--primary">
                    <Box size={16} /> Testträger TM-01 öffnen
                  </Link>
                  <Link to="/konfigurator?motorrad=rieju-mrt-50-sm-trophy-mirage" className="btn btn--ghost">
                    Rieju-Demo öffnen <ArrowUpRight size={15} />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* --------------------------- Features ----------------------------- */}
      <section className="section section--panel" id="funktionen">
        <div className="container">
          <Reveal>
            <div className="section-head">
              <div className="section-head__copy">
                <span className="eyebrow">04 / Funktionen</span>
                <h2 className="display-lg">
                  Ein Fundament, <span className="muted">das mitwächst.</span>
                </h2>
                <p className="lead">
                  Jede Karte ist ehrlich gekennzeichnet: aktiv, Demo oder vorbereitet. Was noch nicht fertig ist, wird nicht als fertig
                  ausgegeben.
                </p>
              </div>
            </div>
          </Reveal>

          <div className="feature-grid">
            {FEATURE_CARDS.map((feature, index) => (
              <Reveal key={feature.title} delay={index * 50}>
                <article className="feature-card">
                  <div className="feature-card__top">
                    <span className="feature-card__icon">{feature.icon}</span>
                    <span className={`badge ${feature.tone}`}>{feature.status}</span>
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                  <Link to={feature.to} className="feature-card__link">
                    Ansehen <ArrowRight size={14} />
                  </Link>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------- Projects ----------------------------- */}
      <section className="section" id="projekte">
        <div className="container">
          <div className="projects-teaser">
            <Reveal>
              <div className="projects-teaser__copy">
                <span className="eyebrow">05 / Eigene Motorräder</span>
                <h2 className="display-lg">
                  Dein Motorrad. <span className="muted">Sieben Perspektiven. Ein Ort.</span>
                </h2>
                <p className="lead">
                  Nicht jedes Motorrad steht in einem Katalog. Lege dein eigenes Fahrzeug an, lade Fotos aus allen Perspektiven hoch und
                  behalte den Fortschritt dauerhaft in deinem Konto.
                </p>
                <ul className="check-list">
                  <li>
                    <Check size={16} /> Fahrzeugdaten erfassen – Baujahr, Hubraum und FIN sind optional
                  </li>
                  <li>
                    <Check size={16} /> Sieben Pflichtperspektiven mit klarer Lückenanzeige
                  </li>
                  <li>
                    <Check size={16} /> Eigenes GLB-Modell zuordnen und in der Vorschau drehen
                  </li>
                  <li>
                    <Check size={16} /> Projekt zur Prüfung einreichen und im Konto wiederfinden
                  </li>
                </ul>
                <div className="form-actions">
                  <Link to={startProjectPath} className="btn btn--primary btn--lg">
                    Eigenes Motorrad anlegen <ArrowRight size={17} />
                  </Link>
                  <Link to="/projekte" className="btn btn--secondary btn--lg">
                    <FolderKanban size={17} /> Meine Projekte
                  </Link>
                </div>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <div className="project-mock">
                <div className="project-mock__head">
                  <div>
                    <span className="mono">Perspektiven-Check</span>
                    <strong>Beispielansicht</strong>
                  </div>
                  <span className="badge">0 / 7 Pflicht</span>
                </div>
                <div className="project-mock__progress">
                  <span style={{ width: '0%' }} />
                </div>
                <ul className="project-mock__list">
                  {PERSPECTIVES.map((perspective, index) => (
                    <li key={perspective.key}>
                      <span className="project-mock__index">{String(index + 1).padStart(2, '0')}</span>
                      <span className="project-mock__label">
                        <strong>{perspective.label}</strong>
                        <small>{perspective.hint}</small>
                      </span>
                      <span className="project-mock__state">
                        <CircleDashed size={17} />
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="project-mock__note">
                  So sieht dein Upload-Assistent aus. Die Anzeige zeigt jede fehlende Perspektive – ohne zu behaupten, dass daraus bereits
                  ein maßstabsgetreues 3D-Modell entsteht.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ------------------------- Opening film --------------------------- */}
      <OpeningFilm />

      {/* ---------------------------- CTA -------------------------------- */}
      <section className="section section--tight">
        <div className="container">
          <Reveal>
            <div className="cta-band">
              <div className="cta-band__copy">
                <span className="eyebrow">Nächster Schritt</span>
                <h2 className="display-lg">
                  Bereit für <span className="accent-text">deine Variante?</span>
                </h2>
                <p className="lead">
                  Öffne den Testträger, tausche das erste Bauteil und speichere deine Konfiguration. Oder starte mit deinem eigenen
                  Motorradprojekt.
                </p>
              </div>
              <div className="cta-band__actions">
                <Link to="/konfigurator" className="btn btn--primary btn--lg">
                  <Box size={17} /> Konfigurator starten
                </Link>
                <Link to={startProjectPath} className="btn btn--secondary btn--lg">
                  Eigenes Projekt anlegen
                </Link>
              </div>
              <div className="cta-band__mark" aria-hidden="true">
                TM-01
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
