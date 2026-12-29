# Yamaha 125 – Recherchearchiv für 3D-Modellierung

**Stand:** 27.12.2026 · **Zweck:** Vollständige Referenz für die fünf 125-cm³-Modelle aus der Nutzer-Collage, damit später hochdetaillierte 3D-Modelle erstellt werden können.

**Status:** Nur dieses neue Verzeichnis `Motorradteile/yamaha-125/` wurde angelegt. **Kein Code, keine Website-Datei, keine Datenbank geändert. Das Rieju-Archiv `Motorradteile/rieju-mrt-50/` blieb unverändert.**

![Modellvergleich der fünf Yamaha-125-Modelle](00-uebersicht/vergleich-5-modelle.jpg)

*Deckblatt: WR125R (Yamaha Black), R125 (Tech Black), MT-125 (Ice Storm), XSR125 (Yamaha Blue, mit Kontrastring statt Studiofreisteller), YZ125 (Icon Blue). Die rote MT-125 der Collage hat keine offizielle 2026er-Farbe; siehe „Collage-Abgleich“.*

## Die fünf Modelle im Schnellvergleich (Modelljahr 2026, EU/DE)

| Modell | Motor | Leistung / Drehmoment | Gewicht fahrfertig | Sitz / Radstand | Gabel / Federweg vorn · hinten | Bremsen vorn / hinten | Reifen vorn / hinten | Werksfarben 2026 | UVP DE |
|---|---|---|---|---|---|---|---|---|---|
| **Yamaha WR125R** | 1 Zyl., 4-Takt, 125 cm³, VVA | 10,7 kW (14,5 PS) @ 10.000 · 11,3 Nm @ 6.500 | 138 kg | 875 / 1430 mm | 41-mm-Teleskop · 215 / 187 mm | 267 / 220 mm, Single-Channel-ABS | 2.75-21 / 4.10-18 (Schlauch) | Icon Blue, Yamaha Black | 4.999 € |
| **Yamaha R125** | 1 Zyl., 4-Takt, 125 cm³, VVA | 11,0 kW (15 PS) @ 10.000 · 11,5 Nm @ 8.000 | 141 kg | 820 / 1325 mm | 41-mm-USD (KYB) · 130 / 110 mm | 292 / 220 mm | 100/80-17 / 140/70-17 | Icon Blue, Tech Black, Anniversary White | 6.149 € (Anniversary 6.299 €) |
| **Yamaha MT-125** | 1 Zyl., 4-Takt, 125 cm³, VVA | 11,0 kW (15 PS) @ 10.000 · 11,5 Nm @ 8.000 | 138 kg | 810 / 1325 mm | 41-mm-USD · 130 / 110 mm | 292 / 220 mm | 100/80-17 / 140/70-17 | Ice Storm, Icon Blue, Tech Black | 5.849 € |
| **Yamaha XSR125** | 1 Zyl., 4-Takt, 124 cm³, VVA | 11,0 kW (15 PS) @ 10.000 · 11,5 Nm @ 8.000 | 140 kg | 815 / 1330 mm | 37-mm-USD · 130 / 110 mm | 267 / 220 mm | 110/70-17 / 140/70-17 (Blockprofil) | Legend White, Lunar Grey, Yamaha Blue | 5.449 € |
| **Yamaha YZ125** | 1 Zyl., 2-Takt, 125 cm³, YPVS | keine Werksangabe | 96 kg | 980 / 1445 mm | KYB-USD · 300 / 315 mm | 270 / 240 mm (Wave) | 80/100-21 / 100/90-19 | Icon Blue (+ 70th Anniversary White) | 8.699 € (70th 8.899 €) |

Alle Preise: unverbindliche Preisempfehlung inkl. 350 € Hersteller-Nebenkosten (DE-Website, Abruf 27.12.2026); UK-Preise und weitere Details in [DOSSIER.md](DOSSIER.md), Abschnitt 3.2. Die YZ125 ist ein reines Wettbewerbs-Motocross-Motorrad ohne Straßenzulassung.

## Ordnerstruktur

