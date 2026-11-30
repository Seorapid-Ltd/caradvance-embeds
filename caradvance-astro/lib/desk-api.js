// CarAdvance Sales Desk — API between the desk page and Notion (the master copy).
// Runs as a Cloudflare Pages Function: functions/api/desk/[[path]].js. The page is /sales/ (functions/sales/_middleware.js).
// Sign-in: the existing staff login (/admin/, ca_session cookie, D1 "DB" sessions + users) — any staff role.
//
// Environment:
//   DESK_NOTION_TOKEN   secret  — Notion internal integration token, connected to the "CarAdvance Sales Desk" page
//                                 (falls back to NOTION_TOKEN if that integration is in the same workspace)
//   DB                  D1      — already bound (staff accounts)
//   DESK_DEV_NO_ACCESS  var     — "1" only for local testing; never set in Cloudflare
//
// Routes:
//   GET  /api/desk/data   → { vehicles, dealers, outreach, me }
//   POST /api/desk/write  { op: "set"|"update"|"delete", path: "dealers/HU-abn", data: {...}, prev: {...} }
//        prev = the values the user saw for each field being changed. If Notion now holds something
//        different for any of those fields, nothing is written and 409 returns the current record.

const NOTION = 'https://api.notion.com/v1';
const NOTION_VERSION = '2025-09-03';
export const DS = {
  vehicles: '4231b3fa-181e-81d1-a613-000bedd39111',
  dealers: '4231b3fa-181e-81c3-a234-000b272b8bab',
  outreach: '4231b3fa-181e-8101-a561-000b28a6a538',
};
const CACHE_SECONDS = 15;

/* ---------------- field maps: desk field → [Notion property, type] ---------------- */
export const MAP = {
  vehicles: {
    id: ['Stock ID', 'text'], model: ['Car', 'title'], category: ['Category', 'select'], make: ['Make', 'select'],
    status: ['Status', 'select'], status_changed: ['Status changed', 'date'], vin: ['VIN', 'text'], plate: ['Plate', 'text'],
    first_reg: ['First reg', 'text'], mileage: ['Mileage km', 'number'], km_text: ['Mileage note', 'text'],
    colour: ['Colour', 'text'], interior: ['Interior', 'text'], power: ['Power', 'text'], fuel: ['Fuel', 'text'],
    transmission: ['Transmission', 'text'], drive: ['Drive', 'text'], dealer_net: ['B2B', 'number'],
    dealer_gross: ['B2C', 'number'], msrp_gross: ['List price new', 'number'], asking_price: ['Asking price', 'number'],
    min_price: ['Minimum price', 'number'], available_until: ['Available until', 'date'], highlights: ['Highlights', 'list'],
    source: ['Source', 'text'], data_gaps: ['Data gaps', 'text'], reserved_for: ['Reserved for', 'text'], notes: ['Notes', 'text'],
    prev_owners: ['Previous owners', 'number'], condition: ['Condition', 'text'], paint: ['Paint (manufacturer)', 'text'],
    trim: ['Trim', 'text'], climate: ['Climate', 'text'], park_assist: ['Park assist', 'text'], seats: ['Seats', 'number'],
    doors: ['Doors', 'text'], engine_cc: ['Engine cc', 'number'], equipment: ['Equipment', 'list'], photo_count: ['Photos', 'number'], rent_sale: ['Rental & sale', 'checkbox'],
    // team only — never in PUBLIC_FIELDS
    mde_url: ['mobile.de link', 'url'], mde_price: ['mobile.de price', 'number'], mde_km: ['mobile.de km', 'number'],
    mde_checked: ['mobile.de checked', 'date'], mde_desc: ['mobile.de description', 'text'],
    updated: ['Updated', 'readonly_edited'],
  },
  dealers: {
    id: ['Dealer ID', 'text'], name: ['Company', 'title'], legal_name: ['Legal name', 'text'], reg_no: ['Reg. no.', 'text'],
    country: ['Country', 'select'], city: ['City', 'text'], address: ['Address', 'text'], website: ['Website', 'url'],
    tier: ['Type', 'tier'], brands: ['Brands', 'text'], premium_stock: ['Premium stock', 'number'], fit: ['Fit', 'select'],
    email: ['Email', 'email'], phone: ['Phone', 'phone'], contact_name: ['Contact person', 'text'],
    contact_title: ['Contact title', 'text'], contact_email: ['Contact email', 'email'], contact_phone: ['Contact phone', 'phone'],
    language: ['Language', 'select'], score: ['Score', 'number'], score_reason: ['Score reason', 'text'],
    status: ['Status', 'select'], owner: ['Owner', 'text'], last_contact: ['Last contact', 'date'], sources: ['Sources', 'text'],
    notes: ['Notes', 'text'],
    // Mr. Job SK (SK/CZ ügynök) által bemutatott kereskedők – a GmbH is látja, ki és mikor hozta
    introduced_by: ['Introduced by', 'select'], introduced_on: ['Introduced on', 'date'], agent_ref: ['Agent ref', 'text'],
    updated: ['Updated', 'readonly_edited'],
  },
  outreach: {
    date: ['Date', 'date'], dealer: ['Dealer', 'dealer_rel'], cars: ['Cars (as typed)', 'text'], channel: ['Channel', 'select'],
    direction: ['Direction', 'select'], member: ['Team member', 'text'], outcome: ['Outcome', 'select'],
    next_step: ['Next step', 'text'], follow_up: ['Follow-up', 'date'], follow_done: ['Follow-up done', 'checkbox'], notes: ['Notes', 'text'],
    log_no: ['Log ID', 'readonly_uid'], logged: ['Logged', 'readonly_created'],
  },
};
export const VAT = 0.19;
export const b2c = net => Math.round(Number(net) * (1 + VAT) * 100) / 100;
const TIERS = { 1: '1 BMW/MINI dealer', 2: '2 Premium used', 3: '3 Trader/importer' };

/* ---------------- Notion value ⇄ desk value ---------------- */
const plain = arr => (arr || []).map(t => t.plain_text ?? t.text?.content ?? '').join('');
function readProp(p, type) {
  if (!p) return undefined;
  switch (type) {
    case 'title': return plain(p.title) || undefined;
    case 'text': case 'list': {
      const s = plain(p.rich_text); if (!s) return undefined;
      return type === 'list' ? s.split(/;\s*/).map(x => x.trim()).filter(x => x && x !== '…') : s;
    }
    case 'number': return p.number ?? undefined;
    case 'select': return p.select?.name ?? undefined;
    case 'tier': { const n = parseInt(p.select?.name, 10); return isNaN(n) ? undefined : n; }
    case 'date': return p.date?.start ?? undefined;
    case 'email': return p.email ?? undefined;
    case 'phone': return p.phone_number ?? undefined;
    case 'url': return p.url ?? undefined;
    case 'checkbox': return p.checkbox ? true : undefined;
    case 'readonly_edited': return p.last_edited_time?.slice(0, 10);
    case 'readonly_created': return p.created_time;
    case 'readonly_uid': return p.unique_id?.number ?? undefined;
    case 'dealer_rel': return p.relation?.[0]?.id; // page id — translated to Dealer ID by the caller
  }
}
const chunks = s => { const out = []; for (let i = 0; i < s.length; i += 1900) out.push({ type: 'text', text: { content: s.slice(i, i + 1900) } }); return out; };
function writeProp(type, v) {
  const empty = v === null || v === undefined || v === '';
  switch (type) {
    case 'title': return { title: empty ? [] : chunks(String(v)) };
    case 'text': return { rich_text: empty ? [] : chunks(String(v)) };
    case 'list': return { rich_text: empty ? [] : chunks(Array.isArray(v) ? v.join('; ') : String(v)) };
    case 'number': { if (empty) return { number: null }; const n = Number(v); if (isNaN(n)) throw bad(`"${v}" is not a number`); return { number: n }; }
    case 'select': return { select: empty ? null : { name: String(v) } };
    case 'tier': return { select: empty ? null : { name: TIERS[v] || String(v) } };
    case 'date': return { date: empty ? null : { start: String(v).slice(0, 10) } };
    case 'email': return { email: empty ? null : String(v) };
    case 'phone': return { phone_number: empty ? null : String(v) };
    case 'url': return { url: empty ? null : String(v) };
    case 'checkbox': return { checkbox: !!v && v !== 'false' && v !== '0' };
  }
  return undefined; // read-only and unknown types are skipped
}

export function pageToDoc(col, page, idx) {
  const d = { _pid: page.id };
  for (const [k, [prop, type]] of Object.entries(MAP[col])) {
    const v = readProp(page.properties?.[prop], type);
    if (v !== undefined) d[k] = v;
  }
  if (col === 'vehicles') {
    if (d.source) d.price_source = d.source;
    // Rule: B2B is the dealer price without VAT. If B2C is missing, it is B2B + 19% VAT.
    if (d.dealer_net != null && d.dealer_gross == null) { d.dealer_gross = b2c(d.dealer_net); d.b2c_generated = true; }
    if (d.dealer_gross && d.msrp_gross) d.pct_vs_list = Math.round((d.dealer_gross / d.msrp_gross - 1) * 1000) / 10;
  }
  if (col === 'outreach') {
    d.id = page.id;
    if (d.dealer && idx) d.dealer = idx.dealerByPid[d.dealer] || d.dealer;
    if (!d.cars && idx) {
      const ids = (page.properties?.Cars?.relation || []).map(r => idx.vehicleByPid[r.id]).filter(Boolean);
      if (ids.length) d.cars = ids.join(', ');
    }
  }
  return d;
}

