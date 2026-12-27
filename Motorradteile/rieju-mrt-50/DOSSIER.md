# Rieju MRT 50 SM – Detaildossier (50 cm³)

**Stand:** 27.12.2026
**Gegenstand:** Rieju MRT 50 SM Pro · MRT 50 SM Trophy Mirage · MRT 50 SM Trophy · MRT 50 SM Matt Grey · MRT 50 SM LOW
**Zweck:** Vollständige technische, visuelle und konstruktive Referenz für die spätere Erstellung hochdetaillierter 3D-Modelle.
**Status:** Reine Recherche. Es wurde kein Code und keine Datei der Website geändert; alle Inhalte liegen neu unter `Motorradteile/rieju-mrt-50/`.

**Inhalt:** [1 Auftrag & Quellen](#s1) · [2 Technische Basis](#s2) · [3 Modellvergleich](#s3) · [4 Einzelmodelle](#s4) · [5 3D-Übergabe](#s5) · [6 Datenkonflikte](#s6) · [7 Offene Punkte](#s7) · [8 Quellen](#s8) · [9 Bildindex](#s9)

---

<a id="s1"></a>
## 1. Auftrag, Quellen und Archiv

### 1.1 Was gemacht wurde

- Offizielle Rieju-Modellseiten aller fünf Modelle auf Englisch, Deutsch und Französisch geladen und als HTML-Snapshot archiviert (Abrufdatum überall **27.12.2026**).
- Presse- und Marketingtexte ausgewertet: Trophy-Pressemitteilung 2022, Matt-Grey-Pressemitteilung vom 26.06.2025, Feature-Texte der Modellseiten.
- Offizielles Benutzerhandbuch `MU_MRT_50_EURO_5_FRA_V2.pdf` (48 Seiten) heruntergeladen und textlich ausgewertet (Schmierstoffe, Zündkerze, Kette, Wartungsplan, Reifendruck).
- Offizielle Rieju-Presse-Mediathek ausgewertet: Studio- und Detailfotos in Originalauflösung (5906–9094 px) für Mirage (2026), Matt Grey (2025), SM Pro (2024) und Basis-SM (2024), außerdem Galerie-Originale (4000–6240 px) von Mirage, Trophy und Matt Grey.
- **93 Bilder** kuratiert, mit sprechenden Dateinamen und deutschen Bildunterschriften versehen, auf max. 3200 px Kantenlänge optimiert und unter `00-uebersicht/` sowie fünf Modellordnern abgelegt. Alle Bilder wurden per Pillow auf Lesbarkeit geprüft.
- Ergebnis in `manifest.json` (maschinenlesbar, inkl. Quellen pro Bild) und diesem Dossier zusammengeführt.
- Kontaktbögen zur schnellen Sichtung erzeugt (`00-uebersicht/kontaktbogen-*.jpg`).

### 1.2 Quellen und Methode

**Primärquellen:** offizielle Rieju-Seiten (EN/DE/FR) und das offizielle Handbuch. Für die EN-Seiten wurde das Länder-Cookie `country=en` verwendet, für DE/FR entsprechend `country=de` bzw. `country=fr`; sonst leitet Rieju auf die US-Seite um.

**Sekundärquellen:** nur zur Dokumentation von Widersprüchen und Praxisfragen (z. B. LOW-Sitzhöhe, Händlerpreise, drittseitige Leistungsangaben). Sie ersetzen keine Rieju-Werksangabe.

**Farbwerte:** Die genannten Hex-Werte sind die Farbfelder des offiziellen Rieju-Farbwählers (Website-Swatches). Das sind **keine Lackcodes**. Wo zusätzlich ein Farbwert aus Pressefotos genannt ist, ist er als „Fotoreferenz“ gekennzeichnet und nicht kalibriert (Licht, Monitor, Kameraprofil).

**Bildrechte:** Alle Fotos sind offizielle Rieju-Presse-/Webbilder und urheberrechtlich geschützt. Sie dienen hier als interne Modellierungsreferenz. Für eine Veröffentlichung müssen eigene Renderings genutzt oder die Rechte geklärt werden.

### 1.3 Bildarchiv auf einen Blick

| Ordner | Inhalt | Anzahl |
|---|---|---|
| `00-uebersicht/` | Vergleichsdeckblatt + 6 Kontaktbögen | 7 |
| `01-mrt-50-sm-pro/images/` | 2 Hero, 7 Details 2026, 6 Studio 2024, 4 Detail 2024 | 19 |
| `02-mrt-50-sm-trophy-mirage/images/` | 2 Studio 2026, 2 Hero, 5 Details, 10 Galerie | 19 |
| `03-mrt-50-sm-trophy/images/` | 2 Hero, 1 Pressebild 2022, 10 Galerie 2022 | 13 |
| `04-mrt-50-sm-matt-grey/images/` | 14 Studio (7 Orange, 7 Pink), 2 Hero, 4 Details, 9 Galerie | 29 |
| `05-mrt-50-sm-low/images/` | 2 Basis-Hero, 6 Studio Basis 2024, 1 LOW-Featurebild | 9 |
| `_shared/accessories/` | Blinker links/rechts, Carbon-Spiegel rechts, Tankdeckel (Thumbnails) | 4 |
| **Summe** | | **93** |

Alle großen Presse- und Galeriebilder wurden von 5906–9094 px bzw. 4000–6240 px auf **max. 3200 px** verkleinert (JPEG, Qualität 90, progressiv, RGB). Hero-/Feature-/Zubehörbilder (≤1200 px) wurden unverändert übernommen. Die Original-URLs und Original-Dateinamen stehen in `manifest.json` → `bilder`; die Pressedateien können bei Bedarf über die Rieju-Mediathek erneut in voller Auflösung geladen werden.

**Wichtige Einschränkung:** Für die **LOW-Version** und für **Trophy Schwarz/Gelb** gibt es keine hochauflösenden Studio-Serien. LOW wird über Basis-Studiofotos in Standardhöhe plus offizielle „-6 cm“-Angabe dokumentiert; Schwarz/Gelb nur über den 1200-px-Hero.

### 1.4 Abgleich mit der Nutzer-Collage

Die Collage zeigt fünf Bilder mit den vom Nutzer genannten Namen. Mehrere Motive passen nicht zur offiziellen Lackierung 2026:

| Bild | Nutzername | Motiv in der Collage (klein) | Offizieller Katalog 2026 | Bewertung / vor 3D klären |
|---|---|---|---|---|
| 1 | **Rieju MRT 50 SM Pro** | schwarzes Bike, goldene Gabel, schwarze Gussräder | Pro: Schwarz (grau/blaue Dekore) oder Rot; goldene 40-mm-Gabel, schwarze Gussräder, neue LED-Maske | Grundaufbau passt; genaue Maske/Farbe prüfen. 2024er-Studiofotos zeigen die alte Maske – nicht für 2026 verwenden. |
| 2 | **Rieju MRT 50 SM Trophy Mirage** | dunkelblau/violett irisierendes Bike | Mirage Schwarz/Irisierend (blau/violett/türkis schillernd) | Passt sehr gut zu **Mirage Schwarz/Irisierend**. |
| 3 | **Rieju MRT 50 SM Trophy** | pink/weißes Bike (Song „TROPHY“ im Hintergrund) | Trophy: Weiß/Rot oder Schwarz/Gelb | **Pink/Weiß ist keine offizielle Werksfarbe.** Klären, ob Fantasie-Lackierung gewünscht ist oder eigentlich ein anderes Bike gemeint war. |
| 4 | **Rieju MRT 50 SM Matt Grey** | weiß/rot mit roten Felgen und roter Gabel | Matt Grey: mattgrau mit Orange oder Pink, schwarze Speichenräder, silberne Teleskopgabel | **Passt nicht zu Matt Grey.** Sieht nach Mirage/Trophy Weiß/Rot aus. Vor 3D entscheiden: offizielles Matt Grey oder Collagen-Look? |
| 5 | **Rieju MRT 50 SM LOW** | weiß/rot mit Gussrädern, tiefe Sitzposition | Basis MRT 50 SM: Weiß/Rot (oder Schwarz/Gelb) mit Gussrädern; LOW = Basis mit -6 cm | Passt zur **Basis Weiß/Rot**. LOW ist keine eigene Lackierung, sondern die abgesenkte Basis. |

---

<a id="s2"></a>
## 2. Gemeinsame technische Basis aller fünf Modelle

Alle fünf sind Varianten derselben MRT-50-SM-Plattform mit Stahlrahmen und Minarelli-50-cm³-Zweitaktmotor. Die Unterschiede liegen in Gabel, Rädern, Bremsen, Ausstattung, Karosserie-Karosseriestand und Gewicht/Abmessungen.

### 2.1 Motor und Antrieb

| Merkmal | Wert | Quelle |
|---|---|---|
| Motor | Minarelli **NG** (Rieju-Seiten) bzw. **AM6 (EU5)** (Handbuch); 1 Zylinder, 2-Takt, flüssigkeitsgekühlt, Membran-Einlass | Q1–Q16 |
| Hubraum | 49,7 cm³ | Q1–Q16 |
| Bohrung × Hub | 40,3 × 39 mm | alle |
| Verdichtung | nicht offiziell veröffentlicht | – |
| Gemischaufbereitung | Dell'Orto PHBN 16, Vergaser | alle |
| Zündkerze | NGK BR9ES, Elektrodenabstand 0,6–0,7 mm | Handbuch S. 36 |
| Getriebe | 6-Gang, manuell, Fußschaltung | alle |
| Kupplung | Mehrscheiben-Nasskupplung | Handbuch |
| Primärantrieb | Kupplungsrad Z=71 / Antriebsritzel Z=20 | Handbuch S. 45 |
| Sekundärantrieb | Ritzel 11 / Kettenrad 52, Kette 420 × 132 Glieder | Handbuch S. 45 |
| Start | Kickstarter (nur Fußstart) | Datenblätter, Fotos |
| Schmierung | Getrenntschmierung, 2-Takt-Öltank | alle |
| Kühlung | Flüssigkeit, Wasserkühler vorn | alle |
| Abgasnorm / Klasse | Euro 5+; L1e, 45 km/h, Führerschein AM (Deutschland ab 16) | Q1–Q15, Q18 |
| Leistung / Drehmoment | **Rieju veröffentlicht keine Werte** (siehe Abschnitt 6.2) | alle offiziellen Seiten |
| Getriebeöl | GRO GEAR TRANS 10W40, 820 cm³ (Handbuch); Ölkontrollschraube rechts am Kupplungsdeckel | Handbuch S. 37, 44 |
| Kraftstoff | bleifreies Benzin, Tank 6,0 L (Pro) bzw. 6,32 L (alle anderen); Öltank 1,1 L (aktuelle Seiten; Handbuch älter: 1,2 L) | Datenblätter, Handbuch |

**Motorname:** „Minarelli NG“ (Rieju) und „Minarelli AM6 (EU5)“ (Handbuch) bezeichnen hier denselben wassergekühlten Euro5-Motor. NG ist die Rieju-Schreibweise, AM6 die klassische Minarelli-Bezeichnung. Für 3D: Motorblock, Kupplungsdeckel rechts (schwarz mit RIEJU-Schriftzug), Wasserpumpe/Kühlschlauchanschluss, Vergaser hinter dem Zylinder, Kickstarterwelle rechts, Auspuffbirne rechts.

### 2.2 Rahmen, Fahrwerk und Aufbau

- **Rahmen:** hochfester Stahl-Doppelschleifen-Perimeterrahmen („double perimeter beam / double cradle“), abnehmbarer Heckrahmen. Schwarzer Rahmen, goldene/silberne Schrauben sichtbar.
- **Heck:** schwarzer Heckrahmen mit Kunststoff-Seitenteilen, Kennzeichenträger, Rücklicht, Reflektor; Soziusrasten serienmäßig (in Studioaufnahmen sichtbar).
- **Schwinge:** Pro = Aluminium-Zweiarmschwinge (silber); Mirage/Trophy = schwarze Zweiarmschwinge mit Dekor (Material nicht im Datenblatt); Matt Grey/Basis = schwarze Zweiarmschwinge (Material nicht offiziell genannt; Optik wie Stahl).
- **Federung hinten:** Pro = Gas-Monoshock mit externem Ausgleichsbehälter und PRS-Umlenkung; Mirage/Trophy = Gas-Monoshock; Matt Grey/Basis = Monoshock. Keine offiziellen Federwege.
- **Lenkkopf/Gabelbrücken:** Pro = Aluminium-Lenker und Alu-Gabelbrücken; Mirage = Alu-Supermoto-Lenker; Trophy = Tommaselli Doppeldurchmesser-Lenker; Matt Grey/Basis = Supermoto-Lenker schwarz. Alle mit schmalen schwarzen Runden-Spiegeln.
- **Fußrasten:** silberne Fahrerrasten, Soziusrasten silbern; Brems-/Schalthebel Alu.
- **Seitenständer:** links, schwarz; Motorschutz optional.

### 2.3 Räder, Reifen, Bremsen und abgeleitete Maße

**Reifengrößen (alle Modelle):** vorn 100/80-17, hinten 130/70-17. Rieju nennt **keine Reifenmarke**; auf Fotos sind unterschiedliche Marken (u. a. Michelin Pilot Street, Mitas Sport Force, Maxxis, Pirelli) zu sehen – nicht als Werksangabe behandeln.

**Reifendruck (Handbuch S. 19):** Supermoto vorn 2,2 bar, hinten 2,4 bar (Enduro 1,7/1,8 bar – hier nicht relevant).

**Berechnete Radmaße (für 3D):**

| Rad | Rechnung | Außendurchmesser | Radius |
|---|---|---|---|
| vorn 100/80-17 | 17″ = 431,8 mm; Reifenhöhe = 100 mm × 0,80 = 80 mm | 431,8 + 2×80 = **591,8 mm** | **295,9 mm** |
| hinten 130/70-17 | Reifenhöhe = 130 mm × 0,70 = 91 mm | 431,8 + 2×91 = **613,8 mm** | **306,9 mm** |

Die Rechnung nutzt die Nennmaße; reale Reifen fallen je nach Hersteller/Luftdruck einige Millimeter größer oder kleiner aus. Für den Blockout sind 592 mm / 614 mm gut geeignet.

**Felgenarten:**
- **Gussrad (Pro, Basis/LOW):** schwarze Leichtmetallfelge mit **8 Y-förmigen Speichenarmen** (16 Felgenanschlüssen, je Arm zwei Arme zum Felgenbett), 17″.
- **Drahtspeichenrad (Mirage, Trophy, Matt Grey):** Aluminiumfelge mit Drahtspeichen (Speichenanzahl nicht offiziell; üblich sind 36; silbern, bei Matt Grey schwarz), Felgen je Modell schwarz oder rot.

**Bremsen:**

| Modell | Vorn | Hinten |
|---|---|---|
| Pro | Wave-Scheibe Ø300 mm, Radial-Zweikolben-Sattel | Wave-Scheibe Ø200 mm |
| Trophy Mirage | Galfer Wave Ø300 mm, Zweikolben-Sattel | Galfer Wave Ø200 mm |
| Trophy | Galfer Wave Ø300 mm, Zweikolben-Sattel | Galfer Wave Ø200 mm |
| Matt Grey | Scheibe Ø260 mm, silberner Sattel | Scheibe Ø200 mm |
| Basis/LOW | Scheibe Ø260 mm, silberner Sattel | Scheibe Ø200 mm |

Bremsflüssigkeit nicht offiziell spezifiziert; üblich DOT 4 (nur Werkstatthinweis, nicht als Werksangabe in 3D-Doku schreiben).

### 2.4 Elektrik, Anzeigen und Ausstattung

- **Dashboard:** digitales Instrumentenpanel mit Temperaturanzeige, Ölstandsanzeige, Drehzahlmesser; matt-grau/schwarzes Gehäuse vor dem Lenker. Die genaue Display-Grafik ist auf keinem Pressefoto lesbar.
- **Beleuchtung:** 2026er Pro und Mirage mit neuer LED-Frontmaske, LED-Scheinwerfer und LED-Blinkern; Matt Grey mit LED-Blinkern (klare/weiße Linse, schwarzes Gehäuse) und klassischer Maske; Trophy und Basis mit klassischer Maske und Blinkern am Stiel (Basis bernsteinfarbene Leuchtmittel).
- **Batterie:** kleine 12-V-Batterie für Beleuchtung/Instrumente vorhanden (im Wartungsplan geführt), Starter ist aber ausschließlich der Kickstarter.
- **Schalter:** rechts am Lenker roter Killschalter (Wippe), kein E-Start-Knopf; links Licht-/Blinkerschalter und Hupe (aus Fotos ablesbar).
- **Tankdeckel:** abschließbar, mittig-rechts auf dem Tank (Pro, Mirage, Trophy, Matt Grey, Basis).
- **Handschutz:** Pro Serie (Polisport, schwarz); Mirage auf allen Pressebildern montiert (Polisport, weiß bei Weiß/Rot, schwarz bei Schwarz/Irisierend), DE-Tabelle führt „optional“; Trophy Pressebilder ohne, EN-Tabelle „Yes“, DE „optional“; Matt Grey/Basis optional, nicht montiert.
- **Auspuff:** alle mit Expansionsbirne rechts. Pro: Edelstahl-Birne + Alu-Silencer (offiziell); Mirage/Trophy: Birne (Material nicht spezifiziert) + Alu-Silencer; Matt Grey/Basis: Birne + Stahl-Silencer schwarz.

### 2.5 Flüssigkeiten und Wartung (Handbuch, älterer Stand)

| Punkt | Angabe |
|---|---|
| Getriebeöl | 820 cm³ GRO GEAR TRANS 10W40 (70W-80 API GL-4) |
| 2-Takt-Öl | teilsynthetisch, Rieju-Empfehlung; Öltank 1,2 L laut Handbuch (aktuelle Datenblätter 1,1 L) |
| Zündkerze | NGK BR9ES, 0,6–0,7 mm |
| Kette | 420 × 132, Ritzel 11 / Kettenrad 52; schmieren und Durchhang prüfen |
| Luftfilter | Schaumstoff, feucht |
| Wartungsraster | 500 km (Erstkontrolle), danach 3.500 / 6.500 / 9.500 / 12.500 km |
| Reifendruck | 2,2 bar vorn / 2,4 bar hinten |

Das Handbuch entspricht der EU5-Generation (2022+). Für die 2026er-Modelle haben die aktuellen Datenblätter Vorrang, wo sie abweichen (z. B. Öltank 1,1 L, Tank 6,32 L). Das Handbuch nennt keine Drehmomenttabelle für alle Schrauben und keine Federbein-/Gabelölmengen – diese Werte fehlen für eine exakte technische Simulation.

### 2.6 Abgasklasse, Führerschein und Leistungsgrenze

- Alle Modelle sind als Kleinkraftrad **L1e / AM** homologiert, Höchstgeschwindigkeit **45 km/h**.
- Die Klasse AM erlaubt in Deutschland das Fahren ab 16 Jahren; in der Schweiz ist das Modell teils als A1 ab 15 Jahren gelistet (Händlerangabe).
- Die EU-Klasse L1e erlaubt maximal 4 kW; die tatsächliche Serienleistung der MRT 50 SM liegt deutlich darunter. Rieju selbst nennt keine Leistung; Drittzahlen liegen zwischen 1,95 kW und 3,7 kW (siehe 6.2).

---

<a id="s3"></a>
## 3. Modellvergleich (Katalog 2026)

| Merkmal | **Pro** | **Trophy Mirage** | **Trophy** | **Matt Grey** | **LOW (Basis)** |
|---|---|---|---|---|---|
| Rolle | Sport-Topmodell, Facelift 2026 | Design-Sonderedition 2026 | Sportplattform, Design 2022 | Look-Variante der Basis, MY2026 | abgesenkte Basis |
| Karosseriestand | neu (2026) | neu (2026) | klassisch (2022) | klassisch (2024/26) | klassisch (2024/26) |
| Gabel | 40 mm USD, gold | 41 mm R16V USD, schwarz | 41 mm R16V USD, rot (Weiß/Rot) bzw. schwarz (Schwarz/Gelb) | 37 mm Teleskop, silber | 37 mm Teleskop, silber, gekürzt |
| Federbein | Gas-Monoshock + ext. Behälter, PRS | Gas-Monoshock | Gas-Monoshock | Monoshock | Monoshock, gekürzt |
| Schwinge | Alu, silber | schwarz* | schwarz* | schwarz* | schwarz* |
| Räder | Guss, 8 Y-Speichen, schwarz | Drahtspeichen, schwarz bzw. rot | Drahtspeichen, rot bzw. schwarz | Drahtspeichen, schwarz | Guss, 8 Y-Speichen, schwarz |
| Bremsen v/h | Wave 300 / 200, Radial-2K | Galfer Wave 300 / 200, 2K | Galfer Wave 300 / 200, 2K | 260 / 200 | 260 / 200 |
| L × B × H | 2070 × 800 × **1165** | 2070 × 800 × 1145 | 2070 × 800 × 1145 | 2070 × 800 × 1145 | 2070 × 800 × 1145 (Standard; LOW-Höhe unbekannt) |
| Radstand | **1405 mm** | 1380 mm | 1380 mm | 1380 mm | 1380 mm |
| Sitzhöhe | 870 mm | 870 mm | 870 mm | 870 mm (LOW 810) | **ca. 810 mm** |
| Trockengewicht | **100 kg** | 85 kg | 85 kg | 85 kg | 85 kg |
| Tank / Öl | **6,0 L** / 1,1 L | 6,32 L / 1,1 L | 6,32 L / 1,1 L | 6,32 L / 1,1 L | 6,32 L / 1,1 L |
| Frontmaske | neu, LED | neu, LED | klassisch | klassisch | klassisch |
| Blinker | LED | LED | Stiel-Blinker | LED | Stiel-Blinker (bernstein) |
| Handschutz | Serie (Polisport) | Presse: montiert; DE: optional | Presse: ohne; DE: optional | optional | optional |
| Lenker | Alu | Alu-Supermoto | Tommaselli Alu | Supermoto schwarz | Supermoto schwarz |
| Auspuff-Silencer | Alu, silber | Alu, schwarz bzw. rot | Alu, rot bzw. dunkel | Stahl, schwarz | Stahl, schwarz |
| UVP DE | 4.190 € | 4.490 € | 4.490 € | 3.990 € | 3.790 € (Basis, kein eigener LOW-Preis) |
| UVP FR (TTC) | 3.999 € | 4.199 € | 4.099 € | 3.699 € | 3.349 € (Basis) |

Hinweis: \* Material der schwarzen Zweiarmschwingen bei Mirage, Trophy, Matt Grey und LOW ist nicht offiziell genannt.

**Kernaussagen für 3D:**
- **Pro** ist die schwerste und größte Maschine (100 kg, 1405 mm Radstand, 1165 mm hoch) mit Gussrädern, goldener Gabel und neuer LED-Maske.
- **Mirage** und **Trophy** teilen die 85-kg-Plattform mit Drahtspeichenrädern, R16V-Gabel und Wave-Bremsen; Mirage ist die 2026er-Sonderedition mit neuer Maske, neuer Sitzbank und irisierendem Dekor, Trophy die klassische 2022er-Form.
- **Matt Grey** ist eine Basis mit Speichenrädern, LED-Blinkern und Mattgrau/Orange bzw. /Pink.
- **LOW** ist die Basis mit Gussrädern und 37-mm-Teleskopgabel, jedoch um 6 cm abgesenkt.

<a id="s4"></a>
## 4. Einzelmodelle im Detail

### 4.1 Rieju MRT 50 SM Pro (Katalog 2026, Facelift)

**Kurzprofil:** Das sportlichste und am hochwertigsten ausgestattete Modell der Reihe. 2026 debütiert es mit einer neuen, kompakten und scharf gezeichneten Frontmaske mit integriertem LED-Scheinwerfer und LED-Blinkern. Die goldene 40-mm-USD-Gabel, die Aluminium-Schwinge mit PRS-Umlenkung, der Gas-Monostoßdämpfer mit externem Behälter, die Edelstahl-Auspuffanlage mit Alu-Silencer und die Aluminium-Gabelbrücken/Lenker heben es von den anderen Vier ab. Es ist das einzige Modell mit Gussrädern in der Sportausführung und das einzige mit 100 kg und 1405 mm Radstand.

**Technische Daten (offiziell, Q1/Q6/Q11):**

| Merkmal | Wert |
|---|---|
| Motor | Minarelli NG, 50 cm³, 2T, flüssigkeitsgekühlt |
| Bohrung × Hub | 40,3 × 39 mm |
| Getriebe / Start | 6-Gang / Kickstarter |
| Vergaser | Dell'Orto PHBN 16 |
| Gabel | Ø40 mm Upside-Down, gold (Ollé-Optik) |
| Federbein | Gas-Monoshock mit separatem Ausgleichsbehälter, PRS-Umlenkung |
| Schwinge | Aluminium, Zweiarmschwinge, silber |
| Räder | 17″ Gussräder, schwarz, 8 Y-förmige Speichenarme (16 Felgenanschlüsse) |
| Bremsen vorn / hinten | Wave Ø300 mm / Wave Ø200 mm; vorn Radial-Zweikolben-Sattel |
| Reifen | 100/80-17 / 130/70-17 |
| L × B × H | 2070 × 800 × 1165 mm |
| Radstand | 1405 mm |
| Sitzhöhe | 870 mm |
| Trockengewicht | 100 kg |
| Tank / Öl | 6,0 L (abschließbar) / 1,1 L |
| Ausstattung | LED-Blinker, digitales Dashboard, Alu-Lenker, Alu-Gabelbrücken, Polisport-Handschützer serie, Alu-Silencer, Motorschutz optional |
| Preis | DE 4.190 € zzgl. 220 € Liefernebenkosten; FR 3.999 € TTC (Stand 27.12.2026) |

**Farben und sichtbare Details:**

| Variante | Karosserie / Dekor | Gabel | Räder / Bremsen | Weitere Merkmale |
|---|---|---|---|---|
| **Schwarz** (Website-Swatch `#000000`) | Glänzend schwarz mit grau/blauen „MRT PRO“-Dekoren und weißen Akzenten | Goldene Standrohre, **schwarze** Tauchrohre, dunkle Gabelbrücken | Schwarze Gussräder, rote Felgenrand-Streifen; Wave-Scheiben | Schwarze Polisport-Handschützer, silberne Alu-Schwinge mit dunklem Dekor, silberner Alu-Silencer mit schwarzem Deckel, orange/goldene Feder am Monoshock |
| **Rot** (Website-Swatch `#ed1d1d`, Fotoreferenz ca. `#c81627`) | Rot mit schwarz/weißen und grauen Dekoren | Goldene Standrohre, **silberne** Tauchrohre, silberne Gabelbrücken | Schwarze Gussräder, rote Felgenrand-Streifen | Schwarze Polisport-Handschützer, silberne Alu-Schwinge, silberner Alu-Silencer, gold/orange Feder |

**3D-Modellierungsnotizen:**

- **Frontmaske:** Neu für 2026: schmaler, nach vorn spitz zulaufender Maskenkörper mit senkrecht angeordnetem LED-Scheinwerfer (zwei übereinanderliegende LED-Elemente/Projektoroptik) und schmalen klaren LED-Blinkern an der Maskenseite. Nicht die runde 2024er-Maske verwenden.
- **Gabel:** Goldene Standrohre (ca. `#b36508` als Fotoreferenz, je nach Licht heller bis `#d49a2a`), Ø40 mm, USD. Tauchrohre je nach Lackierung schwarz oder silber; unten Achsklemmung mit silbernen Schrauben, seitlich „MRT“-Dekor.
- **Räder:** Schwarze Gussfelge mit **8 Y-förmigen Speichenarmen** (16 Felgenanschlüssen); Vorderrad 100/80-17, Hinterrad 130/70-17. Wave-Bremsscheiben mit welligem Außenrand; vorn großer Radial-Zweikolben-Sattel (silber/schwarz mit roter RIEJU-Beschriftung), hinten kleine Wave-Scheibe mit silbernem Sattel und roter Sattelhalterung.
- **Schwinge/Hinterrad:** Silberne Alu-Schwinge mit schwarzen „MRT / RIEJU“-Dekoren, schwarzer Kettenführung und goldener Steckachse; Kettenrad gold/orange; Kettenradträger silber.
- **Federbein:** Gas-Monostoßdämpfer mit externem Ausgleichsbehälter (schwarzer Zylinder mit goldenem Deckel) und PRS-Umlenkhebel; sichtbare Feder orange/gold. Versteckt hinter Rahmendreieck und Seitenteil, aber von rechts durch die Schwingenöffnung sichtbar.
- **Auspuff:** Edelstahl-Expansionsbirne rechts mit schwarzem Hitzeschild; dahinter silberner Alu-Silencer (zylindrisch, leicht konisch) mit schwarzem Enddeckel und schwarzer Schelle.
- **Handschutz:** Schwarze Polisport-Handschützer mit weißem „POLISPORT“-Schriftzug, serienmäßig an beiden Seiten.
- **Silhouette:** 1405 mm Radstand und 1165 mm Gesamthöhe; Sitzhöhe 870 mm. Der längere Radstand und die größere Höhe gegenüber den anderen Modellen müssen im Blockout sichtbar sein (nicht versehentlich die 1380-mm-Basis verwenden).

**Abgrenzung:** Gegenüber Mirage/Trophy fehlen die Drahtspeichen, die R16V-Gabel und die 41-mm-Gabel; dafür Gussräder, Alu-Schwinge, externer Federbeinzylinder, 100 kg, 6-L-Tank und neuer LED-Auftritt. Gegenüber der **Pro Black Series** (separates 2026er Modell, alte Karosserie, 85 kg) hat der Serien-Pro die neue Maske, 100 kg und 1405 mm Radstand.

**Konflikte / offene Punkte:**
- Offizielle Masse: 100 kg, 6 L, 1405 mm, 1165 mm. Drittportale (1000PS, vswizard, MotoConti) nennen 85 kg, 6,32 L, 1380 mm, 1145 mm – das sind die Werte der separaten Pro Black Series bzw. der Basis. **Nicht mischen.**
- Leistung: keine offizielle Angabe; Drittwerte widersprüchlich (siehe 6.2).
- 2024er-Pressefotos (im Ordner) zeigen die alte Maske und die Farben Schwarz/Grün bzw. Rot/Weiß. Nur für Schwinge, Bremse, Auspuff, Gabelproportionen nutzen, **nicht** für die 2026er-Front und nicht für die 2026er-Lackierung.
- Auf der EN-Seite beschreibt der Text zu „High-performance suspensions“ fälschlich die Bremsen; die Gabel ist laut Intro und Datenblatt 40 mm USD.

**Beste Referenzbilder (`01-mrt-50-sm-pro/images/`):**
- `2026-pro-hero-black.jpg`, `2026-pro-hero-red.jpg` – Gesamtansicht beide Farben.
- `2026-pro-detail-01-new-led-front-mask.jpg` – neue Maske mit LED-Scheinwerfer.
- `2026-pro-detail-02-gold-fork-handguard.jpg` – goldene Gabel, Polisport-Handschutz.
- `2026-pro-detail-03-wave-brake-cast-wheel.jpg` – Wave-Scheibe, Sattel, Gussrad.
- `2026-pro-detail-04-aluminium-swingarm.jpg` – Alu-Schwinge, Federbein, Hinterradbremse.
- `2026-pro-detail-05-handguards-front.jpg`, `...-06-exhaust-silencer.jpg`, `...-07-cockpit-triple-clamp.jpg` – Handschutz, Auspuff, Cockpit/Gabelkopf.
- `2024-pro-studio-blackgreen-01-front34.jpg` bis `2024-pro-studio-redwhite-06-front.jpg` sowie `2024-pro-detail-01-swingarm.jpg` bis `...-04-side-with-fork.jpg` – hochauflösende Proportionen und Details der 2024er-Pro (alte Maske!).

---

### 4.2 Rieju MRT 50 SM Trophy Mirage (Sonderedition 2026)

**Kurzprofil:** Die Mirage ist die auffälligste Version der Reihe: eine Trophy mit neu gestalteter, scharf gezeichneter LED-Frontmaske, neuer Sitzbank mit integriertem Grafikmuster und **irisierendem** Dekor, das je nach Blickwinkel zwischen Violett, Blau, Türkis und Grün wechselt. Technisch bleibt sie auf der Trophy-/Basis-Plattform: 41-mm-R16V-USD-Gabel, Gas-Monoshock, 85 kg, 1380 mm Radstand, 6,32 L Tank, Wave-Bremsen 300/200 mm und Drahtspeichenräder. Zwei Farbwelten: Schwarz/Irisierend und Weiß/Rot.

**Technische Daten (offiziell, Q2/Q7/Q12):**

| Merkmal | Wert |
|---|---|
| Motor | Minarelli NG, 50 cm³, 2T, flüssigkeitsgekühlt, **Spezialzylinder** |
| Bohrung × Hub | 40,3 × 39 mm |
| Getriebe / Start | 6-Gang / Kickstarter |
| Gabel | Ollé R16V Upside-Down, **41 mm** (EN-Tabelle nennt 40 mm), schwarz |
| Federbein | Gas-Monostoßdämpfer |
| Schwinge | Zweiarmschwinge, schwarz (Material nicht genannt) |
| Räder | 17″ Drahtspeichenräder, Alufelgen; schwarz (Schwarz) bzw. rot (Weiß/Rot) |
| Bremsen vorn / hinten | Galfer Wave Ø300 mm / Ø200 mm; vorn Zweikolben-Sattel |
| Reifen | 100/80-17 / 130/70-17 |
| L × B × H | 2070 × 800 × 1145 mm |
| Radstand | 1380 mm |
| Sitzhöhe | 870 mm |
| Trockengewicht | 85 kg |
| Tank / Öl | 6,32 L / 1,1 L |
| Ausstattung | LED-Scheinwerfer und LED-Blinker, neue Sitzbank, Digital-Dashboard mit Temperatur-/Ölstand-/Drehzahlanzeige, Alu-Supermoto-Lenker, Alu-Silencer, Handschutz auf Pressebildern, Tankdeckel abschließbar, Motorschutz optional |
| Preis | DE 4.490 € zzgl. 220 €; FR 4.199 € TTC (Stand 27.12.2026) |

**Farben und sichtbare Details:**

| Variante | Karosserie / Dekor | Gabel | Räder | Weitere Merkmale |
|---|---|---|---|---|
| **Schwarz / Irisierend** (`#000000`) | Glänzend schwarz; Dekore schillern violett/blau/türkis/grün; „RIEJU TROPHY“, „18“-Logo | Schwarz mit irisierenden Dekoren, silberne Gabelfäuste | Schwarze Felgen, schwarze Speichen, silberne Nippel; irisierende Felgendekore | Schwarze Polisport-Handschützer; **gelbe** Feder am Monoshock; schwarzer Alu-Silencer; schwarze Schwinge mit irisierendem MRT-Dekor; schwarze Gabel mit silberner Achsklemmung |
| **Weiß / Rot** (`#ffffff` + `#ff0000`; Händler teils „Azul“) | Weiß mit irisierenden Blau-/Grün-/Violett-Flächen und roten Akzenten; „RIEJU TROPHY“ | Schwarz mit irisierenden Dekoren, silberne Gabelfäuste | **Rote Felgen und rote Naben**, silberne Speichen | Weiße Polisport-Handschützer; **rote** Mutter am Federbein (Feder weiß/silbern); roter Endschalldämpfer mit schwarzem Deckel; roter Zylinderkopf; schwarzer Kupplungsdeckel |

**3D-Modellierungsnotizen:**

- **Irideszenz:** Kein einfacher Verlauf. Der Effekt entsteht durch Mehrschicht-/Interferenzlack: Grundton dunkel (schwarz bzw. weiß mit dunklen Flächen), darüber ein je nach Blickwinkel wechselnder Verlauf von Violett (`#7a3cff`-Bereich) über Blau (`#2a5cff`), Türkis (`#19c7c7`) bis Grün (`#4fd36b`). In gängigen 3D-Programmen über einen dünnen Klarlack mit „Thin Film / Iridescence“ oder eine view-dependent Farbrampe (Layer Weight/Fresnel → ColorRamp → Base Color) nachbilden. Die weiße Variante hat dieselben irisierenden Flächen, wirkt aber durch den weißen Untergrund heller/blauer (daher Händlername „Azul“).
- **Frontmaske:** Neu 2026, sehr scharfkantig; schwarzer Maskenkörper mit großen irisierenden Flächen, integrierter LED-Projektor (runde Linse in eckigem Gehäuse) und LED-Tagfahrlicht; klare LED-Blinker seitlich. Weiße Variante: weiße Maskenaußenteile mit irisierenden und roten Applikationen.
- **Sitzbank:** Neu; schwarzer Bezug mit grauem/irisierendem Muster, das die Linien der Seitenverkleidung aufgreift („nahtlos“ wirkende Grafik). Sitzbank vorn schmal, hinten leicht abgesetzt.
- **Gabel:** R16V-USD 41 mm, schwarze Standrohre mit irisierenden Aufklebern, silberne Gabelfäuste, silberne Gabelbrücken. Kein goldener Ton wie beim Pro.
- **Räder:** Drahtspeichen mit silbernen Speichen und Felgenringen; Weiß/Rot: rote Felgen und rote Naben; Schwarz/Irisierend: schwarze Felgen, schwarze Speichen, silberne Nippel. Wave-Scheiben vorn 300 mm, hinten 200 mm; vorn Zweikolben-Sattel (nicht als Radial-Sattel wie beim Pro beschriften).
- **Schwinge und Heck:** Schwarze Zweiarmschwinge mit irisierendem „MRT“-Dekor, schwarze Kettenführung, goldene Kette/Kettenrad. Heck schmal, Kennzeichenhalter schwarz mit Reflektor. Feder am Monoshock: gelb bei Schwarz, weiß/silbern bei Weiß/Rot (Fotomotiv, nicht im Datenblatt).
- **Auspuff:** Expansionsbirne (Material nicht spezifiziert) mit schwarzem Hitzeschild; Silencer aus Aluminium, schwarz bei Schwarz/Irisierend, rot mit schwarzem Enddeckel bei Weiß/Rot.
- **Motor:** Spezialzylinder laut Datenblatt; Kupplungsdeckel schwarz mit RIEJU-Logo. Bei Weiß/Rot roter Zylinderkopf-/Wasserpumpendeckel; bei Schwarz bleibt der Motor überwiegend schwarz.

**Abgrenzung:** Die Mirage ist keine bloße Farbvariante der Trophy: Sie hat die **neue 2026er-Maske**, die **neue Sitzbank** und die irisierenden Dekore. Die Trophy hat die klassische 2022er-Maske und normale Sitzbank. Technisch (Gabel, Räder, Bremsen, Gewicht, Radstand) sind sie identisch.

**Konflikte / offene Punkte:**
- Gabel 41 mm (Marketing, DE, FR) vs. 40 mm (EN-Datenblatt) → 41 mm verwenden.
- Handschutz: DE-Tabelle „optional“, EN-Tabelle „Yes“, Pressebilder montiert → Presse-Look mit Handschutz.
- Blinker: DE-Tabelle nur „Ja“, Feature/EN ausdrücklich LED → LED.
- Farbname: Rieju „Weiß/Rot“ (Farbwähler), Händler teils „Azul/Blau“. Kein eigener Farbcode.
- Schwingenmaterial und Federbein-Hersteller nicht im Datenblatt.

**Beste Referenzbilder (`02-mrt-50-sm-trophy-mirage/images/`):**
- `2026-mirage-studio-black-iridescent.jpg`, `2026-mirage-studio-white-red.jpg` – die beiden hochauflösenden Studio-Hauptansichten (Original 8976 × 6260 px).
- `2026-mirage-hero-black.jpg`, `2026-mirage-hero-white-red.jpg` – Farbwähler-Ansichten.
- `2026-mirage-detail-01-iridescent-graphics.jpg` – Farbspiel-Effekt.
- `2026-mirage-detail-02-new-led-front-mask.jpg`, `...-04-led-headlight-indicator.jpg` – LED-Maske und Blinker.
- `2026-mirage-detail-03-seat-with-graphics.jpg` – Sitzbankmuster.
- `2026-mirage-detail-05-r16v-fork-wave-brake.jpg` – Gabel/Bremse Weiß/Rot.
- `gallery-01-...` bis `gallery-10-...` – zehn Bilder der schwarzen Mirage (Steuerkopf, Front, Heck 3/4, Seiten, Fahraufnahme, Tankdekor).

### 4.3 Rieju MRT 50 SM Trophy (Design 2022, 2026 weiter im Katalog)

**Kurzprofil:** Die sportliche Trophy mit klassischer 2022er-Karosserie, 41-mm-R16V-USD-Gabel, Drahtspeichenrädern, Galfer-Wave-Bremsen 300/200 mm und Spezialzylinder. Sie ist 2026 weiterhin im Katalog, hat aber **nicht** das 2026er-Facelift von Pro und Mirage: Die Frontmaske ist die klassische, rundlichere Variante mit Blinkern am Stiel. Zwei Werksfarben: Weiß/Rot (mit rot eloxierter Gabel, roten Felgen und roten Motorakzenten) und Schwarz/Gelb („Black“, mit schwarzer Gabel, schwarzen Felgen und gelben Motorakzenten).

**Technische Daten (offiziell, Q3/Q8/Q13/Q17):**

| Merkmal | Wert |
|---|---|
| Motor | Minarelli NG, 50 cm³, 2T, flüssigkeitsgekühlt, **Spezialzylinder** |
| Bohrung × Hub | 40,3 × 39 mm |
| Getriebe / Start | 6-Gang / Kickstarter |
| Gabel | Ollé R16V Upside-Down, **41 mm** (EN-Tabelle nennt 40 mm); Weiß/Rot rot eloxiert, Schwarz/Gelb schwarz |
| Federbein | Gas-Monostoßdämpfer |
| Schwinge | Zweiarmschwinge, schwarz (Material nicht im Datenblatt) |
| Räder | 17″ Drahtspeichenräder, Alufelgen; rot (Weiß/Rot) bzw. schwarz (Schwarz/Gelb) |
| Bremsen vorn / hinten | Galfer Wave Ø300 mm / Ø200 mm; vorn Zweikolben-Sattel |
| Reifen | 100/80-17 / 130/70-17 |
| L × B × H | 2070 × 800 × 1145 mm |
| Radstand | 1380 mm |
| Sitzhöhe | 870 mm |
| Trockengewicht | 85 kg |
| Tank / Öl | 6,32 L / 1,1 L |
| Ausstattung | Digital-Dashboard mit Temperatur-, Ölstand-, Leerlauf- und Drehzahlanzeige; Blinker; Tankdeckel abschließbar; Tommaselli-Doppeldurchmesser-Lenker; Alu-Silencer; Handschutz laut DE optional; Motorschutz optional |
| Preis | DE 4.490 € zzgl. 220 €; FR 4.099 € TTC (Stand 27.12.2026) |

**Farben und sichtbare Details:**

| Variante | Karosserie / Dekor | Gabel | Räder | Weitere Merkmale |
|---|---|---|---|---|
| **Weiß / Rot** (`#ffffff`) | Weiß mit roten, schwarzen und blauen Dekoren; großer „RIEJU“-Schriftzug, „MRT TROPHY“ | **Rot eloxiert** (Stand- und Tauchrohre), weiße „R16V“-Dekore, silberne Gabelfäuste | Rote Felgen und rote Naben, silberne Speichen; blau/weiße „RACING“-Felgendekore | Roter Zylinderkopf und **roter Kupplungsdeckel** („RIEJU RACING“); roter Endschalldämpfer mit schwarzem Deckel/Hitzeschild; schwarze Schwinge mit weiß/roten „MRT TROPHY / RACING EDITION“-Dekoren; weißes Polisport-Lenkerpolster; **keine** Handschützer montiert; silberner Auspuffkrümmer |
| **Schwarz / Gelb** (`#333333` + `#d8ff7f`) | Schwarz mit gelbgrünen (Acid-Yellow) Linien und „RIEJU MRT“-Schriftzug | **Schwarz** mit gelben „R16V“-Dekoren, silberne Gabelfäuste | Schwarze Felgen, silberne Speichen; gelbe „RACING“-Felgendekore | **Gelber** Zylinderkopf und gelber Kupplungsdeckel; dunkelgrauer/schwarzer Endschalldämpfer mit schwarzem Hitzeschild; schwarze Schwinge mit gelben „RACING“-/„MRT“-Dekoren; goldene Kette/Kettenrad; keine Handschützer montiert |

**3D-Modellierungsnotizen:**

- **Frontmaske (2022er-Stil):** Klassische, schmale Maske mit rundlichem/vertikalem Scheinwerfer (Reflektoroptik, keine neue scharfe LED-Maske), seitlich vorstehende Blinker am Stiel (klare Linse mit orangem Leuchtmittel). Weiß/Rot: weiße Maske mit roten/grauen Grafiken; Schwarz/Gelb: schwarze Maske mit gelben Akzenten. Schwarze runde Spiegel an Stielen.
- **Gabel:** 41 mm R16V USD. Weiß/Rot: Standrohre und Tauchrohre rot eloxiert (Fotoreferenz ca. `#cc3539`), Tauchrohre mit vertikalem weißen „R16V“-Schriftzug, Gabelfäuste silbern. Schwarz/Gelb: Gabel schwarz, Dekore gelb. Gabelprotektoren an den Tauchrohren (schwarz mit Dekor).
- **Räder:** Drahtspeichen mit silbernen Speichen und Nippeln. Weiß/Rot: rote Felgen (ca. `#cc3539`), rote Naben, blaue und weiße „RACING“-Schriftzüge auf dem Felgenbett; schwarze Reifen mit seitlicher „RACING“-Beschriftung. Schwarz/Gelb: schwarze Felgen, gelbe „RACING“-Schriftzüge. Wave-Scheiben vorn 300 mm und hinten 200 mm, silberne Sättel.
- **Motor:** Schwarz mit markantem Farbakzent: Weiß/Rot hat roten Zylinderkopf und roten Kupplungsdeckel mit weißem „RIEJU RACING“-Logo; Schwarz/Gelb hat gelbe Motor-/Kupplungsdeckel. Darauf achten, dass die Farbakzente nicht vertauscht werden.
- **Auspuff:** Auspuffbirne (Material nicht spezifiziert) mit schwarzem Hitzeschild; Silencer aus Aluminium: Weiß/Rot **roter Korpus** mit schwarzem Enddeckel und schwarzem Hitzeschild; Schwarz/Gelb dunkelgrau/schwarz. Der Krümmer ist silbern/metallisch.
- **Schwinge/Heck:** Schwarze Zweiarmschwinge mit großen „MRT TROPHY“- und „RACING EDITION“-Dekoren in Weiß/Rot bzw. Gelb; goldene Kette und goldenes Kettenrad; schwarzer Kettenfänger. Heck schmal, weiße Seitenteile bei Weiß/Rot, schwarze bei Schwarz/Gelb.
- **Lenker:** Tommaselli-Supermoto-Lenker (Doppeldurchmesser, Alu), schwarzer Lenker mit weißem „Polisport“-Lenkerpolster; **keine Handschützer** auf den Pressebildern (die DE-Tabelle führt sie als optional).
- **Sitzbank:** Schwarz, schlicht, mit weißer/roter Naht bzw. Kontrast; keine integrierte Mirage-Grafik.

**Abgrenzung:** Gegenüber der Mirage fehlen die neue Maske, die neue Sitzbank und die irisierenden Dekore; die Trophy hat die klassische 2022er-Form. Gegenüber dem Pro fehlen Alu-Schwinge, externer Federbehälter, 100 kg, 1405 mm Radstand und die neue LED-Maske; Trophy ist leichter und kompakter, hat aber Drahtspeichen und R16V-Gabel.

**Konflikte / offene Punkte:**
- Gabel 41 mm (Marketing/DE/FR) vs. 40 mm (EN-Datenblatt) → 41 mm.
- Werbetext sagt pauschal „Gabel und Felgen rot eloxiert“; das gilt für Weiß/Rot. Schwarz/Gelb hat laut Hero schwarze Gabel/Felgen mit gelben Dekoren und gelbe Motordeckel.
- Handschutz: DE „optional“, EN „Yes“, Pressebilder ohne → Presse-Look ohne Handschutz.
- **Pink/Weiß aus der Nutzer-Collage ist keine offizielle Werksfarbe.** Vor 3D klären.
- Für Schwarz/Gelb gibt es nur den 1200-px-Hero, keine Studio-/Galerie-Hochauflösung.
- Schwingenmaterial und Federbein-Hersteller sind nicht offiziell genannt.

**Beste Referenzbilder (`03-mrt-50-sm-trophy/images/`):**
- `trophy-hero-white-red.jpg`, `trophy-hero-black-yellow.jpg` – Gesamtansichten beider Farben.
- `2022-press-trophy-red-white-front34.jpg` – offizielles Pressebild 2022, 1200 px.
- `gallery-01-05-riding-lean.jpg` bis `gallery-10-action-9-tracks.jpg` – 10 Galeriebilder der Weiß/Rot-Trophy (Fahr- und Standaufnahmen, Details).
- Besonders für Details: `gallery-04-13-swingarm-racing-edition.jpg` (Schwinge), `gallery-05-14-clutch-cover-rieju-racing.jpg` (roter Kupplungsdeckel), `gallery-06-15-frame-tank-rieju-racing.jpg` (Rahmen/Tank), `gallery-07-16-tank-shroud-close.jpg` (Tankverkleidung), `gallery-08-17-front-fork-wheel-r16v.jpg` (Gabel/Vorderrad).

### 4.4 Rieju MRT 50 SM Matt Grey (MY2026, vorgestellt 26.06.2025)

**Kurzprofil:** Eine Designvariante der Basis-MRT-50-SM. Mattgraue Karosserie mit auffälligen Orange- oder Pink-Dekoren, dazu die hochwertigeren Ausstattungsmerkmale **Alu-Speichenräder** (schwarz) und **LED-Blinker**. Technisch bleibt sie die Basis: 37-mm-Teleskopgabel, 260/200-mm-Scheiben, 85 kg, 6,32 L Tank, 1380 mm Radstand. Die LOW-Variante ist auch beim Matt Grey bestellbar.

**Technische Daten (offiziell, Q4/Q9/Q14/Q18):**

| Merkmal | Wert |
|---|---|
| Motor | Minarelli NG, 50 cm³, 2T, flüssigkeitsgekühlt, Euro 5+ |
| Bohrung × Hub | 40,3 × 39 mm |
| Getriebe / Start | 6-Gang / Kickstarter |
| Gabel | Ø37 mm Teleskopgabel, silber |
| Federbein | Monostoßdämpfer |
| Schwinge | Zweiarmschwinge, schwarz (Material nicht offiziell genannt) |
| Räder | 17″ Drahtspeichenräder, **schwarze** Alufelgen, **schwarze** Speichen |
| Bremsen vorn / hinten | Scheibe Ø260 mm / Ø200 mm |
| Reifen | 100/80-17 / 130/70-17 |
| L × B × H | 2070 × 800 × 1145 mm |
| Radstand | 1380 mm |
| Sitzhöhe | 870 mm (LOW ca. 810 mm) |
| Trockengewicht | 85 kg |
| Tank / Öl | 6,32 L / 1,1 L |
| Ausstattung | LED-Blinker, Digital-Dashboard mit Temperatur-, Ölstand-, Leerlauf- und Drehzahlanzeige, Stahl-Silencer, Tankdeckel abschließbar, Handschutz optional, Motorschutz optional |
| Preis | DE 3.990 € zzgl. 220 €; FR 3.699 € TTC (Stand 27.12.2026) |

**Farben und sichtbare Details:**

| Variante | Karosserie / Dekor | Gabel / Räder | Weitere Merkmale |
|---|---|---|---|
| **Mattgrau / Orange** (Swatches `#959ca1` + `#ff5e00`) | Matte graue Karosserie; Grafiken, Linien und Felgendekore in Orange; Frontmaske grau mit orangem Akzent | Silberne 37-mm-Teleskopgabel; schwarze Speichenfelgen mit orangen Felgendekoren | LED-Blinker mit klarer/weißer Linse und schwarzem Gehäuse, schwarzer Stahlsilencer mit Hitzeschild, schwarze Zweiarmschwinge, keine Handschützer |
| **Mattgrau / Pink** (Swatches `#959ca1` + `#ff33e7`) | Matte graue Karosserie; Grafiken, Linien und Felgendekore in Pink | Silberne 37-mm-Teleskopgabel; schwarze Speichenfelgen mit pinken Felgendekoren | LED-Blinker mit klarer/weißer Linse und schwarzem Gehäuse, schwarzer Stahlsilencer, schwarze Zweiarmschwinge, keine Handschützer |

**3D-Modellierungsnotizen:**

- **Lackierung:** Mattes Grau (Fotoreferenz aus Studioorange ca. `#8f8989` bis `#9aa0a4`, Website-Swatch `#959ca1`; je nach Licht heller). Kein Metallic-Glanz; Roughness hoch (ca. 0,55–0,7), Silberanteil gering. Orange/Pink sind kräftige, deckende Druckgrafiken.
- **Frontmaske:** Klassische Maske (2024er/26er-Basisstil) in Mattgrau, rundlicher Scheinwerfer mit klarer Scheibe; schwarze runde Spiegel, **LED-Blinker mit klarer/weißer Linse und schwarzem Gehäuse** (statt bernsteinfarbener Stielblinker).
- **Gabel:** 37-mm-Teleskopgabel, silberne Stand- und Tauchrohre, schwarze Staubkappen, silberne Gabelfäuste; schwarzer Lenker mit silberner Klemmung.
- **Räder:** Drahtspeichen, schwarz lackierte Alufelgen, **schwarze Speichen** mit silbernen Nippeln, schwarze Naben, dunkles Kettenrad; Vorderrad 260-mm-Scheibe mit silbernem Sattel, Hinterrad 200-mm-Scheibe. Deutlicher Unterschied zur Basis: dort Gussräder mit 8 geteilten Speichen (Y-Design).
- **Reifen/Kette (Fotomotiv):** Auf den Studiofotos Mitas Sport Force; Kette silbern/grau, Kettenrad dunkel. Keine Werksangabe zu Reifenmarke oder Kettenfarbe.
- **Schwinge/Auspuff:** Schwarze Zweiarmschwinge (Material nicht offiziell genannt) mit Kettenführung; schwarzer Stahl-Silencer mit schwarzem Hitzeschild an der rechten Seite; silberne Fußrasten und Soziusrasten.
- **Details:** Schwarzer Heckrahmen, schwarzer Kennzeichenhalter mit rotem Reflektor; Rücklicht/Blinker hinten; Sitzbank schwarz; Kühler mit schwarzen Lamellen seitlich sichtbar; Kupplungsdeckel schwarz mit RIEJU-Logo.
- **LOW-Bezug:** Auf der Matt-Grey-Seite ist die LOW-Variante ausdrücklich genannt („-6 cm Sitzhöhe“). Wer einen Matt-Grey-LOW modelliert, kombiniert diese Lackierung/Räder mit der Absenkung.

**Abgrenzung:** Gegenüber der Basis (LOW) hat Matt Grey **Speichenräder** statt Gussräder und **LED-Blinker** statt bernsteinfarbener Stielblinker; technisch bleibt es die 37-mm-/260-mm-Basis. Gegenüber Mirage/Trophy fehlen R16V-Gabel, Wave-300-mm-Bremse, Alu-Schwinge, Spezialzylinder und Gas-Monoshock mit hochwertigerer Ausstattung.

**Konflikte / offene Punkte:**
- **Starter:** Die Pressemitteilung vom 26.06.2025 schreibt „electric start“, alle Datenblätter und das Handbuch nennen **Kick Start**; Fotos zeigen den Kickstarterhebel rechts und am rechten Lenkerschalter keinen E-Starter-Knopf (nur roter Killschalter). → Kickstart.
- **Auspuff:** EN-Tabelle „Racing Type Muffler (p.w.)“, DE „Krümmer mit Stahlschalldämpfer“, Fotos schwarz → Stahl-Silencer schwarz.
- **Collage:** Weiß/Rot mit roten Felgen ist **nicht** Matt Grey; das Collagenbild passt eher zu Mirage/Trophy Weiß/Rot.
- Der Website-Swatch `#959ca1` ist nur ein Näherungswert für das matte Grau; auf Fotos wirkt es je nach Licht heller (fast silbrig) oder dunkler.

**Beste Referenzbilder (`04-mrt-50-sm-matt-grey/images/`):**
- Studio Orange: `2025-matt-grey-studio-orange-01-front-34.jpg` bis `...-07-front.jpg` (Front 3/4, Heck 3/4, Heck, Top, Front).
- Studio Pink: `2025-matt-grey-studio-pink-08-rear.jpg` bis `...-14-top.jpg`.
- Hero: `2026-matt-grey-hero-orange.jpg`, `2026-matt-grey-hero-pink.jpg`.
- Details: `2026-matt-grey-detail-01-spoked-wheel-led-indicator.jpg`, `...-02-exhaust-heat-shield.jpg`, `...-03-seat-tank-subframe.jpg`, `...-04-low-version-outline.jpg`.
- Galerie: `gallery-01-dscf2817-pink-coast-static.jpg` bis `gallery-09-dscf3073-pink-riding-front.jpg`.

---

### 4.5 Rieju MRT 50 SM LOW (abgesenkte Basis, Katalog 2026)

**Kurzprofil:** Die LOW ist keine eigene Modellreihe und keine eigene Lackierung, sondern die **werksseitig abgesenkte Version der Basis-MRT-50-SM**: Vordere und hintere Federung sind kürzer, die Sitzhöhe sinkt um 6 cm von 870 mm auf ca. 810 mm. Technisch entspricht sie der Basis (37-mm-Teleskopgabel, 260/200-mm-Bremsen, Gussräder mit 8 geteilten Speichen (Y-Design), 85 kg). Die LOW-Variante ist auch für Matt Grey bestellbar; die Modellbezeichnung „MRT 50 SM LOW“ meint im Katalog die Basis-LOW.

**Technische Daten (offiziell, Q5/Q10/Q15; LOW-Angaben Q4/Q5/Q10/Q25/Q26):**

| Merkmal | Wert |
|---|---|
| Motor | Minarelli NG, 50 cm³, 2T, flüssigkeitsgekühlt, Euro 5+ |
| Bohrung × Hub | 40,3 × 39 mm |
| Getriebe / Start | 6-Gang / Kickstarter |
| Gabel | Ø37 mm Teleskopgabel, silber, **gekürzt (LOW)** |
| Federbein | Monostoßdämpfer, **gekürzt (LOW)** |
| Schwinge | Zweiarmschwinge, schwarz (Material nicht offiziell genannt) |
| Räder | 17″ Gussräder, schwarz, 8 Y-förmige Speichenarme (16 Felgenanschlüsse) |
| Bremsen vorn / hinten | Scheibe Ø260 mm / Ø200 mm |
| Reifen | 100/80-17 / 130/70-17 |
| L × B × H | 2070 × 800 × 1145 mm (Werte der Standard-Basis; LOW-Gesamthöhe nicht veröffentlicht) |
| Radstand | 1380 mm |
| Sitzhöhe | Standard 870 mm; **LOW ca. 810 mm** |
| Trockengewicht | 85 kg |
| Tank / Öl | 6,32 L / 1,1 L |
| Ausstattung | Digital-Dashboard, Blinker am Stiel (bernsteinfarben), Stahl-Silencer, Tankdeckel abschließbar, Handschutz optional, Motorschutz optional |
| Preis | Basis 3.790 € zzgl. 220 € (DE), FR 3.349 € TTC; **kein eigener offizieller LOW-Preis**; Händlerbeispiel Motorrad Richter 3.990 € |

**Farben und sichtbare Details (Basis):**

| Variante | Karosserie / Dekor | Gabel | Räder | Weitere Merkmale |
|---|---|---|---|---|
| **Weiß / Rot** (Swatch `#ffffff`) | Weiß mit roten, schwarzen und grauen Dekoren; großer „RIEJU“-Schriftzug | Silberne 37-mm-Teleskopgabel, silberne Tauchrohre | Schwarze Gussräder, 8 geteilte Speichen (Y-Design), **rote Felgenrand-Streifen** | Schwarzer Stahlsilencer mit Hitzeschild; schwarze Zweiarmschwinge mit weißem „MRT“-Dekor; bernsteinfarbene Blinker; schwarze Spiegel; weißer Frontfender; klassische Maske |
| **Schwarz / Gelb** (Swatches `#000000` + `#eaff00`) | Schwarz mit gelben (Acid) Dekoren und Linien | Silberne 37-mm-Teleskopgabel | Schwarze Gussräder, 8 geteilte Speichen (Y-Design, ohne auffällige Felgenstreifen) | Schwarzer Stahlsilencer; schwarze Zweiarmschwinge; bernsteinfarbene Blinker; schwarzer Frontfender; klassische Maske mit gelbem Akzent |

**3D-Modellierungsnotizen:**

- **Absenkung:** Nur Fahrwerk und daraus folgende Fahrzeughöhe ändern. Räder (Radius vorn 295,9 mm, hinten 306,9 mm), Radstand 1380 mm, Schwingenlänge und Rahmen bleiben unverändert. Gabel und Federbein werden gekürzt; die Karosserie (Tank, Sitz, Heck, Lenker, Maske) sitzt relativ zu den Rädern tiefer. **Nicht** die ganze Maschine um 6 cm stauchen und **nicht** 1145 − 60 = 1085 mm als gesicherte Gesamthöhe annehmen.
- **Sitzhöhe:** 810 mm als Referenz für die Oberkante Sitzbank in Fahrzeugmitte. Die tatsächliche Kürzung von Gabel und Federbein in Millimetern nennt Rieju nicht; über Sitzhöhe und Proportionen (Federbein sichtbar kürzer, Gabelholm kürzer) annähern.
- **Ständer und Fender:** Seitenständer muss mit der Absenkung kürzer sein, damit das Bike nicht zu weit geneigt steht (bei LOW nicht fotografisch belegt – konstruktiv sinnvoll). Vorderradfender bleibt tief über dem Rad; Abstand zum Reifen prüfen.
- **Basis-Formen:** Klassische Frontmaske (2024er/26er-Basis) mit rundlichem Scheinwerfer, bernsteinfarbenen Blinkern am Stiel, schwarzen Spiegeln; silberne 37-mm-Gabel; **Gussräder** mit 8 geteilten Speichen (Y-Design; Weiß/Rot mit roten Felgenrand-Streifen); 260-mm-Scheibe vorn (runde Scheibe, silberner Sattel), 200 mm hinten; schwarze Zweiarmschwinge mit „MRT“-Dekor; schwarzer Stahlsilencer mit Hitzeschild; schwarzer Motor/Kupplungsdeckel.
- **Frontfender:** tief geführt (Supermoto), nicht der hohe Enduro-Fender. Die offiziellen Basis-Featurebilder 01–03 zeigen teils die Enduro-Ausführung und wurden deshalb nicht ins Archiv übernommen.

**Abgrenzung:** Gegenüber Matt Grey fehlen Speichenräder und LED-Blinker (Basis hat Gussräder und bernsteinfarbene Stielblinker). Gegenüber Trophy/Mirage/Pro fehlen USD-Gabel, Wave-300-mm-Bremse, Speichenräder bzw. Alu-Schwinge und die höhere Ausstattung. LOW ist die einzige Variante mit ca. 810 mm Sitzhöhe.

**Konflikte / offene Punkte:**
- Sitzhöhe: offiziell „−6 cm“ gegenüber 870 mm → ca. 810 mm. Händler nennen meist 810 mm, Richter „ca. 80 cm“; Motochecker nennt 850 mm, 91 kg und 1395 mm Radstand – mit allen anderen Quellen unvereinbar und unbrauchbar.
- Kein eigener offizieller Preis; LOW ist Bestellvariante der Basis. Händlerpreise variieren (Beispiel Richter 3.990 €).
- Keine offiziellen Fotos der tatsächlich abgesenkten Geometrie; die Studiofotos im LOW-Ordner zeigen die Basis in **Standardhöhe** (870 mm).
- Keine offizielle Gesamthöhe, Bodenfreiheit, Federwege oder Ständerlänge für LOW.
- Falls ein **Matt-Grey-LOW** gemeint ist: dann gelten Mattgrau/Orange bzw. /Pink, Speichenräder und LED-Blinker zusätzlich zur Absenkung.

**Beste Referenzbilder (`05-mrt-50-sm-low/images/`):**
- `low-base-hero-white-red.jpg`, `low-base-hero-black-yellow.jpg` – Basis-Hero in beiden Farben.
- `2024-base-studio-black-yellow-01-front34.jpg` bis `2024-base-studio-black-yellow-06-front.jpg` – hochauflösende Basis-Studiofotos (Standardhöhe) für Form, Gussräder, Gabel, Auspuff, Schwinge.
- `base-feature-low-version-outline.jpg` – offizielle Feature-Grafik mit gestrichelter niedrigerer Linie (nur Prinzipskizze).

---

<a id="s5"></a>
## 5. Übergabe für die 3D-Modellierung

### 5.1 Maßstab, Koordinaten und Nullpunkt

- **Einheit:** Meter, realer Maßstab (1 Blender-Einheit = 1 m). Alle Maße in Millimetern aus den offiziellen Datenblättern.
- **Achsen (Vorschlag):** +X = Fahrtrichtung vorn, +Y = oben, +Z = Fahrzeug rechts (rechtshändiges System, X × Y = Z). Wer +Z = links bevorzugt, muss das System als linkshändig definieren; pro Modell konsistent bleiben.
- **Nullpunkt:** Mitte zwischen den beiden Radaufstandspunkten auf dem Boden (x = 0, y = 0, z = 0).
- **AchsPositionen:** Vorderachse bei x = +Radstand/2, y = Radius vorn (295,9 mm); Hinterachse bei x = −Radstand/2, y = Radius hinten (306,9 mm).
  - Pro: x = ±702,5 mm.
  - Mirage, Trophy, Matt Grey, LOW: x = ±690 mm.
- **Gesamtlänge 2070 mm:** Enthält Kennzeichenhalter/Spritzschutz; die Karosserie allein ist kürzer. Nicht symmetrisch auf ±1035 mm verteilen, sondern aus den Seitenansichten ausrichten.
- **Gesamtbreite 800 mm:** Offiziell, Bezugspunkt nicht genannt (vermutlich Breite über Lenker/Spiegel). Die Breite der Kunststoffkarosserie ist schmaler und muss aus Front-/Draufsicht modelliert werden.

### 5.2 Maßtabelle und abgeleitete Werte

| Modell | Radstand | L × B × H | Sitz | Trocken | Rad-R vorn | Rad-R hinten | Radstand/2 |
|---|---|---|---|---|---|---|---|
| Pro | 1405 mm | 2070 × 800 × 1165 mm | 870 mm | 100 kg | 295,9 mm | 306,9 mm | 702,5 mm |
| Trophy Mirage | 1380 mm | 2070 × 800 × 1145 mm | 870 mm | 85 kg | 295,9 mm | 306,9 mm | 690 mm |
| Trophy | 1380 mm | 2070 × 800 × 1145 mm | 870 mm | 85 kg | 295,9 mm | 306,9 mm | 690 mm |
| Matt Grey | 1380 mm | 2070 × 800 × 1145 mm | 870 mm (LOW 810) | 85 kg | 295,9 mm | 306,9 mm | 690 mm |
| LOW | 1380 mm | L/B 2070 × 800 mm; **H unbekannt** | **ca. 810 mm** | 85 kg | 295,9 mm | 306,9 mm | 690 mm |

**Wichtige Unterschiede:** Pro ist 25 mm länger im Radstand und 20 mm höher als die anderen vier, bei gleicher Sitzhöhe 870 mm. Die Ursache (Gabelbrücken, Federwege, Heck) ist nicht dokumentiert; für 3D nur die offiziellen Maße und die Fotos verwenden.

**Nicht offiziell:** Felgenmaulweiten, Lenkkopfwinkel, Nachlauf, Bodenfreiheit, Gabel- und Federbeinlänge sowie Federwege stehen in keiner der Quellen. Für den Blockout müssen sie aus den Fotos (perspektivisch) oder aus Vergleichsmaßen abgeleitet und am Ende gegen die Studioansichten geprüft werden. Keine dieser Größen als Werksangabe ausgeben.

### 5.3 Bauteil-Hierarchie (Node-Vorschlag)

```text
MRT50_SM_<Modell>                 (Root Empty, Origin = 5.1)
├── 01_Wheels_Axles
│   ├── Wheel_Front (Reifen, Felge, Speichen/Guss, Nabe, Ventil, Bremsscheibe, Radlager)
│   ├── Wheel_Rear  (Reifen, Felge, Speichen/Guss, Nabe, Kettenrad, Bremsscheibe, Ventil)
│   └── Axles_Spacers
├── 02_Suspension_Front
│   ├── Fork (Standrohre, Tauchrohre, Gabelfäuste, Dichtungen, Protektoren, Dekore)
│   ├── TripleClamps_Stem
│   └── Handguards (nur Pro Serie; Mirage Presse-Look)
├── 03_Suspension_Rear
│   ├── Swingarm (Alu silber / Stahl schwarz, Kettenführung, Kettenspanner, Dekore)
│   ├── Shock (Feder, Dämpfer, Ausgleichsbehälter nur Pro, PRS-Umlenkung nur Pro)
│   └── Linkage (soweit vorhanden)
├── 04_Frame_Body_Mounts
│   ├── Frame_Main, Subframe_Rear, SideStand, Footpegs_Front, Footpegs_Rear, Brackets
├── 05_Drivetrain
│   ├── Engine (Block, Zylinder, Kupplungsdeckel, Wasserpumpe, Kickstarter, Lichtmaschinendeckel)
│   ├── Carburetor_Airbox
│   ├── Cooling (Kühler, Schläuche, Ausgleichsbehälter)
│   ├── Chain_Sprockets (Kette, Ritzel, Kettenrad, Kettenfänger)
│   └── Exhaust (Birne, Hitzeschild, Silencer, Schellen, Enddeckel)
├── 06_Bodywork
│   ├── FrontMask_Headlight (alt vs. 2026 neu)
│   ├── FrontFender, RearFender_Tail, LicenseHolder, Reflector
│   ├── Tank_Shrouds (links/rechts), SidePanels, RadiatorSpoiler
│   ├── Seat
│   ├── Cockpit (Dashboard, Lenker, Armaturen, Griffe, Hebel, Spiegel, Kabel)
│   └── Indicators_Lights (LED vs. Stielblinker), RearLight
└── 07_Decals (optional eigene Objekte/Materialslots pro Dekorfläche)
```

**Modul-System:** Chassis, Motor, Kühler, Elektrik und Grundkörper sind bei allen fünf gleich und sollten als gemeinsame Basis wiederverwendet werden. Varianten nur dort austauschen, wo sie sich unterscheiden:

| Modul | Pro | Mirage | Trophy | Matt Grey | LOW/Basis |
|---|---|---|---|---|---|
| Frontmaske | **neu 2026, LED** | **neu 2026, LED** | klassisch | klassisch | klassisch |
| Gabel | 40 mm USD gold | 41 mm R16V schwarz | 41 mm R16V rot/schwarz | 37 mm Teleskop silber | 37 mm Teleskop silber, kürzer |
| Radsatz | Guss schwarz | Speichen schwarz/rot | Speichen rot/schwarz | Speichen schwarz | Guss schwarz |
| Schwinge | Alu silber | schwarz | schwarz | Stahl schwarz | Stahl schwarz |
| Federbein | + externer Behälter, PRS | Gas-Monoshock | Gas-Monoshock | Monoshock | Monoshock, kürzer |
| Vorderbremse | Wave 300, Radial-2K | Wave 300, 2K | Wave 300, 2K | Scheibe 260 | Scheibe 260 |
| Silencer | Alu silber | Alu schwarz/rot | Alu rot/dunkel | Stahl schwarz | Stahl schwarz |
| Sitzbank | normal | **neu mit Grafikmuster** | normal | normal | normal |
| Blinker | LED | LED | Stiel | LED | Stiel bernstein |

### 5.4 Materialien und Farbwerte

**Hinweis:** Hexwerte sind Startwerte (sRGB). Website-Swatches sind keine Lackcodes; Fotowerte sind unkalibriert. Für PBR die Roughness/Metallic-Werte als Ausgangspunkt nutzen und im Renderer prüfen.

| Material | Basisfarbe | Metallic | Roughness | Anmerkung |
|---|---|---|---|---|
| Rahmen/Stahl schwarz | `#0e0e10` | 0,0 | 0,35–0,45 | Pulverbeschichtet, seidiger Glanz |
| Motor casing schwarz | `#141416` | 0,0 | 0,40–0,50 | Kupplungsdeckel mit RIEJU-Schriftzug |
| Alu roh/silber (Pro-Gabelbrücken, Alu-Schwinge, Silencer) | `#b9bdc0` | 1,0 | 0,28–0,40 | Leichte Anlauffarben/Schmutz in Ecken |
| Standrohre konventionelle Gabel (Chrom/Silber) | `#d5d9dc` | 1,0 | 0,10–0,18 | Nur Matt Grey/Basis/LOW: obere Chromrohre der Teleskopgabel. USD-Gabeln: sichtbare Oberrohre gold (Pro) bzw. schwarz/rot (Mirage/Trophy) eloxiert. |
| Edelstahl Krümmer | `#9c938b` | 1,0 | 0,28–0,38 | Hitzeverfärbung (gold/blau) an den Biegungen; Edelstahl nur beim Pro offiziell belegt, bei den übrigen ist das Birnenmaterial nicht spezifiziert |
| Bremsscheibe Stahl | `#9da1a4` | 1,0 | 0,22–0,32 | Wave-Kontur bei Pro/Mirage/Trophy |
| Reifen/Gummi | `#0f0f10` | 0,0 | 0,85–0,95 | Profilräder, keine Stollen |
| Sitzbank | `#121214` | 0,0 | 0,60–0,75 | Leichte Struktur; Mirage mit Muster |
| Kette/ Gold | `#c69a3c` | 1,0 | 0,32–0,42 | Nur Kettenrad/Kette, nicht ganze Schwinge |
| Glanzkunststoff | modellabhängig | 0,0 | 0,15–0,25 + Clearcoat | Dekore unter Klarlack |
| Mattkunststoff (nur Matt Grey) | `#8f9296`–`#959ca1` | 0,0 | 0,55–0,70 | Kein Clearcoat-Glanz |

**Farbpalette pro Modell (Startwerte):**

| Modell | Basisfarben | Akzente | Besonderheiten |
|---|---|---|---|
| Pro | Schwarz `#0b0b0d` (glänzend) oder Rot `#c81627` (Fotoref.; Swatch `#ed1d1d`) | Grau/Blau `#6e7b86`, Weiß `#eeeeee`, Schwarz | Gabel gold ca. `#b36508` (Fotoref., Lichtbereich bis `#d49a2a`); Feder orange/gold `#d08a24`; Silencer Alu silber |
| Mirage | Schwarz `#0b0c10` oder Weiß `#f1f1f1` | Irisierender Verlauf: Violett `#6a3cff`, Blau `#2a5cff`, Türkis `#16b8c8`, Grün `#4fd36b`; Rot `#ff0000` (Swatch) / Fotoref. `#c8262a` | Irisierend nur über Shader (Blickwinkel), nicht als eine feste Farbe; Weiß/Rot mit roten Felgen/Naben ca. `#b82228`, rotem Silencer `#b51f25`; Schwarz mit gelber Feder `#d6c22c` |
| Trophy | Weiß `#f2f2f2` oder Schwarz `#1d1d1f` | Rot `#c81f26` (Fotoref.; Gabel/Felgen ca. `#cc3539`), Acid-Gelb `#d8ff7f` (Swatch; Foto ca. `#c9dd4a`) | Weiß/Rot: roter Kupplungsdeckel und Zylinderkopf; Schwarz/Gelb: gelbe Motordeckel; Gabel/Felgen jeweils passend zum Farbschema |
| Matt Grey | Mattgrau `#959ca1` (Swatch; Foto `#8f9296`–`#9aa0a4`) | Orange `#ff5e00` oder Pink `#ff33e7` | Schwarz `#101012` für Rahmen, Schwinge, Räder, Sitz; LED-Blinker kühlweiß mit Emission |
| LOW/Basis | Weiß `#f2f2f2` oder Schwarz `#101012` | Rot `#d21f28` oder Acid-Gelb `#eaff00` | Gussfelgen schwarz `#0f1011`; Weiß/Rot mit roten Felgenrand-Streifen; silberne Gabel |

**Emissionswerte:** LED-Scheinwerfer (Pro/Mirage): kaltweiß ca. 6000–6500 K; LED-Blinker (Pro/Mirage/Matt Grey): kaltweiß; bernsteinfarbene Blinker (Basis/Trophy): orange `#ff8a1e`. Rücklicht rot. Dashboard: dunkles Display mit dezenten weißen/roten Segmenten (genaue Grafik nicht lesbar).

### 5.5 Modellierungsspezifische Merkmale

1. **Zwei Frontmasken-Typen:** (a) neu 2026 für Pro und Mirage – schmal, scharfkantig, integrierter LED-Scheinwerfer, klare LED-Blinker; (b) klassisch für Trophy, Matt Grey, Basis/LOW – rundlicher Scheinwerfer, Blinker am Stiel.
2. **Zwei Radtypen:** Gussrad mit 8 Y-Speichenarmen (16 Felgenanschlüssen; Pro, Basis/LOW) und Drahtspeichenrad (Mirage, Trophy, Matt Grey; Speichenanzahl nicht offiziell, üblich 36). Speichenräder brauchen Nippel, Felgenbett und Speichenkreuzung; das Gussrad hat glatte Übergänge und keine Nippel.
3. **Drei Gabeltypen:** 40-mm-USD gold (Pro), 41-mm-R16V-USD schwarz/rot (Mirage/Trophy), 37-mm-Teleskop silber (Matt Grey/Basis/LOW).
4. **Drei Bremsanlagen:** Wave 300/200 mit Radial-Zweikolben (Pro), Wave 300/200 mit Zweikolben (Mirage/Trophy), runde Scheiben 260/200 (Matt Grey/Basis/LOW).
5. **Drei Auspuff-Silencer:** Alu silber (Pro), Alu schwarz oder rot (Mirage), Alu rot oder dunkel (Trophy), Stahl schwarz (Matt Grey/Basis/LOW). Alle mit Expansionsbirne rechts.
6. **Sitzbank:** Nur Mirage mit neuer, integrierter Grafik; alle anderen schlicht schwarz.
7. **Dekore:** Schriftzüge „RIEJU“, „MRT“, „PRO“, „TROPHY“, „MIRAGE“, „RACING“, „RACING EDITION“, „POLISPORT“ (Handschutz/Lenkerpolster), „R16V“, „18“. Die Dekore sind auf allen Bildern urheberrechtlich geschützt; für eine Website-Veröffentlichung eigene Renderings nutzen.

### 5.6 Empfohlener Workflow

1. **Blockout** pro Modell aus Radstand, Radradien, Sitzhöhe, Höhe und Breite; Achsen und Nullpunkt nach 5.1 setzen. Für LOW Gabel/Federbein kürzen, nicht skalieren.
2. **Kameraabgleich** mit den Studiofotos: Front 3/4, Heck 3/4, Front und Draufsicht (Matt Grey Studio 06/14 liefert eine echte Draufsicht; Mirage/Pro nur 3/4-Ansichten). Perspektive der Kamera schätzen, Modell überlagern.
3. **Gemeinsame Basis** einmal bauen (Rahmen, Motor, Kühler, Elektrik, Grundkarosserie) und über Modul-Slots die fünf Varianten ableiten.
4. **Unique Parts** hochauflösend modellieren: Masken, Gussrad vs. Speichenrad, Wave-Scheiben, Alu-Schwinge (Pro) vs. schwarze Zweiarmschwinge (übrige), Federbein mit/ohne externen Behälter, Silencer-Varianten.
5. **Texturen/Dekore:** 3200-px-Referenzen als Projektionsvorlage nutzen, aber vor dem Backen entzerren und an die UV-Inseln anpassen. Für große gekrümmte Flächen (Tankverkleidung, Maske) eigene Vektor-/Texturarbeit statt Foto-Projektion.
6. **Materialien** nach 5.4; Irisierend nur bei Mirage überblickwinkelabhängigen Shader.
7. **Gegenprüfung:** Orthogonale Renderings aus denselben Blickwinkeln wie die Studiofotos über die Referenzen legen; besonders auf Radstand, Radgrößen, Gabelneigung, Sitzhöhe und Maskenform achten.

### 5.7 Was für eine exakte technische Rekonstruktion fehlt

- Lenkkopfwinkel, Nachlauf, Gabel- und Federbeinlänge/Federweg, Bodenfreiheit, Schwingenlänge.
- Felgenmaulweiten, Reifenmarke/-modell (nur Größen offiziell), tatsächliche Reifenaußenmaße.
- Exakte Kürzung von Gabel und Federbein bei LOW sowie LOW-Gesamthöhe und Ständerlänge.
- Offizielle Lackcodes (RAL/Pantone) und Irideszenz-Parameter.
- Display-Layout, Tacho-/Schalterbeschriftungen, Kabelbaumführung im Detail.
- Vektor-Dekordateien; alle Logos müssen aus Bildern rekonstruiert werden.
- Drehmomente, Füllmengen für Gabelöl und Kühlmittel (nicht im ausgewerteten Handbuchtext).

---

<a id="s6"></a>
## 6. Datenkonflikte und Quellenqualität

### 6.1 Modell- und Ausstattungsdaten

| Thema | Aussage A | Aussage B | Bewertung / Verwendung |
|---|---|---|---|
| Pro: Gewicht, Tank, Radstand, Höhe | Rieju EN/DE/FR Pro-Seite: **100 kg, 6 L, 1405 mm, 1165 mm** | 1000PS, vswizard, MotoConti: 85 kg, 6,32 L, 1380 mm, 1145 mm | Für den 2026er Serien-Pro gelten die Rieju-Werte. B sind die Daten der separaten **Pro Black Series** (alte Karosserie) bzw. der Basis. |
| Pro Black Series | Eigene Rieju-Seite (Modell-ID 143): alte Pro-Karosserie, goldene R16V-Gabel, 85 kg, 6,32 L, 1380 mm, 1145 mm, irisierend schwarz/blau | Wird von Händlern und Portalen als „Pro 2026“ geführt | **Nicht Teil der fünf Modelle.** Nicht mit dem Serien-Pro mischen. |
| Gabeldurchmesser Mirage/Trophy | Marketing, DE- und FR-Datenblatt: **41 mm R16V** | EN-Datenblatt: 40 mm | 41 mm verwenden; EN-Tabelle ist fehlerhaft. |
| Matt Grey: Starter | Pressemitteilung 26.06.2025: „electric start“ | Datenblätter EN/DE/FR: Kick Start; Fotos: Kickstarter, kein Startknopf | Kickstarter ist korrekt; Pressetext ist fehlerhaft. |
| Handschutz Mirage | DE-Tabelle: optional; EN-Tabelle: Yes | Alle Presse-/Galeriebilder: Polisport-Handschutz montiert | Presse-Look mit Handschutz modellieren; Serienumfang laut DE optional. |
| Handschutz Trophy | DE-Tabelle: optional; EN-Tabelle: Yes | Presse-/Galeriebilder: keine Handschützer | Presse-Look ohne Handschutz. |
| Blinker Mirage | DE-Tabelle: „Ja“ (ohne LED) | Feature/EN: LED-Scheinwerfer und LED-Blinker; Fotos: klare LED-Blinker | LED verwenden. |
| Trophy: Gabel-/Felgenfarbe | Texte: „Gabel und Felgen rot eloxiert“ | Schwarz/Gelb-Hero: schwarze Gabel mit gelben Dekoren, schwarze Felgen mit gelben Dekoren, gelbe Motordeckel | Farbangabe gilt für Weiß/Rot; Schwarz/Gelb nach Fotos modellieren. |
| Matt Grey: Auspuff | EN-Tabelle: „Racing Type Muffler (p.w.)“ | DE: „Krümmer mit Stahlschalldämpfer“; Fotos: schwarzer Stahlsilencer | Stahl-Silencer schwarz. |
| LOW: Sitzhöhe | Rieju: −6 cm gegenüber 870 mm → ca. 810 mm; Händler 810 mm | Motochecker: 850 mm, 91 kg, 1395 mm Radstand | ca. 810 mm; Motochecker-Werte sind unbrauchbar. |
| LOW: Preis | Kein eigener offizieller Preis; Basis 3.790 € + 220 € | Händlerbeispiel Richter 3.990 € | Kein offizieller Aufpreis belegt. |
| Basis-Farben | Rieju-Farbwähler: Schwarz/Gelb und Weiß; Pressefotos: Schwarz/Gelb und Weiß/Rot | Händler listen weitere Farben (schwarz-grün, Racing Days, grau matt) | Offizielle Basis-Heros Schwarz/Gelb und Weiß/Rot verwenden. |
| Mirage: Farbname Weiß/Rot | Rieju-Farbwähler: Weiß/Rot | Händler (Motissimo): „Azul“ | Gleiche Lackierung; „Azul“ bezieht sich auf das blaue Irisieren. |
| Öltank | Aktuelle Datenblätter: 1,1 L | Handbuch (älter): 1,2 L | 1,1 L für 2026 verwenden. |
| Kraftstofftank | Pro 6,0 L; andere 6,32 L (aktuelle Datenblätter) | Handbuch: 6 L | Aktuelle Werte pro Modell verwenden. |
| Motorbezeichnung | Rieju: Minarelli NG | Handbuch: Minarelli AM6 (EU5) | Gleicher Motor; bei Bedarf „NG (AM6-Basis)“ schreiben. |
| Pro-Featuretexte | EN-Abschnitt „High-performance suspensions“ beschreibt Bremsen | Intro/Datenblatt: 40-mm-USD-Gabel | Redaktionsfehler; Gabel = 40 mm USD. |
| Feature-Bildzuordnung | Alternativtexte teils falsch (Pro 05/07; Mirage 05 zeigt Vorderbau, nicht nur Gabel) | Bildinhalt laut Sichtprüfung | Archivbeschreibungen richten sich nach dem tatsächlichen Motiv. |
| 2024er-Pro-Fotos | 2026er Pro: neue LED-Maske, Farben Schwarz/Rot | Presse 2024: alte Maske, Schwarz/Grün und Rot/Weiß | Nur Detail-/Proportionsreferenz; nicht für 2026er-Front/Lackierung. |
| Reifenmarke | Keine Werksangabe | Fotos: Michelin Pilot Street (Basis-/Pro-Studio 2024), Mitas Sport Force (Mirage-/Matt-Grey-Studio), Maxxis, Pirelli | Nur Reifengröße 100/80-17 / 130/70-17 als Fakt. |
| Gewichtsdefinition | Rieju nennt „Dry Weight / Trockengewicht“ | Bei Basis nicht erläutert, ob fluids enthalten sind | Vergleich mit Vorsicht; Werte so zitieren wie angegeben. |

### 6.2 Leistung und Drehmoment (widersprüchliche Drittangaben)

Rieju veröffentlicht auf keiner der fünf Modellseiten eine Leistung oder ein Drehmoment. Es kursieren mehrere, nicht vereinbare Werte:

| Quelle | Leistung | Drehmoment | Einordnung |
|---|---|---|---|
| Rieju, offizielle Seiten EN/DE/FR | **keine Angabe** | **keine Angabe** | Maßgeblich |
| EU-Klasse L1e | max. 4 kW (Rahmenwert) | – | Keine Modellleistung |
| 1000PS.com, MRT 50 SM Pro 2026 (Q21) | 2,85 PS bei 6.250/min | – | Drittangabe; Datenblatt ist offensichtlich von der 85-kg-Version kopiert |
| vswizard.com, MRT 50 SM Pro 2026 | 2,85 hp bei 6250/min | – | Kopie der 1000PS-Daten |
| passionparts.ch, MRT 50 SM Pro Black Series MY26 (Q23) | 1,95 kW (3 PS) bei 6.500/min | 3,3 Nm bei 4.750/min | Für Black Series gelistet; Auspuffangabe dort (Stahlsilencer) widerspricht dem Pro |
| motodream.ch, MRT 50 SM Pro (Q24) | 3,7 kW / 5,5 PS | 4,5 Nm | Schweizer Händler; A1 ab 15 Jahren, wahrscheinlich andere Markt-/Entdrosselungsversion |
| myscootershop.nl | 2,9 kW (4 PS) | – | Drittangabe, Farbliste veraltet |
| MotoConti (nicht in Quellenliste) | – | – | Führt 85 kg, 6,32 L, 1145 mm und „Luftkühlung“ – nachweislich fehlerhaft |

**Konsequenz:** Für Website und 3D keine Leistungszahl als Werksangabe setzen. Wenn die Website eine Leistung nennen soll, beim Importeur/COC-Papieren des konkreten Fahrzeugs prüfen lassen. Die 3D-Geometrie ist von der Leistung unabhängig.

### 6.3 Quellenqualität

- **Sehr hoch:** offizielle Rieju-Modellseiten (EN/DE/FR), offizielles Handbuch, offizielle Pressebilder in Originalauflösung.
- **Mittel:** offizielle Pressemitteilungen (werblich, enthalten nachweisliche Fehler wie „electric start“ beim Matt Grey), Händlerangaben zu Preisen und LOW (Momentaufnahmen).
- **Niedrig für Technikdaten:** Händler-/Portalkopien (1000PS, vswizard, MotoConti, Motochecker). Sie mischen Basis-, Pro- und Black-Series-Daten und enthalten Fehler (z. B. „Luftkühlung“, 850 mm Sitzhöhe). Nur als Warnbeispiele dokumentiert.

---

<a id="s7"></a>
## 7. Ungeklärte Punkte – vor der 3D-Erstellung mit dem Nutzer klären

1. **Trophy-Lackierung:** Soll die Trophy wie auf der Collage in **Pink/Weiß** (nicht offiziell) oder in einer Werksfarbe (**Weiß/Rot** oder **Schwarz/Gelb**) modelliert werden?
2. **Matt-Grey-Lackierung:** Soll Matt Grey offiziell (**Mattgrau/Orange** oder **Mattgrau/Pink**) sein oder wie auf der Collage (**Weiß/Rot mit roten Felgen** – das entspricht eher der Mirage/Trophy Weiß/Rot)?
3. **Pro-Variante:** Welche 2026er-Farbe soll es sein (**Schwarz mit grau/blauen Dekoren** oder **Rot**)? Oder ist ein älterer Pro / die Pro Black Series mit alter Maske gemeint?
4. **LOW-Variante:** Basis-LOW in **Weiß/Rot** oder **Schwarz/Gelb**? Oder Matt-Grey-LOW (Mattgrau/Orange bzw. /Pink mit Speichenrädern und LED)?
5. **Variantenumfang:** Reicht je Modell eine Lackierung, oder sollen alle offiziellen Farbvarianten (10 Bikes) gebaut werden?
6. **Detaillierungsgrad:** Nur Außenhaut oder auch Motor, Kühler, Luftfilter, Kabelbaum, abnehmbare Verkleidungen, Schrauben/Dichtungen, sichtbare Aufhängung?
7. **Leistungsangabe auf der Website:** Soll dort „keine Werksangabe“ stehen, oder soll der Nutzer die Leistung aus den Fahrzeugpapieren/COC nachliefern?
8. **Dekore/Markenrechte:** Sollen RIEJU-/POLISPORT-/RACING-Schriftzüge originalgetreu nachgebildet werden? Für eine öffentliche Website vorher klären, ob die Marken und Pressemotive verwendet werden dürfen; das Archiv enthält nur Referenzbilder.

---

<a id="s8"></a>
## 8. Quellenverzeichnis

Alle Quellen abgerufen am **27.12.2026**. HTML-Snapshots liegen unter `_quellen/archiv_seiten/`, das Handbuch unter `_quellen/handbuch_MRT_50_EURO_5_FRA_V2.pdf`.

| Nr. | Typ | Inhalt | URL / Datei |
|---|---|---|---|
| Q1 | Herstellerseite EN | MRT 50 SM Pro | https://rieju.com/en/supermotard/11/244/mrt-50-sm-pro |
| Q2 | Herstellerseite EN | MRT 50 SM Trophy Mirage | https://rieju.com/en/supermotard/131/244/mrt-50-trophy-mirage |
| Q3 | Herstellerseite EN | MRT 50 SM Trophy | https://rieju.com/en/supermotard/14/244/mrt-50-sm-trophy |
| Q4 | Herstellerseite EN | MRT 50 SM Matt Grey | https://rieju.com/en/supermotard/127/244/mrt-50-sm-mattgrey |
| Q5 | Herstellerseite EN | MRT 50 SM (Basis, LOW) | https://rieju.com/en/supermotard/10/244/mrt-50-sm |
| Q6 | Herstellerseite DE | MRT 50 SM Pro (Preis) | https://rieju.com/de/supermotard/11/568/mrt-50-sm-pro |
| Q7 | Herstellerseite DE | MRT 50 SM Trophy Mirage (Preis) | https://rieju.com/de/supermotard/131/568/mrt-50-trophy-mirage |
| Q8 | Herstellerseite DE | MRT 50 SM Trophy (Preis) | https://rieju.com/de/supermotard/14/568/mrt-50-sm-trophy |
| Q9 | Herstellerseite DE | MRT 50 SM Matt Grey (Preis) | https://rieju.com/de/supermotard/127/568/mrt-50-sm-mattgrey |
| Q10 | Herstellerseite DE | MRT 50 SM (Basis, Preis) | https://rieju.com/de/supermotard/10/568/mrt-50-sm |
| Q11 | Herstellerseite FR | MRT 50 SM Pro (Preis) | https://rieju.com/fr/supermotard/11/206/mrt-50-sm-pro |
| Q12 | Herstellerseite FR | MRT 50 SM Trophy Mirage (Preis) | https://rieju.com/fr/supermotard/131/206/mrt-50-trophy-mirage |
| Q13 | Herstellerseite FR | MRT 50 SM Trophy (Preis) | https://rieju.com/fr/supermotard/14/206/mrt-50-sm-trophy |
| Q14 | Herstellerseite FR | MRT 50 SM Matt Grey (Preis) | https://rieju.com/fr/supermotard/127/206/mrt-50-sm-mattgrey |
| Q15 | Herstellerseite FR | MRT 50 SM (Basis, Preis) | https://rieju.com/fr/supermotard/10/206/mrt-50-sm |
| Q16 | Handbuch | MRT 50 / MRT 50 PRO, MU_MRT_50_EURO_5_FRA_V2.pdf | lokal: `_quellen/handbuch_MRT_50_EURO_5_FRA_V2.pdf` |
| Q17 | Pressemitteilung 2022 | NEW MRT 50 SM TROPHY 2022 | https://rieju.com/br/news/nueva-mrt-50-sm-trophy-2022/1638/89 |
| Q18 | Pressemitteilung 26.06.2025 | RIEJU launches the new MRT 50 SM Matt Grey | https://rieju.com/en/news/rieju-launches-the-new-mrt-50-sm-matt-grey-style-energy-and-attitude-for-your-first-50/257/300 |
| Q19 | Presse-Mediathek | Studio-/Detailbilder Mirage, Matt Grey, SM Pro 2024, SM Basis 2024 | https://rieju.com/en/press/media |
| Q20 | Herstellerseite (Kontext) | MRT 50 SM Pro Black Series (nicht Teil der 5) | https://rieju.com/de/supermotard/143/568/mrt-50-pro-black-series |
| Q21 | Drittquelle | 1000PS: MRT 50 SM PRO 2026 (2,85 PS, 85 kg) | https://www.1000ps.com/de-de/modell/10686/rieju-mrt-50-sm-pro/2026 |
| Q22 | Drittquelle | la50cc.fr: MRT 50cc (bestätigt 100 kg / 6 L für Pro) | https://la50cc.fr/mrt-50cc |
| Q23 | Händler/Drittquelle | passionparts.ch: Pro Black Series MY26 (1,95 kW, 3,3 Nm) | https://www.passionparts.ch/produkt/rieju-mrt-50-sm-pro-black-series-supermoto-my26-rot-weiss-schwarz |
| Q24 | Händler/Drittquelle | motodream.ch: MRT 50 SM Pro (3,7 kW / 5,5 PS, 4,5 Nm) | https://www.motodream.ch/product/22201026/rieju-mrt-50-pro |
| Q25 | Händler | Motorrad Richter: MRT50 SM LOW (ca. 80 cm, 3.990 €) | https://www.motorradrichter.de/product-page/rieju-mrt50-sm-low |
| Q26 | Händler | motodream.ch: MRT 50 SM (870 mm / Low 810 mm) | https://www.motodream.ch/product/22201771/rieju-mrt-50-sm |
| Q27 | Händler | as-mobile.de: MRT 50 SM (Low Seat −6 cm, Farben) | https://www.as-mobile.de/shop/Rieju-MRT-50-SM-Supermoto-50ccm-45-km-h-Schaltmoped-Neufahrzeug-Auch-Low-Seat-6-cm-m%C3%B6glich-p847360303 |
| Q28 | Drittquelle (Warnbeispiel) | Motochecker: MRT 50 SM Low (850 mm, 91 kg, 1395 mm) | https://www.motochecker.de/motorrad/rieju-mrt-50-sm-low |

Zusätzlich für Konflikte herangezogen: Rieju EN/DE Pro Black Series (Q20), vswizard.com (Kopie 1000PS), myscootershop.nl (2,9 kW / 4 PS, veraltete Farben), MotoConti (85 kg, 6,32 L, „Luftkühlung“ – fehlerhaft), Motissimo Spanien (Mirage „Azul“, 4.315 €). Diese Seiten sind nicht als eigenständige Quellen im Manifest geführt, sondern nur als Beispiele für Drittfehler genannt.

---

<a id="s9"></a>
## 9. Bildindex und Schnellzugriff

Die vollständige Bildliste mit Dateiname, deutschem Titel, Beschreibung, Originaldateiname, Original-URL, Originalauflösung und Archivauflösung steht in `manifest.json` → `bilder` (93 Einträge). Jede Modellseite hat einen Kontaktbogen in `00-uebersicht/`.

| Modell | Kontaktbogen | Beste Gesamtansichten | Beste Detailaufnahmen |
|---|---|---|---|
| Pro | `kontaktbogen-01-pro.jpg` | `2026-pro-hero-black.jpg`, `2026-pro-hero-red.jpg`; 2024er-Studio als Formreferenz | `2026-pro-detail-01-new-led-front-mask.jpg` bis `...-07-cockpit-triple-clamp.jpg` |
| Trophy Mirage | `kontaktbogen-02-trophy-mirage.jpg` | `2026-mirage-studio-black-iridescent.jpg`, `2026-mirage-studio-white-red.jpg` | `2026-mirage-detail-01-iridescent-graphics.jpg` bis `...-05-r16v-fork-wave-brake.jpg`, Galerie 01–10 |
| Trophy | `kontaktbogen-03-trophy.jpg` | `trophy-hero-white-red.jpg`, `trophy-hero-black-yellow.jpg`, `2022-press-trophy-red-white-front34.jpg` | `gallery-04-13-swingarm-racing-edition.jpg`, `gallery-05-14-clutch-cover-rieju-racing.jpg`, `gallery-08-17-front-fork-wheel-r16v.jpg` |
| Matt Grey | `kontaktbogen-04-matt-grey.jpg` | 14 Studiofotos (`2025-matt-grey-studio-orange-01...` bis `...-pink-14-top.jpg`) | `2026-matt-grey-detail-01-spoked-wheel-led-indicator.jpg`, `...-02-exhaust-heat-shield.jpg`; Galerie 01–09 |
| LOW / Basis | `kontaktbogen-05-low.jpg` | `low-base-hero-white-red.jpg`, `low-base-hero-black-yellow.jpg`; 6 Studiofotos Basis 2024 | `base-feature-low-version-outline.jpg`; Studio Weiß/Rot und Schwarz/Gelb |
| Zubehör | `kontaktbogen-06-zubehoer.jpg` | – | 4 Thumbnails (Blinker, Carbon-Spiegel, Tankdeckel) |

**Deckblatt:** `00-uebersicht/vergleich-5-modelle.jpg` zeigt alle fünf Modelle nebeneinander mit exakten Namen.

---

*Ende des Dossiers. Änderungen am Code oder an der Website wurden nicht vorgenommen.*