```text
Motorradteile/yamaha-125/
├── README.md                         ← diese Übersicht
├── DOSSIER.md                        ← vollständiges Dossier (Technik, Farben, 3D-Notizen, Konflikte, Quellen, Bildindex)
├── manifest.json                     ← maschinenlesbare Daten: 5 Modelle, 149 Bilddatensätze, 34 Quellen
├── 00-uebersicht/                    ← Deckblatt + 6 Kontaktbögen (7 JPEGs)
├── 01-yamaha-wr125r/images/          ← 29 Bilder (Icon Blue, Yamaha Black)
├── 02-yamaha-r125/images/            ← 34 Bilder (Icon Blue, Tech Black, Anniversary White)
├── 03-yamaha-mt-125/images/          ← 27 Bilder (Ice Storm, Icon Blue, Tech Black)
├── 04-yamaha-xsr125/images/          ← 23 Bilder (Legend White, Lunar Grey, Yamaha Blue)
├── 05-yamaha-yz125/images/           ← 16 Bilder (Icon Blue)
├── _sonderausfuehrungen/yz125-70th-2026/images/ ← 8 Bilder (Anniversary White)
├── _ausblick-2027/mt-125/images/     ← 6 Bilder (Redline White, Ice Storm)
├── _ausblick-2027/yz125/images/      ← 6 Bilder (Icon Blue mit blauer Sitzbank)
└── _quellen/                         ← 19 HTML-Snapshots (SPA-Hüllen), 8 Factsheets (PDF + TXT), YZ125-Handbuch 2026, 24 API-JSONs, Build-Skript
```

- **Bilder:** **149 Referenzbilder** (ca. 27 MB) plus **7 Übersichts-JPEGs** (Deckblatt + 6 Kontaktbögen) = **156 JPEGs**. Alle 149 Bilder sind originale Yamaha-CDN-Dateien mit 2000 px Breite (JPEG, RGB, unverändert übernommen). Pro Farbe sind 4 Frames der offiziellen 360°-Serie (≈ 0°, 90°, 180°, 270°) archiviert; die übrigen 32 Frames lassen sich über das CDN-Namensmuster laden.
- **Quellen:** Offizielle Yamaha-Modellseiten (EN/GB + DE) für 2026, die 2027er-Seiten von MT-125 und YZ125, sechs 2026er-Factsheets, zwei 2027er-Factsheets, das YZ125-Owner’s-Manual 2026 (PDF) und drei Yamaha-Newsseiten. Produktdaten (Farbcodes, Preise, Bildlisten) kamen aus der offiziellen Hyperdrive-Produkt-API (EN + DE). Abrufdatum überall **27.12.2026**.
- **`_quellen/skripte/`:** `build_manifest.py` + `selection.json` erzeugen `manifest.json` reproduzierbar (benötigt Pillow; nur Dokumentation, nicht Teil der App).
- **Grenze der HTML-Snapshots:** Die archivierten Modellseiten sind SPA-Hüllen (Titel/Meta ohne Produkttext); die drei News-Snapshots enthalten keinen Artikeltext. Alle technischen Daten sind über die PDF-Factsheets, das YZ125-Handbuch und die API-JSONs belegt. Angaben, die nur aus Websitetext/News stammen, sind im Dossier ausdrücklich als solche gekennzeichnet.

## Collage-Abgleich (wichtig vor der 3D-Erstellung)

| Collagenbild | Motiv | Offizieller Katalog 2026 | Bewertung |
|---|---|---|---|
| 1 **WR125R** | schwarz, silberne Felgen | Yamaha Black | **Passt** (Yamaha Black, Icon Blue ist die zweite Farbe). |
| 2 **R125** | schwarz, goldene Gabel, schwarze Felgen | Tech Black | **Passt** (Tech Black). |
| 3 **MT-125** | **rot/schwarz** | Ice Storm (silberweiß/blau), Icon Blue, Tech Black | **Passt nicht.** 2026 gibt es kein Rot. Auch die 2027er „Redline White“ ist weiß/rot mit roten Felgen und neuem Facelift – nicht identisch. |
| 4 **XSR125** | blau, gelber Streifen, goldene Felgen | Yamaha Blue | **Passt** (Yamaha Blue). |
| 5 **YZ125** | blau, schwarze Sitzbank | Icon Blue | **Passt zur 2026er YZ125.** Die seit 27.12.2026 auf der Website stehende 2027er hat eine blaue Sitzbank und neue Graphics. |

