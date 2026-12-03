// Build lépés (a hero-peek után, a ver-assets előtt): az új főoldal-megjelenés ELŐNÉZETE.
// Csak a magyar főoldalra (dist/index.html és az ár nélküli dist/_np/index.html) kerül:
//   - egy apró kapcsoló-szkript a <head> elejére: ?look=uj → bekapcsolja (a böngésző megjegyzi), ?look=regi → kikapcsolja.
//     Bekapcsolva a <html> look-uj osztályt kap (és betölti a címsorok Cormorant Garamond betűjét, mint a VIP oldalon); e nélkül az oldal pontosan olyan, mint eddig.
//   - a look-uj.css (tartalom-hash verzióval), amelynek minden szabálya html.look-uj alá van zárva.
// A tartalom, a linkek, a SEO-szöveg nem változik. Idempotens; hiba esetén nem állítja meg a buildet.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const dist = path.resolve(process.cwd(), 'dist');
const SRC = path.resolve(process.cwd(), 'look-uj.css');
const TOG = '<script id="ca-look-uj-tog">(function(){try{var q=new URLSearchParams(location.search).get("look");if(q==="uj")localStorage.setItem("ca_look","uj");else if(q==="regi")localStorage.removeItem("ca_look");if(localStorage.getItem("ca_look")==="uj"){document.documentElement.classList.add("look-uj");var l=document.createElement("link");l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&display=swap";document.head.appendChild(l)}}catch(e){}})();</script>';

try {
  if (!fs.existsSync(dist) || !fs.existsSync(SRC)) console.log('[look-uj] nincs dist vagy forrás — kihagyva');
  else {
    const css = fs.readFileSync(SRC, 'utf8');
    fs.writeFileSync(path.join(dist, 'look-uj.css'), css);
    const v = crypto.createHash('sha1').update(css).digest('hex').slice(0, 10);
    const js = fs.existsSync(path.join(dist, 'look-uj.js')) ? fs.readFileSync(path.join(dist, 'look-uj.js'), 'utf8') : '';
    const vj = crypto.createHash('sha1').update(js).digest('hex').slice(0, 10);
    const tag = '<link rel="stylesheet" id="ca-look-uj" href="/look-uj.css?v=' + v + '">' + (js ? '<script id="ca-look-uj-js" src="/look-uj.js?v=' + vj + '" defer></script>' : '');
    let n = 0;
    for (const f of [path.join(dist, 'index.html'), path.join(dist, '_np', 'index.html')]) {
      if (!fs.existsSync(f)) continue;
      let h = fs.readFileSync(f, 'utf8');
      const h0 = h;
      h = h.replace(/<script id="ca-look-uj-tog">[\s\S]*?<\/script>/, '').replace(/<link rel="stylesheet" id="ca-look-uj" href="[^"]*">/, '').replace(/<script id="ca-look-uj-js"[^>]*><\/script>/, '');
      h = h.replace(/<head>/i, (m) => m + TOG).replace('</head>', tag + '</head>');
      if (h !== h0) { fs.writeFileSync(f, h); n++; }
    }
    console.log('[look-uj] új megjelenés előnézete (?look=uj): ' + n + ' főoldal');
  }
} catch (e) { console.log('[look-uj] hiba:', e.message); }
