# Rieju MRT 50 SM – Recherchearchiv für 3D-Modellierung

**Stand:** 27.12.2026 · **Zweck:** Vollständige Referenz für die fünf 50-cm³-Modelle aus der Nutzer-Collage, damit später hochdetaillierte 3D-Modelle erstellt werden können.

**Status:** Nur dieses neue Verzeichnis `Motorradteile/rieju-mrt-50/` wurde angelegt. **Kein Code, keine Website-Datei, keine Datenbank geändert.**

![Modellvergleich der fünf Rieju MRT 50 SM](00-uebersicht/vergleich-5-modelle.jpg)

*Hinweis zum Deckblatt: Das LOW-Bild (rechts) zeigt die Basis in Standardhöhe als Symbolbild. Eine offizielle Aufnahme der tatsächlich abgesenkten LOW-Geometrie existiert nicht; die Absenkung ist nur mit „−6 cm Sitzhöhe“ dokumentiert.*

## Die fünf Modelle im Schnellvergleich

| Modell | Gabel | Räder | Bremsen vorn / hinten | Gewicht | Sitz / Radstand | Werksfarben 2026 | UVP DE (zzgl. 220 €) |
|---|---|---|---|---|---|---|---|
| **Rieju MRT 50 SM Pro** | 40-mm-USD, gold | Gussrad, 8 Y-Speichen, schwarz | Wave 300 / 200 mm, Radial-Zweikolben | 100 kg | 870 / 1405 mm | Schwarz, Rot | 4.190 € |
| **Rieju MRT 50 SM Trophy Mirage** | 41-mm-R16V-USD, schwarz | Drahtspeichen, schwarz bzw. rot | Galfer Wave 300 / 200 mm, Zweikolben | 85 kg | 870 / 1380 mm | Schwarz/Irisierend, Weiß/Rot | 4.490 € |
| **Rieju MRT 50 SM Trophy** | 41-mm-R16V-USD, rot bzw. schwarz | Drahtspeichen, rot bzw. schwarz | Galfer Wave 300 / 200 mm, Zweikolben | 85 kg | 870 / 1380 mm | Weiß/Rot, Schwarz/Gelb | 4.490 € |
| **Rieju MRT 50 SM Matt Grey** | 37-mm-Teleskop, silber | Drahtspeichen, schwarz | Scheibe 260 / 200 mm | 85 kg | 870 / 1380 mm | Mattgrau/Orange, Mattgrau/Pink | 3.990 € |
| **Rieju MRT 50 SM LOW** | 37-mm-Teleskop, gekürzt | Gussrad, 8 Y-Speichen, schwarz | Scheibe 260 / 200 mm | 85 kg | ca. 810 / 1380 mm | wie Basis: Weiß/Rot, Schwarz/Gelb | 3.790 € (Basis; kein eigener LOW-Preis) |

Alle Modelle: Minarelli NG/AM6, 49,7 cm³, 1 Zylinder, 2-Takt, flüssigkeitsgekühlt, 6 Gänge, Dell'Orto PHBN 16, Kickstarter, Getrenntschmierung, 45 km/h, AM/L1e, Reifen 100/80-17 vorn und 130/70-17 hinten. Rieju nennt **keine Leistung und kein Drehmoment**.

## Ordnerstruktur

```text
Motorradteile/rieju-mrt-50/
├── README.md                     ← diese Übersicht
├── DOSSIER.md                    ← vollständiges Dossier (Technik, Farben, 3D-Notizen, Konflikte, Quellen)
├── manifest.json                 ← maschinenlesbare Daten + 93 Bilddatensätze + Quellenliste
├── 00-uebersicht/                ← Vergleichsbild + Kontaktbögen aller Bilder
├── 01-mrt-50-sm-pro/images/      ← 19 Bilder
├── 02-mrt-50-sm-trophy-mirage/images/ ← 19 Bilder
├── 03-mrt-50-sm-trophy/images/   ← 13 Bilder
├── 04-mrt-50-sm-matt-grey/images/ ← 29 Bilder
├── 05-mrt-50-sm-low/images/      ← 9 Bilder
├── _shared/accessories/          ← 4 Zubehör-Thumbnails (400×300 px)
└── _quellen/                     ← 36 HTML-Snapshots, Handbuch-PDF + Textauszug
```

- **Bilder:** 93 Referenzbilder (ca. 54 MB) plus 7 Kontaktbögen (ca. 2,4 MB) = 100 JPEGs. Große Presse-/Galeriebilder (Original 5906–9094 px bzw. 4000–6240 px) sind auf max. 3200 px Kantenlänge bei JPEG-Qualität 90 archiviert; Hero-/Feature-/Zubehörbilder sind unverändert. Original-URLs und -Dateinamen stehen in `manifest.json` → `bilder`.
- **Kontaktbögen:** `00-uebersicht/kontaktbogen-01-pro.jpg` usw. zeigen alle Bilder eines Modells mit Dateinamen. `vergleich-5-modelle.jpg` ist das Deckblatt.
- **Quellen:** Offizielle EN-/DE-/FR-Modellseiten, Presse-Mediathek, Pressemitteilungen (Trophy 2022, Matt Grey 26.06.2025), Handbuch `MU_MRT_50_EURO_5_FRA_V2.pdf`; Abrufdatum überall 27.12.2026.

## Vor der 3D-Erstellung klären (wichtig)

Die Nutzer-Collage und der offizielle Rieju-Katalog 2026 passen nicht bei allen fünf Bildern zusammen:

1. **Pro (Bild 1):** schwarz mit goldener Gabel. Der 2026er Serien-Pro ist offiziell **Schwarz mit grau/blauen Dekoren** oder **Rot**. Die goldene Gabel passt; ob Maske/Farbe exakt dem 2026er Serien-Pro entsprechen, vor dem Modellieren bestätigen.
2. **Trophy Mirage (Bild 2):** schwarz/blau irisierend → passt zu **Mirage Schwarz/Irisierend**.
3. **Trophy (Bild 3):** pink/weiß. **Keine offizielle Werksfarbe 2026.** Offiziell: Weiß/Rot und Schwarz/Gelb. Pink gibt es nur beim Matt Grey. Klären, ob eine Wunsch-/Fantasielackierung oder ein anderes Modell gemeint ist.
4. **Matt Grey (Bild 4):** weiß/rot mit roten Felgen. Das ist **nicht** Matt Grey (offiziell mattgrau mit Orange oder Pink, schwarze Speichenräder). Das Collagenbild sieht eher wie eine Mirage/Trophy Weiß/Rot aus. Klären.
5. **LOW (Bild 5):** weiß/rot mit Gussrädern → passt zur **Basis MRT 50 SM**. LOW ist die um 6 cm abgesenkte Basis, keine eigene Lackierung.

Weitere offene Punkte: Rieju veröffentlicht **keine Leistung/Drehmoment**, keine **Lackcodes** und keine **Gesamthöhe der LOW-Version**. Die ungeklärten Punkte und alle Quellenwidersprüche stehen gesammelt in [DOSSIER.md](DOSSIER.md), Abschnitte 6 und 7.

## Bildrechte

Die gespeicherten Fotos stammen von den offiziellen Rieju-Seiten bzw. der Rieju-Presse-Mediathek und sind urheberrechtlich geschützt. Sie sind hier als interne Referenz für die spätere 3D-Modellierung archiviert. Für eine Veröffentlichung auf der Website müssen eigene Renderings verwendet oder die Bildrechte geklärt werden.
