import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import multer from 'multer';
import { z } from 'zod';
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import {
  dbAll,
  dbGet,
  dbRun,
  nowIso,
  withTransaction,
  PROJECT_UPLOAD_DIR,
  MODEL_UPLOAD_DIR,
} from './db';
import { seedDatabase } from './seed';
import {
  generateToken,
  hashPassword,
  hashToken,
  isValidEmail,
  normalizeEmail,
  slugify,
  verifyPassword,
} from './security';
import {
  CONFIGURATION_SELECT,
  MOTORCYCLE_SELECT,
  buildConfigurationSnapshot,
  buildOriginalPartsMap,
  buildTechnicalRows,
  getCompatibility,
  getMotorcycleById,
  getMotorcycleBySlug,
  getProjectById,
  getProjectSummary,
  listAllParts,
  listDecorsForMotorcycle,
  listPartsForMotorcycle,
  mapConfigurationRow,
  mapMotorcycleRow,
  mapPartRow,
  normalizePartsMap,
  type CompatibilityRuleRow,
  type ConfigurationJoinRow,
  type DecorRow,
  type MotorcycleRow,
  type PartRow,
  type ProjectRow,
} from './domain';
import {
  AiNotConfiguredError,
  ReconstructionNotConfiguredError,
  getAiStatus,
  getReconstructionStatus,
  requestAiAnswer,
  requestReconstruction,
  type ChatMessage,
} from './ai';
import {
  BIKE_TYPES,
  KNOWN_VISUAL_KEYS,
  MAX_GLB_BYTES,
  MAX_IMAGE_BYTES,
  MAX_PROJECT_IMAGES,
  PART_SLOT_KEYS,
  PERSPECTIVES,
  PHOTO_PERSPECTIVE_KEYS,
  SLOT_DEFINITIONS,
  SLOT_GROUPS,
  type Capabilities,
  type CompatibilityStatus,
  type ConfiguratorBootstrap,
  type PartSlot,
  type ReviewStatus,
  type Role,
  type SpecQuality,
  type User,
} from '../shared/types';

seedDatabase();

const IS_PROD = process.env.NODE_ENV === 'production';
const DEMO_MODE = process.env.JOFE_DEMO_MODE !== 'false';
const COOKIE_SECURE = process.env.JOFE_COOKIE_SECURE === 'true';
const COOKIE_NAME = 'jofe_session';
const SESSION_DAYS = 30;
const RESET_MINUTES = 15;

/* ------------------------------------------------------------------ */
/* Auth helpers                                                        */
/* ------------------------------------------------------------------ */

interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: Role;
  created_at: string;
  updated_at: string;
}

interface AuthedRequest extends Request {
  authUser?: UserRow;
  authTokenHash?: string;
}

function toUser(row: UserRow): User {
  return { id: row.id, name: row.name, email: row.email, role: row.role, createdAt: row.created_at };
}

function parseCookies(header: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!header) return result;
  for (const part of header.split(';')) {
    const index = part.indexOf('=');
    if (index === -1) continue;
    const key = part.slice(0, index).trim();
          const value = part.slice(index + 1).trim();
      if (!key) continue;
      try {
        result[key] = decodeURIComponent(value);
      } catch {
        // Fehlerhaft kodierte Cookies dürfen keine 500-Antwort auslösen; der Wert wird verworfen.
        result[key] = value;
      }
  }
  return result;
}

function createSession(userId: string): string {
  const token = generateToken();
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  dbRun(
    `INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)`,
    hashToken(token),
    userId,
    expires.toISOString(),
    now.toISOString(),
  );
  return token;
}

function setSessionCookie(res: Response, token: string): void {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: COOKIE_SECURE,
    path: '/',
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
  });
}

function clearSessionCookie(res: Response): void {
  res.clearCookie(COOKIE_NAME, { httpOnly: true, sameSite: 'lax', secure: COOKIE_SECURE, path: '/' });
}

function loadAuth(req: Request): { user: UserRow; tokenHash: string } | null {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[COOKIE_NAME];
  if (!token) return null;
  const tokenHash = hashToken(token);
  const row = dbGet<UserRow & { expires_at: string }>(
    `SELECT u.*, s.expires_at FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?`,
    tokenHash,
  );
  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    dbRun(`DELETE FROM sessions WHERE token_hash = ?`, tokenHash);
    return null;
  }
  return { user: row, tokenHash };
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.authUser) {
    res.status(401).json({ error: 'Bitte melde dich an, um fortzufahren.', code: 'UNAUTHENTICATED' });
    return;
  }
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.authUser) {
    res.status(401).json({ error: 'Bitte melde dich als Administrator an.', code: 'UNAUTHENTICATED' });
    return;
  }
  if (req.authUser.role !== 'admin') {
    res.status(403).json({ error: 'Für diesen Bereich fehlt die Administratorberechtigung.', code: 'FORBIDDEN' });
    return;
  }
  next();
}

const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function loginBlocked(key: string): boolean {
  const entry = loginAttempts.get(key);
  if (!entry) return false;
  if (Date.now() > entry.resetAt) {
    loginAttempts.delete(key);
    return false;
  }
  return entry.count >= 12;
}

function registerLoginFailure(key: string): void {
  const entry = loginAttempts.get(key);
  if (!entry || Date.now() > entry.resetAt) {
    loginAttempts.set(key, { count: 1, resetAt: Date.now() + 15 * 60 * 1000 });
  } else {
    entry.count += 1;
  }
}

/* ------------------------------------------------------------------ */
/* Validation helpers                                                  */
/* ------------------------------------------------------------------ */

function sendZodError(res: Response, error: z.ZodError): void {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || '_';
    if (!fields[key]) fields[key] = issue.message;
  }
  res.status(422).json({ error: 'Bitte prüfe die markierten Eingaben.', code: 'VALIDATION_ERROR', fields });
}

function enumOf<T extends string>(values: readonly T[]) {
  return z.enum(values as unknown as [T, ...T[]]);
}

function isHttpOrRootRelativeUrl(value: string): boolean {
  if (value.startsWith('/')) return !value.startsWith('//');
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

const imageUrlSchema = z
  .string()
  .trim()
  .max(800)
  .nullable()
  .optional()
  .refine((v) => v === null || v === undefined || v === '' || isHttpOrRootRelativeUrl(v), {
    message: 'Bild-URL muss mit http(s):// oder / beginnen.',
  });

/* ------------------------------------------------------------------ */
/* Upload helpers                                                      */
/* ------------------------------------------------------------------ */

function detectImageMime(buffer: Buffer): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

const EXT_BY_MIME: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

function cleanOriginalName(name: string): string {
  return name.replace(/[\u0000-\u001f\u007f]/g, '').replace(/[\\/]/g, '_').slice(0, 140) || 'foto';
}

function removeFileQuietly(filePath: string | null | undefined): void {
  if (!filePath) return;
  try {
    fs.rmSync(filePath, { force: true });
  } catch {
    /* ignore cleanup errors */
  }
}

const uploadProjectFiles = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 16, fields: 10 },
});

const uploadModelFile = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_GLB_BYTES, files: 1, fields: 5 },
});

function multerWrapper(middleware: express.RequestHandler): express.RequestHandler {
  return (req, res, next) => {
    middleware(req, res, (error: unknown) => {
      if (!error) {
        next();
        return;
      }
      if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
          res.status(413).json({ error: 'Eine Datei ist zu groß. Bitte verkleinere die Datei und versuche es erneut.', code: 'FILE_TOO_LARGE' });
          return;
        }
        res.status(400).json({ error: 'Der Upload konnte nicht verarbeitet werden.', code: error.code });
        return;
      }
      res.status(400).json({ error: 'Der Upload konnte nicht verarbeitet werden.' });
    });
  };
}

interface PendingImage {
  perspective: string;
  originalName: string;
  buffer: Buffer;
  mime: string;
  size: number;
}

function collectPendingImages(files: Express.Multer.File[]): { images: PendingImage[]; error?: string } {
  const images: PendingImage[] = [];
  const seenPerspectives = new Set<string>();
  for (const file of files) {
    let perspective: string | null = null;
    if (file.fieldname.startsWith('perspective_')) {
      const key = file.fieldname.slice('perspective_'.length);
      if (PHOTO_PERSPECTIVE_KEYS.includes(key)) perspective = key;
    } else if (file.fieldname.startsWith('extra_')) {
      perspective = 'detail_extra';
    }
    if (!perspective) {
      return { images: [], error: `Unbekanntes Upload-Feld: ${file.fieldname}` };
    }
    if (perspective !== 'detail_extra') {
      if (seenPerspectives.has(perspective)) {
        return { images: [], error: 'Pro Perspektive kann nur ein Foto hochgeladen werden.' };
      }
      seenPerspectives.add(perspective);
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return { images: [], error: `${cleanOriginalName(file.originalname)} ist größer als 8 MB.` };
    }
    const mime = detectImageMime(file.buffer);
    if (!mime) {
      return { images: [], error: `${cleanOriginalName(file.originalname)}: Erlaubt sind nur JPG, PNG und WebP.` };
    }
    images.push({
      perspective,
      originalName: cleanOriginalName(file.originalname),
      buffer: file.buffer,
      mime,
      size: file.size,
    });
  }
  return { images };
}

