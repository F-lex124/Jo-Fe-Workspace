# JO-FE Motorradwerk – Phase 1

Fundament einer modernen Motorrad-Konfigurationsplattform: Katalog, Motorrad-Detailseiten, 3D-Konfigurator mit detaillierten Modellen aller 14 Katalogmotorräder und Testträger, Teilebibliothek, Kompatibilitätssystem, Dekore, Upload-Assistent für eigene Motorräder, Konto- und Projektbereich, KI-Schnittstelle, Administrationsbereich und vorbereiteter Eröffnungsfilm.

Alle fachlichen Daten kommen aus einer zentralen SQLite-Datenbank. Es werden keine Leistungsdaten, Preise, Kompatibilitäten oder KI-Ergebnisse erfunden: Unbekanntes bleibt sichtbar „unbekannt“, fehlende Anbieter werden als nicht verbunden gemeldet.

## Schnellstart

Voraussetzung: Node.js ≥ 22.5 (getestet mit Node 24, nutzt das eingebaute Modul `node:sqlite`).

```bash
npm install
npm run dev        # Vite + Express auf http://localhost:3000
# oder Produktion:
npm run build
npm start          # Express liefert dist/ auf Port 3000 (0.0.0.0)
```

Beim ersten Start werden `data/app.db` und die Upload-Ordner angelegt und mit Seed-Daten befüllt (Katalog, Testteile, Demo-Kompatibilitätsregeln, Dekore, 3D-Asset-Eintrag, Demo-Konten).

### Demo-Zugänge

| Rolle | E-Mail | Passwort |
|---|---|---|
| Administrator | `admin@jofe.demo` | `Admin!2026` |
| Nutzer | `demo@jofe.demo` | `Demo!2026` |

Im Demo-Modus (`JOFE_DEMO_MODE` nicht auf `false`) liefert „Passwort vergessen“ den Einmal-Reset-Link direkt in der Antwort, weil kein E-Mail-Versand angebunden ist. Mit `JOFE_DEMO_MODE=false` wird kein Versand vorgetäuscht: Die Antwort meldet ehrlich, dass kein E-Mail-Versand eingerichtet ist und kein Link erzeugt wurde.

### Skripte

| Befehl | Zweck |
|---|---|
| `npm run dev` | Entwicklungsserver (Express mit Vite-Middleware, Hot Reload) |
| `npm run build` | Typecheck (`tsc --noEmit`) + Produktions-Build nach `dist/` |
| `npm start` | Produktionsserver mit `dist/` und API |
| `npm run typecheck` | Nur TypeScript-Prüfung |
| `npm run test:api` | API-Prüflauf gegen laufenden Server (`API_BASE_URL`, Standard `http://127.0.0.1:3000`) |

## Umgebungsvariablen

| Variable | Bedeutung |
|---|---|
| `PORT` | Server-Port (Standard `3000`) |
| `JOFE_DATA_DIR` | Datenordner für DB und Uploads (Standard `./data`) |
| `JOFE_DB_PATH` | Abweichender Pfad zur SQLite-Datei |
| `JOFE_COOKIE_SECURE` | `true` setzt das Session-Cookie nur über HTTPS (Produktion hinter TLS) |
| `JOFE_DEMO_MODE` | `false` deaktiviert den Demo-Reset-Link; „Passwort vergessen“ meldet dann ehrlich, dass kein E-Mail-Versand eingerichtet ist |
| `AI_API_URL` | Basis-URL eines OpenAI-kompatiblen Endpunkts (ergänzt `/chat/completions`) |
| `AI_API_KEY`, `AI_MODEL`, `AI_PROVIDER_LABEL` | Zugang, Modellname und Anzeigelabel des KI-Anbieters |
| `RECONSTRUCTION_API_URL`, `RECONSTRUCTION_API_KEY`, `RECONSTRUCTION_PROVIDER_LABEL` | Optionaler Webhook-Anbieter für 3D-Rekonstruktion |

Ohne `AI_API_URL` + `AI_API_KEY` + `AI_MODEL` antwortet `/api/ai/chat` mit `503 AI_NOT_CONFIGURED`; ohne Rekonstruktionsanbieter antwortet `/api/projects/:id/reconstruction` mit `503 RECONSTRUCTION_NOT_CONFIGURED`. In beiden Fällen wird nichts an Dritte gesendet und kein Ergebnis vorgetäuscht.

