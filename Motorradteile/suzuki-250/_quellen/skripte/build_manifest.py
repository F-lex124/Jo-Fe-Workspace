#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Erzeugt Motorradteile/suzuki-250/manifest.json aus selection.json, Bildarchiv und den kuratierten Modell-Daten (Stand 27.12.2026)."""
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SKRIPTE = Path(__file__).resolve().parent
SEL = json.load(open(SKRIPTE / 'selection.json', encoding='utf-8'))

MODELLE_META = {
    'gsx250r': 'Suzuki GSX250R',
    'gixxer-sf-250': 'Suzuki Gixxer SF 250',
    'gixxer-250': 'Suzuki Gixxer 250',
    'v-strom-250sx': 'Suzuki V-Strom 250SX',
}
VIEW = {'studio': 'Studio/Freisteller', 'static': 'Szene/Statik', 'action': 'Action', 'detail': 'Detail'}

COL = {
    # GSX250R
    ('gsx250r', 'qhv'): ('Triton Blue Metallic No.2', '#1663B0',
        'Blaue Karosserie (Tank, Heck, Frontverkleidung, vorderer Fender, Spiegelkappen) mit großen weißen „SUZUKI“-/„GSX“-Dekoren, gelbgrünen Akzentstreifen und blau-roten Felgenrandstreifen; schwarze Unterverkleidung, Sitzbank, Rahmen und Motor; silberner Endschalldämpfer mit schwarzer Endkappe; schwarze 10-Speichen-Gussräder mit gelochten Petal-Bremsscheiben.'),
    ('gsx250r', 'qhw'): ('Pearl Glacier White No.2', '#ECECEC',
        'Perlweiße Karosserie (Tank, Heck, obere Verkleidung, Fender) mit blauer Unterverkleidung und blau-roten Dekoren; schwarze Sitzbank, Rahmen und Motor; silberner Endschalldämpfer; schwarze 10-Speichen-Gussräder mit blauen Felgenrandstreifen.'),
    ('gsx250r', 'bkj'): ('Diamond Red Metallic / Pearl Nebular Black', '#A51C22',
        'Diamantrote Karosserie (Tank, Heck, Frontverkleidung) kombiniert mit perlschwarzer Unterverkleidung und schwarzer Sitzbank; silberner Endschalldämpfer, schwarzer Rahmen/Motor, schwarze Gussräder.'),
    ('gsx250r', 'yay'): ('Pearl Nebular Black', '#17191C',
        'Glänzend schwarze Karosserie mit blauen „GSX“-/„SUZUKI“-Dekoren; silberner Endschalldämpfer, schwarzer Rahmen/Motor, schwarze Gussräder mit blauen Felgenrandstreifen.'),
    # Gixxer SF 250
    ('gixxer-sf-250', 'agq'): ('Triton Blue Metallic / Pearl Glacier White', '#1B62AE',
        'Blaue Tank-/Oberverkleidungs- und Heckpartie mit weißer Seitenverkleidung, blauen „GIXXER“-Dekoren und silbernen Zierstreifen; schwarzer Rahmen/Motor, silberner Endschalldämpfer mit Doppelauslass, schwarze Gussräder mit gelbgrünen Felgenrandstreifen.'),
    ('gixxer-sf-250', 'ddg'): ('Pearl Glacier White / Mat Platinum Silver Metallic No.2', '#E9E6DD',
        'Weiße Karosserie (Tank, Verkleidung, Heck, Fender) mit goldgelbem „GIXXER“-Schriftzug und grau-silbernen Dekoren; schwarzer Rahmen und Motor, silberner Endschalldämpfer mit Doppelauslass, schwarze Gussräder mit gelben Felgenrandstreifen.'),
    ('gixxer-sf-250', 'yvb'): ('Glass Sparkle Black', '#17191C',
        'Glänzend schwarze Karosserie mit roten „GIXXER“-/„SUZUKI“-Dekoren; schwarzer Rahmen und Motor, silberner Endschalldämpfer mit Doppelauslass, schwarze Gussräder mit roten Felgenrandstreifen.'),
    ('gixxer-sf-250', 'motogp'): ('MotoGP-Edition 2023 (Malaysia)', '#1D5FB5',
        'Sonderlackierung 2023: blaue/weiße Karosserie mit Ecstar-/MotoGP-Dekoren, blauem Frontfender, blauer Heckpartie und goldenen Felgen; schwarzer Rahmen/Motor, silberner Endschalldämpfer mit Doppelauslass. Nicht Teil des 2026er-Werksprogramms, nur als Historien-/Dekorreferenz archiviert.'),
    # Gixxer 250
    ('gixxer-250', 'kel'): ('Glass Sparkle Black / Triton Blue Metallic', '#1764B2',
        'Blaue Tank-, Heck- und Fenderpartie mit schwarzen Seitenteilen, schwarzen „GIXXER“-Dekoren und gelbgrünen Felgenrandstreifen; schwarzer Rahmen und Motor, silberner Endschalldämpfer mit Doppelauslass, schwarze Gussräder.'),
    ('gixxer-250', 'ddg'): ('Pearl Glacier White / Mat Platinum Silver Metallic No.2', '#E9E6DD',
        'Weiße Karosserie (Tank, Seitenteile, Heck, Fender) mit goldgelbem „GIXXER“-Schriftzug und grau-silbernen Dekoren; schwarzer Rahmen und Motor, silberner Endschalldämpfer mit Doppelauslass, schwarze Gussräder mit gelben Felgenrandstreifen.'),
    ('gixxer-250', 'yvb'): ('Glass Sparkle Black', '#17191C',
        'Glänzend schwarze Karosserie mit roten „GIXXER“-Dekoren; schwarzer Rahmen und Motor, silberner Endschalldämpfer mit Doppelauslass, schwarze Gussräder mit roten Felgenrandstreifen.'),
    # V-Strom 250SX
    ('v-strom-250sx', 'bt1'): ('Champion Yellow No.2 / Glass Sparkle Black', '#E8C40E',
        'Gelbe Karosserie (Schnabel, Tank, Seitenteile, Heck, vorderer Kotflügel) mit schwarzen Kontrastflächen und schwarzen „V-STROM“-/„SUZUKI“-Dekoren; schwarze Sitzbank, schwarzer Rahmen/Motor, schwarzer Endschalldämpfer mit Doppel-Endkappe, schwarze 10-Speichen-Gussräder, silberne Gepäckbrücke und schwarze Handschützer/Knuckle Covers.'),
    ('v-strom-250sx', 'db5'): ('Pearl Fresh Blue / Glass Sparkle Black', '#1B4F9C',
        'Blaue Karosserie (Schnabel, Tank, Seitenteile, Heck, vorderer Kotflügel) mit schwarzen Kontrastflächen und weißen „V-STROM“-Dekoren; schwarze Sitzbank, schwarzer Rahmen/Motor, schwarzer Endschalldämpfer, schwarze 10-Speichen-Gussräder, silberne Gepäckbrücke.'),
    ('v-strom-250sx', 'yvb'): ('Glass Sparkle Black', '#17191C',
        'Glänzend schwarze Karosserie mit roten „V-STROM“-Dekoren; schwarze Sitzbank, schwarzer Rahmen/Motor, schwarzer Endschalldämpfer, schwarze 10-Speichen-Gussräder, silberne Gepäckbrücke.'),
    ('v-strom-250sx', 'yww'): ('Pearl Glacier White / Metallic Matte Stellar Blue', '#EDEDED',
        'Weiße Karosserie (Schnabel, Tank, Seitenteile, Heck) mit blau-schwarzen Dekoren; schwarze Sitzbank, schwarzer Rahmen/Motor, schwarzer Endschalldämpfer, schwarze 10-Speichen-Gussräder, silberne Gepäckbrücke.'),
    ('gsx250r', 'neutral'): ('Detail (farbneutral)', '#808080', 'Farbneutrales Detailfoto (Motor, Instrument, Bremsen, Heck oder Bedienelemente) ohne Aussage zur Gesamtlackierung.'),
    ('gixxer-sf-250', 'neutral'): ('Detail (farbneutral)', '#808080', 'Farbneutrales Detailfoto (Motor, Instrument, Bremsen, Heck oder Bedienelemente) ohne Aussage zur Gesamtlackierung.'),
    ('gixxer-250', 'neutral'): ('Detail (farbneutral)', '#808080', 'Farbneutrales Detailfoto (Motor, Instrument, Bremsen, Heck oder Bedienelemente) ohne Aussage zur Gesamtlackierung.'),
    ('v-strom-250sx', 'neutral'): ('Detail (farbneutral)', '#808080', 'Farbneutrales Detailfoto (Motor, Instrument, Bremsen, Heck oder Bedienelemente) ohne Aussage zur Gesamtlackierung.'),
}

def category(rec):
    y = rec['year']
    if y == 2026:
        return {'studio': 'studio_2026', 'static': 'szene_2026', 'action': 'action_2026', 'detail': 'detail_2026'}[rec['view']]
    if y in (2016, 2017, 2020):
        return 'presse_und_eu_historie'
    return f'historie_{y}'

bilder, by_model = [], {}
for rec in SEL:
    model = rec['model']; colour = rec['colour']; view = rec['view']
    mname = MODELLE_META[model]
    cname, chex, cdesc = COL[(model, colour)]
    mp = ROOT / rec['folder'] / 'images' / rec['dstname']
    with Image.open(mp) as im:
        w, h = im.size
    num = int(rec['dstname'][-7:-4])
    if rec.get('titel'):
        title = rec['titel']
    elif colour == 'neutral':
        title = f'{mname} – {VIEW[view]} {num:03d}'
    else:
        title = f'{mname} {cname} – {VIEW[view]} {num:03d}'
    note = (f'{cdesc} ' if colour != 'neutral' else '') + rec['note']
    rel = f"{rec['folder']}/images/{rec['dstname']}"
    bilder.append({
        'model': model, 'dst': rec['dstname'], 'title': title, 'note': note.strip(),
        'source': rec['url'], 'category': category(rec), 'pfad': rel,
        'original_datei': rec['label'], 'original_px': rec['orig_px'], 'archiv_px': [w, h],
        'bytes': mp.stat().st_size, 'website_hex': (None if colour == 'neutral' or chex == '#808080' else chex),
        'farbe': cname, 'farbschluessel': colour, 'ansicht': view, 'jahr': rec['year'],
    })
    by_model.setdefault(model, []).append(rel)

