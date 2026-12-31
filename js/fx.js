(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hover = window.matchMedia('(hover: hover)').matches;
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---- pointer tilt (3D) ---- */
  function tilt(el, max) {
    el.classList.add('tilt');
    if (!hover || reduce) return;
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty('--px', px.toFixed(3)); el.style.setProperty('--py', py.toFixed(3));
      el.style.setProperty('--rx', (-py * max).toFixed(2) + 'deg');
      el.style.setProperty('--ry', (px * max * 1.3).toFixed(2) + 'deg');
      el.classList.add('tilting');
    });
    el.addEventListener('pointerleave', function () {
      ['--px', '--py', '--rx', '--ry'].forEach(function (k) { el.style.removeProperty(k); });
      el.classList.remove('tilting');
    });
  }
  $$('.arch').forEach(function (e) { tilt(e, 14); });
  $$('.phone').forEach(function (e) { if (!e.closest('.gallery')) tilt(e, 12); });
  $$('.cat,.tile').forEach(function (e) { tilt(e, 10); });
  $$('.step,.facts>div,.princ>div,.dream-imgs img,.bcard,.car-card,.val').forEach(function (e) { tilt(e, 7); });
  $$('.poster').forEach(function (e) { tilt(e, 12); });

  /* ---- carousels ---- */
  $$('[data-car]').forEach(function (c) {
    var tr = c.querySelector('.car-track');
    $$('.car-ctl button', c).forEach(function (b) {
      b.addEventListener('click', function () {
        var d = parseInt(b.getAttribute('data-dir'), 10) * (document.documentElement.dir === 'rtl' ? -1 : 1);
        tr.scrollBy({ left: d * 352, behavior: 'smooth' });
      });
    });
  });

  if (reduce) return;

  /* ---- 3D scroll reveal ---- */
  var targets = '.why-ph,.why-tx,.statstrip>.wrap>div,.val,.bcard,.faq details,.valsec>*,.posters .poster,.ct3>div,.about,.princ>div,.prod,.give p,.contact .wrap>*,.guilt>*,.step,.cat,.stats>div,.priv>*,.dream>*,.group,.tile,.facts>div,.band .wrap>*,.xlink .wrap,.section h2,.gallery figure,.prod-head';
  var seen = [];
  $$(targets).forEach(function (el) {
    if (seen.indexOf(el) > -1 || el.closest('.hero,.hero2,.hero3')) return;
    seen.push(el);
    el.setAttribute('data-reveal', '');
    var sibs = el.parentNode ? $$(':scope > *', el.parentNode) : [];
    var i = sibs.indexOf(el);
    el.style.setProperty('--d', (Math.min(i, 8) * 0.07).toFixed(2) + 's');
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    seen.forEach(function (el) { io.observe(el); });
  } else { seen.forEach(function (el) { el.classList.add('in'); }); }

  /* ---- scroll-driven depth ---- */
  var par = $$('[data-parallax]'), duo = $$('.duo,.pm-pacto'), gal = $$('.gallery'), ticking = false;
  function frame() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    par.forEach(function (el) { el.style.transform = 'translate3d(0,' + (y * 0.22).toFixed(1) + 'px,0) scale(' + (1.05 + y * 0.0001) + ')'; });
    duo.forEach(function (el) {
      var r = el.getBoundingClientRect(); var p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh));
      el.style.transform = 'perspective(1400px) rotateX(' + (p * 10).toFixed(2) + 'deg) rotateY(' + (p * -12).toFixed(2) + 'deg)';
    });
    gal.forEach(function (g) {
      var gr = g.getBoundingClientRect(), c = gr.left + gr.width / 2;
      $$('figure', g).forEach(function (f) {
        var r = f.getBoundingClientRect(), d = (r.left + r.width / 2 - c) / (gr.width / 2); /* -1..1+ */
        d = Math.max(-1.4, Math.min(1.4, d));
        var ph = f.querySelector('.phone');
        ph.style.transform = 'perspective(900px) translateZ(' + (-Math.abs(d) * 130).toFixed(0) + 'px) rotateY(' + (-d * 38).toFixed(1) + 'deg) scale(' + (1 - Math.abs(d) * 0.06).toFixed(3) + ')';
      });
    });
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  $$('.gallery').forEach(function (g) { g.addEventListener('scroll', req, { passive: true }); });
  frame();

  /* ---- 3D page transitions ---- */
  var order = { 'index.html': 0, '': 0, 'pacto.html': 1, 'stadream.html': 2 };
  function idx(path) { var n = path.split('/').pop(); return order[n] != null ? order[n] : 0; }
  var cur = idx(location.pathname), from = null;
  try { from = sessionStorage.getItem('yani-from'); } catch (e) {}
  if (from !== null) {
    var dir = cur >= parseInt(from, 10) ? 1 : -1;
    document.documentElement.style.setProperty('--dx', (dir * 140) + 'px');
    document.documentElement.style.setProperty('--dy', (dir * -42) + 'deg');
    document.documentElement.style.setProperty('--ox', dir > 0 ? '100%' : '0%');
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-int]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    var url = new URL(a.href, location.href);
    if (url.pathname === location.pathname && url.hash) return;
    e.preventDefault();
    var next = idx(url.pathname), dir = next >= cur ? 1 : -1;
    var root = document.documentElement;
    root.style.setProperty('--dx', (dir * 140) + 'px'); root.style.setProperty('--dy', (dir * 42) + 'deg');
    root.style.setProperty('--ox', dir > 0 ? '0%' : '100%');
    try { sessionStorage.setItem('yani-from', String(cur)); } catch (er) {}
    document.body.classList.add('leaving');
    setTimeout(function () { location.href = a.href; }, 480);
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) document.body.classList.remove('leaving'); });
})();
