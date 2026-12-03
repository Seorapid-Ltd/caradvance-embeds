/* Új főoldal-megjelenés (előnézet) — csak ha a <html> look-uj osztályú (?look=uj).
   A meglévő tartalomból (szövegek, linkek, GYIK, vélemények, autólisták) rakja össze az új elrendezést;
   a régi szakaszok elrejtve maradnak a DOM-ban, a működő elemeket (GYIK, gombok, térkép) áthelyezi. */
(function () {
  var H = document.documentElement;
  if (!H.classList.contains('look-uj')) return;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function txt(e) { return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var I = '/look-uj/';
  var ARW = ' <i>›</i>';

  function build() {
    if (H.getAttribute('data-lu-built')) return; H.setAttribute('data-lu-built', '1');
    var hero = $('section.hero'), autoink = $('#autoink');
    if (!hero || !autoink) return;
    var svc = $('#szolgaltatasok'), miert = $('#miert'), ai = $('#ai-autokereso'), rol = $('#rolunk'),
      rev = $('#velemenyek'), gyik = $('#gyik'), cta = $('#ca-cta'), con = $('#ca-contact');

    /* 1. logósáv a nyitórész után */
    var strip = el('<section class="lu lu-strip"><div class="w lu-rvl"><div class="grp"><span class="ey">Ahol hirdetünk</span><img src="' + I + 'mobile-de.webp" alt="mobile.de" class="md"><img src="' + I + 'hasznaltauto-hu-logo-sotet.svg" alt="Használtautó.hu" class="md"></div><span class="sep"></span><div class="grp"><span class="ey">Márkáink</span><img src="/bl-bmw-dark.webp" alt="BMW" class="sm"><img src="/bl-mercedes-dark.webp" alt="Mercedes-Benz" class="sm"><img src="/bl-audi-dark.webp" alt="Audi"><img src="/brand-porsche.png" alt="Porsche" class="sm"><img src="/bl-mini-dark.webp" alt="MINI"><img src="/bl-vw-dark.webp" alt="Volkswagen" class="sm"><img src="/bl-cupra-dark.webp" alt="CUPRA" class="sm"><img src="/bl-hyundai-dark.webp" alt="Hyundai"></div></div></section>');
    /* sorrend: nyitóvideó → autóink → logósáv → autó Németországból */
    hero.parentNode.insertBefore(autoink, hero.nextSibling);
    autoink.parentNode.insertBefore(strip, autoink.nextSibling);

    /* 2. széles kép — autórendelés Németországból (a #miert filmes blokkjából) */
    var fl = miert && $('.cav-fl-txt', miert), filmBtn = miert && $('.cav-btn[data-cav-film]', miert);
    if (fl) {
      var ul = $$('.cav-ul li', fl).map(function (li) { return '<li>' + li.innerHTML + '</li>'; }).join('');
      var sx = el('<section class="lu lu-sx" id="lu-sx"><div class="stick"><div class="box"><div class="img" id="lu-sxImg"><img src="' + I + 'm4cs.webp" alt="Autó rendelés Németországból — kulcsrakészen" loading="lazy"><div class="cap" id="lu-sxCap"><h3>Megkeressük, behozzuk, honosítjuk — te csak a kulcsot veszed át.</h3>' + (filmBtn ? '<button type="button" class="btn dark" id="lu-film">▶ Megnézem a filmet · ' + esc(txt($('.cav-dur', filmBtn)) || '1:11') + '</button>' : '<a class="btn dark" href="/auto-rendeles/">Autót rendelek' + ARW + '</a>') + '</div></div><div class="txt" id="lu-sxTxt"><span class="ey">' + esc(txt($('.cav-eb', fl))) + '</span><h2>' + esc(txt($('.cav-h', fl))) + '</h2><ul>' + ul + '</ul></div></div></div></section>');
      strip.parentNode.insertBefore(sx, strip.nextSibling);
      var fb = $('#lu-film', sx); if (fb) fb.addEventListener('click', function () { filmBtn.click(); });
    }

    /* 3. szolgáltatások — szólista, görgetésre váltó képpel */
    if (svc) {
      var cards = $$('.svc', svc);
      var W = ['Bérlés', 'Vásárlás', 'Import', 'Eladás'], P = ['own_berles.webp', 'own_mini.webp', 'w_import43.webp', 'm2lime43.webp'], C = ['cut', '', '', ''];
      var words = '', desc = '', pics = '';
      /* SEO: a régi kártyák belső linkjei (az élő oldalon is megvannak) — kis linksorként a gomb alatt */
      var MORE = [
        [['/berlesi-folyamat/', 'Autóbérlés folyamata'], ['/berles-elonyei/', 'Autóbérlés előnyei'], ['/beszerzesi-folyamat/', 'Új autó bérlésre']],
        [['/egyedi-auto-rendeles/', 'Egyedi autórendelés'], ['/finanszirozas-lizing/', 'Finanszírozás és lízing'], ['/vasarlas-elonyei/', 'Vásárlás előnyei']],
        [['/beszerzesi-folyamat/', 'Beszerzés és honosítás'], ['/elonyok/', 'Az import előnyei'], ['/egyedul-vagy-velunk/', 'Egyedül vagy velünk?']],
        [['/bizomanyos/', 'Eladó bizományos autóink'], ['/ertekesitesi-folyamat/', 'Bizományos értékesítés folyamata'], ['/jotekonysag/', 'Jótékonyság']]
      ];
      cards.slice(0, 4).forEach(function (c, k) {
        var a = $('a.btn', c), p = $('p', c), img = $('img', c);
        var alt = img ? img.getAttribute('alt') : '';
        words += '<span' + (k ? '' : ' class="on"') + '>' + W[k] + '</span>';
        desc += '<div' + (k ? '' : ' class="on"') + '><img src="' + I + P[k] + '" alt="' + esc(alt) + '" class="' + C[k] + '" loading="lazy"><h3 class="ey">' + esc(txt($('h3', c)) || txt($('.tag', c))) + '</h3><p>' + (p ? p.innerHTML : '') + '</p>' + ($('ul', c) ? '<ul class="lu-pts">' + $$('ul li', c).map(function (li) { return '<li>' + esc(txt(li)) + '</li>'; }).join('') + '</ul>' : '') + (a ? '<a class="btn dark" href="' + a.getAttribute('href') + '">' + esc(txt(a).replace(/\s*→\s*$/, '')) + ARW + '</a>' : '') + (MORE[k] ? '<nav class="lu-more" aria-label="' + esc(W[k]) + ' — bővebben">' + MORE[k].map(function (m) { return '<a href="' + m[0] + '">' + esc(m[1]) + '</a>'; }).join('') + '</nav>' : '') + '</div>';
        pics += '<img src="' + I + P[k] + '" alt="' + esc(alt) + '" class="' + C[k] + (k ? '' : ' on') + '" loading="lazy">';
      });
      var wl = el('<section class="lu lu-wl" id="lu-wl"><div class="stick"><div class="card"><h2 class="ey">' + esc(txt($('.eyebrow', svc))) + ' · ' + esc(txt($('.sec-title', svc))) + '</h2><div class="words">' + words + '</div><div class="desc">' + desc + '</div></div><div class="pics">' + pics + '</div></div></section>');
      (ai || svc).parentNode.insertBefore(wl, ai || svc);
      svc.classList.add('lu-old');
    }

    /* 4. AI-kereső — teljes szélességű kép, szöveg bal felül (a meglévő szakasz átalakítva, a gombok működnek) */
    if (ai) {
      ai.classList.add('lu-studio');
      ai.insertBefore(el('<div class="lu-ph"><img src="' + I + 'studio.webp" alt="Narancssárga BMW M3 menet közben" id="lu-stImg" loading="lazy"></div>'), ai.firstChild);
      var chips = $('.cav-chips', ai);
      if (chips) {
        var f = el('<form class="lu-field" role="search"><input type="text" name="q" placeholder="Milyen autót keresel?" aria-label="Milyen autót keresel?" autocomplete="off"><button type="submit" class="btn red">Keresés</button></form>');
        chips.parentNode.insertBefore(f, chips);
        /* ugyanaz a kereső nyílik meg, mint a menü nagyítójával — a beírt szöveggel, élő találatokkal */
        var openS = function (q) {
          if (window.caSearchOpen) window.caSearchOpen(q);
          else { var b = document.querySelector('[data-ca-search]'); if (b) b.click(); }
        };
        f.addEventListener('submit', function (e) { e.preventDefault(); openS(f.q.value.trim()); f.q.value = ''; });
        f.q.addEventListener('focus', function () { var q = f.q.value; f.q.value = ''; f.q.blur(); openS(q); });
        /* a gyors gombok olyan kérdést adjanak, amire eladó autók jönnek */
        $$('.cav-chip', chips).forEach(function (c) { if (/családi/i.test(c.textContent)) c.textContent = '„Eladó családi SUV”'; });
        chips.addEventListener('click', function (e) {
          var c = e.target.closest('.cav-chip'); if (!c) return;
          e.preventDefault(); e.stopPropagation();
          openS(c.textContent.replace(/[„”"“]/g, '').trim());
        }, true);
      }
    }

    /* 5. sötét blokk — saját kínálat, számok, ajánlatkérés (a #ca-cta gombjai áthelyezve) */
    var rate = txt($('.rev-summary b', rev)) || '5,0';
    var allSale = $$('a.ca-all').map(txt).filter(function (t) { return /eladó/i.test(t); })[0] || '';
    var nSale = (allSale.match(/\((\d+)\)/) || [])[1];
    var ds = el('<section class="lu lu-dark"><h2 class="ey lu-rvl">Miért a CarAdvance?</h2><p class="lu-big lu-rvl">Számokban.</p><div class="stats lu-rvl"><div><b>23 év</b><span>Megbízható partner — a Caradvance GmbH 2003 óta</span></div><div><b>5000+</b><span>Eladott prémium autó, elégedett ügyfelekkel</span></div><div><b>Prémium</b><span>Kedvezőbb áraink a prémium márkákhoz</span></div><div><b>' + esc(rate) + ' ★</b><span>Kiváló Google-értékelés</span></div></div><div class="end lu-rvl"></div></section>');
    var end = $('.end', ds);
    if (cta) {
      end.innerHTML = '<h2 class="ey">' + esc(txt($('h2', cta))) + '</h2><p>' + esc(txt($('p', cta))) + '</p>';
      var bt = $('.ca-cta-btns', cta); if (bt) end.appendChild(bt);
      var alt2 = $('.ca-cta-alt', cta); if (alt2) end.appendChild(alt2);
      cta.classList.add('lu-old');
    }
    (ai || autoink).parentNode.insertBefore(ds, (ai || autoink).nextSibling);

    /* 6. Rólunk — idézet, két kép, támogatottak, értékek, lépések (a #rolunk és a #miert tartalmából) */
    if (rol) {
      var lead = $('.ca-lead', rol), q = $('.ca-q', rol);
      var vals = $$('.ca-vrow p', rol).map(function (p) { var b = $('b', p), s = $('span', p); return '<div><h3>' + esc(txt(b)) + '</h3><p>' + esc(txt(s)) + '</p></div>'; }).join('');
      var steps = miert ? $$('.values-grid .value', miert).map(function (v, k) { return '<div><small>0' + (k + 1) + (k ? '' : ' · <b class="lu-h2s">Így dolgozunk</b>') + '</small><h3>' + esc(txt($('h3', v))) + '</h3><p>' + esc(txt($('p', v))) + '</p></div>'; }).join('') : '';
      var orgs = $$('.org-list img', rol).map(function (i) { return '<img src="' + I + 'org' + i.getAttribute('src').replace(/\.(png|jpe?g)$/,'.webp') + '" alt="' + esc(i.getAttribute('alt')) + '" loading="lazy">'; }).join('');
      var ch = $('#jotekonysag', rol), chP = ch && $('p', ch);
      var about = el('<section class="lu lu-about" id="lu-rolunk"><div class="st lu-rvl"><span class="ey">Rólunk · Kik vagyunk?</span><h2>' + (q ? esc(txt(q)) : '') + ' <em>2003 óta a német autópiac megbízható szereplője.</em></h2><p>' + (lead ? lead.innerHTML : '') + '</p><div class="lu-mission"><h3 class="ey">Küldetésünk</h3><p>Minden autó mögött álljon valódi előélet, minden ügylet mögött valódi felelősségvállalás — és minden eladásból jusson valami vissza a közösségnek is.</p></div></div><div class="trio"><div class="lu-rvl"><div class="media"><img src="' + I + 'm2lime2.webp" alt="Személyes tanácsadás autóvásárlásnál" loading="lazy"></div><h3>Az első kérdéstől az átadásig veled vagyunk — <strong>nincs apró betű</strong>, nincs rejtett költség.</h3><a class="btn dark" href="/miert-mi/">Tudj meg többet rólunk' + ARW + '</a></div><div class="lu-rvl"><div class="media"><img src="' + I + 'm3green.webp" alt="Jótékonyság — közös ügy" loading="lazy"></div><h3>Minden eladott autóval jót teszünk — a jutalék <strong>30%-át</strong> magyar nonprofit szervezeteknek ajánljuk fel.</h3><a class="btn dark" href="/jotekonysag/">Tegyünk jót együtt' + ARW + '</a></div></div><div class="lu-charity lu-rvl"><span class="ey">Akiket támogatunk</span><div class="row">' + orgs + '</div></div><h2 class="ey lu-vh lu-rvl">Értékeink · Amiben hiszünk</h2><div class="vals lu-rvl">' + vals + '</div><div class="steps lu-rvl">' + steps + '</div></section>');
      rol.parentNode.insertBefore(about, rol);
      rol.classList.add('lu-old');
      if (miert) miert.classList.add('lu-old');
    }

    /* 7. Vélemények */
    if (rev) {
      var qs = $$('.rev-card', rev).map(function (c) { var w = $('.who', c); return '<div class="lu-rvl"><p>„' + esc(txt($('p', c))) + '”</p><b>' + esc(txt($('b', w))) + ' <span>· ' + esc(txt($('span', w))) + '</span></b></div>'; }).join('');
      var ga = $('.rev-foot a', rev), gnote = $('.rev-foot', rev);
      var G = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9h-4v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.6V6.7h-4a12 12 0 0 0 0 10.8l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A11.9 11.9 0 0 0 1.4 6.7l4 3.1C6.3 6.9 8.9 4.8 12 4.8z"/></svg>';
      var noteT = gnote ? txt(gnote.firstChild && gnote.firstChild.nodeType === 3 ? gnote.firstChild : null) : '';
      var rv = el('<section class="lu lu-rv" id="lu-velemenyek"><h2 class="ey lu-rvl">' + esc(txt($('.sec-title', rev))) + '</h2><div class="sc lu-rvl">' + esc(rate) + ' ★</div><p class="lu-rvl"><span class="gline">' + G + 'Google-értékelés · valódi vélemények</span></p><div class="q">' + qs + '</div>' + (noteT ? '<p class="lu-rvl note2">' + esc(noteT) + '</p>' : '') + (ga ? '<p class="lu-rvl" style="margin-top:16px"><a class="lnk" href="' + ga.getAttribute('href') + '" target="_blank" rel="noopener">' + esc(txt(ga)) + '</a></p>' : '') + '</section>');
      rev.parentNode.insertBefore(rv, rev);
      rev.classList.add('lu-old');
    }

    /* 8. GYIK — kép bal oldalt, a valódi kérdések (és a SEO-szöveg) áthelyezve */
    if (gyik) {
      var faq = el('<section class="lu lu-faq" id="lu-gyik"><div class="w"><div class="media"><img src="' + I + 'jegyzet.webp" alt="Jegyzetfüzet tollal és kávéval" loading="lazy"></div><div class="col lu-rvl"><span class="ey">' + esc(txt($('.eyebrow', gyik))) + '</span><h2 class="lu-faqh">Gyakori kérdések</h2></div></div><div class="w lu-morew"></div></section>');
      var col = $('.col', faq), seoH = $('.ca-seo-h', gyik), list = $('.faq-list', gyik), btn = $('.ca-faq-btn', gyik), more = $('details.ca-more', gyik);
      if (seoH) { seoH.classList.add('lu-seoh'); col.appendChild(seoH); }
      if (list) col.appendChild(list);
      if (btn) col.appendChild(btn);
      $$('.faq-item summary', faq).forEach(function (s) { if (!$('i.lu-i', s)) s.insertAdjacentHTML('beforeend', '<i class="lu-i">›</i>'); });
      if (more) { more.classList.add('lu-more'); $('summary', more).insertAdjacentHTML('beforeend', '<i class="lu-i">›</i>'); $('.lu-morew', faq).appendChild(more); }
      gyik.parentNode.insertBefore(faq, gyik);
      gyik.classList.add('lu-old');
    }

    /* 9. Kapcsolat — import igazgató és finanszírozás sorral kiegészítve */
    if (con) {
      con.classList.add('lu-contact');
      var cc = $('.cc-cards', con);
      if (cc && !$('.lu-cc-x', cc)) {
        cc.insertAdjacentHTML('beforeend', '<a class="cc-card lu-cc-x" href="tel:+36302146989"><span class="cc-ic"></span><span><small>Import igazgató</small><b>Tóth Károly · +36 30 214 6989</b></span><em>→</em></a><a class="cc-card lu-cc-x" href="mailto:sales@caradvance.hu"><span class="cc-ic"></span><span><small>Finanszírozás</small><b>sales@caradvance.hu</b></span><em>→</em></a>');
      }
    }

    /* lábléc: sötét helyett világos — sötét logó */
    var fl2 = $('footer.cafoot .cafoot-brand img');
    if (fl2 && !H.classList.contains('ca-dark')) { fl2.setAttribute('data-lu-src', fl2.getAttribute('src')); fl2.setAttribute('src', '/caradvance-logo.webp'); }

    /* bizalmi sor a nyitócím alatt */
    var sub = $('.sub', hero);
    if (sub && !$('.lu-trust', hero)) sub.insertAdjacentHTML('afterend', '<p class="lu-trust"><span><b>★ ' + esc(rate) + '</b> Google</span><span><b>5000+</b> eladott autó</span><span><b>1 év</b> szavatosság</span></p>');

    /* telefonon kisebb nyitóvideó (1,7 MB a 6,7 MB helyett) */
    if (matchMedia('(max-width:900px)').matches) {
      var hv = $('video.video-bg', hero), so = hv && $('source', hv), M = I + 'hero-mobil.mp4';
      if (so) {
        if (so.getAttribute('data-src')) so.setAttribute('data-src', M);
        else if (so.getAttribute('src') && so.getAttribute('src').indexOf(M) < 0) { so.setAttribute('src', M); try { hv.load(); hv.play().catch(function () {}); } catch (e) {} }
      }
    }

    /* telefonon mindig látható gyors gombok */
    if (!$('#lu-bar')) {
      var offer = $('.lu-dark .ca-cta-btns .btn-red'), oh = offer ? offer.getAttribute('href') : '/autot-keresek/';
      document.body.insertAdjacentHTML('beforeend', '<div id="lu-bar"><a href="tel:+36302336060" class="b1">Hívás</a><a href="' + oh + '" class="b2">Ajánlatot kérek</a></div>');
      var bar = $('#lu-bar'), ft = $('footer.cafoot');
      var upd = function () { var show = scrollY > innerHeight * .6 && !(ft && ft.getBoundingClientRect().top < innerHeight); bar.classList.toggle('on', show); };
      addEventListener('scroll', upd, { passive: true }); upd();
    }

    motion();
  }

  /* görgetés: menü elrejtése, széles kép kinyílása, szólista váltása, finom parallax */
  function motion() {
    var sx = $('#lu-sx'), sxImg = $('#lu-sxImg'), sxTxt = $('#lu-sxTxt'), sxCap = $('#lu-sxCap');
    var wl = $('#lu-wl'), ws = wl ? $$('.words span', wl) : [], dsc = wl ? $$('.desc>div', wl) : [], ps = wl ? $$('.pics img', wl) : [];
    var st = $('#ai-autokereso'), stImg = $('#lu-stImg'), pz = $$('.lu-dark .pz');
    function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function prog(e) { var r = e.getBoundingClientRect(); return cl(-r.top / (r.height - innerHeight)); }
    var raf = 0;
    function tick() {
      raf = 0; var desk = innerWidth > 900;
      if (sx && sxImg) {
        if (desk) { var p = prog(sx), e = cl((p - .15) / .6); e = e * e * (3 - 2 * e); sxImg.style.width = 'calc(' + (50 + 50 * e) + '% - ' + (10 - 10 * e) + 'px)'; sxTxt.style.opacity = 1 - cl(e * 1.6); sxCap.style.opacity = cl((e - .75) / .25); }
        else { sxImg.style.width = ''; sxTxt.style.opacity = ''; }
      }
      if (wl && desk) { var q = prog(wl), i = Math.min(ws.length - 1, Math.floor(q * ws.length * .999)); [ws, dsc, ps].forEach(function (L) { L.forEach(function (x, k) { x.classList.toggle('on', k === i); }); }); }
      if (st && stImg && desk) { var r = st.getBoundingClientRect(), c = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; stImg.style.transform = 'translateY(' + (c * -7) + '%)'; }
      if (desk) pz.forEach(function (x) { var rr = x.getBoundingClientRect(), cc = (rr.top + rr.height / 2 - innerHeight / 2); x.style.transform = 'translateY(' + (cc * parseFloat(x.getAttribute('data-k'))) + 'px)'; });
      else pz.forEach(function (x) { x.style.transform = ''; });
    }
    function req() { if (!raf) raf = requestAnimationFrame(tick); }
    addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); tick();
    var rv = $$('.lu-rvl');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }); }, { threshold: .12 });
      rv.forEach(function (x) { io.observe(x); });
    } else rv.forEach(function (x) { x.classList.add('on'); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