/* ---------------- Notion HTTP ---------------- */
function bad(msg, status = 400, code) { const e = new Error(msg); e.status = status; if (code) e.code = code; return e; }
async function notion(env, method, path, body) {
  const token = env.DESK_NOTION_TOKEN || env.NOTION_TOKEN;
  if (!token) throw bad('The desk is not connected to Notion yet (DESK_NOTION_TOKEN is missing).', 503);
  for (let attempt = 0; ; attempt++) {
    const r = await fetch(NOTION + path, {
      method,
      headers: { Authorization: `Bearer ${token}`, 'Notion-Version': NOTION_VERSION, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (r.status === 429 && attempt < 3) { await new Promise(res => setTimeout(res, (Number(r.headers.get('Retry-After')) || 1) * 1000)); continue; }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw bad(`Notion: ${j.message || r.status}`, r.status === 404 ? 404 : 502);
    return j;
  }
}
async function queryAll(env, ds) {
  const out = []; let cursor;
  do {
    const j = await notion(env, 'POST', `/data_sources/${ds}/query`, { page_size: 100, ...(cursor ? { start_cursor: cursor } : {}) });
    out.push(...j.results.filter(p => !p.in_trash && !p.archived)); cursor = j.has_more ? j.next_cursor : null;
  } while (cursor);
  return out;
}

/* ---------------- data snapshot ----------------
 * Reads never wait on Notion (except the very first load ever):
 * 1. desk_snap (D1, gzipped) – a full copy of the three Notion databases, refreshed in the background
 *    every 30 s by ONE worker at a time (desk_lock), so many users never hammer Notion.
 * 2. desk_patch (D1) – every write made through the desk is stored here at once as the finished record,
 *    and laid over the copy on every read, so a saved activity shows for everyone straight away.
 *    Patches older than the last refresh are removed (Notion has them by then).
 * 3. per-isolate memory, re-used as long as the D1 version (copy time + last patch no.) is unchanged –
 *    checking it is one tiny D1 query. */
let memo = null; // per-isolate: { st, ps, base, data }
let refreshing = null; // per-isolate background refresh in flight
let TABLES = false;
const SNAP_REFRESH_MS = 30 * 1000;
const LOCK_MS = 90 * 1000; // a refresh never takes this long; a crashed one frees the lock after this
const SNAP_CHUNK = 900000; // D1 strings are capped at 2 MB; split the copy into parts
// The copy is stored gzipped + base64 (the JSON is ~1.2 MB, gzipped ~8x smaller): less to pull from D1 per load.
async function gz(str) { return new Uint8Array(await new Response(new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); }
async function gunz(bytes) { return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); }
function toB64(b) { let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); }
function fromB64(str) { const s = atob(str), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
async function ensureTables(env) {
  if (TABLES) return;
  await env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS desk_snap (part INTEGER PRIMARY KEY, t INTEGER NOT NULL, data TEXT NOT NULL)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS desk_patch (seq INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER NOT NULL, col TEXT NOT NULL, id TEXT NOT NULL, doc TEXT)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS desk_lock (name TEXT PRIMARY KEY, until INTEGER NOT NULL)'),
    env.DB.prepare("INSERT OR IGNORE INTO desk_lock (name, until) VALUES ('refresh', 0)"),
  ]);
  TABLES = true;
}
async function readSnap(env) {
  const rows = (await env.DB.prepare('SELECT part, t, data FROM desk_snap ORDER BY part').all()).results || [];
  if (!rows.length) return null;
  const t = rows[0].t; if (rows.some(r => r.t !== t)) return null; // half-written copy: ignore it
  if (t <= 0) return null; // old-style "stale" marker
  try { return { t, data: JSON.parse(await gunz(fromB64(rows.map(r => r.data).join('')))) }; } catch (e) { return null; }
}
async function writeSnap(env, t, data) {
  const s = toB64(await gz(JSON.stringify(data))), parts = [];
  try { await dailyBackup(env, t, s); } catch (e) { /* a backup problem never blocks the desk */ }
  for (let i = 0; i < s.length; i += SNAP_CHUNK) parts.push(s.slice(i, i + SNAP_CHUNK));
  await env.DB.batch([env.DB.prepare('DELETE FROM desk_snap'), ...parts.map((p, i) => env.DB.prepare('INSERT INTO desk_snap (part, t, data) VALUES (?, ?, ?)').bind(i, t, p))]);
}
async function version(env) {
  const r = await env.DB.prepare('SELECT (SELECT t FROM desk_snap ORDER BY part LIMIT 1) AS st, (SELECT COALESCE(MAX(seq), 0) FROM desk_patch) AS ps').first();
  return { st: (r && r.st) || 0, ps: (r && r.ps) || 0 };
}
async function fetchAll(env) {
  const [vp, dp, op] = await Promise.all([queryAll(env, DS.vehicles), queryAll(env, DS.dealers), queryAll(env, DS.outreach)]);
  const idx = { dealerByPid: {}, vehicleByPid: {}, dealerPid: {}, vehiclePid: {}, vehicleCat: {} };
  const vehicles = vp.map(p => pageToDoc('vehicles', p)).filter(d => d.id);
  const dealers = dp.map(p => pageToDoc('dealers', p)).filter(d => d.id);
  vehicles.forEach(d => { idx.vehicleByPid[d._pid] = d.id; idx.vehiclePid[d.id] = d._pid; (idx.vehicleCat[d.category] ||= []).push(d._pid); });
  dealers.forEach(d => { idx.dealerByPid[d._pid] = d.id; idx.dealerPid[d.id] = d._pid; });
  const outreach = op.map(p => pageToDoc('outreach', p, idx));
  return { vehicles, dealers, outreach, idx };
}
/** Lay the desk's own recent writes over the copy (never mutates `base`). */
function overlay(base, rows) {
  if (!rows.length) return base;
  const d = { ...base, vehicles: [...base.vehicles], dealers: [...base.dealers], outreach: [...base.outreach],
    idx: { ...base.idx, dealerByPid: { ...base.idx.dealerByPid }, dealerPid: { ...base.idx.dealerPid }, vehicleByPid: { ...base.idx.vehicleByPid }, vehiclePid: { ...base.idx.vehiclePid } } };
  for (const r of rows) {
    const list = d[r.col]; if (!list) continue;
    const i = list.findIndex(x => x.id === r.id);
    if (r.doc == null) { if (i >= 0) list.splice(i, 1); continue; }
    let doc; try { doc = JSON.parse(r.doc); } catch (e) { continue; }
    if (i >= 0) list[i] = doc; else list.push(doc);
    if (r.col === 'dealers' && doc._pid) { d.idx.dealerByPid[doc._pid] = doc.id; d.idx.dealerPid[doc.id] = doc._pid; }
    if (r.col === 'vehicles' && doc._pid) { d.idx.vehicleByPid[doc._pid] = doc.id; d.idx.vehiclePid[doc.id] = doc._pid; }
  }
  return d;
}
async function patchesAfter(env, seq) {
  return (await env.DB.prepare('SELECT seq, col, id, doc FROM desk_patch WHERE seq > ? ORDER BY seq').bind(seq || 0).all()).results || [];
}
/** Store a write made through the desk so every reader sees it at once (doc = null → removed). */
async function recordPatch(env, col, id, doc) {
  if (!env.DB || !id) return;
  try { await ensureTables(env); await env.DB.prepare('INSERT INTO desk_patch (t, col, id, doc) VALUES (?, ?, ?, ?)').bind(Date.now(), col, id, doc == null ? null : JSON.stringify(doc)).run(); } catch (e) {}
  memo = null;
}
/** Notion page write + patch in one step; returns the finished record. */
async function writePage(env, col, method, path, body, idx) {
  // The test desks (dev.caradvance.*, *.pages.dev) share Notion with the live desk, so they only read it (28 Nov 2026)
  if (env.DESK_READONLY) throw bad(READONLY_MSG, 403);
  const page = await notion(env, method, path, body);
  const doc = pageToDoc(col, page, idx);
  if (body && body.in_trash) await recordPatch(env, col, doc.id, null); else await recordPatch(env, col, doc.id, doc);
  return doc;
}
async function tryLock(env) {
  const now = Date.now();
  const r = await env.DB.prepare("UPDATE desk_lock SET until = ? WHERE name = 'refresh' AND until < ?").bind(now + LOCK_MS, now).run();
  return !!(r && r.meta && r.meta.changes === 1);
}
async function refreshAll(env) {
  const start = Date.now();
  try {
    const data = await fetchAll(env);
    if (env.DB) {
      await writeSnap(env, Date.now(), data);
      // these writes were finished before we started reading Notion, so the copy has them now
      await env.DB.prepare('DELETE FROM desk_patch WHERE t < ?').bind(start - 5000).run();
    }
    memo = null;
    return data;
  } finally {
    if (env.DB) { try { await env.DB.prepare("UPDATE desk_lock SET until = 0 WHERE name = 'refresh'").run(); } catch (e) {} }
  }
}
/** Ask for a background refresh now (after changes Notion makes on its own, e.g. formulas). */
async function refreshSoon(env, ctx) {
  if (!env.DB || refreshing) return;
  try { await ensureTables(env); if (!(await tryLock(env))) return; } catch (e) { return; }
  refreshing = refreshAll(env).catch(() => {}).finally(() => { refreshing = null; });
  if (ctx && ctx.waitUntil) ctx.waitUntil(refreshing);
}
async function loadAll(env, ctx /*, fresh: no longer needed – every read checks the D1 version */) {
  if (!env.DB) { // no D1 (local preview): Notion with a short memory cache
    if (memo && memo.data && Date.now() - memo.st < CACHE_SECONDS * 1000) return memo.data;
    const data = await fetchAll(env); memo = { st: Date.now(), ps: 0, base: data, data }; return data;
  }
  await ensureTables(env);
  const v = await version(env);
  if (memo && memo.st === v.st && memo.ps === v.ps) { /* unchanged */ }
  else if (memo && memo.st === v.st && v.st) { // only new writes since: lay them over what we have
    memo = { ...memo, ps: v.ps, data: overlay(memo.data, await patchesAfter(env, memo.ps)) };
  } else {
    let snap = null; try { snap = await readSnap(env); } catch (e) {}
    if (!snap) { // first load ever (or broken copy): read Notion now, one worker at a time
      if (await tryLock(env)) await refreshAll(env);
      else { for (let i = 0; i < 40 && !(snap = await readSnap(env).catch(() => null)); i++) await new Promise(r => setTimeout(r, 250)); }
      if (!snap) snap = await readSnap(env).catch(() => null);
      if (!snap) { const data = await fetchAll(env); return data; }
    }
    const rows = await patchesAfter(env, 0);
    const ps = rows.length ? rows[rows.length - 1].seq : 0;
    memo = { st: snap.t, ps: Math.max(ps, v.ps), base: snap.data, data: overlay(snap.data, rows) };
  }
  if (Date.now() - memo.st > SNAP_REFRESH_MS) await refreshSoon(env, ctx);
  return memo.data;
}
/** Version tag of what loadAll returns — lets the page skip downloading unchanged data. */
let PUB_REFRESHING = false; // one background rebuild of the public list at a time per worker
const memoVersion = () => (memo ? memo.st + '.' + memo.ps : '');

/* ---------------- who is signed in (staff login: /admin/, ca_session cookie) ---------------- */
function cookie(request, name) {
  for (const part of (request.headers.get('Cookie') || '').split(';')) {
    const k = part.indexOf('='); if (k > 0 && part.slice(0, k).trim() === name) return decodeURIComponent(part.slice(k + 1).trim());
  }
  return null;
}
/** users.desk_access (0/1): who may open the Sales Desk. Added on first use, so no separate migration is needed. */
let DESK_COL = false;
export async function ensureDeskColumn(env) {
  if (DESK_COL || !env.DB) return;
  try { await env.DB.prepare('ALTER TABLE users ADD COLUMN desk_access INTEGER DEFAULT 0').run(); } catch (e) { /* already there */ }
  // users.desk_markets: which country sites the account may use the Sales Desk on, e.g. "sk,cz". Empty/NULL = every site.
  try { await env.DB.prepare('ALTER TABLE users ADD COLUMN desk_markets TEXT').run(); } catch (e) { /* already there */ }
  DESK_COL = true;
}

/** Sales Desk market of a host: caradvance.sk → sk, dev.caradvance.cz → cz, dev-pl.….pages.dev → pl; everything else → hu. */
export const DESK_MARKETS = ['hu', 'sk', 'cz', 'pl', 'ch', 'eu'];
export function deskMarketOf(host) {
  const h = String(host || '').toLowerCase();
  let m = /(?:^|\.)caradvance\.(hu|sk|cz|pl|ch|eu)$/.exec(h); if (m) return m[1];
  m = /^dev-(hu|sk|cz|pl|ch|eu)\./.exec(h); if (m) return m[1];
  return 'hu';
}
/** "SK, cz ,xx" → "sk,cz" (only known markets); empty → null (= every site). */
export function cleanMarkets(v) {
  const list = (Array.isArray(v) ? v : String(v || '').split(/[\s,;]+/)).map(x => String(x).trim().toLowerCase()).filter(x => DESK_MARKETS.includes(x));
  return list.length ? [...new Set(list)].join(',') : null;
}

export async function whoAmI(request, env) {
  if (env.DESK_DEV_NO_ACCESS === '1') return { email: request.headers.get('x-dev-email') || 'dev@localhost', name: 'Dev' };
  const token = cookie(request, 'ca_session');
  if (!token || !env.DB) throw bad('Sign-in required.', 401, 'no_session'); // definite: the page shows the public list at once
  await ensureDeskColumn(env);
  const row = await env.DB.prepare('SELECT u.email, u.name, u.role, u.desk_access, u.desk_markets, s.expires_at FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?').bind(token).first();
  if (!row || new Date(row.expires_at + 'Z').getTime() < Date.now()) throw bad('Sign-in required.', 401, 'expired');
  // Only the people given Sales Desk access (Admin → Felhasználók → "Sales Desk"), and every "Csak Sales Desk" account.
  if (!(row.role === 'sales_desk' || Number(row.desk_access) === 1)) throw bad('This account has no access to the Sales Desk.', 403);
  // Country limit (Admin → Felhasználók → "Országok"): e.g. "sk,cz" = only on caradvance.sk and caradvance.cz.
  const allowed = cleanMarkets(row.desk_markets);
  if (allowed && !allowed.split(',').includes(deskMarketOf(new URL(request.url).hostname))) throw bad('This account can use the Sales Desk only on: ' + allowed.toUpperCase().split(',').join(', ') + '.', 403);
  return { email: row.email, name: row.name, role: row.role };
}

/* ---------------- writes ---------------- */
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null) || String(a ?? '') === String(b ?? '');
function toProps(col, data, idx) {
  const props = {};
  for (const [k, v] of Object.entries(data)) {
    const m = MAP[col][k]; if (!m) continue;
    const [prop, type] = m;
    if (type === 'dealer_rel') { const pid = idx.dealerPid[v]; if (v && !pid) throw bad(`Unknown dealer "${v}"`); props[prop] = { relation: pid ? [{ id: pid }] : [] }; continue; }
    const w = writeProp(type, v); if (w) props[prop] = w;
  }
  if (col === 'outreach' && 'cars' in data) props.Cars = { relation: carsToRelation(data.cars, idx) };
  return props;
}
function carsToRelation(text, idx) {
  const pids = new Set(); const s = String(text || '');
  for (const id of s.match(/\b(?:P1|P2|S26|V)-\d{1,2}\b/gi) || []) { const pid = idx.vehiclePid[id.toUpperCase()]; if (pid) pids.add(pid); }
  for (const [cat, list] of Object.entries(idx.vehicleCat)) if (cat && s.toLowerCase().includes(cat.toLowerCase())) list.forEach(p => pids.add(p));
  return [...pids].slice(0, 100).map(id => ({ id }));
}

