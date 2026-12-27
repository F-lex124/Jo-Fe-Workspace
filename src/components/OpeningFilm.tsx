import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Clapperboard, Info, Pause, Play } from 'lucide-react';
import { STORYBOARD } from '../data/storyboard';
import { OpeningStage } from './OpeningStage';
import { Reveal } from './Reveal';

export function OpeningFilm() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const scene = STORYBOARD[index];
  const lastIndex = STORYBOARD.length - 1;

  useEffect(() => {
    if (!playing) return;
    if (index >= lastIndex) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => {
      setIndex((current) => Math.min(current + 1, lastIndex));
    }, 4600);
    return () => window.clearTimeout(id);
  }, [playing, index, lastIndex]);

  const selectScene = (next: number) => {
    setPlaying(false);
    setIndex(((next % STORYBOARD.length) + STORYBOARD.length) % STORYBOARD.length);
  };

  const togglePlay = () => {
    if (!playing && index >= lastIndex) setIndex(0);
    setPlaying((value) => !value);
  };

  return (
    <section className="section opening-film" id="eroeffnungsfilm">
      <div className="container">
        <Reveal>
          <div className="section-head">
            <div className="section-head__copy">
              <span className="eyebrow">06 / Eröffnungsfilm</span>
              <h2 className="display-lg">
                Die Abfahrt als <span className="muted">Storyboard.</span>
              </h2>
              <p className="lead">
                Fünfzehn Kapitel von der nächtlichen Straße bis zur Teststrecke. Die filmische Sequenz ist als Storyboard und
                Asset-Schnittstelle vorbereitet. Finale Bilder, Videos und 3D-Modelle werden später eingesetzt, ohne die Startseite neu zu bauen.
              </p>
            </div>
            <div className="section-head__aside">
              <span className="badge badge--warn">Vorbereitet · kein finales Video</span>
            </div>
          </div>
        </Reveal>

        <Reveal>
          <div className="film-layout">
            <div className="film-layout__stage">
              <OpeningStage scene={scene} />
            </div>

            <aside className="film-panel" aria-label="Storyboard-Steuerung">
              <div className="film-panel__head">
                <div className="row row--between">
                  <span className="mono">
                    Kapitel {String(scene.chapter).padStart(2, '0')} / {STORYBOARD.length}
                  </span>
                  <span className="badge">{scene.phase}</span>
                </div>
                <div className="film-progress" aria-hidden="true">
                  <span style={{ width: `${(scene.chapter / STORYBOARD.length) * 100}%` }} />
                </div>
                <div className="film-controls">
                  <button type="button" className="icon-btn" onClick={() => selectScene(index - 1)} aria-label="Vorheriges Kapitel">
                    <ChevronLeft size={18} />
                  </button>
                  <button type="button" className="btn btn--secondary btn--sm" onClick={togglePlay}>
                    {playing ? <Pause size={15} /> : <Play size={15} />}
                    {playing ? 'Storyboard pausieren' : 'Storyboard abspielen'}
                  </button>
                  <button type="button" className="icon-btn" onClick={() => selectScene(index + 1)} aria-label="Nächstes Kapitel">
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>

              <div className="film-panel__details">
                <div>
                  <span className="mono muted">Übergang</span>
                  <p>{scene.transition}</p>
                </div>
                <div>
                  <span className="mono muted">Benötigte Assets</span>
                  <ul className="film-assets">
                    {scene.assets.map((asset) => (
                      <li key={asset}>{asset}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="film-scenes" role="group" aria-label="Kapitel auswählen">
                {STORYBOARD.map((item, itemIndex) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`film-scene-btn ${itemIndex === index ? 'is-active' : ''}`.trim()}
                    onClick={() => selectScene(itemIndex)}
                    aria-pressed={itemIndex === index}
                    title={item.title}
                  >
                    <span>{String(item.chapter).padStart(2, '0')}</span>
                    <strong>{item.title}</strong>
                  </button>
                ))}
              </div>

              <p className="film-panel__note">
                <Clapperboard size={15} aria-hidden="true" />
                <span>
                  Die Vorschau zeigt bewusst nur Platzhalter. Die Kapitel, Übergänge und Asset-Anforderungen liegen als Datenstruktur
                  (<code>storyboard.ts</code>) bereit.
                </span>
              </p>
              <p className="film-panel__note">
                <Info size={15} aria-hidden="true" />
                <span>
                  Geschwindigkeitsangaben (ca. 70 km/h, 110–120 km/h) und das 90°-Driftmanöver stammen aus dem Animationsplan und sind
                  keine technischen Daten eines realen Fahrzeugs.
                </span>
              </p>
            </aside>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
