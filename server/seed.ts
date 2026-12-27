import { dbGet, dbRun, nowIso, withTransaction } from './db';
import { hashPassword } from './security';
import type { DecorPattern, PartSlot } from '../shared/types';

const SOURCE = 'Projekt-Testkatalog (unverifiziert)';
const DEMO_NOTE = 'Testregel für das Demo-System. Keine technische, rechtliche oder Straßenverkehrs-Freigabe.';

interface SeedPart {
  id: string;
  name: string;
  manufacturer: string;
  slot: PartSlot;
  description: string;
  technicalNotes: string | null;
  visualKey: string;
  isOriginal?: boolean;
}

const PARTS: SeedPart[] = [
  {
    id: 'part_tire_profile',
    name: 'Testreifen Profil',
    manufacturer: 'Testwerk A',
    slot: 'tires',
    description: 'Reifen-Testmodell mit sichtbarem Profilblock. Zeigt den Ausgangszustand des 3D-Testträgers.',
    technicalNotes: 'Bauart: Testmodell mit Profilstruktur. Keine Reifenfreigabe.',
    visualKey: 'tires.profile',
    isOriginal: true,
  },
  {
    id: 'part_tire_slick',
    name: 'Testreifen Semi-Slick',
    manufacturer: 'Testwerk B',
    slot: 'tires',
    description: 'Breitere Testbereifung mit reduziertem Profil für die 3D-Vorschau. Kein Straßenreifen.',
    technicalNotes: 'Bauart: Testmodell mit glatterer Lauffläche. Keine Reifenfreigabe.',
    visualKey: 'tires.slick',
  },
  {
    id: 'part_wheel_spoke',
    name: 'Testrad Speiche',
    manufacturer: 'Testwerk A',
    slot: 'wheels',
    description: 'Einspeichiges Testrad für die Ausgangskonfiguration des 3D-Testträgers.',
    technicalNotes: 'Bauart: Testmodell, 3D-Darstellung.',
    visualKey: 'wheels.spoke',
    isOriginal: true,
  },
  {
    id: 'part_wheel_cast',
    name: 'Testrad Guss',
    manufacturer: 'Testwerk B',
    slot: 'wheels',
    description: 'Fünfspeichiges Guss-Testrad für die 3D-Vorschau.',
    technicalNotes: 'Bauart: Testmodell, 3D-Darstellung.',
    visualKey: 'wheels.cast',
  },
  {
    id: 'part_brake_standard',
    name: 'Test-Bremsscheibe Standard',
    manufacturer: 'Testwerk A',
    slot: 'brakes',
    description: 'Runde Test-Bremsscheibe in Serienoptik.',
    technicalNotes: 'Bauart: Testmodell. Keine Bremsenfreigabe.',
    visualKey: 'brakes.standard',
    isOriginal: true,
  },
  {
    id: 'part_brake_wave',
    name: 'Test-Bremsscheibe Wave',
    manufacturer: 'Testwerk B',
    slot: 'brakes',
    description: 'Wellenförmige Test-Bremsscheibe für die Optikprüfung im 3D-Modell.',
    technicalNotes: 'Bauart: Testmodell. Keine Bremsenfreigabe.',
    visualKey: 'brakes.wave',
  },
  {
    id: 'part_suspension_standard',
    name: 'Testgabel Standard',
    manufacturer: 'Testwerk A',
    slot: 'suspension',
    description: 'Telegabel-Testmodell in dunkler Serienoptik.',
    technicalNotes: 'Bauart: Testmodell, 3D-Darstellung.',
    visualKey: 'suspension.standard',
    isOriginal: true,
  },
  {
    id: 'part_suspension_gold',
    name: 'Testgabel Gold',
    manufacturer: 'Testwerk B',
    slot: 'suspension',
    description: 'Optisch vergoldete Gabel-Testkomponente. Reine Oberflächenvariante im Testsystem.',
    technicalNotes: 'Bauart: Testmodell. Keine Änderung des Federungsverhaltens.',
    visualKey: 'suspension.gold',
  },
  {
    id: 'part_handlebar_wide',
    name: 'Testlenker Breit',
    manufacturer: 'Testwerk A',
    slot: 'handlebar',
    description: 'Breiter Testlenker mit Querstrebe für die Supermoto-Silhouette des Testträgers.',
    technicalNotes: 'Bauart: Testmodell, 3D-Darstellung.',
    visualKey: 'handlebar.wide',
    isOriginal: true,
  },
  {
    id: 'part_handlebar_clipon',
    name: 'Test-Stummellenker',
    manufacturer: 'Testwerk B',
    slot: 'handlebar',
    description: 'Zwei kurze Stummellenker für eine sportlichere Sitzhaltung im 3D-Testträger.',
    technicalNotes: 'Bauart: Testmodell, 3D-Darstellung.',
    visualKey: 'handlebar.clipon',
  },
  {
    id: 'part_mirror_standard',
    name: 'Testspiegel Serienform',
    manufacturer: 'Testwerk A',
    slot: 'mirrors',
    description: 'Zwei Stielspiegel in neutraler Serienform.',
    technicalNotes: 'Bauart: Testmodell, 3D-Darstellung.',
    visualKey: 'mirrors.standard',
    isOriginal: true,
  },
  {
    id: 'part_mirror_bar_end',
    name: 'Testspiegel Lenkerende',
    manufacturer: 'Testwerk B',
    slot: 'mirrors',
    description: 'Kleine Lenkerendspiegel für eine reduzierte Frontansicht.',
    technicalNotes: 'Bauart: Testmodell, 3D-Darstellung.',
    visualKey: 'mirrors.barEnd',
  },
  {
    id: 'part_light_round',
    name: 'Testleuchte Rund',
    manufacturer: 'Testwerk A',
    slot: 'lighting',
    description: 'Runde Testleuchte mit dunklem Gehäuse.',
    technicalNotes: 'Bauart: Testmodell, 3D-Darstellung. Keine Lichttechnik-Freigabe.',
    visualKey: 'lighting.round',
    isOriginal: true,
  },
  {
    id: 'part_light_led',
    name: 'Testleuchte LED-Keil',
    manufacturer: 'Testwerk B',
    slot: 'lighting',
    description: 'Eckige LED-Testleuchte mit schmalen Lichtbändern für die 3D-Vorschau.',
    technicalNotes: 'Bauart: Testmodell, 3D-Darstellung. Keine Bauart- oder Zulassungsprüfung.',
    visualKey: 'lighting.led',
  },
  {
    id: 'part_body_shrouds',
    name: 'Testverkleidung Tank',
    manufacturer: 'Testwerk A',
    slot: 'bodywork',
    description: 'Große Tankverkleidung mit seitlichen Winglets in Dekorfarben.',
    technicalNotes: 'Bauart: Testmodell, 3D-Darstellung.',
    visualKey: 'bodywork.shrouds',
    isOriginal: true,
  },
  {
    id: 'part_body_naked',
    name: 'Testtank Naked',
    manufacturer: 'Testwerk B',
    slot: 'bodywork',
    description: 'Kompakter Tank ohne große Seitenverkleidung. Gibt den Blick auf den Rahmen frei.',
    technicalNotes: 'Bauart: Testmodell, 3D-Darstellung.',
    visualKey: 'bodywork.naked',
  },
  {
    id: 'part_seat_bench',
    name: 'Testsitzbank Durchgehend',
    manufacturer: 'Testwerk A',
    slot: 'seat',
    description: 'Durchgehende, lange Test-Sitzbank in Supermoto-Form.',
    technicalNotes: 'Bauart: Testmodell, 3D-Darstellung.',
    visualKey: 'seat.bench',
    isOriginal: true,
  },
  {
    id: 'part_seat_comfort',
    name: 'Testsitzbank Zweistufig',
    manufacturer: 'Testwerk B',
    slot: 'seat',
    description: 'Zweistufige Test-Sitzbank mit höherem Soziuspolster.',
    technicalNotes: 'Bauart: Testmodell, 3D-Darstellung.',
    visualKey: 'seat.comfort',
  },
  {
    id: 'part_exhaust_stock',
    name: 'Testauspuff Lang',
    manufacturer: 'Testwerk A',
    slot: 'exhaust',
    description: 'Langer Endschalldämpfer in dunkler Serienoptik.',
    technicalNotes: 'Bauart: Testmodell. Keine Geräusch- oder Abgasfreigabe.',
    visualKey: 'exhaust.stock',
    isOriginal: true,
  },
  {
    id: 'part_exhaust_short',
    name: 'Testauspuff Kurz',
    manufacturer: 'Testwerk B',
    slot: 'exhaust',
    description: 'Kompakter Endschalldämpfer mit Hitzeschutz für eine kürzere Heckansicht.',
    technicalNotes: 'Bauart: Testmodell. Keine Geräusch- oder Abgasfreigabe.',
    visualKey: 'exhaust.short',
  },
  {
    id: 'part_exhaust_race',
    name: 'Test-Rennauspuff Offen',
    manufacturer: 'Testwerk B',
    slot: 'exhaust',
    description: 'Offenes Test-Endrohr ohne Dämpfereinsatz. Nur als Bibliotheks- und Kompatibilitätsbeispiel.',
    technicalNotes: 'Bauart: Testmodell. Nicht für den Straßenverkehr vorgesehen.',
    visualKey: 'exhaust.race',
  },
  {
    id: 'part_fender_long',
    name: 'Testkotflügel Vorne Lang',
    manufacturer: 'Testwerk A',
    slot: 'fender',
    description: 'Hoher, langer Vorderkotflügel in Supermoto-Optik.',
    technicalNotes: 'Bauart: Testmodell, 3D-Darstellung.',
    visualKey: 'fender.long',
    isOriginal: true,
  },
  {
    id: 'part_fender_short',
    name: 'Testkotflügel Vorne Kurz',
    manufacturer: 'Testwerk B',
    slot: 'fender',
    description: 'Kurzer Vorderkotflügel für eine freiere Radansicht.',
    technicalNotes: 'Bauart: Testmodell, 3D-Darstellung.',
    visualKey: 'fender.short',
  },
  {
    id: 'part_drivetrain_stock',
    name: 'Test-Kettenkit Serienoptik',
    manufacturer: 'Testwerk A',
    slot: 'drivetrain',
    description: 'Kette und Kettenrad in dunkler Serienoptik.',
    technicalNotes: 'Bauart: Testmodell, 3D-Darstellung.',
    visualKey: 'drivetrain.stock',
    isOriginal: true,
  },
  {
    id: 'part_drivetrain_gold',
    name: 'Test-Kettenkit Gold',
    manufacturer: 'Testwerk B',
    slot: 'drivetrain',
    description: 'Kette und Kettenrad mit goldfarbener Oberfläche im Testsystem.',
    technicalNotes: 'Bauart: Testmodell, 3D-Darstellung.',
    visualKey: 'drivetrain.gold',
  },
  {
    id: 'part_sprocket_45',
    name: 'Test-Kettenrad 45Z',
    manufacturer: 'Testwerk B',
    slot: 'drivetrain',
    description: 'Abweichendes Kettenrad mit 45 Zähnen. Kompatibilität ist im System noch nicht bewertet.',
    technicalNotes: 'Bauart: Testmodell. Übersetzung nicht bewertet.',
    visualKey: 'drivetrain.gear45',
  },
  {
    id: 'part_piston_series',
    name: 'Testkolben Serienmaß',
    manufacturer: 'Testwerk A',
    slot: 'engine',
    description: 'Testkolben für die Teilebibliothek. Nicht als sichtbares Bauteil im 3D-Testträger verbaut.',
    technicalNotes: 'Bauart: Testmodell. Keine Maßhaltigkeits- oder Motorfreigabe.',
    visualKey: 'engine.piston',
  },
  {
    id: 'part_cylinder_80',
    name: 'Testzylinder 80 cm³',
    manufacturer: 'Testwerk B',
    slot: 'engine',
    description: 'Hubraumvergrößernder Testzylinder. Im Demo-System ausdrücklich nicht freigegeben.',
    technicalNotes: 'Bauart: Testmodell. Nicht für den Straßenverkehr vorgesehen.',
    visualKey: 'engine.cylinder80',
  },
];