async function write(env, ctx, me, body) {
  const { op, path, data = {}, prev = {} } = body || {};
  const [col, docId] = String(path || '').split('/');
  if (!MAP[col] || !docId) throw bad('Unknown record.');
  if (col === 'vehicles' && !canPrice(me)) {
    const locked = Object.keys(data).filter(k => PRICE_FIELDS.includes(k));
    if (locked.length) throw bad('Only Alexander, Tamás, Marc or an admin can change prices.', 403, 'price_locked');
  }
  const all = await loadAll(env, ctx);
  const list = all[col];
  let cur = list.find(d => d.id === docId);

  if (op === 'delete') {
    if (!cur) return { ok: true };
    if (col !== 'outreach') throw bad('Cars and dealers can only be removed in Notion.', 403);
    await notion(env, 'PATCH', `/pages/${cur._pid}`, { in_trash: true });
    await recordPatch(env, col, docId, null); return { ok: true };
  }

  if (cur && (op === 'update' || op === 'set')) {
    // check against this one record as it is in Notion right now (one small request, not the whole database)
    try { cur = pageToDoc(col, await notion(env, 'GET', `/pages/${cur._pid}`), all.idx); } catch (e) { if (e.status === 404) throw bad('This record was removed in Notion.', 404); }
    const changed = Object.keys(data).filter(k => k in prev && !same(cur[k], prev[k]));
    if (changed.length) { const e = bad('Someone else changed this while you were editing. The latest version is now shown — check it and save again.', 409); e.current = cur; e.fields = changed; throw e; }
    if (col === 'vehicles' && 'dealer_net' in data && !('dealer_gross' in data) && (cur.dealer_gross == null || cur.b2c_generated || Math.abs(Number(cur.dealer_gross) - b2c(cur.dealer_net)) <= 1))
      data.dealer_gross = data.dealer_net == null || data.dealer_net === '' ? null : b2c(data.dealer_net);
    if (col === 'vehicles' && cur.b2c_generated && !('dealer_gross' in data)) data.dealer_gross = cur.dealer_gross; // write the generated B2C into Notion
    const props = toProps(col, data, all.idx);
    if (col === 'vehicles' && ('dealer_net' in data || 'dealer_gross' in data) && (!same(cur.dealer_net, data.dealer_net ?? cur.dealer_net) || !same(cur.dealer_gross, data.dealer_gross ?? cur.dealer_gross)))
      await logManualPrice(env, cur.id, data.dealer_net ?? cur.dealer_net, data.dealer_gross ?? cur.dealer_gross, me.name || nameOf(me.email));
    if (col === 'outreach' && !data.member && !cur.member) props['Team member'] = writeProp('text', me.name || nameOf(me.email));
    if (!Object.keys(props).length) return { ok: true, doc: cur };
    return { ok: true, doc: await writePage(env, col, 'PATCH', `/pages/${cur._pid}`, { properties: props }, all.idx) };
  }

  // create
  if (col === 'vehicles') throw bad('New cars are added in Notion.', 403);
  if (col === 'dealers' && all.dealers.some(d => d.id === docId)) throw bad('A dealer with this ID already exists.', 409);
  const full = col === 'dealers' ? { ...data, id: docId, status: data.status || 'New' } : { ...data };
  if (col === 'outreach' && !full.member) full.member = me.name || nameOf(me.email);
  const props = toProps(col, full, all.idx);
  if (col === 'outreach') {
    const nt = String(full.notes || ''), buyer = (nt.match(/^Company:\s*(.+)$/m) || nt.match(/^Name:\s*(.+)$/m) || [])[1];
    const dn = all.dealers.find(d => d.id === full.dealer)?.name || buyer || full.dealer || 'dealer';
    props.Summary = writeProp('title', full.outcome === 'Sold' ? `Sold — ${full.cars || ''} — ${dn}` : `${full.outcome || full.channel || 'Contact'} — ${dn}`);
    props.Direction ||= writeProp('select', 'Outgoing');
  }
  return { ok: true, doc: await writePage(env, col, 'POST', '/pages', { parent: { type: 'data_source_id', data_source_id: DS[col] }, properties: props }, all.idx) };
}
const nameOf = email => { const n = (email || '').split('@')[0].split(/[._-]/)[0]; return n ? n[0].toUpperCase() + n.slice(1) : ''; };

/* ---------------- entry ---------------- */
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
/* ---------------- offers from the car page (no login needed) ----------------
 * Saved to the Contact log in Notion (Channel: Website, Direction: Incoming, Outcome: Offer received),
 * so the team sees them in the desk's activity list. Rate-limited per IP; a hidden "website" field catches bots. */
async function offerRateOk(env, ip) {
  if (!env.DB) return true;
  const now = Math.floor(Date.now() / 1000), key = 'offer:' + ip;
  try {
    await env.DB.prepare('CREATE TABLE IF NOT EXISTS desk_rate (k TEXT PRIMARY KEY, n INTEGER NOT NULL, win INTEGER NOT NULL)').run();
    const row = await env.DB.prepare('SELECT n, win FROM desk_rate WHERE k = ?').bind(key).first();
    if (!row || now - row.win > 3600) { await env.DB.prepare('INSERT INTO desk_rate (k, n, win) VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET n = 1, win = excluded.win').bind(key, now).run(); return true; }
    if (row.n >= 8) return false;
    await env.DB.prepare('UPDATE desk_rate SET n = n + 1 WHERE k = ?').bind(key).run();
    return true;
  } catch (e) { return true; }
}
async function makeOffer(request, env, ctx) {
  const url = new URL(request.url);
  if (request.headers.get('Origin') && new URL(request.headers.get('Origin')).host !== url.host) return json({ error: 'Cross-site request refused.' }, 403);
  const b = await request.json().catch(() => null);
  if (!b || typeof b !== 'object') return json({ error: 'bad_request' }, 400);
  if (b.website) return json({ ok: true }); // bot trap
  const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, n);
  const name = str(b.name, 100), company = str(b.company, 120), email = str(b.email, 160).toLowerCase(), msg = str(b.message, 1500);
  let phone = str(b.phone, 40); const dial = str(b.dial, 6).replace(/[^\d+]/g, '');
  if (phone && !/^(\+|00)/.test(phone) && /^\+\d{1,4}$/.test(dial)) phone = dial + ' ' + phone.replace(/^0+/, '');
  const type = b.type === 'b2c' ? 'b2c' : b.type === 'b2b' ? 'b2b' : '';
  const price = Math.round(Number(String(b.price ?? '').replace(/[^\d.,]/g, '').replace(',', '.')));
  if (name.length < 2) return json({ error: 'name' }, 400);
  if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/.test(email) && phone.replace(/\D/g, '').length < 6) return json({ error: 'contact' }, 400);
  if (!type) return json({ error: 'type' }, 400);
  if (!(price > 0 && price < 10000000)) return json({ error: 'price' }, 400);
  if (!(await offerRateOk(env, request.headers.get('cf-connecting-ip') || 'x'))) return json({ error: 'too_many' }, 429);
  let car, all;
  try { all = await loadAll(env, ctx); car = all.vehicles.find(v => v.id === str(b.car, 20)); } catch (e) { return json({ error: 'unavailable' }, 503); }
  if (!car || car.status === 'Sold') return json({ error: 'car' }, 400);
  const eurs = n => n == null || n === '' ? '—' : '€' + Math.round(Number(n)).toLocaleString('en-GB');
  const listed = type === 'b2b' ? `Dealer ${eurs(car.dealer_net)} (excl. VAT)` : `End customer ${eurs(car.dealer_gross)} (incl. 19% German VAT)`;
  const notes = [
    `OFFER: ${eurs(price)} — ${type === 'b2b' ? 'dealer / B2B' : 'private buyer / B2C'}`,
    `Car: ${car.id} · ${car.model || ''}`, `Listed: ${listed}`,
    `Name: ${name}`, company && `Company: ${company}`, email && `Email: ${email}`, phone && `Phone: ${phone}`,
    msg && `Message: ${msg}`, countryOf(url.hostname, b.lang) && `Country: ${countryOf(url.hostname, b.lang)}`, request.cf && request.cf.country && `Location: ${request.cf.country}`, `Sent from: ${url.hostname} (${str(b.lang, 5) || '—'})`,
  ].filter(Boolean).join('\n');
  const today = budDay(Date.now());
  const props = {
    Summary: writeProp('title', `Offer ${eurs(price)} — ${name}${company ? ' (' + company + ')' : ''} — ${car.id}`),
    Date: writeProp('date', today), 'Cars (as typed)': writeProp('text', car.id),
    Channel: writeProp('select', 'Website'), Direction: writeProp('select', 'Incoming'), Outcome: writeProp('select', 'Offer received'),
    'Next step': writeProp('text', 'Reply to the offer'), 'Follow-up': writeProp('date', today), Notes: writeProp('text', notes),
  };
  try { await writePage(env, 'outreach', 'POST', '/pages', { parent: { type: 'data_source_id', data_source_id: DS.outreach }, properties: props }, all.idx); }
  catch (e) { return json({ error: 'unavailable' }, 503); }
  return json({ ok: true });
}

/** Desk e-mails via Resend. Like the CRM: from sales@caradvance.hu (or CRM_EMAIL_FROM); if that domain is not verified
 *  in Resend, the same address on the already verified sending domain (LEAD_EMAIL_FROM's, e.g. send.caradvance.hu).
 *  Returns { ok, status, error }. */
export async function deskMail(env, mail) {
  if (!env.RESEND_API_KEY) return { ok: false, error: 'RESEND_API_KEY' };
  const post = from => fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ ...mail, from }) });
  let r = await post(env.CRM_EMAIL_FROM || 'CarAdvance <sales@caradvance.hu>');
  if (r.ok) return { ok: true };
  let err = String(await r.text().catch(() => r.status));
  const fb = ((env.CUSTOMER_EMAIL_FROM || env.LEAD_EMAIL_FROM || '').match(/@([^>\s]+)/) || [])[1];
  if (!env.CRM_EMAIL_FROM && fb && fb !== 'caradvance.hu' && /verif|domain/i.test(err)) {
    r = await post('CarAdvance <sales@' + fb + '>'); if (r.ok) return { ok: true };
    err = String(await r.text().catch(() => r.status));
  }
  return { ok: false, status: r.status, error: err.slice(0, 300) };
}


/* ---------------- daily backup of the Notion data (cars, dealers, activity) — 30 days ----------------
 * The first sync of each Budapest day keeps a copy (the same gzip as the desk copy). Notion's own trash only
 * helps with single deletions; with these, any day's state can be restored. Admins: GET /api/desk/backups,
 * GET /api/desk/backup?day=YYYY-MM-DD (JSON download). */
