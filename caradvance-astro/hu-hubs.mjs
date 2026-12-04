// Build lépés (a hu-pages után, a hu-fix ELŐTT): a fő menüpontok saját alapoldalai (gyűjtőoldalak).
// Egy alapoldal = cím + bevezető, az aloldalak kártyákon, „így működik”, egyedi SEO-szöveg, GYIK, ajánlatkérés.
// Ugyanúgy a meglévő magyar sablon-oldal (impresszum) keretéből készül, mint a /cegeknek/ és a /vip/ (hu-pages.mjs),
// így a fejléc, a menü, a lábléc és a világos/sötét mód a többi oldallal azonos. CSAK magyar, idempotens.
// Új alapoldal: egy új elem a HUBS listában (a menü-kattintást a hu-navhub.mjs köti be).
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve(process.cwd(), 'dist');
const SITE = 'https://www.caradvance.hu';
const TEL = '+36302336060', TELTXT = '+36 30 233 6060';

const svg = (p, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ARR = svg('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>', 17);
const IC = {
  car: '<path d="M3 13l2-5a2 2 0 0 1 2-1h10a2 2 0 0 1 2 1l2 5v4h-2"/><path d="M3 17v-4h18"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 9.2-9.2"/><path d="m17 6 3 3"/><path d="m15 8 2 2"/>',
  steps: '<path d="M4 6h10M4 12h16M4 18h7"/><circle cx="18" cy="6" r="2"/><circle cx="15" cy="18" r="2"/>',
  doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h6"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.8z"/>',
  cmp: '<rect x="3" y="5" width="7" height="14" rx="1.5"/><rect x="14" y="5" width="7" height="14" rx="1.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><path d="M12 7.5h.01"/>',
  faq: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7"/><path d="M12 17h.01"/>',
  crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
  phone: '<path d="M5 4h3.5l1.8 4.5-2.3 1.4a11 11 0 0 0 6.1 6.1l1.4-2.3L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z"/>',
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = (s) => String(s).replace(/<[^>]+>/g, '');

/* ---------------------------------------------------------------- alapoldalak */
export const HUBS = [
  {
    slug: 'berles', menu: 'Bérlés',
    title: 'Prémium autóbérlés — tartós bérlet 6 hónaptól | CarAdvance',
    desc: 'Prémium német autók tartós bérlése 6 hónaptól: kedvező kaució, szerviz és gumi a havidíjban. Bérelhető autók, feltételek és folyamat egy helyen.',
    ey: 'Bérlés',
    h1: 'Prémium autóbérlés', h1s: 'Tartós bérlet 6 hónaptól — új német autók havidíjjal',
    lead: 'Új és újszerű prémium autók Németországból, havidíjért — 6 hónaptól, a szervizzel és a nyári-téli gumival a díjban.',
    quick: [
      ['info', 'Mi a tartós bérlet?', 'Szerviz, adó, biztosítás egy havi díjban', '/tartos-berlet/'],
      ['cmp', 'Autók összehasonlítása', 'Akár 3 modell egymás mellett', '/auto-osszehasonlitas/'],
    ],
    cars: { panel: 'berelheto', h: 'Bérelhető autóink', p: 'Saját készletű, azonnal elvihető prémium autók havidíjas bérletre — 6 hónaptól. Az árak nettó havidíjak.', all: ['Az összes bérelhető autó', '/autoink/#berelheto'] },
    cardsH: 'Tudnivalók a bérlésről', cardsP: 'A folyamattól a feltételekig — minden, amit a bérlés előtt tudni érdemes.',
    cards: [
      ['steps', 'Bérlési folyamat', 'Az ajánlatkéréstől az autó átvételéig, lépésről lépésre.', '/berlesi-folyamat/'],
      ['doc', 'Feltételek és kaució', 'Mire van szükség a bérléshez, és mennyi kauciót kell letenni.', '/berlesi-feltetelek/'],
      ['star', 'A bérlés előnyei', 'Miért éri meg bérelni — magánszemélyként és cégként is.', '/berles-elonyei/'],
      ['faq', 'Gyakori kérdések', 'Rövid válaszok a tartós bérlettel kapcsolatos legfontosabb kérdésekre.', '/berles-gyakori-kerdesek/'],
    ],
    extra: ['crown', 'Napi luxusautó-bérlés?', 'Sport- és luxusautók napi bérlésre a VIP oldalon', '/vip/'],
    stepsH: 'Így működik a bérlés', stepsLink: ['A teljes folyamat lépésről lépésre', '/berlesi-folyamat/'],
    steps: [
      ['Kiválasztod az autót', 'Böngészd a bérelhető autókat, vagy írd meg, milyen modellt keresel.'],
      ['Ajánlatot kérsz', 'Elküldjük a havidíjat és a feltételeket a választott futamidőre.'],
      ['Egyeztetjük a részleteket', 'Átbeszéljük a kauciót, a kilométerkeretet és az átvétel időpontját.'],
      ['Átveszed az autót', 'Vezetsz — a szervizt és a gumicserét mi intézzük.'],
    ],
    seoH: 'Tartós autóbérlés Németországból, magyar ügyintézéssel',
    seo: [
      'A <strong>prémium autóbérlés</strong> akkor éri meg igazán, ha nem kell egy autó árát lekötnöd, mégis új, megbízható német autóval járhatsz. A CarAdvance <a href="/tartos-berlet/">tartós bérlete</a> minimum 6 hónapra szól: a havidíjban benne van a szerviz és a nyári-téli gumi, így nincsenek váratlan számlák.',
      'Az autók a Caradvance GmbH németországi kínálatából érkeznek — a cég 2003 óta van jelen a német autópiacon —, az ügyintézés pedig magyarul, Magyarországon zajlik. A kaució a piaci átlagnál kedvezőbb: nem kell az autó értékének jelentős részét letenned ahhoz, hogy prémium autóval járj.',
      '<strong>Cégként</strong> a bérleti díj elszámolható költség, és nem köt le tőkét egy gyorsan értékét vesztő eszköz. A bérlet végén nem kell vevőt keresned: visszaadod az autót, és ha szeretnéd, újabb modellre válthatsz. Ha a vásárlás jobban illik hozzád, nézd meg a <a href="/autoink/">megvásárolható autóinkat</a>, vagy kérj <a href="/autot-keresek/">személyre szabott ajánlatot</a>.',
    ],
    faq: [
      ['Mennyi időre lehet autót bérelni?', 'A tartós bérlet minimum 6 hónapra szól. A futamidőt az igényeidhez igazítjuk, és a bérlet végén akár újabb modellre is válthatsz.'],
      ['Mit tartalmaz a havidíj?', 'A havidíjban benne van a szerviz és a nyári-téli gumi, így a fenntartással nem kell külön foglalkoznod. A pontos tartalmat az ajánlatban tételesen leírjuk.'],
      ['Kell kauciót fizetni?', 'Igen, de a piaci átlagnál kedvezőbbet: nem kell az autó értékének jelentős részét letenned. A pontos összeg az autótól és a futamidőtől függ — részletek a <a href="/berlesi-feltetelek/">feltételek</a> oldalon.'],
      ['Bérelhetek cégként is?', 'Igen. Cégként a bérleti díj elszámolható költség, és nem köt le tőkét az autóban. Egyetlen autótól a teljes flottáig ajánlatot adunk.'],
    ],
    ctaH: 'Melyik autót bérelnéd?', ctaP: 'Írd meg, mit keresel, és személyre szabott bérleti ajánlattal jelentkezünk.',
  },
];


/* ---------------------------------------------------------------- autók (az /autoink/ oldal adataiból, build-időben) */
// A bérelhető raktári autók a dist/autoink/index.html „#panel-berelheto” részében vannak (window.__ABSTOCK, ugyanaz, mint az Autóink oldalon).
// Az ár a <span class="hb-pr">-ben, a kaució / forint a <span class="hb-ck">-ban — az ár nélküli (_np) változat ezeket cseréli (hu-navhub.mjs).
const nf = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
function carsHtml(c) {
  const f = path.join(DIST, 'autoink', 'index.html');
  if (!fs.existsSync(f)) return '';
  const h = fs.readFileSync(f, 'utf8');
  const i = h.indexOf('id="panel-' + c.panel + '"'); if (i < 0) return '';
  const j = h.indexOf('id="panel-', i + 20); const P = h.slice(i, j > 0 ? j : undefined);
  const m = P.match(/window\.__ABSTOCK=(\[[\s\S]*?\]);/); if (!m) return '';
  let A; try { A = JSON.parse(m[1]); } catch (e) { return ''; }
  A = A.filter((a) => a && a.t && a.i && a.u && a.r && a.r[0]);
  if (!A.length) return '';
  /* forint-árfolyam: az Autóink kártyáján kiírt „1100 € ≈ 410 000 Ft” párosból (ha nincs, a forint elmarad) */
  const rm = P.match(/<b>(\d[\d\s\u00a0]*) € <span[^>]*>≈ ([\d\s\u00a0]+) Ft/);
  const rate = rm ? parseInt(rm[2].replace(/\D/g, ''), 10) / parseInt(rm[1].replace(/\D/g, ''), 10) : 0;
  const huf = (e) => rate ? '≈ ' + nf(Math.round(e * rate / 10000) * 10000) + ' Ft/hó · ' : '';
  const card = (a) => {
    const img = String(a.i).replace(/rule=mo-\d+/, 'rule=mo-640');
    const [km, eur] = a.r[0];
    const meta = [a.y, String(a.s || '').split('·').slice(1).map((x) => x.trim()).filter(Boolean).join(' · ')].filter(Boolean).join(' · ');
    return `<a class="hb-car" href="${esc(a.u)}"><span class="hb-cimg"><img src="${esc(img)}" alt="${esc(a.t)}" loading="lazy" referrerpolicy="no-referrer" width="640" height="427"></span>`
      + `<span class="hb-cb"><span class="hb-cm">${esc(meta)}</span><b class="hb-ct">${esc(a.t)}</b>`
      + `<span class="hb-cp"><span class="hb-pr"><b>${nf(eur)} €</b> / hó nettó · ${nf(km)} km</span></span>`
      + `<span class="hb-ck">${huf(eur)}${a.d ? 'kaució ' + nf(a.d) + ' €' : ''}</span>`
      + `<span class="hb-cgo">Részletek ${ARR}</span></span></a>`;
  };
  return `<section class="hb-sec hb-cars" id="autok">
  <div class="hb-wrap">
    <div class="hb-chead"><div><h2>${esc(c.h)} <span>(${A.length})</span></h2><p>${esc(c.p)}</p></div><a class="hb-all" href="${c.all[1]}">${esc(c.all[0])} ${ARR}</a></div>
    <div class="hb-cgrid">
      ${A.map(card).join('\n      ')}
    </div>
  </div>
</section>`;
}

/* ---------------------------------------------------------------- HTML */
const PAGE = (h) => {
  const faqJson = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: h.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) };
  const crumbs = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Főoldal', item: SITE + '/' },
    { '@type': 'ListItem', position: 2, name: h.menu, item: SITE + '/' + h.slug + '/' }] };
  return `<main id="ca-hub" data-dm-skip="1">
<section class="hb-hero">
  <div class="hb-wrap hb-hero-in">
    <div class="hb-hero-txt">
      <nav class="hb-crumb" aria-label="Morzsamenü"><a href="/">Főoldal</a><span>/</span><span aria-current="page">${esc(h.menu)}</span></nav>
      <div class="hb-ey">${esc(h.ey)}</div>
      <h1>${esc(h.h1)}<span>${esc(h.h1s)}</span></h1>
      <p class="hb-lead">${esc(h.lead)}</p>
    </div>
    <div class="hb-quick">${(h.quick || []).map(([i, t, d, u]) => `<a class="hb-q" href="${u}"><span class="hb-ic">${svg(IC[i], 22)}</span><span class="hb-qx"><b>${esc(t)}</b><span>${esc(d)}</span></span><span class="hb-qa">${ARR}</span></a>`).join('')}</div>
  </div>
</section>
${h.carsHtml || ''}
<section class="hb-sec hb-pt0">
  <div class="hb-wrap">
    <div class="hb-head"><h2>${esc(h.cardsH)}</h2><p>${esc(h.cardsP)}</p></div>
    <div class="hb-grid">
      ${h.cards.map(([i, t, d, u]) => `<a class="hb-card" href="${u}"><span class="hb-ic">${svg(IC[i], 22)}</span><b>${esc(t)}</b><span class="hb-cd">${esc(d)}</span><span class="hb-go">Megnézem ${ARR}</span></a>`).join('\n      ')}
    </div>
    ${h.extra ? `<a class="hb-q hb-extra" href="${h.extra[3]}"><span class="hb-ic">${svg(IC[h.extra[0]], 22)}</span><span class="hb-qx"><b>${esc(h.extra[1])}</b><span>${esc(h.extra[2])}</span></span><span class="hb-qa">${ARR}</span></a>` : ''}
  </div>
</section>

<section class="hb-sec hb-alt">
  <div class="hb-wrap">
    <div class="hb-head"><h2>${esc(h.stepsH)}</h2></div>
    <ol class="hb-steps">${h.steps.map(([t, d], k) => `<li><span class="hb-n">${String(k + 1).padStart(2, '0')}</span><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ol>
    <p class="hb-more"><a href="${h.stepsLink[1]}">${esc(h.stepsLink[0])} ${ARR}</a></p>
  </div>