const DEMO_ALT_PARTS = [
  'part_tire_slick',
  'part_wheel_cast',
  'part_brake_wave',
  'part_suspension_gold',
  'part_handlebar_clipon',
  'part_mirror_bar_end',
  'part_light_led',
  'part_body_naked',
  'part_seat_comfort',
  'part_exhaust_short',
  'part_fender_short',
  'part_drivetrain_gold',
];

const INCOMPATIBLE_PARTS = ['part_exhaust_race', 'part_cylinder_80'];

const MOTORCYCLES = [
  {
    id: 'mc_rieju_trophy_mirage',
    slug: 'rieju-mrt-50-sm-trophy-mirage',
    name: 'Rieju MRT 50 SM Trophy Mirage',
    manufacturer: 'Rieju',
    model: 'MRT 50 SM Trophy Mirage',
    category: '50',
    bikeType: 'Supermoto',
    featured: 1,
    description:
      'Basisfahrzeug für das Demo-Kompatibilitätssystem. Die 3D-Ansicht nutzt den neutralen Testträger TM-01.',
  },
  {
    id: 'mc_rieju_trophy',
    slug: 'rieju-mrt-50-sm-trophy',
    name: 'Rieju MRT 50 SM Trophy',
    manufacturer: 'Rieju',
    model: 'MRT 50 SM Trophy',
    category: '50',
    bikeType: 'Supermoto',
    featured: 0,
    description: null,
  },
  {
    id: 'mc_rieju_pro',
    slug: 'rieju-mrt-50-sm-pro',
    name: 'Rieju MRT 50 SM Pro',
    manufacturer: 'Rieju',
    model: 'MRT 50 SM Pro',
    category: '50',
    bikeType: 'Supermoto',
    featured: 0,
    description: null,
  },
  {
    id: 'mc_rieju_low',
    slug: 'rieju-mrt-50-sm-low',
    name: 'Rieju MRT 50 SM LOW',
    manufacturer: 'Rieju',
    model: 'MRT 50 SM LOW',
    category: '50',
    bikeType: 'Supermoto',
    featured: 0,
    description: null,
  },
  {
    id: 'mc_rieju_matt_grey',
    slug: 'rieju-mrt-50-sm-matt-grey',
    name: 'Rieju MRT 50 SM Matt Grey',
    manufacturer: 'Rieju',
    model: 'MRT 50 SM Matt Grey',
    category: '50',
    bikeType: 'Supermoto',
    featured: 0,
    description: null,
  },
  {
    id: 'mc_yamaha_r125',
    slug: 'yamaha-r125',
    name: 'Yamaha R125',
    manufacturer: 'Yamaha',
    model: 'R125',
    category: '125',
    bikeType: 'Sport',
    featured: 1,
    description: null,
  },
  {
    id: 'mc_yamaha_mt125',
    slug: 'yamaha-mt-125',
    name: 'Yamaha MT-125',
    manufacturer: 'Yamaha',
    model: 'MT-125',
    category: '125',
    bikeType: 'Naked',
    featured: 0,
    description: null,
  },
  {
    id: 'mc_yamaha_xsr125',
    slug: 'yamaha-xsr125',
    name: 'Yamaha XSR125',
    manufacturer: 'Yamaha',
    model: 'XSR125',
    category: '125',
    bikeType: 'Retro',
    featured: 0,
    description: null,
  },
  {
    id: 'mc_yamaha_wr125r',
    slug: 'yamaha-wr125r',
    name: 'Yamaha WR125R',
    manufacturer: 'Yamaha',
    model: 'WR125R',
    category: '125',
    bikeType: 'Enduro',
    featured: 0,
    description: null,
  },
  {
    id: 'mc_yamaha_yz125',
    slug: 'yamaha-yz125',
    name: 'Yamaha YZ125',
    manufacturer: 'Yamaha',
    model: 'YZ125',
    category: '125',
    bikeType: 'Motocross',
    featured: 0,
    description: null,
  },
  {
    id: 'mc_suzuki_gixxer250',
    slug: 'suzuki-gixxer-250',
    name: 'Suzuki Gixxer 250',
    manufacturer: 'Suzuki',
    model: 'Gixxer 250',
    category: '250',
    bikeType: 'Naked',
    featured: 1,
    description: null,
  },
  {
    id: 'mc_suzuki_gixxer_sf250',
    slug: 'suzuki-gixxer-sf-250',
    name: 'Suzuki Gixxer SF 250',
    manufacturer: 'Suzuki',
    model: 'Gixxer SF 250',
    category: '250',
    bikeType: 'Sport',
    featured: 0,
    description: null,
  },
  {
    id: 'mc_suzuki_gsx250r',
    slug: 'suzuki-gsx250r',
    name: 'Suzuki GSX250R',
    manufacturer: 'Suzuki',
    model: 'GSX250R',
    category: '250',
    bikeType: 'Sport',
    featured: 0,
    description: null,
  },
  {
    id: 'mc_suzuki_vstrom250sx',
    slug: 'suzuki-v-strom-250sx',
    name: 'Suzuki V-Strom 250SX',
    manufacturer: 'Suzuki',
    model: 'V-Strom 250SX',
    category: '250',
    bikeType: 'Adventure',
    featured: 0,
    description: null,
  },
  {
    id: 'mc_test_carrier',
    slug: 'testtraeger-tm-01',
    name: 'Testträger TM-01',
    manufacturer: 'Jo-Fe Lab',
    model: 'TM-01',
    category: null,
    bikeType: 'Supermoto',
    featured: 0,
    description:
      'Neutrales 3D-Testfahrzeug der Plattform. Keine reale Modell-, Leistungs- oder Zulassungsangabe.',
  },
];

