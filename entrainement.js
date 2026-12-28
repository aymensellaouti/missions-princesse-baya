/*
 * Entraînement au quotidien (facultatif) : une séance courte par jour sur les notions du trimestre
 * en cours, toutes matières. Chargé AVANT jeu.js, qui l'appelle avec ses outils (J). Contenu :
 * AGENT_TRIMESTRES (pack/trimestre*.js), un élément par trimestre. Une séance suit le déroulement d'une mission : consigne lue, exercices,
 * rapport, chasse aux erreurs, correction.
 *
 * Adaptation, notion par notion, d'après le premier essai :
 *   80 % et plus deux fois de suite → niveau suivant (100 % sur 4 questions ou plus : tout de suite) ; au niveau 3 → maîtrisée ;
 *   entre 50 et 80 %, ou erreurs toutes réparées à la chasse → même niveau, la notion revient vite ;
 *   sous 50 % et pas réparé → un niveau de moins, et la fiche de cours est remontrée.
 * Une notion réussie revient après 2, 4 puis 7 jours, une notion maîtrisée après 7, 14 puis 30 jours.
 */
window.MODULE_ENTRAINEMENT = function (J) {
  'use strict';
  const TRIS = (window.AGENT_TRIMESTRES || []).slice().sort((a, b) => (a.id < b.id ? -1 : 1)); if (!TRIS.length) return null;
  const { T, esc, rich, today, plural } = J;
  const NOTIONS = [];
  TRIS.forEach(tri => tri.MATIERES.forEach((mat, r) => { mat.rang = r; mat.notions.forEach((n, k) => NOTIONS.push(Object.assign(n, { tri, mat, rang: k }))); }));
  const parId = id => NOTIONS.find(n => n.id === id);
  const SEUIL = 80, BAS = 50, MAX_JOUR = 3;
  const NOM_NIV = J.TH.niveaux || ['', 'Découverte', 'En progrès', 'Expert'];

  /* ---------- état : S.entr (s'ajoute à la sauvegarde du jeu) ---------- */
  // n[id] : niv 1 à 3, serie de réussites, acq (maîtrisée : nombre de révisions réussies + 1), due (date),
  // h : [date, niveau, justes au 1er essai, justes après la chasse, total], fiche : à remontrer, vus : tirages.
  // pri[id] : 'oui' (vue en classe, à travailler maintenant) ou 'non' (pas encore). encours : séance interrompue.
  const E = () => { const S = J.S(); const e = S.entr && typeof S.entr === 'object' ? S.entr : (S.entr = {}); ['n', 'pri'].forEach(k => { if (!e[k] || typeof e[k] !== 'object') e[k] = {}; }); if (!Array.isArray(e.seances)) e.seances = []; if (!Array.isArray(e.err)) e.err = []; return e; };
  const etat = id => E().n[id];
  // Trimestre en cours : choisi par le parent (S.entr.tri), sinon d'après la date. Les séances le suivent ;
  // l'enfant peut ouvrir les autres trimestres (vue), pour revoir ou prendre de l'avance.
  const triId = id => TRIS.find(t => t.id === id);
  const triDate = d => { const m = +d.slice(5, 7), j = +d.slice(8); return m >= 9 && (m < 12 || j <= 20) ? 't1' : m === 12 || m <= 3 ? 't2' : 't3'; };
  const triCourant = () => triId(E().tri) || triId(triDate(today())) || TRIS[TRIS.length - 1];
  let vue = null;
  const triVu = () => vue || triCourant();
  const jour = (d, n) => { const [a, m, j] = d.split('-').map(Number), x = new Date(Date.UTC(a, m - 1, j + n)); return x.toISOString().slice(0, 10); };
  const pct = h => (h[4] ? Math.round(100 * h[2] / h[4]) : 0);
  const dernier = s => (s && s.h.length ? pct(s.h[s.h.length - 1]) : null);
  const commencee = s => !!(s && s.h.length);

  /* ---------- hasard reproductible ---------- */
  function hasard(graine) {
    let x = graine >>> 0 || 1;
    const f = () => { x = (x + 0x6D2B79F5) >>> 0; let t = x; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const r = { f, ent: (a, b) => a + Math.floor(f() * (b - a + 1)), un: L => L[Math.floor(f() * L.length)] };
    r.melange = L => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    r.tirer = (L, n) => r.melange(L).slice(0, n);
    return r;
  }

  // Dans un texte arabe, une égalité ou un signe < > se lit de gauche à droite, comme en classe : sans
  // isolement, le navigateur inverse l'ordre des nombres et retourne les signes.
  const NB = '(?:\\{\\d+\\}|\\d+|__)', CALCUL = new RegExp(`(?:×\\s*)?${NB}(?:\\s*[-+−×=<>]\\s*${NB})+|×\\s*${NB}|(?<=\\s)[<>](?=\\s)`, 'g');
  const iso = (t, rtl) => (rtl && t ? t.replace(CALCUL, x => `\u2066${x}\u2069`) : t);

  /* ---------- fabrication d'un exercice (objet simple, gardé tel quel dans la sauvegarde) ---------- */
  function fabriquer(n, niv, r, vus) {
    const def = n.niv[niv - 1], ex = { type: def.type, kind: n.mat.kind, titre: n.titre, notion: n.id, niv };
    ['consigne', 'cats', 'puce', 'vide', 'labels'].forEach(k => { if (def[k]) ex[k] = def[k]; });
    if (n.mat.rtl) ex.rtl = true;
    // Les éléments les moins vus d'abord, puis au hasard.
    const moinsVus = (L, k) => { const c = i => (vus && vus[niv + '.' + i]) || 0, ordre = r.melange(L.map((_, i) => i)).sort((a, b) => c(a) - c(b)).slice(0, k); if (vus) ordre.forEach(i => { vus[niv + '.' + i] = c(i) + 1; }); return ordre.map(i => L[i]); };
    if (def.gen) Object.assign(ex, def.gen(r));
    else if (def.variantes) Object.assign(ex, moinsVus(def.variantes, 1)[0]);
    else ex.items = r.melange(moinsVus(def.banque, def.n || 5));
    if (def.type === 'order') { if (!ex.items) ex.items = ex.a; while (ex.items.length > 1 && ex.items.every((x, i) => x === ex.a[i])) ex.items = r.melange(ex.items); }
    if (def.type === 'choice') ex.items = ex.items.map(it => Object.assign({}, it, { opts: it.fixe ? it.opts : r.melange(it.opts) }));
    if (ex.question) ex.question = Object.assign({}, ex.question, { opts: r.melange(ex.question.opts) });
    if (n.fiche.lecon) ex.lecon = n.fiche.lecon;
    if (niv < 3) ex.aide = '💡 ' + n.fiche.regles[0];
    ['consigne', 'aide', 'solution'].forEach(k => { if (ex[k]) ex[k] = iso(ex[k], ex.rtl); });
    return ex;
  }

  /* ---------- composition d'une séance ---------- */
  function ouvrables(tri) { // par matière, la prochaine notion à découvrir : pas plus de 3 notions en chantier à la fois
    const e = E(), out = [];
    tri.MATIERES.forEach(m => {
      const neuves = m.notions.filter(n => !commencee(e.n[n.id]) && e.pri[n.id] !== 'non'), voulues = neuves.filter(n => e.pri[n.id] === 'oui');
      const chantier = m.notions.filter(n => commencee(e.n[n.id]) && !e.n[n.id].acq && e.pri[n.id] !== 'non').length;
      if (voulues.length) out.push(...voulues.slice(0, 2)); else if (neuves.length && chantier < 3) out.push(neuves[0]);
    });
    return out;
  }
  function composer(d, tri) {
    const e = E(), neuves = ouvrables(tri), connues = NOTIONS.filter(n => commencee(e.n[n.id]) && e.pri[n.id] !== 'non'), dejaVues = connues.filter(n => n.tri === tri);
    // Une notion d'un autre trimestre, au plus, quand son jour de révision est arrivé.
    const anciennes = connues.filter(n => n.tri !== tri && e.n[n.id].due <= d);
    const score = n => {
      const s = e.n[n.id], v = e.pri[n.id] === 'oui' ? 25 : 0;
      if (!commencee(s)) return 50 + v;
      const retard = (Date.parse(d) - Date.parse(s.due)) / 864e5;
      if (retard < 0) return -20 + retard + v / 5;                          // pas encore à revoir : seulement pour compléter
      return (s.acq ? 35 : dernier(s) < BAS ? 90 : dernier(s) < SEUIL ? 75 : 60) + Math.min(20, retard * 3) + v;
    };
    const pris = [], reste = [...dejaVues, ...neuves, ...anciennes]; let nouv = 0;
    const compte = m => pris.filter(n => n.mat.id === m.id).length;
    const maxNouv = dejaVues.length < 3 ? 4 : 2;
    while (pris.length < (nouv >= 3 ? 4 : 5) && reste.length) {
      let mieux = -1, ms = -Infinity;
      reste.forEach((n, i) => {
        if (n.tri !== tri && pris.some(x => x.tri !== tri)) return;
        if (compte(n.mat) >= 2 || (!commencee(e.n[n.id]) && nouv >= maxNouv)) return;
        const recent = e.seances.length ? e.seances[e.seances.length - 1].ids.some(x => parId(x) && parId(x).mat.id === n.mat.id) : false;
        const v = score(n) - 45 * compte(n.mat) - (recent ? 5 : 0) + (n.mat.id === 'maths' ? 8 : 0) - n.mat.rang * .1;
        if (v > ms) { ms = v; mieux = i; }
      });
      if (mieux < 0) break;
      const n = reste.splice(mieux, 1)[0]; pris.push(n); if (!commencee(e.n[n.id])) nouv++;
    }
    // On commence par ce qu'il réussit le mieux, pour se mettre en confiance.
    const force = n => (commencee(e.n[n.id]) ? dernier(e.n[n.id]) + (e.n[n.id].acq ? 50 : 0) : 60);
    pris.sort((a, b) => force(b) - force(a));
    return pris;
  }

  /* ---------- déroulement ---------- */
  function lancer(liste, titre) {
    const e = E(), r = hasard(J.AUTO ? 7 + e.seances.length * 31 : Date.now()), fiches = {};
    const exercices = liste.map((n, k) => {
      const s = e.n[n.id] || (e.n[n.id] = { niv: 1, serie: 0, acq: 0, due: today(), h: [], fiche: true, vus: {} });
      if (s.fiche) fiches[k] = 1;
      return fabriquer(n, s.niv, r, s.vus);
    });
    const m = { id: 'E', entr: true, lieu: '🏋️', titre, exercices, guide: J.TH.guideRapport };
    J.setRun({ idx: -1, m, entr: true, fiches, ex: 0, answers: [], phase: 'play', t0: Date.now(), tick: Date.now(), warned: false, hunt: [], hp: 0, lu: {}, comp: {} });
    J.journalLigne('E'); J.showExercise();
  }
  const faitesAujourdhui = () => E().seances.filter(s => s.d === today()).length;
  function peutJouer() {
    if (faitesAujourdhui() < MAX_JOUR || J.DEMO) return true;
    J.toast('🌙 Bravo, tu as assez travaillé pour aujourd\'hui ! À demain.', 'info'); return false;
  }
  function neuve(f) {
    const e = E(); if (!peutJouer()) return;
    if (e.encours && !J.DEMO && !window.confirm('Une séance est déjà commencée. L\'abandonner et en commencer une autre ?')) return;
    e.encours = null; f();
  }
  const seanceDuJour = () => neuve(() => { const L = composer(today(), triVu()); if (!L.length) { J.toast('Aucune notion ouverte : un parent peut en ouvrir dans la zone parent.', 'info'); return; } lancer(L, 'Séance du ' + J.dateCourte(today())); });
  function sauver(run) { // même contenu que la sauvegarde d'une mission, avec les exercices tirés
    const c = {}; ['m', 'fiches', 'ex', 'phase', 'ecran', 'answers', 'lu', 'comp', 'hunt', 'hp', 'warned'].forEach(k => { c[k] = run[k]; });
    E().encours = Object.assign(c, { valides: run.valides || {}, first: run.first || null, firstAnswers: run.firstAnswers || null, final: run.final || null, elapsed: Date.now() - run.t0 });
  }
  const enCours = () => { const c = E().encours; return c && c.m && Array.isArray(c.m.exercices) && c.m.exercices.every(x => T[x.type] && parId(x.notion)) ? c : null; };
  function reprendre() {
    const c = enCours(); if (!c) { E().encours = null; J.save(); return accueil(); }
    J.setRun(Object.assign(J.deepCopy(c), { idx: -1, entr: true, t0: Date.now() - (c.elapsed || 0), tick: Date.now() })); J.reprendreEcran();
  }

  /* ---------- fiche de cours : objectif, petite situation, règles, exemple ---------- */
  function htmlFiche(n) {
    const ar = n.mat.rtl, f = n.fiche, r = t => rich(iso(t, ar)), L = ar ? ['في هذا الدّرس، ', 'أتذكّر', 'مثال'] : ['Dans cette leçon, ', 'Je retiens', 'Exemple'];
    return `<article class="card fiche k-${n.mat.kind}" ${J.sens(ar ? 'rtl' : 'ltr')}>${J.CPT.etiquette({ notion: n.id })}<header class="ex-head"><span class="kicon">📖</span><h2>${rich(n.titre)}</h2></header>
      <p class="f-but">${L[0]}${r(f.but)}</p><p class="f-sit">${r(f.sit)}</p>
      <h3>${L[1]}</h3><ul>${f.regles.map(x => `<li>${r(x)}</li>`).join('')}</ul><p class="f-ex"><b>${L[2]} :</b> ${r(f.ex)}</p>${f.lecon ? J.boutonLecon({ lecon: f.lecon, rtl: ar }) : ''}</article>`;
  }
  // Appelée par jeu.js avant un exercice : rend vrai si la fiche s'affiche d'abord.
  function porteFiche(run, idx) {
    if (run.phase !== 'play' || !run.fiches || run.fiches[idx] !== 1) return false;
    const n = parId(run.m.exercices[idx].notion), s = etat(n.id);
    const el = J.screen(`${J.missionBar()}<p class="center f-intro">${commencee(s) ? '🔁 On relit le cours ensemble avant de réessayer.' : '✨ Nouvelle notion ! Lis bien cette fiche avant de jouer.'}</p>${htmlFiche(n)}
      <div class="actions"><button class="btn primary big" data-compris="1">J'ai lu, je m'entraîne ➜</button></div>`, 'fiche-screen');
    J.startClock(); J.brancherLecons(el);
    el.querySelector('[data-compris]').onclick = () => { run.fiches[idx] = 2; J.showExercise(); };
    return true;
  }

  /* ---------- fin de séance : ce que les réponses changent ---------- */
  function ajuster(s, niv, ok1, ok2, tot, d) {
    const p = tot ? 100 * ok1 / tot : 0, avant = s.niv, acqAvant = s.acq; let effet;
    s.h.push([d, niv, ok1, ok2, tot]); if (s.h.length > 30) s.h.shift();
    s.fiche = false;
    if (p >= SEUIL) {
      s.serie++;
      if (s.acq) { s.acq = Math.min(4, s.acq + 1); s.due = jour(d, [0, 7, 14, 30, 30][s.acq]); effet = 'garde'; }
      else if (s.serie >= 2 || (ok1 === tot && tot >= 4)) {
        s.serie = 0;
        if (s.niv < 3) { s.niv++; s.due = jour(d, 2); effet = 'monte'; } else { s.acq = 1; s.due = jour(d, 7); effet = 'acquis'; }
      } else { s.due = jour(d, 2 * s.niv); effet = 'bien'; }
    } else {
      s.serie = 0; s.due = jour(d, 1); s.acq = 0;
      if (p < BAS && ok2 < tot) { s.niv = Math.max(1, s.niv - 1); s.fiche = true; effet = 'cours'; }
      else effet = 'encore';
    }
    return { effet, avant, acqAvant };
  }
  // L'effet de la dernière réponse, retrouvé dans l'historique : sert au bilan, y compris pour une séance
  // enregistrée par une ancienne version. Mêmes règles qu'ajuster (comparé dans l'autotest).
  const effetDe = s => {
    const [, niv, ok1, ok2, tot] = s.h[s.h.length - 1], p = tot ? 100 * ok1 / tot : 0;
    if (p >= SEUIL) return s.acq > 1 ? 'garde' : s.acq ? 'acquis' : s.niv > niv ? 'monte' : 'bien';
    return p < BAS && ok2 < tot ? 'cours' : 'encore';
  };
  const CHEMIN = { monte: s => `Niveau ${s.niv - 1} réussi, <b>niveau ${s.niv} débloqué</b> 🚀`, acquis: () => '<b>Notion maîtrisée !</b> 🏆', garde: () => '<b>Toujours maîtrisée !</b> 🏆', bien: s => `Niveau ${s.niv} : <b>encore une réussite</b> et ${s.niv < 3 ? 'tu passes au suivant' : 'tu la maîtrises'}`, encore: s => `Niveau ${s.niv} : on la revoit demain`, cours: () => 'On relira le cours ensemble la prochaine fois 📖' };
  // Les trois niveaux d'une notion : réussis (✔), en cours (rempli à moitié s'il manque une réussite), à venir.
  const chemin = s => `<span class="e-pas" aria-hidden="true">${[1, 2, 3].map(k => { const fait = s.acq || k < s.niv; return `<i class="${fait ? 'fait' : k === s.niv ? 'ici' + (s.serie ? ' demi' : '') : ''}">${fait ? '✔' : k}</i>`; }).join('')}</span>`;
  const jourDit = (ok1, ok2, tot) => `<b>${ok1} sur ${tot}</b>${ok1 === tot ? ', tout juste 👏' : 100 * ok1 / tot >= SEUIL ? ', réussi 👍' : ok2 === tot ? ', puis tout corrigé 🔍' : ok2 > ok1 ? `, puis ${ok2} en cherchant 🔍` : ', on s\'entraîne encore 💪'}`;
  const nomNotion = n => ((window.AGENT_COMPETENCES || {})[n.id] || [])[1] || n.titre;
  function fin() {
    const run = J.run(), e = E(), d = today(); let ok = 0, tot = 0;
    run.m.exercices.forEach((ex, k) => {
      const a = run.first[k], b = run.final[k], ok1 = a.filter(x => x.ok).length, ok2 = b.filter(x => x.ok).length, s = e.n[ex.notion];
      ok += ok1; tot += a.length;
      ajuster(s, ex.niv, ok1, ok2, a.length, d);
    });
    // Réponses de calcul à reprendre : [date, notion, erreur reconnue ou '', question, réponse donnée, attendue].
    if (J.ERR) { run.m.exercices.forEach((ex, k) => run.first[k].forEach(x => { if (x.calcul) e.err.push([d, ex.notion, x.err ? x.err.id : '', x.err ? x.q : '', x.given, x.exp]); })); if (e.err.length > 200) e.err = e.err.slice(-200); }
    const rep = run.first.reduce((t, a, k) => t + a.filter((x, j) => !x.ok && run.final[k][j].ok).length, 0);
    J.compterTemps(); const jl = J.journalLigne('E'); jl.fini = true;
    e.seances.push({ d, ms: Date.now() - run.t0, min: J.minutes(), ok, tot, rep, ids: run.m.exercices.map(x => x.notion) }); if (e.seances.length > 200) e.seances.shift();
    run.fini = true; e.encours = null; J.save(); bilan(true);
  }
  // Bilan de la dernière séance, construit depuis l'historique : à la fin de la séance, puis à la demande.
  function bilan(neuf) {
    const e = E(), sc = e.seances[e.seances.length - 1]; if (!sc) return accueil();
    J.route('entrainement/bilan');
    const lignes = sc.ids.map(parId).filter(n => n && commencee(e.n[n.id])).map(n => { const s = e.n[n.id], [, , ok1, ok2, tot] = s.h[s.h.length - 1]; return { n, s, ok1, ok2, tot, effet: effetDe(s) }; });
    const noms = L => L.map(l => nomNotion(l.n)), rep = sc.rep, quand = sc.d === today() ? 'Aujourd\'hui' : `Le ${J.dateCourte(sc.d)}`, min = sc.min === undefined ? Math.floor(sc.ms / 60000) : sc.min;
    // Le bilan se fait notion par notion : pas de note globale de la séance.
    const de = x => lignes.filter(l => l.effet === x), fete = J.ENC.seance({ acquis: noms(de('acquis')), montes: noms(de('monte')), reussis: noms(lignes.filter(l => ['bien', 'garde'].includes(l.effet))), fragiles: noms(lignes.filter(l => ['encore', 'cours'].includes(l.effet))) });
    const el = J.screen(`<h1 class="center">${neuf ? 'Séance terminée' : 'Mon dernier bilan'} 🏋️</h1>${J.ENC.html(fete)}
      <p class="center muted">${min > 90 ? '' : `⏱ ${min} min · `}séance n° ${e.seances.length}${neuf ? '' : ` du ${J.dateCourte(sc.d)}`}${rep ? ` · 🔍 ${plural(rep, 'erreur retrouvée', 'erreurs retrouvées')} ${J.TH.toutSeul}` : ''}</p>
      <ul class="card e-bilan"><li class="e-tete" aria-hidden="true"><span class="e-t"></span><span class="e-auj">${quand}</span><span class="e-ch">Mon chemin</span></li>${lignes.map(l => `<li><span class="kicon">${J.KIND[l.n.mat.kind]}</span><span class="e-t"><bdi>${rich(l.n.titre)}</bdi>${l.n.mat.rtl || l.n.mat.kind === 'en' ? `<small>${esc(nomNotion(l.n))}</small>` : ''}</span>
        <span class="e-auj"><small class="e-lab">${quand}</small><span>${jourDit(l.ok1, l.ok2, l.tot)}</span></span><span class="e-ch"><small class="e-lab">Mon chemin</small>${chemin(l.s)}<span>${CHEMIN[l.effet](l.s)}</span></span></li>`).join('')}</ul>
      <div class="actions"><button class="btn ghost" data-carte="1">🗺️ Carte des missions</button><button class="btn primary big" data-entr="1">Mon entraînement ➜</button></div>`, 'e-fin');
    if (neuf) J.ENC.jouer(fete.genre);
    el.querySelector('[data-carte]').onclick = () => { J.setRun(null); J.showMap(); };
    el.querySelector('[data-entr]').onclick = () => { J.setRun(null); accueil(); };
  }

  /* ---------- écran « Mon entraînement » ---------- */
  const etoiles = s => { const k = !commencee(s) ? 0 : s.acq ? 3 : s.niv - 1; return `<span class="e-etoiles" aria-label="${k} sur 3">${'★'.repeat(k)}<i>${'★'.repeat(3 - k)}</i></span>`; };
  // « 1er, 2e et 3e trimestre »
  const nomsTrimestres = () => { const L = TRIS.map(t => t.trimestre), court = L.slice(0, -1).map(x => x.replace(/ trimestre$/, '')); return court.length ? `${court.join(', ')} et ${L[L.length - 1]}` : L[0]; };
  const onglets = actif => `<nav class="onglets" aria-label="Partie du jeu"><button type="button" class="${actif === 'map' ? 'on' : ''}" data-ong="map">🗺️ Mes missions<small>je consolide ce que j'ai appris</small></button><button type="button" class="${actif === 'entr' ? 'on' : ''}" data-ong="entr">🏋️ Mon entraînement<small>${esc(nomsTrimestres())}</small></button></nav>`;
  function brancherOnglets(el) { el.querySelectorAll('[data-ong]').forEach(b => { b.onclick = ev => { ev.stopPropagation(); if (b.dataset.ong === 'map') J.showMap(); else accueil(); }; }); }
  const sousOnglets = () => (TRIS.length < 2 ? '' : `<nav class="tris" aria-label="Trimestre">${TRIS.map(t => `<button type="button" class="${t === triVu() ? 'on' : ''}" data-tri="${t.id}">${esc(t.trimestre)}${t === triCourant() ? '<small>en ce moment</small>' : ''}</button>`).join('')}</nav>`);
  function accueil() {
    if (J.run() && !J.run().fini) J.leaveRunOk();
    J.setRun(null); J.route('entrainement' + (triVu() === triCourant() ? '' : '/' + triVu().id));
    const e = E(), c = enCours(), fait = faitesAujourdhui(), tri = triVu(), ND = NOTIONS.filter(n => n.tri === tri), acq = ND.filter(n => (e.n[n.id] || {}).acq).length, jours = new Set(e.seances.map(s => s.d)).size;
    const el = J.screen(`${onglets('entr')}
      <div class="map-head"><h1>Mon entraînement du ${esc(tri.trimestre)}</h1><p>${e.seances.length ? `📅 <b>${plural(jours, 'jour')}</b> d'entraînement · 🏆 <b>${acq}</b> notion${acq > 1 ? 's' : ''} maîtrisée${acq > 1 ? 's' : ''} sur ${ND.length}` : `Une petite séance par jour, environ 10 minutes, pour travailler les leçons du trimestre et devenir expert${J.TH.e}.`}</p></div>
      ${sousOnglets()}<div class="actions">${c ? `<button class="btn primary big" data-rep="1">▶ Reprendre ma séance</button>` : fait ? `<span class="e-fait">✅ Séance du jour faite. À demain !</span><button class="btn ghost" data-jour="1">Encore une séance</button>` : '<button class="btn primary big" data-jour="1">▶ Ma séance du jour</button>'}${e.seances.length ? '<button class="btn ghost" data-bilan="1">📋 Mon dernier bilan</button>' : ''}</div>${tri === triCourant() ? '' : `<p class="center muted">${tri.id < triCourant().id ? '🔁 Ici, tu revois un trimestre déjà passé.' : '🚀 Ici, tu prends de l\'avance.'}</p>`}
      ${e.seances.length ? '<p class="center muted e-legende">Mon chemin vers la maîtrise : <b>★</b> niveau 1 réussi · <b>★★</b> niveau 2 réussi · <b>★★★</b> notion maîtrisée</p>' : ''}
      ${tri.MATIERES.map(m => `<section class="card e-mat k-${m.kind}"><h3>${J.KIND[m.kind]} ${esc(m.nom)}</h3><div class="e-notions">${m.notions.map(n => { const s = e.n[n.id], non = e.pri[n.id] === 'non'; return `<button type="button" class="e-notion${commencee(s) ? '' : ' neuve'}${s && s.acq ? ' acq' : ''}" data-n="${n.id}"${non ? ' disabled' : ''}><bdi ${J.sens(m.rtl ? 'rtl' : 'ltr')}>${rich(n.titre)}</bdi>${non ? '<small>🔒 plus tard</small>' : etoiles(s)}</button>`; }).join('')}</div></section>`).join('')}`, 'entr-screen');
    brancherOnglets(el);
    el.querySelectorAll('[data-tri]').forEach(x => { x.onclick = () => { vue = triId(x.dataset.tri); accueil(); }; });
    const b = el.querySelector('[data-jour]'); if (b) b.onclick = seanceDuJour;
    const r = el.querySelector('[data-rep]'); if (r) r.onclick = reprendre;
    const bl = el.querySelector('[data-bilan]'); if (bl) bl.onclick = () => bilan(false);
    el.querySelectorAll('[data-n]').forEach(x => { x.onclick = () => voirNotion(x.dataset.n); });
  }
  // Écran demandé par une route (jeu.js, aller) : entrainement/ou/id.
  function aller(ou, id) {
    if (ou === 'seance' && enCours()) return reprendre();
    if (ou === 'bilan') return bilan(false);
    const n = ou === 'notion' && parId(id);
    vue = n ? n.tri : triId(ou) || null;
    return n && E().pri[id] !== 'non' ? voirNotion(id) : accueil();
  }
  function voirNotion(id) {
    const n = parId(id), s = etat(id); J.route('entrainement/notion/' + id);
    const el = J.screen(`${htmlFiche(n)}<p class="center">${commencee(s) ? `Niveau ${s.niv} : <b>${NOM_NIV[s.niv]}</b>${s.acq ? ' · 🏆 maîtrisée' : ''} · dernier résultat : ${dernier(s)} %` : '✨ Pas encore commencée'}</p>
      <div class="actions"><button class="btn ghost" data-retour="1">← Mon entraînement</button><button class="btn primary big" data-go="1">▶ M'entraîner sur cette notion</button></div>`, 'fiche-screen');
    J.brancherLecons(el);
    el.querySelector('[data-retour]').onclick = accueil;
    el.querySelector('[data-go]').onclick = () => neuve(() => {
      const st = E().n[id] || (E().n[id] = { niv: 1, serie: 0, acq: 0, due: today(), h: [], fiche: true, vus: {} }); st.fiche = false; // il vient de la lire
      lancer([n], n.mat.nom + ', une notion');
    });
  }

  /* ---------- zone parent ---------- */
  // Nature probable de la difficulté : erreurs réparées seul à la chasse = attention ; non réparées = à réexpliquer.
  function diagnostic(s) {
    if (!commencee(s)) return { cls: 'gris', txt: '⚪ pas commencée' };
    if (s.acq) return { cls: 'vert', txt: '🏆 maîtrisée' };
    const H = s.h.slice(-3), err = H.reduce((t, h) => t + h[4] - h[2], 0), rep = H.reduce((t, h) => t + h[3] - h[2], 0), p = dernier(s);
    if (p >= SEUIL) return { cls: 'vert', txt: '🟢 en bonne voie' };
    return { cls: p < BAS ? 'rouge' : 'jaune', txt: `${p < BAS ? '🔴' : '🟡'} ${err && rep / err >= .6 ? `surtout de l'attention : ${J.TH.il} répare ${J.TH.seul}` : 'à réexpliquer'}` };
  }
  function parent() {
    const e = E(), rouges = NOTIONS.filter(n => commencee(e.n[n.id]) && ['rouge', 'jaune'].includes(diagnostic(e.n[n.id]).cls));
    const tc = triCourant(), suite = composer(today(), tc);
    return `<div class="card e-parent"><h3>🏋️ Entraînement au quotidien</h3>
      <p><label><b>Trimestre en cours :</b> <select data-tri-parent="1"><option value="">Automatique, d'après la date (${esc((triId(triDate(today())) || tc).trimestre)})</option>${TRIS.map(t => `<option value="${t.id}"${e.tri === t.id ? ' selected' : ''}>${esc(t.trimestre)}</option>`).join('')}</select></label></p>
      <p>${e.seances.length ? `${plural(e.seances.length, 'séance')} en ${plural(new Set(e.seances.map(s => s.d)).size, 'jour')}. Les résultats sont plus haut, dans l'évaluation par compétence ; ici, l'organisation des séances et le détail de chaque notion.` : 'Pas encore de séance. La première fait découvrir quatre notions, avec leur fiche de cours.'}</p>
      ${rouges.length ? `<p><b>À reprendre ensemble :</b> ${rouges.map(n => `<bdi>${esc(n.titre)}</bdi> (${esc(n.mat.nom)})`).join(', ')}.</p>` : ''}
      <p><b>Prochaine séance :</b> ${suite.map(n => `<bdi>${esc(n.titre)}</bdi>`).join(' · ') || 'aucune notion ouverte'}.</p>
      ${TRIS.map(t => `<details class="e-tri"${t === tc ? ' open' : ''}><summary><b>${esc(t.trimestre)}</b></summary>${t.MATIERES.map(m => `<details class="e-det"><summary>${J.KIND[m.kind]} <b>${esc(m.nom)}</b> : ${m.notions.filter(n => (e.n[n.id] || {}).acq).length} maîtrisée(s), ${m.notions.filter(n => commencee(e.n[n.id])).length} commencée(s) sur ${m.notions.length}</summary>
        <div class="tscroll"><table class="ptable"><tr><th>Notion</th><th>Niveau</th><th>1er essai, puis après la chasse</th><th>État</th><th>Revient le</th><th>En classe</th></tr>
        ${m.notions.map(n => { const s = e.n[n.id], g = diagnostic(s), h = s && s.h[s.h.length - 1], v = e.pri[n.id] || ''; return `<tr><td><bdi>${esc(n.titre)}</bdi><br><span class="muted small">${esc(n.src)}</span></td><td>${commencee(s) ? s.niv + ' / 3' : '-'}</td><td>${h ? `${pct(h)} %, puis ${J.pc(h[3], h[4])} %` : '-'}</td><td><span class="obj-etat ${g.cls}">${g.txt}</span></td><td>${commencee(s) ? J.dateCourte(s.due) : '-'}</td>
          <td><select data-pri="${n.id}" aria-label="Avancement en classe"><option value="">Automatique</option><option value="oui"${v === 'oui' ? ' selected' : ''}>Vue en classe : priorité</option><option value="non"${v === 'non' ? ' selected' : ''}>Pas encore : attendre</option></select></td></tr>`; }).join('')}</table></div></details>`).join('')}</details>`).join('')}
      <p class="muted small">Le jeu choisit seul : une notion ratée revient le lendemain, une notion réussie revient plus tard à un niveau plus élevé. 80 % du premier coup deux fois de suite (ou 100 % une fois, sur 4 questions au moins) fait monter d'un niveau. Sous 50 % sans réparation, le niveau descend et le cours est remontré. La colonne « En classe » sert à suivre le rythme de l'école. ${MAX_JOUR} séances par jour au plus.</p></div>`;
  }
  // Résultats de l'entraînement pour l'évaluation par compétence : une ligne par notion et par séance.
  const series = () => { const e = E(), K = window.AGENT_COMPETENCES || {}; return NOTIONS.filter(n => K[n.id] && commencee(e.n[n.id])).flatMap(n => { const s = e.n[n.id]; return s.h.map(h => ({ comp: K[n.id][0], nom: K[n.id][1], d: h[0], n: h[4], ok1: h[2], ok2: h[3], suivi: s.acq ? '🏆 maîtrisée' : `niveau ${s.niv} sur 3` })); }); };
  const erreurs = () => E().err.map(([d, , id, q, given, exp]) => ({ d, id, q, given, exp }));
  function brancherParent(el) {
    const t = el.querySelector('[data-tri-parent]'); if (t) t.onchange = () => { const e = E(); if (t.value) e.tri = t.value; else delete e.tri; vue = null; J.save(); };
    el.querySelectorAll('[data-pri]').forEach(x => { x.onchange = () => { const e = E(); if (x.value) e.pri[x.dataset.pri] = x.value; else delete e.pri[x.dataset.pri]; J.save(); }; }); }

  /* ---------- démos et autotest ---------- */
  // Élève simulé : p = chance de répondre juste ; rep = chance de réparer.
  const ecarts = []; // autotest : effet relu dans l'historique différent de l'effet calculé
  function simuler(jours, chance, rep, r, tri) {
    let d = '2027-01-04'; const e = E(), compos = [];
    for (let k = 0; k < jours; k++, d = jour(d, 1)) {
      const L = composer(d, tri || triCourant()); compos.push(L.map(n => [n.id, commencee(e.n[n.id])])); let ok = 0, tot = 0;
      L.forEach(n => { const s = e.n[n.id] || (e.n[n.id] = { niv: 1, serie: 0, acq: 0, due: d, h: [], fiche: true, vus: {} }), N = 5, a = Array.from({ length: N }, () => r.f() < chance(n, s)), o1 = a.filter(Boolean).length, o2 = o1 + a.filter(x => !x && r.f() < rep).length; ok += o1; tot += N; const { effet } = ajuster(s, s.niv, o1, o2, N, d); if (effetDe(s) !== effet) ecarts.push(`${n.id} : ${effetDe(s)} au lieu de ${effet}`); });
      e.seances.push({ d, ms: 600000, ok, tot, rep: 0, ids: L.map(n => n.id) });
    }
    return compos;
  }
  function demo(p) {
    const quoi = p.get('ecran') || 'accueil', r = hasard(5); vue = triId(p.get('tri')) || null;
    if (p.has('jours')) simuler(+p.get('jours'), n => ({ maths: .75, arabe: .85, eveil: .92, francais: .6, anglais: .95 })[n.mat.id], .5, r);
    if (quoi === 'fiche') return voirNotion(p.get('n') || 'm-sens');
    if (quoi === 'ex') { const n = parId(p.get('n')); J.setRun({ idx: -1, entr: true, fiches: {}, m: { id: 'E', entr: true, lieu: '🏋️', titre: 'Démo', exercices: [fabriquer(n, +p.get('niv') || 1, hasard(+p.get('g') || 3), {})] }, ex: 0, answers: [], phase: 'play', t0: Date.now(), warned: true, hunt: [], hp: 0, lu: { 0: { s: 'ok' } }, comp: { 0: { ok: true } } }); return J.showExercise(); }
    if (quoi === 'fin') { lancer(composer(today(), triVu()), 'Démo'); const run = J.run(); run.answers = run.m.exercices.map((ex, k) => (k % 2 ? J.demoAnswers(ex) : T[ex.type].correct(ex))); run.first = J.gradeAll(run.answers); run.final = J.gradeAll(run.m.exercices.map(ex => T[ex.type].correct(ex))); return fin(); }
    // Une séance reconstituée : seance=notion:justes-après correction-total,… (&min=4)
    if (quoi === 'bilan') {
      const ids = (p.get('seance') || 'm-nombres:4-5-5,a-madi:6-6-6,e-respiration:5-5-5,f-present:6-6-6').split(',').map(x => { const [id, r3] = x.split(':'), [a, b, c] = r3.split('-').map(Number), s = E().n[id] || (E().n[id] = { niv: 1, serie: 0, acq: 0, due: today(), h: [], fiche: true, vus: {} }); ajuster(s, s.niv, a, b, c, today()); return id; });
      E().seances.push({ d: today(), ms: 0, min: +p.get('min') || 4, ok: 0, tot: 0, rep: ids.reduce((t, id) => { const h = E().n[id].h.slice(-1)[0]; return t + h[3] - h[2]; }, 0), ids });
      return bilan(!p.has('relu'));
    }
    // Erreurs d'enfant plausibles (erreurs.js) : la correction, puis ce que voit le parent.
    if (quoi === 'erreurs' || (quoi === 'parent' && J.ERR && p.has('jours'))) {
      const L = ['m1-nombres', 'm1-addition', 'm1-soustraction', 'm-sens', 'm-tables', 'm-poser', 'm1-complement'].map(parId).filter(Boolean), ex = L.map((n, k) => fabriquer(n, [3, 2, 2, 1, 2, 3, 2][k], r, {}));
      const rate = ex.map((x, k) => { const a = J.deepCopy(T[x.type].correct(x)); x.items.forEach((it, i) => { if (i > 1 || (k + i) % 4 === 3) return;
        const poss = x.type === 'choice' ? it.opts : Array.from({ length: 9999 }, (_, g) => String(g)), par = {}; poss.forEach(g => { const c = J.ERR.reconnaitre(x, it, g); if (c && !['calcul', 'add-trop', 'sub-trop', 'nb-ordre'].includes(c.id)) (par[c.id] = par[c.id] || []).push(g); });
        const id = r.un(Object.keys(par)); if (id) { const g = r.un(par[id]); if (x.type === 'vertical') a[i].r = g; else a[i] = g; } }); return a; });
      J.setRun({ idx: -1, entr: true, fiches: {}, m: { id: 'E', entr: true, lieu: '🏋️', titre: 'Démo', exercices: ex }, ex: 0, answers: rate, phase: 'play', t0: Date.now(), warned: true, hunt: [], hp: 0, lu: {}, comp: {} });
      const run = J.run(); run.first = run.final = J.gradeAll(rate);
      if (quoi === 'erreurs') return J.reprendreEcran(Object.assign(run, { ecran: 'correction' }));
      ex.forEach((x, k) => run.first[k].forEach(y => { if (y.calcul) E().err.push([today(), x.notion, y.err ? y.err.id : '', y.err ? y.q : '', y.given, y.exp]); })); J.setRun(null);
    }
    if (quoi === 'parent') { J.ouvrirParent(); document.querySelectorAll('.e-det').forEach((x, i) => { x.open = i < 2; }); return; }
    if (quoi === 'seance') return lancer(composer(today(), triVu()), 'Démo');
    return accueil();
  }
  function autotest(check, outils) {
    const bac = document.createElement('div'); bac.style.display = 'none'; document.body.appendChild(bac);
    const ids = new Set(); let nEx = 0; const parNotion = {};
    NOTIONS.forEach(n => {
      check(!ids.has(n.id), `Entraînement : identifiant en double ${n.id}`); ids.add(n.id);
      check(J.CPT.connue((window.AGENT_COMPETENCES || {})[n.id]), `${n.tri.id} ${n.id} : compétence absente ou inconnue`);
      check(n.niv.length === 3 && n.fiche && n.fiche.but && n.fiche.sit && n.fiche.regles.length > 0 && n.fiche.ex && n.src, `${n.tri.id} ${n.id} : 3 niveaux et fiche complète attendus`);
      [1, 2, 3].forEach(niv => { const vus = {}, textes = new Set();
        for (let g = 1; g <= 12; g++) {
          const ou = `${n.tri.id} ${n.id} niveau ${niv} tirage ${g}`;
          try {
            const ex = J.deepCopy(fabriquer(n, niv, hasard(g * 97), vus)); nEx++; textes.add(JSON.stringify(ex.items));
            if (J.ERR) ex.items.forEach(it => check(J.ERR.itemValide(it), `${ou} : erreur annoncée invalide ${JSON.stringify(it.err)}`));
            check(!!ex.consigne && ex.items.length >= 2, `${ou} : consigne ou questions manquantes`);
            if (ex.type === 'choice') ex.items.forEach(it => check(it.opts.includes(it.a) && it.opts.length >= 2 && new Set(it.opts).size === it.opts.length, `${ou} : choix mal formés « ${it.q} » ${JSON.stringify(it.opts)} → ${it.a}`));
            if (ex.type === 'number') ex.items.forEach(it => check(Number.isInteger(it.a) && it.a >= 0 && it.a <= 9999, `${ou} : résultat ${it.a}`));
            if (ex.type === 'vertical') ex.items.forEach(it => check(J.compute(it) > 0 && J.compute(it) <= 9999, `${ou} : résultat ${J.compute(it)}`));
            if (ex.type === 'order') check(ex.a.length === ex.items.length && new Set(ex.a).size === ex.a.length && ex.a.every(x => ex.items.includes(x)), `${ou} : ordre invalide`);
            if (ex.type === 'classify') check(ex.items.every(it => ex.cats[it.c]), `${ou} : colonne invalide`);
            if (ex.type === 'repair') ex.items.forEach(it => check(J.tokenize(it.s).length === J.tokenize(it.a).length && it.s !== it.a, `${ou} : phrase « ${it.s} »`));
            const grand = ex.type !== 'vertical' && JSON.stringify(ex, (k, v) => (k === 'fig' ? '' : v)).match(/\d{5,}/); check(!grand, `${ou} : nombre au-delà de 9999 (${grand})`);
            if (ex.question) check(ex.question.opts.length === 3 && ex.question.opts.includes(ex.question.a), `${ou} : mini-question`);
            const b = document.createElement('div'); bac.appendChild(b);
            const juste = T[ex.type].grade(ex, T[ex.type].render(ex, T[ex.type].correct(ex), b, { mission: { id: 'E' } })());
            check(juste.every(x => x.ok), `${ou} : réponse juste refusée`);
            if (ex.type !== 'order') check(!T[ex.type].grade(ex, J.demoAnswers(ex))[0].ok, `${ou} : réponse fausse acceptée`);
            b.remove();
          } catch (err) { check(false, `${ou} : exception ${err.message}`); }
        }
        check(textes.size >= 2, `${n.tri.id} ${n.id} niveau ${niv} : toujours le même exercice`);
      });
    });
    // Adaptation : élèves simulés sur un trimestre.
    const neuf = () => { J.setS(J.fresh()); };
    let C; vue = null;
    TRIS.forEach(tri => {
      const ND = NOTIONS.filter(n => n.tri === tri), ou = `Adaptation ${tri.id}`;
      neuf(); C = simuler(80, () => 1, 1, hasard(1), tri); const acq = ND.filter(n => (E().n[n.id] || {}).acq).length;
      check(acq === ND.length, `${ou} : élève parfait, ${acq} notions maîtrisées sur ${ND.length}`);
      check(C.every(L => L.length >= 4 && L.length <= 5), `${ou} : une séance compte 4 ou 5 exercices`);
      check(C.slice(0, 20).every(L => new Set(L.map(x => parId(x[0]).mat.id)).size >= 3), `${ou} : au moins 3 matières par séance`);
      check(C.slice(1).every(L => L.filter(x => !x[1]).length <= 2), `${ou} : 2 nouvelles notions au plus par séance`);
      check(C.every(L => L.every(x => parId(x[0]).tri === tri)), `${ou} : notion d'un autre trimestre jamais commencé`);
      neuf(); simuler(30, () => 0, 0, hasard(2), tri);
      check(Object.values(E().n).every(s => s.niv === 1 && !s.acq && s.fiche), `${ou} : élève en échec, il doit rester au niveau 1 avec le cours`);
      check(Object.keys(E().n).length <= 15, `${ou} : trop de notions ouvertes en même temps`);
      const [n1, n2] = ND.filter(n => n.mat.id === 'maths');
      neuf(); C = simuler(40, n => (n === n1 ? 0 : 1), 0, hasard(3), tri);
      const vu = id => C.filter(L => L.some(x => x[0] === id)).length;
      check(vu(n1.id) > 2 * vu(n2.id), `${ou} : une notion ratée doit revenir plus souvent (${vu(n1.id)} contre ${vu(n2.id)})`);
      const der = ND.filter(n => n.mat.id === 'maths').pop();
      neuf(); E().pri[der.id] = 'oui'; E().pri[n1.id] = 'non'; const L1 = composer('2027-01-04', tri).map(n => n.id); check(L1.includes(der.id) && !L1.includes(n1.id), `${ou} : réglage du parent ignoré`);
    });
    if (TRIS.length > 1) {
      const [A, B] = TRIS; neuf(); simuler(10, () => .6, .5, hasard(4), A); const L = composer('2027-02-01', B);
      check(L.filter(n => n.tri === A).length === 1 && L.filter(n => n.tri === B).length >= 3, 'Trimestres : une seule notion ancienne à revoir par séance');
    }
    check(triDate('2026-10-05') === 't1' && triDate('2026-12-26') === 't2' && triDate('2027-02-10') === 't2' && triDate('2027-04-12') === 't3', 'Trimestres : choix par la date');
    check(!ecarts.length, `Entraînement : bilan relu différent (${ecarts.length}) ${ecarts.slice(0, 3).join(' ; ')}`);
    const s0 = () => ({ niv: 2, serie: 0, acq: 0, due: '', h: [], fiche: false, vus: {} });
    let s = s0(); ajuster(s, 2, 4, 5, 5, '2027-01-31'); check(s.niv === 2 && s.due === '2027-02-04', 'Adaptation : 80 % une fois');
    ajuster(s, 2, 4, 5, 5, '2027-02-04'); check(s.niv === 3, 'Adaptation : 80 % deux fois fait monter');
    s = s0(); ajuster(s, 2, 1, 5, 5, '2027-01-10'); check(s.niv === 2 && !s.fiche && /attention/.test(diagnostic(s).txt), 'Adaptation : tout réparé, le niveau ne descend pas');
    s = s0(); ajuster(s, 2, 1, 2, 5, '2027-01-10'); check(s.niv === 1 && s.fiche && s.due === '2027-01-11' && /réexpliquer/.test(diagnostic(s).txt), 'Adaptation : échec, niveau plus bas et cours');
    // Parcours complet par clics : accueil, séance, interruption, reprise, chasse, bilan.
    try {
      neuf(); const { app, click, lireSiBesoin } = outils;
      J.showMap(); check(!!app.querySelector('[data-ong="entr"]'), 'Entraînement : onglet absent de la carte');
      click('[data-ong="entr"]'); check(app.querySelectorAll('[data-n]').length === NOTIONS.filter(n => n.tri === triCourant()).length, 'Entraînement : notions absentes de l\'accueil');
      TRIS.forEach(t => { if (TRIS.length < 2) return; click(`[data-tri="${t.id}"]`); check(app.querySelectorAll('[data-n]').length === NOTIONS.filter(n => n.tri === t).length, `Entraînement : notions du ${t.trimestre}`); });
      vue = null; accueil();
      click('[data-jour]'); check(!!app.querySelector('.fiche'), 'Entraînement : la fiche n\'est pas montrée pour une nouvelle notion');
      const nb = J.run().m.exercices.length; check(nb === 4, `Entraînement : première séance de ${nb} exercices`);
      const passer = faux => { if (app.querySelector('[data-compris]')) click('[data-compris]'); lireSiBesoin(); const run = J.run(), k = run.phase === 'play' ? run.ex : run.hunt[run.hp], ex = run.m.exercices[k]; run.answers[k] = faux ? J.demoAnswers(ex) : T[ex.type].correct(ex); J.showExercise(); click('[data-ok]'); if (app.querySelector('[data-ok][data-force]')) click('[data-ok]'); };
      passer(true); passer(false); J.saveRun();
      const garde = JSON.stringify(J.S()); J.setRun(null); J.setS(J.chargerEtat(garde)); accueil();
      check(!!app.querySelector('[data-rep]'), 'Entraînement : reprise non proposée'); click('[data-rep]');
      check(J.run().ex === 2 && J.run().m.exercices.length === nb, 'Entraînement : reprise au mauvais exercice');
      const g2 = JSON.stringify(J.S()); J.setRun(null); J.setS(J.chargerEtat(g2)); aller('seance'); check(J.run() && J.run().ex === 2, 'Entraînement : la route de la séance ne reprend pas');
      while (J.run().phase === 'play' && J.run().ex < nb) passer(false);
      check(!!app.querySelector('.report-screen'), 'Entraînement : rapport absent'); click('[data-hunt]'); passer(false);
      check(!!app.querySelector('.corr-screen'), 'Entraînement : correction absente'); click('[data-reward]');
      const e = E(); check(!!app.querySelector('.e-bilan') && e.seances.length === 1 && !e.encours && Object.values(e.n).every(x => x.h.length === 1), 'Entraînement : bilan de séance');
      check(Object.values(e.n).filter(x => x.niv === 2).length === nb - 1, 'Entraînement : niveaux après la séance');
      check(app.querySelectorAll('.e-pas').length === nb && app.querySelectorAll('.e-pas .fait').length === nb - 1, 'Entraînement : chemin affiché au bilan');
      check(!Object.keys(J.S().missions).length && !J.S().encours, 'Entraînement : la séance a touché aux missions');
      click('[data-entr]'); check(app.textContent.includes('Séance du jour faite'), 'Entraînement : séance du jour non signalée');
      // Séance gardée par une version plus ancienne (sans « min ») : le bilan se relit et ne change rien à l'historique.
      delete e.seances[0].min; const avantBilan = JSON.stringify(J.S()); J.setS(J.chargerEtat(avantBilan)); accueil(); click('[data-bilan]');
      check(app.querySelectorAll('.e-bilan .e-pas').length === nb && app.textContent.includes('Mon dernier bilan') && JSON.stringify(J.S()) === avantBilan, 'Entraînement : dernier bilan relu depuis l\'historique');
      aller('seance'); check(!!app.querySelector('[data-jour]'), 'Entraînement : séance finie, retour à l\'accueil attendu'); aller('bilan'); check(!!app.querySelector('.e-bilan'), 'Entraînement : route du bilan');
      aller('notion', NOTIONS[0].id); check(!!app.querySelector('[data-go]'), 'Entraînement : route d\'une notion'); aller('notion', 'inconnue'); check(!!app.querySelector('[data-jour]'), 'Entraînement : notion inconnue'); vue = null; accueil();
      J.ouvrirParent(); check(!!app.querySelector('.e-parent') && app.querySelectorAll('[data-pri]').length === NOTIONS.length, 'Entraînement : zone parent');
      const vieux = J.chargerEtat(JSON.stringify({ missions: { 1: { done: true, stars: 3 } }, settings: {} })); check(vieux.missions[1].stars === 3 && vieux.entr && typeof vieux.entr === 'object', 'Entraînement : ancienne sauvegarde');
    } catch (err) { check(false, 'Entraînement, parcours : ' + err.message); }
    bac.remove(); J.setRun(null); neuf();
    return `INFO   entraînement : ${TRIS.length} trimestre(s), ${NOTIONS.length} notions, ${nEx} exercices tirés et vérifiés, 3 élèves simulés par trimestre`;
  }

  return { accueil, aller, onglets, brancherOnglets, porteFiche, sauver, fin, series, parent, brancherParent, erreurs, demo, autotest };
};
