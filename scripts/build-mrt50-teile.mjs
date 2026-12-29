// Builds the 25 Stufe-A parts of the Rieju MRT 50 SM (Canva board "Motorräder und deren Teile in 3D – 300 Teile")
// as 1:1-scale GLB files under Motorradteile/3d-modelle/teile-300/.
// Run: node scripts/build-mrt50-teile.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { recenter } from './3d-kit/geometry.mjs';
import {
  buildRahmen, buildHeckrahmen, buildSchwinge, buildSchwingenschoner, buildKurbelgehaeuse, buildKurbelwelle,
  buildPleuel, buildZylinderKolbenSet, buildKolben, buildZylinderkopf, buildKolbenringSet, buildKupplungsdruckplatte,
} from './3d-kit/mrt50-teile-a.mjs';
import {
  buildKupplungskorb, buildKupplungskorbPrimaerrad, buildKupplungsscheibeStahl, buildKupplungsscheibeBelegt,
  buildKupplungsdruckstange, buildKupplungsnadel, buildSchaltmechanik, buildPrimaerwelle, buildSekundaerwelle,
  buildSchaltwelle, buildSchaltwalze, buildZahnrad2Gang, buildZahnrad34Gang,
} from './3d-kit/mrt50-teile-b.mjs';

// Minimal FileReader polyfill for GLTFExporter's binary path in Node.
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class FileReader {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buffer) => {
        this.result = buffer;
        if (this.onloadend) this.onloadend();
      });
    }
    readAsDataURL(blob) {
      blob.arrayBuffer().then((buffer) => {
        const type = blob.type || 'application/octet-stream';
        this.result = `data:${type};base64,${Buffer.from(buffer).toString('base64')}`;
        if (this.onloadend) this.onloadend();
      });
    }
  };
}

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'Motorradteile', '3d-modelle', 'teile-300');

