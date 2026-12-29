# Suzuki 250 – Detaildossier (250 cm³)

**Stand:** 27.12.2026 · **Archiv:** `Motorradteile/suzuki-250/` · **Projekt:** JO-FE Motorradwerk
**Gegenstand:** Suzuki GSX250R, Gixxer SF 250, Gixxer 250 und V-Strom 250SX aus der Nutzer-Collage („Das sind die 250cc auch das gleiche“).
**Leitfassung:** [manifest.json](manifest.json) (4 Modelle, 122 Bilder, 66 Quellen) · **Kurzfassung:** [README.md](README.md)

> **Status:** Nur dieses neue Verzeichnis `Motorradteile/suzuki-250/` wurde angelegt. **Kein Code, keine Website-Datei und keine Datenbank wurden geändert.** Die Archive `Motorradteile/rieju-mrt-50/` und `Motorradteile/yamaha-125/` blieben unverändert.

![Modellvergleich der vier Suzuki-250-Modelle](00-uebersicht/vergleich-4-modelle.jpg)

*Deckblatt: GSX250R QHV (Triton Blue), Gixxer SF 250 AGQ (Triton Blue/Weiß), Gixxer 250 KEL (Blau/Schwarz), V-Strom 250SX BT1 (Champion Yellow). Die Collage zeigt fünf Bilder, aber nur vier Modelle; siehe 1.5.*

---

<a id="s1"></a>
## 1. Auftrag, Quellen und Archiv

### 1.1 Was gemacht wurde

- **Collage abgeglichen:** Fünf Collagenbilder wurden geprüft. Sie zeigen **vier Modelle**: GSX250R (Bild 1, „250cc Suzuki“), Gixxer SF 250 in DDG (Bild 2, fälschlich „Suzuki GSK250R“), Gixxer SF 250 in AGQ (Bild 3), Gixxer 250 in KEL (Bild 4) und V-Strom 250SX in BT1 (Bild 5, mit zwei kleinen Zusatzbildern desselben Motorrads). Das deckt sich exakt mit den vier Suzuki-250-Einträgen in `server/seed.ts`.
- **Recherchiert:** technische Daten, Maße, Gewichte, Farben/Dekore, Ausstattung, Preise, Wartung und modellspezifische 3D-Merkmale für alle vier Modelle; Schwerpunkt ist das **Modelljahr 2026** (Japan-Kataloge 2025.12/2026.02, Indien 2026, Australien MY26), ergänzt um die europäische GSX250R-Historie (L8 2016/17, EU-Katalog 2020) und Marktabweichungen (Indien, Australien, Indonesien, Malaysia, Philippinen, UK). **Tiefenrecherche 27.12.2026:** sieben Owner’s Manuals und weitere Primärquellen ausgewertet, 66 Quellen (davon 11 Rückrufseiten und 6 Drittanbieter-Belege Q61–Q66) erschlossen, Service-/Verschleißwerte, Rückrufe, Zubehör, Marktpreise und Historie ergänzt; Zahlenkonflikte in 6.1 dokumentiert.
- **Bildarchiv angelegt:** **122 Bilder** in vier Modellordnern (33 / 24 / 25 / 40), einheitlich als JPEG RGB, max. 2000 px lange Kante, nicht hochskaliert; Quellen-URL, Originaldatei, Original- und Archivauflösung stehen für jedes Bild in `manifest.json` und `_quellen/skripte/selection.json`.
- **Quellen archiviert (Stand 27.12.2026, 66 Quellen):** 20 HTML-Snapshots von Hersteller-/Presseseiten, 11 Rückrufseiten (JP, TW, EU-RAPEX), 9 PDF-Factsheets/Broschüren mit 7 Textauszügen, 7 PDF-Handbücher mit 6 Textauszügen plus kuratiertem V-Strom-Auszug (`_quellen/handbuecher/VStrom250SX_Owner_Manual_Auszug.txt`); 19 Quellen nur als URL (13 ältere Malaysia-/Rückruf-URLs sowie die 6 Drittanbieter-Belege Q61–Q66). `_quellen/` umfasst ca. 158 MB, das Gesamtarchiv ca. 184 MB.
- **Übersichtsbilder erzeugt:** Deckblatt `00-uebersicht/vergleich-4-modelle.jpg` plus vier Kontaktbögen (je Modell ein Bogen mit allen Bildern).
- **Nicht geändert:** Anwendungscode, Website, Datenbank, bestehende Archive.

### 1.2 Quellen und Methode

**Primärquellen (Hersteller):**

- **Suzuki Japan 2026:** vier Produktseiten und drei Kataloge (GSX250R 2025.12, Gixxer 250/SF 250 2026.02, V-Strom 250SX 2026.02). Sie liefern die vollständigsten Werksmaße, Farbcodes und Preise (MOP inkl. 10 % MwSt.). Japan ist für den GSX250R die einzige aktuelle Werksquelle, weil das Modell in Europa nicht mehr angeboten wird.
- **Suzuki Europa/UK:** EU-Factsheet GSX250R ABS L8 (2016/17, 8 S.), EU-Gesamtkatalog 2020 (Auszug S. 24–27), UK-Pressemitteilungen zur EICMA 2016 und zum UK-Preis 2017 (£4.299; MotoGP-Lackierung £4.399). Sie belegen die EU-Abstimmung (25 PS, 23,4 Nm, Tank 15,0 l laut EU-Factsheet L8, 3,1 l/100 km, 71 g CO₂/km; EU-Gesamtkatalog 2020 nennt 15,4 l Tankinhalt) und den H4-Halogenscheinwerfer (12 V 60/55 W). Die im Factsheet gedruckte Verdichtung 11,0 : 1 weicht von allen anderen Quellen (11,5 : 1, auch EU-Handbuch L8 ab 2018) ab und wird als Konflikt dokumentiert.
- **Suzuki Indien 2026:** Produktseiten Gixxer SF 250 / Gixxer 250 und V-Strom SX, Gixxer-Broschüre 01/2026, FFV-Broschüre 02/2025 (gescannt), V-Strom-Broschüre 2026 (8 S.), Medienseite mit Pressemitteilungen (u. a. Preise 15.01.2026: SF 250 1.89.768 ₹, Gixxer 250 1.81.517 ₹; FFV ab 2.16.500 ₹). Indien ist der Produktions- und Hauptmarkt der Gixxer-250-Familie; hier kommen E20- und FFV-Abstimmung, Bluetooth-Konsole/Ride Connect, USB und abweichende Gewichte her.
- **Weitere Märkte und Hersteller:** Suzuki Global Salon 2024/2026 (GSX250R, 6 Farben 2026) und Global-PM 17.01.2025 (FFV), Haojue GSX250R-A (Schwestermodell; Scheiben 290/240 mm), Suzuki US 2021 (GSX250R ABS, Nissin-Sättel, ABS Bosch), Suzuki Australien (V-Strom 250SX MY26 6.990 AUD; Gixxer SF 250 MY26 6.490 AUD ride away), Suzuki Neuseeland (GSX250RL LAMS 4.999 NZD, V-Strom 250SX 6.999 NZD), Suzuki Malaysia (V-Strom-250SX-Seite; Gixxer-Broschüren 2023 mit MotoGP-Edition), Suzuki Indonesien (V-Strom-Flyer 2026, Rp61.950.000), Suzuki Philippinen (Gixxer 250 / SF 250 mit 161 kg; V-Strom 250SX ₱229.900).
- **Handbücher (7 PDFs):** GSX250R Owner’s Manual DE (EU L8 ab 2018, 137 S.), US 2018 (141 S.), JP (154 S.), EN-PH (GSX250RL/RLX, 180 S.; von Suzuki Philippines als „GIXXER-250FSF.pdf“ verlinkt und byte-identisch mit dem GSX-Handbuch); Gixxer 250 / SF 250 Owner’s Manual JP 2022 (74 S.) und TW (169 S.); V-Strom 250SX Owner’s Manual EN-PH (209 S., überwiegend gescannt). Aus ihnen stammen Servicewerte, Reifendrücke, Drehmomente, Zündkerzen, Ventilspiele (soweit genannt) und Beleuchtungsdaten.
- **Rückruf- und Behördenquellen:** 11 Seiten zu Rückrufen/Servicekampagnen: Suzuki Japan (2018 ×2, 2019, 2021, 2025 ×3), Suzuki Taiwan (2022, 2023, 2025), EU Safety Gate/RAPEX A12/00531/21 (2021); zusätzlich als URL US-Kundenbriefe (2A82, 2A90/19V418000, 20V612000, 2A85), Transport Canada 2019271, Vehicle Recalls Australia REC-001246 und Suzuki Malaysia (17.09.2025, Seite blockiert automatisierte Abrufe).
- **Drittanbieter (nur als solche markiert, Q61–Q66):** China-Handbuch GSX250R-A (Q61; Ventilspiel 0,05–0,10 / 0,17–0,22 mm – PDF auf einem Drittanbieter-Host), AMCN-Test (Q62; Federwege Gixxer 120/133 mm, Radstand 1340/1345 mm, Nachlauf 95/96 mm), Motor Fan (Q63; V-Strom-Federweg hinten 143,7 mm), Supermoto8 (Q64; ByBre-Sättel 310/240 mm), GoRide (Q65; JP-Reifen Maxxis), BikeBros-Typdaten (Q66; Kette 114 Glieder, Ölmengen). Nicht öffentlich nachprüfbar (nur als Drittanbieter markiert): Gabel-Ø 37 mm und Felgenbreiten GSX, Felgenbreiten Gixxer/V-Strom, JP-Reifendruck V-Strom 175/225 kPa, Fachblog-Zitat zum Ventilspiel Gixxer/V-Strom; Webike/Young Machine (Q30) nur als Farbbestätigung.

**Methode und Grenzen:**

- Alle Quellen abgerufen am **27.12.2026**. Preise sind, wo nicht anders vermerkt, Herstellerpreise des jeweiligen Markts (Japan: MOP inkl. 10 % MwSt.; UK 2017; Australien „ride away“; Neuseeland + ORC; Indien: Gixxer-Preise laut Suzuki-India-Pressemitteilung 15.01.2026, V-Strom nur unverbindlicher FAQ-Hinweis; Malaysia Drittanbieter).
- Die **GSX250R ist 2026 nicht im EU-Angebot**. Für 3D-Daten wird deshalb die japanische 2026er-Version als Leitbild genommen; die EU-L8-Werte stehen als dokumentierte Abweichung daneben (siehe 3.1 und 6.1).
- **Suzuki Global** war bei der ersten Recherche nicht abrufbar; am 27.12.2026 wurden die Global-Salon-Seiten 2024 und 2026 sowie die FFV-Pressemitteilung 2025 archiviert (Q19, Q37, Q43).
- **Indien-Website:** In versteckten FAQ-/Vergleichsblöcken der V-Strom-SX-Seite tauchen Daten anderer Modelle auf (z. B. V-Strom 1050, 264 kg). Diese wurden **nicht** übernommen; verwendet wurden nur die sichtbaren Specs und der sichtbare Farbbereich.
- **Nur als URL erfasst:** die Malaysia-Broschüren 2023 (95 / 107 MB), die Malaysia-Seiten Q24/Q25 und die US-/Kanada-/Australien-/Malaysia-Rückrufseiten (Q55–Q60; Australien und Malaysia waren am 27.12.2026 nicht erreichbar). Die indische V-Strom-Broschüre (31 MB) und die Indien-FFV-Broschüre (11,7 MB, gescannt) sind jetzt lokal archiviert.
- **Farb-Hexwerte** sind aus Werbemotiven/Websites abgeleitete Näherungen, keine Lackcodes und keine kalibrierten Messwerte. Die offiziellen Suzuki-Farbcodes (z. B. QHV, AGQ, KEL, BT1) stehen daneben.
- **Drittanbieter und Scans:** Werte aus Drittanbieter-Quellen (Q61–Q66 sowie nicht öffentlich nachprüfbare Typdaten/Fachblog-Angaben) sind im Dossier und in den Konflikt-/Unsicherheiten-Feldern markiert. Q61–Q66 sind nur als URL erfasst (Drittanbieter-Seiten, kein lokales Archiv). Das V-Strom-Handbuch ist überwiegend gescannt; seine Werte stehen im Auszug `_quellen/handbuecher/VStrom250SX_Owner_Manual_Auszug.txt`.

### 1.3 Bildarchiv auf einen Blick

| Modell | Ordner | Bilder | Schwerpunkte | Auflösung / Besonderheit |
|---|---|---:|---|---|
| **GSX250R** | `01-suzuki-gsx250r/images/` | 33 | 5 Studio 2026, 4 Szene, 3 Action, 5 Detail, 16 Presse/EU-Historie (2016–2020) | 2026er-Freisteller teils nur 540 px; hochauflösend: 2017er/2020er QHV/QHW/YAY-Studio (900–2000 px) und EU-Factsheet |
| **Gixxer SF 250** | `02-suzuki-gixxer-sf-250/images/` | 24 | 3 Studio 2026, 6 Szene, 5 Action, 4 Detail, 6 Historie 2023 (5 MotoGP-Edition, 1 YVB) | 2026er-Freisteller 540 px; 2023er-Motive 961–2000 px; AGQ/DDG/YVB/neutral |
| **Gixxer 250** | `03-suzuki-gixxer-250/images/` | 25 | 5 Studio 2026, 3 Szene, 3 Action, 7 Detail, 7 Historie 2023 | 2026er-Freisteller 540 px, Detailbilder 600–650 px; Historie 2023 hochauflösend |
| **V-Strom 250SX** | `04-suzuki-v-strom-250sx/images/` | 40 | 7 Studio 2026, 4 Szene, 15 Action, 13 Detail, 1 Historie 2022 (weiß, LAMS) | Indien-Broschüre 1632–2000 px; JP-Freisteller 540 px; transparente Indien-Motive auf Weiß freigestellt |
| **Gesamt** | — | **122** | 37 Studio/Szene, 26 Action, 29 Detail, 30 Historie (2022/2023/2016–2020) | ca. 23 MB Bilder, gesamt ca. 184 MB mit Quellen (davon `_quellen/` ca. 158 MB) |

- **Auflösung:** Max. 2000 px lange Kante (JPEG q88, RGB); 54 Bilder haben ≥ 1500 px, 28 Bilder liegen unter 700 px. Davon sind **14 Motive nur 540–591 px breit** (überwiegend japanische Farbfreisteller), **14 weitere 600–699 px** (Gixxer-Details, V-Strom-Details, GSX-QHW-Detail). Diese kleinen Motive sind Farb-/Formreferenzen, nicht für hochauflösende Texturprojektion. Die Auflösungen stehen pro Bild im Manifest (`original_px`, `archiv_px`).
- **Formatierung:** Alle Bilder als RGB-JPEG. Transparente PNG-Freisteller (JP-Katalog, Indien-Broschüre, Malaysia) wurden auf Weiß gelegt; dadurch wirken die indischen Freisteller der blauen V-Strom (Fahrer im Gelände) als weiße Hintergrundmotive.
- **Bildtypen (`category`):** `studio_2026`, `szene_2026`, `action_2026`, `detail_2026`, `presse_und_eu_historie`, `historie_2022`, `historie_2023`.
- **Kontaktbögen:** `00-uebersicht/kontaktbogen-01-gsx250r.jpg` (33), `-02-gixxer-sf-250.jpg` (24), `-03-gixxer-250.jpg` (25), `-04-v-strom-250sx.jpg` (40); Deckblatt `vergleich-4-modelle.jpg`.
- **Bereinigung:** Ein doppeltes V-Strom-250SX-Motiv (byte-identisch: `2026-v-strom-250sx-bt1-action-026.jpg` = `-static-028.jpg`) wurde entfernt; das Archiv enthält **122 eindeutige Bilddateien** (Hash-geprüft). Die Dateinummern bleiben stabil (Lücke bei 026).
- **Bedienung:** `_quellen/skripte/build_manifest.py` erzeugt `manifest.json` aus `selection.json` + Bildordnern; `build_overview.py` erzeugt Deckblatt und Kontaktbögen. `build_dossier_tables.py` aktualisiert Quellenverzeichnis und Bildindex im Dossier aus `manifest.json`. Alle Skripte benötigen ggf. Pillow (`PYTHONPATH=/tmp/pylibs python3 …` in der Build-Umgebung; keine Laufzeitabhängigkeit der App).

### 1.4 Modelljahrgang und Aktualität (Stand 27.12.2026)

- **Basis: Modelljahr 2026.** Japan: GSX250R **8BK-DN12B** (Katalog 2025.12), Gixxer 250 / Gixxer SF 250 **8BK-ED22Y** (Katalog 2026.02), V-Strom 250SX **8BK-EL11L** (Katalog 2026.02). Indien: Gixxer 250/SF 250 mit E20-Update 2026 und zusätzlicher FFV-Variante (E85); V-Strom SX Modellcode DSRLM3, gültig ab Juli 2026. Australien: V-Strom 250SX als MY26.
- **GSX250R – Sonderfall Europa:** In Europa/UK wurde die GSX250R als **L8 (2016/17, EU4)** mit 25 PS verkauft; 2020 stand sie letztmals im EU-Gesamtkatalog, 2026 ist sie dort nicht mehr gelistet. In Japan läuft sie unverändert weiter (Hergestellt bei Changzhou Haojue Suzuki, China). Deshalb: JP-2026 als Leitquelle für 3D, EU-L8-Abweichungen dokumentiert.
- **Indien 2026:** Gixxer SF 250 mit E20-Kraftstoff (26,5 PS / 22,2 Nm) und als **FFV (E85)** mit 27,9 PS / 22,5 Nm und 163 kg; Gixxer 250 mit E20 (26,5 PS); V-Strom SX mit 26,5 PS und 167 kg. Die Modelle sind in Indien die aktuellen 2026er-Fahrzeuge.
- **Was sich 2026 ändert:** Beim V-Strom 250SX in Japan nur die Farbpalette (weiter BT1, DB5, YVB; Preis unverändert 599.500 ¥). Bei Gixxer 250/SF 250 in Japan Farbwechsel (KEL/DDG/YVB bzw. AGQ/DDG/YVB); in Indien E20-Update, neue Farben (u. a. Glass Sparkle Black + Metallic Oort Gray ab 07.09.2026) und Bluetooth-Konsole. Beim GSX250R 2026 in Japan neuer LED-Scheinwerfer und die Zweifarbe BKJ (Diamond Red / Pearl Nebular Black) zu 647.900 ¥; die übrigen Farben kosten 635.800 ¥.
- **Keine EU-Preise 2026:** Suzuki Deutschland/EU führt keines der vier Modelle mehr im aktuellen 250er-Programm (GSX250R ausgelaufen, Gixxer/V-Strom waren EU/DE nicht im offiziellen 2026er-Angebot). Preisangaben sind daher JP (MOP), UK 2017, AU 2026 und Indien-Hinweis.

### 1.5 Abgleich mit der Nutzer-Collage

Die Collage „Das sind die 250cc auch das gleiche“ enthält **fünf Bilder** mit folgenden Labels und Motiven:

| Bild | Label in der Collage | Sichtbares Motiv | Zuordnung | Bewertung |
|---:|---|---|---|---|
| 1 | „250cc Suzuki“ | Weiße vollverkleidete Sportmaschine mit blauer Unterverkleidung, silbernem Auspuff rechts | **Suzuki GSX250R, Pearl Glacier White No.2 (QHW)** | **Passt.** Einziger 250er-Parallel-Twin im Programm; geteilte Sitzbank, 10-Speichen-Räder, Petal-Scheiben. Keine Gixxer SF 250 (diese ist Einzylinder mit anderem Auspuff). |
| 2 | „Suzuki GSK250R“ | Weißes Sportbike mit goldgelbem Dekor | **Suzuki Gixxer SF 250, Pearl Glacier White / Mat Platinum Silver Metallic No.2 (DDG)** | **Fehllabel.** „GSK250R“ ist kein Suzuki-Modell und steht auch nicht in `server/seed.ts`. Das Motiv ist eindeutig die Gixxer SF 250 DDG. |
| 3 | „Suzuki Gixxer SF 250“ | Blau/weiße Vollverkleidung | **Suzuki Gixxer SF 250, Triton Blue Metallic / Pearl Glacier White (AGQ)** | **Passt exakt** zum japanischen 2026er-Katalog. |
| 4 | „Suzuki Gixxer 250“ | Blau/schwarze nackte Maschine | **Suzuki Gixxer 250, Glass Sparkle Black / Triton Blue Metallic (KEL)** | **Passt exakt** zum japanischen 2026er-Katalog. |
| 5 | „Suzuki V-Strom 250SX“ | Gelbe Maschine mit Schnabel, dazu zwei kleine Zusatzbilder | **Suzuki V-Strom 250SX, Champion Yellow No.2 / Glass Sparkle Black (BT1)** | **Passt exakt**; die zwei kleinen Zusatzbilder zeigen dasselbe gelbe Modell (keine eigenen Labels) und sind durch weitere BT1-Motive abgedeckt. |

**Fazit:** 5 Collagenbilder = **4 Modelle** (Gixxer SF 250 doppelt in DDG und AGQ). Der Begriff „GSK250R“ ist mit hoher Wahrscheinlichkeit ein Tippfehler/Fehllabel für die Gixxer SF 250 oder eine Verwechslung mit der GSX250R. Die vier Modelle entsprechen den Seed-Einträgen `Suzuki GSX250R`, `Suzuki Gixxer SF 250`, `Suzuki Gixxer 250`, `Suzuki V-Strom 250SX`.

### 1.6 Farbsystem und Materiallogik (Überblick)

- **Drei Lackfamilien:** (1) **GSX250R:** Metallic-/Perl­lacke mit großen weißen „SUZUKI/GSX“-Dekoren und gelbgrünen Akzenten, schwarze Unterverkleidung, silberner Endschalldämpfer. (2) **Gixxer SF 250 / Gixxer 250:** Pearl Glacier White/Mat Platinum Silver (DDG) mit **goldgelbem** GIXXER-Schriftzug; Triton Blue/Weiß (AGQ) bzw. Blau/Schwarz (KEL); Glass Sparkle Black (YVB) mit roten Dekoren. (3) **V-Strom 250SX:** Champion Yellow No.2, Pearl Fresh Blue, Glass Sparkle Black, Pearl Glacier White – jeweils mit schwarzen Kontrastflächen; mattschwarzer Endschalldämpfer, silberne Gepäckbrücke.
- **Gemeinsame Schwarzteile:** Rahmen, Motor, Schwinge, Gabelstandrohre, Sitzbank und Kunststoff-Unterteile sind bei allen vier Modellen schwarz; die Räder sind schwarz lackierte Gussräder mit farbigen Felgenrandstreifen (GSX blau/rot; Gixxer gelbgrün bzw. gelb/rot; V-Strom ohne auffällige Ringe).
- **Silber/Metall:** Auspuff-Endschalldämpfer (GSX und Gixxer silbern; V-Strom schwarz), Bremsscheiben Stahl, Gabelholme schwarz, Motor-/Kupplungsdeckel überwiegend schwarz lackiert; vereinzelt silberne Soziusrasten/Gepäckbrücke.
- **Dekore:** Alle Schriftzüge (SUZUKI, GSX, GIXXER, V-STROM) sind Aufkleber unter Klarlack → im 3D als Textur/Decals auf separaten UV-Inseln, nicht als Geometrie. Die Farbtrennung (z. B. blaue Tankoberseite/weiße Seitenverkleidung bei AGQ) verläuft entlang realer Panelkanten.

---

<a id="s2"></a>
## 2. Gemeinsame Technik

### 2.1 Motor und Antriebsstrang

**Zwei Motorenfamilien:**

1. **GSX250R – 248-cm³-Parallel-Twin (J517):** 2 Zylinder, 4-Takt, flüssigkeitsgekühlt, SOHC, 2 Ventile, Bohrung 53,5 mm × Hub 55,2 mm, Verdichtung 11,5 : 1 (JP 2026, Global 2026, Haojue und EU-Handbuch L8 ab 2018; das EU-Factsheet 2016 nennt abweichend 11,0 : 1 – vermutlich Druckfehler), Einspritzung, 18 kW (24 PS) bei 8.000/min und 22 Nm bei 6.500/min (EU L8: 18,4 kW/25 PS, 23,4 Nm). 6-Gang-Getriebe (2,416 / 1,529 / 1,181 / 1,043 / 0,909 / 0,807), Primär 3,238 (68/21), Sekundär 3,285 (46/14), Kettenantrieb. Verbrauch JP: 41,0 km/l (60 km/h, 2 Personen) und 32,8 km/l WMTC Klasse 2-2; EU L8: 3,1 l/100 km, 71 g CO₂/km, Reichweite ca. 480 km (Tank 15,0 l laut EU-Factsheet L8; 15,4 l laut EU-Katalog 2020).
2. **Gixxer SF 250, Gixxer 250, V-Strom 250SX – 249-cm³-SOCS-Einzylinder (EJA1):** 1 Zylinder, 4-Takt, **ölgekühlt** (Suzuki Oil Cooling System: Öljacke um den Brennraum, Ölkühler, Boundary-Layer-Breaker), SOHC, 4 Ventile, Bohrung 76,0 mm × Hub 54,9 mm, Verdichtung 10,7 : 1, Einspritzung (SEP). In Japan **19 kW (26 PS) bei 9.300/min und 22 Nm bei 7.300/min**; Indien E20 26,5 PS/22,2 Nm; SF 250 FFV (E85) 27,9 PS/22,5 Nm. 6-Gang-Getriebe (2,500 / 1,687 / 1,315 / 1,111 / 0,954 / 0,826), Primär 3,086, Sekundär 3,076, Kette. Verbrauch JP einheitlich 44,5 km/l (60 km/h, 2 Personen) und 34,5 km/l WMTC Klasse 3-1.

**Gemeinsamkeiten der drei SOCS-Modelle:** gleicher Motorcode EJA1, gleiche Getriebestufen, gleicher Kupplungstyp (Ölbad-Mehrscheibenkupplung mit Schraubenfedern), Elektrostarter, Volltransistor-Zündung. Die Ölkühlung erklärt die sichtbaren Kühlrippen am Zylinder, den separaten Ölkühler vor dem Motor und die schmale Bauform ohne Wasserkühler.

**Auspuff:**

