// Build lépés (a lánc végén, a ver-assets.mjs előtt): világos / sötét kapcsoló MINDEN oldalra, amelyen van fő menü.
//
//  • Hol: a fejlécben (.navright, a „Kapcsolat” gomb előtt; 600 px alatt nem fér el, ott a mobil menü alján van),
//    a mobil menü alján és a láblécben (a jogi sor fölött).
//  • Mit csinál: kattintásra elmenti a választást (localStorage "ca-theme" = "dark" | "light"), és újratölti az oldalt
//    ugyanazon a helyen (a sötét módot betöltéskor festi át a dark-mode.js, ezért kell az újratöltés).
//  • Ki olvassa a választást: a <head> döntő szkriptjei (hu-site.mjs → #ca-site-theme, home-theme.mjs → #ca-theme) és a
//    public/mega-menu.js sötét mód betöltője. Választás nélkül minden marad, ahogy volt: a készülék beállítása dönt
//    (a VIP oldal választás nélkül sötét). A ?tema=sotet | ?tema=feher paraméter arra az egy betöltésre felülírja.
//  • A kapcsoló állását CSS mutatja (html.ca-dark), így betöltéskor nem villan.
//
// Idempotens. Kézi próba egy kész oldalon:  node theme-switch.mjs  (a dist mappán fut)
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const DIST = 'dist';
// belső (munkatársi) oldalak, tesztoldalak és API kimarad — ugyanaz a lista, mint az inject-megamenu.mjs-ben
const SKIP = /(^|\/)(belso|_ttest|teszt-mega-menu|api)(\/|$)/;

