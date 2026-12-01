/* Freunde des OvMG – Website: Einblenden, Kopfzeile, Menü, Parallaxe, IBAN kopieren */
(function () {
  var doc = document.documentElement;
  if (/[?&]vorschau=1/.test(location.search)) doc.classList.add('vorschau');
  var ruhig = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Held einblenden, sobald Schriften bereit sind */
  var held = document.querySelector('.held');
  function heldStart() { if (held) requestAnimationFrame(function () { held.classList.add('da'); }); }
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(heldStart); setTimeout(heldStart, 900); } else { heldStart(); }

  /* Elemente beim Scrollen einblenden, Geschwister gestaffelt */
  var ziele = document.querySelectorAll('.auf, .vorhang');
  ziele.forEach(function (el) {
    var g = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.classList && c.classList.contains('auf'); });
    var i = g.indexOf(el);
    if (i > 0) el.style.transitionDelay = Math.min(i * 110, 440) + 'ms';
  });
  if ('IntersectionObserver' in window && !ruhig) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('da'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    ziele.forEach(function (el) { io.observe(el); });
  } else {
    ziele.forEach(function (el) { el.classList.add('da'); });
  }

  /* Kopfzeile, Fortschritt, Parallaxe */
  var kopf = document.querySelector('.kopf');
  var balken = document.querySelector('.fortschritt');
  var para = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  var tick = false;
  function scrollen() {
    tick = false;
    var y = window.scrollY || 0, vh = window.innerHeight;
    var h = doc.scrollHeight - vh;
    if (balken) balken.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
    if (kopf) kopf.classList.toggle('gescrollt', y > 24);
    if (!ruhig) para.forEach(function (img) {
      var r = img.parentNode.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var mitte = (r.top + r.height / 2 - vh / 2) / vh;
      img.style.transform = 'translate3d(0,' + (mitte * parseFloat(img.getAttribute('data-parallax')) * -100).toFixed(2) + '%,0)';
    });
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(scrollen); } }, { passive: true });
  window.addEventListener('resize', scrollen);
  scrollen();

  /* aktiver Menüpunkt */
  var links = Array.prototype.slice.call(document.querySelectorAll('.menue a[href^="#"]:not(.knopf), .toc a[href^="#"]'));
  if (links.length && 'IntersectionObserver' in window) {
    var abschnitte = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
    var sichtbar = new Map();
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) { sichtbar.set(e.target, e.isIntersecting ? e.intersectionRatio : 0); });
      var bester = null, wert = 0;
      sichtbar.forEach(function (v, k) { if (v > wert) { wert = v; bester = k; } });
      links.forEach(function (a) { a.classList.toggle('aktiv', !!bester && a.getAttribute('href') === '#' + bester.id); });
    }, { rootMargin: '-30% 0px -50% 0px', threshold: [0, 0.01, 0.25, 0.5, 1] });
    abschnitte.forEach(function (s) { io2.observe(s); });
  }

  /* mobiles Menü */
  var knopf = document.querySelector('.menue-knopf');
  if (knopf) {
    var schliessen = function () { document.body.classList.remove('menue-offen'); knopf.setAttribute('aria-expanded', 'false'); };
    knopf.addEventListener('click', function () {
      var offen = document.body.classList.toggle('menue-offen');
      knopf.setAttribute('aria-expanded', offen ? 'true' : 'false');
    });
    document.querySelectorAll('.menue a').forEach(function (a) { a.addEventListener('click', schliessen); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') schliessen(); });
  }

  /* IBAN kopieren */
  var toast = document.querySelector('.toast'), toastZeit;
  function melden(text) {
    if (!toast) return;
    toast.textContent = text; toast.classList.add('zeigen');
    clearTimeout(toastZeit); toastZeit = setTimeout(function () { toast.classList.remove('zeigen'); }, 2400);
  }
  document.querySelectorAll('[data-iban]').forEach(function (b) {
    b.addEventListener('click', function () {
      var iban = b.getAttribute('data-iban');
      var fertig = function () {
        b.setAttribute('data-kopiert', ''); b.querySelector('span').textContent = 'IBAN kopiert';
        melden('IBAN in die Zwischenablage kopiert');
        setTimeout(function () { b.removeAttribute('data-kopiert'); b.querySelector('span').textContent = 'IBAN kopieren'; }, 3000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(iban).then(fertig, function () { melden(iban); });
      else melden(iban);
    });
  });
})();