// [min, max] in meters for the axis-aligned bounding box after recentering.
const PARTS = [
  {
    rang: 1, slug: 'rahmen-komplett', name: 'Rahmen, komplett lackiert', block: 1, build: buildRahmen,
    masse: 'Rahmengeometrie aus MRT-50-Proportionen (Radstand 1380 mm, Lenkkopfwinkel ca. 26°) angenähert. Keine Maße auf der Tafel.',
    merkmale: ['Rohrrahmen mit Steuerkopfrohr und Lagerschalen', 'Ober- und Unterzüge je Seite mit Streben', 'Schwingenaufnahme-Platten mit Bohrungen', 'Aufnahmen für Heckrahmen, Motor, Federbein, Fußrasten', 'Seitenständer- und Kettenrollenhalter links, Typenschild rechts'],
    schluessel: ['steuerkopfrohr', 'oberzug', 'unterzug', 'schwingenaufnahme', 'federbein-aufnahme'],
    pruefung: { x: [0.78, 1.05], y: [0.50, 0.72], z: [0.30, 0.45] },
  },
  {
    rang: 2, slug: 'heckrahmen', name: 'Heckrahmen MRT Euro 5, mit Nieten', block: 1, build: buildHeckrahmen,
    masse: 'Länge (ca. 760 mm), Breite und Höhe an den MRT-50-Heckrahmen angenähert.',
    merkmale: ['Verschraubter Rohr-Heckrahmen', 'Oberholme, Unterstreben, Querrohre', 'Gussplatten und Aufnahmeplatten mit sichtbaren Nieten (28 Stück)', 'Gummi-Sitzauflagen', 'Halter für Rücklicht/Kennzeichen'],
    schluessel: ['oberholm', 'unterstrebe', 'gussplatte', 'aufnahmeplatte', 'querrohr-hinten'],
    pruefung: { x: [0.72, 0.82], y: [0.24, 0.34], z: [0.17, 0.25] },
  },
  {
    rang: 3, slug: 'schwinge', name: 'Schwinge, komplett, schwarz (MRT 2018)', block: 1, build: buildSchwinge,
    masse: 'Länge (ca. 585 mm von der Achsaufnahme bis zur Achsmitte) und Querschnitte an der MRT-2018-Schwinge angenähert.',
    merkmale: ['Zwei geschwungene Schwingenarme (Hohlprofil)', 'Schwingenlagerrohr und Querbrücke', 'Achsblöcke mit Langloch und Kettenspannern', 'Federbein-/Umlenkungslaschen unten', 'Bolzen für Kettenführung und Kettenschutz, Bremsleitungsführungen'],
    schluessel: ['schwingenarm', 'lagerrohr', 'querbruecke', 'achsblock', 'umlenkung-lasche'],
    pruefung: { x: [0.56, 0.66], y: [0.10, 0.17], z: [0.28, 0.36] },
  },
  {
    rang: 4, slug: 'schwingenschoner', name: 'Schwingenschoner', block: 1, build: buildSchwingenschoner,
    masse: 'Kunststoff-Kettengleitschutz, ca. 165 × 44 × 34 mm, angenähert.',
    merkmale: ['U-förmiges Klemmprofil für den Schwingenarm', 'Querrippen und Schleißrippen', 'Zwei Senkbohrungen zur Befestigung', 'Einlaufzunge vorn'],
    schluessel: ['schoner-koerper', 'querrippe', 'befestigungsloch', 'einlaufzunge'],
    pruefung: { x: [0.15, 0.20], y: [0.03, 0.05], z: [0.038, 0.055] },
  },
  {
    rang: 5, slug: 'kurbelgehaeuse-paar', name: 'Kurbelgehäuse, Paar (AM6, Kickstarter)', block: 1, build: buildKurbelgehaeuse,
    masse: 'Bauform, Hohlräume und Bohrungen des AM6-Kurbelgehäuses angenähert; keine Maße auf der Tafel.',
    merkmale: ['Zwei Gehäusehälften, auseinandergezogen dargestellt', 'Kurbelraum, Getrieberaum und Ölpumpenraum', 'Lagersitze für Kurbelwelle, Getriebewellen, Schaltwalze', 'Zylinderauflage mit Stehbolzenlöchern und Passhülsen', 'Kickstarter-Sitz mit Simmerring (rechte Hälfte), Ölablass- und Öleinfüllschraube', 'Passstifte und Gehäusedichtung'],
    schluessel: ['gehaeusewand', 'zylinderauflage', 'kurbelwellen-lagersitz', 'getriebe-lagersitz', 'kickstarter-sitz', 'gehaeusedichtung'],
    pruefung: { x: [0.308, 0.328], y: [0.265, 0.285], z: [0.155, 0.172] },
  },
  {
    rang: 6, slug: 'kurbelwelle', name: 'Kurbelwelle, komplett', block: 1, build: buildKurbelwelle,
    masse: 'Hub 39 mm (Zapfenradius 19,5 mm) und Pleuellänge 80 mm als AM6-typische Werte angenommen. Primärrad Z = 20 aus der Tafelangabe „Z = 20/71“.',
    merkmale: ['Zwei unten abgeflachte Kurbelwangen mit Erleichterungsbohrungen (Pleuel sichtbar)', 'Kurbelzapfen Ø 16 mm mit Nadelrollenlager', 'Pleuel mit I-Schaft, Kleinauge Ø 16 mm und Bronzebuchse', 'Primärrad Z = 20 (Modul 1,5 mm, Außen-Ø 33 mm)', 'Hauptlager beidseitig (Kugellager sichtbar)', 'Kupplungsseite mit Scheibe und Mutter; Lichtmaschinenseite mit Kegel, Gewinde und Scheibenfeder-Nut'],
    schluessel: ['kurbelwange', 'kurbelzapfen', 'pleuel-schaft', 'primaerrad-20z', 'hauptlager-links', 'hauptlager-rechts'],
    pruefung: { x: [0.06, 0.09], y: [0.085, 0.11], z: [0.165, 0.19] },
  },
  {
    rang: 7, slug: 'pleuel', name: 'Pleuel, komplett (Durchmesser 16 mm)', block: 1, build: buildPleuel,
    masse: 'Kleines Auge Ø 16 mm (Tafelangabe „Durchmesser 16 mm“), Kurbelzapfen Ø 16 mm, Bohrung Ø 12 mm. Pleuellänge 80 mm und übrige Maße angenähert.',
    merkmale: ['Großauge mit Nadelkäfig (18 Rollen) für Ø 16 mm', 'I-Schaft mit Erleichterungstasche', 'Kleines Auge Ø 16 mm mit Bronzebuchse (Bohrung Ø 12 mm)', 'Ölbohrung im kleinen Auge'],
    schluessel: ['grossauge', 'kleinauge', 'nadelrolle', 'bronzebuchse', 'schaft-flansch'],
    pruefung: { x: [0.026, 0.036], y: [0.095, 0.115], z: [0.011, 0.018] },
  },
  {
    rang: 8, slug: 'zylinder-kolben-set', name: 'Zylinder/Kolben Ø 40,3 mm, grau (T1)', block: 1, build: buildZylinderKolbenSet,
    masse: 'Bohrung und Kolben Ø 40,3 mm (Tafel). Zylinderhöhe, Stehbolzenabstand (64 × 52 mm), Kanäle und Kolbenmaße angenähert.',
    merkmale: ['Wassergekühlter Zylinder, grau (T1), mit Wassermantel-Band', 'Bohrung Ø 40,3 mm mit Laufbuchsenrand', 'Auslassflansch mit Stehbolzen, Membran-Einlass mit 4 Schrauben', '4 Stehbolzen mit Muttern, Kernlochstopfen', 'Kolben (komplett) auseinandergezogen darunter'],
    schluessel: ['zylinderkoerper', 'wassermantel', 'auslassflansch', 'einlassflansch', 'stehbolzen', 'kolben'],
    pruefung: { x: [0.088, 0.104], y: [0.150, 0.185], z: [0.078, 0.094] },
  },
  {
    rang: 9, slug: 'kolben', name: 'Kolben, komplett, Ø 40,3 mm', block: 1, build: buildKolben,
    masse: 'Kolben-Ø 40,3 mm (Tafel). Kompressionshöhe 24 mm, Gesamthöhe 44 mm, Kolbenbolzen Ø 12 × 40 mm und Ringnuten angenähert.',
    merkmale: ['Kolbenboden mit zwei Ringnuten (1,2 mm)', 'Kolbenhemd mit Einlass- und Auslassfenster', 'Kolbenbolzen Ø 12 mm, hohl, mit zwei Sicherungsringen', 'Zwei montierte Kolbenringe (Stöße versetzt)', 'Bolzeneingeprägter Pfeil (Einbaurichtung)'],
    schluessel: ['kolbenkoerper', 'kolbenbolzen', 'kolbenring-oben', 'kolbenring-unten', 'kolbenbolzen-sicherungsring'],
    pruefung: { x: [0.0398, 0.0412], y: [0.042, 0.048], z: [0.0398, 0.0412] },
  },
  {
    rang: 10, slug: 'zylinderkopf', name: 'Zylinderkopf, komplett', block: 2, build: buildZylinderkopf,
    masse: 'Kopfmaße, Stehbolzenabstand (64 × 52 mm) und Zündkerze M14 angenähert; keine Maße auf der Tafel.',
    merkmale: ['Wassergekühlter Zylinderkopf mit Dichtfläche', 'Brennraum-Andeutung und Kupferdichtring', '4 Stehbolzen mit Unterlegscheiben und Muttern', 'Zündkerze M14 mit Sechskant, Isolator und Anschluss', 'Thermostatgehäuse/Kühlmittelstutzen mit Schlauchwulst', 'Temperatursensor (Messing) seitlich, Kernlochstopfen'],
    schluessel: ['kopfkoerper', 'zuendkerze-isolator', 'zuendkerze-sechskant', 'kuehlmittelstutzen', 'temperatursensor', 'stehbolzenmutter'],
    pruefung: { x: [0.078, 0.086], y: [0.082, 0.100], z: [0.070, 0.095] },
  },
  {
    rang: 11, slug: 'kolbenring-set', name: 'Kolbenring-Set Ø 40,3 × 1,2 mm', block: 2, build: buildKolbenringSet,
    masse: 'Ø 40,3 mm × 1,2 mm (Tafel). Radialbreite 2,2 mm und Stoßspiel angenähert.',
    merkmale: ['Zwei Kolbenringe, je 1,2 mm dick', 'Stöße um 180° versetzt', 'Gehärtete Laufschicht außen'],
    schluessel: ['kolbenring-1', 'kolbenring-2', 'ringkoerper', 'laufschicht'],
    pruefung: { x: [0.0400, 0.0408], y: [0.012, 0.016], z: [0.0400, 0.0408] },
  },
  {
    rang: 12, slug: 'kupplungsdruckplatte', name: 'Kupplungsdruckplatte, komplett', block: 2, build: buildKupplungsdruckplatte,
    masse: 'Ø 96 mm, 6 mm dick, 4 Federn und Schrauben M6 angenähert; keine Maße auf der Tafel.',
    merkmale: ['Druckplatte Ø 96 mm mit Fase', 'Druckstangen-Aufnahme mit 6 Ölnuten', '4 Federdome mit Druckfedern, Tellern und Schrauben', '4 Erleichterungsbohrungen'],
    schluessel: ['druckplatte', 'druckfeder-1', 'druckplatten-schraube', 'druckstangen-aufnahme', 'federdom'],
    pruefung: { x: [0.094, 0.100], y: [0.094, 0.100], z: [0.032, 0.040] },
  },
  {
    rang: 13, slug: 'kupplungskorb', name: 'Kupplungskorb, Aluminium', block: 2, build: buildKupplungskorb,
    masse: 'Ø 104 mm (18 Mitnehmerfinger), Boden Ø 100 mm, Bohrung Ø 20 mm angenähert; keine Maße auf der Tafel.',
    merkmale: ['Gefräster Aluminiumkorb, 18 Mitnehmerfinger', 'Boden mit 6 Erleichterungsbohrungen und 6 Nietbohrungen', 'Nabe mit Mittelbohrung Ø 20 mm', 'Durchgehender Fußring'],
    schluessel: ['korb-boden', 'mitnehmerfinger', 'fussring', 'korb-nabe', 'nietbohrung'],
    pruefung: { x: [0.102, 0.106], y: [0.102, 0.106], z: [0.036, 0.044] },
  },
  {
    rang: 14, slug: 'kupplungskorb-primaerrad', name: 'Kupplungskorb mit Primärrad Z = 20/71', block: 2, build: buildKupplungskorbPrimaerrad,
    masse: 'Primärrad Z = 71, Modul 1,5 mm (abgeleitet aus Tafelangabe „Z = 20/71“); Korbmaße wie Rang 13 angenähert.',
    merkmale: ['Kupplungskorb mit 18 Mitnehmerfingern', 'Primärrad Z = 71 (Teilkreis Ø 106,5 mm, Außen-Ø 109,5 mm) mit 6 Erleichterungsbohrungen', '6 Niete beidseitig sichtbar', 'Radnabe und Mittelbohrung Ø 20 mm'],
    schluessel: ['primaerrad-71z', 'korb-boden', 'mitnehmerfinger', 'radnabe'],
    pruefung: { x: [0.106, 0.112], y: [0.106, 0.112], z: [0.045, 0.058] },
  },
  {
    rang: 15, slug: 'kupplungsscheibe-stahl', name: 'Kupplungsscheibe, Stahl, 1,2 mm dick', block: 2, build: buildKupplungsscheibeStahl,
    masse: 'Dicke 1,2 mm (Tafel). Ø 89 mm außen / Ø 65 mm innen, 8 Innenlaschen und 6 Ölbohrungen angenähert.',
    merkmale: ['Stahlscheibe, 1,2 mm dick', '8 Innenlaschen für die Kupplungsnabe', '6 Ölbohrungen'],
    schluessel: ['stahlscheibe', 'innenlasche'],
    pruefung: { x: [0.087, 0.091], y: [0.087, 0.091], z: [0.0010, 0.0015] },
  },
  {
    rang: 16, slug: 'kupplungsscheibe-belegt', name: 'Kupplungsscheibe, belegt', block: 2, build: buildKupplungsscheibeBelegt,
    masse: 'Ø 88 mm, 8 Außenlaschen, Belagdicke 1,2 mm je Seite angenähert; keine Maße auf der Tafel.',
    merkmale: ['Stahlträgerblech mit 8 Außenlaschen', '4 Belagsegmente je Seite, versetzt, mit Nut', '6 Ölbohrungen im Trägerblech', '4 Belagniete je Seite'],
    schluessel: ['traegerblech', 'aussenlasche', 'belag', 'belagniet', 'belagnut'],
    pruefung: { x: [0.098, 0.104], y: [0.098, 0.104], z: [0.0034, 0.0044] },
  },
  {
    rang: 17, slug: 'kupplungsdruckstange', name: 'Kupplungsdruckstange Ø 1,5 × 116,6 mm', block: 2, build: buildKupplungsdruckstange,
    masse: 'Ø 1,5 mm × 116,6 mm (Tafel) – maßhaltig.',
    merkmale: ['Gehärtete, polierte Stange', 'Beide Enden gerundet/angefast'],
    schluessel: ['druckstange'],
    pruefung: { x: [0.00140, 0.00160], y: [0.00140, 0.00160], z: [0.1163, 0.1169] },
  },
  {
    rang: 18, slug: 'kupplungsnadel', name: 'Kupplungsnadel Ø 1,5 mm', block: 3, build: buildKupplungsnadel,
    masse: 'Ø 1,5 mm (Tafel); Länge 9,8 mm (DIN 5402) angenommen.',
    merkmale: ['Nadelrolle Ø 1,5 mm', 'Beide Enden gerundet'],
    schluessel: ['nadelrolle'],
    pruefung: { x: [0.00140, 0.00160], y: [0.00140, 0.00160], z: [0.0095, 0.0101] },
  },
  {
    rang: 19, slug: 'schaltmechanik', name: 'Schaltmechanik, komplett (AM6, Kick-/E-Starter)', block: 3, build: buildSchaltmechanik,
    masse: 'Bauform und Einzelmaße der AM6-Schaltmechanik angenähert; keine Maße auf der Tafel.',
    merkmale: ['Grundplatte mit Schrauben und Lagerbuchse', 'Schaltwelle mit verzahntem Klemmstück und Schalthebel', '6-zackige Schaltschiene (Stern)', 'Zwei Mitnehmerklauen mit Federn', 'Sperrarm mit Rolle und Zugfeder'],
    schluessel: ['grundplatte', 'schaltschiene', 'mitnehmerklaue', 'sperrrolle', 'schalthebel', 'schaltwelle'],
    pruefung: { x: [0.10, 0.14], y: [0.085, 0.125], z: [0.055, 0.080] },
  },
  {
    rang: 20, slug: 'primaerwelle', name: 'Primärwelle', block: 3, build: buildPrimaerwelle,
    masse: 'Wellenmaße, Lagersitze und Verzahnung angenähert; keine Maße auf der Tafel.',
    merkmale: ['Abgesetzte Welle, 132 mm lang', 'Kupplungsseitige 14er-Verzahnung', 'Lagerzapfen, Bund und Sicherungsringnuten', 'Ölbohrungen, Gewindeenden'],
    schluessel: ['welle', 'kupplungs-verzahnung', 'sicherungsringnut', 'oelbohrung'],
    pruefung: { x: [0.024, 0.030], y: [0.024, 0.030], z: [0.1320, 0.1340] },
  },
  {
    rang: 21, slug: 'sekundaerwelle', name: 'Sekundärwelle', block: 3, build: buildSekundaerwelle,
    masse: 'Wellenmaße, 13er-Kettenradverzahnung und Lagersitze angenähert; keine Maße auf der Tafel.',
    merkmale: ['Abgesetzte Welle, 131 mm lang', 'Kettenrad-Verzahnung mit 13 Zähnen und Passfedernut', 'Lagerzapfen, Bund und Sicherungsringnuten', 'Ölbohrungen, Gewindeenden'],
    schluessel: ['welle', 'kettenrad-verzahnung', 'passfedernut', 'sicherungsringnut'],
    pruefung: { x: [0.024, 0.030], y: [0.024, 0.030], z: [0.1300, 0.1320] },
  },
  {
    rang: 22, slug: 'schaltwelle', name: 'Schaltwelle', block: 3, build: buildSchaltwelle,
    masse: 'Wellen- und Hebelmaße angenähert; keine Maße auf der Tafel.',
    merkmale: ['Schaltwelle, 106,5 mm lang, mit Verzahnung innen und außen', 'Klemmstück mit Schlitz, Klemmschraube und Mutter', 'Schalthebel mit Zapfen für das Schaltgestänge'],
    schluessel: ['welle', 'schalthebel', 'klemmstueck', 'klemmschraube', 'aussen-verzahnung'],
    pruefung: { x: [0.062, 0.080], y: [0.020, 0.034], z: [0.104, 0.110] },
  },
  {
    rang: 23, slug: 'schaltwalze', name: 'Schaltwalze (Drum)', block: 3, build: buildSchaltwalze,
    masse: 'Trommel Ø 36 × 62 mm, 6 Schaltkulissen und Lagermaße angenähert; keine Maße auf der Tafel.',
    merkmale: ['Schaltwalze Ø 36 mm mit 6 geschlossenen Kurvennuten', 'Lagerzapfen beidseitig', 'Mitnehmerflansch mit 6 Bolzen', '4 radiale Leichtbohrungen'],
    schluessel: ['trommel', 'schaltkulisse', 'mitnehmerflansch', 'lagerzapfen', 'mitnehmerbolzen'],
    pruefung: { x: [0.034, 0.042], y: [0.034, 0.042], z: [0.090, 0.098] },
  },
  {
    rang: 24, slug: 'zahnrad-2-gang', name: 'Zahnrad 2. Gang auf Primärwelle', block: 3, build: buildZahnrad2Gang,
    masse: 'Z = 21, Modul 2 mm (Teilkreis Ø 42 mm, Außen-Ø 46 mm), Breite 12 mm, Gabelbund Ø 38 mm, Bohrung Ø 21,5 mm angenähert.',
    merkmale: ['Geradverzahntes Stirnrad Z = 21 (Teilkreis Ø 42 mm)', 'Schaltgabel-Nut am Bund (Ø 38 mm)', '4 Mitnehmerklauen', 'Ölnut in der Bohrung'],
    schluessel: ['zahnrad', 'gabelbund', 'gabelbund-ring', 'mitnehmerklaue', 'oelnut'],
    pruefung: { x: [0.044, 0.048], y: [0.044, 0.048], z: [0.025, 0.031] },
  },
  {
    rang: 25, slug: 'zahnrad-3-4-gang', name: 'Zahnrad 3./4. Gang auf Primärwelle', block: 3, build: buildZahnrad34Gang,
    masse: 'Z = 23 (Teilkreis Ø 46 mm) und Z = 26 (Teilkreis Ø 52 mm), Modul 2 mm, Außen-Ø 56 mm, Breiten 11/10 mm, Bohrung Ø 21,5 mm angenähert.',
    merkmale: ['Zahnrad 3. Gang Z = 23 (Teilkreis Ø 46 mm)', 'Zahnrad 4. Gang Z = 26 (Teilkreis Ø 52 mm)', 'Gemeinsame Nabe mit Bohrung Ø 21,5 mm', 'Trennring, 4 Mitnehmerklauen, Ölnut'],
    schluessel: ['zahnrad-3-gang', 'zahnrad-4-gang', 'nabe', 'trennring', 'mitnehmerklaue'],
    pruefung: { x: [0.054, 0.058], y: [0.054, 0.058], z: [0.030, 0.036] },
  },
];

