# 3D-Modelle der Katalogmotorräder

Alle 14 Katalogmotorräder werden als prozedurale Three.js-Modelle dargestellt – im Katalog (Studio-Rendering), auf der Detailseite (interaktiver Viewer) und im Konfigurator (Modell mit Bauteil-Picking). Es gibt keine CAD- oder Herstellerdatensätze. Die Modelle wurden anhand der Referenzarchive in `Motorradteile/` (aus dem GitHub-Repo, Stand `main`) neu aufgebaut: 364 Referenzfotos, Dossiers, Manifeste und Quellen zu allen 14 Modellen.

Die Fotos in `Motorradteile/` sind Hersteller-/Vertriebsmotive. Nach Angabe des Betreibers sind die Bildrechte geklärt. Die weißen Studiofotos werden für die App freigestellt (weißer Hintergrund, Bodenschatten und weiße Füllflächen zwischen Speichen und zwischen den Rädern entfernt, weiße Karosserieteile bleiben erhalten) und als transparente WebP-Dateien unter `public/models/photos/<slug>.webp` veröffentlicht. Katalogkarten, Hero, die Konfigurator-Vorschau auf der Startseite, die Detailseite und der Konfigurator zeigen sie ohne Weißfläche als schwebende 3D-Objekte mit perspektivischer Neigung und Schatten. Detailseite und Konfigurator starten mit dem 3D-Foto und lassen sich auf das interaktive, prozedurale 3D-Modell umschalten (eine Näherung, kein fotogleiches Abbild). Die 3D-Modelle bleiben außerdem für die Bühne `/modell-buehne/:slug` erhalten.

## Referenzen

| Archiv | Modelle | Ordner |
|---|---|---|
| Rieju MRT 50 SM | Pro, Trophy Mirage, Trophy, Matt Grey, LOW | `Motorradteile/rieju-mrt-50/` |
| Yamaha 125 | WR125R, R125, MT-125, XSR125, YZ125 | `Motorradteile/yamaha-125/` |
| Suzuki 250 | GSX250R, Gixxer SF 250, Gixxer 250, V-Strom 250SX | `Motorradteile/suzuki-250/` |

Je Archiv: `DOSSIER.md` (Technik, Farben, 3D-Hinweise, Maße), `manifest.json` (Modelle, Bilder, Quellen) und `0*/images/` (Referenzfotos). Die früher erstellte Kurzrecherche liegt weiterhin unter `docs/motorradteile/`.

## Freigestellte Studiofotos in der App

Für jedes der 14 Modelle wird ein weißes Studiofoto (3/4-Frontansicht, Serienfarbe) aus dem Archiv per Flood-Fill/Alpha-Maske freigestellt und als transparentes WebP (Qualität 92) nach `public/models/photos/<slug>.webp` geschrieben. Das Skript `scripts/cutout_photos.py` (Pillow + numpy) erzeugt alle 14 Dateien reproduzierbar aus `Motorradteile/`.

Pipeline: (1) Flood-Fill von den Bildrändern durch nahezu weiße, neutrale Pixel; (2) weicher Bodenschatten im unteren Band (nur neutrale, helle Pixel, an den Hintergrund angeschlossen); (3) große eingeschlossene weiße Flächen zwischen Rahmen/Motor/Rädern plus 2px-Rand; (4) helle, neutrale Pixel innerhalb der beiden Radellipsen (Zwischenräume zwischen Speichen) – die Ellipsen wurden an den Rädern der Cutouts vermessen und stehen als Tabelle `WHEELS` im Skript; (5) Kantenglättung und Entfärbung gegen Weiß. Weiße Lackflächen (z. B. Rieju LOW, GSX250R, XSR125, WR125R, YZ125) bleiben erhalten; beim niedrig aufgelösten Gixxer-SF-250-Foto wird zusätzlich ein grauer Bodenschatten-Rest entfernt.

In der App schweben die Cutouts als 3D-Objekte (`src/components/BikePhoto3D.tsx`): Die Bühne kippt per CSS-Perspektive zur Zeigerposition, das Bild wirft einen weichen Schatten, der Boden-Schatten wandert mit, und im Ruhezustand schwebt das Motorrad leicht auf und ab (bei `prefers-reduced-motion` ohne Animation). Eingesetzt in Katalogkarten (`BikeCard`), im Hero (`OpeningStage`), in der Konfigurator-Vorschau der Startseite (`Preview3D`), auf der Detailseite und im Konfigurator (`ConfiguratorPage`). Detailseite und Konfigurator starten mit dem 3D-Foto; der Umschalter wechselt auf „3D-Modell“ (`BikeViewer`, prozedurale Näherung) mit Bauteil-Picking, Dekoren und Kameraperspektiven.