const DECOR_SETS: Array<{
  prefix: string;
  name: string;
  description: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  pattern: DecorPattern;
}> = [
  {
    prefix: 'azure_diagonal',
    name: 'Azur Diagonal',
    description: 'Pastell-Azurblau mit dunklem Diagonalband.',
    primaryColor: '#A9D6E5',
    secondaryColor: '#182631',
    accentColor: '#D5EDF5',
    pattern: 'diagonal',
  },
  {
    prefix: 'ice_split',
    name: 'Eis Split',
    description: 'Helles Eisblau mit grau-blauer Zweiteilung.',
    primaryColor: '#D5EDF5',
    secondaryColor: '#526B7A',
    accentColor: '#101820',
    pattern: 'split',
  },
  {
    prefix: 'graphite_stripes',
    name: 'Graphit Twin',
    description: 'Dunkle Graphitbasis mit zwei azurblauen Streifen.',
    primaryColor: '#3C4D5A',
    secondaryColor: '#101820',
    accentColor: '#A9D6E5',
    pattern: 'stripes',
  },
  {
    prefix: 'signal_white',
    name: 'Signalweiß Solid',
    description: 'Unifarbenes, helles Dekor mit azurblauer Kontur.',
    primaryColor: '#E7ECEF',
    secondaryColor: '#182631',
    accentColor: '#A9D6E5',
    pattern: 'solid',
  },
];

