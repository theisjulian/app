/* Freunde des OvMG – Website
   Bewegung bewusst sparsam: Aufbau der Überschrift, sanftes Einblenden, ruhige Hover-Effekte.
   Bewusst in ES5 geschrieben und in Einzelteile mit try/catch gegliedert: Fällt ein Effekt aus,
   laufen die übrigen weiter. Alle Bewegungen nur mit Klasse .bewegung (siehe Prüfskript im <head>). */
(function () {
  var doc = document.documentElement;
  var bewegung = /\bbewegung\b/.test(doc.className);
  var sparsam = /\bsparsam\b/.test(doc.className);
  function alle(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function sicher(fn) { try { fn(); } catch (e) { if (window.console) console.warn(e); } }
  var raf = window.requestAnimationFrame ? function (f) { return window.requestAnimationFrame(f); } : function (f) { return setTimeout(f, 16); };
  var vorschau = /[?&]vorschau=1/.test(location.search);
  if (vorschau) doc.className += ' vorschau';

  /* ——— Logo-Varianten (Entwurfsmappe) ——— */
  var LOGOS = {
    'klar':         { name: 'Klar', info: 'Standard · Linien in Tinte', kopf: 'kopf-klar', fuss: 'quer-klar-weiss', zeichen: 'zeichen-klar', favicon: 'favicon-turm-tinte' },
    'klar-blau':    { name: 'Klar in Blau', info: 'Dunkelblau, ziegelrote Linie', kopf: 'kopf-klar-blau', fuss: 'quer-klar-weiss', zeichen: 'zeichen-klar-blau', favicon: 'favicon-turm' },
    'kachel':       { name: 'Kachel Blau', info: 'Turm weiß auf Dunkelblau', kopf: 'kopf-farbe', fuss: 'quer-negativ', zeichen: 'zeichen-farbe', favicon: 'favicon-turm' },
    'kachel-tinte': { name: 'Kachel Tinte', info: 'Turm weiß auf Schwarz', kopf: 'kopf-schwarz', fuss: 'quer-weiss', zeichen: 'zeichen-schwarz', favicon: 'favicon-turm-tinte' }
  };
  var PFAD = '../assets/logo/';
  function logoSetzen(id, merken) {
    var l = LOGOS[id] || LOGOS.klar;
    alle('[data-logo]').forEach(function (el) {
      var art = el.getAttribute('data-logo'); if (!l[art]) return;
      if (el.tagName === 'LINK') el.href = PFAD + l[art] + '.svg'; else el.src = PFAD + l[art] + '.svg';
    });
    alle('.logo-menue button').forEach(function (b) { b.className = b.getAttribute('data-wahl') === id ? 'gewaehlt' : ''; });
    if (merken) { try { localStorage.setItem('fvg-logo', id); } catch (e) {} }
  }
  sicher(function () {
    var m = location.search.match(/[?&]logo=([\w-]+)/), start = 'klar';
    if (m && LOGOS[m[1]]) start = m[1];
    else { try { var g = localStorage.getItem('fvg-logo'); if (g && LOGOS[g]) start = g; } catch (e) {} }
    var menue = document.getElementById('logo-menue');
    if (menue) {
      Object.keys(LOGOS).forEach(function (id) {
        var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-wahl', id);
        b.innerHTML = '<span class="bild"><img src="' + PFAD + LOGOS[id].kopf + '.svg" alt=""></span><span>' + LOGOS[id].name + '<small>' + LOGOS[id].info + '</small></span>';
        b.addEventListener('click', function () { logoSetzen(id, true); });
        menue.appendChild(b);
      });
      var a = document.createElement('a'); a.href = '../logo.html'; a.textContent = 'Alle Fassungen ansehen →';
      a.style.cssText = 'display:block;padding:10px;color:#1c3d6e;font-size:13px;font-weight:600;text-decoration:none';
      menue.appendChild(a);
      var knopf = document.querySelector('[data-logo-knopf]');
      knopf.addEventListener('click', function (e) {
        e.stopPropagation();
        var offen = menue.className.indexOf('offen') < 0;
        menue.className = 'logo-menue' + (offen ? ' offen' : '');
        knopf.setAttribute('aria-expanded', offen ? 'true' : 'false');
      });
      document.addEventListener('click', function (e) { if (!menue.contains(e.target)) { menue.className = 'logo-menue'; knopf.setAttribute('aria-expanded', 'false'); } });
    }
    logoSetzen(start, false);
  });

  /* ——— Held ——— */
  sicher(function () {
    var held = document.querySelector('.held');
    if (!held) return;
    var los = function () { raf(function () { held.classList.add('da'); }); };
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(los); setTimeout(los, 900); } else { los(); }
  });

  /* ——— Einblenden beim Scrollen ——— */
  sicher(function () {
    var ziele = alle('.auf, .vorhang');
    ziele.forEach(function (el) {
      var g = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.classList && c.classList.contains('auf'); });
      var i = g.indexOf(el);
      if (i > 0) el.style.transitionDelay = Math.min(i * 80, 240) + 'ms';
    });
    if (bewegung) {
      // Bildrahmen (.vorhang) gehen mit ihrem Elternelement auf; zugeschnittene Elemente meldet der Beobachter nicht zuverlässig.
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.add('da'); io.unobserve(e.target);
          alle('.vorhang', e.target).forEach(function (v) { v.classList.add('da'); });
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      ziele.forEach(function (el) {
        if (el.classList.contains('vorhang') && el.parentNode.closest && el.parentNode.closest('.auf')) return;
        io.observe(el.classList.contains('vorhang') ? el.parentNode : el);
      });
    } else {
      ziele.forEach(function (el) { el.classList.add('da'); });
    }
  });

  /* ——— Kopfzeile und „nach oben“ ——— */
  var kopf = document.querySelector('.kopf');
  var hoch = document.querySelector('.hoch');
  var tick = false;
  function scrollen() {
    tick = false;
    var y = window.pageYOffset || doc.scrollTop || 0;
    if (kopf) kopf.classList.toggle('gescrollt', y > 24);
    if (hoch) hoch.classList.toggle('zeigen', y > window.innerHeight * 1.5);
  }
  sicher(function () {
    window.addEventListener('scroll', function () { if (!tick) { tick = true; raf(scrollen); } }, { passive: true });
    scrollen();
    if (hoch) hoch.addEventListener('click', function () { window.scrollTo(0, 0); });
  });

  /* ——— Rundgang: Pfeile zum Blättern (Wischen geht immer) ——— */
  sicher(function () {
    var buehne = document.querySelector('.rundgang-buehne'); if (!buehne) return;
    alle('[data-rund]').forEach(function (b) {
      b.addEventListener('click', function () {
        var fig = buehne.querySelector('figure'), schritt = fig ? fig.offsetWidth + 20 : 400;
        var ziel = buehne.scrollLeft + parseInt(b.getAttribute('data-rund'), 10) * schritt;
        if (buehne.scrollTo) buehne.scrollTo({ left: ziel, behavior: bewegung ? 'smooth' : 'auto' }); else buehne.scrollLeft = ziel;
      });
    });
  });

  /* ——— aktiver Menüpunkt ——— */
  sicher(function () {
    var links = alle('.menue a[href^="#"]:not(.knopf), .toc a[href^="#"]');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var abschnitte = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
    var werte = {};
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { werte[e.target.id] = e.isIntersecting ? e.intersectionRatio : 0; });
      var bester = null, wert = 0;
      Object.keys(werte).forEach(function (k) { if (werte[k] > wert) { wert = werte[k]; bester = k; } });
      links.forEach(function (a) { a.classList.toggle('aktiv', !!bester && a.getAttribute('href') === '#' + bester); });
    }, { rootMargin: '-30% 0px -50% 0px', threshold: [0, 0.01, 0.25, 0.5, 1] });
    abschnitte.forEach(function (s) { io.observe(s); });
  });

  /* ——— mobiles Menü ——— */
  sicher(function () {
    var knopf = document.querySelector('.menue-knopf');
    if (!knopf) return;
    var schliessen = function () { document.body.classList.remove('menue-offen'); knopf.setAttribute('aria-expanded', 'false'); };
    knopf.addEventListener('click', function () {
      var offen = document.body.classList.toggle('menue-offen');
      knopf.setAttribute('aria-expanded', offen ? 'true' : 'false');
    });
    alle('.menue a').forEach(function (a) { a.addEventListener('click', schliessen); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' || e.keyCode === 27) schliessen(); });
  });

  /* ——— IBAN kopieren ——— */
  sicher(function () {
    var toast = document.querySelector('.toast'), toastZeit;
    var melden = function (text) {
      if (!toast) return;
      toast.textContent = text; toast.classList.add('zeigen');
      clearTimeout(toastZeit); toastZeit = setTimeout(function () { toast.classList.remove('zeigen'); }, 2400);
    };
    alle('[data-iban]').forEach(function (b) {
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
  });

  /* Prüfskript im <head> mitteilen, dass alles läuft */
  doc.className += ' bereit';
})();
