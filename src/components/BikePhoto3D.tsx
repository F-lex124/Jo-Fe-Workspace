import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';

/**
 * Freigestelltes Studiofoto als schwebendes 3D-Objekt: neigt sich zur Mauszeigerposition,
 * wirft einen weichen Schatten und schwebt leicht auf und ab. Die Datei ist ein
 * transparentes WebP (siehe public/models/photos/<slug>.webp).
 */
export function BikePhoto3D({
  src,
  alt,
  className = '',
  intensity = 14,
  float = true,
}: {
  src: string;
  alt: string;
  className?: string;
  intensity?: number;
  float?: boolean;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * intensity, y: px * intensity });
    setActive(true);
  };

  const reset = () => {
    setTilt({ x: 0, y: 0 });
    setActive(false);
  };

  return (
    <div
      ref={ref}
      className={`bike-photo3d ${active ? 'is-active' : ''} ${float ? 'bike-photo3d--float' : ''} ${className}`.trim()}
      style={
        {
          '--tilt-x': `${tilt.x.toFixed(2)}deg`,
          '--tilt-y': `${tilt.y.toFixed(2)}deg`,
          '--shift-x': `${(-tilt.y * 1.1).toFixed(2)}px`,
        } as CSSProperties
      }
      onPointerEnter={handleMove}
      onPointerMove={handleMove}
      onPointerLeave={reset}
    >
      <span className="bike-photo3d__floor" aria-hidden="true" />
      <div className="bike-photo3d__stage">
        <img
          className="bike-photo3d__img"
          src={src}
          alt={alt}
          decoding="async"
          draggable={false}
          onError={(event) => {
            (event.currentTarget as HTMLImageElement).style.visibility = 'hidden';
          }}
        />
      </div>
    </div>
  );
}
