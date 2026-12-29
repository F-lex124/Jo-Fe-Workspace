# 300 Teile – Rieju MRT 50 SM Euro 5 (Rang 1–25)

Auftrag: **„Motorräder und deren Teile in 3D – 300 Teile“** (Canva-Tafel `DAHfJfSrdJ4`, Bezugsmodell
**Rieju MRT 50 SM Euro 5**). Die Tafel nennt nur die **25 Teile der Stufe A** namentlich
(Rang 1–25 von 300); für Rang 26–300 fehlen Teileliste, Zeichnungen und Katalog (siehe
[`../../canva-300-teile/plan.json`](../../canva-300-teile/plan.json), Abschnitt `fehlendeDaten`).

**Stand:** 29.12.2026 · **25 von 300 Teilen gebaut** (3 Blöcke, Runde 1) · Runde 2: Ansichtsprüfung erledigt, 0 neue Blöcke, weil die Daten für Rang 26–300 fehlen.

## Dateien

- `NNN-slug.glb` – je Teil ein GLB (glTF 2.0, Einheit **Meter 1:1**, Y oben, +X vorn). Wurzelknoten ist
  `mrt50-NNN-slug`, darunter liegt die Gruppe `<slug>`; alle Teile sind um den Ursprung zentriert.
- [`index.json`](index.json) – Rang, Name, Slug, Block, Meshes, Dreiecke, Bounding-Box in Metern,
  Maßangabe (`masse`), Merkmale, `oem` (durchgehend `null`, weil die OEM-Nummern auf der Tafel unscharf sind).
- `vorschau/ansicht-*.png` – alle 25 Teile je Ansicht: `hinten`, `vorne`, `schraeg`, `oben`, `unten` (Prüfansichten Runde 2).
- `vorschau/uebersicht.png` – 3D-Übersicht aller 25 Teile (Ansicht `hero`); `vorschau/detail-*.png` –
  Detailbögen (Ansichten `hero`, `side`, `top`) für **14 Teile**: #01, #02, #03, #05, #06, #07, #10, #13,
  #14, #19, #22, #23, #24, #25. Die übrigen 11 Teile sind in `uebersicht.png` zu sehen.
- Vorschau-Seite: [`scripts/3d-kit/preview-teile-300.html`](../../../scripts/3d-kit/preview-teile-300.html)
  (lädt `index.json` und die GLBs; Optionen `?cols=3&w=800&h=560&parts=1,5&views=hero,side,top`).
- Generator: [`scripts/build-mrt50-teile.mjs`](../../../scripts/build-mrt50-teile.mjs) mit
  [`mrt50-teile-a.mjs`](../../../scripts/3d-kit/mrt50-teile-a.mjs),
  [`mrt50-teile-b.mjs`](../../../scripts/3d-kit/mrt50-teile-b.mjs) und
  [`mrt50-helpers.mjs`](../../../scripts/3d-kit/mrt50-helpers.mjs).

## Teile

