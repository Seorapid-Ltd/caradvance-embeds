// VIP megjelenések — a stílusforrások (*.src.css) beépítése a hu-pages.mjs generátorba.
// Futtatás:  node caradvance-astro/vip-look/build.mjs          (beír a hu-pages.mjs-be)
//            node caradvance-astro/vip-look/build.mjs --check  (csak ellenőriz: 1-gyel lép ki, ha a beépített stílus eltér a forrástól)
//
// A forrásokban a "§" jel a szűkítő előtag rövidítése, és minden deklaráció automatikusan !important-et kap
// (az oldal alap stílusait így írjuk felül). A megjelenés sötét és világos módban is él: a szabályok közösek,
// a színek változókból jönnek (:dark{…} és :light{…} blokk). Részletek: README.md.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const GEN = join(HERE, '..', 'hu-pages.mjs');
// Szűkítő előtagok egy megjelenéshez (cls = a <html> elemre kerülő osztály: vp-rsv vagy vp-o2).
//  root  = mindkét témában él ([data-vip] kétszer: így ugyanolyan erős, mint a .ca-dark-os előtag)
//  dark  = csak sötét módban, light = csak világos módban (a színváltozókhoz)
const scope = cls => ({
  root: 'html[data-vip][data-vip].' + cls,
  dark: 'html[data-vip].ca-dark.' + cls,
  light: 'html[data-vip]:not(.ca-dark).' + cls,
});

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

// a forrás :dark{…} blokkjának tartalma (a sötét mód színváltozói)
export function darkVars(src) {
  const m = src.match(/(?:^|[\s}\/]):dark\s*\{([^{}]*)\}/);
  return m ? split(m[1]).join(';') : '';
}

/**
 * Forrás -> kész CSS.
 *  sc   = scope('vp-…')
 *  dark = a "dark-vars" szó helyére kerülő deklarációk (alapból a forrás saját :dark blokkja)
 * Különleges választók:
 *  :vars{…}   témától független változók (lekerekítés, betű) — !important nélkül
 *  :dark{…}   a sötét mód színváltozói      :light{…}  a világos mód színváltozói
 *  :page{…}   az egész oldal (html + body)
 * A "dark-vars" szó egy szabály törzsében a :dark blokk változóit teszi oda: az a rész világos módban is sötét marad
 * (fotó fölötti feliratok, nyitókép, képnézegető).
 */
export function build(src, sc, dark) {
  const m = src.match(/^\s*\/\*[\s\S]*?\*\//);
  const head = m ? m[0].trim() : '';
  let body = m ? src.slice(m[0].length) : src;
  const dv = dark || darkVars(src);
  const PRE = sc.root + ' #ca-vipp';
  body = body.replace(/([^{}\/]+?)\{([^{}]*)\}/g, (_, sel, b) => {
    sel = sel.trim();
    if (sel === ':vars') return '\n' + sc.root + '{' + imp(b, false) + '}\n';
    if (sel === ':dark') return '\n' + sc.dark + '{' + imp(b, false) + '}\n';
    if (sel === ':light') return '\n' + sc.light + '{' + imp(b, false) + '}\n';
    if (sel === ':page') return '\n' + sc.root + ',' + sc.root + ' body{' + imp(b, true) + '}\n'; // az egész oldal (html + body)
    if (/(^|[;\s])dark-vars\s*(;|$)/.test(b)) {
      if (!dv) throw new Error('dark-vars: nincs :dark blokk, amiből a változók jönnének');
      b = b.replace(/(^|[;\s])dark-vars\s*(;|$)/, (_m, a) => a + dv + ';');
    }
    return '\n' + sel.replace(/\s*,\s*/g, ',').replace(/§/g, PRE) + '{' + imp(b, true) + '}\n';
  });
  body = body.replace(/\n\s*\n+/g, '\n').trim();
  return head + '\n' + body + '\n';
}

const stripHead = css => css.replace(/^\s*\/\*[\s\S]*?\*\/\s*/, '');

// forrás -> a generátor melyik <style> blokkja
const RSV = scope('vp-rsv'), O2 = scope('vp-o2');
const read = f => readFileSync(join(HERE, f), 'utf8');
const TARGETS = [
  { src: 'vip-reserve.src.css', id: 'ca-dark-hu-vip-rsv', make: s => stripHead(build(s, RSV)).trim() },
  { src: 'vip-o2.src.css', id: 'ca-dark-hu-vip-o2',
    make: s => 'html[data-vip]:not(.vp-o2) #ca-vipp [data-o2]{display:none!important}\n' + stripHead(build(s, O2)).trim() },
  // az autóoldalak a vp-rsv alapra épülnek: a "dark-vars" itt a vip-reserve.src.css sötét változóit jelenti
  { src: 'vip-car.src.css', id: 'ca-dark-hu-vip-car', make: s => stripHead(build(s, RSV, darkVars(read('vip-reserve.src.css')))).trim() },
];

const check = process.argv.includes('--check');
let gen = readFileSync(GEN, 'utf8'), changed = 0;
for (const t of TARGETS) {
  const css = t.make(read(t.src));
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