function persistProjectImage(projectId: string, image: PendingImage): { id: string; storedName: string } {
  const id = randomUUID();
  const storedName = `${projectId}-${id}.${EXT_BY_MIME[image.mime]}`;
  fs.writeFileSync(path.join(PROJECT_UPLOAD_DIR, storedName), image.buffer);
  dbRun(
    `INSERT INTO project_images (id, project_id, perspective, original_name, stored_name, mime, size, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    projectId,
    image.perspective,
    image.originalName,
    storedName,
    image.mime,
    image.size,
    nowIso(),
  );
  return { id, storedName };
}

/* ------------------------------------------------------------------ */
/* Project validation                                                  */
/* ------------------------------------------------------------------ */

const PROJECT_BIKE_TYPES = [...BIKE_TYPES, 'Sonstige'];

const projectDataSchema = z.object({
  manufacturer: z.string().trim().min(2, 'Hersteller angeben (mindestens 2 Zeichen).').max(80, 'Hersteller darf maximal 80 Zeichen haben.'),
  model: z.string().trim().min(1, 'Modell angeben.').max(80, 'Modell darf maximal 80 Zeichen haben.'),
  year: z
    .union([z.number().int(), z.null()])
    .optional()
    .refine((v) => v === null || v === undefined || (v >= 1900 && v <= new Date().getFullYear() + 1), {
      message: `Baujahr muss zwischen 1900 und ${new Date().getFullYear() + 1} liegen.`,
    }),
  displacementCc: z
    .union([z.number().int(), z.null()])
    .optional()
    .refine((v) => v === null || v === undefined || (v >= 1 && v <= 3000), { message: 'Hubraum muss zwischen 1 und 3000 cm³ liegen.' }),
  bikeType: enumOf(PROJECT_BIKE_TYPES),
  vin: z.string().trim().max(40, 'FIN darf maximal 40 Zeichen haben.').nullable().optional(),
  notes: z.string().trim().max(2000, 'Beschreibung darf maximal 2000 Zeichen haben.').nullable().optional(),
});

type ProjectData = z.infer<typeof projectDataSchema>;

function parseProjectData(raw: unknown): { value?: ProjectData; error?: unknown } {
  let parsed: unknown = raw;
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return { error: new Error('Die Projektdaten sind kein gültiges JSON.') };
    }
  }
  const result = projectDataSchema.safeParse(parsed);
  if (!result.success) return { error: result.error };
  return { value: result.data };
}

/* ------------------------------------------------------------------ */
/* App                                                                 */
/* ------------------------------------------------------------------ */

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);
app.use(express.json({ limit: '1mb' }));

app.use((req, _res, next) => {
  const auth = loadAuth(req);
  if (auth) {
    (req as AuthedRequest).authUser = auth.user;
    (req as AuthedRequest).authTokenHash = auth.tokenHash;
  }
  next();
});


function param(req: Request, key: string): string {
  const value = (req.params as Record<string, string | string[] | undefined>)[key];
  return Array.isArray(value) ? value[0] ?? '' : value ?? '';
}

/* ---------------------------- Health ------------------------------ */

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'jo-fe-motorradplattform', time: nowIso() });
});

app.get('/api/capabilities', (_req, res) => {
  const capabilities: Capabilities = {
    ai: getAiStatus(),
    reconstruction: getReconstructionStatus(),
    demoMode: DEMO_MODE,
    uploadMaxMb: 8,
    maxProjectImages: MAX_PROJECT_IMAGES,
    requiredPhotoCount: PERSPECTIVES.filter((p) => p.required).length,
  };
  res.json(capabilities);
});

/* ---------------------------- Auth -------------------------------- */

app.post('/api/auth/register', (req, res) => {
  const schema = z.object({
    name: z.string().trim().min(2, 'Name angeben (mindestens 2 Zeichen).').max(80, 'Name darf maximal 80 Zeichen haben.'),
    email: z.string().trim().email('Gültige E-Mail-Adresse angeben.'),
    password: z.string().min(8, 'Passwort muss mindestens 8 Zeichen haben.').max(128, 'Passwort darf maximal 128 Zeichen haben.'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    sendZodError(res, parsed.error);
    return;
  }
  const email = normalizeEmail(parsed.data.email);
  if (!isValidEmail(email)) {
    res.status(422).json({ error: 'Gültige E-Mail-Adresse angeben.', fields: { email: 'Gültige E-Mail-Adresse angeben.' } });
    return;
  }
  const existing = dbGet<{ id: string }>(`SELECT id FROM users WHERE email = ?`, email);
  if (existing) {
    res.status(409).json({ error: 'Für diese E-Mail-Adresse existiert bereits ein Konto.', fields: { email: 'E-Mail-Adresse bereits registriert.' } });
    return;
  }
  const id = `usr_${randomUUID()}`;
  const now = nowIso();
  try {
    dbRun(
      `INSERT INTO users (id, name, email, password_hash, role, created_at, updated_at) VALUES (?, ?, ?, ?, 'user', ?, ?)`,
      id,
      parsed.data.name,
      email,
      hashPassword(parsed.data.password),
      now,
      now,
    );
  } catch {
    res.status(409).json({ error: 'Für diese E-Mail-Adresse existiert bereits ein Konto.', fields: { email: 'E-Mail-Adresse bereits registriert.' } });
    return;
  }
  const row = dbGet<UserRow>(`SELECT * FROM users WHERE id = ?`, id)!;
  const token = createSession(id);
  setSessionCookie(res, token);
  res.status(201).json({ user: toUser(row) });
});

app.post('/api/auth/login', (req, res) => {
  const schema = z.object({
    email: z.string().trim().email('Gültige E-Mail-Adresse angeben.'),
    password: z.string().min(1, 'Passwort angeben.').max(128),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    sendZodError(res, parsed.error);
    return;
  }
  const email = normalizeEmail(parsed.data.email);
  const key = `${req.ip ?? 'unknown'}:${email}`;
  if (loginBlocked(key)) {
    res.status(429).json({ error: 'Zu viele Anmeldeversuche. Bitte warte 15 Minuten und versuche es dann erneut.' });
    return;
  }
  const row = dbGet<UserRow>(`SELECT * FROM users WHERE email = ?`, email);
  if (!row || !verifyPassword(parsed.data.password, row.password_hash)) {
    registerLoginFailure(key);
    res.status(401).json({ error: 'E-Mail-Adresse oder Passwort ist nicht korrekt.' });
    return;
  }
  loginAttempts.delete(key);
  const token = createSession(row.id);
  setSessionCookie(res, token);
  res.json({ user: toUser(row) });
});

app.post('/api/auth/logout', (req: AuthedRequest, res) => {
  if (req.authTokenHash) dbRun(`DELETE FROM sessions WHERE token_hash = ?`, req.authTokenHash);
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.get('/api/auth/me', (req: AuthedRequest, res) => {
  res.json({ user: req.authUser ? toUser(req.authUser) : null });
});

app.patch('/api/auth/profile', requireAuth, (req: AuthedRequest, res) => {
  const schema = z.object({
    name: z.string().trim().min(2, 'Name angeben (mindestens 2 Zeichen).').max(80, 'Name darf maximal 80 Zeichen haben.'),
    email: z.string().trim().email('Gültige E-Mail-Adresse angeben.'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    sendZodError(res, parsed.error);
    return;
  }
  const email = normalizeEmail(parsed.data.email);
  const conflict = dbGet<{ id: string }>(`SELECT id FROM users WHERE email = ? AND id <> ?`, email, req.authUser!.id);
  if (conflict) {
    res.status(409).json({ error: 'Diese E-Mail-Adresse wird bereits verwendet.', fields: { email: 'E-Mail-Adresse bereits verwendet.' } });
    return;
  }
  dbRun(`UPDATE users SET name = ?, email = ?, updated_at = ? WHERE id = ?`, parsed.data.name, email, nowIso(), req.authUser!.id);
  const updated = dbGet<UserRow>(`SELECT * FROM users WHERE id = ?`, req.authUser!.id)!;
  res.json({ user: toUser(updated) });
});

app.post('/api/auth/change-password', requireAuth, (req: AuthedRequest, res) => {
  const schema = z.object({
    currentPassword: z.string().min(1, 'Aktuelles Passwort angeben.').max(128),
    newPassword: z.string().min(8, 'Neues Passwort muss mindestens 8 Zeichen haben.').max(128, 'Neues Passwort darf maximal 128 Zeichen haben.'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    sendZodError(res, parsed.error);
    return;
  }
  const row = dbGet<UserRow>(`SELECT * FROM users WHERE id = ?`, req.authUser!.id);
  if (!row) {
    res.status(404).json({ error: 'Konto nicht gefunden.' });
    return;
  }
  if (!verifyPassword(parsed.data.currentPassword, row.password_hash)) {
    res.status(422).json({ error: 'Das aktuelle Passwort ist nicht korrekt.', fields: { currentPassword: 'Aktuelles Passwort ist nicht korrekt.' } });
    return;
  }
  dbRun(`UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?`, hashPassword(parsed.data.newPassword), nowIso(), row.id);
  dbRun(`DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?`, row.id, req.authTokenHash ?? '');
  res.json({ ok: true, message: 'Passwort aktualisiert. Andere Sitzungen wurden abgemeldet.' });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const schema = z.object({ email: z.string().trim().email('Gültige E-Mail-Adresse angeben.') });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    sendZodError(res, parsed.error);
    return;
  }
  if (!DEMO_MODE) {
    // Ohne angebundenen E-Mail-Versand wird weder ein Versand noch ein Link vorgetäuscht.
    res.json({
      message:
        'Für diese Instanz ist kein E-Mail-Versand eingerichtet. Es wurde keine E-Mail versendet und kein Link erzeugt. Bitte wende dich an die Administration der Instanz, um dein Passwort zurückzusetzen.',
      demoMode: false,
    });
    return;
  }
  const email = normalizeEmail(parsed.data.email);
  const user = dbGet<{ id: string }>(`SELECT id FROM users WHERE email = ?`, email);
  let demoResetPath: string | undefined;
  if (user) {
    const token = generateToken();
    const now = new Date();
    const expires = new Date(now.getTime() + RESET_MINUTES * 60 * 1000);
    dbRun(`DELETE FROM password_resets WHERE user_id = ? AND used_at IS NULL`, user.id);
    dbRun(
      `INSERT INTO password_resets (token_hash, user_id, expires_at, used_at, created_at) VALUES (?, ?, ?, NULL, ?)`,
      hashToken(token),
      user.id,
      expires.toISOString(),
      now.toISOString(),
    );
    demoResetPath = `/passwort-zuruecksetzen?token=${token}`;
  }
  res.json({
    message:
      'Wenn ein Konto existiert, wurde ein Einmal-Link erzeugt. Im Demo-Modus wird er direkt angezeigt, weil kein E-Mail-Versand verbunden ist.',
    demoResetPath,
    demoMode: true,
  });
});

app.post('/api/auth/reset-password', (req, res) => {
  const schema = z.object({
    token: z.string().min(10, 'Ungültiger Link.').max(256),
    password: z.string().min(8, 'Passwort muss mindestens 8 Zeichen haben.').max(128, 'Passwort darf maximal 128 Zeichen haben.'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    sendZodError(res, parsed.error);
    return;
  }
  const tokenHash = hashToken(parsed.data.token);
  const row = dbGet<{ user_id: string; expires_at: string; used_at: string | null }>(
    `SELECT user_id, expires_at, used_at FROM password_resets WHERE token_hash = ?`,
    tokenHash,
  );
  if (!row || row.used_at || new Date(row.expires_at).getTime() <= Date.now()) {
    res.status(400).json({ error: 'Der Link ist ungültig oder abgelaufen. Bitte fordere einen neuen Link an.', code: 'RESET_TOKEN_INVALID' });
    return;
  }
  const now = nowIso();
  withTransaction(() => {
    dbRun(`UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?`, hashPassword(parsed.data.password), now, row.user_id);
    dbRun(`UPDATE password_resets SET used_at = ? WHERE token_hash = ?`, now, tokenHash);
    dbRun(`DELETE FROM sessions WHERE user_id = ?`, row.user_id);
  });
  res.json({ ok: true, message: 'Passwort gesetzt. Du kannst dich jetzt anmelden.' });
});

/* --------------------------- Catalog ------------------------------ */

app.get('/api/categories', (_req, res) => {
  const rows = dbAll<{
    slug: string;
    label: string;
    short_label: string;
    displacement_cc: number;
    sort_order: number;
    description: string;
    active: number;
    count: number;
  }>(
    `SELECT c.*, (SELECT COUNT(*) FROM motorcycles m WHERE m.category_slug = c.slug AND m.status = 'published') AS count
     FROM categories c WHERE c.active = 1 ORDER BY c.sort_order, c.displacement_cc`,
  );
  res.json({
    items: rows.map((r) => ({
      slug: r.slug,
      label: r.label,
      shortLabel: r.short_label,
      displacementCc: r.displacement_cc,
      sortOrder: r.sort_order,
      description: r.description,
      active: Boolean(r.active),
      count: Number(r.count),
    })),
  });
});

app.get('/api/catalog/summary', (_req, res) => {
  const categories = dbAll<{
    slug: string;
    label: string;
    short_label: string;
    displacement_cc: number;
    sort_order: number;
    description: string;
    active: number;
    count: number;
  }>(
    `SELECT c.*, (SELECT COUNT(*) FROM motorcycles m WHERE m.category_slug = c.slug AND m.status = 'published') AS count
     FROM categories c WHERE c.active = 1 ORDER BY c.sort_order, c.displacement_cc`,
  ).map((r) => ({
    slug: r.slug,
    label: r.label,
    shortLabel: r.short_label,
    displacementCc: r.displacement_cc,
    sortOrder: r.sort_order,
    description: r.description,
    active: Boolean(r.active),
    count: Number(r.count),
  }));
  const featured = dbAll<MotorcycleRow>(
    `${MOTORCYCLE_SELECT} WHERE m.status = 'published' AND m.featured = 1 ORDER BY m.name LIMIT 3`,
  ).map(mapMotorcycleRow);
  const counts = {
    motorcycles: Number(dbGet<{ c: number }>(`SELECT COUNT(*) AS c FROM motorcycles WHERE status = 'published'`)?.c ?? 0),
    parts: Number(dbGet<{ c: number }>(`SELECT COUNT(*) AS c FROM parts WHERE active = 1`)?.c ?? 0),
    decors: Number(dbGet<{ c: number }>(`SELECT COUNT(*) AS c FROM decors`)?.c ?? 0),
    compatiblePairs: Number(
      dbGet<{ c: number }>(`SELECT COUNT(*) AS c FROM compatibility_rules WHERE status IN ('compatible','demo')`)?.c ?? 0,
    ),
  };
  const testCarrier = dbGet<{ slug: string }>(`SELECT slug FROM motorcycles WHERE id = 'mc_test_carrier'`);
  res.json({
    categories,
    featured,
    counts,
    testCarrierSlug: testCarrier?.slug ?? 'testtraeger-tm-01',
    notice:
      'Katalog im Aufbau: Die Basisangaben stammen aus der Projektplanung. Technische Leistungsdaten, Baujahre, Bilder und modellspezifische 3D-Dateien sind noch nicht gepflegt.',
  });
});

app.get('/api/motorcycles', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const category = typeof req.query.category === 'string' && req.query.category !== 'alle' ? req.query.category : '';
  const manufacturer = typeof req.query.manufacturer === 'string' ? req.query.manufacturer : '';
  const type = typeof req.query.type === 'string' ? req.query.type : '';
  const yearRaw = typeof req.query.year === 'string' ? req.query.year : '';
  const year = yearRaw && /^\d{4}$/.test(yearRaw) ? Number(yearRaw) : null;
  const sort = typeof req.query.sort === 'string' ? req.query.sort : 'name';

  const allRows = dbAll<MotorcycleRow>(`${MOTORCYCLE_SELECT} WHERE m.status = 'published' ORDER BY m.name`).map(mapMotorcycleRow);
  const facets = {
    manufacturers: Array.from(new Set(allRows.map((m) => m.manufacturerName))).sort((a, b) => a.localeCompare(b, 'de')),
    categories: Array.from(
      new Map(
        allRows
          .filter((m) => m.categorySlug && m.categoryLabel)
          .map((m) => [m.categorySlug as string, { slug: m.categorySlug as string, label: m.categoryLabel as string }]),
      ).values(),
    ).sort((a, b) => a.label.localeCompare(b.label, 'de', { numeric: true })),
    types: Array.from(new Set(allRows.map((m) => m.bikeType))).sort((a, b) => a.localeCompare(b, 'de')),
    years: Array.from(
      new Set(
        allRows.flatMap((m) => {
          const years: number[] = [];
          if (m.yearFrom) years.push(m.yearFrom);
          if (m.yearTo) years.push(m.yearTo);
          return years;
        }),
      ),
    ).sort((a, b) => b - a),
  };

  let items = allRows.filter((m) => {
    if (category && m.categorySlug !== category) return false;
    if (manufacturer && m.manufacturerName !== manufacturer) return false;
    if (type && m.bikeType !== type) return false;
    if (year !== null) {
      const from = m.yearFrom ?? m.yearTo;
      const to = m.yearTo ?? m.yearFrom;
      if (from === null || to === null || year < from || year > to) return false;
    }
    if (q) {
      const haystack = `${m.name} ${m.manufacturerName} ${m.model} ${m.bikeType} ${m.categoryLabel ?? ''}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const sorters: Record<string, (a: typeof items[number], b: typeof items[number]) => number> = {
    name: (a, b) => a.name.localeCompare(b.name, 'de', { numeric: true }),
    name_desc: (a, b) => b.name.localeCompare(a.name, 'de', { numeric: true }),
    class: (a, b) => (a.displacementCc ?? 9999) - (b.displacementCc ?? 9999) || a.name.localeCompare(b.name, 'de'),
    class_desc: (a, b) => (b.displacementCc ?? -1) - (a.displacementCc ?? -1) || a.name.localeCompare(b.name, 'de'),
    manufacturer: (a, b) => a.manufacturerName.localeCompare(b.manufacturerName, 'de') || a.name.localeCompare(b.name, 'de'),
    newest: (a, b) => (b.yearFrom ?? 0) - (a.yearFrom ?? 0) || b.createdAt.localeCompare(a.createdAt),
  };
  items = [...items].sort(sorters[sort] ?? sorters.name);
  res.json({ items, total: items.length, facets });
});