<!-- TABELLE-START (wird von scripts/build-mrt50-teile.mjs aktualisiert) -->
| Rang | Datei | Name | Block | Dreiecke | Bounding-Box (m, B × H × T) |
|---:|---|---|---:|---:|---|
| 01 | [`001-rahmen-komplett.glb`](001-rahmen-komplett.glb) | Rahmen, komplett lackiert | 1 | 19.128 | 0.904 × 0.591 × 0.370 |
| 02 | [`002-heckrahmen.glb`](002-heckrahmen.glb) | Heckrahmen MRT Euro 5, mit Nieten | 1 | 13.548 | 0.793 × 0.304 × 0.236 |
| 03 | [`003-schwinge.glb`](003-schwinge.glb) | Schwinge, komplett, schwarz (MRT 2018) | 1 | 11.076 | 0.652 × 0.107 × 0.306 |
| 04 | [`004-schwingenschoner.glb`](004-schwingenschoner.glb) | Schwingenschoner | 1 | 5.880 | 0.169 × 0.036 × 0.049 |
| 05 | [`005-kurbelgehaeuse-paar.glb`](005-kurbelgehaeuse-paar.glb) | Kurbelgehäuse, Paar (AM6, Kickstarter) | 1 | 29.396 | 0.314 × 0.277 × 0.164 |
| 06 | [`006-kurbelwelle.glb`](006-kurbelwelle.glb) | Kurbelwelle, komplett | 1 | 13.784 | 0.078 × 0.103 × 0.177 |
| 07 | [`007-pleuel.glb`](007-pleuel.glb) | Pleuel, komplett (Durchmesser 16 mm) | 1 | 5.324 | 0.031 × 0.105 × 0.014 |
| 08 | [`008-zylinder-kolben-set.glb`](008-zylinder-kolben-set.glb) | Zylinder/Kolben Ø 40,3 mm, grau (T1) | 1 | 14.210 | 0.096 × 0.167 × 0.084 |
| 09 | [`009-kolben.glb`](009-kolben.glb) | Kolben, komplett, Ø 40,3 mm | 1 | 7.158 | 0.041 × 0.044 × 0.041 |
| 10 | [`010-zylinderkopf.glb`](010-zylinderkopf.glb) | Zylinderkopf, komplett | 2 | 5.492 | 0.082 × 0.090 × 0.091 |
| 11 | [`011-kolbenring-set.glb`](011-kolbenring-set.glb) | Kolbenring-Set Ø 40,3 × 1,2 mm | 2 | 3.088 | 0.041 × 0.013 × 0.041 |
| 12 | [`012-kupplungsdruckplatte.glb`](012-kupplungsdruckplatte.glb) | Kupplungsdruckplatte, komplett | 2 | 7.592 | 0.097 × 0.097 × 0.039 |
| 13 | [`013-kupplungskorb.glb`](013-kupplungskorb.glb) | Kupplungskorb, Aluminium | 2 | 18.488 | 0.104 × 0.104 × 0.038 |
| 14 | [`014-kupplungskorb-primaerrad.glb`](014-kupplungskorb-primaerrad.glb) | Kupplungskorb mit Primärrad Z = 20/71 | 2 | 17.868 | 0.109 × 0.109 × 0.048 |
| 15 | [`015-kupplungsscheibe-stahl.glb`](015-kupplungsscheibe-stahl.glb) | Kupplungsscheibe, Stahl, 1,2 mm dick | 2 | 3.192 | 0.089 × 0.089 × 0.001 |
| 16 | [`016-kupplungsscheibe-belegt.glb`](016-kupplungsscheibe-belegt.glb) | Kupplungsscheibe, belegt | 2 | 6.872 | 0.102 × 0.102 × 0.004 |
| 17 | [`017-kupplungsdruckstange.glb`](017-kupplungsdruckstange.glb) | Kupplungsdruckstange Ø 1,5 × 116,6 mm | 2 | 336 | 0.002 × 0.002 × 0.117 |
| 18 | [`018-kupplungsnadel.glb`](018-kupplungsnadel.glb) | Kupplungsnadel Ø 1,5 mm | 3 | 336 | 0.002 × 0.002 × 0.010 |
| 19 | [`019-schaltmechanik.glb`](019-schaltmechanik.glb) | Schaltmechanik, komplett (AM6, Kick-/E-Starter) | 3 | 10.468 | 0.125 × 0.087 × 0.074 |
| 20 | [`020-primaerwelle.glb`](020-primaerwelle.glb) | Primärwelle | 3 | 5.352 | 0.028 × 0.028 × 0.133 |
| 21 | [`021-sekundaerwelle.glb`](021-sekundaerwelle.glb) | Sekundärwelle | 3 | 5.544 | 0.028 × 0.028 × 0.131 |
| 22 | [`022-schaltwelle.glb`](022-schaltwelle.glb) | Schaltwelle | 3 | 2.976 | 0.080 × 0.031 × 0.106 |
| 23 | [`023-schaltwalze.glb`](023-schaltwalze.glb) | Schaltwalze (Drum) | 3 | 11.216 | 0.040 × 0.040 × 0.094 |
| 24 | [`024-zahnrad-2-gang.glb`](024-zahnrad-2-gang.glb) | Zahnrad 2. Gang auf Primärwelle | 3 | 2.876 | 0.046 × 0.046 × 0.029 |
| 25 | [`025-zahnrad-3-4-gang.glb`](025-zahnrad-3-4-gang.glb) | Zahnrad 3./4. Gang auf Primärwelle | 3 | 3.276 | 0.056 × 0.056 × 0.035 |

Gesamt: **25 Teile, 15.7 MB, 224.476 Dreiecke**.
<!-- TABELLE-ENDE -->

## Prüfung (Block- und Gesamtprüfung, 29.12.2026)

1. **Build-Prüfung** (`node scripts/build-mrt50-teile.mjs`): für alle 25 GLBs Kopf, Schlüssel-Knoten,
   Maßbereiche, Koordinaten (keine NaN) und Neuladen mit `GLTFLoader` geprüft – bestanden.
   `index.json` und die Tabelle oben werden erst nach bestandener Prüfung geschrieben.