## Architektur

```
server/
  index.ts        Express-API, Auth, Uploads, Admin-Routen, statische Auslieferung
  db.ts           node:sqlite, Schema, Migrationen/Indizes, Upload-Pfade
  seed.ts         Idempotenter Seed: Klassen, Hersteller, 14 Katalogmodelle, Testträger,
                  28 Testteile, Kompatibilitätsregeln, 8 Dekore, Demo-Konten
  domain.ts       Kompatibilitätslogik, Sitzplandaten, Snapshots, Projekt-Covern, Mapper
  security.ts     scrypt-Passwort-Hashing, Tokens, Validierung, Slugs
  ai.ts           Modulare KI- und Rekonstruktionsadapter mit Sicherheits-Systemprompt
shared/types.ts   Gemeinsame Datenverträge, Slots, Perspektiven, Limits, Formatter
src/
  pages/          Startseite, Katalog/Klassen, Detail, Konfigurator, Teile, Projekte,
                  Assistent, Konto, Auth, Admin, 404
  components/     Header/Footer, BikeArt/BikeCard/BikePhoto3D, 3D-Viewer, GLB-Viewer, OpeningStage/Film,
                  Modal, Badges, ProtectedRoute, Reveal
  three/          Prozedurale 3D-Modelle: bikes/ (14 Katalog-Kits + gemeinsame Basis), KitModel,
                  BikeScene, Kamera-Presets, Visuals; MotorcycleModel = Testträger-Fallback
  context/        Auth- und Toast-Kontext
  styles/         base.css (Tokens), home.css, pages.css, configurator.css, theme.css (Designsystem „Nordlicht“)
  lib/api.ts      Fetch-Wrapper mit Cookie-Auth, Fehlernormalisierung, Abort-Support
scripts/api-check.ts  Automatisierter API-Prüflauf (208 Prüfungen)
data/             SQLite-DB (app.db), Uploads (uploads/projects, uploads/models), Logs
```

### 3D-Modelle der Katalogmotorräder

Alle 14 Katalogmotorräder besitzen ein eigenes prozedurales Three.js-Modell in `src/three/bikes/` (Maßstab 1:1 in Metern, +X vorn, +Y hoch, Boden y = 0):

| Familie | Datei | Modelle (Slug) |
|---|---|---|
| Rieju | `riejuMrt.tsx` | `rieju-mrt-50-sm-trophy-mirage`, `rieju-mrt-50-sm-trophy`, `rieju-mrt-50-sm-pro`, `rieju-mrt-50-sm-low`, `rieju-mrt-50-sm-matt-grey` |
| Yamaha | `yamahaR125.tsx` | `yamaha-r125` |
| Yamaha | `yamahaRoadsters.tsx` | `yamaha-mt-125`, `yamaha-xsr125` |
| Yamaha | `yamahaOffroad.tsx` | `yamaha-wr125r`, `yamaha-yz125` |
| Suzuki | `suzukiGixxer.tsx` | `suzuki-gixxer-250`, `suzuki-gixxer-sf-250` |
| Suzuki | `suzukiGsx250r.tsx` | `suzuki-gsx250r` |
| Suzuki | `suzukiVstrom.tsx` | `suzuki-v-strom-250sx` |

