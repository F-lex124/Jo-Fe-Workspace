import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, CircleDashed, FlaskConical, Info, RotateCcw, Search, Wrench } from 'lucide-react';
import { formatPrice, SLOT_DEFINITIONS, type Part } from '../../shared/types';
import { apiGet, errorMessage, isAbortError } from '../lib/api';
import { ErrorBlock, PageHead } from '../components/ui';

const SLOT_LABELS: Record<string, string> = Object.fromEntries(SLOT_DEFINITIONS.map((slot) => [slot.key, slot.label]));

const VERIFICATION_LABELS: Record<Part['verificationStatus'], string> = {
  demo: 'Demo / Testteil',
  unverified: 'Nicht verifiziert',
  verified: 'Verifiziert',
};

const VERIFICATION_TONES: Record<Part['verificationStatus'], string> = {
  demo: 'badge--warn',
  unverified: '',
  verified: 'badge--ok',
};

function SkeletonParts() {
  return (
    <div className="part-grid" aria-hidden="true">
      {[0, 1, 2, 3, 4, 5].map((index) => (
        <div key={index} className="part-card surface">
          <div className="skeleton" style={{ height: 92 }} />
          <div className="part-card__body">
            <span className="skeleton skeleton--text" style={{ width: '30%' }} />
            <span className="skeleton skeleton--text" style={{ width: '70%', height: 22 }} />
            <span className="skeleton skeleton--text" style={{ width: '90%' }} />
            <span className="skeleton skeleton--text" style={{ width: '84%' }} />
            <span className="skeleton skeleton--text" style={{ width: '55%', marginTop: 8 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PartsPage() {
  const [searchParams] = useSearchParams();
  const [parts, setParts] = useState<Part[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [search, setSearch] = useState(searchParams.get('q') ?? '');
  const [slot, setSlot] = useState(searchParams.get('slot') ?? '');
  const [manufacturer, setManufacturer] = useState(searchParams.get('manufacturer') ?? '');
  const [status, setStatus] = useState(searchParams.get('status') ?? '');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    apiGet<{ items: Part[]; total: number }>('/api/parts', controller.signal)
      .then((response) => {
        if (controller.signal.aborted) return;
        setParts(response.items);
        setLoading(false);
      })
      .catch((err) => {
        if (isAbortError(err)) return;
        setError(errorMessage(err));
        setLoading(false);
      });
    return () => controller.abort();
  }, [reloadKey]);

  const slotOptions = useMemo(
    () => SLOT_DEFINITIONS.filter((definition) => parts.some((part) => part.slot === definition.key)),
    [parts],
  );
  const manufacturerOptions = useMemo(
    () => Array.from(new Set(parts.map((part) => part.manufacturer))).sort((a, b) => a.localeCompare(b, 'de')),
    [parts],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return parts.filter((part) => {
      if (slot && part.slot !== slot) return false;
      if (manufacturer && part.manufacturer !== manufacturer) return false;
      if (status && part.verificationStatus !== status) return false;
      if (query) {
        const haystack = `${part.name} ${part.manufacturer} ${part.description} ${part.technicalNotes ?? ''} ${SLOT_LABELS[part.slot] ?? ''}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [parts, search, slot, manufacturer, status]);

  const hasFilters = Boolean(search.trim()) || Boolean(slot) || Boolean(manufacturer) || Boolean(status);
  const resetFilters = () => {
    setSearch('');
    setSlot('');
    setManufacturer('');
    setStatus('');
  };

  return (
    <div className="parts-page">
      <PageHead
        index="T"
        eyebrow="Teilebibliothek"
        title="Testteile & Komponenten"
        lead="Die zentrale Bibliothek für Motorradkomponenten. In Phase 1 enthält sie neutrale Testteile, mit denen sich Architektur, 3D-Austausch und Kompatibilitätsprüfung prüfen lassen – keine echten Produktdaten."
      />

      <section className="section section--tight">
        <div className="container">
          <div className="notice parts-notice">
            <FlaskConical size={17} />
            <span>
              <strong>Testbestand:</strong> Alle Teile sind als Demo bzw. nicht verifiziert gekennzeichnet. Beschreibungen sind neutral
              formuliert, Preise und technische Notizen nur gepflegt, wenn sie belegt sind. Ob ein Teil zu einem Motorrad passt, entscheidet
              immer die modellspezifische Kompatibilitätsregel – nie die Kategorie allein.
            </span>
          </div>

          <div className="filter-bar surface">
            <label className="filter-search">
              <span className="sr-only">Teile durchsuchen</span>
              <Search size={17} aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Teil, Hersteller oder Technik suchen …"
                maxLength={80}
              />
            </label>
            <div className="filter-grid filter-grid--3">
              <label className="filter-field">
                <span>Kategorie</span>
                <select className="select" value={slot} onChange={(event) => setSlot(event.target.value)}>
                  <option value="">Alle Kategorien</option>
                  {slotOptions.map((option) => (
                    <option key={option.key} value={option.key}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="filter-field">
                <span>Hersteller</span>
                <select className="select" value={manufacturer} onChange={(event) => setManufacturer(event.target.value)}>
                  <option value="">Alle Hersteller</option>
                  {manufacturerOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
              <label className="filter-field">
                <span>Datenstatus</span>
                <select className="select" value={status} onChange={(event) => setStatus(event.target.value)}>
                  <option value="">Alle Status</option>
                  <option value="demo">Demo / Testteil</option>
                  <option value="unverified">Nicht verifiziert</option>
                  <option value="verified">Verifiziert</option>
                </select>
              </label>
            </div>
            <div className="filter-bar__foot">
              <p className="filter-bar__status">
                <Wrench size={14} aria-hidden="true" />
                {loading ? 'Teile werden geladen …' : `${filtered.length} von ${parts.length} aktiven Testteilen`}
              </p>
              {hasFilters && (
                <button type="button" className="btn btn--ghost btn--sm" onClick={resetFilters}>
                  <RotateCcw size={14} /> Filter zurücksetzen
                </button>
              )}
            </div>
          </div>

          <div className="catalog-results">
            {loading ? (
              <SkeletonParts />
            ) : error ? (
              <ErrorBlock message={error} onRetry={() => setReloadKey((key) => key + 1)} />
            ) : parts.length === 0 ? (
              <div className="empty-state">
                <span className="empty-state__icon">
                  <CircleDashed size={26} />
                </span>
                <h3>Noch keine Teile in der Bibliothek</h3>
                <p>Im Adminbereich können Testteile und später echte Komponenten angelegt werden.</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <span className="empty-state__icon">
                  <Search size={24} />
                </span>
                <h3>Keine Teile für diese Filter</h3>
                <p>Ändere den Suchbegriff oder setze die Filter zurück, um alle Testteile zu sehen.</p>
                <div className="empty-state__actions">
                  <button type="button" className="btn btn--primary" onClick={resetFilters}>
                    <RotateCcw size={16} /> Filter zurücksetzen
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="part-grid">
                  {filtered.map((part, index) => (
                    <article key={part.id} className="part-card surface">
                      <div className="part-card__visual">
                        <span className="part-card__num mono">P-{String(index + 1).padStart(2, '0')}</span>
                        <span className="part-card__slot">{SLOT_LABELS[part.slot] ?? part.slot}</span>
                        <span className="part-card__visual-key mono">{part.visualKey}</span>
                      </div>
                      <div className="part-card__body">
                        <div className="row row--between">
                          <span className={`badge ${VERIFICATION_TONES[part.verificationStatus]}`}>
                            {VERIFICATION_LABELS[part.verificationStatus] ?? part.verificationStatus}
                          </span>
                          {!part.active && <span className="badge badge--danger">Inaktiv</span>}
                        </div>
                        <h3>{part.name}</h3>
                        <p className="part-card__mfr">
                          {part.manufacturer}
                          {part.isOriginal ? ' · Originalbauteil' : ''}
                        </p>
                        <p className="part-card__desc">{part.description}</p>
                        {part.technicalNotes && (
                          <p className="part-card__tech">
                            <span className="mono muted">Technik</span>
                            {part.technicalNotes}
                          </p>
                        )}
                        <dl className="part-card__kv">
                          <div>
                            <dt>Preis</dt>
                            <dd className={part.priceCents === null ? 'is-missing' : ''}>{formatPrice(part.priceCents, part.currency)}</dd>
                          </div>
                          <div>
                            <dt>Datenquelle</dt>
                            <dd>{part.dataSource}</dd>
                          </div>
                          <div>
                            <dt>Datenprüfung</dt>
                            <dd>{VERIFICATION_LABELS[part.verificationStatus] ?? part.verificationStatus}</dd>
                          </div>
                        </dl>
                        <div className="part-card__foot">
                          <Link
                            to={`/konfigurator?motorrad=testtraeger-tm-01&slot=${part.slot}`}
                            className="text-link"
                            title="Im 3D-Konfigurator mit dem Testträger prüfen"
                          >
                            Im Testträger prüfen <ArrowUpRight size={15} />
                          </Link>
                          <span className="part-card__hint">
                            <Info size={13} /> Einbau nur mit passender Kompatibilitätsregel
                          </span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
                <p className="catalog-footnote">
                  Hinweis: Die Bibliothek zeigt die Datenbasis. Ein Teil wird erst dann einbaubar, wenn für das gewählte Motorrad eine Regel
                  mit Status <strong>kompatibel</strong> (mit Quelle) oder <strong>Testkompatibilität</strong> existiert.
                </p>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
