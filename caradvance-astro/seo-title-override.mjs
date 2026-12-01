#!/usr/bin/env node
/**
 * seo-title-override.mjs — oldalankénti <title> felülírás a build LEGVÉGÉN (2026-12-01)
 *
 * Néhány modelloldal a 7–9. helyen áll, de a kattintási arány 0–1% (GSC, 2026. okt.–nov.).
 * A cím itt a tényleges keresésekhez igazodik. Mivel a sablonból jövő címet több lépés is
 * átírja (seo-meta, seo-final, i18n-mirror stb.), a felülírás a lánc végén fut, és csak a
 * felsorolt oldalak <title>, og:title és twitter:title címkéjét cseréli. A leírás és a H1 marad.
 *
 * Csak a caradvance.hu buildben fut (build-run.mjs ONLY). Ha egy oldal hiányzik, kihagyja.
 * Hibára exit 0 — a buildet sosem állítja meg.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const DIST = 'dist';

// útvonal (dist/ alatt) -> új cím (≤ 60 karakter, „| CarAdvance” nélkül)
const CIMEK = {
  // „bmw xm price”, „bmw xm price in germany” — nemzetközi keresők, a forint nem mond nekik semmit
  'en/egyedi-auto-rendeles/xm-hibrid': 'BMW XM price in Germany 2026: order with German VAT, 748 hp',
  // „bmw i3 neue klasse”, „új bmw i3 ár”, „bmw i3 2026” (ár nélkül — még nincs listaár)
  'egyedi-auto-rendeles/bmw-i3': 'Új BMW i3 (Neue Klasse) 2026 – ár és rendelés Németországból',
  // „audi q9”, „audi sq9 ára” (ár nélkül — még nincs listaár)
  'egyedi-auto-rendeles/q9-benzin': 'Új Audi Q9 2026 – ár, felszereltség, rendelés Németországból',
  // „audi a3 sportback”, „új audi a3 árak” — {AR}: a sablon-címben lévő aktuális ár (pl. „7,5 M Ft”);
  // ha az oldalon nincs ár, a „: nettó {AR}-tól” rész elmarad
  'egyedi-auto-rendeles/a3sb-benzin': 'Új Audi A3 Sportback ára 2026: nettó {AR}-tól',
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

let db = 0;
for (const [ut, cim] of Object.entries(CIMEK)) {
  try {
    const f = path.join(DIST, ut, 'index.html');
    if (!existsSync(f)) { console.log(`[title-override] KIHAGYVA (nincs ilyen oldal): /${ut}/`); continue; }
    let h = await readFile(f, 'utf8');
    const elotte = h;
    let uj = cim;
    if (uj.includes('{AR}')) {
      const regi = (h.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '';
      const ar = (regi.match(/nettó ([\d,.]+ M Ft)/) || [])[1];
      uj = ar ? uj.replace('{AR}', ar) : uj.replace(/: nettó \{AR\}-tól/, '');
    }
    const c = esc(uj);
    h = h.replace(/<title>[\s\S]*?<\/title>/, `<title>${c}</title>`);
    h = h.replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${c}">`);
    h = h.replace(/<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${c}">`);
    if (h === elotte) { console.log(`[title-override] VÁLTOZATLAN: /${ut}/`); continue; }
    await writeFile(f, h);
    db++;
    console.log(`[title-override] /${ut}/ → ${uj}`);
  } catch (e) {
    console.log(`[title-override] HIBA /${ut}/: ${e.message}`);
  }
}
console.log(`[title-override] kész: ${db} oldal`);
