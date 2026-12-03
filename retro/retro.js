// ═══ Fize LAB — édition 1999 : le comportement ═════════════════════════════════════════
// Chargé en fin de page, par-dessus le script de la V3 (inchangée). Voir retro.css pour le style.
// Ce qui se passe ici : intro « démarrage d'ordinateur » sur l'accueil, curseurs pixel et traînée
// d'étoiles, ligne d'accroche à la machine à écrire, photos chargées « modem », mouvements saccadés,
// rectangles de zoom au changement de page, petits boutons 88 × 31 en pied de page.
(() => {
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const souris = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const root = document.documentElement;

  // ── Curseurs dessinés pixel par pixel (# noir, o blanc, espace transparent) ──────────
  const curseur = (lignes, k = 2) => {
    const w = Math.max(...lignes.map(l => l.length)) * k, h = lignes.length * k;
    let r = '';
    lignes.forEach((l, y) => [...l].forEach((c, x) => {
      if (c === '#' || c === 'o') r += `<rect x="${x * k}" y="${y * k}" width="${k}" height="${k}" fill="${c === '#' ? '#000' : '#fff'}"/>`;
    }));
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" shape-rendering="crispEdges">${r}</svg>`)}")`;
  };
  const FLECHE = curseur([
    '#', '##', '#o#', '#oo#', '#ooo#', '#oooo#', '#ooooo#', '#oooooo#', '#ooooooo#', '#oooooooo#',
    '#ooooo#####', '#oo#oo#', '#o# #oo#', '##  #oo#', '#    #oo#', '     #oo#', '      ##']);
  const MAIN = curseur([
    '    ##', '   #oo#', '   #oo#', '   #oo#', '   #oo###', '   #oo#oo###', '## #oo#oo#oo#', '#oo#oooooo#oo#',
    '#ooooooooooooo#', ' #oooooooooooo#', '  #ooooooooooo#', '  #oooooooooo#', '   #ooooooooo#', '   #oooooooo#',
    '    #ooooooo#', '    #########']);
  const SABLIER = curseur([
    '############', '#oooooooooo#', '############', ' #oooooooo#', ' #o######o#', '  #o####o#', '   #o##o#',
    '    #oo#', '    #oo#', '   #oooo#', '  #oo##oo#', ' #o######o#', ' #oooooooo#', '############', '#oooooooooo#', '############']);
  if (souris) {
    const st = document.createElement('style');
    st.textContent = `html, body { cursor: ${FLECHE} 1 1, default; }
      a, button, summary, label, [role="button"], .row, input[type="submit"], select { cursor: ${MAIN} 9 1, pointer !important; }
      input, textarea { cursor: text; }`;
    document.head.appendChild(st);
    root.style.setProperty('--sablier', `${SABLIER} 12 16, wait`);
  }

  // ── Traînée d'étoiles derrière la souris ─────────────────────────────────────────────
  if (souris && !calme) {
    let dernier = 0, lx = 0, ly = 0, vivantes = 0;
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || root.classList.contains('retro-boot')) return;
      const t = performance.now();
      if (t - dernier < 45 || Math.hypot(e.clientX - lx, e.clientY - ly) < 8 || vivantes > 18) return;
      dernier = t; lx = e.clientX; ly = e.clientY; vivantes++;
      const s = document.createElement('span');
      s.className = 'retro-etoile'; s.textContent = Math.random() < 0.7 ? '✦' : '·';
      s.style.left = (e.clientX + 10 + (Math.random() * 10 - 5)) + 'px';
      s.style.top = (e.clientY + 14 + (Math.random() * 6 - 3)) + 'px';
      s.addEventListener('animationend', () => { s.remove(); vivantes--; });
      document.body.appendChild(s);
    }, { passive: true });
  }

  // ── Mouvements saccadés : la photo qui glisse sur la liste avance par images, à ~11 i/s ──
  const animer = Element.prototype.animate;
  Element.prototype.animate = function (k, o) {
    if (!calme && this.classList?.contains('flyer') && o && typeof o === 'object') {
      const d = Math.min(o.duration || 400, 900);
      o = { ...o, duration: d, easing: `steps(${Math.max(4, Math.round(d / 90))}, end)` };
    }
    return animer.call(this, k, o);
  };

  // ── Ligne d'accroche (accueil) : chaque mot se tape lettre par lettre ─────────────────
  const mot = document.querySelector('.bl-mot');
  let taper = () => {};
  if (mot && !calme) {
    let ecrit = mot.textContent, minuterie = 0;
    taper = cible => {
      clearInterval(minuterie);
      let i = 0;
      ecrit = ''; mot.textContent = '';
      minuterie = setInterval(() => {
        ecrit = cible.slice(0, ++i); mot.textContent = ecrit;
        if (i >= cible.length) clearInterval(minuterie);
      }, 55);
    };
    new MutationObserver(() => {
      const t = mot.textContent;
      if (t !== ecrit && t) taper(t);          // le script de la V3 a changé de mot : on le retape
    }).observe(mot, { childList: true, characterData: true, subtree: true });
  }

  // ── Photos : elles se chargent comme sur un modem (floues, puis nettes, de haut en bas) ──
  if (!calme && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entrees => entrees.forEach(e => {
      if (!e.isIntersecting) return;
      const im = e.target; io.unobserve(im);
      const go = () => im.classList.add('modem');
      im.complete ? go() : im.addEventListener('load', go, { once: true });
    }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.p-gallery img, img.p-hero, .p-hero img, .strip img, .figs img').forEach(im => io.observe(im));
  }

  // ── Pied de page : les petits boutons 88 × 31 ──────────────────────────────────────────
  const pied = [...document.querySelectorAll('.site-foot')].pop();
  if (pied) {
    const b = document.createElement('div');
    b.className = 'retro-badges'; b.setAttribute('aria-hidden', 'true');
    b.innerHTML = '<span>FIZE LAB<br>EDITION 99</span><span>IMPRESSION<br>3D</span><span class="trame"><b>PARIS 18E</b></span>'
      + '<span>FAIT<br>MAIN</span><small>Meilleur affichage en 1024 × 768</small>';
    pied.appendChild(b);
  }

  // ── Changement de page : des rectangles pointillés s'ouvrent depuis le clic, sablier ────
  const zoom = (x, y, fin) => {
    const N = 7, W = innerWidth, H = innerHeight, w0 = 24, h0 = 16, boites = [];
    for (let i = 0; i < N; i++) setTimeout(() => {
      const k = (i + 1) / N, w = w0 + (W - w0) * k, h = h0 + (H - h0) * k;
      const cx = x + (W / 2 - x) * k, cy = y + (H / 2 - y) * k;
      const r = document.createElement('div'); r.className = 'retro-zoom';
      Object.assign(r.style, { left: (cx - w / 2) + 'px', top: (cy - h / 2) + 'px', width: w + 'px', height: h + 'px' });
      document.body.appendChild(r); boites.push(r);
      if (boites.length > 3) boites.shift().remove();      // on n'en garde que quelques-uns : l'effet de traînée
      if (i === N - 1) setTimeout(fin, 70);
    }, i * 34);
  };
  addEventListener('click', e => {
    if (calme || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || !/^https?:$/.test(u.protocol)) return;
    if (u.pathname === location.pathname && u.hash) return;          // ancre dans la même page
    e.preventDefault(); e.stopImmediatePropagation();
    root.classList.add('retro-attente');
    zoom(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2, () => { location.href = u.href; });
  }, true);
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    document.querySelectorAll('.retro-zoom').forEach(r => r.remove());
    root.classList.remove('retro-attente');
  });

  // ── L'intro : l'ordinateur s'allume, démarre, se connecte, et le site apparaît ─────────
  // (accueil seulement, une fois par visite ; la classe retro-boot est posée dès l'en-tête)
  if (!root.classList.contains('retro-boot')) return;
  try { sessionStorage.setItem('fize99-intro', '1'); } catch {}
  const boot = document.createElement('div'); boot.id = 'retro-boot';
  boot.innerHTML = '<div class="ligne-crt"></div><div class="ecran"></div>';
  const passer = document.createElement('button'); passer.id = 'retro-skip'; passer.type = 'button'; passer.textContent = 'SKIP INTRO ▶';
  root.append(boot, passer);
  const ecran = boot.querySelector('.ecran'), crt = boot.querySelector('.ligne-crt');
  let fini = false, coupe = false;
  const attendre = ms => new Promise(r => setTimeout(r, coupe ? 0 : ms));
  const ecrire = async (txt, vitesse = 14) => {
    for (const c of txt) { if (coupe) break; ecran.textContent += c; if (c !== ' ') await attendre(c === '\n' ? 90 : vitesse); }
  };
  // fin du chargement de la V3 : son écran de chargement (#loading) a disparu, ou 7 s au plus
  const charge = new Promise(r => {
    const t0 = performance.now();
    const v = () => (!document.getElementById('loading') || performance.now() - t0 > 7000) ? r() : setTimeout(v, 100);
    v();
  });

  async function demarrer() {
    // la ligne cathodique s'ouvre
    crt.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 180, easing: 'steps(6)', fill: 'forwards' });
    await attendre(200);
    crt.animate([{ transform: 'scaleY(1)', opacity: 1 }, { transform: `scaleY(${innerHeight / 2})`, opacity: 1 }, { transform: `scaleY(${innerHeight / 2})`, opacity: 0 }],
      { duration: 260, easing: 'steps(5)', fill: 'forwards' });
    await attendre(300);
    await ecrire('FIZE LAB  BIOS  EDITION 1999\nATELIER D\'IMPRESSION 3D  -  PARIS 18E\n\n', 10);
    await attendre(150);
    const tests = [['MEMOIRE VIVE', '640 KO'], ['BUSE', '0,4 MM'], ['PLATEAU', 'CHAUD'], ['FILAMENT', 'CHARGE']];
    for (const [a, b] of tests) {
      await ecrire(a.padEnd(18, '.') + ' ' + b.padEnd(8, ' '), 9);
      await attendre(170); await ecrire('OK\n', 0);
    }
    await ecrire('\nCONNEXION A FIZELAB.COM ... 56K\n', 12);
    await attendre(250);
    // barre de progression en blocs : elle attend le vrai chargement du site avant de finir
    const N = 20, base = ecran.textContent + 'CHARGEMENT DU LABO  [';
    let p = 0, pret = false; charge.then(() => { pret = true; });
    while (p < N) {
      if (coupe) break;
      if (p < N - 3 || pret) p++;
      ecran.textContent = base + '█'.repeat(p) + '░'.repeat(N - p) + ']  ' + String(Math.round(p / N * 100)).padStart(3, ' ') + ' %';
      await attendre(pret ? 45 : 70);
    }
    await ecrire('\n\nC:\\FIZELAB> START_', 20);
    await attendre(380);
    reveler();
  }

  // le noir se dissout par carrés tirés au hasard, et le logo s'allume derrière
  function reveler() {
    if (fini) return; fini = true;
    passer.remove();
    ecran.style.visibility = 'hidden'; crt.remove();
    const cv = document.createElement('canvas'), T = innerWidth < 800 ? 18 : 24;
    const cols = Math.ceil(innerWidth / T), rangs = Math.ceil(innerHeight / T);
    cv.width = cols; cv.height = rangs;                    // un pixel du canvas = un carré à l'écran
    const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, cols, rangs);
    boot.style.background = 'transparent'; boot.appendChild(cv);
    root.classList.remove('retro-boot');
    const st = document.getElementById('stage');
    if (st) { st.classList.add('retro-allume'); setTimeout(() => st.classList.remove('retro-allume'), 1000); }
    document.querySelectorAll('.entree').forEach(el => { el.classList.remove('entree'); void el.offsetWidth; el.classList.add('entree'); });
    if (mot) taper(mot.textContent);
    const ordre = Array.from({ length: cols * rangs }, (_, i) => i).sort(() => Math.random() - 0.5);
    const DUREE = 650, t0 = performance.now();
    let fait = 0;
    const image = now => {
      const k = Math.min(1, (now - t0) / DUREE), cible = Math.floor(ordre.length * k);
      for (; fait < cible; fait++) g.clearRect(ordre[fait] % cols, Math.floor(ordre[fait] / cols), 1, 1);
      k < 1 ? requestAnimationFrame(image) : boot.remove();
    };
    requestAnimationFrame(image);
    setTimeout(() => boot.remove(), 2500);                 // filet de sécurité
  }

  const sauter = () => { if (fini) return; coupe = true; setTimeout(reveler, 30); };
  passer.addEventListener('click', sauter);
  addEventListener('keydown', e => { if (['Escape', 'Enter', ' '].includes(e.key)) sauter(); });
  setTimeout(() => { if (!fini) sauter(); }, 14000);       // jamais bloqué sur l'intro
  demarrer();
})();