## Modelljahr 2026 + Ausblick 2027

- **Basis dieses Archivs ist das Modelljahr 2026** – so wie es die Nutzer-Collage zeigt und wie es die 2026er-Factsheets belegen.
- **MT-125 und YZ125 stehen am 27.12.2026 auf yamaha-motor.eu bereits als 2027er-Modelle.** Die 2027er-Versionen sind deshalb zusätzlich unter `_ausblick-2027/` archiviert und in Dossier/Bildindex getrennt beschrieben:
  - **MT-125 2027:** Facelift mit neuem Tank („125“-Grafik), strukturierten dunklen Texturpaneelen, schmaler Frontmaske mit dunkel getöntem Einsatz und blade-förmigen LED-Lichtern sowie LED-Blinkern; **142 kg** (2026: 138 kg), 4 Farben (Ice Storm, Redline White, Icon Blue, Tech Black), 5.949 € DE. Archiviert: Redline White und Ice Storm.
  - **YZ125 2027:** Technische Daten unverändert (96 kg); Fotos zeigen Icon Blue mit **blauer Sitzbank** und aktualisierten Graphics; 8.699 € DE.
- **R125, XSR125 und WR125R** sind weiter mit den 2026er-Daten online (der XSR-Seitentitel nennt irrtümlich „2024“; Produktdaten und Factsheet sind 2026/EU5+).
- **Sonderausführung:** YZ125 70th Anniversary Edition 2026 (Anniversary White, rote Sitzbank, 8.899 €) liegt unter `_sonderausfuehrungen/` und ist nicht Teil der Collage.

## Vor der 3D-Erstellung klären

1. **MT-125-Farbe:** Das rote Collagenbild ist keiner offiziellen 2026er-Farbe zuzuordnen. Soll die 2026er MT-125 in einer offiziellen Farbe (z. B. Ice Storm/Tech Black) gebaut werden, oder ist eine rote Wunschlackierung bzw. die 2027er Redline White gemeint?
2. **YZ125-Version:** 2026 Icon Blue (schwarze Sitzbank, wie Collage) oder 2027 Icon Blue (blaue Sitzbank, aktuell auf der Website)?
3. **MT-125-Version:** 2026 (wie Collage/Factsheet) oder 2027 (Facelift, 142 kg)?
4. **Maße, die Yamaha nicht veröffentlicht:** Felgenbreiten (außer YZ125), Gabelversatz, Schwingenlänge, Rahmengeometrie, Anlenkpunkte, exakte Auspuffführung usw. müssen aus den Studio-/360-Bildern geschätzt werden. Die YZ125 ist hier am besten dokumentiert (Handbuch mit Felgengrößen, Servicewerten).
5. **Lacktöne:** Die Hex-Werte im Archiv sind Website-Swatches aus der Yamaha-Produkt-API, keine Lackcodes und keine kalibrierten Farbwerte. Die Yamaha-Farbcodes (z. B. DPBSE, DPBMC, MDNM6, BWP1, MLNM4, MNM3, RW, YB, PWS1) stehen im Manifest/Dossier.
6. **Bildrechte:** Alle Fotos sind offizielle Yamaha-Motive und urheberrechtlich geschützt. Sie dienen hier als interne Modellierungsreferenz. Für eine Veröffentlichung auf der Website müssen eigene Renderings verwendet oder die Bildrechte geklärt werden.

Alle Details, Widersprüche, Quellen und der vollständige Bildindex stehen in [DOSSIER.md](DOSSIER.md). Die maschinenlesbare Leitfassung inkl. Original-URLs aller Bilder ist [manifest.json](manifest.json); sie wird aus `_quellen/skripte/build_manifest.py` + `selection.json` erzeugt, README und Dossier sind die lesbare Zusammenfassung.
