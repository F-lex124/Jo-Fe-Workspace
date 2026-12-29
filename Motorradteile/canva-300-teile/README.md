# Canva-Projekt „Motorräder und deren Teile in 3D – 300 Teile“

**Geprüft am:** 29.12.2026 · **Canva-Design-ID:** `DAHfJfSrdJ4` · **Typ:** Whiteboard (1 Seite)
**Nachtrag (2. Prüfung, 29.12.2026):** Die Canva-Designliste wurde über die Canva-Schnittstelle vollständig abgefragt. Zum Thema gehören 5 Whiteboards: die 4 unten genannten und **`DAHfJX6ckZM`** (ohne Titel, 1 Seite). Die beiden noch nicht geprüften Tafeln `DAHfJX6ckZM` und `DAHfJFXBew8` wurden als PNG exportiert und geprüft: **beide sind vollständig weiß (leer)**. Die 400er-Tafel `DAHfJQLinA4` nennt ebenfalls nur die 25 Stufe-A-Teile. Ergebnis: Keine Teileliste über Rang 25 hinaus.

Das Canva-Projekt ist eine **Übersichtstafel** zum 3D-Auftrag. Es enthält keine 3D-Modelle, sondern die Planung:

- **Bezugsmodell:** Rieju MRT 50 SM Euro 5, 300 wichtigste Teile (Rang 1–300 von 400 Katalogteilen), 10 Ansichtsplätze je Teil, „2D-Bildreferenz, keine 3D-Modelle“ (Stand 29.11.2026).
- **Bildstatus laut Tafel:** 300 Teile in 10 Baugruppen; 113 echte Produktfotos, 182 Katalogkarten, 9 OEM-Baugruppen-Zeichnungen (280 Teile), 0 Teile mit 10 echten Ansichten.
- **10 Baugruppen:** Rahmen/Chassis (19), Motor (140), Auspuff/Kühlung/Luftfilter (30), Bremsen (17), Vorderradgabel/Federbein (19), Räder/Reifen/Antrieb (14), Elektrik (20), Kraftstofftank/Aktivkohlefilter (11), Lenkung (14), Verkleidung/Sitz (16) = 300.
- **Stufe A (25 Teile namentlich auf der Tafel):** von „Rahmen, komplett lackiert“ (Rang 1) bis „Zahnrad 3./4. Gang auf Primärwelle“ (Rang 25). Vollständige Liste: [`plan.json`](plan.json).

## Was auf der Tafel fehlt

- Die **Namen der Ränge 26–300** stehen nicht auf der Tafel.
- Für die restlichen 100 Katalogteile verweist die Tafel auf `teile-400/galerie/index.html`; dieser Ordner ist im Arbeitsordner nicht vorhanden.
- Die **9 OEM-Zeichnungen**, der Katalog und die Fotos sind nur als kleine Vorschaubilder zu sehen und im Export nicht lesbar.
- **OEM-Nummern** der Stufe-A-Tabelle sind im Export zu unscharf, um sie sicher zu übernehmen. Sie sind in `plan.json` bewusst leer gelassen.

## Exporte

| Datei | Inhalt |
|---|---|
| `plan-9600.png` | Tafel als PNG, 9600 × 5400 (Text am besten lesbar) |
| `plan.png`, `plan.pdf` | Tafel als PNG 1920 × 1080 und PDF |
| `crop-table.png` | Ausschnitt der Stufe-A-Tabelle für die Ablesung |
| `board-300-uebersicht.png`, `board-uebersicht.png` | Übersichtstafeln `DAHfJYCKYs0` (300 Teile) und `DAHfJQLinA4` (400 Katalogteile; nennt nur die 25 Stufe-A-Teile) |
| `board-3d.png` | leere Tafel `DAHfJFXBew8` |
| `board-x6ckzm-9600.png`, `board-xbew8-9600.png` | Exporte der beiden leeren Tafeln `DAHfJX6ckZM` und `DAHfJFXBew8` (9600 × 5400, weiß) |

**Nächster Schritt:** Die fehlenden Daten (Teileliste 26–300, `teile-400/galerie/index.html`, Zeichnungen/Katalog) liefern. Die 25 Teile der Stufe A sind in Runde 1 als GLB-Modelle umgesetzt: [`../3d-modelle/teile-300/`](../3d-modelle/teile-300/README.md).
