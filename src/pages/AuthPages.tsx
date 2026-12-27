import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  FlaskConical,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
} from 'lucide-react';
import { ApiError } from '../../shared/types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiPost, errorMessage } from '../lib/api';
import { LoadingBlock } from '../components/ui';

/* ----------------------------- Helpers ------------------------------ */

function safeNext(raw: string | null, fallback = '/konto'): string {
  if (!raw) return fallback;
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) return fallback;
  const blocked = ['/anmelden', '/registrieren', '/passwort-vergessen', '/passwort-zuruecksetzen'];
  if (blocked.some((prefix) => raw === prefix || raw.startsWith(`${prefix}?`))) return fallback;
  return raw;
}

function fieldErrorsFrom(error: unknown): Record<string, string> {
  return error instanceof ApiError && error.fields ? error.fields : {};
}

function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth-page">
      <div className="container section section--tight">
        <div className="auth-grid">
          <aside className="auth-aside">
            <span className="eyebrow">Konto &amp; Werkstatt</span>
            <h2 className="display-lg">
              Deine Varianten. <span className="muted">Deine Projekte. Sicher gespeichert.</span>
            </h2>
            <p className="lead">
              Mit einem Konto speicherst du Konfigurationen, verwaltest eigene Motorradprojekte und lädst Fotos in sieben Perspektiven
              hoch. Alle privaten Daten sind serverseitig geschützt.
            </p>
            <ul className="check-list auth-aside__list">
              <li>
                <Check size={16} /> Mehrere Varianten pro Motorrad speichern und wieder öffnen
              </li>
              <li>
                <Check size={16} /> Eigene Motorräder mit Foto-Abdeckungsanzeige anlegen
              </li>
              <li>
                <Check size={16} /> Profil pflegen und Passwort sicher ändern
              </li>
              <li>
                <Check size={16} /> Geschützte Bereiche mit serverseitiger Rechteprüfung
              </li>
            </ul>
            <div className="auth-aside__stamp">
              <ShieldCheck size={17} />
              <span>Passwörter werden mit scrypt gehasht, Sitzungen als HttpOnly-Cookie geführt.</span>
            </div>
          </aside>
          <div className="auth-card surface">{children}</div>
        </div>
      </div>
    </div>
  );
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  error,
  hint,
}: {
  id: string;
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  error?: string;
  hint?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <div className="password-wrap">
        <input
          id={id}
          className={`input ${error ? 'has-error' : ''}`}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          required
        />
        <button
          type="button"
          className="password-toggle"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Passwort verbergen' : 'Passwort anzeigen'}
          title={visible ? 'Passwort verbergen' : 'Passwort anzeigen'}
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
      {error ? (
        <span className="field__error" id={`${id}-error`}>
          {error}
        </span>
      ) : hint ? (
        <span className="field__hint" id={`${id}-hint`}>
          {hint}
        </span>
      ) : null}
    </div>
  );
}

function AuthHead({ eyebrow, title, lead }: { eyebrow: string; title: ReactNode; lead: ReactNode }) {
  return (
    <header className="auth-card__head">
      <span className="eyebrow eyebrow--plain">{eyebrow}</span>
      <h1 className="display-md">{title}</h1>
      <p className="muted">{lead}</p>
    </header>
  );
}

/* ------------------------------ Login ------------------------------- */

