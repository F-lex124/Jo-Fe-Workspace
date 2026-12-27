import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { LockKeyhole, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LoadingBlock } from './ui';

export function ProtectedRoute({ children, adminOnly = false }: { children: ReactNode; adminOnly?: boolean }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="container section">
        <LoadingBlock label="Zugang wird geprüft …" />
      </div>
    );
  }

  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/anmelden?weiter=${next}`} replace />;
  }

  if (adminOnly && user.role !== 'admin') {
    return (
      <div className="container section">
        <div className="empty-state">
          <span className="empty-state__icon">
            <ShieldAlert size={26} />
          </span>
          <span className="eyebrow">Zugriff verweigert</span>
          <h3>Dieser Bereich ist Administratoren vorbehalten.</h3>
          <p>
            Dein Konto hat keine Administratorberechtigung. Die Server-API prüft diese Berechtigung zusätzlich bei jeder Anfrage.
          </p>
          <div className="empty-state__actions">
            <Link to="/konto" className="btn btn--primary">
              <LockKeyhole size={16} /> Zu meinem Bereich
            </Link>
            <Link to="/" className="btn btn--secondary">
              Zur Startseite
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