function buildConfiguratorBootstrap(slug: string, includeDrafts: boolean): ConfiguratorBootstrap | null {
  // Der Demo-Testträger ist als Entwurf angelegt, damit er nicht im öffentlichen Katalog auftaucht.
  // Für den Konfigurator muss er auch ohne Adminrechte ladbar sein; echte Entwürfe bleiben Admins vorbehalten.
  const motorcycle = getMotorcycleBySlug(slug, true);
  if (!motorcycle) return null;
  if (motorcycle.status === 'draft' && !motorcycle.isDemo && !includeDrafts) return null;
  const parts = listPartsForMotorcycle(motorcycle.id).filter((p) => p.active);
  const decors = listDecorsForMotorcycle(motorcycle.id).map((d) => ({
    id: d.id,
    motorcycleId: d.motorcycle_id,
    name: d.name,
    description: d.description,
    primaryColor: d.primary_color,
    secondaryColor: d.secondary_color,
    accentColor: d.accent_color,
    pattern: d.pattern,
    status: d.status,
    dataSource: d.data_source,
  }));
  const originals = buildOriginalPartsMap(motorcycle.id);
  const modelNotice = motorcycle.isDemo
    ? 'Neutraler Testträger TM-01. Kein reales Motorradmodell und keine Leistungsangabe.'
    : motorcycle.compatibilityReady
      ? `3D-Vorschau mit neutralem Testträger TM-01. Das modellspezifische 3D-Modell für ${motorcycle.name} folgt.`
      : `3D-Vorschau mit neutralem Testträger TM-01. Für ${motorcycle.name} liegt noch kein modellspezifisches 3D-Modell vor.`;
  const compatibilityNotice = motorcycle.compatibilityReady
    ? 'Testkompatibilitätsregeln sind hinterlegt. Sie sind nicht technisch, rechtlich oder für den Straßenverkehr geprüft.'
    : 'Für dieses Modell sind keine Kompatibilitätsdaten gepflegt. Alle Teile stehen auf „unbekannt“ und können nicht eingebaut werden.';
  return {
    motorcycle,
    asset: {
      key: 'test_carrier',
      name: 'Neutraler Testträger TM-01',
      kind: 'procedural-test-carrier',
      isTestCarrier: true,
      status: 'demo',
      note: 'Prozedurales Testfahrzeug mit modularen 3D-Bauteilen. Kein GLB-Katalogmodell.',
    },
    slots: SLOT_DEFINITIONS,
    slotGroups: SLOT_GROUPS,
    parts,
    decors,
    originals,
    notes: { modelNotice, compatibilityNotice },
  };
}

app.get('/api/motorcycles/:slug/configurator', (req: AuthedRequest, res) => {
  const bootstrap = buildConfiguratorBootstrap(param(req, 'slug'), req.authUser?.role === 'admin');
  if (!bootstrap) {
    res.status(404).json({ error: 'Dieses Motorrad ist nicht verfügbar.' });
    return;
  }
  res.json(bootstrap);
});

app.get('/api/motorcycles/:slug', (req: AuthedRequest, res) => {
  const motorcycle = getMotorcycleBySlug(param(req, 'slug'), req.authUser?.role === 'admin');
  if (!motorcycle) {
    res.status(404).json({ error: 'Dieses Motorrad wurde nicht gefunden.' });
    return;
  }
  const allParts = listPartsForMotorcycle(motorcycle.id).filter((p) => p.active);
  const compatibleParts = allParts.filter((p) => p.compatibility?.installable);
  const unknownParts = allParts.filter((p) => p.compatibility?.status === 'unknown');
  const incompatibleParts = allParts.filter((p) => p.compatibility?.status === 'incompatible');
  const decors = listDecorsForMotorcycle(motorcycle.id);
  const rulesCount = Number(
    dbGet<{ c: number }>(`SELECT COUNT(*) AS c FROM compatibility_rules WHERE motorcycle_id = ?`, motorcycle.id)?.c ?? 0,
  );
  res.json({
    motorcycle,
    compatibleParts,
    unknownPartCount: unknownParts.length,
    incompatiblePartCount: incompatibleParts.length,
    decors,
    compatibilityRuleCount: rulesCount,
    technicalRows: buildTechnicalRows(motorcycle),
  });
});

