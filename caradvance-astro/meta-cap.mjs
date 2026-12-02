// meta-cap.mjs — 2026-12-02
// A caradvance.hu nyelvi tükreiben (/en/ /de/ /fr/ /uk/) a fordított <title> és meta description gyakran hosszabb
// a magyarnál (Ahrefs: „Title too long”, „Meta description too long”). Ez a lépés a lánc végén, minden
// fordító/átíró lépés után fut, és szóhatáron vágja őket: title ≤ 65, description ≤ 160 karakter.
// A magyar oldalakhoz, a kínai tükörhöz (más karakterszámítás) és a saját domaines piacokhoz nem nyúl.
import fs from 'node:fs';
import path from 'node:path';

const DIST = 'dist';
const LANGS = ['en', 'de', 'fr', 'uk'];
const TMAX = 65, DMAX = 160;

function fitLen(t, max) {
  if (t.length <= max) return t;
  for (const sep of [', ', ' — ', ' – ', ' | ', ': ']) { const i = t.lastIndexOf(sep, max); if (i >= Math.floor(max * 0.4)) return t.slice(0, i).trim(); }
  const j = t.lastIndexOf(' ', max - 1);
  return (j > max * 0.6 ? t.slice(0, j) : t.slice(0, max - 1)).replace(/[\s,;:—–-]+$/, '') + '…';
}
const dec = (x) => x.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'");
const encT = (x) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const encA = (x) => x.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
function capTitle(raw) {
  const suf = / \| CarAdvance$/.test(raw) ? ' | CarAdvance' : '';
  if (raw.length <= TMAX) return raw;
  const base = suf ? raw.slice(0, -suf.length) : raw;
  const withSuf = fitLen(base, TMAX - suf.length) + suf;
  return withSuf.length <= TMAX && withSuf.length > suf.length + 20 ? withSuf : fitLen(base, TMAX);
}

const st = { files: 0, title: 0, desc: 0 };
function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name === 'index.html') fix(p);
  }
}
function fix(f) {
  const h0 = fs.readFileSync(f, 'utf8');
  if (/<meta[^>]+name="robots"[^>]+noindex/i.test(h0)) return; // noindex oldal: mindegy
  let h = h0.replace(/<title>([^<]*)<\/title>/i, (m, t) => { const o = capTitle(dec(t)); if (o === dec(t)) return m; st.title++; return '<title>' + encT(o) + '</title>'; });
  h = h.replace(/(<meta\s+(?:name="description"|property="og:description"|name="twitter:description")\s+content=")([^"]*)(")/gi, (m, a, d, b) => {
    const o = fitLen(dec(d), DMAX); if (o === dec(d)) return m; if (/name="description"/i.test(a)) st.desc++; return a + encA(o) + b;
  });
  if (h !== h0) { fs.writeFileSync(f, h); st.files++; }
}
try {
  for (const l of LANGS) { const d = path.join(DIST, l); if (fs.existsSync(d)) walk(d); }
  console.log(`[meta-cap] ${st.files} fájl · title rövidítve ${st.title} · description rövidítve ${st.desc}`);
} catch (e) { console.log('[meta-cap] hiba (a build megy tovább): ' + (e && e.message)); }
