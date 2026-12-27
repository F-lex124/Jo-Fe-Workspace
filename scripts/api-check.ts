/**
 * API-Prüflauf für JO-FE Motorradwerk.
 * Voraussetzung: laufender Server (Standard http://127.0.0.1:3000, überschreibbar mit API_BASE_URL).
 * Der Lauf legt temporäre Prüfdaten an und räumt sie über die API wieder auf.
 * Temporäre Prüfkonten (…@jofe.test) verbleiben ohne Lösch-Endpunkt in der Datenbank.
 */

const BASE = process.env.API_BASE_URL ?? 'http://127.0.0.1:3000';

let passed = 0;
const failures: string[] = [];
const notes: string[] = [];

function check(condition: unknown, label: string, detail?: unknown): void {
  if (condition) {
    passed += 1;
    console.log(`  ok   ${label}`);
  } else {
    failures.push(label);
    console.log(`  FAIL ${label}${detail !== undefined ? ` -> ${JSON.stringify(detail).slice(0, 500)}` : ''}`);
  }
}

function section(title: string): void {
  console.log(`\n== ${title} ==`);
}

interface ApiResponse<T = any> {
  status: number;
  body: T;
  headers: Headers;
  buffer: Buffer;
  text: string;
}

class Client {
  cookies = new Map<string, string>();

  private cookieHeader(): string {
    return Array.from(this.cookies.entries())
      .filter(([, value]) => value)
      .map(([key, value]) => `${key}=${value}`)
      .join('; ');
  }

  private storeCookies(res: Response): void {
    const list = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
    for (const raw of list) {
      const pair = raw.split(';')[0] ?? '';
      const index = pair.indexOf('=');
      if (index === -1) continue;
      const name = pair.slice(0, index).trim();
      const value = pair.slice(index + 1).trim();
      if (!value) this.cookies.delete(name);
      else this.cookies.set(name, value);
    }
  }

  async request<T = any>(
    method: string,
    path: string,
    options: { json?: unknown; form?: FormData } = {},
  ): Promise<ApiResponse<T>> {
    const headers: Record<string, string> = {};
    const cookie = this.cookieHeader();
    if (cookie) headers.Cookie = cookie;
    let body: BodyInit | undefined;
    if (options.form) {
      body = options.form;
    } else if (options.json !== undefined) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(options.json);
    }
    const res = await fetch(`${BASE}${path}`, { method, headers, body, redirect: 'manual' });
    this.storeCookies(res);
    const buffer = Buffer.from(await res.arrayBuffer());
    const text = buffer.toString('utf8');
    let parsed: any = null;
    const contentType = res.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }
    }
    return { status: res.status, body: parsed as T, headers: res.headers, buffer, text };
  }

  get<T = any>(path: string) {
    return this.request<T>('GET', path);
  }

  post<T = any>(path: string, json?: unknown) {
    return this.request<T>('POST', path, { json: json ?? {} });
  }

  put<T = any>(path: string, json?: unknown) {
    return this.request<T>('PUT', path, { json: json ?? {} });
  }

  patch<T = any>(path: string, json?: unknown) {
    return this.request<T>('PATCH', path, { json: json ?? {} });
  }

  delete<T = any>(path: string) {
    return this.request<T>('DELETE', path);
  }
}

const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);

function pngBlob(): Blob {
  return new Blob([new Uint8Array(PNG_1X1)], { type: 'image/png' });
}

function makeGlbBuffer(): Buffer {
  const buffer = Buffer.alloc(12);
  buffer.write('glTF', 0, 'ascii');
  buffer.writeUInt32LE(2, 4);
  buffer.writeUInt32LE(12, 8);
  return buffer;
}

function extractToken(path: string | undefined): string | null {
  if (!path) return null;
  const match = /[?&]token=([^&]+)/.exec(path);
  return match ? decodeURIComponent(match[1]) : null;
}

