import { Link } from 'react-router-dom';

export function Logo({ footer = false, onClick }: { footer?: boolean; onClick?: () => void }) {
  return (
    <Link to="/" className={`brand ${footer ? 'brand--footer' : ''}`.trim()} onClick={onClick} aria-label="JO-FE Motorradwerk – zur Startseite">
      <span className="brand__mark" aria-hidden="true">
        JF
      </span>
      <span className="brand__text">
        <span className="brand__name">JO-FE</span>
        <span className="brand__sub">Motorradwerk</span>
      </span>
    </Link>
  );
}
