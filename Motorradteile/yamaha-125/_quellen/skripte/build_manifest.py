#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Erzeugt Motorradteile/yamaha-125/manifest.json aus kuratierten Daten + Bildarchiv (Stand 27.12.2026)."""
import json, re
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SEL = json.load(open(Path(__file__).resolve().with_name('selection.json'), encoding='utf-8'))

COL = {
    ('wr125r', 'icon-blue'): ('Icon Blue', '#0A2D82',
        'Blaue Karosserie (Frontfender, Tankverkleidung, Seitenteile, Heck, Maskenrahmen) mit weißen/hellblauen „WR 125R“-Dekoren und schwarzen Kontrastflächen; schwarze 41-mm-Teleskopgabel (Fotos), silberne Drahtspeichenfelgen, silberne Schwinge, schwarze Sitzbank, schwarzer Motor mit silbernen Gehäusedeckeln, schwarzer Silencer.'),
    ('wr125r', 'yamaha-black'): ('Yamaha Black', '#1B1B1B',
        'Glänzend schwarze Karosserie mit grauen „WR 125R“-/„YAMAHA“-Dekoren; schwarze Gabelrohre und Gabelbrücken (Fotos), silberne Drahtspeichenfelgen, schwarze Schwinge (Fotos), schwarze Sitzbank, silberne Motor-Gehäusedeckel, dunkler Krümmer und schwarzer Silencer.'),
    ('r125', 'icon-blue'): ('Icon Blue', '#333399',
        'Tiefblaue Vollverkleidung, Tank und Heck mit hellblauen/weißen Racing-Dekoren, schwarze Unter- und Innenverkleidung; goldene 41-mm-USD-Gabel, blaue Gussräder (5 Y-förmig geteilte Speichen), schwarze Schwinge, schwarzer Auspuff, schwarze Sitzbank.'),
    ('r125', 'tech-black'): ('Tech Black', '#000000',
        'Glänzend schwarze Verkleidung mit grau/weißen Dekoren und schwarzen Kontrastflächen; goldene 41-mm-USD-Gabel, schwarze Gussräder (5 Y-förmig geteilte Speichen), schwarze Schwinge, schwarzer Auspuff, schwarze Sitzbank, dunkel getöntes Windschild.'),
    ('r125', 'anniversary-white'): ('Anniversary White', '#F8F7F7',
        'Weiße Karosserie mit roten Flächen an Front, Tank und Heck im Yamaha-70th-Anniversary-Stil (weiß/rot), schwarze Unterverkleidung; goldene 41-mm-USD-Gabel, schwarze Gussräder (5 Y-förmig geteilte Speichen), schwarze Schwinge, schwarzer Auspuff, dunkel getöntes Windschild.'),
    ('mt-125', 'ice-storm'): ('Ice Storm', '#959595',
        'Helles silberweißes Tank-/Frontpaneel mit blauen und cyanfarbenen Dekoren, schwarze Seitenteile, Rahmen und Sitzbank; blaue Gussräder (5 Y-förmig geteilte Speichen), schwarze 41-mm-USD-Gabel, silberne Alu-Schwinge, schwarzer Auspuff mit Carbon-Optik-Endkappe, silberne Fußrastenhalter.'),
    ('mt-125', 'icon-blue'): ('Icon Blue', '#333399',
        'Blaue Tankverkleidung, Frontfender und Heck mit cyan/weißen Dekoren, schwarze Seitenteile, Rahmen und Sitzbank; blaue Gussräder (5 Y-förmig geteilte Speichen), schwarze 41-mm-USD-Gabel, silberne Alu-Schwinge, schwarzer Auspuff mit Carbon-Optik-Endkappe.'),
    ('mt-125', 'tech-black'): ('Tech Black', '#000000',
        'Schwarz/anthrazitfarbene Karosserie mit dunkelgrauen Dekoren, komplett schwarzer Rahmen, schwarze Sitzbank; schwarze Gussräder (5 Y-förmig geteilte Speichen), schwarze 41-mm-USD-Gabel, schwarze Alu-Schwinge (Fotos), schwarzer Auspuff mit Carbon-Optik-Endkappe, silberne Fußrastenhalter.'),
    ('xsr125', 'legend-white'): ('Legend White', '#ffffff',
        'Perlweißer/metallic-weißer Tank mit rotem „YAMAHA“-Rechtecklogo, rote Seitendeckel, roter Frontfender und rotes Heck; schwarze 10-Speichen-Gussräder (5 Y-Paare), schwarze 37-mm-USD-Gabel, schwarzer Rahmen/Motor/Auspuff, schwarze Sitzbank.'),
    ('xsr125', 'lunar-grey'): ('Lunar Grey', '#92918F',
        'Matt dunkelgraue Tank-/Seitenpartie mit goldfarbenem „YAMAHA“-Schriftzug und goldener XSR-Plakette; schwarze 10-Speichen-Gussräder (5 Y-Paare), schwarze 37-mm-USD-Gabel, schwarzer Rahmen/Motor/Auspuff, schwarze Sitzbank.'),
    ('xsr125', 'yamaha-blue'): ('Yamaha Blue', '#333399',
        'Tiefblaue Tank-/Seitenpartie, blauer Frontfender und blaues Heck mit gelbem Diagonstreifen und weißem „YAMAHA“-Logo; goldbronzefarbene 10-Speichen-Gussräder (5 Y-Paare), schwarze 37-mm-USD-Gabel, schwarzer Rahmen/Motor/Auspuff, schwarze Sitzbank.'),
    ('yz125', 'icon-blue'): ('Icon Blue', '#0A2D82',
        'Blaue Karosserie (Front- und Heckfender, Tank-/Kühlerspoiler, Seitenteile, Nummerntafeln) mit blau/weiß/schwarzen Dekoren, schwarze Sitzbank; blaue Felgen, goldene Gabel-Oberrohre mit blauen Tauchrohren/Forkguards, silberner Aluminiumrahmen und silberne Schwinge, schwarze Expansionsbirne, Alu-Silencer mit schwarzem Endstück, goldfarbener Stoßdämpfer-Behälter.'),
    ('yz125-70th', 'anniversary-white'): ('Anniversary White', '#F3F4F6',
        'Weiße Karosserie mit roten und dunkelgrauen Dekoren, rote Sitzbank; schwarze Felgen, goldene Gabel-Oberrohre mit schwarzen Tauchrohren, silberner Aluminiumrahmen und silberne Schwinge, schwarze Expansionsbirne, Alu-Silencer, goldfarbener Stoßdämpfer-Behälter.'),
    ('mt-125-2027', 'redline-white'): ('Redline White', '#F8F7F7',
        'Weißer Tank mit schwarzem „125“-Schriftzug und roten Akzenten, rote vordere Seitenverkleidung, rote Sitzflanken, weiße/rote Heckpartie, schwarze Unterverkleidung, dunkel getönte transparente Frontmaske; rote Gussräder, schwarze Gabel, schwarze Schwinge, schwarzer Auspuff, LED-Blinker.'),
    ('mt-125-2027', 'ice-storm'): ('Ice Storm', '#959595',
        'Helles silberweißes Tank-/Frontpaneel mit neuen „125“-Dekoren, schwarze Seitenteile, neue Tankform, strukturierte dunkle Texturpaneele, getönte dunkle Frontmaske, blade-förmige LED-Positionslichter, blaue 5-Y-Gussräder (Studiofoto).'),
    ('yz125-2027', 'icon-blue'): ('Icon Blue', '#0A2D82',
        'Blaue Karosserie und blaue Sitzbank, aktualisierte blaue/weiße/schwarze Graphiken, blaue Felgen, goldene Gabel-Oberrohre mit blauen Forkguards, silberner Aluminiumrahmen und silberne Schwinge, schwarze Expansionsbirne, Alu-Silencer.'),
}
PREFIXES = {
    'wr125r': 'WR125R', 'r125': 'R125', 'mt-125': 'MT-125', 'xsr125': 'XSR125', 'yz125': 'YZ125',
    'yz125-70th': 'YZ125 70th Anniversary Edition', 'mt-125-2027': 'MT-125 (2027)', 'yz125-2027': 'YZ125 (2027)'
}

def parse_name(dstname):
    m = re.match(r'^(\d{4})-(wr125r|r125|mt-125|xsr125|yz125-70th|yz125)-([a-z-]+?)-(studio|static|action|360)-f?(\d+)\.jpg$', dstname)
    if not m:
        raise ValueError('bad name ' + dstname)
    year, model, colour, typ, num = m.groups()
    key = {'wr125r': 'wr125r', 'r125': 'r125', 'xsr125': 'xsr125', 'yz125-70th': 'yz125-70th'}.get(model)
    if model == 'mt-125': key = 'mt-125-2027' if year == '2027' else 'mt-125'
    elif model == 'yz125': key = 'yz125-2027' if year == '2027' else 'yz125'
    if not key: raise ValueError(model)
    return year, key, colour, typ, int(num)