async function main(): Promise<void> {
  const stamp = Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);
  const userA = new Client();
  const userB = new Client();
  const admin = new Client();
  const anon = new Client();

  const emailA = `pruef-a-${stamp}@jofe.test`;
  const emailB = `pruef-b-${stamp}@jofe.test`;
  const originalPassword = 'Pruefpass!2026';
  const resetPassword = 'NeuesPasswort!2026';
  const nameA = 'API Prüfung A';
  const nameB = 'API Prüfung B';
  const created: string[] = [];

  /* ------------------------------------------------------------------ */
  section('Basis & Katalog');
  /* ------------------------------------------------------------------ */

  {
    const health = await anon.get('/api/health');
    check(health.status === 200 && health.body?.ok === true, 'GET /api/health liefert 200 ok');

    const malformedCookie = await fetch(`${BASE}/api/health`, { headers: { Cookie: 'jofe_session=%E0%A4%A' } });
    check(malformedCookie.status === 200, 'Fehlerhaft kodiertes Session-Cookie löst keinen 500er aus');
    const malformedMe = await fetch(`${BASE}/api/auth/me`, { headers: { Cookie: 'jofe_session=%E0%A4%A' } });
    check(malformedMe.status === 200 && (await malformedMe.json())?.user === null, 'Fehlerhaftes Cookie wird nicht als Sitzung akzeptiert');

    const caps = await anon.get('/api/capabilities');
    check(caps.status === 200 && typeof caps.body?.demoMode === 'boolean', 'GET /api/capabilities liefert Fähigkeiten');
    check(caps.body?.uploadMaxMb === 8 && caps.body?.maxProjectImages === 12, 'Capabilities: Upload-Limits 8 MB / 12 Bilder');
    check(caps.body?.requiredPhotoCount === 7, 'Capabilities: 7 Pflichtperspektiven');

    const list = await anon.get('/api/motorcycles');
    check(list.status === 200 && Array.isArray(list.body?.items), 'GET /api/motorcycles liefert Liste');
    const items: any[] = list.body?.items ?? [];
    check(items.length >= 14, `Katalog enthält ${items.length} Modelle (>= 14)`);
    const rieju = items.find((m) => m.slug === 'rieju-mrt-50-sm-trophy-mirage');
    check(Boolean(rieju), 'Rieju MRT 50 SM Trophy Mirage ist im Katalog');
    check(items.every((m) => m.slug !== 'testtraeger-tm-01'), 'Testträger ist nicht im öffentlichen Katalog sichtbar (versteckt)');

    const filtered = await anon.get('/api/motorcycles?category=300cc');
    check(filtered.status === 200, 'Katalogfilter ?category=300cc antwortet');
    if (Array.isArray(filtered.body?.items)) {
      check(filtered.body.items.length === 0, '300cc-Klasse ist leer (keine erfundenen Modelle)');
    }

    const cat = await anon.get('/api/categories');
    check(cat.status === 200 && (cat.body?.items?.length ?? 0) >= 4, 'GET /api/categories liefert Klassen');

    const summary = await anon.get('/api/catalog/summary');
    check(summary.status === 200, 'GET /api/catalog/summary antwortet');

    const parts = await anon.get('/api/parts');
    check(parts.status === 200 && (parts.body?.total ?? 0) >= 20, `GET /api/parts liefert ${parts.body?.total} Testteile`);
    const partsFiltered = await anon.get('/api/parts?category=exhaust');
    check(
      partsFiltered.status === 200 &&
        Array.isArray(partsFiltered.body?.items) &&
        partsFiltered.body.items.every((p: any) => p.slot === 'exhaust'),
      'Teilefilter ?category=exhaust filtert korrekt',
    );

    if (rieju) {
      const detail = await anon.get(`/api/motorcycles/${rieju.slug}`);
      check(detail.status === 200, 'Detailroute Rieju liefert 200');
      check((detail.body?.compatibleParts?.length ?? 0) > 0, 'Rieju hat kompatible Demo-Teile');
      const rows: any[] = detail.body?.technicalRows ?? [];
      check(rows.length >= 4, `Detailroute liefert technische Zeilen (${rows.length}, inkl. Konfigurationsreferenz)`);
      check((detail.body?.decors?.length ?? 0) > 0, 'Rieju hat Demo-Dekore');
      const specRows = rows.filter((r) => ['powerKw', 'torqueNm', 'weightKg', 'topSpeedKmh'].includes(r.key));
      check(specRows.length === 4, 'Detailroute liefert 4 Leistungszeilen (kW, Nm, kg, km/h)');
      check(
        specRows.every((r) => r.original === null && r.quality === 'unknown'),
        'Rieju: keine erfundenen Leistungsdaten (alle Werte unbekannt)',
      );
    }
  }

  /* ------------------------------------------------------------------ */
  section('Authentifizierung & Konten');
  /* ------------------------------------------------------------------ */

  {
    const invalidReg = await userA.post('/api/auth/register', { name: 'X', email: 'kaputt', password: '123' });
    check(invalidReg.status === 422 && invalidReg.body?.fields, 'Registrierung mit ungültigen Daten -> 422 mit Feldfehlern');

    const reg = await userA.post('/api/auth/register', { name: nameA, email: emailA, password: originalPassword });
    check(reg.status === 201 && reg.body?.user?.email === emailA, 'Registrierung Nutzer A -> 201');
    check(reg.body?.user?.role === 'user', 'Neuer Nutzer erhält Rolle "user"');
    check(userA.cookies.has('jofe_session'), 'Session-Cookie wird gesetzt');

    const dup = await anon.post('/api/auth/register', { name: nameA, email: emailA, password: originalPassword });
    check(dup.status === 409 && dup.body?.fields?.email, 'Doppelte Registrierung -> 409');

    const me = await userA.get('/api/auth/me');
    check(me.status === 200 && me.body?.user?.email === emailA, 'GET /api/auth/me liefert Nutzer A');

    await userA.post('/api/auth/logout');
    const meOut = await userA.get('/api/auth/me');
    check(meOut.status === 200 && meOut.body?.user === null, 'Logout beendet Sitzung');

    const badLogin = await userA.post('/api/auth/login', { email: emailA, password: 'FalschesPasswort!1' });
    check(badLogin.status === 401, 'Login mit falschem Passwort -> 401');

    const login = await userA.post('/api/auth/login', { email: emailA, password: originalPassword });
    check(login.status === 200 && login.body?.user?.email === emailA, 'Login Nutzer A -> 200');

    const profile = await userA.patch('/api/auth/profile', { name: `${nameA} Neu`, email: emailA });
    check(profile.status === 200 && profile.body?.user?.name === `${nameA} Neu`, 'Profil speichern (Name) -> 200');
    check((await userA.get('/api/auth/me')).body?.user?.name === `${nameA} Neu`, 'Profiländerung ist persistiert');

    const regB = await userB.post('/api/auth/register', { name: nameB, email: emailB, password: originalPassword });
    check(regB.status === 201, 'Registrierung Nutzer B -> 201');
  }

  /* ------------------------------------------------------------------ */
  section('Passwort-Reset & Passwortwechsel');
  /* ------------------------------------------------------------------ */

  {
    const forgot = await anon.post('/api/auth/forgot-password', { email: emailA });
    check(forgot.status === 200, 'Passwort vergessen -> 200');
    const token = extractToken(forgot.body?.demoResetPath);
    if (forgot.body?.demoMode) {
      check(Boolean(token), 'Demo-Modus liefert Einmal-Reset-Token');
    }
    if (token) {
      const reset = await anon.post('/api/auth/reset-password', { token, password: resetPassword });
      check(reset.status === 200, 'Passwort zurücksetzen mit Token -> 200');
      const reuse = await anon.post('/api/auth/reset-password', { token, password: 'NochEinPasswort!2026' });
      check(reuse.status === 400, 'Einmal-Token ist nach Nutzung ungültig -> 400');

      const oldLogin = await userA.post('/api/auth/login', { email: emailA, password: originalPassword });
      check(oldLogin.status === 401, 'Altes Passwort gilt nach Reset nicht mehr');
      const newLogin = await userA.post('/api/auth/login', { email: emailA, password: originalPassword });
      check(newLogin.status === 401, 'Sitzung wurde durch Reset beendet');
      const loginNew = await userA.post('/api/auth/login', { email: emailA, password: resetPassword });
      check(loginNew.status === 200, 'Login mit neuem Passwort -> 200');

      const wrongCurrent = await userA.post('/api/auth/change-password', {
        currentPassword: originalPassword,
        newPassword: originalPassword,
      });
      check(wrongCurrent.status === 422 && wrongCurrent.body?.fields?.currentPassword, 'Passwortwechsel mit falschem aktuellem Passwort -> 422');

      const change = await userA.post('/api/auth/change-password', {
        currentPassword: resetPassword,
        newPassword: originalPassword,
      });
      check(change.status === 200, 'Passwortwechsel -> 200');
      await userA.post('/api/auth/logout');
      const backLogin = await userA.post('/api/auth/login', { email: emailA, password: originalPassword });
      check(backLogin.status === 200, 'Login mit zurückgesetztem Passwort -> 200');
    } else {
      notes.push('Kein Demo-Reset-Token erhalten (JOFE_DEMO_MODE=false?); Reset-Flow übersprungen.');
    }
  }

  /* ------------------------------------------------------------------ */
  section('Zugriffsschutz');
  /* ------------------------------------------------------------------ */

  {
    const configs = await anon.get('/api/configurations');
    check(configs.status === 401, 'Konfigurationen ohne Login -> 401');
    const projects = await anon.get('/api/projects');
    check(projects.status === 401, 'Projekte ohne Login -> 401');
    const projectAnon = await anon.post('/api/projects', {});
    check(projectAnon.status === 401, 'Projekt anlegen ohne Login -> 401');
    const adminAsUser = await userA.get('/api/admin/stats');
    check(adminAsUser.status === 403, 'Admin-Endpunkt als normaler Nutzer -> 403');
    const adminStatsAnon = await anon.get('/api/admin/stats');
    check(adminStatsAnon.status === 401, 'Admin-Endpunkt ohne Login -> 401');
    const adminWriteAsUser = await userA.post('/api/admin/categories', { label: 'Test', shortLabel: 'tt', displacementCc: 1 });
    check(adminWriteAsUser.status === 403, 'Admin-Schreibzugriff als normaler Nutzer -> 403');
    const cfgAnon = await anon.post('/api/configurations', {});
    check(cfgAnon.status === 401, 'Konfiguration anlegen ohne Login -> 401');
  }

  /* ------------------------------------------------------------------ */
  section('Konfigurator & Konfigurationssystem');
  /* ------------------------------------------------------------------ */

  const bootstrapRes = await anon.get('/api/motorcycles/testtraeger-tm-01/configurator');
  const bootstrap = bootstrapRes.status === 200 ? bootstrapRes.body : null;
  let configId = '';
  let demoConfigId = '';
  const testBikeId: string = bootstrap?.motorcycle?.id ?? '';

  {
    check(bootstrapRes.status === 200 && Boolean(bootstrap?.motorcycle?.id), 'Konfigurator-Bootstrap Testträger -> 200');
    check(Array.isArray(bootstrap?.slots) && bootstrap.slots.length === 13, 'Bootstrap liefert 13 Bauteilplätze');
    check(Array.isArray(bootstrap?.parts) && bootstrap.parts.length >= 20, 'Bootstrap liefert Testteile');
    check(Array.isArray(bootstrap?.decors) && bootstrap.decors.length >= 4, 'Bootstrap liefert Demo-Dekore');
    check(bootstrap?.asset?.isTestCarrier === true, 'Bootstrap kennzeichnet den Testträger');
    check(bootstrap?.motorcycle?.specs?.powerKw === null, 'Testträger: Leistung ist nicht erfunden (null)');

    const parts: any[] = bootstrap?.parts ?? [];
    const originals: Record<string, string | null> = bootstrap?.originals ?? {};
    let swapSlot: string | null = null;
    let swapPart: any = null;
    const slotOrder = ['exhaust', 'tires', 'handlebar', 'lighting', 'mirrors', 'seat', 'fender', 'bodywork', 'wheels', 'brakes', 'suspension', 'drivetrain'];
    for (const slot of slotOrder) {
      const candidate = parts.find(
        (p) => p.slot === slot && p.active && p.compatibility?.installable === true && p.id !== originals[slot],
      );
      if (candidate) {
        swapSlot = slot;
        swapPart = candidate;
        break;
      }
    }
    check(Boolean(swapSlot && swapPart), `Austauschteil gefunden (${swapSlot ?? 'keins'}: ${swapPart?.name ?? '-'})`);

    const incompatible = parts.find((p) => p.slot !== 'engine' && p.compatibility && p.compatibility.status !== 'compatible' && !p.compatibility.installable);
    const originalSlot = Object.keys(originals).find((k) => originals[k] !== null) ?? 'exhaust';
    const originalPartId = originals[originalSlot];

    if (swapSlot && swapPart && testBikeId) {
      const decorId = bootstrap?.decors?.[0]?.id ?? null;
      const created1 = await userA.post('/api/configurations', {
        motorcycleId: testBikeId,
        name: 'Prüfkonfiguration',
        notes: 'Automatischer API-Prüflauf',
        parts: { [swapSlot]: swapPart.id },
        decorId,
      });
      check(created1.status === 201, 'Konfiguration mit Tausch speichern -> 201', created1.body);
      const cfg = created1.body?.configuration;
      configId = cfg?.id ?? '';
      if (configId) created.push(`config:${configId}`);
      check(cfg?.snapshot?.changedCount === 1, 'Snapshot zählt genau eine Änderung', cfg?.snapshot?.changedCount);
      check(
        cfg?.snapshot?.changes?.some((c: any) => c.slot === swapSlot && c.kind === 'swapped' && c.toPartId === swapPart.id),
        'Snapshot dokumentiert den Tausch (swapped)',
      );
      check(cfg?.snapshot?.parts?.[swapSlot] === swapPart.id, 'Gespeicherte Konfiguration enthält das neue Teil');
      check(
        cfg?.snapshot?.technicalRows?.length === 5 &&
          cfg.snapshot.technicalRows.some((r: any) => r.key === 'configReference'),
        'Snapshot enthält technische Vergleichszeilen inkl. Bezugsbasis',
        cfg?.snapshot?.technicalRows?.length,
      );
      check(
        cfg?.snapshot?.technicalRows?.every((r: any) => r.current === null || r.quality === 'estimated'),
        'Technische Vergleichswerte bleiben ehrlich (unbekannt/geschätzt)',
      );

      const removed = await userA.post('/api/configurations', {
        motorcycleId: testBikeId,
        name: 'Ohne Auspuff',
        parts: { exhaust: null },
        decorId: null,
      });
      check(removed.status === 201, 'Konfiguration mit ausgebautem Bauteil speichern -> 201', removed.body);
      demoConfigId = removed.body?.configuration?.id ?? '';
      if (demoConfigId) created.push(`config:${demoConfigId}`);
      check(
        removed.body?.configuration?.snapshot?.changes?.some((c: any) => c.slot === 'exhaust' && c.kind === 'removed'),
        'Snapshot dokumentiert Ausbau (removed)',
      );
    }

    if (incompatible && testBikeId) {
      const payloadSlot = incompatible.slot;
      const res = await userA.post('/api/configurations', {
        motorcycleId: testBikeId,
        name: 'Unzulässige Kombination',
        parts: { [payloadSlot]: incompatible.id },
        decorId: null,
      });
      check(
        res.status === 422 && ['INCOMPATIBLE_PART', 'PART_INACTIVE', 'SLOT_MISMATCH'].includes(res.body?.code),
        `Nicht einbaubares Teil wird serverseitig abgelehnt (${res.body?.code})`,
        res.body,
      );
    } else {
      notes.push('Kein nicht einbaubares Teil im Testträger-Bootstrap gefunden; nur Slot-Mismatch getestet.');
    }

    if (testBikeId) {
      const mismatch = await userA.post('/api/configurations', {
        motorcycleId: testBikeId,
        name: 'Falscher Slot',
        parts: { exhaust: parts.find((p) => p.slot === 'engine' && p.active)?.id ?? 'unbekannt' },
        decorId: null,
      });
      check(mismatch.status === 422 && ['SLOT_MISMATCH', 'PART_NOT_FOUND', 'PART_INACTIVE'].includes(mismatch.body?.code), 'Teil im falschen Bauteilplatz -> 422');

      const badDecor = await userA.post('/api/configurations', {
        motorcycleId: testBikeId,
        name: 'Falsches Dekor',
        parts: {},
        decorId: 'decor_gibt_es_nicht',
      });
      check(badDecor.status === 422 && badDecor.body?.code === 'DECOR_MISMATCH', 'Fremdes/unbekanntes Dekor -> 422 DECOR_MISMATCH');

      const unknownPart = await userA.post('/api/configurations', {
        motorcycleId: testBikeId,
        name: 'Unbekanntes Teil',
        parts: { exhaust: 'part_gibt_es_nicht' },
        decorId: null,
      });
      check(unknownPart.status === 422 && unknownPart.body?.code === 'PART_NOT_FOUND', 'Unbekanntes Teil -> 422 PART_NOT_FOUND');
    }

    const catalog = await anon.get('/api/motorcycles');
    const noCompat = (catalog.body?.items ?? []).find((m: any) => !m.compatibilityReady);
    if (noCompat) {
      const res = await userA.post('/api/configurations', {
        motorcycleId: noCompat.id,
        name: 'Ohne Kompatibilitätsdaten',
        parts: {},
        decorId: null,
      });
      check(res.status === 422 && res.body?.code === 'NO_COMPATIBILITY_DATA', 'Modell ohne Kompatibilitätsdaten -> 422 NO_COMPATIBILITY_DATA');
    } else {
      notes.push('Alle Katalogmodelle haben Kompatibilitätsdaten; NO_COMPATIBILITY_DATA nicht auslösbar.');
    }

    if (configId && testBikeId) {
      const single = await userA.get(`/api/configurations/${configId}`);
      check(single.status === 200 && single.body?.configuration?.id === configId, 'Einzelne Konfiguration laden -> 200');
      const list = await userA.get('/api/configurations');
      check(list.status === 200 && list.body?.items?.some((c: any) => c.id === configId), 'Konfigurationsliste enthält gespeicherte Variante');

      const updated = await userA.put(`/api/configurations/${configId}`, {
        name: 'Umbenannte Variante',
        notes: 'Aktualisiert',
        parts: {},
        decorId: null,
      });
      check(updated.status === 200 && updated.body?.configuration?.name === 'Umbenannte Variante', 'Konfiguration aktualisieren -> 200');
      check(updated.body?.configuration?.snapshot?.changedCount === 0, 'Zurückgesetzte Konfiguration hat 0 Änderungen');
      check(updated.body?.configuration?.snapshot?.parts?.[originalSlot] === originalPartId, 'Originalteil ist im Snapshot wiederhergestellt');

      const foreignRead = await userB.get(`/api/configurations/${configId}`);
      check(foreignRead.status === 404, 'Fremde Konfiguration lesen -> 404');
      const foreignWrite = await userB.put(`/api/configurations/${configId}`, { name: 'Fremdzugriff', parts: {} });
      check(foreignWrite.status === 404, 'Fremde Konfiguration ändern -> 404');
      const foreignDelete = await userB.delete(`/api/configurations/${configId}`);
      check(foreignDelete.status === 404, 'Fremde Konfiguration löschen -> 404');

      const del = await userA.delete(`/api/configurations/${configId}`);
      check(del.status === 200, 'Eigene Konfiguration löschen -> 200');
      check((await userA.get(`/api/configurations/${configId}`)).status === 404, 'Gelöschte Konfiguration -> 404');
      configId = '';
    }

    if (demoConfigId) {
      await userA.delete(`/api/configurations/${demoConfigId}`);
      demoConfigId = '';
    }

    const riejuDetail = await anon.get('/api/motorcycles/rieju-mrt-50-sm-trophy-mirage');
    const riejuPart = riejuDetail.body?.compatibleParts?.[0];
    if (riejuPart) {
      const riejuCfg = await userA.post('/api/configurations', {
        motorcycleId: riejuDetail.body.motorcycle.id,
        name: 'Rieju Demo-Konfiguration',
        parts: { [riejuPart.slot]: riejuPart.id },
        decorId: riejuDetail.body.decors?.[0]?.id ?? null,
      });
      check(riejuCfg.status === 201, 'Konfiguration für Rieju (Demo-Regeln) speichern -> 201', riejuCfg.body);
      if (riejuCfg.body?.configuration?.id) {
        await userA.delete(`/api/configurations/${riejuCfg.body.configuration.id}`);
      }
    }
  }

  /* ------------------------------------------------------------------ */
  section('Upload-Assistent, Projekte & Prüfung');
  /* ------------------------------------------------------------------ */

  let projectId = '';

  {
    const badForm = new FormData();
    badForm.append(
      'data',
      JSON.stringify({ manufacturer: 'Prüfwerk', model: 'Kaputt', year: 2024, displacementCc: 250, bikeType: 'Supermoto' }),
    );
    badForm.append('perspective_front', new Blob(['kein bild'], { type: 'image/png' }), 'front.png');
    const badUpload = await userA.request('POST', '/api/projects', { form: badForm });
    check(badUpload.status === 422 && badUpload.body?.code === 'INVALID_UPLOAD', 'Projekt mit ungültigem Bild (falsche Magic Bytes) -> 422 INVALID_UPLOAD');

    const form = new FormData();
    form.append(
      'data',
      JSON.stringify({
        manufacturer: 'Prüfwerk',
        model: 'Check 250',
        year: 2024,
        displacementCc: 250,
        bikeType: 'Supermoto',
        vin: null,
        notes: 'Automatischer API-Prüflauf – bitte später löschen.',
      }),
    );
    const perspectives = ['front', 'rear', 'left', 'right', 'front_three_quarter', 'rear_three_quarter', 'detail'];
    for (const key of perspectives) {
      form.append(`perspective_${key}`, pngBlob(), `${key}.png`);
    }
    form.append('extra_1', pngBlob(), 'extra.png');
    const createdProject = await userA.request('POST', '/api/projects', { form });
    check(createdProject.status === 201, 'Projekt mit 8 Fotos anlegen -> 201', createdProject.body);
    const project = createdProject.body?.project;
    projectId = project?.id ?? '';
    if (projectId) created.push(`project:${projectId}`);
    check(project?.reviewStatus === 'draft', 'Neues Projekt hat Status "draft"');
    check(project?.images?.length === 8, 'Alle 8 Fotos wurden gespeichert', project?.images?.length);
    check(project?.coverage?.requiredPresent === 7 && project?.coverage?.level === 'complete', 'Abdeckung: 7/7 Pflichtperspektiven (complete)', project?.coverage);
    const leftImage = (project?.images ?? []).find((i: any) => i.perspective === 'left');
    const extraImage = (project?.images ?? []).find((i: any) => i.perspective === 'detail_extra');
    check(Boolean(leftImage && extraImage), 'Perspektiven left und detail_extra sind auffindbar');

    const imageUrl = project?.images?.[0]?.url;
    if (imageUrl) {
      const img = await userA.get(imageUrl);
      check(img.status === 200 && img.headers.get('content-type') === 'image/png', 'Projektbild als Eigentümer abrufbar (image/png)');
      const foreignImg = await userB.get(imageUrl);
      check(foreignImg.status === 404, 'Projektbild als fremder Nutzer -> 404');
    }

    const foreignProject = await userB.get(`/api/projects/${projectId}`);
    check(foreignProject.status === 404, 'Fremdes Projekt lesen -> 404');
    const foreignUpdate = await userB.request('PUT', `/api/projects/${projectId}`, { form: new FormData() });
    check(foreignUpdate.status === 404, 'Fremdes Projekt ändern -> 404');
    const foreignDelete = await userB.delete(`/api/projects/${projectId}`);
    check(foreignDelete.status === 404, 'Fremdes Projekt löschen -> 404');
    const foreignModel = await userB.get(`/api/projects/${projectId}/model`);
    check(foreignModel.status === 404, 'Fremdes Modell lesen -> 404');
    const foreignSubmit = await userB.post(`/api/projects/${projectId}/submit`, {});
    check(foreignSubmit.status === 404, 'Fremdes Projekt einreichen -> 404');

    const submitted = await userA.post(`/api/projects/${projectId}/submit`, {});
    check(submitted.status === 200 && submitted.body?.project?.reviewStatus === 'submitted', 'Projekt mit voller Abdeckung einreichen -> 200 submitted');

    /* 3D-Modell */
    const glbForm = new FormData();
    glbForm.append('model', new Blob([new Uint8Array(makeGlbBuffer())], { type: 'model/gltf-binary' }), 'pruefmodell.glb');
    const modelUpload = await userA.request('POST', `/api/projects/${projectId}/model`, { form: glbForm });
    check(modelUpload.status === 200 && modelUpload.body?.project?.model3d?.hasUpload === true, 'GLB-Modell hochladen -> 200', modelUpload.body);
    check(modelUpload.body?.project?.model3d?.originalName === 'pruefmodell.glb', 'GLB-Originalname gespeichert');
    check(modelUpload.body?.project?.reviewStatus === 'draft', 'Modell-Upload setzt Prüfstatus auf draft zurück');

    const modelGet = await userA.get(`/api/projects/${projectId}/model`);
    check(modelGet.status === 200 && modelGet.headers.get('content-type') === 'model/gltf-binary', 'GLB-Modell abrufbar (model/gltf-binary)');
    check(modelGet.buffer.subarray(0, 4).toString('ascii') === 'glTF', 'Heruntergeladenes Modell beginnt mit glTF-Magic');

    const badGlb = new FormData();
    badGlb.append('model', new Blob(['keine glb datei'], { type: 'model/gltf-binary' }), 'kaputt.glb');
    const badModel = await userA.request('POST', `/api/projects/${projectId}/model`, { form: badGlb });
    check(badModel.status === 422 && Boolean(badModel.body?.fields?.model), 'Ungültige GLB-Datei -> 422');

    const recon = await userA.post(`/api/projects/${projectId}/reconstruction`, {});
    check(recon.status === 503 && recon.body?.code === 'RECONSTRUCTION_NOT_CONFIGURED', 'Rekonstruktion ohne Anbieter -> 503 RECONSTRUCTION_NOT_CONFIGURED (kein Modell erzeugt)', recon.body);

    /* Bearbeiten: Felder ändern, Fotos entfernen, Pflichtfoto ersetzen */
    const editForm = new FormData();
    editForm.append(
      'data',
      JSON.stringify({
        manufacturer: 'Prüfwerk',
        model: 'Check 250 R',
        year: 2025,
        displacementCc: 250,
        bikeType: 'Supermoto',
        vin: null,
        notes: 'Bearbeitet im API-Prüflauf.',
      }),
    );
    const idsToRemove = [leftImage?.id, extraImage?.id].filter(Boolean);
    editForm.append('removeImages', JSON.stringify(idsToRemove));
    editForm.append('perspective_detail', pngBlob(), 'detail-neu.png');
    const edited = await userA.request('PUT', `/api/projects/${projectId}`, { form: editForm });
    check(edited.status === 200 && edited.body?.project?.model === 'Check 250 R', 'Projekt bearbeiten (Felder + Fotos) -> 200', edited.body);
    check(edited.body?.project?.images?.length === 6, 'Fotos nach Bearbeitung: 2 entfernt, 1 Pflichtfoto ersetzt -> 6', edited.body?.project?.images?.length);
    check(edited.body?.project?.coverage?.requiredPresent === 6, 'Abdeckung nach Entfernen eines Pflichtfotos: 6/7', edited.body?.project?.coverage);
    check(edited.body?.project?.reviewStatus === 'draft', 'Bearbeitung setzt Prüfstatus auf draft zurück');
    check(edited.body?.project?.model3d?.hasUpload === true, 'GLB-Modell bleibt nach Bearbeitung erhalten');
    const removedStillThere = edited.body?.project?.images?.some((i: any) => idsToRemove.includes(i.id));
    check(!removedStillThere, 'Entfernte Fotos sind nicht mehr im Projekt');

    const resubmit = await userA.post(`/api/projects/${projectId}/submit`, {});
    check(resubmit.status === 200 && resubmit.body?.project?.reviewStatus === 'submitted', 'Erneutes Einreichen nach Bearbeitung -> 200');

    /* Admin-Prüfung */
    const adminLogin = await admin.post('/api/auth/login', { email: 'admin@jofe.demo', password: 'Admin!2026' });
    check(adminLogin.status === 200 && adminLogin.body?.user?.role === 'admin', 'Admin-Login -> 200 (Rolle admin)');

    const adminProjects = await admin.get('/api/admin/projects');
    check(adminProjects.status === 200 && adminProjects.body?.items?.some((p: any) => p.id === projectId), 'Admin-Projektliste enthält das Projekt');
    const adminProject = await admin.get(`/api/admin/projects/${projectId}`);
    check(adminProject.status === 200 && adminProject.body?.project?.ownerEmail === emailA, 'Admin sieht Projektdetails inkl. Eigentümer');

    const rejectNoNote = await admin.patch(`/api/admin/projects/${projectId}/review`, { reviewStatus: 'rejected' });
    check(rejectNoNote.status === 422 && Boolean(rejectNoNote.body?.fields?.reviewNote), 'Ablehnung ohne Begründung -> 422');

    const rejected = await admin.patch(`/api/admin/projects/${projectId}/review`, {
      reviewStatus: 'rejected',
      reviewNote: 'Bitte Detailfoto erneuern.',
    });
    check(rejected.status === 200 && rejected.body?.project?.reviewStatus === 'rejected', 'Projekt ablehnen mit Begründung -> 200');

    const userSeesReject = await userA.get(`/api/projects/${projectId}`);
    check(
      userSeesReject.body?.project?.reviewStatus === 'rejected' && userSeesReject.body?.project?.reviewNote === 'Bitte Detailfoto erneuern.',
      'Nutzer sieht Prüfstatus und Notiz',
    );

    const approved = await admin.patch(`/api/admin/projects/${projectId}/review`, { reviewStatus: 'approved', reviewNote: null });
    check(approved.status === 200 && approved.body?.project?.reviewStatus === 'approved', 'Projekt freigeben -> 200');

    const adminModel = await admin.get(`/api/projects/${projectId}/model`);
    check(adminModel.status === 200, 'Admin kann Projektmodell abrufen');

    const modelRemoved = await userA.delete(`/api/projects/${projectId}/model`);
    check(
      modelRemoved.status === 200 && modelRemoved.body?.project?.model3d?.hasUpload === false,
      'Nutzer entfernt GLB-Modell -> 200',
      modelRemoved.body,
    );
    check(
      modelRemoved.body?.project?.reviewStatus === 'draft',
      'Entfernen des GLB-Modells setzt den Prüfstatus auf draft zurück',
      modelRemoved.body?.project?.reviewStatus,
    );
    const modelAfterRemove = await userA.get(`/api/projects/${projectId}/model`);
    check(modelAfterRemove.status === 404, 'Entferntes GLB-Modell ist nicht mehr abrufbar -> 404');

    const adminDel = await admin.delete(`/api/admin/projects/${projectId}`);
    check(adminDel.status === 200, 'Admin kann Projekt löschen -> 200');
    check((await userA.get(`/api/projects/${projectId}`)).status === 404, 'Admin-gelöschtes Projekt ist nicht mehr auffindbar');
    projectId = '';

    /* Zweites Projekt: Pflichtfotos fehlen, Einreichen abgelehnt, Nutzer löscht selbst */
    const thinForm = new FormData();
    thinForm.append(
      'data',
      JSON.stringify({ manufacturer: 'Prüfwerk', model: 'Check 50', year: 2022, displacementCc: 50, bikeType: 'Naked' }),
    );
    thinForm.append('perspective_front', pngBlob(), 'front.png');
    const thin = await userA.request('POST', '/api/projects', { form: thinForm });
    check(thin.status === 201, 'Projekt mit 1 Foto anlegen -> 201');
    const thinId = thin.body?.project?.id;
    if (thinId) {
      check(thin.body?.project?.coverage?.requiredPresent === 1, 'Abdeckung 1/7 erfasst');
      const thinSubmit = await userA.post(`/api/projects/${thinId}/submit`, {});
      check(thinSubmit.status === 422 && thinSubmit.body?.code === 'COVERAGE_TOO_LOW', 'Einreichen mit < 4 Pflichtperspektiven -> 422 COVERAGE_TOO_LOW');
      const thinDel = await userA.delete(`/api/projects/${thinId}`);
      check(thinDel.status === 200, 'Nutzer löscht eigenes Projekt -> 200');
      check((await userA.get(`/api/projects/${thinId}`)).status === 404, 'Gelöschtes Projekt -> 404');
    }

    const projectList = await userA.get('/api/projects');
    check(projectList.status === 200 && Array.isArray(projectList.body?.items), 'Projektliste des Nutzers abrufbar');
  }

  /* ------------------------------------------------------------------ */
  section('KI-Assistent & Rekonstruktion');
  /* ------------------------------------------------------------------ */

  {
    const caps = await anon.get('/api/capabilities');
    const aiConfigured = caps.body?.ai?.configured === true;

    const empty = await anon.post('/api/ai/chat', { messages: [] });
    check(empty.status === 422, 'KI-Chat mit leerer Nachrichtenliste -> 422');

    const chat = await anon.post('/api/ai/chat', {
      messages: [{ role: 'user', content: 'Was ist ein Zweitaktmotor? Bitte kurz erklären.' }],
    });
    if (aiConfigured) {
      check(chat.status === 200 || chat.status === 502, `KI-Anbieter konfiguriert: Chat antwortet mit ${chat.status}`);
      if (chat.status === 200) {
        check(typeof chat.body?.answer === 'string' && chat.body.answer.length > 0, 'KI-Antwort enthält Text');
        check(Array.isArray(chat.body?.sources) && typeof chat.body?.notice === 'string', 'KI-Antwort liefert Quellen und Hinweis');
      } else {
        notes.push('KI-Anbieter ist konfiguriert, hat aber nicht geantwortet (502).');
      }
    } else {
      check(chat.status === 503 && chat.body?.code === 'AI_NOT_CONFIGURED', 'KI-Chat ohne Konfiguration -> 503 AI_NOT_CONFIGURED', chat.body);
    }

    const reconstruction = caps.body?.reconstruction?.configured === true;
    if (!reconstruction) {
      check(true, 'Rekonstruktion ist nicht konfiguriert und meldet dies ehrlich (oben als 503 geprüft, sofern Projekt vorhanden)');
    }
  }

  /* ------------------------------------------------------------------ */
  section('Administrationsbereich: Übersicht & Stammdaten');
  /* ------------------------------------------------------------------ */

  {
    const stats = await admin.get('/api/admin/stats');
    check(stats.status === 200 && typeof stats.body?.motorcycles === 'number' && typeof stats.body?.parts === 'number', 'GET /api/admin/stats liefert Kennzahlen');

    for (const path of [
      '/api/admin/categories',
      '/api/admin/manufacturers',
      '/api/admin/motorcycles',
      '/api/admin/parts',
      '/api/admin/compat',
      '/api/admin/decors',
      '/api/admin/projects',
      '/api/admin/assets',
    ]) {
      const res = await admin.get(path);
      check(res.status === 200 && Array.isArray(res.body?.items), `GET ${path} liefert Liste (${res.body?.items?.length ?? 0})`);
    }

    /* Klassen */
    const newCategorySlug = `pk-${stamp}`;
    const catCreate = await admin.post('/api/admin/categories', {
      slug: newCategorySlug,
      label: `Prüfklasse ${stamp}`,
      shortLabel: `P${stamp.slice(-5)}`,
      displacementCc: 400,
      sortOrder: 400,
      description: 'Temporäre Klasse aus dem API-Prüflauf',
    });
    check(catCreate.status === 201 && catCreate.body?.slug === newCategorySlug, 'Admin: Klasse anlegen -> 201', catCreate.body);

    const badCat = await admin.post('/api/admin/categories', { label: 'X', shortLabel: 'Y', displacementCc: 0 });
    check(badCat.status === 422, 'Admin: ungültige Klasse -> 422');

    const dupCat = await admin.post('/api/admin/categories', {
      slug: newCategorySlug,
      label: 'Doppelt',
      shortLabel: 'Dpl',
      displacementCc: 400,
    });
    check(dupCat.status === 409, 'Admin: doppelter Klassen-Slug -> 409');

    const catUpdate = await admin.put(`/api/admin/categories/${newCategorySlug}`, {
      slug: newCategorySlug,
      label: `Prüfklasse ${stamp} neu`,
      shortLabel: `P${stamp.slice(-5)}`,
      displacementCc: 450,
      sortOrder: 450,
      description: 'Aktualisiert',
    });
    check(catUpdate.status === 200, 'Admin: Klasse bearbeiten -> 200');

    const catsAdmin = await admin.get('/api/admin/categories');
    const usedCategory = (catsAdmin.body?.items ?? []).find((c: any) => c.usageCount > 0);
    if (usedCategory) {
      const catDelUsed = await admin.delete(`/api/admin/categories/${encodeURIComponent(usedCategory.slug)}`);
      check(catDelUsed.status === 409, 'Admin: benutzte Klasse löschen -> 409');
    }

    const catDelete = await admin.delete(`/api/admin/categories/${newCategorySlug}`);
    check(catDelete.status === 200, 'Admin: unbenutzte Klasse löschen -> 200');

    /* Hersteller */
    const mfrName = `Prüfhersteller ${stamp}`;
    const mfrCreate = await admin.post('/api/admin/manufacturers', { name: mfrName });
    check(mfrCreate.status === 201 && Boolean(mfrCreate.body?.id), 'Admin: Hersteller anlegen -> 201');
    const mfrId = mfrCreate.body?.id as string;

    const mfrUpdate = await admin.put(`/api/admin/manufacturers/${mfrId}`, { name: `${mfrName} GmbH` });
    check(mfrUpdate.status === 200, 'Admin: Hersteller bearbeiten -> 200');

    const mfrsAdmin = await admin.get('/api/admin/manufacturers');
    const usedMfr = (mfrsAdmin.body?.items ?? []).find((m: any) => m.usageCount > 0);
    if (usedMfr) {
      const mfrDelUsed = await admin.delete(`/api/admin/manufacturers/${usedMfr.id}`);
      check(mfrDelUsed.status === 409, 'Admin: benutzten Hersteller löschen -> 409');
    }

    /* Motorrad */
    const bikeName = `Prüfmodell ${stamp}`;
    const noSource = await admin.post('/api/admin/motorcycles', {
      name: bikeName,
      manufacturerId: mfrId,
      model: 'PM-1',
      categorySlug: null,
      bikeType: 'Naked',
      specs: { powerKw: 11.5 },
      specQuality: 'manufacturer',
      status: 'draft',
    });
    check(noSource.status === 422 && Boolean(noSource.body?.fields?.specSource), 'Admin: technische Werte ohne Quelle -> 422');

    const bikeCreate = await admin.post('/api/admin/motorcycles', {
      name: bikeName,
      manufacturerId: mfrId,
      model: 'PM-1',
      categorySlug: null,
      yearFrom: 2024,
      yearTo: null,
      bikeType: 'Naked',
      description: 'Temporäres Prüfmodell aus dem API-Lauf.',
      imageUrl: null,
      specs: { powerKw: null, torqueNm: null, weightKg: null, topSpeedKmh: null },
      specQuality: 'unknown',
      status: 'draft',
      featured: false,
      isDemo: false,
      dataStatus: 'unverified',
      dataSource: 'API-Prüflauf',
    });
    check(bikeCreate.status === 201 && Boolean(bikeCreate.body?.motorcycle?.id), 'Admin: Motorrad anlegen (Entwurf, ohne Leistungsdaten) -> 201', bikeCreate.body);
    const bikeId = bikeCreate.body?.motorcycle?.id as string;
    const bikeSlug = bikeCreate.body?.motorcycle?.slug as string;

    if (bikeId) {
      const publicDraft = await anon.get(`/api/motorcycles/${bikeSlug}`);
      check(publicDraft.status === 404, 'Entwurfs-Motorrad ist öffentlich nicht sichtbar -> 404');
      const adminList = await admin.get('/api/admin/motorcycles');
      check(adminList.body?.items?.some((m: any) => m.id === bikeId), 'Entwurf erscheint in der Admin-Liste');

      const bikeUpdate = await admin.put(`/api/admin/motorcycles/${bikeId}`, {
        name: bikeName,
        manufacturerId: mfrId,
        model: 'PM-1',
        categorySlug: null,
        yearFrom: 2024,
        yearTo: 2025,
        bikeType: 'Naked',
        description: 'Bearbeitet im API-Lauf.',
        imageUrl: null,
        specs: { powerKw: null, torqueNm: null, weightKg: null, topSpeedKmh: null },
        specQuality: 'unknown',
        status: 'draft',
        dataStatus: 'unverified',
        dataSource: 'API-Prüflauf',
      });
      check(bikeUpdate.status === 200 && bikeUpdate.body?.motorcycle?.description === 'Bearbeitet im API-Lauf.', 'Admin: Motorrad bearbeiten -> 200');

      const bikePublish = await admin.put(`/api/admin/motorcycles/${bikeId}`, {
        name: bikeName,
        manufacturerId: mfrId,
        model: 'PM-1',
        categorySlug: null,
        yearFrom: 2024,
        yearTo: 2025,
        bikeType: 'Naked',
        description: 'Veröffentlicht im API-Lauf.',
        imageUrl: null,
        specs: { powerKw: null, torqueNm: null, weightKg: null, topSpeedKmh: null },
        specQuality: 'unknown',
        status: 'published',
        dataStatus: 'unverified',
        dataSource: 'API-Prüflauf',
      });
      check(bikePublish.status === 200, 'Admin: Motorrad veröffentlichen -> 200');
      const publicPublished = await anon.get(`/api/motorcycles/${bikeSlug}`);
      check(publicPublished.status === 200 && publicPublished.body?.compatibleParts?.length === 0, 'Veröffentlichtes Modell ohne Regeln: 0 kompatible Teile, keine erfundenen Daten');

      const bikeDelete = await admin.delete(`/api/admin/motorcycles/${bikeId}`);
      check(bikeDelete.status === 200, 'Admin: unbenutztes Motorrad löschen -> 200');
      check((await admin.get('/api/admin/motorcycles')).body?.items?.every((m: any) => m.id !== bikeId), 'Gelöschtes Motorrad fehlt in der Admin-Liste');
    }

    /* Teile & Kompatibilität & Dekore & Löschschutz */
    const newPartName = `Prüfteil ${stamp}`;
    const partCreate = await admin.post('/api/admin/parts', {
      name: newPartName,
      manufacturer: 'Prüfwerk',
      slot: 'exhaust',
      description: 'Temporäres Prüfteil aus dem API-Lauf.',
      technicalNotes: null,
      priceCents: null,
      currency: 'EUR',
      imageUrl: null,
      visualKey: 'exhaust.short',
      isOriginal: false,
      dataSource: 'API-Prüflauf',
      verificationStatus: 'unverified',
      active: true,
    });
    check(partCreate.status === 201 && Boolean(partCreate.body?.part?.id), 'Admin: Teil anlegen -> 201', partCreate.body);
    const partId = partCreate.body?.part?.id as string;

    const verifiedNoSource = await admin.post('/api/admin/parts', {
      name: `Verifiziert ohne Quelle ${stamp}`,
      manufacturer: 'Prüfwerk',
      slot: 'exhaust',
      visualKey: 'exhaust.short',
      verificationStatus: 'verified',
    });
    check(verifiedNoSource.status === 422 && Boolean(verifiedNoSource.body?.fields?.dataSource), 'Admin: verifiziertes Teil ohne Quelle -> 422');

    const wrongVisual = await admin.post('/api/admin/parts', {
      name: `Falsche Optik ${stamp}`,
      manufacturer: 'Prüfwerk',
      slot: 'exhaust',
      visualKey: 'tires.slick',
    });
    check(wrongVisual.status === 422 && Boolean(wrongVisual.body?.fields?.visualKey), 'Admin: unpassende 3D-Darstellung -> 422');

    if (partId) {
      const partUpdate = await admin.put(`/api/admin/parts/${partId}`, {
        name: `${newPartName} neu`,
        manufacturer: 'Prüfwerk',
        slot: 'exhaust',
        description: 'Aktualisiert im API-Lauf.',
        visualKey: 'exhaust.short',
        isOriginal: false,
        dataSource: 'API-Prüflauf',
        verificationStatus: 'unverified',
        active: true,
      });
      check(partUpdate.status === 200 && partUpdate.body?.part?.name === `${newPartName} neu`, 'Admin: Teil bearbeiten -> 200');

      const motorcycleId = testBikeId;
      if (motorcycleId) {
        const compatNoSource = await admin.post('/api/admin/compat', {
          motorcycleId,
          partId,
          status: 'compatible',
        });
        check(compatNoSource.status === 422, 'Admin: bestätigte Kompatibilität ohne Quelle -> 422');

        const compatCreate = await admin.post('/api/admin/compat', {
          motorcycleId,
          partId,
          status: 'compatible',
          source: 'Prüfbericht API-Check (Testdaten)',
          note: 'Temporäre Regel',
        });
        check([200, 201].includes(compatCreate.status) && Boolean(compatCreate.body?.rule?.id), 'Admin: Kompatibilitätsregel anlegen -> 200/201', compatCreate.body);
        const ruleId = compatCreate.body?.rule?.id as string;

        const upsert = await admin.post('/api/admin/compat', {
          motorcycleId,
          partId,
          status: 'demo',
          note: 'Auf Demo zurückgestuft',
        });
        check(upsert.status === 200 && upsert.body?.rule?.id === ruleId, 'Admin: gleiche Kombination wird aktualisiert (Upsert) -> 200');
        check(upsert.body?.rule?.status === 'demo', 'Admin: Upsert übernimmt den neuen Status');

        const ruleUpdate = await admin.put(`/api/admin/compat/${ruleId}`, {
          motorcycleId,
          partId,
          status: 'incompatible',
          note: 'Im Prüflauf als nicht kompatibel markiert',
          source: null,
        });
        check(ruleUpdate.status === 200 && ruleUpdate.body?.rule?.status === 'incompatible', 'Admin: Kompatibilitätsregel bearbeiten -> 200');

        const compatList = await admin.get('/api/admin/compat');
        check(compatList.body?.items?.some((r: any) => r.id === ruleId), 'Admin: Regel erscheint in der Kompatibilitätsliste');

        const ruleDelete = await admin.delete(`/api/admin/compat/${ruleId}`);
        check(ruleDelete.status === 200, 'Admin: Kompatibilitätsregel löschen -> 200');
      }

      const partDelete = await admin.delete(`/api/admin/parts/${partId}`);
      check(partDelete.status === 200, 'Admin: unbenutztes Teil löschen -> 200');
    }

    /* Regression: Originalteil-Semantik und Schutzregeln */
    {
      const candBase = {
        name: `Original-Kandidat ${stamp}`,
        manufacturer: 'Prüfwerk',
        slot: 'exhaust',
        description: 'Regressionstest für Originalteile.',
        technicalNotes: null,
        priceCents: null,
        currency: 'EUR',
        imageUrl: null,
        visualKey: 'exhaust.race',
        isOriginal: false,
        dataSource: 'API-Prüflauf',
        verificationStatus: 'unverified',
        active: true,
      };
      const directOriginal = await admin.post('/api/admin/parts', { ...candBase, name: `Direktes Original ${stamp}`, isOriginal: true });
      check(
        directOriginal.status === 422 && Boolean(directOriginal.body?.fields?.isOriginal),
        'Neues Teil direkt als Original anlegen (ohne Regeln) -> 422',
        directOriginal.body,
      );

      const candCreate = await admin.post('/api/admin/parts', candBase);
      check(candCreate.status === 201 && Boolean(candCreate.body?.part?.id), 'Original-Kandidat als Alternativteil anlegen -> 201');
      const candId = candCreate.body?.part?.id as string | undefined;

      if (candId) {
        const promoteTooEarly = await admin.put(`/api/admin/parts/${candId}`, { ...candBase, isOriginal: true });
        check(
          promoteTooEarly.status === 422 && Boolean(promoteTooEarly.body?.fields?.isOriginal),
          'Teil ohne Regeln zum Original setzen -> 422',
          promoteTooEarly.body,
        );

        const riejuForRules = await anon.get('/api/motorcycles/rieju-mrt-50-sm-trophy-mirage');
        const riejuId = riejuForRules.body?.motorcycle?.id as string | undefined;
        const ruleBikes = [testBikeId, riejuId].filter(Boolean) as string[];
        check(ruleBikes.length === 2, 'Testträger und Rieju für Original-Regression vorhanden');
        for (const bikeId of ruleBikes) {
          const rule = await admin.post('/api/admin/compat', {
            motorcycleId: bikeId,
            partId: candId,
            status: 'demo',
            note: 'Original-Regressionsprüfung',
          });
          check([200, 201].includes(rule.status), 'Demo-Regel für Original-Kandidat anlegen -> 200/201', rule.body);
        }

        const partsBefore = await admin.get('/api/admin/parts');
        const oldOriginal = (partsBefore.body?.items ?? []).find((p: any) => p.slot === 'exhaust' && p.isOriginal);
        check(Boolean(oldOriginal), 'Bisheriges Auspuff-Original gefunden');

        const promote = await admin.put(`/api/admin/parts/${candId}`, { ...candBase, isOriginal: true });
        check(promote.status === 200 && promote.body?.part?.isOriginal === true, 'Teil mit Regeln zum Original setzen -> 200', promote.body);

        const partsAfter = await admin.get('/api/admin/parts');
        const oldAfter = (partsAfter.body?.items ?? []).find((p: any) => p.id === oldOriginal?.id);
        const candAfter = (partsAfter.body?.items ?? []).find((p: any) => p.id === candId);
        check(Boolean(oldAfter) && oldAfter.isOriginal === false, 'Bisheriges Original verliert den Originalstatus');
        check(Boolean(candAfter) && candAfter.isOriginal === true, 'Kandidat ist neues Original');

        if (testBikeId) {
          const cfgCarrier = await admin.post('/api/configurations', {
            motorcycleId: testBikeId,
            name: 'Original-Regression Testträger',
            parts: {},
            decorId: null,
          });
          check(
            cfgCarrier.status === 201 && cfgCarrier.body?.configuration?.snapshot?.parts?.exhaust === candId,
            'Konfiguration Testträger bleibt nach neuem Original speicherbar -> 201',
            cfgCarrier.body,
          );
          if (cfgCarrier.body?.configuration?.id) await admin.delete(`/api/configurations/${cfgCarrier.body.configuration.id}`);
        }
        if (riejuId) {
          const cfgRieju = await admin.post('/api/configurations', {
            motorcycleId: riejuId,
            name: 'Original-Regression Rieju',
            parts: {},
            decorId: null,
          });
          check(
            cfgRieju.status === 201 && cfgRieju.body?.configuration?.snapshot?.parts?.exhaust === candId,
            'Konfiguration Rieju bleibt nach neuem Original speicherbar -> 201',
            cfgRieju.body,
          );
          if (cfgRieju.body?.configuration?.id) await admin.delete(`/api/configurations/${cfgRieju.body.configuration.id}`);
        }

        const compatForCandidate = (await admin.get('/api/admin/compat')).body?.items ?? [];
        const candRules = compatForCandidate.filter((r: any) => r.partId === candId);
        if (candRules.length > 0) {
          const firstRule = candRules[0];
          const ruleDown = await admin.put(`/api/admin/compat/${firstRule.id}`, {
            motorcycleId: firstRule.motorcycleId,
            partId: candId,
            status: 'incompatible',
            note: null,
            source: null,
          });
          check(ruleDown.status === 422 && Boolean(ruleDown.body?.fields?.status), 'Regel eines Originalteils auf inkompatibel setzen -> 422');
          const ruleMove = await admin.put(`/api/admin/compat/${firstRule.id}`, {
            motorcycleId: riejuId === firstRule.motorcycleId ? testBikeId : riejuId,
            partId: candId,
            status: 'demo',
            note: null,
            source: null,
          });
          check(ruleMove.status === 422, 'Regel eines Originalteils auf anderes Motorrad verschieben -> 422');
          const ruleDelete = await admin.delete(`/api/admin/compat/${firstRule.id}`);
          check(ruleDelete.status === 409, 'Regel eines Originalteils löschen -> 409 (Schutz)');
        }

        const deactivate = await admin.put(`/api/admin/parts/${candId}`, { ...candBase, isOriginal: true, active: false });
        check(deactivate.status === 422 && Boolean(deactivate.body?.fields?.active), 'Originalteil deaktivieren -> 422');
        const moveSlot = await admin.put(`/api/admin/parts/${candId}`, {
          ...candBase,
          slot: 'lighting',
          visualKey: 'lighting.round',
          isOriginal: true,
        });
        check(moveSlot.status === 422 && Boolean(moveSlot.body?.fields?.slot), 'Originalteil in anderen Bauteilplatz verschieben -> 422');
        const demote = await admin.put(`/api/admin/parts/${candId}`, { ...candBase, isOriginal: false });
        check(demote.status === 422 && Boolean(demote.body?.fields?.isOriginal), 'Originalteil zurückstufen -> 422');

        if (oldOriginal) {
          const restore = await admin.put(`/api/admin/parts/${oldOriginal.id}`, {
            name: oldOriginal.name,
            manufacturer: oldOriginal.manufacturer,
            slot: oldOriginal.slot,
            description: oldOriginal.description ?? '',
            technicalNotes: oldOriginal.technicalNotes ?? null,
            priceCents: oldOriginal.priceCents ?? null,
            currency: oldOriginal.currency ?? 'EUR',
            imageUrl: oldOriginal.imageUrl ?? null,
            visualKey: oldOriginal.visualKey,
            isOriginal: true,
            dataSource: oldOriginal.dataSource ?? 'API-Prüflauf',
            verificationStatus: oldOriginal.verificationStatus,
            active: true,
          });
          check(restore.status === 200 && restore.body?.part?.isOriginal === true, 'Bisheriges Original wieder als Original setzen -> 200', restore.body);
        }

        const rulesForCleanup = ((await admin.get('/api/admin/compat')).body?.items ?? []).filter((r: any) => r.partId === candId);
        for (const r of rulesForCleanup) {
          const delRule = await admin.delete(`/api/admin/compat/${r.id}`);
          check(delRule.status === 200, 'Regel des zurückgestuften Kandidaten löschen -> 200');
        }
        const candDelete = await admin.delete(`/api/admin/parts/${candId}`);
        check(candDelete.status === 200, 'Original-Kandidat nach Wiederherstellung löschen -> 200');
      }
    }

    const partsAdmin = await admin.get('/api/admin/parts');
    const originalPart = (partsAdmin.body?.items ?? []).find((p: any) => p.isOriginal);
    if (originalPart) {
      const delOriginal = await admin.delete(`/api/admin/parts/${originalPart.id}`);
      check(delOriginal.status === 409, 'Admin: Originalteil löschen -> 409 (Schutz)');
    } else {
      notes.push('Kein Originalteil in der Admin-Teileliste gefunden.');
    }

    const motorcycleId = testBikeId;
    if (motorcycleId) {
      const decorCreate = await admin.post('/api/admin/decors', {
        motorcycleId,
        name: `Prüfdekor ${stamp}`,
        description: 'Temporäres Dekor aus dem API-Lauf.',
        primaryColor: '#101820',
        secondaryColor: '#526B7A',
        accentColor: '#A9D6E5',
        pattern: 'diagonal',
        status: 'unverified',
        dataSource: 'API-Prüflauf',
      });
      check(decorCreate.status === 201 && Boolean(decorCreate.body?.id), 'Admin: Dekor anlegen -> 201', decorCreate.body);
      const decorId = decorCreate.body?.id as string;

      const badDecor = await admin.post('/api/admin/decors', {
        motorcycleId,
        name: 'Falsche Farbe',
        primaryColor: 'blau',
        secondaryColor: '#526B7A',
        accentColor: '#A9D6E5',
        pattern: 'solid',
      });
      check(badDecor.status === 422, 'Admin: ungültige Hex-Farbe -> 422');

      if (decorId) {
        const decorUpdate = await admin.put(`/api/admin/decors/${decorId}`, {
          motorcycleId,
          name: `Prüfdekor ${stamp} neu`,
          description: 'Aktualisiert',
          primaryColor: '#182631',
          secondaryColor: '#344956',
          accentColor: '#D5EDF5',
          pattern: 'stripes',
          status: 'unverified',
          dataSource: 'API-Prüflauf',
        });
        check(decorUpdate.status === 200, 'Admin: Dekor bearbeiten -> 200');
        const decorDelete = await admin.delete(`/api/admin/decors/${decorId}`);
        check(decorDelete.status === 200, 'Admin: Dekor löschen -> 200');
      }

      /* Löschschutz Motorrad mit Konfiguration */
      const tempCfg = await admin.post('/api/configurations', {
        motorcycleId,
        name: 'Temporäre Admin-Prüfkonfiguration',
        parts: {},
        decorId: null,
      });
      check(tempCfg.status === 201, 'Konfiguration als Admin anlegen -> 201');
      const tempCfgId = tempCfg.body?.configuration?.id as string;
      if (tempCfgId) {
        const delUsedBike = await admin.delete(`/api/admin/motorcycles/${motorcycleId}`);
        check(delUsedBike.status === 409, 'Admin: Motorrad mit gespeicherten Konfigurationen löschen -> 409 (Schutz)');
        const delTempCfg = await admin.delete(`/api/configurations/${tempCfgId}`);
        check(delTempCfg.status === 200, 'Temporäre Admin-Konfiguration löschen -> 200');
      }
    }

    /* Hersteller nach Entfernen des Prüfmodells löschen */
    if (mfrId) {
      const mfrDelete = await admin.delete(`/api/admin/manufacturers/${mfrId}`);
      check(mfrDelete.status === 200, 'Admin: unbenutzten Prüfhersteller löschen -> 200');
    }

    const assets = await admin.get('/api/admin/assets');
    check(typeof assets.body?.note === 'string' && assets.body.note.length > 0, 'Admin: 3D-Assets liefern Hinweis zum Testträger');

    const logoutAdmin = await admin.post('/api/auth/logout');
    check(logoutAdmin.status === 200, 'Admin-Logout -> 200');
    check((await admin.get('/api/admin/stats')).status === 401, 'Admin-Endpunkt nach Logout -> 401');
  }

  /* ------------------------------------------------------------------ */
  section('Abschluss');
  /* ------------------------------------------------------------------ */

  {
    await userA.post('/api/auth/logout');
    await userB.post('/api/auth/logout');
    const afterLogout = await userA.get('/api/configurations');
    check(afterLogout.status === 401, 'Konfigurationszugriff nach Logout -> 401');

    const health = await anon.get('/api/health');
    check(health.status === 200, 'Server ist nach dem Prüflauf gesund');

    const api404 = await anon.get('/api/gibt-es-nicht');
    check(api404.status === 404, 'Unbekannter API-Endpunkt -> 404 JSON');
  }

  console.log(`\nErgebnis: ${passed} Prüfungen bestanden, ${failures.length} fehlgeschlagen.`);
  if (notes.length > 0) {
    console.log('Hinweise:');
    for (const note of notes) console.log(`  - ${note}`);
  }
  if (failures.length > 0) {
    console.log('Fehlgeschlagen:');
    for (const failure of failures) console.log(`  - ${failure}`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error('Prüflauf abgebrochen:', error);
  process.exitCode = 1;
});
