# Motorradteile – Recherche-Archive

Hier liegen **alle Recherche-Archive** des Projekts JO-FE Motorradwerk an einem Ort: Bilder, technische Daten, Quellen und 3D-Hinweise zu den Motorradmodellen. Der Ordner ist als zentrale Fundstelle für andere Agents gedacht.

*English: This folder bundles all motorcycle research archives (images, specs, sources, 3D notes). Each archive has a machine-readable `manifest.json`, a detailed `DOSSIER.md`, a short `README.md` and sources under `_quellen/`.*

> Hinweis: Die Archive lagen vorher unter `research/` und wurden nach `Motorradteile/` verschoben. Pfadangaben in Manifesten, Dossiers, READMEs und Skripten wurden auf `Motorradteile/…` angepasst.

## Archive im Überblick

| Ordner | Modelle | Bilder | Quellen | Größe | Leitdateien |
|---|---|---:|---:|---:|---|
| [`rieju-mrt-50/`](rieju-mrt-50/) | Rieju MRT 50: SM Pro, SM Trophy Mirage, SM Trophy, SM Matt Grey, SM Low (+ Zubehör) | 93 | 28 | 60 MB | [manifest.json](rieju-mrt-50/manifest.json) · [DOSSIER.md](rieju-mrt-50/DOSSIER.md) · [README.md](rieju-mrt-50/README.md) |
| [`suzuki-250/`](suzuki-250/) | Suzuki GSX250R, Gixxer SF 250, Gixxer 250, V-Strom 250SX | 122 | 66 | 184 MB | [manifest.json](suzuki-250/manifest.json) · [DOSSIER.md](suzuki-250/DOSSIER.md) · [README.md](suzuki-250/README.md) |
| [`yamaha-125/`](yamaha-125/) | Yamaha WR125R, R125, MT-125, XSR125, YZ125 (+ Sonderausführungen, Ausblick 2027) | 149 | 34 | 46 MB | [manifest.json](yamaha-125/manifest.json) · [DOSSIER.md](yamaha-125/DOSSIER.md) · [README.md](yamaha-125/README.md) |
| **Gesamt** | **14 Modelle** | **364** | **128** | **ca. 291 MB** | — |

## 3D-Modelle

Unter [`3d-modelle/`](3d-modelle/README.md) liegen 14 Motorräder und 28 Einzelteile als GLB-Dateien (für den Import in Spline). Erzeugt mit `node scripts/build-3d-kit.mjs`; die Leitdatei ist [`3d-modelle/index.json`](3d-modelle/index.json).

## Aufbau jedes Archivs

```text
<modellordner>/
├── README.md            ← Kurzüberblick, Schnellvergleich, offene Fragen
├── DOSSIER.md           ← vollständiges Dossier (Technik, Farben, 3D-Merkmale, Konflikte, Quellen, Bildindex)
├── manifest.json        ← maschinenlesbare Leitfassung (Modelle, Bilder, Quellen)
├── 00-uebersicht/       ← Deckblatt und Kontaktbögen (JPEG)
├── 01-…, 02-… /images/  ← Referenzbilder je Modell/Farbe (JPEG, max. 2000 px)
└── _quellen/            ← archivierte Quellen (PDF, HTML, Textauszüge) und ggf. Build-Skripte
```

## Für andere Agents: wo anfangen

1. **`manifest.json` zuerst lesen.** Pro Archiv enthält sie:
   - `modelle[]` mit `id`, `name`, `ordner`, `technische_daten`, `farben`, `merkmale_fuer_3d`, `konflikte`, `unsicherheiten`, teils `service_sec` und `rueckrufe`;
   - `bilder[]` mit `pfad` (relativ zum Archivordner), `title`, `note`, `source` (Original-URL), Auflösungen und Kategorie;
   - `quellen[]` mit `id`, `typ`, `titel`, `url` und – wo vorhanden – `lokal` (Pfad relativ zum Archivordner).
   - Dazu kommen Top-Level-Felder wie `bildarchiv`, `collage_abgleich`/`collage_fazit` (Suzuki) und `spaeter_fuer_3d_klaeren`.
2. **`DOSSIER.md` für Details** lesen, z. B. Datenkonflikte, Servicewerte, Rückrufe, 3D-Übergabe (Koordinaten, Node-Hierarchie, Materialwerte).
3. **Bilder** liegen unter `<archiv>/<modellordner>/images/`; die Zuordnung zu Farbe, Ansicht und Modell steht in `manifest.json`.
4. **Quellen** liegen unter `<archiv>/_quellen/`; HTML-Snapshots und PDFs sind Originalbelege. Drittanbieter-Werte sind in Dossier und Manifest ausdrücklich markiert.

## Pflege

- `suzuki-250/_quellen/skripte/build_manifest.py` erzeugt das Suzuki-Manifest aus `selection.json` und den Bildordnern; `build_dossier_tables.py` aktualisiert Quellen- und Bildindex im Dossier; `build_overview.py` erzeugt Deckblatt und Kontaktbögen.
- `yamaha-125/_quellen/skripte/build_manifest.py` erzeugt das Yamaha-Manifest aus `selection.json` und den Bildordnern.
- Die Skripte brauchen ggf. Pillow (`PYTHONPATH=/tmp/pylibs python3 …` je nach Umgebung) und sind reine Dokumentationswerkzeuge, kein Teil der App.
- `rieju-mrt-50/` hat kein Build-Skript; `manifest.json` und Dossier sind dort handgepflegt.

## Rechte

Alle Fotos sind offizielle Hersteller-/Vertriebsmotive und urheberrechtlich geschützt. Sie dienen als interne Modellierungsreferenz; für Veröffentlichungen eigene Renderings nutzen oder Rechte klären.