bilder, by_model = [], {}
for rec in SEL:
    mp = ROOT / rec['folder'] / 'images' / rec['dstname']
    year, key, colour, typ, num = parse_name(rec['dstname'])
    cname, chex, cdesc = COL[(key, colour)]
    with Image.open(mp) as im:
        w, h = im.size
    if key == 'yz125-70th':
        cat = 'sonderausfuehrung_2026'
    elif key.endswith('2027'):
        cat = 'ausblick_2027'
    elif typ == 'studio': cat = 'studio_2026'
    elif typ == 'static': cat = 'presse_static_2026'
    elif typ == 'action': cat = 'action_2026'
    else: cat = '360_2026'
    if typ == 'studio':
        title = f"{PREFIXES[key]} {cname} – Studio {num:03d}"
        note = cdesc + ' Studioaufnahme vor weißem Hintergrund; ideal für Silhouette, Panelspalten und Farbzuordnung.'
    elif typ == 'static':
        title = f"{PREFIXES[key]} {cname} – Pressefoto {num:03d}"
        note = f'{cname}: {cdesc} Szene-/Lifestyle-Aufnahme mit Motorrad; zeigt Proportionen im Umfeld.'
    elif typ == 'action':
        title = f"{PREFIXES[key]} {cname} – Action {num:03d}"
        note = f'{cname}: {cdesc} Actionaufnahme mit Fahrer/in; nicht für Farbabgleich in Schattenbereichen, aber gut für Bewegungs- und Fahrwerksanmutung.'
    else:
        deg = (num - 1) * 10
        title = f"{PREFIXES[key]} {cname} – 360°-Frame {num:03d}"
        note = (f'Offizieller 360°-Frame {num:03d} von 36 (ca. {deg}° Drehwinkel) der Yamaha-360°-Serie, weißer Hintergrund. '
                'Gleiche Kamera-/Lichtsetzung wie die übrigen Frames; für Formkontrolle aus mehreren Winkeln. '
                f'{cname}: {cdesc}')
    rel = f"{rec['folder']}/images/{rec['dstname']}"
    bilder.append({
        'model': key, 'dst': rec['dstname'], 'title': title, 'note': note,
        'source': rec['url'], 'category': cat, 'pfad': rel,
        'original_datei': rec['label'], 'original_px': [w, h], 'archiv_px': [w, h],
        'bytes': mp.stat().st_size, 'website_hex': chex
    })
    by_model.setdefault(key, []).append(rel)

Q = [
 ('Q1','Herstellerseite EN 2026','WR125R – Yamaha Motor UK','https://www.yamaha-motor.eu/gb/en/motorcycles/125cc/pdp/wr125r/','_quellen/archiv_seiten/en-wr125r-2026.html'),
 ('Q2','Herstellerseite EN 2026','R125 – Yamaha Motor UK','https://www.yamaha-motor.eu/gb/en/motorcycles/125cc/pdp/r125/','_quellen/archiv_seiten/en-r125-2026.html'),
 ('Q3','Herstellerseite EN 2026','MT-125 (2026) – Yamaha Motor UK','https://www.yamaha-motor.eu/gb/en/motorcycles/hyper-naked/pdp/mt-125-2026/','_quellen/archiv_seiten/en-mt-125-2026.html'),
 ('Q4','Herstellerseite EN 2026','XSR125 – Yamaha Motor UK','https://www.yamaha-motor.eu/gb/en/motorcycles/sport-heritage/pdp/xsr125/','_quellen/archiv_seiten/en-xsr125-2026.html'),
 ('Q5','Herstellerseite EN 2026','YZ125 (2026) – Yamaha Motor UK','https://www.yamaha-motor.eu/gb/en/motorcycles/competition/pdp/yz125-2026/','_quellen/archiv_seiten/en-yz125-2026.html'),
 ('Q6','Herstellerseite EN 2026','YZ125 70th Anniversary Edition – Yamaha Motor UK','https://www.yamaha-motor.eu/gb/en/motorcycles/competition/pdp/yz125-70th-anniversary-edition-2026/','_quellen/archiv_seiten/en-yz125-70th-2026.html'),
 ('Q7','Herstellerseite DE 2026','WR125R – Yamaha Motor Deutschland','https://www.yamaha-motor.eu/de/de/motorcycles/adventure/pdp/wr125r/','_quellen/archiv_seiten/de-wr125r-2026.html'),
 ('Q8','Herstellerseite DE 2026','R125 – Yamaha Motor Deutschland','https://www.yamaha-motor.eu/de/de/motorcycles/supersport/pdp/r125/','_quellen/archiv_seiten/de-r125-2026.html'),
 ('Q9','Herstellerseite DE 2026','MT-125 (2026) – Yamaha Motor Deutschland','https://www.yamaha-motor.eu/de/de/motorcycles/hyper-naked/pdp/mt-125-2026/','_quellen/archiv_seiten/de-mt-125-2026.html'),
 ('Q10','Herstellerseite DE 2026','XSR125 – Yamaha Motor Deutschland','https://www.yamaha-motor.eu/de/de/motorcycles/sport-heritage/pdp/xsr125/','_quellen/archiv_seiten/de-xsr125-2026.html'),
 ('Q11','Herstellerseite DE 2026','YZ125 (2026) – Yamaha Motor Deutschland','https://www.yamaha-motor.eu/de/de/motorcycles/competition/pdp/yz125-2026/','_quellen/archiv_seiten/de-yz125-2026.html'),
 ('Q12','Herstellerseite DE 2026','YZ125 70th Anniversary Edition – Yamaha Motor Deutschland','https://www.yamaha-motor.eu/de/de/motorcycles/competition/pdp/yz125-70th-anniversary-edition-2026/','_quellen/archiv_seiten/de-yz125-70th-2026.html'),
 ('Q13','Factsheet EN 2026','WR125R – 2026 WR125 en-GB (PDF)','https://cdn2.yamaha-motor.eu/prod/product-assets/2026/WR125/Factsheets/2026-WR125_en-GB.pdf','_quellen/factsheets/2026-WR125R_en-GB.pdf'),
 ('Q14','Factsheet EN 2026','R125 – 2026 YZF-R125A en-GB (PDF)','https://cdn2.yamaha-motor.eu/prod/product-assets/2026/YZF-R125A/Factsheets/2026-YZF-R125A_en-GB.pdf','_quellen/factsheets/2026-R125_en-GB.pdf'),
 ('Q15','Factsheet EN 2026','MT-125 – 2026 MT125A en (PDF)','https://cdn2.yamaha-motor.eu/prod/product-assets/2026/MT125A/Factsheets/2026-MT125A_en.pdf','_quellen/factsheets/2026-MT-125_en.pdf'),
 ('Q16','Factsheet EN 2026','XSR125 – 2026 XS125 en (PDF)','https://cdn2.yamaha-motor.eu/prod/product-assets/2026/XS125/Factsheets/2026-XS125_en.pdf','_quellen/factsheets/2026-XSR125_en.pdf'),
 ('Q17','Factsheet EN 2026','YZ125 – 2026 YZ125LC en-GB (PDF)','https://cdn2.yamaha-motor.eu/prod/product-assets/2026/YZ125LC/Factsheets/2026-YZ125LC_en-GB.pdf','_quellen/factsheets/2026-YZ125_en-GB.pdf'),
 ('Q18','Factsheet EN 2026','YZ125 70th Anniversary Edition – 2026 YZ125LCSV en-GB (PDF)','https://cdn2.yamaha-motor.eu/prod/product-assets/2026/YZ125LCSV/Factsheets/2026-YZ125LCSV_en-GB.pdf','_quellen/factsheets/2026-YZ125-70th-Anniversary_en-GB.pdf'),
 ('Q19','Offizielles Handbuch 2026','YZ125/YZ125T Owner’s Manual 2026 (PDF, D68-28199-51-E0)','https://cdn2.yamaha-motor.eu/prod/owner-manuals/Motorcycles/PD682819951E_1.pdf','_quellen/handbuecher/YZ125_2026_Owner_Manual_EN.pdf'),
 ('Q20','Yamaha News 16.04.2025','New XSR125 & XSR125 Legacy (Kollektions- und EU5+-Update)','https://www.yamaha-motor.eu/gb/en/news/2025/new-xsr125-and-xsr125-legacy/','_quellen/archiv_seiten/news-2025-xsr125-en.html'),
 ('Q21','Yamaha News 20.10.2026','Next-generation Yamaha MT-125 (2027)','https://www.yamaha-motor.eu/ie/en/news/2026/next-generation-yamaha-mt-125/','_quellen/archiv_seiten/news-2026-next-gen-mt-125-en.html'),
 ('Q22','Yamaha News 22.10.2026','Yamaha 2027 Motorcycles and Scooters: A Bold New Era','https://www.yamaha-motor.eu/gb/en/news/2026/yamaha-2027-motorcycles-and-scooters-a-bold-new-era/','_quellen/archiv_seiten/news-2026-yamaha-2027-lineup-en.html'),
 ('Q23','Herstellerseite EN 2027','MT-125 (2027, aktuell auf der Website am 27.12.2026)','https://www.yamaha-motor.eu/gb/en/motorcycles/hyper-naked/pdp/mt-125/','_quellen/archiv_seiten/en-mt-125-2027.html'),
 ('Q24','Herstellerseite EN 2027','YZ125 (2027, aktuell auf der Website am 27.12.2026)','https://www.yamaha-motor.eu/gb/en/motorcycles/competition/pdp/yz125/','_quellen/archiv_seiten/en-yz125-2027.html'),
 ('Q25','Herstellerseite DE 2027','MT-125 (2027) – Yamaha Motor Deutschland','https://www.yamaha-motor.eu/de/de/motorcycles/hyper-naked/pdp/mt-125/','_quellen/archiv_seiten/de-mt-125-2027.html'),
 ('Q26','Herstellerseite DE 2027','YZ125 (2027) – Yamaha Motor Deutschland','https://www.yamaha-motor.eu/de/de/motorcycles/competition/pdp/yz125/','_quellen/archiv_seiten/de-yz125-2027.html'),
 ('Q27','Factsheet EN 2027','MT-125 – 2027 MT125A en-GB (PDF)','https://cdn2.yamaha-motor.eu/prod/product-assets/2027/MT125A/Factsheets/2027-MT125A_en-GB.pdf','_quellen/factsheets/2027-MT-125_en-GB.pdf'),
 ('Q28','Factsheet EN 2027','YZ125 – 2027 YZ125LC en-GB (PDF)','https://cdn2.yamaha-motor.eu/prod/product-assets/2027/YZ125LC/Factsheets/2027-YZ125LC_en-GB.pdf','_quellen/factsheets/2027-YZ125_en-GB.pdf'),
 ('Q29','Produkt-API (JSON)','Yamaha-Hyperdrive-Produktdaten 2026/2027 (EN + DE) inkl. Farbcodes, Preisen und Bildlisten','https://hyperdrive.yamaha-motor.eu/products/yme-prod-de/slug=mt-125-2026?locale=de-DE','_quellen/api_json/'),
 ('Q30','Sekundärquelle (Service)','2026 Yamaha MT-125 Owner’s Manual – Zusammenfassung (u. a. Reifendruck 180/200 kPa, Kette 30–40 mm, NGK MR8E9, Michelin Pilot Street)','https://ownersmanuals2.com/yamaha/mt-125-2026-owners-manual-112954',''),
 ('Q31','Sekundärquelle (Service)','2026 Yamaha YZF-R125 Owner’s Manual – Auszug (Reifendruck 200/220 kPa, NGK MR8E9)','https://www.notice-facile.com/en/manual/3041019/yamaha+yzf-r125-2026',''),
 ('Q32','Sekundärquelle (Lackcodes)','Yamaha MT-125 / XSR125 / R125 / YZ125 Farbnamen und Lackcodes 2015–2026 (u. a. DPBSE, DPBMC, MDNM6, MNM3, RW)','https://oem-motordecals.com/en/model-history/yamaha-mt125',''),
 ('Q33','Sekundärquelle (JP-Spezifikation)','Yamaha WR125R 2026 – japanische Spezifikation (11 kW/11 Nm, Bodenfreiheit 265 mm)','https://www.yamaha-motor.co.jp/mc/spec-data/secret/wr125r-2026.html',''),
 ('Q34','Sekundärquelle (Modellhistorie)','Yamaha 2026 EICMA-Broschüre „2026 Motorcycles“ (EN)','https://www.yamaha-motor.eu/content/dam/yme/language-masters/en/eicma-2025/digital-brochures/2026_EICMA_MC_BROCHURE_EN.pdf',''),
]
quellen = [{'id': i, 'typ': t, 'titel': ti, 'url': u, 'abruf': '2026-12-27', 'lokal': l} for i,t,ti,u,l in Q]

