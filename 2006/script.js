
// Diaporama « À la une » (fondu toutes les 4 s)
(function () {
  var d = document.querySelectorAll('#une a.diapo'), p = document.querySelectorAll('#puces i'), i = 0, t;
  if (!d.length) return;
  function va(n) { d[i].className = 'diapo'; p[i].className = ''; i = (n + d.length) % d.length; d[i].className = 'diapo on'; p[i].className = 'on'; }
  function auto() { clearInterval(t); t = setInterval(function () { va(i + 1); }, 4000); }
  for (var k = 0; k < p.length; k++) (function (k) { p[k].onclick = function () { va(k); auto(); }; })(k);
  auto();
})();
// Nuage de tags : un clic filtre les réalisations
(function () {
  var tags = document.querySelectorAll('.nuage a'), ps = document.querySelectorAll('.grille .p');
  for (var k = 0; k < tags.length; k++) tags[k].onclick = function () {
    var on = this.className !== 'on', tag = this.getAttribute('data-tag');
    for (var j = 0; j < tags.length; j++) tags[j].className = '';
    if (on) this.className = 'on';
    for (var j = 0; j < ps.length; j++) ps[j].style.display = (!on || ps[j].getAttribute('data-tags').indexOf('|' + tag + '|') >= 0) ? '' : 'none';
    var g = document.getElementById('realisations'); if (g && ps.length) g.scrollIntoView();
    return false;
  };
})();
// FAQ en accordéon
(function () {
  var q = document.querySelectorAll('.faq dt a');
  for (var k = 0; k < q.length; k++) q[k].onclick = function () { var dt = this.parentNode; dt.className = dt.className ? '' : 'ouvert'; return false; };
})();
// Visionneuse façon Lightbox
(function () {
  var liens = document.querySelectorAll('a[rel^="lightbox"]'); if (!liens.length) return;
  var voile = document.createElement('div'); voile.id = 'lb-voile';
  var lb = document.createElement('div'); lb.id = 'lb';
  lb.innerHTML = '<img class="attente" src="img/chargement.gif" alt=""><img class="g" alt=""><a href="#" class="nav p"></a><a href="#" class="nav s"></a>' +
    '<div class="bas"><a href="#" class="ferme">FERMER &#10006;</a><b></b><span></span></div>';
  document.body.appendChild(voile); document.body.appendChild(lb);
  var g = lb.querySelector('img.g'), att = lb.querySelector('.attente'), i = 0;
  function montre(n) {
    i = (n + liens.length) % liens.length; att.style.display = 'block'; g.style.visibility = 'hidden';
    g.onload = function () { att.style.display = 'none'; g.style.visibility = 'visible'; };
    g.src = liens[i].href; lb.querySelector('.bas b').innerHTML = liens[i].title;
    lb.querySelector('.bas span').innerHTML = 'Image ' + (i + 1) + ' sur ' + liens.length;
    voile.style.display = lb.style.display = 'block';
  }
  function ferme() { voile.style.display = lb.style.display = 'none'; return false; }
  for (var k = 0; k < liens.length; k++) (function (k) { liens[k].onclick = function () { montre(k); return false; }; })(k);
  voile.onclick = ferme; lb.querySelector('.ferme').onclick = ferme;
  lb.querySelector('.nav.p').onclick = function () { montre(i - 1); return false; };
  lb.querySelector('.nav.s').onclick = function () { montre(i + 1); return false; };
  document.onkeydown = function (ev) { if (lb.style.display !== 'block') return;
    if (ev.keyCode === 27) ferme(); if (ev.keyCode === 37) montre(i - 1); if (ev.keyCode === 39) montre(i + 1); };
})();
