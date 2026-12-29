# AGENTS.md

## Motorrad-Recherchearchive

Alle Motorrad-Recherchearchive (Bilder, technische Daten, Quellen, 3D-Hinweise) liegen gebündelt unter [`Motorradteile/`](Motorradteile/README.md).

- Einstieg: [`Motorradteile/README.md`](Motorradteile/README.md) – Übersicht, Aufbau und Pflege.
- Maschinenlesbare Leitfassung je Archiv: `Motorradteile/<archiv>/manifest.json`.
- Archive: `Motorradteile/suzuki-250/`, `Motorradteile/rieju-mrt-50/`, `Motorradteile/yamaha-125/`.
- Frühere Pfade unter `research/` wurden auf `Motorradteile/` umgestellt; `research/` existiert nicht mehr.

## 3D-Auftrag (ca. 300 Teile)

- Regelwerk für den Ablauf: [`Motorradteile/3d-modelle/ARBEITSPROTOKOLL.md`](Motorradteile/3d-modelle/ARBEITSPROTOKOLL.md).
- Fortschritt: [`Motorradteile/3d-modelle/fortschritt.json`](Motorradteile/3d-modelle/fortschritt.json), pflegen mit `node scripts/3d-kit/workflow.mjs …`.
- Kurzregel: 3 Blöcke am Stück bauen, jeden Block selbst prüfen (ohne Rückfrage), nach 3 Blöcken alles zusammen prüfen, berichten und auf „weiter“ warten. Nach „weiter“ zuerst alles aus der nächsten Ansicht prüfen (`ansicht-done`; `seite` → `hinten` → `vorne` → `schraeg` → `oben`), dann die nächsten 3 Blöcke. Wiederholen, bis alles fertig ist.
- Generator der bisherigen 42 GLB-Modelle: `node scripts/build-3d-kit.mjs` (siehe [`Motorradteile/3d-modelle/README.md`](Motorradteile/3d-modelle/README.md)).