const exporter = new GLTFExporter();

function countStats(object) {
  let tris = 0;
  let meshes = 0;
  const names = new Set();
  object.traverse((node) => {
    if (node.name) names.add(node.name);
    if (node.isMesh) {
      meshes += 1;
      const g = node.geometry;
      const index = g.getIndex();
      const count = index ? index.count : g.getAttribute('position')?.count ?? 0;
      tris += Math.floor(count / 3);
    }
  });
  return { meshes, tris, names };
}

function findNaN(object) {
  let bad = 0;
  object.traverse((node) => {
    const pos = node.geometry?.getAttribute?.('position');
    if (!pos) return;
    for (let i = 0; i < pos.count * 3; i += 1) {
      if (!Number.isFinite(pos.array[i])) bad += 1;
    }
  });
  return bad;
}

const round = (n) => Math.round(n * 100000) / 100000;
const de = (n) => n.toLocaleString('de-DE');

// Aktualisiert die Teiletabelle in README.md zwischen den Markern.
async function updateReadme(index, totalBytes) {
  const file = path.join(OUT, 'README.md');
  let old;
  try {
    old = await fs.readFile(file, 'utf8');
  } catch {
    return; // keine README vorhanden
  }
  const rows = index.teile
    .map((t) => `| ${String(t.rang).padStart(2, '0')} | [\`${t.datei}\`](${t.datei}) | ${t.name} | ${t.block} | ${de(t.dreiecke)} | ${t.bboxMeter.x.toFixed(3)} × ${t.bboxMeter.y.toFixed(3)} × ${t.bboxMeter.z.toFixed(3)} |`)
    .join('\n');
  const tris = index.teile.reduce((sum, t) => sum + t.dreiecke, 0);
  const block = `<!-- TABELLE-START (wird von scripts/build-mrt50-teile.mjs aktualisiert) -->\n| Rang | Datei | Name | Block | Dreiecke | Bounding-Box (m, B × H × T) |\n|---:|---|---|---:|---:|---|\n${rows}\n\nGesamt: **${index.teile.length} Teile, ${(totalBytes / 1024 / 1024).toFixed(1)} MB, ${de(tris)} Dreiecke**.\n<!-- TABELLE-ENDE -->`;
  const next = old.replace(/<!-- TABELLE-START[^>]*-->[\s\S]*?<!-- TABELLE-ENDE -->/, block);
  if (next !== old) await fs.writeFile(file, next, 'utf8');
}

