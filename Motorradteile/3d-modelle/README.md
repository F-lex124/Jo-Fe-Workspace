# 3D-Modelle – Motorräder und Einzelteile

Prozedural erzeugte 3D-Modelle als **GLB** (glTF 2.0) für den Import in Spline oder andere 3D-Werkzeuge.
Die Formen sind aus den Recherche-Archiven abgeleitet (`merkmale_fuer_3d`, `farben`), aber **vereinfacht**:
keine maßhaltigen Repliken, keine technische Freigabe.

## Inhalt

| Ordner | Dateien | Inhalt |
|---|---:|---|
| [`motorraeder/`](motorraeder/) | 14 | Je ein Modell pro Katalogmotorrad: Rieju MRT 50 (5), Yamaha (5), Suzuki (4) |
| [`teile/`](teile/) | 28 | Alle Teile aus der Teilebibliothek (`server/seed.ts`) je 3D-Darstellungsschlüssel |
| [`teile-300/`](teile-300/) | 25 | Runde 1 des 300er-Auftrags: die 25 Stufe-A-Teile der Canva-Tafel „Motorräder und deren Teile in 3D – 300 Teile“ (Rieju MRT 50 SM Euro 5, Rang 1–25), 1:1-GLB, `index.json`, Vorschau |
| [`index.json`](index.json) | 1 | Maschinenlesbare Liste mit Datei, Farben, Bauteil-Ausprägungen, Meshes, Dreiecken |

## 300er-Auftrag – Rieju MRT 50 SM Euro 5

- Quelle: Canva-Tafel „Motorräder und deren Teile in 3D – 300 Teile“ (`DAHfJfSrdJ4`) → [`../canva-300-teile/plan.json`](../canva-300-teile/plan.json).
- **Runde 1 fertig:** 25 von 300 Teilen (Rang 1–25, Stufe A) in [`teile-300/`](teile-300/) – 1:1-Meter-GLB, Generator `scripts/build-mrt50-teile.mjs`, Vorschau [`teile-300/vorschau/uebersicht.png`](teile-300/vorschau/uebersicht.png).
- **Runde 2 (29.12.2026):** alle 25 Teile in 5 Ansichten erneut geprüft ([`teile-300/vorschau/ansicht-*.png`](teile-300/vorschau/)) und #03 Schwinge sowie #10 Zylinderkopf nachgebessert; 0 neue Blöcke, weil die Daten für Rang 26–300 fehlen.
- Rang 26–300 fehlen: Die Tafel nennt nur Stufe A namentlich; Teileliste, `teile-400/galerie/index.html`, OEM-Zeichnungen und Katalog liegen nicht vor.
- Ablauf und Stand: [`ARBEITSPROTOKOLL.md`](ARBEITSPROTOKOLL.md), [`fortschritt.json`](fortschritt.json).

## Aufbau der Modelle

- Einheit: **Meter**, Y oben, **+X vorne** (wie der Testträger in `src/three/`).
- Jede Motorrad-Datei hat einen Wurzelknoten `bike-<slug>` und je Bauteilplatz eine eigene Gruppe:
  `tires`, `wheels`, `brakes`, `drivetrain`, `suspension`, `fender`, `lighting`, `handlebar`,
  `mirrors`, `bodywork`, `seat`, `exhaust` sowie `static-chassis` (Rahmen, Motor, Schwinge, Kühler, Federbein).
- Die Einzelteile sind um den Ursprung zentriert und einzeln positionierbar.
- Motorräder: ca. 40.000 Dreiecke, ca. 3 MB; Teile: 30–1.100 KB.
- Materialien sind einfache PBR-Materialien (Metallic/Roughness, teils Clearcoat oder Transparenz).

## Import in Spline

1. In Spline eine neue Datei öffnen.
2. **Import file** wählen und eine `.glb` aus `motorraeder/` oder `teile/` laden (oder die Datei in die Szene ziehen).
3. Für eine Konfiguration die Original-Teile-GLB durch eine Varianten-GLB ersetzen (z. B. `tires.profile` durch `tires.slick`).
   Die Positionen der Teile-GLB sind auf die Motorrad-Koordinaten abgestimmt, wenn sie bei `(0,0,0)` eingesetzt werden.
4. In Spline Materialien, Kamera und Licht nach Wunsch anpassen und die Szene veröffentlichen.

## Neu erzeugen

```bash
node scripts/build-3d-kit.mjs
```

Der Generator braucht nur die Projekt-Abhängigkeiten (`three`, ohne Browser). Konfiguration je Modell:
[`scripts/3d-kit/configs.mjs`](../scripts/3d-kit/configs.mjs). Neue Teile-Varianten werden in
[`scripts/3d-kit/parts1.mjs`](../scripts/3d-kit/parts1.mjs) bzw. [`parts2.mjs`](../scripts/3d-kit/parts2.mjs) ergänzt.

## Bewusste Vereinfachungen

- Alle Modelle nutzen dieselbe Grundgeometrie (Radstand, Radgröße, Testträger-Proportionen).
  Reale Unterschiede wie 21-Zoll-Vorderrad (WR125R, YZ125), 19-Zoll (V-Strom) oder die abgesenkte
  Rieju LOW sind nicht maßstäblich umgesetzt.
- Motocross YZ125 ohne Scheinwerfer und ohne Seitenständer; Nummerntafeln als blaue Flächen.
- Zwei-Takt-Expansionsbirne nur als Annäherung (Kugel am Krümmerbereich).
- Keine Texturen, Logos oder Aufkleber; Dekore sind Farbstreifen.
- Nicht im 3D-Konfigurator der App eingebunden; die App nutzt weiter den prozeduralen Testträger.