export function seedDatabase(): void {
  const now = nowIso();

  withTransaction(() => {
    // Base accounts. Passwords are hashed with scrypt; hashes are generated per database.
    dbRun(
      `INSERT OR IGNORE INTO users (id, name, email, password_hash, role, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      'usr_demo_admin',
      'Admin',
      'admin@jofe.demo',
      hashPassword('Admin!2026'),
      'admin',
      now,
      now,
    );
    dbRun(
      `INSERT OR IGNORE INTO users (id, name, email, password_hash, role, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      'usr_demo_user',
      'Demo Fahrer',
      'demo@jofe.demo',
      hashPassword('Demo!2026'),
      'user',
      now,
      now,
    );

    dbRun(
      `INSERT OR IGNORE INTO assets3d (key, name, kind, status, note, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      'test_carrier',
      'Neutraler Testträger TM-01',
      'procedural-test-carrier',
      'demo',
      'Prozedurales 3D-Testfahrzeug. Modularer Teileaustausch ist für dieses Asset implementiert. Kein GLB-Modell hinterlegt.',
      now,
    );

    const categories = [
      ['50', '50 cm³', '50cc', 50, 10, 'Supermotos und Leichtkrafträder der 50-cm³-Klasse.'],
      ['125', '125 cm³', '125cc', 125, 20, 'Sportler, Naked Bikes, Enduros und Motocross-Modelle der 125er-Klasse.'],
      ['250', '250 cm³', '250cc', 250, 30, 'Leistungsstarke Einstiegs- und Mittelklassemodelle mit 250 cm³ Hubraumklasse.'],
      ['300', '300 cm³', '300cc', 300, 40, 'Kategorie vorbereitet. Sobald Modelle hinterlegt sind, erscheinen sie hier.'],
    ] as const;
    for (const c of categories) {
      dbRun(
        `INSERT OR IGNORE INTO categories (slug, label, short_label, displacement_cc, sort_order, description, active)
         VALUES (?, ?, ?, ?, ?, ?, 1)`,
        c[0],
        c[1],
        c[2],
        c[3],
        c[4],
        c[5],
      );
    }

    const manufacturers = [
      ['mfr_rieju', 'Rieju', 'rieju', 0],
      ['mfr_yamaha', 'Yamaha', 'yamaha', 0],
      ['mfr_suzuki', 'Suzuki', 'suzuki', 0],
      ['mfr_jofe_lab', 'Jo-Fe Lab', 'jo-fe-lab', 1],
    ] as const;
    for (const m of manufacturers) {
      dbRun(
        `INSERT OR IGNORE INTO manufacturers (id, name, slug, is_test, created_at) VALUES (?, ?, ?, ?, ?)`,
        m[0],
        m[1],
        m[2],
        m[3],
        now,
      );
    }

    const catalogCount = dbGet<{ c: number }>('SELECT COUNT(*) AS c FROM motorcycles');
    if (catalogCount && Number(catalogCount.c) > 0) return;

    for (const p of PARTS) {
      dbRun(
        `INSERT INTO parts (id, name, manufacturer, slot, description, technical_notes, price_cents, currency, image_url,
           visual_key, is_original, data_source, verification_status, active, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, NULL, 'EUR', NULL, ?, ?, ?, 'demo', 1, ?, ?)`,
        p.id,
        p.name,
        p.manufacturer,
        p.slot,
        p.description,
        p.technicalNotes,
        p.visualKey,
        p.isOriginal ? 1 : 0,
        SOURCE,
        now,
        now,
      );
    }

    const mfrIdByLabel: Record<string, string> = {
      Rieju: 'mfr_rieju',
      Yamaha: 'mfr_yamaha',
      Suzuki: 'mfr_suzuki',
      'Jo-Fe Lab': 'mfr_jofe_lab',
    };

    for (const bike of MOTORCYCLES) {
      const isTestCarrier = bike.id === 'mc_test_carrier';
      const isReference = bike.id === 'mc_rieju_trophy_mirage';
      dbRun(
        `INSERT INTO motorcycles (id, slug, name, manufacturer_id, model, category_slug, year_from, year_to, bike_type,
           description, image_url, power_kw, torque_nm, weight_kg, top_speed_kmh, spec_source, spec_quality, status,
           featured, is_demo, data_status, data_source, model3d_key, configurator_note, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, NULL, NULL, ?, ?, NULL, NULL, NULL, NULL, NULL, NULL, 'unknown', ?, ?, ?, 'unverified', ?, 'test_carrier', ?, ?, ?)`,
        bike.id,
        bike.slug,
        bike.name,
        mfrIdByLabel[bike.manufacturer],
        bike.model,
        bike.category,
        bike.bikeType,
        isTestCarrier
          ? bike.description
          : isReference
            ? bike.description
            : bike.description,
        isTestCarrier ? 'draft' : 'published',
        bike.featured,
        isTestCarrier ? 1 : 0,
        isTestCarrier ? 'Projekt-Testsystem' : 'Projekt-Pinnwand (Basisangaben)',
        isTestCarrier
          ? 'Neutrales 3D-Testsystem. Keine reale Fahrzeugzuordnung.'
          : isReference
            ? 'Demo-Kompatibilitätsregeln vorhanden. Nicht technisch geprüft. 3D-Vorschau mit neutralem Testträger.'
            : 'Für dieses Modell sind noch keine 3D- und Kompatibilitätsdaten gepflegt. Der Testträger dient nur zur Ansicht.',
        now,
        now,
      );

      if (isReference || isTestCarrier) {
        const partStatus = new Map<string, string>();
        for (const p of PARTS) {
          if (INCOMPATIBLE_PARTS.includes(p.id)) partStatus.set(p.id, 'incompatible');
          else if (DEMO_ALT_PARTS.includes(p.id) || p.isOriginal) partStatus.set(p.id, 'demo');
        }
        for (const [partId, status] of partStatus) {
          dbRun(
            `INSERT INTO compatibility_rules (id, motorcycle_id, part_id, status, note, source, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            `compat_${bike.id}_${partId}`,
            bike.id,
            partId,
            status,
            status === 'incompatible'
              ? 'Im Demo-System nicht freigegeben. Keine technische oder rechtliche Prüfung erfolgt.'
              : DEMO_NOTE,
            SOURCE,
            now,
            now,
          );
        }

        for (const d of DECOR_SETS) {
          dbRun(
            `INSERT INTO decors (id, motorcycle_id, name, description, primary_color, secondary_color, accent_color,
               pattern, status, data_source, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'demo', ?, ?, ?)`,
            `decor_${isTestCarrier ? 'test' : 'rieju'}_${d.prefix}`,
            bike.id,
            d.name,
            d.description,
            d.primaryColor,
            d.secondaryColor,
            d.accentColor,
            d.pattern,
            SOURCE,
            now,
            now,
          );
        }
      }
    }
  });
}