app.get('/api/parts', (req, res) => {
  const category = typeof req.query.category === 'string' && req.query.category !== 'alle' ? req.query.category : '';
  const manufacturer = typeof req.query.manufacturer === 'string' ? req.query.manufacturer : '';
  const status = typeof req.query.status === 'string' ? req.query.status : '';
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const all = listAllParts().filter((p) => p.active);
  const facets = {
    manufacturers: Array.from(new Set(all.map((p) => p.manufacturer))).sort((a, b) => a.localeCompare(b, 'de')),
    slots: PART_SLOT_KEYS.filter((slot) => all.some((p) => p.slot === slot)),
  };
  const items = all.filter((p) => {
    if (category && p.slot !== category) return false;
    if (manufacturer && p.manufacturer !== manufacturer) return false;
    if (status && p.verificationStatus !== status) return false;
    if (q) {
      const haystack = `${p.name} ${p.manufacturer} ${p.description} ${p.technicalNotes ?? ''}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
  res.json({ items, total: items.length, facets });
});

/* ----------------------- Configurations --------------------------- */

const configurationSchema = z.object({
  motorcycleId: z.string().min(1).optional(),
  name: z.string().trim().min(2, 'Name angeben (mindestens 2 Zeichen).').max(80, 'Name darf maximal 80 Zeichen haben.'),
  notes: z.string().trim().max(600, 'Notiz darf maximal 600 Zeichen haben.').nullable().optional(),
  parts: z.record(z.string(), z.string().nullable()).optional(),
  decorId: z.string().nullable().optional(),
});

function validateConfigPayload(
  data: z.infer<typeof configurationSchema>,
  motorcycleIdOverride?: string,
): { error?: { status: number; message: string; code?: string; fields?: Record<string, string> }; value?: { parts: Record<string, string | null>; decorId: string | null } } {
  const motorcycleId = motorcycleIdOverride ?? data.motorcycleId ?? '';
  const motorcycle = getMotorcycleById(motorcycleId);
  if (!motorcycle) {
    return { error: { status: 404, message: 'Das zugehörige Motorrad wurde nicht gefunden.', code: 'MOTORCYCLE_NOT_FOUND' } };
  }
  if (!motorcycle.compatibilityReady) {
    return {
      error: {
        status: 422,
        message: 'Für dieses Modell sind noch keine Kompatibilitätsdaten gepflegt. Eine Konfiguration kann erst gespeichert werden, wenn Teile server-seitig geprüft werden können.',
        code: 'NO_COMPATIBILITY_DATA',
      },
    };
  }
  const originals = buildOriginalPartsMap(motorcycle.id);
  // Nicht mitgesendete Bauteilplätze behalten das Originalteil; nur explizit gesendete Werte
  // (inklusive null für „ausgebaut“) weichen davon ab. So sind Teil- und Voll-Payloads eindeutig.
  const normalizedBase = normalizePartsMap(data.parts ?? {});
  const normalized: Record<string, string | null> = { ...normalizedBase };
  for (const slot of Object.keys(originals)) {
    if (!data.parts || !Object.prototype.hasOwnProperty.call(data.parts, slot)) {
      normalized[slot] = originals[slot] ?? null;
    }
  }
  const partRows = dbAll<PartRow>(`SELECT * FROM parts`);
  const byId = new Map(partRows.map((p) => [p.id, p]));

  for (const slot of Object.keys(originals)) {
    const partId = normalized[slot];
    if (partId === null) continue;
    const part = byId.get(partId);
    if (!part) {
      return { error: { status: 422, message: `Unbekanntes Bauteil im Bereich „${slot}“.`, code: 'PART_NOT_FOUND' } };
    }
    if (part.slot !== slot) {
      return { error: { status: 422, message: `Das Bauteil „${part.name}“ gehört nicht in den Bereich „${slot}“.`, code: 'SLOT_MISMATCH' } };
    }
    if (!part.active) {
      return { error: { status: 422, message: `Das Bauteil „${part.name}“ ist nicht mehr aktiv.`, code: 'PART_INACTIVE' } };
    }
    const compat = getCompatibility(motorcycle.id, part.id);
    if (!compat.installable) {
      return {
        error: {
          status: 422,
          message: `„${part.name}“ kann nicht eingebaut werden: ${compat.label}.`,
          code: 'INCOMPATIBLE_PART',
        },
      };
    }
  }

  let decorId: string | null = data.decorId ?? null;
  if (decorId !== null) {
    const decor = dbGet<{ id: string }>(`SELECT id FROM decors WHERE id = ? AND motorcycle_id = ?`, decorId, motorcycle.id);
    if (!decor) {
      return { error: { status: 422, message: 'Das gewählte Dekor passt nicht zu diesem Motorrad.', code: 'DECOR_MISMATCH' } };
    }
  } else {
    decorId = null;
  }

  return { value: { parts: normalized, decorId } };
}

function getOwnedConfiguration(id: string, userId: string): ConfigurationJoinRow | undefined {
  return dbGet<ConfigurationJoinRow>(`${CONFIGURATION_SELECT} WHERE cfg.id = ? AND cfg.user_id = ?`, id, userId);
}

app.get('/api/configurations', requireAuth, (req: AuthedRequest, res) => {
  const rows = dbAll<ConfigurationJoinRow>(`${CONFIGURATION_SELECT} WHERE cfg.user_id = ? ORDER BY cfg.updated_at DESC`, req.authUser!.id);
  res.json({ items: rows.map(mapConfigurationRow) });
});

app.post('/api/configurations', requireAuth, (req: AuthedRequest, res) => {
  const parsed = configurationSchema.safeParse(req.body);
  if (!parsed.success) {
    sendZodError(res, parsed.error);
    return;
  }
  if (!parsed.data.motorcycleId) {
    res.status(422).json({ error: 'Motorrad angeben.', fields: { motorcycleId: 'Motorrad angeben.' } });
    return;
  }
  const validated = validateConfigPayload(parsed.data);
  if (validated.error || !validated.value) {
    res.status(validated.error?.status ?? 422).json({ error: validated.error?.message ?? 'Konfiguration ungültig.', code: validated.error?.code, fields: validated.error?.fields });
    return;
  }
  const motorcycle = getMotorcycleById(parsed.data.motorcycleId)!;
  const snapshot = buildConfigurationSnapshot({
    motorcycle,
    parts: validated.value.parts,
    decorId: validated.value.decorId,
  });
  const id = `cfg_${randomUUID()}`;
  const now = nowIso();
  dbRun(
    `INSERT INTO configurations (id, user_id, motorcycle_id, name, notes, parts_json, decor_id, snapshot_json, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    req.authUser!.id,
    motorcycle.id,
    parsed.data.name,
    parsed.data.notes ?? null,
    JSON.stringify(validated.value.parts),
    validated.value.decorId,
    JSON.stringify(snapshot),
    now,
    now,
  );
  const row = getOwnedConfiguration(id, req.authUser!.id)!;
  res.status(201).json({ configuration: mapConfigurationRow(row) });
});

app.get('/api/configurations/:id', requireAuth, (req: AuthedRequest, res) => {
  const row = getOwnedConfiguration(param(req, 'id'), req.authUser!.id);
  if (!row) {
    res.status(404).json({ error: 'Konfiguration nicht gefunden.' });
    return;
  }
  res.json({ configuration: mapConfigurationRow(row) });
});

app.put('/api/configurations/:id', requireAuth, (req: AuthedRequest, res) => {
  const existing = getOwnedConfiguration(param(req, 'id'), req.authUser!.id);
  if (!existing) {
    res.status(404).json({ error: 'Konfiguration nicht gefunden.' });
    return;
  }
  const parsed = configurationSchema.safeParse(req.body);
  if (!parsed.success) {
    sendZodError(res, parsed.error);
    return;
  }
  const validated = validateConfigPayload(parsed.data, existing.motorcycle_id);
  if (validated.error || !validated.value) {
    res.status(validated.error?.status ?? 422).json({ error: validated.error?.message ?? 'Konfiguration ungültig.', code: validated.error?.code });
    return;
  }
  const motorcycle = getMotorcycleById(existing.motorcycle_id)!;
  const snapshot = buildConfigurationSnapshot({
    motorcycle,
    parts: validated.value.parts,
    decorId: validated.value.decorId,
  });
  dbRun(
    `UPDATE configurations SET name = ?, notes = ?, parts_json = ?, decor_id = ?, snapshot_json = ?, updated_at = ?
     WHERE id = ? AND user_id = ?`,
    parsed.data.name,
    parsed.data.notes ?? null,
    JSON.stringify(validated.value.parts),
    validated.value.decorId,
    JSON.stringify(snapshot),
    nowIso(),
    existing.id,
    req.authUser!.id,
  );
  const row = getOwnedConfiguration(existing.id, req.authUser!.id)!;
  res.json({ configuration: mapConfigurationRow(row) });
});

app.delete('/api/configurations/:id', requireAuth, (req: AuthedRequest, res) => {
  const result = dbRun(`DELETE FROM configurations WHERE id = ? AND user_id = ?`, param(req, 'id'), req.authUser!.id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Konfiguration nicht gefunden.' });
    return;
  }
  res.json({ ok: true });
});

/* --------------------------- Projects ----------------------------- */

const REVIEW_STATUSES: ReviewStatus[] = ['draft', 'submitted', 'in_review', 'approved', 'rejected'];

function listOwnedProjects(userId: string) {
  const rows = dbAll<ProjectRow>(`SELECT * FROM projects WHERE user_id = ? ORDER BY updated_at DESC`, userId);
  return rows.map(getProjectSummary);
}

app.get('/api/projects', requireAuth, (req: AuthedRequest, res) => {
  res.json({ items: listOwnedProjects(req.authUser!.id) });
});

app.post('/api/projects', requireAuth, multerWrapper(uploadProjectFiles.any()), (req: AuthedRequest, res) => {
  const files = Array.isArray(req.files) ? req.files : [];
  const parsed = parseProjectData(req.body?.data);
  if (parsed.error) {
    if (parsed.error instanceof z.ZodError) sendZodError(res, parsed.error);
    else res.status(422).json({ error: (parsed.error as Error).message });
    return;
  }
  const { images, error } = collectPendingImages(files);
  if (error) {
    res.status(422).json({ error, code: 'INVALID_UPLOAD' });
    return;
  }
  if (images.length > MAX_PROJECT_IMAGES) {
    res.status(422).json({ error: `Maximal ${MAX_PROJECT_IMAGES} Fotos pro Motorrad.`, code: 'TOO_MANY_IMAGES' });
    return;
  }
  const data = parsed.value!;
  const id = `prj_${randomUUID()}`;
  const now = nowIso();
  const written: string[] = [];
  try {
    withTransaction(() => {
      dbRun(
        `INSERT INTO projects (id, user_id, manufacturer, model, year, displacement_cc, bike_type, vin, notes, review_status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?)`,
        id,
        req.authUser!.id,
        data.manufacturer,
        data.model,
        data.year ?? null,
        data.displacementCc ?? null,
        data.bikeType,
        data.vin ?? null,
        data.notes ?? null,
        now,
        now,
      );
      for (const image of images) {
        const { storedName } = persistProjectImage(id, image);
        written.push(storedName);
      }
    });
  } catch (err) {
    for (const storedName of written) removeFileQuietly(path.join(PROJECT_UPLOAD_DIR, storedName));
    res.status(500).json({ error: 'Das Motorrad konnte nicht gespeichert werden. Bitte versuche es erneut.' });
    return;
  }
  const project = getProjectById(id)!;
  res.status(201).json({ project });
});

app.get('/api/projects/:id', requireAuth, (req: AuthedRequest, res) => {
  const row = dbGet<ProjectRow>(`SELECT * FROM projects WHERE id = ?`, param(req, 'id'));
  if (!row) {
    res.status(404).json({ error: 'Projekt nicht gefunden.' });
    return;
  }
  if (row.user_id !== req.authUser!.id && req.authUser!.role !== 'admin') {
    res.status(404).json({ error: 'Projekt nicht gefunden.' });
    return;
  }
  res.json({ project: getProjectById(row.id, req.authUser!.role === 'admin')! });
});

app.put('/api/projects/:id', requireAuth, multerWrapper(uploadProjectFiles.any()), (req: AuthedRequest, res) => {
  const row = dbGet<ProjectRow>(`SELECT * FROM projects WHERE id = ?`, param(req, 'id'));
  if (!row || row.user_id !== req.authUser!.id) {
    res.status(404).json({ error: 'Projekt nicht gefunden.' });
    return;
  }
  const files = Array.isArray(req.files) ? req.files : [];
  const parsed = parseProjectData(req.body?.data);
  if (parsed.error) {
    if (parsed.error instanceof z.ZodError) sendZodError(res, parsed.error);
    else res.status(422).json({ error: (parsed.error as Error).message });
    return;
  }
  const { images, error } = collectPendingImages(files);
  if (error) {
    res.status(422).json({ error, code: 'INVALID_UPLOAD' });
    return;
  }
  let removeIds: string[] = [];
  if (typeof req.body?.removeImages === 'string' && req.body.removeImages.trim()) {
    try {
      const candidate = JSON.parse(req.body.removeImages);
      if (Array.isArray(candidate) && candidate.every((v) => typeof v === 'string')) removeIds = candidate;
      else throw new Error('bad');
    } catch {
      res.status(422).json({ error: 'Ungültige Liste zu entfernender Fotos.' });
      return;
    }
  }
  const existingImages = dbAll<{ id: string; perspective: string; stored_name: string }>(
    `SELECT id, perspective, stored_name FROM project_images WHERE project_id = ?`,
    row.id,
  );
  const removeSet = new Set(removeIds);
  const removedImages = existingImages.filter((img) => removeSet.has(img.id));
  const replacedPerspectives = new Set(images.filter((i) => i.perspective !== 'detail_extra').map((i) => i.perspective));
  const replacedImages = existingImages.filter((img) => !removeSet.has(img.id) && replacedPerspectives.has(img.perspective));
  const remainingCount = existingImages.length - removedImages.length - replacedImages.length;
  const finalCount = remainingCount + images.length;
  if (finalCount > MAX_PROJECT_IMAGES) {
    res.status(422).json({ error: `Maximal ${MAX_PROJECT_IMAGES} Fotos pro Motorrad. Aktuell wären es ${finalCount}.`, code: 'TOO_MANY_IMAGES' });
    return;
  }

  const data = parsed.value!;
  const written: string[] = [];
  try {
    withTransaction(() => {
      dbRun(
        `UPDATE projects SET manufacturer = ?, model = ?, year = ?, displacement_cc = ?, bike_type = ?, vin = ?, notes = ?,
           review_status = 'draft', review_note = NULL, updated_at = ? WHERE id = ?`,
        data.manufacturer,
        data.model,
        data.year ?? null,
        data.displacementCc ?? null,
        data.bikeType,
        data.vin ?? null,
        data.notes ?? null,
        nowIso(),
        row.id,
      );
      for (const img of [...removedImages, ...replacedImages]) {
        dbRun(`DELETE FROM project_images WHERE id = ?`, img.id);
      }
      for (const image of images) {
        const { storedName } = persistProjectImage(row.id, image);
        written.push(storedName);
      }
    });
  } catch {
    for (const storedName of written) removeFileQuietly(path.join(PROJECT_UPLOAD_DIR, storedName));
    res.status(500).json({ error: 'Das Projekt konnte nicht aktualisiert werden. Bitte versuche es erneut.' });
    return;
  }
  for (const img of [...removedImages, ...replacedImages]) {
    removeFileQuietly(path.join(PROJECT_UPLOAD_DIR, img.stored_name));
  }
  res.json({ project: getProjectById(row.id)! });
});

app.delete('/api/projects/:id', requireAuth, (req: AuthedRequest, res) => {
  const row = dbGet<ProjectRow>(`SELECT * FROM projects WHERE id = ?`, param(req, 'id'));
  if (!row || row.user_id !== req.authUser!.id) {
    res.status(404).json({ error: 'Projekt nicht gefunden.' });
    return;
  }
  const images = dbAll<{ stored_name: string }>(`SELECT stored_name FROM project_images WHERE project_id = ?`, row.id);
  const modelFile = row.model_stored_name;
  dbRun(`DELETE FROM projects WHERE id = ?`, row.id);
  for (const img of images) removeFileQuietly(path.join(PROJECT_UPLOAD_DIR, img.stored_name));
  if (modelFile) removeFileQuietly(path.join(MODEL_UPLOAD_DIR, modelFile));
  res.json({ ok: true });
});

app.get('/api/projects/:id/images/:imageId', requireAuth, (req: AuthedRequest, res) => {
  const project = dbGet<ProjectRow>(`SELECT * FROM projects WHERE id = ?`, param(req, 'id'));
  if (!project || (project.user_id !== req.authUser!.id && req.authUser!.role !== 'admin')) {
    res.status(404).json({ error: 'Bild nicht gefunden.' });
    return;
  }
  const image = dbGet<{ stored_name: string; mime: string; original_name: string }>(
    `SELECT stored_name, mime, original_name FROM project_images WHERE id = ? AND project_id = ?`,
    param(req, 'imageId'),
    project.id,
  );
  if (!image) {
    res.status(404).json({ error: 'Bild nicht gefunden.' });
    return;
  }
  const filePath = path.join(PROJECT_UPLOAD_DIR, image.stored_name);
  if (!fs.existsSync(filePath)) {
    res.status(404).json({ error: 'Bilddatei nicht gefunden.' });
    return;
  }
  res.setHeader('Content-Type', image.mime);
  res.setHeader('Cache-Control', 'private, max-age=300');
  res.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(image.original_name)}`);
  res.sendFile(filePath);
});

app.post('/api/projects/:id/submit', requireAuth, (req: AuthedRequest, res) => {
  const row = dbGet<ProjectRow>(`SELECT * FROM projects WHERE id = ?`, param(req, 'id'));
  if (!row || row.user_id !== req.authUser!.id) {
    res.status(404).json({ error: 'Projekt nicht gefunden.' });
    return;
  }
  const project = getProjectById(row.id)!;
  if (project.coverage.requiredPresent < 4) {
    res.status(422).json({
      error: `Für die Prüfung müssen mindestens 4 der ${project.coverage.requiredTotal} Pflichtperspektiven vorhanden sein. Aktuell: ${project.coverage.requiredPresent}.`,
      code: 'COVERAGE_TOO_LOW',
    });
    return;
  }
  if (project.reviewStatus === 'approved' || project.reviewStatus === 'in_review') {
    res.status(409).json({ error: 'Das Projekt befindet sich bereits in Prüfung oder ist freigegeben.' });
    return;
  }
  dbRun(`UPDATE projects SET review_status = 'submitted', review_note = NULL, updated_at = ? WHERE id = ?`, nowIso(), row.id);
  res.json({ project: getProjectById(row.id)! });
});

app.post('/api/projects/:id/model', requireAuth, multerWrapper(uploadModelFile.single('model')), (req: AuthedRequest, res) => {
  const row = dbGet<ProjectRow>(`SELECT * FROM projects WHERE id = ?`, param(req, 'id'));
  if (!row || row.user_id !== req.authUser!.id) {
    res.status(404).json({ error: 'Projekt nicht gefunden.' });
    return;
  }
  const file = req.file;
  if (!file) {
    res.status(422).json({ error: 'Bitte eine GLB-Datei auswählen.', fields: { model: 'GLB-Datei auswählen.' } });
    return;
  }
  if (file.buffer.length < 12 || file.buffer.subarray(0, 4).toString('ascii') !== 'glTF') {
    res.status(422).json({ error: 'Die Datei ist keine gültige GLB-Datei (Binary glTF).', fields: { model: 'Nur .glb-Dateien werden akzeptiert.' } });
    return;
  }
  const storedName = `${row.id}-${randomUUID()}.glb`;
  fs.writeFileSync(path.join(MODEL_UPLOAD_DIR, storedName), file.buffer);
  const oldFile = row.model_stored_name;
  dbRun(
    `UPDATE projects SET model_stored_name = ?, model_original_name = ?, model_size = ?, model_mime = 'model/gltf-binary',
       review_status = 'draft', review_note = NULL, updated_at = ? WHERE id = ?`,
    storedName,
    cleanOriginalName(file.originalname),
    file.size,
    nowIso(),
    row.id,
  );
  if (oldFile) removeFileQuietly(path.join(MODEL_UPLOAD_DIR, oldFile));
  res.json({ project: getProjectById(row.id)! });
});

app.delete('/api/projects/:id/model', requireAuth, (req: AuthedRequest, res) => {
  const row = dbGet<ProjectRow>(`SELECT * FROM projects WHERE id = ?`, param(req, 'id'));
  if (!row || row.user_id !== req.authUser!.id) {
    res.status(404).json({ error: 'Projekt nicht gefunden.' });
    return;
  }
  if (row.model_stored_name) removeFileQuietly(path.join(MODEL_UPLOAD_DIR, row.model_stored_name));
  dbRun(
    `UPDATE projects SET model_stored_name = NULL, model_original_name = NULL, model_size = NULL, model_mime = NULL,
       review_status = 'draft', review_note = NULL, updated_at = ? WHERE id = ?`,
    nowIso(),
    row.id,
  );
  res.json({ project: getProjectById(row.id)! });
});

app.get('/api/projects/:id/model', requireAuth, (req: AuthedRequest, res) => {
  const row = dbGet<ProjectRow>(`SELECT * FROM projects WHERE id = ?`, param(req, 'id'));
  if (!row || (row.user_id !== req.authUser!.id && req.authUser!.role !== 'admin')) {
    res.status(404).json({ error: 'Modell nicht gefunden.' });
    return;
  }
  if (!row.model_stored_name) {
    res.status(404).json({ error: 'Für dieses Projekt ist kein 3D-Modell hochgeladen.' });
    return;
  }
  const filePath = path.join(MODEL_UPLOAD_DIR, row.model_stored_name);
  if (!fs.existsSync(filePath)) {
    res.status(404).json({ error: 'Modelldatei nicht gefunden.' });
    return;
  }
  res.setHeader('Content-Type', 'model/gltf-binary');
  res.setHeader('Cache-Control', 'private, max-age=60');
  res.sendFile(filePath);
});

app.post('/api/projects/:id/reconstruction', requireAuth, async (req: AuthedRequest, res) => {
  const row = dbGet<ProjectRow>(`SELECT * FROM projects WHERE id = ?`, param(req, 'id'));
  if (!row || row.user_id !== req.authUser!.id) {
    res.status(404).json({ error: 'Projekt nicht gefunden.' });
    return;
  }
  const status = getReconstructionStatus();
  if (!status.configured) {
    res.status(503).json({
      error: 'Die 3D-Rekonstruktion ist vorbereitet, aber es ist kein Rekonstruktionsanbieter verbunden. Es wurde kein Modell erzeugt.',
      code: 'RECONSTRUCTION_NOT_CONFIGURED',
    });
    return;
  }
  const project = getProjectById(row.id)!;
  try {
    const result = await requestReconstruction({
      projectId: project.id,
      motorcycle: {
        manufacturer: project.manufacturer,
        model: project.model,
        year: project.year,
        displacementCc: project.displacementCc,
        bikeType: project.bikeType,
      },
      images: project.images.map((img) => ({ perspective: img.perspective, url: img.url })),
      coverage: {
        missing: project.coverage.missing,
        requiredPresent: project.coverage.requiredPresent,
        requiredTotal: project.coverage.requiredTotal,
      },
    });
    res.status(202).json({ result });
  } catch (error) {
    if (error instanceof ReconstructionNotConfiguredError) {
      res.status(503).json({ error: error.message, code: error.code });
      return;
    }
    res.status(502).json({ error: 'Der Rekonstruktionsanbieter hat nicht geantwortet. Es wurde kein Modell erzeugt.', code: 'RECONSTRUCTION_PROVIDER_ERROR' });
  }
});

/* ----------------------------- AI --------------------------------- */

app.post('/api/ai/chat', async (req, res) => {
  const schema = z.object({
    messages: z
      .array(
        z.object({
          role: z.enum(['user', 'assistant']),
          content: z.string().trim().min(1, 'Nachricht darf nicht leer sein.').max(4000, 'Nachricht ist zu lang (maximal 4000 Zeichen).'),
        }),
      )
      .min(1, 'Mindestens eine Nachricht angeben.')
      .max(20, 'Zu viele Nachrichten in einer Anfrage.'),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    sendZodError(res, parsed.error);
    return;
  }
  const ai = getAiStatus();
  if (!ai.configured) {
    res.status(503).json({
      error:
        'Der KI-Assistent ist noch nicht mit einem Modell verbunden. Die Schnittstelle ist vorbereitet; es wurden keine Daten an einen Anbieter gesendet und keine Antwort erzeugt.',
      code: 'AI_NOT_CONFIGURED',
    });
    return;
  }
  const motorcycles = dbAll<{ name: string; bike_type: string; category_label: string | null; manufacturer_name: string }>(
    `SELECT m.name, m.bike_type, c.label AS category_label, mf.name AS manufacturer_name
     FROM motorcycles m JOIN manufacturers mf ON mf.id = m.manufacturer_id LEFT JOIN categories c ON c.slug = m.category_slug
     WHERE m.status = 'published' ORDER BY m.name`,
  );
  const partCount = Number(dbGet<{ c: number }>(`SELECT COUNT(*) AS c FROM parts WHERE active = 1`)?.c ?? 0);
  const rules = dbAll<{ status: string; c: number }>(`SELECT status, COUNT(*) AS c FROM compatibility_rules GROUP BY status`);
  const decors = dbAll<{ name: string; status: string }>(`SELECT name, status FROM decors LIMIT 20`);
  const projectKnowledge = [
    `Katalog (nur Basisangaben, keine Leistungsdaten): ${motorcycles
      .map((m) => `${m.name} (${m.manufacturer_name}, ${m.bike_type}, ${m.category_label ?? 'Klasse offen'})`)
      .join('; ')}`,
    `Teilebibliothek: ${partCount} aktive Testteile. Alle Teile sind als Demo/Test gekennzeichnet.`,
    `Kompatibilitätsregeln: ${rules.map((r) => `${r.status}: ${r.c}`).join(', ') || 'keine'}. Unbekannte Kombinationen sind nicht kompatibel.`,
    `Dekore: ${decors.map((d) => d.name).join(', ') || 'keine'}.`,
    'Technische Leistungsdaten (kW, Nm, kg, km/h): nicht hinterlegt. Es gibt keine belastbaren Verbrauchs-, Wartungs- oder Drehmomentangaben in der Datenbank.',
    'Für Reparatur-, Montage- und Sicherheitsfragen gibt es keine Herstellerunterlagen in der Datenbank.',
  ].join('\n');

  try {
    const answer = await requestAiAnswer(parsed.data.messages as ChatMessage[], { projectKnowledge });
    res.json({
      answer,
      model: ai.model,
      providerLabel: ai.providerLabel,
      sources: ['Projekt-Datenbank (Katalog- und Teilebasisangaben)', 'Allgemeines Modellwissen des verbundenen Anbieters – nicht einzeln verifiziert'],
      notice: 'Modellantworten können Fehler enthalten. Prüfe sicherheitsrelevante Angaben gegen Herstellerunterlagen oder frage eine Fachwerkstatt.',
    });
  } catch (error) {
    if (error instanceof AiNotConfiguredError) {
      res.status(503).json({ error: error.message, code: error.code });
      return;
    }
    res.status(502).json({
      error: 'Der verbundene KI-Anbieter hat nicht geantwortet. Es wurde keine Antwort erzeugt. Bitte versuche es später erneut.',
      code: 'AI_PROVIDER_ERROR',
    });
  }
});

/* ---------------------------- Admin ------------------------------- */

app.use('/api/admin', requireAdmin);

function getAdminStats() {
  const count = (sql: string) => Number(dbGet<{ c: number }>(sql)?.c ?? 0);
  const recentRows = dbAll<ProjectRow>(
    `SELECT p.*, u.name AS owner_name, u.email AS owner_email FROM projects p JOIN users u ON u.id = p.user_id
     ORDER BY p.updated_at DESC LIMIT 5`,
  );
  return {
    motorcycles: count(`SELECT COUNT(*) AS c FROM motorcycles`),
    parts: count(`SELECT COUNT(*) AS c FROM parts`),
    users: count(`SELECT COUNT(*) AS c FROM users`),
    configurations: count(`SELECT COUNT(*) AS c FROM configurations`),
    projects: count(`SELECT COUNT(*) AS c FROM projects`),
    compatibilityRules: count(`SELECT COUNT(*) AS c FROM compatibility_rules`),
    decors: count(`SELECT COUNT(*) AS c FROM decors`),
    recentProjects: recentRows.map(getProjectSummary),
  };
}

app.get('/api/admin/stats', (_req, res) => {
  res.json(getAdminStats());
});

/* ---- Admin: categories ---- */

app.get('/api/admin/categories', (_req, res) => {
  const rows = dbAll<{
    slug: string;
    label: string;
    short_label: string;
    displacement_cc: number;
    sort_order: number;
    description: string;
    active: number;
    usage_count: number;
  }>(
    `SELECT c.*, (SELECT COUNT(*) FROM motorcycles m WHERE m.category_slug = c.slug) AS usage_count
     FROM categories c ORDER BY c.sort_order, c.displacement_cc`,
  );
  res.json({
    items: rows.map((r) => ({
      slug: r.slug,
      label: r.label,
      shortLabel: r.short_label,
      displacementCc: r.displacement_cc,
      sortOrder: r.sort_order,
      description: r.description,
      active: Boolean(r.active),
      usageCount: Number(r.usage_count),
    })),
  });
});

const categorySchema = z.object({
  slug: z.string().trim().max(30).optional().nullable(),
  label: z.string().trim().min(2, 'Bezeichnung angeben (z. B. 400 cm³).').max(40),
  shortLabel: z.string().trim().min(2, 'Kurzname angeben (z. B. 400cc).').max(20),
  displacementCc: z.number().int().min(1, 'Hubraum muss größer als 0 sein.').max(3000),
  sortOrder: z.number().int().min(0).max(9999).optional(),
  description: z.string().trim().max(400).optional(),
  active: z.boolean().optional(),
});

app.post('/api/admin/categories', (req, res) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) {
    sendZodError(res, parsed.error);
    return;
  }
  const d = parsed.data;
  const slug = slugify(d.slug || d.shortLabel || d.label) || `klasse-${d.displacementCc}`;
  if (dbGet(`SELECT slug FROM categories WHERE slug = ?`, slug)) {
    res.status(409).json({ error: 'Eine Klasse mit diesem Slug existiert bereits.', fields: { slug: 'Slug bereits vergeben.' } });
    return;
  }
  dbRun(
    `INSERT INTO categories (slug, label, short_label, displacement_cc, sort_order, description, active) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    slug,
    d.label,
    d.shortLabel,
    d.displacementCc,
    d.sortOrder ?? d.displacementCc,
    d.description ?? '',
    d.active === false ? 0 : 1,
  );
  res.status(201).json({ ok: true, slug });
});

app.put('/api/admin/categories/:slug', (req, res) => {
  const existing = dbGet<{ slug: string }>(`SELECT slug FROM categories WHERE slug = ?`, param(req, 'slug'));
  if (!existing) {
    res.status(404).json({ error: 'Kategorie nicht gefunden.' });
    return;
  }
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) {
    sendZodError(res, parsed.error);
    return;
  }
  const d = parsed.data;
  const newSlug = slugify(d.slug || param(req, 'slug'));
  if (newSlug !== existing.slug && dbGet(`SELECT slug FROM categories WHERE slug = ?`, newSlug)) {
    res.status(409).json({ error: 'Eine Klasse mit diesem Slug existiert bereits.', fields: { slug: 'Slug bereits vergeben.' } });
    return;
  }
  dbRun(
    `UPDATE categories SET slug = ?, label = ?, short_label = ?, displacement_cc = ?, sort_order = ?, description = ?, active = ? WHERE slug = ?`,
    newSlug,
    d.label,
    d.shortLabel,
    d.displacementCc,
    d.sortOrder ?? d.displacementCc,
    d.description ?? '',
    d.active === false ? 0 : 1,
    existing.slug,
  );
  res.json({ ok: true, slug: newSlug });
});

