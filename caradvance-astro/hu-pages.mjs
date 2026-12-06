// Build lépés (a hu-404 után, a hu-fix ELŐTT): két új magyar oldal egy meglévő magyar oldal (impresszum) keretéből.
//  • /cegeknek/ — Benchmark (járműbeszerzés tesztre, összehasonlításra), Rendezvények, Céges tartós bérlet
//    (a caradvance.de/services/benchmark tartalma magyarul)
//  • /vip/      — külön VIP világ a luxusautó-bérléshez (saját fejléc, világos módban elefántcsont-arany, sötétben fekete-arany)
// A fejléc/menü/lábléc a sablonból jön, a hu-fix.mjs utána rakja rá a menü-módosításokat. CSAK magyar, idempotens.
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve(process.cwd(), 'dist');
const SITE = 'https://www.caradvance.hu';
const MAIL = 'info@caradvance.hu';
const TEL = '+36302336060', TELTXT = '+36 30 233 6060';

const svg = (p, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ARR = svg('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>', 17);
const CHK = svg('<path d="M20 6 9 17l-5-5"/>', 16);
const IC = {
  clinic: '<path d="M9 3h6M10 3v5L5 18a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-10V3"/><path d="M7.5 14h9"/>',
  launch: '<path d="M4 20 20 4"/><path d="M14 4h6v6"/><path d="M4 14v6h6"/>',
  brand: '<path d="M12 3l2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.8z"/>',
  media: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
  incentive: '<path d="M20 12v9H4v-9"/><path d="M2 7h20v5H2z"/><path d="M12 21V7"/><path d="M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  fleet: '<path d="M3 13l2-5a2 2 0 0 1 2-1h10a2 2 0 0 1 2 1l2 5v4h-2"/><path d="M3 17v-4h18"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
  phone: '<path d="M5 4h3.5l1.8 4.5-2.3 1.4a11 11 0 0 0 6.1 6.1l1.4-2.3L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 6.5 8.5 6 8.5-6"/>',
  crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6"/>',
  lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>',
};

// ---------------------------------------------------------------- Cégeknek
const CORP = `<main id="ca-corp" data-dm-skip="1">
<section class="cp-hero">
  <div class="cp-hero-bg" style="background-image:url('/cover-ceges-auto-operativ-lizing-tartos-berlet.webp')"></div>
  <div class="cp-wrap cp-hero-in">
    <div class="cp-ey">Cégeknek · Benchmark</div>
    <h1>Benchmark <span>powered by Caradvance</span></h1>
    <p class="cp-lead">Bármely autó, bárhonnan — beszerzés tesztre, összehasonlításra és rendezvényekre, bérelve vagy megvásárolva. Ha kereke van, előkerítjük.</p>
    <div class="cp-btns"><a class="cp-btn cp-pri" href="#kapcsolat">Ajánlatot kérek ${ARR}</a><a class="cp-btn cp-btn2" href="#benchmark">Szolgáltatásaink</a></div>
    <div class="cp-facts"><span><b>20+ év</b>tapasztalat</span><span><b>Partnerhálózat</b>gyártók, kereskedők, importőrök</span><span><b>Bérlés vagy vásárlás</b>ahogy a projektnek jobb</span></div>
  </div>
</section>

<section class="cp-sec" id="benchmark">
  <div class="cp-wrap cp-split">
    <div class="cp-img" style="background-image:url('/caradvance-hero-beszerzesi-poster.jpg')"></div>
    <div class="cp-txt">
      <div class="cp-ey">„A kapcsolati háló a minden”</div>
      <h2>Járműkutatás és beszerzés</h2>
      <p>A megadott specifikáció alapján a világpiacon felkutatjuk a kért autót, és megszervezzük a bérlését vagy megvásárlását — legyen szó konkurens modellről tesztre, összehasonlításra vagy fejlesztési projekthez.</p>
      <ul class="cp-list">
        <li>${CHK}<span>Keresés pontosan a te specifikációd szerint, világszerte</span></li>
        <li>${CHK}<span>Bérlés vagy vásárlás — a projekt igényei szerint</span></li>
        <li>${CHK}<span>Sokéves kapcsolat német és nemzetközi gyártók flottáival, kereskedőkkel, importőrökkel és autókölcsönzőkkel</span></li>
      </ul>
      <a class="cp-link" href="#kapcsolat">Autót keresek a projekthez ${ARR}</a>
    </div>
  </div>
</section>

<section class="cp-sec cp-alt" id="rendezvenyek">
  <div class="cp-wrap">
    <div class="cp-head">
      <div class="cp-ey">„A márkák élménye”</div>
      <h2>Rendezvényszervezés</h2>
      <p>Egyedi, autós céges rendezvényeket tervezünk és valósítunk meg — belső és külső eseményekhez —, hogy a márkák egyedien és tartósan átélhetővé váljanak.</p>
    </div>
    <div class="cp-grid">
      ${[['clinic', 'Car clinic és termékoktatás', 'Vásárlói tesztek és oktatások valós autókkal'],
         ['launch', 'Modellbemutató', 'Piaci bevezetés a megfelelő autókkal és helyszínnel'],
         ['brand', 'Márkakampány', 'Élményalapú kampányok a márka köré'],
         ['media', 'Média- és filmforgatás', 'Autók beszerzése és kezelése forgatásokhoz'],
         ['incentive', 'Incentive rendezvény', 'Emlékezetes élmény munkatársaknak, partnereknek']]
        .map(([i, t, d]) => `<div class="cp-card"><span class="cp-ic">${svg(IC[i], 22)}</span><b>${t}</b><span>${d}</span></div>`).join('')}
    </div>
  </div>
</section>

<section class="cp-sec">
  <div class="cp-wrap cp-fleet">
    <span class="cp-ic cp-ic-lg">${svg(IC.fleet, 26)}</span>
    <div><h3>Céges tartós bérlet és flotta</h3><p>Új autók havidíjjal, nettó árakon — szerviz, biztosítás és adó egy díjban, egyetlen autótól a teljes flottáig.</p></div>
    <div class="cp-fleet-btns"><a class="cp-btn cp-pri" href="/tartos-berlet/#cegeknek">Céges tartós bérlet ${ARR}</a><a class="cp-btn cp-btn2" href="/operativ-lizing/">Operatív lízing</a></div>
  </div>
</section>

<section class="cp-sec" id="kapcsolat">
  <div class="cp-wrap"><div class="cp-cta">
    <div class="cp-ey cp-ey-l">Következő lépés</div>
    <h2>Készen állsz a következő projektre?</h2>
    <p>Írd meg, milyen autóra vagy rendezvényre van szükséged — egyedi ajánlattal jelentkezünk.</p>
    <div class="cp-btns"><a class="cp-btn cp-pri" href="mailto:${MAIL}?subject=Benchmark%20%2F%20c%C3%A9ges%20aj%C3%A1nlatk%C3%A9r%C3%A9s">${svg(IC.mail, 18)} Írj nekünk</a><a class="cp-btn cp-ghost" href="tel:${TEL}">${svg(IC.phone, 18)} ${TELTXT}</a></div>
  </div></div>
</section>
</main>`;

const CORP_CSS = `<style id="ca-dark-hu-corp">
#ca-corp{--ink:#1D1D1F;--mut:#6E6E73;--line:rgba(0,0,0,.08);--card:#fff;--alt:#F5F5F7;--ic:linear-gradient(145deg,#3A3D45,#1B1C21);display:block;color:var(--ink);background:transparent}
html.ca-dark #ca-corp{--ink:#F5F5F7;--mut:#A1A1A6;--line:rgba(255,255,255,.09);--card:linear-gradient(160deg,rgba(255,255,255,.06),rgba(255,255,255,.02)),#141518;--alt:rgba(255,255,255,.025);--ic:linear-gradient(145deg,#4A4D55,#24262B)}
#ca-corp .cp-wrap{max-width:1160px;margin:0 auto;padding:0 24px}
#ca-corp .cp-hero{position:relative;overflow:hidden;margin-top:calc(-1 * var(--navh,80px));padding:calc(var(--navh,80px) + 110px) 0 90px;color:#fff;background:#0B0B0D}
#ca-corp .cp-hero-bg{position:absolute;inset:0;background-size:cover;background-position:center;filter:brightness(.5)}
#ca-corp .cp-hero:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(11,11,13,.85) 0%,rgba(11,11,13,.35) 60%,rgba(11,11,13,.1)),linear-gradient(180deg,transparent 60%,rgba(11,11,13,.6))}
html:not(.ca-dark) #ca-corp .cp-hero{-webkit-mask-image:linear-gradient(180deg,#000 88%,transparent);mask-image:linear-gradient(180deg,#000 88%,transparent)}
#ca-corp .cp-hero-in{position:relative;z-index:1}
#ca-corp .cp-ey{font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#E2001A;margin-bottom:14px}
#ca-corp .cp-hero .cp-ey{color:#FF6B78}
#ca-corp h1{font-size:clamp(40px,6vw,72px);line-height:1.02;letter-spacing:-.035em;font-weight:800;margin:0 0 18px;max-width:780px}
#ca-corp h1 span{display:block;font-size:.42em;letter-spacing:-.01em;font-weight:600;color:rgba(255,255,255,.7);margin-top:10px}
#ca-corp .cp-lead{font-size:18px;line-height:1.6;color:rgba(255,255,255,.82);max-width:560px;margin:0 0 28px}
#ca-corp .cp-btns{display:flex;gap:10px;flex-wrap:wrap}
#ca-corp .cp-btn{display:inline-flex;align-items:center;gap:8px;height:50px;padding:0 24px;border-radius:999px;font-weight:700;font-size:15px;text-decoration:none;transition:transform .15s,background-color .15s,border-color .15s}
#ca-corp .cp-btn:hover{transform:translateY(-1px)}
#ca-corp .cp-pri{background:#E2001A;color:#fff!important;box-shadow:0 10px 24px -8px rgba(226,0,26,.55)}
#ca-corp .cp-pri:hover{background:#C80017}
#ca-corp .cp-btn2{background:rgba(255,255,255,.12);color:#fff!important;border:1px solid rgba(255,255,255,.22);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
#ca-corp .cp-facts{display:flex;gap:34px;flex-wrap:wrap;margin-top:46px;padding-top:24px;border-top:1px solid rgba(255,255,255,.16);font-size:13.5px;color:rgba(255,255,255,.7)}
#ca-corp .cp-facts b{display:block;color:#fff;font-size:17px;margin-bottom:2px}
#ca-corp .cp-sec{padding:84px 0}
#ca-corp .cp-alt{background:var(--alt)}
#ca-corp h2{font-size:clamp(30px,3.6vw,44px);line-height:1.1;letter-spacing:-.03em;font-weight:800;margin:0 0 16px;color:var(--ink)}
#ca-corp h3{font-size:22px;letter-spacing:-.02em;margin:0 0 6px;color:var(--ink)}
#ca-corp p{color:var(--mut);font-size:16.5px;line-height:1.65;margin:0 0 18px}
#ca-corp .cp-split{display:grid;grid-template-columns:1.05fr 1fr;gap:56px;align-items:center}
#ca-corp .cp-img{aspect-ratio:4/3;border-radius:26px;background-size:cover;background-position:center;box-shadow:0 30px 60px -30px rgba(0,0,0,.45)}
#ca-corp .cp-list{list-style:none;padding:0;margin:0 0 24px;display:grid;gap:12px}
#ca-corp .cp-list li{display:flex;gap:12px;align-items:flex-start;font-size:15.5px;line-height:1.5;color:var(--ink)}
#ca-corp .cp-list svg{flex:none;margin-top:2px;padding:4px;width:24px;height:24px;border-radius:50%;background:rgba(48,209,88,.14);color:#1FA34A}
#ca-corp .cp-link{display:inline-flex;align-items:center;gap:8px;font-weight:700;color:#E2001A;text-decoration:none}
#ca-corp .cp-link:hover svg{transform:translateX(3px)}#ca-corp .cp-link svg{transition:transform .15s}
#ca-corp .cp-head{max-width:680px;margin:0 auto 40px;text-align:center}
#ca-corp .cp-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}
#ca-corp .cp-card{display:flex;flex-direction:column;gap:6px;padding:22px 18px;border-radius:20px;background:var(--card);border:1px solid var(--line)}
#ca-corp .cp-card b{font-size:16px;color:var(--ink);margin-top:10px}
#ca-corp .cp-card>span:last-child{font-size:13.5px;line-height:1.5;color:var(--mut)}
#ca-corp .cp-ic{width:46px;height:46px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:var(--ic);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.18)}
#ca-corp .cp-ic-lg{width:58px;height:58px;border-radius:17px;flex:none}
#ca-corp .cp-fleet{display:flex;align-items:center;gap:24px;padding:28px 30px!important;border-radius:26px;background:var(--card);border:1px solid var(--line)}
#ca-corp .cp-fleet>div:nth-child(2){flex:1;min-width:0}#ca-corp .cp-fleet p{margin:0}
#ca-corp .cp-fleet .cp-btn2{background:transparent;color:var(--ink)!important;border:1px solid var(--line);-webkit-backdrop-filter:none;backdrop-filter:none}
#ca-corp .cp-fleet-btns{display:flex;gap:10px;flex-wrap:wrap}
#ca-corp .cp-cta{text-align:center;padding:64px 28px;border-radius:32px;background:radial-gradient(60% 120% at 50% 120%,rgba(226,0,26,.28),transparent 70%),#121317;color:#fff}
html:not(.ca-dark) #ca-corp .cp-cta{background:radial-gradient(60% 120% at 50% 120%,rgba(18,19,23,.08),transparent 70%),#fff;color:var(--ink);border:1px solid var(--line);box-shadow:0 30px 60px -40px rgba(0,0,0,.35)}
#ca-corp .cp-cta h2{color:inherit}#ca-corp .cp-cta p{max-width:520px;margin:0 auto 26px}
html.ca-dark #ca-corp .cp-cta{border:1px solid var(--line)}
#ca-corp .cp-cta .cp-btns{justify-content:center}
#ca-corp .cp-ey-l{color:#E2001A}
#ca-corp .cp-ghost{border:1px solid var(--line);color:var(--ink)!important;background:transparent}
html.ca-dark #ca-corp .cp-ghost{border-color:rgba(255,255,255,.22);color:#fff!important}
#ca-corp [id]{scroll-margin-top:calc(var(--navh,80px) + 20px)}
@media(max-width:1000px){#ca-corp .cp-grid{grid-template-columns:repeat(2,minmax(0,1fr))}#ca-corp .cp-split{grid-template-columns:1fr;gap:30px}#ca-corp .cp-fleet{flex-wrap:wrap}}
@media(max-width:600px){#ca-corp .cp-hero{padding:calc(var(--navh,72px) + 60px) 0 60px}#ca-corp .cp-sec{padding:60px 0}#ca-corp .cp-grid{grid-template-columns:1fr}#ca-corp .cp-facts{gap:18px}#ca-corp .cp-btn{width:100%;justify-content:center}#ca-corp .cp-fleet{padding:22px!important}#ca-corp .cp-cta{padding:44px 20px}}
</style>`;

// ---------------------------------------------------------------- VIP
// VIP flotta (forrás: caradvance.de „Verfügbare Fahrzeuge”, a luxusautók; a fotókat a caradvance.de képoptimalizálója szolgálja ki)
const SB = 'https://dojspukytlbetcrsgwld.supabase.co/storage/v1/object/public/fahrzeuge_bilder/';
// saját, feltöltött fotóknál (a fájlnév '/'-rel kezdődik) a helyi fájlt használjuk
const IMG = (id, f, w = 1080) => f.startsWith('/') ? f : 'https://caradvance.de/_next/image?url=' + encodeURIComponent(SB + id + '/' + f) + '&w=' + w + '&q=75';
const FLEET = [ // [név, kategória, napidíj, hétvége, hét, adatok, mappa, fotók] — bruttó (áfával) euró; 0 = ár kérésre
  ['Ferrari 812 GTS Superfast', 'Sportautó', 2678, 7081, 14726, ['Automata', '800 LE', '2 ülés'], '5538', ['/vip/812/812-01.jpg', '/vip/812/812-02.jpg', '/vip/812/812-03.jpg', '/vip/812/812-04.jpg', '/vip/812/812-05.jpg', '/vip/812/812-06.jpg', '/vip/812/812-07.jpg']],
  ['Ferrari SF90 Spider', 'Sportautó', 2678, 7081, 14875, ['Automata', '1001 LE', '2 ülés'], '5569', ['/vip/sf90/sf90-hero.jpg', '/vip/sf90/sf90-02.jpg', '/vip/sf90/sf90-03.jpg', '/vip/sf90/sf90-04.jpg', '/vip/sf90/sf90-05.jpg', '/vip/sf90/sf90-06.jpg']],
  ['Ferrari 296 GTS', 'Sportautó', 1695, 3950, 9900, ['Automata', 'Benzin', '2 ülés'], '5706', ['/vip/296/296-photo-02.jpg', '/vip/296/296-photo-03.jpg', '/vip/296/296-photo-04.jpg', '/vip/296/296-photo-05.jpg', '/vip/296/296-photo-06.jpg', '/vip/296/296-photo-01.jpg']],
  ['Ferrari F8 Spider', 'Cabrio', 1660, 4980, 11841, ['Automata', '720 LE', '2 ülés'], '5537', ['IMG_9021.jpg', 'IMG_9023.jpg', 'IMG_9022.jpg', 'IMG_9024.jpg']],
  ['Ferrari F8 Spider', 'Cabrio', 1660, 4980, 9960, ['Automata', 'Benzin'], '5531', ['IMG_7951.jpg', 'IMG_7955.jpg', 'IMG_7959.jpg', 'IMG_7952.jpg', 'IMG_7953.jpg']],
  ['Ferrari Amalfi', 'Sportautó', 1541, 7081, 15411, ['Automata', 'Benzin'], '5599', ['IMG_8940.jpg', 'IMG_8934.jpg', 'IMG_8941.jpg', 'IMG_8936.jpg']],
  ['Ferrari Roma Spider', 'Cabrio', 1541, 4701, 9461, ['Automata', 'Benzin'], '5628', ['/vip/roma/roma-02.jpg', '/vip/roma/roma-03.jpg', '/vip/roma/roma-04.jpg', '/vip/roma/roma-05.jpg', '/vip/roma/roma-06.jpg', '/vip/roma/roma-07.jpg', '/vip/roma/roma-08.jpg', '/vip/roma/roma-09.jpg', '/vip/roma/roma-10.jpg', '/vip/roma/roma-11.jpg']],
  ['Porsche 911 Targa 4S', 'Sportautó', 1184, 3511, 6486, ['Automata', '480 LE', 'Összkerék'], '5680', ['/vip/targa/targa-01.jpg', '/vip/targa/targa-02.jpg', '/vip/targa/targa-03.jpg', '/vip/targa/targa-04.jpg', '/vip/targa/targa-05.jpg', '/vip/targa/targa-06.jpg']],
  ['Porsche 911 Carrera GTS Cabriolet', 'Cabrio', 1184, 3209, 6486, ['Automata', '541 LE', '2 ülés'], '5532', ['/vip/gts/gts-01.jpg', '/vip/gts/gts-02.jpg', '/vip/gts/gts-03.jpg', '/vip/gts/gts-04.jpg', '/vip/gts/gts-05.jpg', '/vip/gts/gts-06.jpg', '/vip/gts/gts-07.jpg', '/vip/gts/gts-08.jpg', '/vip/gts/gts-09.jpg', '/vip/gts/gts-10.jpg', '/vip/gts/gts-11.jpg', '/vip/gts/gts-12.jpg', '/vip/gts/gts-13.jpg']],
  ['Bentley Continental GTC', 'Cabrio', 1131, 4701, 7081, ['Automata', '4 ülés'], '5541', ['Bentley_Continental_GTC_schwarz_front.jpg']],
  ['Mercedes-AMG GT R', 'Sportautó', 1070, 3273, 4701, ['Automata', '585 LE', '2 ülés'], '4946', ['1712986-2026.02.11.13.02.50-WMX1903791A018427_0.jpg', '1712986-2026.02.11.13.02.55-WMX1903791A018427_6.jpg', '1712986-2026.02.11.13.02.54-WMX1903791A018427_4.jpg', '1712986-2026.02.11.13.02.52-WMX1903791A018427_2.jpg']],
  ['BMW M3 Competition', 'Limuzin', 1070, 2678, 4701, ['Automata'], '5623', ['/vip/m3/m3-01.jpg', '/vip/m3/m3-02.jpg', '/vip/m3/m3-03.jpg', '/vip/m3/m3-04.jpg', '/vip/m3/m3-05.jpg', '/vip/m3/m3-06.jpg', '/vip/m3/m3-07.jpg', '/vip/m3/m3-08.jpg', '/vip/m3/m3-09.jpg', '/vip/m3/m3-10.jpg', '/vip/m3/m3-11.jpg']],
  ['BMW X6 M', 'SUV', 1065, 2916, 4701, ['Automata', '625 LE', 'Összkerék'], '1110', ['1711423-2026.01.19.14.15.04_api_v1_mo-prod_images_0e_0ef4f89a-377a-4547-b32d-750a72eac7e8', '1711423-2026.01.19.14.15.04_api_v1_mo-prod_images_91_916df7a5-9de6-40f2-9b6e-9dfb5c18fef8', '1711423-2026.01.19.14.15.04_api_v1_mo-prod_images_a9_a9c55bed-526e-4147-b6dc-53dfaf01fbbb', '1711423-2026.01.19.14.15.04_api_v1_mo-prod_images_1e_1e068e85-4460-4432-8f20-9fc2f2408fb3']],
  ['Audi SQ7', 'SUV', 594, 2374, 4165, ['Automata', '507 LE', '7 ülés'], '4940', ['1718552-2026.02.24.14.49.39-WUAZZZ4M0SD042434_0.jpg', '1718552-2026.02.24.14.49.44-WUAZZZ4M0SD042434_6.jpg', '1718552-2026.02.24.14.49.43-WUAZZZ4M0SD042434_4.jpg', '1718552-2026.02.24.14.49.41-WUAZZZ4M0SD042434_2.jpg']],
  ['Mercedes S 350', 'Limuzin', 0, 0, 0, ['Automata'], '5589', ['/vip/s350/s350-01.jpg', '/vip/s350/s350-02.jpg', '/vip/s350/s350-03.jpg', '/vip/s350/s350-04.jpg', '/vip/s350/s350-05.jpg', '/vip/s350/s350-06.jpg', '/vip/s350/s350-07.jpg', '/vip/s350/s350-08.jpg', '/vip/s350/s350-09.jpg', '/vip/s350/s350-10.jpg', '/vip/s350/s350-11.jpg', '/vip/s350/s350-12.jpg', '/vip/s350/s350-13.jpg']],
];
const AVAIL = { '5532': '2026. dec. 1-től', '4946': '2026. dec. 1-től', '1110': '2026. dec. 29-től', '4940': '2027. febr. 1-től' };
const NOPHOTO = {}; // ide kerül az autó mappa-azonosítója, ha nincs fotója
// Borítókép autónként: flottakártya, a foglalás autóválasztója és az autóoldal telefonos fejléce ezt mutatja,
// ha az első fotó ezekhez túl szűk kivágású (a teljes autó nem fér bele). Ha nincs megadva, az első fotó megy.
const CAR_COVER = { '5538': '/vip/812/812-cover.jpg', '5680': '/vip/targa/targa-cover.jpg', '4946': '/vip/amggtr/amggtr-cover.jpg', '5706': '/vip/296/296-cover-2.jpg', '5628': '/vip/roma/roma-cover.jpg', '5532': '/vip/gts/gts-cover.jpg', '5623': '/vip/m3/m3-cover.jpg' };
const COVER = (id, imgs, w) => CAR_COVER[id] || IMG(id, imgs[0], w);
// Rövid, néma videóelőnézet a flottakártyán (2. változat: rámutatásra / érintésre indul a fotó helyén). Ahol nincs, a kártya csak megnő.
const CAR_PREVIEW = { '5569': '/vip/sf90/sf90-preview.mp4', '5538': '/vip/812/812-preview.mp4', '5680': '/vip/targa/targa-preview.mp4', '4946': '/vip/amggtr/amggtr-preview.mp4', '5706': '/vip/296/296-preview-2.mp4', '5628': '/vip/roma/roma-preview.mp4', '5532': '/vip/gts/gts-preview.mp4', '5623': '/vip/m3/m3-preview.mp4' };
const eur = n => '€' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
const BRAND = n => n.split(/[ -]/)[0];
// adatsorok a Romans-féle tiszta kártyához (címke: érték)
const ROWS = (cat, specs) => {
  const r = [['Kategória', cat]];
  const hp = specs.find(x => /LE$/.test(x)); if (hp) r.push(['Teljesítmény', hp]);
  const seat = specs.find(x => /ülés$/.test(x)); if (seat) r.push(['Ülések', seat.replace(' ülés', '')]);
  r.push(['Váltó', specs.includes('Automata') ? 'Automata' : '—']);
  if (specs.includes('Összkerék')) r.push(['Hajtás', 'Összkerék']);
  r.push(['Futásteljesítmény', '200 km / nap']);
  return r;
};
const FLEET_HTML = FLEET.map(([name, cat, price, we, wk, specs, id, imgs]) => `<article class="vp-car" data-cat="${cat}" data-brand="${BRAND(name)}">
    <div class="vp-media">
      <div class="vp-gal" tabindex="0" aria-label="${name} fotói">${NOPHOTO[id] ? `<div class="vp-nophoto"><span>${name.split(' ')[0]}</span>Fotó hamarosan</div>` : imgs.map((f, i) => `<img src="${IMG(id, f)}" data-big="${IMG(id, f, 1920)}" alt="${name}${i ? ' – ' + (i + 1) + '. fotó' : ''}" loading="lazy" decoding="async" width="1080" height="720">`).join('')}</div>
      ${NOPHOTO[id] ? '' : `<button type="button" class="vp-zoom" aria-label="${name} fotói teljes képernyőn">${svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', 17)}</button>`}
      ${imgs.length > 1 && !NOPHOTO[id] ? `<button type="button" class="vp-arr vp-arr-p" aria-label="Előző fotó" disabled>${svg('<path d="m15 6-6 6 6 6"/>', 20)}</button><button type="button" class="vp-arr vp-arr-n" aria-label="Következő fotó">${svg('<path d="m9 6 6 6-6 6"/>', 20)}</button>` : ''}
      ${imgs.length > 1 && !NOPHOTO[id] ? `<div class="vp-dots">${imgs.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div>` : ''}
      <span class="vp-av${AVAIL[id] ? ' vp-av-later' : ''}">${AVAIL[id] ? 'Elérhető ' + AVAIL[id] : 'Azonnal elérhető'}</span>
    </div>
    <div class="vp-cb">
      <div class="vp-cbtop"><span class="vp-cbbrand">${BRAND(name)} · ${cat}</span><span class="vp-cbav${AVAIL[id] ? ' later' : ''}"><i></i>${AVAIL[id] ? 'Elérhető ' + AVAIL[id] : 'Azonnal elérhető'}</span></div>
      <h3>${name}</h3>
      <div class="vp-prrow"><span>Napidíj</span>${price ? `<b>${eur(price)}</b>` : `<b>Ár kérésre</b>`}</div>
      ${price ? `<div class="vp-prsub"><span class="vp-huf" data-eur="${price}" hidden></span><span>áfával</span></div>` : ''}
      <dl class="vp-rows">${ROWS(cat, specs).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}${price ? `<div><dt>Hétvége</dt><dd>${eur(we)}</dd></div><div><dt>Egy hét</dt><dd>${eur(wk)}</dd></div>` : ''}</dl>
      <div class="vp-cbbtns"><a class="vp-btn vp-gold vp-ask" href="#foglalas" data-car="${name}">Ajánlatot kérek</a>${NOPHOTO[id] ? '' : `<button type="button" class="vp-btn vp-ghost vp-zoom2">Fotók (${imgs.length})</button>`}</div>
    </div>
  </article>`).join('\n  ');
// VIP flotta: magazinos rács (vegyes méretek, éles sarkú fotók), kattintásra oldalról becsúszó részletes panel
const PAD = n => String(n).padStart(2, '0');
const GRID_ORDER = [0, 7, 1, 10, 11, 6, 4, 2, 12, 5, 9, 3, 13, 8, 14]; // látvány szerint vegyes sorrend
const GRID_SIZE = ['s7', 's5', 's4', 's4', 's4', 's5', 's7', 's4', 's4', 's4', 's6', 's6', 's4', 's4', 's4'];
const SHORT = (cat, specs) => [cat, ...specs.filter(x => x !== 'Automata')].slice(0, 3).join(' · ');
const AVTXT = id => AVAIL[id] ? 'Elérhető ' + AVAIL[id] : 'Azonnal elérhető';
// autónkénti aloldal (/vip/flotta/<slug>/) címe; azonos nevű autóknál sorszám kerül a végére
const SLUG = (() => { const seen = {}; return FLEET.map(([name]) => { const b = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); seen[b] = (seen[b] || 0) + 1; return seen[b] > 1 ? b + '-' + seen[b] : b; }); })();
// a kártya címe két részben (márka + típus): alapból egy sorban, ugyanúgy, mint eddig; a „Reserve” nézet külön sorba töri
const H3 = name => { const i = name.indexOf(' '); return i < 0 ? name : `<span class="vp-gi-b">${name.slice(0, i)}</span> <span class="vp-gi-m">${name.slice(i + 1)}</span>`; };
const DW_TPL = (name, cat, price, we, wk, specs, id, imgs) => `<template>
      ${NOPHOTO[id] ? `<div class="vp-dw-np"><span>${BRAND(name)}</span>Fotó hamarosan</div>` : `<div class="vp-dw-gal" tabindex="0">${imgs.map((f, k) => `<img data-src="${IMG(id, f, 1200)}" alt="${name}${k ? ' – ' + (k + 1) + '. fotó' : ''}" width="1200" height="800">`).join('')}</div>
      <div class="vp-dw-gnav"><span class="vp-dw-n">1 / ${imgs.length}</span><button type="button" class="vp-dw-p" aria-label="Előző fotó">${svg('<path d="m15 6-6 6 6 6"/>', 18)}</button><button type="button" class="vp-dw-nx" aria-label="Következő fotó">${svg('<path d="m9 6 6 6-6 6"/>', 18)}</button><button type="button" class="vp-dw-full">${svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', 16)}Teljes képernyő</button></div>`}
      <div class="vp-dw-body">
        <span class="vp-dw-ey">${BRAND(name)} · ${cat}</span>
        <h3>${name}</h3>
        <p class="vp-dw-av${AVAIL[id] ? ' later' : ''}"><i></i>${AVTXT(id)}</p>
        ${price ? `<div class="vp-dw-prices"><div><span>Napidíj</span><b>${eur(price)}</b><small class="vp-huf" data-eur="${price}" hidden></small></div><div><span>Hétvége</span><b>${eur(we)}</b><small class="vp-huf" data-eur="${we}" hidden></small></div><div><span>Egy hét</span><b>${eur(wk)}</b><small class="vp-huf" data-eur="${wk}" hidden></small></div></div>` : `<div class="vp-dw-prices one"><div><span>Napidíj</span><b>Ár kérésre</b><small>Személyre szabott ajánlatot adunk.</small></div></div>`}
        <dl class="vp-dw-spec">${ROWS(cat, specs).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
        <p class="vp-dw-note">Az árak áfával értendők. A kaucióról és a feltételekről a személyes ajánlatban írunk.</p>
        <button type="button" class="vp-btn vp-gold vp-dw-ask" data-car="${name}">Ajánlatot kérek erre az autóra</button>
      </div>
    </template>`;
const GRID_HTML = `<div class="vp-grid">
  ${GRID_ORDER.map((ix, k) => { const [name, cat, price, we, wk, specs, id, imgs] = FLEET[ix]; const big = /s7|s6/.test(GRID_SIZE[k]); return `<article class="vp-gi vp-gi-${GRID_SIZE[k]}" data-cat="${cat}" data-brand="${BRAND(name)}" data-href="/vip/flotta/${SLUG[ix]}/"${CAR_PREVIEW[id] ? ` data-pv="${CAR_PREVIEW[id]}"` : ''}>
    <button type="button" class="vp-gi-ph" aria-label="${name} – fotók és részletek">${NOPHOTO[id] ? `<span class="vp-gi-np"><b>${BRAND(name)}</b>Fotó hamarosan</span>` : `<img src="${COVER(id, imgs, big ? 1200 : 828)}" alt="${name}" loading="lazy" decoding="async" width="${big ? 1200 : 828}" height="${big ? 800 : 552}">`}<span class="vp-gi-av${AVAIL[id] ? ' later' : ''}"><i></i>${AVTXT(id)}</span></button>
    <div class="vp-gi-tx">
      <span class="vp-gi-ey">${BRAND(name)} · ${cat}</span>
      <h3>${H3(name)}</h3>
      <div class="vp-gi-row"><div class="vp-gi-pr">${price ? `<b>${eur(price)}</b><span>/ nap</span>` : `<b>Ár kérésre</b>`}</div><p class="vp-gi-sp">${SHORT(cat, specs)}</p></div>
      <div class="vp-gi-btns"><a class="vp-btn vp-gold vp-ask" href="#foglalas" data-car="${name}">Ajánlatot kérek</a><button type="button" class="vp-btn vp-ghost vp-gi-more">Részletek</button></div>
    </div>
    ${NOPHOTO[id] ? '' : `<span class="vp-gal" hidden>${imgs.map((f, j) => `<img data-big="${IMG(id, f, 1920)}" alt="${name}${j ? ' – ' + (j + 1) + '. fotó' : ''}">`).join('')}</span>`}
    ${DW_TPL(name, cat, price, we, wk, specs, id, imgs)}
  </article>`; }).join('\n  ')}
</div>
<div class="vp-dw" id="vp-dw" hidden role="dialog" aria-modal="true" aria-label="Autó részletei"><div class="vp-dw-bd"></div><div class="vp-dw-pn"><div class="vp-dw-top"><span>VIP flotta</span><button type="button" class="vp-dw-x" aria-label="Bezárás">${svg('<path d="M6 6l12 12M18 6 6 18"/>', 22)}</button></div><div class="vp-dw-in"></div></div></div>`;
const VIP_GRID = `<style id="ca-dark-hu-vip-grid">
html[data-vip] #ca-vipp .vp-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:28px;row-gap:64px;margin-top:44px;align-items:start}
html[data-vip] #ca-vipp .vp-gi-s7{grid-column:span 7}html[data-vip] #ca-vipp .vp-gi-s5{grid-column:span 5}html[data-vip] #ca-vipp .vp-gi-s6{grid-column:span 6}html[data-vip] #ca-vipp .vp-gi-s4{grid-column:span 4}
html[data-vip] #ca-vipp .vp-gi{min-width:0}
html[data-vip] #ca-vipp .vp-gi>.vp-gal,html[data-vip] #ca-vipp .vp-gi>template{display:none!important}
html[data-vip] #ca-vipp .vp-gi-ph{appearance:none;display:block;position:relative;width:100%;aspect-ratio:3/2;padding:0;margin:0;border:0;border-radius:0;overflow:hidden;background:var(--vp-soft);cursor:pointer}
html[data-vip] #ca-vipp .vp-gi-ph img{width:100%;height:100%;object-fit:cover;display:block;border-radius:0}
html[data-vip] #ca-vipp .vp-gi-ph:focus-visible{outline:2px solid var(--vp-red);outline-offset:3px}
html[data-vip] #ca-vipp .vp-gi-np{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;color:var(--vp-mut);font-size:13px;font-weight:600}
html[data-vip] #ca-vipp .vp-gi-np b{font-size:28px;font-weight:800;letter-spacing:.24em;text-transform:uppercase;color:var(--vp-ink)}
html[data-vip] #ca-vipp .vp-gi-av{position:absolute;left:0;top:0;display:inline-flex;align-items:center;gap:7px;padding:8px 12px;background:rgba(255,255,255,.94);color:#141519;font-size:12px;font-weight:700;letter-spacing:.01em}
html[data-vip] #ca-vipp .vp-gi-av i,html[data-vip] #ca-vipp .vp-dw-av i{width:7px;height:7px;border-radius:50%;background:#1DB954;flex:none}
html[data-vip] #ca-vipp .vp-gi-av.later i,html[data-vip] #ca-vipp .vp-dw-av.later i{background:#9AA3AF}
html[data-vip] #ca-vipp .vp-gi-tx{padding-top:18px}
html[data-vip] #ca-vipp .vp-gi-ey,html[data-vip] #ca-vipp .vp-dw-ey{display:block;font-size:11.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--vp-mut)}
html[data-vip] #ca-vipp .vp-gi h3{margin:6px 0 0!important;padding:0!important;font-size:22px!important;line-height:1.15;font-weight:800!important;letter-spacing:-.02em!important;color:var(--vp-ink);min-height:0!important}
html[data-vip] #ca-vipp :is(.vp-gi-s7,.vp-gi-s6) h3{font-size:28px!important}
html[data-vip] #ca-vipp .vp-gi-row{display:flex;align-items:baseline;justify-content:space-between;gap:6px 16px;flex-wrap:wrap;margin-top:10px}
html[data-vip] #ca-vipp .vp-gi-pr{display:flex;align-items:baseline;gap:6px;color:var(--vp-ink)}
html[data-vip] #ca-vipp .vp-gi-pr b{font-size:19px;font-weight:800;letter-spacing:-.01em}
html[data-vip] #ca-vipp .vp-gi-pr span{font-size:13px;font-weight:600;color:var(--vp-mut)}
html[data-vip] #ca-vipp .vp-gi-sp{margin:0;font-size:13.5px;color:var(--vp-mut)}
html[data-vip] #ca-vipp .vp-gi-btns{display:flex;gap:10px;margin-top:16px}
html[data-vip] #ca-vipp .vp-gi-btns .vp-btn{height:44px!important;padding:0 20px!important;font-size:14px!important;width:auto!important;margin:0!important;flex:none!important;white-space:nowrap;justify-content:center}
@media(max-width:1000px){html[data-vip] #ca-vipp .vp-grid{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:20px;row-gap:48px}html[data-vip] #ca-vipp .vp-gi{grid-column:span 1!important}html[data-vip] #ca-vipp :is(.vp-gi-s7,.vp-gi-s6){grid-column:1/-1!important}}
@media(max-width:640px){html[data-vip] #ca-vipp .vp-grid{grid-template-columns:1fr;row-gap:44px;margin-top:30px}html[data-vip] #ca-vipp .vp-gi{grid-column:1/-1!important}html[data-vip] #ca-vipp .vp-gi-ph{margin:0 -18px;width:calc(100% + 36px)}html[data-vip] #ca-vipp :is(.vp-gi-s7,.vp-gi-s6) h3,html[data-vip] #ca-vipp .vp-gi h3{font-size:23px!important}html[data-vip] #ca-vipp .vp-gi-btns .vp-btn{flex:1 1 0!important;padding:0 12px!important}}
/* részletes panel */
html[data-vip] #ca-vipp .vp-dw{position:fixed;inset:0;z-index:9000}
html[data-vip] #ca-vipp .vp-dw[hidden]{display:none!important}
html[data-vip] #ca-vipp .vp-dw-bd{position:absolute;inset:0;background:rgba(8,9,12,.5);opacity:0;transition:opacity .35s}
html[data-vip] #ca-vipp .vp-dw.on .vp-dw-bd{opacity:1}
html[data-vip] #ca-vipp .vp-dw-pn{position:absolute;top:0;right:0;bottom:0;width:min(640px,100vw);background:var(--vp-card);color:var(--vp-ink);overflow-y:auto;overscroll-behavior:contain;transform:translateX(100%);transition:transform .45s cubic-bezier(.2,0,0,1);box-shadow:-30px 0 60px rgba(0,0,0,.18)}
html[data-vip] #ca-vipp .vp-dw.on .vp-dw-pn{transform:none}
html[data-vip] #ca-vipp .vp-dw-top{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;height:60px;padding:0 14px 0 28px;background:var(--vp-card);border-bottom:1px solid var(--vp-line);font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--vp-mut)}
html[data-vip] #ca-vipp .vp-dw-x{width:44px;height:44px;border:0;background:none;color:var(--vp-ink);display:flex;align-items:center;justify-content:center;cursor:pointer}
html[data-vip] #ca-vipp .vp-dw-gal{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;background:var(--vp-soft)}
html[data-vip] #ca-vipp .vp-dw-gal::-webkit-scrollbar{display:none}
html[data-vip] #ca-vipp .vp-dw-gal img{flex:0 0 100%;width:100%!important;max-width:none!important;height:auto!important;aspect-ratio:3/2!important;object-fit:cover!important;scroll-snap-align:start;display:block;border-radius:0}
html[data-vip] #ca-vipp .vp-dw-np{aspect-ratio:3/2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:var(--vp-soft);color:var(--vp-mut);font-size:13px;font-weight:600}
html[data-vip] #ca-vipp .vp-dw-np span{font-size:28px;font-weight:800;letter-spacing:.24em;text-transform:uppercase;color:var(--vp-ink)}
html[data-vip] #ca-vipp .vp-dw-gnav{display:flex;align-items:center;gap:8px;padding:12px 28px;border-bottom:1px solid var(--vp-line)}
html[data-vip] #ca-vipp .vp-dw-n{font-size:13px;font-weight:700;font-variant-numeric:tabular-nums;margin-right:auto}
html[data-vip] #ca-vipp .vp-dw-gnav button{height:38px;min-width:38px;border:1px solid var(--vp-line);background:none;color:var(--vp-ink);display:inline-flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;font-size:13px;font-weight:700;padding:0 10px;border-radius:0}
html[data-vip] #ca-vipp .vp-dw-gnav button:disabled{opacity:.3;cursor:default}
html[data-vip] #ca-vipp .vp-dw-body{padding:28px 28px 40px}
html[data-vip] #ca-vipp .vp-dw-body h3{margin:6px 0 0!important;font-size:32px!important;line-height:1.1;font-weight:800!important;letter-spacing:-.025em!important;color:var(--vp-ink)}
html[data-vip] #ca-vipp .vp-dw-av{display:flex;align-items:center;gap:8px;margin:12px 0 0;font-size:14px;font-weight:600;color:var(--vp-ink)}
html[data-vip] #ca-vipp .vp-dw-prices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin-top:26px;border-top:1px solid var(--vp-line);border-bottom:1px solid var(--vp-line)}
html[data-vip] #ca-vipp .vp-dw-prices.one{grid-template-columns:1fr}
html[data-vip] #ca-vipp .vp-dw-prices>div{padding:18px 0;display:flex;flex-direction:column;gap:4px}
html[data-vip] #ca-vipp .vp-dw-prices>div+div{padding-left:18px;border-left:1px solid var(--vp-line)}
html[data-vip] #ca-vipp .vp-dw-prices span{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--vp-mut)}
html[data-vip] #ca-vipp .vp-dw-prices b{font-size:22px;font-weight:800;letter-spacing:-.01em}
html[data-vip] #ca-vipp .vp-dw-prices small{font-size:12.5px;color:var(--vp-mut)}
html[data-vip] #ca-vipp .vp-dw-spec{margin:22px 0 0;display:grid;grid-template-columns:1fr 1fr;column-gap:24px}
html[data-vip] #ca-vipp .vp-dw-spec>div{display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid var(--vp-line);font-size:14px}
html[data-vip] #ca-vipp .vp-dw-spec dt{color:var(--vp-mut)}html[data-vip] #ca-vipp .vp-dw-spec dd{margin:0;font-weight:700;text-align:right}
html[data-vip] #ca-vipp .vp-dw-note{margin:18px 0 0;font-size:13px;color:var(--vp-mut)}
html[data-vip] #ca-vipp .vp-dw-ask{margin-top:22px!important;width:100%!important;height:52px!important;justify-content:center}
@media(max-width:640px){html[data-vip] #ca-vipp .vp-dw-body{padding:22px 18px 32px}html[data-vip] #ca-vipp .vp-dw-gnav{padding:10px 18px}html[data-vip] #ca-vipp .vp-dw-top{padding-left:18px}html[data-vip] #ca-vipp .vp-dw-body h3{font-size:26px!important}html[data-vip] #ca-vipp .vp-dw-prices b{font-size:18px}html[data-vip] #ca-vipp .vp-dw-prices>div+div{padding-left:12px}html[data-vip] #ca-vipp .vp-dw-spec{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){html[data-vip] #ca-vipp :is(.vp-dw-pn,.vp-dw-bd){transition:none}}
</style>`;
// galéria-pöttyök, teljes képernyős fotónézegető, szűrők, napi forint-árfolyam, foglalási űrlap (/api/lead), lebegő sáv
const VIP_GAL_JS = `<script id="ca-vip-gal">(function(){var R=document.getElementById('ca-vipp');if(!R)return;var $$=function(s,c){return [].slice.call((c||R).querySelectorAll(s))};
$$('.vp-car').forEach(function(c){var g=c.querySelector('.vp-gal'),d=c.querySelectorAll('.vp-dots i'),ap=c.querySelector('.vp-arr-p'),an=c.querySelector('.vp-arr-n');if(!g||!d.length)return;
function at(){var i=Math.round(g.scrollLeft/g.clientWidth);[].forEach.call(d,function(x,k){x.className=k===i?'on':''});if(ap){ap.disabled=i<=0;an.disabled=i>=d.length-1}}
g.addEventListener('scroll',at,{passive:true});
if(ap){ap.addEventListener('click',function(e){e.stopPropagation();g.scrollTo({left:(Math.round(g.scrollLeft/g.clientWidth)-1)*g.clientWidth,behavior:'smooth'})});an.addEventListener('click',function(e){e.stopPropagation();g.scrollTo({left:(Math.round(g.scrollLeft/g.clientWidth)+1)*g.clientWidth,behavior:'smooth'})})}
g.addEventListener('keydown',function(e){if(e.key==='ArrowRight'&&an)an.click();if(e.key==='ArrowLeft'&&ap)ap.click()});[].forEach.call(d,function(x,k){x.addEventListener('click',function(){g.scrollTo({left:k*g.clientWidth,behavior:'smooth'})})})});
/* fotónézegető */
var lb=document.getElementById('vp-lb'),lbt=lb.querySelector('.vp-lb-track'),lbn=lb.querySelector('.vp-lb-n'),lbh=lb.querySelector('.vp-lb-h'),last=null;
function lbIdx(){return Math.round(lbt.scrollLeft/lbt.clientWidth)}
function lbUpd(){lbn.textContent=(lbIdx()+1)+' / '+lbt.children.length}
function lbOpen(c,i){var im=$$('.vp-gal img',c);if(!im.length)return;last=document.activeElement;lbh.textContent=c.querySelector('h3').textContent;lbt.innerHTML=im.map(function(x){return '<img src="'+x.getAttribute('data-big')+'" alt="'+x.alt.replace(/"/g,'&quot;')+'" decoding="async">'}).join('');lb.hidden=false;document.documentElement.classList.add('vp-lock');requestAnimationFrame(function(){lbt.scrollLeft=i*lbt.clientWidth;lbUpd();lb.querySelector('.vp-lb-x').focus()})}
function lbClose(){lb.hidden=true;lbt.innerHTML='';var dw=document.getElementById('vp-dw');if(!dw||dw.hidden)document.documentElement.classList.remove('vp-lock');last&&last.focus&&last.focus()}
function lbGo(s){lbt.scrollTo({left:(lbIdx()+s)*lbt.clientWidth,behavior:'smooth'})}
lbt.addEventListener('scroll',lbUpd,{passive:true});
lb.addEventListener('click',function(e){var t=e.target.closest('button');if(t&&t.classList.contains('vp-lb-x'))lbClose();else if(t&&t.classList.contains('vp-lb-p'))lbGo(-1);else if(t&&t.classList.contains('vp-lb-nx'))lbGo(1);else if(e.target===lb||e.target===lbt)lbClose()});
document.addEventListener('keydown',function(e){if(lb.hidden)return;if(e.key==='Escape')lbClose();if(e.key==='ArrowLeft')lbGo(-1);if(e.key==='ArrowRight')lbGo(1)});
$$('.vp-car').forEach(function(c){var g=c.querySelector('.vp-gal'),z=c.querySelector('.vp-zoom');if(!g||!z)return;var o=function(){lbOpen(c,Math.round(g.scrollLeft/g.clientWidth))};z.addEventListener('click',o);var z2=c.querySelector('.vp-zoom2');if(z2)z2.addEventListener('click',function(){lbOpen(c,0)});g.addEventListener('click',function(e){if(e.target.tagName==='IMG')o()});g.addEventListener('keydown',function(e){if(e.key==='Enter')o()})});
/* forint: napi EUR/HUF árfolyam, tájékoztató jelleggel */
fetch('https://open.er-api.com/v6/latest/EUR').then(function(r){return r.json()}).then(function(d){var k=d&&d.rates&&d.rates.HUF;if(!k)return;$$('.vp-huf').forEach(function(s){s.textContent='≈ '+(Math.round(s.dataset.eur*k/1000)*1000).toLocaleString('hu-HU')+' Ft';s.hidden=false});var r=R.querySelector('.vp-rate');if(r){r.textContent='Forintban a napi árfolyammal (1 € ≈ '+k.toFixed(1).replace('.',',')+' Ft), tájékoztató jelleggel.';r.hidden=false}}).catch(function(){});
/* foglalás: 3 lépés + élő összesítő */
var f=document.getElementById('vp-form'),CARS={},FX=0;try{CARS=JSON.parse(document.getElementById('vp-cars').textContent)}catch(_){}
var steps=$$('.vp-step',f),pr=$$('.vp-prog li'),cur=1,er=f.querySelector('.vp-err'),bPrev=f.querySelector('.vp-prev'),bNext=f.querySelector('.vp-next'),bSend=f.querySelector('.vp-send');
function rv(n){var x=f.querySelector('input[name='+n+']:checked');return x?x.value:''}
function setRadio(n,v){$$('input[name='+n+']',f).forEach(function(x){x.checked=x.value===v})}
function go(n){cur=n;steps.forEach(function(s){s.hidden=+s.dataset.s!==n});pr.forEach(function(l,k){l.className=k+1<n?'done':k+1===n?'on':''});bPrev.hidden=n===1;bNext.hidden=n===3;bSend.hidden=n!==3;er.hidden=true}
function bad(msg,el){er.textContent=msg;er.hidden=false;el&&el.focus&&el.focus()}
function okStep(n){if(n===1){if(!f.from.value)return bad('Válaszd ki az átvétel napját.',f.from),false;if(!f.to.value)return bad('Válaszd ki a visszahozatal napját.',f.to),false;if(f.to.value<f.from.value)return bad('A visszahozatal nem lehet korábban, mint az átvétel.',f.to),false;if(rv('place')==='Más helyszín'&&!f.addr.value.trim())return bad('Add meg a helyszín címét.',f.addr),false}
if(n===3){if(!f.n.value.trim())return bad('Add meg a neved.',f.n),false;if(f.p.value.replace(/\D/g,'').length<8)return bad('Adj meg egy érvényes telefonszámot.',f.p),false;if(f.e.value&&!/^\S+@\S+\.\S+$/.test(f.e.value))return bad('Az e-mail cím nem tűnik helyesnek.',f.e),false;if(rv('via')==='E-mail'&&!f.e.value)return bad('E-mailes kapcsolathoz add meg az e-mail címed.',f.e),false;if(!f.ok.checked)return bad('Kérlek, fogadd el az adatkezelési tájékoztatót.',f.ok),false}return true}
bNext.addEventListener('click',function(){if(okStep(cur)){go(cur+1);document.getElementById('foglalas').scrollIntoView({behavior:'smooth'})}});
bPrev.addEventListener('click',function(){go(cur-1)});
pr.forEach(function(l,k){l.addEventListener('click',function(){if(k+1<cur)go(k+1)})});
var td=new Date(),iso=function(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};f.from.min=iso(td);f.to.min=iso(td);
f.from.addEventListener('change',function(){f.to.min=f.from.value||iso(td);if(!f.to.value||f.to.value<f.from.value){var d=new Date(f.from.value);d.setDate(d.getDate()+1);f.to.value=iso(d)}sum()});
var MON=['jan.','febr.','márc.','ápr.','máj.','jún.','júl.','aug.','szept.','okt.','nov.','dec.'],DAY=['vasárnap','hétfő','kedd','szerda','csütörtök','péntek','szombat'];
function hd(v){var d=new Date(v+'T12:00:00');return MON[d.getMonth()]+' '+d.getDate()+'. ('+DAY[d.getDay()]+')'}
function days(){if(!f.from.value||!f.to.value)return 0;return Math.max(1,Math.round((new Date(f.to.value)-new Date(f.from.value))/864e5))}
function fmt(n){return '€'+String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,' ')}
function est(c,n){if(!c||!c[0]||!n)return 0;var p=c[0],we=c[1],wk=c[2],t=n*p;if(n>=7&&wk)t=Math.min(t,Math.floor(n/7)*wk+(n%7)*p);var d=new Date(f.from.value+'T12:00:00').getDay();if(n<=3&&we&&(d===5||d===6))t=Math.min(t,we+Math.max(0,n-(d===5?3:2))*p);return t}
var sm=R.querySelector('.vp-sum');
function sum(){var car=rv('car'),c=CARS[car],n=days(),im=sm.querySelector('.vp-sum-img');
sm.querySelector('.vp-sum-car').textContent=car||'Még nem választottál autót';
if(c&&c[3])im.style.setProperty('background-image','url("'+c[3]+'")','important');else im.style.removeProperty('background-image');im.classList.toggle('has',!!(c&&c[3]));
sm.querySelector('.vp-sum-dates').textContent=f.from.value?hd(f.from.value)+(f.to.value?' – '+hd(f.to.value):''):'—';
sm.querySelector('.vp-sum-days').textContent=n?n+' nap':'—';
sm.querySelector('.vp-sum-place').textContent=rv('place')==='Más helyszín'?(f.addr.value.trim()||'Más helyszínen'):'Nálatok, a telephelyen';
sm.querySelector('.vp-sum-occ').textContent=rv('occ')||'—';
var e=est(c,n),eb=sm.querySelector('.vp-sum-eur'),hb=sm.querySelector('.vp-sum-huf');
if(car&&c&&!c[0]){eb.textContent='Ár kérésre';hb.textContent=''}else if(e){eb.textContent=fmt(e);hb.textContent=FX?'≈ '+(Math.round(e*FX/1000)*1000).toLocaleString('hu-HU')+' Ft · napi árfolyamon':''}else{eb.textContent='—';hb.textContent=car?'Válaszd ki a dátumokat':'Válassz autót és dátumot'}}
f.addEventListener('change',function(e){if(e.target.name==='place')f.querySelector('.vp-addr').hidden=rv('place')!=='Más helyszín';sum()});f.addr.addEventListener('input',sum);
fetch('https://open.er-api.com/v6/latest/EUR').then(function(r){return r.json()}).then(function(d){if(d&&d.rates&&d.rates.HUF){FX=d.rates.HUF;sum()}}).catch(function(){});
function pick(car,o){if(car)setRadio('car',car);if(o)setRadio('occ',o);sum();go(1);document.getElementById('foglalas').scrollIntoView({behavior:'smooth'});var x=f.querySelector('input[name=car]:checked');x&&x.closest('label').scrollIntoView({block:'nearest',inline:'center'})}
$$('.vp-ask').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();pick(a.dataset.car,'')})});
$$('.vp-otile[data-occ]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();pick('',a.dataset.occ)})});
try{var qc=new URLSearchParams(location.search).get('car');if(qc&&CARS[qc]){setRadio('car',qc);sum()}}catch(_){}
$$('.vp-tile[data-occ]').forEach(function(a){a.addEventListener('click',function(){setRadio('occ',a.dataset.occ);sum()})});
f.addEventListener('submit',function(e){e.preventDefault();if(!okStep(3))return;
var ref='VIP-'+('0'+td.getDate()).slice(-2)+('0'+(td.getMonth()+1)).slice(-2)+'-'+Math.random().toString(36).slice(2,6).toUpperCase(),car=rv('car'),n=days(),c=CARS[car],ee=est(c,n);
var data={"Típus":"VIP luxusautó-bérlés – foglalási kérés","Azonosító":ref,"Autó":car||"Még nem tudom – segítséget kér","Átvétel napja":f.from.value,"Visszahozatal napja":f.to.value,"Bérlési napok":String(n),"Átvétel ideje":f.time.value,"Átvétel helye":rv('place')==='Más helyszín'?'Más helyszín: '+f.addr.value.trim():'Caradvance telephely',"Alkalom":rv('occ')||"Nem adta meg","Különleges kérés":f.m.value.trim(),"Becsült díj (oldal szerint)":ee?fmt(ee)+' (áfával)':'',"Név":f.n.value.trim(),"Telefon":f.p.value.trim(),"E-mail":f.e.value.trim().toLowerCase(),"Kapcsolatfelvétel módja":rv('via'),"Mikor hívható":rv('when'),"Adatkezelés":"Adatkezelési tájékoztató elfogadva ("+new Date().toISOString()+")","website":f.website.value};
try{if(window.caLeadExtras){var x=window.caLeadExtras();for(var k in x)data[k]=x[k]}else data.page=location.href}catch(_){data.page=location.href}
bSend.disabled=true;bSend.firstChild.nodeValue='Küldés… ';
fetch("/api/lead",{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(data)}).then(function(r){return r.json().catch(function(){return{ok:r.ok}})}).then(function(j){if(!j||!j.ok)throw 0;try{window.caFireLead&&window.caFireLead("vip")}catch(_){}
var ok=R.querySelector('.vp-ok');ok.querySelector('.vp-ref').textContent=ref;ok.querySelector('.vp-tl-via').textContent={'Telefon':'Telefonon','WhatsApp':'WhatsAppon','E-mail':'E-mailben'}[rv('via')]+(rv('when')!=='Bármikor'?', '+rv('when').toLowerCase():'');ok.querySelector('.vp-tl-date').textContent=hd(f.from.value)+(f.time.value!=='Egyeztetjük'?', '+f.time.value:'');
f.hidden=true;R.querySelector('.vp-prog').hidden=true;ok.hidden=false;ok.scrollIntoView({behavior:'smooth',block:'center'})}).catch(function(){bSend.disabled=false;bSend.firstChild.nodeValue='Ajánlatot kérek ';bad('Nem sikerült elküldeni. Kérlek, próbáld újra, vagy hívj minket: +36 30 233 6060.')})});
sum();
/* részletes panel */
var DW=document.getElementById('vp-dw'),dwIn=DW&&DW.querySelector('.vp-dw-in'),dwLast=null,dwT=0;
function dwHuf(){if(!FX||!dwIn)return;$$('.vp-huf',dwIn).forEach(function(s){s.textContent='≈ '+(Math.round(s.dataset.eur*FX/1000)*1000).toLocaleString('hu-HU')+' Ft';s.hidden=false})}
function dwClose(){if(!DW||DW.hidden)return;DW.classList.remove('on');document.documentElement.classList.remove('vp-lock');clearTimeout(dwT);dwT=setTimeout(function(){DW.hidden=true;dwIn.innerHTML=''},380);dwLast&&dwLast.focus&&dwLast.focus()}
function dwOpen(it){if(!DW)return;clearTimeout(dwT);dwLast=document.activeElement;dwIn.innerHTML=it.querySelector('template').innerHTML;DW.querySelector('.vp-dw-pn').scrollTop=0;
var g=dwIn.querySelector('.vp-dw-gal');if(g){var ims=[].slice.call(g.querySelectorAll('img')),n=dwIn.querySelector('.vp-dw-n'),bp=dwIn.querySelector('.vp-dw-p'),bn=dwIn.querySelector('.vp-dw-nx');
ims.forEach(function(im,k){if(k<2){im.src=im.getAttribute('data-src')}else{im.loading='lazy';im.src=im.getAttribute('data-src')}});
var ix=function(){return g.clientWidth?Math.round(g.scrollLeft/g.clientWidth):0},up=function(){var i=ix();n.textContent=(i+1)+' / '+ims.length;bp.disabled=i<=0;bn.disabled=i>=ims.length-1};
g.addEventListener('scroll',up,{passive:true});bp.addEventListener('click',function(){g.scrollTo({left:(ix()-1)*g.clientWidth,behavior:'smooth'})});bn.addEventListener('click',function(){g.scrollTo({left:(ix()+1)*g.clientWidth,behavior:'smooth'})});
g.addEventListener('keydown',function(e){if(e.key==='ArrowRight')bn.click();if(e.key==='ArrowLeft')bp.click()});
dwIn.querySelector('.vp-dw-full').addEventListener('click',function(){lbOpen(it,ix())});g.addEventListener('click',function(e){if(e.target.tagName==='IMG')lbOpen(it,ix())});up()}
dwIn.querySelector('.vp-dw-ask').addEventListener('click',function(){var c=this.dataset.car;dwClose();setTimeout(function(){pick(c,'')},60)});
dwHuf();DW.hidden=false;document.documentElement.classList.add('vp-lock');requestAnimationFrame(function(){requestAnimationFrame(function(){DW.classList.add('on');var gg=dwIn.querySelector('.vp-dw-gal');gg&&gg.dispatchEvent(new Event('scroll'));DW.querySelector('.vp-dw-x').focus({preventScroll:true})})})}
if(DW){$$('.vp-gi').forEach(function(it){it.querySelector('.vp-gi-ph').addEventListener('click',function(){dwOpen(it)});it.querySelector('.vp-gi-more').addEventListener('click',function(){dwOpen(it)})});
DW.querySelector('.vp-dw-bd').addEventListener('click',dwClose);DW.querySelector('.vp-dw-x').addEventListener('click',dwClose);
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!DW.hidden&&lb.hidden)dwClose()},true)}
/* lebegő sáv: a fejléckép után jelenik meg, a foglalási résznél és a lábléc közelében eltűnik */
var bar=R.querySelector('.vp-bar'),hero=R.querySelector('.vp-hero'),bk=document.getElementById('foglalas');
var fl=document.getElementById('flotta');function bs(){var y=hero.getBoundingClientRect().bottom<60,b=bk.getBoundingClientRect(),inF=b.top<innerHeight&&b.bottom>0,q=fl.getBoundingClientRect(),inQ=q.top<innerHeight*.6&&q.bottom>innerHeight*.4;bar.classList.toggle('on',y&&!inF&&!inQ)}
addEventListener('scroll',bs,{passive:true});addEventListener('resize',bs);bs();
/* parallax és beúszás */
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!RM){document.documentElement.classList.add('vp-anim');
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('vp-in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.08});
$$('[data-rv]').forEach(function(el){io.observe(el)});
$$('.vp-perk,.vp-tile,.vp-steps li,.vp-car').forEach(function(el,k){el.setAttribute('data-rv','');el.style.setProperty('--d',(k%3)*90+'ms');io.observe(el)});
var hb=R.querySelector('.vp-hero-bg'),hi=R.querySelector('.vp-hero-in'),tk=0;
function px(){tk=0;hb.style.transform='';hi.style.transform='';hi.style.opacity='';return;var y=scrollY,h=hero.offsetHeight,wide=innerWidth>700;if(!wide){hb.style.transform='';return}if(y<h+200){var r=Math.min(1,y/h);hb.style.transform='translate3d(0,'+(y*(wide?.38:.22)).toFixed(1)+'px,0) scale('+(1.06+r*.06).toFixed(3)+')';if(wide){hi.style.transform='translate3d(0,'+(y*.18).toFixed(1)+'px,0)';hi.style.opacity=Math.max(0,1-r*1.5).toFixed(3)}}
}
addEventListener('scroll',function(){if(!tk)tk=requestAnimationFrame(px)},{passive:true});addEventListener('resize',px);px()}
})();</script>`;

// Alkalmak: színes ikonos kártyák kép nélkül — a fotók szerepe a flottáé. Kattintásra a flotta az ajánlott autókra szűr.
const OI = {
  wed: '<circle cx="9" cy="14" r="5.5"/><circle cx="15" cy="14" r="5.5"/><path d="M10.5 3.5h3l1.5 2-3 2.5-3-2.5z"/>',
  sun: '<path d="M3 18h18"/><path d="M6.5 18a5.5 5.5 0 0 1 11 0"/><path d="M12 6v3M4.9 9.9l2.1 2.1M19.1 9.9 17 12M7 21h10"/>',
  gift: '<rect x="3.5" y="9" width="17" height="11.5" rx="2"/><path d="M2.5 9h19v-.5a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 8.5z"/><path d="M12 7v13.5"/><path d="M12 7C10.5 4 7 3.5 7 5.5S10 7 12 7zM12 7c1.5-3 5-3.5 5-1.5S14 7 12 7z"/>',
  glass: '<path d="M7 3h10l-1 7a4 4 0 0 1-8 0z"/><path d="M12 14v6M8.5 21h7"/><path d="M7.4 7h9.2"/>',
  cam: '<rect x="2.5" y="7" width="13" height="11" rx="2"/><path d="m15.5 11 6-3.5v10l-6-3.5"/><circle cx="6" cy="4.5" r="1.8"/><circle cx="11" cy="4.5" r="1.8"/>',
  case: '<rect x="3" y="7.5" width="18" height="12.5" rx="2.2"/><path d="M9 7.5V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5v2"/><path d="M3 12.5h18"/><path d="M11 12.5h2v2h-2z"/>',
};
const OCC = [ // [alkalom, leírás, ikon, színárnyalat (RGB), ajánlott autók]
  ['Esküvő', 'Elegáns érkezés a nagy napon', 'wed', '201,162,75', ['Bentley Continental GTC', 'Mercedes S 350']],
  ['Hétvége', 'Nyitott tető, hosszú utak', 'sun', '240,138,36', ['Ferrari Roma Spider', 'Ferrari F8 Spider', 'Porsche 911 Targa 4S']],
  ['Születésnap', 'Ajándék, amire évekig emlékeznek', 'gift', '139,92,246', ['Ferrari 296 GTS', 'Ferrari SF90 Spider']],
  ['Céges rendezvény', 'Partnerek és vendégek fogadása', 'glass', '16,185,129', ['Mercedes S 350', 'BMW X6 M', 'Audi SQ7']],
  ['Forgatás, fotózás', 'Film, reklám, klip, fotózás', 'cam', '245,158,11', ['Ferrari 812 GTS Superfast', 'Mercedes-AMG GT R', 'Ferrari Amalfi']],
  ['Üzleti út', 'Kényelem és tekintély', 'case', '156,163,175', ['Mercedes S 350', 'BMW M3 Competition', 'Audi SQ7']],
];
const CATS = ['Sportautó', 'Cabrio', 'SUV', 'Limuzin'];
// márkalogók (a megküldött logókból, átlátszó háttérrel); az egyszínű Bentley-nek külön világos/sötét változat
const BRANDS = [['Ferrari', '/vip-logo-ferrari.png'], ['Porsche', '/brand-porsche.png'], ['Bentley', '/vip-logo-bentley.png', '/vip-logo-bentley-w.png'], ['Mercedes', '/vip-logo-mercedes.png'], ['BMW', '/vip-logo-bmw.png'], ['Audi', '/vip-logo-audi.png']];
const WA = 'https://wa.me/36302336060?text=' + encodeURIComponent('Szia! VIP luxusautó-bérlés miatt írok.');
const WAI = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.4-.2z"/></svg>';
const PICKS = []; FLEET.forEach(([n, , p, we, wk, , id, imgs]) => { if (!PICKS.some(x => x.n === n)) PICKS.push({ n, p, we, wk, img: NOPHOTO[id] ? '' : COVER(id, imgs, 384) }); });
const PICK_HTML = PICKS.map(c => `<label class="vp-pc"><input type="radio" name="car" value="${c.n}"><span class="vp-pc-img">${c.img ? `<img src="${c.img}" alt="" loading="lazy" decoding="async">` : svg(IC.spark, 22)}</span><b>${c.n}</b><i>${c.p ? eur(c.p) + ' / nap' : 'Ár kérésre'}</i></label>`).join('');
const PICK_JSON = JSON.stringify(Object.fromEntries(PICKS.map(c => [c.n, [c.p, c.we, c.wk, c.img ? c.img.replace('w=384', 'w=828') : '']])));
const FAQ = [
  ['Hogyan tudok VIP autót bérelni?', 'A VIP oldalon a foglalási űrlapon három rövid lépésben kérhetsz ajánlatot, de hívhatsz minket telefonon, vagy írhatsz WhatsAppon és e-mailben is. A kapcsolattartód felveszi veled a kapcsolatot, és személyre szabott ajánlatot küld.'],
  ['Mennyi időre bérelhetek autót?', 'Egy napra, egy hétvégére vagy egy hétre – az autók kártyáján mindhárom díjat feltüntettük. Ennél hosszabb időszakra egyedi ajánlatot adunk.'],
  ['Mit tartalmaz a bérleti díj?', 'Minden VIP bérlésben napi 200 km benne van, a díjak áfával értendők. Az oldalon látható árak tájékoztató jellegűek, a végleges árat és a részleteket az írásos ajánlat tartalmazza.'],
  ['Mi történik, ha napi 200 km-nél többet vezetek?', 'Ha már előre tudod, hogy többet mennél, írd meg az ajánlatkérésben a különleges kéréseknél. A többlet kilométerek díját az ajánlatban rögzítjük.'],
  ['Kell kauciót fizetni?', 'Igen, a VIP autóknál kaució szükséges. Az összege autónként eltér, a pontos összeget az ajánlatban adjuk meg.'],
  ['Milyen feltételekkel bérelhetek?', 'A bérlés feltételei autónként eltérhetnek. A személyes egyeztetéskor mindent elmondunk, és az írásos ajánlatban is szerepelnek.'],
  ['Hol veszem át az autót?', 'A telephelyünkön, vagy egy egyeztetett helyszínen. Az ajánlatkérésben megadhatod, hol és mikor szeretnéd átvenni.'],
  ['Mikor elérhetők az autók?', 'A legtöbb autó azonnal elérhető. Ahol nem, ott az autó fotóján jelöljük, hogy melyik naptól bérelhető.'],
  ['Kötelez valamire az ajánlatkérés?', 'Nem. Az ajánlatkérés díjtalan, és nem kötelez semmire – a foglalás csak az írásos ajánlat elfogadásával válik véglegessé.'],
  ['Bérelhetek autót rendezvényre vagy forgatásra?', 'Igen. Esküvőre, születésnapra, céges rendezvényre, film- és fotóforgatásra is bérelhetők az autók. Céges rendezvényekhez a Cégeknek oldalon további lehetőségeket is találsz.'],
  ['Hogyan érlek el a leggyorsabban?', 'Telefonon a +36 30 233 6060-as számon, vagy WhatsAppon ugyanezen a számon. Írásban az info@caradvance.hu címen is elérsz minket.'],
];

const VIP = `<main id="ca-vipp" data-dm-skip="1">
<header class="vp-top"><div class="vp-wrap vp-top-in">
  <a class="vp-logo" href="/vip/"><span class="vp-g">CARADVANCE</span><i>VIP</i></a>
  <nav class="vp-nav"><a href="#flotta">Flotta</a><a href="#alkalmak">Alkalmak</a><a href="#foglalas">Foglalás</a></nav>
  <a class="vp-back" href="/">← caradvance.hu</a>
</div></header>
<section class="vp-hero">
  <div class="vp-hero-bg" role="img" aria-label="Ferrari 812 GTS hátsó lámpái a sötétben"></div>
  <div class="vp-wrap vp-hero-in">
    <div class="vp-ey">Privát luxusautó-bérlés</div>
    <h1>Egy nap.<br><span class="vp-g">Egy élmény.</span></h1>
    <p>Sport- és luxusautók napi bérlésre — személyes kapcsolattartóval, egyedi ajánlattal, diszkréten.</p>
    <div class="vp-btns"><a class="vp-btn vp-gold" href="#foglalas">Személyes ajánlatot kérek</a><a class="vp-btn vp-ghost" href="#alkalmak">Alkalmak</a></div>
  </div>
</section>
<section class="vp-sec" id="flotta"><div class="vp-wrap">
  <div class="vp-ey">VIP flotta</div><h2>Válaszd ki az autódat</h2>
  <p>Napi 200 km minden autónál, az árak áfával értendők. Kattints egy autóra a fotókért és a részletekért.</p>
  <p class="vp-rate" hidden></p>
  ${GRID_HTML}
</div></section>
<section class="vp-sec" id="alkalmak"><div class="vp-wrap">
  <div class="vp-ey">Alkalmak</div><h2>Minden különleges naphoz a megfelelő autó</h2>
  <div class="vp-marq" aria-label="${OCC.map(o => o[0]).join(', ')}"><div class="vp-marq-in"><div class="vp-marq-row">${OCC.map(([t]) => `<span>${t}</span><i aria-hidden="true"></i>`).join('')}</div><div class="vp-marq-row" aria-hidden="true">${OCC.map(([t]) => `<span>${t}</span><i aria-hidden="true"></i>`).join('')}</div></div></div>
  <div class="vp-otiles" data-o2 hidden>${OCC.map(([t, d, ic]) => `<a class="vp-otile" href="#foglalas" data-occ="${t}">${svg(OI[ic], 30)}<span><b>${t}</b><small>${d}</small></span></a>`).join('')}</div>
  <p class="vp-occnote">Bármelyik autónk bármelyik alkalomra bérelhető.</p>
</div></section>

<section class="vp-sec vp-how"><div class="vp-wrap">
  <div class="vp-ey">Hogyan működik</div><h2>Három lépés a kulcsig</h2>
  <ol class="vp-steps">
    <li><span class="vp-num">01</span><b>Válaszd ki az autót és a napot</b><span>A flottából vagy az alkalom alapján — ha még nem döntöttél, segítünk.</span></li>
    <li><span class="vp-num">02</span><b>Személyes ajánlatot kapsz</b><span>A kapcsolattartód felhív, egyeztetjük a részleteket és az átvételt.</span></li>
    <li><span class="vp-num">03</span><b>Átveszed az autót</b><span>Tiszta, tankolt autó — indulhat a nap.</span></li>
  </ol>
  <p class="vp-howmore"><a href="/vip/hogyan-mukodik/">A bérlés menete részletesen →</a><a href="/vip/gyakori-kerdesek/">Gyakori kérdések →</a></p>
</div></section>
<section class="vp-sec vp-booksec" id="foglalas"><div class="vp-wrap">
  <div class="vp-book-head" data-rv><div class="vp-ey">Foglalás</div><h2>Tervezzük meg együtt a napodat</h2><p>Három rövid lépés, és személyre szabott ajánlattal jelentkezünk. Az ajánlatkérés díjtalan és nem kötelez semmire.</p></div>
  <div class="vp-book">
  <div class="vp-book-main" data-rv>
    <ol class="vp-prog" aria-label="Lépések"><li class="on"><i>1</i><span>Autó és időpont</span></li><li><i>2</i><span>Alkalom és kérések</span></li><li><i>3</i><span>Elérhetőség</span></li></ol>
    <form id="vp-form" novalidate>
      <fieldset class="vp-step" data-s="1">
        <legend class="vp-lg">Melyik autóval szeretnél menni?</legend>
        <div class="vp-pick" role="radiogroup" aria-label="Autó">
          <label class="vp-pc vp-pc-none"><input type="radio" name="car" value="" checked><span class="vp-pc-img">${svg(IC.spark, 22)}</span><b>Még nem tudom</b><i>Segítünk választani</i></label>
          ${PICK_HTML}
        </div>
        <div class="vp-row3">
          <label class="vp-fl">Átvétel napja<input type="date" name="from" required></label>
          <label class="vp-fl">Visszahozatal napja<input type="date" name="to" required></label>
          <label class="vp-fl">Átvétel ideje<select name="time">${['Egyeztetjük', '8:00', '9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'].map(t => `<option>${t}</option>`).join('')}</select></label>
        </div>
        <div class="vp-fl vp-span">Átvétel helye
          <div class="vp-seg"><label><input type="radio" name="place" value="Caradvance telephely" checked><span>Nálatok, a telephelyen</span></label><label><input type="radio" name="place" value="Más helyszín"><span>Más helyszínen</span></label></div>
        </div>
        <label class="vp-fl vp-addr" hidden>Helyszín címe<input name="addr" autocomplete="street-address" placeholder="Város, utca, házszám"></label>
      </fieldset>
      <fieldset class="vp-step" data-s="2" hidden>
        <legend class="vp-lg">Milyen alkalomra?</legend>
        <div class="vp-occp">${OCC.map(([t, , ic, rgb]) => `<label style="--oc:${rgb}"><input type="radio" name="occ" value="${t}"><span>${svg(OI[ic], 18)}${t}</span></label>`).join('')}<label style="--oc:201,162,75"><input type="radio" name="occ" value="Egyéb"><span>${svg(IC.spark, 18)}Egyéb</span></label></div>
        <label class="vp-fl vp-span"><span>Különleges kérés <small>(nem kötelező)</small></span><textarea name="m" rows="4" placeholder="Pl. díszítés, pontos útvonal, időzítés, bármi, amire figyeljünk"></textarea></label>
      </fieldset>
      <fieldset class="vp-step" data-s="3" hidden>
        <legend class="vp-lg">Hogyan érünk el?</legend>
        <div class="vp-row2">
          <label class="vp-fl">Név<input name="n" autocomplete="name" required></label>
          <label class="vp-fl">Telefon<input name="p" type="tel" autocomplete="tel" required placeholder="+36 …"></label>
        </div>
        <label class="vp-fl"><span>E-mail <small>(az írásos ajánlathoz)</small></span><input name="e" type="email" autocomplete="email"></label>
        <div class="vp-fl">Hogyan keressünk?
          <div class="vp-seg vp-seg3"><label><input type="radio" name="via" value="Telefon" checked><span>${svg(IC.phone, 16)} Telefon</span></label><label><input type="radio" name="via" value="WhatsApp"><span>${WAI} WhatsApp</span></label><label><input type="radio" name="via" value="E-mail"><span>${svg(IC.mail, 16)} E-mail</span></label></div>
        </div>
        <div class="vp-fl">Mikor hívhatunk?
          <div class="vp-seg vp-seg4"><label><input type="radio" name="when" value="Bármikor" checked><span>Bármikor</span></label><label><input type="radio" name="when" value="Délelőtt"><span>Délelőtt</span></label><label><input type="radio" name="when" value="Délután"><span>Délután</span></label><label><input type="radio" name="when" value="Este"><span>Este</span></label></div>
        </div>
        <input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="vp-hp">
        <label class="vp-ck"><input type="checkbox" name="ok" required> <span>Elolvastam és elfogadom az <a href="/adatkezeles/" target="_blank">adatkezelési tájékoztatót</a>.</span></label>
      </fieldset>
      <p class="vp-err" hidden></p>
      <div class="vp-nav2"><button type="button" class="vp-btn vp-ghost vp-prev" hidden>${svg('<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>', 17)} Vissza</button><button type="button" class="vp-btn vp-gold vp-next">Tovább ${ARR}</button><button type="submit" class="vp-btn vp-gold vp-send" hidden>Ajánlatot kérek ${ARR}</button></div>
    </form>
    <div class="vp-ok" hidden>
      <span class="vp-ok-ic">${CHK}</span>
      <h3>Köszönjük, megkaptuk!</h3>
      <p>Foglalási azonosító: <b class="vp-ref"></b></p>
      <ol class="vp-tl"><li class="done"><b>Ajánlatkérés beérkezett</b><span>Most</span></li><li><b>Személyesen felvesszük veled a kapcsolatot</b><span class="vp-tl-via"></span></li><li><b>Írásos ajánlat</b><span>Autó, időpont, átvétel, végleges ár</span></li><li><b>Átveszed az autót</b><span class="vp-tl-date"></span></li></ol>
    </div>
  </div>
  <div class="vp-mfaq vp-bookfaq" id="kerdesek">
  <div class="vp-ey">Gyakori kérdések</div><h2>Amit érdemes tudni</h2>
  <div class="vp-faq">${[0, 1, 2, 4, 6, 9].map(i => `<details><summary>${FAQ[i][0]}</summary><p>${FAQ[i][1]}</p></details>`).join('')}</div>
  <p class="vp-faqmore"><a href="/vip/gyakori-kerdesek/">Összes kérdés →</a></p>
</div>
  <aside class="vp-sum" data-rv aria-live="polite">
    <div class="vp-sum-card">
      <div class="vp-sum-img"><span>${svg(IC.spark, 26)}</span></div>
      <div class="vp-sum-b">
        <div class="vp-ey">Összesítő</div>
        <h3 class="vp-sum-car">Még nem választottál autót</h3>
        <dl>
          <div><dt>Időszak</dt><dd class="vp-sum-dates">—</dd></div>
          <div><dt>Bérlési napok</dt><dd class="vp-sum-days">—</dd></div>
          <div><dt>Átvétel</dt><dd class="vp-sum-place">Nálatok, a telephelyen</dd></div>
          <div><dt>Alkalom</dt><dd class="vp-sum-occ">—</dd></div>
        </dl>
        <div class="vp-sum-price"><span>Becsült bérleti díj</span><b class="vp-g vp-sum-eur">—</b><i class="vp-sum-huf"></i></div>
        <ul class="vp-sum-inc"><li>${CHK} Napi 200 km benne</li><li>${CHK} Az árak áfával értendők</li><li>${CHK} A végleges árat az ajánlatban kapod</li></ul>
      </div>
    </div>
    <div class="vp-trust">
      <div>${svg(IC.lock, 18)}<span><b>Kötelezettség nélkül</b>Az ajánlatkérés díjtalan</span></div>
      <div>${svg(IC.user, 18)}<span><b>Személyes kapcsolattartó</b>Egy név, egy telefonszám</span></div>
      <div>${svg(IC.spark, 18)}<span><b>Diszkréció</b>Adataidat csak az ajánlathoz használjuk</span></div>
    </div>
    <div class="vp-direct"><span class="vp-direct-t">Inkább beszélnél valakivel?</span>
      <a href="tel:${TEL}">${svg(IC.phone, 18)}<span><b>${TELTXT}</b><i>Hívj minket</i></span></a>
      <a href="${WA}" target="_blank" rel="noopener">${WAI}<span><b>WhatsApp</b><i>Írj nekünk most</i></span></a>
    </div>
  </aside>
  </div>
</div><script type="application/json" id="vp-cars">${PICK_JSON}</script></section>
<section class="vp-sec vp-o2cta" data-o2 hidden><div class="vp-wrap"><div class="vp-o2cta-in"><img src="/vip/812/812-07.jpg" alt="" loading="lazy" decoding="async" width="1280" height="720"><div class="vp-o2cta-tx"><h2>Egyedi igényed van?</h2><p>Különleges időtartam, többnapos bérlés vagy egyedi kérés esetén is szívesen segítünk.</p><a class="vp-btn vp-gold" href="#foglalas">Ajánlatkérés →</a></div></div></div></section>
<footer class="vp-foot"><div class="vp-wrap">© ${new Date().getFullYear()} Caradvance · <a href="/">caradvance.hu</a> · <a href="/adatkezeles/">Adatkezelés</a> · <a href="/impresszum/">Impresszum</a></div></footer>
<div class="vp-bar" aria-hidden="false"><a class="vp-btn vp-gold" href="#foglalas">Ajánlatot kérek</a><a class="vp-bar-ic" href="${WA}" target="_blank" rel="noopener" aria-label="WhatsApp">${WAI}</a><a class="vp-bar-ic" href="tel:${TEL}" aria-label="Hívás: ${TELTXT}">${svg(IC.phone, 18)}</a></div>
<div class="vp-lb" id="vp-lb" hidden role="dialog" aria-modal="true" aria-label="Fotónézegető"><div class="vp-lb-top"><b class="vp-lb-h"></b><span class="vp-lb-n"></span><button type="button" class="vp-lb-x" aria-label="Bezárás">${svg('<path d="M6 6l12 12M18 6 6 18"/>', 22)}</button></div><div class="vp-lb-track"></div><button type="button" class="vp-lb-p" aria-label="Előző">${svg('<path d="m15 6-6 6 6 6"/>', 24)}</button><button type="button" class="vp-lb-nx" aria-label="Következő">${svg('<path d="m9 6 6 6-6 6"/>', 24)}</button></div>
</main>` + VIP_GAL_JS;

const VIP_CSS = `<style id="ca-dark-hu-vip">
/* a VIP egy külön világ: a fő menü és lábléc helyett saját fejléc és lábléc */
html[data-vip] #ca-vipp .vp-top,html[data-vip] #ca-vipp .vp-foot{display:none!important}
html[data-vip] body{background:var(--vp-bg)!important}
html[data-vip]{--vp-bg:#F7F3EC;--vp-ink:#1B1712;--vp-mut:#6F6656;--vp-line:rgba(120,95,40,.2);--vp-card:#FFFDF8}
html[data-vip].ca-dark{--vp-bg:#07070A;--vp-ink:#F3EEE3;--vp-mut:#A9A08E;--vp-line:rgba(201,162,75,.22);--vp-card:linear-gradient(180deg,#121116,#0B0B0E)}
#ca-vipp{display:block;color:var(--vp-ink);background:var(--vp-bg);font-family:inherit}
#ca-vipp .vp-wrap{max-width:1200px;margin:0 auto;padding:0 28px}
#ca-vipp .vp-g{background:linear-gradient(135deg,#D9B860,#B08A35 50%,#7E5D1C);-webkit-background-clip:text;background-clip:text;color:transparent!important;-webkit-text-fill-color:transparent!important}
html.ca-dark #ca-vipp .vp-g{background-image:linear-gradient(135deg,#F3DFA2,#C9A24B 45%,#8E6A22)}
#ca-vipp .vp-top{position:sticky;top:0;z-index:50;background:color-mix(in srgb,var(--vp-bg) 86%,transparent);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border-bottom:1px solid var(--vp-line)}
#ca-vipp .vp-top-in{display:flex;align-items:center;gap:28px;height:72px}
#ca-vipp .vp-logo{display:flex;align-items:center;gap:12px;text-decoration:none;font-weight:800;letter-spacing:.32em;font-size:14px}
#ca-vipp .vp-logo i{font-style:normal;color:var(--vp-ink);letter-spacing:.32em}
#ca-vipp .vp-nav{display:flex;gap:28px;margin-left:auto}
#ca-vipp .vp-nav a,#ca-vipp .vp-back{color:var(--vp-mut);text-decoration:none;font-size:14px;letter-spacing:.04em;transition:color .15s}
#ca-vipp .vp-nav a:hover,#ca-vipp .vp-back:hover{color:var(--vp-ink)}
#ca-vipp .vp-back{color:#B08A35;font-weight:700}
#ca-vipp .vp-hero{position:relative;overflow:hidden;min-height:max(min(100vh - 72px,900px),620px);display:flex;align-items:flex-end;padding:120px 0 44px;background:#0B0B0E}
/* fejléckép: lucas clarysse, Unsplash (ingyenes licenc). Az Unsplash képszerveréről nagy felbontásban, alatta a helyi másolat tartaléknak */
#ca-vipp .vp-hero-bg{position:absolute;inset:0;background:url('https://images.unsplash.com/photo-1694026006855-6f4f0cdee8c0?w=2560&q=85&auto=format') 35% 50%/cover no-repeat,url('/vip-hero-porsche.jpg') 35% 50%/cover no-repeat}
@media(min-width:1400px) and (min-resolution:1.5dppx){#ca-vipp .vp-hero-bg{background-image:url('https://images.unsplash.com/photo-1694026006855-6f4f0cdee8c0?w=3800&q=85&auto=format'),url('/vip-hero-porsche.jpg')}}
@media(max-width:700px){#ca-vipp .vp-hero-bg{background-image:url('https://images.unsplash.com/photo-1694026006855-6f4f0cdee8c0?w=1200&q=80&auto=format'),url('/vip-hero-porsche.jpg')}}
/* a kép tisztán látszik: csak alul egy finom sötétítés a szöveg alatt, a legalján átúszik az oldal hátterébe */
#ca-vipp .vp-hero:after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,var(--vp-bg) 0%,rgba(8,8,10,.85) 10%,rgba(8,8,10,.55) 24%,rgba(8,8,10,0) 40%)}
#ca-vipp .vp-hero-in{position:relative;z-index:1;width:100%}
#ca-vipp .vp-hero h1{color:#fff!important;text-shadow:0 2px 24px rgba(0,0,0,.45);font-size:clamp(38px,4.6vw,64px)!important;margin-bottom:12px!important}
#ca-vipp .vp-hero h1 br{display:none}#ca-vipp .vp-hero h1 .vp-g{margin-left:.25em}
@media(min-width:701px){#ca-vipp .vp-hero-in{display:grid;grid-template-columns:1fr auto;align-items:end;column-gap:40px}#ca-vipp .vp-hero-in>.vp-ey,#ca-vipp .vp-hero-in>h1{grid-column:1/-1}#ca-vipp .vp-hero-in>p{margin:0!important}#ca-vipp .vp-hero-in>.vp-btns{grid-column:2;grid-row:3}}
#ca-vipp .vp-hero p{color:rgba(255,255,255,.86)!important;text-shadow:0 1px 12px rgba(0,0,0,.5)}
#ca-vipp .vp-hero .vp-ey{color:#E9CE86!important}
#ca-vipp .vp-hero .vp-ghost{color:#fff!important;border-color:rgba(255,255,255,.45)!important;background:rgba(255,255,255,.08)!important;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
#ca-vipp .vp-hero .vp-g{background-image:linear-gradient(135deg,#F3DFA2,#C9A24B 45%,#A27A2B)!important}
@media(max-width:700px){
  #ca-vipp .vp-hero{display:block;min-height:0;padding:0 0 34px;background:var(--vp-bg)}
  #ca-vipp .vp-hero-bg{position:relative;inset:auto;aspect-ratio:3/2;background-position:50% 50%}
  #ca-vipp .vp-hero:after{display:none}
  #ca-vipp .vp-hero-in{padding-top:26px}
  #ca-vipp .vp-hero h1{color:var(--vp-ink)!important;text-shadow:none}
  #ca-vipp .vp-hero p{color:var(--vp-mut)!important;text-shadow:none}
  #ca-vipp .vp-hero .vp-ey{color:#A88230!important}
  #ca-vipp .vp-hero .vp-ghost{color:var(--vp-ink)!important;border-color:var(--vp-line)!important;background:transparent!important}
  #ca-vipp .vp-hero h1 br{display:inline}#ca-vipp .vp-hero h1 .vp-g{margin-left:0}
  html:not(.ca-dark) #ca-vipp .vp-hero .vp-g{background-image:linear-gradient(135deg,#C9A24B,#A27A2B 50%,#7E5D1C)!important}
}
#ca-vipp .vp-ey{font-size:12px;font-weight:700;letter-spacing:.4em;text-transform:uppercase;margin-bottom:18px;display:inline-block;color:#A88230}
html.ca-dark #ca-vipp .vp-ey{color:#D4B062}
#ca-vipp h1{font-size:clamp(46px,7vw,86px);line-height:1;letter-spacing:-.035em;font-weight:800;margin:0 0 20px;color:var(--vp-ink)}
#ca-vipp h2{font-size:clamp(28px,3.4vw,42px);letter-spacing:-.03em;line-height:1.1;font-weight:800;margin:0 0 14px;color:var(--vp-ink)}
#ca-vipp p{color:var(--vp-mut);font-size:17px;line-height:1.65;max-width:540px;margin:0 0 28px}
#ca-vipp .vp-btns{display:flex;gap:10px;flex-wrap:wrap}
#ca-vipp .vp-btn{display:inline-flex;align-items:center;gap:9px;height:52px;padding:0 26px;border-radius:999px;font-weight:800;font-size:14.5px;letter-spacing:.04em;text-decoration:none;transition:transform .15s,box-shadow .15s}
#ca-vipp .vp-btn:hover{transform:translateY(-1px)}
#ca-vipp .vp-gold{color:#1B1407!important;background:linear-gradient(135deg,#F3DFA2,#C9A24B 45%,#8E6A22);box-shadow:0 10px 26px -10px rgba(201,162,75,.6),inset 0 1px 0 rgba(255,255,255,.5)}
#ca-vipp .vp-ghost{color:var(--vp-ink)!important;border:1px solid var(--vp-line);background:transparent}
#ca-vipp .vp-perks{padding:44px 0 10px}
#ca-vipp .vp-perks-in{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}
#ca-vipp .vp-perk{display:flex;flex-direction:column;gap:6px;padding:28px 24px 26px;border-radius:24px;border:1px solid var(--vp-line);background:var(--vp-card);font-size:14.5px;line-height:1.5;color:var(--vp-mut);transition:transform .2s,box-shadow .2s}
#ca-vipp .vp-perk:hover{transform:translateY(-3px);box-shadow:0 22px 44px -28px rgba(120,95,40,.55)}
#ca-vipp .vp-perk .vp-ic{width:56px;height:56px;margin-bottom:14px;background:radial-gradient(circle at 30% 25%,rgba(243,223,162,.35),rgba(201,162,75,.08) 70%);border-color:rgba(201,162,75,.4)}
#ca-vipp .vp-perk b{color:var(--vp-ink);font-size:18px;letter-spacing:-.01em}
#ca-vipp .vp-ic{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:1px solid var(--vp-line);color:#B08A35}
#ca-vipp .vp-ic-lg{width:64px;height:64px;flex:none}
#ca-vipp .vp-sec{padding:70px 0}
#ca-vipp .vp-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:26px}
#ca-vipp .vp-tile{position:relative;display:flex;flex-direction:column;gap:4px;padding:26px 24px 22px;border-radius:24px;overflow:hidden;text-decoration:none;border:1px solid var(--vp-line);background:radial-gradient(120% 90% at 100% 0%,rgba(var(--oc),.30),rgba(var(--oc),0) 62%),#FFFDF8!important;transition:transform .25s,box-shadow .25s,border-color .25s;isolation:isolate}
html.ca-dark #ca-vipp .vp-tile{background:radial-gradient(120% 90% at 100% 0%,rgba(var(--oc),.30),rgba(var(--oc),0) 62%),linear-gradient(180deg,#121116,#0B0B0E)!important}
#ca-vipp .vp-tile:hover{transform:translateY(-4px);border-color:rgba(var(--oc),.55);box-shadow:0 26px 50px -30px rgba(var(--oc),.75)}
#ca-vipp .vp-oi{width:56px;height:56px;border-radius:18px;display:flex;align-items:center;justify-content:center;margin-bottom:16px;color:#fff;background:linear-gradient(140deg,rgba(var(--oc),1),rgba(var(--oc),.62));box-shadow:0 12px 24px -12px rgba(var(--oc),.9),inset 0 1px 0 rgba(255,255,255,.35)}
#ca-vipp .vp-tile b{color:var(--vp-ink);font-size:20px;font-weight:800;letter-spacing:-.01em}
#ca-vipp .vp-tile i{font-style:normal;color:var(--vp-mut);font-size:14.5px}
#ca-vipp .vp-tile small{margin-top:14px;padding-top:14px;border-top:1px solid var(--vp-line);color:var(--vp-ink);font-size:13px;font-weight:600;line-height:1.45}
#ca-vipp .vp-tile em{display:inline-flex;align-items:center;gap:6px;margin-top:10px;font-style:normal;font-size:13px;font-weight:800;letter-spacing:.03em;color:rgb(var(--oc));filter:brightness(.85)}
html.ca-dark #ca-vipp .vp-tile em{filter:none}
#ca-vipp .vp-tile em svg{transition:transform .2s}#ca-vipp .vp-tile:hover em svg{transform:translateX(4px)}
#ca-vipp .vp-recnote{max-width:none;margin:18px 0 0;font-size:14.5px;color:var(--vp-ink);font-weight:600}
#ca-vipp .vp-reset3{border:0;background:none;color:#B08A35;font-family:inherit;font-size:14px;font-weight:700;cursor:pointer;padding:0;margin-left:8px;text-decoration:underline;text-underline-offset:3px}
/* hogyan működik */
#ca-vipp .vp-how{padding-top:20px}
#ca-vipp .vp-steps{list-style:none;margin:26px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:18px;counter-reset:s}
#ca-vipp .vp-steps li{position:relative;display:flex;flex-direction:column;gap:6px;padding:30px 26px;border-radius:24px;border:1px solid var(--vp-line);background:var(--vp-card);color:var(--vp-mut);font-size:14.5px;line-height:1.55}
#ca-vipp .vp-steps li:not(:last-child):after{content:"";position:absolute;top:50%;right:-13px;width:8px;height:8px;border-top:1.5px solid #C9A24B;border-right:1.5px solid #C9A24B;transform:translateY(-50%) rotate(45deg);z-index:1}
#ca-vipp .vp-steps b{color:var(--vp-ink);font-size:18px}
#ca-vipp .vp-num{font-size:40px;font-weight:800;letter-spacing:-.03em;line-height:1;margin-bottom:12px;background:linear-gradient(135deg,#F3DFA2,#C9A24B 45%,#8E6A22);-webkit-background-clip:text;background-clip:text;color:transparent}
/* szűrők */
#ca-vipp .vp-rate{font-size:13.5px;margin:-16px 0 0}
#ca-vipp .vp-filters{display:flex;flex-wrap:wrap;align-items:center;gap:12px 18px;margin-top:26px;padding:14px;border-radius:22px;border:1px solid var(--vp-line);background:var(--vp-card)}
#ca-vipp .vp-f{display:flex;flex-wrap:wrap;gap:6px}
#ca-vipp .vp-f button{height:40px;padding:0 16px;border-radius:999px;border:1px solid var(--vp-line);background:transparent;color:var(--vp-ink);font-family:inherit;font-size:14px;font-weight:600;line-height:1;cursor:pointer;transition:background-color .15s,border-color .15s,color .15s}
#ca-vipp .vp-f button:hover{border-color:#C9A24B}
#ca-vipp .vp-f button[aria-pressed="true"]{background:linear-gradient(135deg,#F3DFA2,#C9A24B 45%,#8E6A22);border-color:transparent;color:#1B1407}
#ca-vipp .vp-fb{padding-left:18px;border-left:1px solid var(--vp-line)}
#ca-vipp .vp-fb button{display:inline-flex;align-items:center;justify-content:center;min-width:64px;padding:0 12px}
#ca-vipp .vp-fb img{height:26px;width:auto;max-width:84px;object-fit:contain}#ca-vipp .vp-fb button[data-v=Bentley] img{height:20px}#ca-vipp .vp-fb button[aria-pressed="true"]{background:#E4E2DE;border-color:#8F8B84;box-shadow:inset 0 0 0 1px #8F8B84}html.ca-dark #ca-vipp .vp-fb button[aria-pressed="true"]{background:#000;border-color:#6B6B70;box-shadow:inset 0 0 0 1px #6B6B70}#ca-vipp .vp-fb button[data-v=Audi] img{height:22px}
#ca-vipp .vp-bld{display:none}html.ca-dark #ca-vipp .vp-bld{display:block}html.ca-dark #ca-vipp .vp-fb button:has(.vp-bld) .vp-bl{display:none}
#ca-vipp .vp-bt{font-size:11.5px;font-weight:800;letter-spacing:.16em;text-transform:uppercase}

#ca-vipp .vp-fmeta{margin-left:auto;display:flex;align-items:center;gap:14px;font-size:13.5px;color:var(--vp-mut);font-weight:600}
#ca-vipp .vp-reset,#ca-vipp .vp-reset2{border:0;background:none;color:#B08A35;font-family:inherit;font-size:13.5px;font-weight:700;cursor:pointer;padding:0;text-decoration:underline;text-underline-offset:3px}
#ca-vipp .vp-empty{max-width:none;text-align:center;margin:30px 0 0}
#ca-vipp .vp-car[hidden]{display:none!important}
#ca-vipp .vp-huf{color:var(--vp-ink);font-weight:700}
/* fotónézegető */
#ca-vipp .vp-zoom{position:absolute;right:14px;top:14px;z-index:2;width:38px;height:38px;border-radius:50%;border:0;display:flex;align-items:center;justify-content:center;background:rgba(10,10,12,.55);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;cursor:pointer;opacity:.85;transition:opacity .15s,transform .15s}
#ca-vipp .vp-zoom:hover{opacity:1;transform:scale(1.06)}
#ca-vipp .vp-gal img{cursor:zoom-in}
html.vp-lock,html.vp-lock body{overflow:hidden!important}
#ca-vipp .vp-lb{position:fixed;inset:0;z-index:9999;background:rgba(5,5,7,.97);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);display:flex;flex-direction:column}
#ca-vipp .vp-lb[hidden]{display:none}
#ca-vipp .vp-lb-top{display:flex;align-items:center;gap:16px;padding:16px 20px;color:#fff}
#ca-vipp .vp-lb-h{font-size:16px}#ca-vipp .vp-lb-n{color:rgba(255,255,255,.6);font-size:13.5px;font-variant-numeric:tabular-nums}
#ca-vipp .vp-lb-x{margin-left:auto;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:transparent;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center}
#ca-vipp .vp-lb-track{flex:1;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;min-height:0}
#ca-vipp .vp-lb-track::-webkit-scrollbar{display:none}
#ca-vipp .vp-lb-track img{flex:0 0 100%;width:100%;height:100%;object-fit:contain;scroll-snap-align:center;padding:0 4vw 4vh}
#ca-vipp .vp-lb-p,#ca-vipp .vp-lb-nx{position:absolute;top:50%;transform:translateY(-50%);width:52px;height:52px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center}
#ca-vipp .vp-lb-p{left:18px}#ca-vipp .vp-lb-nx{right:18px}
@media(max-width:700px){#ca-vipp .vp-lb-p,#ca-vipp .vp-lb-nx{display:none}#ca-vipp .vp-lb-track img{padding:0}}
/* foglalás */
#ca-vipp .vp-booksec{position:relative;padding:90px 0;background:radial-gradient(60% 50% at 85% 0%,rgba(201,162,75,.10),transparent 70%)}
#ca-vipp .vp-book-head{max-width:640px;margin-bottom:34px}#ca-vipp .vp-book>*,#ca-vipp .vp-pick,#ca-vipp .vp-sum>*{min-width:0}#ca-vipp .vp-row2>*,#ca-vipp .vp-row3>*,#ca-vipp .vp-step>*{min-width:0}#ca-vipp .vp-fl :is(input,select,textarea){width:100%;min-width:0;box-sizing:border-box}#ca-vipp .vp-sum{flex-direction:column}#ca-vipp .vp-sum>*{width:100%;box-sizing:border-box}
#ca-vipp .vp-book{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(300px,1fr);gap:28px;align-items:start}
#ca-vipp .vp-book-main{padding:30px;border-radius:28px;border:1px solid var(--vp-line);background:var(--vp-card);box-shadow:0 40px 80px -50px rgba(120,95,40,.55)}
#ca-vipp .vp-prog{list-style:none;margin:0 0 26px;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
#ca-vipp .vp-prog li{display:flex;align-items:center;gap:10px;padding-top:12px;border-top:3px solid var(--vp-line);font-size:13px;font-weight:700;color:var(--vp-mut);transition:border-color .3s,color .3s}
#ca-vipp .vp-prog i{flex:none;width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:12.5px;border:1px solid var(--vp-line)}
#ca-vipp .vp-prog li.on{border-color:#C9A24B;color:var(--vp-ink)}#ca-vipp .vp-prog li.on i{background:linear-gradient(135deg,#F3DFA2,#C9A24B 45%,#8E6A22);color:#1B1407;border-color:transparent}
#ca-vipp .vp-prog li.done{border-color:rgba(201,162,75,.55);color:var(--vp-ink);cursor:pointer}#ca-vipp .vp-prog li.done i{background:rgba(201,162,75,.18);border-color:rgba(201,162,75,.5);color:#A88230}
#vp-form{display:block}#vp-form[hidden],#ca-vipp .vp-prog[hidden],#ca-vipp .vp-ok[hidden],#ca-vipp .vp-err[hidden]{display:none!important}
#ca-vipp .vp-step{border:0;margin:0;padding:0;min-width:0;display:flex;flex-direction:column;gap:16px;animation:vpStep .35s ease}
@keyframes vpStep{from{opacity:0;transform:translateX(14px)}to{opacity:1;transform:none}}
#ca-vipp .vp-step[hidden]{display:none}
#ca-vipp .vp-lg{padding:0;margin:0 0 2px;font-size:21px;font-weight:800;letter-spacing:-.015em;color:var(--vp-ink)}
#ca-vipp .vp-pick{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;max-height:388px;overflow:auto;padding:2px;margin:0 -2px;scrollbar-width:thin}
#ca-vipp .vp-pc{position:relative;display:flex;flex-direction:column;gap:2px;padding:8px 8px 10px;border-radius:16px;border:1px solid var(--vp-line);background:var(--vp-bg);cursor:pointer;transition:border-color .15s,box-shadow .15s,transform .15s}
html.ca-dark #ca-vipp .vp-pc{background:#0E0E11}
#ca-vipp .vp-pc:hover{transform:translateY(-2px);border-color:rgba(201,162,75,.6)}
#ca-vipp .vp-pc input{position:absolute;opacity:0;pointer-events:none}
#ca-vipp .vp-pc-img{display:flex;align-items:center;justify-content:center;aspect-ratio:3/2;border-radius:10px;overflow:hidden;background:radial-gradient(70% 70% at 50% 40%,#2A2620,#0B0B0E);color:#C9A24B;margin-bottom:6px}
#ca-vipp .vp-pc-img img{width:100%;height:100%;object-fit:cover}
#ca-vipp .vp-pc b{font-size:12.5px;line-height:1.25;color:var(--vp-ink)}#ca-vipp .vp-pc i{font-style:normal;font-size:11.5px;color:var(--vp-mut);font-weight:600}
#ca-vipp .vp-pc:has(input:checked){border-color:#C9A24B;box-shadow:0 0 0 2px #C9A24B,0 14px 30px -18px rgba(201,162,75,.8)}
#ca-vipp .vp-pc:has(input:checked):after{content:"";position:absolute;right:14px;top:14px;width:22px;height:22px;border-radius:50%;background:#C9A24B url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231B1407' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 6 9 17l-5-5'/%3E%3C/svg%3E") center/13px no-repeat;box-shadow:0 2px 8px rgba(0,0,0,.35)}
#ca-vipp .vp-pc:has(input:focus-visible){outline:2px solid #C9A24B;outline-offset:2px}
#ca-vipp .vp-row3{display:grid;grid-template-columns:1fr 1fr .8fr;gap:12px}#ca-vipp .vp-row2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#ca-vipp .vp-seg{display:flex;gap:6px;padding:5px;border-radius:16px;border:1px solid var(--vp-line);background:var(--vp-bg);letter-spacing:0}
html.ca-dark #ca-vipp .vp-seg{background:#0E0E11}
#ca-vipp .vp-seg label{flex:1;position:relative;cursor:pointer}
#ca-vipp .vp-seg input{position:absolute;opacity:0;pointer-events:none}
#ca-vipp .vp-seg span{display:flex;align-items:center;justify-content:center;gap:7px;height:42px;padding:0 10px;border-radius:12px;font-size:14px;font-weight:600;color:var(--vp-mut);transition:background-color .15s,color .15s;text-align:center}
#ca-vipp .vp-seg input:checked+span{background:var(--vp-card);color:var(--vp-ink);box-shadow:0 0 0 1px #C9A24B,0 6px 16px -10px rgba(120,95,40,.7)}
html.ca-dark #ca-vipp .vp-seg input:checked+span{background:#1A1810}
#ca-vipp .vp-seg input:focus-visible+span{outline:2px solid #C9A24B}
#ca-vipp .vp-occp{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
#ca-vipp .vp-occp label{position:relative;cursor:pointer}#ca-vipp .vp-occp input{position:absolute;opacity:0;pointer-events:none}
#ca-vipp .vp-occp span{display:flex;flex-direction:column;align-items:flex-start;gap:10px;padding:14px;border-radius:16px;border:1px solid var(--vp-line);background:var(--vp-bg);font-size:14px;font-weight:700;color:var(--vp-ink);transition:.15s}
html.ca-dark #ca-vipp .vp-occp span{background:#0E0E11}
#ca-vipp .vp-occp svg{width:34px;height:34px;padding:8px;border-radius:11px;color:#fff;background:linear-gradient(140deg,rgba(var(--oc),1),rgba(var(--oc),.62))}
#ca-vipp .vp-occp input:checked+span{border-color:rgba(var(--oc),1);box-shadow:0 0 0 1px rgba(var(--oc),1),0 14px 30px -20px rgba(var(--oc),1);background:radial-gradient(120% 100% at 100% 0%,rgba(var(--oc),.18),transparent 70%),var(--vp-bg)}
#ca-vipp .vp-occp input:focus-visible+span{outline:2px solid rgba(var(--oc),1)}
#ca-vipp .vp-nav2{display:flex;gap:10px;justify-content:flex-end;margin-top:22px;padding-top:20px;border-top:1px solid var(--vp-line)}
#ca-vipp .vp-nav2 .vp-btn{height:54px;border:0;cursor:pointer;font-family:inherit;font-size:15px;width:auto!important}
#ca-vipp .vp-nav2 .vp-ghost{border:1px solid var(--vp-line);margin-right:auto}
#ca-vipp .vp-nav2 .vp-btn[hidden]{display:none}
#ca-vipp .vp-nav2 .vp-btn:disabled{opacity:.6;cursor:wait}
#ca-vipp .vp-fl{display:flex;flex-direction:column;gap:6px;font-size:12.5px;font-weight:700;letter-spacing:.06em;color:var(--vp-mut)}
#ca-vipp .vp-fl[hidden]{display:none}
#ca-vipp .vp-fl small{font-weight:500;letter-spacing:0}
#ca-vipp .vp-fl :is(input,select,textarea){height:50px;padding:0 14px;border-radius:14px;border:1px solid var(--vp-line);background:var(--vp-bg);color:var(--vp-ink);font-family:inherit;font-size:15.5px;font-weight:500;line-height:1.3;letter-spacing:0;outline:none;transition:border-color .15s,box-shadow .15s;color-scheme:light}
html.ca-dark #ca-vipp .vp-fl :is(input,select,textarea){color-scheme:dark;background:#0E0E11!important;border-color:rgba(201,162,75,.22)!important;color:#F3EEE3!important}
#ca-vipp .vp-fl textarea{height:auto;padding:12px 14px;resize:vertical}
#ca-vipp .vp-fl :is(input,select,textarea):focus{border-color:#C9A24B!important;box-shadow:0 0 0 3px rgba(201,162,75,.22)}
#ca-vipp .vp-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
#ca-vipp .vp-ck{display:flex;gap:10px;align-items:flex-start;font-size:13.5px;color:var(--vp-mut);line-height:1.45}
#ca-vipp .vp-ck input{width:18px;height:18px;margin:1px 0 0;accent-color:#C9A24B;flex:none}
#ca-vipp .vp-ck a{color:#B08A35}
#ca-vipp .vp-err{max-width:none;margin:16px 0 0;padding:12px 14px;border-radius:12px;font-size:14px;color:#9A3412;background:rgba(234,88,12,.08);border:1px solid rgba(234,88,12,.25)}
html.ca-dark #ca-vipp .vp-err{color:#FDBA74}
/* összesítő */
#ca-vipp .vp-sum{position:sticky;top:96px;display:flex;flex-direction:column;gap:14px}
#ca-vipp .vp-sum-card{border-radius:24px;overflow:hidden;border:1px solid var(--vp-line);background:var(--vp-card);box-shadow:0 30px 60px -40px rgba(120,95,40,.55)}
#ca-vipp .vp-sum-img{aspect-ratio:16/9;display:flex;align-items:center;justify-content:center;color:#C9A24B;background:radial-gradient(70% 70% at 50% 40%,#2A2620,#0B0B0E) center/cover no-repeat;transition:background-image .3s}
#ca-vipp .vp-sum-img.has span{display:none}
#ca-vipp .vp-sum-b{padding:20px 22px 22px}
#ca-vipp .vp-sum-b .vp-ey{margin-bottom:8px}
#ca-vipp .vp-sum-car{font-size:20px;font-weight:800;margin:0 0 14px;color:var(--vp-ink);letter-spacing:-.01em}
#ca-vipp .vp-sum dl{margin:0;display:flex;flex-direction:column}
#ca-vipp .vp-sum dl div{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-top:1px solid var(--vp-line);font-size:13.5px}
#ca-vipp .vp-sum dt{color:var(--vp-mut)}#ca-vipp .vp-sum dd{margin:0;color:var(--vp-ink);font-weight:700;text-align:right}
#ca-vipp .vp-sum-price{display:flex;flex-direction:column;gap:2px;margin-top:8px;padding:16px;border-radius:16px;background:rgba(201,162,75,.10);border:1px solid rgba(201,162,75,.28)}
#ca-vipp .vp-sum-price span{font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--vp-mut)}
#ca-vipp .vp-sum-price b{font-size:30px;font-weight:800;letter-spacing:-.02em;line-height:1.15}
#ca-vipp .vp-sum-price i{font-style:normal;font-size:13px;color:var(--vp-mut);font-weight:600}
#ca-vipp .vp-sum-inc{list-style:none;margin:14px 0 0;padding:0;display:flex;flex-direction:column;gap:6px;font-size:13px;color:var(--vp-mut)}
#ca-vipp .vp-sum-inc li{display:flex;align-items:center;gap:8px}#ca-vipp .vp-sum-inc svg{color:#B08A35;flex:none}
#ca-vipp .vp-trust{display:flex;flex-direction:column;gap:2px;padding:6px 18px;border-radius:20px;border:1px solid var(--vp-line);background:var(--vp-card)}
#ca-vipp .vp-trust>div{display:flex;gap:12px;align-items:flex-start;padding:10px 0;color:#B08A35}
#ca-vipp .vp-trust>div+div{border-top:1px solid var(--vp-line)}
#ca-vipp .vp-trust span{display:flex;flex-direction:column;font-size:12.5px;color:var(--vp-mut)}#ca-vipp .vp-trust b{font-size:14px;color:var(--vp-ink)}
#ca-vipp .vp-direct{display:flex;flex-direction:column;gap:8px}
#ca-vipp .vp-direct-t{font-size:13px;font-weight:700;color:var(--vp-mut);margin:4px 0 2px}
#ca-vipp .vp-direct a{display:flex;align-items:center;gap:14px;padding:12px 16px;border-radius:16px;border:1px solid var(--vp-line);background:var(--vp-card);color:#B08A35;text-decoration:none;transition:border-color .15s,transform .15s}
#ca-vipp .vp-direct a:hover{border-color:#C9A24B;transform:translateX(3px)}
#ca-vipp .vp-direct a>span{display:flex;flex-direction:column}
#ca-vipp .vp-direct b{color:var(--vp-ink);font-size:15px}#ca-vipp .vp-direct i{font-style:normal;color:var(--vp-mut);font-size:12.5px}
/* visszaigazolás */
#ca-vipp .vp-ok{text-align:center;padding:26px 6px 6px;animation:vpStep .4s ease}
#ca-vipp .vp-ok-ic{width:64px;height:64px;margin:0 auto 16px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#1B1407;background:linear-gradient(135deg,#F3DFA2,#C9A24B 45%,#8E6A22);box-shadow:0 14px 30px -12px rgba(201,162,75,.8)}
#ca-vipp .vp-ok-ic svg{width:28px;height:28px;stroke-width:2.6}
#ca-vipp .vp-ok h3{font-size:26px;margin:0 0 6px;color:var(--vp-ink)}#ca-vipp .vp-ok>p{margin:0 auto 24px;max-width:none}
#ca-vipp .vp-ref{color:var(--vp-ink);letter-spacing:.06em}
#ca-vipp .vp-tl{list-style:none;margin:0 auto;padding:0;max-width:420px;text-align:left}
#ca-vipp .vp-tl li{position:relative;padding:0 0 18px 34px;display:flex;flex-direction:column;font-size:13.5px;color:var(--vp-mut)}
#ca-vipp .vp-tl li:before{content:"";position:absolute;left:6px;top:4px;width:12px;height:12px;border-radius:50%;border:2px solid #C9A24B;background:var(--vp-card)}
#ca-vipp .vp-tl li.done:before{background:#C9A24B}
#ca-vipp .vp-tl li:not(:last-child):after{content:"";position:absolute;left:12px;top:20px;bottom:0;width:1.5px;background:rgba(201,162,75,.4)}
#ca-vipp .vp-tl b{color:var(--vp-ink);font-size:15px}
@media(max-width:1000px){#ca-vipp .vp-book{grid-template-columns:1fr}#ca-vipp .vp-sum{position:static;display:grid;grid-template-columns:1fr 1fr;align-items:start}#ca-vipp .vp-sum-card{grid-row:span 2}}
@media(max-width:700px){#ca-vipp .vp-booksec{padding:60px 0}#ca-vipp .vp-book-main{padding:18px;border-radius:22px}#ca-vipp .vp-prog span{display:none}#ca-vipp .vp-prog li.on span{display:inline}#ca-vipp .vp-pick{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:42%;overflow-x:auto;overflow-y:hidden;max-height:none;scroll-snap-type:x mandatory;margin:0 -18px;padding:2px 18px 6px}#ca-vipp .vp-pc{scroll-snap-align:start}#ca-vipp .vp-row3{grid-template-columns:1fr 1fr}#ca-vipp .vp-row2{grid-template-columns:1fr}#ca-vipp .vp-row3>:last-child{grid-column:1/-1}#ca-vipp .vp-occp{grid-template-columns:1fr 1fr}#ca-vipp .vp-seg3 span{font-size:13px;padding:0 4px}#ca-vipp .vp-seg4{flex-wrap:wrap}#ca-vipp .vp-seg4 label{flex:1 1 45%}#ca-vipp .vp-sum{display:flex}#ca-vipp .vp-nav2 .vp-btn{flex:1;justify-content:center;padding:0 16px}#ca-vipp .vp-nav2 .vp-ghost{flex:0 0 auto;margin-right:0}}
/* parallax és beúszás */
html.vp-anim #ca-vipp [data-rv]{opacity:0;transform:translateY(28px);transition:opacity .8s cubic-bezier(.2,.7,.2,1) var(--d,0ms),transform .8s cubic-bezier(.2,.7,.2,1) var(--d,0ms)}
html.vp-anim #ca-vipp [data-rv].vp-in{opacity:1;transform:none}
html.vp-anim #ca-vipp .vp-car[data-rv].vp-in:hover{transform:translateY(-3px)}
html.vp-anim #ca-vipp .vp-tile[data-rv].vp-in:hover{transform:translateY(-4px)}
html.vp-anim #ca-vipp .vp-perk[data-rv].vp-in:hover{transform:translateY(-3px)}
#ca-vipp .vp-hero-bg{will-change:transform;transform-origin:50% 30%}
#ca-vipp .vp-hero-in{will-change:transform,opacity}
@media(max-width:700px){#ca-vipp .vp-hero{overflow:hidden}#ca-vipp .vp-hero-in{position:relative;z-index:1;background:var(--vp-bg)}}
/* lebegő sáv */
#ca-vipp .vp-bar{position:fixed;left:50%;bottom:18px;z-index:60;display:flex;align-items:center;gap:8px;padding:8px;border-radius:999px;background:color-mix(in srgb,var(--vp-bg) 80%,transparent);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:1px solid var(--vp-line);box-shadow:0 18px 40px -16px rgba(0,0,0,.45);transform:translate(-50%,140%);opacity:0;transition:transform .35s cubic-bezier(.2,.8,.2,1),opacity .25s;pointer-events:none}
#ca-vipp .vp-bar.on{transform:translate(-50%,0);opacity:1;pointer-events:auto}
#ca-vipp .vp-bar .vp-btn{height:48px;width:auto!important}
#ca-vipp .vp-bar-ic{width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:1px solid var(--vp-line);color:var(--vp-ink);text-decoration:none}
#ca-vipp .vp-bar-ic:first-of-type{color:#25D366}
@media(max-width:900px){#ca-vipp .vp-tiles{grid-template-columns:1fr 1fr}#ca-vipp .vp-steps{grid-template-columns:1fr}#ca-vipp .vp-steps li:after{display:none}#ca-vipp .vp-book{grid-template-columns:1fr;gap:28px}#ca-vipp .vp-fb{padding-left:0;border-left:0}#ca-vipp .vp-fmeta{margin-left:0;width:100%;justify-content:space-between}}
@media(max-width:600px){#ca-vipp .vp-tiles{grid-template-columns:1fr 1fr;gap:10px}#ca-vipp .vp-tile{padding:18px 14px 16px}#ca-vipp .vp-oi{width:46px;height:46px;border-radius:15px;margin-bottom:10px}#ca-vipp .vp-tile b{font-size:16px}#ca-vipp .vp-tile i{font-size:12.5px}#ca-vipp .vp-tile small{display:none}#ca-vipp .vp-tile em{font-size:12px}#vp-form{grid-template-columns:1fr}#ca-vipp .vp-book-r{padding:20px}#ca-vipp .vp-f{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 -14px;padding:0 14px}#ca-vipp .vp-f button{flex:none}#ca-vipp .vp-filters{display:block}#ca-vipp .vp-filters>*+*{margin-top:10px}#ca-vipp .vp-bar{left:12px;right:12px;bottom:12px;transform:translateY(140%)}#ca-vipp .vp-bar.on{transform:none}#ca-vipp .vp-bar .vp-btn{flex:1}}
#ca-vipp .vp-fleet{display:flex;gap:28px;align-items:flex-start;padding:40px;border-radius:28px;border:1px solid var(--vp-line);background:var(--vp-card)}
#ca-vipp .vp-fleet p{margin:0}
#ca-vipp .vp-cars{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;margin-top:30px}
#ca-vipp .vp-car{position:relative;display:flex;flex-direction:column;border-radius:24px;overflow:hidden;border:1px solid var(--vp-line);background:var(--vp-card);transition:transform .2s,box-shadow .2s}
#ca-vipp .vp-car:hover{transform:translateY(-3px);box-shadow:0 24px 50px -28px rgba(120,95,40,.55)}
#ca-vipp .vp-gal{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;aspect-ratio:3/2;background:#111;scrollbar-width:none;outline:none}
#ca-vipp .vp-gal::-webkit-scrollbar{display:none}
#ca-vipp .vp-gal img{flex:0 0 100%;width:100%;height:100%;object-fit:cover;scroll-snap-align:start}
#ca-vipp .vp-dots{position:relative;display:flex;justify-content:center;align-items:center;gap:5px;margin-top:-24px;height:24px;z-index:2}
#ca-vipp .vp-dots i{width:6px;height:6px;border-radius:999px;background:rgba(255,255,255,.55);cursor:pointer;transition:width .2s,background-color .2s}
#ca-vipp .vp-dots i.on{width:18px;background:#fff!important}
#ca-vipp .vp-av{position:absolute;left:14px;top:14px;display:inline-flex;align-items:center;gap:7px;padding:6px 12px;border-radius:999px;background:rgba(10,10,12,.62);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;font-size:12px;font-weight:700}
#ca-vipp .vp-av i{width:7px;height:7px;border-radius:50%;background:#30D158}
#ca-vipp .vp-av-later i{background:#FF9F0A}
#ca-vipp .vp-nophoto{flex:0 0 100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:radial-gradient(70% 70% at 50% 40%,#2A2620,#0B0B0E);color:#A9A08E;font-size:13px;letter-spacing:.08em}
#ca-vipp .vp-nophoto span{font-size:34px;font-weight:800;letter-spacing:.3em;text-transform:uppercase;background:linear-gradient(135deg,#F3DFA2,#C9A24B 45%,#8E6A22);-webkit-background-clip:text;background-clip:text;color:transparent}
#ca-vipp .vp-cb{display:grid;grid-template-columns:1fr auto;column-gap:16px;padding:20px 22px 22px;flex:1;align-items:end}
#ca-vipp .vp-cb>.vp-cat,#ca-vipp .vp-cb>h3,#ca-vipp .vp-cb>.vp-specs{grid-column:1/-1}
#ca-vipp .vp-cb>.vp-more{grid-column:1;grid-row:5;display:flex;gap:16px;margin-top:6px;font-size:12.5px;color:var(--vp-mut)}
#ca-vipp .vp-more b{color:var(--vp-ink);font-weight:700}
#ca-vipp .vp-cb>.vp-ask{grid-column:2;grid-row:4/6;align-self:center}
#ca-vipp .vp-cb>.vp-pr{margin:0!important}
#ca-vipp .vp-cb>.vp-ask{width:auto!important;padding:0 26px}
@media(max-width:640px){#ca-vipp .vp-cb{grid-template-columns:1fr}#ca-vipp .vp-cb>*{grid-column:1!important;grid-row:auto!important}#ca-vipp .vp-cb>.vp-more{margin:0 0 14px!important}#ca-vipp .vp-cb>.vp-pr{margin:0 0 14px!important}#ca-vipp .vp-cb>.vp-ask{width:100%!important}}
#ca-vipp .vp-cat{font-size:11.5px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--vp-mut)}
#ca-vipp .vp-car h3{font-size:23px;font-weight:800;letter-spacing:-.015em;margin:4px 0 12px;color:var(--vp-ink)}
#ca-vipp .vp-specs{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:16px}
#ca-vipp .vp-specs span{height:26px;display:inline-flex;align-items:center;padding:0 10px;border-radius:999px;border:1px solid var(--vp-line);font-size:12px;font-weight:600;color:var(--vp-ink)}
#ca-vipp .vp-pr{display:flex;align-items:baseline;gap:8px;margin:auto 0 16px}
#ca-vipp .vp-pr b{font-size:26px;font-weight:800;letter-spacing:-.02em}
#ca-vipp .vp-pr span{font-size:12.5px;color:var(--vp-mut);font-weight:600}
#ca-vipp .vp-ask{justify-content:center;height:48px;width:100%}
@media(max-width:640px){#ca-vipp .vp-cars{grid-template-columns:1fr}}
#ca-vipp .vp-cta{text-align:center;padding:64px 28px;border-radius:32px;border:1px solid var(--vp-line);background:radial-gradient(60% 120% at 50% 120%,rgba(201,162,75,.22),transparent 70%),var(--vp-card)}
#ca-vipp .vp-cta p{margin:0 auto 26px}#ca-vipp .vp-cta .vp-btns{justify-content:center}
#ca-vipp .vp-foot{padding:34px 0 44px;border-top:1px solid var(--vp-line);font-size:13px;color:var(--vp-mut)}
#ca-vipp .vp-foot a{color:var(--vp-mut);text-decoration:none}#ca-vipp .vp-foot a:hover{color:var(--vp-ink)}
#ca-vipp [id]{scroll-margin-top:90px}
@media(max-width:900px){#ca-vipp .vp-nav{display:none}#ca-vipp .vp-back{margin-left:auto}#ca-vipp .vp-perks-in{grid-template-columns:1fr 1fr}}
@media(max-width:600px){#ca-vipp .vp-wrap{padding:0 18px}#ca-vipp .vp-perks-in{grid-template-columns:1fr 1fr;gap:10px}#ca-vipp .vp-perk{padding:18px 16px;font-size:13px}#ca-vipp .vp-perk .vp-ic{width:44px;height:44px;margin-bottom:8px}#ca-vipp .vp-perk b{font-size:15.5px}#ca-vipp .vp-steps li{display:grid;grid-template-columns:auto 1fr;column-gap:16px;padding:20px 18px}#ca-vipp .vp-steps .vp-num{grid-row:1/3;font-size:32px;margin:0}#ca-vipp .vp-cb>.vp-more{flex-wrap:wrap;row-gap:4px}#ca-vipp .vp-huf{flex:0 0 100%}#ca-vipp .vp-fleet{flex-direction:column;padding:26px}#ca-vipp .vp-btn{width:100%;justify-content:center}#ca-vipp .vp-logo{letter-spacing:.2em;font-size:12.5px}}
</style>`;


const VIP_MONO = `<style id="ca-dark-hu-vip-mono">
/* VIP: fekete-fehér, letisztult stílus (arany helyett). Csak a /vip/ oldal. */
html[data-vip]{--vp-bg:#FFFFFF;--vp-ink:#0B0B0B;--vp-mut:#6E6E6E;--vp-line:rgba(0,0,0,.13);--vp-card:#FFFFFF;--vp-soft:#F6F6F6;--vp-btn:#0B0B0B;--vp-btn-t:#FFFFFF}
html[data-vip].ca-dark{--vp-bg:#000000;--vp-ink:#FFFFFF;--vp-mut:#9C9C9C;--vp-line:rgba(255,255,255,.16);--vp-card:#000000;--vp-soft:#0E0E0E;--vp-btn:#FFFFFF;--vp-btn-t:#000000}
html #ca-vipp{--hf:'Montserrat',system-ui,sans-serif}
/* szövegek */
html #ca-vipp :is(h1,h2,.vp-lg,.vp-car h3,.vp-logo,.vp-sum-car,.vp-ok h3,.vp-tile b,.vp-steps b,.vp-perk b){font-family:var(--hf)!important}
html #ca-vipp h2{font-size:clamp(24px,2.6vw,32px)!important;font-weight:400!important;letter-spacing:.14em!important;text-transform:uppercase;line-height:1.25!important}
html #ca-vipp h2:after{content:"";display:block;width:44px;height:1.5px;background:var(--vp-ink);margin:18px 0 0}
html #ca-vipp .vp-ey{font-family:var(--hf);color:var(--vp-mut)!important;font-weight:500;letter-spacing:.32em;font-size:11.5px}
html #ca-vipp p{font-size:15.5px}
html #ca-vipp .vp-g,html #ca-vipp .vp-hero .vp-g,html:not(.ca-dark) #ca-vipp .vp-hero .vp-g{background:none!important;background-image:none!important;color:inherit!important;-webkit-text-fill-color:currentColor!important}
/* középre zárt szakaszfejek */
html #ca-vipp :is(#alkalmak,.vp-how,#flotta)>.vp-wrap>:is(.vp-ey,h2,p),html #ca-vipp .vp-book-head{text-align:center;margin-left:auto;margin-right:auto}
html #ca-vipp :is(#alkalmak,.vp-how,#flotta)>.vp-wrap>p,html #ca-vipp .vp-book-head p{max-width:640px}
html #ca-vipp :is(#alkalmak,.vp-how,#flotta,#foglalas) h2:after{margin:18px auto 0}
html #ca-vipp :is(#alkalmak,.vp-how,#flotta)>.vp-wrap>.vp-ey,html #ca-vipp .vp-book-head .vp-ey{display:block}
/* fejléc */
html #ca-vipp .vp-top{background:color-mix(in srgb,var(--vp-bg) 90%,transparent)}
html #ca-vipp .vp-logo{letter-spacing:.42em;font-weight:500;font-size:13.5px;color:var(--vp-ink)}
html #ca-vipp .vp-back{color:var(--vp-ink)!important;font-weight:500;letter-spacing:.08em;font-size:13px}
html #ca-vipp .vp-nav a{font-family:var(--hf);text-transform:uppercase;letter-spacing:.16em;font-size:11.5px}
/* gombok: szögletes, egyszínű */
html #ca-vipp .vp-btn{border-radius:0!important;height:50px;padding:0 30px;font-family:var(--hf);font-size:12px!important;font-weight:500!important;letter-spacing:.2em!important;text-transform:uppercase;box-shadow:none!important}
html #ca-vipp .vp-btn:hover{transform:none;opacity:.86}
html #ca-vipp .vp-gold{background:var(--vp-btn)!important;color:var(--vp-btn-t)!important;border:1px solid var(--vp-btn)!important}
html #ca-vipp .vp-ghost{background:transparent!important;color:var(--vp-ink)!important;border:1px solid var(--vp-ink)!important}
/* hero */
html #ca-vipp .vp-hero h1{font-family:var(--hf)!important;font-weight:300!important;text-transform:uppercase;letter-spacing:.1em!important;font-size:clamp(30px,3.6vw,52px)!important;text-shadow:0 2px 30px rgba(0,0,0,.5)}
html #ca-vipp .vp-hero .vp-ey{color:rgba(255,255,255,.82)!important}
html #ca-vipp .vp-hero .vp-gold{background:#fff!important;color:#000!important;border-color:#fff!important}
html #ca-vipp .vp-hero .vp-ghost{color:#fff!important;border-color:rgba(255,255,255,.7)!important;background:transparent!important;-webkit-backdrop-filter:none;backdrop-filter:none}
@media(max-width:700px){html #ca-vipp .vp-hero h1{color:var(--vp-ink)!important;text-shadow:none;font-size:30px!important}html #ca-vipp .vp-hero .vp-ey{color:var(--vp-mut)!important}html #ca-vipp .vp-hero .vp-gold{background:var(--vp-btn)!important;color:var(--vp-btn-t)!important;border-color:var(--vp-btn)!important}html #ca-vipp .vp-hero .vp-ghost{color:var(--vp-ink)!important;border-color:var(--vp-ink)!important}}
/* előnyök: kártya nélkül, középre */
html #ca-vipp .vp-perks{padding:56px 0 10px}
html #ca-vipp .vp-perk{background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;align-items:center;text-align:center;padding:10px 12px!important}
html #ca-vipp .vp-perk:hover{transform:none!important;box-shadow:none!important}
html #ca-vipp .vp-perk .vp-ic{background:none!important;border:0!important;color:var(--vp-ink)!important;width:auto!important;height:auto!important;margin-bottom:12px!important}
html #ca-vipp .vp-perk .vp-ic svg{width:28px;height:28px;stroke-width:1.3}
html #ca-vipp .vp-perk b{text-transform:uppercase;letter-spacing:.14em;font-size:13px!important;font-weight:500}
html #ca-vipp .vp-perks-in{border-top:1px solid var(--vp-line);border-bottom:1px solid var(--vp-line);padding:30px 0;gap:0}
html #ca-vipp .vp-perks-in>.vp-perk+.vp-perk{border-left:1px solid var(--vp-line)!important}
/* alkalmak: egyszínű */
html #ca-vipp .vp-tile,html.ca-dark #ca-vipp .vp-tile{background:var(--vp-card)!important;border:1px solid var(--vp-line);border-radius:0!important;box-shadow:none!important;padding:30px 28px 26px}
html #ca-vipp .vp-tile:hover{transform:none!important;border-color:var(--vp-ink)!important;box-shadow:none!important}
html #ca-vipp .vp-oi{background:none!important;box-shadow:none!important;color:var(--vp-ink)!important;width:auto!important;height:auto!important;border-radius:0!important;justify-content:flex-start;margin-bottom:18px!important}
html #ca-vipp .vp-oi svg{width:30px;height:30px;stroke-width:1.3}
html #ca-vipp .vp-tile b{text-transform:uppercase;letter-spacing:.14em;font-size:15px!important;font-weight:500!important}
html #ca-vipp .vp-tile small{font-weight:400;color:var(--vp-mut)}
html #ca-vipp .vp-tile em{color:var(--vp-ink)!important;filter:none!important;font-family:var(--hf);text-transform:uppercase;letter-spacing:.18em;font-size:11px!important;font-weight:500!important}
/* lépések */
html #ca-vipp .vp-steps li{background:none!important;border:0!important;border-top:1px solid var(--vp-ink)!important;border-radius:0!important;box-shadow:none!important;padding:26px 4px 0!important}
html #ca-vipp .vp-steps li:after{display:none}
html #ca-vipp .vp-num{background:none!important;-webkit-text-fill-color:var(--vp-ink);color:var(--vp-ink)!important;font-family:var(--hf);font-weight:300!important;font-size:34px!important}
html #ca-vipp .vp-steps b{text-transform:uppercase;letter-spacing:.12em;font-size:14px!important;font-weight:500}
/* szűrők: szöveges fülek aláhúzással */
html #ca-vipp .vp-filters{background:none!important;border:0!important;border-radius:0!important;border-top:1px solid var(--vp-line)!important;border-bottom:1px solid var(--vp-line)!important;padding:16px 0!important;justify-content:center}
html #ca-vipp .vp-f button{border:0!important;border-radius:0!important;background:none!important;color:var(--vp-mut)!important;height:36px;padding:0 12px;font-family:var(--hf);text-transform:uppercase;letter-spacing:.16em;font-size:11.5px!important;font-weight:500!important;box-shadow:none!important}
html #ca-vipp .vp-f[data-k=cat] button[aria-pressed=true]{color:var(--vp-ink)!important;box-shadow:inset 0 -1.5px 0 var(--vp-ink)!important}
html #ca-vipp .vp-fb{border-left:1px solid var(--vp-line)}
html #ca-vipp .vp-fb img{filter:grayscale(1);opacity:.55;transition:filter .2s,opacity .2s}
html #ca-vipp .vp-fb button:hover img,html #ca-vipp .vp-fb button[aria-pressed=true] img{filter:none;opacity:1}
html #ca-vipp .vp-fb button[aria-pressed=true]{box-shadow:inset 0 -1.5px 0 var(--vp-ink)!important}
html #ca-vipp .vp-fmeta{font-family:var(--hf);text-transform:uppercase;letter-spacing:.14em;font-size:11px}
html #ca-vipp :is(.vp-reset,.vp-reset2,.vp-reset3){color:var(--vp-ink)!important}
html #ca-vipp .vp-recnote{text-align:center}
/* autókártyák a Romans mintájára */
html #ca-vipp .vp-cars{column-gap:40px;row-gap:64px;margin-top:44px}
html #ca-vipp .vp-car{background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;overflow:visible}html #ca-vipp .vp-car{display:flex!important;flex-direction:column}html #ca-vipp .vp-car>.vp-cb{flex:1;display:flex!important;flex-direction:column;align-items:stretch!important}html #ca-vipp .vp-car .vp-rows{flex:1}html #ca-vipp .vp-car>h3{min-height:2.6em;display:flex;align-items:flex-end}
html #ca-vipp .vp-car:hover{transform:none!important;box-shadow:none!important}
html #ca-vipp .vp-car>h3{font-family:var(--hf)!important;text-transform:uppercase;letter-spacing:.12em;font-size:18px!important;font-weight:400!important;margin:0 0 16px!important;color:var(--vp-ink)}
html #ca-vipp .vp-media{position:relative;overflow:hidden}
html #ca-vipp .vp-gal{background:var(--vp-soft)}
html #ca-vipp .vp-av{border-radius:0!important;left:0;top:0;padding:8px 12px;background:rgba(0,0,0,.72)!important;font-family:var(--hf);text-transform:uppercase;letter-spacing:.16em;font-size:10.5px;font-weight:500;gap:0}
html #ca-vipp .vp-zoom{border-radius:0;right:0;top:0;width:40px;height:40px;background:rgba(0,0,0,.6)}
html #ca-vipp .vp-dots{margin-top:-26px}html #ca-vipp .vp-dots i{pointer-events:none}
html #ca-vipp .vp-arr{position:absolute;top:50%;z-index:3;width:44px;height:44px;margin-top:-22px;display:flex;align-items:center;justify-content:center;border:0;border-radius:0;background:rgba(255,255,255,.92);color:#0B0B0B;cursor:pointer;opacity:0;transition:opacity .2s,background-color .15s}
html #ca-vipp .vp-arr-p{left:0}html #ca-vipp .vp-arr-n{right:0}
html #ca-vipp .vp-media:hover .vp-arr,html #ca-vipp .vp-arr:focus-visible{opacity:1}
html #ca-vipp .vp-arr:hover{background:#fff}
html #ca-vipp .vp-media:hover .vp-arr:disabled{opacity:.3;cursor:default}
@media(hover:none),(max-width:700px){html #ca-vipp .vp-arr{opacity:1;width:38px;height:38px;margin-top:-19px}html #ca-vipp .vp-arr:disabled{opacity:.3}}
html #ca-vipp .vp-nophoto span{background:none;-webkit-text-fill-color:#fff;color:#fff;font-family:var(--hf);font-weight:300}
html #ca-vipp .vp-nophoto{background:#111}
html #ca-vipp .vp-cb{display:block!important;padding:0!important}
html #ca-vipp .vp-prrow{display:flex;justify-content:space-between;align-items:baseline;padding:18px 0 4px}
html #ca-vipp .vp-prrow span,html #ca-vipp .vp-rows dt{font-family:var(--hf);text-transform:uppercase;letter-spacing:.16em;font-size:11px;font-weight:500;color:var(--vp-ink)}
html #ca-vipp .vp-prrow b{font-family:var(--hf);font-size:22px;font-weight:500;letter-spacing:.02em;color:var(--vp-ink)}
html #ca-vipp .vp-prsub{display:flex;justify-content:flex-end;gap:10px;font-size:12px;color:var(--vp-mut);margin-bottom:12px}
html #ca-vipp .vp-huf{color:var(--vp-mut);font-weight:400}
html #ca-vipp .vp-rows{margin:0 0 22px;border-bottom:1px solid var(--vp-ink)}
html #ca-vipp .vp-rows div{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:10px 0;border-top:1px solid var(--vp-line)}
html #ca-vipp .vp-rows dd{margin:0;font-size:14px;color:var(--vp-mut);text-align:right}
html #ca-vipp .vp-car .vp-ask{display:flex!important;width:max-content!important;margin:0 auto;justify-content:center}
/* foglalás */
html #ca-vipp .vp-booksec{background:none!important}
html #ca-vipp :is(.vp-book-main,.vp-sum-card,.vp-trust,.vp-direct a,.vp-pc,.vp-seg,.vp-seg span,.vp-occp span,.vp-sum-price,.vp-fl :is(input,select,textarea),.vp-pc-img,.vp-err){border-radius:0!important;box-shadow:none!important}
html #ca-vipp .vp-book-main{border:1px solid var(--vp-line)!important;background:var(--vp-card)!important}
html #ca-vipp .vp-prog li{border-top-color:var(--vp-line)!important;font-family:var(--hf);text-transform:uppercase;letter-spacing:.12em;font-size:11px;font-weight:500}
html #ca-vipp .vp-prog li.on,html #ca-vipp .vp-prog li.done{border-top-color:var(--vp-ink)!important;color:var(--vp-ink)}
html #ca-vipp .vp-prog i{border-radius:0;border-color:var(--vp-line)}
html #ca-vipp .vp-prog li.on i{background:var(--vp-btn)!important;color:var(--vp-btn-t)!important}
html #ca-vipp .vp-prog li.done i{background:none!important;border-color:var(--vp-ink)!important;color:var(--vp-ink)!important}
html #ca-vipp .vp-lg{font-family:var(--hf)!important;text-transform:uppercase;letter-spacing:.12em;font-size:16px!important;font-weight:500!important}
html #ca-vipp .vp-pc,html.ca-dark #ca-vipp .vp-pc{background:var(--vp-card)!important}
html #ca-vipp .vp-pc:hover{transform:none;border-color:var(--vp-ink)}
html #ca-vipp .vp-pc:has(input:checked){border-color:var(--vp-ink)!important;box-shadow:inset 0 0 0 1px var(--vp-ink)!important}
html #ca-vipp .vp-pc:has(input:checked):after{border-radius:0;background-color:var(--vp-btn);box-shadow:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 6 9 17l-5-5'/%3E%3C/svg%3E")}
html:not(.ca-dark) #ca-vipp .vp-pc:has(input:checked):after{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23fff' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 6 9 17l-5-5'/%3E%3C/svg%3E")}
html.ca-dark #ca-vipp .vp-pc:has(input:checked):after{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 6 9 17l-5-5'/%3E%3C/svg%3E")}
html #ca-vipp .vp-pc-img{background:var(--vp-soft)!important;color:var(--vp-ink)!important}html #ca-vipp .vp-pc-img{aspect-ratio:4/3!important}html #ca-vipp .vp-pc-img img{object-fit:contain!important}
html #ca-vipp .vp-pc b{font-family:var(--hf);font-weight:500;text-transform:uppercase;letter-spacing:.06em;font-size:11.5px}
html #ca-vipp .vp-seg,html.ca-dark #ca-vipp .vp-seg{background:none!important;padding:0;gap:0}
html #ca-vipp .vp-seg label+label span{border-left:1px solid var(--vp-line)}
html #ca-vipp .vp-seg span{font-family:var(--hf);text-transform:uppercase;letter-spacing:.1em;font-size:11.5px!important;font-weight:500!important}
html #ca-vipp .vp-seg input:checked+span,html.ca-dark #ca-vipp .vp-seg input:checked+span{background:var(--vp-btn)!important;color:var(--vp-btn-t)!important;box-shadow:none!important}
html #ca-vipp .vp-occp span,html.ca-dark #ca-vipp .vp-occp span{background:var(--vp-card)!important;font-family:var(--hf);text-transform:uppercase;letter-spacing:.08em;font-size:11.5px;font-weight:500}
html #ca-vipp .vp-occp svg{background:none!important;color:var(--vp-ink)!important;padding:0;width:26px;height:26px;stroke-width:1.4}
html #ca-vipp .vp-occp input:checked+span{border-color:var(--vp-ink)!important;box-shadow:inset 0 0 0 1px var(--vp-ink)!important;background:var(--vp-card)!important}
html #ca-vipp .vp-fl{font-family:var(--hf);text-transform:uppercase;letter-spacing:.14em;font-size:10.5px!important;font-weight:500!important;color:var(--vp-ink)!important}
html #ca-vipp .vp-fl small{text-transform:none;letter-spacing:0;color:var(--vp-mut)}
html #ca-vipp .vp-fl :is(input,select,textarea),html.ca-dark #ca-vipp .vp-fl :is(input,select,textarea){background:var(--vp-card)!important;border:1px solid var(--vp-line)!important;color:var(--vp-ink)!important;text-transform:none;letter-spacing:0;font-family:inherit}
html #ca-vipp .vp-fl :is(input,select,textarea):focus{border-color:var(--vp-ink)!important;box-shadow:inset 0 0 0 1px var(--vp-ink)!important}
html #ca-vipp .vp-ck input{accent-color:var(--vp-ink)}html #ca-vipp .vp-ck a{color:var(--vp-ink)}
html #ca-vipp .vp-nav2 .vp-btn{height:52px}
html #ca-vipp .vp-sum-card{border:1px solid var(--vp-line)!important;background:var(--vp-card)!important}
html #ca-vipp .vp-sum-img{background-color:var(--vp-soft)!important;color:var(--vp-ink);aspect-ratio:4/3!important;background-size:contain!important;background-position:center!important;background-repeat:no-repeat!important}
html #ca-vipp .vp-sum-car{text-transform:uppercase;letter-spacing:.1em;font-size:16px!important;font-weight:500!important}
html #ca-vipp .vp-sum dt{font-family:var(--hf);text-transform:uppercase;letter-spacing:.14em;font-size:10.5px;color:var(--vp-ink);align-self:center}
html #ca-vipp .vp-sum dd{font-weight:400!important;color:var(--vp-mut)!important}
html #ca-vipp .vp-sum-price{background:none!important;border:0!important;border-top:1px solid var(--vp-ink)!important;border-bottom:1px solid var(--vp-ink)!important;padding:16px 0!important;margin-top:12px}
html #ca-vipp .vp-sum-price span{font-family:var(--hf);color:var(--vp-ink)!important;letter-spacing:.18em!important;font-size:10.5px!important;font-weight:500}
html #ca-vipp .vp-sum-price b{font-family:var(--hf);font-weight:400!important;font-size:28px!important;color:var(--vp-ink)}
html #ca-vipp .vp-sum-inc svg,html #ca-vipp .vp-trust>div{color:var(--vp-ink)!important}
html #ca-vipp .vp-trust{border:1px solid var(--vp-line)!important;background:var(--vp-card)!important}
html #ca-vipp .vp-trust b,html #ca-vipp .vp-direct b{font-family:var(--hf);text-transform:uppercase;letter-spacing:.1em;font-size:12px!important;font-weight:500}
html #ca-vipp .vp-direct a{background:var(--vp-card)!important;color:var(--vp-ink)!important}
html #ca-vipp .vp-direct a:hover{transform:none;border-color:var(--vp-ink)}
html #ca-vipp .vp-direct-t{font-family:var(--hf);text-transform:uppercase;letter-spacing:.14em;font-size:10.5px!important;color:var(--vp-ink)!important}
html #ca-vipp .vp-ok-ic{border-radius:0!important;background:var(--vp-btn)!important;color:var(--vp-btn-t)!important;box-shadow:none!important}
html #ca-vipp .vp-ok h3{font-family:var(--hf)!important;text-transform:uppercase;letter-spacing:.12em;font-weight:400!important;font-size:22px!important}
html #ca-vipp .vp-tl li:before{border-radius:0;border-color:var(--vp-ink);width:10px;height:10px}
html #ca-vipp .vp-tl li.done:before{background:var(--vp-ink)}
html #ca-vipp .vp-tl li:not(:last-child):after{background:var(--vp-line)}
html #ca-vipp .vp-err{background:none!important;border:1px solid var(--vp-ink)!important;color:var(--vp-ink)!important}
/* lebegő sáv */
html #ca-vipp .vp-bar{border-radius:0;padding:0;gap:0;box-shadow:0 10px 30px -12px rgba(0,0,0,.4);background:var(--vp-bg)}
html #ca-vipp .vp-bar-ic{border-radius:0;border:0;border-left:1px solid var(--vp-line);color:var(--vp-ink)!important;height:50px;width:52px}
/* lábléc */
html #ca-vipp .vp-foot{text-align:center;font-family:var(--hf);text-transform:uppercase;letter-spacing:.16em;font-size:10.5px}
@media(max-width:900px){html #ca-vipp .vp-perks-in{grid-template-columns:1fr 1fr}html #ca-vipp .vp-perks-in>.vp-perk:nth-child(3){border-left:0!important}html #ca-vipp .vp-perks-in>.vp-perk:nth-child(n+3){border-top:1px solid var(--vp-line)!important;padding-top:24px!important}html #ca-vipp .vp-fb{border-left:0}}
@media(max-width:640px){html #ca-vipp .vp-back{white-space:nowrap;font-size:12px}html #ca-vipp .vp-logo{letter-spacing:.3em;font-size:12px}html #ca-vipp .vp-tile em{display:none}html #ca-vipp .vp-tile{padding:22px 16px 20px}html #ca-vipp .vp-tile b{font-size:13px!important;letter-spacing:.1em}html #ca-vipp .vp-cars{row-gap:52px}html #ca-vipp .vp-car .vp-ask{width:100%!important}html #ca-vipp .vp-filters{text-align:center}html #ca-vipp .vp-f{justify-content:flex-start}}
</style>`;


// VIP a főoldal színeivel és betűivel (elrendezés változatlan): Plus Jakarta Sans, piros kiemelés, főoldali háttérszínek
const VIP_MAIN = `<style id="ca-dark-hu-vip-main">
html[data-vip]{--vp-bg:#F4F7FB;--vp-ink:#141519;--vp-mut:#5A6B82;--vp-line:rgba(20,21,25,.1);--vp-card:#FFFFFF;--vp-soft:#EEF2F7;--vp-btn:#E2001A;--vp-btn-t:#FFFFFF;--vp-red:#E2001A}
html[data-vip].ca-dark{--vp-bg:#0D0F13;--vp-ink:#E8EBF0;--vp-mut:#A3ADBC;--vp-line:#2A2B30;--vp-card:#17181B;--vp-soft:#1F2024;--vp-btn:#E2001A;--vp-btn-t:#FFFFFF}
html[data-vip] #ca-vipp{--hf:var(--font,'Plus Jakarta Sans',system-ui,sans-serif);font-family:var(--hf)}
html[data-vip] #ca-vipp *{font-family:var(--hf)!important}
/* címek: főoldali stílus */
html[data-vip] #ca-vipp :is(h1,h2,h3,.vp-lg,.vp-sum-car,.vp-ok h3,.vp-tile b,.vp-steps b,.vp-perk b,.vp-car>h3,.vp-pc b,.vp-trust b,.vp-direct b){text-transform:none!important;letter-spacing:-.02em!important;font-weight:800!important}
html[data-vip] #ca-vipp h2{font-size:clamp(30px,3.6vw,48px)!important;line-height:1.08!important}
html[data-vip] #ca-vipp h2:after{display:none!important}
html[data-vip] #ca-vipp .vp-hero h1{font-weight:800!important;letter-spacing:-.03em!important;font-size:clamp(40px,5vw,72px)!important}
html[data-vip] #ca-vipp .vp-ey{color:var(--vp-red)!important;font-weight:700!important;letter-spacing:.12em!important;font-size:13px!important}
html[data-vip] #ca-vipp .vp-hero .vp-ey{color:#fff!important}
html[data-vip] #ca-vipp .vp-car>h3{font-size:24px!important;min-height:0}
html[data-vip] #ca-vipp :is(.vp-tile b,.vp-steps b,.vp-perk b){font-size:18px!important}
html[data-vip] #ca-vipp .vp-lg{font-size:21px!important}
html[data-vip] #ca-vipp .vp-sum-car{font-size:20px!important}
html[data-vip] #ca-vipp .vp-num{font-weight:800!important;color:var(--vp-red)!important;-webkit-text-fill-color:var(--vp-red)!important}
/* címkék: normál írás */
html[data-vip] #ca-vipp :is(.vp-rows dt,.vp-prrow span,.vp-sum dt,.vp-fl,.vp-prog li,.vp-direct-t,.vp-fmeta,.vp-av,.vp-tile em,.vp-seg span,.vp-occp span,.vp-f button,.vp-sum-price span,.vp-nav a,.vp-foot){text-transform:none!important;letter-spacing:0!important}
html[data-vip] #ca-vipp :is(.vp-rows dt,.vp-sum dt){color:var(--vp-mut)!important;font-size:14px!important;font-weight:500!important}
html[data-vip] #ca-vipp :is(.vp-rows dd,.vp-sum dd){color:var(--vp-ink)!important;font-weight:700!important}
html[data-vip] #ca-vipp .vp-prrow span{font-size:14px!important;color:var(--vp-mut)!important;font-weight:500!important}
html[data-vip] #ca-vipp .vp-prrow b{font-size:28px!important;font-weight:800!important;letter-spacing:-.02em!important}
html[data-vip] #ca-vipp .vp-fl{font-size:13px!important;font-weight:700!important;color:var(--vp-ink)!important}
html[data-vip] #ca-vipp .vp-sum-price span{font-size:13px!important;font-weight:700!important;color:var(--vp-mut)!important}
html[data-vip] #ca-vipp .vp-sum-price b{font-weight:800!important;font-size:32px!important}
html[data-vip] #ca-vipp .vp-av{font-size:12px!important;font-weight:700!important;border-radius:999px!important;left:14px;top:14px}
html[data-vip] #ca-vipp .vp-tile em{font-size:13.5px!important;font-weight:700!important;color:var(--vp-red)!important}
/* gombok: főoldali pirula */
html[data-vip] #ca-vipp .vp-btn{border-radius:999px!important;height:54px;padding:0 28px;font-size:15.5px!important;font-weight:800!important;letter-spacing:0!important;text-transform:none!important}
html[data-vip] #ca-vipp .vp-gold{background:var(--vp-red)!important;border-color:var(--vp-red)!important;color:#fff!important;box-shadow:0 10px 24px -10px rgba(226,0,26,.55)!important}
html[data-vip] #ca-vipp .vp-ghost{background:#fff!important;border-color:#fff!important;color:#141519!important}
html[data-vip] #ca-vipp .vp-hero .vp-gold{background:var(--vp-red)!important;border-color:var(--vp-red)!important;color:#fff!important}
html[data-vip] #ca-vipp .vp-hero .vp-ghost{background:#fff!important;color:#141519!important;border-color:#fff!important}
@media(max-width:700px){html[data-vip] #ca-vipp .vp-hero .vp-ghost{border:1px solid var(--vp-line)!important}}
/* kártyák, mezők: lekerekítés a főoldal szerint */
html[data-vip] #ca-vipp :is(.vp-book-main,.vp-sum-card,.vp-trust,.vp-tile){border-radius:24px!important;background:var(--vp-card)!important;border:1px solid var(--vp-line)!important;overflow:hidden}
html[data-vip] #ca-vipp :is(.vp-direct a,.vp-pc,.vp-occp span,.vp-fl :is(input,select,textarea)){border-radius:14px!important}
html[data-vip] #ca-vipp .vp-pc-img{border-radius:10px!important}
html[data-vip] #ca-vipp .vp-seg{border-radius:14px!important;padding:4px!important;gap:4px!important;background:var(--vp-soft)!important;border:0!important}
html[data-vip] #ca-vipp .vp-seg label+label span{border-left:0!important}
html[data-vip] #ca-vipp .vp-seg span{border-radius:10px!important;font-size:14px!important;font-weight:700!important}
html[data-vip] #ca-vipp .vp-seg input:checked+span{background:var(--vp-card)!important;color:var(--vp-ink)!important;box-shadow:0 0 0 1.5px var(--vp-red)!important}
html[data-vip] #ca-vipp .vp-occp span{font-size:14px!important;font-weight:700!important}
html[data-vip] #ca-vipp .vp-occp svg{color:var(--vp-red)!important}
html[data-vip] #ca-vipp .vp-occp input:checked+span,html[data-vip] #ca-vipp .vp-pc:has(input:checked){border-color:var(--vp-red)!important;box-shadow:inset 0 0 0 1.5px var(--vp-red)!important}
html[data-vip] #ca-vipp .vp-pc:has(input:checked):after{background-color:var(--vp-red)!important;border-radius:50%!important;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23fff' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 6 9 17l-5-5'/%3E%3C/svg%3E")!important}
html[data-vip] #ca-vipp .vp-fl :is(input,select,textarea):focus{border-color:var(--vp-red)!important;box-shadow:0 0 0 3px rgba(226,0,26,.15)!important}
html[data-vip] #ca-vipp .vp-ck input{accent-color:var(--vp-red)}html[data-vip] #ca-vipp .vp-ck a{color:var(--vp-red)}
html[data-vip] #ca-vipp .vp-prog li.on,html[data-vip] #ca-vipp .vp-prog li.done{border-top-color:var(--vp-red)!important}
html[data-vip] #ca-vipp .vp-prog i{border-radius:50%!important}
html[data-vip] #ca-vipp .vp-prog li.on i{background:var(--vp-red)!important;color:#fff!important;border-color:var(--vp-red)!important}
html[data-vip] #ca-vipp .vp-prog li{font-size:13px!important;font-weight:700!important}
html[data-vip] #ca-vipp .vp-sum-price{border:0!important;background:var(--vp-soft)!important;border-radius:16px!important;padding:16px!important}
html[data-vip] #ca-vipp .vp-sum-inc svg,html[data-vip] #ca-vipp .vp-trust>div{color:var(--vp-red)!important}
html[data-vip] #ca-vipp .vp-direct a{color:var(--vp-red)!important}
html[data-vip] #ca-vipp .vp-ok-ic{border-radius:50%!important;background:var(--vp-red)!important;color:#fff!important}
html[data-vip] #ca-vipp .vp-tl li:before{border-radius:50%;border-color:var(--vp-red)}html[data-vip] #ca-vipp .vp-tl li.done:before{background:var(--vp-red)}
/* előnyök, alkalmak, lépések */
html[data-vip] #ca-vipp .vp-perk .vp-ic,html[data-vip] #ca-vipp .vp-oi{color:var(--vp-red)!important}
html[data-vip] #ca-vipp .vp-tile:hover{border-color:var(--vp-red)!important}
html[data-vip] #ca-vipp .vp-tile em{display:none!important}
html[data-vip] #ca-vipp .vp-occinfo{grid-template-columns:repeat(6,1fr)!important;gap:12px!important}
html[data-vip] #ca-vipp .vp-occinfo .vp-tile{padding:24px 18px!important;cursor:default;text-align:center;align-items:center;transform:none!important}
html[data-vip] #ca-vipp .vp-occinfo .vp-tile:hover{border-color:var(--vp-line)!important;box-shadow:none!important}
html[data-vip] #ca-vipp .vp-occinfo .vp-oi{justify-content:center!important;margin-bottom:12px!important}
html[data-vip] #ca-vipp .vp-occinfo .vp-tile b{font-size:16px!important}
html[data-vip] #ca-vipp .vp-occinfo .vp-tile i{font-size:13px!important;line-height:1.4}

html[data-vip] #ca-vipp .vp-marq{position:relative;overflow:hidden;margin:34px calc(50% - 50vw) 0;width:100vw;padding:26px 0;border-top:1px solid var(--vp-line);border-bottom:1px solid var(--vp-line);-webkit-mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)}
html[data-vip] #ca-vipp .vp-marq-in{display:flex;width:max-content;animation:vpMarq 38s linear infinite}
html[data-vip] #ca-vipp .vp-marq:hover .vp-marq-in{animation-play-state:paused}
html[data-vip] #ca-vipp .vp-marq-row{display:flex;align-items:center;flex:none}
html[data-vip] #ca-vipp .vp-marq-row span{font-size:clamp(30px,4.2vw,64px);font-weight:300!important;letter-spacing:-.02em!important;color:var(--vp-ink);white-space:nowrap;padding:0 34px;line-height:1.1}
html[data-vip] #ca-vipp .vp-marq-row span:nth-of-type(even){font-style:italic;color:var(--vp-mut)}
html[data-vip] #ca-vipp .vp-marq-row i{flex:none;width:10px;height:10px;border-radius:50%;background:var(--vp-red)}
@keyframes vpMarq{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@media(prefers-reduced-motion:reduce){html[data-vip] #ca-vipp .vp-marq-in{animation:none}html[data-vip] #ca-vipp .vp-marq{-webkit-mask-image:none;mask-image:none}html[data-vip] #ca-vipp .vp-marq-row:last-child{display:none}html[data-vip] #ca-vipp .vp-marq-in,html[data-vip] #ca-vipp .vp-marq-row{flex-wrap:wrap;justify-content:center;width:100%}}
@media(max-width:600px){html[data-vip] #ca-vipp .vp-marq{padding:18px 0;margin-top:24px}html[data-vip] #ca-vipp .vp-marq-row span{padding:0 20px}html[data-vip] #ca-vipp .vp-marq-row i{width:7px;height:7px}html[data-vip] #ca-vipp .vp-marq-in{animation-duration:28s}}

/* úszó sáv a többi szakasz stílusához igazítva: tartalomszélességű fehér kártya, főoldali félkövér betű, normál méret */
html[data-vip] #ca-vipp .vp-marq{width:auto!important;margin:30px 0 0!important;padding:22px 0!important;border:1px solid var(--vp-line)!important;border-radius:24px!important;background:var(--vp-card)!important}
html[data-vip] #ca-vipp .vp-marq-row span{font-size:clamp(20px,2vw,28px)!important;font-weight:800!important;letter-spacing:-.02em!important;font-style:normal!important;color:var(--vp-ink)!important;padding:0 26px!important}
html[data-vip] #ca-vipp .vp-marq-row i{width:7px!important;height:7px!important}
@media(max-width:600px){html[data-vip] #ca-vipp .vp-marq{padding:16px 0!important;border-radius:20px!important}html[data-vip] #ca-vipp .vp-marq-row span{font-size:18px!important;padding:0 16px!important}}
html[data-vip] #ca-vipp .vp-occnote{text-align:center;max-width:none!important;margin:26px auto 0!important;font-size:15px;color:var(--vp-mut)}
html[data-vip] #ca-vipp .vp-occcta{display:flex;align-items:center;justify-content:center;gap:20px;flex-wrap:wrap;margin-top:30px;font-size:16px;font-weight:600;color:var(--vp-ink)}
html[data-vip] #ca-vipp .vp-occcta .vp-btn{display:inline-flex;align-items:center;gap:8px;width:auto!important}
@media(max-width:1000px){html[data-vip] #ca-vipp .vp-occinfo{grid-template-columns:repeat(3,1fr)!important}}
@media(max-width:600px){html[data-vip] #ca-vipp .vp-occinfo{grid-template-columns:1fr 1fr!important;gap:10px!important}html[data-vip] #ca-vipp .vp-occinfo .vp-tile{padding:18px 12px!important}
html[data-vip] #ca-vipp .vp-marq{position:relative;overflow:hidden;margin:34px calc(50% - 50vw) 0;width:100vw;padding:26px 0;border-top:1px solid var(--vp-line);border-bottom:1px solid var(--vp-line);-webkit-mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)}
html[data-vip] #ca-vipp .vp-marq-in{display:flex;width:max-content;animation:vpMarq 38s linear infinite}
html[data-vip] #ca-vipp .vp-marq:hover .vp-marq-in{animation-play-state:paused}
html[data-vip] #ca-vipp .vp-marq-row{display:flex;align-items:center;flex:none}
html[data-vip] #ca-vipp .vp-marq-row span{font-size:clamp(30px,4.2vw,64px);font-weight:300!important;letter-spacing:-.02em!important;color:var(--vp-ink);white-space:nowrap;padding:0 34px;line-height:1.1}
html[data-vip] #ca-vipp .vp-marq-row span:nth-of-type(even){font-style:italic;color:var(--vp-mut)}
html[data-vip] #ca-vipp .vp-marq-row i{flex:none;width:10px;height:10px;border-radius:50%;background:var(--vp-red)}
@keyframes vpMarq{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@media(prefers-reduced-motion:reduce){html[data-vip] #ca-vipp .vp-marq-in{animation:none}html[data-vip] #ca-vipp .vp-marq{-webkit-mask-image:none;mask-image:none}html[data-vip] #ca-vipp .vp-marq-row:last-child{display:none}html[data-vip] #ca-vipp .vp-marq-in,html[data-vip] #ca-vipp .vp-marq-row{flex-wrap:wrap;justify-content:center;width:100%}}
@media(max-width:600px){html[data-vip] #ca-vipp .vp-marq{padding:18px 0;margin-top:24px}html[data-vip] #ca-vipp .vp-marq-row span{padding:0 20px}html[data-vip] #ca-vipp .vp-marq-row i{width:7px;height:7px}html[data-vip] #ca-vipp .vp-marq-in{animation-duration:28s}}
html[data-vip] #ca-vipp .vp-occnote{text-align:center;max-width:none!important;margin:26px auto 0!important;font-size:15px;color:var(--vp-mut)}
html[data-vip] #ca-vipp .vp-occcta{flex-direction:column;gap:12px;text-align:center;font-size:15px}html[data-vip] #ca-vipp .vp-occcta .vp-btn{width:100%!important;justify-content:center}}

html[data-vip] #ca-vipp .vp-tile{position:relative}
html[data-vip] #ca-vipp .vp-tarr{position:absolute;top:26px;right:26px;width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:1px solid var(--vp-line);color:var(--vp-mut);transition:color .2s,border-color .2s,background-color .2s,transform .2s}
html[data-vip] #ca-vipp .vp-tile:hover .vp-tarr,html[data-vip] #ca-vipp .vp-tile:focus-visible .vp-tarr{color:#fff;background:var(--vp-red);border-color:var(--vp-red);transform:translateX(3px)}
html[data-vip] #ca-vipp .vp-tilehint{text-align:center;max-width:none!important;margin:28px auto 0!important;font-size:15px;color:var(--vp-mut)}
html[data-vip] #ca-vipp .vp-tilehint a{color:var(--vp-red);font-weight:700;text-decoration:none;margin-left:6px;white-space:nowrap}
@media(max-width:640px){html[data-vip] #ca-vipp .vp-tarr{top:14px;right:14px;width:30px;height:30px}html[data-vip] #ca-vipp .vp-tilehint{font-size:14px;margin-top:20px!important}}

html[data-vip] #ca-vipp .vp-steps li{border-top:2px solid var(--vp-red)!important}
html[data-vip] #ca-vipp .vp-howmore{display:flex;gap:26px;flex-wrap:wrap;justify-content:center;max-width:none!important;margin:30px auto 0!important}html[data-vip] #ca-vipp .vp-howmore a{color:var(--vp-red);font-weight:700;text-decoration:none;font-size:15px}
/* szűrők */
html[data-vip] #ca-vipp .vp-f button{font-size:14px!important;font-weight:700!important;border-radius:999px!important;height:40px;padding:0 16px}
html[data-vip] #ca-vipp .vp-f[data-k=cat] button[aria-pressed=true]{background:var(--vp-ink)!important;color:var(--vp-bg)!important;box-shadow:none!important}
html[data-vip] #ca-vipp .vp-fb button[aria-pressed=true]{box-shadow:inset 0 0 0 1.5px var(--vp-red)!important;background:var(--vp-card)!important}
html[data-vip] #ca-vipp .vp-fmeta{font-size:13.5px!important;font-weight:700!important}
html[data-vip] #ca-vipp :is(.vp-reset,.vp-reset2,.vp-reset3){color:var(--vp-red)!important}
/* autókártyák: fehér kártya a főoldal szerint, elrendezés marad */
html[data-vip] #ca-vipp .vp-car{background:var(--vp-card)!important;border:1px solid var(--vp-line)!important;border-radius:24px!important;overflow:hidden!important;padding:0 0 22px}
html[data-vip] #ca-vipp .vp-car>h3{padding:20px 22px 0;margin:0 0 14px!important}
html[data-vip] #ca-vipp .vp-car>.vp-cb{padding:0 22px!important}
html[data-vip] #ca-vipp .vp-rows{border-bottom:1px solid var(--vp-line)!important}
html[data-vip] #ca-vipp .vp-zoom,html[data-vip] #ca-vipp .vp-arr{border-radius:50%!important}
html[data-vip] #ca-vipp .vp-zoom{right:12px;top:12px}
html[data-vip] #ca-vipp .vp-arr-p{left:12px}html[data-vip] #ca-vipp .vp-arr-n{right:12px}
/* lebegő sáv */
html[data-vip] #ca-vipp .vp-bar{border-radius:999px!important;padding:6px!important;gap:6px!important;background:var(--vp-card)!important;border:1px solid var(--vp-line)}
html[data-vip] #ca-vipp .vp-bar-ic{border-radius:50%!important;border:1px solid var(--vp-line)!important;width:48px;height:48px}
html[data-vip] #ca-vipp .vp-bar .vp-btn{height:48px}
/* fő menü a VIP oldalon: a fejléckép a menü alá fut, mint a főoldalon */
html[data-vip] #ca-vipp .vp-hero{padding-top:140px}
@media(max-width:700px){html[data-vip] #ca-vipp .vp-hero .vp-ey{color:var(--vp-red)!important}html[data-vip] #ca-vipp .vp-hero{padding-top:0}html[data-vip] #ca-vipp .vp-hero-bg{margin-top:84px}}
</style>`;


// ---------------------------------------------------------------- VIP aloldalak: Hogyan működik, Gyakori kérdések
const VSUB_HEAD = (ey, h1, p) => `<section class="vp-sec vp-subhead"><div class="vp-wrap"><a class="vp-crumb" href="/vip/">← VIP luxusautó-bérlés</a><div class="vp-ey">${ey}</div><h1>${h1}</h1><p>${p}</p></div></section>`;
const VSUB_CTA = `<section class="vp-sec"><div class="vp-wrap"><div class="vp-subcta"><div><h2>Kérj személyre szabott ajánlatot</h2><p>Díjtalan, és nem kötelez semmire. Az autót, a dátumot és az átvételt személyesen egyeztetjük.</p></div><div class="vp-btns"><a class="vp-btn vp-gold" href="/vip/#foglalas">Ajánlatot kérek</a><a class="vp-btn vp-ghost" href="/vip/#flotta">VIP flotta</a></div></div><div class="vp-subdirect"><a href="tel:${TEL}">${svg(IC.phone, 18)} ${TELTXT}</a><a href="${WA}" target="_blank" rel="noopener">${WAI} WhatsApp</a><a href="mailto:${MAIL}?subject=VIP%20luxusaut%C3%B3-b%C3%A9rl%C3%A9s">${svg(IC.mail, 18)} E-mail</a></div></div></section>`;
const HOW_STEPS = [
  ['Válassz autót és időpontot', 'Nézd át a VIP flottát, vagy indulj ki az alkalomból: esküvő, hétvége, születésnap, céges rendezvény, forgatás vagy üzleti út. Ha még nem döntöttél, ez sem gond – segítünk választani.', [['VIP flotta', '/vip/#flotta'], ['Alkalmak', '/vip/#alkalmak']]],
  ['Küldd el az ajánlatkérést', 'A foglalási űrlapon három rövid lépésben megadod az autót, a dátumokat, az átvétel idejét és helyét, az alkalmat és az elérhetőségedet. Az összesítő közben becsült díjat is mutat. Az ajánlatkérés díjtalan, és nem kötelez semmire.', [['Foglalás', '/vip/#foglalas']]],
  ['Személyesen egyeztetünk', 'A kapcsolattartód azon a módon keres, amit megadtál – telefonon, WhatsAppon vagy e-mailben, a kért napszakban. Átbeszéljük a részleteket: az autót, az időpontot, az átvételt és a különleges kéréseidet.', []],
  ['Írásos ajánlatot kapsz', 'Az ajánlatban minden szerepel: a kiválasztott autó, a bérlés időszaka, az átvétel helye és ideje, a végleges ár és a feltételek. Az oldalon látható árak tájékoztató jellegűek, a végleges árat az ajánlat tartalmazza.', []],
  ['Átveszed az autót', 'A megbeszélt időpontban átveszed az autót a telephelyünkön vagy az egyeztetett helyszínen. Napi 200 km minden bérlésben benne van – indulhat a nap.', []],
];
const HOW_INC = [['Napi 200 km', 'Minden VIP bérlésben benne van.'], ['Áfás árak', 'Az oldalon szereplő díjak áfával értendők.'], ['Egy kapcsolattartó', 'Az ajánlatkéréstől az átvételig ugyanaz a személy.'], ['Rugalmas időtartam', 'Egy nap, egy hétvége vagy egy hét.']];
const VIP_HOW = `<main id="ca-vipp" class="vp-sub" data-dm-skip="1">
${VSUB_HEAD('Hogyan működik', 'A VIP bérlés menete', 'Az első kattintástól az átvételig – öt lépésben, személyes kapcsolattartóval.')}
<section class="vp-sec vp-sub-steps"><div class="vp-wrap"><ol class="vp-timeline">${HOW_STEPS.map(([t, d, l], i) => `<li><span class="vp-tn">${String(i + 1).padStart(2, '0')}</span><div><h3>${t}</h3><p>${d}</p>${l.length ? `<div class="vp-tlinks">${l.map(([a, h]) => `<a href="${h}">${a} ${ARR}</a>`).join('')}</div>` : ''}</div></li>`).join('')}</ol></div></section>
<section class="vp-sec"><div class="vp-wrap"><div class="vp-ey">Minden bérlésben</div><h2>Amire számíthatsz</h2><div class="vp-incs">${HOW_INC.map(([t, d]) => `<div class="vp-inc"><span class="vp-inc-ic">${CHK}</span><b>${t}</b><span>${d}</span></div>`).join('')}</div></div></section>
${VSUB_CTA}
</main>`;
const VIP_FAQ_LD = '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }) + '</script>';
const VIP_FAQP = `<main id="ca-vipp" class="vp-sub" data-dm-skip="1">
${VSUB_HEAD('Gyakori kérdések', 'Kérdések a VIP bérlésről', 'A legfontosabb tudnivalók röviden. Ha nem találod a választ, kérdezz minket nyugodtan.')}
<section class="vp-sec vp-sub-faq"><div class="vp-wrap"><div class="vp-faq">${FAQ.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section>
${VSUB_CTA}
</main>${VIP_FAQ_LD}`;
const VIP_SUB_CSS = `<style id="ca-dark-hu-vip-sub">
html[data-vip] #ca-vipp.vp-sub .vp-subhead{padding:140px 0 10px}
html[data-vip] #ca-vipp.vp-sub .vp-subhead .vp-ey{display:block}html[data-vip] #ca-vipp .vp-crumb{display:inline-block;margin-bottom:22px;color:var(--vp-mut);text-decoration:none;font-weight:600;font-size:14px}
html[data-vip] #ca-vipp .vp-crumb:hover{color:var(--vp-red)}
html[data-vip] #ca-vipp.vp-sub h1{font-size:clamp(36px,4.6vw,60px)!important;font-weight:800!important;letter-spacing:-.03em!important;text-transform:none!important;margin:0 0 14px;color:var(--vp-ink)}
html[data-vip] #ca-vipp.vp-sub .vp-subhead p{max-width:620px}
html[data-vip] #ca-vipp .vp-timeline{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:14px;max-width:880px}
html[data-vip] #ca-vipp .vp-timeline li{display:grid;grid-template-columns:72px 1fr;gap:18px;padding:26px 28px;border-radius:24px;background:var(--vp-card);border:1px solid var(--vp-line)}
html[data-vip] #ca-vipp .vp-tn{font-size:34px;font-weight:800;letter-spacing:-.03em;color:var(--vp-red);line-height:1}
html[data-vip] #ca-vipp .vp-timeline h3{margin:0 0 8px;font-size:21px;font-weight:800;letter-spacing:-.02em;color:var(--vp-ink)}
html[data-vip] #ca-vipp .vp-timeline p{margin:0;max-width:none;font-size:15.5px}
html[data-vip] #ca-vipp .vp-tlinks{display:flex;gap:16px;flex-wrap:wrap;margin-top:14px}
html[data-vip] #ca-vipp .vp-tlinks a{display:inline-flex;align-items:center;gap:6px;color:var(--vp-red);font-weight:700;text-decoration:none;font-size:14.5px}
html[data-vip] #ca-vipp .vp-incs{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:26px}
html[data-vip] #ca-vipp .vp-inc{display:flex;flex-direction:column;gap:6px;padding:24px 22px;border-radius:24px;background:var(--vp-card);border:1px solid var(--vp-line);color:var(--vp-mut);font-size:14.5px;line-height:1.5}
html[data-vip] #ca-vipp .vp-inc b{color:var(--vp-ink);font-size:17px}
html[data-vip] #ca-vipp .vp-inc-ic{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(226,0,26,.1);color:var(--vp-red);margin-bottom:8px}
html[data-vip] #ca-vipp .vp-faq{display:flex;flex-direction:column;gap:10px;max-width:880px}
html[data-vip] #ca-vipp .vp-faq details{border-radius:20px;background:var(--vp-card);border:1px solid var(--vp-line);overflow:hidden}
html[data-vip] #ca-vipp .vp-faq summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:18px;padding:22px 24px;font-size:17px;font-weight:800;letter-spacing:-.01em;color:var(--vp-ink)}
html[data-vip] #ca-vipp .vp-faq summary::-webkit-details-marker{display:none}
html[data-vip] #ca-vipp .vp-fx{flex:none;width:30px;height:30px;border-radius:50%;background:var(--vp-soft);position:relative;transition:transform .2s}
html[data-vip] #ca-vipp .vp-fx:before,html[data-vip] #ca-vipp .vp-fx:after{content:"";position:absolute;left:50%;top:50%;width:12px;height:2px;margin:-1px 0 0 -6px;background:var(--vp-ink);border-radius:2px}
html[data-vip] #ca-vipp .vp-fx:after{transform:rotate(90deg);transition:opacity .2s}
html[data-vip] #ca-vipp .vp-faq details[open] .vp-fx{background:var(--vp-red)}
html[data-vip] #ca-vipp .vp-faq details[open] .vp-fx:before{background:#fff}html[data-vip] #ca-vipp .vp-faq details[open] .vp-fx:after{opacity:0}
html[data-vip] #ca-vipp .vp-faq details p{margin:0;padding:0 24px 22px;max-width:none;font-size:15.5px}
html[data-vip] #ca-vipp .vp-subcta{display:flex;justify-content:space-between;align-items:center;gap:30px;padding:36px;border-radius:28px;background:var(--vp-card);border:1px solid var(--vp-line)}
html[data-vip] #ca-vipp .vp-subcta h2{font-size:clamp(24px,2.6vw,34px)!important;margin:0 0 8px}
html[data-vip] #ca-vipp .vp-subcta p{margin:0}
html[data-vip] #ca-vipp .vp-subdirect{display:flex;gap:22px;flex-wrap:wrap;margin-top:18px;padding-left:6px}
html[data-vip] #ca-vipp .vp-subdirect a{display:inline-flex;align-items:center;gap:8px;color:var(--vp-ink);text-decoration:none;font-weight:700;font-size:14.5px}
html[data-vip] #ca-vipp .vp-subdirect svg{color:var(--vp-red)}
@media(max-width:900px){html[data-vip] #ca-vipp .vp-incs{grid-template-columns:1fr 1fr}html[data-vip] #ca-vipp .vp-subcta{flex-direction:column;align-items:flex-start}}
@media(max-width:600px){html[data-vip] #ca-vipp.vp-sub .vp-subhead{padding:120px 0 10px}html[data-vip] #ca-vipp .vp-timeline li{grid-template-columns:1fr;gap:8px;padding:22px 20px}html[data-vip] #ca-vipp .vp-incs{grid-template-columns:1fr}html[data-vip] #ca-vipp .vp-subcta{padding:24px}html[data-vip] #ca-vipp .vp-faq summary{padding:18px 18px;font-size:15.5px}html[data-vip] #ca-vipp .vp-faq details p{padding:0 18px 18px}}

/* rövid GYIK a VIP oldalon, a foglalás után (a teljes lista és a FAQPage jelölés a /vip/gyakori-kerdesek/ oldalon) */
html[data-vip] #ca-vipp .vp-mfaq .vp-wrap>:is(.vp-ey,h2){text-align:center;display:block}
html[data-vip] #ca-vipp .vp-mfaq{padding-bottom:110px!important;position:relative;z-index:1}
html[data-vip] #ca-vipp .vp-mfaq .vp-faq{margin:30px auto 0}
html[data-vip] #ca-vipp .vp-faqmore{text-align:center;max-width:none!important;margin:24px auto 0!important}
html[data-vip] #ca-vipp .vp-faqmore a{color:var(--vp-red);font-weight:700;text-decoration:none;font-size:15px}

/* GYIK a foglalási űrlap alatt, a bal oszlopban (a jobb oldali összesítő mellett), hogy ne maradjon üres hely */
html[data-vip] #ca-vipp .vp-book{grid-template-areas:"main sum" "faq sum";row-gap:56px}
html[data-vip] #ca-vipp .vp-book>.vp-book-main{grid-area:main}
html[data-vip] #ca-vipp .vp-book>.vp-sum{grid-area:sum;align-self:start}
html[data-vip] #ca-vipp .vp-bookfaq{grid-area:faq;padding:0!important;min-width:0}
html[data-vip] #ca-vipp .vp-bookfaq>:is(.vp-ey,h2){text-align:left!important}
html[data-vip] #ca-vipp .vp-bookfaq h2{font-size:clamp(28px,2.8vw,40px)!important}
html[data-vip] #ca-vipp .vp-bookfaq .vp-faq{margin:22px 0 0!important;max-width:none}
html[data-vip] #ca-vipp .vp-bookfaq .vp-faqmore{text-align:left;margin:20px 0 0!important}
html[data-vip] #ca-vipp .vp-booksec{padding-bottom:110px!important}
@media(max-width:1000px){html[data-vip] #ca-vipp .vp-book{grid-template-areas:"main" "sum" "faq";row-gap:28px}html[data-vip] #ca-vipp .vp-bookfaq{margin-top:28px}}

/* űrlap és összesítő egymás mellett, azonos felső és alsó vonallal; a kérdések teljes szélességben alattuk */
html[data-vip] #ca-vipp .vp-book{grid-template-areas:"main sum" "faq faq"!important;align-items:stretch!important}
html[data-vip] #ca-vipp .vp-book>.vp-sum{position:static!important;align-self:stretch!important;display:flex!important;flex-direction:column;gap:12px}
html[data-vip] #ca-vipp .vp-book>.vp-sum>.vp-sum-card{flex:1}
html[data-vip] #ca-vipp .vp-sum-img{aspect-ratio:16/9!important}
html[data-vip] #ca-vipp .vp-book>.vp-book-main{display:flex;flex-direction:column}
html[data-vip] #ca-vipp #vp-form{flex:1;display:flex!important;flex-direction:column}
html[data-vip] #ca-vipp #vp-form .vp-nav2{margin-top:auto!important}
html[data-vip] #ca-vipp #vp-form .vp-step:not([hidden])+.vp-err,html[data-vip] #ca-vipp #vp-form .vp-step:not([hidden]){margin-bottom:22px}
html[data-vip] #ca-vipp .vp-bookfaq{max-width:880px;width:100%;margin:0 auto}
html[data-vip] #ca-vipp .vp-bookfaq>:is(.vp-ey,h2),html[data-vip] #ca-vipp .vp-bookfaq .vp-faqmore{text-align:center!important}
@media(max-width:1000px){html[data-vip] #ca-vipp .vp-book{grid-template-areas:"main" "sum" "faq"!important}}

html[data-vip] #ca-vipp .vp-book .vp-pick{max-height:none!important;overflow:visible!important}
html[data-vip] #ca-vipp .vp-sum-img{aspect-ratio:2/1!important}
html[data-vip] #ca-vipp .vp-bookfaq>.vp-ey{display:block!important;width:100%;text-align:center!important}
</style>`;


// VIP flotta bemutató: kártyák helyett autónként egy nagy sor (balra fotó, jobbra adatok); fejléckép alacsonyabb
const VIP_SHOW = `<style id="ca-dark-hu-vip-show">
html[data-vip] #ca-vipp .vp-hero{min-height:max(min(72vh,760px),540px)!important;margin-top:calc(0px - var(--navh,80px))!important}
@media(max-width:700px){html[data-vip] #ca-vipp .vp-hero-bg{margin-top:0!important}}
html[data-vip] #ca-vipp #flotta{padding-top:56px}
html[data-vip] #ca-vipp .vp-cars{display:flex!important;flex-direction:column;gap:28px!important;margin-top:34px}
html[data-vip] #ca-vipp .vp-car{display:grid!important;grid-template-columns:minmax(0,1.55fr) minmax(340px,1fr);align-items:stretch;padding:0!important;border-radius:28px!important;min-height:min(74vh,640px)}
html[data-vip] #ca-vipp .vp-car>.vp-media{position:relative;min-height:100%;background:#0B0B0E}
html[data-vip] #ca-vipp .vp-car .vp-gal{position:absolute;inset:0;aspect-ratio:auto!important;height:100%}
html[data-vip] #ca-vipp .vp-car .vp-gal img{height:100%;object-fit:cover}
html[data-vip] #ca-vipp .vp-car .vp-nophoto{height:100%}
html[data-vip] #ca-vipp .vp-car .vp-dots{position:absolute;left:0;right:0;bottom:18px;margin:0!important}
html[data-vip] #ca-vipp .vp-car .vp-av{display:none}
html[data-vip] #ca-vipp .vp-car>.vp-cb{padding:34px 36px!important;display:flex!important;flex-direction:column;justify-content:center}
html[data-vip] #ca-vipp .vp-cbtop{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:10px;font-size:13px;font-weight:700}
html[data-vip] #ca-vipp .vp-cbbrand{color:var(--vp-red);text-transform:uppercase;letter-spacing:.12em;font-size:12px}
html[data-vip] #ca-vipp .vp-cbav{display:inline-flex;align-items:center;gap:7px;color:var(--vp-mut);font-size:13px;font-weight:600}
html[data-vip] #ca-vipp .vp-cbav i{width:8px;height:8px;border-radius:50%;background:#22C55E}
html[data-vip] #ca-vipp .vp-cbav.later i{background:#F59E0B}
html[data-vip] #ca-vipp .vp-car>.vp-cb>h3{font-size:clamp(28px,2.6vw,40px)!important;line-height:1.05;margin:0 0 18px!important;padding:0!important;min-height:0!important;display:block!important}
html[data-vip] #ca-vipp .vp-car .vp-prrow{padding:16px 0 2px!important;border-top:1px solid var(--vp-line)}
html[data-vip] #ca-vipp .vp-car .vp-prrow b{font-size:34px!important}
html[data-vip] #ca-vipp .vp-car .vp-rows{flex:0 0 auto!important;margin-bottom:24px}
html[data-vip] #ca-vipp .vp-cbbtns{display:flex;gap:10px;flex-wrap:wrap}
html[data-vip] #ca-vipp .vp-cbbtns .vp-btn{flex:1;justify-content:center;margin:0!important;width:auto!important;cursor:pointer}
html[data-vip] #ca-vipp .vp-cbbtns .vp-ghost{background:transparent!important;border:1.5px solid var(--vp-line)!important;color:var(--vp-ink)!important}
html[data-vip] #ca-vipp .vp-cbbtns .vp-ghost:hover{border-color:var(--vp-ink)!important}
/* görgetésre: a fotó felúszik és ráközelít, az adatok utána jönnek */
html.vp-anim[data-vip] #ca-vipp .vp-car[data-rv]{opacity:1!important;transform:none!important}
html.vp-anim[data-vip] #ca-vipp .vp-car[data-rv]>.vp-media{opacity:0;transition:opacity .9s cubic-bezier(.2,.7,.2,1)}
html.vp-anim[data-vip] #ca-vipp .vp-car[data-rv]>.vp-cb{opacity:0;transform:translateX(30px);transition:opacity .8s cubic-bezier(.2,.7,.2,1) .2s,transform .9s cubic-bezier(.2,.7,.2,1) .2s}
html.vp-anim[data-vip] #ca-vipp .vp-car[data-rv].vp-in>.vp-media,html.vp-anim[data-vip] #ca-vipp .vp-car[data-rv].vp-in>.vp-cb{opacity:1;transform:none}
@media(max-width:1000px){html[data-vip] #ca-vipp .vp-car{grid-template-columns:1fr;min-height:0}html[data-vip] #ca-vipp .vp-car>.vp-media{aspect-ratio:3/2;min-height:0}html[data-vip] #ca-vipp .vp-car>.vp-cb{padding:24px 22px 26px!important}html[data-vip] #ca-vipp .vp-car .vp-av{display:inline-flex}}
html[data-vip] #ca-vipp .vp-car .vp-prsub{flex-wrap:wrap;text-align:right}html[data-vip] #ca-vipp .vp-car{min-width:0;max-width:100%}
@media(max-width:600px){html[data-vip] #ca-vipp .vp-car>.vp-cb>h3{font-size:26px!important}html[data-vip] #ca-vipp .vp-cbbtns{flex-direction:column}html[data-vip] #ca-vipp .vp-cbbtns .vp-btn{width:100%!important;flex:none}html[data-vip] #ca-vipp .vp-car .vp-prrow b{font-size:28px!important}html[data-vip] #ca-vipp .vp-cbtop .vp-cbav{display:none}html.vp-anim[data-vip] #ca-vipp .vp-car[data-rv]>.vp-cb{transform:translateY(20px)}}
</style>`;

// VIP megjelenések. A /vip/ oldal ALAPÉRTELMEZETT megjelenése a 2. változat (vp-o2); a fejlesztés erre épül.
//  • Összevetéshez: /vip/?look=off = a korábbi (piros) megjelenés, /vip/?look=1 vagy ?look=reserve = 1. változat („Reserve”),
//    /vip/?look=2 = vissza az alapértelmezettre – a böngészőlap megjegyzi, amíg nyitva van.
//  • A stílusok FORRÁSA a caradvance-astro/vip-look/ mappában van (vip-o2.src.css, vip-reserve.src.css, vip-car.src.css).
//    Az alábbi három <style> blokkot (rsv, o2, car) NE itt szerkeszd: a forrást írd át, majd futtasd:
//    node caradvance-astro/vip-look/build.mjs   (leírás: vip-look/README.md)
//  • Sötét és világos mód: a 2. változat és az autóoldalak mindkettőben élnek (a színek változók: a források :dark / :light blokkja).
//    Ha a látogató nem választott témát, a VIP oldalak sötétek (hu-site.mjs döntő szkript, data-vip); a fejléc kapcsolójával válthat világosra.
//    Az 1. változat (?look=1) csak sötétben készült el: ott a kapcsoló szkript a ?tema=sotet paraméterrel sötétre vált.
//  • A flotta ebben a nézetben lapozható sor (fotó felül, nyilakkal); a kártyára kattintva az autó saját oldala nyílik meg
//    (/vip/flotta/<slug>/) az oldalsó panel helyett. Az autóoldalak mindig ebben a megjelenésben vannak.
//  • Betűk: az 1. változatban ugyanazok, mint az alap /vip/ oldalon (Plus Jakarta Sans); a 2. változat címsorai a design-változat
//    címbetűjével (Cormorant Garamond) jelennek meg – ez a betűtípus csak a 2. változatban töltődik be.
//  • Színek: sötétben fekete alap (#0B0B0D), piros helyett fehér kiemelés (#DDE1E7) és fehér gombok; világosban meleg törtfehér alap (#F6F4EF),
//    fehér kártyák, majdnem fekete címsorok és gombok. A fotók fölötti részek világosban is sötétek. A korábbi nézet (?look=off) piros marad.
//  • Térközök: tömör elrendezés (alacsonyabb nyitókép, a flotta rögtön alatta, 3 kártya egy sorban).
const VIP_RSV_CSS = `<style id="ca-dark-hu-vip-rsv">
html[data-vip][data-vip].vp-rsv{--rsv-r:2px}
/* --vp-hi = a legerősebb kiemelés; --rsv-btn-h = a fő gomb színe rámutatáskor; --vp-ink-rgb = áttetsző vonalakhoz, rgba(var(…),.42) formában */
html[data-vip].ca-dark.vp-rsv{--vp-bg:#0B0B0D;--vp-card:#121316;--vp-soft:#1A1B1F;--vp-line:rgba(232,235,240,.16);--vp-ink:#E8EBF0;--vp-mut:#A3ADBC;--vp-red:#DDE1E7;--vp-btn:#FFFFFF;--vp-btn-t:#0B0B0D;--rsv-head:#E8EBF0;--vp-hi:#FFFFFF;--rsv-btn-h:#DDE1E7;--vp-ink-rgb:232,235,240;--rsv-ic-chev:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23E8EBF0' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m9 6 6 6-6 6'/%3E%3C/svg%3E");--rsv-ic-chev-on:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230B0B0D' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m9 6 6 6-6 6'/%3E%3C/svg%3E");--rsv-ic-check:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230B0B0D' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 6 9 17l-5-5'/%3E%3C/svg%3E")}
html[data-vip]:not(.ca-dark).vp-rsv{--vp-bg:#F6F4EF;--vp-card:#FFFFFF;--vp-soft:#EFECE5;--vp-line:rgba(22,23,27,.16);--vp-ink:#16171B;--vp-mut:#565B66;--vp-red:#16171B;--vp-btn:#16171B;--vp-btn-t:#FFFFFF;--rsv-head:#121317;--vp-hi:#000000;--rsv-btn-h:#000000;--vp-ink-rgb:22,23,27;--rsv-ic-chev:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2316171B' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m9 6 6 6-6 6'/%3E%3C/svg%3E");--rsv-ic-chev-on:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23FFFFFF' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m9 6 6 6-6 6'/%3E%3C/svg%3E");--rsv-ic-check:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23FFFFFF' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 6 9 17l-5-5'/%3E%3C/svg%3E")}
html[data-vip][data-vip].vp-rsv,html[data-vip][data-vip].vp-rsv body{background-color:var(--vp-bg)!important}
/* ---- Általános: szélesség, gombok, címkék, címsorok ---- */
html[data-vip][data-vip].vp-rsv #ca-vipp{font-variant-numeric:lining-nums!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-wrap{max-width:1360px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-btn{border-radius:var(--rsv-r)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-btn .cbx-sh{border-radius:var(--rsv-r)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gold,html[data-vip][data-vip].vp-rsv #ca-vipp .vp-hero .vp-gold{background:var(--vp-btn)!important;border-color:var(--vp-btn)!important;color:var(--vp-btn-t)!important;-webkit-text-fill-color:var(--vp-btn-t)!important;box-shadow:none!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gold:hover,html[data-vip][data-vip].vp-rsv #ca-vipp .vp-hero .vp-gold:hover{background:var(--rsv-btn-h)!important;border-color:var(--rsv-btn-h)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-ghost{background:transparent!important;color:var(--vp-ink)!important;border-color:rgba(var(--vp-ink-rgb),.42)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-ghost:hover{background:rgba(var(--vp-ink-rgb),.08)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-ey{color:var(--vp-mut)!important;text-align:left!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-ey::before{content:""!important;display:inline-block!important;width:28px!important;height:1px!important;margin-right:14px!important;vertical-align:middle!important;background:var(--vp-red)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp h2{margin-left:0!important;margin-right:0!important;color:var(--rsv-head)!important;text-align:left!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-sec .vp-wrap>p{margin-left:0!important;margin-right:0!important;text-align:left!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-sec{padding-top:clamp(30px,2.7vw,38px)!important;padding-bottom:clamp(30px,2.7vw,38px)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-sec.vp-how{padding-top:6px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-sec.vp-booksec{padding-top:clamp(40px,3.8vw,56px)!important;padding-bottom:clamp(52px,5vw,72px)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-sec .vp-ey{margin-bottom:12px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-sec h2{margin-bottom:10px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-book-head{margin-bottom:26px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-steps{margin-top:22px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-howmore{margin-top:22px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-howmore a,html[data-vip][data-vip].vp-rsv #ca-vipp .vp-faqmore a{color:var(--vp-red)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-howmore a:hover,html[data-vip][data-vip].vp-rsv #ca-vipp .vp-faqmore a:hover{color:var(--vp-hi)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-howmore{justify-content:flex-start!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-faqmore{text-align:left!important}
/* ---- Hero ---- */
@media(min-width:701px){
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-hero{display:flex!important;align-items:center!important;min-height:max(min(60vh,600px),480px)!important;padding-top:0!important;padding-bottom:0!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-hero-bg::after{content:""!important;position:absolute!important;inset:0!important;pointer-events:none!important;background:linear-gradient(90deg,rgba(11,11,13,.94) 0%,rgba(11,11,13,.72) 30%,rgba(11,11,13,0) 68%),linear-gradient(0deg,#0B0B0D 0%,rgba(11,11,13,0) 30%)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-hero-in{width:100%!important;padding-top:calc(var(--navh,80px) + 34px)!important;padding-bottom:40px!important}
}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-hero-in{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:20px!important;background:none!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-hero .vp-ey{margin:0!important;padding:0 0 16px!important;border-bottom:1px solid rgba(232,235,240,.42)!important;color:#DDE1E7!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-hero .vp-ey::before{display:none!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-hero h1{margin:0!important;font-size:clamp(42px,5vw,72px)!important;line-height:1.02!important;text-shadow:none!important;color:#FFFFFF!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-hero h1 br{display:inline!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-hero h1 .vp-g{margin-left:0!important;font-family:inherit!important;font-weight:inherit!important;font-size:inherit!important;letter-spacing:inherit!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-hero p{margin:0!important;max-width:500px!important;font-size:17px!important;line-height:1.6!important;color:rgba(232,235,240,.92)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-hero .vp-btns{margin:4px 0 0!important;justify-content:flex-start!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-hero .vp-ghost{background:transparent!important;color:#fff!important;border-color:rgba(232,235,240,.55)!important}
/* ---- VIP flotta: fejléc ---- */
@media(min-width:1001px){
html[data-vip][data-vip].vp-rsv #ca-vipp #flotta .vp-wrap{display:grid!important;grid-template-columns:auto minmax(0,1fr) auto!important;column-gap:44px!important;align-items:center!important}
html[data-vip][data-vip].vp-rsv #ca-vipp #flotta .vp-wrap>*{grid-column:1 / -1!important}
html[data-vip][data-vip].vp-rsv #ca-vipp #flotta .vp-wrap>h2{grid-column:1!important;grid-row:2 / span 2!important;margin-top:0!important;margin-bottom:0!important}
html[data-vip][data-vip].vp-rsv #ca-vipp #flotta .vp-wrap>p{grid-column:2!important;max-width:none!important;margin:0!important;padding:2px 0 2px 44px!important;border-left:1px solid var(--vp-line)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp #flotta .vp-wrap>p.vp-rate{padding-top:6px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp #flotta .vp-wrap>.vp-rsv-nav{grid-column:3!important;grid-row:2 / span 2!important;margin:0!important}
html[data-vip][data-vip].vp-rsv #ca-vipp #flotta .vp-wrap>.vp-ey{justify-self:start!important;margin-left:0!important;margin-right:0!important;margin-bottom:12px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp #flotta .vp-wrap>h2{margin-bottom:0!important}
}
/* ---- VIP flotta: lapozható sor, fotó felül (kattintásra az autó saját oldala) ---- */
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-grid{display:flex!important;align-items:stretch!important;gap:20px!important;margin-top:26px!important;overflow-x:auto!important;scroll-snap-type:x mandatory!important;scrollbar-width:none!important;grid-template-columns:none!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-grid::-webkit-scrollbar{display:none!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gi{flex:0 0 calc((100% - 40px) / 3)!important;min-width:0!important;grid-column:auto!important;display:flex!important;flex-direction:column!important;scroll-snap-align:start!important;background:var(--vp-card)!important;border:1px solid var(--vp-line)!important;cursor:pointer!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gi-ph{position:relative!important;aspect-ratio:16/9!important;width:100%!important;height:auto!important;min-height:0!important;margin:0!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gi-ph img{transition:transform .6s!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gi:hover .vp-gi-ph img{transform:scale(1.04)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gi-av{left:0!important;top:0!important;padding:9px 14px!important;gap:9px!important;background:rgba(11,11,13,.78)!important;color:var(--vp-ink)!important;font-size:12px!important;font-weight:700!important;letter-spacing:0!important;text-transform:none!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gi-av i{width:9px!important;height:9px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gi-np b{font-weight:800!important;letter-spacing:-.02em!important;color:var(--rsv-head)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gi-tx{position:relative!important;flex:1!important;display:flex!important;flex-direction:column!important;padding:18px 22px 18px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gi-tx::after{content:""!important;position:absolute!important;right:20px!important;top:14px!important;width:36px!important;height:36px!important;border:1px solid rgba(var(--vp-ink-rgb),.42)!important;border-radius:var(--rsv-r)!important;background:var(--rsv-ic-chev) center/18px no-repeat!important;transition:background-color .2s,border-color .2s!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gi:hover .vp-gi-tx::after{background-color:var(--vp-hi)!important;border-color:var(--vp-hi)!important;background-image:var(--rsv-ic-chev-on)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gi-ey,html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gi-btns{display:none!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gi h3{margin:0!important;padding:0 50px 0 0!important;border:0!important;font-size:20px!important;font-weight:800!important;line-height:1.2!important;letter-spacing:-.02em!important;text-wrap:balance!important;color:var(--rsv-head)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gi-b,html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gi-m{display:inline!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gi-row{flex:none!important;flex-direction:column-reverse!important;flex-wrap:nowrap!important;align-items:stretch!important;justify-content:flex-start!important;gap:8px!important;margin-top:auto!important;padding-top:8px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gi-pr{justify-content:flex-start!important;align-items:baseline!important;column-gap:8px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gi-pr b{font-size:20px!important;font-weight:800!important;letter-spacing:-.02em!important;line-height:1.1!important;color:var(--rsv-head)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gi-pr span{font-size:14px!important;font-weight:600!important;color:var(--vp-mut)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gi-sp{margin:0!important;font-size:13.5px!important;letter-spacing:0!important;text-transform:none!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-rsv-nav{display:flex!important;justify-content:flex-end!important;gap:12px!important;margin-top:18px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-rsv-nav button{display:inline-flex!important;align-items:center!important;justify-content:center!important;width:46px!important;height:46px!important;padding:0!important;border-radius:50%!important;background:transparent!important;color:var(--vp-ink)!important;border:1px solid rgba(var(--vp-ink-rgb),.42)!important;cursor:pointer!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-rsv-nav button:hover{background:rgba(var(--vp-ink-rgb),.08)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-rsv-nav button:disabled{opacity:.35!important;cursor:default!important;background:transparent!important}
@media(min-width:1241px){
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gi-row{flex-direction:row-reverse!important;align-items:baseline!important;justify-content:space-between!important;gap:14px!important}
}
@media(max-width:1000px){
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gi{flex-basis:46%!important}
}
@media(max-width:640px){
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-grid{gap:14px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gi{flex-basis:84%!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-gi-tx{padding:16px 18px 16px!important}
}
/* ---- Alkalmak ---- */
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-marq{margin-top:20px!important;padding-top:18px!important;padding-bottom:18px!important;background:none!important;border:0!important;border-top:1px solid var(--vp-line)!important;border-bottom:1px solid var(--vp-line)!important;border-radius:0!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-marq-row span{color:var(--rsv-head)!important}
/* ---- Hogyan működik ---- */
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-steps li{border-top:1px solid var(--vp-line)!important}
/* ---- Foglalás ---- */
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-book-main,html[data-vip][data-vip].vp-rsv #ca-vipp .vp-sum-card,html[data-vip][data-vip].vp-rsv #ca-vipp .vp-trust{background:var(--vp-card)!important;border-color:var(--vp-line)!important;border-radius:var(--rsv-r)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-pc,html[data-vip][data-vip].vp-rsv #ca-vipp .vp-pc-img,html[data-vip][data-vip].vp-rsv #ca-vipp .vp-seg,html[data-vip][data-vip].vp-rsv #ca-vipp .vp-seg span,html[data-vip][data-vip].vp-rsv #ca-vipp .vp-fl input,html[data-vip][data-vip].vp-rsv #ca-vipp .vp-fl select,html[data-vip][data-vip].vp-rsv #ca-vipp .vp-fl textarea,html[data-vip][data-vip].vp-rsv #ca-vipp .vp-sum-price,html[data-vip][data-vip].vp-rsv #ca-vipp .vp-direct a,html[data-vip][data-vip].vp-rsv #ca-vipp .vp-err,html[data-vip][data-vip].vp-rsv #ca-vipp .vp-bar{border-radius:var(--rsv-r)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-book-head{max-width:760px!important;margin-left:0!important;margin-right:0!important;text-align:left!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-book-head p{margin-left:0!important;margin-right:0!important;text-align:left!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-bookfaq{grid-column:1!important;max-width:none!important;margin-left:0!important;margin-right:0!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-occp label,html[data-vip][data-vip].vp-rsv #ca-vipp .vp-occp label span,html[data-vip][data-vip].vp-rsv #ca-vipp .vp-ck input{border-radius:var(--rsv-r)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-prog li{border-top-width:2px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-prog li.on i{background:var(--vp-btn)!important;border-color:var(--vp-btn)!important;color:var(--vp-btn-t)!important;-webkit-text-fill-color:var(--vp-btn-t)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-seg input:checked+span{background:var(--vp-btn)!important;color:var(--vp-btn-t)!important;-webkit-text-fill-color:var(--vp-btn-t)!important;box-shadow:none!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-pc:has(input:checked)::after{background-color:var(--vp-btn)!important;background-image:var(--rsv-ic-check)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-ok-ic{background:var(--vp-btn)!important;color:var(--vp-btn-t)!important;-webkit-text-fill-color:var(--vp-btn-t)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-fl :is(input,select,textarea):focus{box-shadow:0 0 0 3px rgba(var(--vp-ink-rgb),.14)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-ck a{text-decoration:underline!important;text-underline-offset:3px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-tile:hover .vp-tarr,html[data-vip][data-vip].vp-rsv #ca-vipp .vp-tile:focus-visible .vp-tarr{color:var(--vp-btn-t)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-pc{background:var(--vp-soft)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-sum-price{background:var(--vp-soft)!important}
/* ---- Gyakori kérdések ---- */
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-faq{gap:0!important;border-top:1px solid var(--vp-line)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-faq details{background:none!important;border:0!important;border-bottom:1px solid var(--vp-line)!important;border-radius:0!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-faq summary::after{background-color:var(--vp-red)!important;background-image:linear-gradient(var(--vp-btn-t),var(--vp-btn-t)),linear-gradient(var(--vp-btn-t),var(--vp-btn-t))!important;box-shadow:none!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-faq summary{padding-left:0!important;padding-right:0!important;color:var(--rsv-head)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-faq details p{padding-left:0!important;padding-right:0!important}
/* ---- Autó részletei (oldalsó panel) ---- */
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-dw-pn{background:var(--vp-card)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-dw-top{background:var(--vp-card)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp .vp-dw-prices>div{border-radius:var(--rsv-r)!important}
</style>`;
// VIP 2. változat (a második minta szerint) — ez az alapértelmezett megjelenés. Forrás: vip-look/vip-o2.src.css (ne itt szerkeszd).
const VIP_O2_CSS = `<style id="ca-dark-hu-vip-o2">
html[data-vip]:not(.vp-o2) #ca-vipp [data-o2]{display:none!important}
html[data-vip][data-vip].vp-o2{--o2-r:16px;--o2-serif:"Cormorant Garamond","Times New Roman",serif}
/* --vp-hi = a legerősebb kiemelés (rámutatáskor); --vp-ink-rgb / --o2-head-rgb = áttetsző vonalakhoz, rgba(var(…),.3) formában;
   --o2-band = az Alkalmak + Három lépés sáv; az --o2-ic-… a kis nyilak és a pipa (a szín a képbe van írva, ezért témánként külön) */
html[data-vip].ca-dark.vp-o2{--vp-bg:#0B0B0D;--vp-card:#121316;--vp-soft:#1A1B1F;--vp-line:rgba(232,235,240,.16);--vp-ink:#E8EBF0;--vp-mut:#A3ADBC;--vp-red:#DDE1E7;--vp-btn:#F4F1EA;--vp-btn-t:#0B0B0D;--o2-head:#F4F1EA;--vp-hi:#FFFFFF;--vp-ink-rgb:232,235,240;--o2-head-rgb:244,241,234;--o2-band:#101115;--o2-lift:0 26px 54px -20px rgba(0,0,0,.95);--o2-ic-arrow:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23E8EBF0' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12h14'/%3E%3Cpath d='m13 6 6 6-6 6'/%3E%3C/svg%3E");--o2-ic-arrow-on:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230B0B0D' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12h14'/%3E%3Cpath d='m13 6 6 6-6 6'/%3E%3C/svg%3E");--o2-ic-chev:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23E8EBF0' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m9 5 7 7-7 7'/%3E%3C/svg%3E");--o2-ic-check:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230B0B0D' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 6 9 17l-5-5'/%3E%3C/svg%3E")}
html[data-vip]:not(.ca-dark).vp-o2{--vp-bg:#F6F4EF;--vp-card:#FFFFFF;--vp-soft:#EFECE5;--vp-line:rgba(22,23,27,.16);--vp-ink:#16171B;--vp-mut:#565B66;--vp-red:#16171B;--vp-btn:#16171B;--vp-btn-t:#FFFFFF;--o2-head:#121317;--vp-hi:#000000;--vp-ink-rgb:22,23,27;--o2-head-rgb:18,19,23;--o2-band:#EFECE5;--o2-lift:0 26px 54px -24px rgba(22,23,27,.38);--o2-ic-arrow:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2316171B' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12h14'/%3E%3Cpath d='m13 6 6 6-6 6'/%3E%3C/svg%3E");--o2-ic-arrow-on:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23FFFFFF' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12h14'/%3E%3Cpath d='m13 6 6 6-6 6'/%3E%3C/svg%3E");--o2-ic-chev:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2316171B' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m9 5 7 7-7 7'/%3E%3C/svg%3E");--o2-ic-check:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23FFFFFF' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 6 9 17l-5-5'/%3E%3C/svg%3E")}
html[data-vip][data-vip].vp-o2,html[data-vip][data-vip].vp-o2 body{background-color:var(--vp-bg)!important}
/* ---- Mindig sötét részek: fotó fölötti feliratok. Itt világos módban is a sötét mód színei élnek. ----
   (a nyitókép csak 701 px fölött: telefonon a szöveg a kép alatt, az oldal hátterén áll, ott a téma színeit követi) */
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-ph,html[data-vip][data-vip].vp-o2 #ca-vipp .vp-o2cta-in{--vp-bg:#0B0B0D!important;--vp-card:#121316!important;--vp-soft:#1A1B1F!important;--vp-line:rgba(232,235,240,.16)!important;--vp-ink:#E8EBF0!important;--vp-mut:#A3ADBC!important;--vp-red:#DDE1E7!important;--vp-btn:#F4F1EA!important;--vp-btn-t:#0B0B0D!important;--o2-head:#F4F1EA!important;--vp-hi:#FFFFFF!important;--vp-ink-rgb:232,235,240!important;--o2-head-rgb:244,241,234!important;--o2-band:#101115!important;--o2-lift:0 26px 54px -20px rgba(0,0,0,.95)!important;--o2-ic-arrow:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23E8EBF0' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12h14'/%3E%3Cpath d='m13 6 6 6-6 6'/%3E%3C/svg%3E")!important;--o2-ic-arrow-on:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230B0B0D' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12h14'/%3E%3Cpath d='m13 6 6 6-6 6'/%3E%3C/svg%3E")!important;--o2-ic-chev:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23E8EBF0' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m9 5 7 7-7 7'/%3E%3C/svg%3E")!important;--o2-ic-check:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230B0B0D' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 6 9 17l-5-5'/%3E%3C/svg%3E")!important;color:var(--vp-ink)!important}
@media(min-width:701px){
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero{--vp-bg:#0B0B0D!important;--vp-card:#121316!important;--vp-soft:#1A1B1F!important;--vp-line:rgba(232,235,240,.16)!important;--vp-ink:#E8EBF0!important;--vp-mut:#A3ADBC!important;--vp-red:#DDE1E7!important;--vp-btn:#F4F1EA!important;--vp-btn-t:#0B0B0D!important;--o2-head:#F4F1EA!important;--vp-hi:#FFFFFF!important;--vp-ink-rgb:232,235,240!important;--o2-head-rgb:244,241,234!important;--o2-band:#101115!important;--o2-lift:0 26px 54px -20px rgba(0,0,0,.95)!important;--o2-ic-arrow:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23E8EBF0' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12h14'/%3E%3Cpath d='m13 6 6 6-6 6'/%3E%3C/svg%3E")!important;--o2-ic-arrow-on:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230B0B0D' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12h14'/%3E%3Cpath d='m13 6 6 6-6 6'/%3E%3C/svg%3E")!important;--o2-ic-chev:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23E8EBF0' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m9 5 7 7-7 7'/%3E%3C/svg%3E")!important;--o2-ic-check:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230B0B0D' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 6 9 17l-5-5'/%3E%3C/svg%3E")!important}
}
/* ---- Általános: szélesség, gombok, kiemelt állapotok (fehér alapon sötét jel) ---- */
html[data-vip][data-vip].vp-o2 #ca-vipp{font-variant-numeric:lining-nums!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-wrap{max-width:1360px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp [data-o2]{display:block!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gold,html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero .vp-gold{background:var(--vp-btn)!important;border-color:var(--vp-btn)!important;color:var(--vp-btn-t)!important;-webkit-text-fill-color:var(--vp-btn-t)!important;box-shadow:none!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gold:hover,html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero .vp-gold:hover{background:var(--vp-hi)!important;border-color:var(--vp-hi)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-ghost,html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero .vp-ghost{background:transparent!important;color:var(--vp-hi)!important;-webkit-text-fill-color:var(--vp-hi)!important;border:1px solid rgba(var(--vp-ink-rgb),.55)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-ghost:hover,html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero .vp-ghost:hover{background:rgba(var(--vp-ink-rgb),.1)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-ey{color:var(--vp-mut)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero .vp-ey{color:var(--vp-red)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-howmore a:hover,html[data-vip][data-vip].vp-o2 #ca-vipp .vp-faqmore a:hover{color:var(--vp-hi)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-prog li.on i{background:var(--vp-btn)!important;border-color:var(--vp-btn)!important;color:var(--vp-btn-t)!important;-webkit-text-fill-color:var(--vp-btn-t)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-seg input:checked+span{background:var(--vp-btn)!important;color:var(--vp-btn-t)!important;-webkit-text-fill-color:var(--vp-btn-t)!important;box-shadow:none!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-pc:has(input:checked)::after{background-color:var(--vp-btn)!important;background-image:var(--o2-ic-check)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-ok-ic{background:var(--vp-btn)!important;color:var(--vp-btn-t)!important;-webkit-text-fill-color:var(--vp-btn-t)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-fl :is(input,select,textarea):focus{box-shadow:0 0 0 3px rgba(var(--vp-ink-rgb),.14)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-ck a{text-decoration:underline!important;text-underline-offset:3px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-faq summary::after{background-color:var(--vp-red)!important;background-image:linear-gradient(var(--vp-btn-t),var(--vp-btn-t)),linear-gradient(var(--vp-btn-t),var(--vp-btn-t))!important;box-shadow:none!important}
/* ---- Betűk: a design-változat címbetűje ---- */
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-btn{font-weight:600!important;letter-spacing:.01em!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-ey{font-size:12px!important;font-weight:600!important;letter-spacing:.28em!important;text-transform:uppercase!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero .vp-ey{font-size:13px!important;font-weight:500!important;letter-spacing:.3em!important}
html[data-vip][data-vip].vp-o2 #ca-vipp h2{font-family:var(--o2-serif)!important;font-weight:500!important;font-size:clamp(36px,4vw,56px)!important;line-height:1.06!important;letter-spacing:-.01em!important;color:var(--o2-head)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero h1{font-family:var(--o2-serif)!important;font-weight:500!important;font-size:clamp(48px,6.4vw,96px)!important;line-height:1!important;letter-spacing:-.01em!important;text-transform:none!important;text-shadow:none!important;color:var(--o2-head)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero h1 .vp-g{font-family:inherit!important;font-weight:inherit!important;font-size:inherit!important;letter-spacing:inherit!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero h1,html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi h3{--hf:var(--o2-serif)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero p{font-size:17px!important;line-height:1.55!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-otile b{font-family:var(--o2-serif)!important;font-size:22px!important;font-weight:500!important;letter-spacing:0!important;line-height:1.15!important;color:var(--o2-head)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-steps li b{font-family:var(--o2-serif)!important;font-size:25px!important;font-weight:500!important;letter-spacing:0!important;line-height:1.2!important;color:var(--o2-head)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-lg{font-family:var(--o2-serif)!important;font-size:28px!important;font-weight:500!important;letter-spacing:0!important;color:var(--o2-head)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-sum-car{font-family:var(--o2-serif)!important;font-size:28px!important;font-weight:500!important;letter-spacing:0!important;line-height:1.1!important;color:var(--o2-head)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-sum-eur{font-family:var(--o2-serif)!important;font-size:40px!important;font-weight:500!important;letter-spacing:0!important;color:var(--o2-head)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-direct a b{font-family:var(--o2-serif)!important;font-size:23px!important;font-weight:500!important;letter-spacing:0!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-faq summary{font-family:var(--o2-serif)!important;font-size:23px!important;font-weight:500!important;letter-spacing:0!important;color:var(--o2-head)!important}
/* ---- Térközök (tömör, mint a mintán) ---- */
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-sec{padding-top:clamp(30px,2.9vw,42px)!important;padding-bottom:clamp(30px,2.9vw,42px)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-sec.vp-how{padding-top:clamp(30px,2.9vw,42px)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-sec.vp-booksec{padding-top:clamp(40px,3.8vw,56px)!important;padding-bottom:clamp(52px,5vw,72px)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-sec .vp-ey{margin-bottom:10px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-sec h2{margin-bottom:10px!important}
/* Címsor-hierarchia: a flotta címe a legnagyobb (56 px), a többi szakaszé kisebb (44 px) */
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-sec h2{font-size:clamp(30px,3.15vw,44px)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp #flotta .vp-wrap>h2{font-size:clamp(36px,4vw,56px)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-book-head{margin-bottom:26px!important}
/* ---- Nyitókép: mint az alap oldalon, csak a magasság a képernyőhöz igazodik ---- */
@media(min-width:701px){
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero{min-height:max(min(68vh,680px),540px)!important}
/* a gombok a szöveg alatt, balra (egy olvasási útvonal), nem a jobb alsó sarokban */
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero-in{grid-template-columns:minmax(0,1fr)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero-in>.vp-btns{grid-column:1!important;grid-row:auto!important;justify-content:flex-start!important;margin-top:24px!important}
/* bal oldali sötétítés, hogy a feljebb kerülő szöveg a kép világos részein is olvasható maradjon */
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero-bg::after{content:""!important;position:absolute!important;inset:0!important;pointer-events:none!important;background:linear-gradient(90deg,rgba(11,11,13,.88) 0%,rgba(11,11,13,.62) 30%,rgba(11,11,13,0) 64%)!important}
}
/* IDEIGLENES PRÓBA (2026-12): Ferrari 812 GTS éjszakai kép a Porsche helyett. Visszaállítás: ezt a blokkot töröld,
   és a hu-pages.mjs-ben a .vp-hero-bg aria-label szövegét írd vissza („Fekete Porsche 911 GT3 RS a garázsban"). */
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero-bg{background-image:url('/vip/812/812-night-hero-4.jpg')!important;background-position:50% 50%!important;background-color:#000!important}
@media(min-width:701px){
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero-bg::after{background:linear-gradient(0deg,rgba(11,11,13,.85) 0%,rgba(11,11,13,.45) 22%,rgba(11,11,13,0) 42%)!important}
/* felirat és cím fent, az autó fölött; a bevezető és a gombok lent */
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero{min-height:max(min(90vh,880px),640px)!important;align-items:stretch!important;padding-top:clamp(100px,12vh,132px)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero-in{display:flex!important;flex-direction:column!important;align-items:flex-start!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero-in>p{margin-top:auto!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero{padding-top:clamp(124px,15vh,156px)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero h1{font-size:clamp(40px,4.4vw,66px)!important;margin-bottom:0!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero .vp-ey{margin-bottom:14px!important}
}
@media(max-width:700px){
/* telefonon is olyan, mint gépen: a kép a teljes nyitóblokk háttere, cím fent, autó középen, bevezető és gombok lent */
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero{display:flex!important;flex-direction:column!important;position:relative!important;min-height:max(min(100svh,860px),620px)!important;padding:104px 0 34px!important;background:#000!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero-bg{position:absolute!important;inset:0!important;aspect-ratio:auto!important;margin-top:0!important;background-image:url('/vip/812/812-night-hero-p1.jpg')!important;background-size:cover!important;background-position:50% 50%!important;background-color:#000!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero-bg::after{content:""!important;display:block!important;position:absolute!important;inset:0!important;pointer-events:none!important;background:linear-gradient(0deg,rgba(11,11,13,.9) 0%,rgba(11,11,13,.45) 26%,rgba(11,11,13,0) 44%)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero-in{flex:1!important;display:flex!important;flex-direction:column!important;align-items:stretch!important;padding-top:0!important;background:transparent!important;position:relative!important;z-index:1!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero-in>p{margin-top:auto!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero .vp-ey{margin-bottom:12px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-hero h1{font-size:clamp(32px,9.4vw,40px)!important;margin-bottom:0!important}
}
/* ---- VIP flotta: lapozható sor, 3 lekerekített kártya (kattintásra az autó saját oldala) ---- */
html[data-vip][data-vip].vp-o2 #ca-vipp #flotta .vp-wrap{display:flex!important;flex-direction:column!important}
html[data-vip][data-vip].vp-o2 #ca-vipp #flotta .vp-wrap>.vp-ey,html[data-vip][data-vip].vp-o2 #ca-vipp #flotta .vp-wrap>h2,html[data-vip][data-vip].vp-o2 #ca-vipp #flotta .vp-wrap>p{align-self:center!important}
/* A címsor alatti két szövegsor (napi 200 km + áfa, forint-árfolyam) ebben a megjelenésben nem látszik: a kártyákon csak
   euró ár van, a napi 200 km és az áfa pedig a foglalási összesítőben és a gyakori kérdésekben szerepel. A címsor után rögtön a kártyák jönnek. */
html[data-vip][data-vip].vp-o2 #ca-vipp #flotta .vp-wrap>p{display:none!important}
html[data-vip][data-vip].vp-o2 #ca-vipp #flotta .vp-wrap>h2{margin-bottom:8px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-grid{order:1!important;display:flex!important;align-items:stretch!important;gap:16px!important;margin:6px -16px -30px!important;padding:22px 16px 30px!important;scroll-padding-inline:16px!important;overflow-x:auto!important;scroll-snap-type:x mandatory!important;scrollbar-width:none!important;grid-template-columns:none!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-grid::-webkit-scrollbar{display:none!important}
/* Lapozó: két vékony nyíl, köztük haladásjelző vonal (a csúszka helye és szélessége a görgetést követi: --p, --w a szkriptből) */
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-rsv-nav{order:2!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:16px!important;margin-top:20px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-rsv-nav button{display:inline-flex!important;align-items:center!important;justify-content:center!important;width:44px!important;height:44px!important;padding:0!important;border:0!important;border-radius:50%!important;background:transparent!important;color:var(--vp-ink)!important;cursor:pointer!important;transition:background .2s, opacity .2s!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-rsv-nav button:hover{background:rgba(var(--vp-ink-rgb),.08)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-rsv-nav button:disabled{opacity:.3!important;cursor:default!important;background:transparent!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-rsv-bar{position:relative!important;flex:none!important;display:block!important;width:min(230px,40vw)!important;height:24px!important;cursor:pointer!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-rsv-bar::before{content:""!important;position:absolute!important;left:0!important;right:0!important;top:50%!important;height:1px!important;background:rgba(var(--vp-ink-rgb),.3)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-rsv-bar i{position:absolute!important;top:50%!important;left:calc(var(--p,0) * (100% - var(--w,20%)))!important;width:var(--w,20%)!important;height:3px!important;margin-top:-1px!important;border-radius:2px!important;background:var(--o2-head)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp #flotta .vp-dw{order:3!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi{flex:0 0 calc((100% - 32px) / 3)!important;min-width:0!important;grid-column:auto!important;display:flex!important;flex-direction:column!important;scroll-snap-align:start!important;background:var(--vp-card)!important;border:1px solid var(--vp-line)!important;border-radius:var(--o2-r)!important;overflow:hidden!important;cursor:pointer!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-ph{position:relative!important;aspect-ratio:5/3!important;width:100%!important;height:auto!important;min-height:0!important;margin:0!important;border-radius:0!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-ph img{border-radius:0!important;transition:transform .6s!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi:hover .vp-gi-ph img{transform:scale(1.04)!important}
/* ahol videóelőnézet van, a fotó nem nagyít rá: a ráúszó videó így pontosan a fotó helyén indul, nem ugrik */
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi[data-pv]:hover .vp-gi-ph img{transform:none!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-av{left:12px!important;top:12px!important;padding:7px 12px!important;gap:8px!important;border-radius:999px!important;background:rgba(11,11,13,.74)!important;color:var(--vp-ink)!important;font-size:12px!important;font-weight:700!important;letter-spacing:0!important;text-transform:none!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-av i{width:8px!important;height:8px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-np b{font-family:var(--o2-serif)!important;font-weight:500!important;letter-spacing:.12em!important;color:var(--o2-head)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-tx{position:relative!important;flex:1!important;display:flex!important;flex-direction:column!important;padding:16px 20px 18px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-tx::after{content:""!important;position:absolute!important;right:18px!important;top:13px!important;width:36px!important;height:36px!important;border:1px solid var(--vp-line)!important;border-radius:50%!important;background:var(--vp-soft) var(--o2-ic-arrow) center/16px no-repeat!important;transition:background-color .2s,border-color .2s!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi:hover .vp-gi-tx::after{background-color:var(--vp-hi)!important;border-color:var(--vp-hi)!important;background-image:var(--o2-ic-arrow-on)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-ey,html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-btns{display:none!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi h3{margin:0!important;padding:0 48px 0 0!important;border:0!important;font-family:var(--o2-serif)!important;font-size:25px!important;font-weight:500!important;line-height:1.15!important;letter-spacing:0!important;text-wrap:balance!important;color:var(--o2-head)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-b,html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-m{display:inline!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-row{flex:none!important;display:flex!important;flex-direction:column-reverse!important;flex-wrap:nowrap!important;align-items:stretch!important;justify-content:flex-start!important;gap:8px!important;margin-top:auto!important;padding-top:6px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-pr{justify-content:flex-start!important;align-items:baseline!important;column-gap:7px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-pr b{font-family:var(--o2-serif)!important;font-size:25px!important;font-weight:500!important;letter-spacing:0!important;line-height:1.1!important;color:var(--o2-head)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-pr span{font-family:var(--o2-serif)!important;font-size:18px!important;font-weight:400!important;color:var(--vp-mut)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-sp{margin:0!important;font-size:14.5px!important;letter-spacing:0!important;text-transform:none!important}
@media(min-width:1241px){
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-row{flex-direction:row-reverse!important;align-items:baseline!important;justify-content:space-between!important;gap:14px!important}
}
@media(max-width:1000px){
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi{flex-basis:46%!important}
}
@media(max-width:640px){
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-grid{gap:12px!important;margin-inline:-12px!important;padding-inline:12px!important;scroll-padding-inline:12px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi{flex-basis:84%!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-tx{padding:14px 16px 16px!important}
}
/* ---- Rámutatás: a kártya finoman megnő, a fotó helyén rövid, néma videóelőnézet indul ----
   A videót, a némítás-jelet és az "Előnézet" címkét a kapcsoló szkript teszi a kártyába (csak ahol az autóhoz van előnézet: data-pv).
   .vp-gi-on = az előnézet éppen megy. Érintőképernyőn nincs nagyítás, ott az első koppintás indítja az előnézetet.
   Nagyítás: a rámutatott kártya 20%-kal nő, a mellette lévők 10%-kal kisebbek lesznek és félrehúzódnak, így a sor
   szélessége nem változik, és a megnövő kártya semmit nem takar ki (1,2 + 0,9 + 0,9 = 3 kártyányi hely).
   A méretet és az eltolást a szkript adja kártyánként (--pvs = méretarány, --pvx = vízszintes eltolás); a sor szélén
   álló kártya befelé nő. .vp-gi-hv = a rámutatott kártya. Egérrel használt eszközön a sor fölött és alatt több a hely,
   hogy a megnövő kártya ne érjen a fölötte lévő szövegbe és az alatta lévő nyilakba. */
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi{transform:translateX(var(--pvx,0px)) scale(var(--pvs,1))!important;transition:transform .38s cubic-bezier(.2,.7,.2,1), border-color .25s, box-shadow .38s!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi.vp-gi-hv{z-index:3!important;border-color:rgba(var(--o2-head-rgb),.5)!important;box-shadow:var(--o2-lift)!important}
@media(hover:hover) and (pointer:fine){
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-grid{margin-top:0!important;margin-bottom:-60px!important;padding-top:44px!important;padding-bottom:60px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-rsv-nav{margin-top:46px!important}
}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi.vp-gi-on{border-color:rgba(var(--o2-head-rgb),.5)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-av{z-index:2!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-pv{position:absolute!important;inset:0!important;z-index:1!important;display:block!important;width:100%!important;height:100%!important;object-fit:cover!important;background:#0B0B0D!important;border-radius:0!important;opacity:0!important;transition:opacity .4s!important;pointer-events:none!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-on .vp-gi-pv{opacity:1!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-mu,html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-pl{position:absolute!important;right:12px!important;bottom:12px!important;z-index:2!important;align-items:center!important;justify-content:center!important;background:rgba(11,11,13,.74)!important;color:var(--vp-ink)!important;pointer-events:none!important;transition:opacity .3s!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-mu{display:flex!important;width:34px!important;height:34px!important;border-radius:50%!important;opacity:0!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-on .vp-gi-mu{opacity:1!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-pl{display:none!important;gap:7px!important;padding:8px 13px 8px 11px!important;border-radius:999px!important;font-size:12px!important;font-weight:700!important;line-height:1!important;letter-spacing:0!important}
@media(hover:none){
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-pl{display:inline-flex!important}
}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi-on .vp-gi-pl{opacity:0!important}
@media(prefers-reduced-motion:reduce){
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-gi{transition:none!important;transform:none!important}
}
/* ---- Alkalmak: csempék ikonnal (a futó szövegsor helyett) ---- */
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-marq{display:none!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-otiles{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:14px!important;margin-top:26px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-otile{display:flex!important;align-items:center!important;gap:16px!important;min-width:0!important;padding:18px 20px!important;background:var(--vp-card)!important;border:1px solid var(--vp-line)!important;border-radius:var(--o2-r)!important;text-align:left!important;text-decoration:none!important;color:var(--vp-ink)!important;cursor:pointer!important;transition:border-color .2s, background .2s!important}
/* kattintható: a foglaláshoz visz, az alkalom előre kiválasztva – jobb szélen kis nyíl jelzi */
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-otile::after{content:""!important;flex:none!important;width:18px!important;height:18px!important;margin-left:auto!important;opacity:.45!important;transition:opacity .2s, transform .2s!important;background:var(--o2-ic-chev) center/contain no-repeat!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-otile:hover{border-color:rgba(var(--o2-head-rgb),.5)!important;background:var(--vp-soft)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-otile:hover::after{opacity:1!important;transform:translateX(3px)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-otile:focus-visible{outline:2px solid var(--o2-head)!important;outline-offset:2px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-otile svg{flex:none!important;width:30px!important;height:30px!important;color:var(--vp-ink)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-otile span{min-width:0!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-otile b{display:block!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-otile small{display:block!important;margin-top:3px!important;font-size:14.5px!important;line-height:1.4!important;color:var(--vp-mut)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-occnote{margin-top:18px!important}
@media(max-width:900px){
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-otiles{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px!important}
}
@media(max-width:560px){
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-otiles{grid-template-columns:minmax(0,1fr)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-otile{padding:15px 16px!important}
}
/* ---- Hogyan működik: számozott körök, vonallal összekötve ---- */
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-steps{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:28px!important;margin-top:30px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-steps li{position:relative!important;display:flex!important;flex-direction:column!important;align-items:center!important;gap:6px!important;padding:0!important;border:0!important;background:none!important;text-align:center!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-steps li::after{display:none!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-steps .vp-num{position:relative!important;z-index:1!important;display:flex!important;align-items:center!important;justify-content:center!important;grid-row:auto!important;width:46px!important;height:46px!important;margin:0 0 12px!important;border:1.5px solid var(--vp-red)!important;border-radius:50%!important;background:var(--vp-bg)!important;font-family:var(--o2-serif)!important;font-size:21px!important;font-weight:500!important;letter-spacing:0!important;line-height:1!important;color:var(--o2-head)!important;-webkit-text-fill-color:var(--o2-head)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-steps li>span:not(.vp-num){max-width:340px!important;font-size:15px!important;line-height:1.55!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-howmore{margin-top:22px!important}
@media(min-width:761px){
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-steps li:not(:last-child)::after{content:""!important;display:block!important;position:absolute!important;top:23px!important;right:auto!important;left:calc(50% + 40px)!important;width:calc(100% - 52px)!important;height:1px!important;border:0!important;background:var(--vp-line)!important;transform:none!important}
}
@media(max-width:760px){
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-steps{grid-template-columns:minmax(0,1fr)!important;gap:22px!important}
}
/* ---- „Egyedi igényed van?” sáv ---- */
/* az oldal zárása: a foglalás és a kérdések után */
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-sec.vp-o2cta{padding-top:0!important;padding-bottom:clamp(52px,5vw,76px)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-o2cta-in{position:relative!important;display:flex!important;align-items:center!important;min-height:210px!important;padding:36px 40px!important;background:var(--vp-card)!important;border:1px solid var(--vp-line)!important;border-radius:20px!important;overflow:hidden!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-o2cta-in img{position:absolute!important;right:0!important;top:0!important;width:60%!important;height:100%!important;object-fit:cover!important;object-position:center 55%!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-o2cta-in::after{content:""!important;position:absolute!important;inset:0!important;pointer-events:none!important;background:linear-gradient(90deg,#121316 40%,rgba(18,19,22,.82) 56%,rgba(18,19,22,.18) 100%)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-o2cta-tx{position:relative!important;z-index:1!important;max-width:520px!important;text-align:left!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-o2cta-tx h2{margin:0 0 10px!important;font-size:clamp(30px,3vw,42px)!important;text-align:left!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-o2cta-tx p{margin:0 0 20px!important;max-width:none!important;font-size:15.5px!important;line-height:1.6!important;text-align:left!important;color:var(--vp-mut)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-o2cta-tx .vp-btn{height:48px!important;padding:0 24px!important}
@media(max-width:700px){
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-o2cta-in{min-height:0!important;padding:26px 22px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-o2cta-in img{width:100%!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-o2cta-in::after{background:linear-gradient(90deg,#121316 0%,rgba(18,19,22,.9) 55%,rgba(18,19,22,.7) 100%)!important}
}
/* ---- Szakaszok tagolása: az Alkalmak és a Három lépés közös, egy árnyalattal eltérő sávon (--o2-band), hajszálvonallal ---- */
html[data-vip][data-vip].vp-o2 #ca-vipp #alkalmak,html[data-vip][data-vip].vp-o2 #ca-vipp .vp-sec.vp-how{background:var(--o2-band)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp #alkalmak{margin-top:clamp(10px,1.4vw,20px)!important;padding-top:clamp(40px,4.2vw,60px)!important;border-top:1px solid rgba(var(--vp-ink-rgb),.08)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-sec.vp-how{padding-bottom:clamp(40px,4.2vw,60px)!important;border-bottom:1px solid rgba(var(--vp-ink-rgb),.08)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-steps .vp-num{background:var(--o2-band)!important}
/* ---- Foglalás: az autóválasztó két, vízszintesen lapozható sor (a flotta fent már mutatja az autókat) ---- */
@media(min-width:701px){
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-pick{grid-template-columns:none!important;grid-template-rows:repeat(2,auto)!important;grid-auto-flow:column!important;grid-auto-columns:calc((100% - 30px) / 3.4)!important;gap:10px!important;max-height:none!important;overflow-x:auto!important;overflow-y:hidden!important;margin:0!important;padding:2px 2px 12px!important;scroll-snap-type:x proximity!important;scrollbar-width:thin!important;scrollbar-color:rgba(var(--vp-ink-rgb),.32) transparent!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-pc{scroll-snap-align:start!important}
}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-pc b{font-size:13.5px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-pc i{font-size:12.5px!important}
/* Összesítő: üresen nincs képdoboz; a kiválasztott autó képe kis bélyegkép a név mellett (így a doboz magassága nem ugrik) */
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-sum-card{position:relative!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-sum-img:not(.has){display:none!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-sum-img.has{position:absolute!important;z-index:1!important;right:18px!important;top:18px!important;width:104px!important;height:auto!important;aspect-ratio:3/2!important;border-radius:10px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-sum-card:has(.vp-sum-img.has) .vp-sum-b>.vp-ey,html[data-vip][data-vip].vp-o2 #ca-vipp .vp-sum-card:has(.vp-sum-img.has) .vp-sum-car{padding-right:118px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-sum-card:has(.vp-sum-img.has) .vp-sum-car{min-height:50px!important}
/* ---- Foglalás: lekerekített dobozok ---- */
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-book-main,html[data-vip][data-vip].vp-o2 #ca-vipp .vp-sum-card,html[data-vip][data-vip].vp-o2 #ca-vipp .vp-trust{background:var(--vp-card)!important;border-color:var(--vp-line)!important;border-radius:var(--o2-r)!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-pc{background:var(--vp-soft)!important;border-radius:12px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-pc-img{border-radius:8px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-seg{border-radius:12px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-seg span{border-radius:9px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-fl input,html[data-vip][data-vip].vp-o2 #ca-vipp .vp-fl select,html[data-vip][data-vip].vp-o2 #ca-vipp .vp-fl textarea{border-radius:10px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-occp label,html[data-vip][data-vip].vp-o2 #ca-vipp .vp-occp label span{border-radius:12px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-sum-price{background:var(--vp-soft)!important;border-radius:12px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-direct a{border-radius:12px!important}
html[data-vip][data-vip].vp-o2 #ca-vipp .vp-err{border-radius:10px!important}
</style>`;
const VIP_RSV = `<script id="ca-vip-rsv-js">(function(){try{var d=document.documentElement,u=new URL(location.href),q=u.searchParams.get('look'),m=q==='reserve'||q==='1'?'reserve':q==='2'?'o2':q==='off'||q==='0'?'off':'';try{var s=sessionStorage;if(m)s.setItem('vpLook',m);else m=s.getItem('vpLook')}catch(e){}if(m==='off')return;if(m!=='reserve')m='o2';if(m==='reserve'&&!d.classList.contains('ca-dark')&&u.searchParams.get('tema')!=='sotet'){u.searchParams.set('tema','sotet');location.replace(u.href);return}d.classList.add(m==='o2'?'vp-o2':'vp-rsv');if(m==='o2'){var l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&display=swap';document.head.appendChild(l);}document.addEventListener('DOMContentLoaded',function(){var R=document.getElementById('ca-vipp'),g=R&&R.querySelector('.vp-grid');if(!g)return;if(m==='o2'){[].forEach.call(R.querySelectorAll('[data-o2]'),function(e){e.hidden=false});var pk=R.querySelector('.vp-pick'),ck=pk&&pk.querySelector('input:checked');if(ck&&ck.value){var lb=ck.closest('label');pk.scrollLeft=(lb.offsetParent===pk?lb.offsetLeft:lb.offsetLeft-pk.offsetLeft)-(pk.clientWidth-lb.offsetWidth)/2}}var n=document.createElement('div');n.className='vp-rsv-nav';n.innerHTML='<button type="button" aria-label="Előző autók"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m11 6-6 6 6 6"/></svg></button><button type="button" aria-label="Következő autók"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg></button>';if(m==='o2')n.innerHTML='<button type="button" aria-label="Előző autók"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button><span class="vp-rsv-bar"><i></i></span><button type="button" aria-label="Következő autók"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>';g.parentNode.insertBefore(n,g);var b=n.querySelectorAll('button'),bar=n.querySelector('.vp-rsv-bar');if(bar)bar.addEventListener('click',function(e){var r=bar.getBoundingClientRect();g.scrollTo({left:(e.clientX-r.left)/r.width*(g.scrollWidth-g.clientWidth),behavior:'smooth'})});function st(){var c=g.querySelector('.vp-gi');return c?c.getBoundingClientRect().width+(parseFloat(getComputedStyle(g).columnGap)||28):320}function up(){b[0].disabled=g.scrollLeft<4;b[1].disabled=g.scrollLeft+g.clientWidth>g.scrollWidth-4;if(bar){var mx=g.scrollWidth-g.clientWidth;bar.style.setProperty('--w',(Math.max(.1,Math.min(1,g.clientWidth/g.scrollWidth))*100).toFixed(2)+'%');bar.style.setProperty('--p',(mx>0?Math.min(1,Math.max(0,g.scrollLeft/mx)):0).toFixed(4))}}b[0].addEventListener('click',function(){g.scrollBy({left:-st(),behavior:'smooth'})});b[1].addEventListener('click',function(){g.scrollBy({left:st(),behavior:'smooth'})});g.addEventListener('scroll',up,{passive:true});addEventListener('resize',up);up();if(m==='o2'){(function(){var cs=[].slice.call(g.querySelectorAll('.vp-gi')),hv=null;function lay(c){hv=c;if(!c){cs.forEach(function(o){o.classList.remove('vp-gi-hv');o.style.removeProperty('--pvx');o.style.removeProperty('--pvs')});return}var gb=g.getBoundingClientRect(),gs=getComputedStyle(g),w=c.offsetWidth,k=w*.1,L=gb.left+(parseFloat(gs.paddingLeft)||0),R=gb.right-(parseFloat(gs.paddingRight)||0),l=(c.offsetParent===g?gb.left+g.clientLeft+c.offsetLeft:gb.left+c.offsetLeft-g.offsetLeft)-g.scrollLeft,x=0,i=cs.indexOf(c);if(l-k<L)x=Math.min(k,L-(l-k));else if(l+w+k>R)x=-Math.min(k,l+w+k-R);cs.forEach(function(o,j){var d=j-i,a=d<0?-d:d;o.classList.toggle('vp-gi-hv',d===0);if(a>3){o.style.removeProperty('--pvx');o.style.removeProperty('--pvs');return}o.style.setProperty('--pvs',d===0?'1.2':'.9');o.style.setProperty('--pvx',(d===0?x:d>0?x+w*(.15-.1*d):x-w*(.15+.1*d)).toFixed(1)+'px')})}cs.forEach(function(c){c.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')lay(c)});c.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'&&hv===c)lay(null)})});g.addEventListener('scroll',function(){if(hv)lay(hv)},{passive:true});addEventListener('pagehide',function(){lay(null)})})()}var pv=null;if(m==='o2'&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)&&!(navigator.connection&&navigator.connection.saveData)){(function(){var cur=null;function vid(c){var p=c.querySelector('.vp-gi-ph'),v=p.querySelector('.vp-gi-pv');if(!v){v=document.createElement('video');v.className='vp-gi-pv';v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');v.setAttribute('disablepictureinpicture','');v.tabIndex=-1;v.preload='auto';v.src=c.dataset.pv;v.addEventListener('playing',function(){if(c._pv)c.classList.add('vp-gi-on')});p.appendChild(v)}return v}function off(c){c._pv=0;clearTimeout(c._ht);clearTimeout(c._pt);c.classList.remove('vp-gi-on');var v=c.querySelector('.vp-gi-pv');if(v)c._pt=setTimeout(function(){v.pause();try{v.currentTime=0}catch(e){}},420);if(cur===c)cur=null}function on(c){if(cur&&cur!==c)off(cur);cur=c;c._pv=1;clearTimeout(c._pt);var v=vid(c),r=v.play();if(r&&r.catch)r.catch(function(){});if(!v.paused&&v.readyState>2)c.classList.add('vp-gi-on')}[].forEach.call(g.querySelectorAll('.vp-gi[data-pv]'),function(c){var p=c.querySelector('.vp-gi-ph');if(!p)return;p.insertAdjacentHTML('beforeend','<span class="vp-gi-mu" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6"/><path d="m21 9-5 6"/></svg></span><span class="vp-gi-pl" aria-hidden="true"><svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M6 3.5v17l15-8.5z"/></svg>Előnézet</span>');c.addEventListener('pointerdown',function(e){c._ty=e.pointerType},true);c.addEventListener('pointerenter',function(e){if(e.pointerType!=='mouse')return;clearTimeout(c._ht);c._ht=setTimeout(function(){on(c)},110)});c.addEventListener('pointerleave',function(e){if(e.pointerType!=='mouse')return;off(c)})});document.addEventListener('pointerdown',function(e){if(cur&&e.pointerType!=='mouse'&&!cur.contains(e.target))off(cur)},true);if(window.IntersectionObserver){var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.target===cur&&x.intersectionRatio<.5)off(cur)})},{threshold:[.5]});[].forEach.call(g.querySelectorAll('.vp-gi[data-pv]'),function(c){io.observe(c)})}addEventListener('pagehide',function(){if(cur)off(cur)});pv=function(c,e){var t=c._ty;c._ty='';if(!c.dataset.pv||!t||t==='mouse'||c._pv||!e.target.closest||!e.target.closest('.vp-gi-ph'))return false;on(c);return true}})()}[].forEach.call(g.querySelectorAll('.vp-gi[data-href]'),function(c){c.addEventListener('click',function(e){e.preventDefault();e.stopImmediatePropagation();if(pv&&pv(c,e))return;location.href=c.dataset.href},true)})});}catch(e){}})();</script>` + VIP_RSV_CSS + VIP_O2_CSS;
const VIP_RSV_ON = `<script id="ca-vip-rsv-js">(function(){try{var d=document.documentElement,u=new URL(location.href);var m='';try{m=sessionStorage.getItem('vpLook')}catch(e){}if(m==='reserve'&&!d.classList.contains('ca-dark')&&u.searchParams.get('tema')!=='sotet'){u.searchParams.set('tema','sotet');location.replace(u.href);return}d.classList.add('vp-rsv');if(m!=='reserve'){d.classList.add('vp-o2r');var l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&display=swap';document.head.appendChild(l);}}catch(e){}})();</script>`;

// ---------------------------------------------------------------- VIP autóoldalak (/vip/flotta/<slug>/)
// Autónként egy oldal: fejléckép + képnézegető, cím, ajánlatkérő panel (árak; telefonon közvetlenül a cím alatt), áttekintés, „minden bérlésben”, adatok, ajánlatkérő panel (árak), galéria.
// Galéria: soronként 3 kép; ha a darabszám nem osztható 3-mal, az első 4 (maradék 1) vagy az első 2 (maradék 2) kép nagyobb, így nem marad üres hely.
// A FLEET adataiból és fotóiból épül — új autó felvételekor magától létrejön az oldala.
const VIP_CAR_CSS = `<style id="ca-dark-hu-vip-car">
/* ---- Mindig sötét részek: fejléckép (fotó), fotónézegető ---- */
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-hero,html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-lb{--vp-bg:#0B0B0D!important;--vp-card:#121316!important;--vp-soft:#1A1B1F!important;--vp-line:rgba(232,235,240,.16)!important;--vp-ink:#E8EBF0!important;--vp-mut:#A3ADBC!important;--vp-red:#DDE1E7!important;--vp-btn:#FFFFFF!important;--vp-btn-t:#0B0B0D!important;--rsv-head:#E8EBF0!important;--vp-hi:#FFFFFF!important;--rsv-btn-h:#DDE1E7!important;--vp-ink-rgb:232,235,240!important;--rsv-ic-chev:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23E8EBF0' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m9 6 6 6-6 6'/%3E%3C/svg%3E")!important;--rsv-ic-chev-on:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230B0B0D' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m9 6 6 6-6 6'/%3E%3C/svg%3E")!important;--rsv-ic-check:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230B0B0D' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 6 9 17l-5-5'/%3E%3C/svg%3E")!important;color:var(--vp-ink)!important}
/* ---- Fejléckép ---- */
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-hero{position:relative!important;display:flex!important;align-items:flex-end!important;min-height:max(min(76vh,780px,62vw),460px)!important;margin-top:calc(0px - var(--navh,80px))!important;background:#0B0B0D!important;overflow:hidden!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-hero-media{position:absolute!important;inset:0!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-hero-media picture{display:contents!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-hero-media img{display:block!important;width:100%!important;height:100%!important;object-fit:cover!important;object-position:center 70%!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-hero-media::after{content:""!important;position:absolute!important;inset:0!important;pointer-events:none!important;background:linear-gradient(0deg,#0B0B0D 0%,rgba(11,11,13,.25) 32%,rgba(11,11,13,0) 58%,rgba(11,11,13,.6) 100%)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-hero-np{position:absolute!important;inset:0!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:12px!important;font-size:13px!important;font-weight:700!important;letter-spacing:.12em!important;text-transform:uppercase!important;color:var(--vp-mut)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-hero-np b{font-size:clamp(40px,6vw,72px)!important;font-weight:800!important;letter-spacing:-.03em!important;text-transform:none!important;color:var(--rsv-head)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-hero-in{position:relative!important;z-index:1!important;width:100%!important;display:flex!important;flex-wrap:wrap!important;align-items:flex-end!important;justify-content:space-between!important;gap:16px 24px!important;padding-top:calc(var(--navh,80px) + 40px)!important;padding-bottom:34px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-crumb{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:10px!important;font-size:13.5px!important;font-weight:600!important;letter-spacing:0!important;color:#DDE1E7!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-crumb a{color:#fff!important;text-decoration:none!important;border-bottom:1px solid rgba(232,235,240,.5)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-crumb a:hover{border-bottom-color:#fff!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-hero-btns{display:flex!important;flex-wrap:wrap!important;gap:12px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-view,html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-play{gap:10px!important;height:50px!important;padding:0 22px!important;background:rgba(11,11,13,.55)!important;color:#fff!important;border-color:rgba(232,235,240,.55)!important;font-size:14.5px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-view:hover,html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-play:hover{background:rgba(11,11,13,.8)!important}
/* a videó kivágása pontosan egyezzen a fejlécképével (object-position), különben induláskor függőlegesen megugrik a kép */
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-hero-video{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;object-fit:cover!important;object-position:center 70%!important;opacity:0!important;transition:opacity .8s!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-hero-video[hidden]{display:none!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-hero.vc-vid .vc-hero-video{opacity:1!important}
/* Ha a film magától indul (asztali gép), a fejléc sötéten kezd: az állókép nem látszik a film előtt, és a film áttűnés nélkül jelenik meg.
   A vc-auto osztályt a fejléc elején lévő apró szkript teszi rá; a lejátszó veszi le, amikor a film véget ér, megáll, vagy nem tud elindulni. */
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-hero.vc-auto .vc-hero-media img{opacity:0!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-hero.vc-auto .vc-hero-video{transition:none!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-play svg + svg{display:none!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-play[aria-pressed="true"] svg:first-child{display:none!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-play[aria-pressed="true"] svg + svg{display:block!important}
/* ---- Cím, leírás, adatok + ajánlatkérő panel ---- */
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-body{padding-top:52px!important;padding-bottom:40px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-cols{display:grid!important;grid-template-columns:minmax(0,1fr) 400px!important;column-gap:64px!important;row-gap:0!important;align-items:start!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-head,html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-main{grid-column:1!important;min-width:0!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage h1{margin:16px 0 14px!important;font-weight:800!important;font-size:clamp(34px,4.2vw,60px)!important;line-height:1.06!important;letter-spacing:-.03em!important;text-transform:none!important;text-wrap:balance!important;color:var(--rsv-head)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-var{margin:0!important;font-size:15.5px!important;font-weight:400!important;color:var(--vp-mut)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-block{margin-top:44px!important;padding-top:30px!important;border-top:1px solid var(--vp-line)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-block h2{margin:0 0 18px!important;font-size:clamp(24px,2.2vw,30px)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-block p{margin:0!important;max-width:680px!important;font-size:16.5px!important;line-height:1.65!important;color:var(--vp-mut)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-incs{list-style:none!important;margin:0!important;padding:0!important;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:20px 36px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-incs li{position:relative!important;display:flex!important;flex-direction:column!important;gap:4px!important;padding-left:30px!important;font-size:14.5px!important;line-height:1.5!important;color:var(--vp-mut)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-incs li svg{position:absolute!important;left:0!important;top:4px!important;color:var(--vp-red)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-incs b{font-size:16px!important;font-weight:600!important;color:var(--vp-ink)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-spec{margin:0!important;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:0 44px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-spec div{display:flex!important;justify-content:space-between!important;gap:16px!important;padding:14px 0!important;border-bottom:1px solid var(--vp-line)!important;font-size:15px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-spec dt{color:var(--vp-mut)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-spec dd{margin:0!important;font-weight:600!important;text-align:right!important;color:var(--vp-ink)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-buy{grid-column:2!important;grid-row:1 / span 2!important;position:sticky!important;top:calc(var(--navh,80px) + 24px)!important;display:flex!important;flex-direction:column!important;gap:20px!important;padding:28px!important;background:var(--vp-card)!important;border:1px solid var(--vp-line)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-av{margin:0!important;display:flex!important;align-items:center!important;gap:10px!important;font-size:13px!important;font-weight:700!important;color:var(--vp-ink)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-av i{flex:none!important;width:9px!important;height:9px!important;border-radius:50%!important;background:#1DB954!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-av.later i{background:#9AA3AF!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-prices{display:flex!important;flex-direction:column!important;border-top:1px solid var(--vp-line)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-prices div{display:flex!important;align-items:baseline!important;justify-content:space-between!important;gap:12px!important;padding:14px 0!important;border-bottom:1px solid var(--vp-line)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-prices span{font-size:14px!important;font-weight:600!important;color:var(--vp-mut)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-prices b{font-size:22px!important;font-weight:800!important;letter-spacing:-.02em!important;line-height:1.1!important;text-align:right!important;color:var(--rsv-head)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-prices div:first-child b{font-size:32px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-prices small{display:block!important;margin-top:4px!important;font-family:var(--font,"Plus Jakarta Sans",system-ui,sans-serif)!important;font-size:12px!important;font-weight:400!important;color:var(--vp-mut)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-buy .vp-btn{width:100%!important;height:54px!important;margin:0!important;justify-content:center!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-contact{display:flex!important;gap:12px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-contact a{flex:1!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:8px!important;min-height:48px!important;border:1px solid var(--vp-line)!important;color:var(--vp-ink)!important;text-decoration:none!important;font-size:14px!important;font-weight:600!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-contact a:hover{background:rgba(var(--vp-ink-rgb),.08)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-note{margin:0!important;font-size:13px!important;line-height:1.5!important;color:var(--vp-mut)!important}
/* ---- Galéria ---- */
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-galsec{padding-top:40px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-gal{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr))!important;gap:14px!important;margin-top:32px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-g{position:relative!important;grid-column:span 2!important;aspect-ratio:3/2!important;padding:0!important;border:0!important;border-radius:0!important;background:var(--vp-soft)!important;overflow:hidden!important;cursor:zoom-in!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-gal-r1 .vc-g:nth-child(-n+4),html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-gal-r2 .vc-g:nth-child(-n+2){grid-column:span 3!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-g img{display:block!important;width:100%!important;height:100%!important;object-fit:cover!important;transition:transform .6s!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-g:hover img{transform:scale(1.04)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-g:focus-visible{outline:2px solid var(--vp-red)!important;outline-offset:3px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-g-v{cursor:pointer!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-g-pl{position:absolute!important;left:50%!important;top:50%!important;display:flex!important;align-items:center!important;justify-content:center!important;width:64px!important;height:64px!important;margin:-32px 0 0 -32px!important;padding-left:3px!important;border:1px solid rgba(232,235,240,.7)!important;border-radius:50%!important;background:rgba(11,11,13,.55)!important;color:#fff!important;pointer-events:none!important;transition:background .3s!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-g-v:hover .vc-g-pl{background:rgba(11,11,13,.85)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-backsec{padding-top:0!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-back{display:inline-block!important;padding:12px 0!important;color:var(--vp-ink)!important;font-size:15px!important;font-weight:700!important;text-decoration:none!important}
/* ---- Fotónézegető ---- */
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-lb{position:fixed!important;inset:0!important;z-index:9500!important;display:flex!important;flex-direction:column!important;background:#050507!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-lb[hidden]{display:none!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-lb-top{display:flex!important;align-items:center!important;gap:16px!important;height:64px!important;padding:0 12px 0 28px!important;color:#fff!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-lb-top b{font-size:18px!important;font-weight:800!important;letter-spacing:-.02em!important;color:var(--rsv-head)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-lb-n{margin-left:auto!important;font-size:13px!important;color:var(--vp-mut)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-lb button{display:flex!important;align-items:center!important;justify-content:center!important;width:48px!important;height:48px!important;padding:0!important;border:0!important;border-radius:50%!important;background:rgba(255,255,255,.06)!important;color:#fff!important;cursor:pointer!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-lb button:hover{background:rgba(255,255,255,.14)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-lb-p,html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-lb-nx{position:absolute!important;top:50%!important;transform:translateY(-50%)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-lb-p{left:16px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-lb-nx{right:16px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-lb-track{flex:1!important;min-height:0!important;display:flex!important;overflow-x:auto!important;scroll-snap-type:x mandatory!important;scrollbar-width:none!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-lb-track::-webkit-scrollbar{display:none!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-lb-track img,html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-lb-track video{flex:0 0 100%!important;width:100%!important;height:100%!important;object-fit:contain!important;scroll-snap-align:center!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-lb-track video{cursor:pointer!important}
@media(max-width:1000px){
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-cols{grid-template-columns:minmax(0,1fr)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-buy{grid-column:1!important;grid-row:auto!important;position:static!important;margin-top:32px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-hero{display:block!important;min-height:0!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-hero-media{position:relative!important;inset:auto!important;height:min(calc(var(--navh,80px) + 58vw),76vh)!important;min-height:300px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-hero-media::after{background:linear-gradient(0deg,#0B0B0D 0%,rgba(11,11,13,0) 18%,rgba(11,11,13,0) 62%,rgba(11,11,13,.6) 100%)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-hero-in{flex-direction:column!important;flex-wrap:nowrap!important;align-items:flex-start!important;gap:16px!important;padding-top:18px!important;padding-bottom:0!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-view,html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-play{background:transparent!important}
}
@media(max-width:700px){
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-hero-in{align-items:stretch!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-crumb{flex-wrap:nowrap!important;min-width:0!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-crumb > :nth-child(2),html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-crumb > :nth-child(3){display:none!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-crumb a{flex:none!important;white-space:nowrap!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-crumb [aria-current]{min-width:0!important;overflow:hidden!important;white-space:nowrap!important;text-overflow:ellipsis!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-hero-btns{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-hero-btns > :only-child{grid-column:1 / -1!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-view,html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-play{justify-content:center!important;padding:0 12px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-x{display:none!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-hero-btns > :only-child .vc-x{display:inline!important}
}
@media(max-width:640px){
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-incs,html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-spec{grid-template-columns:minmax(0,1fr)!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-gal{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-gal .vc-g:nth-child(n){grid-column:auto!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-gal .vc-g:first-child,html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-gal .vc-g:last-child:nth-child(even){grid-column:span 2!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-g-pl{width:54px!important;height:54px!important;margin:-27px 0 0 -27px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-buy{padding:22px!important}
html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-lb-p,html[data-vip][data-vip].vp-rsv #ca-vipp.vp-carpage .vc-lb-nx{display:none!important}
}
/* ---- 2. változat (alapértelmezett; vp-o2r osztály): lekerekített formák és a design-változat címbetűje. Az 1. változatból (?look=1) érkezve ez a rész nem él. ----
   A címsorok és a fő gomb színe sötét módban törtfehér (#F4F1EA) — a mindig sötét részeken (fejléckép, fotónézegető) világos módban is. */
html[data-vip][data-vip].vp-rsv.vp-o2r{--rsv-r:14px!important}
html[data-vip].ca-dark.vp-rsv.vp-o2r,html[data-vip][data-vip].vp-rsv.vp-o2r #ca-vipp.vp-carpage .vc-hero,html[data-vip][data-vip].vp-rsv.vp-o2r #ca-vipp.vp-carpage .vc-lb{--rsv-head:#F4F1EA!important;--vp-btn:#F4F1EA!important}
html[data-vip][data-vip].vp-rsv.vp-o2r #ca-vipp .vp-btn{border-radius:999px!important;font-weight:600!important;letter-spacing:.01em!important}
html[data-vip][data-vip].vp-rsv.vp-o2r #ca-vipp .vp-ey{font-size:12px!important;font-weight:600!important;letter-spacing:.28em!important}
html[data-vip][data-vip].vp-rsv.vp-o2r #ca-vipp.vp-carpage .vc-buy{border-radius:16px!important}
html[data-vip][data-vip].vp-rsv.vp-o2r #ca-vipp.vp-carpage .vc-g{border-radius:12px!important}
html[data-vip][data-vip].vp-rsv.vp-o2r #ca-vipp.vp-carpage .vc-contact a{border-radius:999px!important}
html[data-vip][data-vip].vp-rsv.vp-o2r #ca-vipp.vp-carpage h1{font-family:"Cormorant Garamond","Times New Roman",serif!important;font-weight:500!important;font-size:clamp(40px,5vw,72px)!important;line-height:1.02!important;letter-spacing:-.01em!important}
html[data-vip][data-vip].vp-rsv.vp-o2r #ca-vipp.vp-carpage h2{font-family:"Cormorant Garamond","Times New Roman",serif!important;font-weight:500!important;font-size:clamp(28px,2.7vw,38px)!important;line-height:1.08!important;letter-spacing:-.01em!important}
html[data-vip][data-vip].vp-rsv.vp-o2r #ca-vipp.vp-carpage .vc-prices b{font-family:"Cormorant Garamond","Times New Roman",serif!important;font-weight:500!important;font-size:27px!important;letter-spacing:0!important}
html[data-vip][data-vip].vp-rsv.vp-o2r #ca-vipp.vp-carpage .vc-prices div:first-child b{font-size:40px!important}
html[data-vip][data-vip].vp-rsv.vp-o2r #ca-vipp.vp-carpage .vc-lb-top b{font-family:"Cormorant Garamond","Times New Roman",serif!important;font-weight:500!important;font-size:24px!important;letter-spacing:0!important}
html[data-vip][data-vip].vp-rsv.vp-o2r #ca-vipp.vp-carpage .vc-hero-np b{font-family:"Cormorant Garamond","Times New Roman",serif!important;font-weight:500!important;letter-spacing:.12em!important}
</style>`;
// Fejléc-film (autóoldal). Két apró szkript, mindkettő a fejléc mellett áll, így a film az oldal többi részére várás nélkül indul:
//  • VIP_HERO_AUTO a fejléc legelején: ha a film magától fog indulni (asztali gép, nincs "kevesebb mozgás" / adattakarékos mód),
//    a fejléc vc-auto osztályt kap → az állókép nem látszik, a fejléc sötéten kezd, és a film innen indul (nincs kép → sötét ugrás).
//  • VIP_HERO_JS a fejléc után: lejátszás (több részből álló film is), gomb, a végén visszaáll az állóképre (a vc-auto lekerül).
//    Ha a film 6 másodpercen belül nem indul el (lassú kapcsolat, tiltott automatikus lejátszás), az állókép megjelenik.
const VIP_HERO_AUTO = `<script>(function(s){try{if(innerWidth>700&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)&&!(navigator.connection&&navigator.connection.saveData))s.parentNode.classList.add('vc-auto')}catch(e){}})(document.currentScript)</script>`;
const VIP_HERO_JS = `<script id="ca-vip-hero-js">(function(){var H=document.querySelector('#ca-vipp .vc-hero');if(!H)return;var hvs=[].slice.call(H.querySelectorAll('.vc-hero-video')),pb=H.querySelector('.vc-play');if(!hvs.length||!pb){H.classList.remove('vc-auto');return}var lbl=pb.querySelector('.vc-x'),st=0,hk=0;var off=function(){st=0;hvs.forEach(function(v){v.pause()});H.classList.remove('vc-auto');H.classList.remove('vc-vid');pb.setAttribute('aria-pressed','false');lbl.textContent=' lejátszása';setTimeout(function(){if(!st)hvs.forEach(function(v){v.hidden=true})},850)};var hgo=function(i){hk=i;var v=hvs[i];v.hidden=false;if(v.currentTime)try{v.currentTime=0}catch(_){}var p=v.play();p&&p.catch&&p.catch(off)};var on=function(){st=1;hvs.forEach(function(v,i){if(i){v.pause();v.hidden=true}});pb.setAttribute('aria-pressed','true');lbl.textContent=' megállítása';hgo(0)};hvs.forEach(function(v,i){v.addEventListener('playing',function(){if(!st||i!==hk)return;H.classList.add('vc-vid');if(i)hvs[i-1].hidden=true;var n=hvs[i+1];if(n&&n.preload!=='auto'){n.preload='auto';n.load()}});v.addEventListener('ended',function(){if(!st||i!==hk)return;hvs[i+1]?hgo(i+1):off()})});pb.addEventListener('click',function(){st?off():on()});if(H.classList.contains('vc-auto')){on();var gd=function(){if(document.hidden){var f=function(){if(!document.hidden){document.removeEventListener('visibilitychange',f);setTimeout(gd,6000)}};document.addEventListener('visibilitychange',f);return}if(!H.classList.contains('vc-vid'))H.classList.remove('vc-auto')};setTimeout(gd,6000)}})();</script>`;
const VIP_CAR_JS = `<script id="ca-vip-car-js">(function(){var R=document.getElementById('ca-vipp');if(!R)return;var d=document.documentElement,lb=document.getElementById('vc-lb'),gs=[].slice.call(R.querySelectorAll('.vc-g'));if(lb&&gs.length){var tr=lb.querySelector('.vc-lb-track'),nn=lb.querySelector('.vc-lb-n'),last=null;var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,cur=-1;var ix=function(){return Math.round(tr.scrollLeft/tr.clientWidth)},vs=function(i){if(i===cur)return;cur=i;[].forEach.call(tr.children,function(c,k){if(c.tagName!=='VIDEO')return;if(k===i&&!RM){try{c.currentTime=0}catch(_){}var p=c.play();p&&p.catch&&p.catch(function(){})}else c.pause()})},up=function(){nn.textContent=(ix()+1)+' / '+tr.children.length;vs(ix())};var op=function(i){last=document.activeElement;if(!tr.children.length)tr.innerHTML=gs.map(function(b){var m=b.querySelector('img'),s=b.getAttribute('data-video'),a=m.alt.replace(/"/g,'&quot;');return s?'<video src="'+s+'" muted playsinline preload="auto" aria-label="'+a+'"'+(RM?' controls poster="'+m.getAttribute('data-big')+'"':'')+'></video>':'<img src="'+m.getAttribute('data-big')+'" alt="'+a+'" decoding="async">'}).join('');lb.hidden=false;d.style.setProperty('overflow','hidden','important');requestAnimationFrame(function(){tr.scrollLeft=i*tr.clientWidth;up();lb.querySelector('.vc-lb-x').focus()})};var cl=function(){lb.hidden=true;vs(-1);d.style.removeProperty('overflow');last&&last.focus&&last.focus()},go=function(k){tr.scrollTo({left:(ix()+k)*tr.clientWidth,behavior:'smooth'})};gs.forEach(function(b,i){b.addEventListener('click',function(){op(i)})});var v=R.querySelector('.vc-view');v&&v.addEventListener('click',function(){op(0)});tr.addEventListener('scroll',up,{passive:true});lb.addEventListener('click',function(e){var t=e.target.closest('button');if(t&&t.classList.contains('vc-lb-x'))cl();else if(t&&t.classList.contains('vc-lb-p'))go(-1);else if(t&&t.classList.contains('vc-lb-nx'))go(1);else if(e.target.tagName==='VIDEO'&&!RM){var c=e.target;if(c.paused){if(c.ended)c.currentTime=0;c.play()}else c.pause()}else if(e.target===tr)cl()});document.addEventListener('keydown',function(e){if(lb.hidden)return;if(e.key==='Escape')cl();if(e.key==='ArrowLeft')go(-1);if(e.key==='ArrowRight')go(1)})}fetch('https://open.er-api.com/v6/latest/EUR').then(function(r){return r.json()}).then(function(x){var k=x&&x.rates&&x.rates.HUF;if(!k)return;[].forEach.call(R.querySelectorAll('.vp-huf'),function(s){s.textContent='≈ '+(Math.round(s.dataset.eur*k/1000)*1000).toLocaleString('hu-HU')+' Ft';s.hidden=false})}).catch(function(){});})();</script>`;
// Bemutatóvideó (intro) autónként: az autóoldal fejlécében indul (asztali gépen magától, némán, sötét fejlécből — az állókép előtte nem látszik;
// telefonon gombnyomásra, az állóképről), a végén visszaáll a képre. Kulcs: a FLEET mappa-azonosítója. CAR_HERO: külön fejléckép az autóoldalra (ha nincs, az első fotó).
// Egy film több részből is állhat (tömb): a részek egymás után, megszakítás nélkül mennek le. Erre akkor van szükség, ha az eredeti,
// újratömörítés nélküli fájl nagyobb 25 MB-nál (a tárhely fájlonkénti korlátja) — a vágás ilyenkor a film egy snittjénél legyen. Most egyik autó sem használja.
const CAR_VIDEO = { '5569': '/vip/sf90/sf90-intro.mp4', '5538': '/vip/812/812-intro-2.mp4', '5680': '/vip/targa/targa-intro.mp4', '4946': '/vip/amggtr/amggtr-intro.mp4', '5706': '/vip/296/296-intro-2.mp4', '5628': '/vip/roma/roma-intro.mp4', '5532': '/vip/gts/gts-intro.mp4', '5623': '/vip/m3/m3-intro.mp4' };
const CAR_HERO = { '5569': '/vip/sf90/sf90-hero.jpg', '5538': '/vip/812/812-wide.jpg', '5680': '/vip/targa/targa-wide.jpg', '4946': '/vip/amggtr/amggtr-wide.jpg', '5706': '/vip/296/296-cover-2.jpg', '5628': '/vip/roma/roma-cover.jpg', '5532': '/vip/gts/gts-cover.jpg', '5623': '/vip/m3/m3-cover.jpg' };
// Az autóoldal galériáját (és a fotónézegetőt) nyitó rövid videó autónként; poster: a csempén látszó állókép.
const CAR_GAL_VIDEO = {
  '5569': { src: '/vip/sf90/sf90-lights.mp4', poster: '/vip/sf90/sf90-lights.jpg' },
  '5538': { src: '/vip/812/812-lights.mp4', poster: '/vip/812/812-lights.jpg' },
  '5680': { src: '/vip/targa/targa-lights.mp4', poster: '/vip/targa/targa-lights.jpg' },
  '4946': { src: '/vip/amggtr/amggtr-lights.mp4', poster: '/vip/amggtr/amggtr-lights.jpg' },
  '5706': { src: '/vip/296/296-lights.mp4', poster: '/vip/296/296-lights.jpg' },
  '5628': { src: '/vip/roma/roma-lights.mp4', poster: '/vip/roma/roma-lights.jpg' },
  '5532': { src: '/vip/gts/gts-lights.mp4', poster: '/vip/gts/gts-lights.jpg' },
  '5623': { src: '/vip/m3/m3-lights.mp4', poster: '/vip/m3/m3-lights.jpg' },
};
const CAR_ABOUT = (name, cat, price) => `${name}: ${cat === 'SUV' ? cat : cat.toLowerCase()} a CarAdvance VIP flottájából, napi, hétvégi vagy heti bérlésre. Minden bérlésben napi 200 km benne van${price ? ', az árak áfával értendők' : ''}. ${price ? 'A végleges árat' : 'Az árat'}, a kauciót és a feltételeket a személyes, írásos ajánlat tartalmazza; az autót a telephelyünkön vagy egy egyeztetett helyszínen veheted át.`;
const CAR_PAGE = ix => {
  const [name, cat, price, we, wk, specs, id, imgs] = FLEET[ix];
  const n = NOPHOTO[id] ? 0 : imgs.length, brand = BRAND(name), vid = CAR_VIDEO[id];
  const gv = n ? CAR_GAL_VIDEO[id] : null, all = n + (gv ? 1 : 0), bigN = [0, 4, 2][all % 3];
  const pr = (l, v) => `<div><span>${l}</span><b>${eur(v)}<small class="vp-huf" data-eur="${v}" hidden></small></b></div>`;
  return `<main id="ca-vipp" class="vp-carpage" data-dm-skip="1">
<section class="vc-hero">${vid ? VIP_HERO_AUTO : ''}
  <div class="vc-hero-media">${n ? `${CAR_COVER[id] ? `<picture><source media="(max-width:700px)" srcset="${CAR_COVER[id]}">` : ''}<img src="${CAR_HERO[id] || IMG(id, imgs[0], 1920)}" alt="${name}" width="1920" height="${CAR_HERO[id] ? 1086 : 1280}" fetchpriority="high" decoding="async">${CAR_COVER[id] ? '</picture>' : ''}` : `<div class="vc-hero-np"><b>${brand}</b>Fotó hamarosan</div>`}${vid ? [].concat(vid).map((v, i) => `<video class="vc-hero-video" src="${v}" muted playsinline preload="none" hidden aria-label="${name} – bemutatóvideó${i ? ' (' + (i + 1) + '. rész)' : ''}"></video>`).join('') : ''}</div>
  <div class="vp-wrap vc-hero-in">
    <nav class="vc-crumb" aria-label="Morzsamenü"><a href="/vip/#flotta">VIP flotta</a><span aria-hidden="true">›</span><span>${brand}</span><span aria-hidden="true">›</span><span aria-current="page">${name}</span></nav>
    <div class="vc-hero-btns">${vid ? `<button type="button" class="vp-btn vp-ghost vc-play" aria-pressed="false">${svg('<path d="M8 5.5v13l10.5-6.5z"/>', 17)}${svg('<path d="M7 7h10v10H7z"/>', 17)}<span>Videó<span class="vc-x"> lejátszása</span></span></button>` : ''}${all > 1 ? `<button type="button" class="vp-btn vp-ghost vc-view">${svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', 17)}<span>Képek<span class="vc-x"> megtekintése</span> (${all})</span></button>` : ''}</div>
  </div>
</section>${vid ? VIP_HERO_JS : ''}
<section class="vp-sec vc-body"><div class="vp-wrap vc-cols">
  <div class="vc-head">
    <div class="vp-ey">${brand} · ${cat}</div>
    <h1>${name}</h1>
    <p class="vc-var">${SHORT(cat, specs)}</p>
  </div>
  <aside class="vc-buy" aria-label="Ajánlatkérés">
    <p class="vc-av${AVAIL[id] ? ' later' : ''}"><i></i>${AVTXT(id)}</p>
    <div class="vc-prices">${price ? pr('Napidíj', price) + pr('Hétvége', we) + pr('Egy hét', wk) : '<div><span>Napidíj</span><b>Ár kérésre</b></div>'}</div>
    <a class="vp-btn vp-gold" href="/vip/?car=${encodeURIComponent(name)}#foglalas">Ajánlatot kérek erre az autóra</a>
    <div class="vc-contact"><a href="tel:${TEL}">${svg(IC.phone, 17)}${TELTXT}</a><a href="${WA}" target="_blank" rel="noopener">WhatsApp</a></div>
    <p class="vc-note">Az árak áfával értendők. A kaucióról és a feltételekről a személyes ajánlatban írunk.</p>
  </aside>
  <div class="vc-main">
    <div class="vc-block"><h2>Áttekintés</h2><p>${CAR_ABOUT(name, cat, price)}</p></div>
    <div class="vc-block"><h2>Minden bérlésben</h2><ul class="vc-incs">${HOW_INC.map(([t, d]) => `<li>${CHK}<b>${t}</b><span>${d}</span></li>`).join('')}</ul></div>
    <div class="vc-block"><h2>Adatok</h2><dl class="vc-spec">${ROWS(cat, specs).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>
  </div>
</div></section>
${all > 1 ? `<section class="vp-sec vc-galsec"><div class="vp-wrap"><div class="vp-ey">Galéria</div><h2>${n} fotó${gv ? ' és 1 videó' : ''}</h2><div class="vc-gal vc-gal-r${all % 3}">${gv ? `<button type="button" class="vc-g vc-g-v" data-video="${gv.src}" aria-label="${name} – videó nagyban"><img src="${gv.poster}" data-big="${gv.poster}" alt="${name} – videó" loading="lazy" decoding="async" width="1280" height="720"><span class="vc-g-pl" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span></button>` : ''}${imgs.map((f, i) => { const big = i + (gv ? 1 : 0) < bigN; return `<button type="button" class="vc-g" aria-label="${name} – ${i + 1}. fotó nagyban"><img src="${IMG(id, f, big ? 1200 : 828)}" data-big="${IMG(id, f, 1920)}" alt="${name} – ${i + 1}. fotó" loading="lazy" decoding="async" width="${big ? 1200 : 828}" height="${big ? 800 : 552}"></button>`; }).join('')}</div></div></section>` : ''}
<section class="vp-sec vc-backsec"><div class="vp-wrap"><a class="vc-back" href="/vip/#flotta">← Vissza a VIP flottához</a></div></section>
${all > 1 ? `<div class="vc-lb" id="vc-lb" hidden role="dialog" aria-modal="true" aria-label="Fotónézegető"><div class="vc-lb-top"><b>${name}</b><span class="vc-lb-n"></span><button type="button" class="vc-lb-x" aria-label="Bezárás">${svg('<path d="M6 6l12 12M18 6 6 18"/>', 22)}</button></div><div class="vc-lb-track"></div><button type="button" class="vc-lb-p" aria-label="Előző">${svg('<path d="m15 6-6 6 6 6"/>', 24)}</button><button type="button" class="vc-lb-nx" aria-label="Következő">${svg('<path d="m9 6 6 6-6 6"/>', 24)}</button></div>` : ''}
</main>` + VIP_CAR_JS;
};

function make(tpl, slug, title, desc, main, css, extraHtmlAttr) {
  let t = tpl
    .replace(/<link rel="canonical"[^>]*>\s*/g, '')
    .replace(/<link rel="alternate" hreflang[^>]*>\s*/g, '')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, '')
    .replace(/<meta property="og:(url|title|description)"[^>]*>\s*/g, '')
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${desc}">`)
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/<head>/, `<head><link rel="canonical" href="${SITE}/${slug}/"><meta property="og:url" content="${SITE}/${slug}/"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}">`)
    .replace(/<main[\s>][\s\S]*?<\/main>/, () => main)
    .replace('</head>', css + '</head>')
    .replace(/(<a[^>]*href="\/impresszum\/?")\s+aria-current="page"/g, '$1')
    .replace(/(class="langopt" href=")(\/(?:[a-z]{2}\/)?)impresszum\/"/g, '$1$2"')
    .replace(/(href="https:\/\/www\.caradvance\.(?:sk|cz)\/)impresszum\/"/g, '$1"');
  if (extraHtmlAttr) t = t.replace(/<html\b/, '<html ' + extraHtmlAttr);
  const dir = path.join(DIST, slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), t);
}

function run() {
  const tplF = ['impresszum', 'adatkezeles', 'aszf'].map(d => path.join(DIST, d, 'index.html')).find(f => fs.existsSync(f));
  if (!tplF) return 'nincs sablon oldal — kihagyva';
  const tpl = fs.readFileSync(tplF, 'utf8');
  if (!/<html[^>]*lang="hu"/.test(tpl) || (tpl.match(/<main[\s>]/g) || []).length !== 1) return 'a sablon nem megfelelő — kihagyva';
  make(tpl, 'cegeknek', 'Cégeknek — Benchmark, rendezvények, céges bérlet | CarAdvance',
    'Benchmark: bármely autó beszerzése tesztre, összehasonlításra és rendezvényekre, bérelve vagy megvásárolva. Autós céges rendezvények, céges tartós bérlet.', CORP, CORP_CSS);
  make(tpl, 'vip', 'VIP luxusautó-bérlés — CarAdvance',
    'Privát luxusautó-bérlés: sport- és luxusautók napi bérlésre, személyes kapcsolattartóval és egyedi ajánlattal.', VIP, VIP_CSS + VIP_MONO + VIP_MAIN + VIP_SHOW + VIP_SUB_CSS + VIP_GRID + VIP_RSV, 'data-vip="1"');
  make(tpl, 'vip/hogyan-mukodik', 'Hogyan működik a VIP luxusautó-bérlés? — CarAdvance',
    'A VIP luxusautó-bérlés menete öt lépésben: autóválasztás, ajánlatkérés, személyes egyeztetés, írásos ajánlat és átvétel.', VIP_HOW, VIP_CSS + VIP_MONO + VIP_MAIN + VIP_SUB_CSS, 'data-vip="1"');
  make(tpl, 'vip/gyakori-kerdesek', 'VIP luxusautó-bérlés – gyakori kérdések — CarAdvance',
    'Gyakori kérdések a VIP luxusautó-bérlésről: bérlési idő, díjak, napi 200 km, kaució, átvétel és ajánlatkérés.', VIP_FAQP, VIP_CSS + VIP_MONO + VIP_MAIN + VIP_SUB_CSS, 'data-vip="1"');
  FLEET.forEach(([name, cat, , , , specs], ix) => make(tpl, 'vip/flotta/' + SLUG[ix], name + ' bérlés — CarAdvance VIP',
    name + ' bérlése napi, hétvégi vagy heti díjjal: ' + SHORT(cat, specs) + '. Napi 200 km, áfás árak, személyes kapcsolattartó.', CAR_PAGE(ix),
    VIP_CSS + VIP_MONO + VIP_MAIN + VIP_SUB_CSS + VIP_RSV_CSS + VIP_CAR_CSS + VIP_RSV_ON, 'data-vip="1"'));
  return 'kész: /cegeknek/, /vip/, /vip/hogyan-mukodik/, /vip/gyakori-kerdesek/, ' + FLEET.length + ' VIP autóoldal (/vip/flotta/…) (sablon: ' + path.relative(DIST, tplF) + ')';
}
try { console.log('[hu-pages] ' + run()); } catch (e) { console.log('[hu-pages] hiba: ' + (e && e.message || e)); }
