# 3D-Kit Vertrag (für Modell-Agenten)

Ziel: prozedurale, hochdetaillierte, realistische 3D-Motorräder in Three.js / React Three Fiber. Kein GLB, keine externen Assets, keine Netzwerkfonts. Alles in Metern (1:1), damit Proportionen stimmen.

## Koordinaten
- **+X = vorne** (Vorderrad bei +X), **+Y = oben**, **+Z = rechte Fahrzeugseite** (Standardkamera schaut von +X/+Z, also Front rechts + Auspuffseite sichtbar).
- **Boden = y 0.** Radmittelpunkt y = Reifenaußenradius. Keine Wurzel-Transformation, einfach `<group>` oder Fragment zurückgeben.
- Radstand = Achse vorn bis Achse hinten. Vorderachse bei ca. `+WB/2`, Hinterachse bei `-WB/2`. Gabelwinkel (Rake) 24–28° (Motocross 26–27°). Sitzhöhe = reale Sitzhöhe (y).
- Tyre-Maße: `tyreRadius(rimInch, widthMm, aspectPct)` und `rimRadius(rimInch)` aus `./wheels`. Schwinge/Abstände so wählen, dass Reifen und Kotflügel ~15–25 mm Luft haben.

## Gemeinsame Module (NICHT ändern – nur importieren!)
- `./types`: `Vec3`, `KitProps`, `KitComponent`, `KitEntry`, `KitState` (`state.tires`, `state.wheels`, `state.brakes`, `state.suspension`, `state.handlebar`, `state.mirrors`, `state.lighting`, `state.bodywork`, `state.seat`, `state.fender`, `state.exhaust` = `'stock'|'short'|'race'|'removed'`, `state.drivetrain` = `'stock'|'gold'|'gear45'|'removed'`; alle anderen Slots `'stock'|'alt'|'removed'`), `liveryFor(meta, decor)` → `{ primary, secondary, accent, decorated }`.
- `./materials`: `MAT` (feste Materialien: `MAT.rubber`, `MAT.seatBlack`, `MAT.seatBrown`, `MAT.plasticBlack`, `MAT.frameBlack`, `MAT.alu`, `MAT.aluCast`, `MAT.aluDark`, `MAT.aluPolished`, `MAT.chrome`, `MAT.steel`, `MAT.steelDark`, `MAT.rotor`, `MAT.gold`, `MAT.redAno`, `MAT.glassClear`, `MAT.glassSmoke`, `MAT.lensRed`, `MAT.lensAmber`, `MAT.ledWhite`, `MAT.ledRed`, `MAT.ledAmber`, `MAT.springYellow`, `MAT.caliperGold`, …) sowie Fabriken `paint(color, {metal, rough, matte})`, `anodized(color)`, `metal(color, rough)`, `plastic(color, rough)`, `vinyl(color)`, `glow(color, intensity)`.
- `./primitives`: `Tube({points, radius, mat})`, `Rod({a, b, r, r2?, mat})`, `Spring({a, b, radius, coils, wire, mat})`, `RB({size, pos, rot, radius, mat})` (RoundedBox), `Box`, `Cyl({radius, height, pos, rot, mat})`, `Disc`, `Extrude({shape, depth, mat, bevel, pos, rot})`, `Lathe({profile, mat, pos, rot})`, `Ring({radius, tube, pos, mat})`, `Panel({shape, mat, pos, rot})`, `PickGroup({slot, selectedSlot, onSelectSlot, children})`, `TextDecal({text, sub?, width, height?, pos, rot, color, bg?, italic, font, opacity, stroke?})`, `BadgeDecal`, `polygon(points)`, `smoothShape(points)`, `hole(cx, cy, rx, ry)`, `deg(deg)`.
- `./wheels`: `tyreRadius`, `rimRadius`, `Tyre`, `Wheel` (Komplettrad mit Reifen, Felge cast/spoke, optional Bremsen), `BrakeDisc`, `Caliper`, `Sprocket`. Typen `WheelProps`, `BrakeSpec`, `SprocketSpec`, `TyreKind = 'street'|'semi'|'slick'|'dual'|'knobby'`, `CastDesign = 'y5'|'sport10'|'gixxer'|'cast5'|'cast7'`.
- `./chassis`: `FrontFork` (USD/Telegabel, Gabelbrücken, Faltenbalg, Gabelschützer), `forkPoint`/`forkTop`, `Swingarm`, `Monoshock`, `ChainDrive`, `Bars` (`mode: 'wide'|'mx'|'clipon'`), `Footpegs`, `Indicator`, `Hose`.

## Export-Vertrag pro Datei
```tsx
import type { KitEntry, KitProps, KitState. ... } from './types';
export const RIEJU_MODELS: Record<string, KitEntry> = {
  'rieju-mrt-50-sm-trophy-mirage': { Component: RiejuMrt50, meta: { family: 'Rieju MRT 50 SM', livery: { primary: '#...', secondary: '#...', accent: '#...' }, anchors: { exhaust: [-0.45, 0.4, 0.18] } } },
  ...
};
```
Die `Component` bekommt `{ slug, state, decor, selectedSlot, onSelectSlot }`. Anhand `slug` (oder `meta`-Parameter) wird die Variante gebaut.

