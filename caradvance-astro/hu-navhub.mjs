// Build lépés (a hu-fix UTÁN): a felső menü fő pontjai (Bérlés, Vásárlás, …) kattinthatók legyenek.
//  • Gépen (egérrel): föléhúzásra továbbra is lenyílik a panel, KATTINTÁSRA a menüpont saját oldalára visz.
//  • Érintéses eszközön (széles tablet): az első érintés kinyitja a panelt, a második ugyanarra a pontra az oldalra visz.
//  • Mobil menüben (☰, .m-acc) és a régi .dropdown listában: a lista tetején egy „… – áttekintés” link az alapoldalra (csak ahol van alapoldal).
// A célok: a saját alapoldal, ha már elkészült (hu-hubs.mjs HUBS), különben a téma meglévő fő oldala.
// A közös mega-menu.js nem változik (a többi ország is azt használja). CSAK magyar oldalak, idempotens.
import fs from 'node:fs';
import path from 'node:path';
import { HUBS } from './hu-hubs.mjs';

const dist = path.resolve(process.cwd(), 'dist');
const FALLBACK = { 'Bérlés': '/autoink/#berelheto', 'Vásárlás': '/autoink/', 'Eladás': '/eladom/', 'Import': '/auto-rendeles/', 'Cégeknek': '/cegeknek/', 'Rólunk': '/miert-mi/', 'VIP': '/vip/' };
const HUB = Object.fromEntries(HUBS.filter((h) => fs.existsSync(path.join(dist, h.slug, 'index.html'))).map((h) => [h.menu, '/' + h.slug + '/']));
const TARGET = { ...FALLBACK, ...HUB };

const JS = '<script id="ca-navhub">(function(){if(window.__caNavHub)return;window.__caNavHub=1;var T=' + JSON.stringify(TARGET) + ';'
  + 'function lab(b){return (b.firstChild&&b.firstChild.nodeType===3?b.firstChild.nodeValue:b.textContent).replace(/[⌄\\s]+$/,"").trim()}'
  + 'document.addEventListener("click",function(e){var b=e.target&&e.target.closest&&e.target.closest(".ca-nav .menu > .navitem > .navlink");if(!b)return;'
  + 'if(!matchMedia("(min-width:1100px)").matches)return;var u=T[lab(b)];if(!u)return;'
  /* egérrel: azonnal az oldalra; érintéssel: csak ha a panel már nyitva van erre a pontra */
  + 'var hover=matchMedia("(hover:hover) and (pointer:fine)").matches;if(!hover&&b.getAttribute("aria-expanded")!=="true")return;'
  + 'e.preventDefault();e.stopImmediatePropagation();if(e.metaKey||e.ctrlKey)window.open(u,"_blank");else location.href=u},true);'
  + 'document.addEventListener("keydown",function(e){if(e.key!=="Enter")return;var b=e.target&&e.target.closest&&e.target.closest(".ca-nav .menu > .navitem > .navlink");if(!b||!matchMedia("(min-width:1100px)").matches)return;var u=T[lab(b)];if(!u)return;e.preventDefault();e.stopImmediatePropagation();location.href=u},true);'
  /* mobil menü (☰): a lenyíló rész tartalmát egy szkript rajzolja újra — a „… – áttekintés” linket utána tesszük a tetejére */
  + 'var H=' + JSON.stringify(HUB) + ';function hub(){[].forEach.call(document.querySelectorAll(".mobilepanel .m-acc"),function(acc){var b=acc.querySelector(".m-accbtn"),s=acc.querySelector(".m-sub");if(!b||!s)return;var l=lab(b),u=H[l];if(!u||s.querySelector("a.m-hub"))return;var a=document.createElement("a");a.className="m-hub";a.href=u;a.textContent=l+" – áttekintés";s.insertBefore(a,s.firstChild)})}'
  + 'function boot(){hub();var mp=document.querySelector(".mobilepanel");if(mp&&window.MutationObserver)new MutationObserver(function(){hub()}).observe(mp,{childList:true,subtree:true})}'
  + 'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();'
  + '})();</script>';