Q = [
 ('Q1','Herstellerseite JP 2026','GSX250R – Suzuki Japan (Produktseite, Stand 2026)','https://www1.suzuki.co.jp/motor/lineup/gsx250rrlzm6/','_quellen/archiv_seiten/jp-suzuki-gsx250r-2026.html'),
 ('Q2','Herstellerseite JP 2026','ジクサーSF250 / Gixxer SF 250 – Suzuki Japan (Produktseite, Stand 2026)','https://www1.suzuki.co.jp/motor/lineup/gsx250frlm6/','_quellen/archiv_seiten/jp-suzuki-gixxer-sf250-2026.html'),
 ('Q3','Herstellerseite JP 2026','ジクサー250 / Gixxer 250 – Suzuki Japan (Produktseite, Stand 2026)','https://www1.suzuki.co.jp/motor/lineup/gsx250rlm6/','_quellen/archiv_seiten/jp-suzuki-gixxer250-2026.html'),
 ('Q4','Herstellerseite JP 2026','Vストローム250SX / V-Strom 250SX – Suzuki Japan (Produktseite, Stand 2026)','https://www1.suzuki.co.jp/motor/lineup/ds250rlm6/','_quellen/archiv_seiten/jp-suzuki-vstrom-250sx-2026.html'),
 ('Q5','Katalog JP 2026','GSX250R 2026 (8BK-DN12B), japanischer Katalog 2025.12 (3 S., PDF)','https://www1.suzuki.co.jp/motor/lineup/files/pdf/catalog_gsx250rrlzm6.pdf','_quellen/factsheets/jp-2026-gsx250r-katalog.pdf'),
 ('Q6','Katalog JP 2026','Gixxer 250 / Gixxer SF 250 2026 (8BK-ED22Y), japanischer Katalog 2026.02 (3 S., PDF)','https://www1.suzuki.co.jp/motor/lineup/files/pdf/catalog_gsx250rl_frlm6.pdf','_quellen/factsheets/jp-2026-gixxer250-sf250-katalog.pdf'),
 ('Q7','Katalog JP 2026','V-Strom 250SX 2026 (8BK-EL11L), japanischer Katalog 2026.02 (3 S., PDF)','https://www1.suzuki.co.jp/motor/lineup/files/pdf/catalog_ds250rlm6.pdf','_quellen/factsheets/jp-2026-vstrom250sx-katalog.pdf'),
 ('Q8','Pressemitteilung JP 11.01.2017','Suzuki: GSX250R – neues 250-ccm-Roadsportmodell (Markteinführung 17.04.2017, China-Start Dez. 2016)','https://www.suzuki.co.jp/release/b/2016/0111','_quellen/archiv_seiten/jp-release-2017-01-11-gsx250r.html'),
 ('Q9','Pressemitteilung JP 19.03.2020','Suzuki: neuer ölgekühlter Motor – Gixxer SF 250 und Gixxer 250 (2020; Preise, Termine, 10-Speichen-Räder)','https://www.suzuki.co.jp/release/b/2020/0319','_quellen/archiv_seiten/jp-release-2020-03-19-gixxer250-sf250.html'),
 ('Q10','Herstellerseite IN 2026','Gixxer SF 250 / Gixxer 250 – Suzuki Motorcycle India (Specs, Farben, FFV-Variante, Preis-Spanne)','https://www.suzukimotorcycle.co.in/product-details/gixxer-sf-250','_quellen/archiv_seiten/in-suzuki-gixxer-sf250-2026.html'),
 ('Q11','Herstellerseite IN 2026','V-Strom SX (250) – Suzuki Motorcycle India (Specs, Farben, USB, Bluetooth/Ride Connect, Preis-Hinweis)','https://www.suzukimotorcycle.co.in/product-details/v-strom-sx','_quellen/archiv_seiten/in-suzuki-vstrom-sx-2026.html'),
 ('Q12','Broschüre IN 01/2026','GIXXER SF 250 / GIXXER 250, indische Broschüre Januar 2026 (6 S., PDF)','https://www.suzukimotorcycle.co.in/brochure/10795S-Gixxer-250-jan.pdf','_quellen/factsheets/in-2026-gixxer250-sf250-broschuere-EN.pdf'),
 ('Q13','Broschüre IN 2026','V-Strom SX (250), indische Broschüre 2026 (8 S., PDF; Textauszug als .txt)','https://www.suzukimotorcycle.co.in/brochure/V-Strom%20Brochure.pdf','_quellen/factsheets/in-2026-vstrom-sx-broschuere-EN.pdf'),
 ('Q14','Broschüre IN 02/2025','GIXXER SF 250 FFV (E85-Flex-Fuel), indische Broschüre Februar 2025 (4 S., PDF, gescannt)','https://www.suzukimotorcycle.co.in/brochure/gixxer-250-sf-ffv-feb-25.pdf','_quellen/factsheets/in-2025-gixxer-sf250-ffv-broschuere-EN.pdf'),
 ('Q15','Pressemitteilung UK 08.11.2016','Suzuki erweitert die Kleinvolumen-Palette auf der EICMA (u. a. GSX250R)','https://www.suzukipress.co.uk/release/suzuki-bolsters-small-capacity-lineup-at-eicma','_quellen/archiv_seiten/uk-press-2016-11-08-eicma-gsx250r.html'),
 ('Q16','Pressemitteilung UK 02.03.2017','Suzuki nennt den UK-Preis des GSX250R (£4.299; MotoGP-Lackierung £4.399)','https://www.suzukipress.co.uk/release/suzuki-announces-pricing-of-new-gsx250r','_quellen/archiv_seiten/uk-press-2017-03-02-gsx250r-preis.html'),
 ('Q17','Factsheet EU 2016/2017 (EN)','GSX250R ABS L8 – offizielles EU-Factsheet/Pressemappe (8 S., PDF; nennt 11,0 : 1 Verdichtung)','https://www.suzuki.hu/motor/files/document/document/294/GSX250R_ABS_L8_EN.pdf','_quellen/factsheets/eu-2017-gsx250r-factsheet-EN.pdf'),
 ('Q18','Gesamtkatalog EU 2020','Suzuki Motorcycle Catalogue 2020 – Auszug S. 24–27 (GSX250R, PDF)','https://www.suzuki.hu/motor/files/document/document/2986/Suzuki%20Motorcycle%20Catalogue%202020.pdf','_quellen/factsheets/eu-2020-suzuki-catalogue-gsx250r-auszug.pdf'),
 ('Q19','Herstellerseite Global 2024','GSX250R – Suzuki Motorcycle Global Salon 2024 (Spezifikation & Farbcodes)','https://www.globalsuzuki.com/motorcycle/smgs/products/2024gsx250r','_quellen/archiv_seiten/global-2024-gsx250r.html'),
 ('Q20','Flyer ID 2026 (EN)','V-STROM 250SX – Suzuki Motorcycles Indonesia, Flyer 2026 (2 S., PDF)','https://www.suzuki.co.id/uploads/brochures/v-strom-250sx.pdf','_quellen/factsheets/id-2026-vstrom250sx-flyer-EN.pdf'),
 ('Q21','Herstellerseite MY','V-Strom 250SX – Suzuki Malaysia (EN, Spezifikation)','https://www.suzuki.com.my/vstrom250sx','_quellen/archiv_seiten/my-suzuki-vstrom-250sx.html'),
 ('Q22','Broschüre MY 2023','Gixxer 250, Malaysia-Broschüre 2023 (2 S., PDF; 95 MB, nicht lokal archiviert)','https://suzuki.com.my/_files/ugd/c6216c_fc40164b13004f2a9021c81780ec909f.pdf',''),
 ('Q23','Broschüre MY 2023','Gixxer SF 250, Malaysia-Broschüre 2023 (2 S., PDF; 107 MB, nicht lokal archiviert)','https://suzuki.com.my/_files/ugd/c6216c_1b9c36b7c5604140ae812e6d48e47229.pdf',''),
 ('Q24','Herstellerseite MY','Gixxer 250 – Suzuki Malaysia (EN, Spezifikation, 156 kg)','https://www.suzuki.com.my/gixxer250',''),
 ('Q25','Herstellerseite MY','Gixxer SF250 – Suzuki Malaysia (EN, Spezifikation, 161 kg)','https://www.suzuki.com.my/gixxersf250',''),
 ('Q26','Herstellerseite AU 2026','V-Strom 250SX – Suzuki Motorcycles Australia (MY26, Preis 6.990 AUD ride away)','https://suzukimotorcycles.com.au/range/road/v-strom_250sx','_quellen/archiv_seiten/au-suzuki-vstrom-250sx-2026.html'),
 ('Q27','Handbuch EN (PH)','GSX250RL/RLX Owner’s Manual (180 S., PDF; von Suzuki Philippines als „GIXXER-250FSF.pdf“ verlinkt, Inhalt GSX250R; überwiegend gescannt)','https://mc.suzuki.com.ph/wp-content/uploads/2024/04/GIXXER-250FSF.pdf','_quellen/handbuecher/GSX250R_Owner_Manual_EN.pdf'),
 ('Q28','Herstellerseite PH','Gixxer 250 – Suzuki Motorcycles Philippines (EN, Spezifikation, 161 kg)','https://mc.suzuki.com.ph/product/gixxer-250',''),
 ('Q29','Herstellerseite PH','GIXXER SF 250 – Suzuki Motorcycles Philippines (EN, Spezifikation, 161 kg)','https://mc.suzuki.com.ph/motorcycles/backbone/gixxer-sf-250',''),
 ('Q30','Sekundärquelle (Farben 2026)','Webike/Young Machine: Suzuki kündigt Gixxer 250/SF 250 2026 mit neuer Farbpalette an (japanische Marktversion)','https://www.webike.ph/ph_news/latest-news/20260301-webike-new-model-flash-report-suzuki-unleashes-the-gixxer-250-sf250-get-ready-for-a-new-ride',''),
 ('Q31','Handbuch DE (EU L8)','GSX250R L8 Owner’s Manual Deutsch, Suzuki Österreich (Stand ab 2018; 137 S., PDF, Text auswertbar)','https://www.suzuki.at/service/dokumente/bedienungsanleitungen/motorrad/GSX-R/GSX-250R%20L8%20DE%20ab%202018.pdf','_quellen/handbuecher/GSX250R_Owner_Manual_DE.pdf'),
 ('Q32','Handbuch US 2018','GSX250R Owner’s Manual US 2018 (99011-20K50-03A; 141 S., PDF, Text auswertbar)','https://dlv.suzukiservicepro.com/Motorcycle/POD/OM/WEBKIT_99011-20K50-03A.PDF','_quellen/handbuecher/GSX250R_Owner_Manual_US.pdf'),
 ('Q33','Handbuch JP','GSX250R Owner’s Manual Japan (Web99011-20K20; 154 S., PDF)','https://www1.suzuki.co.jp/motor/support/owners_manual_manage/files/Web99011-20K20.pdf','_quellen/handbuecher/GSX250R_Owner_Manual_JP.pdf'),
 ('Q34','Handbuch JP 2022','Gixxer 250 / Gixxer SF 250 Owner’s Manual Japan 2022 (Web99011-41K40; 74 S., PDF, Text auswertbar)','https://www1.suzuki.co.jp/motor/support/owners_manual_manage/files/Web99011-41K40.pdf','_quellen/handbuecher/GIXXER250_SF250_Owner_Manual_JP_2022.pdf'),
 ('Q35','Handbuch TW','Gixxer 250 / Gixxer SF 250 Owner’s Manual Taiwan (GSX250RL/GSX250FRL; 169 S., PDF, chinesisch, Text auswertbar)','https://www.suzukimotor.com.tw/images/download/manual/manual_gixxer-250.pdf','_quellen/handbuecher/GIXXER250_SF250_Owner_Manual_ZH-TW.pdf'),
 ('Q36','Handbuch EN (PH)','V-Strom 250SX (DS250) Owner’s Manual, Suzuki Philippines (209 S., PDF, überwiegend gescannt; geprüfter Auszug als .txt)','https://mc.suzuki.com.ph/wp-content/uploads/2023/11/DS250-V-Strom-250SX.pdf','_quellen/handbuecher/VStrom250SX_Owner_Manual_EN.pdf'),
 ('Q37','Herstellerseite Global 2026','GSX250R – Suzuki Motorcycle Global Salon 2026 (Spezifikation, 6 Farben)','https://www.globalsuzuki.com/motorcycle/smgs/products/2026gsx250r','_quellen/archiv_seiten/global-2026-gsx250r.html'),
 ('Q38','Herstellerseite Haojue','Haojue GSX250R-A – offizielle Spezifikationen (Schwestermodell; Scheiben 290/240 mm, Motor/Chassis)','https://en.haojue.com/NEWGSX250R/canshu.html','_quellen/archiv_seiten/haojue-gsx250r-a-spezifikationen.html'),
 ('Q39','Herstellerseite US 2021','GSX250R ABS – Suzuki US 2021 (Nissin-Bremsen, Farben, Preis)','https://cycles.aws-prod.suzuki.com/sportbike/2021/gsx250r-abs','_quellen/archiv_seiten/us-suzuki-2021-gsx250r-abs.html'),
 ('Q40','Medienseite IN 2020–2026','Suzuki Motorcycle India – Media Kit / Pressemitteilungen (u. a. Preise Gixxer 250/SF 250 2026, FFV-Start 2025, Farb-Updates)','https://www.suzukimotorcycle.co.in/media','_quellen/archiv_seiten/in-suzuki-media-pressemitteilungen.html'),
 ('Q41','Herstellerseite AU 2026','Gixxer SF 250 – Suzuki Motorcycles Australia (MY26, 6.490 AUD ride away)','https://suzukimotorcycles.com.au/range/road/gixxer-sf-250','_quellen/archiv_seiten/au-suzuki-gixxer-sf-250-2026.html'),
 ('Q42','Herstellerseite NZ','GSX250RL (Gixxer 250) – Suzuki New Zealand (LAMS, 4.999 NZD + ORC)','https://www.suzuki.co.nz/motorcycles/model/gsx250rl/lams','_quellen/archiv_seiten/nz-suzuki-gsx250rl-lams.html'),
 ('Q43','Pressemitteilung Global 17.01.2025','Suzuki: Gixxer SF 250 mit E85-Flex-Fuel-Variante für Indien (Bharat Mobility 2025)','https://www.globalsuzuki.com/globalnews/2025/0117a.html','_quellen/archiv_seiten/global-2025-01-17-gixxer-ffv.html'),
 ('Q44','Rückruf JP 15.03.2018','Suzuki Japan: Servicekampagne GSX250R / V-Strom 250 (Starterschalter rechts)','https://www.suzuki.co.jp/recall/motor/2018/0315/','_quellen/archiv_seiten/recalls/jp-recall-2018-03-15-gsx250r.html'),
 ('Q45','Servicekampagne JP 21.08.2018','Suzuki Japan: Servicekampagne GSX250R / V-Strom 250 (ECM/O2-Sensor-Fehldiagnose)','https://www.suzuki.co.jp/recall/motor/2018/0821','_quellen/archiv_seiten/recalls/jp-recall-2018-08-21-gsx250r.html'),
 ('Q46','Rückruf JP 06.06.2019','Suzuki Japan: Rückruf GSX250R (hinterer Bremslichtschalter)','https://www.suzuki.co.jp/recall/motor/2019/0606/','_quellen/archiv_seiten/recalls/jp-recall-2019-06-06-gsx250r.html'),
 ('Q47','Rückruf JP 06.01.2021','Suzuki Japan: Rückruf Gixxer 150 / Gixxer 250 / Gixxer SF 250 (Canister-Breatherschlauch)','https://www.suzuki.co.jp/recall/motor/2021/0106','_quellen/archiv_seiten/recalls/jp-recall-2021-01-06-gixxer250-sf250.html'),
 ('Q48','Rückruf JP 29.05.2025','Suzuki Japan: Rückruf V-Strom 250SX (Tacho/Display undicht)','https://www.suzuki.co.jp/recall/motor/2025/0529','_quellen/archiv_seiten/recalls/jp-recall-2025-05-29-vstrom250sx.html'),
 ('Q49','Rückruf JP 17.07.2025','Suzuki Japan: Rückruf V-Strom 250 / GSX250R (Tankeinfüllstutzen/Dichtfläche)','https://www.suzuki.co.jp/recall/motor/2025/0717','_quellen/archiv_seiten/recalls/jp-recall-2025-07-17-gsx250r-vstrom250.html'),
 ('Q50','Rückruf JP 31.07.2025','Suzuki Japan: Rückruf Gixxer 250 / Gixxer SF 250 (falscher hinterer Bremssattel)','https://www.suzuki.co.jp/recall/motor/2025/0731/','_quellen/archiv_seiten/recalls/jp-recall-2025-07-31-gixxer250-sf250.html'),
 ('Q51','Rückruf TW 04.10.2022','Suzuki Taiwan: Rückruf GIXXER/SF 250 (Auspuff-Endrohrwinkel)','https://www.suzukimotor.com.tw/recall/recall_detail_17.html','_quellen/archiv_seiten/recalls/tw-recall-2022-10-04-gixxer250.html'),
 ('Q52','Rückruf TW 15.09.2023','Suzuki Taiwan: Rückruf GIXXER 250 (Nockenwelle, Wärmebehandlung)','https://www.suzukimotor.com.tw/recall/recall_detail_19.html','_quellen/archiv_seiten/recalls/tw-recall-2023-09-15-gixxer250.html'),
 ('Q53','Rückruf TW 10.09.2025','Suzuki Taiwan: Rückruf GIXXER 250 (hinterer Bremssattelhalter/Sattel)','https://www.suzukimotor.com.tw/recall/recall_detail_21.html','_quellen/archiv_seiten/recalls/tw-recall-2025-09-10-gixxer250.html'),
 ('Q54','RAPEX EU 23.04.2021','EU Safety Gate / Rappel Conso A12/00531/21: GSX250R – falsche Scheinwerferbirne kann brechen','https://rappel.conso.gouv.fr/fiche-rappel/48723/Rapex','_quellen/archiv_seiten/recalls/eu-rapex-2021-gsx250r.html'),
 ('Q55','Rückruf US 2019','Suzuki US: Kundenbrief GSX250R hinterer Bremslichtschalter (Kampagne 2A90 / NHTSA 19V418000, 2018–2019)','https://suzukicycles.com/-/media/project/cycles/files/recalls/2018---2019-gsx250r-rear-brake-stop-lamp-customer-letter.pdf',''),
 ('Q56','Servicekampagne US 2018','NHTSA / Suzuki US: Kundenbrief GSX250R Starterschalter (Kampagne 2A82)','https://static.nhtsa.gov/odi/tsbs/2018/MC-10133215-9999.pdf',''),
 ('Q57','Rückruf US 2020/2021','Suzuki US: Kundenbrief GSX250R/RRZ Scheinwerferbirne (NHTSA 20V612000)','https://suzukicycles.com/-/media/project/cycles/files/recalls/gsx250rrzl8-headlamp-bulb-customer-notice.pdf',''),
 ('Q58','Rückruf Kanada 2019','Transport Canada 2019271 – Suzuki GSX250R hinterer Bremslichtschalter','https://recalls-rappels.canada.ca/en/alert-recall/transport-canada-recall-2019271',''),
 ('Q59','Rückruf AU 2019','Vehicle Recalls Australia REC-001246 – Suzuki GSX250R (Bremslichtschalter; Website am 27.12.2026 nicht erreichbar)','https://www.vehiclerecalls.gov.au/recalls/rec-001246',''),
 ('Q60','Rückruf MY 17.09.2025','Suzuki Malaysia: Rückruf Gixxer 250 / Gixxer SF 250 (hinterer Bremssattel; Seite für automatisierte Abrufe gesperrt, HTTP 403)','https://www.suzuki.com.my/post/recall-program-for-suzuki-gixxer-250-and-gixxer-sf-250-inspection-replacement-for-rear-brake-caliper',''),
 ('Q61','Handbuch CN (GSX250R-A)','GSX250R-A Wartungshandbuch/Ausgabe China (PDF auf 58moto.com; Wartungstabelle mit Ventilspiel Einlass 0,05–0,10 mm / Auslass 0,17–0,22 mm; Drittanbieter-Host, nur URL)','https://imgs3.58moto.com/file/20240222/20240222143134_ez4f.pdf',''),
 ('Q62','Test (AU)','Australian Motorcycle News: Suzuki Gixxer 250 & Gixxer SF 250 – Test/Specs (41-mm-Gabel, Federweg 120/133 mm; Radstand Gixxer 250 1340 mm, SF 250 1345 mm; Nachlauf 95/96 mm; Drittanbieter, nur URL)','https://amcn.com.au/editorial/suzuki-gixxer-250-gixxer-sf-250',''),
 ('Q63','Test (JP)','Motor Fan: Suzuki V-Strom 250SX 1000-km-Test (Federweg vorn 120 mm, hinten 143,7 mm; Gixxer 250 hinten 132 mm; Drittanbieter, nur URL)','https://motor-fan.jp/article/103727',''),
 ('Q64','Fachmedium (TW)','Supermoto8: Suzuki V-Strom 250SX – Vorstellung/Test (ByBre vorn 2-Kolben-Sattel mit 310-mm-Scheibe, hinten 1-Kolben mit 240 mm; 26,5 PS, 167 kg; Drittanbieter, nur URL)','https://www.supermoto8.com/articles/11600',''),
 ('Q65','Fachmedium (JP)','GoRide: V-Strom 250SX Test (japanische Serienreifen Maxxis semi-block; Schwinge +48 mm, Radstand 1345 → 1440 mm; Drittanbieter, nur URL)','https://goride.co.jp/2023/10/05/%e3%83%88%e3%83%ac%e3%83%bc%e3%83%ab%e4%b9%97%e3%82%8a%e3%81%8c%e8%a6%8b%e3%81%9fv-%e3%82%b9%e3%83%88%e3%83%ad%e3%83%bc%e3%83%a0250sx',''),
 ('Q66','Typdaten (JP)','BikeBros-Katalog: Suzuki V-Strom 250SX 2026 (8BK-EL11L) – japanische Typdaten (Kette 520, 114 Glieder; Zündkerze MR8E-9; Batterie YTX7L-BS 12 V 6 Ah; Öl 1,18/1,2/1,8 l; Drittanbieter, nur URL)','https://www.bikebros.co.jp/catalog/3/999_100',''),
]
quellen = [{'id': i, 'typ': t, 'titel': ti, 'url': u, 'abruf': '2026-12-27', 'lokal': l} for i, t, ti, u, l in Q]