app.delete('/api/admin/categories/:slug', (req, res) => {
  const usage = Number(dbGet<{ c: number }>(`SELECT COUNT(*) AS c FROM motorcycles WHERE category_slug = ?`, param(req, 'slug'))?.c ?? 0);
  if (usage > 0) {
    res.status(409).json({ error: `Die Klasse wird noch von ${usage} Motorrad/Motorrädern verwendet und kann nicht gelöscht werden.` });
    return;
  }
  const result = dbRun(`DELETE FROM categories WHERE slug = ?`, param(req, 'slug'));
  if (result.changes === 0) {
    res.status(404).json({ error: 'Kategorie nicht gefunden.' });
    return;
  }
  res.json({ ok: true });
});

/* ---- Admin: manufacturers ---- */

app.get('/api/admin/manufacturers', (_req, res) => {
  const rows = dbAll<{ id: string; name: string; slug: string; is_test: number; usage_count: number; created_at: string }>(
    `SELECT mf.*, (SELECT COUNT(*) FROM motorcycles m WHERE m.manufacturer_id = mf.id) AS usage_count
     FROM manufacturers mf ORDER BY mf.name`,
  );
  res.json({
    items: rows.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      isTest: Boolean(r.is_test),
      usageCount: Number(r.usage_count),
      createdAt: r.created_at,
    })),
  });
});

