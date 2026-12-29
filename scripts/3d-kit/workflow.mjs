#!/usr/bin/env node
// Arbeits-Ablauf für den 3D-Auftrag (ca. 300 Teile).
// Regelwerk: Motorradteile/3d-modelle/ARBEITSPROTOKOLL.md
// Der Fortschritt steht in Motorradteile/3d-modelle/fortschritt.json,
// damit er auch nach einem langen Chat erhalten bleibt.
//
// Befehle:
//   status
//   start "<Auftrag>" [--teile 300] [--force]
//   ansicht-done [--notiz "..."]                 (ab Runde 2, vor dem ersten Block)
//   block-done <Nummer> <teil1,teil2,...> [--notiz "..."] [--offen "Fehlerbeschreibung"]
//   runde-done [--notiz "..."] [--offen-gemeldet]
//   weiter [--notiz "..."]
//   fertig [--force]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const STATE_FILE = process.env.JOFE_WORKFLOW_STATE || path.join(ROOT, 'Motorradteile', '3d-modelle', 'fortschritt.json');
const DEFAULT_BLOECKE = 3;
const DEFAULT_ANSICHTEN = ['seite', 'hinten', 'vorne', 'schraeg', 'oben'];
const BEFEHLE = ['status', 'start', 'ansicht-done', 'block-done', 'runde-done', 'weiter', 'fertig'];

function fail(message) {
  console.error(`FEHLER: ${message}`);
  process.exit(1);
}

function load() {
  if (!fs.existsSync(STATE_FILE)) fail(`Zustandsdatei fehlt: ${STATE_FILE}. Erst "start" ausführen.`);
  return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
}

function save(state) {
  state.aktualisiert = new Date().toISOString();
  fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
  fs.writeFileSync(STATE_FILE, `${JSON.stringify(state, null, 2)}\n`, 'utf8');
}

function now() {
  return new Date().toISOString();
}

function bloeckeProRunde(state) {
  return state.bloeckeProRunde ?? DEFAULT_BLOECKE;
}

function ansichten(state) {
  return Array.isArray(state.ansichtenReihenfolge) && state.ansichtenReihenfolge.length > 0 ? state.ansichtenReihenfolge : DEFAULT_ANSICHTEN;
}

function alleTeile(state) {
  return [...new Set(state.bloecke.flatMap((b) => b.teile))];
}

function offeneFehler(state, bloecke) {
  return bloecke.filter((b) => b.pruefstatus === 'fehler_offen').map((b) => `Block ${b.nr}: ${b.offenerFehler}`);
}

function rundenBloecke(state) {
  return state.bloecke.slice(-state.blockInRunde);
}

function ansichtGeprueft(state) {
  return (state.ansichtspruefungen ?? []).some((p) => p.runde === state.runde);
}

function zahl(n) {
  return `${n} ${n === 1 ? 'Teil' : 'Teile'}`;
}

