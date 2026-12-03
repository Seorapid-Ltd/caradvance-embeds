// Build lépés (a lánc VÉGÉN): gyorsabb első megjelenés a magyar főoldalon.
// A <head>-ben lévő saját, render-blokkoló stíluslapokat (<link rel="stylesheet" id="ca-…" href="/x.css?v=…">)
// pontosan a helyükön, ugyanabban a sorrendben beépített <style id="ca-…">-ra cseréli.
// Így a böngészőnek nem kell 7 külön fájlra várnia az első kép előtt; a kinézet és a CSS-sorrend nem változik.
// Csak dist/index.html és dist/_np/index.html. Idempotens; hiba esetén nem állítja meg a buildet.
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve(process.cwd(), 'dist');
const MAX = 160 * 1024; // ennél nagyobb fájlt nem épít be

try {
  let n = 0, kb = 0;
  for (const f of [path.join(dist, 'index.html'), path.join(dist, '_np', 'index.html')]) {
    if (!fs.existsSync(f)) continue;
    const h = fs.readFileSync(f, 'utf8');
    const hi = h.search(/<\/head>/i);
    if (hi < 0) continue;
    const head = h.slice(0, hi).replace(/<link rel="stylesheet" id="(ca-[\w-]+)" href="\/([\w./-]+\.css)(?:\?[^"]*)?">/g, (m, id, rel) => {
      const src = path.join(dist, rel);
      if (!src.startsWith(dist + path.sep) || !fs.existsSync(src)) return m;
      const css = fs.readFileSync(src, 'utf8');
      if (css.length > MAX || /<\/style/i.test(css) || /@import/i.test(css) || /url\(\s*(?!['"]?(?:data:|\/|https?:|#))/i.test(css)) return m; // relatív url() a /_np/ alatt máshová mutatna
      kb += css.length; n++;
      return '<style id="' + id + '" data-inl="' + rel + '">' + css + '</style>';
    });
    const out = head + h.slice(hi);
    if (out !== h) fs.writeFileSync(f, out);
  }
  console.log('[head-inline] főoldal: ' + n + ' stíluslap beépítve (' + Math.round(kb / 1024) + ' KB)');
} catch (e) { console.log('[head-inline] hiba:', e.message); }
