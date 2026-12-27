import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="container section">
      <div className="empty-state not-found">
        <span className="empty-state__icon">
          <Compass size={28} />
        </span>
        <span className="eyebrow">Fehler 404</span>
        <h1>Diese Seite wurde nicht gefunden.</h1>
        <p>
          Der Link ist ungültig oder die Seite wurde verschoben. Über die Hauptnavigation erreichst du Katalog, Konfigurator, Teilebibliothek
          und deinen persönlichen Bereich.
        </p>
        <div className="empty-state__actions">
          <Link to="/" className="btn btn--primary">
            <ArrowLeft size={16} /> Zur Startseite
          </Link>
          <Link to="/motorraeder" className="btn btn--secondary">
            Motorräder entdecken
          </Link>
          <Link to="/konfigurator" className="btn btn--ghost">
            3D-Konfigurator öffnen
          </Link>
        </div>
        <span className="not-found__code" aria-hidden="true">
          TM-01 / 404
        </span>
      </div>
    </div>
  );
}
