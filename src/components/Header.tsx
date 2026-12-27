import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, FolderKanban, LayoutDashboard, LogOut, Menu, ShieldCheck, UserRound, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Logo } from './Logo';

const NAV_ITEMS = [
  { to: '/', label: 'Start', end: true },
  { to: '/motorraeder', label: 'Motorräder', end: false },
  { to: '/konfigurator', label: 'Konfigurator', end: false },
  { to: '/teile', label: 'Teilebibliothek', end: false },
  { to: '/projekte', label: 'Projekte', end: false },
  { to: '/assistent', label: 'Assistent', end: false },
];

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'JF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Header() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!accountOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) setAccountOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAccountOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [accountOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleLogout = async () => {
    await logout();
    setAccountOpen(false);
    setMobileOpen(false);
    toast('Du wurdest abgemeldet.', 'info');
    navigate('/');
  };

  const loginHref = `/anmelden?weiter=${encodeURIComponent(location.pathname + location.search)}`;

  return (
    <>
      <header className="site-header">
        <div className="container site-header__inner">
          <Logo onClick={() => setMobileOpen(false)} />

          <nav className="site-nav" aria-label="Hauptnavigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `site-nav__link ${isActive ? 'is-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="site-header__actions">
            {user ? (
              <div className="account-menu" ref={accountRef}>
                <button
                  type="button"
                  className="account-menu__trigger"
                  onClick={() => setAccountOpen((open) => !open)}
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                >
                  <span className="account-menu__avatar" aria-hidden="true">
                    {initials(user.name)}
                  </span>
                  <span className="account-menu__name">{user.name.split(' ')[0]}</span>
                  <ChevronDown size={15} aria-hidden="true" />
                </button>
                {accountOpen && (
                  <div className="account-menu__panel" role="menu">
                    <div className="account-menu__head">
                      <strong>{user.name}</strong>
                      <span>{user.email}</span>
                    </div>
                    <Link to="/konto" className="account-menu__item" role="menuitem">
                      <UserRound size={16} /> Mein Bereich
                    </Link>
                    <Link to="/projekte" className="account-menu__item" role="menuitem">
                      <FolderKanban size={16} /> Meine Projekte
                    </Link>
                    {user.role === 'admin' && (
                      <Link to="/admin" className="account-menu__item" role="menuitem">
                        <ShieldCheck size={16} /> Administration
                      </Link>
                    )}
                    <button type="button" className="account-menu__item account-menu__item--danger" onClick={handleLogout} role="menuitem">
                      <LogOut size={16} /> Abmelden
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to={loginHref} className="btn btn--ghost btn--sm">
                  Anmelden
                </Link>
                <Link to="/konfigurator" className="btn btn--primary btn--sm btn--nav-cta">
                  Konfigurator
                </Link>
              </>
            )}

            <button
              type="button"
              className="icon-btn nav-toggle"
              onClick={() => setMobileOpen((open) => !open)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileOpen ? 'Menü schließen' : 'Menü öffnen'}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="mobile-nav" id="mobile-navigation">
          <nav className="mobile-nav__links" aria-label="Mobile Hauptnavigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `mobile-nav__link ${isActive ? 'is-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mobile-nav__actions">
            {user ? (
              <>
                <Link to="/konto" className="btn btn--secondary btn--sm">
                  <LayoutDashboard size={15} /> Mein Bereich
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="btn btn--secondary btn--sm">
                    <ShieldCheck size={15} /> Administration
                  </Link>
                )}
                <button type="button" className="btn btn--ghost btn--sm" onClick={handleLogout}>
                  <LogOut size={15} /> Abmelden
                </button>
              </>
            ) : (
              <>
                <Link to={loginHref} className="btn btn--secondary btn--sm">
                  Anmelden
                </Link>
                <Link to="/registrieren" className="btn btn--ghost btn--sm">
                  Konto erstellen
                </Link>
              </>
            )}
            <Link to="/konfigurator" className="btn btn--primary btn--sm">
              Zum Konfigurator
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