function statusText(state) {
  const teile = alleTeile(state);
  const runde = state.runde;
  const offen = state.blockInRunde;
  const proRunde = bloeckeProRunde(state);
  const zeilen = [
    `Status:        ${state.status}`,
    `Auftrag:       ${state.auftrag ?? '—'}`,
    `Runde:         ${runde} (${offen}/${proRunde} Blöcke in dieser Runde, Ansicht "${state.naechsteAnsicht}")`,
    `Blöcke:        ${state.bloecke.length} fertig, davon ${state.bloecke.filter((b) => b.pruefstatus === 'fehler_offen').length} mit offenem Fehler`,
    `Teile:         ${teile.length}${state.teileGesamt ? ` von ${state.teileGesamt}` : ''} erfasst`,
    `Ansichtsprüfung Runde ${runde}: ${runde >= 2 ? (ansichtGeprueft(state) ? 'erledigt' : 'offen') : 'nicht nötig (Runde 1)'}`,
  ];
  const letzte = state.gesamtpruefungen?.at(-1);
  if (letzte) zeilen.push(`Letzte Gesamtprüfung: Runde ${letzte.runde}, Ansicht ${letzte.ansicht}, ${letzte.bloecke.length} Blöcke, ${letzte.zeit}`);
  const offene = offeneFehler(state, rundenBloecke(state));
  if (offene.length > 0) zeilen.push(`Offene Fehler: ${offene.join(' | ')}`);
  if (state.status === 'wartet_auf_weiter') zeilen.push('Jetzt: Bericht an den Nutzer. Auf "weiter" warten.');
  if (state.status === 'in_arbeit' && offen >= proRunde) zeilen.push('Jetzt: Gesamtprüfung mit "runde-done" abschließen.');
  if (state.status === 'in_arbeit' && runde >= 2 && !ansichtGeprueft(state)) zeilen.push(`Jetzt: Alle fertigen Teile aus Ansicht "${state.naechsteAnsicht}" prüfen, dann "ansicht-done".`);
  if (state.status === 'wartet_auf_daten') zeilen.push('Jetzt: Auf Teileliste und Daten des Nutzers warten.');
  return zeilen.join('\n');
}