2. **Sichtprüfung in `three.js`** (Vorschau-PNGs): alle 25 Teile in der Übersicht (`hero`), 14 davon
   zusätzlich in `hero`, `side` und `top` kontrolliert. Dabei gefunden und **behoben**:
   - Rahmen (#01): Heckrahmen-, Motor- und Fußrastenaufnahmen hingen neben den Rohren → an die Rohre gesetzt,
     Heckstrebe + Querrohr ergänzt.
   - Pleuel (#07) und Kurbelwelle (#06): 10-mm-Lücke zwischen Schaft und kleinem Auge → Schaft verlängert;
     Kurbelwangen unten abgeflacht, damit das Pleuel sichtbar bleibt.
   - Kurbelgehäuse-Paar (#05): Halbgehäuse lagen zu dicht zusammen → weiter auseinandergezogen,
     Dichtung in die Mitte; umlaufender Gehäuseflansch an der Trennfläche ergänzt.
   - Zahnrad 2. Gang (#24): Gabelbund (Ø 52,4 mm) war größer als das Zahnrad → Modul 2 mm, Bund Ø 38 mm,
     Zahnrad Ø 46 mm. Zahnrad 3./4. Gang (#25): Modul 2 mm, Außen-Ø 50/56 mm.
   - Lackmaterial dunkler (`paint`), damit Rahmen/Heckrahmen/Schwinge schwarz statt hellgrau wirken.
3. **Gesamtprüfung Runde 1** (Ansicht `seite`): alle 25 Teile zusammen in der Übersicht geprüft; keine
   offenen Fehler. Stand: [`../fortschritt.json`](../fortschritt.json).
4. **Ansichtsprüfung Runde 2** (Ansicht `hinten`, 29.12.2026): Build erneut bestanden; alle 25 Teile aus
   `hinten` sowie zusätzlich aus `vorne`, `schraeg`, `oben` und `unten` gerendert und geprüft
   (`vorschau/ansicht-*.png`). Dabei gefunden und **behoben**:
   - Schwinge (#03): Querbrücke war 7 mm zu schmal und berührte die Arme nicht; Umlenkungslaschen hingen
     1 mm unter der Brücke → Brücke auf 200 mm verbreitert, Laschen und Bolzen in die Brücke versetzt.
   - Zylinderkopf (#10): Brennraum-Scheibe lag flächengleich mit der Kopfdichtung (Flacker-Muster von
     unten) → Scheibe 1,1 mm nach unten versetzt.
   Danach Build und alle Ansichten erneut geprüft: keine offenen Fehler. Die Vorschau-Seite hat die
   Ansichten `hinten`, `vorne`, `schraeg`, `oben` (auch als `top`), `unten` und `seite` (auch als `side`).

## Was belegt ist – und was angenähert ist

- **Aus der Tafel belegt:** Pleuelauge Ø 16 mm, Kolben/Zylinder Ø 40,3 mm, Kolbenring 40,3 × 1,2 mm,
  Kupplungsscheibe Stahl 1,2 mm, Kupplungsdruckstange Ø 1,5 × 116,6 mm, Kupplungsnadel Ø 1,5 mm sowie die
  Zahnzahlen des Primärrads Z = 20/71.
- **Angenähert (nicht auf der Tafel, nicht gegen OEM-Zeichnungen geprüft):** Rahmengeometrie, Gehäuse,
  Wellenlängen, Zahnmodul und Außen-Ø der Zahnräder (Annahme Modul 2 mm bzw. 1,5 mm beim Primärrad),
  Korb-, Trommel- und Hebelmaße. Grundlage: MRT-50-Proportionen (Radstand 1380 mm, AM6-Motor) und
  übliche AM6-Baumaße. Die Modelle sind **keine maßhaltigen Repliken** und nicht für Fertigung oder
  Bestellung freigegeben.
- **Keine OEM-Nummern** (`oem: null`).
- Aufgeklappte Darstellungen: Kurbelgehäuse-Paar (#05), Zylinder/Kolben-Set (#08) und Kurbelwelle (#06)
  zeigen Bauteile auseinandergezogen, damit Kolben, Dichtung und Pleuel sichtbar sind.

## Neu erzeugen

```bash
node scripts/build-mrt50-teile.mjs          # baut alle 25 GLBs, prüft, schreibt index.json + README-Tabelle
```

Vorschau im Browser (aus dem Projektordner):

```bash
python3 -m http.server 3002 --bind 127.0.0.1
# http://127.0.0.1:3002/scripts/3d-kit/preview-teile-300.html
```

## Offen (Rang 26–300)

Für die restlichen 275 Teile fehlen: Teileliste mit Namen und Rängen, `teile-400/galerie/index.html`,
die 9 OEM-Baugruppen-Zeichnungen (280 Teile), Katalogkarten und Fotos. Die Gesamtprüfung der Runde 1
(Ansicht `seite`) und die Ansichtsprüfung der Runde 2 (`hinten`) sind gespeichert; Runde 2 hat noch
0 von 3 Blöcken, weil keine neuen Teiledaten vorliegen. Am 29.12.2026 wurden alle 5 Canva-Tafeln zum
Thema erneut geprüft (2 davon sind leer) und die Canva-Designtliste vollständig abgefragt – es gibt
keine Teileliste über Rang 25 hinaus. Sobald die Daten vorliegen, geht es mit Runde 2 weiter.