modelle = [
 {
  'id': 'yamaha-wr125r', 'name': 'Yamaha WR125R', 'seed_name': 'Yamaha WR125R', 'ordner': '01-yamaha-wr125r',
  'katalog': '2026 (EU5+)', 'positionierung': 'Dual-Sport-Enduro im 125er-A1-Segment: 21-Zoll-Vorderrad, 41-mm-Teleskopgabel mit 215 mm Federweg, schmaler Stahlrahmen, 138 kg vollgetankt, 8,1-l-Tank. Die WR125R ist die einzige Enduro der fünf und teilt den VVA-Motor mit R125/MT-125/XSR125, ist aber auf 10,7 kW bei 10.000/min und 11,3 Nm bei 6.500/min abgestimmt.',
  'seiten': {'en': 'https://www.yamaha-motor.eu/gb/en/motorcycles/125cc/pdp/wr125r/', 'de': 'https://www.yamaha-motor.eu/de/de/motorcycles/adventure/pdp/wr125r/'},
  'preis': {'de_uvp_eur': 4999, 'de_hinweis': 'UVP inkl. anfallender Hersteller-Nebenkosten (DE-Website, Stand 27.12.2026); Preis für beide Farben gleich.', 'uk_otr_gbp': 4501, 'stand': '2026-12-27'},
  'farben': [
    {'name': 'Icon Blue', 'website_hex': ['#0A2D82'], 'yamaha_farbcode': 'DPBSE', 'karosserie': 'Blau mit weißen/hellblauen „WR 125R“-Dekoren und schwarzen Kontrastflächen', 'gabel': '41-mm-Teleskopgabel, schwarze Gabelrohre und Gabelbrücken (Fotos)', 'raeder': 'Silberne Drahtspeichenfelgen, silberne Naben, schwarze Reifen (2.75-21 / 4.10-18, Schlauch)', 'schwinge': 'Aluminium-Zweiarmschwinge, silbern (Fotos)', 'auspuff': 'Krümmer metallfarben (Fotos), schwarzer Silencer mit Hitzeschild', 'weitere_details': 'Schwarze Sitzbank, schwarzer Rahmen, silberne Motor-Gehäusedeckel, schwarze Spiegel, bernsteinfarbene Blinker, keine Handschützer.'},
    {'name': 'Yamaha Black', 'website_hex': ['#1B1B1B'], 'yamaha_farbcode': 'YB', 'karosserie': 'Glänzend schwarz mit grauen „WR 125R“-/„YAMAHA“-Dekoren', 'gabel': '41-mm-Teleskopgabel, schwarze Gabelrohre und Gabelbrücken (Fotos)', 'raeder': 'Silberne Drahtspeichenfelgen, silberne Naben, schwarze Reifen (2.75-21 / 4.10-18, Schlauch)', 'schwinge': 'Aluminium-Zweiarmschwinge, schwarz (Fotos)', 'auspuff': 'Dunkler Krümmer, schwarzer Silencer mit Hitzeschild', 'weitere_details': 'Schwarze Sitzbank, schwarzer Rahmen, silberne Motor-Gehäusedeckel, schwarze Spiegel, bernsteinfarbene Blinker, keine Handschützer.'}
  ],
  'technische_daten': {
    'motortyp': '1 Zylinder, 4-Takt, flüssigkeitsgekühlt, SOHC, 4 Ventile', 'hubraum_cm3': 125, 'bohrung_mm': 52.0, 'hub_mm': 58.7,
    'verdichtung': '11,2 : 1', 'ventilsteuerung': 'VVA (Variable Valve Actuation), zwei Einlassnocken', 'gemischaufbereitung': 'Elektronische Kraftstoffeinspritzung (EU5+, zwei Katalysatoren, O2-Sensor, Evaporationssystem)',
    'leistung': '10,7 kW (14,5 PS) @ 10.000/min', 'drehmoment': '11,3 Nm @ 6.500/min', 'kupplung': 'Ölbad, Mehrscheiben', 'getriebe': '6-Gang, konstanter Eingriff, Fußschaltung', 'endantrieb': 'Kette',
    'start': 'Elektrostarter', 'zündung': 'TCI', 'kuehlung': 'Flüssigkeit', 'verbrauch': '2,3 L/100 km (WMTC)', 'co2': '55 g/km',
    'rahmen': 'Semi-Double-Cradle-Rahmen aus Stahl', 'gabel': 'Teleskopgabel, Ø 41 mm, 215 mm Federweg', 'federbein': 'Umlenkung (Link), Monoshock, 187 mm Federweg', 'schwinge': 'Aluminium-Zweiarmschwinge (Hinterrad)',
    'bremsen_vorne': 'Hydraulische Einscheibenbremse Ø 267 mm, Zweikolben-Sattel, Single-Channel-ABS', 'bremsen_hinten': 'Hydraulische Einscheibenbremse Ø 220 mm, Einkolben-Sattel',
    'reifen_vorne': '2.75-21 45P, Schlauch', 'reifen_hinten': '4.10-18 59P, Schlauch', 'radtyp': 'Drahtspeichenräder, 21 Zoll vorn / 18 Zoll hinten',
    'lenkkopfwinkel': '28°20′', 'nachlauf_mm': 117, 'laenge_mm': 2160, 'breite_mm': 840, 'hoehe_mm': 1195, 'sitzhoehe_mm': 875, 'radstand_mm': 1430, 'bodenfreiheit_mm': 240,
    'gewicht_fahrfertig_kg': 138, 'tank_l': 8.1, 'oel_wechsel_l': 1.1, 'instrument': 'LCD-Multifunktionsdisplay, MyRide-App-Anbindung (keine Navigation)', 'beleuchtung': 'LED-Scheinwerfer, LED-Rücklicht, Blinker mit bernsteinfarbener Linse (Fotos)',
    'service_sec': {'zuendkerze': 'NGK MR8E9, 0,8–0,9 mm (Plattformwert; nicht im WR-Factsheet genannt)', 'reifendruck': 'nicht im 2026er-Factsheet; siehe Handbuch/Händler', 'kette': 'nicht im 2026er-Factsheet; siehe Handbuch/Händler'}
  },
  'ausstattung': ['VVA-Motor mit 10,7 kW', 'Single-Channel-ABS vorn', '21-/18-Zoll-Drahtspeichenräder mit grobem Dual-Sport-Profil', 'Flache Sitzbank und breite Fußrasten für Stehend-/Sitzend-Fahren', 'LCD-Instrument mit MyRide', 'LED-Scheinwerfer', '8,1-l-Tank, ca. 320 km Reichweite laut Yamaha (WMTC)', 'Soziusfußrasten und Haltegriffe'],
  'merkmale_fuer_3d': [
    'Enduro-Silhouette: hoher Frontfender, 21-Zoll-Vorderrad, schmaler Tank/Kühlerbereich, flache lange Sitzbank, hochgezogenes Heck.',
    'Rahmen: schwarzer Semi-Double-Cradle-Stahlrahmen; Motor mittragend; silberne Motor-Gehäusedeckel als Kontrast.',
    'Gabel: klassische 41-mm-Teleskopgabel (keine USD), bei beiden Farben schwarze Rohre und Gabelbrücken, keine Faltenbälge.',
    'Räder: Drahtspeichenfelgen mit silbernen Felgen/Naben; grobes Stollenprofil (2.75-21 vorn, 4.10-18 hinten); Speichenzahl aus Foto auszählen (nicht offiziell).',
    'Bremsen: vorn 267-mm-Scheibe mit Zweikolben-Sattel und ABS-Ring, hinten 220-mm-Scheibe; runde Scheiben mit Bohrungen (Fotos).',
    'Auspuff: Krümmer vorn rechts, schwarzer zylindrischer Silencer rechts unter dem Heck mit Hitzeschild.',
    'Heck: schlanker Heckfender mit Kennzeichenträger, Blinkern am Stiel, Soziusrasten und schwarzen Haltegriffen.',
    'Front: rundlicher LED-Scheinwerfer in schwarzer Maske, kleine Blinker mit bernsteinfarbener Linse, schmale schwarze Spiegel, keine Handschützer.',
    'Farbvarianten: Gabel bei beiden schwarz; Schwinge bei Icon Blue silbern, bei Yamaha Black schwarz; Icon Blue mit blauer Karosserie, Yamaha Black mit schwarzer (jeweils aus Fotos).'
  ],
  'konflikte': ['EU-Factsheet 2026 nennt 10,7 kW/11,3 Nm und 240 mm Bodenfreiheit; die japanische Yamaha-Spezifikation 2026 nennt 11 kW/11 Nm und 265 mm Bodenfreiheit. Für EU/DE gilt das Factsheet.', 'Schwingenfarbe (Icon Blue silbern, Yamaha Black schwarz) und schwarze Gabel nur aus Fotos abgeleitet; das Datenblatt nennt keine Farben.'],
  'unsicherheiten': ['Speichenzahl, Felgenbreite und Reifenmarke nicht offiziell genannt.', 'ABS-Hersteller und Sattelhersteller nicht genannt.', 'Handschutz nicht serienmäßig (Fotos ohne); Zubehör möglich.'],
  'bilder': by_model.get('wr125r', [])
 },
 {
  'id': 'yamaha-r125', 'name': 'Yamaha R125', 'seed_name': 'Yamaha R125', 'ordner': '02-yamaha-r125',
  'katalog': '2026 (EU5+)', 'positionierung': 'Supersport-Topmodell der 125er-Klasse: vollverkleidete R-Serie mit 5-Zoll-TFT, Bluetooth/MyRide, Traction Control, A&S-Kupplung, 41-mm-KYB-USD-Gabel, 292-mm-Vorderradbremse, 141 kg. 2026 mit neuen Graphics und 70th-Anniversary-Lackierung.',
  'seiten': {'en': 'https://www.yamaha-motor.eu/gb/en/motorcycles/125cc/pdp/r125/', 'de': 'https://www.yamaha-motor.eu/de/de/motorcycles/supersport/pdp/r125/'},
  'preis': {'de_uvp_eur': 6149, 'de_uvp_anniversary_eur': 6299, 'de_hinweis': 'UVP inkl. 350 € Hersteller-Nebenkosten (Fahrzeugpreis 5.799 € + 350 €; Anniversary White 6.299 €).', 'uk_otr_gbp': 5501, 'uk_anniversary_gbp': 5651, 'stand': '2026-12-27'},
  'farben': [
    {'name': 'Icon Blue', 'website_hex': ['#333399'], 'yamaha_farbcode': 'DPBMC', 'karosserie': 'Tiefblau mit hellblauen/weißen Racing-Dekoren, schwarze Unterverkleidung', 'gabel': '41-mm-USD-Gabel, goldene Rohre', 'raeder': 'Blaue Gussräder, 5 Y-förmig geteilte Speichen (10 Felgenanschlüsse, aus Fotos gezählt)', 'schwinge': 'Schwarz', 'auspuff': 'Schwarz, Endkappe schwarz', 'weitere_details': 'Schwarze Sitzbank, schwarzer Rahmen, klares/getöntes Windschild, LED-Scheinwerfer mittig plus zwei LED-Positionslichter.'},
    {'name': 'Tech Black', 'website_hex': ['#000000'], 'yamaha_farbcode': 'MDNM6', 'karosserie': 'Glänzend schwarz mit grau/weißen Dekoren', 'gabel': '41-mm-USD-Gabel, goldene Rohre', 'raeder': 'Schwarze Gussräder, 5 Y-förmig geteilte Speichen (10 Felgenanschlüsse, aus Fotos gezählt)', 'schwinge': 'Schwarz', 'auspuff': 'Schwarz, Endkappe schwarz', 'weitere_details': 'Schwarze Sitzbank, schwarzer Rahmen, dunkel getöntes Windschild, LED-Scheinwerfer mittig plus zwei LED-Positionslichter.'},
    {'name': 'Anniversary White', 'website_hex': ['#F8F7F7'], 'yamaha_farbcode': 'BWP1', 'karosserie': 'Weiß mit roten Flächen an Front, Tank und Heck (Yamaha 70th Anniversary), schwarze Unterverkleidung', 'gabel': '41-mm-USD-Gabel, goldene Rohre', 'raeder': 'Schwarze Gussräder, 5 Y-förmig geteilte Speichen (10 Felgenanschlüsse, aus Fotos gezählt)', 'schwinge': 'Schwarz', 'auspuff': 'Schwarz, Endkappe schwarz', 'weitere_details': 'Schwarze Sitzbank, schwarzer Rahmen, dunkel getöntes Windschild, LED-Scheinwerfer mittig plus zwei LED-Positionslichter; 70th-Anniversary-Dekore.'}
  ],
  'technische_daten': {
    'motortyp': '1 Zylinder, 4-Takt, flüssigkeitsgekühlt, SOHC, 4 Ventile', 'hubraum_cm3': 125, 'bohrung_mm': 52.0, 'hub_mm': 58.7,
    'verdichtung': '11,2 : 1', 'ventilsteuerung': 'VVA (Variable Valve Actuation)', 'gemischaufbereitung': 'Kraftstoffeinspritzung (EU5+)',
    'leistung': '11,0 kW (15,0 PS) @ 10.000/min', 'drehmoment': '11,5 Nm @ 8.000/min', 'kupplung': 'Ölbad, Mehrscheiben, Assist & Slipper (A&S)', 'getriebe': '6-Gang, konstanter Eingriff', 'endantrieb': 'Kette',
    'start': 'Elektrostarter', 'zündung': 'TCI (digital)', 'kuehlung': 'Flüssigkeit', 'verbrauch': '2,1 L/100 km', 'co2': '47 g/km',
    'rahmen': 'Diamond-Rahmen (Deltabox-Bauweise; Werkstoff nicht im Factsheet genannt, Fachquellen: Stahl)', 'gabel': 'Upside-Down-Teleskopgabel, Ø 41 mm, KYB, 130 mm Federweg, nicht einstellbar (Fachquellen)', 'federbein': 'Umlenkung (Link), Monoshock, 110 mm Federweg', 'schwinge': 'Aluminium-Zweiarmschwinge (Fachquellen; Factsheet nennt nur „Swingarm“)',
    'bremsen_vorne': 'Hydraulische Einscheibenbremse Ø 292 mm, radial montierter Sattel (Fachquellen; Factsheet nennt keine Sattelbauart)', 'bremsen_hinten': 'Hydraulische Einscheibenbremse Ø 220 mm',
    'reifen_vorne': '100/80-17 M/C (schlauchlos)', 'reifen_hinten': '140/70-17 M/C (schlauchlos)', 'radtyp': 'Gussräder, 17 Zoll, 5 Y-förmig geteilte Speichen',
    'lenkkopfwinkel': '26°', 'nachlauf_mm': 95, 'laenge_mm': 1990, 'breite_mm': 715, 'hoehe_mm': 1145, 'sitzhoehe_mm': 820, 'radstand_mm': 1325, 'bodenfreiheit_mm': 160,
    'gewicht_fahrfertig_kg': 141, 'tank_l': 11.0, 'oel_wechsel_l': 1.05, 'instrument': '5-Zoll-TFT-Farbdisplay, Street-/Track-Themes, Bluetooth + MyRide (Navigation, Anrufe, Musik)', 'beleuchtung': 'Zentraler LED-Scheinwerfer, zwei LED-Positionslichter (R7-Stil), LED-Rücklicht, Blinker an der Verkleidung (Fotos: klar/schwarz)',
    'fahrhilfen': 'Traction Control System (TCS), Assist & Slipper-Kupplung, vorgerüstet für optionalen Quickshifter (Website-Angabe; im archivierten Factsheet nicht aufgeführt)', 'service_sec': {'zuendkerze': 'NGK MR8E9, 0,8–0,9 mm (Plattformwert; Sekundärquelle)', 'reifendruck': '200 kPa vorn / 220 kPa hinten (Sekundärquelle notice-facile 2026)', 'kette': '30–40 mm Durchhang (Plattformwert; Sekundärquelle)'}
  },
  'ausstattung': ['5-Zoll-Farb-TFT mit Street-/Track-Theme und programmierbarem Schaltblitz', 'Bluetooth/MyRide mit Turn-by-Turn-Navigation, Wetter, Anrufen, Musik', 'Traction Control', 'Assist & Slipper-Kupplung', 'Vorgerüstet für optionalen Quickshifter (Website-Angabe)', 'R1-Typ Gabelbrücke und Schalter', 'R7-inspirierte LED-Front mit zentralem Scheinwerfer und zwei Positionslichtern', '41-mm-KYB-USD-Gabel', '292-mm-Vorderradbremse'],
  'merkmale_fuer_3d': [
    'Vollverkleideter Supersport-Look mit großer, spitzer Frontmaske, M-förmiger Nase, zentralem LED-Projektor und zwei schmalen LED-Positionslichtern.',
    'Verkleidung: Ober-/Seitenverkleidung mit großen Lufteinlässen neben dem Scheinwerfer, schwarze Unterverkleidung mit Kühleröffnung, schmaler Heckbürzel mit LED-Rücklicht und Kennzeichenträger.',
    'Tank: hoch bauender Kraftstofftank unter der Verkleidung; Sitzbank flach mit Fahrer-/Soziusstufe; Clip-On-Lenker über der oberen Gabelbrücke.',
    'Gabel: goldene 41-mm-USD-Gabel; Gabelbrücken schwarz; Vorderrad mit 5 Y-Speichen und 292-mm-Scheibe (ABS-Ring sichtbar).',
    'Rahmen: Deltabox-/Diamond-Rahmen, überwiegend von Verkleidung verdeckt; schwarze Alu-Schwinge mit Kettenführung.',
    'Auspuff: schwarzer Endschalldämpfer rechts unten mit schwarzer Endkappe, Krümmer unter dem Motor.',
    'Spiegel: in die Verkleidung integriert, schwarz; Blinker klein an der Verkleidung (Fotos).',
    'Räder: vorn 100/80-17, hinten 140/70-17; 5 Y-förmige Guss-Speichen; drei Farbvarianten mit klaren Kontrasten (Icon Blue, Tech Black, Anniversary White).'
  ],
  'konflikte': ['Rahmenwerkstoff: Yamaha nennt „Diamond“; Fachquellen nennen überwiegend Stahl-Deltabox. Für 3D ist der Rahmen schwarz lackiert; der Werkstoff ist nicht sichtbar.', 'Sattelbauart (radial) und ABS sind in den Yamaha-Factsheets nicht ausdrücklich genannt, in Fachquellen/Händlerdaten aber radial bzw. ABS.', 'Anniversary White: Website-Swatch #F8F7F7, tatsächlich perl-/metallic-weiß mit roten Flächen; Website-Hex ist kein Lackton.'],
  'unsicherheiten': ['Rahmen-/Schwingenwerkstoff nicht offiziell im Factsheet.', 'Reifenmarke ab Werk nicht im Factsheet (Fachquellen nennen Michelin Pilot Street).', 'Felgenbreite und -offset nicht veröffentlicht.'],
  'bilder': by_model.get('r125', [])
 },
 {
  'id': 'yamaha-mt-125', 'name': 'Yamaha MT-125', 'seed_name': 'Yamaha MT-125', 'ordner': '03-yamaha-mt-125',
  'katalog': '2026 (EU5+); 2027 bereits auf der Website (Facelift)', 'positionierung': 'Hyper-Naked-Einstieg: nackte, mass-forward gestylte 125er mit 41-mm-USD-Gabel, 140er-Hinterreifen, Alu-Schwinge, 5-Zoll-TFT und Traction Control; 138 kg, 10 l Tank, 810 mm Sitzhöhe. Für 2027 mit neuem Tank, strukturierten Texturpaneelen, schmaler Frontmaske und LED-Blinkern überarbeitet (142 kg).',
  'seiten': {'en': 'https://www.yamaha-motor.eu/gb/en/motorcycles/hyper-naked/pdp/mt-125-2026/', 'de': 'https://www.yamaha-motor.eu/de/de/motorcycles/hyper-naked/pdp/mt-125-2026/', 'en_2027': 'https://www.yamaha-motor.eu/gb/en/motorcycles/hyper-naked/pdp/mt-125/', 'de_2027': 'https://www.yamaha-motor.eu/de/de/motorcycles/hyper-naked/pdp/mt-125/'},
  'preis': {'de_uvp_eur': 5849, 'de_hinweis': '2026er UVP inkl. 350 € Hersteller-Nebenkosten (DE-Website). 2027er Modell: 5.949 € inkl. 350 €.', 'uk_otr_gbp': 5301, 'preis_2027_de_eur': 5949, 'stand': '2026-12-27'},
  'farben': [
    {'name': 'Ice Storm', 'website_hex': ['#959595'], 'yamaha_farbcode': 'MLNM4', 'karosserie': 'Silberweißes Tank-/Frontpaneel mit blauen/cyanfarbenen Dekoren, schwarze Seitenteile und Sitzbank', 'gabel': '41-mm-USD-Gabel, schwarz', 'raeder': 'Blaue Gussräder, 5 Y-förmig geteilte Speichen (10 Felgenanschlüsse)', 'schwinge': 'Silberne Aluminium-Schwinge', 'auspuff': 'Schwarzer Auspuff mit Carbon-Optik-Endkappe und Hitzeschild', 'weitere_details': 'Schwarzer Rahmen, silberne Fußrastenhalter, runde schwarze Spiegel, bernsteinfarbene Blinker (2026), Doppel-Positionsleuchten + zentraler LED-Scheinwerfer.'},
    {'name': 'Icon Blue', 'website_hex': ['#333399'], 'yamaha_farbcode': 'DPBMC', 'karosserie': 'Blaue Tankverkleidung, blauer Frontfender und blaues Heck mit cyan/weißen Dekoren; schwarze Seitenteile', 'gabel': '41-mm-USD-Gabel, schwarz', 'raeder': 'Blaue Gussräder, 5 Y-förmig geteilte Speichen (10 Felgenanschlüsse)', 'schwinge': 'Silberne Aluminium-Schwinge', 'auspuff': 'Schwarzer Auspuff mit Carbon-Optik-Endkappe', 'weitere_details': 'Schwarzer Rahmen, schwarze Sitzbank, silberne Fußrastenhalter, runde schwarze Spiegel, bernsteinfarbene Blinker (2026).'},
    {'name': 'Tech Black', 'website_hex': ['#000000'], 'yamaha_farbcode': 'MDNM6', 'karosserie': 'Schwarz/anthrazit mit dunkelgrauen Dekoren, komplett schwarze Anbauteile', 'gabel': '41-mm-USD-Gabel, schwarz', 'raeder': 'Schwarze Gussräder, 5 Y-förmig geteilte Speichen (10 Felgenanschlüsse)', 'schwinge': 'Schwarze Aluminium-Schwinge (Fotos)', 'auspuff': 'Schwarzer Auspuff mit Carbon-Optik-Endkappe', 'weitere_details': 'Schwarzer Rahmen, schwarze Sitzbank, silberne Fußrastenhalter, runde schwarze Spiegel, bernsteinfarbene Blinker (2026).'}
  ],
  'technische_daten': {
    'motortyp': '1 Zylinder, 4-Takt, flüssigkeitsgekühlt, SOHC, 4 Ventile', 'hubraum_cm3': 125, 'bohrung_mm': 52.0, 'hub_mm': 58.7,
    'verdichtung': '11,2 : 1', 'ventilsteuerung': 'VVA (Variable Valve Actuation), zwei Einlassnocken', 'gemischaufbereitung': 'Elektronische Kraftstoffeinspritzung (EU5+)',
    'leistung': '11,0 kW (15 PS) @ 10.000/min', 'drehmoment': '11,5 Nm @ 8.000/min', 'kupplung': 'Ölbad, Mehrscheiben, Assist & Slipper (A&S)', 'getriebe': '6-Gang, konstanter Eingriff', 'endantrieb': 'Kette',
    'start': 'Elektrostarter', 'zündung': 'TCI', 'kuehlung': 'Flüssigkeit', 'verbrauch': '2,0 L/100 km', 'co2': '47 g/km',
    'rahmen': 'Diamond-Rahmen, Deltabox-inspiriert (Stahlbauweise; schwarz lackiert)', 'gabel': 'Upside-Down-Teleskopgabel, Ø 41 mm, 130 mm Federweg', 'federbein': 'Umlenkung (Link), Monoshock, 110 mm Federweg', 'schwinge': 'Aluminium-Zweiarmschwinge (offiziell)',
    'bremsen_vorne': 'Hydraulische Einscheibenbremse Ø 292 mm, radial montierter Sattel', 'bremsen_hinten': 'Hydraulische Einscheibenbremse Ø 220 mm',
    'reifen_vorne': '100/80-17 M/C 52S, schlauchlos', 'reifen_hinten': '140/70-17 M/C 66S, schlauchlos', 'radtyp': 'Gussräder, 17 Zoll, 5 Y-förmig geteilte Speichen',
    'lenkkopfwinkel': '26°', 'nachlauf_mm': 95, 'laenge_mm': 1960, 'breite_mm': 800, 'hoehe_mm': 1065, 'sitzhoehe_mm': 810, 'radstand_mm': 1325, 'bodenfreiheit_mm': 160,
    'gewicht_fahrfertig_kg': 138, 'tank_l': 10.0, 'oel_wechsel_l': 1.05, 'instrument': '5-Zoll-Farb-TFT, drei Themes, Bluetooth/MyRide mit Turn-by-Turn-Navigation, Nachrichten, Musik', 'beleuchtung': 'Zentraler LED-Scheinwerfer mit zwei Positionlichtern (Twin-Eye), LED-Rücklicht, Blinker 2026 bernsteinfarben (Fotos); 2027 LED-Blinker',
    'fahrhilfen': 'Traction Control System (TCS), Assist & Slipper-Kupplung', 'service_sec': {'zuendkerze': 'NGK MR8E9, 0,8–0,9 mm (2026er-Handbuch, Sekundärquelle)', 'reifendruck': '180 kPa vorn / 200 kPa hinten solo; 180/225 kPa mit Sozius (2026er-Handbuch, Sekundärquelle)', 'kette': '30–40 mm Durchhang (2026er-Handbuch, Sekundärquelle)', 'oelwechsel': '0,85 L ohne / 0,95 L mit Ölfilter (2026er-Handbuch, Sekundärquelle)', 'batterie': 'YTZ6V, 12 V 5,0 Ah (Plattformwert)'}
  },
  'ausstattung': ['EU5+-Motor mit VVA', '5-Zoll-Farb-TFT mit drei Themes', 'Bluetooth/MyRide mit Navigation', 'Traction Control', 'Assist & Slipper-Kupplung', '41-mm-USD-Gabel', 'Radial montierter Vorderradsattel, 292-mm-Scheibe', 'Aluminium-Schwinge', '140er-Hinterreifen', 'Mass-Forward-Design mit Twin-Eye-Front'],
  'merkmale_fuer_3d': [
    'Nackte, mass-forward Silhouette: kurz wirkender, steil stehender Tank vor dem Fahrer, tiefe Sitzmulde, kurzes hochgezogenes Heck.',
    'Front 2026: zentrale LED-Einheit, flankiert von zwei schmalen, schräg nach oben laufenden LED-Positionslichtern; kleine schwarze Bugmaske, runde Spiegel, breiter Lenker.',
    'Seitenverkleidung: geschwungene Tank-/Radiator-Spoiler mit „MT“-Prägung; Rahmen und Motor schwarz; Alu-Schwinge je Farbe silber/schwarz.',
    'Auspuff: kurzer, dickbauchiger schwarzer Endtopf rechts mit Carbon-Optik-Endkappe und Hitzeschild; Krümmer unter dem Motor.',
    'Räder: 17 Zoll Guss, 5 Y-förmig geteilte Speichen; 100/80-17 vorn, 140/70-17 hinten; 292-mm-Vorderradscheibe mit Radial-Sattel.',
    'Farbdetails 2026: Ice Storm = silberweißer Tank + blaue Felgen; Icon Blue = blaue Karosserie + blaue Felgen; Tech Black = schwarz/anthrazit + schwarze Felgen.',
    '2027 nicht mit 2026 verwechseln: neuer Tank mit „125“-Grafik, strukturierte dunkle Texturpaneele, getönte dunkle Frontmaske, blade-förmige LED-Lichter, LED-Blinker, rote Felgen bei Redline White; das Factsheet nennt eine schlankere Silhouette, aber keine einzelne neue Sitzbank.'
  ],
  'konflikte': ['Die Collage zeigt eine rote MT-125; 2026 gibt es offiziell nur Ice Storm, Icon Blue und Tech Black. Eine rote Serienlackierung ist für 2026 nicht belegt.', 'Die Yamaha-Website zeigt am 27.12.2026 bereits die 2027er MT-125 (Facelift) mit 142 kg und 4 Farben; die 2026er Seite ist weiterhin abrufbar.', 'Leistung: 11,0 kW entsprechen 14,75 PS; Yamaha schreibt gerundet „15 PS“.'],
  'unsicherheiten': ['Schwingenfarbe bei Tech Black nur aus Foto (schwarz) abgeleitet.', 'Handbuchangaben (Reifendruck, Kette, Öl) für 2026 MT-125 aus Sekundärquelle, nicht als offizielles PDF archiviert.', 'Blinker 2026: bernsteinfarbene Linse; 2027 ausdrücklich LED.'],
  'bilder': by_model.get('mt-125', []),
  'ausblick_2027': {'ordner': '_ausblick-2027/mt-125', 'beschreibung': 'MT-125 2027: Facelift mit neuem Tank, strukturierten dunklen Texturpaneelen, schmaler scharfkantiger Frontmaske mit dunkel getöntem Transparentteil und blade-förmigen LED-Positionslichtern, LED-Blinkern und 4 Farben (Ice Storm, Redline White, Icon Blue, Tech Black; archiviert: Redline White und Ice Storm). Motor/Chassis laut Factsheet unverändert, 142 kg (2026: 138 kg), 5.949 € DE. Nicht Teil der Collage.', 'bilder': by_model.get('mt-125-2027', [])}
 },
 {
  'id': 'yamaha-xsr125', 'name': 'Yamaha XSR125', 'seed_name': 'Yamaha XSR125', 'ordner': '04-yamaha-xsr125',
  'katalog': '2026 (EU5+)', 'positionierung': 'Sport-Heritage-/Neo-Retro-Modell: runder LED-Scheinwerfer, rundes LCD-Instrument, Blockprofil-Reifen, 37-mm-USD-Gabel, 10-Speichen-Alufelgen, 140 kg, 815 mm Sitzhöhe. Technisch auf MT-125/R125-Basis, optisch eigenständig.',
  'seiten': {'en': 'https://www.yamaha-motor.eu/gb/en/motorcycles/sport-heritage/pdp/xsr125/', 'de': 'https://www.yamaha-motor.eu/de/de/motorcycles/sport-heritage/pdp/xsr125/'},
  'preis': {'de_uvp_eur': 5449, 'de_hinweis': 'UVP inkl. 350 € Hersteller-Nebenkosten (Fahrzeugpreis 5.099 € + 350 €); alle drei Farben gleich.', 'uk_otr_gbp': 5001, 'stand': '2026-12-27'},
  'farben': [
    {'name': 'Legend White', 'website_hex': ['#ffffff'], 'yamaha_farbcode': 'RW', 'karosserie': 'Perlweißer Tank mit rotem „YAMAHA“-Rechtecklogo; rote Seitendeckel, roter Frontfender, rote Heckabdeckung', 'gabel': '37-mm-USD-Gabel, schwarz', 'raeder': 'Schwarze 10-Speichen-Gussräder (5 Y-Paare), Blockprofil-Reifen 110/70-17 vorn, 140/70-17 hinten', 'schwinge': 'Schwarz', 'auspuff': 'Schwarzer Endschalldämpfer mit gelochtem Hitzeschild, schwarzer Krümmer', 'weitere_details': 'Runder LED-Scheinwerfer mit silbernem Ring, runde schwarze Spiegel, schwarze Sitzbank, bernsteinfarbene Blinker, schwarzer Rahmen/Motor.'},
    {'name': 'Lunar Grey', 'website_hex': ['#92918F'], 'yamaha_farbcode': 'MNM3', 'karosserie': 'Matt dunkelgrauer Tank/Seitendeckel mit goldfarbenem „YAMAHA“-Schriftzug und goldener XSR-Plakette', 'gabel': '37-mm-USD-Gabel, schwarz', 'raeder': 'Schwarze 10-Speichen-Gussräder (5 Y-Paare), Blockprofil-Reifen 110/70-17 / 140/70-17', 'schwinge': 'Schwarz', 'auspuff': 'Schwarzer Endschalldämpfer mit gelochtem Hitzeschild', 'weitere_details': 'Runder LED-Scheinwerfer, runde schwarze Spiegel, schwarze Sitzbank, bernsteinfarbene Blinker, schwarzer Rahmen/Motor; nahezu komplett schwarz gehalten.'},
    {'name': 'Yamaha Blue', 'website_hex': ['#333399'], 'yamaha_farbcode': 'DPBMC', 'karosserie': 'Tiefblauer Tank/Seitenteile, blauer Frontfender und blaues Heck mit gelbem Diagonstreifen und weißem „YAMAHA“-Logo', 'gabel': '37-mm-USD-Gabel, schwarz', 'raeder': 'Goldbronzefarbene 10-Speichen-Gussräder (5 Y-Paare), Blockprofil-Reifen 110/70-17 / 140/70-17', 'schwinge': 'Schwarz', 'auspuff': 'Schwarzer Endschalldämpfer mit gelochtem Hitzeschild', 'weitere_details': 'Runder LED-Scheinwerfer mit silbernem Ring, runde schwarze Spiegel, schwarze Sitzbank, bernsteinfarbene Blinker, schwarzer Rahmen/Motor, goldfarbene Felgen als Highlight.'}
  ],
  'technische_daten': {
    'motortyp': '1 Zylinder, 4-Takt, flüssigkeitsgekühlt, SOHC, 4 Ventile', 'hubraum_cm3': 124, 'bohrung_mm': 52.0, 'hub_mm': 58.6,
    'verdichtung': '11,2 : 1', 'ventilsteuerung': 'VVA (Variable Valve Actuation)', 'gemischaufbereitung': 'Elektronische Kraftstoffeinspritzung (EU5+)',
    'leistung': '11,0 kW @ 10.000/min (15 PS)', 'drehmoment': '11,5 Nm @ 8.000/min', 'kupplung': 'Ölbad, Mehrscheiben', 'getriebe': '6-Gang, konstanter Eingriff', 'endantrieb': 'Kette',
    'start': 'Elektrostarter', 'zündung': 'TCI', 'kuehlung': 'Flüssigkeit', 'verbrauch': '2,1 L/100 km', 'co2': '47 g/km',
    'rahmen': 'Diamond-Rahmen (Deltabox-Bauweise; Stahl, schwarz)', 'gabel': 'Upside-Down-Teleskopgabel, Ø 37 mm, 130 mm Federweg, schwarz', 'federbein': 'Umlenkung (Link), Monoshock, 110 mm Federweg', 'schwinge': 'Zweiarmschwinge, schwarz',
    'bremsen_vorne': 'Hydraulische Einscheibenbremse Ø 267 mm', 'bremsen_hinten': 'Hydraulische Einscheibenbremse Ø 220 mm',
    'reifen_vorne': '110/70-17 (Blockprofil, schlauchlos)', 'reifen_hinten': '140/70-17 (Blockprofil, schlauchlos)', 'radtyp': 'Gussräder, 17 Zoll, 10 Speichen (5 Y-förmig geteilte Speichen)',
    'lenkkopfwinkel': '26°', 'nachlauf_mm': 95, 'laenge_mm': 1960, 'breite_mm': 800, 'hoehe_mm': 1065, 'sitzhoehe_mm': 815, 'radstand_mm': 1330, 'bodenfreiheit_mm': 160,
    'gewicht_fahrfertig_kg': 140, 'tank_l': 10.0, 'oel_wechsel_l': 1.05, 'instrument': 'Rundes LCD-Instrument (kreisrund, zentral)', 'beleuchtung': 'Runder LED-Scheinwerfer, rundes/kompaktes LED-Rücklicht, bernsteinfarbene Blinker (Fotos)',
    'service_sec': {'zuendkerze': 'NGK MR8E9 (Sekundärquelle)', 'reifendruck': '180 kPa vorn / 200 kPa hinten solo (Sekundärquelle, 26/29 psi)', 'kette': '30–40 mm Durchhang (Plattformwert; Sekundärquelle)'}
  },
  'ausstattung': ['Runder LED-Scheinwerfer und rundes LED-Rücklicht', 'Kreisrundes LCD-Instrument', '37-mm-USD-Gabel', 'Deltabox-Rahmen', '10-Speichen-Alufelgen mit Blockprofil-Reifen', 'EU5+-Motor mit VVA', 'Flache Sitzbank im Retro-Stil'],
  'merkmale_fuer_3d': [
    'Neo-Retro-Silhouette: großer runder Scheinwerfer mit silbernem Ring, runde Spiegel, runder Instrumententopf, breiter Lenker, flache Sitzbank, kurzes Heck.',
    'Tank: klassisch runde Tropfenform mit seitlicher Einbuchtung, YAMAHA-Schriftzug/Rechtecklogo je Farbe; Seitendeckel mit runden XSR-Prägeelementen.',
    'Rahmen: schwarz lackierter Deltabox-/Diamond-Rahmen; Motor schwarz; Krümmer/Vorschalldämpfer schwarz unter dem Motor, Endtopf rechts mit aufgesetztem, gelochtem Hitzeschild.',
    'Gabel: 37-mm-USD-Gabel (dünner als R125/MT-125 mit 41 mm), komplett schwarz; Vorderrad 110/70-17 mit 267-mm-Scheibe und axialem Sattel (Fotos).',
    'Räder: 10 Speichen (5 Y-Paare), Felgen je Farbe goldbronze (Yamaha Blue) oder schwarz (Legend White, Lunar Grey); Blockprofil-Reifen (nicht Semi-Slick).',
    'Farbhighlights: Yamaha Blue mit gelbem Tankstreifen und Goldfelgen; Legend White mit roten Seitendeckeln/Fender/Heck und rotem YAMAHA-Logo; Lunar Grey mit Gold-Schriftzug und sonst schwarz.',
    'Achtung Symmetrie: runder Scheinwerfer, Blinker am Gabelholm, keine Verkleidung; Kühler seitlich sichtbar; Soziusrasten und Haltegriff schwarz.'
  ],
  'konflikte': ['Yamaha-Website-Titel nennt „2024“ (Metadaten), Produktdaten und Factsheet sind 2026 (EU5+). Es gilt 2026.', 'EU-Daten (140 kg, 815 mm Sitz, 1330 mm Radstand, 1960 mm Länge) weichen von der japanischen XSR125-Spezifikation ab (137 kg, 810 mm, 1325 mm, 2030 mm). Für EU/DE gelten die EU-Werte.', 'Fachquellen nennen unterschiedliche Reifendrücke (180/200 kPa); das Yamaha-Factsheet enthält keinen Reifendruck.'],
  'unsicherheiten': ['ABS serienmäßig? Das Yamaha-Factsheet nennt kein ABS; Fotos zeigen einen ABS-Ring. Vor 3D/Website beim Händler bestätigen.', 'Kupplung: Factsheet nennt nur „Wet, Multiple Disc“; A&S-Kupplung nicht ausdrücklich genannt.', 'Felgenbreite und Reifenmarke nicht im Factsheet.'],
  'bilder': by_model.get('xsr125', [])
 },
 {
  'id': 'yamaha-yz125', 'name': 'Yamaha YZ125', 'seed_name': 'Yamaha YZ125', 'ordner': '05-yamaha-yz125',
  'katalog': '2026 (2-Takt-Motocross); 2027 auf der Website', 'positionierung': 'Reines Motocross-Rennmotorrad mit 125-cm³-Zweitaktmotor, YPVS, Keihin-PWK38S-Vergaser, Kickstarter, Premix (1:30), 6-Gang-Getriebe, KYB-Fahrwerk mit 300/315 mm Federweg, 96 kg, 980 mm Sitzhöhe, 21-/19-Zoll-Drahtspeichenrädern. Kein Straßenmotorrad (nur Wettbewerb).',
  'seiten': {'en': 'https://www.yamaha-motor.eu/gb/en/motorcycles/competition/pdp/yz125-2026/', 'de': 'https://www.yamaha-motor.eu/de/de/motorcycles/competition/pdp/yz125-2026/', 'en_2027': 'https://www.yamaha-motor.eu/gb/en/motorcycles/competition/pdp/yz125/', 'de_2027': 'https://www.yamaha-motor.eu/de/de/motorcycles/competition/pdp/yz125/'},
  'preis': {'de_uvp_eur': 8699, 'de_hinweis': 'UVP inkl. anfallender Hersteller-Nebenkosten (DE-Website, Stand 27.12.2026); 70th Anniversary Edition 8.899 €.', 'uk_otr_gbp': 7800, 'uk_70th_gbp': 7900, 'preis_2027_de_eur': 8699, 'stand': '2026-12-27'},
  'farben': [
    {'name': 'Icon Blue', 'website_hex': ['#0A2D82'], 'yamaha_farbcode': 'DPBSE', 'karosserie': 'Blaue Kunststoffkarosserie (Fender, Tank-/Kühlerspoiler, Seitenteile, Nummerntafeln) mit blau/weiß/schwarzen In-Mould-Graphics, schwarze Sitzbank', 'gabel': 'KYB-USD-Gabel, goldene Oberrohre, blaue Tauchrohre/Forkguards', 'raeder': 'Drahtspeichenräder, blaue Felgen (21×1,60 vorn, 19×1,85 hinten), schwarze Naben, silberne Speichen', 'schwinge': 'Aluminium-Zweiarmschwinge, silbern', 'auspuff': 'Schwarze Expansionsbirne, Alu-Silencer mit schwarzem Endstück', 'weitere_details': 'Silberner Aluminiumrahmen, schwarzer Rahmen-Unterzug, goldfarbener Stoßdämpferbehälter, silberne Bremssättel, goldene Kette (Foto), schwarzer Lenker mit schwarzen Griffen, keine Beleuchtung/Spiegel.'},
    {'name': '70th Anniversary White (Sonderausführung, nicht in der Collage)', 'website_hex': ['#F3F4F6'], 'yamaha_farbcode': 'PWS1', 'karosserie': 'Weiße Karosserie mit roten und dunkelgrauen Dekoren, rote Sitzbank', 'gabel': 'KYB-USD-Gabel, goldene Oberrohre, schwarze Tauchrohre', 'raeder': 'Drahtspeichenräder, schwarze Felgen (21×1,60 / 19×1,85), silberne Speichen', 'schwinge': 'Aluminium-Zweiarmschwinge, silbern', 'auspuff': 'Schwarze Expansionsbirne, Alu-Silencer mit schwarzem Endstück', 'weitere_details': 'Silberner Aluminiumrahmen, goldfarbener Stoßdämpferbehälter, silberne Bremssättel; 70th-Anniversary-Graphics; nicht Teil der fünf Collagen-Modelle.'}
  ],
  'technische_daten': {
    'motortyp': '1 Zylinder, 2-Takt, flüssigkeitsgekühlt, Membraneinlass, YPVS (Yamaha Power Valve System)', 'hubraum_cm3': 125, 'bohrung_mm': 54.0, 'hub_mm': 54.5,
    'verdichtung': '8,2–10,1 : 1', 'gemischaufbereitung': 'Keihin PWK38S (38,1 mm) Powerjet-Vergaser, TPS, 3D-Kennfeld-CDI, V-Force-Reedventil', 'leistung': 'Yamaha nennt keine Leistung', 'drehmoment': 'Yamaha nennt kein Drehmoment', 'kupplung': 'Ölbad, Mehrscheiben', 'getriebe': '6-Gang, konstanter Eingriff (Close-Ratio)', 'endantrieb': 'Kette 520, 112 Glieder, nicht gedichtet; Sekundärübersetzung 3,769 (49/13)',
    'start': 'Kickstarter', 'zündung': 'CDI', 'kuehlung': 'Flüssigkeit', 'schmierung': 'Premix (Gemisch 1:30, YAMALUBE 2R)', 'verbrauch': 'keine Angabe', 'co2': 'keine Angabe (Wettbewerbsmotorrad)',
    'rahmen': 'Semi-Double-Cradle, Aluminium', 'gabel': 'KYB-USD-Gabel (Speed Sensitive System), 300 mm Federweg; Rohrdurchmesser nicht im Factsheet genannt', 'federbein': 'Umlenkung (Link), KYB-Monoshock, 315 mm Federweg, externer Ausgleichsbehälter', 'schwinge': 'Aluminium-Zweiarmschwinge',
    'bremsen_vorne': 'Hydraulische Einscheibenbremse Ø 270 mm, Wave-Scheibe', 'bremsen_hinten': 'Hydraulische Einscheibenbremse Ø 240 mm, Wave-Scheibe',
    'reifen_vorne': '80/100-21 51M, Schlauch (Bridgestone X20F laut Handbuch)', 'reifen_hinten': '100/90-19 57M, Schlauch (Bridgestone X20R laut Handbuch)', 'radtyp': 'Drahtspeichenräder, Felgen 21×1,60 vorn / 19×1,85 hinten (Handbuch)',
    'lenkkopfwinkel': '26°', 'nachlauf_mm': 109, 'laenge_mm': 2135, 'breite_mm': 825, 'hoehe_mm': 1295, 'sitzhoehe_mm': 980, 'radstand_mm': 1445, 'bodenfreiheit_mm': 365,
    'gewicht_fahrfertig_kg': 96, 'tank_l': 7.0, 'getriebeoel_l': 0.70, 'kuehlmittel_l': 0.93, 'instrument': 'keine Instrumente (reines Wettbewerbsmotorrad)', 'beleuchtung': 'keine Beleuchtung, keine Spiegel, keine Blinker',
    'service_sec': {'zuendkerze': 'NGK BR9EVX, 0,6–0,7 mm', 'reifendruck': '100 kPa (1,0 bar / 15 psi) vorn und hinten (kalt)', 'kette': '520, 112 Glieder, Durchhang 48–58 mm (auf Wartungsständer)', 'gabeloel': '500 cm³ pro Holm, Yamaha Suspension Oil S1', 'gemisch': '1:30 (YAMALUBE 2R)', 'getriebeoel': 'SAE 10W-40 SG oder höher, 0,70 L (0,76 L bei Zerlegung)'}
  },
  'ausstattung': ['YPVS-Auslasssteuerung', 'Keihin PWK38S Powerjet-Vergaser mit TPS und 3D-CDI', 'V-Force-Reedventil', 'Leichtbau-Kolben und Kurbelwelle', 'KYB-SSS-Fahrwerk, voll einstellbar', 'Aluminiumrahmen und -schwinge', 'Wave-Bremsscheiben vorn/hinten', 'In-Mould-Graphics und Felgen im Werkslook', 'Ein-Schrauben-Sitzbefestigung', 'flache Sitzbank, schmale Karosserie'],
  'merkmale_fuer_3d': [
    'Kompromisslose Motocross-Silhouette: hoher vorderer Fender, schmale hochgezogene Startnummerntafel, schmale Kühlerspoiler, flache Sitzbank, langer Heckfender, 365 mm Bodenfreiheit.',
    'Zweitakt-Expansionsbirne: markante, stark gekrümmte Birne rechts vom Motor, mit Hitzeschild; dahinter langer Alu-Silencer schräg nach oben unter dem Heck; Birne und Krümmer prägen die rechte Fahrzeugseite.',
    'Motor: kompakter 125er-Zweitaktblock mit silbernen Kupplungs-/Zündungsdeckeln, schwarzen Kühlschläuchen, sichtbarem Zylinder mit YPVS-Gehäuse rechts; Vergaser PWK38S hinter dem Zylinder.',
    'Fahrwerk: goldene KYB-USD-Gabel mit blauen/schwarzen Forkguards, Gabelbrücken silber, Alu-Rahmen silber, silberne Schwinge mit „YAMAHA“-Schriftzug; goldfarbener Stoßdämpferbehälter auf der rechten Seite.',
    'Räder: Drahtspeichen, Felgen 21×1,60 (vorn) und 19×1,85 (hinten), grobes MX-Stollenprofil (80/100-21 / 100/90-19), schwarze Naben, silberne Speichen; Wave-Bremsscheiben 270/240 mm mit silbernen Sätteln.',
    'Kunststoffteile: blaue (Icon Blue) bzw. weiße (70th) Karosserie mit In-Mould-Graphics; schmale Sitzbank; Startnummerntafeln vorn und seitlich; Schwingenschleifer schwarz.',
    'Kleinigkeiten: goldene Kette (Foto), schwarze Fußrasten, silberner Bremshebel, Kickstarter rechts, kein Seitenständer (Wettbewerbsmotorrad), kein Scheinwerfer.',
    '2027-Variante (nicht Collage): gleiche Technik, aber blaue Sitzbank, neue/deutlich blauere Graphics und blaue Forkguards; nicht mit 2026 verwechseln.'
  ],
  'konflikte': ['Yamaha nennt für die YZ125 keine Leistung und kein Drehmoment; Drittangaben sind nicht amtlich und werden hier nicht übernommen.', 'Modelljahr 2027 ist am 27.12.2026 bereits auf der Website und hat eine blaue Sitzbank samt neuen Graphics; die Collage zeigt die 2026er Icon-Blue-Version mit schwarzer Sitzbank.', 'Das 2027er-Factsheet nennt keine technischen Änderungen; alle Daten sind identisch zur 2026er. Die sichtbaren Unterschiede (blaue Sitzbank, aktualisierte Graphics) stammen aus den 2027er-Fotos.', '70th Anniversary Edition 2026 ist eine Sonderausführung; nicht Teil der fünf Collagen-Modelle.'],
  'unsicherheiten': ['Gabeldurchmesser (üblich 48 mm KYB SSS) steht nicht im Factsheet und ist aus Fotos nicht sicher messbar.', 'Reifenmarke: Handbuch nennt Bridgestone X20F/X20R; Serienreifen können je Markt abweichen.', 'Keine Straßenzulassung – für Website als „Competition“-Modell kennzeichnen.'],
  'bilder': by_model.get('yz125', []),
  'sonderausfuehrung': {'ordner': '_sonderausfuehrungen/yz125-70th-2026', 'beschreibung': 'YZ125 70th Anniversary Edition 2026: weiße/rote Sonderlackierung, rote Sitzbank, schwarze Felgen, 8.899 € DE, technisch identisch zur Serien-YZ125 2026. Nicht Teil der Collage.', 'bilder': by_model.get('yz125-70th', [])},
  'ausblick_2027': {'ordner': '_ausblick-2027/yz125', 'beschreibung': 'YZ125 2027: technische Daten unverändert (96 kg, 2-Takt, 300/315 mm); Fotos zeigen Icon Blue mit blauer Sitzbank und aktualisierten Graphics; 8.699 € DE. Nicht Teil der Collage.', 'bilder': by_model.get('yz125-2027', [])}
 }
]