| Slug | Quelldatei in `Motorradteile/` |
|---|---|
| `rieju-mrt-50-sm-pro` | `rieju-mrt-50/01-mrt-50-sm-pro/images/2026-pro-hero-black.jpg` |
| `rieju-mrt-50-sm-trophy-mirage` | `rieju-mrt-50/02-mrt-50-sm-trophy-mirage/images/2026-mirage-hero-black.jpg` |
| `rieju-mrt-50-sm-trophy` | `rieju-mrt-50/03-mrt-50-sm-trophy/images/trophy-hero-white-red.jpg` |
| `rieju-mrt-50-sm-matt-grey` | `rieju-mrt-50/04-mrt-50-sm-matt-grey/images/2026-matt-grey-hero-orange.jpg` |
| `rieju-mrt-50-sm-low` | `rieju-mrt-50/05-mrt-50-sm-low/images/low-base-hero-white-red.jpg` |
| `suzuki-gsx250r` | `suzuki-250/01-suzuki-gsx250r/images/2026-gsx250r-qhv-studio-001.jpg` |
| `suzuki-gixxer-sf-250` | `suzuki-250/02-suzuki-gixxer-sf-250/images/2026-gixxer-sf-250-agq-studio-001.jpg` |
| `suzuki-gixxer-250` | `suzuki-250/03-suzuki-gixxer-250/images/2026-gixxer-250-kel-studio-001.jpg` |
| `suzuki-v-strom-250sx` | `suzuki-250/04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-studio-001.jpg` |
| `yamaha-wr125r` | `yamaha-125/01-yamaha-wr125r/images/2026-wr125r-icon-blue-studio-001.jpg` |
| `yamaha-r125` | `yamaha-125/02-yamaha-r125/images/2026-r125-icon-blue-studio-001.jpg` |
| `yamaha-mt-125` | `yamaha-125/03-yamaha-mt-125/images/2026-mt-125-ice-storm-studio-001.jpg` |
| `yamaha-xsr125` | `yamaha-125/04-yamaha-xsr125/images/2026-xsr125-legend-white-studio-001.jpg` |
| `yamaha-yz125` | `yamaha-125/05-yamaha-yz125/images/2026-yz125-icon-blue-studio-001.jpg` |

Auflösungen: Rieju 1200×770, Yamaha 2000×1125, Suzuki 900×570 (Gixxer SF 250: 540×324 – im Archiv liegt kein höher aufgelöstes Studiofoto dieser Farbe).

## Aufbau

| Pfad | Inhalt |
|---|---|
| `src/three/bikes/types.ts` | `KitState`, `KitEntry`, `KitProps`, `Livery`, `liveryFor` |
| `src/three/bikes/materials.ts` | PBR-Materialcache (`MAT`, `paint`, `anodized`, `metal`, `plastic`, `vinyl`, `glass`, `glow`) |
| `src/three/bikes/primitives.tsx` | `RB`, `Cyl`, `Tube`, `Rod`, `Spring`, `Disc`, `Extrude`, `Lathe`, `Ring`, `Panel`, `PickGroup`, `TextDecal`, `BadgeDecal` |
| `src/three/bikes/wheels.tsx` | Reifen (`Tyre` inkl. Stollen), Guss- und Speichenräder, Bremsscheiben, Sättel, Kettenrad |
| `src/three/bikes/chassis.tsx` | Gabeln, Schwinge, Federbein, Kettenantrieb, Lenker, Fußrasten, Blinker, Leitungen |
| `src/three/bikes/<familie>.tsx` | je Familie ein Kit-Export mit allen Modellen (7 Dateien, rund 11.800 Zeilen) |
| `src/three/bikes/index.ts` | Registry `MODEL_KITS`, `hasModelKit`, `modelRenderPath`, `modelPhotoPath` (transparente WebP-Cutouts) |
| `src/components/BikePhoto3D.tsx` | Freigestelltes Foto als schwebendes 3D-Objekt mit Zeiger-Neigung und Schatten (Karte, Hero, Startseiten-Vorschau, Detail, Konfigurator) |
| `scripts/cutout_photos.py` | Erzeugt die 14 transparenten WebP-Cutouts aus `Motorradteile/` (Flood-Fill, Bodenschatten, Radellipsen, Kantenglättung) |
| `src/three/KitModel.tsx` | Rendert ein Kit aus `visuals` + Livery, inkl. Schatten-Key |
| `src/three/BikeScene.tsx` | Szene, Licht, Bühne; nutzt `KitModel` bei `modelSlug`, sonst `MotorcycleModel` |
| `src/three/camera.ts` | Kamera-Presets; `real`-Modus für Bike-Kits, `REAL_DETAIL_VIEWS`, Teil-Fokus |
| `src/pages/ModelStagePage.tsx` | Route `/modell-buehne/:slug` zum Erzeugen der Studio-Renderings |
| `public/models/photos/<slug>.webp` | 14 freigestellte Studiofotos (transparent) für Katalogkarten, Hero und Detail-Fotomodus |
| `public/models/renders/<slug>.jpg` | 14 statische 3D-Renderings (1440×900) für die Bühne und als Rendering-Referenz |

## Koordinaten und KitState