const BACKUP_DAYS = 30, BK_CHUNK = 1500000;
async function ensureBackup(env) {
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS desk_backup (day TEXT NOT NULL, part INTEGER NOT NULL, t INTEGER NOT NULL, data TEXT NOT NULL, PRIMARY KEY (day, part))').run();
}
async function dailyBackup(env, t, b64) {
  if (!env.DB || !b64) return;
  await ensureBackup(env);
  const day = budDay(t);
  if (await env.DB.prepare('SELECT 1 FROM desk_backup WHERE day = ? LIMIT 1').bind(day).first()) return;
  const parts = []; for (let i = 0; i < b64.length; i += BK_CHUNK) parts.push(b64.slice(i, i + BK_CHUNK));
  await env.DB.batch(parts.map((p, i) => env.DB.prepare('INSERT OR IGNORE INTO desk_backup (day, part, t, data) VALUES (?, ?, ?, ?)').bind(day, i, t, p)));
  await env.DB.prepare('DELETE FROM desk_backup WHERE day < ?').bind(budDay(t - BACKUP_DAYS * 86400000)).run();
}
async function backupList(env) {
  await ensureBackup(env);
  return ((await env.DB.prepare('SELECT day, MIN(t) AS t, SUM(LENGTH(data)) AS bytes FROM desk_backup GROUP BY day ORDER BY day DESC').all()).results || []);
}
async function backupRead(env, day) {
  await ensureBackup(env);
  const rows = (await env.DB.prepare('SELECT data FROM desk_backup WHERE day = ? ORDER BY part').bind(day).all()).results || [];
  if (!rows.length) return null;
  return JSON.parse(await gunz(fromB64(rows.map(r => r.data).join(''))));
}

/* ---------------- health check + e-mail alert ----------------
 * GET /api/desk/health?key=… (the mobile.de sync key). Reads Notion once, makes sure today's backup exists, and
 * reports: Notion reachable?, when the mobile.de check last ran, the backups. With &alert=1 it e-mails ALERT_EMAIL
 * (default tszeredi@gmail.com) about problems — the same problem at most once every 10 hours. */