// feliratok az oldal nyelve szerint: [címke a kapcsoló mellett, váltás sötétre, váltás világosra]
const T = {
  hu: ['Megjelenés', 'Váltás sötét módra', 'Váltás világos módra'],
  en: ['Theme', 'Switch to dark mode', 'Switch to light mode'],
  de: ['Design', 'Zum dunklen Modus wechseln', 'Zum hellen Modus wechseln'],
  fr: ['Thème', 'Passer en mode sombre', 'Passer en mode clair'],
  uk: ['Тема', 'Увімкнути темний режим', 'Увімкнути світлий режим'],
  zh: ['主题', '切换到深色模式', '切换到浅色模式'],
  sk: ['Vzhľad', 'Prepnúť na tmavý režim', 'Prepnúť na svetlý režim'],
  cs: ['Vzhled', 'Přepnout na tmavý režim', 'Přepnout na světlý režim'],
  pl: ['Motyw', 'Przełącz na tryb ciemny', 'Przełącz na tryb jasny'],
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const SUN = '<svg class="ca-tt-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>';
const MOON = '<svg class="ca-tt-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
// data-dm-skip: a dark-mode.js ne színezze át; a feliratot (aria-label, title) a szkript állítja a tényleges témához
const btn = (t, extra) => `<button class="ca-tt${extra ? ' ' + extra : ''}" type="button" data-dm-skip data-tt-dark="${esc(t[1])}" data-tt-light="${esc(t[2])}" aria-label="${esc(t[1])}"><span class="ca-tt-track" aria-hidden="true"><span class="ca-tt-thumb"></span>${SUN}${MOON}</span></button>`;

export const CSS = '<style id="ca-tt-css">'
  // a kapcsoló: 60×32-es sín, benne nap és hold, a fehér gomb az aktív oldalon áll (minta: seorapid.co.uk)
  + '.ca-tt{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;min-height:44px;margin:0;padding:6px 0;border:0;border-radius:999px;background:transparent;color:inherit;font:inherit;line-height:1;cursor:pointer;-webkit-tap-highlight-color:transparent}'
  + '.ca-tt-track{position:relative;display:grid;grid-template-columns:1fr 1fr;align-items:center;justify-items:center;box-sizing:border-box;width:60px;height:32px;padding:3px;border-radius:999px;background:#ECEEF2;box-shadow:inset 0 0 0 1px rgba(18,19,23,.1);transition:background .2s}'
  + '.ca-tt:hover .ca-tt-track{background:#E1E4EA}'
  + '.ca-tt-thumb{position:absolute;top:3px;left:3px;width:27px;height:26px;border-radius:999px;background:#fff;box-shadow:0 1px 2px rgba(18,19,23,.2),0 4px 10px -4px rgba(18,19,23,.4);transition:transform .25s cubic-bezier(.2,.8,.2,1)}'
  + '.ca-tt-track svg{position:relative;z-index:1;display:block;width:15px;height:15px;fill:none;stroke:#7D8796;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transition:stroke .2s}'
  + '.ca-tt .ca-tt-sun{stroke:#121317}'
  + 'html.ca-dark .ca-tt-track{background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1px rgba(255,255,255,.16)}'
  + 'html.ca-dark .ca-tt:hover .ca-tt-track{background:rgba(255,255,255,.17)}'
  + 'html.ca-dark .ca-tt-thumb{transform:translateX(27px)}'
  + 'html.ca-dark .ca-tt .ca-tt-sun{stroke:rgba(255,255,255,.74)}'
  + 'html.ca-dark .ca-tt .ca-tt-moon{stroke:#121317}'
  // kattintás után a gomb átcsúszik, mielőtt az oldal újratölt
  + '.ca-tt.go .ca-tt-thumb{transform:translateX(27px)}html.ca-dark .ca-tt.go .ca-tt-thumb{transform:none}'
  + '.ca-tt:focus-visible{outline:2px solid #E2001A;outline-offset:2px}'
  // fejléc: 600 px alatt nem fér el a kereső, a fiók és a nyelvválasztó mellett → ott a mobil menü alján és a láblécben van
  + '.ca-nav .ca-tt-h{display:none}@media(min-width:600px){.ca-nav .ca-tt-h{display:inline-flex}}'
  // 1280–1379 px: itt a legszűkebb a menü (16 px-es betű, látszik a „Kapcsolat” gomb) — a menüpontok belső margója 12 → 9 px, hogy a kapcsoló mellett is maradjon hely
  // (a 12 px-t a hu-fix.mjs adja :is(#ca-hfx,.navlink) választóval; ugyanígy, két azonosítóval írjuk felül)
  + '@media(min-width:1280px) and (max-width:1379px){html body .ca-nav ul.menu :is(#ca-tt-a#ca-tt-b,.navlink){padding-left:9px!important;padding-right:9px!important}}'
  // mobil menü alja
  + '.mobilepanel .ca-tt-row{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:10px 4px 2px;padding:10px 2px 0;border-top:1px solid rgba(18,19,23,.1);font-size:15px;font-weight:700;color:#121317}'
  + 'html.ca-dark .mobilepanel .ca-tt-row{border-top-color:rgba(255,255,255,.12);color:#E8EBF0}'
  // lábléc (mindig sötét): felirat + kapcsoló a jogi sor fölött
  // (a sor a lábléc tartalmi oszlopához igazodik: 1200 px, középen — mint a .cafoot-in és a .cafoot-copy)
  + 'footer.cafoot .ca-tt-row{display:flex;align-items:center;justify-content:flex-end;gap:12px;box-sizing:border-box;max-width:1200px;margin:18px auto -22px;font-size:14px;font-weight:600;color:rgba(255,255,255,.72)}'
  + 'footer.cafoot .ca-tt-track{background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1px rgba(255,255,255,.18)}'
  + 'footer.cafoot .ca-tt:hover .ca-tt-track{background:rgba(255,255,255,.18)}'
  + 'footer.cafoot .ca-tt-track svg{stroke:rgba(255,255,255,.74)}'
  + 'footer.cafoot .ca-tt .ca-tt-sun{stroke:#121317}html.ca-dark footer.cafoot .ca-tt .ca-tt-sun{stroke:rgba(255,255,255,.74)}html.ca-dark footer.cafoot .ca-tt .ca-tt-moon{stroke:#121317}'
  + '@media(max-width:700px){footer.cafoot .ca-tt-row{justify-content:flex-start}}'
  + '@media(prefers-reduced-motion:reduce){.ca-tt-thumb,.ca-tt-track,.ca-tt-track svg{transition:none}}'
  + '</style>';

export const JS = '<script id="ca-tt-js">(function(){var d=document.documentElement;'
  + 'function dark(){return d.classList.contains("ca-dark")}'
  // felirat a tényleges témához (a mega-menu.js az idegen nyelvű oldalakon később teszi rá a ca-dark osztályt, ezért betöltés után is frissítünk)
  + 'function lab(){var k=dark();[].forEach.call(document.querySelectorAll(".ca-tt"),function(b){var s=b.getAttribute(k?"data-tt-light":"data-tt-dark");b.setAttribute("aria-label",s);b.title=s;b.setAttribute("aria-pressed",k?"true":"false")})}'
  + 'function go(e){var b=e.currentTarget,n=dark()?"light":"dark";if(b.__go)return;b.__go=1;[].forEach.call(document.querySelectorAll(".ca-tt"),function(x){x.classList.add("go")});'
  + 'try{localStorage.setItem("ca-theme",n);sessionStorage.setItem("ca-theme-y",String(window.scrollY||0))}catch(x){}'
  + 'setTimeout(function(){var u=new URL(location.href);u.searchParams.delete("tema");if(u.href===location.href)location.reload();else location.replace(u.href)},matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches?0:240)}'
  + 'function init(){[].forEach.call(document.querySelectorAll(".ca-tt"),function(b){if(!b.__tt){b.__tt=1;b.addEventListener("click",go)}});lab()}'
  // a görgetési helyet a magyar oldalak döntő szkriptje állítja vissza; ahol nincs ilyen (idegen nyelvű oldalak), itt tesszük meg
  + 'try{var y=sessionStorage.getItem("ca-theme-y");if(y){sessionStorage.removeItem("ca-theme-y");addEventListener("load",function(){setTimeout(function(){scrollTo(0,+y)},60)})}}catch(e){}'
  + 'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();addEventListener("load",lab);'
  // bfcache-ből visszatérve (Vissza gomb) a kapcsoló ne maradjon „kattintott” állapotban
  + 'addEventListener("pageshow",function(e){if(e.persisted){[].forEach.call(document.querySelectorAll(".ca-tt"),function(b){b.__go=0;b.classList.remove("go")});lab()}})})();</script>';

/** Egy kész oldal HTML-jébe beteszi a kapcsolót. Ha nincs benne fő menü, vagy már benne van, változatlanul adja vissza. */
export function apply(h) {
  if (h.indexOf('class="ca-navwrap"') < 0 || h.indexOf('id="ca-tt-css"') >= 0) return h;
  const headEnd = h.search(/<\/head>/i);
  if (headEnd < 0) return h;
  const lang = ((h.match(/<html[^>]*\slang="([a-zA-Z-]+)"/) || [])[1] || 'hu').toLowerCase().split('-')[0];
  const t = T[lang] || T.en;

  // 1) fejléc: a „Kapcsolat” gomb elé; ha az nincs, a nyelvválasztó elé; ha az sincs, a .navright elejére
  const nr = h.indexOf('<div class="navright">');
  if (nr < 0) return h;
  const nrEnd = h.indexOf('</nav>', nr);
  const scope = h.slice(nr, nrEnd < 0 ? nr + 6000 : nrEnd);
  let at = scope.search(/<a class="kapcsolat"/);
  if (at < 0) at = scope.search(/<div class="lang"/);
  if (at < 0) at = '<div class="navright">'.length;
  h = h.slice(0, nr + at) + btn(t, 'ca-tt-h') + ' ' + h.slice(nr + at);

  // 2) mobil menü: a legvégére (a „Kapcsolat” link után)
  const row = `<div class="ca-tt-row" data-dm-skip><span>${esc(t[0])}</span>${btn(t)}</div>`;
  const mk = h.match(/<a class="m-kapcsolat"[^>]*>[^<]*<\/a>/);
  if (mk) h = h.replace(mk[0], mk[0] + row);

  // 3) lábléc: a jogi sor (.cafoot-copy) fölé
  const fc = h.indexOf('<div class="cafoot-copy"');
  if (fc >= 0 && h.lastIndexOf('<footer class="cafoot"', fc) >= 0) h = h.slice(0, fc) + row + h.slice(fc);

  // 4) stílus a <head> végére, szkript a </body> elé
  const he = h.search(/<\/head>/i);
  h = h.slice(0, he) + CSS + h.slice(he);
  const be = h.lastIndexOf('</body>');
  h = be >= 0 ? h.slice(0, be) + JS + h.slice(be) : h + JS;
  return h;
}

function walk(dir, st) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { walk(p, st); continue; }
    if (!/\.html?$/i.test(e.name)) continue;
    const rel = path.relative(DIST, p).split(path.sep).join('/');
    if (SKIP.test(rel)) { st.skipped++; continue; }
    const h = fs.readFileSync(p, 'utf8');
    const out = apply(h);
    if (out === h) { st.skipped++; continue; }
    fs.writeFileSync(p, out);
    st.done++;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (!fs.existsSync(DIST)) console.log('[theme-switch] nincs dist mappa — kihagyva');
    else { const st = { done: 0, skipped: 0 }; walk(DIST, st); console.log(`[theme-switch] világos / sötét kapcsoló: ${st.done} oldalon, kihagyva: ${st.skipped}`); }
  } catch (e) { console.log('[theme-switch] hiba:', e.message); }
}