export function LoginPage() {
  const [searchParams] = useSearchParams();
  const { user, loading, login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const next = safeNext(searchParams.get('weiter'), '/konto');
  const rawNext = searchParams.get('weiter');
  const weiterSuffix = rawNext ? `?weiter=${encodeURIComponent(rawNext)}` : '';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  if (loading) {
    return (
      <div className="container section">
        <LoadingBlock label="Anmeldestatus wird geprüft …" />
      </div>
    );
  }
  if (user && !submitting) return <Navigate to={next} replace />;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setFields({});
    if (!email.trim() || !password) {
      setError('Bitte E-Mail-Adresse und Passwort eingeben.');
      return;
    }
    setSubmitting(true);
    try {
      const loggedIn = await login(email.trim(), password);
      toast(`Willkommen zurück, ${loggedIn.name.split(' ')[0]}.`, 'success');
      navigate(next, { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setFields(fieldErrorsFrom(err));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
    setFields({});
  };

  return (
    <AuthLayout>
      <AuthHead
        eyebrow="Anmelden"
        title="Willkommen in der Werkstatt."
        lead="Melde dich an, um Konfigurationen, Projekte und Profildaten zu laden."
      />
      <form className="stack" onSubmit={submit} noValidate>
        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}
        <div className="field">
          <label className="field__label" htmlFor="login-email">
            E-Mail-Adresse
          </label>
          <input
            id="login-email"
            className={`input ${fields.email ? 'has-error' : ''}`}
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            placeholder="name@beispiel.de"
            aria-invalid={Boolean(fields.email)}
            required
          />
          {fields.email && <span className="field__error">{fields.email}</span>}
        </div>
        <PasswordField
          id="login-password"
          label="Passwort"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          error={fields.password}
        />
        <div className="row row--between auth-row">
          <Link to="/passwort-vergessen" className="text-link text-link--small">
            Passwort vergessen?
          </Link>
        </div>
        <button type="submit" className={`btn btn--primary btn--block ${submitting ? 'is-loading' : ''}`} disabled={submitting}>
          {submitting ? 'Meldet an …' : 'Anmelden'}
        </button>
      </form>

      <div className="auth-demo">
        <div className="auth-demo__head">
          <FlaskConical size={16} />
          <strong>Demo-Zugänge</strong>
          <span className="badge badge--warn">Nur Demo</span>
        </div>
        <p>Diese Konten werden beim Start automatisch angelegt. In einer Produktivumgebung müssen die Zugangsdaten geändert werden.</p>
        <div className="auth-demo__grid">
          <button type="button" className="auth-demo__btn" onClick={() => fillDemo('demo@jofe.demo', 'Demo!2026')}>
            <span>
              <strong>Nutzerkonto</strong>
              <code>demo@jofe.demo</code>
              <code>Demo!2026</code>
            </span>
            <ArrowRight size={15} />
          </button>
          <button type="button" className="auth-demo__btn" onClick={() => fillDemo('admin@jofe.demo', 'Admin!2026')}>
            <span>
              <strong>Administrator</strong>
              <code>admin@jofe.demo</code>
              <code>Admin!2026</code>
            </span>
            <ArrowRight size={15} />
          </button>
        </div>
        <span className="field__hint">Klick übernimmt die Zugangsdaten in das Formular. Danach „Anmelden“ wählen.</span>
      </div>

      <p className="auth-switch">
        Noch kein Konto?{' '}
        <Link to={`/registrieren${weiterSuffix}`} className="text-link">
          Konto erstellen <ArrowRight size={14} />
        </Link>
      </p>
    </AuthLayout>
  );
}

/* ----------------------------- Register ----------------------------- */

export function RegisterPage() {
  const [searchParams] = useSearchParams();
  const { user, loading, register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const next = safeNext(searchParams.get('weiter'), '/konto');
  const rawNext = searchParams.get('weiter');
  const weiterSuffix = rawNext ? `?weiter=${encodeURIComponent(rawNext)}` : '';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [passwordError, setPasswordError] = useState<string | undefined>(undefined);

  if (loading) {
    return (
      <div className="container section">
        <LoadingBlock label="Anmeldestatus wird geprüft …" />
      </div>
    );
  }
  if (user && !submitting) return <Navigate to={next} replace />;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setFields({});
    setPasswordError(undefined);
    if (name.trim().length < 2) {
      setFields({ name: 'Bitte gib einen Namen mit mindestens 2 Zeichen an.' });
      return;
    }
    if (password.length < 8) {
      setPasswordError('Das Passwort muss mindestens 8 Zeichen haben.');
      return;
    }
    if (password !== password2) {
      setPasswordError('Die beiden Passwörter stimmen nicht überein.');
      return;
    }
    setSubmitting(true);
    try {
      const created = await register(name.trim(), email.trim(), password);
      toast(`Konto erstellt. Willkommen, ${created.name.split(' ')[0]}!`, 'success');
      navigate(next, { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setFields(fieldErrorsFrom(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <AuthHead
        eyebrow="Registrieren"
        title="Konto erstellen."
        lead="Ein Konto genügt für Konfigurationen, eigene Motorradprojekte und den persönlichen Bereich."
      />
      <form className="stack" onSubmit={submit} noValidate>
        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}
        <div className="field">
          <label className="field__label" htmlFor="reg-name">
            Name
          </label>
          <input
            id="reg-name"
            className={`input ${fields.name ? 'has-error' : ''}`}
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            maxLength={80}
            placeholder="Vor- und Nachname"
            aria-invalid={Boolean(fields.name)}
            required
          />
          {fields.name && <span className="field__error">{fields.name}</span>}
        </div>
        <div className="field">
          <label className="field__label" htmlFor="reg-email">
            E-Mail-Adresse
          </label>
          <input
            id="reg-email"
            className={`input ${fields.email ? 'has-error' : ''}`}
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            placeholder="name@beispiel.de"
            aria-invalid={Boolean(fields.email)}
            required
          />
          {fields.email && <span className="field__error">{fields.email}</span>}
        </div>
        <PasswordField
          id="reg-password"
          label="Passwort"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          hint="Mindestens 8 Zeichen."
          error={passwordError}
        />
        <PasswordField
          id="reg-password2"
          label="Passwort wiederholen"
          value={password2}
          onChange={setPassword2}
          autoComplete="new-password"
        />
        <button type="submit" className={`btn btn--primary btn--block ${submitting ? 'is-loading' : ''}`} disabled={submitting}>
          {submitting ? 'Konto wird erstellt …' : 'Konto erstellen'}
        </button>
        <p className="field__hint auth-privacy">
          <LockKeyhole size={14} /> Deine Daten bleiben in dieser Instanz. Es werden keine Daten an Dritte übermittelt.
        </p>
      </form>

      <p className="auth-switch">
        Bereits ein Konto?{' '}
        <Link to={`/anmelden${weiterSuffix}`} className="text-link">
          Anmelden <ArrowRight size={14} />
        </Link>
      </p>
    </AuthLayout>
  );
}

/* -------------------------- Forgot password ------------------------- */

interface ForgotResponse {
  message: string;
  demoResetPath?: string;
  demoMode: boolean;
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ForgotResponse | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setFields({});
    if (!email.trim()) {
      setError('Bitte E-Mail-Adresse eingeben.');
      return;
    }
    setSubmitting(true);
    try {
      const response = await apiPost<ForgotResponse>('/api/auth/forgot-password', { email: email.trim() });
      setResult(response);
    } catch (err) {
      setError(errorMessage(err));
      setFields(fieldErrorsFrom(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <AuthHead
        eyebrow="Passwort zurücksetzen"
        title="Zugang wiederherstellen."
        lead="Gib deine E-Mail-Adresse an. Wenn ein Konto existiert, wird ein Einmal-Link mit 15 Minuten Gültigkeit erzeugt."
      />
      {result ? (
        <div className="stack">
          <div className="form-success" role="status">
            <KeyRound size={17} />
            <span>{result.message}</span>
          </div>
          {result.demoResetPath ? (
            <>
              <div className="notice notice--warn">
                <FlaskConical size={17} />
                <span>
                  <strong>Demo-Modus:</strong> Es ist kein E-Mail-Versand angebunden. Der Einmal-Link wird deshalb direkt hier angezeigt und
                  funktioniert nur einmal.
                </span>
              </div>
              <Link to={result.demoResetPath} className="btn btn--primary btn--block">
                Passwort jetzt zurücksetzen <ArrowRight size={16} />
              </Link>
            </>
          ) : result.demoMode ? (
            <p className="muted">
              Wenn ein Konto mit dieser E-Mail-Adresse existiert, erscheint hier der Einmal-Link. Prüfe die Schreibweise deiner E-Mail-Adresse.
            </p>
          ) : (
            <p className="muted">
              Für diese Instanz ist kein E-Mail-Versand eingerichtet. Wende dich an die Administration, um dein Passwort zurückzusetzen.
            </p>
          )}
          <button type="button" className="btn btn--secondary btn--block" onClick={() => setResult(null)}>
            Andere E-Mail-Adresse verwenden
          </button>
          <p className="auth-switch">
            <Link to="/anmelden" className="text-link">
              <ArrowLeft size={14} /> Zur Anmeldung
            </Link>
          </p>
        </div>
      ) : (
        <form className="stack" onSubmit={submit} noValidate>
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
          <div className="field">
            <label className="field__label" htmlFor="forgot-email">
              E-Mail-Adresse
            </label>
            <input
              id="forgot-email"
              className={`input ${fields.email ? 'has-error' : ''}`}
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              placeholder="name@beispiel.de"
              aria-invalid={Boolean(fields.email)}
              required
            />
            {fields.email && <span className="field__error">{fields.email}</span>}
          </div>
          <button type="submit" className={`btn btn--primary btn--block ${submitting ? 'is-loading' : ''}`} disabled={submitting}>
            {submitting ? 'Link wird erzeugt …' : 'Einmal-Link anfordern'}
          </button>
          <p className="auth-switch">
            <Link to="/anmelden" className="text-link">
              <ArrowLeft size={14} /> Zurück zur Anmeldung
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}

/* --------------------------- Reset password ------------------------- */

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | undefined>(undefined);
  const [done, setDone] = useState(false);

  useEffect(() => {
    document.title = 'Passwort zurücksetzen · JO-FE Motorradwerk';
    return () => {
      document.title = 'JO-FE Motorradwerk';
    };
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setPasswordError(undefined);
    if (password.length < 8) {
      setPasswordError('Das Passwort muss mindestens 8 Zeichen haben.');
      return;
    }
    if (password !== password2) {
      setPasswordError('Die beiden Passwörter stimmen nicht überein.');
      return;
    }
    setSubmitting(true);
    try {
      await apiPost('/api/auth/reset-password', { token, password });
      setDone(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <AuthHead
        eyebrow="Neues Passwort"
        title="Passwort setzen."
        lead="Der Einmal-Link ist 15 Minuten gültig. Nach dem Setzen werden alle bestehenden Sitzungen des Kontos beendet."
      />
      {!token ? (
        <div className="stack">
          <div className="form-error" role="alert">
            Der Link enthält keinen gültigen Einmal-Token. Bitte fordere einen neuen Link an.
          </div>
          <Link to="/passwort-vergessen" className="btn btn--primary btn--block">
            Neuen Link anfordern
          </Link>
        </div>
      ) : done ? (
        <div className="stack">
          <div className="form-success" role="status">
            Passwort gesetzt. Du kannst dich jetzt mit dem neuen Passwort anmelden.
          </div>
          <button type="button" className="btn btn--primary btn--block" onClick={() => navigate('/anmelden', { replace: true })}>
            Zur Anmeldung <ArrowRight size={16} />
          </button>
        </div>
      ) : (
        <form className="stack" onSubmit={submit} noValidate>
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
          <PasswordField
            id="reset-password"
            label="Neues Passwort"
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            hint="Mindestens 8 Zeichen."
            error={passwordError}
          />
          <PasswordField
            id="reset-password2"
            label="Neues Passwort wiederholen"
            value={password2}
            onChange={setPassword2}
            autoComplete="new-password"
          />
          <button type="submit" className={`btn btn--primary btn--block ${submitting ? 'is-loading' : ''}`} disabled={submitting}>
            {submitting ? 'Wird gespeichert …' : 'Passwort speichern'}
          </button>
          <p className="auth-switch">
            <Link to="/passwort-vergessen" className="text-link">
              <ArrowLeft size={14} /> Neuen Link anfordern
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}