- Einheiten in Metern, 1:1; +X nach vorn, +Y nach oben, +Z nach rechts; Boden bei y = 0.
- Globale Visual-Keys (siehe `shared/types.ts` / `data/originalVisuals`) werden über `ORIGINAL_KEY` auf Kit-Zustände abgebildet: `stock`, `alt`, `removed`; Auspuff `stock`/`short`/`race`; Antrieb `stock`/`gold`/`gear45`.
- Lackierung und Dekore: `liveryFor(kit.livery, livery)` überschreibt `primary`/`secondary`/`accent`, Muster werden als Demo-Dekor auf Tank/Verkleidung gelegt.
- Jedes Kit liefert `meta` (Name, Kategorie, Grunddaten) und `anchors` (z. B. Licht, Sitzbank) für Kamera und Detailansichten.

## Renderings erzeugen

1. Server bauen und starten: `npm run build && npm start`.
2. `/modell-buehne/<slug>` im Browser bei 1440×900 öffnen, Canvas laden lassen (Kamera fährt auf die Home-Pose), Screenshot als JPEG (Qualität ~86) nach `public/models/renders/<slug>.jpg` speichern.
3. `npm run build` erneut ausführen, damit `public/` nach `dist/` kopiert wird.

In der Cloud-Umgebung wurden die Renderings per Playwright mit frischen Tabs erzeugt (Software-WebGL, ca. 9–22 s pro Modell). Ein lange offener Tab mit vielen WebGL-Kontexten kann hängen; dann hilft ein neuer Tab. Seit der Umstellung auf die freigestellten Studiofotos werden die Renderings nicht mehr in Katalog und Hero verwendet.

## Kompatibilität

- Rieju MRT 50 SM (5 Varianten): Demo-Kompatibilitätsregeln vorhanden, Modell reagiert im Konfigurator auf Bauteiltausch, Ausbau und Dekore.
- Alle übrigen Modelle: Konfigurator öffnet sie als „Nur Ansicht“ (Badge „3D-Modell“, Hinweis auf fehlende Kompatibilitätsdaten), keine Speicherung von Varianten.
- Ohne Kit (z. B. `testtraeger-tm-01`) bleibt der bisherige Testträger aktiv.

## Qualitätsstand

Nach Sichtung der Archive wurden alle sieben Kit-Dateien in drei Runden umgebaut und anschließend zentral gerendert und geprüft:

- **Runde 1 – Neuaufbau anhand der Referenzfotos:** Karosserie-Körper als Loft-/Profilkörper statt Kastenformen (Tank, Shroud, Sitzbank, Heck, Kotflügel, Verkleidung, Maske); Maße aus den Dossiers (Radstand, Sitzhöhe, Reifen, Scheiben, Lenkkopfwinkel); Farben und variantenspezifische Teile laut Manifest/Dossier (z. B. Rieju Pro mit goldener USD-Gabel, Acht-Y-Gussrad, Alu-Schwinge und externem Federbeinbehälter; Mirage mit irisierenden Dekoren und Speichenrädern; Trophy mit roter R16V und roten Motorakzenten; GSX250R mit zwei Krümmern und langem silbernem Endtopf; Gixxer mit Doppel-Endrohr; V-Strom mit 19″-Vorderrad, Gepäckbrücke und Handschützern; WR125R/YZ125 mit 21″-Vorderrad und hochgezogenem Auspuff rechts; YZ ohne Licht/Spiegel).
- **Runde 2+3 – Feinschliff nach zentraler Sichtprüfung:** kürzere, radnahe Kotflügel; kompakte Masken/Scheinwerfer (Rieju 2026er-Keil bzw. klassische Rundmaske, R125-Nase mit LED-Projektor und Winglets, MT-125-Twin-Eye, WR-Rundscheinwerfer, GSX-/SF-Nase mit LED-Band, V-Strom-Achteck-LED in 3 Reihen); Handschützer flach am Lenker; tiefere Spiegel; kürzere/steilere Hecks; schlankere bzw. gegliederte Verkleidungen mit Lufteinlässen; skalierte Dekore; YZ-Startnummerntafel und sichtbare Expansionskammer; V-Strom-Schnabel und Tank-Shrouds kompakter; schwebende Felgenringe bei Rieju entfernt.
- **Umfang:** 7 Kit-Dateien mit rund 11.800 Zeilen plus gemeinsame Basis (rund 13.900 Zeilen `src/three/bikes/`).
- **Bekannte Grenzen:** Die 3D-Modelle bleiben prozedurale Nachbauten und sind keine fotogleichen 1:1-Repliken; einzelne Verkleidungsformen, Masken und Dekorpositionen wirken noch vereinfacht (besonders GSX250R, Gixxer SF 250, V-Strom und die Enduro-Masken). In Katalog, Hero und Detailansicht stehen ihnen nun die Originalfotos gegenüber. Nicht alle Serienfarben sind als umschaltbare Livery eingebaut (Default ist jeweils die Erstfarbe des Archivs). Alt-/Ausbau- und Dekor-Zustände sind funktional und typgeprüft, aber nicht einzeln visuell geprüft.
