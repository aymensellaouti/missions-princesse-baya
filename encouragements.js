/*
 * Encouragements : ce que l'enfant voit et entend après un effort. Chargé AVANT jeu.js, qui
 * l'appelle avec ses outils (J). Choix expliqués dans ../etat-de-l-art/encouragements-motivation.html.
 *
 * Règles suivies :
 *   - le message dit CE QUI est réussi (la compétence), jamais « tu es intelligent » ni « incroyable » ;
 *   - la fête est proportionnée : petit mot après un exercice, applaudissements et feu d'artifice pour
 *     une vraie réussite, trophée pour une notion maîtrisée. Une réussite tous les jours pareille lasse ;
 *   - une difficulté reçoit un pouce, ce qui est déjà réussi, puis ce qu'on reprend : pas de feu d'artifice ;
 *   - rien ne révèle une erreur avant le rapport : la chasse aux erreurs reste entière ;
 *   - rien ne bloque l'écran ; 3 secondes au plus, moins de 3 éclats par seconde (épilepsie photosensible) ;
 *     coupé si l'appareil demande moins d'animations ; réglage dans la zone parent.
 */
window.MODULE_ENCOURAGEMENTS = function (J) {
  'use strict';
  const { TH, esc } = J;
  const actif = () => J.S().settings.fetes !== false;
  const reduit = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- messages : variés, sur ce que l'enfant a fait ---------- */
  let tour = Math.floor(Math.random() * 7);
  const varier = L => L[tour++ % L.length];
  const liste = L => { const x = [...new Set(L)].slice(0, 3).map(t => `<b>${esc(t)}</b>`); return x.length < 2 ? x.join('') : x.slice(0, -1).join(', ') + ' et ' + x[x.length - 1]; };
  const EN_ROUTE = [`Tu avances, continue !`, `Un de plus, garde ce rythme !`, `Bien, tu ne lâches rien !`, `C'est fait, on passe au suivant !`, `Tu restes concentré${TH.e}, c'est bien !`];

  /* ---------- son : applaudissements fabriqués sur place, sans fichier ---------- */
  let claps = null;
  function applaudir() {
    const ac = J.audio(); if (!ac) return;
    try {
      if (!claps) { // une salle d'une vingtaine de mains : chaque clap est un très court souffle
        const f = ac.sampleRate, N = Math.floor(f * 2.4), b = ac.createBuffer(1, N, f), d = b.getChannelData(0);
        for (let m = 0; m < 22; m++) {
          let t = Math.random() * .25; const pas = .19 + Math.random() * .09, force = .25 + Math.random() * .4;
          while (t < 2.25) {
            const i0 = Math.floor(t * f), env = Math.min(1, t / .25) * Math.min(1, (2.4 - t) / 1), n = Math.floor(f * .022);
            for (let i = 0; i < n && i0 + i < N; i++) d[i0 + i] += (Math.random() * 2 - 1) * force * env * Math.exp(-i / (f * .0045));
            t += pas * (.9 + Math.random() * .2);
          }
        }
        let max = 0; for (let i = 0; i < N; i++) max = Math.max(max, Math.abs(d[i])); // volume égal d'une fois à l'autre, sans saturer
        for (let i = 0; i < N; i++) d[i] *= .9 / (max || 1);
        claps = b;
      }
      const s = ac.createBufferSource(), p = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = claps; p.type = 'bandpass'; p.frequency.value = 1500; p.Q.value = .7; g.gain.value = .8;
      s.connect(p).connect(g).connect(ac.destination); s.start();
    } catch (e) { /* pas de son */ }
  }

  /* ---------- feu d'artifice, sur la toile des confettis ---------- */
  let feuNo = 0;
  function feu(nb) {
    if (reduit || (J.DEMO && !J.montrer)) return;
    const c = document.getElementById('confetti'); if (!c || !c.getContext) return;
    const ctx = c.getContext('2d'), moi = ++feuNo; c.width = innerWidth; c.height = innerHeight; c.style.display = 'block';
    const cols = ['#f0b429', '#2e86de', '#e55039', '#27ae60', '#8e44ad', '#16a085'], P = [];
    const fusees = Array.from({ length: nb }, (_, k) => ({ t: k * 380, x: c.width * (.15 + .7 * ((k * .37 + Math.random() * .2) % 1)), y: c.height * (.15 + Math.random() * .3), col: cols[k % cols.length] }));
    const t0 = performance.now(), fin = nb * 380 + 1500; let av = t0;
    (function image(t) {
      if (moi !== feuNo) return;
      const dt = Math.min(40, t - av) / 16; av = t; ctx.clearRect(0, 0, c.width, c.height);
      fusees.forEach(f => {
        const a = t - t0 - f.t; if (a < 0 || f.fini) return;
        if (a < 420) { const p = a / 420, y = c.height - (c.height - f.y) * (1 - (1 - p) * (1 - p)); ctx.fillStyle = f.col; ctx.beginPath(); ctx.arc(f.x, y, 4, 0, 7); ctx.fill(); return; }
        f.fini = true;
        for (let i = 0; i < 64; i++) { const an = i / 64 * 6.283, v = 2.5 + Math.random() * 4.5; P.push({ x: f.x, y: f.y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vie: 1, r: 3 + Math.random() * 3.5, col: Math.random() < .8 ? f.col : '#fff3c4' }); }
      });
      P.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .98; p.vy = p.vy * .98 + .07 * dt; p.vie -= .014 * dt; if (p.vie <= 0) return; ctx.globalAlpha = p.vie; ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); });
      ctx.globalAlpha = 1;
      if (t - t0 < fin) requestAnimationFrame(image); else { ctx.clearRect(0, 0, c.width, c.height); c.style.display = 'none'; }
    })(t0);
  }

  /* ---------- bandeau d'encouragement, en haut d'un écran de résultat ---------- */
  const GENRES = { trophee: '🏆', bravo: '👏', bien: '🌟', pouce: '👍' };
  const bandeau = (genre, titre, lignes) => `<div class="fete fete-${genre}${actif() ? '' : ' calme'}" role="status"><div class="fete-ico" aria-hidden="true">${GENRES[genre]}</div>
    <div class="fete-t"><div class="fete-titre">${esc(titre)}</div>${lignes.filter(Boolean).map(l => `<p>${l}</p>`).join('')}</div></div>`;
  function jouer(genre) {
    if (!actif()) return;
    if (genre === 'trophee') { J.SFX.unlock(); applaudir(); feu(6); }
    else if (genre === 'bravo') { J.SFX.unlock(); applaudir(); feu(4); }
    else if (genre === 'bien') { J.SFX.star(); J.confetti(70); }
    else J.SFX.pouce();
  }

  /* ---------- petit mot après un exercice, sans dire si les réponses sont justes ---------- */
  function petit(html) {
    document.querySelectorAll('.petit-mot').forEach(x => x.remove());
    if (!actif()) return;
    const t = document.createElement('div'); t.className = 'petit-mot'; t.setAttribute('role', 'status'); t.innerHTML = html;
    document.body.appendChild(t); setTimeout(() => t.remove(), 1900);
  }
  const exerciceFait = (no, total, complet) => petit(complet ? `💪 <b>${no} sur ${total}</b> · ${varier(EN_ROUTE)}` : `<b>${no} sur ${total}</b> · On avance, tu pourras chercher ce qui manque à la fin.`);
  const cahierFait = () => { petit('📝 <b>Bravo, c\'est fait !</b> Tu as travaillé sur ton cahier jusqu\'au bout.'); jouer('bien'); };
  const leconFaite = () => { petit('🎬 <b>Leçon terminée, bravo !</b> Sers-t\'en tout de suite dans l\'exercice.'); jouer('bien'); };
  const chasseFaite = (repare, reste) => petit(repare && reste ? `🔍 Tu en as retrouvé une partie ${TH.toutSeul} : ${repare} réparée${repare > 1 ? 's' : ''}. On regarde le reste ensemble juste après.` : repare ? varier([`🔍 Réparé ! Relire et corriger, c'est comme ça qu'on apprend.`, `🔍 Trouvé ${TH.toutSeul} ! Ta relecture a servi.`]) : `👍 Tu as cherché, et ça compte. On regarde la solution ensemble juste après.`);

  /* ---------- résultats : R = { reussis, fragiles } (noms des compétences) ---------- */
  const rapport = R => (R.fragiles.length
    ? { genre: 'pouce', titre: `C'est bien, ${TH.prenom}, tu es allé${TH.e} jusqu'au bout !`, lignes: [R.reussis.length ? `Déjà réussi : ${liste(R.reussis)}.` : 'Tu t\'es attaqué' + TH.e + ' à des exercices difficiles, et c\'est comme ça qu\'on progresse.', `Il manque encore un petit quelque chose : ${liste(R.fragiles)}. Cherche, tu peux le trouver ${TH.toutSeul} !`] }
    : { genre: 'bravo', titre: `Bravo, ${TH.prenom} !`, lignes: [`Tout est juste du premier coup : ${liste(R.reussis)}.`] });
  function mission(R) { // fin de mission
    if (R.pct >= .7 || !R.fragiles.length) return { genre: R.tout ? 'trophee' : 'bravo', titre: `${R.tout ? 'Un grand bravo' : 'Bravo'}, ${TH.prenom} !`, lignes: [R.reussis.length ? `Tu as réussi : ${liste(R.reussis)}.` : 'Mission menée jusqu\'au bout.', R.fragiles.length ? `Pour la prochaine fois : ${liste(R.fragiles)}.` : ''] };
    return { genre: 'pouce', titre: `Bravo pour ton effort, ${TH.prenom} !`, lignes: [R.reussis.length ? `Déjà réussi : ${liste(R.reussis)}.` : 'Tu es allé' + TH.e + ' jusqu\'au bout, même quand c\'était difficile.', `On va continuer à travailler ensemble : ${liste(R.fragiles)}.`, R.repare ? '🔍 Et tu as retrouvé des erreurs ' + TH.toutSeul + ' : garde ce réflexe.' : ''] };
  }
  function seance(R) { // R.acquis, R.montes, R.reussis, R.fragiles
    const reste = R.fragiles.length ? `On reprend bientôt, tranquillement : ${liste(R.fragiles)}.` : '';
    if (R.acquis.length) return { genre: 'trophee', titre: `Un grand bravo, ${TH.prenom} !`, lignes: [`Tu maîtrises maintenant : ${liste(R.acquis)}. Tu l'as réussi plusieurs fois, à tous les niveaux.`, reste] };
    if (R.montes.length) return { genre: 'bravo', titre: `Bravo, ${TH.prenom}, tu montes de niveau !`, lignes: [`Nouveau niveau pour : ${liste(R.montes)}.`, reste] };
    if (R.reussis.length >= R.fragiles.length) return { genre: 'bien', titre: `Belle séance, ${TH.prenom} !`, lignes: [`Tu as réussi : ${liste(R.reussis)}.`, reste] };
    return { genre: 'pouce', titre: `Bravo pour ton effort, ${TH.prenom} !`, lignes: [R.reussis.length ? `Déjà réussi : ${liste(R.reussis)}.` : 'C\'était difficile, et tu es allé' + TH.e + ' jusqu\'au bout.', `Il manque encore un petit quelque chose : ${liste(R.fragiles)}. On le revoit bientôt, avec le cours si tu en as besoin.`] };
  }
  const html = x => bandeau(x.genre, x.titre, x.lignes);
  return { petit, exerciceFait, cahierFait, leconFaite, chasseFaite, rapport, mission, seance, html, jouer, applaudir };
};