manifest = {
 'schema': 'yamaha-125-research/1.0',
 'stand': '2026-12-27',
 'projekt': 'JO-FE Motorradwerk – Recherchearchiv Yamaha 125',
 'beschreibung': 'Referenzarchiv für spätere hochdetaillierte 3D-Modelle der fünf 125er-Modelle aus der Nutzer-Collage (WR125R, R125, MT-125, XSR125, YZ125). Kein Code und keine Website-Datei geändert.',
 'hinweis_quellen': 'Primärquellen sind die offiziellen Yamaha-Factsheets (PDF) 2026/2027, das YZ125-Handbuch 2026, die Yamaha-Produkt-API (JSON) und die offiziellen Yamaha-Seiten (EN/GB und DE, abgerufen am 27.12.2026). Die HTML-Snapshots sind größtenteils SPA-Hüllen (Titel/Meta); technische Daten sind über Factsheets, Handbuch und API belegt. Aussagen aus Websitetexten/News sind im Dossier als solche gekennzeichnet. Sekundärquellen sind nur für Servicewerte, Lackcodes und Widersprüche aufgeführt und als solche markiert.',
 'modelljahrgang': {
   'basis': 'Modelljahr 2026 (EU/DE) für alle fünf Modelle; entspricht den Factsheets und der Collage (außer MT-125-Farbe).',
   'aktuell_auf_website': 'Am 27.12.2026 zeigt yamaha-motor.eu für MT-125 und YZ125 bereits die 2027er-Modelle. R125, WR125R und XSR125 sind weiter als 2026er-Modelle online (XSR-Seitentitel nennt irrtümlich 2024).',
   '2027': 'MT-125 2027: Facelift (neuer Tank, strukturierte Texturpaneele, schmale Frontmaske mit dunkel getöntem Einsatz und blade-förmigen LED-Lichtern, LED-Blinker, 142 kg, 4 Farben; Factsheet nennt schlankere Silhouette). YZ125 2027: neue Icon-Blue-Graphics mit blauer Sitzbank (Fotos); Factsheet-Daten unverändert. Beide als Ausblick in _ausblick-2027/ archiviert.'
 },
 'bildarchiv': {
   'ordner': 'Motorradteile/yamaha-125/', 'max_kantenlaenge_px': 2000,
   'format': 'JPEG, RGB; alle 149 Bilder sind originale Yamaha-CDN-Dateien mit 2000 px Breite (Studio/Action/Static/360) und wurden unverändert übernommen.',
   'bilder_gesamt': len(bilder), 'kontaktboegen': 6, 'deckblatt': '00-uebersicht/vergleich-5-modelle.jpg',
   'kontaktbogen_dateien': ['00-uebersicht/kontaktbogen-01-wr125r.jpg','00-uebersicht/kontaktbogen-02-r125.jpg','00-uebersicht/kontaktbogen-03-mt-125.jpg','00-uebersicht/kontaktbogen-04-xsr125.jpg','00-uebersicht/kontaktbogen-05-yz125.jpg','00-uebersicht/kontaktbogen-06-sonderausfuehrungen-2027.jpg'],
   'originalaufloesung': 'JPEGs mit 2000 px Breite; Höhe 1125 px (81 Studio, 32 360°, 10 Static, 11 Action), 1333 px (11 Action, 2 Static) oder 1334 px (2 Static); exakte Werte pro Bild unter „bilder“.',
   '360_serien': 'Von den 36 Frames pro 360°-Serie sind je Farbe 4 Frames (001, 010, 019, 028 ≈ 0°, 90°, 180°, 270°) archiviert; die übrigen Frames sind über die CDN-URL mit gleichem Namensmuster (…-360-Degrees-NNN-03.jpg) abrufbar.'
 },
 'spaeter_fuer_3d_klaeren': [
   'Collage-Bild 3 (MT-125) ist rot; 2026 sind offiziell nur Ice Storm, Icon Blue, Tech Black erhältlich. Klären, ob eine ältere/rote MT-125 oder die 2027er Redline White (weiß/rot, rote Felgen) gemeint ist.',
   'Modelljahr YZ125: Collage zeigt 2026 Icon Blue (schwarze Sitzbank); aktuell ist 2027 Icon Blue (blaue Sitzbank) auf der Website. Vor 3D entscheiden, welche Version gebaut wird.',
   'XSR125: offizielle Farben 2026 sind Legend White, Lunar Grey, Yamaha Blue; die Collage passt zu Yamaha Blue (blaue Karosserie, gelber Streifen, Goldfelgen).',
   'MT-125 2027 und YZ125 2027 sind nicht Teil der Collage; nur als Ausblick archiviert.',
   'Keine offiziellen Lackcodes (nur Yamaha-Farbcodes aus den Produkt-SKUs, Farbnamen und Website-Swatch-Hex); Farbtöne an Fotos/beim Händler abgleichen.',
   'Viele 3D-Maße (Felgenbreite, Offset, Gabelversatz, Schwingenlänge, Rahmengeometrie, Auspuffführung im Detail) sind nicht veröffentlicht und müssen aus Fotos/360-Frames geschätzt werden.'
 ],
 'modelle': modelle,
 'bilder': bilder,
 'quellen': quellen
}

out = ROOT / 'manifest.json'
out.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('models', len(modelle), 'images', len(bilder), 'sources', len(quellen))
for k in by_model: print(' ', k, len(by_model[k]))
print('written', out, out.stat().st_size, 'bytes')
