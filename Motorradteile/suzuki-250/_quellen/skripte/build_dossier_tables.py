#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Aktualisiert im DOSSIER.md die Tabellen „Quellenverzeichnis“ und „Bildindex“ aus manifest.json.

Die Tabellen stehen zwischen den Markern <!-- QUELLEN:START --> / <!-- QUELLEN:END --> bzw.
<!-- BILDINDEX:START --> / <!-- BILDINDEX:END -->. Der übrige Dossiertext bleibt unverändert.
Aufruf: python3 Motorradteile/suzuki-250/_quellen/skripte/build_dossier_tables.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = ROOT / 'manifest.json'
DOSSIER = ROOT / 'DOSSIER.md'

VIEW = {'studio': 'Studio/Freisteller', 'static': 'Szene/Statik', 'action': 'Action', 'detail': 'Detail'}
CODE = {
    'qhv': 'QHV', 'qhw': 'QHW', 'bkj': 'BKJ', 'yay': 'YAY',
    'agq': 'AGQ', 'ddg': 'DDG', 'yvb': 'YVB', 'motogp': 'Historisch',
    'kel': 'KEL', 'bt1': 'BT1', 'db5': 'DB5', 'yww': 'YWW/YUA',
}


def esc(s):
    return str(s).replace('|', '\\|').replace('\n', ' ')


def quellen_table(m):
    rows = ['| ID | Typ | Titel | URL | Lokal |', '|---|---|---|---|---|']
    for q in m['quellen']:
        lok = f"`{q['lokal']}`" if q['lokal'] else '— (nur URL)'
        rows.append(f"| {q['id']} | {esc(q['typ'])} | {esc(q['titel'])} | {q['url']} | {lok} |")
    return '\n'.join(rows)


def bildindex(m):
    out = []
    for idx, mo in enumerate(m['modelle'], 1):
        out.append(f"### 8.{idx} {mo['name']} ({len(mo['bilder'])} Bilder)\n")
        out.append('| # | Datei | Farbe | Ansicht | Jahr | Original px | Archiv px |')
        out.append('|---:|---|---|---|---:|---:|---:|')
        bs = [b for b in m['bilder'] if b['model'] == mo['id']]
        for i, b in enumerate(bs, 1):
            if b['farbschluessel'] == 'neutral':
                col = 'farbneutral'
            else:
                col = f"{b['farbe']} ({CODE.get(b['farbschluessel'], b['farbschluessel'].upper())})"
            out.append(
                f"| {i} | [{b['dst']}]({b['pfad']}) | {esc(col)} | {VIEW.get(b['ansicht'], b['ansicht'])} "
                f"| {b['jahr']} | {b['original_px'][0]}×{b['original_px'][1]} | {b['archiv_px'][0]}×{b['archiv_px'][1]} |"
            )
        out.append('')
    return '\n'.join(out).rstrip()


def replace_block(text, start, end, payload, name):
    a = text.find(start)
    b = text.find(end)
    if a < 0 or b < 0 or b < a:
        raise SystemExit(f'Marker für {name} fehlen oder sind in falscher Reihenfolge.')
    return text[:a + len(start)] + '\n' + payload + '\n' + text[b:]


def main():
    m = json.load(open(MANIFEST, encoding='utf-8'))
    text = DOSSIER.read_text(encoding='utf-8')
    text = replace_block(text, '<!-- QUELLEN:START -->', '<!-- QUELLEN:END -->', quellen_table(m), 'Quellen')
    text = replace_block(text, '<!-- BILDINDEX:START -->', '<!-- BILDINDEX:END -->', bildindex(m), 'Bildindex')
    DOSSIER.write_text(text, encoding='utf-8')
    print(f'DOSSIER-Tabellen aktualisiert: {len(m["quellen"])} Quellen, {len(m["bilder"])} Bilder')


if __name__ == '__main__':
    main()
