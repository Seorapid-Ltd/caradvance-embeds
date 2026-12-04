// Build lépés (a look-uj után): a VIP oldal címbetűje (Cormorant Garamond) az EGÉSZ oldalon.
// Minden HTML oldal <head>-jébe: a betűtípus betöltése + egy kis CSS, amely a h1/h2/h3 címsorokat
// a VIP-oldal stílusában jeleníti meg. A folyószöveg (Plus Jakarta Sans) nem változik.
// Csak a megjelenést érinti: szöveg, linkek, SEO változatlan. Idempotens; hiba esetén nem állítja meg a buildet.
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve(process.cwd(), 'dist');
const SERIF = '"Cormorant Garamond","Times New Roman",serif';
const TAG =
  '<link rel="preconnect" href="https://fonts.googleapis.com" id="ca-vipfont-pc1">' +
  '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin id="ca-vipfont-pc2">' +
  '<link rel="stylesheet" id="ca-vipfont-link" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&display=swap">' +
  '<style id="ca-vipfont">' +
  `h1,h2,h3{font-family:${SERIF}!important;font-weight:500!important;letter-spacing:-.01em!important;text-transform:none!important}` +
  'h1{line-height:1.04}h2{line-height:1.08}h3{line-height:1.15}' +
  '</style>';
const STRIP = /<link rel="preconnect"[^>]*id="ca-vipfont-pc[12]">|<link rel="stylesheet" id="ca-vipfont-link"[^>]*>|<style id="ca-vipfont">[\s\S]*?<\/style>/g;

function* walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.name.endsWith('.html')) yield p;
  }
}

try {
  if (!fs.existsSync(dist)) console.log('[vip-font] nincs dist — kihagyva');
  else {
    let n = 0;
    for (const f of walk(dist)) {
      const h0 = fs.readFileSync(f, 'utf8');
      if (!h0.includes('</head>')) continue;
      const h = h0.replace(STRIP, '').replace('</head>', TAG + '</head>');
      if (h !== h0) { fs.writeFileSync(f, h); n++; }
    }
    console.log('[vip-font] VIP címbetű (Cormorant Garamond) az egész oldalon: ' + n + ' oldal');
  }
} catch (e) { console.log('[vip-font] hiba:', e.message); }
