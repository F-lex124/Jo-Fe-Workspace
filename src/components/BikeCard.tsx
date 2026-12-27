import { Link } from 'react-router-dom';
import { ArrowUpRight, FlaskConical } from 'lucide-react';
import type { Motorcycle } from '../../shared/types';
import { classLabel, yearLabel } from '../../shared/types';
import { BikeArt } from './BikeArt';

function shortTech(bike: Motorcycle): string {
  const pieces: string[] = [];
  if (bike.specs.powerKw !== null) pieces.push(`${bike.specs.powerKw} kW`);
  if (bike.specs.torqueNm !== null) pieces.push(`${bike.specs.torqueNm} Nm`);
  if (bike.specs.weightKg !== null) pieces.push(`${bike.specs.weightKg} kg`);
  if (pieces.length === 0) return 'Leistung, Drehmoment & Gewicht: nicht hinterlegt';
  return pieces.join(' · ');
}

export function BikeCard({ bike }: { bike: Motorcycle }) {
  return (
    <article className="bike-card">
      <div className="bike-card__media">
        <Link to={`/motorraeder/${bike.slug}`} aria-label={`${bike.name} – Details ansehen`} className="bike-card__media-link">
          {bike.imageUrl ? (
            <img src={bike.imageUrl} alt={bike.name} loading="lazy" />
          ) : (
            <BikeArt bikeType={bike.bikeType} label={bike.categorySlug ?? '3D'} />
          )}
        </Link>
        <div className="bike-card__badges">
          <span className="badge badge--solid">{classLabel(bike)}</span>
          {bike.compatibilityReady ? (
            <span className="badge badge--warn">
              <FlaskConical size={12} /> Testteile verfügbar
            </span>
          ) : (
            <span className="badge">Daten folgen</span>
          )}
        </div>
        {!bike.imageUrl && <span className="bike-card__placeholder-note">Bildplatzhalter</span>}
      </div>

      <div className="bike-card__body">
        <div className="bike-card__kicker">
          <span>{bike.manufacturerName}</span>
          <span className="bike-card__dot" aria-hidden="true" />
          <span>{bike.bikeType}</span>
        </div>
        <h3 className="bike-card__title">
          <Link to={`/motorraeder/${bike.slug}`}>{bike.name}</Link>
        </h3>

        <dl className="bike-card__facts">
          <div>
            <dt>Hubraumklasse</dt>
            <dd>{classLabel(bike)}</dd>
          </div>
          <div>
            <dt>Baujahr</dt>
            <dd className={yearLabel(bike).startsWith('Baujahr') ? 'is-missing' : ''}>{yearLabel(bike)}</dd>
          </div>
        </dl>
        <p className="bike-card__tech">{shortTech(bike)}</p>

        <div className="bike-card__actions">
          <Link to={`/konfigurator?motorrad=${bike.slug}`} className="btn btn--primary">
            Jetzt konfigurieren <ArrowUpRight size={16} />
          </Link>
          <Link to={`/motorraeder/${bike.slug}`} className="btn btn--secondary">
            Details
          </Link>
        </div>
        <p className="bike-card__footnote">
          {bike.compatibilityReady
            ? '3D-Vorschau mit Testträger · Testkompatibilität, nicht geprüft'
            : '3D-Vorschau mit Testträger · Teileaustausch erst mit gepflegten Kompatibilitätsdaten'}
        </p>
      </div>
    </article>
  );
}