const CSS = '<style id="ca-navhub-css">.ca-nav .menu > .navitem > .navlink{cursor:pointer}.ca-nav .dd-inner > a.ddi-hub{font-weight:800;color:#E2001A!important}.ca-nav .dd-inner > a.ddi-hub span{margin-left:6px}.mobilepanel .m-sub > a.m-hub{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:2px 0 12px;padding:14px 16px;border-radius:14px;background:rgba(226,0,26,.08);color:#E2001A!important;font-weight:800;font-size:15.5px;text-decoration:none}.mobilepanel .m-sub > a.m-hub span{font-size:18px}</style>';

const SKIP = new Set(['ch', 'cs', 'cz', 'de', 'en', 'eu', 'fr', 'pl', 'sk', 'uk', 'zh', 'at', 'ro', 'it', 'es', 'i18n', 'l10n', 'admin', '_np']);
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

try {
  if (!fs.existsSync(dist)) console.log('[hu-navhub] nincs dist — kihagyva');
  else {
    let n = 0;
    (function walk(d) {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const p = path.join(d, e.name);
        if (e.isDirectory()) { if (d === dist && SKIP.has(e.name)) continue; walk(p); continue; }
        if (!e.name.endsWith('.html')) continue;
        let h = fs.readFileSync(p, 'utf8');
        if (!/<html[^>]*lang="hu"/i.test(h) || h.indexOf('class="navlink"') < 0) continue;
        const h0 = h;
        h = h.replace(/<a class="ddi ddi-hub"[^>]*>[\s\S]*?<\/a>/g, '').replace(/<a class="m-hub"[^>]*>[\s\S]*?<\/a>/g, '').replace(/<script id="ca-navhub">[\s\S]*?<\/script>/, '').replace(/<style id="ca-navhub-css">[\s\S]*?<\/style>/, '');
        for (const [label, href] of Object.entries(HUB)) {
          const re = new RegExp('(<button class="navlink"[^>]*>' + escRe(label) + '<span class="chev">[^<]*</span></button>\\s*<div class="dropdown">\\s*<div class="dd-inner">)', 'g');
          h = h.replace(re, '$1<a class="ddi ddi-hub" href="' + href + '">' + label + ' – áttekintés<span>›</span></a>');
          const rm = new RegExp('(<button class="m-accbtn" type="button">' + escRe(label) + '<span class="m-plus">[^<]*</span></button>\\s*<div class="m-sub">)', 'g');
          h = h.replace(rm, '$1<a class="m-hub" href="' + href + '">' + label + ' – áttekintés ›</a>');
        }
        h = h.replace('</head>', CSS + '</head>').replace('</body>', JS + '</body>');
        if (h !== h0) { fs.writeFileSync(p, h); n++; }
      }
    })(dist);
    /* Ár nélküli (_np) változat a külföldi látogatóknak (a functions/_middleware.js ezt szolgálja ki nekik):
       a seo-noprice.mjs a build elején fut, az alapoldalak később készülnek — ezért itt, ugyanúgy „Ár kérésre” felirattal. */
    let np = 0;
    if (fs.existsSync(path.join(dist, '_np'))) {
      for (const href of Object.values(HUB)) {
        const src = path.join(dist, href, 'index.html');
        if (!fs.existsSync(src)) continue;
        let t = fs.readFileSync(src, 'utf8');
        if (t.indexOf('class="hb-pr"') < 0) continue;
        t = t.replace(/<span class="hb-pr">[\s\S]*?<\/span>(?=<\/span><span class="hb-ck">)/g, '<span class="hb-pr"><b>Ár kérésre</b></span>')
             .replace(/<span class="hb-ck">[^<]*<\/span>/g, '')
             .replace(/ Az árak nettó havidíjak\./g, '');
        if (/\d\s?€|Ft\/hó/.test(t.slice(t.indexOf('id="ca-hub"'), t.indexOf('</main>')))) { console.log('[hu-navhub] FIGYELEM: ár maradt a ' + href + ' ár nélküli változatában — kihagyva'); continue; }
        fs.mkdirSync(path.join(dist, '_np', href), { recursive: true });
        fs.writeFileSync(path.join(dist, '_np', href, 'index.html'), t); np++;
      }
    }
    console.log('[hu-navhub] ' + n + ' magyar oldal; alapoldal: ' + (Object.values(HUB).join(', ') || '—') + (np ? '; ár nélküli változat: ' + np : ''));
  }
} catch (e) { console.log('[hu-navhub] hiba:', e.message); }