- **GSX250R:** 2-in-1-Anlage; Krümmer vor dem Motor, langer **silberner** Endschalldämpfer rechts unten mit schwarzer Endkappe und Hitzeschild.
- **Gixxer SF 250 / Gixxer 250:** 2-in-1-Anlage mit kurzem **silbernem** Endschalldämpfer rechts und **zwei runden Endrohren** (Doppelauslass), schwarze Endkappe/Hitzeschild.
- **V-Strom 250SX:** Krümmer unter dem Motor, kurzer **schwarzer** Endschalldämpfer rechts mit Doppel-Endkappe (zwei runde Auslässe), Hitzeschild.

**Wartung (belegt):** Mit der Tiefenrecherche liegen sieben Owner’s Manuals vor (GSX250R DE/US/JP/EN-PH, Gixxer 250/SF 250 JP 2022 und TW, V-Strom 250SX EN-PH). Die Wartungsraster unterscheiden sich je Markt (GSX EU/US 1.000/5.000/10.000/15.000 km; PH 1.000/4.000/…/20.000 km; Gixxer JP Öl 6.000 km/1 Jahr, Ölfilter 18.000 km; V-Strom 1.000/5.000/10.000/15.000 km) und stehen mit allen Verschleiß-, Druck- und Drehmomentwerten in **2.5**; Rückrufe in **2.6**.

### 2.2 Fahrwerk, Bremsen und Räder

| Baugruppe | GSX250R | Gixxer SF 250 | Gixxer 250 | V-Strom 250SX |
|---|---|---|---|---|
| Rahmen | Semi-Double-Cradle, Stahl, schwarz | Diamond, Stahl, schwarz | Diamond, Stahl, schwarz | Diamond, Stahl, schwarz |
| Gabel | Teleskopgabel (KYB laut EU-Factsheet), nicht einstellbar; Federweg **115 mm** (Handbuch), Ø 37 mm nur aus Typdaten | Teleskopgabel Ø 41 mm, nicht einstellbar; Federweg **120 mm** nur aus Drittanbieter-Test (AMCN, Q62) | Teleskopgabel Ø 41 mm, nicht einstellbar; Federweg 120 mm (AMCN, Q62) | Konventionelle Teleskopgabel, **120 mm Federweg** (Handbuch), nicht einstellbar |
| Federbein | Monofederbein, **7-stufig vorspannbar**, Federweg **125 mm** (Handbuch) | Monofederbein, **7-stufige Federvorspannung**, Federweg hinten 133 mm (Drittanbieter) | wie SF 250 | Monofederbein, **7-stufige Federvorspannung**, Federweg hinten **143 mm** (Handbuch) |
| Lenkkopf / Nachlauf | 25°35′ / 104 mm | 24°20′ / 96 mm | 24°20′ / 96 mm | 27°00′ / 97 mm |
| Bremsen vorn | Petal-Einzelscheibe **290 mm**, Nissin-2-Kolben-Sattel, ABS (Bosch) | Einzelscheibe **300 mm**, 2-Kolben-Sattel (ByBre laut Tests), Dual-ABS | wie SF 250 | Einzelscheibe **310 mm**, 2-Kolben-Sattel (ByBre laut Supermoto8, Q64), Dual-ABS |
| Bremsen hinten | Petal-Einzelscheibe **240 mm**, Nissin-1-Kolben-Sattel, ABS | Einzelscheibe **220 mm**, 1-Kolben-Sattel, Dual-ABS | wie SF 250 | Einzelscheibe **240 mm** (JP 2026; JP-Katalog 2023: 220 mm), 1-Kolben-Sattel (ByBre laut Supermoto8, Q64) |
| Räder | 17″, 10 Speichen, Guss | 17″, **10 Speichen**, Guss | 17″, **10 Speichen**, Guss | **19″ vorn / 17″ hinten**, 10 Speichen, Guss |
| Reifen | 110/80-17 57H · 140/70-17 66H (IRC RX-01F D / RX-01R, schlauchlos) | 110/70R17 54H · 150/60R17 66H (JP Dunlop GPR-300, IN/AU MRF Revz) | wie SF 250 | 100/90-19 57S · 140/70-17 66S (semi-block; Export MRF MOGRIP METEOR, JP Maxxis Maxxpro laut GoRide, Q65) |
| Reifendruck kalt | 250 kPa vorn / 250 kPa hinten (solo und zu zweit) | JP 200 / 225 kPa solo, 200 / 250 kPa zu zweit; IN 29 / 33 psi | wie SF 250 | Export/PH 150 / 200 kPa (solo und zu zweit); JP-Typdaten 175 / 225 kPa (Drittanbieter) |
| Wenderadius | 2,9 m | 2,6 m | 2,6 m | 2,9 m |

**Bremsenmarken:** GSX250R mit ABS (Bosch laut EU-Factsheet) und Nissin-Sätteln (2 Kolben vorn, 1 Kolben hinten). Gixxer und V-Strom mit Dual-Channel-ABS; die Sattelmarke ByBre ist bei beiden nur aus Drittanbieter-Quellen belegt. Die GSX250R hat auffällig **gelochte Petal-Scheiben** (290/240 mm) vorn und hinten; Gixxer (300/220 mm) und V-Strom (310/240 mm) haben runde Einzelscheiben mit ABS-Ring. Federwege: GSX 115/125 mm, Gixxer 120/133 mm (AMCN, Q62), V-Strom 120/143 mm (Handbuch; Motor Fan nennt 143,7 mm, Q63). ByBre-Sättel und 310/240 mm der V-Strom bestätigt Supermoto8 (Q64).

### 2.3 Elektronik, Anzeige und Licht