</section>

<section class="hb-sec">
  <div class="hb-wrap hb-seo">
    <h2>${esc(h.seoH)}</h2>
    ${h.seo.map((p) => `<p>${p}</p>`).join('\n    ')}
  </div>
</section>

<section class="hb-sec hb-pt0">
  <div class="hb-wrap hb-faq">
    <h2>Gyakori kérdések</h2>
    ${h.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join('\n    ')}
  </div>
</section>

<section class="hb-sec hb-pt0" id="ajanlat">
  <div class="hb-wrap"><div class="hb-cta">
    <h2>${esc(h.ctaH)}</h2>
    <p>${esc(h.ctaP)}</p>
    <div class="hb-btns"><a class="hb-btn hb-pri" href="/autot-keresek/">Ajánlatot kérek ${ARR}</a><a class="hb-btn hb-ghost" href="tel:${TEL}">${svg(IC.phone, 18)} ${TELTXT}</a></div>
  </div></div>
</section>
<script type="application/ld+json">${JSON.stringify(faqJson)}</script>
<script type="application/ld+json">${JSON.stringify(crumbs)}</script>
</main>`;
};

const CSS = `<style id="ca-dark-hu-hub">
#ca-hub{--ink:#1D1D1F;--mut:#5F6368;--line:rgba(0,0,0,.08);--card:#fff;--alt:#F3F5F6;--ic:linear-gradient(145deg,#3A3D45,#1B1C21);--imgbg:#DFE3E4;display:block;color:var(--ink);background:transparent}
html.ca-dark #ca-hub{--ink:#F5F5F7;--mut:#A1A1A6;--line:rgba(255,255,255,.09);--card:linear-gradient(160deg,rgba(255,255,255,.06),rgba(255,255,255,.02)),#141518;--alt:rgba(255,255,255,.025);--ic:linear-gradient(145deg,#4A4D55,#24262B);--imgbg:#DFE3E4}
#ca-hub .hb-wrap{max-width:1180px;margin:0 auto;padding:0 24px}
#ca-hub .hb-hero{padding:calc(var(--navh,80px) + 30px) 0 10px}
#ca-hub .hb-hero-in{display:grid;grid-template-columns:1.1fr 1fr;gap:48px;align-items:end}
#ca-hub .hb-quick{display:flex;flex-direction:column;gap:12px}
#ca-hub .hb-q{display:flex;align-items:center;gap:16px;padding:16px 20px 16px 16px;border-radius:22px;background:var(--card);border:1px solid var(--line);text-decoration:none;color:inherit;box-shadow:0 18px 40px -30px rgba(0,0,0,.35);transition:transform .18s,border-color .18s}
#ca-hub .hb-q:hover{transform:translateY(-2px);border-color:rgba(226,0,26,.35)}
#ca-hub .hb-qx{display:flex;flex-direction:column;gap:3px;flex:1;min-width:0}
#ca-hub .hb-qx b{font-size:18px;letter-spacing:-.015em;color:var(--ink)}#ca-hub .hb-qx span{font-size:14.5px;color:var(--mut)}
#ca-hub .hb-qa{color:var(--mut);display:flex;transition:transform .15s,color .15s}#ca-hub .hb-q:hover .hb-qa{transform:translateX(3px);color:#E2001A}
#ca-hub .hb-extra{margin-top:14px}
#ca-hub .hb-cars{padding:30px 0 80px}
#ca-hub .hb-chead{display:flex;align-items:flex-end;justify-content:space-between;gap:24px;margin-bottom:24px}
#ca-hub .hb-chead h2{margin-bottom:6px}#ca-hub .hb-chead h2 span{color:#E2001A}#ca-hub .hb-chead p{margin:0;max-width:640px;font-size:15.5px}
#ca-hub .hb-all{flex:none;display:inline-flex;align-items:center;gap:8px;font-weight:700;color:#E2001A;text-decoration:none;white-space:nowrap}
#ca-hub .hb-cgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
#ca-hub .hb-car{display:flex;flex-direction:column;border-radius:22px;overflow:hidden;background:var(--card);border:1px solid var(--line);text-decoration:none;color:inherit;transition:transform .18s,box-shadow .18s,border-color .18s}
#ca-hub .hb-car:hover{transform:translateY(-3px);box-shadow:0 26px 48px -30px rgba(0,0,0,.4);border-color:rgba(226,0,26,.3)}
#ca-hub .hb-cimg{display:block;aspect-ratio:3/2;overflow:hidden;background:var(--imgbg)}
#ca-hub .hb-cimg img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .5s}#ca-hub .hb-car:hover .hb-cimg img{transform:scale(1.03)}
#ca-hub .hb-cb{display:flex;flex-direction:column;gap:6px;padding:16px 18px 18px;flex:1}
#ca-hub .hb-cm{font-size:12.5px;color:var(--mut)}
#ca-hub .hb-ct{font-size:17px;line-height:1.3;letter-spacing:-.01em;color:var(--ink);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.6em}
#ca-hub .hb-cp{margin-top:4px;font-size:14px;color:var(--mut)}#ca-hub .hb-cp b{font-size:21px;color:var(--ink);letter-spacing:-.02em}
#ca-hub .hb-ck{font-size:12.5px;color:var(--mut)}
#ca-hub .hb-cgo{margin-top:auto;padding-top:10px;display:inline-flex;align-items:center;gap:6px;font-size:13.5px;font-weight:700;color:#E2001A}
#ca-hub .hb-crumb{display:flex;gap:8px;font-size:13px;color:var(--mut);margin-bottom:22px}
#ca-hub .hb-crumb a{color:var(--mut);text-decoration:none}#ca-hub .hb-crumb a:hover{color:var(--ink)}
#ca-hub .hb-ey{font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#E2001A;margin-bottom:14px}
#ca-hub h1{font-size:clamp(40px,5.2vw,66px);line-height:1.03;letter-spacing:-.035em;font-weight:800;margin:0 0 18px;color:var(--ink)}
#ca-hub h1 span{display:block;font-size:.36em;line-height:1.35;letter-spacing:-.01em;font-weight:600;color:var(--mut);margin-top:12px}
#ca-hub .hb-lead{font-size:17.5px;line-height:1.65;color:var(--mut);max-width:540px;margin:0}
#ca-hub .hb-btns{display:flex;gap:10px;flex-wrap:wrap}
#ca-hub .hb-btn{display:inline-flex;align-items:center;gap:8px;height:50px;padding:0 24px;border-radius:999px;font-weight:700;font-size:15px;text-decoration:none;transition:transform .15s,background-color .15s,border-color .15s}
#ca-hub .hb-btn:hover{transform:translateY(-1px)}
#ca-hub .hb-pri{background:#E2001A;color:#fff!important;box-shadow:0 10px 24px -8px rgba(226,0,26,.55)}#ca-hub .hb-pri:hover{background:#C80017}
#ca-hub .hb-ghost{background:transparent;color:var(--ink)!important;border:1px solid var(--line)}
html.ca-dark #ca-hub .hb-ghost{border-color:rgba(255,255,255,.22)}
#ca-hub .hb-facts{display:flex;gap:30px;flex-wrap:wrap;margin-top:40px;padding-top:22px;border-top:1px solid var(--line);font-size:13.5px;color:var(--mut)}
#ca-hub .hb-facts b{display:block;color:var(--ink);font-size:16.5px;margin-bottom:2px}
#ca-hub .hb-hero-img{border-radius:28px;overflow:hidden;background:var(--imgbg);aspect-ratio:1400/760;display:flex;align-items:center}
#ca-hub .hb-hero-img img{width:100%;height:auto;display:block}
#ca-hub .hb-sec{padding:80px 0}#ca-hub .hb-pt0{padding-top:0}
#ca-hub .hb-alt{background:var(--alt)}
#ca-hub h2{font-size:clamp(28px,3.4vw,42px);line-height:1.12;letter-spacing:-.03em;font-weight:800;margin:0 0 14px;color:var(--ink)}
#ca-hub p{color:var(--mut);font-size:16.5px;line-height:1.7;margin:0 0 16px}
#ca-hub .hb-head{max-width:680px;margin:0 auto 38px;text-align:center}
#ca-hub .hb-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
#ca-hub .hb-card{display:flex;flex-direction:column;gap:6px;padding:24px 20px 20px;border-radius:22px;background:var(--card);border:1px solid var(--line);text-decoration:none;color:inherit;transition:transform .18s,box-shadow .18s,border-color .18s}
#ca-hub .hb-card:hover{transform:translateY(-3px);box-shadow:0 24px 44px -28px rgba(0,0,0,.35);border-color:rgba(226,0,26,.35)}
#ca-hub .hb-card b{font-size:17px;color:var(--ink);margin-top:12px;letter-spacing:-.01em}
#ca-hub .hb-cd{font-size:14px;line-height:1.55;color:var(--mut);flex:1}
#ca-hub .hb-go{display:inline-flex;align-items:center;gap:6px;margin-top:12px;font-size:13.5px;font-weight:700;color:#E2001A}
#ca-hub .hb-go svg{transition:transform .15s}#ca-hub .hb-card:hover .hb-go svg{transform:translateX(3px)}
#ca-hub .hb-ic{width:46px;height:46px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:var(--ic);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.18)}
#ca-hub .hb-steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;counter-reset:s}
#ca-hub .hb-steps li{display:flex;flex-direction:column;gap:6px;padding:24px 22px;border-radius:22px;background:var(--card);border:1px solid var(--line)}
#ca-hub .hb-n{display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:12px;background:#E2001A;color:#fff;font-weight:800;font-size:15px;margin-bottom:10px}
#ca-hub .hb-steps b{font-size:17px;color:var(--ink)}#ca-hub .hb-steps li>span:last-child{font-size:14px;line-height:1.55;color:var(--mut)}
#ca-hub .hb-more{text-align:center;margin:28px 0 0}
#ca-hub .hb-more a{display:inline-flex;align-items:center;gap:8px;font-weight:700;color:#E2001A;text-decoration:none}
#ca-hub .hb-seo{max-width:820px}
#ca-hub .hb-seo a{color:#E2001A;font-weight:600;text-decoration:none}#ca-hub .hb-seo a:hover{text-decoration:underline}
#ca-hub .hb-seo strong{color:var(--ink)}
#ca-hub .hb-faq{max-width:820px}
#ca-hub .hb-faq details{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:0 20px;margin-bottom:10px}
#ca-hub .hb-faq summary{list-style:none;cursor:pointer;font-weight:700;font-size:16.5px;padding:18px 0;display:flex;justify-content:space-between;align-items:center;gap:14px;color:var(--ink)}
#ca-hub .hb-faq summary::-webkit-details-marker{display:none}
#ca-hub .hb-pl{flex:none;width:28px;height:28px;border-radius:8px;background:rgba(226,0,26,.1);color:#E2001A;display:flex;align-items:center;justify-content:center;font-size:18px;transition:transform .2s}
#ca-hub .hb-faq details[open] .hb-pl{transform:rotate(45deg)}
#ca-hub .hb-faq details p{font-size:15.5px;margin:0 0 18px}#ca-hub .hb-faq details a{color:#E2001A;font-weight:600}
#ca-hub .hb-cta{text-align:center;padding:60px 28px;border-radius:32px;background:var(--card);border:1px solid var(--line);box-shadow:0 30px 60px -40px rgba(0,0,0,.3)}
#ca-hub .hb-cta p{max-width:520px;margin:0 auto 26px}#ca-hub .hb-cta .hb-btns{justify-content:center}
@media(max-width:1000px){#ca-hub .hb-grid,#ca-hub .hb-steps,#ca-hub .hb-cgrid{grid-template-columns:repeat(2,minmax(0,1fr))}#ca-hub .hb-hero-in{grid-template-columns:1fr;gap:24px}#ca-hub .hb-chead{flex-direction:column;align-items:flex-start;gap:10px}}
@media(max-width:600px){#ca-hub .hb-cgrid{grid-template-columns:1fr}#ca-hub .hb-cars{padding:10px 0 56px}#ca-hub .hb-q{padding:14px 16px 14px 12px}#ca-hub .hb-qx b{font-size:16.5px}#ca-hub .hb-hero{padding:calc(var(--navh,72px) + 20px) 0 28px}#ca-hub .hb-sec{padding:56px 0}#ca-hub .hb-pt0{padding-top:0}#ca-hub .hb-grid,#ca-hub .hb-steps{grid-template-columns:1fr}#ca-hub .hb-facts{gap:16px}#ca-hub .hb-btn{width:100%;justify-content:center}#ca-hub .hb-cta{padding:40px 20px}#ca-hub .hb-wrap{padding:0 16px}}
</style>`;

/* ---------------------------------------------------------------- építés (mint a hu-pages.mjs make()) */
function make(tpl, slug, title, desc, main) {
  let t = tpl
    .replace(/<link rel="canonical"[^>]*>\s*/g, '')
    .replace(/<link rel="alternate" hreflang[^>]*>\s*/g, '')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, '')
    .replace(/<meta property="og:(url|title|description)"[^>]*>\s*/g, '')
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(desc)}">`)
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<head>/, `<head><link rel="canonical" href="${SITE}/${slug}/"><meta property="og:url" content="${SITE}/${slug}/"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">`)
    .replace(/<main[\s>][\s\S]*?<\/main>/, () => main)
    .replace('</head>', CSS + '</head>')
    .replace(/(<a[^>]*href="\/impresszum\/?")\s+aria-current="page"/g, '$1')
    .replace(/(class="langopt" href=")(\/(?:[a-z]{2}\/)?)impresszum\/"/g, '$1$2"')
    .replace(/(href="https:\/\/www\.caradvance\.(?:sk|cz)\/)impresszum\/"/g, '$1"');
  const dir = path.join(DIST, slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), t);
}

function run() {
  const tplF = ['impresszum', 'adatkezeles', 'aszf'].map((d) => path.join(DIST, d, 'index.html')).find((f) => fs.existsSync(f));
  if (!tplF) return 'nincs sablon oldal — kihagyva';
  const tpl = fs.readFileSync(tplF, 'utf8');
  if (!/<html[^>]*lang="hu"/.test(tpl) || (tpl.match(/<main[\s>]/g) || []).length !== 1) return 'a sablon nem megfelelő — kihagyva';
  for (const h of HUBS) { if (h.cars) h.carsHtml = carsHtml(h.cars); make(tpl, h.slug, h.title, h.desc, PAGE(h)); }
  return 'kész: ' + HUBS.map((h) => '/' + h.slug + '/').join(', ');
}
if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  try { console.log('[hu-hubs] ' + run()); } catch (e) { console.log('[hu-hubs] hiba: ' + (e && e.message || e)); }
}