- Detailumfang je Modell: Motor mit Kühlrippen und Gehäuseschrauben, Kühler mit Netz und Schläuchen, Bremsleitungen, Bowdenzüge, Kabelbaum, Instrumente, Schalter, Hebel, Federbein-Umlenkung, Kettenführung/-schutz, Rad- und Rahmenschrauben, Embleme, Dekore und Schrauben an Verkleidung und Anbauteilen. Große Werksgrafiken (Schriftzüge, Streifen, Farbfelder auf Tank, Shrouds und Verkleidungen) werden als Canvas-Textur-Decals über `src/three/bikes/graphics.tsx` (`GraphicDecal`, `drawSkewText`, `useCanvasTexture`) aufgebracht.
- Registry: `src/three/bikes/index.ts` (`MODEL_KITS`, `hasModelKit`, `modelRenderPath`). Die Rieju-Kits reagieren auf die globalen Bauteil-Visuals des Konfigurators (`stock`/`alt`/`removed`, Auspuff, Antrieb); Lackierung und Dekore kommen aus der Livery des Motorrads.
- Viewer: `KitModel` + `BikeScene` mit eigenen Real-Kameras (`camera.ts`, Modus `real`), Detailansichten und Teil-Fokus. `MotorcycleModel` bleibt als Testträger-Fallback für Modelle ohne Kit.
- Einbindung: Katalogkarten, Hero, die Konfigurator-Vorschau der Startseite, die Detailseite und der Konfigurator zeigen die freigestellten Studiofotos aus den Referenzarchiven (`public/models/photos/<slug>.webp`, transparenter Hintergrund, Bodenschatten, weiße Füllflächen und Radzwischenräume entfernt; erzeugt mit `scripts/cutout_photos.py`) als schwebende 3D-Objekte mit perspektivischer Zeiger-Neigung und Schatten (`src/components/BikePhoto3D.tsx`). Detailseite und Konfigurator starten mit dem „3D-Foto“ und lassen sich per Umschalter auf das interaktive „3D-Modell“ stellen (prozedurale Näherung; im Konfigurator mit Bauteil-Picking, Dekoren und Kameraperspektiven; Rieju mit Demo-Regeln, übrige Modelle „Nur Ansicht“). Sobald im Konfigurator ein Dekor oder Bauteil geändert wird, wechselt die Vorschau automatisch auf das 3D-Modell, damit die Änderung sichtbar ist. Die gerenderten Studioaufnahmen der 3D-Modelle (`public/models/renders/<slug>.jpg`, 1280×800) bleiben für die 3D-Bühne und als Rendering-Referenz erhalten.
- Referenzarchive: `Motorradteile/` (aus dem GitHub-Repo, Stand `main`; 14 Modelle, 364 Referenzfotos, Dossiers und Manifeste). Alle Kits wurden anhand dieser Vorlagen in mehreren Runden neu aufgebaut (Maße, Silhouette, Verkleidungen, Farben, Details); zuletzt wurden alle 14 Modelle in einer weiteren Runde anhand der Fotos nachgeschärft (Rieju: schmale Maske, langer Kotflügel, schlanker Auspuff, Heck; R125: größere Seitenverkleidung, kürzere Nase, dickeres Heck; MT-125: größerer Tank und Shroud, Rahmenabdeckung, kürzerer Auspuff; XSR125: kleineres Seitenteil; YZ125: dünne Startnummerntafel, Heckplatten, höhere Gabel, Auspuff; WR125R: schmale Maske, Shrouds, kompakterer Motor; Gixxer 250/SF 250: höherer Tank, kürzeres Heck, kleinere Grafiken; GSX250R: langes Heck, Windschild, größerer Auspuff; V-Strom 250 SX: flacherer Tank, höheres Heck, Windschild, Gepäckträger). In der abschließenden Politurrunde wurden die letzten sichtbaren Abweichungen gezielt nachgebessert (R125: durchgehender Übergang Tank/Seitenverkleidung, volleres Heck, spitzere Nase; MT-125: runder Auspuff mit Hitzeschild, eckigere Maske mit LED-Pods, Shroud-Grafik; Gixxer SF 250: Livery, Heckflanke und Verkleidungsschnitt nach Fotomessung; V-Strom 250 SX: höherer Tank, kräftigerer Schnabel, höheres Windschild, Gepäckträger; WR125R: dunklere Motorgehäuse, tiefersitzender Auspuff, größere Maske, Heck). Die Fotos dienen als Modellierungsreferenz und werden nach Klärung der Bildrechte als freigestellte WebP-Cutouts veröffentlicht.
- Renderings neu erzeugen: `/modell-buehne/:slug` öffnen, nach dem Laden des Canvas einen Screenshot (1280×800, JPEG) als `public/models/renders/<slug>.jpg` speichern und `npm run build` ausführen (kopiert `public/` nach `dist/`). Die Bühne rendert mit 2-facher Supersampling-Auflösung und einer 3/4-Home-Kamera mit Tele-Brennweite (9° statt 30°, `REAL_PRESETS.home`/`getCameraFov`), damit die Modelle formatfüllend erscheinen und das Vorderrad nur wenig größer wirkt als das Hinterrad (wie auf den Fotos). Andere Kameraperspektiven und Detailansichten bleiben bei 30°. Vertrag, Aufbau und Bildnachweise: `docs/3d-modelle.md`, frühere Recherche: `docs/motorradteile/`. Die Bildrechte an den Originalfotos sind nach Angabe des Betreibers geklärt.