const manufacturerSchema = z.object({
  name: z.string().trim().min(2, 'Herstellername angeben.').max(60),
  isTest: z.boolean().optional(),
});

app.post('/api/admin/manufacturers', (req, res) => {
  const parsed = manufacturerSchema.safeParse(req.body);
  if (!parsed.success) {
    sendZodError(res, parsed.error);
    return;
  }
  const slug = slugify(parsed.data.name);
  if (!slug) {
    res.status(422).json({ error: 'Herstellername enthält keine verwendbaren Zeichen.' });
    return;
  }
  if (dbGet(`SELECT id FROM manufacturers WHERE slug = ? OR lower(name) = lower(?)`, slug, parsed.data.name)) {
    res.status(409).json({ error: 'Dieser Hersteller existiert bereits.' });
    return;
  }
  const id = `mfr_${randomUUID()}`;
  dbRun(`INSERT INTO manufacturers (id, name, slug, is_test, created_at) VALUES (?, ?, ?, ?, ?)`, id, parsed.data.name, slug, parsed.data.isTest ? 1 : 0, nowIso());
  res.status(201).json({ ok: true, id });
});

app.put('/api/admin/manufacturers/:id', (req, res) => {
  const existing = dbGet<{ id: string }>(`SELECT id FROM manufacturers WHERE id = ?`, param(req, 'id'));
  if (!existing) {
    res.status(404).json({ error: 'Hersteller nicht gefunden.' });
    return;
  }
  const parsed = manufacturerSchema.safeParse(req.body);
  if (!parsed.success) {
    sendZodError(res, parsed.error);
    return;
  }
  const slug = slugify(parsed.data.name);
  if (dbGet(`SELECT id FROM manufacturers WHERE (slug = ? OR lower(name) = lower(?)) AND id <> ?`, slug, parsed.data.name, param(req, 'id'))) {
    res.status(409).json({ error: 'Ein anderer Hersteller mit diesem Namen existiert bereits.' });
    return;
  }
  dbRun(`UPDATE manufacturers SET name = ?, slug = ?, is_test = ? WHERE id = ?`, parsed.data.name, slug, parsed.data.isTest ? 1 : 0, param(req, 'id'));
  res.json({ ok: true });
});

app.delete('/api/admin/manufacturers/:id', (req, res) => {
  const usage = Number(dbGet<{ c: number }>(`SELECT COUNT(*) AS c FROM motorcycles WHERE manufacturer_id = ?`, param(req, 'id'))?.c ?? 0);
  if (usage > 0) {
    res.status(409).json({ error: `Der Hersteller wird noch von ${usage} Motorrad/Motorrädern verwendet und kann nicht gelöscht werden.` });
    return;
  }
  const result = dbRun(`DELETE FROM manufacturers WHERE id = ?`, param(req, 'id'));
  if (result.changes === 0) {
    res.status(404).json({ error: 'Hersteller nicht gefunden.' });
    return;
  }
  res.json({ ok: true });
});

/* ---- Admin: motorcycles ---- */

app.get('/api/admin/motorcycles', (_req, res) => {
  const rows = dbAll<MotorcycleRow>(`${MOTORCYCLE_SELECT} ORDER BY m.status, m.name`).map(mapMotorcycleRow);
  res.json({ items: rows });
});

const specSchema = z.object({
  powerKw: z.number().min(0).max(100000).nullable().optional(),
  torqueNm: z.number().min(0).max(100000).nullable().optional(),
  weightKg: z.number().min(0).max(100000).nullable().optional(),
  topSpeedKmh: z.number().min(0).max(100000).nullable().optional(),
});

const adminMotorcycleSchema = z.object({
  name: z.string().trim().min(2, 'Name angeben.').max(120),
  slug: z.string().trim().max(100).nullable().optional(),
  manufacturerId: z.string().min(1, 'Hersteller auswählen.'),
  model: z.string().trim().min(1, 'Modell angeben.').max(80),
  categorySlug: z.string().nullable().optional(),
  yearFrom: z.number().int().min(1900, 'Baujahr ab 1900.').max(2100).nullable().optional(),
  yearTo: z.number().int().min(1900, 'Baujahr ab 1900.').max(2100).nullable().optional(),
  bikeType: z.string().trim().min(1, 'Fahrzeugtyp angeben.').max(40),
  description: z.string().trim().max(2000).nullable().optional(),
  imageUrl: imageUrlSchema,
  specs: specSchema.optional(),
  specSource: z.string().trim().max(200).nullable().optional(),
  specQuality: enumOf<SpecQuality>(['unknown', 'manufacturer', 'measured', 'estimated']).optional(),
  status: enumOf<'published' | 'draft'>(['published', 'draft']).optional(),
  featured: z.boolean().optional(),
  isDemo: z.boolean().optional(),
  dataStatus: enumOf<'demo' | 'unverified' | 'verified'>(['demo', 'unverified', 'verified']).optional(),
  dataSource: z.string().trim().max(200).optional(),
  model3dKey: z.string().trim().min(1).max(80).optional(),
  configuratorNote: z.string().trim().max(600).nullable().optional(),
});

function validateMotorcycleReferences(data: z.infer<typeof adminMotorcycleSchema>): Record<string, string> {
  const fields: Record<string, string> = {};
  if (!dbGet(`SELECT id FROM manufacturers WHERE id = ?`, data.manufacturerId)) fields.manufacturerId = 'Hersteller existiert nicht.';
  if (data.categorySlug && !dbGet(`SELECT slug FROM categories WHERE slug = ?`, data.categorySlug)) fields.categorySlug = 'Kategorie existiert nicht.';
  if (data.yearFrom && data.yearTo && data.yearTo < data.yearFrom) fields.yearTo = 'Baujahr bis muss größer oder gleich Baujahr von sein.';
  if (data.model3dKey && !dbGet(`SELECT key FROM assets3d WHERE key = ?`, data.model3dKey)) fields.model3dKey = '3D-Asset existiert nicht.';
  const specs = data.specs ?? {};
  const hasSpec = [specs.powerKw, specs.torqueNm, specs.weightKg, specs.topSpeedKmh].some((v) => v !== null && v !== undefined);
  if (hasSpec && !(data.specSource ?? '').trim()) fields.specSource = 'Für technische Werte ist eine Quelle erforderlich.';
  if (hasSpec && (!data.specQuality || data.specQuality === 'unknown')) fields.specQuality = 'Datenqualität für technische Werte angeben.';
  return fields;
}

function getAdminMotorcycle(id: string) {
  const row = dbGet<MotorcycleRow>(`${MOTORCYCLE_SELECT} WHERE m.id = ?`, id);
  return row ? mapMotorcycleRow(row) : null;
}