async function main() {
  await fs.mkdir(OUT, { recursive: true });
  const index = {
    stand: new Date().toISOString().slice(0, 10),
    auftrag: 'Motorräder und deren Teile in 3D – 300 Teile (Canva DAHfJfSrdJ4)',
    bezugsmodell: 'Rieju MRT 50 SM Euro 5',
    quelle: 'Motorradteile/canva-300-teile/plan.json (Stufe A, Rang 1–25)',
    einheit: 'Meter (1:1)',
    koordinaten: 'Y oben, +X vorn; Einzelteile um den Ursprung zentriert',
    hinweis:
      'Prozedurale Modelle der 25 auf der Canva-Tafel namentlich genannten Stufe-A-Teile. Maße nur dort maßhaltig, wo auf der Tafel genannt (siehe masse); alles andere ist angenähert und nicht gegen OEM-Zeichnungen geprüft. Keine technische Freigabe.',
    generator: 'scripts/build-mrt50-teile.mjs',
    teile: [],
  };
  const failures = [];
  let totalBytes = 0;

  for (const part of PARTS) {
    const tag = `${String(part.rang).padStart(3, '0')}-${part.slug}`;
    const root = new THREE.Group();
    root.name = `mrt50-${tag}`;
    const inner = new THREE.Group();
    inner.name = part.slug;
    root.add(inner);
    part.build(inner);
    recenter(root);
    const stats = countStats(root);
    const bad = findNaN(root);
    const box = new THREE.Box3().setFromObject(root, true);
    const size = box.getSize(new THREE.Vector3());

    // Checks before export
    for (const key of part.schluessel) {
      if (!stats.names.has(key)) failures.push(`${tag}: erwarteter Knoten fehlt: ${key}`);
    }
    for (const [axis, [min, max]] of Object.entries(part.pruefung)) {
      const v = size[axis];
      if (!(v >= min && v <= max)) failures.push(`${tag}: Maß ${axis} = ${v.toFixed(4)} m außerhalb [${min}, ${max}]`);
    }
    if (bad > 0) failures.push(`${tag}: ${bad} ungültige Koordinaten`);
    if (stats.meshes === 0) failures.push(`${tag}: keine Meshes`);

    const file = path.join(OUT, `${tag}.glb`);
    const result = await exporter.parseAsync(root, { binary: true, onlyVisible: true });
    const buffer = Buffer.from(result);
    await fs.writeFile(file, buffer);
    totalBytes += buffer.length;

    // Reload check with GLTFLoader
    const header = buffer.subarray(0, 4).toString('ascii');
    if (header !== 'glTF') failures.push(`${tag}: kein glTF-Header`);
    let loaded = 0;
    try {
      const gltf = await new GLTFLoader().parseAsync(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength), '');
      const reloaded = countStats(gltf.scene);
      loaded = reloaded.tris;
      if (reloaded.tris !== stats.tris) failures.push(`${tag}: Dreieckszahl nach Neuladen abweichend (${reloaded.tris} statt ${stats.tris})`);
      const badAfter = findNaN(gltf.scene);
      if (badAfter > 0) failures.push(`${tag}: ungültige Koordinaten nach Neuladen`);
    } catch (error) {
      failures.push(`${tag}: GLTFLoader-Fehler: ${error.message}`);
    }

    index.teile.push({
      rang: part.rang,
      name: part.name,
      slug: part.slug,
      block: part.block,
      datei: `${tag}.glb`,
      groesseBytes: buffer.length,
      meshes: stats.meshes,
      dreiecke: stats.tris,
      bboxMeter: { x: round(size.x), y: round(size.y), z: round(size.z) },
      masse: part.masse,
      merkmale: part.merkmale,
      oem: null,
    });
    console.log(`#${String(part.rang).padStart(2, '0')} ${tag.padEnd(32)} ${String(Math.round(buffer.length / 1024)).padStart(4)} KB  ${String(stats.meshes).padStart(3)} Teile  ${String(stats.tris).padStart(6)} Dreiecke  bbox ${size.x.toFixed(3)} × ${size.y.toFixed(3)} × ${size.z.toFixed(3)} m  (geladen: ${loaded})`);
  }

  console.log(`\nFertig: ${index.teile.length} Teile, ${Math.round(totalBytes / 1024)} KB gesamt -> ${path.relative(ROOT, OUT)}`);
  if (failures.length > 0) {
    console.error(`\nPRÜFUNG FEHLGESCHLAGEN (${failures.length}) – index.json und README bleiben unverändert:`);
    failures.forEach((f) => console.error(` - ${f}`));
    process.exitCode = 1;
    return;
  }
  // index.json und README-Tabelle erst nach bestandener Prüfung schreiben.
  await fs.writeFile(path.join(OUT, 'index.json'), `${JSON.stringify(index, null, 2)}\n`, 'utf8');
  await updateReadme(index, totalBytes);
  console.log('Prüfung bestanden: Kopf, Schlüssel-Knoten, Maße, Koordinaten und Neuladen ok.');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