### Datenmodell (SQLite)

- `users`, `sessions`, `password_resets` – Konten, gehashte Session-Tokens (30 Tage), Einmal-Reset-Tokens (15 Minuten).
- `categories`, `manufacturers` – Hubraumklassen und Hersteller.
- `motorcycles` – Zentraler Motorraddatensatz inkl. optionaler Spezifikationen mit Datenqualität (`unknown` / `manufacturer` / `measured` / `estimated`) und Quelle, Datenstatus, Sichtbarkeit (`published` / `draft`), `featured`, `is_demo`.
- `parts` – Teilebibliothek mit Kategorie (Slot), 3D-Darstellungsschlüssel (`visual_key`), Hersteller, Beschreibung, optionalem Preis, Datenquelle, Prüfstatus, `is_original`, `active`.
- `compatibility_rules` – Regel je Motorrad + Teil mit Status `compatible` / `demo` / `incompatible` / `unknown`, Notiz und Quelle. Fehlt eine Regel, ist die Kombination „unbekannt“ und nicht einbaubar.
- `decors` – Modellspezifische Dekore mit drei Hex-Farben, Muster (`solid` / `diagonal` / `split` / `stripes`), Status und Quelle.
- `configurations` – Gespeicherte Konfigurationen je Nutzer mit Bauteilkarte, Dekor und serverseitig erzeugtem Snapshot (Änderungen, technische Vergleichszeilen, Datenhinweis).
- `projects`, `project_images` – Eigene Motorräder mit Fahrzeugdaten, Prüfstatus, Notiz und Fotos je Perspektive (Dateien privat auf Platte, Abruf nur für Eigentümer/Admin).
- `assets3d` – 3D-Asset-Registry; aktuell der prozedurale Testträger `test_carrier`. Eigene GLB-Modelle liegen an Projekten.

## Funktionsumfang

**Vollständig umgesetzt**

