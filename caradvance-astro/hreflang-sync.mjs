// hreflang-sync.mjs — kölcsönös hreflang a caradvance.hu és a caradvance.sk / .cz oldalai között (2026-12-02)
//
// Gond: a szlovák/cseh oldalak hreflang-csoportja felsorolja a magyar oldalt (hu, en, de …), a magyar oldalak
// viszont vagy nem sorolták fel a .sk/.cz párjukat, vagy a magyar URL-lel (pl. caradvance.sk/berlesi-feltetelek/),
// ami 301-gyel továbbmegy. Így a Google a párokat nem fogadja el (Ahrefs: „Missing reciprocal hreflang”).
//
// Megoldás: a kész dist/sk és dist/cs oldalak hreflang-csoportjából (ezek már a végleges szlovák/cseh URL-eket
// tartalmazzák) kiolvassuk, melyik magyar oldalhoz melyik .sk/.cz oldal tartozik, és a magyar oldalon
// (és az /en /de /fr /uk /zh tükrein) ugyanazt a teljes csoportot írjuk ki. Ahol nincs .sk/.cz pár,
// ott a magyar oldalról a .sk/.cz hreflang kikerül (mert átirányításra vagy nem létező oldalra mutatna).
// Belső eszközoldalak (/sales/, /icons/, /szerzodes/): noindex, hreflang nélkül.
//
// Csak teljes buildben dolgozik (kell hozzá a dist/sk és dist/cs); egy-ország és develop buildben nem csinál semmit.
import fs from 'node:fs';
import path from 'node:path';

const DIST = process.argv[2] || 'dist';
const HU = 'https://www.caradvance.hu';
const ALT = /[ \t]*<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"\s*\/?>\s*\n?/g;
const TOOL = /^(?:(?:en|de|fr|uk|zh|_np)\/)?(?:sales|icons|szerzodes)(\/|$)/;

function pagesUnder(base, skipTop) {
  const out = [];
  (function walk(d, rel) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const r = rel ? rel + '/' + e.name : e.name;
      if (e.isDirectory()) { if (!(rel === '' && skipTop && skipTop.test(e.name))) walk(path.join(d, e.name), r); }
      else if (e.name === 'index.html') out.push([rel, path.join(d, e.name)]);
    }
  })(base, '');
  return out;
}
const alts = (h) => { const m = []; let x; ALT.lastIndex = 0; while ((x = ALT.exec(h))) m.push([x[1], x[2]]); return m; };
const tag = (l, u) => `<link rel="alternate" hreflang="${l}" href="${u}">`;

try {
  const SK = path.join(DIST, 'sk'), CS = path.join(DIST, 'cs');
  if (!fs.existsSync(path.join(SK, 'index.html')) && !fs.existsSync(path.join(CS, 'index.html'))) {
    console.log('[hreflang-sync] nincs dist/sk vagy dist/cs (egy-ország / develop build) — kihagyva');
    process.exit(0);
  }
  const st = { groups: 0, hu: 0, drop: 0, tool: 0 };

  // 1) csoportok a szlovák/cseh oldalakból: magyar URL → [hreflang, href] lista (sorrend megtartva)
  const G = new Map();
  for (const [base, dom] of [[SK, 'sk'], [CS, 'cs']]) {
    if (!fs.existsSync(base)) continue;
    for (const [rel, f] of pagesUnder(base)) {
      if (TOOL.test(rel + '/')) { const t = fs.readFileSync(f, 'utf8'); const n = t.replace(ALT, ''); if (n !== t) { fs.writeFileSync(f, n); st.tool++; } continue; }
      const h = fs.readFileSync(f, 'utf8');
      if (/<meta name="robots" content="[^"]*noindex/i.test(h)) continue;
      const a = alts(h); const hu = a.find(([l]) => l === 'hu');
      if (!hu || !hu[1].startsWith(HU + '/')) continue;
      const cur = G.get(hu[1]) || [];
      for (const [l, u] of a) if (!cur.some(([l2]) => l2 === l)) cur.push([l, u]);
      G.set(hu[1], cur);
    }
  }
  st.groups = G.size;

  // 2) magyar oldalak és tükreik
  const SKIP = /^(sk|cs|pl|ch|eu|belso|ajanlat|admin|api|_astro|i18n|l10n)$/;
  for (const [rel, f] of pagesUnder(DIST, SKIP)) {
    let h = fs.readFileSync(f, 'utf8');
    if (/^<!doctype html><title>Redirecting to:/i.test(h)) continue;
    const a = alts(h); if (!a.length) continue;
    const o = h;
    if (TOOL.test(rel + '/')) { h = h.replace(ALT, ''); st.tool++; }
    else {
      const hu = a.find(([l]) => l === 'hu');
      const g = hu && G.get(hu[1]);
      let list;
      if (g) {
        // a magyar oldal saját bejegyzései (hu, en, de, fr, uk, zh-Hans, x-default) maradnak, a .sk/.cz bejegyzések a szlovák/cseh oldalról jönnek
        list = a.filter(([, u]) => u.startsWith(HU + '/'));
        for (const [l, u] of g) if (!u.startsWith(HU + '/') && !list.some(([l2]) => l2 === l)) list.push([l, u]);
        st.hu++;
      } else {
        list = a.filter(([, u]) => u.startsWith(HU + '/'));
        if (list.length !== a.length) st.drop++;
      }
      const xd = list.findIndex(([l]) => l === 'x-default'); if (xd > -1) list.push(list.splice(xd, 1)[0]);
      let k = 0;
      h = h.replace(ALT, () => (k++ === 0 ? '\u0000HL\u0000' : ''));
      h = h.replace('\u0000HL\u0000', () => list.map(([l, u]) => tag(l, u)).join('\n') + '\n');
    }
    if (h !== o) fs.writeFileSync(f, h);
  }
  console.log(`[hreflang-sync] ${st.groups} szlovák/cseh csoport · ${st.hu} magyar oldal kapta meg a .sk/.cz párját · ${st.drop} oldalról a pár nélküli .sk/.cz hreflang kivéve · ${st.tool} eszközoldal hreflang nélkül`);
} catch (e) { console.error('[hreflang-sync] hiba:', e.message); }
process.exit(0);