# ------------------------------------------------------------------ Modelle
modelle = [
 {
  'id': 'gsx250r', 'name': 'Suzuki GSX250R', 'seed_name': 'Suzuki GSX250R', 'ordner': '01-suzuki-gsx250r',
  'katalog': 'Japan 2026 (8BK-DN12B, Katalog 2025.12); Europa/UK: Modell L8 2016/2017 (EU4), 2020 zuletzt im EU-Katalog, 2026 nicht mehr im EU-Angebot',
  'positionierung': 'Vollverkleideter 250er-Sporttourer mit 248-cm³-Parallel-Twin (SOHC, 2 Ventile), 10-Speichen-Gussrädern, Einzelscheibenbremsen vorn/hinten (290/240 mm, Nissin, ABS), 115/125 mm Federweg, 15-l-Tank und 181 kg. In Japan 2026 weiter im Programm, hergestellt bei Changzhou Haojue Suzuki in China. In Europa war der GSX250R 2017–2020 als A2-taugliches 25-PS-Modell im Angebot; die EU-Daten weichen leicht von den japanischen 2026er-Werten ab.',
  'seiten': {'jp_2026': 'https://www1.suzuki.co.jp/motor/lineup/gsx250rrlzm6/', 'global_2026': 'https://www.globalsuzuki.com/motorcycle/smgs/products/2026gsx250r', 'global_2024': 'https://www.globalsuzuki.com/motorcycle/smgs/products/2024gsx250r', 'haojue': 'https://en.haojue.com/NEWGSX250R/canshu.html', 'jp_pressemitteilung_2017': 'https://www.suzuki.co.jp/release/b/2016/0111', 'uk_pressemitteilung_2017': 'https://www.suzukipress.co.uk/release/suzuki-announces-pricing-of-new-gsx250r'},
  'preis': {'jp_2026_jpy': 635800, 'jp_2026_bkj_jpy': 647900, 'jp_hinweis': 'MOP inkl. 10 % MwSt. in Japan (Katalog 2025.12): QHV, QHW und YAY 635.800 ¥; BKJ (Diamond Red Metallic / Pearl Nebular Black) 647.900 ¥. Kein EU-Preis 2026, da nicht mehr im EU-Angebot.', 'uk_2017_gbp': 4299, 'uk_motogp_2017_gbp': 4399, 'uk_hinweis': 'UK-Preise bei Markteinführung 2017: £4.299 (schwarz), £4.399 für die MotoGP-Lackierung (suzukipress.co.uk, 02.03.2017).', 'stand': '2026-12-27'},
  'farben': [
    {'name': 'Triton Blue Metallic No.2', 'code': 'QHV', 'website_hex': '#1663B0', 'karosserie': 'Blau mit großen weißen SUZUKI/GSX-Dekoren, gelbgrünen Akzentstreifen und blau-roten Felgenrandstreifen; schwarze Unterverkleidung', 'gabel': 'Teleskopgabel, schwarze Standrohre und Gabelbrücken (Fotos)', 'raeder': 'Schwarze 10-Speichen-Gussräder, 17 Zoll, gelochte Petal-Scheiben', 'schwinge': 'Zweiarmschwinge, schwarz', 'auspuff': 'Silberner Endschalldämpfer rechts unten, schwarze Endkappe, 2-in-1-Krümmeranlage', 'weitere_details': 'Schwarze Sitzbank (geteilt), schwarzer Rahmen/Motor, klare Blinker (Glühlampen), LED-Positionslampen vorn und LED-Rücklicht, silberne Soziusfußrasten.'},
    {'name': 'Pearl Glacier White No.2', 'code': 'QHW', 'website_hex': '#ECECEC', 'karosserie': 'Perlweiß mit blauer Unterverkleidung und blau-roten Dekoren', 'gabel': 'Teleskopgabel, schwarz (Fotos)', 'raeder': 'Schwarze 10-Speichen-Gussräder, blaue Felgenrandstreifen', 'schwinge': 'Zweiarmschwinge, schwarz', 'auspuff': 'Silberner Endschalldämpfer rechts unten, schwarze Endkappe', 'weitere_details': 'Schwarze Sitzbank, schwarzer Rahmen/Motor; entspricht der weißen GSX250R der Collage (Bild 1).'},
    {'name': 'Diamond Red Metallic / Pearl Nebular Black', 'code': 'BKJ', 'website_hex': '#A51C22', 'karosserie': 'Diamantrot mit perlschwarzer Unterverkleidung', 'gabel': 'Teleskopgabel, schwarz (Fotos)', 'raeder': 'Schwarze 10-Speichen-Gussräder', 'schwinge': 'Zweiarmschwinge, schwarz', 'auspuff': 'Silberner Endschalldämpfer, schwarze Endkappe', 'weitere_details': 'Neue 2026er-Zweifarbe in Japan; Aufpreis 12.100 ¥ gegenüber den Einfarbenlackierungen.'},
    {'name': 'Pearl Nebular Black', 'code': 'YAY', 'website_hex': '#17191C', 'karosserie': 'Schwarz mit blauen GSX/SUZUKI-Dekoren', 'gabel': 'Teleskopgabel, schwarz', 'raeder': 'Schwarze 10-Speichen-Gussräder mit blauen Felgenrandstreifen', 'schwinge': 'Zweiarmschwinge, schwarz', 'auspuff': 'Silberner Endschalldämpfer, schwarze Endkappe', 'weitere_details': 'Schwarze Sitzbank, schwarzer Rahmen/Motor.'}
  ],
  'farben_export_2026': 'Global-Salon 2026 nennt sechs Farben: Pearl Nebular Black (YAY), Diamond Red Metallic / Pearl Nebular Black (BKJ), Pearl Glacier White No.2 / Pearl Nebular Black (BHM), Pearl Glacier White No.2 / Metallic Triton Blue No.2 (BFE), Triton Blue Metallic No.2 (QHV) und Pearl Glacier White No.2 (QHW). Japan 2026 führt vier davon: QHV, QHW, BKJ, YAY.',
  'farben_historie': '2017: EU/UK QHV (Metallic Triton Blue No.2), QHW (Pearl Glacier White No.2), YAY (Pearl Nebular Black); in UK zusätzlich eine MotoGP-Lackierung für £4.399. JP 2017: drei Farben ohne Codes (Crystal Blue Metallic/Pearl Glacier White, Candy Cardinal Red/Pearl Nebular Black, Pearl Nebular Black); QHV kam in Japan im Oktober 2018 dazu. Die 2016er-EICMA-Fotos (QHV) zeigen ein abweichendes Dekor (großes weißes „GSX“ auf der Seitenverkleidung); die 2017er-Serie und der 2026er-Katalog tragen das große SUZUKI-Dekor mit gelbgrünen Akzenten. Global 2023–2025: je sechs Farben (BKJ, AEX, CXX, 4CX, CYX, BJ9); 2021/22 zusätzlich BY7, YYW, BHM, QHV, YAY, QHW. JP 2021: BY7, BHM, YAY, QHV; JP 2023/24: BKJ, 4CX, CXX, CYX. Die Codes unterscheiden sich je Markt, die Lackfamilien sind gleich.',
  'farben_weitere': 'Siehe farben_export_2026 und farben_historie; die japanischen 2026er-Codes (QHV, QHW, BKJ, YAY) sind im JP-Katalog belegt.',
  'technische_daten': {
    'motortyp': '2 Zylinder, 4-Takt, flüssigkeitsgekühlt, SOHC, 2 Ventile (Motorcode J517)', 'hubraum_cm3': 248, 'bohrung_mm': 53.5, 'hub_mm': 55.2,
    'verdichtung': '11,5 : 1 (JP 2026, Global 2026, Haojue und EU-Handbuch L8 ab 2018); das EU-Pressemappen-Factsheet L8 von 2016 nennt abweichend 11,0 : 1 (vermutlich Druckfehler)',
    'gemischaufbereitung': 'Kraftstoffeinspritzung (Suzuki Fuel Injection)',
    'leistung': '18 kW (24 PS) @ 8.000/min (JP 2026; EU L8: 18,4 kW / 25 PS @ 8.000/min)', 'drehmoment': '22 Nm @ 6.500/min (JP 2026; EU L8: 23,4 Nm @ 6.500/min)',
    'kupplung': 'Ölbad, Mehrscheiben, Schraubenfedern', 'getriebe': '6-Gang, konstanter Eingriff (1. 2,416 / 2. 1,529 / 3. 1,181 / 4. 1,043 / 5. 0,909 / 6. 0,807)', 'endantrieb': 'Kette; Primär 3,238 (68/21), Sekundär 3,285 (46/14)',
    'start': 'Elektrostarter', 'zündung': 'Volltransistor-Zündung', 'kuehlung': 'Flüssigkeit', 'verbrauch': '41,0 km/L (60 km/h, 2 Personen) und 32,8 km/L WMTC Klasse 2-2 (JP 2026); EU L8: 3,1 L/100 km WMTC, 71 g CO2/km, Reichweite ca. 480 km',
    'rahmen': 'Semi-Double-Cradle-Rahmen (Stahl, schwarz lackiert)',
    'gabel': 'Teleskopgabel, KYB (EU-Factsheet), nicht einstellbar; Federweg 115 mm (Handbuch EU/US/JP); Standrohrdurchmesser 37 mm nur aus Drittanbieter-Typdaten (nicht offiziell)',
    'federbein': 'Zweiarmschwinge mit Monofederbein, Schraubenfeder, Öldämpfung; Federvorspannung 7-stufig einstellbar (Handbuch); Federweg hinten 125 mm (Handbuch EU/US/JP)',
    'schwinge': 'Stahl-Zweiarmschwinge, schwarz',
    'bremsen_vorne': 'Hydraulische Einzelscheibenbremse, Petal-Scheibe Ø 290 mm (Haojue-Spezifikation, von Typdaten bestätigt), Nissin-2-Kolben-Sattel (Suzuki US 2021), ABS (Bosch laut EU-Factsheet)',
    'bremsen_hinten': 'Hydraulische Einzelscheibenbremse, Petal-Scheibe Ø 240 mm (Haojue), Nissin-1-Kolben-Sattel, ABS',
    'reifen_vorne': '110/80-17 M/C 57H, schlauchlos; IRC RX-01F D (Handbuch EU/US/JP)', 'reifen_hinten': '140/70-17 M/C 66H, schlauchlos; IRC RX-01R (Handbuch EU/US/JP)',
    'reifendruck': '250 kPa (2,50 bar) vorn und hinten, solo und zu zweit gleich (Handbuch EU/US/JP)',
    'felgenbreite': '17×MT3.00 vorn / 17×MT4.00 hinten (Drittanbieter-Typdaten; nicht offiziell bestätigt)',
    'radtyp': 'Gussräder, 17 Zoll, 10 Speichen',
    'zuendkerze': 'NGK CPR7EA-9 oder DENSO U22EPR9, Elektrodenabstand 0,8–0,9 mm (Handbuch)',
    'ventilspiel': 'kalt Einlass 0,05–0,10 mm / Auslass 0,17–0,22 mm (offizielles GSX250R-A-Handbuch China; im EU/US-Handbuch keine Zahl)',
    'oelwechsel': 'Ölwechsel 2.100 ml ohne Filter / 2.200 ml mit Filter / 2.400 ml Gesamt; Kühlmittel 1.350 ml; SAE 10W-40, API SG/SH/SJ/SL, JASO MA (Handbuch)',
    'kette': '520er, 116 Glieder (DID 520VF oder RK 520KRO laut Handbuch), Durchhang 20–30 mm; Sekundär 46/14',
    'batterie': '12 V 8 Ah (10 HR, 28,8 kC), Typ FTX9-BS / YTX9-BS; Hauptsicherung 30 A, ABS-Sicherung 25/15 A (Handbuch)',
    'drehmomente': 'Ölablassschraube 23 N·m, Ölfilter 20 N·m, Vorderachse 65 N·m, Achsklemmschrauben 23 N·m, vorderer Bremssattel 26 N·m, Hinterachsmutter 65 N·m (Handbuch)',
    'zuladung_gvwr_kg': 365,
    'gewicht_hinweis': 'EU-Handbuch L8: 178 kg ohne ABS (GSX250R/Z), 181 kg mit ABS (GSX250RA/AZ); JP 2026: 181 kg.',
    'lenkkopfwinkel': '25°35′', 'nachlauf_mm': 104, 'laenge_mm': 2085, 'breite_mm': 740, 'hoehe_mm': 1110, 'sitzhoehe_mm': 790, 'radstand_mm': 1430, 'bodenfreiheit_mm': 160, 'wenderadius_m': 2.9,
    'gewicht_fahrfertig_kg': 181, 'tank_l': 15.0, 'tank_eu_factsheet_l': 15.0, 'tank_eu_katalog_2020_l': 15.4, 'tank_hinweis': 'JP 2026 und EU-Factsheet L8 (2016/17): 15,0 l; EU-Gesamtkatalog 2020 (GSX250RA/ZA): 15,4 l.', 'oel_l': 2.4,
    'instrument': 'Voll-LCD (negativ beleuchtet): Tacho, Drehzahlmesser, Ganganzeige, Odometer, zwei Tageskilometerzähler, Durchschnittsverbrauch, Ölwechsel-Intervallanzeige, Tankanzeige, Uhr, Bordspannung; seitlich Kontrollleuchten (Blinker, Neutral, Fernlicht, ABS, Warnung, RPM).',
    'beleuchtung': 'JP 2026: LED-Scheinwerfer (oben Abblendlicht, unten Fernlicht), LED-Positionslampen links/rechts vorn und LED-Rücklicht in V-Form; Blinker mit klaren Linsen und Glühlampen 12 V 10 W (Handbuch). EU L8 2016/17 und US 2018: H4-Halogen-Scheinwerfer 12 V 60/55 W, LED-Positionslampen und LED-Rücklicht (EU-Factsheet L8).',
    'service_sec': {
      'wartung': 'EU/US-Handbuch L8: 1.000 / 5.000 / 10.000 / 15.000 km (2 / 12 / 24 / 36 Monate), danach im 5.000-km-Raster; PH-Handbuch (GSX250RL/RLX): 1.000 / 4.000 / 8.000 / 12.000 / 16.000 / 20.000 km (1 / 4 / 8 / 12 / 16 / 24 Monate); JP-Handbuch: Ölwechsel nach 1.000 km, danach alle 6.000 km oder 1 Jahr, Ölfilter nach 1.000 km, danach alle 18.000 km. Kühlmittel alle 4 Jahre oder 20.000 km; Bremsflüssigkeit alle 2 Jahre; Bremsschlauch alle 4 Jahre; Kraftstoffschlauch alle 4 Jahre; Kette reinigen und schmieren alle 1.000 km.',
      'zuendkerze': 'NGK CPR7EA-9 oder DENSO U22EPR9, 0,8–0,9 mm; Wechsel alle 10.000 km (Handbuch).',
      'kraftstoffschlauch': 'Wechsel alle 4 Jahre; Bremsschlauch alle 4 Jahre, Bremsflüssigkeit alle 2 Jahre (EU-Handbuch).',
      'kette': 'Reinigen und Schmieren alle 1.000 km; Durchhang 20–30 mm.',
      'reifendruck': '250 kPa (2,50 bar) vorn und hinten, solo und zu zweit (Handbuch EU/US/JP).',
      'ventilspiel': 'Kalt Einlass 0,05–0,10 mm / Auslass 0,17–0,22 mm (GSX250R-A-Handbuch China, Q61; in der EU/US-Wartungstabelle bei jedem Intervall prüfen).',
      'oelwechsel': '2.100 ml ohne Filter / 2.200 ml mit Filter / 2.400 ml Überholung; Kühlmittel 1.350 ml.',
      'garantie_ph': '24 Monate oder 20.000 km (Suzuki Philippines, Handbuchanhang).'
    }
  },
  'ausstattung': ['248-cm³-Parallel-Twin mit SOHC 2 Ventilen und 2-in-1-Auspuffanlage', 'JP 2026: LED-Scheinwerfer mit seitlichen Positionslampen und LED-Rücklicht (EU L8/US 2018: H4-Halogen)', 'Voll-LCD-Instrument mit Ganganzeige, Ölwechselanzeige, Voltmetermodus', 'Clip-On-Lenker und geteilte Fahrer-/Sozius-Sitzbank', '10-Speichen-Gussräder mit IRC-Reifen (RX-01F D / RX-01R)', 'Petal-Bremsscheiben 290/240 mm mit Nissin-Sätteln und ABS (Bosch)', 'KYB-Teleskopgabel (115 mm Federweg) und Zweiarmschwinge (125 mm Federweg)', '15-l-Tank, 181 kg fahrfertig, 790 mm Sitzhöhe'],
  'merkmale_fuer_3d': [
    'Silhouette: vollverkleideter Sporttourer mit hohem, spitz zulaufendem Heck, tief sitzendem Tank und breiter Frontmaske; Windschild kurz und klar (nicht getönt).',
    'Front: zentraler Scheinwerfer – JP 2026 mit LED (oben Abblend-, unten Fernlicht), EU L8 2016/17 und US 2018 mit H4-Halogenbirne; schmale LED-Positionslampen seitlich in der Verkleidung, Blinker mit klaren Linsen an der Verkleidungskante, Spiegel auf der oberen Verkleidung montiert.',
    'Verkleidung: zweiteilige Seitenverkleidung mit großen Lufteinlässen (schwarz), schwarzer Unterverkleidung (Motor unten sichtbar), großer Kühleröffnung; Tank mit großer Mittelfläche und Knieeinschnitten.',
    'Antrieb: 2-Zylinder-Parallel-Twin quer eingebaut, SOHC-Zylinderkopf mit 2 Ventilen; 2-in-1-Auspuff – Krümmer vor dem Motor, langer silberner Endschalldämpfer rechts unten mit schwarzer Endkappe und Hitzeschild.',
    'Fahrwerk: Stahl-Semi-Double-Cradle-Rahmen schwarz; konventionelle Telegabel (115 mm Federweg), Zweiarmschwinge (125 mm Federweg, Federbein 7-fach vorspannbar); kein USD.',
    'Räder/Bremsen: schwarze 10-Speichen-Gussräder (17×3.00 vorn / 17×4.00 hinten, Drittanbieter), 110/80-17 vorn, 140/70-17 hinten; gelochte Petal-Scheiben Ø 290 mm vorn und Ø 240 mm hinten, Nissin-Sättel (2 Kolben vorn, 1 Kolben hinten), ABS-Ringe; vorderer Bremssattel links (Fotos).',
    'Cockpit: rechteckiges LCD-Display mit Drehzahlband oben, großer Ganganzeige rechts, Tankanzeige; Kontrollleuchten seitlich; Clip-Ons mit schwarzen Griffen, kurze schwarze Spiegel.',
    'Heck: geteilte Sitzbank (Fahrer flach, Sozius höher), Soziusgriff, Kennzeichenträger mit klaren Blinkern, LED-Rücklicht V-förmig; kein zentrales Schutzblech.',
    'Farbdetails: QHV blau mit großem SUZUKI-Schriftzug und gelbgrünen Streifen; QHW weiß mit blauer Unterverkleidung; BKJ rot/schwarz; YAY schwarz mit blauen Dekoren. 2016er-EICMA-QHV nicht mit 2017/2026er-QHV verwechseln.'
  ],
  'historie': '2016 Marktstart in China; Japan/Europa ab April 2017. 2018 wurde QHV in Japan ergänzt; 2019 Rückruf Bremslichtschalter; 2021 ABS in Japan serienmäßig (181 kg). 2023 Abgas-Update in Japan (Rei 2) und neue Preise; 2024 Preise 635.800/647.900 ¥. 2026: neue Farbpalette in Japan, LED-Scheinwerfer neu, Preis unverändert. US-Modell: 2018–2025 mit H4-Halogen, Preise 2018 4.549 $, 2022/23 4.999 $, 2025 5.149 $ (US-Pressemeldungen/Broschüre).',
  'konflikte': [
    'Verdichtung: JP 2026, Global 2026, Haojue und das EU-Handbuch L8 (ab 2018) nennen 11,5 : 1; das EU-Pressemappen-Factsheet L8 von 2016 druckt abweichend 11,0 : 1 – sehr wahrscheinlich ein Druckfehler, wird aber dokumentiert.',
    'Leistung/Drehmoment: JP 2026 18 kW/24 PS und 22 Nm; EU L8 18,4 kW/25 PS und 23,4 Nm. Hubraum, Verdichtung und Mechanik sind gleich; die Abweichung betrifft Abstimmung/Zulassung.',
    'Tank: EU-Factsheet L8 und JP 2026 nennen 15,0 l; der EU-Gesamtkatalog 2020 (GSX250RA/ZA) nennt 15,4 l. Für 3D ist 15,0 l die belegte Werksangabe.',
    'Scheinwerfer: JP 2026 hat neu einen LED-Scheinwerfer (JP-Seite/Katalog); EU-L8-Handbuch (2017/18) und US-Handbuch (2018) nennen eine H4-Halogenlampe 12 V 60/55 W. Positionslampen und Rücklicht sind in allen Versionen LED.',
    '2016er-EICMA-Pressefotos in QHV zeigen ein abweichendes Dekor gegenüber der 2017er-Serie und dem 2026er-Katalog (beide QHV). Für 3D das Serien-2017/2026-Dekor verwenden.',
    'Collage-Bild 1 ist mit „250cc Suzuki“ beschriftet, zeigt aber eindeutig eine GSX250R in Pearl Glacier White No.2 (QHW); Collage-Bild 2 trägt das falsche Label „GSK250R“ und zeigt eine Gixxer SF 250 (siehe Collage-Abgleich).',
    'Farbanzahl/-codes: Global 2026 nennt sechs Farben (YAY, BKJ, BHM, BFE, QHV, QHW), Japan 2026 nur vier (QHV, QHW, BKJ, YAY).',
    'Das als „GIXXER-250FSF.pdf“ verlinkte PDF von Suzuki Philippines ist tatsächlich das GSX250RL/RLX Owner’s Manual (GSX250R) – byte-identisch mit dem hier archivierten GSX-Handbuch, kein Gixxer-Handbuch.'
  ],
  'unsicherheiten': [
    'Standrohrdurchmesser 37 mm und Felgenbreiten 17×3.00/4.00 stammen nur aus Drittanbieter-Typdaten, nicht aus einer Suzuki-Publikation.',
    'Ventilspiel (IN 0,05–0,10 mm / EX 0,17–0,22 mm) steht in der Wartungstabelle der chinesischen GSX250R-A-Ausgabe (Q61, PDF auf einem Drittanbieter-Host, nicht von Suzuki geladen); die EU/US-Handbücher nennen nur „prüfen“, keine Zahl.',
    'Rahmen- und Schwingengeometrie, Gabelversatz, Auspuffführung, Sitzbankmaße, Federraten und Dämpferkennlinien sind nicht veröffentlicht und müssen aus Fotos geschätzt werden.',
    'Ob die LED-Einheit der JP-2026er zusätzliche seitliche Abblendfunktionen hat, ist nur über Fotos zu klären; Blinkerfarbe klar (Fotos), Lampentyp Glühlampe 12 V 10 W (Handbuch).',
    'Lack-Hexwerte sind Näherungen aus Fotos/Webseiten und keine Lackcodes.'
  ],
  'rueckrufe': [
    'JP 15.03.2018 (Start 16.03.2018): Servicekampagne rechter Lenkerschalter/Starterschalter (Wasser kann den Start auslösen); GSX250R 2.876 Fahrzeuge (Produktion 16.03.–13.11.2017), zusammen mit V-Strom 250 1.162. Quelle Q44.',
    'JP 21.08.2018 (Start 22.08.2018): Servicekampagne ECM/O2-Sensor-Fehldiagnose (falsche Warnleuchte); GSX250R 2.975 (16.03.–16.11.2017). Quelle Q45.',
    'JP 06.06.2019 (Start 07.06.2019): Rückruf hinterer Bremslichtschalter (Korrosion); 4.337 Fahrzeuge (FIN LC6DN11AZ01100100–01104436, 16.03.2017–15.04.2019). Quelle Q46.',
    'EU 23.04.2021: Safety Gate/RAPEX A12/00531/21 – falsche Scheinwerferbirne kann durch Motorvibrationen brechen; Fahrzeuge produziert 06.02.2017–27.02.2018. Quelle Q54. JP: entsprechender Rückruf am 04.03.2021 (3.548 Fahrzeuge laut CAA/MLIT, nicht lokal archiviert).',
    'US/Kanada 2019: Rückruf 2A90 / NHTSA 19V418000 / Transport Canada 2019271 (hinterer Bremslichtschalter, 2018–2019; US 2.640 Fahrzeuge). Quellen Q55, Q58.',
    'JP 17.07.2025: Rückruf Tankeinfüllstutzen (Delle in der Dichtfläche, Tankdeckel-Dichtung); GSX250R 8BK-DN12B 107 Fahrzeuge (Produktion 13.09.–05.12.2024), zusammen mit V-Strom 250 313. Quelle Q49.',
    'US 2018: Servicekampagne 2A82 (Starterschalter, Q56); US 2020/21: Rückruf 20V612000 (Scheinwerferbirne, 2.100 Fahrzeuge, Q57); US-Emissionsrückruf 2A85 (ECM, 2018). Australien 2019: REC-001246 (Bremslichtschalter, Q59; Website am 27.12.2026 nicht erreichbar).'
  ],
  'bilder': by_model.get('gsx250r', [])
 },
 {
  'id': 'gixxer-sf-250', 'name': 'Suzuki Gixxer SF 250', 'seed_name': 'Suzuki Gixxer SF 250', 'ordner': '02-suzuki-gixxer-sf-250',
  'katalog': '2026 (Japan: 8BK-ED22Y, Katalog 2026.02; Indien: E20-Update 2026, zusätzlich FFV-Bioethanolvariante)',
  'positionierung': 'Vollverkleideter 250er-Sportler auf Basis des ölgekühlten 249-cm³-Einzylinders (SOCS, SOHC 4 Ventile), der mit der Gixxer 250 und der V-Strom 250SX verwandt ist. In Japan 2026 als Import aus Indien mit 158 kg; in Indien 2026 mit E20-Abstimmung (26,5 PS) und zusätzlicher FFV-Variante für E85 (27,9 PS). Die SF 250 ist die vollverkleidete Schwestermaschine der nackten Gixxer 250 und teilt Motor, Rahmen und Fahrwerk mit ihr: 41-mm-Gabel, 300/220-mm-Scheiben, 10-Speichen-Räder, 110/70-17 und 150/60-17, 120/133 mm Federweg (Drittanbieter).',
  'seiten': {'jp_2026': 'https://www1.suzuki.co.jp/motor/lineup/gsx250frlm6/', 'in_2026': 'https://www.suzukimotorcycle.co.in/product-details/gixxer-sf-250', 'au_2026': 'https://suzukimotorcycles.com.au/range/road/gixxer-sf-250', 'my': 'https://www.suzuki.com.my/gixxersf250', 'jp_pressemitteilung_2020': 'https://www.suzuki.co.jp/release/b/2020/0319'},
  'preis': {'jp_2026_jpy': 525800, 'jp_hinweis': 'MOP inkl. 10 % MwSt. in Japan (Katalog 2026.02): 525.800 ¥ (2020 bei Marktstart 481.800 ¥).', 'in_hinweis': 'Indien (ex-showroom Delhi): GIXXER SF 250 1.89.768 ₹ und GIXXER 250 1.81.517 ₹ laut Suzuki-India-Pressemitteilung vom 15.01.2026; FFV-Variante ab 2.16.500 ₹ (Marktstart Januar 2025). Produktseite: Spanne ca. 1.84.516–1.99.536 ₹. Ab 07.09.2026 neue Farbe Glass Sparkle Black + Metallic Oort Gray.', 'au_2026_aud': 6490, 'au_hinweis': 'Australien MY26: 6.490 AUD „Ride away“ (vorher 6.790 AUD; Suzuki Australia).', 'stand': '2026-12-27'},
  'farben': [
    {'name': 'Triton Blue Metallic / Pearl Glacier White', 'code': 'AGQ', 'website_hex': '#1B62AE', 'karosserie': 'Blau-weiße Vollverkleidung mit blauen GIXXER-Dekoren, silbernen Zierstreifen und weißer Seitenverkleidung', 'gabel': 'Teleskopgabel, schwarze Standrohre (Fotos)', 'raeder': 'Schwarze 10-Speichen-Gussräder mit gelbgrünen Felgenrandstreifen, 17 Zoll', 'schwinge': 'Zweiarmschwinge, schwarz', 'auspuff': 'Silberner Endschalldämpfer rechts mit Doppelauslass, schwarze Endkappe/Hitzeschild', 'weitere_details': 'Entspricht Collage-Bild 3 („Suzuki Gixxer SF 250“, blau/weiß). Schwarzer Rahmen/Motor, schwarze Sitzbank, LED-Scheinwerfer.'},
    {'name': 'Pearl Glacier White / Mat Platinum Silver Metallic No.2', 'code': 'DDG', 'website_hex': '#E9E6DD', 'karosserie': 'Weiße Karosserie mit goldgelbem GIXXER-Schriftzug und grau-silbernen Dekoren', 'gabel': 'Teleskopgabel, schwarz (Fotos)', 'raeder': 'Schwarze 10-Speichen-Gussräder mit gelben Felgenrandstreifen', 'schwinge': 'Zweiarmschwinge, schwarz', 'auspuff': 'Silberner Endschalldämpfer mit Doppelauslass', 'weitere_details': 'Entspricht Collage-Bild 2 („GSK250R“) – tatsächlich Gixxer SF 250 in DDG. Schwarzer Rahmen/Motor, schwarze Sitzbank.'},
    {'name': 'Glass Sparkle Black', 'code': 'YVB', 'website_hex': '#17191C', 'karosserie': 'Schwarz mit roten GIXXER-/SUZUKI-Dekoren', 'gabel': 'Teleskopgabel, schwarz', 'raeder': 'Schwarze 10-Speichen-Gussräder mit roten Felgenrandstreifen', 'schwinge': 'Zweiarmschwinge, schwarz', 'auspuff': 'Silberner Endschalldämpfer mit Doppelauslass', 'weitere_details': 'Schwarzer Rahmen/Motor, schwarze Sitzbank.'},
    {'name': 'MotoGP-Edition 2023 (Malaysia)', 'code': 'historisch (kein Code)', 'website_hex': '#1D5FB5', 'karosserie': 'Blau-weiße MotoGP-/Ecstar-Lackierung mit Rennstreifen-Grafik', 'gabel': 'Teleskopgabel, schwarz (Fotos)', 'raeder': 'Goldfarbene Gussräder (Fotos)', 'schwinge': 'Zweiarmschwinge, schwarz', 'auspuff': 'Silberner Endschalldämpfer mit Doppelauslass', 'weitere_details': 'Nur 2023 in Malaysia als Sonderlackierung belegt; nicht Teil der 2026er-Palette. Nur als Dekor-/Historienreferenz archiviert.'}
  ],
  'farben_weitere': 'Japan 2026: AGQ, DDG, YVB (drei Farben, JP-Katalog). Indien 2026: Presse 15.01.2026 nennt Metallic Triton Blue / Pearl Glacier White, Pearl Glacier White / Metallic Mat Platinum Silver No.2 (neu) und Glass Sparkle Black (neu); ab 07.09.2026 zusätzlich Glass Sparkle Black + Metallic Oort Gray. FFV: Metallic Mat Black No. 2 / Metallic Mat Bordeaux Red und Metallic Mat Black No. 2 (2025), 2026 zusätzlich Glass Sparkle Black + Metallic Oort Gray und Glass Sparkle Black. Website-Farbfelder: YSF/YWW, YVB/YHG, YVB. Australien MY26: Metallic Triton Blue / Pearl Glacier White.',
  'technische_daten': {
    'motortyp': '1 Zylinder, 4-Takt, ölgekühlt (Suzuki Oil Cooling System, SOCS), SOHC, 4 Ventile (Motorcode EJA1)', 'hubraum_cm3': 249, 'bohrung_mm': 76.0, 'hub_mm': 54.9,
    'verdichtung': '10,7 : 1', 'gemischaufbereitung': 'Kraftstoffeinspritzung (SEP)',
    'leistung': '19 kW (26 PS) @ 9.300/min (JP 2026); Indien 2026 E20: 26,5 PS @ 9.300/min; Indien FFV: 27,2 PS (E20) / 27,9 PS (E85) @ 9.300/min (Broschüre 02/2025)',
    'drehmoment': '22 Nm @ 7.300/min (JP 2026); Indien E20: 22,2 Nm @ 7.300/min; FFV: 22,5 Nm @ 7.500/min',
    'kupplung': 'Ölbad, Mehrscheiben, Schraubenfedern', 'getriebe': '6-Gang, konstanter Eingriff (1. 2,500 / 2. 1,687 / 3. 1,315 / 4. 1,111 / 5. 0,954 / 6. 0,826)', 'endantrieb': 'Kette; Primär 3,086 (71/23), Sekundär 3,076 (40/13); Kette 520er, 108 Glieder, DAIDO DID520VF3 (TW-Handbuch)',
    'start': 'Elektrostarter', 'zündung': 'Volltransistor-Zündung', 'kuehlung': 'Ölkühlung (SOCS: separate Öljacke um den Brennraum, Ölkühler, Boundary-Layer-Breaker)', 'verbrauch': '44,5 km/L (60 km/h, 2 Personen) und 34,5 km/L WMTC Klasse 3-1 (JP 2026); 2020er-Pressemitteilung: 45,0 km/L',
    'rahmen': 'Diamond-Rahmen (Stahl, schwarz lackiert)',
    'gabel': 'Teleskopgabel, Ø 41 mm, nicht einstellbar; Federweg 120 mm (Drittanbieter-Test AMCN, Q62; nicht offiziell)',
    'federbein': 'Zweiarmschwinge mit Monofederbein, 7-stufig einstellbare Federvorspannung; Federweg hinten 133 mm (Drittanbieter AMCN, Q62)',
    'schwinge': 'Stahl-Zweiarmschwinge, schwarz',
    'bremsen_vorne': 'Hydraulische Einzelscheibe Ø 300 mm, 2-Kolben-Sattel (ByBre laut Tests), Dual-Channel-ABS',
    'bremsen_hinten': 'Hydraulische Einzelscheibe Ø 220 mm, 1-Kolben-Sattel (ByBre laut Tests), Dual-Channel-ABS',
    'reifen_vorne': '110/70R17 M/C 54H (JP 2026; Indien 54S), schlauchlos; JP-Serienreifen DUNLOP GPR-300F Z (Handbuch), Indien/Australien MRF Revz',
    'reifen_hinten': '150/60R17 M/C 66H (JP 2026; Indien 66S), schlauchlos; JP-Serienreifen DUNLOP GPR-300 Z (Handbuch)',
    'reifendruck': 'JP-Handbuch: 200 kPa vorn / 225 kPa hinten solo, 200 kPa / 250 kPa zu zweit; Indien (Suzuki-Blog): 29 psi / 33 psi (200 / 228 kPa) solo und zu zweit',
    'felgenbreite': '17×MT3.00 vorn / 17×MT4.00 hinten (Drittanbieter-Typdaten)',
    'radtyp': 'Aluminium-Gussräder, 17 Zoll, 10 Speichen (JP-Pressemitteilung 2020)',
    'zuendkerze': 'NGK MR8E-9, Elektrodenabstand 0,8–0,9 mm (JP-Handbuch 2022)',
    'ventilspiel': 'kalt Einlass 0,10–0,16 mm / Auslass 0,20–0,26 mm (Angabe aus Suzuki-Reparaturhandbuch via Fachblog; nicht im Owner’s Manual; am 27.12.2026 öffentlich nicht nachprüfbar)',
    'oelwechsel': '1.180 ml ohne Filter / 1.200 ml mit Filter / 1.800 ml Gesamt; SAE 10W-40, API SG–SN, JASO MA/MA1/MA2 (JP-Handbuch 2022)',
    'kette': '520er, 108 Glieder, DAIDO DID520VF3; Durchhang 20–30 mm; Sekundär 40/13 (TW-Handbuch)',
    'batterie': '12 V 6 Ah (21,6 kC/10 HR), Typ YTX7L-BS; Sicherungen 10/15/20 A (Handbuch)',
    'drehmomente': 'Ölablassschraube 21 N·m, Ölfilterdeckel 10 N·m, Vorderachse 65 N·m, Achsklemme 23 N·m, vorderer Bremssattel 26 N·m, Hinterachse 65 N·m (JP/TW-Handbuch)',
    'leerlaufdrehzahl': '1.500/min (JP-Handbuch 2022); Taiwan 1.300 ± 100/min',
    'lenkkopfwinkel': '24°20′', 'nachlauf_mm': 96, 'laenge_mm': 2010, 'breite_mm': 740, 'hoehe_mm': 1035, 'sitzhoehe_mm': 800, 'radstand_mm': 1345, 'bodenfreiheit_mm': 165, 'wenderadius_m': 2.6,
    'gewicht_fahrfertig_kg': 158, 'gewicht_indien_kg': 161, 'gewicht_ffv_kg': 163, 'gewicht_taiwan_kg': 159, 'tank_l': 12.0, 'oel_l': 1.8,
    'instrument': 'Digital-LCD mit Drehzahlband, Ganganzeige, Tankanzeige, Uhr, zwei Tageskilometern; Indien 2026 mit Bluetooth-Konsole und Suzuki Ride Connect (Turn-by-Turn-Navigation, Anruf-/SMS-/WhatsApp-Hinweise, ETA, Last-Parked-Location). JP-/TW-Modell ohne Bluetooth.',
    'beleuchtung': 'LED-Scheinwerfer mit breiter Linse, LED-Rücklicht; Blinker mit klaren Linsen und Glühlampen 12 V 10 W (JP-Handbuch 2022) – keine LED-Blinker belegt.',
    'service_sec': {
      'wartung': 'JP-Handbuch: Ölwechsel nach 1.000 km/1 Monat, danach alle 6.000 km oder 1 Jahr; Ölfilter nach 1.000 km, danach alle 18.000 km. PH-Export-Handbuch-Tabelle: 1.000 / 4.000 / 8.000 / 12.000 / 16.000 / 20.000 km (1 / 4 / 8 / 12 / 16 / 24 Monate); Taiwan: 1.000 / 5.000 / 10.000 / 15.000 km. Zündkerze alle 10.000 km; Kraftstoffschlauch alle 4 Jahre; Bremsflüssigkeit alle 2 Jahre; Bremsschlauch alle 2 Jahre (PH) bzw. 4 Jahre (V-Strom-Handbuch); Kette reinigen/schmieren alle 1.000 km.',
      'kette': 'Kette reinigen/schmieren alle 1.000 km, Durchhang 20–30 mm.',
      'reifendruck': 'JP: 200 kPa vorn / 225 kPa hinten solo, 200 / 250 kPa zu zweit; Indien: 29 psi / 33 psi (200 / 228 kPa) solo und zu zweit.',
      'zuendkerze': 'NGK MR8E-9, 0,8–0,9 mm; Wechsel alle 10.000 km.',
      'ventilspiel': 'Bei jedem Service prüfen (I); Sollwert kalt 0,10–0,16 mm Einlass / 0,20–0,26 mm Auslass (Reparaturhandbuch-Angabe via Fachblog; öffentlich nicht nachprüfbar).',
      'garantie_indien': 'Indien: 3 Jahre optionale Garantie über Händler (Broschüre 2026); Seriengarantie nicht spezifiziert.'
    }
  },
  'ausstattung': ['249-cm³-SOCS-Ölkühlmotor mit SOHC 4 Ventilen', 'Wide-LED-Scheinwerfer und LED-Rücklicht', 'Digital-LCD; Indien 2026 mit Bluetooth/Suzuki Ride Connect', '41-mm-Telegabel (120 mm Federweg, Drittanbieter), 7-fach verstellbares Federbein (133 mm, Drittanbieter)', '300-mm-Vorderradscheibe und 220-mm-Hinterradscheibe mit Dual-Channel-ABS', '110/70-17- und 150/60-17-Reifen (JP: Dunlop GPR-300, Indien/AU: MRF Revz)', 'Twin-Muffler mit Doppelauslass', 'Clip-On-Lenker (SF), geteilte Sitzbank, Soziusgriff', '12-l-Tank, 800 mm Sitzhöhe'],
  'merkmale_fuer_3d': [
    'Silhouette: kompakter Vollverkleidungs-Sportler mit niedriger, breiter Front und hohem, schlankem Heck; deutlich schmaler als die GSX250R, Einzylinder-Motor unten teilweise sichtbar, Zweiarmschwinge.',
    'Front: breite, flach liegende LED-Scheinwerfereinheit in der Verkleidungsspitze, darüber Windschild; Spiegel an der Verkleidung, Blinker mit klaren Linsen an der Verkleidung (Fotos).',
    'Verkleidung: große Seitenverkleidung mit eckigem Lufteinlass und „GIXXER“-Schriftzug, Übergang in schwarze Unterverkleidung; Tank mit steiler Vorderkante, Sitzbank zweistufig.',
    'Antrieb: ölgekühlter Einzylinder (Kühlrippen, Öljacke, separater Ölkühler vor dem Motor), 2-in-1-Auspuff mit kurzem silbernem Endschalldämpfer rechts und zwei runden Endrohren.',
    'Fahrwerk: schwarzer Diamond-Rahmen aus Stahl, konventionelle 41-mm-Telegabel (120 mm Federweg, Drittanbieter), Zweiarmschwinge mit Monofederbein, 7-stufiger Federvorspannung und 133 mm Federweg (Drittanbieter).',
    'Räder/Bremsen: 17-Zoll-Gussräder mit 10 Speichen (3.00/4.00, Drittanbieter), 110/70 vorn, 150/60 hinten; 300-mm-Einzelscheibe vorn mit 2-Kolben-Sattel, 220 mm hinten mit 1-Kolben-Sattel (ByBre laut Tests), ABS-Ringe.',
    'Cockpit: LCD-Display in der Verkleidung, Clip-Ons; Indien-Version mit Bluetooth-Taste/Anzeige im Display, JP/TW ohne.',
    'Heck: kurzes Heck mit LED-Rücklicht, Kennzeichenträger, Soziusgriff; kein zentrales Schutzblech.',
    'Farbdetails: AGQ blau/weiß (Collage 3), DDG weiß mit Gold-Grafik (Collage 2, „GSK250R“), YVB schwarz mit roten Dekoren; MotoGP-Edition 2023 blau/weiß mit goldenen Felgen (historisch).'
  ],
  'historie': 'Marktstart Japan: Gixxer SF 250 am 24.04.2020 für 481.800 ¥, Gixxer 250 am 17.06.2020 für 448.800 ¥ (Produktion Indien). Indien BS6-Launch 28.05.2020: SF 250 1.74.000 ₹ (MotoGP-Edition 1.74.900 ₹), Gixxer 250 1.63.400 ₹. Oktober 2020: Triton Blue/Silver. Januar 2025: FFV-Variante (E85) ab 2.16.500 ₹, 163 kg, 27,2 PS (E20) / 27,9 PS (E85). Januar 2026: neue Farben in Indien, Preise 1.89.768 ₹ (SF 250) / 1.81.517 ₹ (Gixxer 250). September 2026: neue Farbe Glass Sparkle Black + Metallic Oort Gray. Japan 2026: Farbwechsel, 525.800 ¥.',
  'konflikte': [
    'Collage-Bild 2 ist „Suzuki GSK250R“ beschriftet, zeigt aber eine Gixxer SF 250 in Pearl Glacier White / Mat Platinum Silver (DDG). „GSK250R“ existiert weder im Datenbestand (server/seed.ts) noch im Suzuki-Modellprogramm; wahrscheinlich ein Tippfehler/Verwechslung.',
    'Gewicht: Japan 158 kg, Indien 161 kg (E20 2026), FFV 163 kg, Taiwan 159 kg. Leistung: Japan 19 kW/26 PS, Indien E20 26,5 PS, FFV 27,2 PS (E20) / 27,9 PS (E85).',
    'Instrument/Ausstattung: Indien 2026 bewirbt Bluetooth/Suzuki Ride Connect; der japanische 2026er-Katalog und das JP-Handbuch nennen kein Bluetooth. Marktversion vor 3D klären.',
    'Reifen: JP-Serie Dunlop GPR-300F Z / GPR-300 Z (Handbuch), Indien/Australien MRF Revz (Tests). Reifendruck: JP 200/225 kPa solo, 200/250 zu zweit; Indien 29/33 psi (200/228 kPa) solo und zu zweit.',
    'Preise Indien: 2020 (BS6) 1.74.000 ₹, Jan 2026 1.89.768 ₹ (SF 250); FFV ab 2.16.500 ₹ (Jan 2025). Produktseite nennt eine Spanne von ca. 1.84.516–1.99.536 ₹; die frühere JS-Anzeige (7,55,622 ₹) war unbrauchbar.',
    'Federweg 120/133 mm und Sattelmarke ByBre stammen aus Presse-/Typdaten (AMCN Q62, Tests), nicht aus Suzuki-Unterlagen; das Owner’s Manual nennt keine mm-Werte. AMCN nennt für die Gixxer 250 1340 mm Radstand und 95 mm Nachlauf, für die SF 250 1345 mm / 96 mm; der JP-Katalog nennt 1345 mm / 96 mm für beide.',
    'Die MotoGP-Edition (Malaysia 2023) ist nicht Teil der 2026er-Palette; nicht mit dem 2026er-Blau/Weiß (AGQ) verwechseln (Goldfelgen/MotoGP-Dekor).',
    'Die als GIXXER-250FSF.pdf verlinkte Datei ist das GSX250R-Handbuch, nicht das SF-250-Handbuch; das JP-Handbuch 2022 (Web99011-41K40) gilt für Gixxer 250 und SF 250 gemeinsam.'
  ],
  'unsicherheiten': [
    'Federweg 120/133 mm nur aus einem Presse-Test (AMCN); offizielle Suzuki-Angabe fehlt.',
    'Ventilspiel nur aus einem Fachblog, der das Suzuki-Reparaturhandbuch zitiert; nicht im Owner’s Manual enthalten und am 27.12.2026 öffentlich nicht nachprüfbar (keine Quelle gefunden).',
    'Rahmen-/Schwingengeometrie, Gabelversatz, Auspuffführung, Sitzbankmaße, Dämpferkennlinien nicht veröffentlicht; Felgenbreiten 3.00/4.00 nur aus Drittanbieter-Typdaten.',
    'Farbcode der Indien-2026er-Blau/Weiß-Lackierung (YSF/YWW) vs. JP AGQ (Triton Blue Metallic / Pearl Glacier White) nicht identisch benannt, aber optisch gleich.',
    'Hexwerte sind Näherungen aus Fotos.'
  ],
  'rueckrufe': [
    'JP 06.01.2021 (Start 07.01.2021): Rückruf Canister-Breatherschlauch nicht angeschlossen (vgl. auch Gixxer 150); Gixxer 250/SF 250 (2BK-ED22B) 1.444 Fahrzeuge (Produktion 06.04.–28.09.2020). Quelle Q47.',
    'JP 31.07.2025 (Start 01.08.2025): Rückruf falscher hinterer Bremssattel (Bremswirkung kann ausfallen); 6 Fahrzeuge (8BK-ED22Y, Produktion 2023/2024), Tausch Sattel + Scheibe. Quelle Q50.',
    'Taiwan 04.10.2022: Rückruf Auspuff-Endrohrwinkel (509 Fahrzeuge, 2021–2022). Quelle Q51. 15.09.2023: Rückruf Nockenwelle (Wärmebehandlung, 158 Fahrzeuge, 2022). Quelle Q52. 10.09.2025: Rückruf hinterer Bremssattelhalter/Sattel (1.644 Fahrzeuge, 2021–2024). Quelle Q53.',
    'Malaysia 17.09.2025: Rückruf hinterer Bremssattel prüfen/tauschen, 2.538 Einheiten (GSX250RL/GSX250FRL, FIN-Bereich P08). Quelle Q60 (Seite blockiert automatisierte Abrufe).',
    'Indien Februar 2024: Nockenwellen-Rückruf für Gixxer 250, Gixxer SF 250 und V-Strom SX (Berichte über exzessive Auslassnocken-Abnutzung; keine offizielle Suzuki-India-Notice lokal gefunden).'
  ],
  'bilder': by_model.get('gixxer-sf-250', [])
 },
 {
  'id': 'gixxer-250', 'name': 'Suzuki Gixxer 250', 'seed_name': 'Suzuki Gixxer 250', 'ordner': '03-suzuki-gixxer-250',
  'katalog': '2026 (Japan: 8BK-ED22Y, Katalog 2026.02, MOP 492.800 ¥; Indien: E20-Update 2026)',
  'positionierung': 'Nackte 250er-Streetfighter-Schwester der Gixxer SF 250: gleicher ölgekühlter 249-cm³-Einzylinder (SOCS, SOHC 4 Ventile), gleicher Diamond-Rahmen, 41-mm-Telegabel, 7-fach verstellbares Federbein, Dual-Channel-ABS und Doppelauspuff – aber ohne Vollverkleidung, 805 mm breit, 154 kg (JP) bzw. 156 kg (Indien). In Japan 2026 in drei Farben ab 492.800 ¥; in Indien 2026 mit E20-Abstimmung (26,5 PS) und neuer Farbe Glass Sparkle Black / Metallic Oort Gray.',
  'seiten': {'jp_2026': 'https://www1.suzuki.co.jp/motor/lineup/gsx250rlm6/', 'in_2026': 'https://www.suzukimotorcycle.co.in/product-details/gixxer-sf-250', 'my': 'https://www.suzuki.com.my/gixxer250', 'nz': 'https://www.suzuki.co.nz/motorcycles/model/gsx250rl/lams', 'jp_pressemitteilung_2020': 'https://www.suzuki.co.jp/release/b/2020/0319'},
  'preis': {'jp_2026_jpy': 492800, 'jp_hinweis': 'MOP inkl. 10 % MwSt. in Japan (Katalog 2026.02): 492.800 ¥ (2020 bei Marktstart 448.800 ¥). Indien (ex-showroom Delhi): GIXXER 250 1.81.517 ₹ laut Suzuki-India-Pressemitteilung vom 15.01.2026; Produktseite nennt eine Spanne von ca. 1.84.516–1.99.536 ₹.', 'in_hinweis': 'Indien: 1.81.517 ₹ (Pressemitteilung 15.01.2026, ex-showroom Delhi). Neuseeland: GSX250RL (LAMS) 4.999 NZD + ORC (Suzuki NZ, 27.12.2026).', 'nz_nzd': 4999, 'stand': '2026-12-27'},
  'farben': [
    {'name': 'Glass Sparkle Black / Triton Blue Metallic', 'code': 'KEL', 'website_hex': '#1764B2', 'karosserie': 'Blaue Tank-, Heck- und Fenderpartie mit schwarzen Seitenteilen und schwarzen GIXXER-Dekoren', 'gabel': 'Teleskopgabel, schwarze Standrohre (Fotos)', 'raeder': 'Schwarze 10-Speichen-Gussräder mit gelbgrünen Felgenrandstreifen', 'schwinge': 'Zweiarmschwinge, schwarz', 'auspuff': 'Silberner Endschalldämpfer mit Doppelauslass, schwarze Endkappe', 'weitere_details': 'Entspricht Collage-Bild 4 („Suzuki Gixxer 250“, blau/schwarz). Schwarzer Rahmen/Motor, schwarze Sitzbank.'},
    {'name': 'Pearl Glacier White / Mat Platinum Silver Metallic No.2', 'code': 'DDG', 'website_hex': '#E9E6DD', 'karosserie': 'Weiße Karosserie mit goldgelbem GIXXER-Schriftzug und grau-silbernen Dekoren', 'gabel': 'Teleskopgabel, schwarz (Fotos)', 'raeder': 'Schwarze 10-Speichen-Gussräder mit gelben Felgenrandstreifen', 'schwinge': 'Zweiarmschwinge, schwarz', 'auspuff': 'Silberner Endschalldämpfer mit Doppelauslass', 'weitere_details': 'Schwarzer Rahmen/Motor, schwarze Sitzbank.'},
    {'name': 'Glass Sparkle Black', 'code': 'YVB', 'website_hex': '#17191C', 'karosserie': 'Schwarz mit roten GIXXER-Dekoren', 'gabel': 'Teleskopgabel, schwarz', 'raeder': 'Schwarze 10-Speichen-Gussräder mit roten Felgenrandstreifen', 'schwinge': 'Zweiarmschwinge, schwarz', 'auspuff': 'Silberner Endschalldämpfer mit Doppelauslass', 'weitere_details': 'Schwarzer Rahmen/Motor, schwarze Sitzbank.'}
  ],
  'farben_weitere': 'Japan 2026: KEL, DDG, YVB (drei Farben, JP-Katalog 2026.02). Indien 2026: Presse 15.01.2026 nennt Metallic Triton Blue / Metallic Matte Black sowie Glass Sparkle Black; ab 07.09.2026 zusätzlich Glass Sparkle Black + Metallic Oort Gray; die Website-FAQ nennt bis zu sechs Farben inkl. Pearl Glacier White/Platinum Silver und Mattblack-Varianten. Neuseeland: GSX250RL in Blau (LAMS). Malaysia 2023 (Broschüre): zusätzlich Grau/Weiß und Blau.',
  'technische_daten': {
    'motortyp': '1 Zylinder, 4-Takt, ölgekühlt (SOCS), SOHC, 4 Ventile (Motorcode EJA1)', 'hubraum_cm3': 249, 'bohrung_mm': 76.0, 'hub_mm': 54.9,
    'verdichtung': '10,7 : 1', 'gemischaufbereitung': 'Kraftstoffeinspritzung (SEP)',
    'leistung': '19 kW (26 PS) @ 9.300/min (JP 2026); Indien 2026 E20: 26,5 PS @ 9.300/min', 'drehmoment': '22 Nm @ 7.300/min (JP 2026); Indien E20: 22,2 Nm @ 7.300/min',
    'kupplung': 'Ölbad, Mehrscheiben, Schraubenfedern', 'getriebe': '6-Gang, konstanter Eingriff (1. 2,500 / 2. 1,687 / 3. 1,315 / 4. 1,111 / 5. 0,954 / 6. 0,826)', 'endantrieb': 'Kette; Primär 3,086 (71/23), Sekundär 3,076 (40/13); Kette 520er, 108 Glieder, DAIDO DID520VF3 (TW-Handbuch)',
    'start': 'Elektrostarter', 'zündung': 'Volltransistor-Zündung', 'kuehlung': 'Ölkühlung (SOCS)', 'verbrauch': '44,5 km/L (60 km/h, 2 Personen) und 34,5 km/L WMTC Klasse 3-1 (JP 2026, gleiche Maschine wie SF 250)',
    'rahmen': 'Diamond-Rahmen (Stahl, schwarz)', 'gabel': 'Teleskopgabel, Ø 41 mm, nicht einstellbar; Federweg 120 mm (Drittanbieter-Test AMCN, Q62; nicht offiziell)', 'federbein': 'Zweiarmschwinge, Monofederbein, 7-stufig einstellbare Federvorspannung; Federweg hinten 133 mm (Drittanbieter AMCN, Q62)', 'schwinge': 'Stahl-Zweiarmschwinge, schwarz',
    'bremsen_vorne': 'Hydraulische Einzelscheibe 300 mm, 2-Kolben-Sattel (ByBre laut Tests), Dual-Channel-ABS', 'bremsen_hinten': 'Hydraulische Einzelscheibe 220 mm, 1-Kolben-Sattel (ByBre laut Tests), Dual-Channel-ABS',
    'reifen_vorne': '110/70R17 M/C 54H (JP; Indien 54S), schlauchlos; JP-Serie Dunlop GPR-300F Z (Handbuch)', 'reifen_hinten': '150/60R17 M/C 66H (JP; Indien 66S), schlauchlos; JP-Serie Dunlop GPR-300 Z (Handbuch)',
    'reifendruck': 'JP-Handbuch: 200 kPa vorn / 225 kPa hinten solo, 200 / 250 kPa zu zweit; Indien: 29 psi / 33 psi (200 / 228 kPa) solo und zu zweit',
    'felgenbreite': '17×MT3.00 vorn / 17×MT4.00 hinten (Drittanbieter-Typdaten)', 'radtyp': 'Aluminium-Gussräder, 17 Zoll, 10 Speichen (JP-Pressemitteilung 2020)',
    'zuendkerze': 'NGK MR8E-9, Elektrodenabstand 0,8–0,9 mm (JP-Handbuch 2022)', 'ventilspiel': 'kalt Einlass 0,10–0,16 mm / Auslass 0,20–0,26 mm (Angabe aus Suzuki-Reparaturhandbuch via Fachblog; nicht im Owner’s Manual; am 27.12.2026 öffentlich nicht nachprüfbar)',
    'oelwechsel': '1.180 ml ohne Filter / 1.200 ml mit Filter / 1.800 ml Gesamt; SAE 10W-40, API SG–SN, JASO MA/MA1/MA2 (JP-Handbuch 2022)',
    'kette': '520er, 108 Glieder, DAIDO DID520VF3; Durchhang 20–30 mm; Sekundär 40/13 (TW-Handbuch)',
    'batterie': '12 V 6 Ah (21,6 kC/10 HR), Typ YTX7L-BS; Sicherungen 10/15/20 A (Handbuch)',
    'drehmomente': 'Ölablassschraube 21 N·m, Ölfilterdeckel 10 N·m, Vorderachse 65 N·m, Achsklemme 23 N·m, vorderer Bremssattel 26 N·m, Hinterachse 65 N·m (JP/TW-Handbuch)',
    'leerlaufdrehzahl': '1.500/min (JP-Handbuch 2022); Taiwan 1.300 ± 100/min',
    'lenkkopfwinkel': '24°20′', 'nachlauf_mm': 96, 'laenge_mm': 2010, 'breite_mm': 805, 'hoehe_mm': 1035, 'sitzhoehe_mm': 800, 'radstand_mm': 1345, 'radstand_indien_mm': 1340, 'bodenfreiheit_mm': 165, 'wenderadius_m': 2.6,
    'gewicht_fahrfertig_kg': 154, 'gewicht_indien_kg': 156, 'gewicht_taiwan_kg': 155, 'tank_l': 12.0, 'oel_l': 1.8,
    'instrument': 'Digital-LCD (Drehzahlband, Ganganzeige, Tankanzeige, Uhr, Tageskilometer); Indien 2026 mit Bluetooth-Konsole und Suzuki Ride Connect (Turn-by-Turn-Navigation, Anruf-/SMS-/WhatsApp-Hinweise, ETA, Last-Parked-Location); JP/TW ohne Bluetooth.',
    'beleuchtung': 'Kompakter, dreigeteilter LED-Scheinwerfer (oben/unten), LED-Rücklicht, klare Blinker mit Glühlampen 12 V 10 W (TW-Handbuch), LED-Positionslicht – keine LED-Blinker belegt.',
    'service_sec': {
      'wartung': 'JP-Handbuch: Ölwechsel nach 1.000 km/1 Monat, danach alle 6.000 km oder 1 Jahr; Ölfilter nach 1.000 km, danach alle 18.000 km. PH-Export-Tabelle: 1.000 / 4.000 / 8.000 / 12.000 / 16.000 / 20.000 km (1 / 4 / 8 / 12 / 16 / 24 Monate); Taiwan: 1.000 / 5.000 / 10.000 / 15.000 km. Zündkerze alle 10.000 km; Kraftstoffschlauch alle 4 Jahre; Bremsflüssigkeit alle 2 Jahre; Bremsschlauch alle 2 Jahre (PH) bzw. 4 Jahre; Kette reinigen/schmieren alle 1.000 km.',
      'kette': 'Reinigen/Schmieren alle 1.000 km, Durchhang 20–30 mm.', 'reifendruck': 'JP 200/225 kPa solo, 200/250 kPa zu zweit; Indien 29/33 psi.', 'zuendkerze': 'NGK MR8E-9, 0,8–0,9 mm; Wechsel alle 10.000 km.', 'ventilspiel': 'Kalt 0,10–0,16 mm Einlass / 0,20–0,26 mm Auslass (Reparaturhandbuch-Angabe via Fachblog; öffentlich nicht nachprüfbar).'
    }
  },
  'ausstattung': ['Nackter 249-cm³-SOCS-Ölkühlmotor (SOHC 4 Ventile)', 'Kompakter dreigeteilter LED-Scheinwerfer, LED-Rücklicht', 'Digital-LCD; Indien 2026 mit Bluetooth/Suzuki Ride Connect', '41-mm-Telegabel (120 mm, Drittanbieter), 7-fach verstellbares Federbein (133 mm, Drittanbieter)', '300-mm-Scheibe vorn, 220 mm hinten, Dual-Channel-ABS', '110/70-17 und 150/60-17 (JP: Dunlop GPR-300)', 'Twin-Muffler mit Doppelauslass', 'Breiter Lenker, geteilte Sitzbank, Soziusgriff', '12-l-Tank, 800 mm Sitzhöhe, 805 mm Breite, 154 kg (JP) / 156 kg (Indien)'],
  'merkmale_fuer_3d': [
    'Silhouette: nackter, kompakter Streetfighter mit steilem, breitem Tank, flacher Sitzbank und hochgezogenem Heck; keine Verkleidung, Motor und Rahmen seitlich sichtbar.',
    'Front: dreigeteilter LED-Scheinwerfer (oben/unten) in schwarzer Maske, kleine Instrumenteneinheit darüber, breiter Lenker mit Spiegeln und klaren Blinkern (Glühlampen).',
    'Tank: kantig mit seitlichen Einbuchtungen und Verkleidungsspoilern; Seitenteile unter dem Tank (Kunststoff) und schwarzer Rahmen.',
    'Antrieb: ölgekühlter Einzylinder mit sichtbaren Kühlrippen und Ölfilter; Krümmer unter dem Motor, silberner Endschalldämpfer rechts mit zwei Endrohren.',
    'Fahrwerk: schwarzer Diamond-Rahmen, 41-mm-Telegabel (120 mm Federweg, Drittanbieter), Zweiarmschwinge mit Monofederbein (7-fach Federvorspannung, 133 mm Federweg, Drittanbieter).',
    'Räder/Bremsen: 17-Zoll-10-Speichen-Gussräder (3.00/4.00, Drittanbieter), 110/70 vorn, 150/60 hinten; 300-mm-Scheibe vorn mit 2-Kolben-Sattel, 220 mm hinten mit 1-Kolben-Sattel (ByBre laut Tests), ABS-Ringe.',
    'Heck: kurzes Heck mit LED-Rücklicht, Kennzeichenträger, Soziusgriff, hinterer Spritzschutz.',
    'Cockpit: LCD-Display, Indien-Version mit Bluetooth-Taste/Anzeige im Display; JP/TW ohne.',
    'Farbdetails: KEL blau/schwarz (Collage 4), DDG weiß/silbern mit Golddekor, YVB schwarz mit roten Dekoren; Indien 2026 zusätzlich Glass Sparkle Black/Metallic Oort Gray.'
  ],
  'historie': 'Marktstart Indien: Gixxer 250 am 28.05.2020 für 1.63.400 ₹ (Gixxer SF 250 1.74.000 ₹); Japan: Gixxer SF 250 ab 24.04.2020 für 481.800 ¥, Gixxer 250 ab 17.06.2020 für 448.800 ¥. Japan-Preise 2026: Gixxer 250 492.800 ¥, SF 250 525.800 ¥. Indien: Januar 2025 FFV-Variante der SF 250 ab 2.16.500 ₹ (E85); Januar 2026 E20-Update mit neuen Farben und Preisen (Gixxer 250 1.81.517 ₹, SF 250 1.89.768 ₹); September 2026 neue Farbe Glass Sparkle Black / Metallic Oort Gray. Neuseeland: GSX250RL 4.999 NZD + ORC.',
  'konflikte': [
    'Radstand: japanischer Katalog 2026 nennt 1.345 mm für Gixxer 250 und SF 250; die indische Website nennt 1.340 mm für die Gixxer 250 und 1.345 mm für die SF 250; AMCN (Q62) nennt 1340 mm (Gixxer 250) bzw. 1345 mm (SF 250) und 95/96 mm Nachlauf.',
    'Gewicht: Japan 154 kg, Indien 156 kg (E20 2026), Taiwan 155 kg; Malaysia 2023 nennt 156 kg.',
    'Leistung: Japan 19 kW / 26 PS / 22 Nm, Indien E20 26,5 PS / 22,2 Nm.',
    'Farbpalette: Japan 2026 drei Farben (KEL, DDG, YVB); Indien FAQ sechs, Website-Felder drei; Malaysia 2023 zusätzlich Grau/Weiß. Die im Malaysia-Katalog 2023 gezeigte blaue Gixxer 250 hat andere Dekore als das JP-2026er-KEL-Motiv (historische Lackierung).',
    'Instrument/Ausstattung: Indien 2026 bewirbt Bluetooth/Suzuki Ride Connect; der japanische 2026er-Katalog nennt kein Bluetooth.',
    'Die als GIXXER-250FSF.pdf verlinkte Datei ist das GSX250R-Handbuch; das JP-Handbuch 2022 (Web99011-41K40) gilt für Gixxer 250 und SF 250 gemeinsam.'
  ],
  'unsicherheiten': ['Federweg 120/133 mm, Sattelmarke ByBre und Felgenbreiten 3.00/4.00 stammen aus Drittanbieter-/Presseangaben.', 'Ventilspiel nur aus einem Fachblog (Reparaturhandbuch-Zitat), nicht im Owner’s Manual und öffentlich nicht nachprüfbar.', 'Genaue Speichenzahl der Gussräder: 10 Speichen laut JP-Pressemitteilung 2020, Fotos bestätigen das.', 'Rahmen-/Schwingengeometrie, Gabelversatz und Dämpferkennlinien nicht veröffentlicht.', 'Hexwerte sind Näherungen.'],
  'rueckrufe': [
    'JP 06.01.2021: Rückruf Canister-Breatherschlauch (Gixxer 250/SF 250, 1.444 Fahrzeuge). Quelle Q47. JP 31.07.2025: falscher hinterer Bremssattel (6 Fahrzeuge, SF 250). Quelle Q50.',
    'Taiwan: 04.10.2022 Auspuff-Endrohrwinkel (509), 15.09.2023 Nockenwelle (158), 10.09.2025 hinterer Bremssattelhalter (1.644). Quellen Q51–Q53.',
    'Malaysia 17.09.2025: hinterer Bremssattel, 2.538 Einheiten (Gixxer 250/SF 250). Quelle Q60 (Seite blockiert automatisierte Abrufe).',
    'Indien Februar 2024: Nockenwellen-Rückruf für Gixxer 250, Gixxer SF 250 und V-Strom SX (Medienberichte; keine offizielle Suzuki-India-Notice lokal).'
  ],
  'bilder': by_model.get('gixxer-250', [])
 },
 {
  'id': 'v-strom-250sx', 'name': 'Suzuki V-Strom 250SX', 'seed_name': 'Suzuki V-Strom 250SX', 'ordner': '04-suzuki-v-strom-250sx',
  'katalog': '2026 (Japan: 8BK-EL11L, Katalog 2026.02; Indien: V-Strom SX, Modellcode DSRLM3, gültig ab Juli 2026; Australien MY26)',
  'positionierung': 'Leichtgewichtiger Adventure-Crossover („Sport Crossover“) mit dem ölgekühlten 249-cm³-Einzylinder (SOCS, SOHC 4 Ventile), 19-Zoll-Vorderrad, 17-Zoll-Hinterrad, 205 mm Bodenfreiheit, 835 mm Sitzhöhe und 12-l-Tank. Wichtig: Die V-Strom 250SX ist NICHT die ältere V-Strom 250 (DL250) mit 248-cm³-Parallel-Twin – sie hat einen Einzylinder und wiegt 164 kg (JP) bzw. 167 kg (Indien/Australien/Philippinen/Indonesien).',
  'seiten': {'jp_2026': 'https://www1.suzuki.co.jp/motor/lineup/ds250rlm6/', 'in_2026': 'https://www.suzukimotorcycle.co.in/product-details/v-strom-sx', 'au_2026': 'https://suzukimotorcycles.com.au/range/road/v-strom_250sx', 'my': 'https://www.suzuki.com.my/vstrom250sx', 'nz': 'https://www.suzuki.co.nz/motorcycles/model/v-strom-250sx'},
  'preis': {'jp_2026_jpy': 599500, 'jp_hinweis': 'MOP inkl. 10 % MwSt. in Japan (Katalog 2026.02): 599.500 ¥; bei Marktstart 24.08.2023 569.800 ¥.', 'au_2026_aud': 6990, 'au_hinweis': 'Australien MY26: 6.990 AUD „Ride away“; MY25 im Abverkauf 6.790 AUD mit Topbox.', 'in_hinweis': 'Indien: FAQ der Website nennt ₹2,02,619 ex-showroom Delhi (unverbindlich, Stand 2026).', 'id_idr': 61950000, 'ph_php': 229900, 'nz_nzd': 6999, 'my_rm': 17800, 'my_hinweis': 'Malaysia: RM17.800 (Drittanbieter/Preisliste, als Anhaltspunkt markiert).', 'stand': '2026-12-27'},
  'farben': [
    {'name': 'Champion Yellow No.2 / Glass Sparkle Black', 'code': 'BT1 (JP; Indien YU1 + YVB)', 'website_hex': '#E8C40E', 'karosserie': 'Gelbe Karosserie (Schnabel, Tank, Seitenteile, Heck, Fender) mit schwarzen Kontrastflächen und schwarzen V-STROM-Dekoren', 'gabel': 'Teleskopgabel, schwarze Tauchrohre und Gabelbrücken (Fotos)', 'raeder': 'Schwarze 10-Speichen-Gussräder, 19 Zoll vorn / 17 Zoll hinten', 'schwinge': 'Zweiarmschwinge, schwarz', 'auspuff': 'Schwarzer Endschalldämpfer rechts mit Doppel-Endkappe', 'weitere_details': 'Entspricht Collage-Bild 5 („Suzuki V-Strom 250SX“, gelb/blau-schwarz). Schwarze Sitzbank, schwarzer Rahmen/Motor, silberne Gepäckbrücke, Knuckle Covers, Windschild.'},
    {'name': 'Pearl Fresh Blue / Glass Sparkle Black', 'code': 'DB5 (JP; Indien QY1 + YVB)', 'website_hex': '#1B4F9C', 'karosserie': 'Blaue Karosserie mit schwarzen Kontrastflächen und weißen V-STROM-Dekoren', 'gabel': 'Teleskopgabel, schwarz', 'raeder': 'Schwarze 10-Speichen-Gussräder', 'schwinge': 'Zweiarmschwinge, schwarz', 'auspuff': 'Schwarzer Endschalldämpfer mit Doppel-Endkappe', 'weitere_details': 'Schwarze Sitzbank, schwarzer Rahmen/Motor, silberne Gepäckbrücke.'},
    {'name': 'Glass Sparkle Black', 'code': 'YVB', 'website_hex': '#17191C', 'karosserie': 'Schwarz mit roten V-STROM-Dekoren', 'gabel': 'Teleskopgabel, schwarz', 'raeder': 'Schwarze 10-Speichen-Gussräder', 'schwinge': 'Zweiarmschwinge, schwarz', 'auspuff': 'Schwarzer Endschalldämpfer mit Doppel-Endkappe', 'weitere_details': 'Schwarze Sitzbank, schwarzer Rahmen/Motor, silberne Gepäckbrücke.'},
    {'name': 'Pearl Glacier White / Metallic Matte Stellar Blue', 'code': 'Indien YWW + YUA (Website: CN1); Australien LAMS-Modell', 'website_hex': '#EDEDED', 'karosserie': 'Weiße Karosserie mit blau-schwarzen Dekoren', 'gabel': 'Teleskopgabel, schwarz (Fotos)', 'raeder': 'Schwarze 10-Speichen-Gussräder', 'schwinge': 'Zweiarmschwinge, schwarz', 'auspuff': 'Schwarzer Endschalldämpfer mit Doppel-Endkappe', 'weitere_details': 'Weiße Farbvariante für Indien/Australien; nicht Teil des japanischen 2026er-Programms (JP nur BT1, DB5, YVB).'}
  ],
  'farben_weitere': 'Indien 2026: Broschüre nennt YU1 + YVB (Champion Yellow No.2/Glass Sparkle Black), QY1 + YVB (Pearl Fresh Blue/Glass Sparkle Black), YWW + YUA (Pearl Glacier White/Metallic Matte Stellar Blue) und YVB (Glass Sparkle Black); die Website zeigt zusätzlich AR4 (Glass Sparkle Black/Metallic Matte Fibroin Gray) und CN1. Japan 2026: BT1, DB5, YVB. Indonesien 2026 (Flyer): Champion Yellow, Pearl Fresh Blue, Glass Sparkle Black, Pearl Glacier White. Australien: MY26 in BT1, MY25 u. a. weiß (LAMS).',
  'technische_daten': {
    'motortyp': '1 Zylinder, 4-Takt, ölgekühlt (SOCS), SOHC, 4 Ventile (Motorcode EJA1)', 'hubraum_cm3': 249, 'bohrung_mm': 76.0, 'hub_mm': 54.9,
    'verdichtung': '10,7 : 1', 'gemischaufbereitung': 'Kraftstoffeinspritzung (SEP)',
    'leistung': '19 kW (26 PS) @ 9.300/min (JP 2026); Indien/Australien/Südostasien: 26,5 PS (19,5 kW) @ 9.300/min (E20)',
    'drehmoment': '22 Nm @ 7.300/min (JP 2026); Indien: 22,2 Nm @ 7.300/min',
    'kupplung': 'Ölbad, Mehrscheiben, Schraubenfedern', 'getriebe': '6-Gang, konstanter Eingriff (1. 2,500 / 2. 1,687 / 3. 1,315 / 4. 1,111 / 5. 0,954 / 6. 0,826)', 'endantrieb': 'Kette; Primär 3,086 (71/23), Sekundär 3,076 (40/13); Kette 520er, 114 Glieder, DAIDO DID520VF3 endlos (Handbuch)',
    'start': 'Elektrostarter', 'zündung': 'Volltransistor-Zündung', 'kuehlung': 'Ölkühlung (SOCS)', 'verbrauch': '44,5 km/L (60 km/h, 2 Personen) und 34,5 km/L WMTC Klasse 3-1 (JP 2026)',
    'rahmen': 'Diamond-Rahmen (Stahl, schwarz)', 'gabel': 'Konventionelle Teleskopgabel, Federweg 120 mm (Handbuch), nicht einstellbar', 'federbein': 'Zweiarmschwinge, Monofederbein, 7-stufig einstellbare Federvorspannung; Federweg hinten 143 mm (Handbuch; Motor Fan nennt 143,7 mm, Q63)', 'schwinge': 'Stahl-Zweiarmschwinge, schwarz',
    'bremsen_vorne': 'Hydraulische Einzelscheibe Ø 310 mm (JP-Seite 2026), 2-Kolben-Sattel (ByBre laut Supermoto8, Q64), ABS (Dual-Channel)', 'bremsen_hinten': 'Hydraulische Einzelscheibe Ø 240 mm (JP-Seite 2026; JP-Katalog 2023 nannte 220 mm), 1-Kolben-Sattel (ByBre laut Supermoto8, Q64), ABS',
    'reifen_vorne': '100/90-19 M/C 57S, schlauchlos (Profil semi-block); Export/Indien MRF MOGRIP METEOR-FM2, Japan Maxxis Maxxpro (Drittanbieter; GoRide, Q65)', 'reifen_hinten': '140/70-17 M/C 66S, schlauchlos; Export/Indien MRF MOGRIP METEOR-M, Japan Maxxis Maxxpro (Drittanbieter; GoRide, Q65)',
    'reifendruck': 'Export/Philippinen-Handbuch: 150 kPa (1,50 bar) vorn / 200 kPa (2,00 bar) hinten, solo und zu zweit; japanische Typdaten (Drittanbieter): 175 / 225 kPa (im Web nicht bestätigt)',
    'felgenbreite': '19×MT2.50 vorn / 17×MT4.00 hinten (Drittanbieter-Typdaten)', 'radtyp': 'Aluminium-Gussräder, 10 Speichen, 19 Zoll vorn / 17 Zoll hinten',
    'zuendkerze': 'NGK MR8E-9, Elektrodenabstand 0,8–0,9 mm (Handbuch)', 'ventilspiel': 'kalt Einlass 0,10–0,16 mm / Auslass 0,20–0,26 mm (Plattformwert der Gixxer-250-Baureihe via Fachblog; im V-Strom-Handbuch nicht als Zahl genannt)',
    'oelwechsel': 'SAE 10W-40, API SG–SN, JASO MA/MA1/MA2; 1.180 ml ohne Filter / 1.200 ml mit Filter / 1.800 ml Gesamt (JP-Typdaten Q66); Öl-Erinnerungsanzeige einstellbar von 500 bis 5.000 km', 'kette': '520er, 114 Glieder, DID520VF3 endlos; Durchhang 20–30 mm',
    'batterie': '12 V 6 Ah, Typ YTX7L-BS; Sicherungen 20 / 15 / 10 / 10 A, ABS-Sicherung 15 / 10 A (Handbuch)',
    'drehmomente': 'Ölablassschraube 21 N·m, Ölfilter 10 N·m, Vorderachse 65 N·m, Achsklemme 23 N·m, vorderer Bremssattel 26 N·m, Hinterachse 65 N·m, Sensoren 10 N·m (Handbuch)',
    'zuladung_gvwr_kg': 345,
    'lenkkopfwinkel': '27°00′', 'nachlauf_mm': 97, 'laenge_mm': 2180, 'breite_mm': 880, 'hoehe_mm': 1355, 'sitzhoehe_mm': 835, 'radstand_mm': 1440, 'bodenfreiheit_mm': 205, 'wenderadius_m': 2.9,
    'gewicht_fahrfertig_kg': 164, 'gewicht_indien_kg': 167, 'gewicht_au_id_kg': 167, 'gewicht_ph_kg': 167, 'tank_l': 12.0, 'oel_l': 1.8,
    'instrument': 'Negativ-LCD: Tacho, Drehzahlmesser, Ganganzeige, Uhr, Tankanzeige, RPM-Indikator, Ölwechselanzeige, Odometer, Trip, Durchschnitts-/Momentanverbrauch, Bordspannung; USB-Anschluss 5 V/2 A links neben dem Display (Serie in Indien/Export; JP-Zubehör/Serie laut Marktversion prüfen); Indien 2026 zusätzlich Bluetooth-Konsole mit Suzuki Ride Connect (#VConnect).',
    'beleuchtung': 'Achteckiger LED-Scheinwerfer mit 8 LEDs in 3 Reihen (5 für Abblendlicht, 8 für Fernlicht), LED-Positionslampen beidseitig, LED-Rücklicht in Dreiecksform, klare Blinker mit Glühlampen (Fotos), keine LED-Blinker belegt.',
    'service_sec': {
      'wartung': 'Handbuch: 1.000 / 5.000 / 10.000 / 15.000 km, danach im 5.000-km-Raster; Einfahrzeit 1.600 km; Öl-Erinnerung 500–5.000 km einstellbar; Profilmindesttiefe 1,6 mm vorn / 2,0 mm hinten; Zündkerze alle 10.000 km; Kraftstoffschlauch alle 4 Jahre; Bremsflüssigkeit alle 2 Jahre; Bremsschlauch alle 4 Jahre; Kette reinigen/schmieren alle 1.000 km.',
      'kette': 'Reinigen/Schmieren alle 1.000 km, Durchhang 20–30 mm.', 'reifendruck': 'Export/PH-Handbuch 150 kPa vorn / 200 kPa hinten (solo und zu zweit); JP-Typdaten 175/225 kPa (Drittanbieter).', 'zuendkerze': 'NGK MR8E-9, 0,8–0,9 mm; Wechsel alle 10.000 km.', 'reifenprofil': 'Mindestprofiltiefe 1,6 mm vorn / 2,0 mm hinten.'
    }
  },
  'ausstattung': ['249-cm³-SOCS-Ölkühlmotor mit SOHC 4 Ventilen', '19-Zoll-Vorderrad und 17-Zoll-Hinterrad mit semi-block-Profil', 'Achteckiger LED-Scheinwerfer mit 8 LEDs, LED-Rücklicht', 'Windschild, Knuckle Covers (Handschützer) und Motor-Unterzug serienmäßig', 'LCD-Instrument mit USB-Anschluss 5 V/2 A; Indien 2026 mit Bluetooth/Ride Connect (#VConnect)', 'Dual-Channel-ABS mit Scheiben Ø 310 mm vorn / 240 mm hinten (ByBre, Drittanbieter)', 'Konventionelle Teleskopgabel (120 mm Federweg) und 7-fach verstellbares Federbein (143 mm)', 'Silberne Aluminium-Gepäckbrücke', '12-l-Tank, 835 mm Sitzhöhe, 205 mm Bodenfreiheit, 164 kg (JP) / 167 kg (Export)'],
  'merkmale_fuer_3d': [
    'Silhouette: adventure-typischer „Schnabel“ vorn, Windschild, aufrechte Sitzposition, hohes Heck mit Gepäckbrücke; 19-Zoll-Vorderrad hebt die Front deutlich an.',
    'Front: achteckiger LED-Scheinwerfer (8 LEDs, 3 Reihen) mit Lampenmaske und Windschild (Scheibenmaße nicht veröffentlicht); Handschützer/Knuckle Covers an den Lenkerenden; Blinker mit klaren Linsen an der Verkleidung (Glühlampen).',
    'Verkleidung: schmale, schnabelförmige Front mit seitlichen Tankpanelen („Slender Shell“), schwarzer Motor-Unterzug; Sitzbank lang, zweistufig, schmaler Übergang zum Tank.',
    'Antrieb: ölgekühlter Einzylinder (SOCS), Krümmer unter dem Motor, kurzer schwarzer Endschalldämpfer rechts mit Doppel-Endkappe (zwei runde Auslässe), Hitzeschild.',
    'Fahrwerk: Stahl-Diamond-Rahmen schwarz; konventionelle Telegabel (120 mm Federweg), Zweiarmschwinge mit Monofederbein (143 mm Federweg, 7-fach vorspannbar).',
    'Räder/Bremsen: 10-Speichen-Gussräder (19×2.50 / 17×4.00, Drittanbieter), 100/90-19 vorn mit semi-block-Profil, 140/70-17 hinten; Scheiben Ø 310 mm vorn (2-Kolben-Sattel) und Ø 240 mm hinten (1-Kolben-Sattel, ByBre laut Drittanbieter) mit ABS-Ringen.',
    'Gepäckbrücke: silberne Aluminium-Gepäckbrücke hinter der Sitzbank; Soziusgriff integriert; Kennzeichenträger mit LED-Rücklicht und klaren Blinkern.',
    'Farbdetails: BT1 gelb/schwarz (Collage 5), DB5 blau/schwarz, YVB schwarz; Indien zusätzlich weiß (YWW/YUA) und Glass Sparkle Black/Metallic Matte Fibroin Gray (AR4).'
  ],
  'historie': 'Japan: Marktstart 24.08.2023 für 569.800 ¥; 2026 599.500 ¥ (Farbwechsel). Indien: V-Strom SX seit 2022; 2026 mit Bluetooth/Ride Connect (#VConnect), USB und E20-Abstimmung; Modellcode DSRLM3 ab Juli 2026. Australien: MY26 6.990 AUD ride away. Indonesien: Flyer 2026 Rp61.950.000. Philippinen: ₱229.900. Neuseeland: 6.999 NZD + ORC. Rückruf Japan 29.05.2025: Tacho/Display undicht (5.869 Fahrzeuge).',
  'konflikte': [
    'Gewicht: Japan 164 kg, Indien/Australien/Philippinen/Indonesien 167 kg (JP 2026 vs. Export).',
    'Leistung: Japan 19 kW/26 PS/22 Nm, Indien/Australien 26,5 PS/22,2 Nm (E20); Philippinen 19,49 kW/22,6 Nm; Malaysia 26,5 PS/22,2 Nm. Für ein 2026er-Japanmodell gelten 19 kW/22 Nm.',
    'Bremsscheiben hinten: JP-Seite 2026 nennt 240 mm, der JP-Katalog 2023 nannte 220 mm; vorn 310 mm (JP 2026). ByBre-Sättel (vorn 2 Kolben, hinten 1 Kolben) mit 310/240 mm werden von Supermoto8 (Q64) bestätigt; Federweg hinten 143 mm (Handbuch) vs. 143,7 mm (Motor Fan, Q63).',
    'Reifendruck: Export/PH-Handbuch 150 kPa vorn / 200 kPa hinten (solo und zu zweit); japanische Typdaten (Drittanbieter) 175 / 225 kPa. Vor 3D/Service am konkreten Marktmodell prüfen.',
    'Reifen: Export/Indien MRF MOGRIP METEOR-FM2/-M (Broschüre), JP Maxxis Maxxpro (Drittanbieter) – marktabhängig.',
    'Farbcode Blau: JP DB5, Indien QY1 (beide Pearl Fresh Blue/Glass Sparkle Black) – Marktbezeichnungen nicht identisch. Weiß: Broschüre YWW + YUA, Website-Farbfeld CN1; Australien zeigt ein weißes LAMS-Modell.',
    'Nicht mit der älteren V-Strom 250 (DL250, 248-cm³-Parallel-Twin, 2017–2022) verwechseln: Die 250SX hat einen ölgekühlten Einzylinder, 19-/17-Zoll-Räder und 164–167 kg.',
    'Indien-Website enthält in versteckten FAQ-/Vergleichsblöcken Daten anderer Modelle (z. B. V-Strom 1050, 264 kg) – nicht für die 250SX verwenden; die sichtbaren Specs wurden separat geprüft.'
  ],
  'unsicherheiten': [
    'Windschildmaße sind nicht veröffentlicht; ein Suzuki-Original-Hochwindschild existiert für die 250SX nicht (die indische „HIGH SCREEN“ 94600-25820-000 gehört zur V-Strom 800DE).',
    'Sattelmarke ByBre (Q64), Felgenbreiten 19×2.50/17×4.00, Reifenmarke im JP-Modell (Maxxis, Q65) und JP-Reifendruck (175/225 kPa, im Web nicht bestätigt) stammen aus Drittanbieter-Quellen.',
    'Kein Hauptständer, kein Skidplate, kein Hochwindschild und kein Navi-Halter als Suzuki-Originalzubehör belegt; JP-Zubehör: Topcase 99140-00A20-27J (¥19.800), Adapter 99144-00A02-00J, Accessory Bar 94200-20810, Low Seat 45100-20L10-QV4, Griffheizung 57100-20820, Rim Decals 68200-20810-CEK/-CEL; AU: Topcase-Kit 990AA-DS250-TCK (A$345,25), Low Seat 45100-20L11-QV4 (A$190,32), Accessory Bar (A$54,25); Indien: Accessory Bar ₹665.',
    'USB 5 V/2 A und Bluetooth/Ride Connect sind für Indien/Export belegt; ob die japanische 2026er-Serie sie hat, ist im JP-Katalog nicht aufgeführt.',
    'Ventilspiel nur als Plattformwert (Gixxer-250-Reihe) belegt, nicht als V-Strom-250SX-Werksangabe.',
    'Hexwerte sind Näherungen aus Fotos (Gelb stark lichtabhängig).'
  ],
  'rueckrufe': [
    'JP 29.05.2025 (Start 30.05.2025): Rückruf V-Strom 250SX (8BK-EL11L) – Tacho/Display kann durch eindringendes Wasser beschlagen; 5.869 Fahrzeuge (Produktion 18.01.–18.12.2024). Quelle Q48.',
    'Indien Februar 2024: Nockenwellen-Rückruf auch für V-Strom SX (Medienberichte, keine offizielle Notice lokal).',
    'Hinweis: Die Servicekampagne JP 15.03.2018 (Starterschalter) und der Rückruf JP 17.07.2025 (Tankeinfüllstutzen) betreffen die ältere V-Strom 250 (DL250, Parallel-Twin), nicht die 250SX. Quellen Q44, Q49.'
  ],
  'bilder': by_model.get('v-strom-250sx', [])
 }
]