- Designsystem „Nordlicht Hell“ (`src/styles/theme.css`): helle Palette im bisherigen Blau-/Petrol-Spektrum (Stahlblau `#24394a`, Tiefes Stahlblau `#2b4558`, Werftblau `#335267`, Stahl `#8fb0c2`, Pastell-Azur `#b9e3f0`, Eisweiß `#e8f6fb`, Frostweiß `#f8fbfd`), Archivo/Manrope/JetBrains Mono, helle Glasflächen mit runden Kanten, leuchtende Azur-Akzente, helle CTA-Bühne, Responsive-Layout für Desktop, Laptop, Tablet und Smartphone.
- Startseite mit Hero, Klassen, Modellauswahl, Konfigurator-Vorschau, Ablauf, Funktionen, Projektbereich, CTA und Eröffnungsbereich (Storyboard-Platzhalter, kein vorgetäuschter Film).
- Katalog (`/motorraeder`) und Klassenübersichten (`/klassen/:slug`) mit funktionierenden Filtern (Suche, Hersteller, Hubraum, Baujahr, Typ), Sortierung, URL-Sync und ehrlichen Leerzuständen (z. B. 300 cm³).
- Detailseiten mit Grunddaten, technischen Zeilen inkl. Datenqualität, Kompatibilitätsübersicht, einbaubaren Teilen, Dekoren und Konfigurator-Start.
- 3D-Konfigurator auf Basis von Three.js / React Three Fiber: OrbitControls (Maus/Touch), Presets (3D-Ansicht, Vorn, Hinten, Links, Rechts, Oben, Bauteil), anklickbare Bauteile mit Hervorhebung, Kategorie-Sprung, Teiledetails, Einbauen/Entfernen/Original, Undo (30 Schritte), Zurücksetzen, Dekor-Auswahl mit Live-Vorschau, Herstellerfilter, „nur kompatibel“, Vergleichstabelle, Speichern als neue/aktualisierte Variante, Laden per `?konfiguration=`, Entwurf-Wiederherstellung nach Login.
- Modularer Testträger mit 13 Bauteilplätzen (12 im 3D sichtbar, „Motor“ nur Bibliothek), 28 Testteilen und 8 Demo-Dekoren.
- Kompatibilität serverseitig bei jeder Speicherung geprüft; nicht einbaubare Teile werden abgelehnt, Modelle ohne Regeln liefern `422 NO_COMPATIBILITY_DATA`.
- Account-System: Registrierung, Login, Logout, Profil, Passwortwechsel, Passwort-Reset per Einmal-Token, Session-Cookie (`HttpOnly`, `SameSite=Lax`), Login-Rate-Limit, serverseitige Rechteprüfung (`401`/`403`), Eigentümerprüfung auf Konfigurationen, Projekten, Bildern und Modellen.
- Konto-Bereich mit Übersicht, Konfigurationen (öffnen, löschen), eigenen Motorrädern, Profil/Passwort und Kontolöschung.
- Upload-Assistent in 4 Schritten: Fahrzeugdaten, 7 Pflichtperspektiven + bis zu 5 Detailfotos (max. 12 Bilder, 8 MB pro Bild, JPG/PNG/WebP per Magic Bytes), Fortschritt/Abdeckung, GLB-Status, Zusammenfassung, Speichern als Entwurf; Bearbeiten mit gezieltem Ersetzen/Entfernen von Fotos.
- Projektdetail: Prüfstatus, Abdeckungsliste, Galerie, Einreichen zur Prüfung (mind. 4 Pflichtperspektiven), GLB-Upload (max. 30 MB, Magic `glTF`) mit 3D-Vorschau und ehrlicher Fehlermeldung bei ungültigen Dateien, Rekonstruktionsschnittstelle, Löschen.
- KI-Assistent: Chat-Oberfläche, ehrliche Statusmeldung bei fehlender Konfiguration, Hinweise zu Unsicherheit/Quellen, Beispielfragen, persistenter Verlauf im Browser.
- Adminbereich mit 8 Bereichen: Übersicht, Motorräder, Teile, Kompatibilität, Dekore, Klassen & Hersteller, Projekte & Prüfung, 3D-Assets. Vollständiges Anlegen/Bearbeiten/Löschen inkl. Quellenpflicht für bestätigte Kompatibilitäten und verifizierte Teile, Prüfentscheidungen mit Begründungspflicht bei Ablehnung, Löschschutz für Originalteile, benutzte Klassen/Hersteller und Motorräder mit Konfigurationen.
- Eröffnungsfilm vorbereitet: 15-Kapitel-Storyboard als Platzhalter, `animationAssets`-Manifest, austauschbare Hintergrund-/Video-Assets.

**Bewusst nur vorbereitet**

- Konfigurator und Umbauvarianten für hochgeladene eigene Motorräder: Projekte speichern Fahrzeugdaten, Fotos, GLB und Prüfstatus, sind aber noch nicht mit dem 3D-Konfigurator bzw. `configurations` verknüpft.
- Dekor-Bildvorlagen: Dekore bestehen derzeit aus drei Farben und einem Muster; ein Upload eigener Dekorbilder ist noch nicht angebunden.
- KI-Antworten und 3D-Rekonstruktion ohne konfigurierten Anbieter.
- E-Mail-Versand (Reset-Link im Demo-Modus direkt; ohne Demo-Modus meldet die Instanz ehrlich, dass kein Versand existiert).
- Die filmische Eröffnungsanimation selbst (Kapitel, Assets und Player-Struktur stehen).

## Erweiterung

### Neue Motorräder

Im Adminbereich → **Motorräder** → „Motorrad hinzufügen“. Pflicht sind Name, Hersteller, Modell und Fahrzeugtyp; Klasse, Baujahre, Beschreibung, Bild-URL und 3D-Schlüssel sind optional. Technische Werte (kW, Nm, kg, km/h) dürfen nur mit Quelle und Datenqualität gespeichert werden. Entwürfe (`draft`) sind öffentlich unsichtbar. Für neue Modelle ohne Kompatibilitätsregeln bleibt der Konfigurator auf Vorschau beschränkt.

