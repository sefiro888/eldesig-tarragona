/* Taller de Costura El Desig · Olga Pérez — interacción de la web */
(function () {
  'use strict';
  var d = document, de = d.documentElement, w = window;
  var reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TEL = '34601190778';
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  /* ---------- Intro: logo cosido + tijeras que cortan la tela ---------- */
  var intro = $('.intro');
  function endIntro() {
    if (!intro || !de.classList.contains('intro-on')) return;
    intro.classList.add('cutting');
    setTimeout(function () { intro.classList.add('cut'); }, 850);
    setTimeout(function () { de.classList.remove('intro-on'); start(); }, 1850);
    try { sessionStorage.setItem('eldesig-intro', '1'); } catch (e) {}
  }
  if (intro && de.classList.contains('intro-on')) {
    setTimeout(endIntro, 2300);
    var sk = $('.intro-skip'); if (sk) sk.addEventListener('click', function () {
      intro.classList.add('cutting', 'cut'); de.classList.remove('intro-on'); start();
      try { sessionStorage.setItem('eldesig-intro', '1'); } catch (e) {}
    });
  } else { d.addEventListener('DOMContentLoaded', start); if (d.readyState !== 'loading') start(); }

  var started = false;
  function start() {
    if (started) return; started = true;
    $$('.hero, .ph').forEach(function (h) { h.classList.add('go'); });
    typewriter();
  }

  /* ---------- Titular palabra a palabra ---------- */
  $$('[data-words]').forEach(function (el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3 && n.textContent.trim()) {
          var frag = d.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(d.createTextNode(p)); return; }
            var s = d.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = p; frag.appendChild(s);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'svg' && n.tagName !== 'EM') walk(n);
        else if (n.nodeType === 1 && n.tagName === 'EM') { n.classList.add('w'); n.style.setProperty('--i', i++); }
      });
    })(el);
  });

  /* ---------- Máquina de escribir ---------- */
  function typewriter() { $$('[data-type]').forEach(escribe); }
  function escribe(el) {
    var words = el.getAttribute('data-type').split('|'), wi = 0, ci = 0, del = false;
    if (reduce) { el.textContent = words[0]; return; }
    (function tick() {
      var wd = words[wi];
      el.textContent = wd.slice(0, ci);
      if (!del && ci < wd.length) { ci++; setTimeout(tick, 70); }
      else if (!del) { del = true; setTimeout(tick, 1700); }
      else if (ci > 0) { ci--; setTimeout(tick, 32); }
      else { del = false; wi = (wi + 1) % words.length; setTimeout(tick, 300); }
    })();
  }

  /* ---------- Cabecera: sombra + hilo de progreso ---------- */
  var top = $('.top');
  function onScroll() {
    var y = w.scrollY, h = de.scrollHeight - w.innerHeight;
    if (top) { top.classList.toggle('scrolled', y > 10); top.style.setProperty('--p', h > 0 ? Math.min(1, y / h) : 0); }
  }
  w.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- Menú móvil ---------- */
  var burger = $('.burger');
  if (burger) burger.addEventListener('click', function () {
    var o = de.classList.toggle('menu-open'); burger.setAttribute('aria-expanded', o);
    $$('.mnav a').forEach(function (a, i) { a.style.transitionDelay = o ? (i * 40 + 80) + 'ms' : '0ms'; });
  });
  $$('.mnav a').forEach(function (a) { a.addEventListener('click', function () { de.classList.remove('menu-open'); }); });

  /* ---------- Aparición al hacer scroll + contadores ---------- */
  var pend = $$('.rv, [data-count]');
  function revela() {
    var vh = w.innerHeight || de.clientHeight;
    pend = pend.filter(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.94 && r.bottom > -60) {
        el.classList.add('in');
        if (el.hasAttribute('data-count')) contar(el);
        $$('[data-count]', el).forEach(contar);
        return false;
      }
      return true;
    });
  }
  if (reduce) { pend.forEach(function (el) { el.classList.add('in'); }); pend = []; }
  var rq = false;
  function rvTick() { if (rq) return; rq = true; requestAnimationFrame(function () { rq = false; revela(); }); }
  w.addEventListener('scroll', rvTick, { passive: true }); w.addEventListener('resize', rvTick);
  w.addEventListener('load', revela); setTimeout(revela, 60); setTimeout(revela, 500);
  function contar(el) {
    if (el._c) return; el._c = 1;
    var to = parseFloat(el.getAttribute('data-count')), dec = (el.getAttribute('data-count').split('.')[1] || '').length, t0 = null, suf = el.getAttribute('data-suf') || '';
    if (reduce) { el.textContent = to.toFixed(dec).replace('.', ',') + suf; return; }
    function f(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 1400), v = to * (1 - Math.pow(1 - p, 3));
      el.textContent = v.toFixed(dec).replace('.', ',') + suf; if (p < 1) requestAnimationFrame(f); }
    requestAnimationFrame(f);
  }

  /* ---------- Abierto / cerrado (hora de Tarragona) ---------- */
  var HORAS = { 1: [11, 19], 2: [11, 19], 3: [11, 19], 4: [11, 19], 5: [11, 19], 6: [11, 13.5] };
  function hm(x) { var h = Math.floor(x), m = Math.round((x - h) * 60); return h + ':' + (m < 10 ? '0' : '') + m; }
  function ahora() {
    try {
      var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
      var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
      return { dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday), h: parseInt(o.hour, 10) % 24 + parseInt(o.minute, 10) / 60 };
    } catch (e) { var n = new Date(); return { dia: n.getDay(), h: n.getHours() + n.getMinutes() / 60 }; }
  }
  var t = ahora(), hz = HORAS[t.dia], abierto = !!(hz && t.h >= hz[0] && t.h < hz[1]);
  var txt;
  if (abierto) txt = 'Abierto ahora · hasta las ' + hm(hz[1]);
  else {
    var nd = t.dia, n = 0;
    if (hz && t.h < hz[0]) txt = 'Cerrado · abre hoy a las ' + hm(hz[0]);
    else { do { nd = (nd + 1) % 7; n++; } while (!HORAS[nd] && n < 8);
      txt = 'Cerrado · abre ' + (n === 1 ? 'mañana' : ['el domingo', 'el lunes', 'el martes', 'el miércoles', 'el jueves', 'el viernes', 'el sábado'][nd]) + ' a las ' + hm(HORAS[nd][0]); }
  }
  $$('.estado').forEach(function (e) { e.classList.toggle('abierto', abierto); var s = $('span', e); if (s) s.textContent = txt; });
  $$('.horario tr[data-d="' + t.dia + '"]').forEach(function (r) { r.classList.add('hoy'); });

  /* ---------- Visor de historias destacadas ---------- */
  var story = $('.story');
  if (story) {
    var data = JSON.parse(story.getAttribute('data-stories')), cur = 0, timer;
    var img = $('.story-box > img', story), bars = $('.story-bars', story), nom = $('.story-nom', story), cta = $('.story-cta', story);
    bars.innerHTML = data.map(function () { return '<i><b></b></i>'; }).join('');
    function show(i) {
      cur = (i + data.length) % data.length; var s = data[cur];
      img.src = s.img; img.alt = s.alt; nom.textContent = s.t; cta.href = s.href; cta.querySelector('span').textContent = s.cta;
      $$('i', bars).forEach(function (b, k) { b.className = k < cur ? 'done' : ''; });
      var b = $$('i', bars)[cur]; void b.offsetWidth; b.className = 'run';
      clearTimeout(timer); timer = setTimeout(function () { if (cur < data.length - 1) show(cur + 1); else close(); }, 6000);
    }
    function open(i) { story.classList.add('on'); story.setAttribute('aria-hidden', 'false'); show(i); $('.story-x', story).focus(); }
    function close() { story.classList.remove('on'); story.setAttribute('aria-hidden', 'true'); clearTimeout(timer); }
    $$('[data-story]').forEach(function (b) { b.addEventListener('click', function () { open(+b.getAttribute('data-story')); }); });
    $('.story-x', story).addEventListener('click', close);
    $('.story-nav.prev', story).addEventListener('click', function () { show(cur - 1); });
    $('.story-nav.next', story).addEventListener('click', function () { if (cur < data.length - 1) show(cur + 1); else close(); });
    story.addEventListener('click', function (e) { if (e.target === story) close(); });
    d.addEventListener('keydown', function (e) {
      if (!story.classList.contains('on')) return;
      if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1);
    });
  }

  /* ---------- Galería: filtros + visor ---------- */
  $$('.filtros').forEach(function (f) {
    var gal = $(f.getAttribute('data-for'));
    $$('button', f).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('button', f).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        var c = b.getAttribute('data-f');
        $$('a', gal).forEach(function (a) { a.classList.toggle('oculto', c !== 'todo' && a.getAttribute('data-c').indexOf(c) < 0); });
      });
    });
  });
  var lb = $('.lb');
  if (lb) {
    var items = [], li = 0, lim = $('img', lb), lcap = $('figcaption', lb);
    function lshow(i) { var vis = items.filter(function (a) { return !a.classList.contains('oculto'); }); li = (i + vis.length) % vis.length;
      var a = vis[li]; lim.src = a.getAttribute('href'); lim.alt = a.getAttribute('data-t'); lcap.textContent = a.getAttribute('data-t'); return vis; }
    $$('[data-lb] a').forEach(function (a) {
      items.push(a);
      a.addEventListener('click', function (e) { e.preventDefault();
        var vis = items.filter(function (x) { return !x.classList.contains('oculto'); });
        lshow(vis.indexOf(a)); lb.classList.add('on'); $('.x', lb).focus(); });
    });
    $('.x', lb).addEventListener('click', function () { lb.classList.remove('on'); });
    $('.p', lb).addEventListener('click', function () { lshow(li - 1); });
    $('.n', lb).addEventListener('click', function () { lshow(li + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.classList.remove('on'); });
    d.addEventListener('keydown', function (e) { if (!lb.classList.contains('on')) return;
      if (e.key === 'Escape') lb.classList.remove('on'); if (e.key === 'ArrowRight') lshow(li + 1); if (e.key === 'ArrowLeft') lshow(li - 1); });
  }

  /* ---------- Asistente: «¿Qué le pasa a tu prenda?» → WhatsApp ---------- */
  $$('.asis').forEach(function (f) {
    var prev = $('.asis-prev', f), btn = $('.asis-send', f);
    function val(n) { var c = $$('input[name="' + n + '"]:checked', f).map(function (x) { return x.value; }); return c.join(', '); }
    function upd() {
      var pr = val('prenda'), ar = val('arreglo'), cu = val('cuando'), no = ($('[name=nota]', f) || {}).value || '', nm = ($('[name=nombre]', f) || {}).value || '';
      var m = 'Hola Olga' + (nm ? ', soy ' + nm.trim() : '') + ' 👋\n';
      m += 'Quería consultarte un arreglo:\n';
      m += '• Prenda: ' + (pr || '—') + '\n• Qué necesito: ' + (ar || '—') + '\n• Para cuándo: ' + (cu || '—');
      if (no.trim()) m += '\n• Detalles: ' + no.trim();
      m += '\n¿Cuándo puedo pasar por el taller? ¡Gracias!';
      prev.textContent = m; btn.href = 'https://wa.me/' + TEL + '?text=' + encodeURIComponent(m);
    }
    f.addEventListener('input', upd); f.addEventListener('change', upd); upd();
  });

  /* ---------- Botones flotantes ---------- */
  var fr = $$('.fr-dock a'), wa = $('.fr-wa');
  function frOn() { fr.forEach(function (b) { b.classList.toggle('on', w.scrollY > 120); }); }
  w.addEventListener('scroll', frOn, { passive: true }); frOn();
  if (wa && !reduce) setInterval(function () { if (!wa.classList.contains('on')) return; wa.classList.remove('ring'); void wa.offsetWidth; wa.classList.add('ring'); }, 15000);

  /* ---------- Selector de paletas ---------- */
  var pal = $('.paletas');
  if (pal) {
    var pbtn = $('.paletas-btn', pal);
    function marca() {
      var t = de.getAttribute('data-tema') || 'lavanda';
      $$('[data-tema]', pal).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-tema') === t); });
    }
    pbtn.addEventListener('click', function (e) { e.stopPropagation(); var o = pal.classList.toggle('on'); pbtn.setAttribute('aria-expanded', o); });
    $$('.paletas-panel [data-tema]', pal).forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.getAttribute('data-tema');
        if (t === 'lavanda') de.removeAttribute('data-tema'); else de.setAttribute('data-tema', t);
        try { localStorage.setItem('eldesig-tema', t); } catch (e) {}
        marca();
      });
    });
    d.addEventListener('click', function (e) { if (!pal.contains(e.target)) { pal.classList.remove('on'); pbtn.setAttribute('aria-expanded', 'false'); } });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') pal.classList.remove('on'); });
    marca();
    /* Portada (solo en index): mosaico · calle · escaparate */
    function marcaP() {
      var t = de.getAttribute('data-portada') || 'mosaico';
      $$('[data-portada]', pal).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-portada') === t); });
    }
    $$('.paletas-panel [data-portada]', pal).forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.getAttribute('data-portada');
        de.setAttribute('data-portada', t);
        try { localStorage.setItem('eldesig-portada', t); } catch (e) {}
        marcaP(); window.scrollTo(0, 0);
        setTimeout(function () { window.dispatchEvent(new Event('scroll')); }, 60);
      });
    });
    marcaP();
  }

  /* ---------- Año ---------- */
  $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });
})();