- **GSX250R:** Voll-LCD (negativ beleuchtet) mit Tacho, Drehzahlband, Ganganzeige, zwei Tageskilometern, Durchschnittsverbrauch, Ölwechsel-Intervallanzeige, Tankanzeige, Uhr und Bordspannung; Kontrollleuchten seitlich (Blinker, Neutral, Fernlicht, ABS, Warnung, RPM). **JP 2026:** LED-Scheinwerfer (oben Abblendlicht, unten Fernlicht); **EU L8 2016/17 und US 2018:** H4-Halogenlampe 12 V 60/55 W (EU-Factsheet, US-Handbuch); LED-Positionslampen seitlich vorn und LED-Rücklicht in V-Form; Blinker mit klaren Linsen und Glühlampen 12 V 10 W (US 21 W). Keine Traktionskontrolle, keine Fahrmodi, kein Bluetooth (laut JP-Katalog).
- **Gixxer SF 250 / Gixxer 250:** Digital-LCD mit Drehzahlband, Ganganzeige, Tankanzeige, Uhr und Tageskilometern. **Indien 2026** mit Bluetooth-Konsole und „Suzuki Ride Connect“ (Turn-by-Turn-Navigation, Anruf-/SMS-/WhatsApp-Hinweise, ETA, Last-Parked-Location); JP-Katalog und JP-/TW-Handbuch nennen kein Bluetooth. LED-Scheinwerfer, LED-Rücklicht und LED-Positionslicht; **Blinker mit klaren Linsen und Glühlampen 12 V 10 W** (JP-Handbuch 2022) – die frühere Angabe „LED-Blinker“ war falsch.
- **V-Strom 250SX:** Negativ-LCD mit Tacho, Drehzahlmesser, Ganganzeige, Uhr, Tankanzeige, RPM-Indikator, Ölwechselanzeige, Odometer, Trip, Durchschnitts-/Momentanverbrauch und Bordspannung; **USB-Anschluss 5 V/2 A** links neben dem Display (Handbuch/Indien; JP-Serienumfang nicht aufgeführt); **Indien 2026** zusätzlich Bluetooth-Konsole mit Suzuki Ride Connect (#VConnect). **Achteckiger LED-Scheinwerfer mit 8 LEDs in 3 Reihen** (5 für Abblendlicht, 8 für Fernlicht), LED-Positionslampen beidseitig, LED-Rücklicht in Dreiecksform, klare Blinker mit Glühlampen.
- **Gemeinsam:** Alle vier haben LED-Rücklicht und LED-Positionslicht, aber keine einstellbaren Fahrmodi; Blinker sind überall Glühlampen mit klaren Linsen. Hauptscheinwerfer: LED bei Gixxer, V-Strom und GSX JP 2026; H4-Halogen bei GSX EU L8/US 2018. Das Cockpit ist bei GSX250R und V-Strom 250SX als rechteckige/negative LCD-Einheit ausgeführt, bei Gixxer als kompaktes LCD.

### 2.4 Was die Modelle teilen – und was nicht

**Gemeinsam teilen:**

- **Gixxer SF 250, Gixxer 250 und V-Strom 250SX** teilen Motor (EJA1, 249 cm³ SOCS), Getriebe, Kupplung, Rahmenkonzept (Stahl-Diamond), 41-mm-Telegabel, 7-fach verstellbares Federbein (Federweg hinten 133 mm bei Gixxer [Drittanbieter] bzw. 143 mm bei V-Strom [Handbuch]), 17-Zoll-Hinterrad mit 140/70-17, vordere Einzelscheibe (300 mm Gixxer, 310 mm V-Strom) mit Dual-ABS, 12-l-Tank, 1,8 l Öl, 2,6–2,9 m Wenderadius und die Farbfamilien (DDG, YVB).
- **GSX250R und Gixxer** teilen sich die 17-Zoll-Philosophie, schwarze Gussräder, LED-Beleuchtung, LCD-Cockpit und den silbernen Endschalldämpfer – aber **nicht** Motor, Rahmen, Getriebe oder Verkleidung.

**Nicht gemeinsam:**

- **GSX250R** ist der einzige Zweizylinder (Parallel-Twin, flüssigkeitsgekühlt, 2 Ventile), der einzige mit 15,0-l-Tank (EU-Katalog 2020: 15,4 l), 1430 mm Radstand, 790 mm Sitzhöhe, Semi-Double-Cradle-Rahmen, Petal-Scheiben 290/240 mm (Nissin), Federwegen 115/125 mm und 181 kg. Mit 2085 mm Länge ist sie länger als die Gixxer, aber kürzer als die V-Strom.
- **Gixxer SF 250 vs. Gixxer 250:** gleiche Technik, aber SF mit Vollverkleidung, 740 mm Breite, 1035 mm Höhe, 158 kg (JP) und Clip-Ons; die nackte Gixxer mit 805 mm Breite, 154 kg (JP), breitem Lenker und sichtbarem Motor. Die SF ist 4 kg schwerer, die Indien-Werte liegen bei 161 vs. 156 kg.
- **V-Strom 250SX** ist die einzige mit 19-Zoll-Vorderrad, 205 mm Bodenfreiheit, 835 mm Sitzhöhe, 1440 mm Radstand, 880 mm Breite, 1355 mm Höhe, Schnabel, Windschild, Handschützern, Gepäckbrücke und 164 kg (JP) bzw. 167 kg (Indien/Australien/Philippinen/Indonesien). Sie ist **nicht** die ältere V-Strom 250 (DL250) mit Parallel-Twin.
- **ABS:** GSX250R mit ABS (Bosch laut EU-Factsheet) und Nissin-Sätteln; Gixxer (300/220 mm) und V-Strom (310/240 mm) mit Dual-Channel-ABS. Die Sattelmarke ByBre ist bei Gixxer/V-Strom nur aus Drittanbieter-Quellen belegt. Alle vier haben Einzelscheiben vorn und hinten, keine Doppelscheibe vorn.

### 2.5 Wartung, Service und Verschleißwerte (aus den Handbüchern)

Mit der Tiefenrecherche liegen **7 Owner’s Manuals** vor (GSX250R DE/US/JP/EN-PH, Gixxer 250/SF 250 JP 2022 und TW, V-Strom 250SX EN-PH). Die wichtigsten belegten Servicewerte:

| Wert | GSX250R | Gixxer SF 250 / Gixxer 250 | V-Strom 250SX |
|---|---|---|---|
| Wartungsraster | EU/US-Handbuch: 1.000 / 5.000 / 10.000 / 15.000 km (2 / 12 / 24 / 36 Monate), danach alle 5.000 km; PH-Handbuch: 1.000 / 4.000 / 8.000 / 12.000 / 16.000 / 20.000 km; JP: Öl nach 1.000 km, danach alle 6.000 km oder 1 Jahr, Ölfilter alle 18.000 km | JP: Öl nach 1.000 km, danach alle 6.000 km oder 1 Jahr, Ölfilter alle 18.000 km; PH-Export: 1.000 / 4.000 / … / 20.000 km; Taiwan: 1.000 / 5.000 / 10.000 / 15.000 km | Handbuch: 1.000 / 5.000 / 10.000 / 15.000 km, danach alle 5.000 km; Serviceheft im Garantieanhang nennt 1.000 / 4.000 / 8.000 / 12.000 / 16.000 / 20.000 km; Einfahrzeit 1.600 km |
| Zündkerze | NGK CPR7EA-9 oder DENSO U22EPR9, 0,8–0,9 mm; Wechsel alle 10.000 km | NGK MR8E-9, 0,8–0,9 mm; Wechsel alle 10.000 km | NGK MR8E-9, 0,8–0,9 mm; Wechsel alle 10.000 km |
| Ventilspiel kalt | Einlass 0,05–0,10 mm / Auslass 0,17–0,22 mm (chinesisches GSX250R-A-Handbuch, Q61) | Einlass 0,10–0,16 mm / Auslass 0,20–0,26 mm (Reparaturhandbuch-Angabe via Fachblog; öffentlich nicht nachprüfbar) | Plattformwert wie Gixxer (nicht separat belegt) |
| Motoröl | 10W-40, API SG–SL, JASO MA; 2.100 ml ohne Filter / 2.200 ml mit Filter / 2.400 ml Gesamt | 10W-40, API SG–SN, JASO MA/MA1/MA2; 1.180 / 1.200 / 1.800 ml | 10W-40, API SG–SN, JASO MA/MA1/MA2 |
| Kühlmittel | 1.350 ml; Wechsel alle 4 Jahre oder 20.000 km | — (ölgekühlt) | — (ölgekühlt) |
| Kette | 520er, 116 Glieder (DID 520VF oder RK 520KRO), Durchhang 20–30 mm, 14/46 | 520er, 108 Glieder (DID520VF3), 20–30 mm, 13/40 | 520er, 114 Glieder (DID520VF3 endlos), 20–30 mm, 13/40 |
| Reifendruck kalt | 250 kPa vorn / 250 kPa hinten, solo und zu zweit | JP: 200 / 225 kPa solo, 200 / 250 kPa zu zweit; Indien: 29 / 33 psi (200 / 228 kPa) | Export/PH-Handbuch: 150 / 200 kPa, solo und zu zweit; JP-Typdaten (Drittanbieter): 175 / 225 kPa |
| Batterie / Sicherungen | 12 V 8 Ah (FTX9-BS/YTX9-BS); Hauptsicherung 30 A, ABS 25 / 15 A | 12 V 6 Ah (YTX7L-BS); 10 / 15 / 20 A | 12 V 6 Ah (YTX7L-BS); 20 / 15 / 10 / 10 A + ABS 15 / 10 A |
| Anzugsmomente | Ölablass 23, Ölfilter 20, Vorderachse 65, Achsklemme 23, Bremssattel vorn 26, Hinterachse 65 N·m | Ölablass 21, Ölfilterdeckel 10, Vorderachse 65, Achsklemme 23, Bremssattel vorn 26, Hinterachse 65 N·m | wie Gixxer; zusätzlich Sensoren 10 N·m |
| Flüssigkeiten / Schläuche | Bremsflüssigkeit alle 2 Jahre; Brems- und Kraftstoffschlauch alle 4 Jahre | Bremsflüssigkeit alle 2 Jahre; Kraftstoffschlauch alle 4 Jahre; Bremsschlauch 2 Jahre (PH) bzw. 4 Jahre | Bremsflüssigkeit alle 2 Jahre; Brems- und Kraftstoffschlauch alle 4 Jahre |
| Sonstiges | Garantie PH 24 Monate oder 20.000 km | Indien: 3 Jahre optionale Garantie über Händler; Leerlauf JP 1.500/min, TW 1.300 ± 100/min | Mindestprofiltiefe 1,6 mm vorn / 2,0 mm hinten; Öl-Erinnerung 500–5.000 km einstellbar; USB 5 V / 2 A; GVWR 345 kg |

**Hinweise:** Die GSX250R-Handbücher DE, US und JP sind auswertbarer Text; das V-Strom-Handbuch ist überwiegend Scan (Auszug: `_quellen/handbuecher/VStrom250SX_Owner_Manual_Auszug.txt`). Das Serviceheft im V-Strom-Garantieanhang (1.000/4.000/…/20.000 km) und die Wartungstabelle im Handbuch (1.000/5.000/… km) nennen unterschiedliche Raster – beide sind dokumentiert. Ventilspiel der Gixxer/des V-Strom und die Gixxer-Federwege stammen aus Drittanbieter-Quellen; das GSX250R-Ventilspiel aus dem offiziellen chinesischen GSX250R-A-Handbuch.

### 2.6 Rückrufe und Servicekampagnen (Stand 27.12.2026)

Recherchiert wurden 11 Rückruf-/Servicekampagnen-Seiten (Suzuki Japan, Suzuki Taiwan, EU Safety Gate/RAPEX) sowie weitere US-/Kanada-/Australien-/Malaysia-Quellen (nur als URL, siehe Quellenverzeichnis Q44–Q60).

| Modell | Markt / Datum | Fehlerbild / Maßnahme | Umfang | Quelle |
|---|---|---|---|---:|
| GSX250R | JP 15.03.2018 | Rechter Lenkerschalter/Starterschalter (Wasser kann Start auslösen) | 2.876 (mit V-Strom 250 1.162) | Q44 |
| GSX250R | JP 21.08.2018 | ECM/O2-Sensor-Fehldiagnose (falsche Warnleuchte) | 2.975 | Q45 |
| GSX250R | JP 06.06.2019 | Hinterer Bremslichtschalter (Korrosion) | 4.337 | Q46 |
| GSX250R | EU 23.04.2021 (RAPEX A12/00531/21) | Falsche Scheinwerferbirne kann durch Vibration brechen (Produktion 06.02.2017–27.02.2018); JP 04.03.2021 | EU-Meldung; JP 3.548 (CAA/MLIT) | Q54 |
| GSX250R | US 2019 (2A90 / NHTSA 19V418000), Kanada 2019271 | Hinterer Bremslichtschalter | US 2.640 | Q55, Q58 |
| GSX250R | US 2018 (2A82), US 2020/21 (20V612000), AU 2019 (REC-001246), US 2A85 (ECM) | Starterschalter / Scheinwerferbirne (2.100) / Bremslichtschalter / ECM | US-Kundenbriefe, Australien-Website nicht erreichbar | Q56, Q57, Q59 |
| GSX250R | JP 17.07.2025 | Tankeinfüllstutzen (Delle in der Dichtfläche, Tankdeckel-Dichtung) | 107 (mit V-Strom 250 313) | Q49 |
| Gixxer 250 / SF 250 | JP 06.01.2021 | Canister-Breatherschlauch nicht angeschlossen | 1.444 | Q47 |
| Gixxer 250 / SF 250 | JP 31.07.2025 | Falscher hinterer Bremssattel (Bremswirkung kann ausfallen) | 6 | Q50 |
| Gixxer 250 / SF 250 | TW 04.10.2022 / 15.09.2023 / 10.09.2025 | Auspuff-Endrohrwinkel (509) / Nockenwelle (158) / hinterer Bremssattelhalter (1.644) | 2.311 gesamt | Q51–Q53 |
| Gixxer 250 / SF 250 | MY 17.09.2025 | Hinterer Bremssattel prüfen/tauschen | 2.538 | Q60 |
| Gixxer 250 / SF 250 / V-Strom SX | IN Februar 2024 | Nockenwelle (Auslassnocken-Abnutzung) | Medienberichte, keine offizielle Notice lokal | — |
| V-Strom 250SX | JP 29.05.2025 | Tacho/Display kann durch Wasser beschlagen | 5.869 | Q48 |
| V-Strom 250 (DL250, Parallel-Twin) | JP 15.03.2018 / 17.07.2025 | Starterschalter (1.162) / Tankeinfüllstutzen (313) | **nicht 250SX** | Q44, Q49 |

**Einordnung:** Die GSX250R-Rückrufe 2018/2019 betreffen die frühe L8-Serie (Produktion 2017–2019) und den Bremslichtschalter; 2025 kam der Tankeinfüllstutzen hinzu. Die Gixxer-250-Familie ist mehrfach in Japan, Taiwan und Malaysia betroffen (Canister, Nockenwelle, Bremssattel). Für 3D-Modelle sind diese Kampagnen nur insoweit relevant, als sie auf geänderte Bauteile hinweisen (z. B. hinterer Bremssattel/Bremssattelhalter, Tankeinfüllstutzen); die meisten Fahrzeuge wurden im Rahmen der Kampagnen umgerüstet.

---

<a id="s3"></a>
## 3. Modellvergleich

### 3.1 Technische Gesamtübersicht (Japan 2026, Abweichungen markiert)

| Merkmal | GSX250R | Gixxer SF 250 | Gixxer 250 | V-Strom 250SX |
|---|---:|---:|---:|---:|
| Japan-Code | 8BK-DN12B | 8BK-ED22Y | 8BK-ED22Y (Baureihe) | 8BK-EL11L |
| Motor | 2 Zyl., 4-Takt, flüssigkeitsgekühlt, SOHC 2V | 1 Zyl., 4-Takt, ölgekühlt (SOCS), SOHC 4V | wie SF 250 | wie SF 250 |
| Hubraum | 248 cm³ | 249 cm³ | 249 cm³ | 249 cm³ |
| Bohrung × Hub | 53,5 × 55,2 mm | 76,0 × 54,9 mm | 76,0 × 54,9 mm | 76,0 × 54,9 mm |
| Verdichtung | 11,5 : 1 (EU-Factsheet L8: 11,0 : 1 – vermutlich Druckfehler) | 10,7 : 1 | 10,7 : 1 | 10,7 : 1 |
| Leistung JP 2026 | 18 kW (24 PS) @ 8.000 | 19 kW (26 PS) @ 9.300 | 19 kW (26 PS) @ 9.300 | 19 kW (26 PS) @ 9.300 |
| Drehmoment JP 2026 | 22 Nm @ 6.500 | 22 Nm @ 7.300 | 22 Nm @ 7.300 | 22 Nm @ 7.300 |
| Abweichung EU/Indien | EU L8: 18,4 kW (25 PS) / 23,4 Nm | Indien E20: 26,5 PS / 22,2 Nm; FFV: 27,9 PS / 22,5 Nm | Indien E20: 26,5 PS / 22,2 Nm | Indien/AU: 26,5 PS / 22,2 Nm; PH 22,6 Nm |
| Getriebe / Antrieb | 6-Gang, Kette, Primär 3,238, Sekundär 3,285 | 6-Gang, Kette, Primär 3,086, Sekundär 3,076 | wie SF 250 | wie SF 250 |
| Gewicht fahrfertig | 181 kg | 158 kg (JP) · 161 kg (IN/MY/PH) · 163 kg (FFV) · 159 kg (TW) | 154 kg (JP) · 156 kg (IN/MY) · 155 kg (TW) | 164 kg (JP) · 167 kg (IN/AU/PH/ID) |
| L × B × H | 2085 × 740 × 1110 mm | 2010 × 740 × 1035 mm | 2010 × 805 × 1035 mm | 2180 × 880 × 1355 mm |
| Radstand | 1430 mm | 1345 mm | 1345 mm (JP) · 1340 mm (IN) | 1440 mm |
| Sitzhöhe | 790 mm | 800 mm | 800 mm | 835 mm |
| Bodenfreiheit | 160 mm | 165 mm | 165 mm | 205 mm |
| Lenkkopf / Nachlauf | 25°35′ / 104 mm | 24°20′ / 96 mm | 24°20′ / 96 mm | 27°00′ / 97 mm |
| Tank / Öl | 15,0 l (EU-Factsheet 15,0 l; Katalog 2020 15,4 l) / 2,4 l | 12,0 l / 1,8 l | 12,0 l / 1,8 l | 12,0 l / 1,8 l |
| Reifen vorn / hinten | 110/80-17 57H · 140/70-17 66H (IRC) | 110/70R17 54H · 150/60R17 66H (JP Dunlop, IN/AU MRF) | wie SF 250 | 100/90-19 57S · 140/70-17 66S (Export MRF, JP Maxxis*) |
| Federweg vorn / hinten | 115 / 125 mm (Handbuch) | 120 / 133 mm* | 120 / 133 mm* | 120 / 143 mm (Handbuch) |
| Reifendruck kalt | 250 / 250 kPa (solo und zu zweit) | JP 200/225 kPa solo, 200/250 kPa zu zweit; IN 29/33 psi | wie SF 250 | Export 150/200 kPa (solo und zu zweit); JP 175/225 kPa* |
| Bremsen vorn / hinten | Petal-Einzelscheiben 290 / 240 mm (Nissin), ABS (Bosch) | 300 mm / 220 mm (ByBre*), Dual-ABS | 300 mm / 220 mm (ByBre*), Dual-ABS | 310 mm / 240 mm (ByBre*; Katalog 2023: 220 mm), Dual-ABS |
| Verbrauch JP | 41,0 / 32,8 km/l (60 km/h / WMTC 2-2) | 44,5 / 34,5 km/l (60 km/h / WMTC 3-1) | wie SF 250 | wie SF 250 |

**Lesehilfe:** Für ein 2026er-3D-Modell gelten die JP-Werte (Leitquelle). Die Indien-Werte sind die dort aktuell verkauften 2026er-Fahrzeuge (E20/FFV, Bluetooth, 167 kg V-Strom). Die EU-L8-Werte der GSX250R sind historisch (2016/17) und weichen bei Leistung, Scheinwerfer, Tank und Verbrauch ab; die Verdichtung 11,5 : 1 gilt auch für die EU-L8 (das Factsheet nennt abweichend 11,0 : 1). **\* = Drittanbieter-Angabe** (nicht werksseitig bestätigt): Gixxer-Federwege (AMCN, Q62), ByBre-Sättel (Q64), Felgenbreiten, V-Strom-Reifen Maxxis (Q65) und JP-Reifendruck (im Web nicht bestätigt).

### 3.2 Preise (Stand 27.12.2026)

| Modell | Japan 2026 (MOP inkl. 10 % MwSt.) | Weitere belegte Preise | Einordnung |
|---|---:|---|---|
| GSX250R | **635.800 ¥** (QHV, QHW, YAY) · **647.900 ¥** (BKJ) | UK 2017: **£4.299** (schwarz) / **£4.399** (MotoGP-Lackierung) | Kein EU-Preis 2026 (nicht mehr im Angebot). |
| Gixxer SF 250 | **525.800 ¥** | Indien: **1.89.768 ₹** (15.01.2026, ex-showroom Delhi); FFV ab **2.16.500 ₹** (Januar 2025); Produktseite: Spanne ca. 1.84.516–1.99.536 ₹; Australien MY26: **6.490 AUD ride away** | JP-Preis inkl. MwSt.; Indien-Preis laut Suzuki-India-Pressemitteilung. |
| Gixxer 250 | **492.800 ¥** | Indien: **1.81.517 ₹** (15.01.2026, ex-showroom Delhi); Neuseeland GSX250RL: **4.999 NZD + ORC** | 33.000 ¥ günstiger als die SF 250. |
| V-Strom 250SX | **599.500 ¥** (2026 unverändert; Start 2023: 569.800 ¥) | Australien MY26: **6.990 AUD ride away** (MY25 6.790 AUD mit Topbox); Neuseeland **6.999 NZD + ORC**; Indonesien **Rp61.950.000**; Philippinen **₱229.900**; Malaysia **RM17.800** (Drittanbieter); Indien: FAQ-Hinweis **₹2,02,619** ex-showroom Delhi (unverbindlich) | Kein EU-Preis 2026. |

Hinweis: Japanische MOP enthalten 10 % Steuer; die Preise sind nicht direkt mit deutschen Endpreisen vergleichbar. Indien-Preise: Die Suzuki-India-Pressemitteilung vom 15.01.2026 (ex-showroom Delhi) nennt SF 250 1.89.768 ₹ und Gixxer 250 1.81.517 ₹; die Produktseite zeigt eine Spanne von ca. 1.84.516–1.99.536 ₹; die FFV-Variante kostet ab 2.16.500 ₹ (Januar 2025). Malaysia RM17.800 ist eine Drittanbieter-Angabe. Die frühere JS-Anzeige (7,55,622 ₹) war unbrauchbar und wird nicht verwendet.

### 3.3 Farbmatrix 2026 (plus Historien/Sondermodelle)

| Modell | Farbe (offizieller Name) | Code | Hex (Näherung) | Kurzbeschreibung | Wo belegt / Bilder |
|---|---|---|---|---|---|
| GSX250R | Triton Blue Metallic No.2 | **QHV** | `#1663B0` | Blau, große weiße SUZUKI/GSX-Dekore, gelbgrüne Akzente, blau-rote Felgenringe | JP 2026, UK 2017, 2016 EICMA (Dekor abweichend); 12 Bilder |
| GSX250R | Pearl Glacier White No.2 | **QHW** | `#ECECEC` | Perlweiß, blaue Unterverkleidung, blau-rote Dekore, blaue Felgenringe | JP 2026; **Collage Bild 1**; 3 Bilder |
| GSX250R | Diamond Red Metallic / Pearl Nebular Black | **BKJ** | `#A51C22` | Diamantrot mit perlschwarzer Unterverkleidung | JP 2026 (Aufpreis 12.100 ¥); 1 Bild |
| GSX250R | Pearl Nebular Black | **YAY** | `#17191C` | Schwarz, blaue GSX/SUZUKI-Dekore, blaue Felgenringe | JP 2026, UK 2017; 12 Bilder |
| Gixxer SF 250 | Triton Blue Metallic / Pearl Glacier White | **AGQ** | `#1B62AE` | Blau/weiße Vollverkleidung, blaue GIXXER-Dekore, gelbgrüne Felgenringe | JP 2026; **Collage Bild 3**; 8 Bilder |
| Gixxer SF 250 | Pearl Glacier White / Mat Platinum Silver Metallic No.2 | **DDG** | `#E9E6DD` | Weiß mit goldgelbem GIXXER-Schriftzug und grau-silbernen Dekoren | JP 2026; **Collage Bild 2 („GSK250R“)**; 8 Bilder |
| Gixxer SF 250 | Glass Sparkle Black | **YVB** | `#17191C` | Schwarz mit roten GIXXER-/SUZUKI-Dekoren | JP 2026; 2 Bilder |
| Gixxer SF 250 | MotoGP-Edition 2023 (Malaysia) | historisch | `#1D5FB5` | Blau/weiße MotoGP-/Ecstar-Lackierung, goldene Felgen | Malaysia 2023; **nicht 2026er-Serie**; 5 Bilder |
| Gixxer 250 | Glass Sparkle Black / Triton Blue Metallic | **KEL** | `#1764B2` | Blaue Tank-/Heck-/Fenderpartie, schwarze Seitenteile, gelbgrüne Felgenringe | JP 2026; **Collage Bild 4**; 17 Bilder |
| Gixxer 250 | Pearl Glacier White / Mat Platinum Silver Metallic No.2 | **DDG** | `#E9E6DD` | Weiß mit goldgelbem GIXXER-Schriftzug | JP 2026; 2 Bilder |
| Gixxer 250 | Glass Sparkle Black | **YVB** | `#17191C` | Schwarz mit roten GIXXER-Dekoren | JP 2026; 2 Bilder |
| V-Strom 250SX | Champion Yellow No.2 / Glass Sparkle Black | **BT1** (IN: YU1 + YVB) | `#E8C40E` | Gelb mit schwarzen Kontrastflächen, schwarzen V-STROM-Dekoren | JP 2026; **Collage Bild 5**; 24 Bilder |
| V-Strom 250SX | Pearl Fresh Blue / Glass Sparkle Black | **DB5** (IN: QY1 + YVB) | `#1B4F9C` | Blau mit schwarzen Kontrastflächen, weißen V-STROM-Dekoren | JP 2026, Indien 2026; 11 Bilder |
| V-Strom 250SX | Glass Sparkle Black | **YVB** | `#17191C` | Schwarz mit roten V-STROM-Dekoren | JP 2026; 1 Bild |
| V-Strom 250SX | Pearl Glacier White / Metallic Matte Stellar Blue | IN: YWW + YUA / Website CN1; AU LAMS | `#EDEDED` | Weiß mit blau-schwarzen Dekoren | Indien/Australien/Indonesien, nicht JP 2026; 2 Bilder (2022er Historie) |

**Weitere Marktfarben (nicht als eigene Farbfelder im Manifest, weil keine oder unklare Bildzuordnung):**

- **GSX250R Global 2026:** sechs Farben (YAY, BKJ, BHM Pearl Glacier White/Pearl Nebular Black, BFE Pearl Glacier White/Metallic Triton Blue, QHV, QHW); JP 2026 führt QHV, QHW, BKJ, YAY. UK 2017 zusätzlich MotoGP-Lackierung (£4.399).
- **Gixxer SF 250 Indien 2026:** Metallic Triton Blue / Pearl Glacier White, Pearl Glacier White / Metallic Mat Platinum Silver No.2 (neu), Glass Sparkle Black (neu); ab 07.09.2026 Glass Sparkle Black / Metallic Oort Gray; Website-Felder YSF/YWW, YVB/YHG, YVB.
- **Gixxer 250 Indien 2026:** Metallic Triton Blue/Schwarz, Glass Sparkle Black, Glass Sparkle Black/Metallic Oort Gray (ab 07.09.2026); Website-FAQ nennt bis zu sechs Farben inkl. Weiß/Platinum Silver und Mattblack-Varianten.
- **V-Strom 250SX Indien 2026:** Broschüre nennt YU1 + YVB (gelb), QY1 + YVB (blau), YWW + YUA (weiß) und YVB (schwarz); Website zusätzlich CN1 (weiß) und AR4 (Glass Sparkle Black/Metallic Matte Fibroin Gray). Indonesien 2026: vier Farben (BT1, DB5, YVB, YWW). Australien: MY26 in BT1, MY25 u. a. weiß (LAMS).
- **Gixxer Malaysia 2023:** MotoGP-Edition (SF 250, goldene Felgen) sowie Grau/Weiß/Blau (Gixxer 250); die blaue Gixxer 250 Malaysia hat andere Dekore als das JP-2026er-KEL.

### 3.4 Charakter und 3D-Relevanz

| Modell | Charakter | Erkennungsmerkmale für 3D | Schwierigkeitsgrad |
|---|---|---|---|
| **GSX250R** | Vollverkleideter Sporttourer mit Parallel-Twin, 15-l-Tank, bequemer Sitzposition; in Europa als 25-PS-A2-Modell bekannt | Zwei Auspuffkrümmer vor dem Motor (2-in-1), großer silberner Endtopf, breite Verkleidung mit Lufteinlässen, Petal-Scheiben, 10-Speichen-Räder, geteilte Sitzbank | Mittel–hoch: viele Verkleidungsteile, großer Motor, Petal-Scheiben |
| **Gixxer SF 250** | Kompakter, leichter Einzylinder-Sportler (Vollverkleidung) mit Ölkühlung und Doppelauspuff | Einzylinder mit Kühlrippen/Ölkühler, kurzer Endtopf mit zwei runden Öffnungen, 41-mm-Gabel, 150er-Hinterreifen, breite LED-Front | Mittel: Verkleidung und Einzylinder-Motor gut sichtbar |
| **Gixxer 250** | Nackter Streetfighter auf gleicher Plattform; 805 mm breit, 4 kg leichter als SF | Freistehender Motor mit Ölkühler, dreigeteilter LED-Scheinwerfer, breiter Lenker, 150er-Hinterreifen | Mittel: Motor, Rahmen und Anbauteile im Fokus |
| **V-Strom 250SX** | Leichter Adventure-Crossover mit 19″-Vorderrad, Schnabel, Windschild und Gepäckbrücke | Große 19″-Vorderrad-Kontur, Schnabel, achteckiger LED-Scheinwerfer mit 8 LEDs, Doppel-Endkappe schwarz, Handschützer, Gepäckbrücke | Mittel–hoch: 19″-Rad, Verkleidungsschnabel, viele Detailteile (15 Action-, 13 Detailbilder) |

---

<a id="s4"></a>
## 4. Einzelmodelle

### 4.1 Suzuki GSX250R

**Positionierung.** Vollverkleideter 250er-Sporttourer mit 248-cm³-Parallel-Twin (SOHC, 2 Ventile), 10-Speichen-Gussrädern, Einzelscheibenbremsen mit ABS (290/240 mm, Petal), 115/125 mm Federweg, 15-l-Tank und 181 kg. In Japan 2026 weiter im Programm, hergestellt bei Changzhou Haojue Suzuki (China); 2026 neu mit LED-Scheinwerfer und der Zweifarbe BKJ. In Europa war der GSX250R 2017–2020 als A2-taugliches 25-PS-Modell mit H4-Halogen im Angebot; die EU-Daten weichen leicht von den japanischen 2026er-Werten ab.

**Technik (JP 2026, 8BK-DN12B).** Motorcode J517, 248 cm³, 53,5 × 55,2 mm, Verdichtung 11,5 : 1, Einspritzung, 18 kW (24 PS) @ 8.000/min, 22 Nm @ 6.500/min, 6-Gang (2,416/1,529/1,181/1,043/0,909/0,807), Primär 3,238 (68/21), Sekundär 3,285 (46/14), Ölbad-Mehrscheibenkupplung, Elektrostarter, Volltransistorzündung, Flüssigkeitskühlung. Verbrauch 41,0 km/l (60 km/h, 2 Personen) und 32,8 km/l WMTC 2-2. Maße 2085 × 740 × 1110 mm, Radstand 1430 mm, Sitzhöhe 790 mm, Bodenfreiheit 160 mm, Lenkkopf 25°35′, Nachlauf 104 mm, Wenderadius 2,9 m, Tank 15,0 l, Öl 2,4 l, Gewicht 181 kg. Reifen 110/80-17 57H vorn und 140/70-17 66H hinten (IRC RX-01F D / RX-01R, schlauchlos), 10-Speichen-Gussräder 17″. Federwege 115 mm vorn (Teleskopgabel, KYB laut EU-Factsheet) und 125 mm hinten (Monofederbein, 7-stufig vorspannbar). Scheiben vorn Ø 290 mm mit Nissin-2-Kolben-Sattel, hinten Ø 240 mm mit Nissin-1-Kolben-Sattel (Haojue-Spezifikation, Suzuki US 2021), ABS (Bosch laut EU-Factsheet).

**EU-Factsheet L8 (2016/17) – Abweichungen.** 18,4 kW (25 PS) @ 8.000, 23,4 Nm @ 6.500, Tank 15,0 l, Verbrauch 3,1 l/100 km WMTC, 71 g CO₂/km, Reichweite ca. 480 km, ABS von Bosch, KYB-Teleskopgabel, H4-Halogenscheinwerfer 12 V 60/55 W. UK-Preis 2017 £4.299 (schwarz) bzw. £4.399 (MotoGP-Lackierung). 2020 letztmals im EU-Gesamtkatalog; 2026 kein EU-Angebot. **Verdichtungs-Widerspruch:** Das Factsheet druckt 11,0 : 1; JP 2026, Global 2026, Haojue und das EU-Handbuch L8 ab 2018 nennen 11,5 : 1 – vermutlich ein Druckfehler im Factsheet, wird aber dokumentiert (6.1). **Tank-Widerspruch:** Factsheet 15,0 l, EU-Gesamtkatalog 2020 (GSX250RA/ZA) 15,4 l.

**Farben 2026 (JP).** QHV Triton Blue Metallic No.2; QHW Pearl Glacier White No.2 (Collage Bild 1); BKJ Diamond Red Metallic / Pearl Nebular Black (neu 2026, 647.900 ¥); YAY Pearl Nebular Black. Global Salon 2026 führt sechs Farben derselben Familien (YAY, BKJ, BHM Pearl Glacier White/Pearl Nebular Black, BFE Pearl Glacier White/Metallic Triton Blue, QHV, QHW); Japan 2026 nur die vier genannten. Die Global-Salon-Codes 2024 (4CX, CYX, BJ9) unterscheiden sich, die Farbfamilien sind gleich.

**Farbhistorie.** 2017 UK: QHV, QHW, YAY plus MotoGP-Lackierung. JP 2017: drei Farben ohne Codes; QHV kam im Oktober 2018 hinzu. Die 2016er-EICMA-Pressefotos in QHV zeigen ein **abweichendes Dekor** (großes weißes „GSX“ auf der Seitenverkleidung, dünner weißer Strich). Die 2017er-Serienfotos und alle 2026er-Motive tragen das große weiße SUZUKI/Dekor mit gelbgrünen Akzenten. Für 3D das Serien-2017/2026-Dekor verwenden.

**Service und Wartung.** EU/US-Handbuch L8: 1.000 / 5.000 / 10.000 / 15.000 km (2/12/24/36 Monate), danach im 5.000-km-Raster; PH-Handbuch (GSX250RL/RLX): 1.000 / 4.000 / 8.000 / 12.000 / 16.000 / 20.000 km; JP: Öl nach 1.000 km, danach alle 6.000 km oder 1 Jahr, Ölfilter alle 18.000 km. Zündkerze NGK CPR7EA-9 oder DENSO U22EPR9 (0,8–0,9 mm, Wechsel 10.000 km); Öl 10W-40 API SG–SL JASO MA, 2.100/2.200/2.400 ml; Kühlmittel 1.350 ml alle 4 Jahre/20.000 km; Kette 520er, 116 Glieder (DID 520VF/RK 520KRO), Durchhang 20–30 mm; Batterie 12 V 8 Ah (FTX9-BS/YTX9-BS), Hauptsicherung 30 A, ABS 25/15 A; Reifendruck 250/250 kPa solo und zu zweit. Drehmomente: Ölablass 23, Ölfilter 20, Vorderachse 65, Achsklemme 23, Bremssattel vorn 26, Hinterachse 65 N·m. Ventilspiel kalt Einlass 0,05–0,10 mm / Auslass 0,17–0,22 mm (chinesisches GSX250R-A-Handbuch, Q61). Bremsflüssigkeit alle 2 Jahre, Brems- und Kraftstoffschlauch alle 4 Jahre. Garantie PH 24 Monate/20.000 km.

**Rückrufe.** JP 2018 Starterschalter (2.876), JP 2018 ECM/O2-Diagnose (2.975), JP 2019 hinterer Bremslichtschalter (4.337), EU-RAPEX 2021 Scheinwerferbirne (Produktion 06.02.2017–27.02.2018; JP 04.03.2021 3.548), US/Kanada 2019 Bremslichtschalter (US 2.640), US 2018/2020/2021 Starterschalter/Scheinwerferbirne/ECM-Kampagnen, JP 17.07.2025 Tankeinfüllstutzen (107). Details in 2.6.

**Ausstattung.** Voll-LCD (Tacho, Drehzahlband, Ganganzeige, zwei Tageskilometer, Durchschnittsverbrauch, Ölwechselanzeige, Tankanzeige, Uhr, Bordspannung), JP 2026 LED-Scheinwerfer (oben Abblend-, unten Fernlicht), LED-Positionslampen, LED-Rücklicht in V-Form, klare Blinker mit Glühlampen 12 V 10 W (US 21 W), Clip-On-Lenker, geteilte Sitzbank, Soziusgriff, Petal-Scheiben 290/240 mm mit Nissin-Sätteln und ABS, 10-Speichen-Räder, KYB-Teleskopgabel, Zweiarmschwinge, 2-in-1-Auspuff mit silbernem Endschalldämpfer rechts. GVWR 365 kg.

**3D-Merkmale.**

- Silhouette: vollverkleideter Sporttourer mit hochgezogenem, spitzem Heck, tiefem Tank und breiter Frontmaske; kurzes klares Windschild.
- Front: zentraler Scheinwerfer – JP 2026 LED (oben Abblend-, unten Fernlicht), EU L8 2016/17 und US 2018 H4-Halogen; schmale LED-Positionslampen seitlich, klare Blinker an der Verkleidungskante, Spiegel auf der oberen Verkleidung.
- Verkleidung: zweiteilige Seitenverkleidung mit großen schwarzen Lufteinlässen, schwarze Unterverkleidung (Motor unten sichtbar), große Kühleröffnung; Tank mit großer Mittelfläche und Knieeinschnitten.
- Antrieb: quer eingebauter Parallel-Twin, SOHC-Zylinderkopf mit 2 Ventilen; 2-in-1-Auspuff – Krümmer vor dem Motor, langer silberner Endschalldämpfer rechts unten mit schwarzer Endkappe und Hitzeschild.
- Fahrwerk: schwarzer Stahl-Semi-Double-Cradle-Rahmen, Teleskopgabel (115 mm Federweg), Zweiarmschwinge (125 mm, Federbein 7-fach vorspannbar), kein USD.
- Räder/Bremsen: schwarze 10-Speichen-Gussräder (17×3.00 / 17×4.00, Drittanbieter), 110/80-17 vorn, 140/70-17 hinten; gelochte Petal-Scheiben Ø 290 mm vorn und Ø 240 mm hinten, Nissin-Sättel (2 Kolben vorn, 1 Kolben hinten), ABS-Ringe, vorderer Bremssattel links (Fotos).
- Cockpit: rechteckiges LCD mit Drehzahlband oben, großer Ganganzeige rechts, Tankanzeige; Kontrollleuchten seitlich; Clip-Ons mit schwarzen Griffen, kurze schwarze Spiegel.
- Heck: geteilte Sitzbank (Fahrer flach, Sozius höher), Soziusgriff, Kennzeichenträger mit klaren Blinkern, V-förmiges LED-Rücklicht; kein zentrales Schutzblech.
- Farbdetails: QHV blau mit großem SUZUKI-Schriftzug und gelbgrünen Streifen; QHW weiß mit blauer Unterverkleidung; BKJ rot/schwarz; YAY schwarz mit blauen Dekoren. 2016er-EICMA-QHV nicht mit 2017/2026er-QHV verwechseln.

**Bildgrundlage (33):** 5 Studio 2026 (QHV, QHW, BKJ, YAY), 4 Szene, 3 Action, 5 Detail, 16 Presse/EU-Historie (2016/2017/2020). Der QHW-Freisteller ist nur 540 px breit; hochauflösende Referenzen liegen in QHV (2017/2020) und YAY (2016/2017) vor.

**Quellen/Unsicherheiten.** JP-Seite/Katalog 2026 (Q1, Q5), Global 2026/2024 (Q37, Q19), Haojue (Q38), US 2021 (Q39), JP-Pressemitteilung 2017 (Q8), UK-Pressemitteilungen 2016/2017 (Q15, Q16), EU-Factsheet L8 (Q17), EU-Katalog 2020 (Q18), Handbücher DE/US/JP/EN-PH (Q31, Q32, Q33, Q27), China-Handbuch GSX250R-A (Q61, Drittanbieter-Host), Rückrufe Q44–Q46, Q49, Q54–Q59. Nicht werksseitig belegt: Standrohr-Ø 37 mm und Felgenbreiten 17×3.00/4.00 (Drittanbieter, nicht öffentlich nachprüfbar). Nicht veröffentlicht: Rahmen-/Schwingengeometrie, Gabelversatz, Federraten/Dämpferkennlinien, Sitzbankmaße. Hexwerte sind Näherungen.

### 4.2 Suzuki Gixxer SF 250

**Positionierung.** Vollverkleideter 250er-Sportler auf Basis des ölgekühlten 249-cm³-Einzylinders (SOCS, SOHC 4 Ventile), der mit Gixxer 250 und V-Strom 250SX verwandt ist. In Japan 2026 als Import aus Indien mit 158 kg; in Indien 2026 mit E20-Abstimmung (26,5 PS) und zusätzlicher FFV-Variante für E85 (27,9 PS). Die SF 250 ist die vollverkleidete Schwestermaschine der nackten Gixxer 250 und teilt Motor, Rahmen und Fahrwerk mit ihr.

**Technik (JP 2026, 8BK-ED22Y).** Motor EJA1, 1 Zylinder, 4-Takt, ölgekühlt (SOCS), SOHC, 4 Ventile, 249 cm³, 76,0 × 54,9 mm, Verdichtung 10,7 : 1, Einspritzung SEP, 19 kW (26 PS) @ 9.300/min, 22 Nm @ 7.300/min, 6-Gang (2,500/1,687/1,315/1,111/0,954/0,826), Primär 3,086 (71/23), Sekundär 3,076 (40/13), Ölbad-Mehrscheibenkupplung, Elektrostarter. Verbrauch 44,5 km/l (60 km/h, 2 Personen) und 34,5 km/l WMTC 3-1. Maße 2010 × 740 × 1035 mm, Radstand 1345 mm, Sitzhöhe 800 mm, Bodenfreiheit 165 mm, Lenkkopf 24°20′, Nachlauf 96 mm, Wenderadius 2,6 m, Tank 12,0 l, Öl 1,8 l, Gewicht 158 kg (JP). Reifen 110/70R17 54H vorn, 150/60R17 66H hinten (Indien 54S/66S; JP Dunlop GPR-300F Z / GPR-300 Z, Indien/AU MRF Revz), 10-Speichen-Gussräder (17×3.00/4.00, Drittanbieter); 41-mm-Telegabel, Federweg 120 mm vorn / 133 mm hinten (AMCN, Q62), 7-stufig verstellbares Federbein; Scheiben 300 mm vorn (2-Kolben-Sattel) und 220 mm hinten (1-Kolben-Sattel; ByBre laut Tests), Dual-Channel-ABS; Doppelauspuff.

**Marktabweichungen.** Indien E20: 26,5 PS @ 9.300, 22,2 Nm @ 7.300, 161 kg; Indien FFV: 27,2 PS (E20) / 27,9 PS (E85) @ 9.300, 22,5 Nm @ 7.500, 163 kg; Malaysia/Philippinen 161 kg; Taiwan 159 kg (Leerlauf 1.300 ± 100/min, JP 1.500/min). Indien 2026 mit Bluetooth/Suzuki Ride Connect; JP/TW ohne.

**Farben 2026 (JP).** AGQ Triton Blue Metallic / Pearl Glacier White (Collage Bild 3); DDG Pearl Glacier White / Mat Platinum Silver Metallic No.2 (Collage Bild 2, „GSK250R“); YVB Glass Sparkle Black. Indien 2026: Metallic Triton Blue / Pearl Glacier White, Pearl Glacier White / Metallic Mat Platinum Silver No.2 (neu), Glass Sparkle Black (neu); ab 07.09.2026 zusätzlich Glass Sparkle Black / Metallic Oort Gray; Website-Felder YSF/YWW, YVB/YHG, YVB. Historisch: MotoGP-Edition 2023 (Malaysia, goldene Felgen; nicht 2026er-Palette).

**Service und Wartung.** JP-Handbuch: Ölwechsel nach 1.000 km/1 Monat, danach alle 6.000 km oder 1 Jahr; Ölfilter nach 1.000 km, danach alle 18.000 km. PH-Export: 1.000 / 4.000 / 8.000 / 12.000 / 16.000 / 20.000 km (1/4/8/12/16/24 Monate); Taiwan: 1.000 / 5.000 / 10.000 / 15.000 km. Zündkerze NGK MR8E-9 (0,8–0,9 mm, alle 10.000 km); Öl 10W-40 API SG–SN JASO MA/MA1/MA2, 1.180/1.200/1.800 ml; Kette 520er, 108 Glieder (DID520VF3), Durchhang 20–30 mm, 13/40; Batterie 12 V 6 Ah (YTX7L-BS), Sicherungen 10/15/20 A; Reifendruck JP 200/225 kPa solo, 200/250 kPa zu zweit, Indien 29/33 psi; Drehmomente 21/10/65/23/26/65 N·m. Kraftstoffschlauch alle 4 Jahre, Bremsflüssigkeit alle 2 Jahre, Bremsschlauch 2 Jahre (PH). Ventilspiel kalt 0,10–0,16 mm Einlass / 0,20–0,26 mm Auslass (Reparaturhandbuch via Fachblog; im Owner’s Manual nur „prüfen“). Indien: 3 Jahre optionale Garantie über Händler.

**Rückrufe.** JP 06.01.2021 Canister-Breatherschlauch (1.444), JP 31.07.2025 hinterer Bremssattel (6), Taiwan 2022/2023/2025 (Auspuff-Endrohr 509, Nockenwelle 158, Bremssattelhalter 1.644), Malaysia 17.09.2025 hinterer Bremssattel (2.538), Indien Februar 2024 Nockenwelle (Medien). Details in 2.6.

**Ausstattung.** 249-cm³-SOCS-Ölkühlmotor, Wide-LED-Scheinwerfer, LED-Rücklicht, klare Blinker mit Glühlampen 12 V 10 W (keine LED-Blinker), Digital-LCD (Indien 2026 mit Bluetooth/Suzuki Ride Connect), 41-mm-Telegabel, 7-fach verstellbares Federbein, 300/220-mm-Scheiben mit Dual-Channel-ABS, 110/70-17 und 150/60-17, Twin-Muffler mit Doppelauslass, Clip-On-Lenker, geteilte Sitzbank, Soziusgriff, 12-l-Tank, 800 mm Sitzhöhe.

**3D-Merkmale.**

- Silhouette: kompakter Vollverkleidungs-Sportler mit niedriger, breiter Front und hohem, schlankem Heck; deutlich schmaler als die GSX250R, Einzylinder-Motor unten teilweise sichtbar, Zweiarmschwinge.
- Front: breite, flach liegende LED-Scheinwerfereinheit in der Verkleidungsspitze, darüber Windschild; Spiegel an der Verkleidung, Blinker mit klaren Linsen an der Verkleidung (Fotos).
- Verkleidung: große Seitenverkleidung mit eckigem Lufteinlass und „GIXXER“-Schriftzug, Übergang in schwarze Unterverkleidung; Tank mit steiler Vorderkante, Sitzbank zweistufig.
- Antrieb: ölgekühlter Einzylinder (Kühlrippen, Öljacke, separater Ölkühler vor dem Motor), 2-in-1-Auspuff mit kurzem silbernem Endschalldämpfer rechts und zwei runden Endrohren.
- Fahrwerk: schwarzer Diamond-Rahmen aus Stahl, konventionelle 41-mm-Telegabel (120 mm Federweg, Drittanbieter), Zweiarmschwinge mit Monofederbein, 7-stufiger Federvorspannung und 133 mm Federweg (Drittanbieter).
- Räder/Bremsen: 17-Zoll-Gussräder mit 10 Speichen (JP-PM 2020; 3.00/4.00 Drittanbieter), 110/70 vorn, 150/60 hinten; 300-mm-Einzelscheibe vorn mit 2-Kolben-Sattel, 220 mm hinten mit 1-Kolben-Sattel (ByBre laut Tests), ABS-Ringe.
- Cockpit: LCD-Display in der Verkleidung, Clip-Ons; Indien-Version mit Bluetooth-Taste/Anzeige im Display, JP/TW ohne.
- Heck: kurzes Heck mit LED-Rücklicht, Kennzeichenträger, Soziusgriff; kein zentrales Schutzblech.
- Farbdetails: AGQ blau/weiß (Collage 3), DDG weiß mit Gold-Grafik (Collage 2, „GSK250R“), YVB schwarz mit roten Dekoren; MotoGP-Edition 2023 blau/weiß mit goldenen Felgen (historisch).

**Bildgrundlage (24):** 3 Studio 2026 (AGQ, DDG, YVB), 6 Szene, 5 Action, 4 Detail, 6 Historie 2023 (5 MotoGP-Edition, 1 YVB). Die 2026er-Freisteller sind 540 px breit; die 2023er-Motive sind hochauflösender (961–2000 px) und eignen sich für Detailstudien, zeigen aber teilweise die MotoGP-Lackierung.

**Quellen/Unsicherheiten.** JP-Seite/Katalog 2026 (Q2, Q6), JP-Pressemitteilung 2020 (Q9), Indien-Seite/Broschüre 2026 (Q10, Q12), Indien-FFV-Broschüre 2025 (Q14) und Global-PM 2025 (Q43), Indien-Medienseite (Q40), Australien (Q41), Malaysia-/Philippinen-Seiten (Q25, Q29), Webike/Young Machine (Q30), Handbücher JP 2022 und TW (Q34, Q35), AMCN-Test (Q62), Rückrufe Q47, Q50–Q53, Q60. Nicht werksseitig belegt: Federwege 120/133 mm (AMCN, Q62), Sattelhersteller ByBre, Felgenbreiten, Ventilspiel (öffentlich nicht nachprüfbar). AMCN nennt für die Gixxer 250 1340 mm Radstand und 95 mm Nachlauf, für die SF 250 1345 mm / 96 mm. Kein eigenes SF-250-Handbuch: das JP-Handbuch 2022 gilt für Gixxer 250 und SF 250 gemeinsam.

### 4.3 Suzuki Gixxer 250

**Positionierung.** Nackte 250er-Streetfighter-Schwester der Gixxer SF 250: gleicher ölgekühlter 249-cm³-Einzylinder (SOCS, SOHC 4 Ventile), gleicher Diamond-Rahmen, 41-mm-Telegabel, 7-fach verstellbares Federbein, Dual-Channel-ABS und Doppelauspuff – aber ohne Vollverkleidung, 805 mm breit, 154 kg (JP) bzw. 156 kg (Indien). In Japan 2026 in drei Farben ab 492.800 ¥; in Indien 2026 mit E20-Abstimmung (26,5 PS) und neuer Farbe Glass Sparkle Black / Metallic Oort Gray. Neuseeland: GSX250RL (LAMS) 4.999 NZD + ORC.

**Technik (JP 2026).** Motor EJA1 wie SF 250: 249 cm³, 76,0 × 54,9 mm, Verdichtung 10,7 : 1, 19 kW (26 PS) @ 9.300/min, 22 Nm @ 7.300/min; Indien E20 26,5 PS/22,2 Nm. Getriebe und Sekundärübersetzung wie SF 250 (520er-Kette, 108 Glieder DID520VF3). Maße 2010 × 805 × 1035 mm, Radstand **1345 mm (JP)** bzw. **1340 mm (Indien)**, Sitzhöhe 800 mm, Bodenfreiheit 165 mm, Lenkkopf 24°20′, Nachlauf 96 mm, Wenderadius 2,6 m, Tank 12,0 l, Öl 1,8 l, Gewicht 154 kg (JP) / 156 kg (IN, MY) / 155 kg (TW). Reifen 110/70R17 und 150/60R17 (JP Dunlop GPR-300F Z / GPR-300 Z), 10-Speichen-Räder (17×3.00/4.00 Drittanbieter), Scheiben 300 mm vorn (2-Kolben-Sattel) und 220 mm hinten (1-Kolben-Sattel; ByBre laut Tests), Dual-ABS, Doppelauspuff, Federwege 120/133 mm (Drittanbieter AMCN).

**Farben 2026 (JP).** KEL Glass Sparkle Black / Triton Blue Metallic (Collage Bild 4); DDG Pearl Glacier White / Mat Platinum Silver Metallic No.2; YVB Glass Sparkle Black. Indien 2026: Triton Blue/Schwarz, Glass Sparkle Black, Glass Sparkle Black/Metallic Oort Gray (ab 07.09.2026); Website-FAQ nennt bis zu sechs Farben inkl. Weiß/Platinum Silver und Bordeauxrot/Mattblack. Malaysia 2023: grau/weiß, blau (andere Dekore) und schwarz.

**Service und Wartung.** Wie SF 250 (gemeinsames JP-Handbuch 2022): Öl 6.000 km/1 Jahr, Ölfilter 18.000 km, Zündkerze NGK MR8E-9 alle 10.000 km, 12 V 6 Ah, Sicherungen 10/15/20 A, Drehmomente 21/10/65/23/26/65 N·m, Reifendruck JP 200/225 kPa solo, 200/250 kPa zu zweit. Öl 1.180/1.200/1.800 ml, 10W-40 API SG–SN JASO MA/MA1/MA2. Kraftstoffschlauch 4 Jahre, Bremsflüssigkeit 2 Jahre. Ventilspiel kalt 0,10–0,16 / 0,20–0,26 mm (Reparaturhandbuch via Fachblog).

**Rückrufe.** Gixxer-250-Familie: JP 2021 Canister (1.444), JP 2025 Bremssattel (6), TW 2022/2023/2025 (509/158/1.644), MY 2025 (2.538), IN Feb. 2024 Nockenwelle (Medien). Details in 2.6.

**Ausstattung.** Nackter 249-cm³-SOCS-Motor, dreigeteilter LED-Scheinwerfer, LED-Rücklicht, Digital-LCD (Indien optional Bluetooth/Suzuki Ride Connect), 41-mm-Telegabel, 7-fach verstellbares Federbein, 300/220-mm-Scheiben mit Dual-ABS, 110/70-17 und 150/60-17, Twin-Muffler, breiter Lenker, geteilte Sitzbank, Soziusgriff, 12-l-Tank, 805 mm Breite.

**3D-Merkmale.**

- Silhouette: nackter, kompakter Streetfighter mit steilem, breitem Tank, flacher Sitzbank und hochgezogenem Heck; keine Verkleidung, Motor und Rahmen seitlich sichtbar.
- Front: dreigeteilter LED-Scheinwerfer (oben/unten) in schwarzer Maske, kleine runde Instrumenteneinheit darüber, breiter Lenker mit Spiegeln und klaren Blinkern (Glühlampen).
- Tank: kantig mit seitlichen Einbuchtungen und Verkleidungsspoilern; Seitenteile unter dem Tank und schwarzer Rahmen.
- Antrieb: ölgekühlter Einzylinder mit sichtbaren Kühlrippen und Ölfilter; Krümmer unter dem Motor, silberner Endschalldämpfer rechts mit zwei Endrohren.
- Fahrwerk: schwarzer Diamond-Rahmen, 41-mm-Telegabel (120 mm Federweg, Drittanbieter), Zweiarmschwinge mit Monofederbein (7-fach Federvorspannung, 133 mm Federweg, Drittanbieter).
- Räder/Bremsen: 17-Zoll-Gussräder mit 10 Speichen (Drittanbieter 3.00/4.00), 110/70 vorn, 150/60 hinten; 300-mm-Scheibe vorn mit 2-Kolben-Sattel, 220 mm hinten mit 1-Kolben-Sattel (ByBre laut Tests), ABS-Ringe.
- Heck: kurzes Heck mit LED-Rücklicht, Kennzeichenträger, Soziusgriff, hinterer Spritzschutz.
- Cockpit: LCD-Display, Indien-Version mit Bluetooth-Taste/Anzeige im Display; JP/TW ohne.
- Farbdetails: KEL blau/schwarz (Collage 4), DDG weiß/silbern mit Golddekor, YVB schwarz mit roten Dekoren; Indien 2026 zusätzlich Glass Sparkle Black/Metallic Oort Gray.

**Bildgrundlage (25):** 5 Studio 2026 (KEL, DDG, YVB), 3 Szene, 3 Action, 7 Detail, 7 Historie 2023. Die 2026er-Bilder sind überwiegend klein (540–650 px); die Historie 2023 ist hochauflösend, zeigt aber teils abweichende Dekore.

**Quellen/Unsicherheiten.** JP-Seite/Katalog 2026 (Q3, Q6), JP-Pressemitteilung 2020 (Q9), Indien-Seite (Q10), Indien-Broschüre 2026 (Q12), Malaysia-Seite/Broschüre (Q24, Q22), Philippinen (Q28), Neuseeland (Q42), Webike (Q30), Handbücher JP 2022 und TW (Q34, Q35), Rückrufe Q47, Q50–Q53, Q60. Radstand-Differenz JP 1345 vs. IN 1340 mm; Federwege (AMCN, Q62), Felgenbreiten, Sattelmarke ByBre und Ventilspiel (öffentlich nicht nachprüfbar) nur aus Drittanbietern; Servicewerte aus dem gemeinsamen JP-Handbuch der SF 250.

### 4.4 Suzuki V-Strom 250SX

**Positionierung.** Leichtgewichtiger Adventure-Crossover („Sport Crossover“) mit dem ölgekühlten 249-cm³-Einzylinder (SOCS, SOHC 4 Ventile), 19-Zoll-Vorderrad, 17-Zoll-Hinterrad, 205 mm Bodenfreiheit, 835 mm Sitzhöhe und 12-l-Tank. **Wichtig:** Die V-Strom 250SX ist **nicht** die ältere V-Strom 250 (DL250) mit 248-cm³-Parallel-Twin – sie hat einen Einzylinder und wiegt 164 kg (JP) bzw. 167 kg (Indien/Australien/Philippinen/Indonesien).

**Technik (JP 2026, 8BK-EL11L).** Motor EJA1: 249 cm³, 76,0 × 54,9 mm, Verdichtung 10,7 : 1, 19 kW (26 PS) @ 9.300/min, 22 Nm @ 7.300/min; Indien/Australien 26,5 PS (19,5 kW) @ 9.300, 22,2 Nm; Philippinen 19,49 kW/22,6 Nm; Malaysia 26,5 PS. 6-Gang, Primär 3,086 (71/23), Sekundär 3,076 (40/13), Kette 520er, 114 Glieder (DID520VF3 endlos), Durchhang 20–30 mm. Verbrauch 44,5 km/l (60 km/h, 2 Personen) und 34,5 km/l WMTC 3-1. Maße 2180 × 880 × 1355 mm, Radstand 1440 mm, Sitzhöhe 835 mm, Bodenfreiheit 205 mm, Lenkkopf 27°00′, Nachlauf 97 mm, Wenderadius 2,9 m, Tank 12,0 l, Öl 1,8 l, Gewicht 164 kg (JP) bzw. 167 kg (IN/AU/PH/ID). Reifen 100/90-19 57S vorn (semi-block) und 140/70-17 66S hinten (Export MRF MOGRIP METEOR-FM2/-M, JP Maxxis Maxxpro laut GoRide, Q65); 10-Speichen-Gussräder (19×2.50 / 17×4.00, Drittanbieter); konventionelle Teleskopgabel mit 120 mm Federweg, 7-fach verstellbares Federbein mit 143 mm Federweg (Handbuch; Motor Fan nennt 143,7 mm, Q63); Scheiben Ø 310 mm vorn (2-Kolben-Sattel) und Ø 240 mm hinten (1-Kolben-Sattel; ByBre laut Supermoto8, Q64), Dual-Channel-ABS; schwarzer Endschalldämpfer mit Doppel-Endkappe. GVWR 345 kg.

**Farben 2026.** JP: BT1 Champion Yellow No.2 / Glass Sparkle Black (Collage Bild 5), DB5 Pearl Fresh Blue / Glass Sparkle Black, YVB Glass Sparkle Black. Indien: YU1 + YVB (gelb), QY1 + YVB (blau), YWW + YUA (weiß, Website CN1), YVB (schwarz), AR4 (Glass Sparkle Black / Metallic Matte Fibroin Gray). Indonesien 2026: BT1, DB5, YVB, YWW (4 Farben). Australien MY26 in BT1, MY25 u. a. weiß (LAMS-Modell, 2022er Studio im Archiv). Blau: JP-Code DB5 vs. Indien QY1 – gleiche Farbe. Weiß: Indien YWW+YUA bzw. Website CN1; Codes widersprüchlich, Farbe belegt.

**Service und Wartung.** Handbuch: 1.000 / 5.000 / 10.000 / 15.000 km, danach alle 5.000 km; Serviceheft im Garantieanhang: 1.000 / 4.000 / 8.000 / 12.000 / 16.000 / 20.000 km; Einfahrzeit 1.600 km; Öl-Erinnerung 500–5.000 km einstellbar; Profilmindesttiefe 1,6 mm vorn / 2,0 mm hinten. Zündkerze NGK MR8E-9 (0,8–0,9 mm, alle 10.000 km); Öl 10W-40 API SG–SN JASO MA/MA1/MA2; Kette 520er, 114 Glieder, 20–30 mm; Batterie 12 V 6 Ah (YTX7L-BS), Sicherungen 20/15/10/10 A + ABS 15/10 A; USB 5 V/2 A; Reifendruck Export/PH 150/200 kPa (solo und zu zweit), JP-Typdaten 175/225 kPa (Drittanbieter). Drehmomente: Ölablass 21, Ölfilter 10, Vorderachse 65, Achsklemme 23, Bremssattel vorn 26, Hinterachse 65, Sensoren 10 N·m. Bremsflüssigkeit alle 2 Jahre, Brems- und Kraftstoffschlauch alle 4 Jahre. Ventilspiel nur als Plattformwert (0,10–0,16 / 0,20–0,26 mm, Gixxer-Reihe via Fachblog).

**Rückruf.** JP 29.05.2025: Tacho/Display kann durch eindringendes Wasser beschlagen; 5.869 Fahrzeuge (8BK-EL11L, Produktion 18.01.–18.12.2024). Indien Februar 2024: Nockenwellen-Rückruf auch für V-Strom SX (Medien). Die JP-Kampagnen 2018/2025 zu Starterschalter und Tankeinfüllstutzen betreffen die ältere V-Strom 250 (DL250), nicht die 250SX.

**Ausstattung.** 249-cm³-SOCS-Motor, 19″/17″-Räder mit semi-block-Profil vorn, achteckiger LED-Scheinwerfer mit 8 LEDs (5 Abblend-, 8 Fernlicht in 3 Reihen), LED-Positionslampen, LED-Rücklicht, klare Blinker mit Glühlampen, Windschild, Knuckle Covers (Handschützer), Motor-Unterzug, LCD-Instrument mit USB 5 V/2 A (Indien/Export) und Indien 2026 mit Bluetooth/Ride Connect (#VConnect), Dual-Channel-ABS (Scheiben 310/240 mm), konventionelle Gabel (120 mm), 7-fach verstellbares Federbein (143 mm), silberne Aluminium-Gepäckbrücke, 12-l-Tank, 835 mm Sitzhöhe, 205 mm Bodenfreiheit, 164–167 kg. **Zubehör:** JP Topcase 99140-00A20-27J (¥19.800), Adapter 99144-00A02-00J, Accessory Bar 94200-20810, Low Seat 45100-20L10-QV4, Griffheizung 57100-20820, Rim Decals 68200-20810-CEK/-CEL; AU Topcase-Kit 990AA-DS250-TCK (A$345,25), Low Seat 45100-20L11-QV4 (A$190,32), Accessory Bar (A$54,25); Indien Accessory Bar ₹665. **Kein** Suzuki-Originalzubehör belegt für Hauptständer, Skidplate, Hochwindschild (die indische „HIGH SCREEN“ 94600-25820-000 gehört zur V-Strom 800DE) und Navi-Halter.

**3D-Merkmale.**

- Silhouette: adventure-typischer „Schnabel“ vorn, Windschild, aufrechte Sitzposition, hohes Heck mit Gepäckbrücke; 19-Zoll-Vorderrad hebt die Front deutlich an.
- Front: achteckiger LED-Scheinwerfer (8 LEDs in 3 Reihen) mit Lampenmaske und Windschild (Scheibenmaße nicht veröffentlicht); Handschützer an den Lenkerenden; Blinker mit klaren Linsen an der Verkleidung (Glühlampen).
- Verkleidung: schmale, schnabelförmige Front mit seitlichen Tankpaneelen, schwarzer Motor-Unterzug; Sitzbank lang, zweistufig, schmaler Übergang zum Tank.
- Antrieb: ölgekühlter Einzylinder (SOCS), Krümmer unter dem Motor, kurzer schwarzer Endschalldämpfer rechts mit Doppel-Endkappe (zwei runde Auslässe), Hitzeschild.
- Fahrwerk: schwarzer Stahl-Diamond-Rahmen; konventionelle Telegabel (120 mm Federweg), Zweiarmschwinge mit Monofederbein (143 mm Federweg, 7-fach vorspannbar).
- Räder/Bremsen: 10-Speichen-Gussräder (19×2.50 / 17×4.00, Drittanbieter), 100/90-19 vorn mit semi-block-Profil, 140/70-17 hinten; Scheiben Ø 310 mm vorn (2-Kolben-Sattel) und Ø 240 mm hinten (1-Kolben-Sattel; ByBre laut Drittanbieter) mit ABS-Ringen.
- Gepäckbrücke: silberne Aluminium-Gepäckbrücke hinter der Sitzbank; Soziusgriff integriert; Kennzeichenträger mit LED-Rücklicht und klaren Blinkern.
- Farbdetails: BT1 gelb/schwarz (Collage 5), DB5 blau/schwarz, YVB schwarz, YWW/YUA weiß; Indien zusätzlich AR4 grau/schwarz.

**Bildgrundlage (40):** 7 Studio (BT1, DB5, YVB, YWW 2022), 4 Szene, 15 Action, 13 Detail, 1 Historie 2022. Ein doppeltes Motiv (action-026 = static-028) wurde entfernt; die Dateinummern bleiben stabil (Lücke bei 026). Die indische Broschüre liefert hochauflösende Action-/Detailbilder (bis 2000 px); die JP-Freisteller sind 540 px breit. Die blauen Freisteller mit Fahrer im Gelände wurden aus PDF-Alpha-Masken auf Weiß gelegt.

**Quellen/Unsicherheiten.** JP-Seite/Katalog 2026 (Q4, Q7), Indien-Seite/Broschüre (Q11, Q13), Indonesien-Flyer 2026 (Q20), Malaysia-Seite (Q21), Australien MY26 (Q26), Neuseeland (Q42), Handbuch EN-PH (Q36; Auszug als TXT), Motor Fan (Q63), Supermoto8 (Q64), GoRide (Q65), BikeBros-Typdaten (Q66), Rückruf Q48. Nicht werksseitig belegt: ByBre-Sättel (Q64), Felgenbreiten 19×2.50/17×4.00, Reifenmarke Maxxis im JP-Modell (Q65), Reifendruck 175/225 kPa im JP-Modell (Drittanbieter, im Web nicht bestätigt), Federweg hinten 143,7 mm (Q63) vs. 143 mm (Handbuch). Scheibendurchmesser hinten: 240 mm laut JP-Seite 2026 und Q64, 220 mm laut JP-Katalog 2023. Windschildmaße und Ventilspiel nicht veröffentlicht. Indien-Website-FAQ enthält Fremddaten anderer Modelle (nicht verwendet).

---

<a id="s5"></a>
## 5. 3D-Übergabe

### 5.1 Koordinatensystem, Einheiten und Ursprung

- **Einheit:** Millimeter (1 Einheit = 1 mm); beim Export nach Blender auf Meter skalieren (0,001).
- **Achsen:** **+X = Fahrtrichtung vorn**, **+Y = oben**, **+Z = Fahrzeug rechts** (rechtshändig: X × Y = Z). **Blender-Import:** Standard-Y-up (z. B. glTF/OBJ) bildet X → X (vorn), Y (oben) → Z (oben), Z (rechts) → −Y ab; alternativ vor dem Export um −90° um X drehen.
- **Ursprung:** Mitte zwischen den beiden Radaufstandspunkten auf der Bodenebene (x = 0, y = 0, z = 0). Vorderachse bei x = +Radstand/2, Hinterachse bei x = −Radstand/2. Fahrzeugmittelebene ist z = 0; positive Z-Werte liegen rechts. **Alle vier Auspuffanlagen liegen rechts (+Z).**
- **Lenkkopf/Vorderrad:** Nachlauf 104 mm (GSX250R), 96 mm (Gixxer SF 250, Gixxer 250), 97 mm (V-Strom 250SX). Der Gabelversatz (Offset) ist nicht veröffentlicht; im 3D so einstellen, dass die Standrohre optisch mittig im Rad stehen und der Nachlauf plausibel wirkt. Lenkkopfwinkel: 25°35′ (GSX250R), 24°20′ (Gixxer), 27°00′ (V-Strom).
- **Sitzhöhenbezug:** Werksangabe (790/800/835 mm) ist die tiefste Stelle der Fahrersitzbank bei unbelastetem Fahrzeug.

### 5.2 Blockout-Geometrie (rechnerisch aus Werksmaßen)

Achshöhen aus dem nominellen Reifenaußendurchmesser (siehe 5.4), Radstand aus Werksangabe. Alle Angaben in mm, gerundet. „Länge über Reifen“ = Abstand vorderer Reifenaußenkante bis hinterer Reifenaußenkante; die Differenz zur Werkslänge sind Fender, Heck/Kennzeichenträger bzw. Schnabel.

| Modell | Radstand | Vorderachse x / y | Hinterachse x / y | Reifen-Außenkante vorn | Reifen-Außenkante hinten | Länge über Reifen | Werkslänge | Differenz (Fender/Platte) |
|---|---:|---|---|---:|---:|---:|---:|---:|
| GSX250R | 1430 | +715 / 304 | −715 / 314 | +1019 | −1029 | 2048 | 2085 | +37 |
| Gixxer SF 250 | 1345 | +672,5 / 293 | −672,5 / 306 | +965 | −978 | 1944 | 2010 | +66 |
| Gixxer 250 | 1345 (JP) | +672,5 / 293 | −672,5 / 306 | +965 | −978 | 1944 | 2010 | +66 |
| Gixxer 250 (IN) | 1340 | +670 / 293 | −670 / 306 | +963 | −976 | 1939 | 2010 | +71 |
| V-Strom 250SX | 1440 | +720 / 331 | −720 / 314 | +1051 | −1034 | 2085 | 2180 | +95 |

**Blockout-Höhen (y in mm):** Reifenscheitel vorn/hinten: GSX 608/628; Gixxer 586/612; V-Strom 663/628. Sitzhöhe y: 790 / 800 / 800 / 835 (GSX / SF / Gixxer / V-Strom). Gesamthöhe: 1110 / 1035 / 1035 / 1355 – bestimmt durch Windschild/Spiegel (GSX, V-Strom) bzw. Spiegel/Lenker (Gixxer). Bodenfreiheit: 160 / 165 / 165 / 205 mm.

### 5.3 Dimensionen für den Rohaufbau

| Modell | L | B | H | Radstand | Sitz | Bodenfreiheit | Reifen vorn Ø | Reifen hinten Ø |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| GSX250R | 2085 | 740 | 1110 | 1430 | 790 | 160 | 608 | 628 |
| Gixxer SF 250 | 2010 | 740 | 1035 | 1345 | 800 | 165 | 586 | 612 |
| Gixxer 250 | 2010 | 805 | 1035 | 1345 (IN 1340) | 800 | 165 | 586 | 612 |
| V-Strom 250SX | 2180 | 880 | 1355 | 1440 | 835 | 205 | 663 | 628 |

Breite/Höhe sind Werksangaben ohne Spiegel (die Breite wird bei Gixxer 250 vom Lenker/Spiegeln, bei SF von der Verkleidung, bei GSX von Verkleidung/Spiegeln und bei V-Strom von Lenker/Handschützern bestimmt). Für 3D die Breite am Lenker ggf. um Spiegelbreite ergänzen.

### 5.4 Räder, Reifen und Bremsen (nominelle Werte)

Berechnung: Außendurchmesser ≈ Felgendurchmesser (Zoll × 25,4) + 2 × (Reifenbreite × Querschnitt/100). Reale Reifen fallen je nach Fabrikat/Profil einige Millimeter abweichend aus. Die **Felgenbreiten** stehen nicht in den Suzuki-Katalogen/Handbüchern; die genannten Werte sind Drittanbieter-Typdaten bzw. übliche Startwerte und keine Werksangaben.

| Modell | Rad | Reifen | Felge | Querschnitt | Außen-Ø | Radius | Umfang | Felgenbreite |
|---|---|---|---|---|---:|---:|---:|---:|
| GSX250R | vorn | 110/80-17 | 17″ | 88,0 mm | 608 mm | 304 mm | 1910 mm | 17×MT3.00 (Drittanbieter) |
| GSX250R | hinten | 140/70-17 | 17″ | 98,0 mm | 628 mm | 314 mm | 1972 mm | 17×MT4.00 (Drittanbieter) |
| Gixxer SF 250 | vorn | 110/70R17 | 17″ | 77,0 mm | 586 mm | 293 mm | 1840 mm | 17×MT3.00 (Drittanbieter) |
| Gixxer SF 250 | hinten | 150/60R17 | 17″ | 90,0 mm | 612 mm | 306 mm | 1922 mm | 17×MT4.00 (Drittanbieter) |
| Gixxer 250 | vorn | 110/70R17 | 17″ | 77,0 mm | 586 mm | 293 mm | 1840 mm | 17×MT3.00 (Drittanbieter) |
| Gixxer 250 | hinten | 150/60R17 | 17″ | 90,0 mm | 612 mm | 306 mm | 1922 mm | 17×MT4.00 (Drittanbieter) |
| V-Strom 250SX | vorn | 100/90-19 | 19″ | 90,0 mm | 663 mm | 331 mm | 2082 mm | 19×MT2.50 (Drittanbieter) |
| V-Strom 250SX | hinten | 140/70-17 | 17″ | 98,0 mm | 628 mm | 314 mm | 1972 mm | 17×MT4.00 (Drittanbieter) |

- **Speichen:** Alle vier Modelle haben **10 Speichen** an den Gussrädern (GSX250R und V-Strom 250SX: Werksangabe; Gixxer 250/SF 250: JP-Pressemitteilung 2020 und Fotos).
- **Bremsen vorn:** GSX250R Petal-Einzelscheibe **Ø 290 mm**, Nissin-2-Kolben-Sattel, ABS (Bosch); Gixxer 250/SF 250 **Ø 300 mm**, 2-Kolben-Sattel (ByBre laut Tests), Dual-ABS; V-Strom 250SX **Ø 310 mm** (JP-Seite 2026), 2-Kolben-Sattel (ByBre laut Drittanbieter), Dual-ABS. **Hinten:** GSX250R Petal-Scheibe **Ø 240 mm**, Nissin-1-Kolben-Sattel; Gixxer **Ø 220 mm**, 1-Kolben-Sattel; V-Strom **Ø 240 mm** (JP-Seite 2026; der JP-Katalog 2023 nannte 220 mm), 1-Kolben-Sattel.
- **Reifenmarken:** GSX250R IRC RX-01F D vorn / RX-01R hinten (Handbuch EU/US/JP); Gixxer JP Dunlop GPR-300F Z / GPR-300 Z (Handbuch), Indien/Australien MRF Revz; V-Strom Export/Indien MRF MOGRIP METEOR-FM2 vorn / -M hinten (Broschüre), JP Maxxis Maxxpro (Drittanbieter).
- **ABS-Ringe:** Alle vier Modelle haben ABS; die Sensorringe an den Naben sind als eigene Ringe modellieren. Sattelmarke ByBre bei Gixxer/V-Strom nur aus Drittanbieter-Quellen.
- **Reifendruck (kalt):** GSX250R 250 kPa vorn und hinten (solo und zu zweit); Gixxer JP 200 kPa vorn / 225 kPa hinten (solo), 200 / 250 kPa (zu zweit), Indien 29 / 33 psi; V-Strom Export/PH-Handbuch 150 kPa vorn / 200 kPa hinten (solo und zu zweit), JP-Typdaten 175 / 225 kPa (Drittanbieter). Vor 3D/Service am Zielmodell prüfen.
- **Reifenprofile:** GSX250R und Gixxer straßenorientiert (Tourensport-/Sportprofil); V-Strom 250SX vorn semi-block, hinten straßenorientiert.
- **Federwege (für Radfreiraum/Standrohrhub):** GSX250R 115 mm vorn / 125 mm hinten; Gixxer 250/SF 250 120 / 133 mm (Drittanbieter AMCN); V-Strom 250SX 120 / 143 mm (Handbuch).

### 5.5 Node-Hierarchie für die 3D-Szenen

Empfohlene, für alle vier Modelle gleiche Hierarchie; Namen austauschbar halten. Pivots jeweils am Dreh-/Anlenkpunkt. `<MODELL>` = `GSX250R`, `GIXXER_SF250`, `GIXXER_250` oder `VSTROM_250SX`.

```text
SUZUKI_<MODELL>_2026 (Root, Empty, Origin = Bodenmitte zwischen den Achsen)
├── CHASSIS (Rahmen, Motor, Tank, Sitz, Airbox, Elektrik, rahmenfeste Anbauteile)
│   ├── FRAME_MAIN (GSX: Semi-Double-Cradle; Gixxer/V-Strom: Diamond)
│   ├── ENGINE (Block, Zylinder, Kühlrippen/Öljacke bzw. Kühler, Kupplungsdeckel, Lichtmaschinendeckel, Ölwanne)
│   ├── OIL_COOLER (nur Gixxer/V-Strom: Ölkühler + Leitungen)
│   ├── EXHAUST (GSX: 2-in-1-Krümmer + Endtopf; Gixxer/V-Strom: Krümmer + Endtopf mit Doppelauslass)
│   ├── TANK (Tank, Tankdeckel, Kniepads)
│   ├── SEAT (Fahrer- + Soziusbank; GSX geteilt, V-Strom lang/zweistufig)
│   ├── BODYWORK_FIXED (Seitenteile, Heck, Heckfender, Kennzeichenhalter mit Rücklicht/Blinkern)
│   ├── LUGGAGE_RACK (nur V-Strom 250SX: silberne Gepäckbrücke + Soziusgriff)
│   ├── FOOTPEGS_RIDER (Fahrerrasten, Schalthebel, Bremshebel)
│   ├── FOOTPEGS_PASSENGER (Soziusrasten, Haltegriffe; rahmenfest – NICHT an der Schwinge)
│   └── ELECTRICAL (Batterie, ECU, sichtbarer Kabelbaum, USB-Anschluss nur V-Strom)
├── STEERING (Pivot = Lenkkopfachse; Drehung um die geneigte Lenkkopfachse)
│   ├── FORK_UPPER (Gabelbrücken + Standrohre; starr mit der Lenkung verbunden)
│   ├── FORK_LOWER (Tauchrohre/Achsaufnahme; verschiebt sich entlang der Gabelachse)
│   │   ├── FRONT_FENDER (bei GSX am Tauchrohr; Gixxer/V-Strom: Kotflügel/Schnabel prüfen)
│   │   ├── CALIPER_FRONT (sitzt an FORK_LOWER, dreht NICHT mit dem Rad)
│   │   └── FRONT_WHEEL (Pivot = Vorderachse; Drehung um Z)
│   │       ├── RIM, TIRE, SPOKES/HUB, BRAKE_DISC, ABS_RING, AXLE
│   ├── HANDLEBAR (GSX/SF: Clip-Ons; Gixxer/V-Strom: breiter Lenker mit Griffen, Armaturen, Spiegeln)
│   ├── COCKPIT (Instrument, Zündschloss, Scheinwerfer/Maske, Windschild, vordere Verkleidung)
│   ├── HANDGUARDS (nur V-Strom 250SX: Knuckle Covers)
│   └── TURN_SIGNALS_FRONT (links/rechts)
├── SWINGARM (Pivot = Schwingenachse; Drehung um Z)
│   ├── CHAIN_GUARD, CHAIN (Kette), SPROCKET_CARRIER
│   ├── CALIPER_REAR (sitzt an der Schwinge, dreht NICHT mit dem Rad)
│   └── REAR_WHEEL (Pivot = Hinterachse; Drehung um Z)
│       ├── RIM, TIRE, HUB/SPOKES, BRAKE_DISC, ABS_RING, SPROCKET, AXLE
├── REAR_SUSPENSION (Federbein + Umlenkung; Pivots oben/unten)
│   ├── SHOCK (Feder, Dämpfer; 7-fach verstellbar bei Gixxer/V-Strom)
│   └── LINKAGE
└── SIDE_STAND
```

**Modellspezifische Besonderheiten der Hierarchie:**

- **GSX250R:** `BODYWORK_FRONT_UPPER`, `BODYWORK_SIDE_L/R`, `BELLY_PAN`, `WINDSCREEN`, `MIRRORS_L/R` unter `COCKPIT`/`STEERING`; `REAR_SEAT_COWL`; Sitzbank zweigeteilt (`SEAT_RIDER`, `SEAT_PASSENGER`). Die Verkleidungsschalen brauchen eigene Pivots an den hinteren Befestigungspunkten, damit sie einzeln ein-/ausgeblendet werden können. Lenker sind Clip-Ons (`CLIPON_L/R`), keine hohe Lenkstange. Auspuffkrümmer zwei Rohre vor dem Motor → `EXHAUST` mit `HEADER_1`, `HEADER_2`, `MUFFLER_R`.
- **Gixxer SF 250:** Vollverkleidung wie GSX, aber Einzylinder-Motor (nur ein Krümmer), Ölkühler vor dem Motor und Endtopf mit **zwei runden Endrohren** (`MUFFLER_R` mit `TIP_1`, `TIP_2`). Clip-Ons; `WINDSCREEN` kurz.
- **Gixxer 250:** Keine Vollverkleidung; `HEADLIGHT_MASK` (dreigeteilter LED-Scheinwerfer) und `INSTRUMENT_ROUND` unter `COCKPIT`; `TANK_SPOILER_L/R` separat; breiter Lenker (`HANDLEBAR`), runde Spiegel; Motor, Rahmen und Ölkühler vollständig sichtbar.
- **V-Strom 250SX:** `BEAK` (Schnabel) separat unter `COCKPIT`/Vorderverkleidung, `WINDSCREEN` hoch, `HANDGUARDS_L/R`, `LUGGAGE_RACK`; 19″-Vorderrad und längerer Federweg (Gabel 120 mm) → Achse vorn bei y = 331 mm. USB-Buchse links am Display als eigenes kleines Teil (Indien); `MUFFLER_R` schwarz mit zwei Endkappen (`TIP_1`, `TIP_2`).

**Pivots und Achsen:**

| Baugruppe | Pivot | Dreh-/Bewegungsachse |
|---|---|---|
| Vorderrad | Achsmitte vorn | Z (Rollen); Lenkung nur über Elternknoten `STEERING` (nicht um Z) |
| Hinterrad | Achsmitte hinten | Z (Rollen) |
| Gabel/Federung vorn | `FORK_LOWER` relativ zu `FORK_UPPER` | Verschieben entlang der Gabelachse (Neigung aus Lenkkopfwinkel: 25°35′ GSX, 24°20′ Gixxer, 27°00′ V-Strom) |
| Lenkung | `STEERING` am Lenkkopf | Drehung um die geneigte Lenkkopfachse |
| Schwinge | Schwingenachse am Rahmen | Z (Einfedern) |
| Federbein | obere Aufnahme / untere Umlenkung | Einfedern entlang Dämpferachse |
| Lenker/Clip-Ons | Klemmung an oberer Gabelbrücke (`HANDLEBAR` unter `STEERING`) | dreht mit `STEERING` |
| Kette | Kettenrad vorn/hinten | Kettenglieder als Textur oder Instanzen; kein eigener Pivot nötig |
| Auspuff | Aufhängungspunkte | starr (nur bei Bedarf Vibration) |

### 5.6 Material- und Farbtabelle (Startwerte für PBR)

**Quellenhinweis:** Die Karosserie-Hexwerte sind Näherungen aus Fotos/Websites (keine Suzuki-Lackcodes, keine kalibrierten Messwerte). Suzuki-Farbcodes (QHV, QHW, BKJ, YAY, AGQ, DDG, KEL, BT1, DB5, YVB, YWW) stehen in Klammern. Für realistische Lacke: Base Color = Startwert, Metallic ca. 0,5–0,9 bei Metallic-/Perllacken, Roughness 0,25–0,40 mit Clearcoat 1,0; matte Kunststoffe Roughness 0,55–0,75.

| Baugruppe | Material | Farbe / Hex (je Modell) | Roughness / Metallic | Hinweise |
|---|---|---|---|---|
| Karosserie lackiert | 2K-Lack mit Klarlack | GSX: QHV `#1663B0`, QHW `#ECECEC`, BKJ `#A51C22`, YAY `#17191C`; SF: AGQ `#1B62AE`, DDG `#E9E6DD`, YVB `#17191C`; Gixxer: KEL `#1764B2`, DDG `#E9E6DD`, YVB `#17191C`; V-Strom: BT1 `#E8C40E`, DB5 `#1B4F9C`, YVB `#17191C`, YWW `#EDEDED` | R 0,28–0,38 · M 0,0–0,3 (Perl/Uni) bzw. 0,5–0,8 (Metallic) | Klarlack separat (Clearcoat 1,0, R 0,05–0,10). BKJ mit Perlschwarz kombiniert; DDG weiß mit Mat Platinum Silver. |
| Schwarz-Kunststoff (Innenverkleidung, Unterverkleidung, Kühlergitter, Maske, Schnabel) | PP/ABS, strukturiert | `#101010`–`#1A1A1A` | R 0,55–0,75 · M 0,0 | Nicht mit Glanzlack verwechseln; GSX-Unterverkleidung, Gixxer-Unterteil, V-Strom-Motor-Unterzug. |
| Sitzbank | Kunstleder/Vinyl mit Naht | Schwarz `#151515` | R 0,65–0,80 · M 0,0 | GSX geteilt (Fahrer flach, Sozius höher); Gixxer zweistufig; V-Strom lang. |
| Motorblock/Gehäuse | Aluminiumguss, lackiert | Schwarz `#141414` (Block/Deckel); silberne Akzente an Kühlrippen/Ölfilter | R 0,40–0,55 · M 0,6–0,9 (Silber) | GSX: 2 Zylinder mit zwei Krümmeranschlüssen; Gixxer/V-Strom: Einzylinder mit Kühlrippen + Ölfilter. |
| Rahmen | Stahl lackiert | Schwarz `#0E0E0E` | R 0,35–0,50 · M 0,3–0,5 | GSX Semi-Double-Cradle; Gixxer/V-Strom Diamond; Schweißnähte an Knotenblechen. |
| Schwinge | Stahl/Aluminium lackiert | Schwarz `#111111` | R 0,35–0,45 · M 0,4–0,6 | Alle vier Zweiarmschwingen, schwarz. |
| Gabel | Aluminium lackiert / eloxiert | Standrohre/Tauchrohre schwarz `#121212`; Staubabstreifer schwarz | R 0,25–0,35 · M 0,7–0,9 | GSX Teleskopgabel (KYB EU), Gixxer 41 mm, V-Strom 120 mm Federweg. |
| Gussfelgen | Lackiert | Schwarz `#0C0C0C`; Felgenrandstreifen: GSX blau/rot; SF AGQ/KEL gelbgrün, DDG gelb, YVB rot; Gixxer wie SF; V-Strom schwarz | R 0,30–0,40 · M 0,5–0,7 | GSX 10 Speichen; V-Strom 10 Speichen; Gixxer 10 Speichen (JP-Pressemitteilung 2020). 2023er MotoGP-Edition: goldene Felgen (`#B08D3C`, nur Historie). |
| Reifen | Gummi | `#151515`–`#1B1B1B`, Staubgrau in Profilrillen | R 0,85–0,95 · M 0,0 | V-Strom vorn semi-block; Straßenmodelle Straßenprofil. |
| Bremsscheiben | Edelstahl, geschliffen | `#B5B7B9` | R 0,20–0,30 · M 1,0 | GSX Petal-Scheiben (gelocht/gewellt); Gixxer/V-Strom runde Scheiben; ABS-Ringe an allen Naben. |
| Bremssättel | Aluminium lackiert | Schwarz/dunkelgrau `#1A1A1A`–`#2A2A2A` | R 0,35–0,50 · M 0,5–0,7 | GSX vorn links (Fotos); Gixxer 300 mm Doppelkolben; Sattelmarke Gixxer/V-Strom nicht offiziell. |
| Auspuff GSX | Edelstahl/Krümmer + Alu-Endtopf | Krümmer silbern `#A8ABB0`; Endtopf silbern `#B8BCC0`, Endkappe/Hitzeschild schwarz `#141414` | R 0,30–0,45 · M 0,8–0,95 | Langer Endtopf rechts unten; 2-in-1. |
| Auspuff Gixxer | Edelstahl + Alu-Endtopf | Silbern `#B8BCC0`, Endkappe/Hitzeschild schwarz | R 0,30–0,45 · M 0,8–0,95 | Kurzer Endtopf rechts, **zwei runde Endrohre**. |
| Auspuff V-Strom | Edelstahl, schwarz lackiert | Schwarz `#161616`, Hitzeschild schwarz/silbern | R 0,40–0,55 · M 0,4 | Kurzer schwarzer Endtopf, Doppel-Endkappe, Krümmer unter dem Motor. |
| Kette/Kettenrad | Stahl | Kette `#9A9A9A` / Kettenglieder dunkel; Kettenrad Stahl `#8C8E90` | R 0,30–0,50 · M 1,0 | Kette als Textur/Instanzen. |
| Scheinwerfer/Glas | Polycarbonat/Reflektor | Klar; Reflektor `#D8DCE0`; Blinker klar | R 0,05–0,15 (Glas) | GSX: zentraler LED oben/unten; Gixxer: breiter LED; V-Strom: achteckig mit 8 LEDs in 3 Reihen. |
| Cockpit-Displays | Glas + emittierendes LCD | Schwarz `#050505`; Display-UI als Textur | R 0,05–0,10 | GSX/V-Strom Negativ-LCD; Gixxer Digital-LCD; Indien 2026 Bluetooth-Icon. |
| Dekore/Logos | Aufkleber unter Klarlack | Weiß, Blau, Gelbgrün, Gold (DDG), Rot (YVB), Schwarz | R 0,30 (unter Klarlack) | Als Textur/Decals auf separaten UV-Inseln; keine 3D-Geometrie. |
| Kleinteile (Schrauben, Achsen, Rasten) | Stahl, verzinkt/lackiert | Silber/Grau oder Schwarz | R 0,30–0,45 · M 1,0 | Achsmuttern, Bremsscheibenschrauben, Lenkkopfmutter, Soziusrasten. |

### 5.7 Modellierungs-Reihenfolge und Prioritäten

**Allgemein (für alle vier):**

1. **Blockout** aus 5.2/5.3 (Achsen, Reifen als Torus/Zylinder, Sitzhöhe, Gesamthöhe, Lenkkopf).
2. **Räder & Bremsen** (hoher Wiedererkennungswert; Petal-Scheiben bei GSX, 19″-Vorderrad bei V-Strom).
3. **Fahrwerk** (Gabel, Gabelbrücken, Schwinge, Federbein) – Pivots korrekt setzen.
4. **Hauptkarosserie** (Tank, Sitz, Verkleidung/Fender, Heck) – Panelspalten als echte Fugen, nicht nur Textur.
5. **Motor & Auspuff** – sichtbare Bereiche detailliert, verdeckte Bereiche einfach; GSX mit zwei Krümmern, Gixxer/V-Strom mit Ölkühler und Doppelauspuff.
6. **Cockpit/Lenker** (Instrument, Schalter, Spiegel, Scheinwerfer, Blinker, Windschild).
7. **Kleinteile** (Fußrasten, Hebel, Kette, Kennzeichenhalter, Kabel, Schrauben, Gepäckbrücke/Handschützer).
8. **Dekore, Lacke, Licht** (Decals als Textur, PBR-Materialien, ggf. Lichtquellen für Scheinwerfer/Rücklicht).
9. **Kontrolle gegen Studio-/Detailfotos** (Silhouette, Spaltmaße, Farbzuordnung, Auspuff-Endrohre).

**Modellspezifische Prioritäten:**

| Modell | Kritische Teile (zuerst) | Häufige Fehlerquellen |
|---|---|---|
| GSX250R | Parallel-Twin mit 2 Krümmern und langem silbernem Endtopf, volle Verkleidung mit Lufteinlässen, Petal-Scheiben vorn/hinten, geteilte Sitzbank, 10-Speichen-Räder | Einzylinder-Optik der Gixxer verwendet; EU-25-PS-Daten mit JP-2026-Daten verwechselt (Verdichtung/Tank); 2016er-EICMA-Dekor statt Serie 2017/2026; QHW-Freisteller zu klein für Textur. |
| Gixxer SF 250 | Vollverkleidung mit breiter LED-Front, Einzylinder mit Ölkühler, Endtopf mit **zwei runden Endrohren**, 41-mm-Gabel, 150er-Hinterreifen | Auspuff mit nur einem Endrohr; GSX-Twin-Teile; MotoGP-Goldfelgen fälschlich an 2026er-Modell; 740 vs. 805 mm Breite mit Gixxer 250 verwechselt. |
| Gixxer 250 | Freistehender Einzylinder mit Ölkühler, dreigeteilter LED-Scheinwerfer, breiter Lenker, 805 mm Breite, Doppelauspuff | Clip-Ons oder Verkleidung der SF 250 ergänzt; 740 mm Breite; Ölkühler vergessen; Radstand IN 1340 vs. JP 1345 verwechselt. |
| V-Strom 250SX | 19″-Vorderrad, Schnabel, achteckiger LED-Scheinwerfer mit 8 LEDs, schwarzer Endtopf mit Doppel-Endkappe, Handschützer, Gepäckbrücke, 835 mm Sitzhöhe | Mit alter V-Strom 250 (DL250, Parallel-Twin, 17″) verwechselt; 17″-Vorderrad statt 19″; silberner Auspuff statt schwarz; 164 vs. 167 kg; Blau-Code DB5/QY1 verwechselt. |

### 5.8 Maße, die aus Fotos/Plausibilität geschätzt werden müssen

Suzuki veröffentlicht keine Zeichnungen. Sicher belegt sind die Werksmaße aus 3.1, die Handbuchwerte aus 2.5 (Federwege, Reifendruck, Kettendaten, Drehmomente) und die Scheibendurchmesser aus 5.4. Zu schätzen (aus Studio-/Detail-/Actionfotos, maßstäblich über Radstand, Reifendurchmesser und Sitzhöhe):

| Fehlende Größe | Betrifft | Schätzmethode |
|---|---|---|
| Gabelversatz (Offset), Gabelbrückenabstand, Standrohr-Ø GSX250R (Drittanbieter: 37 mm) | alle | Aus Front-/Seitenfotos und Nachlauf; Standrohrabstand ≈ Reifenbreite + 15–30 mm. Gixxer: 41 mm belegt. |
| Schwingenlänge, Schwingenwinkel, Achsaufnahme | alle | Aus Seitenfoto relativ zu Radstand und Radradien. |
| Lenkkopf-Lage, Rahmenhauptrohr, Motoraufhängung | alle | Aus Seitenfoto (Tank montiert) – Näherung; GSX/SF mit Verkleidung besonders unsicher. |
| Auspuffführung, Krümmerdurchmesser, Endtopfvolumen | alle | Aus Seiten-/Unter-/Detailfotos; GSX 2-in-1, Gixxer/V-Strom 2-in-1 mit Doppelauslass. |
| Sitzbankbreite/-dicke, Tankbreite, Knieeinschnitte | alle | Aus Front-/Draufsicht und Actionfotos mit Fahrer; Sitzhöhe als Fixpunkt. |
| Windschildmaße und -form (V-Strom 250SX) | V-Strom | Nicht veröffentlicht; aus Seiten-/Frontfotos und Indien-Broschüre. Kein Suzuki-Hochwindschild für die 250SX. |
| Spiegel-, Lenker- und Hebelmaße | alle | Aus Front-/Draufsicht; Standard-Proportionen. GSX/SF Clip-Ons, Gixxer/V-Strom Rohrlenker. |
| Gepäckbrücke (V-Strom), Handschützer, USB-Buchse, Topcase-Halter | V-Strom | Aus Detail-/Actionfotos und Zubehörbildern; Indien-Broschüre hochauflösend. |
| Federraten, Dämpferkennlinien, Gabelölstand | alle | Nicht veröffentlicht; aus Fahrergewicht/Federweg plausibel ansetzen (nur für Animation/Federungssimulation). |
| Dekorgrößen und -positionen | alle | Textur aus Studio-/Detailfotos entzerren (Perspektive beachten); Actionfotos als Kontrolle. |
| Gefederte vs. ungefederte Teile, Kabel-/Leitungsführung | alle | Technische Logik (Gabel, Schwinge, Federbein, Rad, Kette) und Detailfotos (Handbuch-Explosionsbilder nur selten verfügbar). |
| Sitzbank-/Verkleidungs-Spaltmaße, Schraubenpositionen | alle | Aus hochauflösenden Detail-/Actionfotos; für Game-Ready ggf. Normalmaps. |

---

<a id="s6"></a>
## 6. Datenkonflikte und offene Punkte

### 6.1 Widersprüche und wie sie behandelt werden

| Nr. | Thema | Befund | Umgang in diesem Archiv |
|---:|---|---|---|
| 1 | **Collage „GSK250R“** | Bild 2 trägt das Label „Suzuki GSK250R“; das Modell existiert nicht (auch nicht in `server/seed.ts`). Das Bild zeigt eine Gixxer SF 250 DDG. | Als Fehllabel dokumentiert; Bild 2 der Gixxer SF 250 DDG zugeordnet. Vor 3D klären, ob DDG oder AGQ gebaut wird. |
| 2 | **GSX250R JP 2026 vs. EU L8** | JP: 18 kW/22 Nm, Tank 15,0 l; EU L8 (2016/17): 18,4 kW/25 PS, 23,4 Nm, 3,1 l/100 km, H4-Halogen; EU-Gesamtkatalog 2020: Tank 15,4 l. | JP-2026 als Leitquelle für 3D (LED-Scheinwerfer, 18 kW/22 Nm, Tank 15,0 l); EU-Werte als dokumentierte Abweichung. Tank-Widerspruch (15,0 l Factsheet vs. 15,4 l Katalog 2020) bleibt offen. |
| 3 | **GSX250R Verdichtung 11,0 vs. 11,5** | Das EU-Pressemappen-Factsheet L8 von 2016 druckt 11,0 : 1; JP 2026, Global 2026, Haojue und das EU-Handbuch L8 ab 2018 nennen 11,5 : 1. | 11,5 : 1 als Standardwert führen; 11,0 : 1 im Factsheet als vermutlichen Druckfehler dokumentieren, nicht als EU-Wert übernehmen. |
| 4 | **GSX250R Scheinwerfer JP 2026 vs. EU/US** | JP-Seite/Katalog 2026: LED-Scheinwerfer (oben Abblend-, unten Fernlicht); EU-Handbuch L8 (2017/18) und US-Handbuch 2018: H4-Halogen 12 V 60/55 W. Positionslampen und Rücklicht sind überall LED. | Für das JP-2026er-Modell LED, für EU-L8/US-2018 H4-Halogen modellieren; Marktversion vor 3D festlegen. |
| 5 | **GSX250R QHV-Dekor 2016 vs. 2017/2026** | 2016er-EICMA-Fotos (QHV) zeigen großes weißes „GSX“ und dünnen weißen Strich; 2017er-Serie und 2026er-Katalog zeigen das große SUZUKI/Dekor mit gelbgrünen Akzenten. | Für 3D das Serien-2017/2026-Dekor verwenden; EICMA-Bilder nur als Historie archiviert. |
| 6 | **GSX250R Farbcodes** | Global-Salon 2026 nennt sechs Farben (YAY, BKJ, BHM, BFE, QHV, QHW), Japan 2026 vier (QHV, QHW, BKJ, YAY); Global-Salon 2024 nennt 4CX, CYX, BJ9; JP 2021/2023 hatten weitere Codes. | Lackfamilien gleich, Codes markt-/jahrabhängig; JP-2026-Codes gelten für das 2026er-Modell. |
| 7 | **„GIXXER-250FSF.pdf“ ist GSX-Handbuch** | Suzuki Philippines verlinkt das PDF unter GIXXER-Namen; Inhalt ist das GSX250RL/RLX Owner’s Manual (GSX250R) und es ist byte-identisch mit dem GSX-Handbuch. | Als GSX-Handbuch archiviert. Für die Gixxer liegen jetzt das JP-Handbuch 2022 (gültig für Gixxer 250 und SF 250) und das TW-Handbuch vor. |
| 8 | **Gixxer SF 250 Marktwerte** | JP 158 kg, 19 kW/22 Nm; Indien E20 161 kg, 26,5 PS/22,2 Nm; FFV 163 kg, 27,2 PS (E20) / 27,9 PS (E85), 22,5 Nm @ 7.500; Malaysia/Philippinen 161 kg; Taiwan 159 kg (TW-Handbuch, Leerlauf 1.300 ± 100/min vs. JP 1.500/min). | JP-2026-Leitwerte; Indien/FFV/TW separat dokumentiert. Marktversion vor 3D festlegen. |
| 9 | **Gixxer SF 250 Ausstattung Indien vs. JP/TW** | Indien 2026 bewirbt Bluetooth/Suzuki Ride Connect; JP-Katalog und JP-/TW-Handbuch nennen kein Bluetooth. | Als Marktunterschied dokumentiert; für JP/TW-Modell kein Bluetooth annehmen. |
| 10 | **Gixxer SF 250 Farben** | JP 2026: AGQ, DDG, YVB. Indien 2026: Metallic Triton Blue/Weiß, Weiß/Platinum Silver (neu), Glass Sparkle Black (neu), ab 07.09.2026 Glass Sparkle Black/Oort Gray; Website-Felder YSF/YWW, YVB/YHG, YVB. | JP-Farben als Werksbasis; Indien-Abweichungen als Marktinfos notiert, nicht als eigene Farbfelder. |
| 11 | **Gixxer SF 250 MotoGP-Edition** | Malaysia 2023: MotoGP-/Ecstar-Lackierung mit goldenen Felgen; nicht Teil der 2026er-Palette. | Nur als Historien-/Dekorreferenz unter `historie_2023`; nicht mit AGQ (2026 blau/weiß) verwechseln. |
| 12 | **Gixxer 250 Radstand/Gewicht/Leistung** | JP 1345 mm, 154 kg, 19 kW/22 Nm; Indien 1340 mm, 156 kg, 26,5 PS/22,2 Nm; Malaysia 156 kg; Taiwan 155 kg. | JP-2026-Leitwerte; Indien/Malaysia/Taiwan-Abweichung notiert. |
| 13 | **Gixxer 250 Farben** | JP 2026: KEL, DDG, YVB; Indien drei Felder vs. FAQ sechs Farben, ab 07.09.2026 Oort Gray; Malaysia 2023 grau/weiß/blau (andere Dekore). | JP-Farben als Basis; Indien/Malaysia nur dokumentiert. |
| 14 | **V-Strom 250SX Gewicht/Leistung** | JP 164 kg, 19 kW/26 PS/22 Nm; Indien/Australien/Philippinen/Indonesien 167 kg, 26,5 PS/22,2 Nm; Philippinen 22,6 Nm; Malaysia 26,5 PS. | JP-Leitwerte; Marktwerte dokumentiert. |
| 15 | **V-Strom 250SX Scheibendurchmesser** | JP-Seite 2026 nennt vorn 310 mm und hinten 240 mm; der JP-Katalog 2023 nannte hinten 220 mm; Indien-Quellen nennen keine Durchmesser. | 310/240 mm als aktuellen Werkswert führen, 220 mm (2023) als Abweichung dokumentieren; vor 3D am Zielmodell prüfen. |
| 16 | **V-Strom 250SX Reifendruck** | Export/PH-Handbuch: 150 kPa vorn / 200 kPa hinten (solo und zu zweit); japanische Typdaten (Drittanbieter): 175 / 225 kPa, am 27.12.2026 im Web nicht bestätigt. | Beide Werte dokumentiert; für Export-Modell 150/200 kPa, für JP-Modell 175/225 kPa erst bestätigen lassen. |
| 17 | **V-Strom 250SX Reifenmarke** | Export/Indien: MRF MOGRIP METEOR-FM2/-M (Broschüre); Japan: Maxxis Maxxpro (GoRide, Q65). | Marktabhängig; für 3D Export-/Indien-Modell MRF verwenden. |
| 18 | **V-Strom 250SX Wartungsraster** | Wartungstabelle im Handbuch: 1.000 / 5.000 / 10.000 / 15.000 km; Serviceheft im Garantieanhang: 1.000 / 4.000 / 8.000 / 12.000 / 16.000 / 20.000 km. | Beide Raster dokumentiert; technische Wartungspunkte (Öl, Kerze, Kette, Flüssigkeiten) gelten unabhängig davon. |
| 19 | **V-Strom 250SX Blau/Weiß-Codes** | Blau: JP DB5, Indien QY1 (gleiche Farbe Pearl Fresh Blue/Glass Sparkle Black). Weiß: Indien-Broschüre YWW+YUA, Website CN1, Australien LAMS; Indien zusätzlich AR4 (Glass Sparkle Black/Metallic Matte Fibroin Gray). | Farbfamilien belegt; Codes marktabhängig; Blau = DB5/QY1, Weiß = YWW/YUA bzw. CN1. |
| 20 | **V-Strom 250SX ≠ V-Strom 250 (DL250)** | Die ältere V-Strom 250 (DL250) hat einen 248-cm³-Parallel-Twin und 17″-Vorderrad; die 250SX hat den ölgekühlten Einzylinder und 19″ vorn. Rückrufe 2018 (Starterschalter) und 2025 (Tankeinfüllstutzen) betreffen die DL250. | Explizit getrennt; DL250-Daten und -Rückrufe nicht der 250SX zuordnen. |
| 21 | **V-Strom 250SX Zubehör/Hochwindschild** | In Indien wird eine „HIGH SCREEN“ 94600-25820-000 angeboten; sie gehört zur V-Strom 800DE. Für die 250SX sind kein Suzuki-Hauptständer, Skidplate, Hochwindschild oder Navi-Halter belegt. | Nicht als 250SX-Zubehör führen; belegtes Zubehör (Topcase, Low Seat, Accessory Bar, Griffheizung, Rim Decals) ist in 4.4 gelistet. |
| 22 | **Blinker: Glühlampen statt LED** | Die frühere Gixxer-Angabe „LED-Blinker“ war falsch. Handbücher (GSX, Gixxer JP/TW, V-Strom) nennen Glühlampen (12 V 10 W, GSX US 21 W) mit klaren Linsen; Positionslicht/Rücklicht sind LED. | Alle vier Modelle mit klaren Blinker-Gehäusen und Glühlampen modellieren; LED nur für Position/Rücklicht. |
| 23 | **Ventilspiel-Quellen** | GSX250R: Einlass 0,05–0,10 mm / Auslass 0,17–0,22 mm aus der Wartungstabelle der chinesischen GSX250R-A-Ausgabe (Q61, PDF auf einem Drittanbieter-Host); Gixxer/V-Strom: 0,10–0,16 / 0,20–0,26 mm nur aus einem Fachblog, der das Reparaturhandbuch zitiert, am 27.12.2026 öffentlich nicht nachprüfbar; die Owner’s Manuals nennen keine Zahl (nur „prüfen“). | Werte mit Quellenangabe dokumentieren; Gixxer/V-Strom-Wert vor Service am Fahrzeug verifizieren. |
| 24 | **Gixxer-Federwege und ByBre-Sättel** | Federwege 120/133 mm aus dem AMCN-Test (Q62); Sattelmarke ByBre und Felgenbreiten 3.00/4.00 nur aus Drittanbieter-Quellen. | Als Drittanbieter markiert; im Manifest/`unsicherheiten` geführt. |
| 30 | **Gixxer 250 Radstand/Nachlauf laut AMCN** | AMCN (Q62) nennt für die Gixxer 250 1340 mm Radstand und 95 mm Nachlauf, für die SF 250 1345 mm / 96 mm. JP-Katalog 2026 nennt für beide 1345 mm / 96 mm; Indien nennt 1340 mm für die Gixxer 250. | JP-Werte als Leitwerte; AMCN-Abweichung dokumentiert. |
| 25 | **Indien-Preise 2026** | Suzuki-India-Pressemitteilung 15.01.2026: SF 250 1.89.768 ₹, Gixxer 250 1.81.517 ₹ (ex-showroom Delhi); FFV ab 2.16.500 ₹ (Januar 2025); Produktseite nennt eine Spanne 1.84.516–1.99.536 ₹. Die frühere JS-Anzeige (7,55,622 ₹) war unbrauchbar. | Die Pressemitteilungspreise als belegt führen, Spanne als Website-Angabe; V-Strom-FAQ-Preis (₹2,02,619) nur als unverbindlicher Hinweis. |
| 26 | **Weitere Preise** | Kein EU-Preis 2026. UK 2017 £4.299 (MotoGP £4.399); Australien MY26 V-Strom 6.990 AUD, SF 250 6.490 AUD; Neuseeland 6.999 / 4.999 NZD; Indonesien Rp61.950.000; Philippinen ₱229.900; Malaysia RM17.800 (Drittanbieter). | Nur belegte bzw. als Drittanbieter markierte Preise archivieren. |
| 27 | **Indien-Website FAQ mit Fremddaten** | Versteckte FAQ-/Vergleichsblöcke der V-Strom-SX-Seite enthalten Daten anderer Modelle (z. B. V-Strom 1050, 264 kg). | Nicht verwendet; nur sichtbare Specs/Farbfelder geprüft. |
| 28 | **Hexwerte vs. Lack** | Hexwerte aus Fotos/Websites, keine kalibrierten Farbwerte oder Lackcodes. | Nur als PBR-Startwerte verwenden; Farbcodes (QHV usw.) als offizielle Referenz. |
| 29 | **Nockenwellen-Rückruf Indien 2024** | Medienberichte (Februar 2024) über Auslassnocken-Abnutzung bei Gixxer 250/SF 250/V-Strom SX; keine offizielle Suzuki-India-Notice lokal gefunden. | Als Medienhinweis dokumentiert, nicht als bestätigte Kampagne. Taiwan- und Malaysia-Rückrufe (2023/2025) sind dagegen über Suzuki-Seiten belegt (Q52, Q53, Q60). |

### 6.2 Offene Fragen an den Nutzer (vor 3D)

1. **Collage-Bild 2 („GSK250R“):** Als Gixxer SF 250 DDG bestätigen? Soll die weiße DDG-Version oder die blau/weiße AGQ-Version (Collage 3) als 3D-Modell gebaut werden? Die Technik ist identisch, nur Lack/Dekor unterscheidet sich.
2. **GSX250R-Basis:** Japanische 2026er (LED-Scheinwerfer, 18 kW/22 Nm, Verdichtung 11,5 : 1, Tank 15,0 l, 181 kg) oder EU-L8 2017 (H4-Halogen, 18,4 kW/23,4 Nm; EU-Factsheet nennt 11,0 : 1; Tank 15,0 l laut Factsheet bzw. 15,4 l laut Katalog 2020)? Die Karosserie ist gleich, Federwege (115/125 mm) und Scheiben (290/240 mm) sind bei beiden gleich.
3. **Marktversion der Gixxer-250-Familie:** Japan (158/154 kg, 26 PS) oder Indien (161/156 kg, 26,5 PS E20, Bluetooth-Konsole, SF optional FFV 163 kg/27,9 PS)? Für 3D sind Bluetooth-Konsole, Gewicht und ggf. Reifenmarke (Dunlop JP vs. MRF Indien) relevant.
4. **V-Strom 250SX – Zielmarkt und Werte:** Export/PH-Handbuch (Reifendruck 150/200 kPa, Reifen MRF) oder Japan (175/225 kPa, Maxxis – beides Drittanbieter)? Hinterer Scheibendurchmesser 240 mm (JP-Seite 2026) oder 220 mm (JP-Katalog 2023)?
5. **V-Strom-Farbe:** BT1 gelb (Collage) ist gesetzt; soll zusätzlich DB5 blau oder YWW/YUA weiß gebaut werden? Die Collage zeigt nur BT1.
6. **Detailtiefe:** Sollen Motor, Einspritzung, Bremsleitungen, Kabelbaum, Kette und Reifenprofil einzeln modelliert werden (showroom-/rendertauglich) oder als Game-Ready-Modell mit Normalmaps?
7. **Drittanbieter-Werte bestätigen:** GSX-Gabel-Ø 37 mm und Felgen 17×3.00/4.00; Gixxer-Federwege 120/133 mm (Q62), ByBre-Sättel, Felgen 3.00/4.00; V-Strom ByBre-Sättel (Q64), Felgen 19×2.50/17×4.00, JP-Reifen Maxxis (Q65), JP-Reifendruck 175/225 kPa; Ventilspiel Gixxer/V-Strom (0,10–0,16 / 0,20–0,26 mm, öffentlich nicht nachprüfbar). Liegen Werkstatthandbücher oder ein Fahrzeug zum Vermessen vor?
8. **Fehlende Maße:** Windschildmaße V-Strom, Rahmen-/Schwingengeometrie, Gabelversatz, Auspuffführung im Detail, Sitzbankmaße, Federraten und Dämpferkennlinien sind nicht veröffentlicht und müssen aus Fotos geschätzt werden. Liegen Zeichnungen oder ein Fahrzeug vor?
9. **Fehlende hochauflösende Referenzen:** Für GSX250R QHW und die Gixxer-2026er-Freisteller gibt es nur 540 px breite Motive; für Texturprojektion ggf. eigene Fotos oder höher auflösende Pressebilder beschaffen.
10. **Bildrechte:** Alle archivierten Fotos sind offizielle Suzuki-/Vertriebsmotive und urheberrechtlich geschützt. Sie dienen nur als interne Modellierungsreferenz; für eine Veröffentlichung auf der Website eigene Renderings verwenden oder Rechte klären.

---

<a id="s7"></a>
## 7. Quellenverzeichnis

Alle Quellen abgerufen am **27.12.2026**. Lokale Pfade beziehen sich auf `Motorradteile/suzuki-250/`. „Nur URL“ bedeutet: Quelle war am 27.12.2026 erreichbar bzw. bekannt, wurde aber nicht lokal archiviert (Grund in 1.2). HTML-Snapshots sind Momentaufnahmen der Herstellerseiten; die PDF-Factsheets/Kataloge sind die maßgeblichen Primärquellen für technische Daten.

<!-- QUELLEN:START -->
| ID | Typ | Titel | URL | Lokal |
|---|---|---|---|---|
| Q1 | Herstellerseite JP 2026 | GSX250R – Suzuki Japan (Produktseite, Stand 2026) | https://www1.suzuki.co.jp/motor/lineup/gsx250rrlzm6/ | `_quellen/archiv_seiten/jp-suzuki-gsx250r-2026.html` |
| Q2 | Herstellerseite JP 2026 | ジクサーSF250 / Gixxer SF 250 – Suzuki Japan (Produktseite, Stand 2026) | https://www1.suzuki.co.jp/motor/lineup/gsx250frlm6/ | `_quellen/archiv_seiten/jp-suzuki-gixxer-sf250-2026.html` |
| Q3 | Herstellerseite JP 2026 | ジクサー250 / Gixxer 250 – Suzuki Japan (Produktseite, Stand 2026) | https://www1.suzuki.co.jp/motor/lineup/gsx250rlm6/ | `_quellen/archiv_seiten/jp-suzuki-gixxer250-2026.html` |
| Q4 | Herstellerseite JP 2026 | Vストローム250SX / V-Strom 250SX – Suzuki Japan (Produktseite, Stand 2026) | https://www1.suzuki.co.jp/motor/lineup/ds250rlm6/ | `_quellen/archiv_seiten/jp-suzuki-vstrom-250sx-2026.html` |
| Q5 | Katalog JP 2026 | GSX250R 2026 (8BK-DN12B), japanischer Katalog 2025.12 (3 S., PDF) | https://www1.suzuki.co.jp/motor/lineup/files/pdf/catalog_gsx250rrlzm6.pdf | `_quellen/factsheets/jp-2026-gsx250r-katalog.pdf` |
| Q6 | Katalog JP 2026 | Gixxer 250 / Gixxer SF 250 2026 (8BK-ED22Y), japanischer Katalog 2026.02 (3 S., PDF) | https://www1.suzuki.co.jp/motor/lineup/files/pdf/catalog_gsx250rl_frlm6.pdf | `_quellen/factsheets/jp-2026-gixxer250-sf250-katalog.pdf` |
| Q7 | Katalog JP 2026 | V-Strom 250SX 2026 (8BK-EL11L), japanischer Katalog 2026.02 (3 S., PDF) | https://www1.suzuki.co.jp/motor/lineup/files/pdf/catalog_ds250rlm6.pdf | `_quellen/factsheets/jp-2026-vstrom250sx-katalog.pdf` |
| Q8 | Pressemitteilung JP 11.01.2017 | Suzuki: GSX250R – neues 250-ccm-Roadsportmodell (Markteinführung 17.04.2017, China-Start Dez. 2016) | https://www.suzuki.co.jp/release/b/2016/0111 | `_quellen/archiv_seiten/jp-release-2017-01-11-gsx250r.html` |
| Q9 | Pressemitteilung JP 19.03.2020 | Suzuki: neuer ölgekühlter Motor – Gixxer SF 250 und Gixxer 250 (2020; Preise, Termine, 10-Speichen-Räder) | https://www.suzuki.co.jp/release/b/2020/0319 | `_quellen/archiv_seiten/jp-release-2020-03-19-gixxer250-sf250.html` |
| Q10 | Herstellerseite IN 2026 | Gixxer SF 250 / Gixxer 250 – Suzuki Motorcycle India (Specs, Farben, FFV-Variante, Preis-Spanne) | https://www.suzukimotorcycle.co.in/product-details/gixxer-sf-250 | `_quellen/archiv_seiten/in-suzuki-gixxer-sf250-2026.html` |
| Q11 | Herstellerseite IN 2026 | V-Strom SX (250) – Suzuki Motorcycle India (Specs, Farben, USB, Bluetooth/Ride Connect, Preis-Hinweis) | https://www.suzukimotorcycle.co.in/product-details/v-strom-sx | `_quellen/archiv_seiten/in-suzuki-vstrom-sx-2026.html` |
| Q12 | Broschüre IN 01/2026 | GIXXER SF 250 / GIXXER 250, indische Broschüre Januar 2026 (6 S., PDF) | https://www.suzukimotorcycle.co.in/brochure/10795S-Gixxer-250-jan.pdf | `_quellen/factsheets/in-2026-gixxer250-sf250-broschuere-EN.pdf` |
| Q13 | Broschüre IN 2026 | V-Strom SX (250), indische Broschüre 2026 (8 S., PDF; Textauszug als .txt) | https://www.suzukimotorcycle.co.in/brochure/V-Strom%20Brochure.pdf | `_quellen/factsheets/in-2026-vstrom-sx-broschuere-EN.pdf` |
| Q14 | Broschüre IN 02/2025 | GIXXER SF 250 FFV (E85-Flex-Fuel), indische Broschüre Februar 2025 (4 S., PDF, gescannt) | https://www.suzukimotorcycle.co.in/brochure/gixxer-250-sf-ffv-feb-25.pdf | `_quellen/factsheets/in-2025-gixxer-sf250-ffv-broschuere-EN.pdf` |
| Q15 | Pressemitteilung UK 08.11.2016 | Suzuki erweitert die Kleinvolumen-Palette auf der EICMA (u. a. GSX250R) | https://www.suzukipress.co.uk/release/suzuki-bolsters-small-capacity-lineup-at-eicma | `_quellen/archiv_seiten/uk-press-2016-11-08-eicma-gsx250r.html` |
| Q16 | Pressemitteilung UK 02.03.2017 | Suzuki nennt den UK-Preis des GSX250R (£4.299; MotoGP-Lackierung £4.399) | https://www.suzukipress.co.uk/release/suzuki-announces-pricing-of-new-gsx250r | `_quellen/archiv_seiten/uk-press-2017-03-02-gsx250r-preis.html` |
| Q17 | Factsheet EU 2016/2017 (EN) | GSX250R ABS L8 – offizielles EU-Factsheet/Pressemappe (8 S., PDF; nennt 11,0 : 1 Verdichtung) | https://www.suzuki.hu/motor/files/document/document/294/GSX250R_ABS_L8_EN.pdf | `_quellen/factsheets/eu-2017-gsx250r-factsheet-EN.pdf` |
| Q18 | Gesamtkatalog EU 2020 | Suzuki Motorcycle Catalogue 2020 – Auszug S. 24–27 (GSX250R, PDF) | https://www.suzuki.hu/motor/files/document/document/2986/Suzuki%20Motorcycle%20Catalogue%202020.pdf | `_quellen/factsheets/eu-2020-suzuki-catalogue-gsx250r-auszug.pdf` |
| Q19 | Herstellerseite Global 2024 | GSX250R – Suzuki Motorcycle Global Salon 2024 (Spezifikation & Farbcodes) | https://www.globalsuzuki.com/motorcycle/smgs/products/2024gsx250r | `_quellen/archiv_seiten/global-2024-gsx250r.html` |
| Q20 | Flyer ID 2026 (EN) | V-STROM 250SX – Suzuki Motorcycles Indonesia, Flyer 2026 (2 S., PDF) | https://www.suzuki.co.id/uploads/brochures/v-strom-250sx.pdf | `_quellen/factsheets/id-2026-vstrom250sx-flyer-EN.pdf` |
| Q21 | Herstellerseite MY | V-Strom 250SX – Suzuki Malaysia (EN, Spezifikation) | https://www.suzuki.com.my/vstrom250sx | `_quellen/archiv_seiten/my-suzuki-vstrom-250sx.html` |
| Q22 | Broschüre MY 2023 | Gixxer 250, Malaysia-Broschüre 2023 (2 S., PDF; 95 MB, nicht lokal archiviert) | https://suzuki.com.my/_files/ugd/c6216c_fc40164b13004f2a9021c81780ec909f.pdf | — (nur URL) |
| Q23 | Broschüre MY 2023 | Gixxer SF 250, Malaysia-Broschüre 2023 (2 S., PDF; 107 MB, nicht lokal archiviert) | https://suzuki.com.my/_files/ugd/c6216c_1b9c36b7c5604140ae812e6d48e47229.pdf | — (nur URL) |
| Q24 | Herstellerseite MY | Gixxer 250 – Suzuki Malaysia (EN, Spezifikation, 156 kg) | https://www.suzuki.com.my/gixxer250 | — (nur URL) |
| Q25 | Herstellerseite MY | Gixxer SF250 – Suzuki Malaysia (EN, Spezifikation, 161 kg) | https://www.suzuki.com.my/gixxersf250 | — (nur URL) |
| Q26 | Herstellerseite AU 2026 | V-Strom 250SX – Suzuki Motorcycles Australia (MY26, Preis 6.990 AUD ride away) | https://suzukimotorcycles.com.au/range/road/v-strom_250sx | `_quellen/archiv_seiten/au-suzuki-vstrom-250sx-2026.html` |
| Q27 | Handbuch EN (PH) | GSX250RL/RLX Owner’s Manual (180 S., PDF; von Suzuki Philippines als „GIXXER-250FSF.pdf“ verlinkt, Inhalt GSX250R; überwiegend gescannt) | https://mc.suzuki.com.ph/wp-content/uploads/2024/04/GIXXER-250FSF.pdf | `_quellen/handbuecher/GSX250R_Owner_Manual_EN.pdf` |
| Q28 | Herstellerseite PH | Gixxer 250 – Suzuki Motorcycles Philippines (EN, Spezifikation, 161 kg) | https://mc.suzuki.com.ph/product/gixxer-250 | — (nur URL) |
| Q29 | Herstellerseite PH | GIXXER SF 250 – Suzuki Motorcycles Philippines (EN, Spezifikation, 161 kg) | https://mc.suzuki.com.ph/motorcycles/backbone/gixxer-sf-250 | — (nur URL) |
| Q30 | Sekundärquelle (Farben 2026) | Webike/Young Machine: Suzuki kündigt Gixxer 250/SF 250 2026 mit neuer Farbpalette an (japanische Marktversion) | https://www.webike.ph/ph_news/latest-news/20260301-webike-new-model-flash-report-suzuki-unleashes-the-gixxer-250-sf250-get-ready-for-a-new-ride | — (nur URL) |
| Q31 | Handbuch DE (EU L8) | GSX250R L8 Owner’s Manual Deutsch, Suzuki Österreich (Stand ab 2018; 137 S., PDF, Text auswertbar) | https://www.suzuki.at/service/dokumente/bedienungsanleitungen/motorrad/GSX-R/GSX-250R%20L8%20DE%20ab%202018.pdf | `_quellen/handbuecher/GSX250R_Owner_Manual_DE.pdf` |
| Q32 | Handbuch US 2018 | GSX250R Owner’s Manual US 2018 (99011-20K50-03A; 141 S., PDF, Text auswertbar) | https://dlv.suzukiservicepro.com/Motorcycle/POD/OM/WEBKIT_99011-20K50-03A.PDF | `_quellen/handbuecher/GSX250R_Owner_Manual_US.pdf` |
| Q33 | Handbuch JP | GSX250R Owner’s Manual Japan (Web99011-20K20; 154 S., PDF) | https://www1.suzuki.co.jp/motor/support/owners_manual_manage/files/Web99011-20K20.pdf | `_quellen/handbuecher/GSX250R_Owner_Manual_JP.pdf` |
| Q34 | Handbuch JP 2022 | Gixxer 250 / Gixxer SF 250 Owner’s Manual Japan 2022 (Web99011-41K40; 74 S., PDF, Text auswertbar) | https://www1.suzuki.co.jp/motor/support/owners_manual_manage/files/Web99011-41K40.pdf | `_quellen/handbuecher/GIXXER250_SF250_Owner_Manual_JP_2022.pdf` |
| Q35 | Handbuch TW | Gixxer 250 / Gixxer SF 250 Owner’s Manual Taiwan (GSX250RL/GSX250FRL; 169 S., PDF, chinesisch, Text auswertbar) | https://www.suzukimotor.com.tw/images/download/manual/manual_gixxer-250.pdf | `_quellen/handbuecher/GIXXER250_SF250_Owner_Manual_ZH-TW.pdf` |
| Q36 | Handbuch EN (PH) | V-Strom 250SX (DS250) Owner’s Manual, Suzuki Philippines (209 S., PDF, überwiegend gescannt; geprüfter Auszug als .txt) | https://mc.suzuki.com.ph/wp-content/uploads/2023/11/DS250-V-Strom-250SX.pdf | `_quellen/handbuecher/VStrom250SX_Owner_Manual_EN.pdf` |
| Q37 | Herstellerseite Global 2026 | GSX250R – Suzuki Motorcycle Global Salon 2026 (Spezifikation, 6 Farben) | https://www.globalsuzuki.com/motorcycle/smgs/products/2026gsx250r | `_quellen/archiv_seiten/global-2026-gsx250r.html` |
| Q38 | Herstellerseite Haojue | Haojue GSX250R-A – offizielle Spezifikationen (Schwestermodell; Scheiben 290/240 mm, Motor/Chassis) | https://en.haojue.com/NEWGSX250R/canshu.html | `_quellen/archiv_seiten/haojue-gsx250r-a-spezifikationen.html` |
| Q39 | Herstellerseite US 2021 | GSX250R ABS – Suzuki US 2021 (Nissin-Bremsen, Farben, Preis) | https://cycles.aws-prod.suzuki.com/sportbike/2021/gsx250r-abs | `_quellen/archiv_seiten/us-suzuki-2021-gsx250r-abs.html` |
| Q40 | Medienseite IN 2020–2026 | Suzuki Motorcycle India – Media Kit / Pressemitteilungen (u. a. Preise Gixxer 250/SF 250 2026, FFV-Start 2025, Farb-Updates) | https://www.suzukimotorcycle.co.in/media | `_quellen/archiv_seiten/in-suzuki-media-pressemitteilungen.html` |
| Q41 | Herstellerseite AU 2026 | Gixxer SF 250 – Suzuki Motorcycles Australia (MY26, 6.490 AUD ride away) | https://suzukimotorcycles.com.au/range/road/gixxer-sf-250 | `_quellen/archiv_seiten/au-suzuki-gixxer-sf-250-2026.html` |
| Q42 | Herstellerseite NZ | GSX250RL (Gixxer 250) – Suzuki New Zealand (LAMS, 4.999 NZD + ORC) | https://www.suzuki.co.nz/motorcycles/model/gsx250rl/lams | `_quellen/archiv_seiten/nz-suzuki-gsx250rl-lams.html` |
| Q43 | Pressemitteilung Global 17.01.2025 | Suzuki: Gixxer SF 250 mit E85-Flex-Fuel-Variante für Indien (Bharat Mobility 2025) | https://www.globalsuzuki.com/globalnews/2025/0117a.html | `_quellen/archiv_seiten/global-2025-01-17-gixxer-ffv.html` |
| Q44 | Rückruf JP 15.03.2018 | Suzuki Japan: Servicekampagne GSX250R / V-Strom 250 (Starterschalter rechts) | https://www.suzuki.co.jp/recall/motor/2018/0315/ | `_quellen/archiv_seiten/recalls/jp-recall-2018-03-15-gsx250r.html` |
| Q45 | Servicekampagne JP 21.08.2018 | Suzuki Japan: Servicekampagne GSX250R / V-Strom 250 (ECM/O2-Sensor-Fehldiagnose) | https://www.suzuki.co.jp/recall/motor/2018/0821 | `_quellen/archiv_seiten/recalls/jp-recall-2018-08-21-gsx250r.html` |
| Q46 | Rückruf JP 06.06.2019 | Suzuki Japan: Rückruf GSX250R (hinterer Bremslichtschalter) | https://www.suzuki.co.jp/recall/motor/2019/0606/ | `_quellen/archiv_seiten/recalls/jp-recall-2019-06-06-gsx250r.html` |
| Q47 | Rückruf JP 06.01.2021 | Suzuki Japan: Rückruf Gixxer 150 / Gixxer 250 / Gixxer SF 250 (Canister-Breatherschlauch) | https://www.suzuki.co.jp/recall/motor/2021/0106 | `_quellen/archiv_seiten/recalls/jp-recall-2021-01-06-gixxer250-sf250.html` |
| Q48 | Rückruf JP 29.05.2025 | Suzuki Japan: Rückruf V-Strom 250SX (Tacho/Display undicht) | https://www.suzuki.co.jp/recall/motor/2025/0529 | `_quellen/archiv_seiten/recalls/jp-recall-2025-05-29-vstrom250sx.html` |
| Q49 | Rückruf JP 17.07.2025 | Suzuki Japan: Rückruf V-Strom 250 / GSX250R (Tankeinfüllstutzen/Dichtfläche) | https://www.suzuki.co.jp/recall/motor/2025/0717 | `_quellen/archiv_seiten/recalls/jp-recall-2025-07-17-gsx250r-vstrom250.html` |
| Q50 | Rückruf JP 31.07.2025 | Suzuki Japan: Rückruf Gixxer 250 / Gixxer SF 250 (falscher hinterer Bremssattel) | https://www.suzuki.co.jp/recall/motor/2025/0731/ | `_quellen/archiv_seiten/recalls/jp-recall-2025-07-31-gixxer250-sf250.html` |
| Q51 | Rückruf TW 04.10.2022 | Suzuki Taiwan: Rückruf GIXXER/SF 250 (Auspuff-Endrohrwinkel) | https://www.suzukimotor.com.tw/recall/recall_detail_17.html | `_quellen/archiv_seiten/recalls/tw-recall-2022-10-04-gixxer250.html` |
| Q52 | Rückruf TW 15.09.2023 | Suzuki Taiwan: Rückruf GIXXER 250 (Nockenwelle, Wärmebehandlung) | https://www.suzukimotor.com.tw/recall/recall_detail_19.html | `_quellen/archiv_seiten/recalls/tw-recall-2023-09-15-gixxer250.html` |
| Q53 | Rückruf TW 10.09.2025 | Suzuki Taiwan: Rückruf GIXXER 250 (hinterer Bremssattelhalter/Sattel) | https://www.suzukimotor.com.tw/recall/recall_detail_21.html | `_quellen/archiv_seiten/recalls/tw-recall-2025-09-10-gixxer250.html` |
| Q54 | RAPEX EU 23.04.2021 | EU Safety Gate / Rappel Conso A12/00531/21: GSX250R – falsche Scheinwerferbirne kann brechen | https://rappel.conso.gouv.fr/fiche-rappel/48723/Rapex | `_quellen/archiv_seiten/recalls/eu-rapex-2021-gsx250r.html` |
| Q55 | Rückruf US 2019 | Suzuki US: Kundenbrief GSX250R hinterer Bremslichtschalter (Kampagne 2A90 / NHTSA 19V418000, 2018–2019) | https://suzukicycles.com/-/media/project/cycles/files/recalls/2018---2019-gsx250r-rear-brake-stop-lamp-customer-letter.pdf | — (nur URL) |
| Q56 | Servicekampagne US 2018 | NHTSA / Suzuki US: Kundenbrief GSX250R Starterschalter (Kampagne 2A82) | https://static.nhtsa.gov/odi/tsbs/2018/MC-10133215-9999.pdf | — (nur URL) |
| Q57 | Rückruf US 2020/2021 | Suzuki US: Kundenbrief GSX250R/RRZ Scheinwerferbirne (NHTSA 20V612000) | https://suzukicycles.com/-/media/project/cycles/files/recalls/gsx250rrzl8-headlamp-bulb-customer-notice.pdf | — (nur URL) |
| Q58 | Rückruf Kanada 2019 | Transport Canada 2019271 – Suzuki GSX250R hinterer Bremslichtschalter | https://recalls-rappels.canada.ca/en/alert-recall/transport-canada-recall-2019271 | — (nur URL) |
| Q59 | Rückruf AU 2019 | Vehicle Recalls Australia REC-001246 – Suzuki GSX250R (Bremslichtschalter; Website am 27.12.2026 nicht erreichbar) | https://www.vehiclerecalls.gov.au/recalls/rec-001246 | — (nur URL) |
| Q60 | Rückruf MY 17.09.2025 | Suzuki Malaysia: Rückruf Gixxer 250 / Gixxer SF 250 (hinterer Bremssattel; Seite für automatisierte Abrufe gesperrt, HTTP 403) | https://www.suzuki.com.my/post/recall-program-for-suzuki-gixxer-250-and-gixxer-sf-250-inspection-replacement-for-rear-brake-caliper | — (nur URL) |
| Q61 | Handbuch CN (GSX250R-A) | GSX250R-A Wartungshandbuch/Ausgabe China (PDF auf 58moto.com; Wartungstabelle mit Ventilspiel Einlass 0,05–0,10 mm / Auslass 0,17–0,22 mm; Drittanbieter-Host, nur URL) | https://imgs3.58moto.com/file/20240222/20240222143134_ez4f.pdf | — (nur URL) |
| Q62 | Test (AU) | Australian Motorcycle News: Suzuki Gixxer 250 & Gixxer SF 250 – Test/Specs (41-mm-Gabel, Federweg 120/133 mm; Radstand Gixxer 250 1340 mm, SF 250 1345 mm; Nachlauf 95/96 mm; Drittanbieter, nur URL) | https://amcn.com.au/editorial/suzuki-gixxer-250-gixxer-sf-250 | — (nur URL) |
| Q63 | Test (JP) | Motor Fan: Suzuki V-Strom 250SX 1000-km-Test (Federweg vorn 120 mm, hinten 143,7 mm; Gixxer 250 hinten 132 mm; Drittanbieter, nur URL) | https://motor-fan.jp/article/103727 | — (nur URL) |
| Q64 | Fachmedium (TW) | Supermoto8: Suzuki V-Strom 250SX – Vorstellung/Test (ByBre vorn 2-Kolben-Sattel mit 310-mm-Scheibe, hinten 1-Kolben mit 240 mm; 26,5 PS, 167 kg; Drittanbieter, nur URL) | https://www.supermoto8.com/articles/11600 | — (nur URL) |
| Q65 | Fachmedium (JP) | GoRide: V-Strom 250SX Test (japanische Serienreifen Maxxis semi-block; Schwinge +48 mm, Radstand 1345 → 1440 mm; Drittanbieter, nur URL) | https://goride.co.jp/2023/10/05/%e3%83%88%e3%83%ac%e3%83%bc%e3%83%ab%e4%b9%97%e3%82%8a%e3%81%8c%e8%a6%8b%e3%81%9fv-%e3%82%b9%e3%83%88%e3%83%ad%e3%83%bc%e3%83%a0250sx | — (nur URL) |
| Q66 | Typdaten (JP) | BikeBros-Katalog: Suzuki V-Strom 250SX 2026 (8BK-EL11L) – japanische Typdaten (Kette 520, 114 Glieder; Zündkerze MR8E-9; Batterie YTX7L-BS 12 V 6 Ah; Öl 1,18/1,2/1,8 l; Drittanbieter, nur URL) | https://www.bikebros.co.jp/catalog/3/999_100 | — (nur URL) |
<!-- QUELLEN:END -->

---

<a id="s8"></a>
## 8. Bildindex

Vollständiger Index aller **122 Bilder** aus `manifest.json`. „Original“ ist die Auflösung des Quellbilds, „Archiv“ die Auflösung der JPEG-Datei im Archiv. Titel, ausführliche Notizen (Karosserie, Dekor, Auspuff, Räder usw.) und die **Original-URL jedes Bildes** (`source`) stehen pro Bild in `manifest.json` unter `bilder[]`; die Quellseiten/-PDFs sind in Abschnitt 7 aufgeführt.

<!-- BILDINDEX:START -->
### 8.1 Suzuki GSX250R (33 Bilder)

| # | Datei | Farbe | Ansicht | Jahr | Original px | Archiv px |
|---:|---|---|---|---:|---:|---:|
| 1 | [2026-gsx250r-qhv-studio-001.jpg](01-suzuki-gsx250r/images/2026-gsx250r-qhv-studio-001.jpg) | Triton Blue Metallic No.2 (QHV) | Studio/Freisteller | 2026 | 900×570 | 900×570 |
| 2 | [2026-gsx250r-qhv-studio-002.jpg](01-suzuki-gsx250r/images/2026-gsx250r-qhv-studio-002.jpg) | Triton Blue Metallic No.2 (QHV) | Studio/Freisteller | 2026 | 540×324 | 540×324 |
| 3 | [2026-gsx250r-qhw-studio-003.jpg](01-suzuki-gsx250r/images/2026-gsx250r-qhw-studio-003.jpg) | Pearl Glacier White No.2 (QHW) | Studio/Freisteller | 2026 | 540×324 | 540×324 |
| 4 | [2026-gsx250r-bkj-studio-004.jpg](01-suzuki-gsx250r/images/2026-gsx250r-bkj-studio-004.jpg) | Diamond Red Metallic / Pearl Nebular Black (BKJ) | Studio/Freisteller | 2026 | 540×324 | 540×324 |
| 5 | [2026-gsx250r-yay-studio-005.jpg](01-suzuki-gsx250r/images/2026-gsx250r-yay-studio-005.jpg) | Pearl Nebular Black (YAY) | Studio/Freisteller | 2026 | 540×324 | 540×324 |
| 6 | [2026-gsx250r-qhv-static-006.jpg](01-suzuki-gsx250r/images/2026-gsx250r-qhv-static-006.jpg) | Triton Blue Metallic No.2 (QHV) | Szene/Statik | 2026 | 8110×4961 | 2000×1223 |
| 7 | [2026-gsx250r-qhv-static-007.jpg](01-suzuki-gsx250r/images/2026-gsx250r-qhv-static-007.jpg) | Triton Blue Metallic No.2 (QHV) | Szene/Statik | 2026 | 1592×630 | 1592×630 |
| 8 | [2026-gsx250r-qhv-static-008.jpg](01-suzuki-gsx250r/images/2026-gsx250r-qhv-static-008.jpg) | Triton Blue Metallic No.2 (QHV) | Szene/Statik | 2026 | 1920×840 | 1920×840 |
| 9 | [2026-gsx250r-qhv-static-009.jpg](01-suzuki-gsx250r/images/2026-gsx250r-qhv-static-009.jpg) | Triton Blue Metallic No.2 (QHV) | Szene/Statik | 2026 | 1920×840 | 1920×840 |
| 10 | [2026-gsx250r-yay-action-010.jpg](01-suzuki-gsx250r/images/2026-gsx250r-yay-action-010.jpg) | Pearl Nebular Black (YAY) | Action | 2026 | 1150×613 | 1150×613 |
| 11 | [2026-gsx250r-qhv-action-011.jpg](01-suzuki-gsx250r/images/2026-gsx250r-qhv-action-011.jpg) | Triton Blue Metallic No.2 (QHV) | Action | 2026 | 960×576 | 960×576 |
| 12 | [2026-gsx250r-qhw-action-012.jpg](01-suzuki-gsx250r/images/2026-gsx250r-qhw-action-012.jpg) | Pearl Glacier White No.2 (QHW) | Action | 2026 | 1164×1191 | 1164×1191 |
| 13 | [2026-gsx250r-qhw-detail-013.jpg](01-suzuki-gsx250r/images/2026-gsx250r-qhw-detail-013.jpg) | Pearl Glacier White No.2 (QHW) | Detail | 2026 | 658×439 | 658×439 |
| 14 | [2026-gsx250r-neutral-detail-014.jpg](01-suzuki-gsx250r/images/2026-gsx250r-neutral-detail-014.jpg) | farbneutral | Detail | 2026 | 1021×721 | 1021×721 |
| 15 | [2026-gsx250r-neutral-detail-015.jpg](01-suzuki-gsx250r/images/2026-gsx250r-neutral-detail-015.jpg) | farbneutral | Detail | 2026 | 1269×846 | 1269×846 |
| 16 | [2026-gsx250r-neutral-detail-016.jpg](01-suzuki-gsx250r/images/2026-gsx250r-neutral-detail-016.jpg) | farbneutral | Detail | 2026 | 1018×573 | 1018×573 |
| 17 | [2026-gsx250r-neutral-detail-017.jpg](01-suzuki-gsx250r/images/2026-gsx250r-neutral-detail-017.jpg) | farbneutral | Detail | 2026 | 600×400 | 600×400 |
| 18 | [2016-gsx250r-qhv-studio-018.jpg](01-suzuki-gsx250r/images/2016-gsx250r-qhv-studio-018.jpg) | Triton Blue Metallic No.2 (QHV) | Studio/Freisteller | 2016 | 5616×3744 | 2000×1333 |
| 19 | [2016-gsx250r-qhv-studio-019.jpg](01-suzuki-gsx250r/images/2016-gsx250r-qhv-studio-019.jpg) | Triton Blue Metallic No.2 (QHV) | Studio/Freisteller | 2016 | 5616×3744 | 2000×1333 |
| 20 | [2017-gsx250r-qhv-studio-020.jpg](01-suzuki-gsx250r/images/2017-gsx250r-qhv-studio-020.jpg) | Triton Blue Metallic No.2 (QHV) | Studio/Freisteller | 2017 | 3000×2200 | 2000×1467 |
| 21 | [2017-gsx250r-qhv-studio-021.jpg](01-suzuki-gsx250r/images/2017-gsx250r-qhv-studio-021.jpg) | Triton Blue Metallic No.2 (QHV) | Studio/Freisteller | 2017 | 3000×2200 | 2000×1467 |
| 22 | [2016-gsx250r-yay-studio-022.jpg](01-suzuki-gsx250r/images/2016-gsx250r-yay-studio-022.jpg) | Pearl Nebular Black (YAY) | Studio/Freisteller | 2016 | 5616×3744 | 2000×1333 |
| 23 | [2016-gsx250r-yay-studio-023.jpg](01-suzuki-gsx250r/images/2016-gsx250r-yay-studio-023.jpg) | Pearl Nebular Black (YAY) | Studio/Freisteller | 2016 | 5616×3744 | 2000×1333 |
| 24 | [2016-gsx250r-yay-studio-024.jpg](01-suzuki-gsx250r/images/2016-gsx250r-yay-studio-024.jpg) | Pearl Nebular Black (YAY) | Studio/Freisteller | 2016 | 5616×3744 | 2000×1333 |
| 25 | [2017-gsx250r-yay-studio-025.jpg](01-suzuki-gsx250r/images/2017-gsx250r-yay-studio-025.jpg) | Pearl Nebular Black (YAY) | Studio/Freisteller | 2017 | 3000×2200 | 2000×1467 |
| 26 | [2017-gsx250r-yay-studio-026.jpg](01-suzuki-gsx250r/images/2017-gsx250r-yay-studio-026.jpg) | Pearl Nebular Black (YAY) | Studio/Freisteller | 2017 | 3000×2200 | 2000×1467 |
| 27 | [2016-gsx250r-yay-action-027.jpg](01-suzuki-gsx250r/images/2016-gsx250r-yay-action-027.jpg) | Pearl Nebular Black (YAY) | Action | 2016 | 4176×2784 | 2000×1333 |
| 28 | [2016-gsx250r-yay-action-028.jpg](01-suzuki-gsx250r/images/2016-gsx250r-yay-action-028.jpg) | Pearl Nebular Black (YAY) | Action | 2016 | 4896×3264 | 2000×1333 |
| 29 | [2016-gsx250r-yay-action-029.jpg](01-suzuki-gsx250r/images/2016-gsx250r-yay-action-029.jpg) | Pearl Nebular Black (YAY) | Action | 2016 | 4896×3264 | 2000×1333 |
| 30 | [2016-gsx250r-yay-static-030.jpg](01-suzuki-gsx250r/images/2016-gsx250r-yay-static-030.jpg) | Pearl Nebular Black (YAY) | Szene/Statik | 2016 | 1728×1172 | 1728×1172 |
| 31 | [2016-gsx250r-yay-action-031.jpg](01-suzuki-gsx250r/images/2016-gsx250r-yay-action-031.jpg) | Pearl Nebular Black (YAY) | Action | 2016 | 1642×1114 | 1642×1114 |
| 32 | [2016-gsx250r-neutral-detail-032.jpg](01-suzuki-gsx250r/images/2016-gsx250r-neutral-detail-032.jpg) | farbneutral | Detail | 2016 | 1182×851 | 1182×851 |
| 33 | [2020-gsx250r-qhv-studio-033.jpg](01-suzuki-gsx250r/images/2020-gsx250r-qhv-studio-033.jpg) | Triton Blue Metallic No.2 (QHV) | Studio/Freisteller | 2020 | 862×690 | 862×690 |

### 8.2 Suzuki Gixxer SF 250 (24 Bilder)

| # | Datei | Farbe | Ansicht | Jahr | Original px | Archiv px |
|---:|---|---|---|---:|---:|---:|
| 1 | [2026-gixxer-sf-250-agq-studio-001.jpg](02-suzuki-gixxer-sf-250/images/2026-gixxer-sf-250-agq-studio-001.jpg) | Triton Blue Metallic / Pearl Glacier White (AGQ) | Studio/Freisteller | 2026 | 540×324 | 540×324 |
| 2 | [2026-gixxer-sf-250-ddg-studio-002.jpg](02-suzuki-gixxer-sf-250/images/2026-gixxer-sf-250-ddg-studio-002.jpg) | Pearl Glacier White / Mat Platinum Silver Metallic No.2 (DDG) | Studio/Freisteller | 2026 | 540×324 | 540×324 |
| 3 | [2026-gixxer-sf-250-yvb-studio-003.jpg](02-suzuki-gixxer-sf-250/images/2026-gixxer-sf-250-yvb-studio-003.jpg) | Glass Sparkle Black (YVB) | Studio/Freisteller | 2026 | 540×324 | 540×324 |
| 4 | [2026-gixxer-sf-250-agq-static-004.jpg](02-suzuki-gixxer-sf-250/images/2026-gixxer-sf-250-agq-static-004.jpg) | Triton Blue Metallic / Pearl Glacier White (AGQ) | Szene/Statik | 2026 | 1787×1273 | 1787×1273 |
| 5 | [2026-gixxer-sf-250-agq-static-005.jpg](02-suzuki-gixxer-sf-250/images/2026-gixxer-sf-250-agq-static-005.jpg) | Triton Blue Metallic / Pearl Glacier White (AGQ) | Szene/Statik | 2026 | 1386×476 | 1386×476 |
| 6 | [2026-gixxer-sf-250-ddg-static-006.jpg](02-suzuki-gixxer-sf-250/images/2026-gixxer-sf-250-ddg-static-006.jpg) | Pearl Glacier White / Mat Platinum Silver Metallic No.2 (DDG) | Szene/Statik | 2026 | 1679×1063 | 1679×1063 |
| 7 | [2026-gixxer-sf-250-agq-action-007.jpg](02-suzuki-gixxer-sf-250/images/2026-gixxer-sf-250-agq-action-007.jpg) | Triton Blue Metallic / Pearl Glacier White (AGQ) | Action | 2026 | 1899×1134 | 1899×1134 |
| 8 | [2026-gixxer-sf-250-agq-static-008.jpg](02-suzuki-gixxer-sf-250/images/2026-gixxer-sf-250-agq-static-008.jpg) | Triton Blue Metallic / Pearl Glacier White (AGQ) | Szene/Statik | 2026 | 591×404 | 591×404 |
| 9 | [2026-gixxer-sf-250-neutral-detail-009.jpg](02-suzuki-gixxer-sf-250/images/2026-gixxer-sf-250-neutral-detail-009.jpg) | farbneutral | Detail | 2026 | 722×360 | 722×360 |
| 10 | [2026-gixxer-sf-250-agq-static-010.jpg](02-suzuki-gixxer-sf-250/images/2026-gixxer-sf-250-agq-static-010.jpg) | Triton Blue Metallic / Pearl Glacier White (AGQ) | Szene/Statik | 2026 | 1920×840 | 1920×840 |
| 11 | [2026-gixxer-sf-250-agq-action-011.jpg](02-suzuki-gixxer-sf-250/images/2026-gixxer-sf-250-agq-action-011.jpg) | Triton Blue Metallic / Pearl Glacier White (AGQ) | Action | 2026 | 1920×840 | 1920×840 |
| 12 | [2026-gixxer-sf-250-agq-detail-012.jpg](02-suzuki-gixxer-sf-250/images/2026-gixxer-sf-250-agq-detail-012.jpg) | Triton Blue Metallic / Pearl Glacier White (AGQ) | Detail | 2026 | 1920×840 | 1920×840 |
| 13 | [2026-gixxer-sf-250-ddg-detail-013.jpg](02-suzuki-gixxer-sf-250/images/2026-gixxer-sf-250-ddg-detail-013.jpg) | Pearl Glacier White / Mat Platinum Silver Metallic No.2 (DDG) | Detail | 2026 | 1523×880 | 1523×880 |
| 14 | [2026-gixxer-sf-250-ddg-action-014.jpg](02-suzuki-gixxer-sf-250/images/2026-gixxer-sf-250-ddg-action-014.jpg) | Pearl Glacier White / Mat Platinum Silver Metallic No.2 (DDG) | Action | 2026 | 1395×926 | 1395×926 |
| 15 | [2026-gixxer-sf-250-ddg-action-015.jpg](02-suzuki-gixxer-sf-250/images/2026-gixxer-sf-250-ddg-action-015.jpg) | Pearl Glacier White / Mat Platinum Silver Metallic No.2 (DDG) | Action | 2026 | 1326×868 | 1326×868 |
| 16 | [2026-gixxer-sf-250-ddg-action-016.jpg](02-suzuki-gixxer-sf-250/images/2026-gixxer-sf-250-ddg-action-016.jpg) | Pearl Glacier White / Mat Platinum Silver Metallic No.2 (DDG) | Action | 2026 | 1334×819 | 1334×819 |
| 17 | [2026-gixxer-sf-250-ddg-detail-017.jpg](02-suzuki-gixxer-sf-250/images/2026-gixxer-sf-250-ddg-detail-017.jpg) | Pearl Glacier White / Mat Platinum Silver Metallic No.2 (DDG) | Detail | 2026 | 1307×950 | 1307×950 |
| 18 | [2026-gixxer-sf-250-ddg-static-018.jpg](02-suzuki-gixxer-sf-250/images/2026-gixxer-sf-250-ddg-static-018.jpg) | Pearl Glacier White / Mat Platinum Silver Metallic No.2 (DDG) | Szene/Statik | 2026 | 994×559 | 994×559 |
| 19 | [2023-gixxer-sf-250-motogp-static-019.jpg](02-suzuki-gixxer-sf-250/images/2023-gixxer-sf-250-motogp-static-019.jpg) | MotoGP-Edition 2023 (Malaysia) (Historisch) | Szene/Statik | 2023 | 3508×2480 | 2000×1414 |
| 20 | [2023-gixxer-sf-250-motogp-studio-020.jpg](02-suzuki-gixxer-sf-250/images/2023-gixxer-sf-250-motogp-studio-020.jpg) | MotoGP-Edition 2023 (Malaysia) (Historisch) | Studio/Freisteller | 2023 | 3397×5232 | 1299×2000 |
| 21 | [2023-gixxer-sf-250-motogp-studio-021.jpg](02-suzuki-gixxer-sf-250/images/2023-gixxer-sf-250-motogp-studio-021.jpg) | MotoGP-Edition 2023 (Malaysia) (Historisch) | Studio/Freisteller | 2023 | 2290×4613 | 993×2000 |
| 22 | [2023-gixxer-sf-250-motogp-detail-022.jpg](02-suzuki-gixxer-sf-250/images/2023-gixxer-sf-250-motogp-detail-022.jpg) | MotoGP-Edition 2023 (Malaysia) (Historisch) | Detail | 2023 | 700×984 | 700×984 |
| 23 | [2023-gixxer-sf-250-yvb-studio-023.jpg](02-suzuki-gixxer-sf-250/images/2023-gixxer-sf-250-yvb-studio-023.jpg) | Glass Sparkle Black (YVB) | Studio/Freisteller | 2023 | 800×491 | 800×491 |
| 24 | [2023-gixxer-sf-250-motogp-studio-024.jpg](02-suzuki-gixxer-sf-250/images/2023-gixxer-sf-250-motogp-studio-024.jpg) | MotoGP-Edition 2023 (Malaysia) (Historisch) | Studio/Freisteller | 2023 | 961×597 | 961×597 |

### 8.3 Suzuki Gixxer 250 (25 Bilder)

| # | Datei | Farbe | Ansicht | Jahr | Original px | Archiv px |
|---:|---|---|---|---:|---:|---:|
| 1 | [2026-gixxer-250-kel-studio-001.jpg](03-suzuki-gixxer-250/images/2026-gixxer-250-kel-studio-001.jpg) | Glass Sparkle Black / Triton Blue Metallic (KEL) | Studio/Freisteller | 2026 | 900×570 | 900×570 |
| 2 | [2026-gixxer-250-kel-studio-002.jpg](03-suzuki-gixxer-250/images/2026-gixxer-250-kel-studio-002.jpg) | Glass Sparkle Black / Triton Blue Metallic (KEL) | Studio/Freisteller | 2026 | 540×324 | 540×324 |
| 3 | [2026-gixxer-250-ddg-studio-003.jpg](03-suzuki-gixxer-250/images/2026-gixxer-250-ddg-studio-003.jpg) | Pearl Glacier White / Mat Platinum Silver Metallic No.2 (DDG) | Studio/Freisteller | 2026 | 540×324 | 540×324 |
| 4 | [2026-gixxer-250-yvb-studio-004.jpg](03-suzuki-gixxer-250/images/2026-gixxer-250-yvb-studio-004.jpg) | Glass Sparkle Black (YVB) | Studio/Freisteller | 2026 | 540×324 | 540×324 |
| 5 | [2026-gixxer-250-ddg-static-005.jpg](03-suzuki-gixxer-250/images/2026-gixxer-250-ddg-static-005.jpg) | Pearl Glacier White / Mat Platinum Silver Metallic No.2 (DDG) | Szene/Statik | 2026 | 1864×1104 | 1864×1104 |
| 6 | [2026-gixxer-250-kel-action-006.jpg](03-suzuki-gixxer-250/images/2026-gixxer-250-kel-action-006.jpg) | Glass Sparkle Black / Triton Blue Metallic (KEL) | Action | 2026 | 1589×1059 | 1589×1059 |
| 7 | [2026-gixxer-250-kel-static-007.jpg](03-suzuki-gixxer-250/images/2026-gixxer-250-kel-static-007.jpg) | Glass Sparkle Black / Triton Blue Metallic (KEL) | Szene/Statik | 2026 | 615×408 | 615×408 |
| 8 | [2026-gixxer-250-kel-action-008.jpg](03-suzuki-gixxer-250/images/2026-gixxer-250-kel-action-008.jpg) | Glass Sparkle Black / Triton Blue Metallic (KEL) | Action | 2026 | 1920×840 | 1920×840 |
| 9 | [2026-gixxer-250-kel-static-009.jpg](03-suzuki-gixxer-250/images/2026-gixxer-250-kel-static-009.jpg) | Glass Sparkle Black / Triton Blue Metallic (KEL) | Szene/Statik | 2026 | 1920×840 | 1920×840 |
| 10 | [2026-gixxer-250-kel-action-010.jpg](03-suzuki-gixxer-250/images/2026-gixxer-250-kel-action-010.jpg) | Glass Sparkle Black / Triton Blue Metallic (KEL) | Action | 2026 | 1150×613 | 1150×613 |
| 11 | [2026-gixxer-250-kel-detail-011.jpg](03-suzuki-gixxer-250/images/2026-gixxer-250-kel-detail-011.jpg) | Glass Sparkle Black / Triton Blue Metallic (KEL) | Detail | 2026 | 600×364 | 600×364 |
| 12 | [2026-gixxer-250-neutral-detail-012.jpg](03-suzuki-gixxer-250/images/2026-gixxer-250-neutral-detail-012.jpg) | farbneutral | Detail | 2026 | 600×364 | 600×364 |
| 13 | [2026-gixxer-250-kel-detail-013.jpg](03-suzuki-gixxer-250/images/2026-gixxer-250-kel-detail-013.jpg) | Glass Sparkle Black / Triton Blue Metallic (KEL) | Detail | 2026 | 600×364 | 600×364 |
| 14 | [2026-gixxer-250-neutral-detail-014.jpg](03-suzuki-gixxer-250/images/2026-gixxer-250-neutral-detail-014.jpg) | farbneutral | Detail | 2026 | 600×364 | 600×364 |
| 15 | [2026-gixxer-250-kel-detail-015.jpg](03-suzuki-gixxer-250/images/2026-gixxer-250-kel-detail-015.jpg) | Glass Sparkle Black / Triton Blue Metallic (KEL) | Detail | 2026 | 600×364 | 600×364 |
| 16 | [2026-gixxer-250-kel-detail-016.jpg](03-suzuki-gixxer-250/images/2026-gixxer-250-kel-detail-016.jpg) | Glass Sparkle Black / Triton Blue Metallic (KEL) | Detail | 2026 | 600×364 | 600×364 |
| 17 | [2026-gixxer-250-neutral-detail-017.jpg](03-suzuki-gixxer-250/images/2026-gixxer-250-neutral-detail-017.jpg) | farbneutral | Detail | 2026 | 600×364 | 600×364 |
| 18 | [2023-gixxer-250-kel-static-018.jpg](03-suzuki-gixxer-250/images/2023-gixxer-250-kel-static-018.jpg) | Glass Sparkle Black / Triton Blue Metallic (KEL) | Szene/Statik | 2023 | 3508×2480 | 2000×1414 |
| 19 | [2023-gixxer-250-kel-studio-019.jpg](03-suzuki-gixxer-250/images/2023-gixxer-250-kel-studio-019.jpg) | Glass Sparkle Black / Triton Blue Metallic (KEL) | Studio/Freisteller | 2023 | 3016×4934 | 1223×2000 |
| 20 | [2023-gixxer-250-neutral-detail-020.jpg](03-suzuki-gixxer-250/images/2023-gixxer-250-neutral-detail-020.jpg) | farbneutral | Detail | 2023 | 700×501 | 700×501 |
| 21 | [2023-gixxer-250-kel-detail-021.jpg](03-suzuki-gixxer-250/images/2023-gixxer-250-kel-detail-021.jpg) | Glass Sparkle Black / Triton Blue Metallic (KEL) | Detail | 2023 | 800×895 | 800×895 |
| 22 | [2023-gixxer-250-kel-studio-022.jpg](03-suzuki-gixxer-250/images/2023-gixxer-250-kel-studio-022.jpg) | Glass Sparkle Black / Triton Blue Metallic (KEL) | Studio/Freisteller | 2023 | 2141×4293 | 997×2000 |
| 23 | [2023-gixxer-250-yvb-studio-023.jpg](03-suzuki-gixxer-250/images/2023-gixxer-250-yvb-studio-023.jpg) | Glass Sparkle Black (YVB) | Studio/Freisteller | 2023 | 1000×696 | 1000×696 |
| 24 | [2023-gixxer-250-kel-studio-024.jpg](03-suzuki-gixxer-250/images/2023-gixxer-250-kel-studio-024.jpg) | Glass Sparkle Black / Triton Blue Metallic (KEL) | Studio/Freisteller | 2023 | 1000×711 | 1000×711 |
| 25 | [2026-gixxer-250-kel-studio-025.jpg](03-suzuki-gixxer-250/images/2026-gixxer-250-kel-studio-025.jpg) | Glass Sparkle Black / Triton Blue Metallic (KEL) | Studio/Freisteller | 2026 | 650×428 | 650×428 |

### 8.4 Suzuki V-Strom 250SX (40 Bilder)

| # | Datei | Farbe | Ansicht | Jahr | Original px | Archiv px |
|---:|---|---|---|---:|---:|---:|
| 1 | [2026-v-strom-250sx-bt1-studio-001.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-studio-001.jpg) | Champion Yellow No.2 / Glass Sparkle Black (BT1) | Studio/Freisteller | 2026 | 900×570 | 900×570 |
| 2 | [2026-v-strom-250sx-bt1-studio-002.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-studio-002.jpg) | Champion Yellow No.2 / Glass Sparkle Black (BT1) | Studio/Freisteller | 2026 | 540×324 | 540×324 |
| 3 | [2026-v-strom-250sx-db5-studio-003.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-db5-studio-003.jpg) | Pearl Fresh Blue / Glass Sparkle Black (DB5) | Studio/Freisteller | 2026 | 540×324 | 540×324 |
| 4 | [2026-v-strom-250sx-yvb-studio-004.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-yvb-studio-004.jpg) | Glass Sparkle Black (YVB) | Studio/Freisteller | 2026 | 540×324 | 540×324 |
| 5 | [2026-v-strom-250sx-bt1-static-005.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-static-005.jpg) | Champion Yellow No.2 / Glass Sparkle Black (BT1) | Szene/Statik | 2026 | 2697×1323 | 2000×981 |
| 6 | [2026-v-strom-250sx-bt1-action-006.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-action-006.jpg) | Champion Yellow No.2 / Glass Sparkle Black (BT1) | Action | 2026 | 1308×730 | 1308×730 |
| 7 | [2026-v-strom-250sx-bt1-action-007.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-action-007.jpg) | Champion Yellow No.2 / Glass Sparkle Black (BT1) | Action | 2026 | 1394×749 | 1394×749 |
| 8 | [2026-v-strom-250sx-bt1-action-008.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-action-008.jpg) | Champion Yellow No.2 / Glass Sparkle Black (BT1) | Action | 2026 | 1366×745 | 1366×745 |
| 9 | [2026-v-strom-250sx-neutral-detail-009.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-neutral-detail-009.jpg) | farbneutral | Detail | 2026 | 1114×672 | 1114×672 |
| 10 | [2026-v-strom-250sx-bt1-action-010.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-action-010.jpg) | Champion Yellow No.2 / Glass Sparkle Black (BT1) | Action | 2026 | 1920×840 | 1920×840 |
| 11 | [2026-v-strom-250sx-bt1-static-011.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-static-011.jpg) | Champion Yellow No.2 / Glass Sparkle Black (BT1) | Szene/Statik | 2026 | 1920×840 | 1920×840 |
| 12 | [2026-v-strom-250sx-db5-action-012.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-db5-action-012.jpg) | Pearl Fresh Blue / Glass Sparkle Black (DB5) | Action | 2026 | 6096×3968 | 2000×1302 |
| 13 | [2026-v-strom-250sx-db5-action-013.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-db5-action-013.jpg) | Pearl Fresh Blue / Glass Sparkle Black (DB5) | Action | 2026 | 4201×2877 | 2000×1370 |
| 14 | [2026-v-strom-250sx-db5-action-014.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-db5-action-014.jpg) | Pearl Fresh Blue / Glass Sparkle Black (DB5) | Action | 2026 | 4201×2877 | 2000×1370 |
| 15 | [2026-v-strom-250sx-db5-action-015.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-db5-action-015.jpg) | Pearl Fresh Blue / Glass Sparkle Black (DB5) | Action | 2026 | 4201×2877 | 2000×1370 |
| 16 | [2026-v-strom-250sx-db5-studio-016.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-db5-studio-016.jpg) | Pearl Fresh Blue / Glass Sparkle Black (DB5) | Studio/Freisteller | 2026 | 2848×1898 | 2000×1333 |
| 17 | [2026-v-strom-250sx-db5-studio-017.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-db5-studio-017.jpg) | Pearl Fresh Blue / Glass Sparkle Black (DB5) | Studio/Freisteller | 2026 | 1255×880 | 1255×880 |
| 18 | [2026-v-strom-250sx-bt1-studio-018.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-studio-018.jpg) | Champion Yellow No.2 / Glass Sparkle Black (BT1) | Studio/Freisteller | 2026 | 1632×1080 | 1632×1080 |
| 19 | [2026-v-strom-250sx-bt1-detail-019.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-detail-019.jpg) | Champion Yellow No.2 / Glass Sparkle Black (BT1) | Detail | 2026 | 725×484 | 725×484 |
| 20 | [2026-v-strom-250sx-bt1-detail-020.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-detail-020.jpg) | Champion Yellow No.2 / Glass Sparkle Black (BT1) | Detail | 2026 | 725×484 | 725×484 |
| 21 | [2026-v-strom-250sx-bt1-detail-021.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-detail-021.jpg) | Champion Yellow No.2 / Glass Sparkle Black (BT1) | Detail | 2026 | 725×484 | 725×484 |
| 22 | [2026-v-strom-250sx-bt1-detail-022.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-detail-022.jpg) | Champion Yellow No.2 / Glass Sparkle Black (BT1) | Detail | 2026 | 725×484 | 725×484 |
| 23 | [2026-v-strom-250sx-bt1-detail-023.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-detail-023.jpg) | Champion Yellow No.2 / Glass Sparkle Black (BT1) | Detail | 2026 | 725×484 | 725×484 |
| 24 | [2026-v-strom-250sx-bt1-action-024.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-action-024.jpg) | Champion Yellow No.2 / Glass Sparkle Black (BT1) | Action | 2026 | 4659×2621 | 2000×1125 |
| 25 | [2026-v-strom-250sx-bt1-detail-025.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-detail-025.jpg) | Champion Yellow No.2 / Glass Sparkle Black (BT1) | Detail | 2026 | 1858×1239 | 1858×1239 |
| 26 | [2026-v-strom-250sx-bt1-detail-027.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-detail-027.jpg) | Champion Yellow No.2 / Glass Sparkle Black (BT1) | Detail | 2026 | 611×494 | 611×494 |
| 27 | [2026-v-strom-250sx-bt1-static-028.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-static-028.jpg) | Champion Yellow No.2 / Glass Sparkle Black (BT1) | Szene/Statik | 2026 | 1902×1266 | 1902×1266 |
| 28 | [2026-v-strom-250sx-db5-action-029.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-db5-action-029.jpg) | Pearl Fresh Blue / Glass Sparkle Black (DB5) | Action | 2026 | 5000×2813 | 2000×1125 |
| 29 | [2026-v-strom-250sx-db5-detail-030.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-db5-detail-030.jpg) | Pearl Fresh Blue / Glass Sparkle Black (DB5) | Detail | 2026 | 686×457 | 686×457 |
| 30 | [2026-v-strom-250sx-neutral-detail-031.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-neutral-detail-031.jpg) | farbneutral | Detail | 2026 | 699×467 | 699×467 |
| 31 | [2026-v-strom-250sx-db5-detail-032.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-db5-detail-032.jpg) | Pearl Fresh Blue / Glass Sparkle Black (DB5) | Detail | 2026 | 734×489 | 734×489 |
| 32 | [2026-v-strom-250sx-db5-detail-033.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-db5-detail-033.jpg) | Pearl Fresh Blue / Glass Sparkle Black (DB5) | Detail | 2026 | 784×523 | 784×523 |
| 33 | [2026-v-strom-250sx-neutral-detail-034.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-neutral-detail-034.jpg) | farbneutral | Detail | 2026 | 904×509 | 904×509 |
| 34 | [2026-v-strom-250sx-bt1-action-035.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-action-035.jpg) | Champion Yellow No.2 / Glass Sparkle Black (BT1) | Action | 2026 | 2560×1707 | 2000×1334 |
| 35 | [2026-v-strom-250sx-bt1-action-036.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-action-036.jpg) | Champion Yellow No.2 / Glass Sparkle Black (BT1) | Action | 2026 | 1600×1067 | 1600×1067 |
| 36 | [2026-v-strom-250sx-bt1-action-037.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-action-037.jpg) | Champion Yellow No.2 / Glass Sparkle Black (BT1) | Action | 2026 | 1400×1600 | 1400×1600 |
| 37 | [2026-v-strom-250sx-bt1-static-038.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-static-038.jpg) | Champion Yellow No.2 / Glass Sparkle Black (BT1) | Szene/Statik | 2026 | 1600×1067 | 1600×1067 |
| 38 | [2022-v-strom-250sx-yww-studio-039.jpg](04-suzuki-v-strom-250sx/images/2022-v-strom-250sx-yww-studio-039.jpg) | Pearl Glacier White / Metallic Matte Stellar Blue (YWW/YUA) | Studio/Freisteller | 2022 | 730×490 | 730×490 |
| 39 | [2026-v-strom-250sx-yww-action-040.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-yww-action-040.jpg) | Pearl Glacier White / Metallic Matte Stellar Blue (YWW/YUA) | Action | 2026 | 1077×678 | 1077×678 |
| 40 | [2026-v-strom-250sx-bt1-action-041.jpg](04-suzuki-v-strom-250sx/images/2026-v-strom-250sx-bt1-action-041.jpg) | Champion Yellow No.2 / Glass Sparkle Black (BT1) | Action | 2026 | 1772×1240 | 1772×1240 |
<!-- BILDINDEX:END -->

---

## 9. Prüfprotokoll und Änderungshistorie

| Datum | Prüfung / Änderung | Ergebnis |
|---|---|---|
| 27.12.2026 | Ordnerstruktur angelegt, 123 Bilder aus offiziellen Quellen geladen und konvertiert (JPEG RGB, max. 2000 px, q88); danach 1 Duplikat entfernt | 33 GSX250R, 24 SF 250, 25 Gixxer 250, 40 V-Strom 250SX = **122 eindeutige Bilder**; alle RGB/JPEG, max. 2000 px |
| 27.12.2026 | Quellen archiviert (12 HTML-Snapshots, 7 PDFs + Textauszüge, GSX-Handbuch) und gegen `manifest.json` geprüft | Alle lokalen Pfade vorhanden; Quellen ohne lokale Datei sind als „nur URL“ gekennzeichnet |
| 27.12.2026 | `manifest.json` aus `selection.json` + Bildordnern erzeugt; Schema, Pfade, Pixelmaße, Quellen-URLs geprüft | 4 Modelle, 122 Bilder, 30 Quellen, 0 Fehler; `build_manifest.py` + `build_dossier_tables.py` reproduzierbar |
| 27.12.2026 | Deckblatt + 4 Kontaktbögen aus Manifest/Bildern erzeugt und visuell geprüft; Texte ASCII-transliteriert (keine Unicode-Schriften in der Build-Umgebung) | 5 JPEGs in `00-uebersicht/`; Umlaute in Bildtexten als ae/oe/ue; Kontaktbogen-Labels zeigen den vollständigen Dateinamen |
| 27.12.2026 | Indien-Freisteller der V-Strom 250SX (Alpha-Masken) auf Weiß neu zusammengesetzt | 5 Bilder (BT1-Studio 018, DB5-Action 013/015, DB5-Studio 016, Neutral-Detail 034) ohne schwarzen Hintergrund |
| 27.12.2026 | `git status` / `git diff` | Nur `?? research/` (später nach `Motorradteile/suzuki-250/` verschoben); bestehende Dateien, Code, Website und Datenbank unverändert |
| 27.12.2026 | Audit-Fix: doppeltes V-Strom-Bild (`bt1-action-026` = `bt1-static-028`, SHA-256 identisch) aus `selection.json` und Bildordner entfernt; Hash-Prüfung aller 122 Dateien | 122 eindeutige Motive, 0 Duplikate; Kontaktbogen 04, Manifest und Bildindex neu erzeugt |
| 27.12.2026 | Audit-Fix: unbelegten V-Strom-250SX-Scheibendurchmesser (300 mm) entfernt; „seit 2020“ → „nach 2020“; GSX-Tank (Factsheet 15,0 l vs. Katalog 2020 15,4 l) korrigiert; Quellenbeschreibung (7 PDFs, 6 mit TXT + 1 TXT-Auszug) präzisiert | Manifest, README und Dossier konsistent; Tank-Konflikt in 6.1 dokumentiert |
| 27.12.2026 | Audit-Fix: Kontaktbogen-Labels auf vollständige Dateinamen umgestellt; ungenutzten Code entfernt; `build_dossier_tables.py` ergänzt und ausgeführt | Übersichten neu erzeugt; Quellenverzeichnis + Bildindex per Skript reproduzierbar |
| 27.12.2026 | Unabhängiger Audit (einmalig, `freebuff-auditor`) | Bestanden mit Auflagen: Bilder, Pfade/Links/Tabellen, Build-Reproduzierbarkeit und Abgrenzung bestätigt. Befunde (V-Strom 300 mm unbelegt, doppeltes V-Strom-Bild, EU-Tank 15,0 vs. 15,4 l, „seit 2020“, Kontaktbogen-Labels, fehlendes Dossier-Tabellenskript) alle behoben und nachgeprüft. |
| 27.12.2026 | Tiefenrecherche: 3 Web-Recherchen + eigene Quellenprüfung; 7 Owner’s Manuals, 9 Broschüren/Kataloge/Factsheets, 20 Herstellerseiten/Pressemitteilungen, 11 Rückrufseiten geladen und ausgewertet | 60 Quellen (Q1–Q60), 47 mit lokaler Datei; Federwege, Scheiben, Reifendruck, Zündkerze, Öl, Kette, Batterie, Drehmomente, Wartung, Zubehör und Rückrufe ergänzt |
| 27.12.2026 | GSX250R-Verdichtung geprüft: Factsheet 11,0 : 1 gegen JP 2026/Global 2026/Haojue/EU-Handbuch L8 (11,5 : 1) | 11,5 : 1 als Standard; 11,0 : 1 als Konflikt dokumentiert (6.1 Nr. 3) |
| 27.12.2026 | Scheinwerfer/Blinker geprüft: JP 2026 LED vs. EU L8/US 2018 H4; Blinker aller Modelle Glühlampen 12 V 10 W (US 21 W) | Falsche Angabe „LED-Blinker“ in Manifest/Dossier/README korrigiert |
| 27.12.2026 | V-Strom-250SX-Werte ergänzt (Scheiben 310/240 mm; 220 mm im JP-Katalog 2023; Reifendruck 150/200 kPa Export vs. 175/225 kPa JP-Drittanbieter; Kette 114 Glieder; GVWR 345 kg; Zubehör) | Konflikte in 6.1 dokumentiert; VStrom-Handbuch-Auszug als TXT angelegt |
| 27.12.2026 | `build_manifest.py` um Q31–Q60 und erweiterte Modelldaten (Service, Rückrufe, neue Felder) aktualisiert; Manifest neu gebaut; `build_dossier_tables.py` ausgeführt | 4 Modelle, 122 Bilder, 60 Quellen, 0 fehlende lokale Pfade; Quellenverzeichnis/Bildindex im Dossier neu erzeugt |
| 27.12.2026 | README.md und DOSSIER.md inhaltlich aktualisiert (1.1–1.4, 2.2–2.6, 3.1–3.3, 4.1–4.4, 5.4, 5.6, 5.8, 6.1–6.2, 9) | „30 Quellen“ → „60 Quellen“; alte Aussagen (11,0 : 1 EU, „nicht veröffentlicht“, „Servicewerte fehlen“) korrigiert |
| 27.12.2026 | Audit-Fix: letzte Stelle „EU L8: 11,0 : 1“ in 2.1 korrigiert; Tippfehler „Rahmender“ → „Rahmen der“; V-Strom-Gewicht um Philippinen ergänzt; doppelte Leerzeile entfernt; Drittanbieter-Belege als Q61–Q66 ergänzt (China-Handbuch GSX250R-A, AMCN, Motor Fan, Supermoto8, GoRide, BikeBros) | 66 Quellen (47 lokal, 19 nur URL); Gixxer/V-Strom-Ventilspiel und JP-Reifendruck V-Strom als öffentlich nicht nachprüfbar markiert; AMCN-Abweichung Radstand/Nachlauf in 6.1 Nr. 30 |