## Pflichtverhalten von `state` (Konfigurator)
- `'removed'` = Bauteil ausgebaut → sichtbar weglassen (Gabel/Federbein, Lenker, Spiegel, Scheinwerfer, Tank/Verkleidung, Sitzbank, Auspuff, Kotflügel, Kette/Kettenrad, Bremsen). Bei `state.wheels === 'removed'`: Felge/Speichen weglassen, Reifen (falls nicht entfernt) mit `<Tyre>` weiter zeigen. Bei `state.tires === 'removed'`: `Wheel` mit `tyre={null}` rendern. Bei `state.brakes === 'removed'`: `brakes={null}`.
- `'alt'` = Alternativteil sichtbar anders:
  - tires: Semi-Slick/Street-Gegenteil (`tyre='semi'` bzw. Straßenprofil statt Stollen)
  - wheels: anderer Felgenstil (Guss ↔ Speiche), sinnvolle Farbe (z. B. gold/schwarz/rot)
  - brakes: Wave-Scheibe (größer) + sportlichere Zange
  - suspension: andere Gabeloptik (Gold, wenn Serie nicht Gold ist; sonst Schwarz/Silber)
  - handlebar: Stummel (bei Serien-Breitlenker); bei Sportlern aggressivere/tiefere Stummel
  - mirrors: Lenkerendspiegel statt Serienspiegel (bzw. umgekehrt)
  - lighting: andere Scheinwerferform (Rund ↔ LED-Keil)
  - bodywork: sichtbar andere Verkleidung (Sportler: Verkleidung ab → Naked-Look mit Tank/Motor; Naked/SM: zusätzliche Maske/Tankverkleidung)
  - seat: Komfort-/Stufensitzbank (höher, zweiteilig, andere Naht/Farbe)
  - exhaust: `'short'` = kürzerer, höherer Dämpfer (Titan/schwarz); `'race'` = Race-Anlage (kurz, Carbon/Titan, ohne Hitzeschild)
  - fender: kürzerer/längerer Kotflügel
  - drivetrain: `'gold'` = goldene Kette + goldene Kettenräder; `'gear45'` = größeres hinteres Kettenrad
- `decor`: Wenn `decor !== null`, Hauptlackierung mit `primary` (Tank/Verkleidung), Sekundärteile `secondary`, Grafiken/Akzente `accent` einfaerben; Muster `diagonal`/`split`/`stripes`/`solid` mit Streifen/Flächen andeuten (z. B. Extrude-Panels oder TextDecal-Streifen). Wenn `decor === null`: werkseitige Lackierung + Grafiken (TextDecal mit Modellnamen, z. B. „R125“, „MT-125“, „RIEJU“).
- **PickGroup**: Alle konfigurierbaren Bereiche in `<PickGroup slot="…" selectedSlot={selectedSlot} onSelectSlot={onSelectSlot}>` wrappen: `tires`/`wheels` (Rad), `brakes`, `suspension` (Gabel + Federbein), `handlebar`, `mirrors`, `lighting`, `bodywork` (Tank/Verkleidung), `seat`, `exhaust`, `fender`, `drivetrain` (Kette/Kettenrad).

## Qualität („HOCH detailliert“)
- Keine billigen Platzhalter: echte Formen, Rundungen (Bevel/RB), mehrere Materialien pro Baugruppe, sichtbare Kleinteile (Schrauben, Bolzen, Leitungen, Kühlrippen, Halter, Streben, Schweißnähte nur wenn sinnvoll, Kettensatz, Bremsleitungen, Kupplungsdeckel, Zylinder, Kühler, Krümmer mit realistischer Biegung, Dämpfer mit Endkappe + Hitzeschild, Sitzbank mit Naht/Piping, Kotflügel mit Strebe, Scheinwerfer mit Linse/Reflektor/LED, Blinker, Rücklicht, Kennzeichenträger, Spiegel mit Stiel + Glas, Fußrasten, Schalthebel/Bremspedal, Seitenständer, Batterie/Airbox wo sichtbar).
- Reale Modellmerkmale laut `docs/motorradteile/<marke>.md` und Recherche oben beachten (z. B. GSX250R zwei Krümmer + Einzeltopf; Rieju 2T-Expansionskammer + Dämpfer rechts; WR125R Auspuff links hoch; V-Strom Schnabel + Alu-Gepäckträger + Handschützer; YZ125 ohne Licht).
- Draw-Calls im Zaum halten: Geometrien in `useMemo`, Instancing für Speichen/Löcher/Kettenrollen (in `Wheel`/`ChainDrive` schon enthalten), Materialien aus `MAT`/Fabriken (gecached, nicht mutieren).
- Nur eigene Datei schreiben. Keine Änderungen an `types.ts`, `materials.ts`, `primitives.tsx`, `wheels.tsx`, `chassis.tsx`, `src/three/BikeScene.tsx`, Registry oder anderen Modell-Dateien. Kein Serverstart, kein Build, keine DB-Änderung. Am Ende `npx tsc --noEmit` laufen lassen und nur Fehler beheben, die die eigene Datei betreffen (Fehler in Schwesterdateien ignorieren/melden).
- Bericht: Datei, Schlüssel, umgesetzte Merkmale, offene Punkte.
