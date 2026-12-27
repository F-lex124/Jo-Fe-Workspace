import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ChevronRight,
  FlaskConical,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  ShieldX,
  X,
} from 'lucide-react';
import type { CompatibilityStatus, ReviewStatus } from '../../shared/types';

/* -------------------------- Breadcrumbs ----------------------------- */

export function Breadcrumbs({ items }: { items: Array<{ label: string; to?: string }> }) {
  return (
    <nav className="breadcrumbs" aria-label="Pfadnavigation">
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`} className="row" style={{ gap: 8 }}>
          {index > 0 && <ChevronRight size={12} aria-hidden="true" />}
          {item.to ? (
            <Link to={item.to}>{item.label}</Link>
          ) : (
            <span aria-current="page">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

/* --------------------------- Page header ---------------------------- */

export function PageHead({
  index,
  eyebrow,
  title,
  lead,
  children,
}: {
  index?: string;
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="page-head" data-index={index}>
      <div className="container page-head__inner">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
        {children}
      </div>
    </header>
  );
}

/* ----------------------------- Modal -------------------------------- */

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  eyebrow,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'md' | 'wide' | 'xwide';
  eyebrow?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={`modal ${size === 'wide' ? 'modal--wide' : size === 'xwide' ? 'modal--xwide' : ''}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === 'string' ? title : 'Dialog'}
      >
        <div className="modal__head">
          <div className="stack stack--sm">
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            <h2 className="display-sm">{title}</h2>
          </div>
          <button type="button" className="icon-btn modal__close" onClick={onClose} aria-label="Dialog schließen">
            <X size={18} />
          </button>
        </div>
        <div className="modal__body">{children}</div>
        {footer && <div className="modal__foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

/* ------------------------- Loading & errors ------------------------- */

export function LoadingBlock({ label = 'Daten werden geladen …' }: { label?: string }) {
  return (
    <div className="loading-block" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorBlock({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="empty-state" role="alert">
      <span className="empty-state__icon">
        <AlertTriangle size={24} />
      </span>
      <h3>Das hat nicht geklappt</h3>
      <p>{message}</p>
      {onRetry && (
        <div className="empty-state__actions">
          <button type="button" className="btn btn--secondary btn--sm" onClick={onRetry}>
            <RefreshCw size={15} /> Erneut versuchen
          </button>
        </div>
      )}
    </div>
  );
}

/* ----------------------------- Badges ------------------------------- */

const COMPAT_META: Record<CompatibilityStatus, { icon: ReactNode; className: string }> = {
  compatible: { icon: <ShieldCheck size={12} />, className: 'badge--ok' },
  demo: { icon: <FlaskConical size={12} />, className: 'badge--warn' },
  incompatible: { icon: <ShieldX size={12} />, className: 'badge--danger' },
  unknown: { icon: <ShieldQuestion size={12} />, className: '' },
};

export function CompatBadge({ status, label, className = '' }: { status: CompatibilityStatus; label?: string; className?: string }) {
  const meta = COMPAT_META[status] ?? COMPAT_META.unknown;
  const fallbackLabel =
    status === 'compatible'
      ? 'Kompatibel'
      : status === 'demo'
        ? 'Testkompatibilität'
        : status === 'incompatible'
          ? 'Nicht kompatibel'
          : 'Unbekannt';
  return (
    <span className={`badge ${meta.className} ${className}`.trim()}>
      {meta.icon}
      {label ?? fallbackLabel}
    </span>
  );
}

const REVIEW_META: Record<ReviewStatus, { label: string; icon?: ReactNode }> = {
  draft: { label: 'Entwurf' },
  submitted: { label: 'Eingereicht' },
  in_review: { label: 'In Prüfung' },
  approved: { label: 'Freigegeben', icon: <ShieldCheck size={12} /> },
  rejected: { label: 'Abgelehnt', icon: <ShieldAlert size={12} /> },
};

export function ReviewBadge({ status }: { status: ReviewStatus }) {
  const meta = REVIEW_META[status] ?? REVIEW_META.draft;
  return (
    <span className={`status-badge status-badge--${status}`}>
      {meta.icon}
      {meta.label}
    </span>
  );
}

export function InlineLoader() {
  return <span className="spinner" style={{ width: 18, height: 18 }} aria-hidden="true" />;
}
