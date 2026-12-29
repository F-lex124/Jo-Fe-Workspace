# Arbeitsprotokoll 3D-Auftrag (ca. 300 Teile)

Verbindliche Regel für jeden Chat-Abschnitt, in dem 3D-Teile nach Nutzerdaten gebaut werden.
Der Fortschritt steht in [`fortschritt.json`](fortschritt.json) und wird mit
`scripts/3d-kit/workflow.mjs` gepflegt.

## Ablauf in Runden (immer wiederholen, bis alles fertig ist)

1. **Runde starten:** Zu Beginn jeder Nachricht `fortschritt.json` lesen und
   `node scripts/3d-kit/workflow.mjs status` ausführen.
2. **3 Blöcke am Stück bauen.** Pro Block 10 bis 20 Teile (oder nach Nutzerliste).
   Zwischen den Blöcken wird **nicht** gefragt.
3. **Jeden Block sofort selbst prüfen** (Geometrie, Maße, Quelle, Ansichten).
   Dafür ist **keine** Zustimmung des Nutzers nötig. Block danach mit
   `workflow.mjs block-done` speichern.
4. **Nach 3 Blöcken: Gesamtprüfung aller drei Blöcke zusammen** aus der aktuellen
   Ansicht (`naechsteAnsicht` in `fortschritt.json`). Ergebnis mit
   `workflow.mjs runde-done` speichern.
5. **Kurzer Bericht an den Nutzer** und auf „weiter“ warten. Ohne „weiter“ wird
   nicht weitergebaut.
6. **Nach „weiter“:** Neue Runde. Zuerst alle bisher fertigen Teile aus der
   **neuen Ansicht** prüfen und mit `workflow.mjs ansicht-done` speichern.
   Erst danach den ersten Block der Runde bauen. Die Ansichten wechseln in dieser
   Reihenfolge: `seite` → `hinten` → `vorne` → `schraeg` → `oben` → `seite` …
7. **Weiter bei Schritt 2**, bis alle Teile fertig sind. Dann `workflow.mjs fertig`
   und Abschlussbericht.

Beispiel: Runde 1 (Blöcke 1–3) → Gesamtprüfung „seite“ → Bericht → „weiter“ →
Ansichtsprüfung „hinten“ (alle fertigen Teile) → Blöcke 4–6 → Gesamtprüfung „hinten“ →
Bericht → „weiter“ → Ansichtsprüfung „vorne“ → Blöcke 7–9 → Gesamtprüfung „vorne“ → …

## Prüfungen

- **Blockprüfung (ohne Nutzer):** Datei lädt fehlerfrei, Maße stimmen mit der Quelle,
  richtiges Teil/Modell, keine sichtbaren Fehler, Quelle notiert. Gefundene Fehler
  werden mit `--offen "Beschreibung"` am Block vermerkt.
- **Ansichtsprüfung (nach „weiter“):** alle bisher fertigen Teile aus der neuen
  Ansicht prüfen, auch wenn sie schon geprüft wurden. Fehler, die nur aus dieser
  Ansicht sichtbar sind, sofort melden und korrigieren.
- **Gesamtprüfung (nach 3 Blöcken):** alle Blöcke der Runde zusammen, gleiche Ansicht
  für alle Teile, Vergleich mit den Referenzbildern, Liste der Abweichungen.
  Offene Fehler verhindern den Rundenabschluss, außer sie sind dem Nutzer gemeldet
  (`--offen-gemeldet`).

## Fehlermeldung an den Nutzer

- Fehler sofort melden, mit Teilname, Beschreibung, Quelle und eigener Vermutung.
- Fehler am 3D-Modell zusätzlich auf einem Bild zeigen und die Stelle rot markieren.
- Lösung vorschlagen, wenn bekannt. Sonst den Nutzer fragen. Nichts erfinden.
- Kleine Fehler am Ende des Blocks sammeln, große Fehler sofort melden.

## Befehle (`scripts/3d-kit/workflow.mjs`)

| Befehl | Zweck |
|---|---|
| `node scripts/3d-kit/workflow.mjs status` | aktuellen Stand zeigen |
| `node scripts/3d-kit/workflow.mjs start "<Auftrag>" --teile 300` | Auftrag starten (nur einmal; `--force` überschreibt Fortschritt) |
| `node scripts/3d-kit/workflow.mjs ansicht-done --notiz "..."` | nach „weiter“: alle fertigen Teile aus der neuen Ansicht geprüft |
| `node scripts/3d-kit/workflow.mjs block-done <Nr> <teil1,teil2,...> --notiz "..." [--offen "..."]` | Block abschließen (selbst geprüft) |
| `node scripts/3d-kit/workflow.mjs runde-done --notiz "..." [--offen-gemeldet]` | Gesamtprüfung nach 3 Blöcken abschließen |
| `node scripts/3d-kit/workflow.mjs weiter --notiz "..."` | nach „weiter“ des Nutzers: neue Runde, neue Ansicht |
| `node scripts/3d-kit/workflow.mjs fertig` | Abschluss, wenn alle Teile erfasst und geprüft sind |

Der Status steht auf `wartet_auf_daten`, solange die Teileliste und Daten des Nutzers fehlen.
**Wichtig:** Der Ablauf läuft nur, wenn der Nutzer eine Nachricht schreibt. Es gibt keinen
Automatismus im Hintergrund.
