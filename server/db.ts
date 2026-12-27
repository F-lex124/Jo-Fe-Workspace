import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';

export const DATA_DIR = process.env.JOFE_DATA_DIR
  ? path.resolve(process.env.JOFE_DATA_DIR)
  : path.resolve(process.cwd(), 'data');
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
export const PROJECT_UPLOAD_DIR = path.join(UPLOAD_DIR, 'projects');
export const MODEL_UPLOAD_DIR = path.join(UPLOAD_DIR, 'models');

for (const dir of [DATA_DIR, UPLOAD_DIR, PROJECT_UPLOAD_DIR, MODEL_UPLOAD_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

export const DB_PATH = process.env.JOFE_DB_PATH
  ? path.resolve(process.env.JOFE_DB_PATH)
  : path.join(DATA_DIR, 'app.db');

export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA foreign_keys = ON;
  PRAGMA journal_mode = WAL;
  PRAGMA busy_timeout = 4000;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS password_resets (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL,
    used_at TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS categories (
    slug TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    short_label TEXT NOT NULL,
    displacement_cc INTEGER NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    description TEXT NOT NULL DEFAULT '',
    active INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS manufacturers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    is_test INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS assets3d (
    key TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    kind TEXT NOT NULL DEFAULT 'procedural-test-carrier',
    status TEXT NOT NULL DEFAULT 'demo',
    note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS motorcycles (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    manufacturer_id TEXT NOT NULL REFERENCES manufacturers(id) ON DELETE RESTRICT,
    model TEXT NOT NULL,
    category_slug TEXT REFERENCES categories(slug) ON UPDATE CASCADE ON DELETE SET NULL,
    year_from INTEGER,
    year_to INTEGER,
    bike_type TEXT NOT NULL DEFAULT 'Sonstige',
    description TEXT,
    image_url TEXT,
    power_kw REAL,
    torque_nm REAL,
    weight_kg REAL,
    top_speed_kmh REAL,
    spec_source TEXT,
    spec_quality TEXT NOT NULL DEFAULT 'unknown',
    status TEXT NOT NULL DEFAULT 'published',
    featured INTEGER NOT NULL DEFAULT 0,
    is_demo INTEGER NOT NULL DEFAULT 0,
    data_status TEXT NOT NULL DEFAULT 'unverified',
    data_source TEXT NOT NULL DEFAULT '',
    model3d_key TEXT NOT NULL DEFAULT 'test_carrier',
    configurator_note TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS parts (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    manufacturer TEXT NOT NULL,
    slot TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    technical_notes TEXT,
    price_cents INTEGER,
    currency TEXT NOT NULL DEFAULT 'EUR',
    image_url TEXT,
    visual_key TEXT NOT NULL DEFAULT '',
    is_original INTEGER NOT NULL DEFAULT 0,
    data_source TEXT NOT NULL DEFAULT '',
    verification_status TEXT NOT NULL DEFAULT 'demo',
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS compatibility_rules (
    id TEXT PRIMARY KEY,
    motorcycle_id TEXT NOT NULL REFERENCES motorcycles(id) ON DELETE CASCADE,
    part_id TEXT NOT NULL REFERENCES parts(id) ON DELETE CASCADE,
    status TEXT NOT NULL,
    note TEXT,
    source TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(motorcycle_id, part_id)
  );

  CREATE TABLE IF NOT EXISTS decors (
    id TEXT PRIMARY KEY,
    motorcycle_id TEXT NOT NULL REFERENCES motorcycles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    primary_color TEXT NOT NULL,
    secondary_color TEXT NOT NULL,
    accent_color TEXT NOT NULL,
    pattern TEXT NOT NULL DEFAULT 'solid',
    status TEXT NOT NULL DEFAULT 'demo',
    data_source TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS configurations (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    motorcycle_id TEXT NOT NULL REFERENCES motorcycles(id) ON DELETE RESTRICT,
    name TEXT NOT NULL,
    notes TEXT,
    parts_json TEXT NOT NULL,
    decor_id TEXT REFERENCES decors(id) ON DELETE SET NULL,
    snapshot_json TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    manufacturer TEXT NOT NULL,
    model TEXT NOT NULL,
    year INTEGER,
    displacement_cc INTEGER,
    bike_type TEXT NOT NULL DEFAULT 'Sonstige',
    vin TEXT,
    notes TEXT,
    review_status TEXT NOT NULL DEFAULT 'draft',
    review_note TEXT,
    assigned_asset_key TEXT REFERENCES assets3d(key) ON DELETE SET NULL,
    model_stored_name TEXT,
    model_original_name TEXT,
    model_size INTEGER,
    model_mime TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS project_images (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    perspective TEXT NOT NULL,
    original_name TEXT NOT NULL,
    stored_name TEXT NOT NULL,
    mime TEXT NOT NULL,
    size INTEGER NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_motorcycles_status ON motorcycles(status);
  CREATE INDEX IF NOT EXISTS idx_motorcycles_manufacturer ON motorcycles(manufacturer_id);
  CREATE INDEX IF NOT EXISTS idx_motorcycles_category ON motorcycles(category_slug);
  CREATE INDEX IF NOT EXISTS idx_parts_slot ON parts(slot);
  CREATE INDEX IF NOT EXISTS idx_compat_motorcycle ON compatibility_rules(motorcycle_id);
  CREATE INDEX IF NOT EXISTS idx_decors_motorcycle ON decors(motorcycle_id);
  CREATE INDEX IF NOT EXISTS idx_configurations_user ON configurations(user_id);
  CREATE INDEX IF NOT EXISTS idx_projects_user ON projects(user_id);
  CREATE INDEX IF NOT EXISTS idx_project_images_project ON project_images(project_id);
  CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
`);

export function nowIso(): string {
  return new Date().toISOString();
}

export function dbAll<T = Record<string, unknown>>(sql: string, ...params: Array<string | number | null | Uint8Array>): T[] {
  return db.prepare(sql).all(...params) as unknown as T[];
}

export function dbGet<T = Record<string, unknown>>(sql: string, ...params: Array<string | number | null | Uint8Array>): T | undefined {
  return db.prepare(sql).get(...params) as unknown as T | undefined;
}

export function dbRun(sql: string, ...params: Array<string | number | null | Uint8Array>): { changes: number; lastInsertRowid: number | bigint } {
  const result = db.prepare(sql).run(...params);
  return { changes: Number(result.changes), lastInsertRowid: result.lastInsertRowid };
}

export function withTransaction<T>(fn: () => T): T {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
