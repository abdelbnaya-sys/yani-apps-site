(function () {
  var LANGS = ['en', 'fr', 'es', 'ar'];
  var T = window.YANI_T || {};
  var page = document.body.getAttribute('data-page');
  var EN = {};

  document.querySelectorAll('[data-i18n]').forEach(function (el) {
    var k = el.getAttribute('data-i18n');
    if (!(k in EN)) EN[k] = el.textContent;
  });
  EN['title_' + page] = document.title;
  var metaDesc = document.querySelector('meta[name=description]');
  if (metaDesc) EN['desc_' + page] = metaDesc.getAttribute('content');

  function get(lang, k) {
    if (lang !== 'en' && T[lang] && T[lang][k] != null) return T[lang][k];
    return EN[k];
  }

  function withLang(href, lang) {
    var parts = href.split('#');
    var base = parts[0].replace(/[?&]lang=[a-z]{2}/, '');
    if (lang !== 'en') base += (base.indexOf('?') > -1 ? '&' : '?') + 'lang=' + lang;
    return base + (parts[1] ? '#' + parts[1] : '');
  }

  function apply(lang) {
    var h = document.documentElement;
    h.setAttribute('lang', lang);
    h.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var v = get(lang, el.getAttribute('data-i18n'));
      if (v != null) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) { var v = get(lang, el.getAttribute('data-i18n-aria')); if (v) el.setAttribute('aria-label', v); });
    var t = get(lang, 'title_' + page);
    if (t) document.title = t;
    var d = get(lang, 'desc_' + page);
    if (d && metaDesc) metaDesc.setAttribute('content', d);
    document.querySelectorAll('.lang [data-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false');
    });
    document.querySelectorAll('.lang-cur').forEach(function (e) { e.textContent = lang.toUpperCase(); });
    document.querySelectorAll('a[data-int]').forEach(function (a) {
      if (!a.getAttribute('data-orig')) a.setAttribute('data-orig', a.getAttribute('href'));
      a.setAttribute('href', withLang(a.getAttribute('data-orig'), lang));
    });
    document.querySelectorAll('img[data-shot]').forEach(function (img) {
      var n = img.getAttribute('data-shot');
      img.src = 'img/shots/' + lang + '/' + n + '.webp';
    });
    try { localStorage.setItem('yani-lang', lang); } catch (e) {}
  }

  var q = /[?&]lang=([a-z]{2})/.exec(location.search);
  var lang = q && LANGS.indexOf(q[1]) > -1 ? q[1] : null;
  if (!lang) { try { var s = localStorage.getItem('yani-lang'); if (LANGS.indexOf(s) > -1) lang = s; } catch (e) {} }
  lang = lang || 'en';

  var lw = document.querySelector('.lang'), lb = document.querySelector('.lang-btn');
  function lclose() { if (lw) { lw.classList.remove('open'); lb.setAttribute('aria-expanded', 'false'); } }
  if (lb) lb.addEventListener('click', function (e) { e.stopPropagation(); var o = lw.classList.toggle('open'); lb.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  document.addEventListener('click', lclose);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lclose(); });
  document.querySelectorAll('.lang [data-lang]').forEach(function (b) {
    b.addEventListener('click', function () { apply(b.getAttribute('data-lang')); lclose(); });
  });
  apply(lang);
})();
