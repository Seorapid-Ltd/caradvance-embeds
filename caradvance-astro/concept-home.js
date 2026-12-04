/* Design-koncepció főoldal (sandbox) — a caradvance-design-concept.html felépítése a VALÓDI tartalommal.
   Csak ha a <html> ca-concept osztályú (?koncepcio=ki → kimarad). A koncepció-blokkokat az oldal meglévő
   elemeiből építi (valódi autók, lépések, linkek), az eredeti blokkokat elrejti vagy átrendezi; semmit nem töröl. */
(function () {
  var d = document, H = d.documentElement;
  if (!H.classList.contains('ca-concept')) return;
  function el(tag, cls, html) { var e = d.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function txt(root, sel) { var e = root && root.querySelector(sel); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function head(eyebrow, title, right) {
    return '<div class="cc-head"><div><div class="cc-eyebrow">' + eyebrow + '</div><h2 class="cc-h2">' + title + '</h2></div>' + (right || '') + '</div>';
  }

  function cars(tries) {
    /* 5. kiemelt autók — a valódi eladó autókból (az első három fotós) */
    var items = [].slice.call(d.querySelectorAll('#cw-elado .cw-item a.card')).filter(function (a) { return a.querySelector('.media img'); }).slice(0, 3);
    if (!items.length) { if ((tries = (tries || 0) + 1) < 40) setTimeout(function () { cars(tries); }, 250); return; }
    {
      var list = items.map(function (a) {
        var img = a.querySelector('.media img');
        var price = txt(a, '.price') || 'Ár kérésre';
        var meta = [txt(a, '.cond'), txt(a, '.year'), txt(a, '.specs')].filter(Boolean).join(' · ');
        return '<a class="cc-car" href="' + esc(a.getAttribute('href')) + '"><div class="cc-car-img"><img src="' + esc(img.getAttribute('src')) + '" alt="' + esc(img.getAttribute('alt')) + '" loading="lazy" referrerpolicy="no-referrer"><span class="cc-badge">Azonnal elérhető</span></div>' +
          '<div class="cc-car-data"><h3>' + esc(txt(a, '.title')) + '</h3><div class="cc-car-meta">' + esc(meta) + '</div><div class="cc-car-price"><b>' + esc(price) + '</b><span class="cc-link">Részletek →</span></div></div></a>';
      }).join('');
      var home = d.getElementById('cc-home'); if (!home || d.getElementById('cc-cars')) return;
      var sec = el('section', 'cc-sec', head('Friss kínálat', 'Kiemelt autóink', '<a class="cc-link" href="/autoink/">Összes autó megtekintése →</a>') + '<div class="cc-car-grid">' + list + '</div>'); sec.id = 'cc-cars'; home.appendChild(sec);
      var ak = d.getElementById('autoink'); if (ak) ak.classList.add('cc-hide');
    }

  }

  function build() {
    var hero = d.querySelector('section.hero');
    if (!hero || d.getElementById('cc-home')) return;

    /* 1. hero: felső felirat, harmadik gomb, pipás sor */
    var inner = hero.querySelector('.inner'), h1 = inner && inner.querySelector('h1');
    if (h1) {
      h1.parentNode.insertBefore(el('div', 'cc-eyebrow cc-hero-eb', 'Prémium autók Németországból · 2003 óta'), h1);
      var row = inner.querySelector('.cta-row');
      if (row) {
        var btns = row.querySelectorAll('a.btn');
        var imp = el('a', 'btn btn-white cc-ghost', 'Autó import'); imp.href = '/auto-rendeles/';
        if (btns[1]) row.insertBefore(imp, btns[1]); else row.appendChild(imp);
        if (btns[0] && !btns[0].querySelector('.cc-arr')) btns[0].insertAdjacentHTML('beforeend', ' <span class="cc-arr">→</span>');
        row.insertAdjacentElement('afterend', el('div', 'cc-trust', '<span>23 év a német autópiacon</span><span>Bevizsgált autók</span><span>Személyes kapcsolattartó</span>'));
      }
    }

    var home = el('div', '', ''); home.id = 'cc-home';

    /* 2. statisztika-sáv */
    home.appendChild(el('div', 'cc-stats',
      '<div class="cc-stat"><b>23 év</b><small>német piaci tapasztalat</small></div>' +
      '<div class="cc-stat"><b>5 000+</b><small>átadott prémium autó</small></div>' +
      '<div class="cc-stat"><b>1 év</b><small>szavatosság importált autókra</small></div>' +
      '<div class="cc-stat"><b>5,0 ★</b><small>ügyfélértékelés a Google-on</small></div>'));

    /* 3. négy szolgáltatás */
    var svc = [
      ['01 / BÉRLÉS', 'Prémium autóbérlés', 'VIP napi bérlés vagy rugalmas tartós bérlet.', '/tartos-berlet/'],
      ['02 / VÁSÁRLÁS', 'Megvásárolható autók', 'Bevizsgált autók, átlátható ár és finanszírozás.', '/autoink/'],
      ['03 / IMPORT', 'Autó Németországból', 'Kereséstől a kulcsrakész átadásig.', '/auto-rendeles/'],
      ['04 / ELADÁS', 'Eladjuk az autódat', 'Professzionális értékesítés bizományban.', '/eladom/']
    ];
    var s1 = el('section', 'cc-sec', head('Amiben segítünk', 'Egy csapat, négy autós megoldás.', '<p class="cc-side">Válaszd ki a célod, és a hozzá tartozó oldal már az első képernyőn megmutatja a következő lépést.</p>') +
      '<div class="cc-svc-grid">' + svc.map(function (s) {
        return '<a class="cc-svc" href="' + s[3] + '"><span class="cc-n">' + s[0] + '</span><div><h3>' + s[1] + '</h3><p>' + s[2] + '</p></div><span class="cc-arrow">↗</span></a>';
      }).join('') + '</div>');
    home.appendChild(s1);

    /* 4. folyamat — a valódi „Így dolgozunk” lépésekből */
    var miert = d.getElementById('miert');
    var steps = miert ? [].slice.call(miert.querySelectorAll('.values-grid > .card')) : [];
    if (steps.length) {
      var j = el('section', 'cc-sec cc-journey', head('Egyszerűen, végig veled', esc(txt(miert, '.sec-title')) || 'Így dolgozunk', '<a class="cc-link" href="/beszerzesi-folyamat/">Ismerd meg a folyamatot →</a>') +
        '<div class="cc-jgrid cc-j' + steps.length + '">' + steps.map(function (c, i) {
          return '<div class="cc-step"><b>' + (i < 9 ? '0' : '') + (i + 1) + '</b><h3>' + esc(txt(c, 'h3')) + '</h3><p>' + esc(txt(c, 'p')) + '</p></div>';
        }).join('') + '</div>');
      home.appendChild(j);
      miert.classList.add('cc-hide');
    }

    hero.insertAdjacentElement('afterend', home);
    var st = d.querySelector('body > .stats'); if (st) st.classList.add('cc-hide');

    /* 6. a többi valódi blokk a rács után, a kérdés-sor a lábléc előtt */
    var foot = d.querySelector('footer.cafoot');
    var cta = el('section', 'cc-sec cc-slim', '<div class="cc-faq-row"><b>Kérdésed van vagy személyre szabott ajánlatot kérnél?</b><a class="cc-link" href="/kapcsolat/">Beszéljünk →</a></div>');
    if (foot) foot.parentNode.insertBefore(cta, foot);
    cars(0);
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', build); else build();
})();
