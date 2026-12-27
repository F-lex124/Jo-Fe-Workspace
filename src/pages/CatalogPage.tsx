import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, ChevronRight, CircleDashed, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import type { Category, MotorcycleListResponse } from '../../shared/types';
import { apiGet, errorMessage, isAbortError } from '../lib/api';
import { BikeCard } from '../components/BikeCard';
import { ErrorBlock, PageHead } from '../components/ui';

type Mode = 'catalog' | 'category';

const SORT_OPTIONS = [
  { value: 'name', label: 'Name (A–Z)' },
  { value: 'name_desc', label: 'Name (Z–A)' },
  { value: 'class', label: 'Hubraum aufsteigend' },
  { value: 'class_desc', label: 'Hubraum absteigend' },
  { value: 'manufacturer', label: 'Hersteller (A–Z)' },
  { value: 'newest', label: 'Neueste zuerst' },
];

const FILTER_KEYS = ['q', 'manufacturer', 'type', 'year', 'sort'] as const;

function SkeletonCards() {
  return (
    <div className="bike-grid" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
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

export function CatalogPage({ mode = 'catalog' }: { mode?: Mode }) {
  const { slug: routeSlug = '' } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [result, setResult] = useState<MotorcycleListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const qParam = searchParams.get('q') ?? '';
  const [qInput, setQInput] = useState(qParam);

  const categoryParam = searchParams.get('category') ?? '';
  const manufacturer = searchParams.get('manufacturer') ?? '';
  const type = searchParams.get('type') ?? '';
  const year = searchParams.get('year') ?? '';
  const sort = searchParams.get('sort') ?? 'name';

  const activeCategory = useMemo(
    () => (mode === 'category' ? categories.find((category) => category.slug === routeSlug) : categories.find((category) => category.slug === categoryParam)),
    [categories, mode, routeSlug, categoryParam],
  );

  /* Categories for class navigation */
  useEffect(() => {
    const controller = new AbortController();
    apiGet<{ items: Category[] }>('/api/categories', controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setCategories(data.items);
      })
      .catch(() => {
        /* class chips are optional; the catalog itself still works */
      });
    return () => controller.abort();
  }, []);

  /* Keep the local search field in sync when the URL changes (reset, back button). */
  useEffect(() => {
    setQInput(qParam);
  }, [qParam]);

  /* Debounce the search text into the URL. */
  useEffect(() => {
    const trimmed = qInput.trim();
    if (trimmed === qParam) return;
    const timer = window.setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      if (trimmed) next.set('q', trimmed);
      else next.delete('q');
      setSearchParams(next, { replace: true });
    }, 320);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qInput]);

  const requestQuery = useMemo(() => {
    const next = new URLSearchParams();
    for (const key of FILTER_KEYS) {
      const value = searchParams.get(key);
      if (value) next.set(key, value);
    }
    if (mode === 'category') next.set('category', routeSlug);
    else if (categoryParam) next.set('category', categoryParam);
    return next.toString();
  }, [searchParams, mode, routeSlug, categoryParam]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    apiGet<MotorcycleListResponse>(`/api/motorcycles${requestQuery ? `?${requestQuery}` : ''}`, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setResult(data);
        setLoading(false);
      })
      .catch((err) => {
        if (isAbortError(err)) return;
        setError(errorMessage(err));
        setLoading(false);
      });
    return () => controller.abort();
  }, [requestQuery, reloadKey]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setQInput('');
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const hasActiveFilters =
    Boolean(qParam) || Boolean(manufacturer) || Boolean(type) || Boolean(year) || (sort !== '' && sort !== 'name');
  const hasAnyNarrowing = hasActiveFilters || (mode === 'catalog' && Boolean(categoryParam));

  const facets = result?.facets ?? { manufacturers: [], categories: [], types: [], years: [] };
  const total = result?.total ?? 0;
  const categoryMissing = mode === 'category' && categories.length > 0 && !activeCategory;

  const title =
    mode === 'category'
      ? activeCategory?.label ?? (routeSlug ? `${routeSlug}cc` : 'Hubraumklasse')
      : 'Motorräder';
  const lead =
    mode === 'category'
      ? activeCategory?.description ||
        'Alle Basismodelle dieser Hubraumklasse. Technische Daten und Bilder werden ergänzt, sobald sie verifiziert vorliegen.'
      : 'Alle Basismodelle im Überblick. Filter und Sortierung arbeiten auf den zentralen Daten; Leistungswerte, Bilder und Baujahre erscheinen nur, wenn sie tatsächlich gepflegt sind.';

  return (
    <div className="catalog-page">
      <PageHead
        index={mode === 'category' ? String(activeCategory?.displacementCc ?? '') : '01'}
        eyebrow={mode === 'category' ? 'Hubraumklasse' : 'Katalog'}
        title={title}
        lead={lead}
      >
        {mode === 'category' && (
          <div className="row catalog-head-links">
            <Link to="/motorraeder" className="text-link">
              <ArrowRight size={15} style={{ transform: 'rotate(180deg)' }} /> Alle Motorräder
            </Link>
            <span className="catalog-head-links__sep" aria-hidden="true" />
            <span className="mono muted">
              {activeCategory ? `${activeCategory.count ?? 0} veröffentlichte Modelle` : 'Klasse wird geladen'}
            </span>
          </div>
        )}
        {mode === 'catalog' && (
          <div className="class-strip" aria-label="Hubraumklassen">
            <Link to="/motorraeder" className={`class-chip ${!categoryParam ? 'is-active' : ''}`}>
              Alle Klassen
              <span className="class-chip__count">{categories.reduce((sum, c) => sum + (c.count ?? 0), 0)}</span>
            </Link>
            {categories.map((category) => (
              <Link
                key={category.slug}
                to={`/klassen/${category.slug}`}
                className={`class-chip ${categoryParam === category.slug ? 'is-active' : ''}`}
              >
                {category.label}
                <span className="class-chip__count">{category.count ?? 0}</span>
              </Link>
            ))}
          </div>
        )}
      </PageHead>

      <section className="section section--tight">
        <div className="container">
          {categoryMissing ? (
            <div className="empty-state">
              <span className="empty-state__icon">
                <CircleDashed size={26} />
              </span>
              <h3>Diese Hubraumklasse gibt es nicht.</h3>
              <p>Der Klassen-Link ist unbekannt oder die Klasse wurde entfernt. Im Katalog findest du alle verfügbaren Motorräder.</p>
              <div className="empty-state__actions">
                <Link to="/motorraeder" className="btn btn--primary">
                  Zum Katalog
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="filter-bar surface">
                <label className="filter-search">
                  <span className="sr-only">Motorräder durchsuchen</span>
                  <Search size={17} aria-hidden="true" />
                  <input
                    type="search"
                    value={qInput}
                    onChange={(event) => setQInput(event.target.value)}
                    placeholder="Modell, Hersteller oder Typ suchen …"
                    maxLength={80}
                  />
                </label>
                <div className="filter-grid">
                  <label className="filter-field">
                    <span>Hersteller</span>
                    <select className="select" value={manufacturer} onChange={(event) => updateParam('manufacturer', event.target.value)}>
                      <option value="">Alle Hersteller</option>
                      {facets.manufacturers.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="filter-field">
                    <span>Motorradtyp</span>
                    <select className="select" value={type} onChange={(event) => updateParam('type', event.target.value)}>
                      <option value="">Alle Typen</option>
                      {facets.types.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="filter-field">
                    <span>Baujahr</span>
                    <select className="select" value={year} onChange={(event) => updateParam('year', event.target.value)}>
                      <option value="">Alle Baujahre</option>
                      {facets.years.map((item) => (
                        <option key={item} value={String(item)}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="filter-field">
                    <span>Sortierung</span>
                    <select className="select" value={sort} onChange={(event) => updateParam('sort', event.target.value === 'name' ? '' : event.target.value)}>
                      {SORT_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="filter-bar__foot">
                  <p className="filter-bar__status">
                    <SlidersHorizontal size={14} aria-hidden="true" />
                    {loading
                      ? 'Ergebnisse werden geladen …'
                      : `${total} ${total === 1 ? 'Motorrad' : 'Motorräder'}${activeCategory ? ` in ${activeCategory.label}` : ''}${
                          hasActiveFilters ? ' mit aktiven Filtern' : ''
                        }`}
                    {year && facets.years.length === 0 ? ' · Für Baujahr-Filter sind noch keine Baujahre gepflegt.' : ''}
                  </p>
                  {hasActiveFilters && (
                    <button type="button" className="btn btn--ghost btn--sm" onClick={resetFilters}>
                      <RotateCcw size={14} /> Filter zurücksetzen
                    </button>
                  )}
                </div>
              </div>

              <div className="catalog-results">
                {loading ? (
                  <SkeletonCards />
                ) : error ? (
                  <ErrorBlock message={error} onRetry={() => setReloadKey((key) => key + 1)} />
                ) : result && result.items.length > 0 ? (
                  <div className="bike-grid">
                    {result.items.map((bike) => (
                      <BikeCard key={bike.id} bike={bike} />
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <span className="empty-state__icon">
                      <CircleDashed size={26} />
                    </span>
                    {mode === 'category' && !hasActiveFilters ? (
                      <>
                        <h3>In der Klasse {activeCategory?.label ?? routeSlug} sind noch keine Motorräder hinterlegt.</h3>
                        <p>
                          Die Klasse ist im Katalog vorbereitet. Sobald ein Modell veröffentlicht wird, erscheint es hier automatisch – ohne
                          Codeänderung. Neue Modelle werden im Adminbereich angelegt.
                        </p>
                        <div className="empty-state__actions">
                          <Link to="/motorraeder" className="btn btn--primary">
                            Andere Klassen ansehen <ArrowRight size={16} />
                          </Link>
                          <Link to="/teile" className="btn btn--secondary">
                            Teilebibliothek
                          </Link>
                        </div>
                      </>
                    ) : (
                      <>
                        <h3>Keine Motorräder für diese Auswahl</h3>
                        <p>
                          {hasActiveFilters
                            ? 'Kein Modell erfüllt alle aktiven Filter. Setze die Filter zurück oder wähle eine andere Klasse.'
                            : 'In dieser Klasse sind derzeit keine veröffentlichten Motorräder hinterlegt.'}
                        </p>
                        <div className="empty-state__actions">
                          {hasAnyNarrowing && (
                            <button type="button" className="btn btn--primary" onClick={resetFilters}>
                              <RotateCcw size={16} /> Filter zurücksetzen
                            </button>
                          )}
                          <Link to="/motorraeder" className="btn btn--secondary">
                            Alle Motorräder <ChevronRight size={16} />
                          </Link>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              {mode === 'category' && activeCategory && (activeCategory.count ?? 0) === 0 && (
                <p className="catalog-footnote">
                  Hinweis: Die Klasse <strong>{activeCategory.label}</strong> wurde mit 0 Modellen angelegt. Es werden keine Fahrzeuge
                  erfunden, nur um die Seite zu füllen.
                </p>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
