# Yamaha 125 – Detaildossier (125 cm³)

**Stand:** 27.12.2026
**Gegenstand:** Yamaha WR125R · Yamaha R125 · Yamaha MT-125 · Yamaha XSR125 · Yamaha YZ125
**Zweck:** Vollständige technische, visuelle und konstruktive Referenz für die spätere Erstellung hochdetaillierter 3D-Modelle.
**Status:** Reine Recherche. Es wurde kein Code und keine Datei der Website geändert; alle Inhalte liegen neu unter `Motorradteile/yamaha-125/`. Das bestehende Rieju-Archiv `Motorradteile/rieju-mrt-50/` blieb unangetastet.

**Inhalt:** [1 Auftrag & Quellen](#s1) · [2 Gemeinsame Technik](#s2) · [3 Modellvergleich](#s3) · [4 Einzelmodelle](#s4) · [5 3D-Übergabe](#s5) · [6 Datenkonflikte & offene Punkte](#s6) · [7 Quellen](#s7) · [8 Bildindex](#s8) · [9 Prüfprotokoll](#s9)

---

<a id="s1"></a>
## 1. Auftrag, Quellen und Archiv

### 1.1 Was gemacht wurde

- Offizielle Yamaha-Modellseiten aller fünf Modelle auf **Englisch (GB)** und **Deutsch (DE)** geladen und als HTML-Snapshots archiviert (Abrufdatum überall **27.12.2026**).
- Zusätzlich die am 27.12.2026 bereits online stehenden **2027er-Seiten** von MT-125 und YZ125 (EN + DE) gesichert, weil Yamaha die 2027er-Modelle zu diesem Zeitpunkt schon zeigt.
- Offizielle **Factsheets** (PDF) für alle fünf Modelle 2026, für die YZ125 70th Anniversary Edition 2026 sowie für MT-125 2027 und YZ125 2027 geladen, textlich extrahiert und archiviert.
- Das offizielle **YZ125 Owner’s Manual 2026** (PDF, 152 Seiten) heruntergeladen und textlich ausgewertet (Servicewerte, Felgengrößen, Reifen, Gemisch, Drehmomente, Füllmengen).
- Drei Yamaha-Newsseiten als HTML-Snapshot gesichert (XSR125-Update 16.04.2025, Next-Generation MT-125 20.10.2026, Yamaha-2027-Palette 22.10.2026). Die Snapshots sind SPA-Hüllen ohne Artikeltext; Aussagen daraus sind im Dossier als nicht lokal belegt gekennzeichnet oder nicht übernommen. Die 2027er-Fakten stützen sich auf die 2027er-Factsheets und -Fotos.
- Produktdaten aus der offiziellen Yamaha-**Hyperdrive-API** (EN + DE) genutzt: Farbnamen, **Yamaha-Farbcodes aus den Varianten-SKUs**, Preise, Bildlisten.
- **149 Bilder** kuratiert, mit sprechenden Dateinamen versehen und in Modellordnern abgelegt; 2000-px-Originale der Yamaha-CDN unverändert übernommen. Dazu 7 Übersichts-JPEGs (1 Deckblatt + 6 Kontaktbögen).
- Ergebnis in `manifest.json` (maschinenlesbar, 5 Modelle, 149 Bilddatensätze, 34 Quellen) und diesem Dossier zusammengeführt.
- Sekundärquellen nur für Servicewerte, Lackcode-Plausibilisierung und Widersprüche herangezogen und überall als solche gekennzeichnet.

### 1.2 Quellen und Methode

**Primärquellen:** offizielle Yamaha-Seiten (EN/GB und DE), offizielle PDF-Factsheets, das YZ125-Handbuch 2026, offizielle Yamaha-News. Die EN-Seiten dienen als Referenz für englische Fachbegriffe und für den UK-Preis; die DE-Seiten für den DE-Preis. Die Yamaha-Produkt-API (Hyperdrive) ist die Quelle der Farbcode-SKUs und der Website-Farbfelder; die dortigen Links sind im Dossier als Quellen Q1–Q29 aufgeführt.

**Sekundärquellen:** `ownersmanuals2.com` (MT-125 2026 Handbuch-Auszug), `notice-facile.com` (YZF-R125 2026 Handbuch-Auszug), `oem-motordecals.com` (Lackcode-Historie), japanische Yamaha-Spezifikationen (WR125R/XSR125), Yamaha-EICMA-Broschüre 2026. Sie sind im Quellenverzeichnis mit Q30–Q34 markiert und werden nur zur Prüfung/Kontext verwendet, nicht als Werksangabe für EU-Daten.

**Grenzen des Quellenarchivs:** Die HTML-Snapshots unter `_quellen/archiv_seiten/` sind größtenteils SPA-Hüllen (8–12 KB, nur Titel/Meta). Die drei News-Snapshots enthalten keinen Artikeltext. Vollständig belegt sind daher nur Angaben aus den PDF-Factsheets, dem YZ125-Handbuch und den API-JSONs. Angaben, die ausschließlich aus Websitetext/News stammen – z. B. Quickshifter-Vorbereitung der R125, 350-€-Aufschlüsselung, XSR-Update 2025 –, sind im Text als „Website-Angabe“ markiert. Die 2027er-Angaben stammen aus den 2027er-Factsheets und den Fotos; nicht belegte Presse-Details wurden entfernt.

**Modelljahr:** Basis ist **2026** (siehe 1.4). Alle Preise, Farben und technischen Daten gelten für EU/DE, Stand 27.12.2026.

**Farben:** Die genannten Hex-Werte sind die Farbfelder des offiziellen Yamaha-Farbwählers bzw. der Produkt-API (`colourCode`). Das sind **keine Lackcodes** und keine kalibrierten Fotowerte. Die zusätzlich genannten Farbcodes (z. B. DPBSE, DPBMC, MDNM6, BWP1, MLNM4, MNM3, RW, YB, PWS1) sind die **Yamaha-Farb-IDs aus den Varianten-SKUs** (z. B. `2026-WR125-DPBSE`). Sie sind belastbar für die Bestellung von Originalteilen, ersetzen aber keinen Lackmusterabgleich.

**Bildrechte:** Alle Fotos sind offizielle Yamaha-Motive und urheberrechtlich geschützt. Sie dienen hier als interne Modellierungsreferenz. Für eine Veröffentlichung auf der Website müssen eigene Renderings verwendet oder die Bildrechte geklärt werden.

### 1.3 Bildarchiv auf einen Blick

| Ordner | Studio | Static | Action | 360° | Summe |
|---|---:|---:|---:|---:|---:|
| `01-yamaha-wr125r/images/` | 10 | 6 | 5 | 8 | **29** |
| `02-yamaha-r125/images/` | 18 | – | 4 | 12 | **34** |
| `03-yamaha-mt-125/images/` | 18 | 2 | 3 | 4 | **27** |
| `04-yamaha-xsr125/images/` | 14 | 2 | 3 | 4 | **23** |
| `05-yamaha-yz125/images/` | 6 | 2 | 4 | 4 | **16** |
| `_sonderausfuehrungen/yz125-70th-2026/images/` | 6 | 2 | – | – | **8** |
| `_ausblick-2027/mt-125/images/` | 5 | – | 1 | – | **6** |
| `_ausblick-2027/yz125/images/` | 4 | – | 2 | – | **6** |
| **Summe** | **81** | **14** | **22** | **32** | **149** |

- Alle 149 Bilder: JPEG, RGB, **2000 px Breite**. Höhen laut Manifest: 1125 px bei 81 Studio-, 32 360°-, 10 Static- und 11 Action-Bildern; 1333 px bei 11 Action- und 2 Static-Bildern; 1334 px bei 2 Static-Bildern. Originale der Yamaha-CDN, unverändert.
- **360°-Serien:** Je Farbe sind 4 Frames archiviert (`360-f001`, `-f010`, `-f019`, `-f028` ≈ 0°, 90°, 180°, 270°). Die Serie umfasst 36 Frames; weitere Winkel sind über das CDN-Namensmuster `…-360-Degrees-NNN-03.jpg` abrufbar (Original-URL im Manifest).
- **Kontaktbögen:** `00-uebersicht/kontaktbogen-01-wr125r.jpg` … `-06-sonderausfuehrungen-2027.jpg` zeigen alle Bilder eines Modells/Ordners mit Dateinamen. Das Deckblatt ist `00-uebersicht/vergleich-5-modelle.jpg`.
- **Dateinamensmuster:** `JJJJ-modell-farbe-typ-nummer.jpg`, z. B. `2026-r125-tech-black-studio-001.jpg`, `2026-yz125-icon-blue-360-f010.jpg`, `2027-mt-125-redline-white-studio-002.jpg`. Farbkürzel: `icon-blue`, `yamaha-black`, `tech-black`, `anniversary-white`, `ice-storm`, `legend-white`, `lunar-grey`, `yamaha-blue`, `redline-white`.

### 1.4 Modelljahrgang und Aktualität (Stand 27.12.2026)

| Modell | Katalogbasis hier | Status auf yamaha-motor.eu am 27.12.2026 | Besonderheit |
|---|---|---|---|
| WR125R | **2026** (EU5+) | 2026er-Seite | Keine 2027er-Seite gefunden; EU- und JP-Daten weichen ab. |
| R125 | **2026** (EU5+) | 2026er-Seite | 2026 neu: Anniversary White (70th); Technik seit 2023-Facelift unverändert. |
| MT-125 | **2026** (EU5+) + Ausblick 2027 | **2027er-Seite ist aktuell**; 2026er-Seite weiter abrufbar | 2027 = Facelift (neuer Tank, Texturpaneele, Frontmaske, LED-Blinker, 142 kg, 4 Farben). |
| XSR125 | **2026** (EU5+) | 2026er-Produktdaten; Seitentitel nennt irrtümlich „2024“ | EU5+-Update 2025; Farben 2026: Legend White, Lunar Grey, Yamaha Blue. |
| YZ125 | **2026** (2-Takt) + Ausblick 2027 | **2027er-Seite ist aktuell**; 2026er-Seite weiter abrufbar | 2027: neue Icon-Blue-Graphics mit blauer Sitzbank (Fotos), Factsheet-Daten gleich. |

**Warum Basis 2026?** Die Nutzer-Collage zeigt die 2026er-Farben (bis auf die rote MT-125). Die 2026er-Factsheets sind vollständig archiviert; die 2027er-Änderungen bei MT-125 und YZ125 sind als „Ausblick“ getrennt dokumentiert, damit beim späteren 3D-Bau keine Versionen vermischt werden.

### 1.5 Abgleich mit der Nutzer-Collage

| Bild | Nutzername | Motiv in der Collage | Offizieller Katalog 2026 | Bewertung / vor 3D klären |
|---|---|---|---|---|
| 1 | **Yamaha WR125R** | schwarz, silberne Drahtspeichenfelgen, hoher Frontfender | **Yamaha Black** (zweite Farbe: Icon Blue) | **Passt** zu Yamaha Black. |
| 2 | **Yamaha R125** | schwarz, goldene Gabel, schwarze Gussräder; kleines Inset oben rechts | **Tech Black** (weitere: Icon Blue, Anniversary White) | **Passt** zu Tech Black. Das Inset zeigt vermutlich eine zweite Ansicht/Detail; kein eigenes Modell. |
| 3 | **Yamaha MT-125** | rot/schwarz, roter Tank, rote Felgen? (klein) | **Ice Storm, Icon Blue, Tech Black** | **Passt nicht.** Rot ist 2026 keine Werksfarbe. Auch 2027 „Redline White“ (weißer Tank, rote Verkleidungsteile, rote Felgen, schwarzer Rahmen) ist nicht identisch. Vor 3D klären. |
| 4 | **Yamaha XSR125** | blau, gelber Tankstreifen, goldene Felgen | **Yamaha Blue** (weitere: Legend White, Lunar Grey) | **Passt** zu Yamaha Blue. |
| 5 | **Yamaha YZ125** | blau, schwarze Sitzbank, blaue Felgen | **Icon Blue 2026** | **Passt zur 2026er.** Die 2027er Icon Blue hat eine blaue Sitzbank und neue Graphics. |

### 1.6 Farbsystem und Materiallogik (Überblick)

- **Icon Blue** ist Yamahas klassisches Rennblau (Code **DPBSE** bei WR125R/YZ125, **DPBMC** bei R125/MT-125/XSR125; Website-Swatch jeweils `#0A2D82` oder `#333399`). Die Codes sind nicht austauschbar: DPBSE und DPBMC sind unterschiedliche Lacktöne.
- **Tech Black** (MDNM6) und **Yamaha Black** (YB) sind zwei verschiedene Schwarz-Namen; Tech Black ist glänzend mit grauen Dekoren, Yamaha Black bei der WR125R ebenfalls glänzend, aber mit dunkler Gabel/Schwinge.
- **Anniversary White** gibt es 2026 an zwei Modellen: R125 (BWP1, weiß/rot, 6.299 €) und YZ125 70th (PWS1, weiß/rot, rote Sitzbank, 8.899 €).
- **Nichtlackierte Funktionsteile** dominieren das Erscheinungsbild: schwarze Rahmen/Motoren, silberne Alu-Teile (Schwingen, Gabelbrücken, Motor-Gehäusedeckel) und goldene USD-Gabeln bei R125 (41 mm) und YZ125 (KYB, goldene Oberrohre). MT-125 (41 mm) und XSR125 (37 mm) haben schwarze USD-Gabeln, die WR125R eine schwarze Teleskopgabel.

---

<a id="s2"></a>
## 2. Gemeinsame Technik

### 2.1 Motor und Antriebsstrang

Vier der fünf Modelle (WR125R, R125, MT-125, XSR125) teilen den Yamaha-125er-Viertaktmotor mit **VVA** (Variable Valve Actuation) und 6-Gang-Getriebe. Die YZ125 ist ein völlig eigenständiger Zweitakt-Wettbewerbsmotor.

| Merkmal | WR125R | R125 | MT-125 | XSR125 | YZ125 |
|---|---|---|---|---|---|
| Bauart | 1 Zyl., 4-Takt, flüssigkeitsgekühlt, SOHC, 4 Ventile | wie WR | wie WR | wie WR | 1 Zyl., 2-Takt, flüssigkeitsgekühlt, Membraneinlass, YPVS |
| Hubraum | 125 cm³ | 125 cm³ | 125 cm³ | 124 cm³ | 125 cm³ |
| Bohrung × Hub | 52,0 × 58,7 mm | 52,0 × 58,7 mm | 52,0 × 58,7 mm | 52,0 × 58,6 mm | 54,0 × 54,5 mm |
| Verdichtung | 11,2 : 1 | 11,2 : 1 | 11,2 : 1 | 11,2 : 1 | 8,2–10,1 : 1 (YPVS-abhängig) |
| Ventilsteuerung | VVA, zwei Einlassnocken | VVA | VVA | VVA | YPVS-Auslassschieber |
| Gemisch | Elektronische Einspritzung, EU5+ | Elektronische Einspritzung | Elektronische Einspritzung | Elektronische Einspritzung | Keihin PWK38S Powerjet-Vergaser (38,1 mm), TPS, 3D-CDI |
| Max. Leistung | 10,7 kW (14,5 PS) @ 10.000/min | 11,0 kW (15,0 PS) @ 10.000/min | 11,0 kW (15 PS) @ 10.000/min | 11,0 kW (15 PS) @ 10.000/min | keine Werksangabe |
| Max. Drehmoment | 11,3 Nm @ 6.500/min | 11,5 Nm @ 8.000/min | 11,5 Nm @ 8.000/min | 11,5 Nm @ 8.000/min | keine Werksangabe |
| Kupplung | Ölbad, Mehrscheiben | Ölbad, Mehrscheiben, **A&S** | Ölbad, Mehrscheiben, **A&S** | Ölbad, Mehrscheiben | Ölbad, Mehrscheiben (8 Reib-, 7 Stahlscheiben) |
| Getriebe | 6-Gang | 6-Gang | 6-Gang | 6-Gang | 6-Gang, Close-Ratio |
| Endantrieb | Kette | Kette | Kette | Kette | Kette 520, 112 Glieder, Sekundär 49/13 |
| Start | Elektrostarter | Elektrostarter | Elektrostarter | Elektrostarter | Kickstarter |
| Schmierung | Nasssumpf | Nasssumpf | Nasssumpf | Nasssumpf | **Premix 1:30** (YAMALUBE 2R), Getriebeöl separat |
| Verbrauch / CO₂ | 2,3 L/100 km · 55 g/km | 2,1 L/100 km · 47 g/km | 2,0 L/100 km · 47 g/km | 2,1 L/100 km · 47 g/km | keine Angabe (Wettbewerb) |
| Ölmenge | 1,1 L (Wechsel) | 1,05 L | 1,05 L | 1,05 L | 0,70 L Getriebeöl (0,76 L zerlegt) |

**VVA-Funktion:** Bei niedrigen Drehzahlen sorgt eine der beiden Einlassnocken für mildere Steuerzeiten und besseres Drehmoment; ab einer Schaltdrehzahl übernimmt die zweite, schärfere Nocke für Leistung oben heraus. Die Schaltdrehzahl ist nicht in allen Factsheets genannt und für 3D unerheblich.

**Auspuff- und Ansaugunterschiede der Viertaktplattform:** Die WR125R hat einen hochgezogenen Endschalldämpfer rechts und eine andere Airbox-/Auspuffabstimmung (Drehmoment bei 6.500/min). R125, MT-125 und XSR125 haben einen tief sitzenden Endtopf rechts; die XSR125 zeigt zudem einen stark sichtbaren, schwarzen Krümmer mit Vorschalldämpfer unter dem Motor. Die R125 hat eine Vollverkleidung, die den Großteil von Ansaugung und Krümmer verdeckt.

### 2.2 Fahrwerk, Bremsen und Räder

| Merkmal | WR125R | R125 | MT-125 | XSR125 | YZ125 |
|---|---|---|---|---|---|
| Rahmen | Semi-Double-Cradle, Stahl, schwarz | Diamond/Deltabox, schwarz | Diamond/Deltabox, Stahl, schwarz | Diamond/Deltabox, Stahl, schwarz | Semi-Double-Cradle, Aluminium, silber |
| Gabel | Teleskop, Ø 41 mm, 215 mm Federweg | USD, Ø 41 mm, KYB, 130 mm | USD, Ø 41 mm, 130 mm | USD, Ø 37 mm, 130 mm | KYB-USD (SSS), 300 mm, voll einstellbar |
| Federbein | Link, 187 mm | Link, 110 mm | Link, 110 mm | Link, 110 mm | Link, KYB, 315 mm, voll einstellbar |
| Schwinge | Aluminium, Zweiarmschwinge | Aluminium (Fachquelle) | Aluminium, Zweiarmschwinge (offiziell) | Zweiarmschwinge, schwarz | Aluminium, Zweiarmschwinge |
| Bremsen vorn | 267 mm, Zweikolben, Single-Channel-ABS | 292 mm, radialer Sattel (Fachquelle) | 292 mm, radialer Sattel | 267 mm | 270 mm Wave |
| Bremsen hinten | 220 mm, Einkolben | 220 mm | 220 mm | 220 mm | 240 mm Wave |
| Räder | Drahtspeichen, 21″ / 18″ | Guss, 17″, 5 Y-Speichen | Guss, 17″, 5 Y-Speichen | Guss, 17″, 10 Speichen (5 Y-Paare) | Drahtspeichen, 21″ / 19″; Felgen 21×1,60 / 19×1,85 |
| Reifen vorn | 2.75-21 45P, Schlauch | 100/80-17, schlauchlos | 100/80-17, schlauchlos | 110/70-17, Blockprofil | 80/100-21 51M, Schlauch |
| Reifen hinten | 4.10-18 59P, Schlauch | 140/70-17, schlauchlos | 140/70-17, schlauchlos | 140/70-17, Blockprofil | 100/90-19 57M, Schlauch |

**ABS:** Nur bei der WR125R ist das Single-Channel-ABS im Factsheet ausdrücklich genannt. R125, MT-125 und XSR125 haben ABS-Ringe an den Fotos; die Factsheets führen ABS nicht als eigene Zeile. Die 2026er-R125 und MT-125 haben serienmäßig ABS (Fachquellen/Händlerdaten), bei der XSR125 vor 3D/Website beim Händler bestätigen.

**Federbein-Einstellbarkeit:** WR125R/R125/MT-125/XSR125: laut Factsheets keine Einstellangaben; die R125 hat ein nicht einstellbares Fahrwerk (Fachquellen). YZ125: voll einstellbar (Federvorspannung, Zug-/Druckstufe).

### 2.3 Elektronik, Anzeige und Licht

| Merkmal | WR125R | R125 | MT-125 | XSR125 | YZ125 |
|---|---|---|---|---|---|
| Instrument | LCD-Multifunktion, MyRide-App | 5″-TFT, Street-/Track-Themes, Schaltblitz | 5″-TFT, drei Themes | rundes LCD | keines |
| Konnektivität | MyRide (App; Infos, kein Navi) | Bluetooth/MyRide: Navigation, Anrufe, Musik, Wetter | Bluetooth/MyRide: Navigation, Nachrichten, Musik | keine Angabe | keine |
| Fahrhilfen | Single-Channel-ABS | TCS, A&S, Quickshifter-vorgerüstet, ABS | TCS, A&S, ABS | ABS (Fachquelle; Factsheet ohne) | keine |
| Scheinwerfer | LED | Zentral-LED + 2 LED-Positionslichter | Zentral-LED + 2 LED-Positionslichter („Twin Eye“) | Runder LED-Scheinwerfer | keiner |
| Rücklicht | LED | LED | LED | LED (rund/kompakt) | keines |
| Blinker | bernsteinfarbene Linse | klein, klar/schwarz an der Verkleidung | 2026 bernsteinfarben, 2027 LED | bernsteinfarben | keine |
| Spiegel | schwarz, Stiel | in Verkleidung integriert | rund, schwarz, Stiel | rund, schwarz, Stiel | keine |

### 2.4 Was die Modelle teilen – und was nicht

**Gemeinsam (Viertaktplattform):**
- Hubraum/Bohrung-Hub nahezu identisch, VVA-Zylinderkopf, 6-Gang-Getriebe, Nasssumpf, EU5+-Einspritzung.
- R125, MT-125 und XSR125 teilen Radstandnähe (1325/1325/1330 mm), 17-Zoll-Format, 140/70-17-Hinterreifen, 110 mm Hinterradfederweg, 220-mm-Hinterradbremse und die grundlegende Motorenfamilie.
- Alle Viertaktmodelle haben schwarze Rahmen, schwarze Motorgehäuse mit silbernen Deckeln und einen schwarzen Endschalldämpfer rechts.

**Nicht austauschbar (wichtig für 3D und Teile):**
- **Karosserie/Verkleidung:** WR125R (Enduro-Karosserie), R125 (Vollverkleidung), MT-125 (Hyper-Naked mit mass-forward Tank), XSR125 (Retro-Tank, runder Scheinwerfer) haben jeweils eigene Tank-, Sitz-, Heck- und Frontteile.
- **Gabel:** 41 mm USD (R125/MT-125), 37 mm USD (XSR125), 41 mm Teleskop (WR125R), KYB-USD 48-mm-Klasse (YZ125, Durchmesser nicht offiziell).
- **Räder:** 21/18 Drahtspeichen (WR), 17″ Guss 5 Y (R125/MT), 17″ Guss 10 Speichen (XSR), 21/19 Drahtspeichen (YZ).
- **Bremsen:** 292 mm (R125/MT), 267 mm (WR/XSR), 270/240 Wave (YZ).
- **Rahmen:** WR125R hat einen anderen Semi-Double-Cradle-Stahlrahmen; YZ125 einen Aluminiumrahmen; XSR125 hat einen um 5 mm längeren Radstand als MT/R125 (andere Schwinge/Gabelposition).
- **Motor-Äußerlichkeiten:** XSR125 hat eine andere Kupplungsdeckel-/Krümmerführung; die YZ125 ist ein komplett anderer Zweitaktblock.

**Für 3D wiederverwendbar:** Motor-Innereien sind unsichtbar; der sichtbare Motorblock der Viertaktmodelle ist bei R125/MT/XSR/WR sehr ähnlich (silberne Deckel, schwarze Zylinder/Gehäuse), kann aber nicht 1:1 kopiert werden, weil Ansaugung, Krümmer, Kühler und Rahmenaufnahmen abweichen. Gemeinsam nutzbare Bauteile: Spiegel (MT/XSR ähnlich), Blinker, Lenkerschalter, Fußrasten/Gummis, Batterie, Zündkerze.

---

<a id="s3"></a>
## 3. Modellvergleich

### 3.1 Technische Gesamtübersicht (EU 2026)

| Daten | WR125R | R125 | MT-125 | XSR125 | YZ125 |
|---|---:|---:|---:|---:|---:|
| Hubraum | 125 cm³ | 125 cm³ | 125 cm³ | 124 cm³ | 125 cm³ |
| Leistung | 10,7 kW @ 10.000 | 11,0 kW @ 10.000 | 11,0 kW @ 10.000 | 11,0 kW @ 10.000 | k. A. |
| Drehmoment | 11,3 Nm @ 6.500 | 11,5 Nm @ 8.000 | 11,5 Nm @ 8.000 | 11,5 Nm @ 8.000 | k. A. |
| Gewicht fahrfertig | 138 kg | 141 kg | 138 kg | 140 kg | 96 kg |
| Tankinhalt | 8,1 L | 11,0 L | 10,0 L | 10,0 L | 7,0 L |
| L × B × H | 2160 × 840 × 1195 | 1990 × 715 × 1145 | 1960 × 800 × 1065 | 1960 × 800 × 1065 | 2135 × 825 × 1295 |
| Radstand | 1430 mm | 1325 mm | 1325 mm | 1330 mm | 1445 mm |
| Sitzhöhe | 875 mm | 820 mm | 810 mm | 815 mm | 980 mm |
| Bodenfreiheit | 240 mm | 160 mm | 160 mm | 160 mm | 365 mm |
| Lenkkopf / Nachlauf | 28°20′ / 117 mm | 26° / 95 mm | 26° / 95 mm | 26° / 95 mm | 26° / 109 mm |
| Federweg vorn / hinten | 215 / 187 mm | 130 / 110 mm | 130 / 110 mm | 130 / 110 mm | 300 / 315 mm |
| Bremse vorn / hinten | 267 / 220 mm | 292 / 220 mm | 292 / 220 mm | 267 / 220 mm | 270 / 240 mm |
| Reifen vorn / hinten | 2.75-21 / 4.10-18 | 100/80-17 / 140/70-17 | 100/80-17 / 140/70-17 | 110/70-17 / 140/70-17 | 80/100-21 / 100/90-19 |
| USP | Enduro mit 21″ vorn, ABS, LCD | Supersport mit TFT, TCS, A&S, 70th | Hyper-Naked mit TFT, TCS, Alu-Schwinge | Neo-Retro mit Rundscheinwerfer, 10-Speichen | 2-Takt-MX, KYB, 96 kg |

### 3.2 Preise (Stand 27.12.2026)

| Modell / Variante | UVP DE (inkl. 350 € Hersteller-Nebenkosten) | UK OTR | Hinweis |
|---|---:|---:|---|
| WR125R | **4.999 €** | £4.501 | Beide Farben gleich. |
| R125 | **6.149 €** | £5.501 | Fahrzeugpreis 5.799 € + 350 €. |
| R125 Anniversary White | **6.299 €** | £5.651 | 70th-Anniversary-Lackierung. |
| MT-125 2026 | **5.849 €** | £5.301 | 2026er-Modell. |
| MT-125 2027 | **5.949 €** | k. A. (am 27.12.2026 leer) | 5.599 € + 350 €; Facelift, 142 kg. |
| XSR125 | **5.449 €** | £5.001 | Fahrzeugpreis 5.099 € + 350 €; alle drei Farben. |
| YZ125 2026 | **8.699 €** | £7.800 | Wettbewerbsmotorrad. |
| YZ125 70th 2026 | **8.899 €** | £7.900 | Sonderausführung Anniversary White. |
| YZ125 2027 | **8.699 €** | £7.300 | Neue Graphics, blaue Sitzbank; UK-Preis am 27.12.2026 bereits 2027er. |

Preise sind unverbindliche Preisempfehlungen; DE-Preise enthalten die auf der Yamaha-Website ausgewiesenen Hersteller-Nebenkosten (350 €; Aufschlüsselung = Website-Angabe, Gesamtpreise aus den API-JSONs), keine Zulassungs-/Überführungskosten des Händlers. UK-Preise sind OTR und nicht direkt vergleichbar. Die 2027er-Preise für MT-125 und YZ125 stammen von den am 27.12.2026 aktuellen 2027er-Seiten bzw. API-Daten.

### 3.3 Farbmatrix 2026 (plus Sonderausführung/Ausblick)

| Modell | Farbe | Yamaha-Code | Website-Hex | Felgen | Gabel | Karosserie-Kern |
|---|---|---|---|---|---|---|
| WR125R | Icon Blue | DPBSE | `#0A2D82` | silber, Drahtspeichen | schwarz (Fotos) | blau, weiß/hellblau/schwarz dekoriert |
| WR125R | Yamaha Black | YB | `#1B1B1B` | silber, Drahtspeichen | schwarz (Fotos) | glänzend schwarz, graue Dekore |
| R125 | Icon Blue | DPBMC | `#333399` | blau, 5 Y-Speichen | gold | tiefblau, hellblau/weiße Racing-Dekore, schwarze Unterverkleidung |
| R125 | Tech Black | MDNM6 | `#000000` | schwarz, 5 Y-Speichen | gold | schwarz, grau/weiße Dekore |
| R125 | Anniversary White | BWP1 | `#F8F7F7` | schwarz, 5 Y-Speichen | gold | weiß mit roten Flächen (70th) |
| MT-125 | Ice Storm | MLNM4 | `#959595` | blau, 5 Y-Speichen | schwarz | silberweißer Tank, schwarze Seitenteile, blaue/cyane Dekore |
| MT-125 | Icon Blue | DPBMC | `#333399` | blau, 5 Y-Speichen | schwarz | blaue Karosserie, cyan/weiße Dekore |
| MT-125 | Tech Black | MDNM6 | `#000000` | schwarz, 5 Y-Speichen | schwarz | schwarz/anthrazit, dunkelgraue Dekore |
| XSR125 | Legend White | RW | `#ffffff` | schwarz, 10 Speichen | schwarz | perlweißer Tank, rote Seitendeckel/Fender/Heck, rotes YAMAHA-Logo |
| XSR125 | Lunar Grey | MNM3 | `#92918F` | schwarz, 10 Speichen | schwarz | matt dunkelgrau, goldener YAMAHA-Schriftzug/XSR-Plakette |
| XSR125 | Yamaha Blue | DPBMC | `#333399` | goldbronze, 10 Speichen | schwarz | blau mit gelbem Diagonstreifen, weißes YAMAHA-Logo |
| YZ125 | Icon Blue | DPBSE | `#0A2D82` | blau, Drahtspeichen | gold/blaue Forkguards | blaue Karosserie, blau/weiß/schwarze Graphics, schwarze Sitzbank |
| YZ125 70th | Anniversary White | PWS1 | `#F3F4F6` | schwarz, Drahtspeichen | gold/schwarz | weiße Karosserie, rote Sitzbank, rote/graue Graphics |
| MT-125 2027 | Redline White | BWP1 | `#F8F7F7` | rot, 5 Y-Speichen | schwarz | weißer Tank, rote Seitenteile/Sitzflanken, dunkle Frontmaske |
| MT-125 2027 | Ice Storm | MLNM4 | `#959595` | blau, 5 Y-Speichen (Foto) | schwarz | silberweißer Tank, neue Tankform, Texturpaneele, dunkle Frontmaske |
| YZ125 2027 | Icon Blue | DPBSE | `#0A2D82` | blau, Drahtspeichen | gold/blaue Forkguards | blaue Karosserie **und blaue Sitzbank**, neue Graphics |

**Hinweis:** Website-Hexwerte sind Swatch-Codes der Yamaha-Website (z. B. `#959595` für Ice Storm, obwohl das Motorrad hell silbrig-weiß wirkt). Sie sind für die Farbauswahl im 3D-Programm nur ein Startwert; die tatsächliche Wirkung entsteht aus Grundfarbe + Metallic-/Klarlack + Licht. Die Yamaha-Codes stehen für Originalteile/Lackmuster.

### 3.4 Charakter und 3D-Relevanz

- **WR125R:** Einzige Enduro; hohe, schmale Silhouette mit 21″-Vorderrad, langen Federwegen und hochgezogenem Auspuff. Für 3D ist die Drahtspeichen-/Stollenreifen-Kombination der aufwendigste Teil; der Rest ist relativ einfach (Stahlrahmen, wenige Verkleidungsteile, freiliegender Motor).
- **R125:** Vollverkleidete Supersport; viele glatte, große Flächen mit engen Spalten und Lufteinlässen. Für 3D müssen Verkleidungsspalten, die zweistufige Front (Zentral-LED + Positionslichter), der 5″-TFT-Cockpitbereich und die 5-Y-Gussräder sauber getrennt werden.
- **MT-125:** Nackt mit markanter Front und mass-forward Tank; viel freiliegende Mechanik (Motor, Rahmen, Schwinge, Auspuff). Die 2026er und 2027er Versionen unterscheiden sich deutlich an Tank, Sitz, Seitenteilen und Frontmaske und dürfen nicht gemischt werden.
- **XSR125:** Retro-Details (Rundscheinwerfer, Rundinstrument, Blockreifen, Tropfentank) bei moderner Technik. Die 37-mm-Gabel, 10-Speichen-Räder und der gelochte Auspuff-Hitzeschutz sind die Erkennungsmerkmale.
- **YZ125:** Extrem schmale, hohe MX-Silhouette. Die Expansionsbirne rechts, der lange Alu-Silencer, das KYB-Fahrwerk, die Wave-Scheiben und die Drahtspeichenräder mit blauen Felgen prägen das Modell. Keine Straßenteile (Licht, Blinker, Spiegel, Kennzeichen) modellieren.

---

<a id="s4"></a>
## 4. Einzelmodelle

### 4.1 Yamaha WR125R

**Positionierung:** Dual-Sport-Enduro für A1; Yamaha bewirbt sie als leichtes, vielseitiges 125er-Motorrad mit Offroad-Genen (WR-Reihe), 21″-Vorderrad, 41-mm-Teleskopgabel, 8,1-l-Tank und optionaler MyRide-App. Sie ist die einzige der fünf mit Single-Channel-ABS und die einzige mit klassischer Teleskopgabel.

**Technische Daten (2026, EU/DE):**

| Bereich | Wert |
|---|---|
| Motor | 1 Zyl., 4-Takt, flüssigkeitsgekühlt, SOHC, 4 Ventile, VVA, 125 cm³, 52,0 × 58,7 mm, 11,2 : 1 |
| Leistung / Drehmoment | 10,7 kW (14,5 PS) @ 10.000/min · 11,3 Nm @ 6.500/min |
| Gemischaufbereitung | Elektronische Einspritzung, EU5+, zwei Katalysatoren, O2-Sensor, Evaporationssystem |
| Getriebe / Kupplung | 6-Gang · Ölbad-Mehrscheibenkupplung · Kette |
| Verbrauch / CO₂ | 2,3 L/100 km · 55 g/km |
| Rahmen | Semi-Double-Cradle, Stahl, schwarz |
| Gabel / Federbein | 41-mm-Teleskopgabel, 215 mm · Link-Monoshock, 187 mm |
| Bremsen | 267 mm / 2 Kolben / Single-Channel-ABS vorn · 220 mm / 1 Kolben hinten |
| Räder / Reifen | Drahtspeichen 21″ / 18″ · 2.75-21 45P / 4.10-18 59P, Schlauch |
| Maße | 2160 × 840 × 1195 mm · Radstand 1430 mm · Sitz 875 mm · Bodenfreiheit 240 mm · Nachlauf 117 mm / 28°20′ |
| Gewicht / Tank / Öl | 138 kg fahrfertig · 8,1 L · 1,1 L Motorenöl (Wechsel) |
| Ausstattung | LCD-Multifunktion, MyRide-App, LED-Scheinwerfer, LED-Rücklicht, Soziusrasten/-haltegriffe |
| Preis DE / UK | 4.999 € inkl. 350 € · £4.501 OTR |

**Farben 2026 und sichtbare Unterschiede:**

- **Icon Blue (DPBSE, `#0A2D82`):** Blaue Karosserie (Frontfender, Tankverkleidung, Seitenteile, Heck, Maskenrahmen) mit weißen/hellblauen „WR 125R“-Dekoren und schwarzen Kontrastflächen. **Schwarze Gabel, silberne Schwinge, metallfarbener Krümmer** (Fotos). Silberne Drahtspeichenfelgen und Naben, schwarze Sitzbank, schwarzer Rahmen, silberne Motor-Gehäusedeckel, schwarzer Silencer.
- **Yamaha Black (YB, `#1B1B1B`):** Glänzend schwarze Karosserie mit grauen „WR 125R“-/„YAMAHA“-Dekoren. **Schwarze Gabel, schwarze Schwinge, dunkler Krümmer** (Fotos). Felgen und Naben weiterhin silbern; schwarze Sitzbank, silberne Motor-Gehäusedeckel, schwarzer Silencer.

**Was die WR125R von den anderen unterscheidet:**
- 21″-Vorderrad mit 2.75-21-Dual-Sport-Reifen und hohem Frontfender; 18″ hinten mit 4.10-18.
- Längster Radstand der Viertaktmodelle (1430 mm) sowie höchste Sitzhöhe (875 mm) und größte Bodenfreiheit (240 mm) unter den Viertaktmodellen (YZ125: 980 mm / 365 mm).
- Einzige mit Single-Channel-ABS (nur Vorderrad) und die einzige mit 41-mm-**Teleskopgabel** (nicht USD).
- Hochgezogener Auspuff rechts unter dem Heck; am linken Motorseitenbereich ist der Rahmen sehr präsent.
- Keine Handschützer, keine Gepäckträger, keine Sturzbügel serienmäßig.

**3D-Notizen:**
- Beginne mit dem Vorderrad (Ø ca. 673 mm rechnerisch, siehe 5.4) und der Gabel; der hohe Frontfender liegt weit über dem Rad.
- Der Rahmen ist ein schwarzer Stahl-Semi-Double-Cradle mit sichtbarem Oberrohr/Unterzügen; der Motor ist mittragend. Silberne Kupplungs-/Lichtmaschinendeckel sind auffällige Kontraste.
- Der Tank ist schmal und lang, die Sitzbank flach und durchgehend; Soziusrasten und schwarze Haltegriffe am Heck nicht vergessen.
- Speichen: 21″-Felge mit silbernen Speichen und Nippeln (Fotos); realistische Speichenzahl aus den 2000-px-Studiofotos auszählen (nicht offiziell; üblich 36). Reifen mit grobem Stollenprofil (Dual-Sport, ca. 50/50).
- Bremszange vorn schwarz mit sichtbarem ABS-Ring; hintere Scheibe mit Einkolben-Sattel.
- Die Gabel ist bei beiden Farben schwarz; die Schwinge ist bei Icon Blue silbern, bei Yamaha Black schwarz (Studiofotos). Das wird in keinem Datenblatt genannt.
- Auspuff: dünner Krümmer vom Zylinderauslass nach rechts vorn, dann unter dem Motor zur Birne/Endtopf rechts hinten; schwarzer zylindrischer Dämpfer mit Hitzeschild.
- Cockpit: kleines LCD-Display hinter der Maske, kein TFT; Spiegel am Stiel.

**Bilder im Archiv (29):** 10 Studio (Icon Blue 4, Yamaha Black 6), 6 Static (je 3), 5 Action (Icon Blue 3, Yamaha Black 2), 8 360°-Frames (je 4). Dateien: `01-yamaha-wr125r/images/2026-wr125r-<farbe>-<typ>-<nr>.jpg`.

**Unklarheiten:** JP-Specs nennen 11 kW/11 Nm und 265 mm Bodenfreiheit (siehe 6); Reifendruck/Kette/Zündkerze stehen nicht im 2026er-Factsheet; Felgenbreiten und Speichenzahl nicht veröffentlicht.

---

### 4.2 Yamaha R125

**Positionierung:** Vollverkleidetes Supersport-Aushängeschild der 125er-Reihe, technisch und optisch an R7/R1 angelehnt. 2026 wurde die Farbpalette um **Anniversary White** (70 Jahre Yamaha) erweitert; die Technik entspricht dem Facelift ab 2023 (5″-TFT, TCS, A&S, LED-Front im R7-Stil).

**Technische Daten (2026, EU/DE):**

| Bereich | Wert |
|---|---|
| Motor | 1 Zyl., 4-Takt, flüssigkeitsgekühlt, SOHC, 4 Ventile, VVA, 125 cm³, 52,0 × 58,7 mm, 11,2 : 1 |
| Leistung / Drehmoment | 11,0 kW (15,0 PS) @ 10.000/min · 11,5 Nm @ 8.000/min |
| Kupplung / Getriebe | Ölbad-Mehrscheiben, Assist & Slipper · 6-Gang · Kette |
| Verbrauch / CO₂ | 2,1 L/100 km · 47 g/km |
| Rahmen | Diamond/Deltabox; Werkstoff nicht im Factsheet (Fachquellen: Stahl) |
| Gabel / Federbein | 41-mm-KYB-USD, 130 mm · Link-Monoshock, 110 mm |
| Bremsen | 292 mm / Radial-Sattel (Fachquellen) vorn · 220 mm hinten; ABS |
| Räder / Reifen | 17″ Guss, 5 Y-förmig geteilte Speichen · 100/80-17 / 140/70-17, schlauchlos |
| Maße | 1990 × 715 × 1145 mm · Radstand 1325 mm · Sitz 820 mm · Bodenfreiheit 160 mm · Nachlauf 95 mm / 26° |
| Gewicht / Tank / Öl | 141 kg fahrfertig · 11,0 L · 1,05 L Motorenöl |
| Elektronik | 5″-TFT (Street/Track), Schaltblitz, Bluetooth/MyRide mit Navigation, TCS, A&S, Quickshifter-vorgerüstet (Website-Angabe; im Factsheet nicht aufgeführt) |
| Licht | Zentraler LED-Scheinwerfer + zwei LED-Positionslichter, LED-Rücklicht |
| Preis DE / UK | 6.149 € / £5.501 (Anniversary White 6.299 € / £5.651) |

**Farben 2026 und sichtbare Unterschiede:**

- **Icon Blue (DPBMC, `#333399`):** Tiefblaue Verkleidung, Tank und Heck mit hellblauen/weißen Racing-Dekoren; schwarze Unterverkleidung und schwarze Innenverkleidung. **Goldene 41-mm-USD-Gabel**, **blaue Gussräder** (5 Y-förmig geteilte Speichen = 10 Felgenanschlüsse), schwarze Schwinge, schwarzer Auspuff, schwarze Sitzbank. Windschild klar/getönt.
- **Tech Black (MDNM6, `#000000`):** Glänzend schwarze Verkleidung mit grau/weißen Dekoren (u. a. große „R125“-Graphik an der Seite, je nach Blickwinkel); goldene Gabel, schwarze Gussräder, schwarze Schwinge, schwarzer Auspuff, schwarze Sitzbank; dunkel getöntes Windschild.
- **Anniversary White (BWP1, `#F8F7F7`):** Weiße Karosserie mit roten Flächen an Front, Tank und Heck im 70th-Anniversary-Stil, schwarze Unterverkleidung; goldene Gabel, schwarze Gussräder, schwarze Schwinge, schwarzer Auspuff, dunkel getöntes Windschild; spezielle „70th“-Dekore.

**Was die R125 von den anderen unterscheidet:**
- Einzige Vollverkleidete; kleinste Breite (715 mm) der fünf, schwerster Viertakt (141 kg) und größter Tank (11,0 L).
- 41-mm-USD-Gabel in **Gold** (bei allen drei Farben), 292-mm-Vorderradbremse mit radialem Sattel.
- 5″-TFT mit zwei Themes (Street/Track) und programmierbarem Schaltblitz; TCS und A&S-Kupplung.
- R7-inspirierte Front: zentraler LED-Scheinwerfer in der Mitte, zwei schmale LED-Positionslichter seitlich darunter, M-förmige Nase; integrierte Spiegel an der Verkleidung.
- Fünf Y-Speichen-Gussräder; Hinterrad 140/70-17; Kennzeichenhalter am Heckbürzel, Soziusabdeckung in Wagenfarbe; keine separaten Sozius-Haltegriffe sichtbar (Fotos).

**3D-Notizen:**
- **Verkleidung zuerst in Flächen zerlegen:** Bug/Oberverkleidung, Seitenverkleidung links/rechts, Tankabdeckung, Unterverkleidung/Wanne, Heckbürzel, Sitzbank, Soziusabdeckung. Die Spalte zwischen Ober- und Unterverkleidung ist ein wichtiges Erkennungsmerkmal.
- Frontmaske: zentraler Projektor tief in der Nase, zwei schmale Positionslichtstreifen (R7-Look) schräg darunter, darunter zwei Lufteinlässe („Nasenlöcher“) mit schwarzen Gittern.
- Windschild: dunkel getönt, kurz, steil; von vorn sichtbarer Übergang zur Maske.
- Cockpit: 5″-TFT im schwarzen Gehäuse, dahinter die obere Gabelbrücke mit R1-Typ-Klemmung; Clip-Ons schwarz.
- Gabel: gold eloxierte Außenrohre der USD-Gabel, verchromte Innenrohre, schwarze Achsklemmung; Gabelbrücken schwarz; Vorderrad 5 Y-Speichen in Blau oder Schwarz, 292-mm-Scheibe mit schwarzem Radial-Sattel (Fotos) und ABS-Ring.
- Motor weitgehend verdeckt; sichtbar sind Kupplungsdeckel, Wasserpumpe, Ölfilter, Fußrasten und Schalthebel (silber), Rahmen nur im Bereich der Schwingenachse.
- Auspuff: Krümmer unter dem Motor, schwarzer Endtopf rechts unten mit schwarzer Endkappe; Hitzeschild schwarz.
- Heck: schmaler Bürzel, spitz zulaufendes LED-Rücklicht, Kennzeichenhalter mit Blinkern, Soziusabdeckung.
- Anniversary White: rote Flächen sauber als Lackteile modellieren, weiße Basis; schwarze Unterverkleidung und schwarze Felgen.

**Bilder im Archiv (34):** 18 Studio (je 6 pro Farbe), 4 Action (Icon Blue 2, Tech Black 2), 12 360°-Frames (je 4 pro Farbe). Dateien: `02-yamaha-r125/images/2026-r125-<farbe>-<typ>-<nr>.jpg`.

**Unklarheiten:** Quickshifter-Vorbereitung nur als Website-Angabe; Sattelbauart (radial) und ABS nur über Fachquellen; Rahmenwerkstoff (Stahl vs. Aluminium) widersprüchlich; Reifenmarke ab Werk nicht offiziell; Felgenbreite/Offset nicht veröffentlicht.

---


### 4.3 Yamaha MT-125

**Positionierung:** Hyper-Naked-Modell der 125er-Reihe mit „mass-forward“-Design, 41-mm-USD-Gabel, 140er-Hinterreifen, Aluminium-Schwinge, TCS und 5″-TFT. 2026 ist das letzte Modelljahr der 2021er-Designgeneration; für 2027 kommt das Facelift (siehe 4.6).

**Technische Daten (2026, EU/DE):**

| Bereich | Wert |
|---|---|
| Motor | 1 Zyl., 4-Takt, flüssigkeitsgekühlt, SOHC, 4 Ventile, VVA, 125 cm³, 52,0 × 58,7 mm, 11,2 : 1 |
| Leistung / Drehmoment | 11,0 kW (15 PS) @ 10.000/min · 11,5 Nm @ 8.000/min |
| Kupplung / Getriebe | Ölbad-Mehrscheiben, Assist & Slipper · 6-Gang · Kette |
| Verbrauch / CO₂ | 2,0 L/100 km · 47 g/km |
| Rahmen | Diamond-Rahmen, Deltabox-inspiriert, Stahl, schwarz |
| Gabel / Federbein | 41-mm-USD, 130 mm · Link-Monoshock, 110 mm |
| Schwinge | Aluminium-Zweiarmschwinge (offiziell) |
| Bremsen | 292 mm / radial montierter Sattel vorn · 220 mm hinten; ABS |
| Räder / Reifen | 17″ Guss, 5 Y-förmig geteilte Speichen · 100/80-17 52S / 140/70-17 66S, schlauchlos |
| Maße | 1960 × 800 × 1065 mm · Radstand 1325 mm · Sitz 810 mm · Bodenfreiheit 160 mm · Nachlauf 95 mm / 26° |
| Gewicht / Tank / Öl | 138 kg fahrfertig · 10,0 L · 1,05 L Motorenöl |
| Elektronik | 5″-Farb-TFT mit drei Themes, Bluetooth/MyRide mit Navigation, TCS, A&S |
| Licht | Zentraler LED-Scheinwerfer mit Twin-Eye-Positionslichtern, LED-Rücklicht, Blinker bernsteinfarben (2026) |
| Service (Sekundärquelle) | Reifendruck 180/200 kPa solo, 180/225 kPa mit Sozius; Kette 30–40 mm; NGK MR8E9 (0,8–0,9 mm); Öl 0,85/0,95 L |
| Preis DE / UK | 5.849 € inkl. 350 € · £5.301 OTR |

**Farben 2026 und sichtbare Unterschiede:**

- **Ice Storm (MLNM4, `#959595`):** Helles, silberweißes Tank-/Frontpaneel mit blauen und cyanfarbenen Dekoren; schwarze Seitenteile, Rahmen und Sitzbank. **Blaue Gussräder** (5 Y-förmig geteilte Speichen), schwarze USD-Gabel, **silberne Aluminium-Schwinge**, schwarzer Auspuff mit Carbon-Optik-Endkappe, silberne Fußrastenhalter.
- **Icon Blue (DPBMC, `#333399`):** Blaue Tankverkleidung, blauer Frontfender und blaues Heck mit cyan/weißen Dekoren; schwarze Seitenteile, Rahmen, Sitzbank. **Blaue Gussräder**, schwarze Gabel, **silberne Aluminium-Schwinge**, schwarzer Auspuff mit Carbon-Optik-Endkappe.
- **Tech Black (MDNM6, `#000000`):** Schwarz/anthrazitfarbene Karosserie mit dunkelgrauen Dekoren, schwarze Anbauteile. **Schwarze Gussräder**, schwarze Gabel, **schwarze Aluminium-Schwinge** (Fotos), schwarzer Auspuff, silberne Fußrastenhalter.

**Was die MT-125 von den anderen unterscheidet:**
- Nackte, kompakte „Mass-Forward“-Optik: Der Tank steht weit vorn und hoch, das Heck ist kurz; kein Windschild, keine Vollverkleidung.
- 41-mm-USD-Gabel (schwarz, nicht gold wie bei der R125), 292-mm-Vorderradbremse mit radialem Sattel.
- Aluminium-Schwinge (offiziell) in Silber (Ice Storm/Icon Blue) oder Schwarz (Tech Black).
- 140er-Hinterreifen auf 5-Y-Gussrad; 5″-TFT mit drei Themes.
- 2026er-Blinker mit bernsteinfarbener Linse; die 2027er MT-125 hat LED-Blinker.

**3D-Notizen:**
- **Front:** zentrale LED-Einheit in einer kleinen schwarzen Maskenschale, flankiert von zwei schmalen, schräg nach oben zeigenden Positionslichtern; darunter die Gabelbrücke. Runde Spiegel an langen Stielen, breiter Rohrlenker mit schwarzen Armaturen.
- **Tank:** große, geschwungene Tankabdeckung mit seitlichen „Air-Intake“-Mulden und MT-Prägung; darunter schwarzer Kraftstofftank. Die Verkleidungsspoiler seitlich der Kühler sind mehrteilig und haben Lüftungsschlitze.
- **Seitenansicht:** Rahmen und Motor sind weitgehend sichtbar; der vordere Rahmenteil (Deltabox) liegt hinter den Spoilern. Die Alu-Schwinge ist ein wichtiges Kontrastteil (silbern oder schwarz).
- **Auspuff:** kurzer, bauchiger schwarzer Endtopf rechts, Endkappe mit Carbonstruktur, Hitzeschild; Krümmer und Vorschalldämpfer unter dem Motor.
- **Räder:** 5 Y-Speichen; vorn 292-mm-Scheibe mit schwarzem Radial-Sattel (Foto), ABS-Ring; hinten 220-mm-Scheibe.
- **Farbdetails:** Ice Storm hat die auffälligsten Kontraste (heller Tank, blaue Felgen, silberne Schwinge); Icon Blue ist die klassische blaue Variante mit blauen Felgen; Tech Black ist komplett dunkel.
- **2027 nicht einmischen:** neuer Tank, strukturierte dunkle Texturpaneele, neue Frontmaske mit dunkel getöntem Einsatz und blade-förmigen LED-Lichtern, LED-Blinker, rote Felgen bei Redline White. Siehe 4.6.

**Bilder im Archiv (27):** 18 Studio (je 6 pro Farbe), 2 Static, 3 Action, 4 360°-Frames (alle Ice Storm). Dateien: `03-yamaha-mt-125/images/2026-mt-125-<farbe>-<typ>-<nr>.jpg`.

**Unklarheiten:** Schwingenfarbe bei Tech Black nur aus Foto; ABS nicht im Factsheet; Handbuchwerte nur über Sekundärquelle; 2026er-Frontblinker bernsteinfarben.

---

### 4.4 Yamaha XSR125

**Positionierung:** Neo-Retro-Modell im Sport-Heritage-Segment, optisch an klassische Yamaha-Sportler angelehnt (runder Scheinwerfer, Rundinstrument, Tropfentank, Blockreifen), technisch auf der 125er-Plattform. Der EU5+-Motor ist im 2026er-Factsheet belegt; ein Update 2025 nennt die Yamaha-News vom 16.04.2025 (Artikeltext nicht lokal archiviert). 2026 sind drei Farben im Programm.

**Technische Daten (2026, EU/DE):**

| Bereich | Wert |
|---|---|
| Motor | 1 Zyl., 4-Takt, flüssigkeitsgekühlt, SOHC, 4 Ventile, VVA, **124 cm³**, 52,0 × 58,6 mm, 11,2 : 1 |
| Leistung / Drehmoment | 11,0 kW (15 PS) @ 10.000/min · 11,5 Nm @ 8.000/min |
| Kupplung / Getriebe | Ölbad-Mehrscheiben · 6-Gang · Kette |
| Verbrauch / CO₂ | 2,1 L/100 km · 47 g/km |
| Rahmen | Diamond/Deltabox, Stahl, schwarz |
| Gabel / Federbein | 37-mm-USD, 130 mm, schwarz · Link-Monoshock, 110 mm |
| Bremsen | 267 mm vorn · 220 mm hinten; ABS (Fachquelle, Fotos zeigen ABS-Ring) |
| Räder / Reifen | 17″ Guss, **10 Speichen** (5 Y-Paare) · 110/70-17 / 140/70-17, Blockprofil |
| Maße | 1960 × 800 × 1065 mm · Radstand 1330 mm · Sitz 815 mm · Bodenfreiheit 160 mm · Nachlauf 95 mm / 26° |
| Gewicht / Tank / Öl | 140 kg fahrfertig · 10,0 L · 1,05 L Motorenöl |
| Elektronik | Rundes LCD-Instrument; keine Bluetooth-/MyRide-Angabe im Factsheet |
| Licht | Runder LED-Scheinwerfer, rundes/kompaktes LED-Rücklicht, bernsteinfarbene Blinker |
| Preis DE / UK | 5.449 € inkl. 350 € · £5.001 OTR |

**Farben 2026 und sichtbare Unterschiede:**

- **Legend White (RW, `#ffffff`):** Perl-/metallic-weißer Tank mit rotem „YAMAHA“-Rechtecklogo; **rote Seitendeckel, roter Frontfender, rote Heckabdeckung**. Schwarze 10-Speichen-Räder, schwarze 37-mm-Gabel, schwarzer Rahmen/Motor/Auspuff, schwarze Sitzbank, silberner Scheinwerferring.
- **Lunar Grey (MNM3, `#92918F`):** Matt dunkelgraue Tank-/Seitenpartie mit **goldfarbenem „YAMAHA“-Schriftzug und goldener XSR-Plakette**; schwarze Räder, schwarze Gabel, schwarzer Rahmen/Motor/Auspuff, schwarze Sitzbank. Nahezu komplett dunkle Variante.
- **Yamaha Blue (DPBMC, `#333399`):** Tiefblaue Tank-/Seitenpartie, blauer Frontfender und blaues Heck mit **gelbem Diagonstreifen** und weißem „YAMAHA“-Logo; **goldbronzefarbene 10-Speichen-Räder**; schwarze Gabel, schwarzer Rahmen/Motor/Auspuff, schwarze Sitzbank, silberner Scheinwerferring.

**Was die XSR125 von den anderen unterscheidet:**
- Einzige mit rundem LED-Scheinwerfer, rundem LCD-Instrument und Blockprofil-Reifen (110/70-17 vorn statt 100/80-17).
- Dünnste USD-Gabel (37 mm, schwarz) und kleinste Vorderradbremse (267 mm) der Viertaktmodelle (zusammen mit WR125R).
- Radstand 1330 mm (5 mm länger als R125/MT-125); Sitzhöhe 815 mm.
- 10-Speichen-Gussräder in Y-Paaren; goldene Felgen nur bei Yamaha Blue.
- Tropfenförmiger Tank mit seitlichen Einbuchtungen und runden XSR-Prägeplaketten; langer, flacher Retro-Sitz; kurzes Heck mit kleinem Rücklicht und zentralem Kennzeichenhalter (Fotos).
- Auffälliger gelochter Hitzeschutz über dem schwarzen Endschalldämpfer rechts.

**3D-Notizen:**
- **Rundscheinwerfer** ist das dominante vordere Merkmal: Gehäuse schwarz, Außenring silbern, klare Streuscheibe mit sichtbarem Reflektor/LED-Innenleben. Blinker sitzen an schwarzen Haltern an den Gabelholmen.
- **Instrument:** runder schwarzer Tacho-/LCD-Topf zentral über der oberen Gabelbrücke; runde Spiegel an Stielen; breiter Rohrlenker.
- **Tank:** klassische Tropfenform, vorne breit, hinten schmal zur Sitzbank; seitliche Kniemulden; XSR-Plakette rund.
- **Rahmen/Motor:** schwarz; Deltabox-Rahmen unter dem Tank sichtbar; Motorblock schwarz mit dunkelgrauen Deckeln; Kühler seitlich sichtbar (silberne Lamellen).
- **Auspuff:** schwarzer Krümmer mit Vorschalldämpfer unter dem Motor, Endtopf rechts mit großem, gelochtem Blech-Hitzeschild (markantes Retro-Detail).
- **Räder:** 10 Speichen in 5 Y-Paaren; Blockprofil (breite Rillen, nicht Semi-Slick). Goldbronze bei Yamaha Blue; schwarz bei Legend White/Lunar Grey.
- **Farbdetails:** Legend White hat rote Seitendeckel, roten Fender und rotes Heck (nicht nur weißen Tank); Lunar Grey hat goldene Schriftzüge; Yamaha Blue hat den gelben Diagonstreifen und Goldfelgen.
- Keine Verkleidung; alle Mechanik ist sichtbar und muss sauber modelliert werden (Kühler, Rahmendreieck, Federbein, Kettenrad, Fußrasten).

**Bilder im Archiv (23):** 14 Studio (Legend White 4, Lunar Grey 4, Yamaha Blue 6), 2 Static (Legend White), 3 Action (Legend White 2, Lunar Grey 1), 4 360°-Frames (Yamaha Blue). Dateien: `04-yamaha-xsr125/images/2026-xsr125-<farbe>-<typ>-<nr>.jpg`.

**Unklarheiten:** ABS und A&S-Kupplung nicht ausdrücklich im Factsheet; JP-Daten weichen ab; Reifendruck nur über Sekundärquelle; Website-Metadatentitel „2024“ ist veraltet.

---

### 4.5 Yamaha YZ125

**Positionierung:** Reines 125er-Zweitakt-Motocross-Motorrad für Wettbewerb (keine Straßenzulassung). Leichtbau-Aluminiumrahmen, KYB-Fahrwerk mit 300/315 mm Federweg, 96 kg, 980 mm Sitzhöhe. 2026 in Icon Blue und als 70th Anniversary Edition; 2027 mit neuen Graphics und blauer Sitzbank (siehe 4.6). Die YZ125 ist die einzige Zweitaktmaschine und das einzige Wettbewerbsmotorrad der fünf.

**Technische Daten (2026, EU/DE + Handbuch):**

| Bereich | Wert |
|---|---|
| Motor | 1 Zyl., 2-Takt, flüssigkeitsgekühlt, Membraneinlass, YPVS; 125 cm³, 54,0 × 54,5 mm; Verdichtung 8,2–10,1 : 1 |
| Gemischaufbereitung | Keihin PWK38S Powerjet-Vergaser (38,1 mm), TPS, 3D-Kennfeld-CDI, V-Force-Reedventil |
| Leistung / Drehmoment | keine Werksangabe |
| Kupplung / Getriebe | Ölbad-Mehrscheiben (8 Reib-, 7 Stahlscheiben) · 6-Gang Close-Ratio · Kette 520, 112 Glieder, Sekundär 49/13 (3,769) |
| Start / Schmierung | Kickstarter · **Premix 1:30** (YAMALUBE 2R), Getriebeöl separat 0,70 L SAE 10W-40 SG+ |
| Kühlmittel | 0,93 L |
| Rahmen | Semi-Double-Cradle, Aluminium, silber |
| Gabel / Federbein | KYB-USD (SSS), 300 mm, voll einstellbar · KYB-Link-Monoshock, 315 mm, voll einstellbar, externer Ausgleichsbehälter |
| Bremsen | 270-mm-Wave vorn · 240-mm-Wave hinten, DOT 4 |
| Räder / Reifen | Drahtspeichen; Felgen **21×1,60** / **19×1,85**; 80/100-21 51M / 100/90-19 57M, Schlauch; Bridgestone X20F/X20R (Handbuch) |
| Reifendruck | 100 kPa (1,0 bar / 15 psi) vorn und hinten, kalt |
| Maße | 2135 × 825 × 1295 mm · Radstand 1445 mm · Sitz 980 mm · Bodenfreiheit 365 mm · Nachlauf 109 mm / 26° |
| Gewicht / Tank | 96 kg fahrfertig · 7,0 L |
| Elektrik | NGK BR9EVX (0,6–0,7 mm); keine Beleuchtung, keine Instrumente, keine Spiegel/Blinker |
| Preis DE / UK | 8.699 € inkl. Hersteller-Nebenkosten · £7.800 OTR (70th: 8.899 € / £7.900) |

**Farben 2026 und sichtbare Unterschiede:**

- **Icon Blue (DPBSE, `#0A2D82`):** Blaue Kunststoffkarosserie (Front- und Heckfender, Tank-/Kühlerspoiler, Seitenteile, Nummerntafeln) mit blau/weiß/schwarzen In-Mould-Graphics; **schwarze Sitzbank**; blaue Felgen; goldene Gabel-Oberrohre mit blauen Tauchrohren/Forkguards; silberner Aluminiumrahmen und silberne Schwinge (mit „YAMAHA“-Schriftzug); schwarze Expansionsbirne; Alu-Silencer mit schwarzem Endstück; goldfarbener Stoßdämpfer-Behälter; silberne Bremssättel; goldene Kette (Foto).
- **70th Anniversary White (PWS1, `#F3F4F6`, Sonderausführung):** Weiße Karosserie mit roten und dunkelgrauen Dekoren, **rote Sitzbank**; **schwarze Felgen**; goldene Gabel-Oberrohre mit schwarzen Tauchrohren; silberner Aluminiumrahmen und silberne Schwinge; schwarze Expansionsbirne, Alu-Silencer; rote Akzente an den Spoilers; nicht Teil der Collage.

**Was die YZ125 von den anderen unterscheidet:**
- Einziger Zweitakter, einziger Vergasermotor, einziger Kickstarter, kein Licht/Instrument/Spiegel/Blinker, keine Straßenzulassung.
- Leichteste Maschine (96 kg), höchste Sitzhöhe (980 mm), größte Bodenfreiheit (365 mm), längster Radstand (1445 mm), größte Federwege (300/315 mm).
- Einzige mit Aluminiumrahmen (Silber statt schwarz) und Wave-Bremsscheiben.
- 21″-/19″-Drahtspeichenräder mit MX-Stollenreifen; Felgen 21×1,60/19×1,85 (Handbuch).
- Expansionsbirne rechts und langer Alu-Silencer unter dem Heck; 6-Gang-Close-Ratio-Getriebe; Gemisch 1:30.

**3D-Notizen:**
- **Silhouette:** Sehr schmal und hoch. Vorderer Fender schwebt hoch über dem 21″-Rad, Startnummerntafel schmal und hoch, Kühlerspoiler schlank, Sitzbank flach und lang, Heckfender spitz nach hinten.
- **Expansionsbirne:** Komplexestes Einzelteil. Sie beginnt am Zylinderauslass vorn, windet sich rechts am Motor vorbei nach unten/hinten, mit deutlichen Durchmesseränderungen und Schweißnähten; Hitzeschild und Halterungen nicht vergessen. Danach der lange Alu-Silencer (rund, mit schwarzer Endkappe) schräg nach oben unter dem Heck.
- **Motor:** Kompakter Block, silberne Kupplungs- und Zündungsdeckel, schwarze Kühlschläuche, Zylinder mit YPVS-Gehäuse rechts; Vergaser hinter dem Zylinder, Luftfilterkasten unter der Sitzbank. Kupplungsdeckel mit „YAMAHA“-Prägung (Fotos).
- **Fahrwerk:** Goldene KYB-USD-Gabel mit blauen Forkguards (Icon Blue) bzw. schwarzen (70th); silberne Gabelbrücken; **silberner Alu-Rahmen** (Semi-Double-Cradle) mit schwarzem Unterzug; **silberne Schwinge** mit schwarzem „YAMAHA“-Schriftzug und Kettenblatt; goldfarbener Ausgleichsbehälter des Federbeins rechts; schwarze Umlenkhebel.
- **Räder:** Drahtspeichen, blaue (Icon Blue) bzw. schwarze (70th) Felgen, schwarze Naben, silberne Speichen; grobes Stollenprofil; Wave-Scheiben vorn (270 mm) und hinten (240 mm) mit silbernen Sätteln.
- **Kleinigkeiten:** goldene Kette (nur Icon Blue), schwarze Fußrasten, silberner Schalthebel/Bremshebel, Kickstarter rechts, keine Beleuchtung, kein Seitenständer. Startnummerntafeln vorn und seitlich sind blau (Icon Blue) bzw. weiß (70th); Sitzbank schwarz (Icon Blue) bzw. rot (70th).
- **Nicht mit 2027 verwechseln:** 2027 Icon Blue hat eine **blaue Sitzbank**, neue Graphics und blaue Forkguards; 2026 Icon Blue hat eine schwarze Sitzbank.

**Bilder im Archiv (16):** 6 Studio, 2 Static, 4 Action, 4 360°-Frames (alle Icon Blue 2026). Dateien: `05-yamaha-yz125/images/2026-yz125-icon-blue-<typ>-<nr>.jpg`. Die 70th-Serie liegt unter `_sonderausfuehrungen/yz125-70th-2026/images/` (8 Bilder), die 2027er unter `_ausblick-2027/yz125/images/` (6 Bilder).

**Unklarheiten:** Keine Leistungs-/Drehmomentangabe; Gabeldurchmesser nicht im Factsheet (KYB SSS üblich 48 mm, nicht belegt); Reifenmarke laut Handbuch Bridgestone, kann marktabhängig sein.

---

### 4.6 Sonderausführungen und Ausblick 2027

#### 4.6.1 YZ125 70th Anniversary Edition 2026 (Sonderausführung)

- **Farbe:** Anniversary White (PWS1, Website-Hex `#F3F4F6`), weiße Karosserie mit roten/grauen Dekoren, **rote Sitzbank**, **schwarze Felgen**, goldene Gabel-Oberrohre mit schwarzen Unterrohren.
- **Technik:** identisch zur Serien-YZ125 2026 (96 kg, 125 cm³, 2-Takt, 300/315 mm, 270/240 mm).
- **Preis:** 8.899 € DE (inkl. Hersteller-Nebenkosten) / £7.900 UK.
- **Bilder:** 8 (6 Studio, 2 Static) unter `_sonderausfuehrungen/yz125-70th-2026/images/`; Dateien `2026-yz125-70th-anniversary-white-<typ>-<nr>.jpg`.

#### 4.6.2 MT-125 2027 (Facelift, am 27.12.2026 aktuell auf der Website)

- **Änderungen gegenüber 2026 (laut 2027er-Factsheet):** neuer Tank mit „125“-Grafik, strukturierte dunkle Texturpaneele mit Glitch-/MT-Grafik, schmale, scharfkantige Frontmaske mit dunkel getöntem Transparentteil und **blade-förmigen LED-Positionslichtern**, **LED-Blinker**, schlankere Silhouette und aktualisierte Graphics. Ein konkret neues Sitzbankmodell nennt das Factsheet nicht.
- **Technik:** Motor und Fahrwerk laut Factsheet unverändert (125 cm³, 11,0 kW @ 10.000, 11,5 Nm @ 8.000, 41-mm-USD, 292/220 mm, Reifen 100/80-17 / 140/70-17), **Gewicht 142 kg** (2026: 138 kg), Tank 10 L, Sitzhöhe 810 mm, Radstand 1325 mm.
- **Farben 2027:** Ice Storm (MLNM4, **blaue 5-Y-Gussräder** laut Studiofoto), **Redline White (BWP1)** – weißer Tank mit schwarzer „125“-Grafik und roten Akzenten, rote vordere Seitenverkleidung, rote Sitzflanken, **rote Felgen**, schwarzer Rahmen –, Icon Blue (DPBMC) und Tech Black (MDNM6) laut API. Im Archiv sind **Redline White** (4 Studio, 1 Action) und **Ice Storm** (1 Studio) vorhanden.
- **Preis DE:** 5.949 € inkl. 350 € (Fahrzeugpreis 5.599 €). UK-Preis am 27.12.2026 noch leer.
- **Bilder:** 6 unter `_ausblick-2027/mt-125/images/`: 5 Studio (4× Redline White, 1× Ice Storm) + 1 Action (Redline White).
- **Einordnung:** Redline White ist **nicht** das rote Collagenbild (dort ist der Tank rot; hier ist der Tank weiß mit roten Verkleidungsteilen und roten Felgen). Das 2027er-Facelift ist nicht Teil der Collage.

#### 4.6.3 YZ125 2027 (am 27.12.2026 aktuell auf der Website)

- **Änderungen:** Fotos zeigen neue/überarbeitete Icon-Blue-Graphics, **blaue Sitzbank** (2026: schwarz) und blaue Forkguards. Die technischen Daten im 2027er-Factsheet sind identisch zur 2026er (96 kg, 125 cm³, 54,0 × 54,5 mm, 1445 mm Radstand, 300/315 mm, 270/240 mm); das Factsheet nennt keine technischen Änderungen.
- **Farben 2027:** Icon Blue (DPBSE) – im Archiv nur diese Farbe belegt.
- **Preis:** 8.699 € DE, £7.300 UK (2027er-Seite).
- **Bilder:** 6 unter `_ausblick-2027/yz125/images/`: 4 Studio + 2 Action (Icon Blue 2027).
- **Einordnung:** Die Collage zeigt die 2026er Icon Blue mit schwarzer Sitzbank. Für 3D muss vorher entschieden werden, ob 2026 oder 2027 gebaut wird.

---

<a id="s5"></a>
## 5. 3D-Übergabe

### 5.1 Koordinatensystem, Einheiten und Ursprung

- **Einheit:** Millimeter (1 Einheit = 1 mm); beim Export nach Blender in Meter skalieren (0,001).
- **Achsen:** **+X = Fahrtrichtung vorn**, **+Y = oben**, **+Z = Fahrzeug rechts** (rechtshändig: X × Y = Z). **Blender-Import:** Standard-Y-up-Import (z. B. glTF/OBJ) bildet X → X (vorn), Y (oben) → Z (oben), Z (rechts) → −Y ab; alternativ vor dem Export um −90° um X drehen.
- **Ursprung:** Mitte zwischen den beiden Radaufstandspunkten auf der Bodenebene (x = 0, y = 0, z = 0). Vorderachse bei x = +Radstand/2, Hinterachse bei x = −Radstand/2. Die Fahrzeugmittelebene ist z = 0; positive Z-Werte liegen rechts (die Auspuffanlage liegt bei allen fünf Modellen auf der rechten Fahrzeugseite, also +Z).
- **Lenkkopf/Vorderrad:** Nachlauf 95 mm bei R125, MT-125 und XSR125; WR125R 117 mm, YZ125 109 mm. Der tatsächliche Gabelversatz (Offset) ist nicht veröffentlicht – im 3D-Modell so einstellen, dass die Gabelstandrohre optisch mittig im Rad stehen und der Nachlauf plausibel wirkt.

### 5.2 Blockout-Geometrie (rechnerisch aus Werksmaßen)

Die Achshöhen ergeben sich aus dem nominellen Reifenaußendurchmesser (siehe 5.4); die Radstandwerte sind Werksangaben. Alle Angaben in mm, gerundet.

| Modell | Radstand | Vorderachse x / y | Hinterachse x / y | Reifen-Außenkante vorn | Reifen-Außenkante hinten | rechnerische Länge über Reifen | Werkslänge | Differenz (Fender/Platte) |
|---|---:|---|---|---:|---:|---:|---:|---:|
| WR125R | 1430 | +715 / 337 | −715 / 333 | +1052 | −1048 | 2100 | 2160 | +60 |
| R125 | 1325 | +662,5 / 296 | −662,5 / 314 | +958 | −977 | 1935 | 1990 | +55 |
| MT-125 | 1325 | +662,5 / 296 | −662,5 / 314 | +958 | −977 | 1935 | 1960 | +25 |
| XSR125 | 1330 | +665 / 293 | −665 / 314 | +958 | −979 | 1937 | 1960 | +23 |
| YZ125 | 1445 | +722,5 / 347 | −722,5 / 331 | +1069 | −1054 | 2123 | 2135 | +12 |

**Blockout-Höhen:** Scheitelpunkt Reifen (y = 2 × Radius): WR vorn 673, hinten 666; R125 592/628; MT 592/628; XSR 586/628; YZ 693/663. Sitzhöhe y = 875/820/810/815/980; Gesamthöhe y = 1195/1145/1065/1065/1295 (jeweils WR/R125/MT/XSR/YZ). Die Gesamthöhe wird von Spiegeloberkanten bzw. bei der YZ von der Startnummerntafel/Lenker bestimmt.

### 5.3 Dimensionen für den Rohaufbau

| Modell | L | B | H | Radstand | Sitz | Bodenfreiheit | Reifen vorn (Ø) | Reifen hinten (Ø) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| WR125R | 2160 | 840 | 1195 | 1430 | 875 | 240 | 673 | 666 |
| R125 | 1990 | 715 | 1145 | 1325 | 820 | 160 | 592 | 628 |
| MT-125 | 1960 | 800 | 1065 | 1325 | 810 | 160 | 592 | 628 |
| XSR125 | 1960 | 800 | 1065 | 1330 | 815 | 160 | 586 | 628 |
| YZ125 | 2135 | 825 | 1295 | 1445 | 980 | 365 | 693 | 663 |

Breite/Höhe ohne Spiegel; die Breite wird bei MT/XSR von Lenker und Spiegeln, bei der R125 von Verkleidung/Spiegeln, bei WR/YZ von Lenker/Fußrasten bzw. Startnummerntafel bestimmt.

### 5.4 Räder, Reifen und Bremsen (nominelle Werte)

Berechnung: Außendurchmesser ≈ Felgendurchmesser + 2 × (Reifenbreite × Querschnitt/100). Reale Reifen fallen je nach Fabrikat/Profil einige Millimeter abweichend aus; die YZ-Werte nutzen die Handbuch-Felgenbreiten.

| Modell | Rad | Reifen | Felge | Querschnitt | Außen-Ø | Radius | Umfang | Felgenbreite |
|---|---|---|---|---|---|---|---|---|
| WR125R | vorn | 2.75-21 | 21″ | ~69,9 mm (100 %) | 673 mm | 337 mm | 2115 mm | nicht veröffentlicht (üblich 21×1,60) |
| WR125R | hinten | 4.10-18 | 18″ | ~104,1 mm (100 %) | 666 mm | 333 mm | 2090 mm | nicht veröffentlicht (üblich 18×2,15) |
| R125 | vorn | 100/80-17 | 17″ | 80 mm | 592 mm | 296 mm | 1859 mm | nicht veröffentlicht (17×2,50–2,75) |
| R125 | hinten | 140/70-17 | 17″ | 98 mm | 628 mm | 314 mm | 1972 mm | nicht veröffentlicht (17×3,50–4,00) |
| MT-125 | vorn | 100/80-17 | 17″ | 80 mm | 592 mm | 296 mm | 1859 mm | nicht veröffentlicht (17×2,50–2,75) |
| MT-125 | hinten | 140/70-17 | 17″ | 98 mm | 628 mm | 314 mm | 1972 mm | nicht veröffentlicht (17×3,50–4,00) |
| XSR125 | vorn | 110/70-17 | 17″ | 77 mm | 586 mm | 293 mm | 1840 mm | nicht veröffentlicht (17×3,00) |
| XSR125 | hinten | 140/70-17 | 17″ | 98 mm | 628 mm | 314 mm | 1972 mm | nicht veröffentlicht (17×3,50) |
| YZ125 | vorn | 80/100-21 | 21×1,60 | 80 mm | 693 mm | 347 mm | 2178 mm | **21×1,60** (Handbuch) |
| YZ125 | hinten | 100/90-19 | 19×1,85 | 90 mm | 663 mm | 331 mm | 2082 mm | **19×1,85** (Handbuch) |

- **Reifendrücke (kalt):** YZ125 100 kPa vorn/hinten (Handbuch). MT-125 2026: 180 kPa / 200 kPa solo, 180/225 kPa mit Sozius (Sekundärquelle). R125: 200/220 kPa (Sekundärquelle). XSR125: 180/200 kPa (Sekundärquelle). WR125R: nicht erfasst.
- **Bremsen:** Vorderradscheiben mit ABS-Ring (außer YZ125); Wave-Scheiben nur YZ125. Sattelpositionen: WR125R Zweikolben-Sattel, R125/MT-125 Radial-Sattel (Fachquelle), XSR125 Axial-Sattel, YZ125 silberner MX-Sattel.
- **Räder:** R125/MT-125: 5 Y-förmig geteilte Speichen (10 Felgenanschlüsse, aus Fotos gezählt). XSR125: offiziell 10 Speichen (5 Y-Paare). WR/YZ: Drahtspeichen, Speichenzahl nicht offiziell, aus Studiofotos auszählen (typisch 36 bei 21″/18″/19″).

### 5.5 Node-Hierarchie für die 3D-Szenen

Empfohlene Hierarchie (gleiche Namen für alle fünf Modelle, damit Szenen austauschbar sind). Pivots jeweils am Dreh-/Anlenkpunkt.

```text
YAMAHA_WR125R_2026 (Root, Empty, Origin = Bodenmitte)
├── CHASSIS (Rahmen, Motor, Tank, Sitz, Airbox, Elektrik, rahmenfeste Anbauteile)
│   ├── FRAME_MAIN
│   ├── ENGINE (Block, Zylinder, Kupplungsdeckel, Lichtmaschinendeckel, Ölwanne)
│   ├── EXHAUST (Krümmer, Vorschalldämpfer, Endtopf, Hitzeschild)
│   ├── TANK (Tank + Tankverkleidung, Tankdeckel)
│   ├── SEAT (Fahrer- + Soziusbank)
│   ├── BODYWORK_FIXED (Seitenteile, Heck, Heckfender, zentraler Kennzeichenhalter mit Rücklicht/Blinkern)
│   ├── FOOTPEGS_RIDER (Fahrerrasten, Schalthebel, Bremshebel)
│   ├── FOOTPEGS_PASSENGER (Soziusrasten, Haltegriffe; rahmenfest – NICHT an der Schwinge)
│   ├── COOLING (Kühler, Schläuche, Ausgleichsbehälter)
│   └── ELECTRICAL (Batterie, ECU/CDI, sichtbarer Kabelbaum)
├── STEERING (Pivot = Lenkkopfachse; Drehung um die geneigte Lenkkopfachse)
│   ├── FORK_UPPER (Gabelbrücken + Oberrohre; starr mit der Lenkung verbunden)
│   ├── FORK_LOWER (Tauchrohre/Achsaufnahme; verschiebt sich entlang der Gabelachse)
│   │   ├── FRONT_FENDER (bei USD-Gabeln; YZ125: MX-Fender ggf. unter FORK_UPPER – Foto prüfen)
│   │   ├── CALIPER_FRONT (sitzt an FORK_LOWER und dreht NICHT mit dem Rad)
│   │   └── FRONT_WHEEL (Pivot = Vorderachse; Drehung um Z)
│   │       ├── RIM, TIRE, SPOKES/HUB, BRAKE_DISC, ABS_RING, AXLE
│   ├── HANDLEBAR (Lenker, Griffe, Armaturen, Brems-/Kupplungshebel, Spiegel)
│   ├── COCKPIT (Instrument, Zündschloss, Maske/Scheinwerfer, vordere Verkleidung)
│   └── TURN_SIGNALS_FRONT (links/rechts)
├── SWINGARM (Pivot = Schwingenachse; Drehung um Z)
│   ├── CHAIN_GUARD, CHAIN (Kette), SPROCKET_CARRIER
│   ├── CALIPER_REAR (sitzt an der Schwinge und dreht NICHT mit dem Rad)
│   └── REAR_WHEEL (Pivot = Hinterachse; Drehung um Z)
│       ├── RIM, TIRE, HUB/SPOKES, BRAKE_DISC, ABS_RING (falls vorhanden), SPROCKET, AXLE
├── REAR_SUSPENSION (Federbein + Umlenkung; Pivots oben/unten)
│   ├── SHOCK (Feder, Dämpfer, Ausgleichsbehälter)
│   └── LINKAGE
└── SIDE_STAND (nur Straßenmodelle; YZ125: keiner)
```

**Modellspezifische Besonderheiten der Hierarchie:**

- **R125:** Zusätzlich `BODYWORK_FRONT_UPPER`, `BODYWORK_SIDE_L/R`, `BELLY_PAN`, `WINDSCREEN`, `MIRRORS_L/R` unter `COCKPIT`/`STEERING`; `REAR_SEAT_COWL`; TFT separat. Die Verkleidungsschalen sollten eigene Pivots an den hinteren Befestigungspunkten haben, damit sie im 3D-Viewer einzeln ein-/ausgeblendet werden können.
- **MT-125:** `HEADLIGHT_MASK` mit zwei Positionslichtstreifen; `TANK_COVER_L/R` (Spoiler) separat; `ALUMINIUM_SWINGARM` als eigenes Material; 2027: strukturierte Texturpaneele und dunkel getönter Maskeneinsatz mit Alpha/Transmission.
- **XSR125:** `ROUND_HEADLIGHT`, `ROUND_GAUGE`, `EXHAUST_HEAT_SHIELD` (gelocht), `TANK_BADGE_L/R`; Blockreifen-Profiltiefe.
- **WR125R:** `FRONT_FENDER` hoch unter `FORK_LOWER`; `EXHAUST_HIGH` (Endtopf unter Heck); `HANDGUARDS` nicht vorhanden; `ABS_RING_FRONT` unter `FRONT_WHEEL`, Single-Channel-Sensor am Rad; bei der Teleskopgabel sind die Oberrohre `FORK_UPPER`, die Tauchrohre mit Achsaufnahme `FORK_LOWER`.
- **YZ125:** Kein `HEADLIGHT`, keine `TURN_SIGNALS`, keine `MIRRORS`, kein `INSTRUMENT`, kein `SIDE_STAND`; dafür `FRONT_NUMBER_PLATE`, `SIDE_NUMBER_PLATES`, `EXPANSION_CHAMBER` (eigenes Mesh, hohe Priorität), `SILENCER`, `KICKSTARTER`, `YPVS_COVER`, `RADIATOR_L/R`, `CHAIN_GOLD` (2026 Icon Blue), `WAVE_DISC_F/R`. `FRONT_FENDER` sitzt beim MX-Motorrad meist an der Gabelbrücke (`FORK_UPPER`) – am Foto prüfen.

**Pivots und Achsen:**

| Baugruppe | Pivot | Dreh-/Bewegungsachse |
|---|---|---|
| Vorderrad | Achsmitte vorn | Z (Rollen); Lenkung nur über den Elternknoten `STEERING` (nicht um Z) |
| Hinterrad | Achsmitte hinten | Z (Rollen) |
| Gabel/Federung vorn | `FORK_LOWER` relativ zu `FORK_UPPER` | Verschieben entlang der Gabelachse (26° bei R125/MT/XSR/YZ, 28°20′ bei WR) |
| Lenkung | `STEERING` am Lenkkopf | Drehung um die geneigte Lenkkopfachse (26° bzw. 28°20′ aus der Hochachse) |
| Schwinge | Schwingenachse am Rahmen | Z (Einfedern) |
| Federbein | obere Aufnahme / untere Umlenkung | Einfedern entlang Dämpferachse |
| Lenker | Klemmung an oberer Gabelbrücke (`HANDLEBAR` unter `STEERING`) | dreht mit `STEERING` um die Lenkkopfachse |
| Kette | Kettenrad vorn/hinten | Kettenglieder als Textur oder Instanzen; kein eigener Pivot nötig |
| Auspuff | Aufhängungspunkte | starr (nur bei Bedarf Vibration) |

### 5.6 Material- und Farbtabelle (Startwerte für PBR)

**Quellenhinweis zu den Hexwerten:** Die Karosserie-Grundfarben sind die Website-Swatches (`colourCode` der Yamaha-Produkt-API; keine Lackcodes). Alle übrigen Hexwerte (Gold, Felgen-Blautöne, Gummi, Textil, Bremsscheiben) sind **PBR-Startwerte bzw. Fotoreferenzen**, keine Messungen und keine offiziellen Yamaha-Farbcodes. Für realistische Lacke: Base Color = Startwert, Metallic ca. 0,6–0,9 bei Metallic-Lacken (Icon Blue, Ice Storm, Anniversary White, Yamaha Blue, Goldfelgen), Roughness 0,25–0,4 mit Clearcoat 1,0. Für matte Kunststoffe Roughness 0,55–0,7.

| Baugruppe | Material | Farbe / Hex (je Modell) | Roughness / Metallic | Hinweise |
|---|---|---|---|---|
| Karosserie lackiert | 2K-Lack mit Klarlack | WR: Icon Blue `#0A2D82`, Yamaha Black `#1B1B1B`; R125: `#333399`, `#000000`, `#F8F7F7`; MT: `#959595`, `#333399`, `#000000`; XSR: `#ffffff`, `#92918F`, `#333399`; YZ: `#0A2D82`, 70th `#F3F4F6` | R 0,28–0,38 · M 0,0–0,3 (Metallic je Lack) | Klarlack separat (Clearcoat 1,0, R 0,05–0,1). Anniversary White R125 ist perlweiß mit roten Flächen; YZ70/MT27 Weiß `#F8F7F7`/`#F3F4F6`. |
| Schwarz-Kunststoff (Innenverkleidung, Spoiler, Kühlergitter, Maske) | PP/ABS, strukturiert | `#101010`–`#1A1A1A` | R 0,55–0,7 · M 0,0 | Nicht mit Glanzlack verwechseln. |
| Sitzbank | Kunstleder/Vinyl mit Naht | Schwarz `#151515`; YZ70 rot `#B5121B`; 2027 YZ blau `#0A2D82` | R 0,65–0,8 · M 0,0 | Leichte Struktur/Naht; XSR mit Retro-Steppung. |
| Motorblock/Gehäuse | Aluminiumguss, lackiert | Schwarz `#141414` (Block) / Silber `#B8BCC0` (Deckel) | R 0,4–0,55 · M 0,7–0,9 (Silber) | Silberne Deckel mit „YAMAHA“-Prägung; YZ-Kupplungsdeckel silber. |
| Rahmen | Stahl lackiert (4T) / Alu (YZ) | Schwarz `#0E0E0E`; YZ Silber `#C4C7CA` | R 0,35–0,5; YZ M 0,9, R 0,35 | YZ-Rahmen roh/klar eloxiert; Schweißnähte an Knotenblechen. |
| Schwinge | Aluminium | Schwarz `#111111` (R125, XSR, MT Tech Black, WR Yamaha Black) / Silber `#C0C3C6` (MT Ice Storm/Icon Blue, WR Icon Blue, YZ) | R 0,35–0,45 · M 0,8–0,95 | YZ mit schwarzem „YAMAHA“-Schriftzug. |
| Gabel | Alu eloxiert / lackiert | Gold `#C9A227` (R125, YZ-Oberrohre); Schwarz `#121212` (MT-125, XSR125, WR125R, YZ-Unterrohre) | R 0,25–0,35 · M 0,85–1,0 (Gold) | Gold ist stark glänzend; Staubabstreifer schwarz. |
| Gussfelgen | Lackiert / eloxiert | R125/MT Blau `#1B2DBF`–`#2A3ED0` (PBR-Annahme), Schwarz `#0C0C0C`; XSR Goldbronze `#A88A45` (Fotoreferenz), Schwarz; YZ Blau `#0A2D82`, Schwarz | R 0,3–0,4 · M 0,6–0,8 | Felgenbetten und Speichenkanten separat abdecken. |
| Drahtspeichen | Stahl, vernickelt/verzinkt | Silber `#C8C8C8` | R 0,25–0,35 · M 1,0 | WR/YZ; YZ-Felgen blau (2026/2027) bzw. schwarz (70th). |
| Reifen | Gummi | `#151515`–`#1B1B1B` mit Staubgrau in Profilrillen | R 0,85–0,95 · M 0,0 | Block-/Stollenprofil; keine Spiegelungen. |
| Bremsscheiben | Edelstahl, geschliffen | `#B5B7B9` | R 0,2–0,3 · M 1,0 | YZ Wave-Scheiben; ABS-Ringe bei 4T. |
| Bremssättel | Aluminium lackiert | Schwarz/dunkelgrau (WR, R125, MT, XSR; Fotos) / Silber `#B0B3B6` (YZ) | R 0,35–0,5 · M 0,7 | R125/MT: Radial-Sattel (Fachquelle); WR/XSR: Axial-Sattel; YZ: MX-Sattel. |
| Auspuff 4T | Edelstahl/Kohlefaser-Optik | Schwarz `#141414`, Hitzeschilder schwarz/silber | R 0,35–0,5 (Metall) / 0,55 (Carbon) | MT: Carbon-Optik-Endkappe; XSR: gelochter Hitzeschutz. |
| Auspuff YZ | Birne Stahl (schwarz lackiert), Silencer Alu | Schwarz `#181818`, Alu `#C0C0C0`, Endkappe schwarz | R 0,45–0,6 (Birne) · M 0,3; Silencer M 0,9, R 0,3 | Schweißnähte an der Birne als Normal/Bump; Hitzeschild. |
| Kette/Kettenrad | Stahl | YZ 2026 gold `#C9A13B`; andere Stahl `#9A9A9A`; Kettenrad Stahl | R 0,3–0,5 · M 1,0 | YZ 520, 112 Glieder. |
| Scheinwerfer/Glas | Polycarbonat/Reflektor | Klar; Reflektor `#D8DCE0`; Blinker bernstein `#F2A32A` | R 0,05–0,15 (Glas) | 4T mit LED; YZ ohne Licht. |
| Cockpit-Displays | Glas + emittierendes Display | Schwarz `#050505`; Display-UI als Textur | R 0,05–0,1 | R125/MT: 5″-TFT; XSR: rundes LCD; WR: LCD. |
| Dekore/Logos | Aufkleber unter Klarlack | Weiß, Hellblau, Gelb (XSR), Gold (XSR Lunar), Rot (70th), Schwarz | R 0,3 (unter Klarlack) | Als Textur/Decals auf separaten UV-Inseln; keine 3D-Geometrie. |
| Kleinteile (Schrauben, Achsen) | Stahl, verzinkt/schwarz | Silber/Grau oder Schwarz | R 0,3 · M 1,0 | Achsmuttern, Bremsscheibenschrauben, Lenkkopfmutter. |

### 5.7 Modellierungs-Reihenfolge und Prioritäten

**Allgemein (für alle fünf):**
1. **Blockout** aus 5.2/5.3 (Achsen, Reifen als Torus/Zylinder, Sitzhöhe, Gesamthöhe, Lenkkopf).
2. **Räder & Bremsen** (höchster Wiedererkennungswert, aber bei Gussrädern einfach; Drahtspeichen bei WR/YZ aufwendig).
3. **Fahrwerk** (Gabel, Gabelbrücken, Schwinge, Federbein, Umlenkung) – Pivots korrekt setzen.
4. **Hauptkarosserie** (Tank, Sitz, Verkleidung/Fender, Heck) – Panelspalten als echte Fugen, nicht nur Textur.
5. **Motor & Auspuff** – sichtbare Bereiche detailliert, verdeckte Bereiche einfach.
6. **Cockpit/Lenker** (Instrument, Schalter, Spiegel, Scheinwerfer, Blinker).
7. **Kleinteile** (Fußrasten, Hebel, Kette, Kennzeichenhalter, Kabel, Schrauben).
8. **Dekore, Lacke, Licht** (Decals als Textur, PBR-Materialien, ggf. Lichtquellen für Scheinwerfer/Rücklicht).
9. **Kontrolle gegen 360°-Frames und Studiofotos** (Silhouette, Spaltmaße, Farbzuordnung).

**Modellspezifische Prioritäten:**

| Modell | Kritische Teile (zuerst) | Häufige Fehlerquellen |
|---|---|---|
| WR125R | 21″/18″-Drahtspeichenräder mit Stollenreifen, Teleskopgabel + hoher Fender, hochgezogener Auspuff, Semi-Double-Cradle-Rahmen | Gabel/Tauchrohre zu dick; Auspuff zu tief; Frontfender zu nah am Rad; Farbvariante Black mit silberner statt schwarzer Schwinge. |
| R125 | Vollverkleidung mit Lufteinlässen, R7-Front (Zentral-LED + 2 Streifen), 5″-TFT, goldene USD-Gabel, 5-Y-Räder | Verkleidung zu „klobig“; Nase nicht M-förmig; Farbtrennung Weiß/Rot bei Anniversary White ungenau; Felgenfarbe verwechselt. |
| MT-125 2026 | Mass-forward-Tank, Twin-Eye-Front, Alu-Schwinge, 5″-TFT, dreiteilige Seitenverkleidung | 2027er-Facelift-Teile versehentlich verwendet (Tank, Sitz, Maske, LED-Blinker); Schwinge bei Tech Black silbern statt schwarz. |
| XSR125 | Runder Scheinwerfer, Rundinstrument, Tropfentank, 10-Speichen-Räder, Blockreifen, gelochter Hitzeschutz | 41-mm-Gabel statt 37 mm; 5-Y-Räder statt 10 Speichen; Semi-Slick statt Blockprofil; rote Teile bei Legend White vergessen. |
| YZ125 | Expansionsbirne, Alu-Silencer, KYB-Fahrwerk, Alu-Rahmen/Schwinge, Wave-Scheiben, 21/19-Drahtspeichenräder | Straßenteile (Licht, Blinker, Spiegel) ergänzt; Birne zu symmetrisch/zu dünn; Sitzbankfarbe 2026 (schwarz) mit 2027 (blau) verwechselt; goldene Gabel-Oberrohre und blaue Forkguards vertauscht. |

### 5.8 Maße, die aus Fotos/Plausibilität geschätzt werden müssen

Yamaha veröffentlicht keine Zeichnungen. Sicher belegt sind nur die Werksmaße aus 3.1/3.2 und die YZ-Handbuchwerte. Zu schätzen (aus Studio-/360-Frames, maßstäblich über bekannte Radstände und Reifendurchmesser):

| Fehlende Größe | Betrifft | Schätzmethode |
|---|---|---|
| Felgenbreiten (außer YZ) | WR, R125, MT, XSR | Reifenbreite und übliche Felgenbreite (Tabelle 5.4); optisch aus Studiofoto prüfen. |
| Gabelversatz (Offset), Gabelbrücken-Abstand | alle | Aus Seiten-/Frontfotos und Nachlauf; Standrohrabstand ≈ Reifenbreite + 15–30 mm. |
| Gabelrohrdurchmesser YZ | YZ | Aus Frontfoto im Verhältnis zur Felgenbreite (21×1,60 = 40,6 mm) schätzen; üblich 48 mm, nicht belegt. |
| Schwingenlänge, Schwingenwinkel, Achsaufnahme | alle | Aus Seitenfoto relativ zu Radstand und Radradien. |
| Lenkkopfwinkel-Lage, Rahmenhauptrohr-Position | alle | Aus Seitenfoto (Tank demontiert nicht verfügbar) – Näherung. |
| Auspuffdurchmesser/-führung (4T) | WR, R125, MT, XSR | Aus Unter-/Seitenfotos; bei R125 weitgehend verdeckt. |
| Birnenvolumen/Verlauf (YZ) | YZ | Aus mehreren Action-/Studiofotos (rechte Seite, 360°-Frames), Querschnitt entlang der Mittellinie. |
| Sitzbankbreite/-dicke, Tankbreite | alle | Aus Front-/Draufsicht (360°-Frames, Actionfotos mit Fahrer). |
| Spiegel-, Lenker- und Hebelmaße | alle | Aus Front-/Draufsicht; Standard-Proportionen. |
| Dekorgrößen und -positionen | alle | Textur aus Studiofotos entzerren (Perspektive beachten); 360°-Frames als Kontrolle. |
| Gefederte vs. ungefederte Teile | alle | Technische Logik (Gabel, Schwinge, Federbein, Rad, Kette). |

---

<a id="s6"></a>
## 6. Datenkonflikte und offene Punkte

### 6.1 Widersprüche und wie sie behandelt werden

| Nr. | Thema | Befund | Umgang in diesem Archiv |
|---|---|---|---|
| 1 | **MT-125 Collage-Farbe** | Collage zeigt rot/schwarz; 2026 offiziell nur Ice Storm, Icon Blue, Tech Black; 2027 „Redline White“ ist weiß/rot mit neuem Facelift. | Als offener Punkt dokumentiert; keine rote 2026er-Farbe erfunden. Vor 3D klären. |
| 2 | **YZ125 Modelljahr** | Website zeigt am 27.12.2026 die 2027er mit blauer Sitzbank; Collage zeigt 2026 Icon Blue mit schwarzer Sitzbank. | Basis 2026 (Collage), 2027 getrennt unter `_ausblick-2027/`. |
| 3 | **MT-125 Modelljahr** | 2027er ist auf der Website aktuell; 2026er Seite weiter abrufbar. | Basis 2026, 2027 getrennt; Gewicht 138 vs. 142 kg. |
| 4 | **WR125R EU vs. JP** | EU-Factsheet: 10,7 kW (14,5 PS) @ 10.000, 11,3 Nm @ 6.500, Bodenfreiheit 240 mm. JP-Spezifikation: 11 kW/11 Nm, 265 mm. | EU/DE-Werte gelten; Abweichung notiert. |
| 5 | **XSR125 EU vs. JP** | EU: 140 kg, Sitz 815 mm, Radstand 1330 mm, Länge 1960 mm. JP: 137 kg, 810 mm, 1325 mm, 2030 mm. | EU-Werte gelten; Abweichung notiert. |
| 6 | **XSR125 Modelljahr** | Seitentitel der Website nennt „2024“; Produktdaten/Factsheet sind 2026 (EU5+). | 2026 gilt. |
| 7 | **R125-Rahmenwerkstoff** | Factsheet: „Diamond“; Fachquellen überwiegend Stahl-Deltabox. | Stahl (schwarz lackiert) angenommen, Unsicherheit notiert. |
| 8 | **R125-Sattel/ABS** | Factsheet nennt weder „radial“ noch ABS; Fachquellen/Händlerdaten: 292-mm-Scheibe mit Radial-Sattel, ABS. | Als „Fachquelle“ markiert; Fotos zeigen ABS-Ring. |
| 9 | **XSR125 ABS/A&S** | Factsheet nennt kein ABS und keine A&S-Kupplung; Fotos zeigen ABS-Ring. | ABS als wahrscheinlich, aber unbestätigt markiert; vor Website/3D prüfen. |
| 10 | **YZ125 Leistung** | Yamaha nennt keine Leistung/kein Drehmoment. | Keine Drittangaben übernommen. |
| 11 | **YZ125 2027 Änderungen** | Das 2027er-Factsheet nennt keine technischen Änderungen und ist datengleich zur 2026er; Fotos zeigen blaue Sitzbank und aktualisierte Graphics. | 2027 nur als Graphics-/Sitzbank-Update (Fotos) dokumentiert; keine nicht belegten Presse-Angaben übernommen. |
| 12 | **Leistungsrundung** | 11,0 kW = 14,75 PS; Yamaha nennt bei MT/XSR „15 PS“, bei R125 „15,0 PS“, bei WR „10,7 kW (14,5 PS)“. | Schreibweisen übernommen; keine Umrechnungsfehler. |
| 13 | **Web-Hex vs. Lack** | Website-Swatches sind stark vereinfacht (z. B. Ice Storm `#959595`, Legend White `#ffffff`). | Nur als Startwerte; tatsächliche Wirkung aus Fotos/Lackmuster. |
| 14 | **Farbcodes** | Es gibt keine öffentliche Yamaha-Lackcode-Liste für alle 2026er-Modelle; die Codes stammen aus den Produkt-SKUs. | Als Yamaha-Farb-IDs dokumentiert, nicht als Lackmischformel. |
| 15 | **Reifendruck/Service 4T** | Nicht in den 2026er-Factsheets; nur Sekundärquellen für MT/R125/XSR; WR offen. | Als Sekundärquelle markiert; YZ aus offiziellem Handbuch. |
| 16 | **Gabel-/Schwingenfarbe WR125R, MT und XSR** | Nicht im Datenblatt; aus Studiofotos abgeleitet: WR-Gabel bei beiden Farben schwarz, WR-Schwinge Icon Blue silbern / Yamaha Black schwarz; MT-Gabel schwarz, MT-Tech-Black-Schwinge schwarz; XSR-Gabel und vorderer Bremssattel schwarz. | Als „Fotos“ markiert; bei 3D gegen 360°-Frames prüfen. |
| 17 | **HTML-Snapshots/News** | Die 19 HTML-Snapshots sind überwiegend SPA-Hüllen (Titel/Meta), die drei News-Snapshots enthalten keinen Artikeltext. | Als Website-Angabe markiert; technische Daten ausschließlich über Factsheets, Handbuch und API belegt. Quickshifter-Vorbereitung (R125) und 350-€-Aufschlüsselung sind Website-Angaben. |

### 6.2 Offene Fragen an den Nutzer (vor 3D)

1. **MT-125:** Welche Farbe soll das 3D-Modell bekommen? Die Collage ist rot, aber 2026 nicht als Werksfarbe belegt. Soll es eine offizielle Farbe (Ice Storm/Icon Blue/Tech Black) sein, eine rote Wunschlackierung, oder die 2027er Redline White?
2. **MT-125 Generation:** 2026 (eckige Twin-Eye-Front, 138 kg) oder 2027 (Facelift, blade-förmige LED-Lichter, 142 kg)?
3. **YZ125 Generation:** 2026 Icon Blue (schwarze Sitzbank, wie Collage) oder 2027 Icon Blue (blaue Sitzbank)?
4. **Weitere Varianten:** Sollen YZ125 70th Anniversary 2026, MT-125 2027 oder YZ125 2027 zusätzlich modelliert werden? (Nicht Teil der Collage; nur teils im Archiv.)
5. **Detailtiefe:** Sollen Motor, Vergaser, Bremsleitungen, Kabelbaum, Kette und Reifenprofil einzeln modelliert werden (showroom-/rendertauglich) oder als Game-Ready-Modell mit Normalmaps?
6. **Farbmuster:** Liegen Lackmuster/Farbcodes beim Yamaha-Händler vor? Die Website-Hexwerte reichen für einen ersten Entwurf, nicht für eine exakte Lacknachbildung.
7. **Bildrechte:** Für eine öffentliche Nutzung auf der Website eigene Renderings verwenden; die archivierten Yamaha-Fotos sind nur interne Referenz.

---

<a id="s7"></a>
## 7. Quellenverzeichnis

Alle Quellen abgerufen am **27.12.2026**. Lokale Pfade beziehen sich auf `Motorradteile/yamaha-125/`. Sekundärquellen sind mit „Sekundärquelle“ gekennzeichnet. **Wichtig:** Die HTML-Dateien in `_quellen/archiv_seiten/` sind SPA-Hüllen (Titel/Meta, 8–12 KB) und die drei News-Snapshots enthalten keinen Artikeltext. Technische Daten sind durch die PDF-Factsheets (Q13–Q18, Q27–Q28), das YZ125-Handbuch (Q19) und die API-JSONs (Q29) belegt; reine Website-/News-Angaben sind im Dossier als solche gekennzeichnet.

| ID | Typ | Titel | URL | Lokal |
|---|---|---|---|---|
| Q1 | Herstellerseite EN 2026 | WR125R – Yamaha Motor UK | https://www.yamaha-motor.eu/gb/en/motorcycles/125cc/pdp/wr125r/ | `_quellen/archiv_seiten/en-wr125r-2026.html` |
| Q2 | Herstellerseite EN 2026 | R125 – Yamaha Motor UK | https://www.yamaha-motor.eu/gb/en/motorcycles/125cc/pdp/r125/ | `_quellen/archiv_seiten/en-r125-2026.html` |
| Q3 | Herstellerseite EN 2026 | MT-125 (2026) – Yamaha Motor UK | https://www.yamaha-motor.eu/gb/en/motorcycles/hyper-naked/pdp/mt-125-2026/ | `_quellen/archiv_seiten/en-mt-125-2026.html` |
| Q4 | Herstellerseite EN 2026 | XSR125 – Yamaha Motor UK | https://www.yamaha-motor.eu/gb/en/motorcycles/sport-heritage/pdp/xsr125/ | `_quellen/archiv_seiten/en-xsr125-2026.html` |
| Q5 | Herstellerseite EN 2026 | YZ125 (2026) – Yamaha Motor UK | https://www.yamaha-motor.eu/gb/en/motorcycles/competition/pdp/yz125-2026/ | `_quellen/archiv_seiten/en-yz125-2026.html` |
| Q6 | Herstellerseite EN 2026 | YZ125 70th Anniversary Edition – Yamaha Motor UK | https://www.yamaha-motor.eu/gb/en/motorcycles/competition/pdp/yz125-70th-anniversary-edition-2026/ | `_quellen/archiv_seiten/en-yz125-70th-2026.html` |
| Q7 | Herstellerseite DE 2026 | WR125R – Yamaha Motor Deutschland | https://www.yamaha-motor.eu/de/de/motorcycles/adventure/pdp/wr125r/ | `_quellen/archiv_seiten/de-wr125r-2026.html` |
| Q8 | Herstellerseite DE 2026 | R125 – Yamaha Motor Deutschland | https://www.yamaha-motor.eu/de/de/motorcycles/supersport/pdp/r125/ | `_quellen/archiv_seiten/de-r125-2026.html` |
| Q9 | Herstellerseite DE 2026 | MT-125 (2026) – Yamaha Motor Deutschland | https://www.yamaha-motor.eu/de/de/motorcycles/hyper-naked/pdp/mt-125-2026/ | `_quellen/archiv_seiten/de-mt-125-2026.html` |
| Q10 | Herstellerseite DE 2026 | XSR125 – Yamaha Motor Deutschland | https://www.yamaha-motor.eu/de/de/motorcycles/sport-heritage/pdp/xsr125/ | `_quellen/archiv_seiten/de-xsr125-2026.html` |
| Q11 | Herstellerseite DE 2026 | YZ125 (2026) – Yamaha Motor Deutschland | https://www.yamaha-motor.eu/de/de/motorcycles/competition/pdp/yz125-2026/ | `_quellen/archiv_seiten/de-yz125-2026.html` |
| Q12 | Herstellerseite DE 2026 | YZ125 70th Anniversary Edition – Yamaha Motor Deutschland | https://www.yamaha-motor.eu/de/de/motorcycles/competition/pdp/yz125-70th-anniversary-edition-2026/ | `_quellen/archiv_seiten/de-yz125-70th-2026.html` |
| Q13 | Factsheet EN 2026 | WR125R – 2026 WR125 en-GB (PDF) | https://cdn2.yamaha-motor.eu/prod/product-assets/2026/WR125/Factsheets/2026-WR125_en-GB.pdf | `_quellen/factsheets/2026-WR125R_en-GB.pdf` |
| Q14 | Factsheet EN 2026 | R125 – 2026 YZF-R125A en-GB (PDF) | https://cdn2.yamaha-motor.eu/prod/product-assets/2026/YZF-R125A/Factsheets/2026-YZF-R125A_en-GB.pdf | `_quellen/factsheets/2026-R125_en-GB.pdf` |
| Q15 | Factsheet EN 2026 | MT-125 – 2026 MT125A en (PDF) | https://cdn2.yamaha-motor.eu/prod/product-assets/2026/MT125A/Factsheets/2026-MT125A_en.pdf | `_quellen/factsheets/2026-MT-125_en.pdf` |
| Q16 | Factsheet EN 2026 | XSR125 – 2026 XS125 en (PDF) | https://cdn2.yamaha-motor.eu/prod/product-assets/2026/XS125/Factsheets/2026-XS125_en.pdf | `_quellen/factsheets/2026-XSR125_en.pdf` |
| Q17 | Factsheet EN 2026 | YZ125 – 2026 YZ125LC en-GB (PDF) | https://cdn2.yamaha-motor.eu/prod/product-assets/2026/YZ125LC/Factsheets/2026-YZ125LC_en-GB.pdf | `_quellen/factsheets/2026-YZ125_en-GB.pdf` |
| Q18 | Factsheet EN 2026 | YZ125 70th Anniversary Edition – 2026 YZ125LCSV en-GB (PDF) | https://cdn2.yamaha-motor.eu/prod/product-assets/2026/YZ125LCSV/Factsheets/2026-YZ125LCSV_en-GB.pdf | `_quellen/factsheets/2026-YZ125-70th-Anniversary_en-GB.pdf` |
| Q19 | Offizielles Handbuch 2026 | YZ125/YZ125T Owner’s Manual 2026 (PDF, D68-28199-51-E0) | https://cdn2.yamaha-motor.eu/prod/owner-manuals/Motorcycles/PD682819951E_1.pdf | `_quellen/handbuecher/YZ125_2026_Owner_Manual_EN.pdf` |
| Q20 | Yamaha News 16.04.2025 | New XSR125 & XSR125 Legacy | https://www.yamaha-motor.eu/gb/en/news/2025/new-xsr125-and-xsr125-legacy/ | `_quellen/archiv_seiten/news-2025-xsr125-en.html` |
| Q21 | Yamaha News 20.10.2026 | Next-generation Yamaha MT-125 (2027) | https://www.yamaha-motor.eu/ie/en/news/2026/next-generation-yamaha-mt-125/ | `_quellen/archiv_seiten/news-2026-next-gen-mt-125-en.html` |
| Q22 | Yamaha News 22.10.2026 | Yamaha 2027 Motorcycles and Scooters | https://www.yamaha-motor.eu/gb/en/news/2026/yamaha-2027-motorcycles-and-scooters-a-bold-new-era/ | `_quellen/archiv_seiten/news-2026-yamaha-2027-lineup-en.html` |
| Q23 | Herstellerseite EN 2027 | MT-125 (2027, aktuell am 27.12.2026) | https://www.yamaha-motor.eu/gb/en/motorcycles/hyper-naked/pdp/mt-125/ | `_quellen/archiv_seiten/en-mt-125-2027.html` |
| Q24 | Herstellerseite EN 2027 | YZ125 (2027, aktuell am 27.12.2026) | https://www.yamaha-motor.eu/gb/en/motorcycles/competition/pdp/yz125/ | `_quellen/archiv_seiten/en-yz125-2027.html` |
| Q25 | Herstellerseite DE 2027 | MT-125 (2027) – Yamaha Motor Deutschland | https://www.yamaha-motor.eu/de/de/motorcycles/hyper-naked/pdp/mt-125/ | `_quellen/archiv_seiten/de-mt-125-2027.html` |
| Q26 | Herstellerseite DE 2027 | YZ125 (2027) – Yamaha Motor Deutschland | https://www.yamaha-motor.eu/de/de/motorcycles/competition/pdp/yz125/ | `_quellen/archiv_seiten/de-yz125-2027.html` |
| Q27 | Factsheet EN 2027 | MT-125 – 2027 MT125A en-GB (PDF) | https://cdn2.yamaha-motor.eu/prod/product-assets/2027/MT125A/Factsheets/2027-MT125A_en-GB.pdf | `_quellen/factsheets/2027-MT-125_en-GB.pdf` |
| Q28 | Factsheet EN 2027 | YZ125 – 2027 YZ125LC en-GB (PDF) | https://cdn2.yamaha-motor.eu/prod/product-assets/2027/YZ125LC/Factsheets/2027-YZ125LC_en-GB.pdf | `_quellen/factsheets/2027-YZ125_en-GB.pdf` |
| Q29 | Produkt-API (JSON) | Yamaha-Hyperdrive-Produktdaten 2026/2027 (EN + DE) | https://hyperdrive.yamaha-motor.eu/products/yme-prod-de/slug=mt-125-2026?locale=de-DE | `_quellen/api_json/` (16 Hyperdrive- + 8 Seiten-JSONs) |
| Q30 | Sekundärquelle (Service) | 2026 Yamaha MT-125 Owner’s Manual – Zusammenfassung | https://ownersmanuals2.com/yamaha/mt-125-2026-owners-manual-112954 | – |
| Q31 | Sekundärquelle (Service) | 2026 Yamaha YZF-R125 Owner’s Manual – Auszug | https://www.notice-facile.com/en/manual/3041019/yamaha+yzf-r125-2026 | – |
| Q32 | Sekundärquelle (Lackcodes) | Yamaha MT-125 / XSR125 / R125 / YZ125 Farbnamen und Lackcodes | https://oem-motordecals.com/en/model-history/yamaha-mt125 | – |
| Q33 | Sekundärquelle (JP-Spezifikation) | Yamaha WR125R 2026 – japanische Spezifikation | https://www.yamaha-motor.co.jp/mc/spec-data/secret/wr125r-2026.html | – |
| Q34 | Sekundärquelle (Modellhistorie) | Yamaha 2026 EICMA-Broschüre „2026 Motorcycles“ | https://www.yamaha-motor.eu/content/dam/yme/language-masters/en/eicma-2025/digital-brochures/2026_EICMA_MC_BROCHURE_EN.pdf | – |

**Archivstruktur `_quellen/`:** 19 HTML-Snapshots, überwiegend SPA-Hüllen (`archiv_seiten/`), 8 Factsheets als PDF + 8 Textauszüge (`factsheets/`), 1 Handbuch-PDF + Textauszug (`handbuecher/`), 24 JSON-Dateien (`api_json/`), Build-Skript mit Auswahlliste (`skripte/build_manifest.py`, `skripte/selection.json`).


---

<a id="s8"></a>
## 8. Bildindex

Vollständiger Index aller **149 Referenzbilder** (alphabetisch nach Dateiname innerhalb jeder Gruppe). Ein Klick auf den Dateinamen öffnet das Bild; Original-URL, Yamaha-Originaldateiname, Pixelmaße und ausführliche Notiz stehen in `manifest.json` → `bilder`.

**Übersichten in `00-uebersicht/` (7 JPEGs):** [vergleich-5-modelle.jpg](00-uebersicht/vergleich-5-modelle.jpg) (Deckblatt) · [kontaktbogen-01-wr125r.jpg](00-uebersicht/kontaktbogen-01-wr125r.jpg) · [kontaktbogen-02-r125.jpg](00-uebersicht/kontaktbogen-02-r125.jpg) · [kontaktbogen-03-mt-125.jpg](00-uebersicht/kontaktbogen-03-mt-125.jpg) · [kontaktbogen-04-xsr125.jpg](00-uebersicht/kontaktbogen-04-xsr125.jpg) · [kontaktbogen-05-yz125.jpg](00-uebersicht/kontaktbogen-05-yz125.jpg) · [kontaktbogen-06-sonderausfuehrungen-2027.jpg](00-uebersicht/kontaktbogen-06-sonderausfuehrungen-2027.jpg)

### 8.1 WR125R (29 Bilder)

| Datei | Motiv |
|---|---|
| [2026-wr125r-icon-blue-360-f001.jpg](01-yamaha-wr125r/images/2026-wr125r-icon-blue-360-f001.jpg) | WR125R Icon Blue – 360°-Frame 001 |
| [2026-wr125r-icon-blue-360-f010.jpg](01-yamaha-wr125r/images/2026-wr125r-icon-blue-360-f010.jpg) | WR125R Icon Blue – 360°-Frame 010 |
| [2026-wr125r-icon-blue-360-f019.jpg](01-yamaha-wr125r/images/2026-wr125r-icon-blue-360-f019.jpg) | WR125R Icon Blue – 360°-Frame 019 |
| [2026-wr125r-icon-blue-360-f028.jpg](01-yamaha-wr125r/images/2026-wr125r-icon-blue-360-f028.jpg) | WR125R Icon Blue – 360°-Frame 028 |
| [2026-wr125r-icon-blue-action-007.jpg](01-yamaha-wr125r/images/2026-wr125r-icon-blue-action-007.jpg) | WR125R Icon Blue – Action 007 |
| [2026-wr125r-icon-blue-action-010.jpg](01-yamaha-wr125r/images/2026-wr125r-icon-blue-action-010.jpg) | WR125R Icon Blue – Action 010 |
| [2026-wr125r-icon-blue-action-017.jpg](01-yamaha-wr125r/images/2026-wr125r-icon-blue-action-017.jpg) | WR125R Icon Blue – Action 017 |
| [2026-wr125r-icon-blue-static-003.jpg](01-yamaha-wr125r/images/2026-wr125r-icon-blue-static-003.jpg) | WR125R Icon Blue – Pressefoto 003 |
| [2026-wr125r-icon-blue-static-011.jpg](01-yamaha-wr125r/images/2026-wr125r-icon-blue-static-011.jpg) | WR125R Icon Blue – Pressefoto 011 |
| [2026-wr125r-icon-blue-static-014.jpg](01-yamaha-wr125r/images/2026-wr125r-icon-blue-static-014.jpg) | WR125R Icon Blue – Pressefoto 014 |
| [2026-wr125r-icon-blue-studio-001.jpg](01-yamaha-wr125r/images/2026-wr125r-icon-blue-studio-001.jpg) | WR125R Icon Blue – Studio 001 |
| [2026-wr125r-icon-blue-studio-002.jpg](01-yamaha-wr125r/images/2026-wr125r-icon-blue-studio-002.jpg) | WR125R Icon Blue – Studio 002 |
| [2026-wr125r-icon-blue-studio-004.jpg](01-yamaha-wr125r/images/2026-wr125r-icon-blue-studio-004.jpg) | WR125R Icon Blue – Studio 004 |
| [2026-wr125r-icon-blue-studio-005.jpg](01-yamaha-wr125r/images/2026-wr125r-icon-blue-studio-005.jpg) | WR125R Icon Blue – Studio 005 |
| [2026-wr125r-yamaha-black-360-f001.jpg](01-yamaha-wr125r/images/2026-wr125r-yamaha-black-360-f001.jpg) | WR125R Yamaha Black – 360°-Frame 001 |
| [2026-wr125r-yamaha-black-360-f010.jpg](01-yamaha-wr125r/images/2026-wr125r-yamaha-black-360-f010.jpg) | WR125R Yamaha Black – 360°-Frame 010 |
| [2026-wr125r-yamaha-black-360-f019.jpg](01-yamaha-wr125r/images/2026-wr125r-yamaha-black-360-f019.jpg) | WR125R Yamaha Black – 360°-Frame 019 |
| [2026-wr125r-yamaha-black-360-f028.jpg](01-yamaha-wr125r/images/2026-wr125r-yamaha-black-360-f028.jpg) | WR125R Yamaha Black – 360°-Frame 028 |
| [2026-wr125r-yamaha-black-action-002.jpg](01-yamaha-wr125r/images/2026-wr125r-yamaha-black-action-002.jpg) | WR125R Yamaha Black – Action 002 |
| [2026-wr125r-yamaha-black-action-003.jpg](01-yamaha-wr125r/images/2026-wr125r-yamaha-black-action-003.jpg) | WR125R Yamaha Black – Action 003 |
| [2026-wr125r-yamaha-black-static-003.jpg](01-yamaha-wr125r/images/2026-wr125r-yamaha-black-static-003.jpg) | WR125R Yamaha Black – Pressefoto 003 |
| [2026-wr125r-yamaha-black-static-005.jpg](01-yamaha-wr125r/images/2026-wr125r-yamaha-black-static-005.jpg) | WR125R Yamaha Black – Pressefoto 005 |
| [2026-wr125r-yamaha-black-static-006.jpg](01-yamaha-wr125r/images/2026-wr125r-yamaha-black-static-006.jpg) | WR125R Yamaha Black – Pressefoto 006 |
| [2026-wr125r-yamaha-black-studio-001.jpg](01-yamaha-wr125r/images/2026-wr125r-yamaha-black-studio-001.jpg) | WR125R Yamaha Black – Studio 001 |
| [2026-wr125r-yamaha-black-studio-002.jpg](01-yamaha-wr125r/images/2026-wr125r-yamaha-black-studio-002.jpg) | WR125R Yamaha Black – Studio 002 |
| [2026-wr125r-yamaha-black-studio-003.jpg](01-yamaha-wr125r/images/2026-wr125r-yamaha-black-studio-003.jpg) | WR125R Yamaha Black – Studio 003 |
| [2026-wr125r-yamaha-black-studio-004.jpg](01-yamaha-wr125r/images/2026-wr125r-yamaha-black-studio-004.jpg) | WR125R Yamaha Black – Studio 004 |
| [2026-wr125r-yamaha-black-studio-005.jpg](01-yamaha-wr125r/images/2026-wr125r-yamaha-black-studio-005.jpg) | WR125R Yamaha Black – Studio 005 |
| [2026-wr125r-yamaha-black-studio-006.jpg](01-yamaha-wr125r/images/2026-wr125r-yamaha-black-studio-006.jpg) | WR125R Yamaha Black – Studio 006 |

### 8.2 R125 (34 Bilder)

| Datei | Motiv |
|---|---|
| [2026-r125-anniversary-white-360-f001.jpg](02-yamaha-r125/images/2026-r125-anniversary-white-360-f001.jpg) | R125 Anniversary White – 360°-Frame 001 |
| [2026-r125-anniversary-white-360-f010.jpg](02-yamaha-r125/images/2026-r125-anniversary-white-360-f010.jpg) | R125 Anniversary White – 360°-Frame 010 |
| [2026-r125-anniversary-white-360-f019.jpg](02-yamaha-r125/images/2026-r125-anniversary-white-360-f019.jpg) | R125 Anniversary White – 360°-Frame 019 |
| [2026-r125-anniversary-white-360-f028.jpg](02-yamaha-r125/images/2026-r125-anniversary-white-360-f028.jpg) | R125 Anniversary White – 360°-Frame 028 |
| [2026-r125-anniversary-white-studio-001.jpg](02-yamaha-r125/images/2026-r125-anniversary-white-studio-001.jpg) | R125 Anniversary White – Studio 001 |
| [2026-r125-anniversary-white-studio-002.jpg](02-yamaha-r125/images/2026-r125-anniversary-white-studio-002.jpg) | R125 Anniversary White – Studio 002 |
| [2026-r125-anniversary-white-studio-004.jpg](02-yamaha-r125/images/2026-r125-anniversary-white-studio-004.jpg) | R125 Anniversary White – Studio 004 |
| [2026-r125-anniversary-white-studio-006.jpg](02-yamaha-r125/images/2026-r125-anniversary-white-studio-006.jpg) | R125 Anniversary White – Studio 006 |
| [2026-r125-anniversary-white-studio-007.jpg](02-yamaha-r125/images/2026-r125-anniversary-white-studio-007.jpg) | R125 Anniversary White – Studio 007 |
| [2026-r125-anniversary-white-studio-008.jpg](02-yamaha-r125/images/2026-r125-anniversary-white-studio-008.jpg) | R125 Anniversary White – Studio 008 |
| [2026-r125-icon-blue-360-f001.jpg](02-yamaha-r125/images/2026-r125-icon-blue-360-f001.jpg) | R125 Icon Blue – 360°-Frame 001 |
| [2026-r125-icon-blue-360-f010.jpg](02-yamaha-r125/images/2026-r125-icon-blue-360-f010.jpg) | R125 Icon Blue – 360°-Frame 010 |
| [2026-r125-icon-blue-360-f019.jpg](02-yamaha-r125/images/2026-r125-icon-blue-360-f019.jpg) | R125 Icon Blue – 360°-Frame 019 |
| [2026-r125-icon-blue-360-f028.jpg](02-yamaha-r125/images/2026-r125-icon-blue-360-f028.jpg) | R125 Icon Blue – 360°-Frame 028 |
| [2026-r125-icon-blue-action-004.jpg](02-yamaha-r125/images/2026-r125-icon-blue-action-004.jpg) | R125 Icon Blue – Action 004 |
| [2026-r125-icon-blue-action-005.jpg](02-yamaha-r125/images/2026-r125-icon-blue-action-005.jpg) | R125 Icon Blue – Action 005 |
| [2026-r125-icon-blue-studio-001.jpg](02-yamaha-r125/images/2026-r125-icon-blue-studio-001.jpg) | R125 Icon Blue – Studio 001 |
| [2026-r125-icon-blue-studio-002.jpg](02-yamaha-r125/images/2026-r125-icon-blue-studio-002.jpg) | R125 Icon Blue – Studio 002 |
| [2026-r125-icon-blue-studio-004.jpg](02-yamaha-r125/images/2026-r125-icon-blue-studio-004.jpg) | R125 Icon Blue – Studio 004 |
| [2026-r125-icon-blue-studio-006.jpg](02-yamaha-r125/images/2026-r125-icon-blue-studio-006.jpg) | R125 Icon Blue – Studio 006 |
| [2026-r125-icon-blue-studio-007.jpg](02-yamaha-r125/images/2026-r125-icon-blue-studio-007.jpg) | R125 Icon Blue – Studio 007 |
| [2026-r125-icon-blue-studio-008.jpg](02-yamaha-r125/images/2026-r125-icon-blue-studio-008.jpg) | R125 Icon Blue – Studio 008 |
| [2026-r125-tech-black-360-f001.jpg](02-yamaha-r125/images/2026-r125-tech-black-360-f001.jpg) | R125 Tech Black – 360°-Frame 001 |
| [2026-r125-tech-black-360-f010.jpg](02-yamaha-r125/images/2026-r125-tech-black-360-f010.jpg) | R125 Tech Black – 360°-Frame 010 |
| [2026-r125-tech-black-360-f019.jpg](02-yamaha-r125/images/2026-r125-tech-black-360-f019.jpg) | R125 Tech Black – 360°-Frame 019 |
| [2026-r125-tech-black-360-f028.jpg](02-yamaha-r125/images/2026-r125-tech-black-360-f028.jpg) | R125 Tech Black – 360°-Frame 028 |
| [2026-r125-tech-black-action-001.jpg](02-yamaha-r125/images/2026-r125-tech-black-action-001.jpg) | R125 Tech Black – Action 001 |
| [2026-r125-tech-black-action-002.jpg](02-yamaha-r125/images/2026-r125-tech-black-action-002.jpg) | R125 Tech Black – Action 002 |
| [2026-r125-tech-black-studio-001.jpg](02-yamaha-r125/images/2026-r125-tech-black-studio-001.jpg) | R125 Tech Black – Studio 001 |
| [2026-r125-tech-black-studio-002.jpg](02-yamaha-r125/images/2026-r125-tech-black-studio-002.jpg) | R125 Tech Black – Studio 002 |
| [2026-r125-tech-black-studio-004.jpg](02-yamaha-r125/images/2026-r125-tech-black-studio-004.jpg) | R125 Tech Black – Studio 004 |
| [2026-r125-tech-black-studio-006.jpg](02-yamaha-r125/images/2026-r125-tech-black-studio-006.jpg) | R125 Tech Black – Studio 006 |
| [2026-r125-tech-black-studio-007.jpg](02-yamaha-r125/images/2026-r125-tech-black-studio-007.jpg) | R125 Tech Black – Studio 007 |
| [2026-r125-tech-black-studio-008.jpg](02-yamaha-r125/images/2026-r125-tech-black-studio-008.jpg) | R125 Tech Black – Studio 008 |

### 8.3 MT-125 2026 (27 Bilder)

| Datei | Motiv |
|---|---|
| [2026-mt-125-ice-storm-360-f001.jpg](03-yamaha-mt-125/images/2026-mt-125-ice-storm-360-f001.jpg) | MT-125 Ice Storm – 360°-Frame 001 |
| [2026-mt-125-ice-storm-360-f010.jpg](03-yamaha-mt-125/images/2026-mt-125-ice-storm-360-f010.jpg) | MT-125 Ice Storm – 360°-Frame 010 |
| [2026-mt-125-ice-storm-360-f019.jpg](03-yamaha-mt-125/images/2026-mt-125-ice-storm-360-f019.jpg) | MT-125 Ice Storm – 360°-Frame 019 |
| [2026-mt-125-ice-storm-360-f028.jpg](03-yamaha-mt-125/images/2026-mt-125-ice-storm-360-f028.jpg) | MT-125 Ice Storm – 360°-Frame 028 |
| [2026-mt-125-ice-storm-action-001.jpg](03-yamaha-mt-125/images/2026-mt-125-ice-storm-action-001.jpg) | MT-125 Ice Storm – Action 001 |
| [2026-mt-125-ice-storm-action-004.jpg](03-yamaha-mt-125/images/2026-mt-125-ice-storm-action-004.jpg) | MT-125 Ice Storm – Action 004 |
| [2026-mt-125-ice-storm-action-009.jpg](03-yamaha-mt-125/images/2026-mt-125-ice-storm-action-009.jpg) | MT-125 Ice Storm – Action 009 |
| [2026-mt-125-ice-storm-static-010.jpg](03-yamaha-mt-125/images/2026-mt-125-ice-storm-static-010.jpg) | MT-125 Ice Storm – Pressefoto 010 |
| [2026-mt-125-ice-storm-static-011.jpg](03-yamaha-mt-125/images/2026-mt-125-ice-storm-static-011.jpg) | MT-125 Ice Storm – Pressefoto 011 |
| [2026-mt-125-ice-storm-studio-001.jpg](03-yamaha-mt-125/images/2026-mt-125-ice-storm-studio-001.jpg) | MT-125 Ice Storm – Studio 001 |
| [2026-mt-125-ice-storm-studio-002.jpg](03-yamaha-mt-125/images/2026-mt-125-ice-storm-studio-002.jpg) | MT-125 Ice Storm – Studio 002 |
| [2026-mt-125-ice-storm-studio-003.jpg](03-yamaha-mt-125/images/2026-mt-125-ice-storm-studio-003.jpg) | MT-125 Ice Storm – Studio 003 |
| [2026-mt-125-ice-storm-studio-004.jpg](03-yamaha-mt-125/images/2026-mt-125-ice-storm-studio-004.jpg) | MT-125 Ice Storm – Studio 004 |
| [2026-mt-125-ice-storm-studio-005.jpg](03-yamaha-mt-125/images/2026-mt-125-ice-storm-studio-005.jpg) | MT-125 Ice Storm – Studio 005 |
| [2026-mt-125-ice-storm-studio-006.jpg](03-yamaha-mt-125/images/2026-mt-125-ice-storm-studio-006.jpg) | MT-125 Ice Storm – Studio 006 |
| [2026-mt-125-icon-blue-studio-001.jpg](03-yamaha-mt-125/images/2026-mt-125-icon-blue-studio-001.jpg) | MT-125 Icon Blue – Studio 001 |
| [2026-mt-125-icon-blue-studio-002.jpg](03-yamaha-mt-125/images/2026-mt-125-icon-blue-studio-002.jpg) | MT-125 Icon Blue – Studio 002 |
| [2026-mt-125-icon-blue-studio-003.jpg](03-yamaha-mt-125/images/2026-mt-125-icon-blue-studio-003.jpg) | MT-125 Icon Blue – Studio 003 |
| [2026-mt-125-icon-blue-studio-004.jpg](03-yamaha-mt-125/images/2026-mt-125-icon-blue-studio-004.jpg) | MT-125 Icon Blue – Studio 004 |
| [2026-mt-125-icon-blue-studio-005.jpg](03-yamaha-mt-125/images/2026-mt-125-icon-blue-studio-005.jpg) | MT-125 Icon Blue – Studio 005 |
| [2026-mt-125-icon-blue-studio-006.jpg](03-yamaha-mt-125/images/2026-mt-125-icon-blue-studio-006.jpg) | MT-125 Icon Blue – Studio 006 |
| [2026-mt-125-tech-black-studio-001.jpg](03-yamaha-mt-125/images/2026-mt-125-tech-black-studio-001.jpg) | MT-125 Tech Black – Studio 001 |
| [2026-mt-125-tech-black-studio-002.jpg](03-yamaha-mt-125/images/2026-mt-125-tech-black-studio-002.jpg) | MT-125 Tech Black – Studio 002 |
| [2026-mt-125-tech-black-studio-003.jpg](03-yamaha-mt-125/images/2026-mt-125-tech-black-studio-003.jpg) | MT-125 Tech Black – Studio 003 |
| [2026-mt-125-tech-black-studio-004.jpg](03-yamaha-mt-125/images/2026-mt-125-tech-black-studio-004.jpg) | MT-125 Tech Black – Studio 004 |
| [2026-mt-125-tech-black-studio-005.jpg](03-yamaha-mt-125/images/2026-mt-125-tech-black-studio-005.jpg) | MT-125 Tech Black – Studio 005 |
| [2026-mt-125-tech-black-studio-006.jpg](03-yamaha-mt-125/images/2026-mt-125-tech-black-studio-006.jpg) | MT-125 Tech Black – Studio 006 |

### 8.4 XSR125 (23 Bilder)

| Datei | Motiv |
|---|---|
| [2026-xsr125-legend-white-action-003.jpg](04-yamaha-xsr125/images/2026-xsr125-legend-white-action-003.jpg) | XSR125 Legend White – Action 003 |
| [2026-xsr125-legend-white-action-004.jpg](04-yamaha-xsr125/images/2026-xsr125-legend-white-action-004.jpg) | XSR125 Legend White – Action 004 |
| [2026-xsr125-legend-white-static-004.jpg](04-yamaha-xsr125/images/2026-xsr125-legend-white-static-004.jpg) | XSR125 Legend White – Pressefoto 004 |
| [2026-xsr125-legend-white-static-008.jpg](04-yamaha-xsr125/images/2026-xsr125-legend-white-static-008.jpg) | XSR125 Legend White – Pressefoto 008 |
| [2026-xsr125-legend-white-studio-001.jpg](04-yamaha-xsr125/images/2026-xsr125-legend-white-studio-001.jpg) | XSR125 Legend White – Studio 001 |
| [2026-xsr125-legend-white-studio-002.jpg](04-yamaha-xsr125/images/2026-xsr125-legend-white-studio-002.jpg) | XSR125 Legend White – Studio 002 |
| [2026-xsr125-legend-white-studio-004.jpg](04-yamaha-xsr125/images/2026-xsr125-legend-white-studio-004.jpg) | XSR125 Legend White – Studio 004 |
| [2026-xsr125-legend-white-studio-006.jpg](04-yamaha-xsr125/images/2026-xsr125-legend-white-studio-006.jpg) | XSR125 Legend White – Studio 006 |
| [2026-xsr125-lunar-grey-action-001.jpg](04-yamaha-xsr125/images/2026-xsr125-lunar-grey-action-001.jpg) | XSR125 Lunar Grey – Action 001 |
| [2026-xsr125-lunar-grey-studio-001.jpg](04-yamaha-xsr125/images/2026-xsr125-lunar-grey-studio-001.jpg) | XSR125 Lunar Grey – Studio 001 |
| [2026-xsr125-lunar-grey-studio-002.jpg](04-yamaha-xsr125/images/2026-xsr125-lunar-grey-studio-002.jpg) | XSR125 Lunar Grey – Studio 002 |
| [2026-xsr125-lunar-grey-studio-004.jpg](04-yamaha-xsr125/images/2026-xsr125-lunar-grey-studio-004.jpg) | XSR125 Lunar Grey – Studio 004 |
| [2026-xsr125-lunar-grey-studio-006.jpg](04-yamaha-xsr125/images/2026-xsr125-lunar-grey-studio-006.jpg) | XSR125 Lunar Grey – Studio 006 |
| [2026-xsr125-yamaha-blue-360-f001.jpg](04-yamaha-xsr125/images/2026-xsr125-yamaha-blue-360-f001.jpg) | XSR125 Yamaha Blue – 360°-Frame 001 |
| [2026-xsr125-yamaha-blue-360-f010.jpg](04-yamaha-xsr125/images/2026-xsr125-yamaha-blue-360-f010.jpg) | XSR125 Yamaha Blue – 360°-Frame 010 |
| [2026-xsr125-yamaha-blue-360-f019.jpg](04-yamaha-xsr125/images/2026-xsr125-yamaha-blue-360-f019.jpg) | XSR125 Yamaha Blue – 360°-Frame 019 |
| [2026-xsr125-yamaha-blue-360-f028.jpg](04-yamaha-xsr125/images/2026-xsr125-yamaha-blue-360-f028.jpg) | XSR125 Yamaha Blue – 360°-Frame 028 |
| [2026-xsr125-yamaha-blue-studio-001.jpg](04-yamaha-xsr125/images/2026-xsr125-yamaha-blue-studio-001.jpg) | XSR125 Yamaha Blue – Studio 001 |
| [2026-xsr125-yamaha-blue-studio-002.jpg](04-yamaha-xsr125/images/2026-xsr125-yamaha-blue-studio-002.jpg) | XSR125 Yamaha Blue – Studio 002 |
| [2026-xsr125-yamaha-blue-studio-003.jpg](04-yamaha-xsr125/images/2026-xsr125-yamaha-blue-studio-003.jpg) | XSR125 Yamaha Blue – Studio 003 |
| [2026-xsr125-yamaha-blue-studio-004.jpg](04-yamaha-xsr125/images/2026-xsr125-yamaha-blue-studio-004.jpg) | XSR125 Yamaha Blue – Studio 004 |
| [2026-xsr125-yamaha-blue-studio-005.jpg](04-yamaha-xsr125/images/2026-xsr125-yamaha-blue-studio-005.jpg) | XSR125 Yamaha Blue – Studio 005 |
| [2026-xsr125-yamaha-blue-studio-006.jpg](04-yamaha-xsr125/images/2026-xsr125-yamaha-blue-studio-006.jpg) | XSR125 Yamaha Blue – Studio 006 |

### 8.5 YZ125 2026 (16 Bilder)

| Datei | Motiv |
|---|---|
| [2026-yz125-icon-blue-360-f001.jpg](05-yamaha-yz125/images/2026-yz125-icon-blue-360-f001.jpg) | YZ125 Icon Blue – 360°-Frame 001 |
| [2026-yz125-icon-blue-360-f010.jpg](05-yamaha-yz125/images/2026-yz125-icon-blue-360-f010.jpg) | YZ125 Icon Blue – 360°-Frame 010 |
| [2026-yz125-icon-blue-360-f019.jpg](05-yamaha-yz125/images/2026-yz125-icon-blue-360-f019.jpg) | YZ125 Icon Blue – 360°-Frame 019 |
| [2026-yz125-icon-blue-360-f028.jpg](05-yamaha-yz125/images/2026-yz125-icon-blue-360-f028.jpg) | YZ125 Icon Blue – 360°-Frame 028 |
| [2026-yz125-icon-blue-action-002.jpg](05-yamaha-yz125/images/2026-yz125-icon-blue-action-002.jpg) | YZ125 Icon Blue – Action 002 |
| [2026-yz125-icon-blue-action-005.jpg](05-yamaha-yz125/images/2026-yz125-icon-blue-action-005.jpg) | YZ125 Icon Blue – Action 005 |
| [2026-yz125-icon-blue-action-010.jpg](05-yamaha-yz125/images/2026-yz125-icon-blue-action-010.jpg) | YZ125 Icon Blue – Action 010 |
| [2026-yz125-icon-blue-action-011.jpg](05-yamaha-yz125/images/2026-yz125-icon-blue-action-011.jpg) | YZ125 Icon Blue – Action 011 |
| [2026-yz125-icon-blue-static-001.jpg](05-yamaha-yz125/images/2026-yz125-icon-blue-static-001.jpg) | YZ125 Icon Blue – Pressefoto 001 |
| [2026-yz125-icon-blue-static-002.jpg](05-yamaha-yz125/images/2026-yz125-icon-blue-static-002.jpg) | YZ125 Icon Blue – Pressefoto 002 |
| [2026-yz125-icon-blue-studio-001.jpg](05-yamaha-yz125/images/2026-yz125-icon-blue-studio-001.jpg) | YZ125 Icon Blue – Studio 001 |
| [2026-yz125-icon-blue-studio-002.jpg](05-yamaha-yz125/images/2026-yz125-icon-blue-studio-002.jpg) | YZ125 Icon Blue – Studio 002 |
| [2026-yz125-icon-blue-studio-004.jpg](05-yamaha-yz125/images/2026-yz125-icon-blue-studio-004.jpg) | YZ125 Icon Blue – Studio 004 |
| [2026-yz125-icon-blue-studio-006.jpg](05-yamaha-yz125/images/2026-yz125-icon-blue-studio-006.jpg) | YZ125 Icon Blue – Studio 006 |
| [2026-yz125-icon-blue-studio-007.jpg](05-yamaha-yz125/images/2026-yz125-icon-blue-studio-007.jpg) | YZ125 Icon Blue – Studio 007 |
| [2026-yz125-icon-blue-studio-008.jpg](05-yamaha-yz125/images/2026-yz125-icon-blue-studio-008.jpg) | YZ125 Icon Blue – Studio 008 |

### 8.6 YZ125 70th Anniversary Edition 2026 (8 Bilder)

| Datei | Motiv |
|---|---|
| [2026-yz125-70th-anniversary-white-static-001.jpg](_sonderausfuehrungen/yz125-70th-2026/images/2026-yz125-70th-anniversary-white-static-001.jpg) | YZ125 70th Anniversary Edition Anniversary White – Pressefoto 001 |
| [2026-yz125-70th-anniversary-white-static-002.jpg](_sonderausfuehrungen/yz125-70th-2026/images/2026-yz125-70th-anniversary-white-static-002.jpg) | YZ125 70th Anniversary Edition Anniversary White – Pressefoto 002 |
| [2026-yz125-70th-anniversary-white-studio-001.jpg](_sonderausfuehrungen/yz125-70th-2026/images/2026-yz125-70th-anniversary-white-studio-001.jpg) | YZ125 70th Anniversary Edition Anniversary White – Studio 001 |
| [2026-yz125-70th-anniversary-white-studio-002.jpg](_sonderausfuehrungen/yz125-70th-2026/images/2026-yz125-70th-anniversary-white-studio-002.jpg) | YZ125 70th Anniversary Edition Anniversary White – Studio 002 |
| [2026-yz125-70th-anniversary-white-studio-004.jpg](_sonderausfuehrungen/yz125-70th-2026/images/2026-yz125-70th-anniversary-white-studio-004.jpg) | YZ125 70th Anniversary Edition Anniversary White – Studio 004 |
| [2026-yz125-70th-anniversary-white-studio-006.jpg](_sonderausfuehrungen/yz125-70th-2026/images/2026-yz125-70th-anniversary-white-studio-006.jpg) | YZ125 70th Anniversary Edition Anniversary White – Studio 006 |
| [2026-yz125-70th-anniversary-white-studio-007.jpg](_sonderausfuehrungen/yz125-70th-2026/images/2026-yz125-70th-anniversary-white-studio-007.jpg) | YZ125 70th Anniversary Edition Anniversary White – Studio 007 |
| [2026-yz125-70th-anniversary-white-studio-008.jpg](_sonderausfuehrungen/yz125-70th-2026/images/2026-yz125-70th-anniversary-white-studio-008.jpg) | YZ125 70th Anniversary Edition Anniversary White – Studio 008 |

### 8.7 MT-125 2027 – Ausblick (6 Bilder)

| Datei | Motiv |
|---|---|
| [2027-mt-125-ice-storm-studio-001.jpg](_ausblick-2027/mt-125/images/2027-mt-125-ice-storm-studio-001.jpg) | MT-125 (2027) Ice Storm – Studio 001 |
| [2027-mt-125-redline-white-action-001.jpg](_ausblick-2027/mt-125/images/2027-mt-125-redline-white-action-001.jpg) | MT-125 (2027) Redline White – Action 001 |
| [2027-mt-125-redline-white-studio-001.jpg](_ausblick-2027/mt-125/images/2027-mt-125-redline-white-studio-001.jpg) | MT-125 (2027) Redline White – Studio 001 |
| [2027-mt-125-redline-white-studio-002.jpg](_ausblick-2027/mt-125/images/2027-mt-125-redline-white-studio-002.jpg) | MT-125 (2027) Redline White – Studio 002 |
| [2027-mt-125-redline-white-studio-004.jpg](_ausblick-2027/mt-125/images/2027-mt-125-redline-white-studio-004.jpg) | MT-125 (2027) Redline White – Studio 004 |
| [2027-mt-125-redline-white-studio-006.jpg](_ausblick-2027/mt-125/images/2027-mt-125-redline-white-studio-006.jpg) | MT-125 (2027) Redline White – Studio 006 |

### 8.8 YZ125 2027 – Ausblick (6 Bilder)

| Datei | Motiv |
|---|---|
| [2027-yz125-icon-blue-action-001.jpg](_ausblick-2027/yz125/images/2027-yz125-icon-blue-action-001.jpg) | YZ125 (2027) Icon Blue – Action 001 |
| [2027-yz125-icon-blue-action-005.jpg](_ausblick-2027/yz125/images/2027-yz125-icon-blue-action-005.jpg) | YZ125 (2027) Icon Blue – Action 005 |
| [2027-yz125-icon-blue-studio-001.jpg](_ausblick-2027/yz125/images/2027-yz125-icon-blue-studio-001.jpg) | YZ125 (2027) Icon Blue – Studio 001 |
| [2027-yz125-icon-blue-studio-002.jpg](_ausblick-2027/yz125/images/2027-yz125-icon-blue-studio-002.jpg) | YZ125 (2027) Icon Blue – Studio 002 |
| [2027-yz125-icon-blue-studio-004.jpg](_ausblick-2027/yz125/images/2027-yz125-icon-blue-studio-004.jpg) | YZ125 (2027) Icon Blue – Studio 004 |
| [2027-yz125-icon-blue-studio-006.jpg](_ausblick-2027/yz125/images/2027-yz125-icon-blue-studio-006.jpg) | YZ125 (2027) Icon Blue – Studio 006 |


---

<a id="s9"></a>
## 9. Prüfprotokoll und Änderungshistorie

**27.12.2026 – Archivaufbau und Erstprüfung (durchgeführt):**

- **Bildarchiv:** 149 Bilder mit Pillow geprüft (JPEG, lesbar, Pixelmaße und Dateigrößen stimmen mit `manifest.json` überein, keine Duplikate); 26,51 MB Bilddaten. Ordnergrößen gegen Manifest abgeglichen (WR 29, R125 34, MT 27, XSR 23, YZ 16, YZ70 8, MT27 6, YZ27 6; Summe 149); keine nicht erfassten JPEGs in den `images/`-Ordnern.
- **Übersichten:** Deckblatt `vergleich-5-modelle.jpg` (2200 × 830) und 6 Kontaktbögen (2370 × 1280 bis 2370 × 2180) als gültige JPEGs geprüft.
- **Quellen:** 19 HTML-Snapshots, 8 Factsheets (PDF + 8 TXT), 1 Handbuch (PDF + TXT), 24 JSON-Dateien; alle in `manifest.json` → `quellen` genannten lokalen Pfade existieren. 34 Quellen mit Abrufdatum 27.12.2026.
- **Links und Struktur:** Alle lokalen Markdown-Links in `README.md` und `DOSSIER.md` existieren; Anker `#s1`–`#s9` und Inhaltsverzeichnis vollständig. `manifest.json` ist gültiges JSON (5 Modelle, 149 Bilddatensätze, 34 Quellen).
- **Reproduzierbarkeit:** `_quellen/skripte/build_manifest.py` mit `_quellen/skripte/selection.json` erzeugt `manifest.json` byte-identisch (SHA-256-Vergleich).
- **Projektzustand:** `git diff --stat` leer; `git status --short` zeigte nur `?? research/` (inzwischen nach `Motorradteile/` verschoben, u. a. `Motorradteile/yamaha-125/`; `Motorradteile/rieju-mrt-50/` unverändert). Kein Code, keine Website-Datei, keine Datenbank geändert; `server/seed.ts` enthält weiterhin die fünf Yamaha-Modellnamen.

**Bekannte Lücken (keine Fehler, sondern fehlende Werksangaben):** Felgenbreiten außer YZ125, Gabelversatz, Schwingenmaße, Rahmengeometrie, R125-Sattelbauart/ABS im Factsheet, XSR125-ABS/A&S, WR125R-Servicewerte, YZ125-Leistung. Details in Abschnitt 5.8 und 6.

**27.12.2026 – Einmaliges Audit und Korrekturpass (durchgeführt):**

Der `freebuff-auditor` prüfte das fertige Archiv einmalig (Scores: Spec 8/10, Design 6/10, Korrektheit 6/10, Qualität 6/10). Belastbar bestätigt wurden: 149 gültige JPEGs, Manifest-Pfade/-Größen/-URLs, Bildindex, Preise (DE/UK, inkl. 2027 und 70th), Farbcodes/Website-Hex, Kern-Specs, YZ-Handbuchwerte, Links/Anker/Tabellen sowie der unveränderte Projektzustand (Git, Rieju). Die Kritikpunkte wurden vollständig eingearbeitet:

- **Fakten/Konsistenz:** MT-125-Gabel schwarz (nicht gold); WR125R-Gabel bei beiden Farben schwarz, nur die Schwinge unterscheidet sich (Icon Blue silbern, Yamaha Black schwarz); XSR125- und MT-Radial-Sattel schwarz (Fotos), YZ-Sattel silber; R125-Höhenaussage korrigiert; WR-Sitzhöhe/Bodenfreiheit ausdrücklich nur unter den Viertaktern; Nachlauf-Satz korrigiert (95 mm nur R125/MT/XSR, WR 117 mm, YZ 109 mm); Bildhöhen korrekt nach Manifest (1125/1333/1334 px, keine 1500-px-Bilder).
- **2027-Aussagen:** Auf Factsheet-Wortlaut gebracht (neuer Tank, strukturierte dunkle Texturpaneele, schmale Frontmaske mit dunkel getöntem Transparentteil, blade-förmige LED-Positionslichter, LED-Blinker, schlankere Silhouette, 142 kg); irreführende „neue schmalere Sitzbank“/„transparente Seitenteile“ entfernt. Redline White: weißer Tank, rote Verkleidungsteile, rote Felgen, schwarzer Rahmen, dunkle Maske. Nicht belegte Presse-Angaben (eine Sonder-Edition, eine Rahmen-Überarbeitung) entfernt. Ice-Storm-2027-Räder: blaue 5-Y-Gussräder (Foto).
- **Belege:** Quellenhinweis ergänzt: HTML-Snapshots sind SPA-Hüllen, News-Snapshots ohne Artikeltext; technische Daten über Factsheets, YZ-Handbuch und API-JSONs belegt. Website-Angaben (R125-Quickshifter-Vorbereitung, 350-€-Aufschlüsselung, XSR-Update 2025) sind ausdrücklich als solche markiert.
- **3D-Hierarchie (rig-fest):** Bremssättel lösen sich vom Rad (`CALIPER_FRONT` unter `FORK_LOWER`, `CALIPER_REAR` unter `SWINGARM`); `FRONT_WHEEL` und `FRONT_FENDER` hängen unter `FORK_LOWER`; Soziusrasten (`FOOTPEGS_PASSENGER`) und Heck/Kennzeichenhalter sind rahmenfest unter `CHASSIS`; `STEERING` dreht um die geneigte Lenkkopfachse. Pivot-Tabelle entsprechend bereinigt.
- **Qualität/Stil:** Unfertige Formulierungen und Fragezeichen-Reste im Fließtext ersetzt; XSR-Kennzeichenhalter als zentral (Fotos) korrigiert; Hexwerte in 5.6 klar in Website-Swatch vs. PBR-Startwert/Fotoreferenz getrennt; Getriebebezeichnung auf Close-Ratio korrigiert.
- **Abschlussprüfung nach dem Korrekturpass:** Manifest aus dem Build-Skript neu erzeugt, alle Bilder/Pfade/Links/Anker erneut geprüft, `git diff` leer, `git status` nur `?? research/` (später nach `Motorradteile/` verschoben).

**Änderungshistorie:**

| Datum | Änderung |
|---|---|
| 27.12.2026 | Neuaufbau `Motorradteile/yamaha-125/`: 149 Bilder, 7 Übersichten, Quellenarchiv, `manifest.json`, `README.md`, `DOSSIER.md`; Prüfung und Abgleich mit Collage. |
| 27.12.2026 | Einmaliges Audit; Korrekturpass an Manifest, README und Dossier (Fakten, 2027-Wortlaut, Belege, 3D-Hierarchie, Formulierungen); Nachprüfung. |