Alternativ per API: `POST /api/admin/motorcycles`. Hersteller und Klassen werden unter **Klassen & Hersteller** gepflegt. Ein Motorrad gilt erst als konfigurierbar (`compatibilityReady`), wenn für alle aktiven Originalteile einbaubare Regeln hinterlegt sind.

### Neue Teile

Adminbereich → **Teile** → „Teil hinzufügen“: Name, Hersteller, Kategorie (Slot), 3D-Darstellungsschlüssel (muss zur Kategorie passen), Beschreibung, technische Notiz, optionaler Preis, Quelle, Prüfstatus, aktiv/inaktiv und „Originalbauteil“.

Originalteile sind je Bauteilplatz global definiert und entsprechend geschützt: Ein Teil kann erst zum Original gesetzt werden, wenn es für jedes Motorrad mit Kompatibilitätsdaten eine einbaubare Regel besitzt (also zuerst als Alternativteil anlegen, Regeln pflegen, dann auf „Original“ setzen). Ein neues Original löst das bisherige Original derselben Kategorie ab. Aktive Originalteile können nicht deaktiviert, umgehängt, zurückgestuft oder gelöscht werden; auch ihre Kompatibilitätsregeln lassen sich nicht auf „inkompatibel“ setzen, verschieben oder löschen. Andere Teile in gespeicherten Konfigurationen können ebenfalls nicht gelöscht werden (stattdessen deaktivieren). Neue 3D-Darstellungen werden in `src/three/originalVisuals.ts` / `MotorcycleModel.tsx` über `KNOWN_VISUAL_KEYS` ergänzt.

### Kompatibilitäten

Adminbereich → **Kompatibilität**: Motorrad + Teil + Status (`demo`, `incompatible`, `compatible`) + Notiz + Quelle. `compatible` erfordert zwingend eine Quelle. Doppelte Kombinationen werden aktualisiert statt neu angelegt. Fehlende Regeln bedeuten „unbekannt“ und verhindern Einbau und Speichern. Die Prüfung findet immer serverseitig in `validateConfigPayload()` statt.

### Dekore

Adminbereich → **Dekore** mit drei Hex-Farben und Muster; Zuordnung zu genau einem Motorrad. Die Vorschau im Testträger nutzt die Farben als Material/Dekorflächen. Für später vorgesehene Dekor-Bilddateien ist die Struktur (Modellzuordnung, Status, Quelle) vorbereitet; ein Bild-Upload für Dekore existiert noch nicht.

### Eigene Motorradbilder

`/projekte/neu` (angemeldet): Schritt 1 Fahrzeugdaten, Schritt 2 Fotos je Perspektive (`perspective_front`, `perspective_rear`, `perspective_left`, `perspective_right`, `perspective_front_three_quarter`, `perspective_rear_three_quarter`, `perspective_detail`) und Extras (`extra_1` …). Die Dateien werden per Multipart an `POST /api/projects` bzw. `PUT /api/projects/:id` gesendet, serverseitig über Magic Bytes geprüft und privat unter `data/uploads/projects` gespeichert.

### 3D-Modelle (GLB)

Im Projektdetail eines eigenen Motorrads kann eine `.glb`-Datei (max. 30 MB) hochgeladen werden (`POST /api/projects/:id/model`). Sie wird über `/api/projects/:id/model` privat ausgeliefert und mit `GlbViewer` (Three.js, `Bounds`/`Center`, Fehlergrenze) angezeigt. Katalogweite GLB-Assets sind noch nicht angebunden; der Testträger ist prozedural aufgebaut und modular in `src/three/`.

### KI und Rekonstruktion

`server/ai.ts` enthält den OpenAI-kompatiblen Chat-Adapter mit festem Sicherheits-Systemprompt (keine erfundenen Daten, keine sicherheitskritischen Anleitungen, Verweis auf Fachwerkstatt/Herstellerunterlagen) und den generischen Rekonstruktions-Webhook. Anbieter werden ausschließlich über Umgebungsvariablen gebunden; die Oberfläche zeigt den Status aus `/api/capabilities`.