app.post('/api/admin/motorcycles', (req, res) => {
  const parsed = adminMotorcycleSchema.safeParse(req.body);
  if (!parsed.success) {
    sendZodError(res, parsed.error);
    return;
  }
  const d = parsed.data;
  const fields = validateMotorcycleReferences(d);
  const slug = slugify(d.slug || d.name) || `motorrad-${Date.now()}`;
  if (dbGet(`SELECT id FROM motorcycles WHERE slug = ?`, slug)) fields.slug = 'Slug bereits vergeben.';
  if (Object.keys(fields).length > 0) {
    res.status(422).json({ error: 'Bitte prüfe die markierten Eingaben.', fields });
    return;
  }
  const id = `mc_${randomUUID()}`;
  const now = nowIso();
  const specs = d.specs ?? {};
  dbRun(
    `INSERT INTO motorcycles (id, slug, name, manufacturer_id, model, category_slug, year_from, year_to, bike_type, description, image_url,
       power_kw, torque_nm, weight_kg, top_speed_kmh, spec_source, spec_quality, status, featured, is_demo, data_status, data_source,
       model3d_key, configurator_note, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    slug,
    d.name,
    d.manufacturerId,
    d.model,
    d.categorySlug || null,
    d.yearFrom ?? null,
    d.yearTo ?? null,
    d.bikeType,
    d.description ?? null,
    d.imageUrl || null,
    specs.powerKw ?? null,
    specs.torqueNm ?? null,
    specs.weightKg ?? null,
    specs.topSpeedKmh ?? null,
    d.specSource || null,
    d.specQuality ?? 'unknown',
    d.status ?? 'published',
    d.featured ? 1 : 0,
    d.isDemo ? 1 : 0,
    d.dataStatus ?? 'unverified',
    d.dataSource ?? 'Admin-Eingabe (nicht verifiziert)',
    d.model3dKey ?? 'test_carrier',
    d.configuratorNote ?? null,
    now,
    now,
  );
  res.status(201).json({ motorcycle: getAdminMotorcycle(id) });
});

app.put('/api/admin/motorcycles/:id', (req, res) => {
  const existing = getAdminMotorcycle(param(req, 'id'));
  if (!existing) {
    res.status(404).json({ error: 'Motorrad nicht gefunden.' });
    return;
  }
  const parsed = adminMotorcycleSchema.safeParse(req.body);
  if (!parsed.success) {
    sendZodError(res, parsed.error);
    return;
  }
  const d = parsed.data;
  const fields = validateMotorcycleReferences(d);
  const slug = slugify(d.slug || d.name) || existing.slug;
  if (dbGet(`SELECT id FROM motorcycles WHERE slug = ? AND id <> ?`, slug, existing.id)) fields.slug = 'Slug bereits vergeben.';
  if (Object.keys(fields).length > 0) {
    res.status(422).json({ error: 'Bitte prüfe die markierten Eingaben.', fields });
    return;
  }
  const specs = d.specs ?? {};
  dbRun(
    `UPDATE motorcycles SET slug = ?, name = ?, manufacturer_id = ?, model = ?, category_slug = ?, year_from = ?, year_to = ?, bike_type = ?,
       description = ?, image_url = ?, power_kw = ?, torque_nm = ?, weight_kg = ?, top_speed_kmh = ?, spec_source = ?, spec_quality = ?,
       status = ?, featured = ?, is_demo = ?, data_status = ?, data_source = ?, model3d_key = ?, configurator_note = ?, updated_at = ?
     WHERE id = ?`,
    slug,
    d.name,
    d.manufacturerId,
    d.model,
    d.categorySlug || null,
    d.yearFrom ?? null,
    d.yearTo ?? null,
    d.bikeType,
    d.description ?? null,
    d.imageUrl || null,
    specs.powerKw ?? null,
    specs.torqueNm ?? null,
    specs.weightKg ?? null,
    specs.topSpeedKmh ?? null,
    d.specSource || null,
    d.specQuality ?? 'unknown',
    d.status ?? 'published',
    d.featured ? 1 : 0,
    d.isDemo ? 1 : 0,
    d.dataStatus ?? 'unverified',
    d.dataSource ?? 'Admin-Eingabe (nicht verifiziert)',
    d.model3dKey ?? 'test_carrier',
    d.configuratorNote ?? null,
    nowIso(),
    existing.id,
  );
  res.json({ motorcycle: getAdminMotorcycle(existing.id) });
});

app.delete('/api/admin/motorcycles/:id', (req, res) => {
  const existing = getAdminMotorcycle(param(req, 'id'));
  if (!existing) {
    res.status(404).json({ error: 'Motorrad nicht gefunden.' });
    return;
  }
  const cfgCount = Number(dbGet<{ c: number }>(`SELECT COUNT(*) AS c FROM configurations WHERE motorcycle_id = ?`, existing.id)?.c ?? 0);
  if (cfgCount > 0) {
    res.status(409).json({ error: `Das Motorrad wird in ${cfgCount} gespeicherten Konfiguration(en) verwendet und kann nicht gelöscht werden.` });
    return;
  }
  dbRun(`DELETE FROM motorcycles WHERE id = ?`, existing.id);
  res.json({ ok: true });
});

/* ---- Admin: parts ---- */

app.get('/api/admin/parts', (_req, res) => {
  res.json({ items: listAllParts() });
});

const adminPartSchema = z.object({
  name: z.string().trim().min(2, 'Name angeben.').max(120),
  manufacturer: z.string().trim().min(2, 'Teilehersteller angeben.').max(80),
  slot: enumOf<PartSlot>(PART_SLOT_KEYS),
  description: z.string().trim().max(1200).optional(),
  technicalNotes: z.string().trim().max(800).nullable().optional(),
  priceCents: z.number().int().min(0, 'Preis darf nicht negativ sein.').max(100000000).nullable().optional(),
  currency: z.string().trim().min(3).max(3).optional(),
  imageUrl: imageUrlSchema,
  visualKey: z.string().trim().min(1, '3D-Darstellung auswählen.').max(80),
  isOriginal: z.boolean().optional(),
  dataSource: z.string().trim().max(200).optional(),
  verificationStatus: enumOf<'demo' | 'unverified' | 'verified'>(['demo', 'unverified', 'verified']).optional(),
  active: z.boolean().optional(),
});

function validatePartData(d: z.infer<typeof adminPartSchema>): Record<string, string> {
  const fields: Record<string, string> = {};
  const allowed = KNOWN_VISUAL_KEYS[d.slot] ?? [];
  if (!allowed.includes(d.visualKey)) fields.visualKey = 'Diese 3D-Darstellung ist für die gewählte Kategorie nicht verfügbar.';
  if (d.verificationStatus === 'verified' && !(d.dataSource ?? '').trim()) fields.dataSource = 'Für verifizierte Daten ist eine Quelle erforderlich.';
  return fields;
}

function getAdminPart(id: string) {
  const row = dbGet<PartRow>(`SELECT * FROM parts WHERE id = ?`, id);
  return row ? mapPartRow(row) : null;
}

/**
 * Originalteile sind global je Bauteilplatz definiert. Damit ein neues Original den
 * Konfigurator nicht lahmlegt, muss es für jedes Motorrad mit Kompatibilitätsdaten
 * einbaubar sein, bevor es zum Original erklärt wird.
 */
function getMotorcyclesWithRules(): Array<{ id: string; name: string }> {
  return dbAll<{ id: string; name: string }>(
    `SELECT DISTINCT m.id, m.name FROM motorcycles m JOIN compatibility_rules cr ON cr.motorcycle_id = m.id ORDER BY m.name`,
  );
}

function getMotorcyclesMissingInstallableRule(partId: string | null): Array<{ id: string; name: string }> {
  const motorcycles = getMotorcyclesWithRules();
  if (motorcycles.length === 0) return [];
  if (!partId) return motorcycles;
  const covered = new Set(
    dbAll<{ motorcycle_id: string }>(
      `SELECT DISTINCT motorcycle_id FROM compatibility_rules WHERE part_id = ? AND status IN ('compatible', 'demo')`,
      partId,
    ).map((r) => r.motorcycle_id),
  );
  return motorcycles.filter((m) => !covered.has(m.id));
}

function getActiveOriginalPart(partId: string): { id: string; name: string } | null {
  const part = dbGet<{ id: string; name: string; is_original: number; active: number }>(
    `SELECT id, name, is_original, active FROM parts WHERE id = ?`,
    partId,
  );
  return part && part.is_original && part.active ? { id: part.id, name: part.name } : null;
}

function originalRequirementMessage(names: string[]): string {
  return `Originalteil kann noch nicht gesetzt werden: Pflege zuerst für jedes Motorrad mit Kompatibilitätsdaten eine einbaubare Regel (Status „Kompatibel“ oder „Demo“) – betroffen: ${names.join(', ')}. Lege das Teil zunächst als Alternativteil an und setze es danach auf „Original“.`;
}

app.post('/api/admin/parts', (req, res) => {
  const parsed = adminPartSchema.safeParse(req.body);
  if (!parsed.success) {
    sendZodError(res, parsed.error);
    return;
  }
  const d = parsed.data;
  const fields = validatePartData(d);
  if (d.isOriginal) {
    const missing = getMotorcyclesMissingInstallableRule(null);
    if (missing.length > 0) fields.isOriginal = originalRequirementMessage(missing.map((m) => m.name));
  }
  if (Object.keys(fields).length > 0) {
    res.status(422).json({ error: 'Bitte prüfe die markierten Eingaben.', fields });
    return;
  }
  const id = `part_${randomUUID()}`;
  const now = nowIso();
  withTransaction(() => {
    if (d.isOriginal) dbRun(`UPDATE parts SET is_original = 0 WHERE slot = ?`, d.slot);
    dbRun(
      `INSERT INTO parts (id, name, manufacturer, slot, description, technical_notes, price_cents, currency, image_url, visual_key,
         is_original, data_source, verification_status, active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      d.name,
      d.manufacturer,
      d.slot,
      d.description ?? '',
      d.technicalNotes ?? null,
      d.priceCents ?? null,
      d.currency ?? 'EUR',
      d.imageUrl || null,
      d.visualKey,
      d.isOriginal ? 1 : 0,
      d.dataSource ?? 'Admin-Eingabe (nicht verifiziert)',
      d.verificationStatus ?? 'unverified',
      d.active === false ? 0 : 1,
      now,
      now,
    );
  });
  res.status(201).json({ part: getAdminPart(id) });
});

app.put('/api/admin/parts/:id', (req, res) => {
  const existing = getAdminPart(param(req, 'id'));
  if (!existing) {
    res.status(404).json({ error: 'Teil nicht gefunden.' });
    return;
  }
  const parsed = adminPartSchema.safeParse(req.body);
  if (!parsed.success) {
    sendZodError(res, parsed.error);
    return;
  }
  const d = parsed.data;
  const fields = validatePartData(d);
  if (existing.isOriginal) {
    if (!d.isOriginal) {
      fields.isOriginal = 'Ein Originalteil kann nicht zurückgestuft werden. Lege stattdessen ein neues Originalteil an.';
    }
    if (d.slot !== existing.slot) {
      fields.slot = 'Der Bauteilplatz eines Originalteils kann nicht geändert werden. Lege stattdessen ein neues Originalteil an.';
    }
    if (d.active === false) {
      fields.active = 'Originalteile können nicht deaktiviert werden. Lege stattdessen ein neues Originalteil an.';
    }
  } else if (d.isOriginal) {
    const missing = getMotorcyclesMissingInstallableRule(existing.id);
    if (missing.length > 0) fields.isOriginal = originalRequirementMessage(missing.map((m) => m.name));
  }
  if (Object.keys(fields).length > 0) {
    res.status(422).json({ error: 'Bitte prüfe die markierten Eingaben.', fields });
    return;
  }
  withTransaction(() => {
    if (d.isOriginal) dbRun(`UPDATE parts SET is_original = 0 WHERE slot = ? AND id <> ?`, d.slot, existing.id);
    dbRun(
      `UPDATE parts SET name = ?, manufacturer = ?, slot = ?, description = ?, technical_notes = ?, price_cents = ?, currency = ?, image_url = ?,
         visual_key = ?, is_original = ?, data_source = ?, verification_status = ?, active = ?, updated_at = ? WHERE id = ?`,
      d.name,
      d.manufacturer,
      d.slot,
      d.description ?? '',
      d.technicalNotes ?? null,
      d.priceCents ?? null,
      d.currency ?? 'EUR',
      d.imageUrl || null,
      d.visualKey,
      d.isOriginal ? 1 : 0,
      d.dataSource ?? 'Admin-Eingabe (nicht verifiziert)',
      d.verificationStatus ?? 'unverified',
      d.active === false ? 0 : 1,
      nowIso(),
      existing.id,
    );
  });
  res.json({ part: getAdminPart(existing.id) });
});

app.delete('/api/admin/parts/:id', (req, res) => {
  const existing = getAdminPart(param(req, 'id'));
  if (!existing) {
    res.status(404).json({ error: 'Teil nicht gefunden.' });
    return;
  }
  if (existing.isOriginal) {
    res.status(409).json({ error: 'Originalteile können nicht gelöscht werden. Deaktiviere das Teil stattdessen.' });
    return;
  }
  const used = Number(dbGet<{ c: number }>(`SELECT COUNT(*) AS c FROM configurations WHERE parts_json LIKE ?`, `%"${existing.id}"%`)?.c ?? 0);
  if (used > 0) {
    res.status(409).json({ error: `Das Teil wird in ${used} gespeicherten Konfiguration(en) verwendet. Deaktiviere es stattdessen, um gespeicherte Konfigurationen intakt zu halten.` });
    return;
  }
  dbRun(`DELETE FROM parts WHERE id = ?`, existing.id);
  res.json({ ok: true });
});

/* ---- Admin: compatibility ---- */

app.get('/api/admin/compat', (_req, res) => {
  const rows = dbAll<CompatibilityRuleRow & { motorcycle_name: string; part_name: string; part_slot: PartSlot }>(
    `SELECT cr.*, m.name AS motorcycle_name, p.name AS part_name, p.slot AS part_slot
     FROM compatibility_rules cr JOIN motorcycles m ON m.id = cr.motorcycle_id JOIN parts p ON p.id = cr.part_id
     ORDER BY m.name, p.slot, p.name`,
  );
  res.json({
    items: rows.map((r) => ({
      id: r.id,
      motorcycleId: r.motorcycle_id,
      motorcycleName: r.motorcycle_name,
      partId: r.part_id,
      partName: r.part_name,
      partSlot: r.part_slot,
      status: r.status,
      note: r.note,
      source: r.source,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    })),
  });
});

const compatSchema = z.object({
  motorcycleId: z.string().min(1, 'Motorrad auswählen.'),
  partId: z.string().min(1, 'Teil auswählen.'),
  status: enumOf<CompatibilityStatus>(['compatible', 'demo', 'incompatible', 'unknown']),
  note: z.string().trim().max(600).nullable().optional(),
  source: z.string().trim().max(240).nullable().optional(),
});

function validateCompat(d: z.infer<typeof compatSchema>): string | null {
  if (!dbGet(`SELECT id FROM motorcycles WHERE id = ?`, d.motorcycleId)) return 'Motorrad existiert nicht.';
  if (!dbGet(`SELECT id FROM parts WHERE id = ?`, d.partId)) return 'Teil existiert nicht.';
  if (d.status === 'compatible' && !(d.source ?? '').trim()) return 'Für bestätigte Kompatibilität ist eine belastbare Quelle erforderlich.';
  return null;
}

