import { Link } from 'react-router-dom';
import { Logo } from './Logo';

const YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__grid">
          <div>
            <Logo footer />
            <p className="site-footer__claim">
              Die digitale Werkstatt für Motorräder: entdecken, in 3D Stück für Stück umbauen, Varianten speichern und eigene Projekte verwalten.
            </p>
          </div>
          <div className="site-footer__col">
            <h3>Entdecken</h3>
            <div className="site-footer__links">
              <Link to="/motorraeder">Alle Motorräder</Link>
              <Link to="/klassen/50">50cc</Link>
              <Link to="/klassen/125">125cc</Link>
              <Link to="/klassen/250">250cc</Link>
              <Link to="/klassen/300">300cc</Link>
              <Link to="/teile">Teilebibliothek</Link>
            </div>
          </div>
          <div className="site-footer__col">
            <h3>Werkstatt</h3>
            <div className="site-footer__links">
              <Link to="/konfigurator">3D-Konfigurator</Link>
              <Link to="/projekte">Eigene Motorräder</Link>
              <Link to="/assistent">KI-Assistent</Link>
              <Link to="/konto">Mein Bereich</Link>
              <Link to="/registrieren">Konto erstellen</Link>
            </div>
          </div>
          <div className="site-footer__col">
            <h3>Transparenz</h3>
            <p className="site-footer__note">
              Diese Plattform befindet sich in Phase 1. Katalogdaten sind Basiseinträge ohne erfundene Leistungswerte. Testteile,
              Testkompatibilitäten und der 3D-Testträger sind ausdrücklich als Demo gekennzeichnet. Konfigurationen ersetzen keine
              technische oder rechtliche Prüfung.
            </p>
          </div>
        </div>
        <div className="site-footer__bottom">
          <span>© {YEAR} JO-FE Motorradwerk · Phase 1</span>
          <span>Aufbauend · Modular · Ohne erfundene Daten</span>
        </div>
      </div>
    </footer>
  );
}
