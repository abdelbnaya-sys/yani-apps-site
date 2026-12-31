/* phone only: a full-width photo break after every 2 text cards */
(function () {
  if (!window.matchMedia || !matchMedia('(max-width:760px)').matches) return;
  var onP = /pacto/i.test(location.pathname), onS = /stadream/i.test(location.pathname);
  var pool = onP ? [['cycling'],['kitchen-chemistry','c_kitchen'],['robotics','c_robotics'],['cinema','c_cinema'],['music','c_music'],['crafts','c_crafts'],['architecture','c_architecture'],['earth','c_earth'],['maths','c_maths'],['hospitality','c_hospitality']]
        : onS ? [['pitch'],['matchs'],['coach'],['entrainements'],['players'],['videotheque'],['objectifs'],['passeport']] : [];
  if (!pool.length) return;
  var dir = onP ? 'img/pacto/' : 'img/stadream/', n = 0;
  var labels = { cycling: 'c_crafts' };
  document.querySelectorAll('.bgrid').forEach(function (g) {
    var cards = Array.prototype.slice.call(g.children);
    cards.forEach(function (c, i) {
      if (i % 2 === 1 && i < cards.length - 1) {
        var p = pool[n++ % pool.length], d = document.createElement('div');
        d.className = 'brk';
        var cap = (onP && p[1] && p[0] !== 'cycling') ? '<span data-i18n="' + p[1] + '">' + (p[1]==='c_kitchen'?'Kitchen chemistry':p[1].slice(2).replace(/^./,function(x){return x.toUpperCase()})) + '</span>' : '';
        d.innerHTML = '<img src="' + dir + p[0] + '.webp" alt="" loading="lazy">' + cap;
        c.parentNode.insertBefore(d, c.nextSibling);
      }
    });
  });
})();