## Tests

`npm run test:api` prüft gegen einen laufenden Server u. a.:

- Katalog, Filter, Klassen, Teileliste, Rieju-Detail mit ehrlichen unbekannten Leistungswerten
- Registrierung, Login/Logout, Profil, Passwortwechsel, Reset mit Einmal-Token, Rate-Limit-Grundlagen
- Zugriffsschutz (401/403, Cross-User-Zugriffe → 404)
- Konfigurations-CRUD, Bauteiltausch, Ausbau, Undo-fähige Snapshots, Ablehnung inkompatibler/falscher Teile, Dekor-Prüfung, `NO_COMPATIBILITY_DATA`
- Projekt-Upload mit Magic-Byte-Prüfung, Coverage, Einreichen, Bearbeiten/Ersetzen/Entfernen, GLB-Upload und -Entfernen (setzt Prüfstatus auf Entwurf zurück), Rekonstruktions-503, Admin-Prüfentscheidungen
- Admin-CRUD für Klassen, Hersteller, Motorräder, Teile, Kompatibilität, Dekore inkl. Quellenpflicht und Löschschutz
- Originalteil-Semantik: kein direktes Anlegen ohne Regeln, kein Hochstufen ohne einbaubare Regeln für alle relevanten Motorräder, Speichern von Konfigurationen für Testträger und Rieju nach neuem Original, Schutz von Regeln aktiver Originalteile
- Fehlerhaft kodiertes Session-Cookie führt zu keiner 500-Antwort
- KI-503 ohne Konfiguration

Der Lauf legt temporäre Prüfdaten an und löscht sie über die API wieder; temporäre Prüfkonten (`pruef-*@jofe.test`) bleiben ohne Lösch-Endpunkt bestehen.

## Bekannte Einschränkungen

- Kein E-Mail-Versand; im Demo-Modus wird der Reset-Link direkt ausgegeben, sonst meldet die API ehrlich, dass kein Versand eingerichtet ist.
- Die 14 Katalog-3D-Modelle sind prozedurale, an den Referenzarchiven (`Motorradteile/`) ausgerichtete Nachbauten (kein CAD- oder Herstellerdaten-Upload, keine fotogleiche 1:1-Replik). Katalogkarten, Hero und Detailansicht zeigen dagegen die Originalfotos aus den Archiven (Rechte nach Angabe des Betreibers geklärt). Kompatibilitätsregeln und damit Teileaustausch gibt es weiterhin nur für den Testträger und die Rieju-Demo, die übrigen Modelle sind im Konfigurator reine Ansicht.
- Eigene hochgeladene Motorräder können noch nicht im 3D-Konfigurator geöffnet oder als Konfigurationsvarianten gespeichert werden; dafür fehlt eine Verknüpfung zwischen Projekten, 3D-Asset und Konfigurationsmodell.
- Kein Zahlungs-/Checkout-Modul, keine Preisberechnung (Preise werden nur angezeigt, falls gepflegt).
- Keine echte KI- oder Rekonstruktionsantwort ohne konfigurierten Anbieter; der Rekonstruktions-Webhook liefert nur einen Job-Status, keine fertige Modellintegration.
- Der Eröffnungsfilm ist ein Storyboard-Platzhalter; im Hero zeigt Kapitel 01 ein Herstellerfoto, die übrigen Kapitel bleiben Platzhalter, bis Assets über das Manifest eingesetzt werden.
- SQLite ist für eine Einzelinstanz ausgelegt; für Mehrbenutzer-Produktion empfiehlt sich ein Wechsel auf PostgreSQL mit den vorhandenen Schnittstellen.
- Sicherheitsrelevante Teile (Bremsen, Fahrwerk, Antrieb) sind reine Demo-/Optikdaten ohne technische Freigabe.

## Recherche-Archive

Alle Motorrad-Recherchearchive (Bilder, technische Daten, Quellen, 3D-Hinweise) liegen gebündelt unter [`Motorradteile/`](Motorradteile/README.md). Die `manifest.json`-Dateien sind die maschinenlesbare Leitfassung für andere Agents.
