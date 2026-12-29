import { ArrowDown, Camera } from 'lucide-react';
import { animationAssets, type AnimationAssetManifest, type StoryboardScene } from '../data/storyboard';
import { BikeArt } from './BikeArt';
import { BikePhoto3D } from './BikePhoto3D';
import { modelPhotoPath } from '../three/bikes';

/**
 * Placeholder frame for one storyboard chapter. If a final poster is registered in the asset
 * manifest it is rendered instead of the drawn placeholder, while the overlays stay adaptable.
 */
export function OpeningStage({
  scene,
  compact = false,
  manifest = animationAssets,
  bikePhoto = false,
}: {
  scene: StoryboardScene;
  compact?: boolean;
  manifest?: AnimationAssetManifest;
  bikePhoto?: boolean;
}) {
  const slot = manifest.scenes[scene.id];
  const poster = slot?.poster;
  const hasVideo = Boolean(slot?.video);

  return (
    <div className={`film-stage film-stage--${scene.tone} ${compact ? 'film-stage--compact' : ''}`.trim()}>
      {poster ? (
        <img className="film-stage__media" src={poster} alt={`Kapitel ${scene.chapter}: ${scene.title}`} />
      ) : (
        <>
          <div className="film-stage__sky" aria-hidden="true" />
          <div className="film-stage__horizon" aria-hidden="true" />
          <div className="film-lamps" aria-hidden="true">
            <span className="film-lamp film-lamp--1">
              <i className="film-lamp__glow" />
              <i className="film-lamp__pole" />
            </span>
            <span className="film-lamp film-lamp--2">
              <i className="film-lamp__glow" />
              <i className="film-lamp__pole" />
            </span>
            <span className="film-lamp film-lamp--3">
              <i className="film-lamp__glow" />
              <i className="film-lamp__pole" />
            </span>
          </div>
          <div className="film-road" aria-hidden="true">
            <span className="film-road__line" />
          </div>
          <div className="film-stage__bike" aria-hidden="true">
            <BikeArt bikeType="Supermoto" label="50" plain />
            {bikePhoto && (
              <BikePhoto3D
                className="film-stage__bike-photo"
                src={modelPhotoPath('rieju-mrt-50-sm-trophy-mirage')}
                alt="Rieju MRT 50 SM Trophy Mirage – 3D-Darstellung"
                intensity={16}
              />
            )}
          </div>
          <div className="film-stage__spray" aria-hidden="true" />
        </>
      )}

      <div className="film-stage__veil" aria-hidden="true" />
      <div className="film-stage__shade" aria-hidden="true" />

      <div className="film-stage__top">
        <span className="film-stage__rec">
          <i aria-hidden="true" />
          Eröffnungsfilm · Kapitel {String(scene.chapter).padStart(2, '0')}/15
        </span>
        <span className="film-stage__tag">{hasVideo ? `Video · ${slot?.video?.split('/').pop()}` : bikePhoto ? '3D-Ansicht' : 'Asset-Platzhalter'}</span>
      </div>

      {compact ? (
        <div className="film-stage__compact-foot">
          <span className="mono">Kapitel 01 · {scene.title}</span>
          <a href="#eroeffnungsfilm" className="text-link">
            Storyboard ansehen <ArrowDown size={15} />
          </a>
        </div>
      ) : (
        <div className="film-stage__foot">
          <span className="eyebrow eyebrow--plain">{scene.phase}</span>
          <h3>{scene.title}</h3>
          <p>{scene.description}</p>
          <div className="film-stage__camera">
            <Camera size={14} /> {scene.camera}
          </div>
        </div>
      )}
    </div>
  );
}