kleine = [b['dst'] for b in bilder if max(b['archiv_px']) < 600]
kleine_700 = [b['dst'] for b in bilder if max(b['archiv_px']) < 700]
manifest = {
 'schema': 'suzuki-250-research/1.0',
 'stand': '2026-12-27',
 'projekt': 'JO-FE Motorradwerk – Recherchearchiv Suzuki 250',
 'beschreibung': 'Referenzarchiv für spätere hochdetaillierte 3D-Modelle der vier Suzuki-250-cm³-Modelle aus der Nutzer-Collage (GSX250R, Gixxer SF 250, Gixxer 250, V-Strom 250SX). Die Collage enthält fünf Bilder, aber nur vier Modelle (Gixxer SF 250 doppelt; „GSK250R“ ist ein Fehllabel). Kein Code und keine Website-Datei geändert.',
 'hinweis_quellen': 'Vertiefte Recherche (Stand 27.12.2026): 66 Quellen (Q61–Q66 sind Drittanbieter-Belege), davon offizielle Owner’s Manuals (GSX250R DE/US/JP und EN/PH, Gixxer 250/SF 250 JP 2022 und TW, V-Strom 250SX EN/PH), japanische 2026er-Kataloge und -Produktseiten, indische Broschüren 2025/2026, EU-Factsheets/Kataloge, Herstellerseiten (Global, Haojue, US, AU, NZ, PH, IN, MY) sowie 17 Rückruf-/Servicekampagnen-Seiten (JP, TW, EU RAPEX, US/NHTSA, Kanada, Australien, Malaysia). Werte aus Drittanbieter-Quellen sind im Dossier und in den Konflikt-/Unsicherheiten-Feldern ausdrücklich markiert. Alle Quellen abgerufen am 27.12.2026.',
 'modelljahrgang': {
    'basis': 'Modelljahr 2026 (Japan: GSX250R 8BK-DN12B, Gixxer SF 250/Gixxer 250 8BK-ED22Y, V-Strom 250SX 8BK-EL11L; Indien: Gixxer 250/SF 250 E20-Update 2026, V-Strom SX DSRLM3 ab Juli 2026).',
    'besonderheit_gsx250r': 'Der GSX250R ist in Europa/UK nach 2020 nicht mehr im Angebot (EU4-Modell L8 2016/17; 2020 letztmals im EU-Gesamtkatalog). Dieses Archiv nutzt für 3D-Daten die japanische 2026er-Version (LED-Scheinwerfer, 18 kW/22 Nm, Verdichtung 11,5 : 1, Tank 15,0 l, 181 kg) und dokumentiert die EU-Abweichungen (25 PS, 23,4 Nm, H4-Halogen; EU-Factsheet L8 nennt 11,0 : 1, EU-Katalog 2020 Tank 15,4 l).',
    'besonderheit_indien': 'Indien 2026: Gixxer SF 250 mit E20 (26,5 PS) und zusätzlich als FFV (E85, 27,9 PS, 163 kg); Gixxer 250 mit E20 (26,5 PS); V-Strom SX mit 26,5 PS, Bluetooth/Ride Connect und 167 kg.',
    'aktuell_auf_website': 'Alle vier japanischen Modellseiten und Kataloge (Dezember 2025 bis Februar 2026) sind am 27.12.2026 online; Indien-Seiten zeigen das 2026er-Update; Australien führt den V-Strom 250SX als MY26.'
 },
 'bildarchiv': {
    'ordner': 'Motorradteile/suzuki-250/', 'max_kantenlaenge_px': 2000, 'qualitaet_jpeg': 88,
    'format': 'JPEG, RGB (transparente PNG-Freisteller auf Weiß gelegt), max. 2000 px lange Kante; nicht hochskaliert.',
    'bilder_gesamt': len(bilder), 'kontaktboegen': 4, 'deckblatt': '00-uebersicht/vergleich-4-modelle.jpg',
    'kleinere_motive': kleine,
    'kleinere_motive_unter_700px_gesamt': len(kleine_700),
    'kleinere_motive_hinweis': f'{len(kleine)} Motive liegen nur in 540–591 px Breite vor (überwiegend offizielle japanische Katalog-Freisteller); weitere {len(kleine_700) - len(kleine)} Motive liegen zwischen 600 und 699 px. Zusammen {len(kleine_700)} von {len(bilder)} Bildern unter 700 px. Sie sind als Farb-/Formreferenz brauchbar, aber nicht für hochauflösende Texturprojektion; die Auflösungen stehen pro Bild in original_px/archiv_px.',
    'verteilung': {k: len(v) for k, v in by_model.items()}
 },
 'collage_abgleich': [
    {'collage_nr': 1, 'label': '250cc Suzuki', 'motiv': 'Weiß/blaue vollverkleidete Suzuki GSX250R', 'zuordnung': 'Suzuki GSX250R, Pearl Glacier White No.2 (QHW)', 'bewertung': 'Passt. Die GSX250R ist der einzige 250er-Parallel-Twin im Programm; weiße Karosserie mit blauer Unterverkleidung, separater Soziussitz, 10-Speichen-Räder und silberner Auspuff rechts. Keine Gixxer SF 250 (diese hat Einzylinder, größere Frontscheinwerfer und anderen Auspuff). Referenzbilder: 2026-gsx250r-qhw-studio-003.jpg, 2026-gsx250r-qhw-action-012.jpg, 2017/2026er-QHV/QHW-Studio.'},
    {'collage_nr': 2, 'label': 'Suzuki GSK250R', 'motiv': 'Weißes Sportbike mit Gold-/Gelb-Dekor', 'zuordnung': 'Suzuki Gixxer SF 250, Pearl Glacier White / Mat Platinum Silver Metallic No.2 (DDG)', 'bewertung': 'Fehllabel: „GSK250R“ ist kein Suzuki-Modell (auch nicht im Seed, server/seed.ts). Das Motiv ist eindeutig die Gixxer SF 250 in DDG (goldener GIXXER-Schriftzug, Einzylinder, Doppelauspuff). Referenz: 2026-gixxer-sf-250-ddg-studio-002.jpg und India-2026-Actionfotos.'},
    {'collage_nr': 3, 'label': 'Suzuki Gixxer SF 250', 'motiv': 'Blaue/weiße Vollverkleidung', 'zuordnung': 'Suzuki Gixxer SF 250, Triton Blue Metallic / Pearl Glacier White (AGQ)', 'bewertung': 'Passt exakt zum 2026er-Katalog (AGQ). Referenzen: 2026-gixxer-sf-250-agq-studio-001.jpg, -action-007.jpg.'},
    {'collage_nr': 4, 'label': 'Suzuki Gixxer 250', 'motiv': 'Blaue/schwarze nackte Maschine', 'zuordnung': 'Suzuki Gixxer 250, Glass Sparkle Black / Triton Blue Metallic (KEL)', 'bewertung': 'Passt exakt zum 2026er-Katalog (KEL). Referenzen: 2026-gixxer-250-kel-studio-002.jpg, -static-009.jpg.'},
    {'collage_nr': 5, 'label': 'Suzuki V-Strom 250SX', 'motiv': 'Gelbe Maschine mit Schnabel, dazu zwei kleine Zusatzbilder', 'zuordnung': 'Suzuki V-Strom 250SX, Champion Yellow No.2 / Glass Sparkle Black (BT1)', 'bewertung': 'Passt exakt zum 2026er-Katalog (BT1). Die zwei kleinen Zusatzbilder zeigen dasselbe Modell in Gelb; für sie gibt es keine separaten Collagen-Labels – im Archiv durch weitere BT1-Motive abgedeckt.'}
 ],
 'collage_fazit': 'Die Collage enthält fünf Bilder, aber nur vier verschiedene Modelle: GSX250R (Bild 1), Gixxer SF 250 (Bild 2 als DDG und Bild 3 als AGQ), Gixxer 250 (Bild 4) und V-Strom 250SX (Bild 5). Das entspricht exakt den vier Suzuki-250-cm³-Einträgen in server/seed.ts. „Suzuki GSK250R“ ist mit hoher Wahrscheinlichkeit ein Tippfehler/Fehllabel für die Gixxer SF 250 (oder eine Verwechslung mit GSX250R); das Bild zeigt die Gixxer SF 250 DDG.',
 'spaeter_fuer_3d_klaeren': [
    'Collage-Bild 2 („GSK250R“) als Gixxer SF 250 DDG bestätigen und entscheiden, ob die weiße DDG-Version oder die blaue/weiße AGQ-Version (Collage 3) modelliert wird; die technische Basis ist dieselbe.',
    'GSX250R-Basis klären: japanische 2026er (LED-Scheinwerfer, 18 kW/22 Nm, Verdichtung 11,5 : 1, Tank 15,0 l, 181 kg) oder EU-L8 2017 (H4-Halogen, 18,4 kW/23,4 Nm; EU-Factsheet nennt 11,0 : 1, EU-Katalog 2020 Tank 15,4 l). Die tatsächlichen Maße (Federwege 115/125 mm, Scheiben 290/240 mm) sind in beiden Fällen gleich.',
    'Gixxer 250/SF 250/V-Strom 250SX: Marktversion festlegen (Japan 154/158/164 kg, 26 PS; Indien 156/161/167 kg, 26,5 PS E20; SF 250 FFV mit 163 kg/27,9 PS; Philippinen 167 kg für die V-Strom). Für Indien ist die Bluetooth-Konsole (Suzuki Ride Connect) zu berücksichtigen.',
    'V-Strom 250SX: Reifendruck-Konflikt klären (Export-Handbuch 150/200 kPa vs. JP-Typdaten 175/225 kPa) und hinteren Scheibendurchmesser (240 mm laut JP-Seite 2026 vs. 220 mm laut JP-Katalog 2023) am Zielmodell prüfen; Reifenmarke (MRF im Export, Maxxis in Japan) ist marktabhängig.',
    'GSX250R: Farbvariante 2017/2026 (QHW weiß oder QHV blau) wählen; hochauflösender QHW-Studiofreisteller fehlt (540-px-Freisteller, hochauflösende Actionfotos in Schwarz/Blau vorhanden).',
    'Nur aus Drittanbietern belegt und vor 3D zu prüfen: GSX250R-Gabel-Ø 37 mm und Felgen 17×3.00/4.00; Gixxer-Federwege 120/133 mm, ByBre-Sättel und Felgen 3.00/4.00; V-Strom-Federweg hinten 143 mm (Handbuch) vs. Federbein, ByBre-Sättel, Felgen 19×2.50/17×4.00, JP-Reifen Maxxis.',
    'Ventilspiel: GSX250R 0,05–0,10 / 0,17–0,22 mm (offizielles China-Handbuch GSX250R-A), Gixxer/V-Strom 0,10–0,16 / 0,20–0,26 mm (nur Fachblog-Zitat des Reparaturhandbuchs) – vor Service am Fahrzeug verifizieren.',
    'Nicht veröffentlicht und aus Fotos zu schätzen: Windschildmaße V-Strom 250SX, Rahmen- und Schwingengeometrie aller Modelle, Auspuffführung im Detail, Sitzbankmaße, Federraten und Dämpferkennlinien.',
    'Kein Suzuki-Originalzubehör belegt für: Hauptständer, Skidplate, Hochwindschild und Navi-Halter der V-Strom 250SX (die indische „HIGH SCREEN“ 94600-25820-000 ist für die V-Strom 800DE).',
    'Alle Fotos sind offizielle Suzuki-/Vertriebsmotive und urheberrechtlich geschützt: nur interne Modellierungsreferenz, für Veröffentlichung eigene Renderings nutzen oder Rechte klären.'
 ],
 'modelle': modelle,
 'bilder': bilder,
 'quellen': quellen,
}
json.dump(manifest, open(ROOT / 'manifest.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('manifest geschrieben:', len(modelle), 'Modelle,', len(bilder), 'Bilder,', len(quellen), 'Quellen;', len(kleine), 'kleine Motive')
for mm in modelle:
    print(' ', mm['id'], len(mm['bilder']), 'Bildern,', len(mm.get('rueckrufe', [])), 'Rückruf-Einträge')