const ALERT_DEFAULT = 'tszeredi@gmail.com';
async function deskHealth(env, ctx, url) {
  const out = { at: new Date().toISOString(), host: url.hostname, problems: [] };
  const t0 = Date.now();
  try { await notion(env, 'POST', `/data_sources/${DS.vehicles}/query`, { page_size: 1 }); out.notion_ms = Date.now() - t0; }
  catch (e) { out.problems.push('Notion is not reachable: ' + String(e && e.message || e).slice(0, 160)); }
  try { await loadAll(env, ctx); if (memo) out.snapshot_age_min = Math.round((Date.now() - memo.st) / 60000); } catch (e) { out.problems.push('The desk could not load its data: ' + String(e && e.message || e).slice(0, 160)); }
  try {
    await ensureStock(env);
    const r = await env.DB.prepare("SELECT MAX(CAST(json_extract(data, '$.checked_at') AS INTEGER)) AS t FROM desk_stocklist").first();
    out.mde_last = r && r.t ? new Date(Number(r.t)).toISOString() : null;
    const hours = r && r.t ? (Date.now() - Number(r.t)) / 3600000 : Infinity;
    out.mde_hours_ago = Number.isFinite(hours) ? Math.round(hours * 10) / 10 : null;
    if (hours > 14) out.problems.push(`The mobile.de check has not run for ${Number.isFinite(hours) ? Math.round(hours) + ' hours' : 'a long time'} (it should run at 6:37 and 18:37 on the Mac with the Claude app open).`);
  } catch (e) { out.problems.push('Could not read the mobile.de status.'); }
  try {
    // a sync now makes sure today's backup exists even when nobody opened the desk
    if (await tryLock(env).catch(() => false)) await refreshAll(env).catch(() => {});
    if (memo && memo.data && !(await env.DB.prepare('SELECT 1 FROM desk_backup WHERE day = ? LIMIT 1').bind(budDay(Date.now())).first().catch(() => null))) { await ensureBackup(env); await dailyBackup(env, Date.now(), toB64(await gz(JSON.stringify(memo.data)))); }
    const list = await backupList(env); out.backups = list.length; out.backup_last = list[0] ? list[0].day : null;
    if (!list.length || list[0].day < budDay(Date.now() - 36 * 3600000)) out.problems.push('No backup of the Notion data in the last day and a half.');
  } catch (e) { out.problems.push('Could not check the backups.'); }
  if (url.searchParams.get('test') === '1') out.problems.push('Teszt figyelmeztetés: ez csak próba, minden rendben (test alert, nothing is wrong).');
  out.ok = !out.problems.length;
  if (!out.ok && url.searchParams.get('alert') === '1' && env.DB) {
    await env.DB.prepare('CREATE TABLE IF NOT EXISTS desk_state (k TEXT PRIMARY KEY, v TEXT, t INTEGER)').run();
    const sig = out.problems.map(p => p.replace(/\d+/g, '#')).join('|');
    const last = await env.DB.prepare("SELECT v, t FROM desk_state WHERE k = 'alert'").first();
    if (!(last && last.v === sig && Date.now() - last.t < 10 * 3600000)) {
      const to = env.ALERT_EMAIL || ALERT_DEFAULT;
      const lines = out.problems.map(p => '• ' + p).join('\n');
      const r = await deskMail(env, { to: [to], subject: 'CarAdvance Sales Desk – figyelmeztetés / alert', text: `A Sales Desk ellenőrzése problémát talált (${url.hostname}):\n\n${lines}\n\n${new Date().toISOString()}`,
        html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:22px"><p><b>A Sales Desk ellenőrzése problémát talált</b> (${escH(url.hostname)}):</p><ul>${out.problems.map(p => '<li>' + escH(p) + '</li>').join('')}</ul><p style="color:#666">${new Date().toISOString()}</p></div>` });
      out.alerted = r.ok ? to : 'failed: ' + (r.error || r.status);
      if (r.ok) await env.DB.prepare("INSERT INTO desk_state (k, v, t) VALUES ('alert', ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, t = excluded.t").bind(sig, Date.now()).run();
    } else out.alerted = 'already sent';
  }
  return out;
}

/* ---------------- offers: accept / decline / send to Caradvance GmbH for a check (German email) ----------------
 * Env: DESK_CHECK_EMAIL  — who decides on offers (German email with one-click Annehmen / Ablehnen / Gegenangebot)
 *      RESEND_API_KEY    — email sending (already used by the CRM); CRM_EMAIL_FROM optional
 *      DESK_LINK_SECRET  — optional; signs the decision links (falls back to the Notion token) */
const VAT_F = 1 + VAT;
const CC_BY_TLD = { hu: 'HU', sk: 'SK', cz: 'CZ', pl: 'PL', ch: 'CH', de: 'DE', at: 'AT', ro: 'RO' };
const CC_BY_LANG = { hu: 'HU', sk: 'SK', cs: 'CZ', pl: 'PL', de: 'DE', en: '' };
const TEAM_DE = { hu: 'Ungarn', sk: 'Slowakei', cz: 'Tschechien', pl: 'Polen', ch: 'Schweiz', eu: 'Europa', ro: 'Rumänien' };
const COUNTRY_DE = { HU: 'Ungarn', SK: 'Slowakei', CZ: 'Tschechien', PL: 'Polen', CH: 'Schweiz', DE: 'Deutschland', AT: 'Österreich', RO: 'Rumänien' };
export function countryOf(host, lang) {
  const tld = String(host || '').split('.').pop().toLowerCase();
  return CC_BY_TLD[tld] || CC_BY_LANG[String(lang || '').toLowerCase()] || '';
}
export function parseOffer(o) {
  const n = String(o && o.notes || '');
  const f = k => { const m = n.match(new RegExp('^' + k + ':\\s*(.+)$', 'm')); return m ? m[1].trim() : ''; };
  const head = (n.match(/^OFFER:.*$/m) || [''])[0];
  const price = Number((head.match(/€\s*([\d.,]+)/) || [, ''])[1].replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.')) || null;
  const type = /B2B/.test(head) ? 'b2b' : /B2C/.test(head) ? 'b2c' : '';
  const sent = f('Sent from'); const sm = sent.match(/^(\S+)\s*\((\w*)\)/) || [];
  const country = (f('Country') || countryOf(sm[1], sm[2]) || '').toUpperCase();
  const car = (String(o && o.cars || '').match(/\b(?:P1|P2|S26|V)-\d{1,2}\b/i) || [''])[0].toUpperCase();
  return { price, type, net: price == null ? null : type === 'b2c' ? Math.round(price / VAT_F) : price, name: f('Name'), company: f('Company'), email: f('Email'), phone: f('Phone'), message: f('Message'), country, location: f('Location').toUpperCase(), car };
}
const isOffer = o => o && (/^OFFER:/m.test(o.notes || '') || (o.direction === 'Incoming' && o.channel === 'Website'));
function rankFor(all, offer) {
  const p = parseOffer(offer);
  const same = all.outreach.filter(isOffer).map(o => ({ o, p: parseOffer(o) })).filter(x => x.p.car === p.car && x.p.net != null && !/declined/i.test(x.o.outcome || ''));
  same.sort((a, b) => b.p.net - a.p.net);
  const rank = same.findIndex(x => x.o.id === offer.id) + 1;
  const inCountry = same.filter(x => x.p.country === p.country);
  return { rank, of: same.length, best: same[0] ? same[0].p.net : null, crank: inCountry.findIndex(x => x.o.id === offer.id) + 1, cof: inCountry.length };
}
const eurDe = n => n == null || n === '' ? '—' : Math.round(Number(n)).toLocaleString('de-DE') + ' €';
const escH = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
async function linkSig(env, id) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.DESK_LINK_SECRET || env.DESK_NOTION_TOKEN || 'x'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const s = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode('offer-check|' + id));
  return [...new Uint8Array(s)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
}
function germanCheck(offer, car, rk, base, sig, from) {
  // 2 lines: where the offer comes from · model + year · our price vs offer · link to the car · accept / reject
  const p = parseOffer(offer);
  const land = COUNTRY_DE[p.country] || p.country || '—';
  const net = p.type === 'b2b', vat = net ? 'netto' : 'brutto';
  const ours = net ? car.dealer_net : car.dealer_gross;
  const year = String(car.first_reg || '').replace(/^(\d{1,2})\//, '$1/') || '—';
  const carUrl = `${base}/sales/#car=${encodeURIComponent(car.id)}`;
  const dec = `${base}/api/desk/offer-decision?id=${encodeURIComponent(offer.id)}&sig=${sig}`;
  const l1 = `Angebot aus ${land}: ${car.model || ''} (EZ ${year}) – unser Preis ${eurDe(ours)} ${vat}, Angebot ${eurDe(p.price)} ${vat}.`;
  const by = from && from.name ? `Gesendet von ${from.name}${from.team ? ', ' + from.team : ''} · ` : '';
  const l2 = `${by}Fahrzeug: ${carUrl} · Annehmen/Ablehnen: ${dec}`;
  const subject = `Angebot ${car.id} aus ${land}: ${eurDe(p.price)} – annehmen?`;
  const btn = (t, d, bg) => `<a href="${dec}&d=${d}" style="display:inline-block;margin:0 6px 0 0;padding:8px 18px;border-radius:999px;background:${bg};color:#fff;font-weight:bold;text-decoration:none">${t}</a>`;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:24px;color:#141519">Angebot aus <b>${escH(land)}</b>: <a href="${carUrl}" style="color:#e30613;font-weight:bold">${escH(car.model || '')} (EZ ${escH(year)})</a> – unser Preis ${eurDe(ours)} ${vat}, Angebot <b>${eurDe(p.price)} ${vat}</b>.${from && from.name ? `<div style="margin-top:4px;font-size:13px;color:#5a6270">Gesendet von <b style="color:#141519">${escH(from.name)}</b>${from.team ? ' · ' + escH(from.team) : ''}</div>` : ''}<div style="margin-top:8px">${btn('Annehmen', 'accept', '#15803d')}${btn('Ablehnen', 'decline', '#b91c1c')}</div></div>`;
  return { subject, text: l1 + '\n' + l2, html };
}
const todayIso = () => budDay(Date.now());
async function setOutcome(env, offer, outcome, next, line, idx) {
  const notes = [String(offer.notes || '').trim(), `[${todayIso()}] ${line}`].filter(Boolean).join('\n');
  if (!idx) idx = (await loadAll(env)).idx;
  await writePage(env, 'outreach', 'PATCH', `/pages/${offer._pid || offer.id}`, { properties: {
    Outcome: writeProp('select', outcome), 'Next step': writeProp('text', next), 'Follow-up': writeProp('date', todayIso()), Notes: writeProp('text', notes) } }, idx);
}
/* Accepting an offer puts the car "Under offer" (reserved for that buyer); declining the accepted offer frees it again. */
async function carForOffer(env, all, offer, accepted) {
  const p = parseOffer(offer); const car = all.vehicles.find(v => v.id === p.car); if (!car) return;
  const who = [p.name, p.company && '(' + p.company + ')', p.country && '· ' + p.country].filter(Boolean).join(' ');
  if (accepted) {
    await writePage(env, 'vehicles', 'PATCH', `/pages/${car._pid}`, { properties: { Status: writeProp('select', 'Under offer'), 'Status changed': writeProp('date', todayIso()), 'Reserved for': writeProp('text', who) } });
  } else if (car.status === 'Under offer' && String(car.reserved_for || '').startsWith(p.name || '\u0000')) {
    await writePage(env, 'vehicles', 'PATCH', `/pages/${car._pid}`, { properties: { Status: writeProp('select', 'Available'), 'Status changed': writeProp('date', todayIso()), 'Reserved for': writeProp('text', '') } });
  }
}
async function offerAction(request, env, ctx, me) {
  const b = await request.json().catch(() => ({}));
  const all = await loadAll(env, ctx);
  const offer = all.outreach.find(o => o.id === b.id);
  if (!offer || !isOffer(offer)) throw bad('Offer not found.', 404);
  const who = me.name || nameOf(me.email);
  const p = parseOffer(offer);
  if (b.action === 'accept') { await setOutcome(env, offer, 'Offer accepted', 'Confirm to the buyer', `Accepted by ${who}`); await carForOffer(env, all, offer, true); return { ok: true }; }
  if (b.action === 'decline') { await setOutcome(env, offer, 'Offer declined', 'Tell the buyer', `Declined by ${who}`); await carForOffer(env, all, offer, false); return { ok: true }; }
  if (b.action !== 'check' && b.action !== 'preview') throw bad('Unknown action.');
  const car = all.vehicles.find(v => v.id === p.car);
  if (!car) throw bad('The car of this offer was not found.', 404);
  const cat = await fetch(new URL('/sales/catalogue.json', request.url)).then(r => r.ok ? r.json() : {}).catch(() => ({}));
  const ex = cat[car.id] || {}; const photo = [...(ex.real_photos || []), ...(ex.photos || [])][0];
  const base = new URL(request.url).origin;
  const mk = deskMarketOf(new URL(request.url).hostname);
  const team = `Team ${TEAM_DE[mk] || mk.toUpperCase()} (caradvance.${mk})`;
  const mail = germanCheck(offer, { ...car, photo }, rankFor(all, offer), base, await linkSig(env, offer.id), { name: who, team });
  // Default decision maker: Alexander (has the authority to accept) — his email from Kapcsolat contacts, else DESK_CHECK_EMAIL
  let alex = '';
  if (env.DB) { try { await ensureMsg(env); const r = await env.DB.prepare("SELECT email FROM desk_contacts WHERE k = 'alexander'").first(); alex = (r && r.email) || ''; } catch (e) {} }
  const to = String(b.to || alex || env.DESK_CHECK_EMAIL || '').trim();
  if (b.action === 'preview') return { ok: true, to, toName: 'Alexander', subject: mail.subject, text: mail.text, html: mail.html, ready: !!(env.RESEND_API_KEY && to) };
  if (b.manual) { await setOutcome(env, offer, 'Sent for check', 'Waiting for the decision', `Sent for check by ${who} (own email)`); return { ok: true }; }
  if (!env.RESEND_API_KEY || !to) return { ok: false, manual: true, to, subject: mail.subject, text: mail.text, why: !env.RESEND_API_KEY ? 'RESEND_API_KEY' : 'DESK_CHECK_EMAIL' };
  const r = await deskMail(env, { to: to.split(',').map(s => s.trim()).filter(Boolean), reply_to: me.email || undefined, subject: mail.subject, html: mail.html, text: mail.text });
  if (!r.ok) throw bad('The email could not be sent (' + (r.status || r.error) + ').', 502);
  await setOutcome(env, offer, 'Sent for check', 'Waiting for the decision', `Sent for check to ${to} by ${who}`);
  return { ok: true, sent: true, to };
}
/* One-click decision page for the German contact. GET shows the choice (link scanners never decide), POST records it. */
async function offerDecision(request, env, ctx) {
  const url = new URL(request.url);
  const id = url.searchParams.get('id') || '', sig = url.searchParams.get('sig') || '';
  const page = (body, st = 200) => new Response(`<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>CarAdvance – Angebot</title>
<style>body{font-family:Arial,Helvetica,sans-serif;background:#f4f5f7;color:#141519;margin:0;padding:24px}main{max-width:560px;margin:0 auto;background:#fff;border-radius:20px;padding:24px}h1{font-size:20px;margin:0 0 6px}.s{color:#6b7280}.big{font-size:26px;font-weight:bold;margin:10px 0}button{border:0;border-radius:999px;padding:13px 20px;font-weight:bold;font-size:15px;color:#fff;cursor:pointer;margin:0 8px 8px 0}.a{background:#15803d}.d{background:#b91c1c}.c{background:#141519}input,textarea{width:100%;box-sizing:border-box;border:1px solid #d1d5db;border-radius:12px;padding:11px;font-size:15px;margin:6px 0 10px}.ok{background:#ecfdf3;border-radius:14px;padding:14px;font-weight:bold}</style></head><body><main>${body}</main></body></html>`,
    { status: st, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
  if (!id || sig !== await linkSig(env, id)) return page('<h1>Link ungültig</h1><p class="s">Dieser Link ist nicht (mehr) gültig.</p>', 403);
  const all = await loadAll(env, ctx);
  const offer = all.outreach.find(o => o.id === id);
  if (!offer) return page('<h1>Angebot nicht gefunden</h1>', 404);
  const p = parseOffer(offer); const car = all.vehicles.find(v => v.id === p.car) || { id: p.car };
  const head = `<h1><a href="/sales/#car=${encodeURIComponent(car.id)}" style="color:#141519">${escH(car.model || '')}</a> · ${escH(car.id)}</h1><div class="s">Händlerpreis ${eurDe(car.dealer_net)} netto · Endkundenpreis ${eurDe(car.dealer_gross)} brutto</div>
<div class="big">${eurDe(p.price)}</div><div class="s">${p.type === 'b2b' ? 'Händlerangebot (netto)' : 'Privatkunde (brutto)'} · ${escH(COUNTRY_DE[p.country] || p.country || '')}</div>
<p class="s">Aktueller Status: <b>${escH(offer.outcome || '—')}</b></p>`;
  if (request.method === 'POST') {
    const f = await request.formData();
    const d = f.get('d'); const cp = String(f.get('price') || '').replace(/[^\d]/g, ''); const cm = String(f.get('comment') || '').slice(0, 800).trim();
    if (d === 'accept') { await setOutcome(env, offer, 'Offer accepted', 'Confirm to the buyer', 'Caradvance GmbH: Angebot angenommen' + (cm ? ' – ' + cm : '')); await carForOffer(env, all, offer, true); }
    else if (d === 'decline') { await setOutcome(env, offer, 'Offer declined', 'Tell the buyer', 'Caradvance GmbH: Angebot abgelehnt' + (cm ? ' – ' + cm : '')); await carForOffer(env, all, offer, false); }
    else if (d === 'counter' && cp) await setOutcome(env, offer, 'Counter offer', 'Send the counter offer to the buyer', `Caradvance GmbH: Gegenangebot ${eurDe(cp)}` + (cm ? ' – ' + cm : ''));
    else return page(head + '<p>Bitte einen Betrag für das Gegenangebot eingeben.</p>', 400);
    return page(head.replace(/Aktueller Status:.*<\/p>/, '') + `<p class="ok">Danke – Ihre Entscheidung wurde gespeichert${d === 'counter' ? ` (Gegenangebot ${eurDe(cp)})` : ''}.</p>`);
  }
  const d = url.searchParams.get('d');
  const form = (dd, label, cls, extra = '') => `<form method="post"><input type="hidden" name="d" value="${dd}">${extra}<textarea name="comment" rows="2" placeholder="Kommentar (optional)"></textarea><button class="${cls}">${label}</button></form>`;
  const body = d === 'counter' ? form('counter', 'Gegenangebot senden', 'c', `<label>Gegenangebot (€, ${p.type === 'b2b' ? 'netto' : 'brutto'})<input name="price" inputmode="numeric" required></label>`)
    : d === 'decline' ? form('decline', 'Angebot ablehnen', 'd') : d === 'accept' ? form('accept', 'Angebot annehmen', 'a')
    : `<form method="post" style="display:inline"><input type="hidden" name="d" value="accept"><button class="a">Annehmen</button></form><form method="post" style="display:inline"><input type="hidden" name="d" value="decline"><button class="d">Ablehnen</button></form>`;
  return page(head + body + `<p class="s" style="margin-top:14px">Andere Entscheidung: <a href="?id=${encodeURIComponent(id)}&sig=${sig}&d=accept">Annehmen</a> · <a href="?id=${encodeURIComponent(id)}&sig=${sig}&d=decline">Ablehnen</a> · <a href="?id=${encodeURIComponent(id)}&sig=${sig}&d=counter">Gegenangebot</a></p>`);
}

/* ---------------- Kapcsolat: internal messages between the team (D1) ----------------
 * desk_contacts: the people you can write to (Marc, Karoly, Alexander, Kevin by default; email/phone filled in later).
 * desk_msgs: one row per message. A message reaches a person by email (if known) or by their contact key. */
const DEFAULT_CONTACTS = [['marc', 'Marc Némethy', 'marc.nemethy@bhgeu.com', '+36706240563', 1], ['karoly', 'Tóth Károly', 'import@caradvance.de', '+36302146989', 2], ['alexander', 'Alexander Röther', 'a.roether@caradvance.de', '', 3], ['kevin', 'Kevin', '', '', 4],
  ['pavel', 'Pavel Horemuž', '', '+421915410555', 5], ['veronika', 'Veronika Diničová', '', '+421918700722', 6], ['andreas', 'Andreas Horemuž', '', '+421917222122', 7]];
// Who each site's Help page shows (people added later by an admin show on every site; PL/RO show everyone)
const CONTACT_MARKETS = { hu: ['marc', 'karoly'], sk: ['pavel', 'veronika', 'andreas'], cz: ['pavel', 'veronika', 'andreas'], eu: ['alexander', 'kevin'], ch: ['alexander', 'kevin'] };
const CONTACT_ROLE = { marc: 'CEO', karoly: 'Sales director', alexander: 'Managing director', pavel: 'Head of Slovakia & Czech Republic', veronika: 'Rental & sales', andreas: 'Rental & sales' };
const CONTACT_PHOTO = { marc: 1, karoly: 1, pavel: 1, veronika: 1, andreas: 1 };
let msgReady = false;
async function ensureMsg(env) {
  if (msgReady || !env.DB) return;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS desk_contacts (k TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT, phone TEXT, sort INTEGER DEFAULT 9)').run();
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS desk_msgs (id INTEGER PRIMARY KEY AUTOINCREMENT, created INTEGER NOT NULL, from_email TEXT NOT NULL, from_name TEXT, to_key TEXT NOT NULL, body TEXT NOT NULL, car TEXT, read_at INTEGER)').run();
  const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM desk_contacts').first();
  // add anyone missing (never overwrites what an admin saved); fill an empty email / phone from the defaults
  for (const c of DEFAULT_CONTACTS) {
    await env.DB.prepare('INSERT OR IGNORE INTO desk_contacts (k, name, email, phone, sort) VALUES (?, ?, ?, ?, ?)').bind(c[0], c[1], c[2] || null, c[3] || null, c[4]).run();
    if (c[2]) await env.DB.prepare("UPDATE desk_contacts SET email = ? WHERE k = ? AND (email IS NULL OR email = '')").bind(c[2], c[0]).run();
    if (c[3]) await env.DB.prepare("UPDATE desk_contacts SET phone = ? WHERE k = ? AND (phone IS NULL OR phone = '')").bind(c[3], c[0]).run();
  }
  await env.DB.prepare("UPDATE desk_contacts SET name = 'Marc Némethy' WHERE k = 'marc' AND name = 'Marc'").run();
  // Alexander checks offers (price-check emails go to him); fill his address only if nobody has saved one yet
  await env.DB.prepare("UPDATE desk_contacts SET email = 'a.roether@caradvance.de' WHERE k = 'alexander' AND (email IS NULL OR email = '')").run();
  msgReady = true;
}
const lc = s => String(s || '').trim().toLowerCase();
async function myKeys(env, me) {
  const rows = (await env.DB.prepare('SELECT k, email FROM desk_contacts').all()).results || [];
  const keys = new Set([lc(me.email)]);
  for (const r of rows) if (r.email && lc(r.email) === lc(me.email)) keys.add(r.k);
  return [...keys];
}
async function msgRoute(route, request, env, me) {
  if (!env.DB) throw bad('Messages are not available here.', 503);
  await ensureMsg(env);
  const mine = await myKeys(env, me);
  const ph = mine.map(() => '?').join(',');
  if (route === 'msg/list' && request.method === 'GET') {
    const msgs = (await env.DB.prepare(`SELECT id, created, from_email, from_name, to_key, body, car, read_at FROM desk_msgs WHERE to_key IN (${ph}) OR lower(from_email) = ? ORDER BY created DESC LIMIT 300`).bind(...mine, lc(me.email)).all()).results || [];
    const site = CONTACT_MARKETS[deskMarketOf(new URL(request.url).hostname)], known = new Set(DEFAULT_CONTACTS.map(c => c[0]));
    const talked = c => msgs.some(m => [c.k, lc(c.email)].includes(m.to_key) || [c.k, lc(c.email)].includes(lc(m.from_email)));
    const contacts = ((await env.DB.prepare('SELECT k, name, email, phone FROM desk_contacts ORDER BY sort, name').all()).results || [])
      .filter(c => !mine.includes(c.k) && (!site || site.includes(c.k) || !known.has(c.k) || talked(c)))
      .sort((a, b) => site ? (site.includes(b.k) - site.includes(a.k)) : 0)
      .map(c => ({ key: c.k, name: c.name, phone: c.phone || '', email: c.email || '', role: CONTACT_ROLE[c.k] || '', photo: CONTACT_PHOTO[c.k] ? `/sales/img/team/${c.k}.webp` : '' }));
    // people who wrote to me but are not in the list (e.g. an admin) can be answered too
    for (const m of msgs) if (mine.includes(m.to_key) && !contacts.some(c => lc(c.email) === lc(m.from_email) || c.key === lc(m.from_email)) && lc(m.from_email) !== lc(me.email))
      contacts.push({ key: lc(m.from_email), name: m.from_name || m.from_email, phone: '', email: m.from_email });
    const out = msgs.map(m => ({ id: m.id, at: m.created, from: m.from_name || m.from_email, fromEmail: m.from_email, to: m.to_key, body: m.body, car: m.car || '', mine: lc(m.from_email) === lc(me.email), unread: mine.includes(m.to_key) && !m.read_at }));
    return { me: { email: me.email, name: me.name || nameOf(me.email), role: me.role, keys: mine }, contacts, msgs: out, unread: out.filter(m => m.unread).length };
  }
  if (route === 'msg/send' && request.method === 'POST') {
    const b = await request.json().catch(() => ({}));
    const body = String(b.body || '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, 4000);
    const to = [...new Set((Array.isArray(b.to) ? b.to : [b.to]).map(lc).filter(Boolean))].slice(0, 10);
    if (!body) throw bad('Write a message first.');
    if (!to.length) throw bad('Choose who the message is for.');
    const car = String(b.car || '').toUpperCase().match(/^(?:P1|P2|S26|V)-\d{1,2}$/) ? String(b.car).toUpperCase() : '';
    const now = Math.floor(Date.now() / 1000);
    const contacts = (await env.DB.prepare('SELECT k, name, email FROM desk_contacts').all()).results || [];
    const mailed = [];
    for (const k of to) {
      const c = contacts.find(x => x.k === k);
      const key = c && c.email ? lc(c.email) : k; // deliver by email when we know it
      await env.DB.prepare('INSERT INTO desk_msgs (created, from_email, from_name, to_key, body, car) VALUES (?, ?, ?, ?, ?, ?)').bind(now, me.email, me.name || nameOf(me.email), key, body, car || null).run();
      if (env.RESEND_API_KEY && c && c.email) {
        const link = new URL('/sales/#contact', request.url).toString();
        const r = await deskMail(env, {
            to: [c.email], reply_to: me.email, subject: `Sales Desk – ${me.name || nameOf(me.email)}${car ? ' · ' + car : ''}`,
            text: `${body}\n\n${car ? 'Car: ' + car + '\n' : ''}Reply in the Sales Desk: ${link}`,
            html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:22px;color:#141519"><p><b>${escH(me.name || nameOf(me.email))}</b>${car ? ' · ' + escH(car) : ''}</p><p style="white-space:pre-wrap">${escH(body)}</p><p><a href="${link}">Reply in the Sales Desk</a></p></div>` }).catch(e => ({ ok: false, error: String(e && e.message || e) }));
        mailed.push({ to: c.name, ok: r.ok, error: r.ok ? undefined : r.error });
      }
    }
    return { ok: true, mailed };
  }
  if (route === 'msg/read' && request.method === 'POST') {
    const b = await request.json().catch(() => ({}));
    const ids = (Array.isArray(b.ids) ? b.ids : []).map(Number).filter(Boolean).slice(0, 300);
    if (ids.length) await env.DB.prepare(`UPDATE desk_msgs SET read_at = ? WHERE read_at IS NULL AND to_key IN (${ph}) AND id IN (${ids.map(() => '?').join(',')})`).bind(Math.floor(Date.now() / 1000), ...mine, ...ids).run();
    return { ok: true };
  }
  if (route === 'msg/contact' && request.method === 'POST') { // admins fill in email / phone
    if (me.role !== 'admin') throw bad('Only an admin can change contacts.', 403);
    const b = await request.json().catch(() => ({}));
    const k = lc(b.key).replace(/[^a-z0-9._@-]/g, '').slice(0, 60); if (!k) throw bad('Missing contact.');
    await env.DB.prepare('INSERT INTO desk_contacts (k, name, email, phone, sort) VALUES (?, ?, ?, ?, 9) ON CONFLICT(k) DO UPDATE SET name = excluded.name, email = excluded.email, phone = excluded.phone')
      .bind(k, String(b.name || k).slice(0, 80), lc(b.email).slice(0, 160) || null, String(b.phone || '').replace(/[^\d+]/g, '').slice(0, 20) || null).run();
    return { ok: true };
  }
  throw bad('Not found', 404);
}

/* ---------------- Stock list (master list + mobile.de comparison) — D1, signed-in users only ----------------
 * Purchase prices (EK), planned VK and fleet-system fields are returned to admins only.
 * Data loaded once into D1 (desk_stocklist) from the vehicle master list of 25 Nov 2026. */
async function ensureStock(env) {
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS desk_stocklist (id TEXT PRIMARY KEY, sort INTEGER, data TEXT NOT NULL, updated INTEGER)').run();
}
const STOCK_ADMIN_ONLY = ['ek', 'vk_plan', 'fleet_status', 'fleet_sales'];
/* Damages per car (from the fleet system, matched by VIN) — team only, never public. */
async function ensureDmg(env) { await env.DB.prepare('CREATE TABLE IF NOT EXISTS desk_damages (vin TEXT PRIMARY KEY, data TEXT NOT NULL, updated INTEGER)').run(); }
async function damagesList(env) {
  await ensureDmg(env);
  const rows = (await env.DB.prepare('SELECT vin, data, updated FROM desk_damages').all()).results || [];
  return { damages: Object.fromEntries(rows.map(r => [r.vin, JSON.parse(r.data)])), updated: rows.reduce((m, r) => Math.max(m, r.updated || 0), 0) };
}
async function stockList(env, me) {
  if (!env.DB) throw bad('Not available here.', 503);
  await ensureStock(env);
  const rows = (await env.DB.prepare('SELECT data, updated FROM desk_stocklist ORDER BY sort').all()).results || [];
  const admin = me.role === 'admin';
  const logs = await priceLogs(env);
  const cars = rows.map(r => { const d = JSON.parse(r.data); if (!admin) for (const k of STOCK_ADMIN_ONLY) delete d[k]; d.log = logs[d.id] || []; return d; });
  return { cars, admin, canPrice: !!priceMode(me), priceMode: priceMode(me), updated: rows.reduce((m, r) => Math.max(m, r.updated || 0), 0) };
}

/* Choosing the right price when the documents disagree (admins / sales managers). Optionally also sets the desk price in Notion. */
// Who can set stock-list prices (saved and copied to every page): changes are stored for real.
const PRICE_DECIDERS = ['a.roether@caradvance.de', 'tszeredi@gmail.com', 'marc.nemethy@bhgeu.com'];
// Testers: can try choosing / deleting prices to demo the flow, but nothing is stored (shows a "test mode" banner).
const PRICE_TESTERS = [];
// prices on a car (B2B, B2C, list, asking, minimum): only the price deciders and admins may change them
const PRICE_FIELDS = ['dealer_net', 'dealer_gross', 'msrp_gross', 'asking_price', 'min_price', 'mde_price'];
const canPrice = me => !!me && (me.role === 'admin' || PRICE_DECIDERS.includes(String(me.email || '').trim().toLowerCase()));
const priceMode = me => { const e = String((me && me.email) || '').trim().toLowerCase(); return (PRICE_DECIDERS.includes(e) || (me && me.role === 'admin')) ? 'live' : PRICE_TESTERS.includes(e) ? 'test' : null; };
// a price set by hand (admin override) — always a new dated entry in the price log, next to the mobile.de checks
async function logManualPrice(env, car, net, gross, who) {
  try { await ensurePriceLog(env); await env.DB.prepare("INSERT INTO desk_price_log (car, day, at, source, net, gross, km, ref) VALUES (?, ?, ?, 'manual', ?, ?, NULL, ?)").bind(String(car), budDay(Date.now()), Date.now(), net ?? null, gross ?? null, String(who || '')).run(); } catch (e) {}
}
async function stockChoosePrice(request, env, ctx, me) {
  const mode = priceMode(me);
  if (!mode) throw bad('Only Alexander, Tamás, Marc or an admin can change prices.', 403, 'price_locked');
  const b = await request.json().catch(() => ({}));
  await ensureStock(env);
  const row = await env.DB.prepare('SELECT data FROM desk_stocklist WHERE id = ?').bind(String(b.id || '')).first();
  if (!row) throw bad('Car not found.', 404);
  const d = JSON.parse(row.data);
  const who = me.name || nameOf(me.email), at = budDay(Date.now());
  if (b.withdraw != null) { // "No longer for sale": greys the car out of the price selection (and back)
    if (b.withdraw) d.off = { by: who, at }; else delete d.off;
    if (mode === 'live') await env.DB.prepare('UPDATE desk_stocklist SET data = ?, updated = ? WHERE id = ?').bind(JSON.stringify(d), Math.floor(Date.now() / 1000), d.id).run();
    if (me.role !== 'admin') for (const k of STOCK_ADMIN_ONLY) delete d[k];
    return { ok: true, car: d, test: mode === 'test' };
  }
  let deskTo = null; // B2B/B2C to write to the desk (Vehicles in Notion)
  if (b.lock != null) { // admin price stronger than mobile.de (on) — or back to the mobile.de price (off)
    if (b.lock) { d.lock = { by: who, at }; if (mode === 'live') await logManualPrice(env, d.id, d.net, d.gross, `${who} (locked over mobile.de)`); }
    else {
      delete d.lock;
      const ad = d.mde && Number(d.mde.price) > 0 ? Number(d.mde.price) : null;
      if (ad) {
        const gross = Math.round(ad * 100) / 100, net = Math.round(gross / (1 + VAT));
        if (Math.round(Number(d.net || 0)) !== net || Math.round(Number(d.gross || 0)) !== Math.round(gross)) {
          d.net = net; d.gross = gross; d.net_from = `mobile.de (${at})`; delete d.chosen;
          if (d.desk) deskTo = { net, gross };
        }
      }
      if (mode === 'live') await logManualPrice(env, d.id, d.net, d.gross, `${who} (back to mobile.de)`);
    }
  } else if (b.clear) { // delete the chosen price: back to the price the car had before anyone chose
    if (!d.chosen) { // in test mode the "chosen" price was never stored, so there is nothing to delete server-side — just tell the client the price is cleared
      if (mode === 'test') { if (me.role !== 'admin') for (const k of STOCK_ADMIN_ONLY) delete d[k]; return { ok: true, car: d, test: true }; }
      throw bad('No chosen price to delete.');
    }
    const o = d.chosen.orig || { net: d.chosen.prev, from: '' };
    if (d.chosen.deskPrev) deskTo = d.chosen.deskPrev;
    d.net = o.net; d.gross = o.net != null ? Math.round(o.net * (1 + VAT) * 100) / 100 : null; d.net_from = o.from || d.net_from; delete d.chosen; delete d.price_ok; delete d.lock;
    if (mode === 'live') await logManualPrice(env, d.id, d.net, d.gross, `${who} (reset)`);
  } else {
    const net = Math.round(Number(String(b.net).replace(/[^\d.]/g, '')) * 100) / 100;
    if (!(net > 1000 && net < 5000000)) throw bad('Enter a valid net price.');
    const orig = d.chosen ? (d.chosen.orig || { net: d.chosen.prev, from: '' }) : { net: d.net, from: d.net_from || '' };
    d.chosen = { by: who, at, prev: d.net, how: b.how === 'typed' ? 'typed' : 'document', orig, deskPrev: d.chosen && d.chosen.deskPrev };
    d.net = net; d.gross = Math.round(net * (1 + VAT) * 100) / 100; d.net_from = `Chosen by ${who} (${at})`; d.price_ok = true;
    if (b.lock !== false) d.lock = { by: who, at }; // an admin price wins over mobile.de by default (switchable)
    if (mode === 'live') await logManualPrice(env, d.id, net, d.gross, b.how === 'typed' ? who : `${who} (document)`);
    if (d.desk) deskTo = { net, gross: d.gross };
  }
  let desk = false;
  if (mode === 'live') {
    // the chosen price goes to every list: the stock list and the desk (B2B / B2C in Notion)
    if (deskTo && d.desk) {
      const all = await loadAll(env, ctx);
      const car = all.vehicles.find(v => v.id === d.desk);
      if (car) {
        if (!b.clear && b.lock == null && d.chosen && !d.chosen.deskPrev) d.chosen.deskPrev = { net: car.dealer_net ?? null, gross: car.dealer_gross ?? null };
        await writePage(env, 'vehicles', 'PATCH', `/pages/${car._pid}`, { properties: { B2B: writeProp('number', deskTo.net), B2C: writeProp('number', deskTo.gross) } });
        desk = true;
      }
    }
    await env.DB.prepare('UPDATE desk_stocklist SET data = ?, updated = ? WHERE id = ?').bind(JSON.stringify(d), Math.floor(Date.now() / 1000), d.id).run();
  }
  if (me.role !== 'admin') for (const k of STOCK_ADMIN_ONLY) delete d[k];
  return { ok: true, car: d, desk, test: mode === 'test' };
}



/* ---------------- mobile.de checks: morning + evening ----------------
 * mobile.de does not allow server-side downloads, so the check runs in the team's own browser
 * (a scheduled Claude task opens suchen.mobile.de and runs /sales/mde-sync.js there). That script asks
 * /api/desk/mde-plan what to check and posts what it read to /api/desk/mde-sync. Access by key (desk_keys).
 * Every check is stored with its date (desk_price_log); the mobile.de price is the price we use. */
async function ensurePriceLog(env) {
  await env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS desk_price_log (seq INTEGER PRIMARY KEY AUTOINCREMENT, car TEXT NOT NULL, day TEXT NOT NULL, at INTEGER NOT NULL, source TEXT NOT NULL, net REAL, gross REAL, km INTEGER, ref TEXT, comps TEXT)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS desk_price_log_car ON desk_price_log (car, day)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS desk_keys (name TEXT PRIMARY KEY, key TEXT NOT NULL)'),
  ]);
}
const MDE_CORS = { 'Access-Control-Allow-Origin': 'https://suchen.mobile.de', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
const cjson = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...MDE_CORS } });
async function syncKeyOk(env, k) {
  if (!k || !env.DB) return false;
  await ensurePriceLog(env);
  const r = await env.DB.prepare("SELECT key FROM desk_keys WHERE name = 'mde-sync'").first();
  return !!(r && r.key && r.key === k);
}
const budDay = ms => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Budapest' }).format(new Date(ms)); // YYYY-MM-DD
const monthsOf = fr => { const m = String(fr || '').match(/(\d{1,2})\s*\/\s*(\d{4})/); return m ? Number(m[2]) * 12 + Number(m[1]) : null; };
async function mdePlan(env, ctx) {
  await ensureStock(env);
  const rows = (await env.DB.prepare('SELECT data FROM desk_stocklist ORDER BY sort').all()).results || [];
  let st = {}; try { (await loadAll(env, ctx)).vehicles.forEach(v => { st[v.id] = v.status || 'Available'; }); } catch (e) {}
  const plan = [];
  for (const r of rows) {
    const d = JSON.parse(r.data);
    if (d.off || (d.desk && st[d.desk] === 'Sold')) continue;
    const ad = d.mde && d.mde.id ? String(d.mde.id) : null, comps = (d.comp || []).map(x => String(x.id)).filter(Boolean);
    if (!ad && !comps.length && !d.comp_url) continue;
    plan.push({ id: d.id, ad, comps, comp_url: d.comp_url || null });
  }
  return { ok: true, plan, at: Date.now() };
}
async function mdeSync(env, ctx, body) {
  await ensureStock(env); await ensurePriceLog(env);
  const now = Date.now(), day = budDay(now), changed = [], all = await loadAll(env, ctx).catch(() => null);
  const r2 = x => (x == null || x === '' || isNaN(x)) ? null : Math.round(Number(x) * 100) / 100;
  for (const c of (body && body.cars) || []) {
    const row = await env.DB.prepare('SELECT data FROM desk_stocklist WHERE id = ?').bind(String(c.id || '')).first();
    if (!row) continue;
    const d = JSON.parse(row.data);
    // competitors: refresh the ones we follow, drop the ones that are gone, fill up to 3 from the search
    const old = Object.fromEntries((d.comp || []).map(x => [String(x.id), x]));
    const kept = [];
    for (const x of c.comps || []) if (x && x.ok && !x.own && old[String(x.id)]) kept.push({ ...old[String(x.id)], price: x.price ?? old[String(x.id)].price, km: x.km ?? old[String(x.id)].km, fr: x.fr || old[String(x.id)].fr });
    for (const x of c.extra || []) {
      if (kept.length >= 3) break;
      if (!x || !x.ok || x.own || kept.some(k => String(k.id) === String(x.id))) continue;
      const dm = monthsOf(x.fr) != null && monthsOf(d.reg) != null ? monthsOf(x.fr) - monthsOf(d.reg) : null;
      kept.push({ id: String(x.id), price: x.price, fr: x.fr || null, km: x.km ?? null, title: x.title || '', pw: x.pw || null, col: x.col || null, cn: 'DE', dm, dk: x.km != null && typeof d.km === 'number' ? x.km - d.km : null, shared: [], missing: [], extra: [], added: day });
    }
    if ((c.comps || []).length || (c.extra || []).length) { d.comp = kept.slice(0, 3); d.comp_at = day; }
    d.checked_at = now;
    let logged = null;
    const ad = c.ad;
    if (ad && ad.ok && ad.gross) {
      const gross = r2(ad.gross), net = r2(ad.net) || Math.round(gross / (1 + VAT)), km = ad.km != null ? Number(ad.km) : null;
      const prevNet = d.net, prevKm = d.km;
      d.mde = { ...(d.mde || {}), id: String(ad.id || (d.mde && d.mde.id) || ''), url: (d.mde && d.mde.url) || `https://suchen.mobile.de/fahrzeuge/details.html?id=${ad.id}`, price: gross, km, at: day, checked: now };
      delete d.mde.gone; // the ad is back
      if (km != null) d.km = km;
      // mobile.de is the master price, unless an admin locked their own price on this car (d.lock)
      const priceChanged = !d.lock && (Math.round(Number(d.gross || 0)) !== Math.round(gross) || Math.round(Number(d.net || 0)) !== Math.round(net));
      if (priceChanged) {
        const orig = d.chosen ? (d.chosen.orig || { net: d.chosen.prev, from: '' }) : { net: d.net, from: d.net_from || '' };
        d.chosen = { by: 'mobile.de', at: day, prev: d.net, how: 'mobile', orig, deskPrev: (d.chosen && d.chosen.deskPrev) || null };
        d.net = net; d.gross = gross; d.net_from = `mobile.de (${day})`; d.price_ok = true;
      }
      d.price_check = { via: 'mobile.de', ad: gross, basis: 'gross', net: d.net, gross: d.gross, at: day };
      // a new dated entry only when the mobile.de price or mileage changed (or our price was updated from it);
      // otherwise the latest entry is moved to today's date with the fresh competitor data (decision of 27 Nov 2026)
      const comps = JSON.stringify((d.comp || []).map(x => ({ id: x.id, price: x.price, km: x.km, fr: x.fr })));
      const last = await env.DB.prepare("SELECT seq, net, gross, km FROM desk_price_log WHERE car = ? AND source = 'mobile.de' ORDER BY day DESC, at DESC LIMIT 1").bind(d.id).first();
      const sameAsLast = !!last && Math.round(Number(last.gross)) === Math.round(gross) && Math.round(Number(last.net || 0)) === Math.round(net)
        && (km == null || last.km == null || Number(last.km) === km);
      if (sameAsLast && !priceChanged) await env.DB.prepare('UPDATE desk_price_log SET day = ?, at = ?, km = COALESCE(?, km), ref = ?, comps = ? WHERE seq = ?').bind(day, now, km, String(ad.id || ''), comps, last.seq).run();
      else await env.DB.prepare("INSERT INTO desk_price_log (car, day, at, source, net, gross, km, ref, comps) VALUES (?, ?, ?, 'mobile.de', ?, ?, ?, ?, ?)").bind(d.id, day, now, net, gross, km, String(ad.id || ''), comps).run();
      logged = { net, gross, km };
      // Notion (desk): price, mileage and the mobile.de fields
      const car = all && d.desk ? all.vehicles.find(v => v.id === d.desk) : null;
      if (car) {
        const props = {};
        if (!d.lock && (Math.round(Number(car.dealer_net || 0)) !== Math.round(net) || Math.round(Number(car.dealer_gross || 0)) !== Math.round(gross))) { props.B2B = writeProp('number', net); props.B2C = writeProp('number', gross); }
        if (km != null && Number(car.mileage) !== km) props['Mileage km'] = writeProp('number', km);
        if (Number(car.mde_price) !== gross) props['mobile.de price'] = writeProp('number', gross);
        if (km != null && Number(car.mde_km) !== km) props['mobile.de km'] = writeProp('number', km);
        if (Object.keys(props).length || car.mde_checked !== day) props['mobile.de checked'] = writeProp('date', day);
        if (Object.keys(props).length) { try { await writePage(env, 'vehicles', 'PATCH', `/pages/${car._pid}`, { properties: props }); } catch (e) {} }
      }
      if (priceChanged || (prevKm != null && km != null && prevKm !== km)) changed.push({ id: d.id, desk: d.desk || null, net_from: prevNet, net_to: d.net, km_from: prevKm, km_to: km });
    } else if (ad && !ad.ok && d.mde && d.mde.id && String(ad.id || '') === String(d.mde.id) && (ad.why === 'gone' || ad.status === 404 || ad.status === 410)) {
      // Our ad was removed from mobile.de (not a block or a network error): the last price stays until an admin decides otherwise
      // (decision of 30 Nov 2026). Marked once, with one dated entry in the price log.
      if (!d.mde.gone) {
        d.mde.gone = day;
        await env.DB.prepare("INSERT INTO desk_price_log (car, day, at, source, net, gross, km, ref) VALUES (?, ?, ?, 'mobile.de', ?, ?, ?, ?)")
          .bind(d.id, day, now, d.net ?? null, d.gross ?? null, d.km ?? null, 'ad removed from mobile.de — last price kept').run();
        changed.push({ id: d.id, desk: d.desk || null, gone: day, net_from: d.net, net_to: d.net });
      }
    }
    await env.DB.prepare('UPDATE desk_stocklist SET data = ?, updated = ? WHERE id = ?').bind(JSON.stringify(d), Math.floor(now / 1000), d.id).run();
  }
  return { ok: true, n: ((body && body.cars) || []).length, changed, day };
}
async function priceLogs(env) {
  try {
    await ensurePriceLog(env);
    const rows = (await env.DB.prepare('SELECT car, day, at, source, net, gross, km, ref FROM desk_price_log ORDER BY day DESC, at DESC').all()).results || [];
    const by = {}; for (const r of rows) { const l = (by[r.car] ||= []); if (l.length < 20) l.push(r); }
    return by;
  } catch (e) { return {}; }
}

/** Fields anyone may see without signing in (both prices included, by decision of 25 Nov 2026).
 *  Never public: plate, data gaps, price source, notes, minimum/asking price, reserved-for, edit history. Sold cars are shown without prices (26 Nov 2026). */
export const PUBLIC_FIELDS = ['id', 'make', 'model', 'category', 'colour', 'interior', 'first_reg', 'mileage', 'km_text', 'power', 'fuel', 'transmission', 'drive',
  'highlights', 'msrp_gross', 'dealer_net', 'dealer_gross', 'pct_vs_list', 'status', 'available_until', 'vin',
  'prev_owners', 'condition', 'paint', 'trim', 'climate', 'park_assist', 'seats', 'doors', 'engine_cc', 'equipment', 'rent_sale',
  'mde_url']; // the link to our own mobile.de ad (public there anyway); its price/km and the damages stay team-only
export function publicCar(v) {
  const o = {};
  for (const k of PUBLIC_FIELDS) if (v[k] != null && v[k] !== '') o[k] = v[k];
  return o;
}

/** Notion writes only from the live sites (www.caradvance.* or the bare domain); dev and preview desks are read-only. */
export const READONLY_MSG = 'This is the test (dev) desk: it only reads the shared data. Save on the live site (www.caradvance.…).';
export function deskReadOnly(host) {
  const h = String(host || '').toLowerCase();
  if (h === 'localhost' || h.startsWith('127.') || h.endsWith('.localhost')) return false; // local development
  return !/^(www\.)?caradvance\.(hu|sk|cz|pl|ch|eu)$/.test(h);
}
export async function handle(request, env, ctx) {
  const url = new URL(request.url);
  if (deskReadOnly(url.hostname) && !env.DESK_READONLY) env = { ...env, DESK_READONLY: '1' };
  const route = url.pathname.replace(/^\/api\/desk\/?/, '');
  if (request.method === 'POST' && route === 'offer') return makeOffer(request, env, ctx);
  if (request.method === 'GET' && route === 'geo') return json({ country: (request.cf && request.cf.country) || '' });
  if (route === 'health' && request.method === 'GET') {
    if (!(await syncKeyOk(env, url.searchParams.get('key')).catch(() => false))) return cjson({ error: 'key' }, 403);
    try { return cjson(await deskHealth(env, ctx, url)); } catch (e) { return cjson({ ok: false, problems: ['Health check failed: ' + (e.message || e)] }, 500); }
  }
  if (route === 'mde-plan' || route === 'mde-sync' || route === 'mde-script') {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: MDE_CORS });
    if (!(await syncKeyOk(env, url.searchParams.get('key')).catch(() => false))) return cjson({ error: 'key' }, 403);
    try {
      if (route === 'mde-script') { const r = await env.ASSETS.fetch(new Request(new URL('/sales/mde-sync.js', url.origin).toString())); return new Response((await r.text()).replace(/const BASE = '[^']*'/, `const BASE = '${url.origin}'`) /* results go back to the site that served the script (dev or live) */, { headers: { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-store', ...MDE_CORS } }); }
      if (route === 'mde-plan' && request.method === 'GET') return cjson(await mdePlan(env, ctx));
      if (route === 'mde-sync' && request.method === 'POST') return cjson(await mdeSync(env, ctx, JSON.parse(await request.text())));
    } catch (e) { return cjson({ error: e.message || 'error' }, 500); }
    return cjson({ error: 'Not found' }, 404);
  }
  if (route === 'offer-decision' && (request.method === 'GET' || request.method === 'POST')) return offerDecision(request, env, ctx);
  if (request.method === 'GET' && route === 'public') {
    // The public car list is kept in the edge cache. A copy up to 60 s old is served as is; up to 15 min old it is
    // served at once and rebuilt in the background (stale-while-revalidate), so visitors almost never wait on the
    // database. Older than that (or none), it is built now. A save on the desk drops the copy at that location.
    const cache = (typeof caches !== 'undefined' && caches.default) || null;
    const cacheKey = new Request(url.origin + '/api/desk/public', { method: 'GET' });
    const build = async () => {
      const { vehicles } = await loadAll(env, ctx);
      // Cars Alexander marked "no longer for sale" on the stock list also show as unavailable here (without prices).
      let offSet = new Set(), goneSet = new Set();
      try {
        await ensureStock(env);
        const rows = (await env.DB.prepare('SELECT data FROM desk_stocklist').all()).results || [];
        for (const r of rows) { const d = JSON.parse(r.data); if (d.off && d.desk) offSet.add(d.desk); if (d.mde && d.mde.gone && d.desk) goneSet.add(d.desk); }
      } catch (e) {}
      // Sold cars are shown too (crossed out), so visitors see how many we sold — but without their prices.
      const pub = v => {
        const o = publicCar(v); const withdrawn = offSet.has(v.id);
        if (withdrawn) o.withdrawn = true;
        if (goneSet.has(v.id)) delete o.mde_url;
        if (withdrawn || (v.status || 'Available') === 'Sold') for (const k of ['dealer_net', 'dealer_gross', 'msrp_gross', 'pct_vs_list', 'mde_url']) delete o[k];
        return o;
      };
      // cars marked "not for sale" are left out of the public list completely (30 Nov 2026)
      const body = JSON.stringify({ vehicles: vehicles.filter(v => !offSet.has(v.id)).map(pub), public: true, at: new Date().toISOString() });
      return new Response(body, { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=60, s-maxage=900', 'X-Built-At': String(Date.now()), 'X-Robots-Tag': 'noindex' } });
    };
    const bg = p => { if (ctx && ctx.waitUntil) ctx.waitUntil(p.catch(() => {})); };
    if (cache) {
      const hit = await cache.match(cacheKey).catch(() => null);
      if (hit) {
        const age = Date.now() - Number(hit.headers.get('X-Built-At') || 0);
        if (age > 60 * 1000 && !PUB_REFRESHING) { PUB_REFRESHING = true; bg(build().then(r => cache.put(cacheKey, r)).finally(() => { PUB_REFRESHING = false; })); }
        return hit;
      }
    }
    try {
      const res = await build();
      if (cache) bg(cache.put(cacheKey, res.clone()));
      return res;
    } catch (e) { return json({ error: 'Could not load the cars.' }, 503); }
  }
  try {
    const me = await whoAmI(request, env);
    if (request.method === 'GET' && route === 'data') {
      const { vehicles, dealers, outreach } = await loadAll(env, ctx);
      const v = memoVersion();
      // nothing changed since the page last asked: answer with a few bytes instead of the whole database
      if (v && url.searchParams.get('v') === v) return json({ same: true, v });
      // the team that can be made responsible for a dealer: every Sales Desk account (test accounts left out)
      let team = [];
      try { team = ((await env.DB.prepare("SELECT name, email, desk_markets FROM users WHERE desk_access = 1 ORDER BY name").all()).results || [])
        .filter(u => !/^teszt\./i.test(u.email || '')).map(u => ({ name: (u.name || nameOf(u.email)).trim(), markets: u.desk_markets || '' })); } catch (e) {}
      return json({ vehicles, dealers, outreach, team, v, me: { email: me.email, name: me.name || nameOf(me.email), canPrice: canPrice(me) }, at: new Date().toISOString() });
    }
    if (request.method === 'GET' && route === 'backups') { if (me.role !== 'admin') throw bad('Admins only.', 403); return json({ backups: await backupList(env), keep_days: BACKUP_DAYS }); }
    if (request.method === 'GET' && route === 'backup') {
      if (me.role !== 'admin') throw bad('Admins only.', 403);
      const day = String(url.searchParams.get('day') || '').slice(0, 10); if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw bad('day=YYYY-MM-DD');
      const data = await backupRead(env, day); if (!data) throw bad('No backup for that day.', 404);
      return new Response(JSON.stringify({ day, vehicles: data.vehicles, dealers: data.dealers, outreach: data.outreach }), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Content-Disposition': `attachment; filename="sales-desk-backup-${day}.json"`, 'Cache-Control': 'no-store' } });
    }
    if (request.method === 'GET' && route === 'stocklist') return json(await stockList(env, me));
    if (request.method === 'GET' && route === 'damages') return json(await damagesList(env));
    if (request.method === 'GET' && route === 'damage-photos') { // which damages have a photo (signed-in only)
      try { const rs = (await env.DB.prepare('SELECT sid, vin, bereich FROM desk_damage_photos').all()).results || []; return json({ photos: rs }); }
      catch (e) { return json({ photos: [] }); }
    }
    if (request.method === 'GET' && route.startsWith('damage-photo/')) { // serve one photo, signed-in only
      const sid = Number(route.split('/')[1]);
      const row = await env.DB.prepare('SELECT mime, data FROM desk_damage_photos WHERE sid = ?').bind(sid).first();
      if (!row) return json({ error: 'not found' }, 404);
      const bytes = Uint8Array.from(atob(row.data), c => c.charCodeAt(0));
      return new Response(bytes, { headers: { 'Content-Type': row.mime || 'image/jpeg', 'Cache-Control': 'private, max-age=86400', 'X-Robots-Tag': 'noindex, nofollow' } });
    }
  if (request.method === 'POST' && route === 'stocklist/price') {
      if (request.headers.get('Origin') && new URL(request.headers.get('Origin')).host !== url.host) throw bad('Cross-site request refused.', 403);
      return json(await stockChoosePrice(request, env, ctx, me));
    }
    if (route.startsWith('msg/')) {
      if (request.method === 'POST' && request.headers.get('Origin') && new URL(request.headers.get('Origin')).host !== url.host) throw bad('Cross-site request refused.', 403);
      return json(await msgRoute(route, request, env, me));
    }
    if (request.method === 'POST' && route === 'offer-action') {
      if (request.headers.get('Origin') && new URL(request.headers.get('Origin')).host !== url.host) throw bad('Cross-site request refused.', 403);
      return json(await offerAction(request, env, ctx, me));
    }
    if (request.method === 'POST' && route === 'write') {
      if (request.headers.get('Origin') && new URL(request.headers.get('Origin')).host !== url.host) throw bad('Cross-site request refused.', 403);
      const out = await write(env, ctx, me, await request.json());
      // the public car list at this edge location is rebuilt on its next request
      try { if (typeof caches !== 'undefined' && caches.default) { const p = caches.default.delete(new Request(url.origin + '/api/desk/public', { method: 'GET' })); if (ctx && ctx.waitUntil) ctx.waitUntil(p.catch(() => {})); } } catch (e) {}
      return json(out);
    }
    return json({ error: 'Not found' }, 404);
  } catch (e) {
    return json({ error: e.message || 'Error', code: e.code, current: e.current, fields: e.fields }, e.status || 500);
  }
}