function main() {
  const args = process.argv.slice(2);
  const command = args.shift();
  if (!command || !BEFEHLE.includes(command)) fail(`Unbekannter Befehl: ${command ?? '(keiner)'}. Erlaubt: ${BEFEHLE.join(', ')}.`);

  // Optionen und Positionen in einem Durchlauf trennen.
  const options = {};
  const positional = [];
  for (let i = 0; i < args.length; i += 1) {
    if (args[i].startsWith('--')) {
      const name = args[i].slice(2);
      const next = args[i + 1];
      if (next === undefined || next.startsWith('--')) {
        options[name] = true;
      } else {
        options[name] = next;
        i += 1;
      }
    } else {
      positional.push(args[i]);
    }
  }

  if (command === 'status') {
    console.log(statusText(load()));
    return;
  }

  if (command === 'start') {
    const auftrag = positional[0];
    if (!auftrag) fail('Auftragsname fehlt: start "<Auftrag>" [--teile 300]');
    let teileGesamt = null;
    if (options.teile !== undefined) {
      teileGesamt = Number(options.teile);
      if (!Number.isInteger(teileGesamt) || teileGesamt <= 0) fail('--teile braucht eine ganze Zahl größer 0.');
    }
    if (fs.existsSync(STATE_FILE) && !options.force) {
      const alt = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
      const hatFortschritt = alt.status !== 'wartet_auf_daten' || (alt.bloecke?.length ?? 0) > 0;
      if (hatFortschritt) fail(`Es gibt schon Fortschritt (Status: ${alt.status}). "start" würde ihn löschen. Nur mit --force überschreiben.`);
    }
    const state = {
      regel: 'Motorradteile/3d-modelle/ARBEITSPROTOKOLL.md',
      status: 'in_arbeit',
      bloeckeProRunde: DEFAULT_BLOECKE,
      runde: 1,
      blockInRunde: 0,
      auftrag,
      teileGesamt,
      ansichtenReihenfolge: DEFAULT_ANSICHTEN,
      naechsteAnsicht: DEFAULT_ANSICHTEN[0],
      bloecke: [],
      ansichtspruefungen: [],
      gesamtpruefungen: [],
      notizen: [],
      aktualisiert: null,
    };
    save(state);
    console.log(`Gestartet: ${auftrag}\n${statusText(state)}`);
    return;
  }

  const state = load();
  state.ansichtspruefungen ??= [];
  state.gesamtpruefungen ??= [];
  state.notizen ??= [];
  const proRunde = bloeckeProRunde(state);
  const ansichtFolge = ansichten(state);

  if (command === 'ansicht-done') {
    if (state.status !== 'in_arbeit') fail(`Ansichtsprüfung geht nur bei Status "in_arbeit" (aktuell: ${state.status}).`);
    if (state.runde < 2) fail('In Runde 1 ist vor den Blöcken keine Ansichtsprüfung nötig.');
    if (ansichtGeprueft(state)) fail(`Ansichtsprüfung für Runde ${state.runde} ist schon gespeichert.`);
    if (state.blockInRunde > 0) fail('Die Ansichtsprüfung muss vor dem ersten Block der Runde passieren.');
    const eintrag = {
      runde: state.runde,
      ansicht: state.naechsteAnsicht,
      teileAnzahl: alleTeile(state).length,
      notiz: typeof options.notiz === 'string' ? options.notiz : '',
      zeit: now(),
    };
    state.ansichtspruefungen.push(eintrag);
    save(state);
    console.log(`Ansichtsprüfung Runde ${state.runde} gespeichert: ${eintrag.teileAnzahl} ${eintrag.teileAnzahl === 1 ? 'Teil' : 'Teile'} aus Ansicht "${eintrag.ansicht}".`);
    console.log(`Jetzt ${proRunde} Blöcke bauen, jeden Block selbst prüfen.`);
    return;
  }

  if (command === 'block-done') {
    if (state.status !== 'in_arbeit') fail(`Block abschließen geht nur bei Status "in_arbeit" (aktuell: ${state.status}).`);
    if (state.blockInRunde >= proRunde) fail(`Diese Runde hat schon ${proRunde} Blöcke. Jetzt Gesamtprüfung mit "runde-done".`);
    if (state.runde >= 2 && !ansichtGeprueft(state)) fail(`Zuerst alle fertigen Teile aus Ansicht "${state.naechsteAnsicht}" prüfen und mit "ansicht-done" speichern.`);
    const nummer = Number(positional[0]);
    const teileArg = positional[1];
    if (!Number.isInteger(nummer) || nummer !== state.bloecke.length + 1) fail(`Blocknummer muss ${state.bloecke.length + 1} sein.`);
    if (!teileArg) fail('Teileliste fehlt: block-done <Nummer> <teil1,teil2,...>');
    const teile = teileArg.split(',').map((t) => t.trim()).filter(Boolean);
    if (teile.length === 0) fail('Teileliste ist leer.');
    const imBlockDoppelt = teile.filter((t, i) => teile.indexOf(t) !== i);
    if (imBlockDoppelt.length > 0) fail(`Teile im Block doppelt: ${[...new Set(imBlockDoppelt)].join(', ')}`);
    const schonErfasst = teile.filter((t) => alleTeile(state).includes(t));
    if (schonErfasst.length > 0) fail(`Teile schon erfasst: ${schonErfasst.join(', ')}`);
    const offenerFehler = typeof options.offen === 'string' ? options.offen : null;
    state.bloecke.push({
      nr: nummer,
      runde: state.runde,
      teile,
      pruefstatus: offenerFehler ? 'fehler_offen' : 'geprueft',
      offenerFehler,
      notiz: typeof options.notiz === 'string' ? options.notiz : '',
      zeit: now(),
    });
    state.blockInRunde += 1;
    save(state);
    console.log(`Block ${nummer} gespeichert (${zahl(teile.length)}), selbst geprüft${offenerFehler ? ' – ACHTUNG: Fehler offen und dem Nutzer melden' : ''}.`);
    if (state.blockInRunde >= proRunde) {
      console.log(`Runde ${state.runde} hat ${proRunde} Blöcke. Jetzt ALLE drei zusammen prüfen, Ansicht "${state.naechsteAnsicht}", dann "runde-done".`);
    } else {
      console.log(`Weiter mit Block ${nummer + 1} ohne Rückfrage.`);
    }
    return;
  }

  if (command === 'runde-done') {
    if (state.status !== 'in_arbeit') fail(`Rundenabschluss geht nur bei Status "in_arbeit" (aktuell: ${state.status}).`);
    if (state.blockInRunde < proRunde) fail(`Erst ${proRunde} Blöcke abschließen (aktuell ${state.blockInRunde}).`);
    if (state.runde >= 2 && !ansichtGeprueft(state)) fail(`Ansichtsprüfung für Runde ${state.runde} fehlt ("ansicht-done").`);
    const offene = offeneFehler(state, rundenBloecke(state));
    if (offene.length > 0 && !options['offen-gemeldet']) {
      fail(`Offene Fehler in dieser Runde: ${offene.join(' | ')}. Erst melden/beheben; wenn gemeldet und bewusst offen: --offen-gemeldet.`);
    }
    const blockNummern = rundenBloecke(state).map((b) => b.nr);
    const ansicht = state.naechsteAnsicht;
    state.gesamtpruefungen.push({
      runde: state.runde,
      ansicht,
      bloecke: blockNummern,
      teile: alleTeile(state).length,
      offeneFehler: offene,
      notiz: typeof options.notiz === 'string' ? options.notiz : '',
      zeit: now(),
    });
    const index = ansichtFolge.indexOf(ansicht);
    state.naechsteAnsicht = ansichtFolge[(index + 1) % ansichtFolge.length];
    state.status = 'wartet_auf_weiter';
    state.blockInRunde = 0;
    save(state);
    console.log(`Gesamtprüfung Runde ${state.runde} (Ansicht "${ansicht}") für Blöcke ${blockNummern.join(', ')} gespeichert.`);
    if (offene.length > 0) console.log(`Offene Fehler (gemeldet): ${offene.join(' | ')}`);
    console.log(`Jetzt Bericht an den Nutzer und auf "weiter" warten. Nächste Runde prüft alles aus Ansicht "${state.naechsteAnsicht}".`);
    return;
  }

  if (command === 'weiter') {
    if (state.status !== 'wartet_auf_weiter') fail(`"weiter" geht nur bei Status "wartet_auf_weiter" (aktuell: ${state.status}).`);
    state.runde += 1;
    state.status = 'in_arbeit';
    if (typeof options.notiz === 'string') state.notizen.push({ runde: state.runde, text: options.notiz, zeit: now() });
    save(state);
    console.log(`Weiter mit Runde ${state.runde}.`);
    console.log(`Zuerst alle ${zahl(alleTeile(state).length)} aus der neuen Ansicht "${state.naechsteAnsicht}" prüfen und mit "ansicht-done" speichern. Danach ${proRunde} Blöcke bauen, jeden Block selbst prüfen.`);
    return;
  }

  if (command === 'fertig') {
    const force = options.force === true;
    if (!['in_arbeit', 'wartet_auf_weiter'].includes(state.status)) fail(`"fertig" geht nur in Arbeit oder nach einer Runde (aktuell: ${state.status}).`);
    const anzahl = alleTeile(state).length;
    if (!force) {
      if (state.blockInRunde > 0) fail(`Es sind noch ${state.blockInRunde} Blöcke in dieser Runde offen. Erst "runde-done" oder "--force".`);
      if (state.runde >= 2 && !ansichtGeprueft(state) && state.status === 'in_arbeit') fail(`Ansichtsprüfung für Runde ${state.runde} fehlt ("ansicht-done") oder "--force".`);
      if (!state.teileGesamt) fail('Keine Gesamtzahl (--teile) gesetzt. "fertig --force" nur, wenn die Liste absichtlich offen ist.');
      if (anzahl < state.teileGesamt) fail(`Erst ${anzahl} von ${state.teileGesamt} Teilen erfasst. Weiterarbeiten oder "--force".`);
      const offene = offeneFehler(state, state.bloecke);
      if (offene.length > 0) fail(`Noch offene Fehler: ${offene.join(' | ')}. Erst beheben oder "--force".`);
    }
    state.status = 'fertig';
    save(state);
    console.log(`FERTIG: ${anzahl}${state.teileGesamt ? ` von ${state.teileGesamt}` : ''} Teile in ${state.bloecke.length} Blöcken, ${state.gesamtpruefungen.length} Gesamtprüfungen, ${state.ansichtspruefungen.length} Ansichtsprüfungen.`);
    return;
  }
}

main();