function getCompatJoined(id: string) {
  const r = dbGet<CompatibilityRuleRow & { motorcycle_name: string; part_name: string; part_slot: PartSlot }>(
    `SELECT cr.*, m.name AS motorcycle_name, p.name AS part_name, p.slot AS part_slot
     FROM compatibility_rules cr JOIN motorcycles m ON m.id = cr.motorcycle_id JOIN parts p ON p.id = cr.part_id WHERE cr.id = ?`,
    id,
  );
  if (!r) return null;
  return {
    id: r.id,
    motorcycleId: r.motorcycle_id,
    motorcycleName: r.motorcycle_name,
    partId: r.part_id,
    partName: r.part_name,
    partSlot: r.part_slot,
    status: r.status,
    note: r.note,
    source: r.source,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

app.post('/api/admin/compat', (req, res) => {
  const parsed = compatSchema.safeParse(req.body);
  if (!parsed.success) {
    sendZodError(res, parsed.error);
    return;
  }
  const d = parsed.data;
  const problem = validateCompat(d);
  if (problem) {
    res.status(422).json({ error: problem });
    return;
  }
  const existing = dbGet<CompatibilityRuleRow>(
    `SELECT * FROM compatibility_rules WHERE motorcycle_id = ? AND part_id = ?`,
    d.motorcycleId,
    d.partId,
  );
  const originalPart = getActiveOriginalPart(d.partId);
  if (existing && originalPart && d.status !== 'compatible' && d.status !== 'demo') {
    res.status(422).json({
      error: `„${originalPart.name}“ ist Originalteil und muss für sein Motorrad einbaubar bleiben. Lege zuerst ein neues Originalteil an, bevor du diese Regel änderst.`,
      fields: { status: 'Originalteile müssen einbaubar bleiben.' },
    });
    return;
  }
  const now = nowIso();
  let id: string;
  if (existing) {
    id = existing.id;
    dbRun(
      `UPDATE compatibility_rules SET status = ?, note = ?, source = ?, updated_at = ? WHERE id = ?`,
      d.status,
      d.note ?? null,
      d.source ?? null,
      now,
      id,
    );
  } else {
    id = `compat_${randomUUID()}`;
    dbRun(
      `INSERT INTO compatibility_rules (id, motorcycle_id, part_id, status, note, source, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      d.motorcycleId,
      d.partId,
      d.status,
      d.note ?? null,
      d.source ?? null,
      now,
      now,
    );
  }
  res.status(existing ? 200 : 201).json({ rule: getCompatJoined(id) });
});

app.put('/api/admin/compat/:id', (req, res) => {
  const existing = dbGet<CompatibilityRuleRow>(`SELECT * FROM compatibility_rules WHERE id = ?`, param(req, 'id'));
  if (!existing) {
    res.status(404).json({ error: 'Kompatibilitätsregel nicht gefunden.' });
    return;
  }
  const parsed = compatSchema.safeParse(req.body);
  if (!parsed.success) {
    sendZodError(res, parsed.error);
    return;
  }
  const d = parsed.data;
  const problem = validateCompat(d);
  if (problem) {
    res.status(422).json({ error: problem });
    return;
  }
  const existingOriginal = getActiveOriginalPart(existing.part_id);
  if (existingOriginal && (d.motorcycleId !== existing.motorcycle_id || d.partId !== existing.part_id)) {
    res.status(422).json({
      error: `Die Regel für das Originalteil „${existingOriginal.name}“ kann nicht auf ein anderes Teil oder Motorrad verschoben werden. Lege zuerst ein neues Originalteil an.`,
    });
    return;
  }
  const targetOriginal = getActiveOriginalPart(d.partId);
  if (targetOriginal && d.status !== 'compatible' && d.status !== 'demo') {
    res.status(422).json({
      error: `„${targetOriginal.name}“ ist Originalteil und muss für sein Motorrad einbaubar bleiben. Lege zuerst ein neues Originalteil an, bevor du diese Regel änderst.`,
      fields: { status: 'Originalteile müssen einbaubar bleiben.' },
    });
    return;
  }
  if (d.motorcycleId !== existing.motorcycle_id || d.partId !== existing.part_id) {
    const duplicate = dbGet(`SELECT id FROM compatibility_rules WHERE motorcycle_id = ? AND part_id = ? AND id <> ?`, d.motorcycleId, d.partId, existing.id);
    if (duplicate) {
      res.status(409).json({ error: 'Für diese Kombination existiert bereits eine Regel.' });
      return;
    }
  }
  dbRun(
    `UPDATE compatibility_rules SET motorcycle_id = ?, part_id = ?, status = ?, note = ?, source = ?, updated_at = ? WHERE id = ?`,
    d.motorcycleId,
    d.partId,
    d.status,
    d.note ?? null,
    d.source ?? null,
    nowIso(),
    existing.id,
  );
  res.json({ rule: getCompatJoined(existing.id) });
});

app.delete('/api/admin/compat/:id', (req, res) => {
  const existing = dbGet<CompatibilityRuleRow>(`SELECT * FROM compatibility_rules WHERE id = ?`, param(req, 'id'));
  if (!existing) {
    res.status(404).json({ error: 'Kompatibilitätsregel nicht gefunden.' });
    return;
  }
  const originalPart = getActiveOriginalPart(existing.part_id);
  if (originalPart) {
    res.status(409).json({
      error: `„${originalPart.name}“ ist Originalteil. Seine Kompatibilitätsregel kann nicht gelöscht werden. Lege zuerst ein neues Originalteil an.`,
    });
    return;
  }
  const result = dbRun(`DELETE FROM compatibility_rules WHERE id = ?`, existing.id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Kompatibilitätsregel nicht gefunden.' });
    return;
  }
  res.json({ ok: true });
});

/* ---- Admin: decors ---- */

app.get('/api/admin/decors', (_req, res) => {
  const rows = dbAll<DecorRow & { motorcycle_name: string }>(
    `SELECT d.*, m.name AS motorcycle_name FROM decors d JOIN motorcycles m ON m.id = d.motorcycle_id ORDER BY m.name, d.name`,
  );
  res.json({ items: rows });
});

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Hex-Farbe im Format #RRGGBB angeben.');
const decorSchema = z.object({
  motorcycleId: z.string().min(1, 'Motorrad auswählen.'),
  name: z.string().trim().min(2, 'Dekorname angeben.').max(80),
  description: z.string().trim().max(400).optional(),
  primaryColor: hexColor,
  secondaryColor: hexColor,
  accentColor: hexColor,
  pattern: enumOf<'solid' | 'diagonal' | 'split' | 'stripes'>(['solid', 'diagonal', 'split', 'stripes']),
  status: enumOf<'demo' | 'unverified' | 'verified'>(['demo', 'unverified', 'verified']).optional(),
  dataSource: z.string().trim().max(200).optional(),
});

app.post('/api/admin/decors', (req, res) => {
  const parsed = decorSchema.safeParse(req.body);
  if (!parsed.success) {
    sendZodError(res, parsed.error);
    return;
  }
  const d = parsed.data;
  if (!dbGet(`SELECT id FROM motorcycles WHERE id = ?`, d.motorcycleId)) {
    res.status(422).json({ error: 'Motorrad existiert nicht.', fields: { motorcycleId: 'Motorrad existiert nicht.' } });
    return;
  }
  const id = `decor_${randomUUID()}`;
  const now = nowIso();
  dbRun(
    `INSERT INTO decors (id, motorcycle_id, name, description, primary_color, secondary_color, accent_color, pattern, status, data_source, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    d.motorcycleId,
    d.name,
    d.description ?? '',
    d.primaryColor,
    d.secondaryColor,
    d.accentColor,
    d.pattern,
    d.status ?? 'unverified',
    d.dataSource ?? 'Admin-Eingabe',
    now,
    now,
  );
  res.status(201).json({ ok: true, id });
});

app.put('/api/admin/decors/:id', (req, res) => {
  const existing = dbGet<{ id: string }>(`SELECT id FROM decors WHERE id = ?`, param(req, 'id'));
  if (!existing) {
    res.status(404).json({ error: 'Dekor nicht gefunden.' });
    return;
  }
  const parsed = decorSchema.safeParse(req.body);
  if (!parsed.success) {
    sendZodError(res, parsed.error);
    return;
  }
  const d = parsed.data;
  if (!dbGet(`SELECT id FROM motorcycles WHERE id = ?`, d.motorcycleId)) {
    res.status(422).json({ error: 'Motorrad existiert nicht.', fields: { motorcycleId: 'Motorrad existiert nicht.' } });
    return;
  }
  dbRun(
    `UPDATE decors SET motorcycle_id = ?, name = ?, description = ?, primary_color = ?, secondary_color = ?, accent_color = ?, pattern = ?, status = ?, data_source = ?, updated_at = ? WHERE id = ?`,
    d.motorcycleId,
    d.name,
    d.description ?? '',
    d.primaryColor,
    d.secondaryColor,
    d.accentColor,
    d.pattern,
    d.status ?? 'unverified',
    d.dataSource ?? 'Admin-Eingabe',
    nowIso(),
    existing.id,
  );
  res.json({ ok: true });
});

app.delete('/api/admin/decors/:id', (req, res) => {
  const result = dbRun(`DELETE FROM decors WHERE id = ?`, param(req, 'id'));
  if (result.changes === 0) {
    res.status(404).json({ error: 'Dekor nicht gefunden.' });
    return;
  }
  res.json({ ok: true });
});

/* ---- Admin: project review ---- */

app.get('/api/admin/projects', (_req, res) => {
  const rows = dbAll<ProjectRow>(
    `SELECT p.*, u.name AS owner_name, u.email AS owner_email, (SELECT COUNT(*) FROM project_images i WHERE i.project_id = p.id) AS image_count
     FROM projects p JOIN users u ON u.id = p.user_id ORDER BY p.updated_at DESC`,
  );
  res.json({ items: rows.map(getProjectSummary) });
});

app.get('/api/admin/projects/:id', (req, res) => {
  const project = getProjectById(param(req, 'id'), true);
  if (!project) {
    res.status(404).json({ error: 'Projekt nicht gefunden.' });
    return;
  }
  res.json({ project });
});

const reviewSchema = z.object({
  reviewStatus: enumOf<ReviewStatus>(REVIEW_STATUSES),
  reviewNote: z.string().trim().max(1000, 'Prüfnotiz darf maximal 1000 Zeichen haben.').nullable().optional(),
});

app.patch('/api/admin/projects/:id/review', (req, res) => {
  const row = dbGet<{ id: string }>(`SELECT id FROM projects WHERE id = ?`, param(req, 'id'));
  if (!row) {
    res.status(404).json({ error: 'Projekt nicht gefunden.' });
    return;
  }
  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) {
    sendZodError(res, parsed.error);
    return;
  }
  if (parsed.data.reviewStatus === 'rejected' && !(parsed.data.reviewNote ?? '').trim()) {
    res.status(422).json({ error: 'Für eine Ablehnung ist eine kurze Begründung erforderlich.', fields: { reviewNote: 'Begründung angeben.' } });
    return;
  }
  dbRun(
    `UPDATE projects SET review_status = ?, review_note = ?, updated_at = ? WHERE id = ?`,
    parsed.data.reviewStatus,
    parsed.data.reviewNote ?? null,
    nowIso(),
    row.id,
  );
  res.json({ project: getProjectById(row.id, true)! });
});

app.get('/api/admin/assets', (_req, res) => {
  res.json({ items: dbAll(`SELECT * FROM assets3d ORDER BY name`), note: 'Katalogweite GLB-Assets sind noch nicht angebunden. Der modulare 3D-Testträger ist aktiv; eigene GLB-Dateien können Projekten zugeordnet werden.' });
});

app.delete('/api/admin/projects/:id', (req, res) => {
  const row = dbGet<ProjectRow>(`SELECT * FROM projects WHERE id = ?`, param(req, 'id'));
  if (!row) {
    res.status(404).json({ error: 'Projekt nicht gefunden.' });
    return;
  }
  const images = dbAll<{ stored_name: string }>(`SELECT stored_name FROM project_images WHERE project_id = ?`, row.id);
  dbRun(`DELETE FROM projects WHERE id = ?`, row.id);
  for (const img of images) removeFileQuietly(path.join(PROJECT_UPLOAD_DIR, img.stored_name));
  if (row.model_stored_name) removeFileQuietly(path.join(MODEL_UPLOAD_DIR, row.model_stored_name));
  res.json({ ok: true });
});

/* --------------------------- Fallbacks ---------------------------- */

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API-Endpunkt nicht gefunden.' });
});

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (error && typeof error === 'object' && 'type' in error && (error as { type?: string }).type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Die Anfrage enthält ungültige Daten.' });
    return;
  }
  console.error('[server] Unbehandelter Fehler:', error);
  if (!res.headersSent) res.status(500).json({ error: 'Interner Serverfehler. Bitte versuche es erneut.' });
});

/* --------------------------- Bootstrap ---------------------------- */

const PORT = Number(process.env.PORT ?? 3000);

async function start(): Promise<void> {
  if (IS_PROD) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(
      express.static(distDir, {
        index: false,
        setHeaders: (res, filePath) => {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      }),
    );
    app.use((req, res, next) => {
      if (req.method === 'GET' && !req.path.startsWith('/api') && req.accepts('html')) {
        const indexPath = path.join(distDir, 'index.html');
        if (fs.existsSync(indexPath)) {
          res.setHeader('Cache-Control', 'no-cache');
          res.sendFile(indexPath);
          return;
        }
      }
      next();
    });
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`JO-FE Motorradwerk läuft auf http://localhost:${PORT} (${IS_PROD ? 'production' : 'development'})`);
  });
}

start().catch((error) => {
  console.error('Serverstart fehlgeschlagen:', error);
  process.exit(1);
});

export { app };
