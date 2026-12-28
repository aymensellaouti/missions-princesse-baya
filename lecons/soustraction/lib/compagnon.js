/* Le personnage 3D (personnage-3d/) dans une leçon : il se tient dans la place libre de chaque scène, parle avec la voix
 * enregistrée (audio/ar/levres.js), montre le tableau et réagit aux réponses. S'il manque, la leçon est exactement la même
 * sans lui. À charger après engine.js et timings.js ; appeler Compagnon(scenes) avant boot().
 *   scenes : { étape: [[repère ou seconde, { x, bas, h, miroir, attitude, geste }], …] }   x : son milieu, bas : ses pieds,
 *   h : sa hauteur, en unités de la scène (1600 × 900) ; chaque ligne complète la précédente.
 * Adresse de la page : ?perso=agent|princesse|0 choisit sa tenue ou le retire, &calme=1 le garde immobile. */
'use strict';
function Compagnon(scenes) {
  const q = new URLSearchParams(location.search), tenue = q.get('perso') || 'agent';
  const calme = q.has('calme') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (tenue === '0') return;
  const hote = document.createElement('div'); hote.id = 'compagnon'; hote.setAttribute('aria-hidden', 'true');
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
    #compagnon { position: absolute; pointer-events: none; opacity: 0; transition: opacity .3s; } #compagnon.la { opacity: 1; }
    #compagnon.glisse { transition: left .7s ease-in-out, top .7s ease-in-out, width .7s ease-in-out, height .7s ease-in-out, opacity .3s; }
    #compagnon canvas { display: block; width: 100%; height: 100%; } .avec-perso .mascot { display: none; }
    .avec-perso .card.screen.quiz .fb { max-width: 1070px; }   /* le message s'arrête avant lui */` }));
  let perso = null, cle = '', etape = -1, parle = null;
  const instant = (id, t) => (typeof t === 'number' ? t : TIMINGS[id].marks[t]);
  function poser(id, n, glisse) {
    const p = Object.assign({}, ...scenes[id].slice(0, n).map(l => ({ geste: null, ...l[1] }))), l = Math.min(p.h * .78, 420);
    hote.classList.toggle('glisse', glisse && !calme);
    Object.assign(hote.style, { left: p.x - l / 2 + 'px', top: p.bas - p.h + 'px', width: l + 'px', height: p.h + 'px' });
    if (!perso.installer(hote, { cadre: p.geste === 'fete' ? 'saut' : 'entier', miroir: !!p.miroir, calme })) { retirer(); return; }
    perso.attitude(p.attitude || null); if (p.geste) perso.geste(p.geste);
  }
  function retirer() { perso = null; hote.remove(); document.documentElement.classList.remove('avec-perso'); }
  function suivre() {
    if (!perso) return; requestAnimationFrame(suivre);
    const b = BEATS[P.i], lignes = scenes[b.id], la = !!lignes && $('cover').hidden; hote.classList.toggle('la', la); if (!la) { cle = ''; return; }
    const n = Math.max(1, lignes.filter(l => instant(b.id, l[0]) <= P.t).length), c = P.i + ':' + n;
    if (c !== cle) { cle = c; poser(b.id, n, etape === P.i); etape = P.i; if (!perso) return; }
    const a = P.playing && !P.waiting && !P.done ? P.audio : null;
    if (a !== parle) { parle = a; perso.parler(a ? { audio: a, levres: (window.LEVRES || {})[b.id] } : null); }
  }
  // Ses réactions aux réponses : la joie quand c'est juste, le pouce qui encourage sinon. Jamais de reproche.
  const poserQuestions = quiz;
  window.quiz = (pos, questions, ...reste) => poserQuestions(pos, questions.map(o => ({ ...o, build: (corps, api) => o.build(corps, { ...api, grade(ok, ...r) { if (perso) { perso.regarder(); perso.geste(ok ? 'joie' : 'pouce'); } return api.grade(ok, ...r); } }) })), ...reste);
  let retour; document.addEventListener('pointerdown', e => { if (!perso) return; perso.regarder(e.clientX, e.clientY); clearTimeout(retour); retour = setTimeout(() => perso && perso.regarder(), 3000); }, { passive: true });
  const s = document.createElement('script'); s.src = '../../../personnage-3d.js'; s.async = true;
  s.onload = () => { perso = window.Personnage3D ? Personnage3D.creer({ tenue }) : null; if (!perso) return; $('ui').before(hote); document.documentElement.classList.add('avec-perso'); suivre(); };
  document.head.append(s);
}
