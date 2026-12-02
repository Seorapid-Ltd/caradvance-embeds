// VIP megjelenések — a stílusforrások (*.src.css) beépítése a hu-pages.mjs generátorba.
// Futtatás:  node caradvance-astro/vip-look/build.mjs          (beír a hu-pages.mjs-be)
//            node caradvance-astro/vip-look/build.mjs --check  (csak ellenőriz: 1-gyel lép ki, ha a beépített stílus eltér a forrástól)
//
// A forrásokban a "§" jel a szűkítő előtag rövidítése, és minden deklaráció automatikusan !important-et kap
// (az oldal alap stílusait így írjuk felül). Részletek: README.md.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const GEN = join(HERE, '..', 'hu-pages.mjs');
const ROOT = 'html[data-vip].ca-dark.vp-rsv';
const PRE = ROOT + ' #ca-vipp';

// deklarációk szétvágása pontosvesszőnél (idézőjelen és zárójelen belül nem)
function split(body) {
  const out = []; let cur = '', depth = 0, q = null;
  for (const ch of body) {
    if (q) { cur += ch; if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ';' && depth === 0) { out.push(cur); cur = ''; } else cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out.map(d => d.trim().replace(/\s*\n\s*/g, ' ')).filter(Boolean);
}
const imp = (body, force) => split(body).map(d => (!force || /!important$/.test(d)) ? d : d + '!important').join(';');

export function build(src) {
  const m = src.match(/^\s*\/\*[\s\S]*?\*\//);
  const head = m ? m[0].trim() : '';
  let body = m ? src.slice(m[0].length) : src;
  body = body.replace(/([^{}\/]+?)\{([^{}]*)\}/g, (_, sel, b) => {
    sel = sel.trim();
    if (sel === ':vars') return '\n' + ROOT + '{' + imp(b, false) + '}\n';            // változók: !important nélkül
    if (sel === ':page') return '\n' + ROOT + ',' + ROOT + ' body{' + imp(b, true) + '}\n'; // az egész oldal (html + body)
    return '\n' + sel.replace(/\s*,\s*/g, ',').replace(/§/g, PRE) + '{' + imp(b, true) + '}\n';
  });
  body = body.replace(/\n\s*\n+/g, '\n').trim();
  return head + '\n' + body + '\n';
}

const stripHead = css => css.replace(/^\s*\/\*[\s\S]*?\*\/\s*/, '');

// forrás -> a generátor melyik <style> blokkja
const TARGETS = [
  { src: 'vip-reserve.src.css', id: 'ca-dark-hu-vip-rsv', make: s => stripHead(build(s)).trim() },
  { src: 'vip-o2.src.css', id: 'ca-dark-hu-vip-o2',
    make: s => 'html[data-vip]:not(.vp-o2) #ca-vipp [data-o2]{display:none!important}\n' + stripHead(build(s)).split(ROOT).join('html[data-vip].ca-dark.vp-o2').trim() },
  { src: 'vip-car.src.css', id: 'ca-dark-hu-vip-car', make: s => build(s).trim() },
];

const check = process.argv.includes('--check');
let gen = readFileSync(GEN, 'utf8'), changed = 0;
for (const t of TARGETS) {
  const css = t.make(readFileSync(join(HERE, t.src), 'utf8'));
  if (/[`\\]|\$\{/.test(css)) throw new Error(t.src + ': a stílusban nem lehet ` \\ vagy ${ (sablonszövegbe kerül)');
  const o = (css.match(/\{/g) || []).length, c = (css.match(/\}/g) || []).length;
  if (o !== c) throw new Error(t.src + ': a kapcsos zárójelek nem párosak (' + o + ' / ' + c + ')');
  const open = '<style id="' + t.id + '">\n', close = '\n</style>`;';
  const a = gen.indexOf(open);
  if (a < 0 || gen.indexOf(open, a + 1) >= 0) throw new Error('nem (vagy többször) található: ' + open.trim());
  const b = gen.indexOf(close, a);
  if (b < 0) throw new Error('nincs lezárva: ' + t.id);
  const old = gen.slice(a + open.length, b);
  const same = old === css;
  console.log((same ? '= ' : check ? '! ' : '> ') + t.src.padEnd(22) + css.split('\n').length + ' szabálysor' + (same ? '' : check ? '  ELTÉR a beépítettől' : '  beépítve'));
  if (!same) { changed++; gen = gen.slice(0, a + open.length) + css + gen.slice(b); }
}
if (check) process.exit(changed ? 1 : 0);
if (changed) writeFileSync(GEN, gen);
