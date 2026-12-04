// Build lépés (a vip-font után): a design-koncepció (caradvance-design-concept.html) megjelenése a MAGYAR FŐOLDALON.
// Csak dist/index.html és dist/_np/index.html. A tartalom változatlan — csak a megjelenés (concept-home.css).
//   - a <html> ca-concept osztályt kap (?koncepcio=ki → a régi megjelenés, összehasonlításhoz)
//   - DM Sans betű; a vip-font (Cormorant) címbetű itt kimarad
//   - a koncepció csak sötét: a főoldal mindig sötét (a mentett világos választás itt nem érvényes; ?koncepcio=ki → a régi működés)
// Idempotens; hiba esetén nem állítja meg a buildet.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const dist = path.resolve(process.cwd(), 'dist');
const SRC = path.resolve(process.cwd(), 'concept-home.css');
const TOG = '<script id="ca-concept-tog">(function(){try{if(!/[?&]koncepcio=ki/.test(location.search))document.documentElement.classList.add("ca-concept")}catch(e){}})();</script>';
const VIPFONT = /<link rel="preconnect"[^>]*id="ca-vipfont-pc[12]">|<link rel="stylesheet" id="ca-vipfont-link"[^>]*>|<style id="ca-vipfont">[\s\S]*?<\/style>/g;

try {
  if (!fs.existsSync(dist) || !fs.existsSync(SRC)) console.log('[concept-home] nincs dist vagy forrás — kihagyva');
  else {
    const css = fs.readFileSync(SRC, 'utf8');
    fs.writeFileSync(path.join(dist, 'concept-home.css'), css);
    const v = crypto.createHash('sha1').update(css).digest('hex').slice(0, 10);
    const JS = path.resolve(process.cwd(), 'concept-home.js');
    const js = fs.existsSync(JS) ? fs.readFileSync(JS, 'utf8') : '';
    if (js) fs.writeFileSync(path.join(dist, 'concept-home.js'), js);
    const vj = crypto.createHash('sha1').update(js).digest('hex').slice(0, 10);
    const tags = '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin id="ca-concept-pc">'
      + '<link rel="stylesheet" id="ca-concept-font" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,650;9..40,700&display=swap">'
      + '<link rel="stylesheet" id="ca-concept-css" href="/concept-home.css?v=' + v + '">'
      + (js ? '<script id="ca-concept-js" src="/concept-home.js?v=' + vj + '" defer></script>' : '');
    let n = 0;
    for (const f of [path.join(dist, 'index.html'), path.join(dist, '_np', 'index.html')]) {
      if (!fs.existsSync(f)) continue;
      let h = fs.readFileSync(f, 'utf8');
      const h0 = h;
      h = h.replace(VIPFONT, '')
        .replace(/<script id="ca-concept-tog">[\s\S]*?<\/script>/, '')
        .replace(/<link rel="preconnect"[^>]*id="ca-concept-pc">|<link rel="stylesheet" id="ca-concept-(font|css)"[^>]*>|<script id="ca-concept-js"[^>]*><\/script>/g, '');
      h = h.replace('else if(document.documentElement.hasAttribute("data-vip"))t="dark"', 'else t="dark";if(!/[?&]koncepcio=ki/.test(location.search))t="dark"');
      h = h.replace(/<head>/i, (m) => m + TOG).replace('</head>', tags + '</head>');
      if (h !== h0) { fs.writeFileSync(f, h); n++; }
    }
    console.log('[concept-home] koncepció-megjelenés a főoldalon: ' + n + ' oldal');
  }
} catch (e) { console.log('[concept-home] hiba:', e.message); }
