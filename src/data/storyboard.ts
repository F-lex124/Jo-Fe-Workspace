export type SceneTone = 'night' | 'lamps' | 'morph' | 'cockpit' | 'light' | 'flash' | 'rain' | 'track' | 'final';

export interface StoryboardScene {
  id: string;
  chapter: number;
  title: string;
  phase: string;
  tone: SceneTone;
  description: string;
  camera: string;
  transition: string;
  assets: string[];
}

/**
 * Structure for the planned cinematic opening sequence.
 * This is a storyboard and asset contract, not a rendered film. Every scene has a stable id
 * so final videos/posters can be mapped in `animationAssets` without touching the homepage.
 */
export const STORYBOARD: StoryboardScene[] = [
  {
    id: 'strassrand',
    chapter: 1,
    title: 'Nacht am Straßenrand',
    phase: 'Aufbau',
    tone: 'night',
    description:
      'Eine 50ccm Rieju steht nachts am Rand einer leeren Straße. Der Fahrer mit Motocross-Helm sitzt bereits auf dem Motorrad.',
    camera: 'Weite Halbtotale, ruhige Drone-Bewegung nach vorn',
    transition: 'Langsamer Push-in',
    assets: ['Nachtkulisse Straßenrand', 'Motorradmodell 50ccm', 'Fahrer-Rig mit Motocross-Helm'],
  },
  {
    id: 'laternen',
    chapter: 2,
    title: 'Straßenlaternen',
    phase: 'Aufbau',
    tone: 'lamps',
    description: 'Straßenlaternen flackern an und beleuchten die nasse Fahrbahn. Der Motor startet, das Licht wird wärmer.',
    camera: 'Seitliche Fahrt, Fokus auf Lichtkegel und Vorderrad',
    transition: 'Lichtreflexe überblenden',
    assets: ['Laternen-Set', 'Nasse Fahrbahn', 'Licht- und Nebel-Overlay'],
  },
  {
    id: 'abfahrt',
    chapter: 3,
    title: 'Abfahrt',
    phase: 'Nachtfahrt',
    tone: 'night',
    description: 'Der Fahrer beschleunigt auf der leeren Straße. Der Animationsplan nennt etwa 70 km/h für die 50ccm-Szene.',
    camera: 'Verfolgerkamera schräg hinter dem Motorrad',
    transition: 'Beschleunigender Mitzug',
    assets: ['Fahrmanöver 50ccm', 'Straßenkulisse mit Bewegungsunschärfe'],
  },
  {
    id: 'hinterreifen',
    chapter: 4,
    title: 'Der schmale Reifen',
    phase: 'Detail',
    tone: 'night',
    description: 'Die Kamera sinkt hinter das Motorrad und fokussiert den schmalen Hinterreifen mit deutlich sichtbarem Profil.',
    camera: 'Tiefe Verfolgerposition, Teleobjektiv',
    transition: 'Fokus zieht auf die Lauffläche',
    assets: ['Detailmodell 50ccm-Hinterrad', 'Asphalt-Textur'],
  },
  {
    id: 'reifenwechsel',
    chapter: 5,
    title: 'Reifen-Morph',
    phase: 'Übergang',
    tone: 'morph',
    description: 'Der schmale Reifen geht flüssig in den breiteren, glatteren Hinterreifen eines 125ccm-Motorrads über.',
    camera: 'Sehr nahe, seitliche Detailfahrt',
    transition: 'Form- und Material-Morph',
    assets: ['Detailmodell 125ccm-Hinterrad', 'Morph-Asset oder Shader-Übergang'],
  },
  {
    id: 'kennzeichen',
    chapter: 6,
    title: 'Über das Heck',
    phase: 'Übergang',
    tone: 'night',
    description: 'Die Kamera steigt über Kennzeichen und Heck und gleitet über die Schulter des Fahrers nach vorn.',
    camera: 'Aufwärtsbewegung, Schwenk über die Schulter',
    transition: 'Weicher Kamera-Bogen',
    assets: ['Heckmodell 125ccm', 'Kennzeichen-Asset', 'Fahrer-Schulter'],
  },
  {
    id: 'jethelm',
    chapter: 7,
    title: 'Jethelm',
    phase: 'Wechsel',
    tone: 'night',
    description: 'Der Motocross-Helm verwandelt sich visuell in einen schwarzen Jethelm. Die Silhouette bleibt durchgehend konsistent.',
    camera: 'Nahaufnahme Kopf und Schulter',
    transition: 'Match-Cut im Helmbereich',
    assets: ['Fahrer-Rig Jethelm schwarz', 'Übergangsmaske'],
  },
  {
    id: 'tacho',
    chapter: 8,
    title: 'Cockpit & Tacho',
    phase: 'Detail',
    tone: 'cockpit',
    description: 'Die Kamera schwenkt auf das Cockpit. Laut Animationsplan steigt die Tachoanzeige langsam von 110 auf 120 km/h.',
    camera: 'Makro auf Instrumente, leichte Vibration',
    transition: 'Fokuswechsel auf Tacho',
    assets: ['Cockpit-Asset 125ccm', 'Tacho-Animation 110–120 km/h'],
  },
  {
    id: 'zum-licht',
    chapter: 9,
    title: 'Zum Scheinwerfer',
    phase: 'Beschleunigung',
    tone: 'light',
    description: 'Die Kamera löst sich vom Cockpit und bewegt sich nach vorn direkt auf den Scheinwerfer zu.',
    camera: 'Push-in entlang der Fahrzeugachse',
    transition: 'Licht wird zur einzigen Bildmitte',
    assets: ['Frontmodell 125ccm', 'Scheinwerfer-Leuchtkegel'],
  },
  {
    id: 'drehung',
    chapter: 10,
    title: '180-Grad-Drehung',
    phase: 'Beschleunigung',
    tone: 'light',
    description: 'Eine kontrollierte 180-Grad-Kamerabewegung führt direkt in das Scheinwerferlicht.',
    camera: 'Halbkreis um die Front, Blick in die Linse',
    transition: 'Bewegung endet im Licht',
    assets: ['Kamera-Rig 180°', 'Scheinwerfer-Blend-Asset'],
  },
  {
    id: 'blendung',
    chapter: 11,
    title: 'Blendung',
    phase: 'Zäsur',
    tone: 'flash',
    description: 'Der Fahrer blendet auf. Für einen kurzen Moment ist das Bild rein weiß.',
    camera: 'Statisch im Licht',
    transition: 'Harter Weißblitz, kurze Stille',
    assets: ['Flash-Overlay', 'Sound-Design Aufblenden'],
  },
  {
    id: 'regen',
    chapter: 12,
    title: 'Regen kehrt zurück',
    phase: 'Wetterwechsel',
    tone: 'rain',
    description: 'Die Sicht kehrt zurück. Die Kamera hebt sich leicht, Regen setzt ein und zeichnet Linien im Licht.',
    camera: 'Leicht erhöhte Halbtotale',
    transition: 'Ausblenden des Weiß, Regen-Overlay',
    assets: ['Regen-Partikel', 'Nasse Teststreckenkulisse', 'Lichtstimmung kühl'],
  },
  {
    id: 'teststrecke',
    chapter: 13,
    title: 'Teststrecke',
    phase: 'Teststrecke',
    tone: 'track',
    description: 'Der Fahrer befindet sich auf einer abgesperrten Teststrecke und beginnt ein kontrolliertes Fahrmanöver.',
    camera: 'Seitliche Mitfahrt, weiterer Bildwinkel',
    transition: 'Schnitt auf neue Umgebung im Regen',
    assets: ['Teststrecken-Umgebung', 'Fahrmanöver 125ccm', 'Regen-Overlay'],
  },
  {
    id: 'bremsmanoever',
    chapter: 14,
    title: 'Bremsmanöver',
    phase: 'Teststrecke',
    tone: 'track',
    description: 'Laut Pinnwand bremst der Fahrer ab, fährt einen 90-Grad-Drift und setzt den Fuß ab. Die Bewegung bleibt kontrolliert.',
    camera: 'Tiefe Außenperspektive auf das Manöver',
    transition: 'Verlangsamung zum Standbild',
    assets: ['Drift-Fahranimation', 'Fuß-auf-Boden-Pose', 'Reifenspray'],
  },
  {
    id: 'finale',
    chapter: 15,
    title: 'Schlussperspektive',
    phase: 'Finale',
    tone: 'final',
    description: 'Die Sequenz endet mit einer hochwertigen, ruhigen Kameraperspektive auf das Motorrad im einsetzenden Licht.',
    camera: 'Langsame Kranfahrt auf die Dreiviertelansicht',
    transition: 'Logo-Einblendung / Übergang zur Startseite',
    assets: ['Hero-Poster 125ccm', 'Finale Kamerabewegung', 'Logo-Animation'],
  },
];

/**
 * Replace these paths with final media once available. Until then every scene stays explicitly marked
 * as an asset placeholder. Supported per scene: video (mp4/webm), poster (jpg/webp/png), model (glb).
 */
export interface AnimationAssetManifest {
  version: 1;
  ready: boolean;
  scenes: Record<string, { video?: string; poster?: string; model?: string }>;
}

export const animationAssets: AnimationAssetManifest = {
  version: 1,
  ready: false,
  scenes: {},
};
