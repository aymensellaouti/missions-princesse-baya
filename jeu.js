/*
 * Moteur des jeux de missions (POC HTML5, sans dépendance), partagé par les packs :
 * « Les missions de l'Agent Skander », « Les missions de la Princesse Baya ».
 * Chaque pack fournit missions.js (window.AGENT_DATA : contenu et THEME : prénom,
 * textes du thème, clé de sauvegarde, objectifs spéciaux). Sans THEME, ce sont les
 * textes de l'Agent Skander.
 * Parcours d'une mission : briefing → exercices → rapport (nombre d'erreurs par
 * exercice, sans dire lesquelles) → chasse aux erreurs → correction → récompenses
 * → carte (la mission suivante se débloque).
 *
 * Pages de démonstration (état en mémoire, rien n'est enregistré) :
 *   ?demo=map&done=3   ?demo=brief&m=1   ?demo=ex&m=1&e=0   ?demo=report&m=3
 *   ?demo=hunt&m=3     ?demo=correction&m=3   ?demo=reward&m=3
 *   ?demo=carnet&done=6   ?demo=parent&done=4   ?demo=diplome
 *   ?demo=travail&m=3 (réponses gardées d'une mission)   ?demo=porte (entrée de la zone parent)
 *   &encours : une mission commencée ; &ancien=2 : 2 missions finies avant le tableau de bord
 *   ?demo=lecture&m=1&e=1&etat=attente|ecoute|echec|force|ok|sansmicro
 *   ?demo=question&m=1&e=1&etat=attente|aide
 *   &juste : tout est juste (rapport) ; &rate : mission peu réussie (récompense) ; &mot : petit mot après un exercice
 *   &feu : dans une démo, joue le feu d'artifice (sinon les captures sont figées) ; &fetes=non : fêtes coupées
 *   ?demo=entr&jours=12&ecran=accueil|fiche|ex|seance|fin (&n=m-sens&niv=2) : entraînement au quotidien
 * Autotest des données et des correcteurs : ?autotest
 */
(function () {
  'use strict';

  const D = window.AGENT_DATA;
  const MISSIONS = D.MISSIONS;
  const params = new URLSearchParams(location.search);
  const DEMO = params.has('demo') || params.has('autotest');
  // Textes du thème. Valeurs par défaut : le pack de l'Agent Skander (inchangé).
  const TH = Object.assign({
    cle: 'agentSkander.v1', prenom: 'Skander', il: 'il', e: '', toutSeul: 'tout seul', seul: 'seul',
    appel: 'agent', avatar: '🕵️', guideRapport: 'sandra',
    felicitations: 'Mission accomplie, Agent Skander !',
    zeroErreur: 'Rapport de mission : aucune erreur ! Travail d\'agent spécial. 🎉',
    chercheSeul: 'Je ne te dis pas lesquelles : un vrai agent les retrouve lui-même !',
    bravoLecture: 'Bravo, agent ! Consigne bien lue. 🕵️',
    regle1: '🕵️ <b>Règle secrète 1 : je lis TOUTE la consigne.</b>', regle1Rappel: 'c\'est la règle secrète 1 ! 🕵️',
    reglePreuve: 'règle secrète 2', reglesTitre: '🔐 Les 3 règles secrètes de l\'agent', reglesCarnet: '🔐 Les 3 règles secrètes',
    accepter: '🕵️ J\'accepte la mission', unParJour: '🌙 Une mission par jour, agent ! La prochaine s\'ouvre demain.',
    carteTitre: 'Opération Hiver : la carte au trésor', carteAria: 'Carte au trésor des 10 missions',
    carteDeco: [['🌴', 40, 80], ['🌊', 400, 560], ['⛰️', 600, 110], ['🌴', 950, 560], ['🌵', 330, 390], ['🐪', 960, 240]],
    carnet: '📒 Le carnet de l\'agent', gadgets: '🎒 Mes gadgets', nouveauGadget: 'Nouveau gadget', travailDe: 'le travail de l\'agent',
    diplomeTexte: 'pour avoir accompli les 10 missions secrètes de l\'Opération Hiver<br>avec courage, patience et vérification !',
    diplomeEncore: 'Encore un effort, agent !', signature: 'Signature du chef des agents',
    fluence: [75, 90],
    objTitre: '🎯 Objectifs du cahier',
    objIntro: 'Ces objectifs viennent de l\'évaluation du 1er trimestre, qui a servi à construire les missions. Chacun a une priorité et une nature de difficulté.',
    objBilan: '',
    prio: { haute: 'Priorité haute', moyenne: 'Priorité moyenne', basse: 'Priorité basse' },
    // Objectifs mesurés autrement : lecture chronométrée, consignes lues, mini-questions ;
    // ops : dans une opération posée, objectif de la soustraction et de l'addition.
    objLecture: 4, objConsignes: 6, objQuestions: 3, objOps: { '-': 1, '+': 8 },
    porte: [6, 9, 6, 9]
  }, D.THEME || {});
  const KEY = TH.cle;
  const KIND = { maths: '🧮', fr: '✏️', en: '🔤', ar: '✍️', ev: '🔬', defi: '🔍', flu: '📖' };
  const BONUS_MAX = 2;
  // Lecture de la consigne à voix haute : secondes de voix exigées par mot
  // (tolérant : un enfant de CE2 lit environ un mot par seconde, pauses comprises).
  const VOIX_PAR_MOT = 0.3, VOIX_MIN = 1.5, VOIX_MAX = 40, ESSAIS_LECTURE = 2;
  const AUTO = params.has('autotest');
  const later = (f, ms) => (AUTO ? f() : setTimeout(f, ms));
  const GRADED = t => t !== 'reading' && t !== 'paper';
  const REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------ */
  /* Utilitaires                                                         */
  /* ------------------------------------------------------------------ */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F');
  function rich(t) {
    return esc(t)
      .replace(/&lt;(\/?)(br|i|b)&gt;/g, '<$1$2>')
      .replace(/\{(\d+)\}/g, (m, n) => `<span class="num">${fmt(n)}</span>`)
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  }
  const plain = t => String(t || '').replace(/<[^>]+>/g, ' ').replace(/\{(\d+)\}/g, (m, n) => n).replace(/\*\*/g, '').replace(/[…_]{1,2}/g, ' ');
  function parseNum(v) {
    if (v == null) return null;
    const s = String(v).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s\u202F\u00A0.,]/g, '');
    return /^\d+$/.test(s) ? parseInt(s, 10) : null;
  }
  function normText(s, mode) {
    let r = String(s || '').replace(/[’‘`]/g, "'").replace(/\s+([.,!?;:])/g, '$1').replace(/\s+/g, ' ').trim();
    return mode === 'nocase' ? r.toLowerCase() : r;
  }
  const tokenize = s => String(s).match(/[^\s.!?,;:]+|[.!?,;:]/g) || [];
  const isPunct = t => /^[.!?,;:]$/.test(t);
  const joinTokens = tokens => normText(tokens.join(' '));
  const compute = it => (it.op === '-' ? it.a - it.b : it.op === '×' ? it.a * it.b : it.a + it.b);
  const signe = it => (it.op === '-' ? '−' : it.op === '×' ? '×' : '+');
  function today() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  const deepCopy = x => JSON.parse(JSON.stringify(x == null ? null : x));
  const plural = (n, s, p) => n + ' ' + (n > 1 ? (p || s + 's') : s);

  /* ------------------------------------------------------------------ */
  /* État (localStorage, repli en mémoire si indisponible)              */
  /* ------------------------------------------------------------------ */
  // encours : mission commencée et pas finie (reprise après fermeture de l'appli).
  // journal : travail réalisé, une ligne par jour et par mission.
  // travail : réponses de chaque mission terminée (premier essai et après la chasse),
  //           pour que le parent puisse les revoir. Le 1er essai est toujours gardé.
  // entr : entraînement au quotidien (entrainement.js), indépendant des missions.
  // lecons : leçons animées suivies jusqu'au bout (nombre de fois, date, scores du premier essai).
  // Toute nouvelle donnée s'AJOUTE à la sauvegarde : une sauvegarde d'une version
  // précédente doit toujours se charger sans rien perdre (testé par l'autotest).
  const fresh = () => ({ missions: {}, fluence: {}, settings: { son: true, unParJour: false, voix: true, fetes: true }, encours: null, journal: [], travail: {}, lecons: {}, entr: {} });
  function chargerEtat(raw) {
    const s = Object.assign(fresh(), JSON.parse(raw));
    s.settings = Object.assign(fresh().settings, s.settings);
    ['missions', 'fluence', 'travail', 'lecons', 'entr'].forEach(k => { if (!s[k] || typeof s[k] !== 'object' || Array.isArray(s[k])) s[k] = {}; });
    if (!Array.isArray(s.journal)) s.journal = [];
    return s;
  }
  let S = fresh();
  if (!DEMO) {
    try { const raw = localStorage.getItem(KEY); if (raw) S = chargerEtat(raw); } catch (e) { /* mémoire seule */ }
  }
  function save() { if (DEMO) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* mémoire seule */ } }
  const mState = id => S.missions[id] || {};
  const travailDe = id => { if (!S.travail || typeof S.travail !== 'object') S.travail = {}; return (S.travail[id] = Array.isArray(S.travail[id]) ? S.travail[id] : []); };
  const totalStars = () => Object.values(S.missions).reduce((t, m) => t + (m.stars || 0) + (m.bonus || 0), 0);
  function gradeOf(t) { let g = D.GRADES[0]; D.GRADES.forEach(x => { if (t >= x.min) g = x; }); return g; }
  const grade = () => gradeOf(totalStars());
  const nextGrade = () => D.GRADES.find(x => x.min > totalStars());
  const unlocked = idx => idx === 0 || !!mState(MISSIONS[idx - 1].id).done;
  function currentIndex() { const i = MISSIONS.findIndex(m => !mState(m.id).done); return i === -1 ? MISSIONS.length - 1 : i; }
  function textRecord(letter) {
    let best = null;
    MISSIONS.forEach(m => m.exercices.forEach(ex => {
      if (ex.type === 'reading' && ex.texte === letter && S.fluence[m.id] > 0) best = Math.max(best || 0, S.fluence[m.id]);
    }));
    return best;
  }
  function bestFluence() { const v = Object.values(S.fluence).filter(n => n > 0); return v.length ? Math.max(...v) : null; }

  /* ------------------------------------------------------------------ */
  /* Son (WebAudio) et voix (synthèse vocale)                            */
  /* ------------------------------------------------------------------ */
  let AC = null;
  function audio() {
    if (!S.settings.son || DEMO) return null;
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); return AC; } catch (e) { return null; }
  }
  function tone(freqs, dur, type, gap) {
    if (!audio()) return;
    try {
      freqs.forEach((f, i) => {
        const o = AC.createOscillator(), g = AC.createGain();
        const t = AC.currentTime + i * (gap || 0.09);
        o.type = type || 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.2, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.12));
        o.connect(g).connect(AC.destination); o.start(t); o.stop(t + (dur || 0.12) + 0.03);
      });
    } catch (e) { /* pas de son */ }
  }
  // Aucun son sur un clic, un passage d'écran ou un message : ils lassent vite. Il reste le chronomètre,
  // une nouvelle mission ouverte et les encouragements de fin.
  const SFX = {
    star: () => tone([880, 1175], 0.12, 'triangle'),
    unlock: () => tone([392, 523, 659, 784, 1046], 0.2, 'triangle', 0.1),
    pouce: () => tone([440, 554, 659], 0.22, 'sine', 0.16),
    end: () => tone([784, 659, 523, 784], 0.2, 'triangle', 0.15)
  };
  const TTS = 'speechSynthesis' in window;
  if (TTS) { try { speechSynthesis.getVoices(); } catch (e) { /* rien */ } }
  function voiceFor(lang) {
    if (!TTS) return null;
    try { return speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith(lang)) || null; } catch (e) { return null; }
  }
  const canSpeak = lang => TTS && (!!voiceFor(lang) || (lang === 'fr' && !speechSynthesis.getVoices().length));
  // Les voix arrivent parfois après l'affichage (jeu rouvert dans un exercice) : le bouton apparaît alors.
  if (TTS && speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', () => document.querySelectorAll('[data-speak][hidden]').forEach(b => { b.hidden = !canSpeak(b.dataset.speak); }));
  function speak(text, lang) {
    if (!TTS) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = { ar: 'ar-SA', en: 'en-GB', fr: 'fr-FR' }[lang] || 'fr-FR';
      u.rate = 0.88;
      const v = voiceFor(lang); if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) { /* pas de voix */ }
  }

  /* ------------------------------------------------------------------ */
  /* Écrans, notifications, confettis                                    */
  /* ------------------------------------------------------------------ */
  const app = document.getElementById('app');
  let cleanup = [];
  let run = null;

  function screen(html, cls) {
    collectCourant = null;
    cleanup.forEach(f => { try { f(); } catch (e) { /* rien */ } });
    cleanup = [];
    if (TTS) { try { speechSynthesis.cancel(); } catch (e) { /* rien */ } }
    app.innerHTML = `<section class="screen ${cls || ''}">${html}</section>`;
    annoncerMaj();
    window.scrollTo(0, 0);
    updateHeader();
    return app.firstElementChild;
  }
  // Version écrite dans version.js : date et empreinte par publier.sh, numéro de l'application par apk/preparer.sh.
  function versionJeu() {
    const v = window.VERSION_JEU || {}; if (!v.date) return 'Version de travail';
    const [a, m, j] = v.date.split('-'), mois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'][m - 1];
    return `Version du ${+j} ${mois} ${a} (${esc(v.empreinte)})${v.apk ? `, application ${esc(v.apk)}` : ''}`;
  }
  // Nouvelle version téléchargée (index.html pose window.MAJ_PRETE) : on propose de recharger, mais
  // jamais pendant un exercice, où ce qui est en train d'être écrit serait perdu.
  function annoncerMaj() {
    const la = document.querySelector('.maj');
    if (!window.MAJ_PRETE || run) { if (la) la.remove(); return; }
    if (la) return;
    const d = document.createElement('div'); d.className = 'maj'; d.setAttribute('role', 'status');
    d.innerHTML = '<span>✨ Une nouvelle version du jeu est prête.</span><button type="button" class="btn primary">Recharger</button>';
    d.querySelector('button').onclick = () => location.reload();
    document.body.appendChild(d);
  }
  if (DEMO && params.has('maj')) window.MAJ_PRETE = true;
  window.addEventListener('maj-prete', annoncerMaj);
  function toast(msg, kind) {
    const t = document.createElement('div');
    t.className = 'toast ' + (kind || '');
    t.innerHTML = msg;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add('out'), 2800);
    setTimeout(() => t.remove(), 3300);
  }
  function confetti(n) {
    if (REDUCED || DEMO) return;
    const c = document.getElementById('confetti'); if (!c || !c.getContext) return;
    const ctx = c.getContext('2d');
    c.width = innerWidth; c.height = innerHeight; c.style.display = 'block';
    const cols = ['#f0b429', '#2e86de', '#e55039', '#27ae60', '#8e44ad', '#16a085'];
    const P = Array.from({ length: n || 160 }, () => ({
      x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.5,
      vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 3, r: 4 + Math.random() * 5,
      a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, col: cols[Math.floor(Math.random() * cols.length)]
    }));
    const t0 = performance.now();
    (function frame(t) {
      ctx.clearRect(0, 0, c.width, c.height);
      P.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.04; p.a += p.va;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.col;
        ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx.restore();
      });
      if (t - t0 < 3200) requestAnimationFrame(frame);
      else { ctx.clearRect(0, 0, c.width, c.height); c.style.display = 'none'; }
    })(t0);
  }
  function updateHeader() {
    const g = grade();
    const st = document.getElementById('hdr-stars'); if (st) st.textContent = totalStars();
    const gr = document.getElementById('hdr-grade'); if (gr) gr.textContent = g.nom;
    const son = document.getElementById('hdr-son'); if (son) son.textContent = S.settings.son ? '🔊' : '🔇';
  }
  // Quitter une mission ne perd plus rien : elle est sauvegardée et se reprend depuis la carte.
  function leaveRunOk() {
    if (!run) return true;
    const entr = run.entr; if (run.fini) { run = null; return true; }
    sauverEnSortant();
    run = null;
    toast(entr ? '💾 Séance sauvegardée : tu pourras la reprendre dans « Mon entraînement ».' : '💾 Mission sauvegardée : tu pourras la reprendre depuis la carte.', 'info');
    return true;
  }

  /* ------------------------------------------------------------------ */
  /* Où en est l'utilisateur : une route par écran, gardée sur l'appareil */
  /* ------------------------------------------------------------------ */
  // Chaque écran annonce sa route (#/entrainement/bilan). Actualiser, revenir en arrière ou rouvrir le jeu
  // ramène au même écran, sans réseau. Le contenu vient de la sauvegarde ; la clé « -ecran » ne garde que
  // la position, propre à cet appareil : { r : route, t : dernière présence, d : données de l'écran }.
  //   carte | carnet | diplome | parent[/mission/ID[/essai]] | mission/ID[/jeu | /recompense]
  //   entrainement[/TRIMESTRE] | entrainement/notion/ID | entrainement/seance | entrainement/bilan
  const CLE_ECRAN = KEY + '-ecran', RETOUR_MAX = 60 * 60000;
  let routeCourante = null, leconOuverte = null;
  const lireEcran = () => { try { const v = JSON.parse(localStorage.getItem(CLE_ECRAN)); return v && typeof v.r === 'string' ? v : null; } catch (e) { return null; } };
  const ecrireEcran = v => { if (DEMO) return; try { localStorage.setItem(CLE_ECRAN, JSON.stringify(v)); } catch (e) { /* mémoire seule */ } };
  function route(r, d) {
    const avant = routeCourante; routeCourante = r;
    if (DEMO) return;
    // Après un exercice, « retour » ne doit pas y ramener : l'écran suivant prend sa place dans l'historique.
    const remplace = avant === null || /\/(jeu|seance)$/.test(avant);
    try { if (location.hash !== '#/' + r) history[remplace ? 'replaceState' : 'pushState'](null, '', '#/' + r); } catch (e) { /* historique indisponible */ }
    ecrireEcran({ r, t: Date.now(), d });
  }
  const routeAdresse = () => { const m = /^#\/(.+)$/.exec(location.hash); try { return m ? decodeURIComponent(m[1]) : null; } catch (e) { return null; } };
  // Affiche l'écran d'une route. Si elle n'a plus de sens (mission finie, contenu changé), l'écran le plus proche.
  function aller(r) {
    const [ou, a, b] = String(r).split('/'), vu = lireEcran();
    const memeRun = run && !run.fini && r === (run.entr ? 'entrainement/seance' : `mission/${run.m.id}/jeu`);
    if (run && !memeRun) leaveRunOk();
    routeCourante = null;
    if (memeRun) return reprendreEcran();
    if (ou === 'carnet') return showCarnet();
    if (ou === 'diplome' && MISSIONS.every(m => mState(m.id).done)) return showDiplome();
    if (ou === 'parent') return parentOuvert ? ecranParent(r) : showPorteParent(r);
    if (ou === 'entrainement' && ENTR) return ENTR.aller(a, b);
    const i = ou === 'mission' ? MISSIONS.findIndex(m => String(m.id) === a) : -1;
    if (i >= 0 && unlocked(i)) {
      const ec = enCours();
      if (b === 'jeu' && ec && ec.idx === i) return reprendre();
      if (b === 'recompense' && vu && vu.r === r && vu.d && vu.d.id === MISSIONS[i].id) return ecranRecompense(vu.d);
      if (b !== 'recompense') showBriefing(i); // peut refuser : une mission par jour
    }
    if (routeCourante === null) showMap();
  }
  // Au lancement : l'adresse d'abord (actualiser). Sans adresse (application rouverte), le dernier écran s'il date
  // de moins d'une heure ; plus tard, l'accueil de la même partie, où une séance commencée se reprend d'un bouton.
  function routeDepart(adresse, vu, maintenant) {
    if (adresse) return adresse;
    if (!vu || vu.r.startsWith('parent')) return 'carte';
    return maintenant - vu.t < RETOUR_MAX ? vu.r : vu.r.startsWith('entrainement') ? 'entrainement' : 'carte';
  }
  function demarrer() {
    const lecon = history.state && history.state.lecon;
    try { aller(routeDepart(routeAdresse(), lireEcran(), Date.now())); }
    catch (e) { console.error(e); run = null; routeCourante = null; showMap(); } // un écran illisible ne bloque jamais le jeu
    if (lecon && LECONS[lecon]) ouvrirLecon(lecon, true);
    window.addEventListener('popstate', () => {
      if (leconOuverte) { leconOuverte(true); return; }
      const r = routeAdresse() || 'carte'; if (r !== routeCourante) aller(r);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Sauvegarde continue de la mission en cours et journal du travail    */
  /* ------------------------------------------------------------------ */
  let collectCourant = null; // lit l'exercice affiché (réponses pas encore validées)
  function journalLigne(mid) {
    if (!Array.isArray(S.journal)) S.journal = [];
    const d = today();
    let l = S.journal.find(x => x.d === d && x.m === mid);
    if (!l) { l = { d, m: mid, exos: 0, ms: 0, fini: false }; S.journal.push(l); if (S.journal.length > 300) S.journal.shift(); }
    return l;
  }
  // Temps de travail : écart depuis la dernière sauvegarde, plafonné (une pause ne compte pas).
  function compterTemps() {
    if (!run) return;
    const now = Date.now(), dt = Math.min(5 * 60000, Math.max(0, now - (run.tick || now)));
    run.tick = now;
    journalLigne(run.m.id).ms += dt;
  }
  function saveRun() {
    if (!run || run.fini) return;
    compterTemps();
    if (run.entr) { ENTR.sauver(run); save(); return; }
    S.encours = {
      idx: run.idx, id: run.m.id, nEx: run.m.exercices.length, ex: run.ex, phase: run.phase, ecran: run.ecran || 'ex',
      answers: run.answers, lu: run.lu, comp: run.comp, hunt: run.hunt, hp: run.hp, valides: run.valides || {},
      first: run.first || null, firstAnswers: run.firstAnswers || null, final: run.final || null,
      warned: run.warned, elapsed: Date.now() - run.t0, maj: new Date().toISOString()
    };
    save();
  }
  function sauverEnSortant() {
    if (routeCourante && !DEMO) { const v = lireEcran(); if (v && v.r === routeCourante) { v.t = Date.now(); ecrireEcran(v); } }
    if (!run || run.fini) return;
    if (collectCourant) { try { const c = collectCourant(); run.answers[c.idx] = c.val; } catch (e) { /* écran sans réponse */ } }
    saveRun();
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') sauverEnSortant(); });
  window.addEventListener('pagehide', sauverEnSortant);
  // Batterie vide ou application tuée : la réponse en train d'être écrite est gardée au bout d'une seconde.
  let gardeSaisie = 0;
  const saisie = () => { clearTimeout(gardeSaisie); gardeSaisie = setTimeout(() => { if (collectCourant) sauverEnSortant(); }, 1000); };
  if (!DEMO) ['input', 'click'].forEach(t => app.addEventListener(t, saisie));

  // Mission en cours valide (le contenu a pu changer depuis la sauvegarde).
  function enCours() {
    const e = S.encours;
    if (!e || !MISSIONS[e.idx] || MISSIONS[e.idx].id !== e.id || MISSIONS[e.idx].exercices.length !== e.nEx) return null;
    return e;
  }
  function etapeEnCours(e) {
    if (e.ecran === 'correction') return 'correction à regarder';
    if (e.ecran === 'report') return 'rapport de mission';
    if (e.phase === 'hunt') return `chasse aux erreurs (${e.hp + 1} sur ${e.hunt.length})`;
    return `exercice ${Math.min(e.ex + 1, e.nEx)} sur ${e.nEx}`;
  }
  function reprendre() {
    const e = enCours(); if (!e) { S.encours = null; save(); return showMap(); }
    run = Object.assign({ hunt: [], hp: 0, lu: {}, comp: {} }, deepCopy(e), { m: MISSIONS[e.idx], t0: Date.now() - (e.elapsed || 0), tick: Date.now() });
    reprendreEcran();
  }
  function reprendreEcran() {
    if (run.ecran === 'correction' && run.final) return showCorrection();
    if (run.ecran === 'report' && run.first) return showReport();
    if (run.phase === 'play' && run.ex >= run.m.exercices.length) return endPlay();
    showExercise();
  }

  /* ------------------------------------------------------------------ */
  /* Types d'exercices : render (affiche et renvoie le collecteur),     */
  /* grade (liste de résultats par item), correct (réponses justes),    */
  /* empty (message si incomplet).                                       */
  /* ------------------------------------------------------------------ */
  const dirOf = (ex, it) => (it && it.ltr ? 'ltr' : (it && it.dir) || (ex.rtl ? 'rtl' : 'ltr'));
  // Sens d'écriture et langue ensemble : un lecteur d'écran prend ainsi la bonne voix.
  const sens = d => (d === 'rtl' ? 'dir="rtl" lang="ar"' : 'dir="ltr" lang="fr"');
  const T = {};
  // Réponse à reprendre, en calcul ou en numération : on y joint l'erreur reconnue (erreurs.js, facultatif).
  function expliquer(ex, it, donne, r) {
    if (r.ok || !ERR || !ERR.concerne(ex, it)) return r;
    r.calcul = true; const e = ERR.reconnaitre(ex, it, donne == null ? '' : donne); if (e) r.err = e;
    return r;
  }

  T.number = {
    render(ex, ans, root) {
      root.innerHTML = ex.items.map((it, i) => {
        const inp = `<input class="in-num" data-i="${i}" inputmode="numeric" autocomplete="off" value="${esc(ans && ans[i] || '')}" aria-label="réponse ${i + 1}">`;
        let q = rich(it.q);
        q = q.includes('__') ? q.replace('__', inp) : `${q} ${inp}`;
        return `<div class="item" ${sens(dirOf(ex, it))}>${it.fig || ''}${q}${it.suffix ? ` <span class="suffix">${esc(it.suffix)}</span>` : ''}</div>`;
      }).join('');
      return () => ex.items.map((it, i) => root.querySelector(`[data-i="${i}"]`).value.trim());
    },
    grade: (ex, ans) => ex.items.map((it, i) => expliquer(ex, it, ans && ans[i], {
      ok: parseNum(ans && ans[i]) === it.a, q: it.q.replace('__', '…'), given: ans && ans[i] ? ans[i] : '',
      exp: fmt(it.a) + (it.suffix ? ' ' + it.suffix : ''), dir: dirOf(ex, it), note: it.note, fig: it.fig
    })),
    correct: ex => ex.items.map(it => String(it.a)),
    empty: (ex, ans) => (ans.some(v => !v) ? 'Il manque des réponses.' : null)
  };

  T.choice = {
    render(ex, ans, root) {
      const st = ans ? ans.slice() : [];
      const label = o => (ex.labels && ex.labels[o]) || o;
      root.innerHTML = ex.items.map((it, i) => {
        let q = rich(it.q);
        const slot = `<span class="slot${st[i] != null ? ' filled' : ''}" data-slot="${i}">${st[i] != null ? esc(st[i]) : '…'}</span>`;
        q = q.includes('…') ? q.replace('…', slot) : q;
        const opts = it.opts.map(o => `<button type="button" class="opt${st[i] === o ? ' on' : ''}" data-i="${i}" data-v="${esc(o)}">${esc(label(o))}</button>`).join('');
        return `<div class="item choice" ${sens(dirOf(ex, it))}>${it.fig || ''}<div class="q">${q}</div><div class="opts${it.opts.some(o => o.length > 18) ? ' long' : ''}">${opts}</div></div>`;
      }).join('');
      root.onclick = e => {
        const b = e.target.closest('.opt'); if (!b) return;
        const i = +b.dataset.i; st[i] = b.dataset.v;
        root.querySelectorAll(`.opt[data-i="${i}"]`).forEach(x => x.classList.toggle('on', x === b));
        const s = root.querySelector(`[data-slot="${i}"]`);
        if (s) { s.textContent = st[i]; s.classList.add('filled'); s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); }
      };
      return () => ex.items.map((it, i) => (st[i] == null ? null : st[i]));
    },
    grade: (ex, ans) => ex.items.map((it, i) => expliquer(ex, it, ans && ans[i], {
      ok: !!ans && ans[i] === it.a, q: it.q, given: ans && ans[i] != null ? ans[i] : '', exp: it.a, dir: dirOf(ex, it), note: it.note, fig: it.fig
    })),
    correct: ex => ex.items.map(it => it.a),
    empty: (ex, ans) => (ans.some(v => v == null) ? 'Il manque des réponses.' : null)
  };

  T.text = {
    render(ex, ans, root) {
      root.innerHTML = ex.items.map((it, i) => {
        const inp = `<input class="in-text${it.court ? ' court' : ''}" data-i="${i}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(ans && ans[i] || '')}" aria-label="réponse ${i + 1}">`;
        let q = rich(it.q);
        q = q.includes('__') ? q.replace('__', inp) : `${q} ${inp}`;
        return `<div class="item" ${sens(dirOf(ex, it))}>${q}</div>`;
      }).join('');
      return () => ex.items.map((it, i) => root.querySelector(`[data-i="${i}"]`).value);
    },
    grade: (ex, ans) => ex.items.map((it, i) => {
      const g = ans && ans[i] || '';
      return { ok: !!g && it.a.some(a => normText(a, it.mode) === normText(g, it.mode)), q: it.q.replace('__', '…'), given: g, exp: it.a[0], dir: dirOf(ex, it), note: it.note };
    }),
    correct: ex => ex.items.map(it => it.a[0]),
    empty: (ex, ans) => (ans.some(v => !String(v).trim()) ? 'Il manque des réponses.' : null)
  };

  T.vertical = {
    render(ex, ans, root) {
      const st = ex.items.map((it, i) => Object.assign({ r: '', p: '', proofOk: null }, ans && ans[i]));
      root.innerHTML = '<div class="vgrid">' + ex.items.map((it, i) => vCard(it, i, st[i])).join('') + '</div>';
      const read = (i, row) => [...root.querySelectorAll(`.vd[data-i="${i}"][data-row="${row}"]`)].map(b => b.value).join('');
      function refreshProof(i) {
        const top = root.querySelector(`.ptop[data-i="${i}"]`); if (!top) return;
        top.innerHTML = digitCells(st[i].r, nCols(ex.items[i]), 'vdig mine');
      }
      function proofMsg(i, txt, cls) { const m = root.querySelector(`.pmsg[data-i="${i}"]`); if (m) { m.innerHTML = txt; m.className = 'pmsg ' + (cls || ''); } }
      root.addEventListener('input', e => {
        const t = e.target;
        if (!t.classList.contains('vd') && !t.classList.contains('vc')) return;
        t.value = t.value.replace(/[^0-9]/g, '').slice(-1);
        if (t.classList.contains('vc')) return;
        const i = +t.dataset.i, row = t.dataset.row, c = +t.dataset.c;
        if (t.value) { const prev = root.querySelector(`.vd[data-i="${i}"][data-row="${row}"][data-c="${c - 1}"]`); if (prev) prev.focus(); }
        if (row === 'r') { st[i].r = read(i, 'r'); refreshProof(i); } else st[i].p = read(i, 'p');
        st[i].proofOk = null; proofMsg(i, '');
      });
      root.addEventListener('keydown', e => {
        const t = e.target;
        if (!t.classList.contains('vd') || e.key !== 'Backspace' || t.value) return;
        const nx = root.querySelector(`.vd[data-i="${t.dataset.i}"][data-row="${t.dataset.row}"][data-c="${+t.dataset.c + 1}"]`);
        if (nx) { nx.value = ''; nx.focus(); nx.dispatchEvent(new Event('input', { bubbles: true })); e.preventDefault(); }
      });
      root.addEventListener('click', e => {
        const b = e.target.closest('.btn-proof'); if (!b) return;
        const i = +b.dataset.i, it = ex.items[i];
        if (!st[i].r) { proofMsg(i, 'Écris d\'abord ta réponse.', 'warn'); return; }
        const p = parseNum(st[i].p);
        if (p == null) { proofMsg(i, 'Calcule d\'abord l\'addition de la preuve.', 'warn'); return; }
        if (p === it.a) { st[i].proofOk = true; proofMsg(i, `✔ La preuve retombe sur ${fmt(it.a)} : ton calcul est vérifié !`, 'ok'); }
        else { st[i].proofOk = false; proofMsg(i, `⚠ Ta preuve donne ${fmt(p)}, pas ${fmt(it.a)}. Une erreur se cache dans la soustraction ou dans la preuve : cherche-la !`, 'warn'); }
      });
      // Le curseur commence par les unités, à droite.
      setTimeout(() => { const first = root.querySelector('.vd[data-row="r"]:last-of-type'); if (first && !DEMO) first.focus({ preventScroll: true }); }, 50);
      return () => st.map(x => ({ r: x.r, p: x.p, proofOk: x.proofOk }));
    },
    grade: (ex, ans) => ex.items.map((it, i) => {
      const r = ans && ans[i] ? ans[i].r : '';
      return expliquer(ex, it, r, { ok: parseNum(r) === compute(it), q: `${fmt(it.a)} ${signe(it)} ${fmt(it.b)} =`, given: r ? fmt(parseNum(r) == null ? r : parseNum(r)) : '', exp: fmt(compute(it)), dir: 'ltr', note: it.note });
    }),
    correct: ex => ex.items.map(it => ({ r: String(compute(it)), p: it.op === '-' ? String(it.a) : '', proofOk: it.op === '-' ? true : null })),
    empty(ex, ans) {
      if (ans.some(x => !x.r)) return 'Il manque des chiffres dans une opération.';
      if (ex.items.some((it, i) => it.op === '-' && ans[i].proofOk === null)) return `N'oublie pas la preuve (${TH.reglePreuve}) : appuie sur « Vérifier ma preuve ».`;
      return null;
    }
  };
  const nCols = it => Math.max(String(it.a).length, String(it.b).length, String(compute(it)).length);
  function padDigits(v, n) {
    let s = String(v == null ? '' : v); if (s.length > n) s = s.slice(-n);
    return Array(n - s.length).fill('').concat(s.split(''));
  }
  const digitCells = (v, n, cls) => padDigits(v, n).map(d => `<span class="${cls}">${d}</span>`).join('');
  function digitInputs(i, row, v, n) {
    return padDigits(v, n).map((d, c) => `<input class="vd" data-i="${i}" data-row="${row}" data-c="${c}" inputmode="numeric" maxlength="2" value="${d}" aria-label="chiffre ${c + 1}">`).join('');
  }
  // Cases de retenue (facultatives, non corrigées). Méthode enseignée en classe :
  // addition → retenue EN HAUT, au-dessus de la colonne suivante ;
  // soustraction par compensation → retenue EN BAS, sous le chiffre du nombre du bas
  // de la colonne suivante (on ajoute 10 en haut et 1 en bas).
  const carryRow = (i, row, n) => '<span></span>' +
    Array.from({ length: n }, (_, c) => `<input class="vc${row === 'cs' ? ' low' : ''}" data-i="${i}" data-row="${row}" data-c="${c}" inputmode="numeric" maxlength="2" aria-label="retenue">`).join('');
  function vCard(it, i, st) {
    const n = nCols(it), sub = it.op === '-', sign = signe(it);
    const hint = sub ? 'Petites cases jaunes <b>en bas</b> : tes retenues, sous le chiffre du bas (si tu veux)'
      : 'Petites cases jaunes <b>en haut</b> : tes retenues (si tu veux)';
    let html = `<div class="vcard" dir="ltr"><div class="vtitle">${fmt(it.a)} ${sign} ${fmt(it.b)}</div><div class="vhint">${hint}</div>
      <div class="vop" style="--cols:${n + 1}">
        ${sub ? '' : carryRow(i, 'ca', n)}
        <span></span>${digitCells(it.a, n, 'vdig')}
        <span class="vsign">${sign}</span>${digitCells(it.b, n, 'vdig')}
        ${sub ? carryRow(i, 'cs', n) : ''}
        <span class="vbar"></span>
        <span></span>${digitInputs(i, 'r', st.r, n)}
      </div>`;
    if (sub) {
      html += `<div class="proof"><div class="ptitle">🔍 Preuve : ta réponse + ${fmt(it.b)} doit redonner ${fmt(it.a)}</div>
        <div class="vhint">Petites cases jaunes <b>en haut</b> : les retenues de l'addition (si tu veux)</div>
        <div class="vop" style="--cols:${n + 1}">
          ${carryRow(i, 'cp', n)}
          <span></span><span class="ptop" data-i="${i}">${digitCells(st.r, n, 'vdig mine')}</span>
          <span class="vsign">+</span>${digitCells(it.b, n, 'vdig')}
          <span class="vbar"></span>
          <span></span>${digitInputs(i, 'p', st.p, n)}
        </div>
        <button type="button" class="btn small btn-proof" data-i="${i}">Vérifier ma preuve</button>
        <div class="pmsg${st.proofOk ? ' ok' : ''}" data-i="${i}">${st.proofOk ? '✔ Preuve vérifiée.' : ''}</div></div>`;
    }
    return html + '</div>';
  }

  T.select = {
    render(ex, ans, root) {
      const st = ex.words.map((w, k) => !!(ans && ans[k]));
      root.innerHTML = `<div class="chips${ex.words.some(w => w.length > 20) ? ' col1' : ''}">` +
        ex.words.map((w, k) => `<button type="button" class="chip circle${st[k] ? ' on' : ''}" data-k="${k}">${esc(w)}</button>`).join('') + '</div>';
      root.onclick = e => {
        const b = e.target.closest('.chip'); if (!b) return;
        const k = +b.dataset.k; st[k] = !st[k]; b.classList.toggle('on', st[k]);
      };
      return () => st.slice();
    },
    grade: (ex, ans) => ex.words.map((w, k) => {
      const want = ex.a.includes(w), got = !!(ans && ans[k]);
      return { ok: want === got, q: w, given: got ? 'touché' : 'pas touché', exp: want ? 'à toucher' : 'à laisser', dir: 'ltr' };
    }),
    correct: ex => ex.words.map(w => ex.a.includes(w)),
    empty: (ex, ans) => (ans.some(Boolean) ? null : 'Tu n\'as encore rien choisi.')
  };

  T.classify = {
    render(ex, ans, root) {
      const st = ex.items.map((_, k) => (ans && ans[k] != null ? ans[k] : null));
      let sel = null;
      const chip = k => `<button type="button" class="chip${sel === k ? ' sel' : ''}" data-k="${k}">${esc(ex.items[k].w)}</button>`;
      function draw() {
        const pool = ex.items.map((it, k) => (st[k] == null ? chip(k) : '')).join('');
        root.innerHTML = `<div class="pool">${pool || '<span class="muted">Tout est rangé ✔</span>'}</div>
          <div class="cols">${ex.cats.map((c, ci) => `<div class="col${sel != null ? ' target' : ''}" data-c="${ci}"><div class="col-h">${esc(c)}</div><div class="col-b">${ex.items.map((it, k) => (st[k] === ci ? chip(k) : '')).join('')}</div></div>`).join('')}</div>`;
      }
      root.onclick = e => {
        const ch = e.target.closest('.chip');
        if (ch) {
          const k = +ch.dataset.k;
          if (st[k] != null) { st[k] = null; sel = k; } else sel = sel === k ? null : k;
          draw(); return;
        }
        const col = e.target.closest('.col');
        if (col && sel != null) { st[sel] = +col.dataset.c; sel = null; draw(); }
      };
      draw();
      return () => st.slice();
    },
    grade: (ex, ans) => ex.items.map((it, k) => ({
      ok: !!ans && ans[k] === it.c, q: it.w, given: ans && ans[k] != null ? ex.cats[ans[k]] : '', exp: ex.cats[it.c], dir: dirOf(ex), note: it.note
    })),
    correct: ex => ex.items.map(it => it.c),
    empty: (ex, ans) => (ans.some(v => v == null) ? 'Il reste des étiquettes à ranger.' : null)
  };

  T.order = {
    render(ex, ans, root) {
      const st = ans ? ans.slice() : [];
      function draw() {
        root.innerHTML = `<div class="chips">${ex.items.map((w, k) => {
          const r = st.indexOf(k);
          return `<button type="button" class="chip${r >= 0 ? ' on' : ''}" data-k="${k}">${r >= 0 ? `<span class="rank">${r + 1}</span>` : ''}${ex.puce || '🐌'} ${esc(w)}</button>`;
        }).join('')}</div>
        <div class="order-line">${st.map((k, r) => `<span>${r + 1}. ${esc(ex.items[k])}</span>`).join('')}</div>
        <button type="button" class="btn small ghost" data-reset="1">↺ Recommencer</button>`;
      }
      root.onclick = e => {
        if (e.target.closest('[data-reset]')) { st.length = 0; draw(); return; }
        const b = e.target.closest('.chip'); if (!b) return;
        const k = +b.dataset.k, r = st.indexOf(k);
        if (r >= 0) st.splice(r); else st.push(k);
        draw();
      };
      draw();
      return () => st.slice();
    },
    grade: (ex, ans) => ex.a.map((w, p) => ({
      ok: !!ans && ex.items[ans[p]] === w, q: `${p + 1}`, given: ans && ans[p] != null ? ex.items[ans[p]] : '', exp: w, dir: dirOf(ex)
    })),
    correct: ex => ex.a.map(w => ex.items.indexOf(w)),
    empty: (ex, ans) => (ans.length < ex.items.length ? (ex.vide || 'Range tous les escargots.') : null)
  };

  T.repair = {
    render(ex, ans, root) {
      const orig = ex.items.map(it => tokenize(it.s));
      const st = ex.items.map((it, i) => (ans && ans[i] ? ans[i].slice() : orig[i].slice()));
      let editing = null;
      function draw() {
        root.innerHTML = ex.items.map((it, i) => `<div class="item repair"><span class="rnum">${i + 1}.</span><span class="sent">${st[i].map((t, j) => {
          if (isPunct(t)) return `<span class="punct">${esc(t)}</span>`;
          if (editing && editing[0] === i && editing[1] === j) return `<input class="tok-in" value="${esc(t)}" data-i="${i}" data-j="${j}" autocomplete="off" autocapitalize="off" spellcheck="false" size="${Math.max(4, t.length + 2)}">`;
          return `<button type="button" class="tok${t !== orig[i][j] ? ' edited' : ''}" data-i="${i}" data-j="${j}">${esc(t)}</button>`;
        }).join(' ')}</span><button type="button" class="btn tiny ghost" data-reset="${i}" title="Remettre la phrase">↺</button></div>`).join('');
        const inp = root.querySelector('.tok-in');
        if (inp) { inp.focus(); inp.select(); }
      }
      function commit(inp) {
        if (!inp || !editing) return;
        const [i, j] = editing; editing = null;
        st[i][j] = inp.value.trim() || orig[i][j];
        draw();
      }
      root.onclick = e => {
        const rs = e.target.closest('[data-reset]');
        if (rs) { const i = +rs.dataset.reset; st[i] = orig[i].slice(); editing = null; draw(); return; }
        const b = e.target.closest('.tok'); if (!b) return;
        const cur = root.querySelector('.tok-in'); if (cur) commit(cur);
        editing = [+b.dataset.i, +b.dataset.j]; draw();
      };
      root.addEventListener('keydown', e => { if (e.target.classList.contains('tok-in') && e.key === 'Enter') { e.preventDefault(); commit(e.target); } });
      root.addEventListener('focusout', e => { if (e.target.classList.contains('tok-in')) setTimeout(() => commit(e.target.isConnected ? e.target : null), 120); });
      draw();
      return () => { const cur = root.querySelector('.tok-in'); if (cur) commit(cur); return st.map(x => x.slice()); };
    },
    grade: (ex, ans) => ex.items.map((it, i) => {
      const g = ans && ans[i] ? joinTokens(ans[i]) : it.s;
      return { ok: g === normText(it.a), q: it.s, given: g, exp: it.a, dir: 'ltr' };
    }),
    correct: ex => ex.items.map(it => tokenize(it.a)),
    empty: () => null
  };

  T.reading = {
    render(ex, ans, root, ctx) {
      const txt = D.TEXTES[ex.texte], mid = ctx.mission.id;
      const total = txt.lignes[txt.lignes.length - 1][1];
      const rec = textRecord(ex.texte);
      let words = ans && ans.words != null ? ans.words : (S.fluence[mid] || null);
      root.innerHTML = `<div class="flu-top"><div>Texte ${ex.texte} : <b>${esc(txt.titre)}</b> <span class="muted">(${total} mots)</span></div>
          <div class="rec">🏁 Record sur ce texte : <b>${rec ? rec + ' mots' : 'pas encore'}</b></div></div>
        <div class="chrono-row"><div class="chrono"><svg viewBox="0 0 100 100"><circle class="ring-bg" cx="50" cy="50" r="44"/><circle class="ring" cx="50" cy="50" r="44"/></svg><span class="chrono-t">60</span></div>
          <div><button type="button" class="btn primary" data-go-chrono="1">▶ Démarrer le chrono (1 minute)</button>
          <p class="muted small">Lis à voix haute. L'adulte compte les mots lus correctement : le nombre gris donne le total en fin de ligne.</p></div></div>
        <div class="flu-text">${txt.lignes.map(([l, n]) => `<div class="fl"><span>${esc(l)}</span><span class="fl-n">${n}</span></div>`).join('')}</div>
        <div class="parent-box" data-pbox="1"><span>👨 Zone parent : mots lus correctement en 1 minute</span>
          <input class="in-num" inputmode="numeric" data-words="1" value="${words != null ? words : ''}" aria-label="mots lus">
          <span class="muted small">Objectif : ${TH.fluence[0]} maintenant, ${TH.fluence[1]} en fin d'année.</span></div>`;
      let timer = null;
      const ring = root.querySelector('.ring'), lab = root.querySelector('.chrono-t');
      const C = 2 * Math.PI * 44; ring.style.strokeDasharray = C; ring.style.strokeDashoffset = 0;
      root.querySelector('[data-go-chrono]').onclick = e => {
        if (timer) return;
        const btn = e.currentTarget; btn.disabled = true; btn.textContent = '📖 Lis à voix haute…';
        root.querySelector('.flu-text').classList.add('live');
        const t0 = Date.now();
        timer = setInterval(() => {
          const left = Math.max(0, 60 - (Date.now() - t0) / 1000);
          lab.textContent = Math.ceil(left);
          ring.style.strokeDashoffset = C * (1 - left / 60);
          if (left <= 0) {
            clearInterval(timer); timer = null; SFX.end();
            lab.textContent = 'Stop';
            btn.textContent = '⏱ Stop ! Arrête-toi au mot où tu es.';
            root.querySelector('.flu-text').classList.remove('live');
            const pb = root.querySelector('[data-pbox]'); pb.classList.add('flash');
            pb.querySelector('input').focus();
          }
        }, 200);
      };
      cleanup.push(() => { if (timer) clearInterval(timer); });
      return () => {
        const n = parseNum(root.querySelector('[data-words]').value);
        if (n != null && n > 0 && n < 400) { S.fluence[mid] = n; save(); }
        return { words: n };
      };
    },
    grade: () => [], correct: () => ({ words: 80 }), empty: () => null
  };

  T.paper = {
    render(ex, ans, root) {
      const st = Object.assign({ done: false, checks: [] }, ans);
      const dir = ex.rtl ? 'rtl' : 'ltr';
      const voix = ex.dictee && canSpeak('fr');
      root.innerHTML = `<div class="paper-badge">📝 Sur ton cahier papier</div>
        <div ${sens(dir)}>${ex.taches.map(t => `<p>${rich(t)}</p>`).join('')}</div>
        ${ex.banque ? `<div class="chips">${ex.banque.map(w => `<span class="chip bank">${esc(w)}</span>`).join('')}</div>` : ''}
        ${ex.dictee ? `<div class="dictee">${voix ? ex.dictee.map((p, k) => `<button type="button" class="btn small" data-dict="${k}">🔊 Phrase ${k + 1}</button>`).join('') : ''}
          <p class="muted small">${voix ? 'Chaque phrase est lue deux fois plus lentement si tu appuies encore.' : 'Pas de voix sur cet appareil : l\'adulte lit les phrases (corrigé, à la fin de la mission).'}</p></div>` : ''}
        <label class="done-toggle${st.done ? ' on' : ''}"><input type="checkbox" data-done="1"${st.done ? ' checked' : ''}> ✅ J'ai fini sur mon cahier</label>
        <details class="parent"${st.checks.some(Boolean) ? ' open' : ''}><summary>👨 Vérification par le parent</summary>
          <div ${sens(dir)}>${ex.checklist.map((c, k) => `<label class="chk"><input type="checkbox" data-chk="${k}"${st.checks[k] ? ' checked' : ''}> ${esc(c)}</label>`).join('')}</div></details>`;
      const said = {}; let fete = st.done; // un seul encouragement par exercice
      root.onclick = e => {
        const b = e.target.closest('[data-dict]'); if (!b) return;
        const k = +b.dataset.dict; said[k] = (said[k] || 0) + 1;
        speak(ex.dictee[k], 'fr');
      };
      root.addEventListener('change', e => {
        if (e.target.dataset.done) { st.done = e.target.checked; e.target.parentElement.classList.toggle('on', st.done); if (st.done && !fete) { fete = true; ENC.cahierFait(); } }
        if (e.target.dataset.chk) st.checks[+e.target.dataset.chk] = e.target.checked;
      });
      return () => ({ done: st.done, checks: st.checks.slice() });
    },
    grade: () => [], correct: ex => ({ done: true, checks: ex.checklist.map(() => true) }),
    empty: (ex, ans) => (ans.done ? null : 'As-tu terminé sur ton cahier ? Coche « J\'ai fini sur mon cahier ».')
  };

  /* ------------------------------------------------------------------ */
  /* Carte au trésor (et onglet de l'entraînement, si le pack en a un)   */
  /* ------------------------------------------------------------------ */
  const NODES = [[95, 515], [245, 435], [120, 315], [275, 200], [455, 265], [565, 430], [735, 480], [855, 345], [700, 215], [880, 130]];
  function seg(i) {
    const [x0, y0] = NODES[i], [x1, y1] = NODES[i + 1], mx = (x0 + x1) / 2;
    return `M${x0},${y0} C${mx},${y0} ${mx},${y1} ${x1},${y1}`;
  }
  function showMap(opt) {
    opt = opt || {};
    parentOuvert = false; // la porte de la zone parent se referme en revenant au jeu
    if (run) sauverEnSortant();
    run = null; route('carte');
    const ec = enCours();
    const just = opt.justDone;
    const cur = currentIndex();
    const avatarAt = just != null ? just : cur;
    let svg = `<svg class="map" viewBox="0 0 1000 600" role="img" aria-label="${esc(TH.carteAria)}">
      ${TH.carteDeco.map(([e, x, y]) => `<text class="deco" x="${x}" y="${y}">${e}</text>`).join('')}`;
    for (let i = 0; i < NODES.length - 1; i++) {
      const done = !!mState(MISSIONS[i].id).done;
      svg += `<path class="seg${done ? ' done' : ''}${just === i ? ' draw' : ''}" d="${seg(i)}"/>`;
    }
    MISSIONS.forEach((m, i) => {
      const ms = mState(m.id);
      const state = ms.done ? 'done' : (unlocked(i) ? 'open' : 'locked');
      const opening = just != null && i === just + 1 && state === 'open';
      const [x, y] = NODES[i];
      const stars = ms.done ? '★'.repeat(ms.stars || 0) + '☆'.repeat(3 - (ms.stars || 0)) : '';
      svg += `<g class="node ${state}${opening ? ' opening' : ''}" data-m="${i}" transform="translate(${x},${y})" tabindex="0" role="button" aria-label="Mission ${m.id} : ${esc(m.titre)}">
        <circle class="halo" r="50"/><circle class="disc" r="40"/>
        <text class="lieu" y="13">${m.lieu}</text>
        <text class="mnum" y="-50">${m.id}</text>
        ${state === 'locked' || opening ? `<text class="lock" x="26" y="-18">🔒</text>` : ''}
        ${stars ? `<text class="mstars" y="66">${stars}</text>` : ''}
        ${ec && ec.idx === i ? `<g class="encours-badge"><rect x="-38" y="${stars ? 72 : 50}" width="76" height="26" rx="13"/><text y="${stars ? 90 : 68}">⏸ ${ec.phase === 'play' && !ec.ecran.match(/report|correction/) ? `${Math.min(ec.ex, ec.nEx)}/${ec.nEx}` : '🔍'}</text></g>` : ''}</g>`;
    });
    const [ax, ay] = NODES[avatarAt];
    svg += `<g class="avatar" style="transform: translate(${ax}px, ${ay - 76}px)"><text class="av">${TH.avatar}</text></g></svg>`;

    const allDone = MISSIONS.every(m => mState(m.id).done);
    const next = MISSIONS[cur];
    const ng = nextGrade();
    const el = screen(`${ENTR ? ENTR.onglets('map') : ''}
      <div class="map-head"><h1>${esc(TH.carteTitre)}</h1>
        <p>Grade : <b>${grade().nom}</b> · ⭐ ${totalStars()}${ng ? ` · encore ${ng.min - totalStars()} ⭐ pour devenir <b>${ng.nom}</b>` : ' · grade maximum atteint 🏅'}</p></div>
      <div class="map-wrap">${svg}</div>
      ${ec ? `<div class="card reprise">💾 <b>Mission ${MISSIONS[ec.idx].id} en cours</b> : ${MISSIONS[ec.idx].lieu} ${esc(MISSIONS[ec.idx].titre)}, ${etapeEnCours(ec)}. Ton travail est sauvegardé.</div>` : ''}
      <div class="actions">${ec
        ? `<button class="btn primary big" data-reprendre="1">▶ Reprendre la mission ${MISSIONS[ec.idx].id}</button>`
        : allDone
          ? `<button class="btn primary big" data-diplome="1">🏅 Voir mon diplôme</button><button class="btn ghost" data-m="${MISSIONS.length - 1}">Rejouer une mission</button>`
          : `<button class="btn primary big" data-m="${cur}">▶ Mission ${next.id} : ${esc(next.titre)}</button>`}</div>`, 'map-screen');

    if (ENTR) ENTR.brancherOnglets(el);
    el.addEventListener('click', e => {
      if (e.target.closest('[data-diplome]')) { showDiplome(); return; }
      if (e.target.closest('[data-reprendre]')) { reprendre(); return; }
      const n = e.target.closest('[data-m]'); if (!n) return;
      const i = +n.dataset.m;
      if (!unlocked(i)) { toast(`🔒 Termine d'abord la mission ${i}.`, 'warn'); return; }
      showBriefing(i);
    });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest('.node')) e.target.closest('.node').dispatchEvent(new Event('click', { bubbles: true })); });

    if (just != null) {
      const p = el.querySelector('path.draw');
      if (p && p.getTotalLength) {
        const L = p.getTotalLength();
        p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
        p.getBoundingClientRect();
        p.style.transition = 'stroke-dashoffset 1.4s ease-in-out';
        setTimeout(() => { p.style.strokeDashoffset = 0; }, 300);
      }
      if (just + 1 < NODES.length) {
        setTimeout(() => {
          const g = el.querySelector('.node.opening'); if (g) g.classList.add('opened');
          SFX.unlock();
          const av = el.querySelector('.avatar'); const [bx, by] = NODES[just + 1];
          av.style.transform = `translate(${bx}px, ${by - 76}px)`;
        }, 1700);
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* Briefing                                                            */
  /* ------------------------------------------------------------------ */
  function showBriefing(i) {
    const m = MISSIONS[i], g = D.EQUIPE[m.guide], ms = mState(m.id), ec = enCours();
    if (!DEMO && S.settings.unParJour && !ms.done && !(ec && ec.idx === i) && MISSIONS.some(x => mState(x.id).date === today() && x.id !== m.id)) {
      toast(TH.unParJour, 'warn'); return;
    }
    route(`mission/${m.id}`);
    const kinds = m.exercices.map(ex => `<span class="kchip k-${ex.kind}" title="${esc(plain(ex.titre))}">${ex.type === 'paper' ? '📝' : KIND[ex.kind]}</span>`).join('');
    const el = screen(`
      <div class="mission-banner"><span class="mb-lieu">${m.lieu}</span><div><div class="mb-num">Mission ${m.id}</div><h1>${esc(m.titre)}</h1></div></div>
      <div class="briefing">
        <div class="guide"><div class="guide-av">${g.emoji}</div><div class="guide-name">${g.nom}<br><span class="muted small">${g.role}</span></div></div>
        <div class="bubble" aria-live="polite"><span class="typed"></span><span class="caret">▍</span></div>
      </div>
      <div class="card prog"><b>Au programme :</b> <span class="kchips">${kinds}</span>
        <p class="muted small">Environ 15 à 20 minutes. Les tâches 📝 se font sur le cahier papier.${ms.done ? ` Déjà réussie : ${'★'.repeat(ms.stars || 0)}. Tu peux la rejouer pour améliorer ton score.` : ''}</p></div>
      ${i === 0 ? `<div class="card regles"><h3>${TH.reglesTitre}</h3>${D.REGLES.map(r => `<p>${rich(r)}</p>`).join('')}</div>` : ''}
      ${ec && ec.idx === i ? `<div class="card reprise">💾 Mission commencée : ${etapeEnCours(ec)}. Ton travail est sauvegardé.</div>` : ''}
      <div class="actions"><button class="btn ghost" data-back="1">🗺️ Carte</button>${ec && ec.idx === i
        ? '<button class="btn ghost" data-start="1">↺ Recommencer à zéro</button><button class="btn primary big" data-reprendre="1">▶ Reprendre</button>'
        : `<button class="btn primary big" data-start="1">${TH.accepter}</button>`}</div>`, 'brief-screen');
    const typed = el.querySelector('.typed');
    const txt = m.briefing;
    if (REDUCED || DEMO) typed.textContent = txt;
    else {
      let k = 0;
      const iv = setInterval(() => { typed.textContent = txt.slice(0, ++k); if (k >= txt.length) clearInterval(iv); }, 28);
      cleanup.push(() => clearInterval(iv));
    }
    el.querySelector('[data-back]').onclick = () => showMap();
    const rp = el.querySelector('[data-reprendre]'); if (rp) rp.onclick = reprendre;
    el.querySelector('[data-start]').onclick = () => {
      if (ec && !DEMO) {
        const msg = ec.idx === i ? `Recommencer la mission ${m.id} à zéro ? Le travail déjà fait dans cette mission sera effacé.`
          : `La mission ${MISSIONS[ec.idx].id} est en cours (${etapeEnCours(ec)}). La laisser de côté et commencer celle-ci ? Le travail de la mission ${MISSIONS[ec.idx].id} sera effacé.`;
        if (!window.confirm(msg)) return;
      }
      startMission(i);
    };
  }

  /* ------------------------------------------------------------------ */
  /* Déroulement d'une mission                                           */
  /* ------------------------------------------------------------------ */
  function startMission(i) {
    run = { idx: i, m: MISSIONS[i], ex: 0, answers: [], phase: 'play', t0: Date.now(), tick: Date.now(), warned: false, hunt: [], hp: 0, lu: {}, comp: {} };

    journalLigne(run.m.id);
    showExercise();
  }
  const minutes = () => Math.max(0, Math.floor((Date.now() - run.t0) / 60000));

  /* Barre de mission (titre, pastilles, chrono) et alerte des 15 minutes. */
  function missionBar() {
    const m = run.m;
    const total = run.phase === 'play' ? m.exercices.length : run.hunt.length;
    const pos = run.phase === 'play' ? run.ex : run.hp;
    const dots = Array.from({ length: total }, (_, k) => `<span class="dot${k < pos ? ' done' : ''}${k === pos ? ' cur' : ''}"></span>`).join('');
    return `<div class="mbar"><div class="mtitle">${m.lieu} ${m.entr ? '' : `Mission ${m.id} · `}${esc(m.titre)}</div>
        <div class="dots" aria-label="exercice ${pos + 1} sur ${total}">${dots}</div><div class="clock" id="clock">⏱ ${minutes()} min</div></div>`;
  }
  function startClock() {
    const clock = setInterval(() => {
      const c = document.getElementById('clock'); if (c) c.textContent = `⏱ ${minutes()} min`;
      if (!run.warned && minutes() >= 15) { run.warned = true; toast('⏱ 15 minutes déjà ! Termine cette mission, puis fais une pause.', 'info'); }
    }, 10000);
    cleanup.push(() => clearInterval(clock));
  }

  /* ------------------------------------------------------------------ */
  /* Lecture de la consigne à voix haute (avant chaque exercice)         */
  /* Le micro mesure seulement QUE l'enfant parle et combien de temps : */
  /* aucun son n'est enregistré ni conservé, aucun réseau n'est utilisé.*/
  /* ------------------------------------------------------------------ */
  const lectureActive = ex => S.settings.voix !== false && ex.type !== 'reading';
  // Textes à lire : l'histoire éventuelle, la consigne (ou les tâches papier), et pour
  // un problème dont la consigne ne pose pas la question, les questions des items.
  function lectureParts(ex) {
    const parts = [];
    if (ex.histoire) parts.push(ex.histoire);
    if (ex.type === 'paper') parts.push(...ex.taches);
    else if (ex.consigne && countWords([ex.consigne]) >= 4) parts.push(ex.consigne);
    else parts.push(...[ex.titre, ex.consigne].filter(Boolean)); // consigne très courte : on lit aussi le titre
    if (ex.question && ex.items && !/[?؟]/.test(ex.consigne || '')) parts.push(...ex.items.map(it => it.q));
    return parts;
  }
  const countWords = parts => plain(parts.join(' ')).split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
  const voixRequise = n => Math.min(VOIX_MAX, Math.max(VOIX_MIN, n * VOIX_PAR_MOT));

  // Micro : start(onLevel) renvoie (ou promet) un contrôleur dont stop() rend les
  // millisecondes pendant lesquelles une voix a été entendue.
  const MIC = {
    ok: () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext)),
    start(onLevel) {
      return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(stream => {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
        const an = ctx.createAnalyser(); an.fftSize = 1024;
        ctx.createMediaStreamSource(stream).connect(an);
        const buf = new Float32Array(an.fftSize);
        const calib = []; let thr = null, voiced = 0, t0 = performance.now(), last = t0;
        const timer = setInterval(() => {
          an.getFloatTimeDomainData(buf);
          let sum = 0; for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
          const rms = Math.sqrt(sum / buf.length), now = performance.now(), dt = now - last; last = now;
          // 400 premières ms : bruit de fond de la pièce (on garde le niveau le plus calme).
          if (now - t0 < 400) { calib.push(rms); onLevel(0, false); return; }
          if (thr === null) { calib.sort((a, b) => a - b); thr = Math.min(0.05, Math.max(0.012, 3 * (calib[Math.floor(calib.length * 0.2)] || 0))); }
          const on = rms > thr; if (on) voiced += dt;
          onLevel(Math.min(1, rms / 0.12), on);
        }, 50);
        return { stop() { clearInterval(timer); stream.getTracks().forEach(t => t.stop()); try { ctx.close(); } catch (e) { /* rien */ } return voiced; } };
      });
    }
  };
  let micImpl = MIC;

  function showLecture(idx, etatDemo) {
    const m = run.m, ex = m.exercices[idx];
    const dir = ex.rtl ? 'rtl' : 'ltr';
    const parts = lectureParts(ex), mots = countWords(parts), requis = voixRequise(mots);
    const el = screen(`${missionBar()}
      <article class="card lire k-${ex.kind}">
        <header class="ex-head" ${sens(dir)}><span class="kicon">🎙️</span><h2>${rich(ex.titre)}</h2></header>
        <p class="lire-intro">${TH.regle1} Lis-la à voix haute, doucement et en entier, avant de jouer.</p>
        <div class="lire-texte" ${sens(dir)}>${parts.map(p => `<p>${rich(p)}</p>`).join('')}</div>
        <div class="lire-zone">
          <div class="vu" aria-hidden="true">${'<span></span>'.repeat(14)}</div>
          <p class="lire-msg" role="status"></p>
          <button type="button" class="btn primary big" data-lire="1"></button>
        </div>
      </article>`, 'lire-screen');
    startClock();
    const btn = el.querySelector('[data-lire]'), msg = el.querySelector('.lire-msg'), zone = el.querySelector('.lire-zone');
    const bars = [...el.querySelectorAll('.vu span')];
    let essais = 0, ctrl = null, etat = null, stopAuto = null;
    const meter = (lvl, on) => bars.forEach((b, k) => {
      const h = Math.max(0.08, lvl * (0.55 + 0.45 * Math.abs(Math.sin(k * 1.7 + performance.now() / 160))));
      b.style.transform = `scaleY(${h.toFixed(2)})`; b.classList.toggle('on', on);
    });
    const finir = statut => {
      run.lu[idx] = { s: statut, essais };
      later(() => { if (run && run.m === m) showExercise(); }, statut === 'ok' ? 900 : 0);
    };
    const set = (st, texte) => {
      etat = st; zone.className = 'lire-zone ' + st; msg.innerHTML = texte || ''; btn.disabled = false;
      if (st !== 'ecoute') meter(0, false);
      btn.textContent = {
        attente: '🎙️ Je lis à voix haute', ecoute: '✅ J\'ai fini de lire', echec: '🎙️ Je relis (2e essai)',
        force: 'Jouer ➜', ok: '👍 Consigne lue !', sansmicro: '✅ J\'ai lu à voix haute'
      }[st];
    };
    const arreter = () => {
      if (stopAuto) { clearTimeout(stopAuto); stopAuto = null; }
      if (!ctrl) return 0;
      const v = ctrl.stop(); ctrl = null; return v;
    };
    cleanup.push(arreter);
    const juger = voiced => {
      essais++;
      if (voiced >= requis * 1000) { set('ok', TH.bravoLecture); btn.disabled = true; finir('ok'); }
      else if (essais < ESSAIS_LECTURE) { set('echec', 'Je ne t\'ai pas bien entendu. Relis <b>toute</b> la consigne, doucement et à voix haute.'); }
      else { set('force', `D'accord, tu peux jouer. La prochaine fois, lis toute la consigne à voix haute : ${TH.regle1Rappel}`); }
    };
    const sansMicro = () => {
      set('sansmicro', 'Le micro n\'est pas disponible. Lis la consigne à voix haute à un adulte, puis appuie sur le bouton.');
      btn.disabled = true;
      later(() => { btn.disabled = false; }, Math.min(30, mots * 0.4) * 1000);
    };
    const ecouter = () => {
      set('ecoute', 'Je t\'écoute… Lis toute la consigne, puis appuie sur le bouton.');
      btn.disabled = true;
      let res;
      try { res = micImpl.start(meter); } catch (e) { return sansMicro(); }
      const go = c => {
        if (etat !== 'ecoute' || !document.body.contains(btn)) { try { c.stop(); } catch (e) { /* rien */ } return; }
        ctrl = c; btn.disabled = false;
        // Sécurité : on arrête d'écouter tout seul au bout d'un long moment.
        stopAuto = AUTO ? null : setTimeout(() => juger(arreter()), (requis * 4 + 60) * 1000);
      };
      if (res && typeof res.then === 'function') res.then(go, sansMicro); else go(res);
    };
    btn.onclick = () => {
      if (etat === 'attente' || etat === 'echec') { if (micImpl.ok()) ecouter(); else sansMicro(); }
      else if (etat === 'ecoute') juger(arreter());
      else if (etat === 'force') finir('force');
      else if (etat === 'sansmicro') finir('sansmicro');
    };
    if (etatDemo === 'echec') { juger(0); return; }
    if (etatDemo === 'force') { essais = 1; juger(0); return; }
    if (etatDemo === 'ok') { set('ok', TH.bravoLecture); return; }
    if (etatDemo === 'sansmicro') return sansMicro();
    if (etatDemo === 'ecoute') { set('ecoute', 'Je t\'écoute… Lis toute la consigne, puis appuie sur le bouton.'); meter(0.7, true); return; }
    set('attente', `${plural(mots, 'mot')} à lire. Quand tu es prêt${TH.e}, appuie sur le bouton et lis.`);
  }

  /* Mini-question « Qu'est-ce qu'on te demande ? » des problèmes : réponse immédiate,
     car on vérifie la compréhension de l'énoncé, pas le résultat du calcul. */
  function showQuestion(idx, etatDemo) {
    const m = run.m, ex = m.exercices[idx], q = ex.question;
    const dir = ex.rtl ? 'rtl' : 'ltr';
    const el = screen(`${missionBar()}
      <article class="card question k-${ex.kind}">
        <header class="ex-head"><span class="kicon">🤔</span><h2>Qu'est-ce qu'on te demande ?</h2></header>
        <div class="lire-texte small" ${sens(dir)}>${lectureParts(ex).map(p => `<p>${rich(p)}</p>`).join('')}</div>
        <h3 class="q-titre" ${sens(dir)}>${rich(q.q)}</h3>
        <div class="opts long q-opts" ${sens(dir)}>${q.opts.map((o, k) => `<button type="button" class="opt" data-o="${k}">${rich(o)}</button>`).join('')}</div>
        <p class="lire-msg" role="status"></p>
        <div class="actions"><button type="button" class="btn primary big" data-q-next="1" hidden>À toi de jouer ➜</button></div>
      </article>`, 'question-screen');
    startClock();
    const msg = el.querySelector('.lire-msg'), next = el.querySelector('[data-q-next]');
    const btns = [...el.querySelectorAll('[data-o]')];
    let essais = 0;
    const bonne = () => btns.find(b => q.opts[+b.dataset.o] === q.a);
    const fin = ok => { run.comp[idx] = { ok, essais }; btns.forEach(b => { b.disabled = true; }); };
    const montrer = () => {
      bonne().classList.add('good');
      msg.innerHTML = 'Voilà ce qu\'on te demande. Relis l\'énoncé avec cette idée en tête, puis à toi de jouer !';
      fin(false); next.hidden = false;
    };
    btns.forEach(b => { b.onclick = () => {
      essais++;
      if (q.opts[+b.dataset.o] === q.a) {
        b.classList.add('good'); msg.innerHTML = '✔ C\'est bien ça ! Maintenant, calcule.';
        fin(true); later(() => { if (run && run.m === m) showExercise(); }, 900);
      } else {
        b.classList.add('bad'); b.disabled = true;
        if (essais < 2) msg.innerHTML = 'Non : ça, l\'énoncé te le donne déjà. Relis et cherche ce qu\'il faut <b>trouver</b>.';
        else montrer();
      }
    }; });
    next.onclick = () => showExercise();
    if (etatDemo === 'aide') { essais = 2; btns.filter(b => q.opts[+b.dataset.o] !== q.a).forEach(b => { b.classList.add('bad'); b.disabled = true; }); montrer(); }
  }

  /* ------------------------------------------------------------------ */
  /* Leçons animées (facultatif) : D.LECONS du pack, champ « lecon » d'un */
  /* exercice. La leçon s'ouvre PAR-DESSUS l'exercice : rien n'est perdu.*/
  /* ------------------------------------------------------------------ */
  const LECONS = D.LECONS || {};
  const boutonLecon = ex => (ex.lecon && LECONS[ex.lecon] ? `<div class="lecon-l"${ex.rtl ? ' dir="rtl" lang="ar"' : ''}><button type="button" class="btn small lecon" data-lecon="${ex.lecon}">🎬 ${esc(LECONS[ex.lecon].bouton)}</button></div>` : '');
  const brancherLecons = el => el.querySelectorAll('[data-lecon]').forEach(b => { b.onclick = () => ouvrirLecon(b.dataset.lecon); });
  function leconFinie(id, juste, sur) {
    const v = S.lecons[id] || (S.lecons[id] = { n: 0, date: '', scores: [] });
    v.n++; v.date = today(); v.scores = v.scores.concat([[+juste || 0, +sur || 0]]).slice(-5); save();
  }
  // La leçon a sa place dans l'historique : « retour » la ferme, un rechargement la rouvre par-dessus le même écran.
  function ouvrirLecon(id, rouverte) {
    const L = LECONS[id], t0 = Date.now(); if (!L) return null;
    if (TTS) { try { speechSynthesis.cancel(); } catch (e) { /* rien */ } }
    const o = document.createElement('div');
    o.className = 'lecon-o'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', L.titre);
    o.innerHTML = `<button type="button" class="lecon-x" aria-label="Fermer la leçon">✕</button><iframe src="${L.page}" title="${esc(L.titre)}" allow="autoplay; fullscreen"></iframe>`;
    const cadre = o.querySelector('iframe'); let suivie = false;
    const recu = e => {
      if (e.source !== cadre.contentWindow || !e.data || e.data.lecon !== id) return;
      if (e.data.fini) { leconFinie(id, e.data.juste, e.data.sur); suivie = true; }
      if (e.data.fermer) fermer();
    };
    // Le chrono de la mission ne compte pas le temps passé dans la leçon.
    const fermer = retour => { if (!o.isConnected) return; leconOuverte = null; if (!DEMO && retour !== true && history.state && history.state.lecon) history.back(); window.removeEventListener('message', recu); o.remove(); document.body.classList.remove('lecon-ouverte'); if (run) run.t0 += Date.now() - t0; if (suivie) ENC.leconFaite(); };
    window.addEventListener('message', recu);
    if (!DEMO && !rouverte) { try { history.pushState({ lecon: id }, '', location.href); } catch (e) { /* historique indisponible */ } }
    leconOuverte = fermer;
    o.querySelector('.lecon-x').onclick = fermer;
    document.body.classList.add('lecon-ouverte'); document.body.appendChild(o);
    cadre.focus();
    cleanup.push(fermer);
    return { o, fermer };
  }

  const routeRun = () => route(run.entr ? 'entrainement/seance' : `mission/${run.m.id}/jeu`);
  function showExercise() {
    const m = run.m;
    const idx = run.phase === 'play' ? run.ex : run.hunt[run.hp];
    const ex = m.exercices[idx];
    run.ecran = 'ex'; routeRun(); saveRun();
    if (run.entr && ENTR.porteFiche(run, idx)) return;
    // Porte d'entrée : lecture à voix haute, puis mini-question pour les problèmes.
    if (run.phase === 'play' && lectureActive(ex) && !run.lu[idx]) return showLecture(idx);
    if (run.phase === 'play' && ex.question && !run.comp[idx]) return showQuestion(idx);
    const dir = ex.rtl ? 'rtl' : 'ltr';
    const lang = ex.rtl ? 'ar' : (ex.kind === 'en' ? 'en' : 'fr');
    const nErr = run.phase === 'hunt' ? run.first[idx].filter(r => !r.ok).length : 0;
    const total = run.phase === 'play' ? m.exercices.length : run.hunt.length;
    const pos = run.phase === 'play' ? run.ex : run.hp;
    const el = screen(`${missionBar()}
      ${run.phase === 'hunt' ? `<div class="hunt-banner">🔍 <b>Chasse aux erreurs</b> : ${plural(nErr, 'erreur cachée', 'erreurs cachées')} dans cet exercice. Relis, trouve et répare !</div>` : ''}
      <article class="card ex k-${ex.kind}">${CPT.etiquette(ex)}
        <header class="ex-head" ${sens(dir)}><span class="kicon">${ex.type === 'paper' ? '📝' : KIND[ex.kind]}</span><h2>${rich(ex.titre)}</h2>
          ${TTS && ex.type !== 'reading' ? `<button type="button" class="btn tiny ghost" data-speak="${lang}"${canSpeak(lang) ? '' : ' hidden'} title="Écouter la consigne">🔊</button>` : ''}</header>
        ${ex.histoire ? `<div class="histoire"${ex.rtl ? ' dir="rtl" lang="ar"' : ''}>${rich(ex.histoire)}</div>` : ''}
        ${ex.consigne ? `<div class="consigne" ${sens(dir)}>${rich(ex.consigne)}</div>` : ''}
        ${ex.aide ? `<div class="aide" ${sens(dir)}>${rich(ex.aide)}</div>` : ''}${boutonLecon(ex)}
        <div class="ex-body" ${sens(dir)}></div>
      </article>
      <div class="actions">${run.phase === 'play' && run.ex > 0 ? '<button class="btn ghost" data-prev="1">← Précédent</button>' : ''}
        <button class="btn primary big" data-ok="1">${pos + 1 < total ? 'Valider ➜' : (run.phase === 'play' ? (run.entr ? 'Terminer la séance 🏁' : 'Terminer la mission 🏁') : 'Fin de la chasse 🔍')}</button></div>`, 'ex-screen');

    const body = el.querySelector('.ex-body');
    const collect = T[ex.type].render(ex, run.answers[idx], body, { mission: m });
    collectCourant = () => ({ idx, val: collect() });
    const sp = el.querySelector('[data-speak]');
    if (sp) sp.onclick = () => speak(plain(ex.titre + '. ' + (ex.consigne || '')), lang);
    brancherLecons(el);
    startClock();

    const prev = el.querySelector('[data-prev]');
    if (prev) prev.onclick = () => { run.answers[idx] = collect(); run.ex--; showExercise(); };
    const okBtn = el.querySelector('[data-ok]');
    okBtn.onclick = () => {
      const ans = collect();
      const msg = T[ex.type].empty(ex, ans);
      if (msg && !okBtn.dataset.force) {
        okBtn.dataset.force = '1';
        toast(`${msg}<br><small>Appuie encore sur le bouton pour continuer quand même.</small>`, 'warn');
        return;
      }
      run.answers[idx] = ans;

      if (run.phase === 'play' && !(run.valides || (run.valides = {}))[idx]) { run.valides[idx] = 1; journalLigne(m.id).exos++; }
      if (run.phase === 'play') {
        run.ex++;
        if (run.ex < m.exercices.length) { showExercise(); ENC.exerciceFait(run.ex, m.exercices.length, !msg); } else endPlay();
      } else {
        const g = T[ex.type].grade(ex, ans), reste = g.filter(r => !r.ok).length;
        run.hp++; if (run.hp < run.hunt.length) showExercise(); else endHunt();
        ENC.chasseFaite(g.filter((r, j) => r.ok && !run.first[idx][j].ok).length, reste);
      }
    };
  }

  const gradeAll = answers => run.m.exercices.map((ex, k) => (GRADED(ex.type) ? T[ex.type].grade(ex, answers[k]) : null));
  function endPlay() {
    run.first = gradeAll(run.answers);
    run.firstAnswers = deepCopy(run.answers);
    showReport(true);
  }
  function endHunt() { run.final = gradeAll(run.answers); showCorrection(); }

  const nomRun = m => (m.entr ? esc(m.titre) : `Mission ${m.id}`);
  // fete : fin du dernier exercice (une reprise réaffiche le rapport sans rejouer la fête).
  function showReport(fete) {
    const m = run.m, g = D.EQUIPE[TH.guideRapport];
    run.ecran = 'report'; routeRun(); saveRun();
    const errs = run.first.map(r => (r ? r.filter(x => !x.ok).length : 0));
    const tot = errs.reduce((a, b) => a + b, 0);
    const rows = m.exercices.map((ex, k) => {
      let badge;
      if (ex.type === 'reading') badge = `<span class="badge info">📖 ${S.fluence[m.id] ? S.fluence[m.id] + ' mots' : 'lecture'}</span>`;
      else if (ex.type === 'paper') badge = `<span class="badge info">📝 cahier</span>`;
      else badge = errs[k] ? `<span class="badge err">🔍 ${plural(errs[k], 'erreur')}</span>` : `<span class="badge ok">✔ 0 erreur</span>`;
      return `<li class="rep-row"><span class="kicon">${ex.type === 'paper' ? '📝' : KIND[ex.kind]}</span><span class="rep-t"><bdi ${sens(ex.rtl ? 'rtl' : 'ltr')}>${rich(ex.titre)}</bdi>${CPT.etiquette(ex)}</span>${badge}</li>`;
    }).join('');
    const bilan = ENC.rapport(CPT.trier(CPT.resultats(m.exercices, run.first), 100));
    const line = tot === 0
      ? (m.entr ? 'Rapport de séance : aucune erreur, bravo ! 🎉' : TH.zeroErreur)
      : `Rapport de ${m.entr ? 'séance' : 'mission'} : il reste ${plural(tot, 'erreur cachée', 'erreurs cachées')}. ${TH.chercheSeul}${m.entr ? '' : ' Chaque erreur retrouvée vaut une étoile bonus.'}`;
    const el = screen(`
      <div class="mission-banner small"><span class="mb-lieu">${m.lieu}</span><div><div class="mb-num">${nomRun(m)}</div><h1>${m.entr ? 'Rapport de séance' : 'Rapport de mission'}</h1></div></div>
      ${ENC.html(bilan)}
      <div class="briefing"><div class="guide"><div class="guide-av">${g.emoji}</div><div class="guide-name">${g.nom}</div></div><div class="bubble">${esc(line)}</div></div>
      <ul class="card report">${rows}</ul>
      <div class="actions">${tot ? '<button class="btn ghost" data-skip="1">Voir la correction sans chercher</button><button class="btn primary big" data-hunt="1">🔍 Chasser les erreurs</button>' : '<button class="btn primary big" data-skip="1">Voir la correction ➜</button>'}</div>`, 'report-screen');
    if (fete) ENC.jouer(bilan.genre);
    const h = el.querySelector('[data-hunt]');
    if (h) h.onclick = () => { run.phase = 'hunt'; run.hunt = errs.map((n, k) => (n ? k : -1)).filter(k => k >= 0); run.hp = 0; showExercise(); };
    el.querySelector('[data-skip]').onclick = () => { run.final = run.first; showCorrection(); };
  }

  // Lignes de résultat d'un exercice corrigé. avecPremier : montre aussi la réponse du
  // premier essai quand elle diffère (écran du parent).
  function resRows(first, final, avecPremier, ar) {
    const vide = g => (g === '' ? '<i class="muted">vide</i>' : esc(g));
    return '<div class="res">' + final.map((r, j) => {
      const r1 = first[j] || r, fixed = !r1.ok && r.ok, fl = r.dir === 'rtl' ? '←' : '→';
      const premier = avecPremier && !r1.ok && r1.given !== r.given
        ? `<span class="r1">1er essai : <s>${vide(r1.given)}</s></span>` : '';
      return `<div class="res-row ${r.ok ? 'ok' : 'ko'}" ${sens(r.dir)}><span class="mark">${r.ok ? '✔' : '✘'}</span>
            <span class="rq">${r.fig || ''}${rich(r.q)}</span>
            <span class="ra">${r.ok ? `<b>${esc(r.exp)}</b>` : `<s>${vide(r.given)}</s> ${fl} <b>${esc(r.exp)}</b>`}</span>
            ${avecPremier && ERR && r1.err ? `<span class="r1" dir="ltr" lang="fr">🔎 ${esc(ERR.nom(r1.err))}</span>` : ''}${premier}${fixed ? `<span class="badge ok">🔍 réparée ${TH.seul}</span>` : ''}</div>${!avecPremier && ERR && !r.ok && r.err ? `<p class="indice" ${sens(ar ? 'rtl' : 'ltr')}>👉 ${ERR.indice(r.err, ar)}</p>` : ''}`;
    }).join('') + '</div>';
  }

  function showCorrection() {
    const m = run.m;
    run.ecran = 'correction'; routeRun(); saveRun();
    const cards = m.exercices.map((ex, k) => {
      const dir = ex.rtl ? 'rtl' : 'ltr';
      let inner = '';
      if (GRADED(ex.type)) {
        inner = resRows(run.first[k], run.final[k], false, ex.rtl);
      } else if (ex.type === 'reading') {
        const n = S.fluence[m.id];
        inner = `<p>${n ? `Score : <b>${n} mots</b> en 1 minute. ${n >= TH.fluence[1] ? '🏆 Objectif de fin d\'année atteint !' : n >= TH.fluence[0] ? '🎯 Objectif du moment atteint !' : `Objectif : ${TH.fluence[0]} mots.`}` : 'Score non saisi (zone parent de la lecture chrono).'}</p>`;
      } else {
        const a = run.answers[k] || {};
        inner = `<p>${a.done ? '✅ Fait sur le cahier.' : '⏳ Pas encore fait sur le cahier.'}</p><div class="solution" ${sens(dir)}><b>Corrigé pour le parent :</b> ${rich(ex.solution || '')}</div>`;
      }
      const notes = [ex.note].concat(GRADED(ex.type) && ex.items ? ex.items.map(it => it.note) : []).filter(Boolean);
      return `<article class="card corr k-${ex.kind}">${CPT.etiquette(ex)}<header class="ex-head" ${sens(dir)}><span class="kicon">${ex.type === 'paper' ? '📝' : KIND[ex.kind]}</span><h2>${rich(ex.titre)}</h2></header>
        ${inner}${ex.aide ? `<div class="aide" ${sens(dir)}>${rich(ex.aide)}</div>` : ''}${boutonLecon(ex)}${ex.solution && GRADED(ex.type) ? `<div class="solution" ${sens(dir)}>${rich(ex.solution)}</div>` : ''}
        ${notes.length ? `<details class="parent"><summary>👨 Pour le parent</summary>${notes.map(n => `<p>${esc(n)}</p>`).join('')}</details>` : ''}</article>`;
    }).join('');
    const el = screen(`<div class="mission-banner small"><span class="mb-lieu">${m.lieu}</span><div><div class="mb-num">${nomRun(m)}</div><h1>La correction</h1></div></div>
      ${cards}<div class="actions"><button class="btn primary big" data-reward="1">${m.entr ? '🏋️ Mes progrès' : '🎁 Mes récompenses'}</button></div>`, 'corr-screen');
    el.querySelector('[data-reward]').onclick = showReward;
    brancherLecons(el);
  }

  function computeStars() {
    let tot = 0, firstOk = 0, finalOk = 0, bonus = 0;
    run.first.forEach((r, k) => {
      if (!r) return;
      r.forEach((x, j) => { tot++; if (x.ok) firstOk++; if (run.final[k][j].ok) finalOk++; if (!x.ok && run.final[k][j].ok) bonus++; });
    });
    const pct = tot ? firstOk / tot : 1;
    // Bonus plafonné à 2 : se tromper exprès pour « retrouver » ses erreurs ne doit pas rapporter plus que réussir.
    return { pct, found: bonus, bonus: Math.min(BONUS_MAX, bonus), crit: [true, pct >= 0.7, finalOk === tot] };
  }

  /* Bilan de lecture des consignes de la mission en cours (null si la lecture était désactivée). */
  function lectureStats() {
    const L = Object.values(run.lu || {}), Q = Object.values(run.comp || {});
    if (!L.length && !Q.length) return null;
    const n = s => L.filter(x => x.s === s).length;
    return { total: L.length, lues: n('ok'), forcees: n('force'), sansMicro: n('sansmicro'), questions: Q.length, comprises: Q.filter(x => x.ok).length };
  }

  function showReward() {
    if (run.entr) return ENTR.fin();
    const m = run.m, prev = mState(m.id);
    const gBefore = grade();
    const { pct, found, bonus, crit } = computeStars();
    const s = crit.filter(Boolean).length;
    const firstTime = !prev.done;
    const lec = lectureStats();
    S.missions[m.id] = { done: true, stars: Math.max(prev.stars || 0, s), bonus: Math.max(prev.bonus || 0, bonus), date: today(), pct: Math.round(pct * 100), lecture: lec || prev.lecture };
    // Réponses gardées pour le parent : le 1er essai de la mission et les 3 derniers.
    const essais = travailDe(m.id);
    essais.push({ d: today(), nEx: m.exercices.length, a1: deepCopy(run.firstAnswers || run.answers), a2: deepCopy(run.answers), flu: S.fluence[m.id] || null, ms: Date.now() - run.t0, etoiles: s + bonus, pct: Math.round(pct * 100) });
    if (essais.length > 4) essais.splice(1, 1);
    compterTemps();
    const jl = journalLigne(m.id); jl.fini = true; jl.etoiles = s + bonus;
    run.fini = true; S.encours = null;
    save();
    const gAfter = grade();
    // Le résultat se dit compétence par compétence ; les étoiles restent la récompense du jeu.
    const comp = CPT.resultats(m.exercices, run.first, run.final), fete = ENC.mission(Object.assign({ pct, tout: s === 3, repare: found }, CPT.trier(comp, 80)));
    ecranRecompense({ id: m.id, crit, found, bonus, lec, firstTime, promo: gAfter.nom !== gBefore.nom, t: minutes(), fete });
    crit.forEach((c, k) => { if (c) setTimeout(SFX.star, 300 + k * 450); });
    setTimeout(() => ENC.jouer(fete.genre), 1300); // après les étoiles
  }
  // Tout ce que l'écran montre est dans R, gardé avec la route : il se réaffiche à l'identique après un rechargement.
  function ecranRecompense(R) {
    const { crit, found, bonus, lec, firstTime, promo, t, fete } = R, idx = MISSIONS.findIndex(x => x.id === R.id), m = MISSIONS[idx], gAfter = grade(), ng = nextGrade();
    route(`mission/${m.id}/recompense`, R);
    const labels = ['Mission terminée', '70 % juste du premier coup', 'Tout est réparé à la fin'];
    const el = screen(`
      <h1 class="center">${esc(TH.felicitations)}</h1>${ENC.html(fete)}
      <div class="big-stars">${crit.map((c, k) => `<span class="bstar${c ? ' won' : ''}" style="--d:${0.3 + k * 0.45}s">★</span>`).join('')}</div>
      <ul class="card crit">${crit.map((c, k) => `<li class="${c ? 'ok' : ''}">${c ? '⭐' : '☆'} ${esc(labels[k])}</li>`).join('')}
        ${found ? `<li class="ok bonus">✨ +${plural(bonus, 'étoile bonus', 'étoiles bonus')} : ${plural(found, 'erreur retrouvée', 'erreurs retrouvées')} ${TH.toutSeul} !${found > bonus ? ` <span class="muted small">(2 étoiles bonus au maximum par mission)</span>` : ''}</li>` : ''}
        ${lec && lec.total ? `<li class="${lec.lues === lec.total ? 'ok' : ''}">🎙️ Consignes lues à voix haute : ${lec.lues} sur ${lec.total}${lec.questions ? ` · 🤔 Questions comprises : ${lec.comprises} sur ${lec.questions}` : ''}</li>` : ''}</ul>
      ${firstTime ? `<div class="gadget"><div class="gadget-card"><div class="g-emoji">${m.gadget.emoji}</div><div>${TH.nouveauGadget}<br><b>${esc(m.gadget.nom)}</b></div></div></div>` : ''}
      ${promo ? `<div class="card promo">🎖️ Nouveau grade : <b>${gAfter.nom}</b> !</div>` : ''}
      <div class="card"><div>⭐ Total : <b>${totalStars()}</b> étoiles · Grade : <b>${gAfter.nom}</b></div>
        <div class="bar"><span style="width:${Math.min(100, Math.round(100 * totalStars() / 30))}%"></span></div>
        <p class="muted small">${ng ? `Encore ${ng.min - totalStars()} ⭐ pour devenir ${ng.nom}.` : `Grade maximum : ${D.GRADES[D.GRADES.length - 1].nom} 🏅`} Temps de la mission : ${t} min.</p></div>
      <div class="actions">${m.id === MISSIONS.length ? '<button class="btn primary big" data-diplome="1">🏅 Mon diplôme</button>' : ''}
        <button class="btn ${m.id === MISSIONS.length ? 'ghost' : 'primary big'}" data-map="1">🗺️ Retour à la carte</button></div>`, 'reward-screen');
    el.querySelector('[data-map]').onclick = () => { run = null; showMap({ justDone: firstTime ? idx : null }); };
    const dp = el.querySelector('[data-diplome]'); if (dp) dp.onclick = () => { run = null; showDiplome(); };
  }

  /* ------------------------------------------------------------------ */
  /* Carnet de l'agent, zone parent, diplôme                             */
  /* ------------------------------------------------------------------ */
  function fluenceChart() {
    const W = 640, H = 240, x0 = 40, y0 = 210, maxV = 130, bw = 40;
    const y = v => y0 - (v / maxV) * 180;
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mots lus en une minute par mission">`;
    TH.fluence.forEach((v, k) => { s += `<line class="goal" x1="${x0}" x2="${W - 10}" y1="${y(v)}" y2="${y(v)}"/><text class="goal-t" x="${W - 12}" y="${y(v) - 4}" text-anchor="end">${k ? '🏆' : '🎯'} ${v}</text>`; });
    MISSIONS.forEach((m, i) => {
      const v = S.fluence[m.id], x = x0 + 10 + i * 58;
      if (v) s += `<rect class="barv" x="${x}" y="${y(v)}" width="${bw}" height="${y0 - y(v)}" rx="6"/><text class="val" x="${x + bw / 2}" y="${y(v) - 6}" text-anchor="middle">${v}</text>`;
      s += `<text class="lab" x="${x + bw / 2}" y="${y0 + 18}" text-anchor="middle">M${m.id}</text>`;
    });
    return s + `<line class="axis" x1="${x0}" x2="${W - 10}" y1="${y0}" y2="${y0}"/></svg>`;
  }
  /* Travail réalisé : résumé et tableau à partir du journal (une ligne par jour et par mission). */
  const dateCourte = d => { const [, mo, j] = String(d).split('-'); return `${j}/${mo}`; };
  const duree = ms => { const mn = Math.round((ms || 0) / 60000); return mn < 1 ? '< 1 min' : mn + ' min'; };
  function travailResume() {
    const J = S.journal || [];
    const jours = new Set(J.map(l => l.d)).size;
    const exos = J.reduce((t, l) => t + (l.exos || 0), 0), ms = J.reduce((t, l) => t + (l.ms || 0), 0);
    const finies = MISSIONS.filter(m => mState(m.id).done).length;
    return { jours, exos, ms, finies, vide: !J.length };
  }
  function travailTable(max) {
    const J = (S.journal || []).slice().reverse().slice(0, max), ec = enCours();
    if (!J.length) return '<p class="muted">Pas encore de travail enregistré.</p>';
    return `<table class="ptable journal"><tr><th>Jour</th><th>Mission</th><th>Exercices faits</th><th>Temps</th><th>Où en est-on</th></tr>${J.map(l => {
      const m = MISSIONS.find(x => x.id === l.m) || { id: l.m, lieu: '', titre: '' };
      if (l.m === 'E') return `<tr><td>${dateCourte(l.d)}</td><td>🏋️ Entraînement</td><td>${l.exos || 0}</td><td>${duree(l.ms)}</td><td>${l.fini ? '✅ séance terminée' : '⏸ commencée'}</td></tr>`;
      const statut = l.fini ? `✅ terminée${l.etoiles ? ` · ⭐ ${l.etoiles}` : ''}`
        : (ec && ec.id === l.m && l.d === (S.journal.filter(x => x.m === l.m).slice(-1)[0] || {}).d ? `⏸ en cours : ${etapeEnCours(ec)}` : 'commencée');
      return `<tr><td>${dateCourte(l.d)}</td><td>${m.lieu} ${m.id}. ${esc(m.titre)}</td><td>${l.exos || 0} / ${m.exercices ? m.exercices.length : '?'}</td><td>${duree(l.ms)}</td><td>${statut}</td></tr>`;
    }).join('')}</table>`;
  }

  function showCarnet() {
    if (!leaveRunOk()) return;
    parentOuvert = false; route('carnet');
    const ng = nextGrade();
    screen(`<h1>${TH.carnet}</h1>
      <div class="card"><div class="carnet-grade"><span class="badge-big">${TH.avatar}</span><div><b>${grade().nom}</b><br>⭐ ${totalStars()} étoiles${ng ? ` · prochain grade : ${ng.nom} (${ng.min} ⭐)` : ''}</div></div>
        <div class="bar"><span style="width:${Math.min(100, Math.round(100 * totalStars() / 30))}%"></span></div></div>
      <div class="card"><h3>${TH.gadgets}</h3><div class="gadgets">${MISSIONS.map(m => mState(m.id).done
        ? `<div class="gslot on"><span>${m.gadget.emoji}</span><small>${esc(m.gadget.nom)}</small></div>`
        : `<div class="gslot"><span>❔</span><small>Mission ${m.id}</small></div>`).join('')}</div></div>
      <div class="card"><h3>🗓️ Mon travail</h3>${(r => r.vide ? '<p class="muted">Ton travail apparaîtra ici dès ta première mission.</p>'
        : `<p class="travail-resume">📅 <b>${plural(r.jours, 'jour')}</b> de travail · ✏️ <b>${plural(r.exos, 'exercice')}</b> faits · 🏁 <b>${r.finies}</b> mission${r.finies > 1 ? 's' : ''} sur 10 · ⏱ ${duree(r.ms)}</p>`)(travailResume())}
        ${travailTable(7)}</div>
      <div class="card"><h3>📈 Mon record de lecture (mots lus en 1 minute)</h3>${fluenceChart()}<p class="muted small">Meilleur score : ${bestFluence() ? bestFluence() + ' mots' : 'pas encore'}.</p></div>
      <div class="card regles"><h3>${TH.reglesCarnet}</h3>${D.REGLES.map(r => `<p>${rich(r)}</p>`).join('')}</div>
      <div class="actions"><button class="btn primary" data-map="1">🗺️ Carte</button></div>`, 'carnet-screen')
      .querySelector('[data-map]').onclick = () => showMap();
  }
  /* ------------------------------------------------------------------ */
  /* Tableau de bord du parent : objectifs du cahier, réponses gardées    */
  /* ------------------------------------------------------------------ */
  const OBJ = D.OBJECTIFS || [];
  const NATURE = { C: 'connaissance', P: 'technique à automatiser', A: 'attention', L: 'lecture de consigne', F: 'fluence', R: 'raisonnement' };
  const natureTxt = n => String(n).split('+').map(x => NATURE[x] || x).join(' + ');
  const PRIO = TH.prio;
  // Objectifs d'un item : ceux de l'item s'il en a ; dans une opération posée, la soustraction
  // compte pour l'objectif 1 et l'addition pour le 8 ; sinon ceux de l'exercice.
  function objItem(ex, j) {
    const it = ex.items && ex.items[j];
    if (it && it.obj) return it.obj;
    if (ex.type === 'vertical' && it && TH.objOps) { const o = TH.objOps[it.op]; if (ex.obj.includes(o)) return [o]; }
    return ex.obj || [];
  }
  // Essais gardés d'une mission, si le contenu n'a pas changé depuis (même nombre d'exercices).
  const essaisDe = m => ((S.travail || {})[m.id] || []).filter(e => e && e.nEx === m.exercices.length);
  const gradeEssai = (m, ans) => m.exercices.map((ex, k) => (GRADED(ex.type) ? T[ex.type].grade(ex, ans && ans[k]) : null));
  const pc = (a, n) => (n ? Math.round(100 * a / n) : 0);
  const couleur = (p, vert, jaune) => (p >= vert ? 'vert' : p >= jaune ? 'jaune' : 'rouge');

  // Pour chaque objectif : réponses justes du premier coup et après la chasse, mission par
  // mission (1re fois que la mission a été faite : une mission rejouée ne gonfle pas le score).
  function impactObjectifs() {
    const R = {};
    OBJ.forEach(o => { R[o.id] = { o, n: 0, ok1: 0, ok2: 0, pts: [], missions: [], ancien: 0, extra: '' }; });
    MISSIONS.forEach(m => {
      const touches = new Set();
      m.exercices.forEach(ex => ex.obj.forEach(id => touches.add(id)));
      touches.forEach(id => { if (R[id]) R[id].missions.push(m.id); });
      const e = essaisDe(m)[0];
      if (!e) { if (mState(m.id).done) touches.forEach(id => { if (R[id]) R[id].ancien++; }); return; }
      const g1 = gradeEssai(m, e.a1), g2 = gradeEssai(m, e.a2), par = {};
      const add = (id, a, b) => { const p = par[id] || (par[id] = { n: 0, ok1: 0, ok2: 0 }); p.n++; if (a) p.ok1++; if (b) p.ok2++; };
      m.exercices.forEach((ex, k) => {
        if (g1[k]) g1[k].forEach((r, j) => objItem(ex, j).forEach(id => add(id, r.ok, g2[k][j].ok)));
        else if (ex.type === 'paper') { // compte seulement si le parent a coché la vérification
          const a = e.a2 && e.a2[k];
          if (a && Array.isArray(a.checks) && a.checks.some(Boolean)) ex.checklist.forEach((c, j) => ex.obj.forEach(id => add(id, !!a.checks[j], !!a.checks[j])));
        }
      });
      Object.keys(par).forEach(id => {
        const r = R[id], p = par[id]; if (!r) return;
        r.n += p.n; r.ok1 += p.ok1; r.ok2 += p.ok2; r.pts.push({ mid: m.id, n: p.n, ok1: p.ok1, pct: pc(p.ok1, p.n) });
      });
    });
    if (R[TH.objLecture]) R[TH.objLecture].pts = MISSIONS.filter(m => S.fluence[m.id] > 0).map(m => ({ mid: m.id, val: S.fluence[m.id] }));
    const lec = MISSIONS.map(m => mState(m.id).lecture).filter(Boolean);
    const somme = k => lec.reduce((t, l) => t + (l[k] || 0), 0);
    if (R[TH.objConsignes] && somme('total')) R[TH.objConsignes].extra = `🎙️ Consignes lues à voix haute : ${somme('lues')} sur ${somme('total')}.`;
    if (R[TH.objQuestions] && somme('questions')) R[TH.objQuestions].extra = `🤔 « Qu'est-ce qu'on te demande ? » : ${somme('comprises')} bonne${somme('comprises') > 1 ? 's' : ''} réponse${somme('comprises') > 1 ? 's' : ''} sur ${somme('questions')}.`;
    // Leçons animées suivies, sous l'objectif qu'elles travaillent.
    Object.keys(LECONS).forEach(id => {
      const v = S.lecons[id], r = R[LECONS[id].obj]; if (!v || !r) return;
      r.extra += `${r.extra ? '<br>' : ''}🎬 Leçon animée suivie ${v.n} fois, la dernière le ${esc(v.date)}. Questions justes du premier coup : ${v.scores.map(([a, b]) => `${a} sur ${b}`).join(', puis ')}.`;
    });
    return OBJ.map(o => R[o.id]);
  }
  function etatObjectif(r) {
    if (r.o.id === TH.objLecture) {
      const last = r.pts.length ? r.pts[r.pts.length - 1].val : null, [f1, f2] = TH.fluence, f0 = f1 - 15;
      if (last == null) return { cls: 'gris', txt: '⚪ pas encore mesuré' };
      if (last >= f2) return { cls: 'vert', txt: '🟢 objectif de fin d\'année atteint' };
      if (last >= f1) return { cls: 'vert', txt: '🟢 objectif du moment atteint' };
      return { cls: last >= f0 ? 'jaune' : 'rouge', txt: `${last >= f0 ? '🟡' : '🔴'} à poursuivre : dernier score ${last} mots` };
    }
    if (!r.n) return { cls: 'gris', txt: r.ancien ? '⚪ travaillé, réponses non gardées' : '⚪ pas encore travaillé' };
    // Deux dernières missions qui travaillent l'objectif : « réussi » demande 85 % ensemble,
    // et aucune des deux sous 60 % (un échec récent ne se cache pas derrière une moyenne).
    const rec = r.pts.slice(-2), p = pc(rec.reduce((t, x) => t + x.ok1, 0), rec.reduce((t, x) => t + x.n, 0));
    const peu = r.n < 5 ? ' (peu de réponses)' : '';
    if (p >= 85 && rec.every(x => x.pct >= 60)) return { cls: 'vert', txt: '🟢 réussi' + peu };
    if (p >= 60) return { cls: 'jaune', txt: '🟡 encore fragile' + peu };
    return { cls: 'rouge', txt: '🔴 à retravailler' + peu };
  }
  function carteObjectif(r) {
    const o = r.o, et = etatObjectif(r);
    let mesure = '';
    if (o.id === TH.objLecture) {
      if (r.pts.length) mesure = `<div class="obj-evol">${r.pts.map(p => `<span class="pt ${couleur(p.val, TH.fluence[0], TH.fluence[0] - 15)}">M${p.mid} : ${p.val} mots</span>`).join('')}</div>`;
    } else if (r.n) {
      mesure = `<div class="obj-mes"><span>Premier coup</span><span class="obj-bar"><span style="width:${pc(r.ok1, r.n)}%"></span></span><b>${pc(r.ok1, r.n)} %</b>
          <span>Après la chasse</span><span class="obj-bar b2"><span style="width:${pc(r.ok2, r.n)}%"></span></span><b>${pc(r.ok2, r.n)} %</b></div>
        <div class="obj-evol">${r.pts.map(p => `<span class="pt ${couleur(p.pct, 85, 60)}">M${p.mid} : ${p.pct} %</span>`).join('')}</div>`;
    }
    return `<div class="obj-card"><div class="obj-h"><span class="obj-num">${o.id}</span><b>${esc(o.titre)}</b></div>
      <div class="obj-tags"><span class="tag">${esc(o.domaine)}</span><span class="tag">${esc(natureTxt(o.nature))}</span></div>
      <div class="obj-etat ${et.cls}">${et.txt}</div>${mesure}${r.extra ? `<p class="small">${r.extra}</p>` : ''}
      <p class="muted small">Missions ${r.missions.join(', ')} · ${esc(o.routine)}</p></div>`;
  }

  // Synthèse des états, en tête des objectifs (et lecture du bilan propre au pack, s'il y en a une).
  function bilanObjectifs(imp) {
    const n = { vert: 0, jaune: 0, rouge: 0, gris: 0 };
    imp.forEach(r => { n[etatObjectif(r).cls]++; });
    if (n.gris === imp.length) return '';
    return `<p class="obj-bilan"><b>Bilan :</b> 🟢 ${n.vert} réussi${n.vert > 1 ? 's' : ''} · 🟡 ${n.jaune} encore fragile${n.jaune > 1 ? 's' : ''} · 🔴 ${n.rouge} à retravailler · ⚪ ${n.gris} pas encore mesuré${n.gris > 1 ? 's' : ''}, sur ${imp.length} objectifs.</p>${TH.objBilan ? `<p class="small">${TH.objBilan}</p>` : ''}`;
  }

  // Porte de la zone parent : une multiplication que l'enfant de 3e année ne sait pas encore faire.
  let parentOuvert = false;
  // ensuite : l'écran demandé derrière la porte (relecture d'une mission après un rechargement).
  const ecranParent = r => { const [, quoi, id, essai] = r.split('/'); return quoi === 'mission' ? showTravail(+id, essai === undefined ? null : essai === 'encours' ? essai : +essai) : showParent(); };
  function showPorteParent(ensuite) {
    ensuite = ensuite || 'parent'; route(ensuite);
    const [a0, a1, b0, b1] = TH.porte, a = a0 + Math.floor(Math.random() * (a1 - a0 + 1)), b = b0 + Math.floor(Math.random() * (b1 - b0 + 1));
    const el = screen(`<h1>⚙️ Zone parent</h1>
      <div class="card porte"><p>Cette zone est réservée aux adultes : on y trouve les réponses, le suivi et les réglages.</p>
        <p class="porte-q">Pour entrer : <b>${a} × ${b}</b> = <input class="in-num" inputmode="numeric" autocomplete="off" data-porte="1" aria-label="résultat"></p>
        <div class="actions"><button class="btn ghost" data-map="1">🗺️ Carte</button><button class="btn primary" data-entrer="1">Entrer</button></div></div>`, 'porte-screen');
    const inp = el.querySelector('[data-porte]');
    const go = () => {
      if (parseNum(inp.value) === a * b) { parentOuvert = true; ecranParent(ensuite); return; }
      toast('Ce n\'est pas le bon résultat.', 'warn'); showPorteParent(ensuite);
    };
    el.querySelector('[data-entrer]').onclick = go;
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    el.querySelector('[data-map]').onclick = () => showMap();
    if (!DEMO) setTimeout(() => inp.focus(), 50);
  }

  // Relecture du travail d'une mission : chaque exercice, la réponse du premier essai, la
  // réponse après la chasse et la bonne réponse. quel : numéro d'essai, ou 'encours'.
  function showTravail(mid, quel) {
    const m = MISSIONS.find(x => x.id === mid); if (!m) return showParent();
    route(`parent/mission/${mid}${quel == null ? '' : '/' + quel}`);
    const essais = essaisDe(m), ec = enCours() && enCours().id === mid ? enCours() : null;
    if (quel == null) quel = essais.length ? essais.length - 1 : 'encours';
    if (quel === 'encours' && !ec) quel = essais.length - 1;
    let a1, a2, flu, valides = null, entete;
    if (quel === 'encours') {
      a2 = ec.answers || []; a1 = ec.firstAnswers || a2; flu = S.fluence[mid];
      if (!ec.first) valides = ec.valides || {};
      entete = `<p>⏸ <b>Mission en cours</b> : ${etapeEnCours(ec)}. Réponses provisoires : la mission n'est pas terminée.</p>`;
    } else {
      const e = essais[quel]; if (!e) return showParent();
      a1 = e.a1; a2 = e.a2; flu = e.flu;
      const g = gradeEssai(m, a2).filter(Boolean).flat();
      entete = `<p>✅ Terminée le <b>${dateCourte(e.d)}</b> · ⭐ ${e.etoiles} · ⏱ ${duree(e.ms)} · erreurs restantes après la chasse : <b>${g.filter(x => !x.ok).length}</b></p><p>Premier coup, par compétence : ${CPT.pastilles(CPT.resultats(m.exercices, gradeEssai(m, a1), gradeEssai(m, a2)))}</p>`;
    }
    const onglets = essais.map((e, i) => ({ k: i, lab: `${i === 0 ? '1re fois' : 'Rejouée'} · ${dateCourte(e.d)}` })).concat(ec ? [{ k: 'encours', lab: '⏸ En cours' }] : []);
    const g1 = gradeEssai(m, a1), g2 = gradeEssai(m, a2);
    const cards = m.exercices.map((ex, k) => {
      const dir = ex.rtl ? 'rtl' : 'ltr';
      const objs = ex.obj.map(id => OBJ.find(o => o.id === id)).filter(Boolean).map(o => `<span class="tag obj">🎯 ${o.id}. ${esc(o.titre)}</span>`).join('');
      let inner, bilan = '';
      if (valides && !valides[k]) inner = '<p class="muted">Pas encore fait.</p>';
      else if (GRADED(ex.type)) {
        const e1 = g1[k].filter(r => !r.ok).length, e2 = g2[k].filter(r => !r.ok).length;
        // Mission pas encore corrigée : les erreurs sont celles « pour l'instant ».
        const provisoire = quel === 'encours' && !ec.first;
        bilan = provisoire ? (e2 ? `<span class="badge err">${plural(e2, 'erreur')} pour l'instant</span>` : '<span class="badge ok">✔ tout juste pour l\'instant</span>')
          : !e1 ? '<span class="badge ok">✔ tout juste du premier coup</span>'
          : `<span class="badge ${e2 ? 'err' : 'ok'}">${plural(e1, 'erreur')} au premier essai · ${e2 ? `${e2} restante${e2 > 1 ? 's' : ''}` : 'toutes réparées'}</span>`;
        inner = resRows(g1[k], g2[k], true);
      } else if (ex.type === 'reading') {
        inner = `<p>${flu ? `Score : <b>${flu} mots</b> en 1 minute.` : 'Score non saisi.'}</p>`;
      } else {
        const a = a2[k] || {}, checks = Array.isArray(a.checks) ? a.checks : [];
        inner = `<p>${a.done ? '✅ Fait sur le cahier.' : '⏳ Pas indiqué comme fait.'}</p>` + (checks.some(Boolean)
          ? `<div class="checks" ${sens(dir)}>${ex.checklist.map((c, j) => `<span class="${checks[j] ? 'ok' : 'ko'}">${checks[j] ? '✔' : '✘'} ${esc(c)}</span>`).join('')}</div>`
          : '<p class="muted small">Vérification du parent pas encore cochée.</p>');
      }
      const notes = [ex.note].concat(GRADED(ex.type) && ex.items ? ex.items.map(it => it.note) : []).filter(Boolean);
      return `<article class="card corr k-${ex.kind}">${CPT.etiquette(ex)}<header class="ex-head" ${sens(dir)}><span class="kicon">${ex.type === 'paper' ? '📝' : KIND[ex.kind]}</span><h2>${rich(ex.titre)}</h2></header>
        <div class="bilan-ex" dir="ltr">${bilan}<span class="obj-tags">${objs}</span></div>${inner}
        ${notes.length ? `<details class="parent"><summary>👨 Pièges fréquents</summary>${notes.map(n => `<p>${esc(n)}</p>`).join('')}</details>` : ''}</article>`;
    }).join('');
    const el = screen(`<div class="mission-banner small"><span class="mb-lieu">${m.lieu}</span><div><div class="mb-num">Mission ${m.id} · ${TH.travailDe}</div><h1>${esc(m.titre)}</h1></div></div>
      <div class="card travail-entete">${entete}
        ${onglets.length > 1 ? `<div class="onglets">${onglets.map(o => `<button type="button" class="btn small${o.k === quel ? ' primary' : ' ghost'}" data-essai="${o.k}">${o.lab}</button>`).join('')}</div>` : ''}
        <p class="muted small">✔ juste · ✘ faux, avec la bonne réponse · « 1er essai » : sa réponse avant la chasse aux erreurs.</p></div>
      ${cards}<div class="actions"><button class="btn primary" data-retour="1">← Tableau de bord</button></div>`, 'travail-screen');
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-essai]'); if (!b) return;
      showTravail(mid, b.dataset.essai === 'encours' ? 'encours' : +b.dataset.essai);
    });
    el.querySelector('[data-retour]').onclick = () => showParent();
  }

  // Missions, pour l'évaluation par compétence : chaque passage gardé compte, à sa date.
  // Réponses de calcul à reprendre au premier essai, missions et entraînement, sur 30 jours.
  function erreursRecentes() {
    const lim = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
    const M = MISSIONS.flatMap(m => essaisDe(m).flatMap(e => gradeEssai(m, e.a1).flatMap(g => (g || []).filter(r => r.calcul).map(r => ({ d: e.d, id: r.err ? r.err.id : '', q: r.err ? r.q : '', given: r.given, exp: r.exp })))));
    return M.concat(ENTR ? ENTR.erreurs() : []).filter(x => x.d >= lim);
  }
  const seriesMissions = () => MISSIONS.flatMap(m => essaisDe(m).flatMap(e => CPT.resultats(m.exercices, gradeEssai(m, e.a1), gradeEssai(m, e.a2)).map(x => Object.assign(x, { d: e.d }))));
  const lectureEval = imp => { const r = imp.find(x => x.o.id === TH.objLecture); return r && r.pts.length ? etatObjectif(r) : null; };

  function showParent() {
    if (!leaveRunOk()) return;
    if (!parentOuvert && !params.has('demo')) return showPorteParent();
    route('parent');
    const r = travailResume(), ec = enCours(), imp = impactObjectifs();
    const tuile = (ico, val, lab) => `<div class="tuile"><span class="t-ico">${ico}</span><b>${val}</b><small>${lab}</small></div>`;
    const sansDetail = MISSIONS.filter(m => mState(m.id).done && !essaisDe(m).length).map(m => m.id);
    const voir = m => (essaisDe(m).length || (ec && ec.id === m.id) ? `<button type="button" class="btn tiny" data-voir="${m.id}">👁 Voir</button>`
      : (mState(m.id).done ? '<span class="muted small">non gardées</span>' : '-'));
    const el = screen(`<h1>⚙️ Zone parent</h1>
      <div class="card"><h3>📊 Vue d'ensemble</h3><div class="tuiles">
        ${tuile('🏁', `${r.finies} / 10`, 'missions terminées')}${tuile('✏️', r.exos, 'exercices faits')}${tuile('📅', r.jours, 'jours de travail')}
        ${tuile('⏱', duree(r.ms), 'de travail')}${tuile('⭐', totalStars(), 'étoiles · ' + grade().nom)}${tuile('📖', bestFluence() ? bestFluence() + ' mots' : '-', 'meilleure lecture en 1 min')}</div>
        ${ec ? `<p class="reprise-note">⏸ Mission ${ec.id} en cours : ${etapeEnCours(ec)}.</p>` : ''}</div>
      ${CPT.evaluation(seriesMissions().concat(ENTR ? ENTR.series() : []), lectureEval(imp))}
      ${ERR ? ERR.carte(erreursRecentes()) : ''}
      ${ENTR ? ENTR.parent() : ''}
      <div class="card"><h3>${TH.objTitre}</h3>
        <p>${TH.objIntro} Pour chacun : les réponses justes du premier coup, puis après la chasse aux erreurs, et l'évolution mission par mission.</p>
        ${sansDetail.length ? `<p class="muted small">Mission${sansDetail.length > 1 ? 's' : ''} ${sansDetail.join(', ')} : terminée${sansDetail.length > 1 ? 's' : ''} avant cette version du jeu, réponses non gardées. Elle${sansDetail.length > 1 ? 's' : ''} ne compte${sansDetail.length > 1 ? 'nt' : ''} pas dans les pourcentages ; étoiles, premier coup et lecture restent dans le tableau des missions.</p>` : ''}
        ${bilanObjectifs(imp)}
        ${['haute', 'moyenne', 'basse'].map(p => `<h4 class="obj-prio ${p}">${PRIO[p]}</h4><div class="obj-grid">${imp.filter(x => x.o.priorite === p).map(carteObjectif).join('')}</div>`).join('')}
        <p class="muted small">L'état se calcule sur les deux dernières missions qui travaillent l'objectif. 🟢 réussi : au moins 85 % juste du premier coup, sans mission sous 60 % · 🟡 encore fragile : au moins 60 % · 🔴 à retravailler : moins de 60 %. Les tâches sur papier comptent quand vous avez coché leur vérification.</p></div>
      <div class="card"><h3>📂 Le travail de chaque mission</h3>
        <div class="tscroll"><table class="ptable"><tr><th>Mission</th><th>Réponses</th><th>Étoiles</th><th>Premier coup, par compétence</th><th>Lecture</th><th>Consignes lues</th><th>Questions comprises</th></tr>
        ${MISSIONS.map(m => { const s = mState(m.id), l = s.lecture; return `<tr><td>${m.id}. ${esc(m.titre)}</td><td>${voir(m)}</td><td>${s.done ? '★'.repeat(s.stars) + (s.bonus ? ` +${s.bonus}` : '') : (ec && ec.id === m.id ? '⏸ en cours' : '-')}</td><td>${s.done ? (e => (e ? CPT.pastilles(CPT.resultats(m.exercices, gradeEssai(m, e.a1), gradeEssai(m, e.a2))) : `${s.pct} % <span class="muted small">(réponses non gardées)</span>`))(essaisDe(m)[0]) : '-'}</td><td>${S.fluence[m.id] || '-'}</td><td>${l && l.total ? `${l.lues}/${l.total}${l.forcees ? ` <span class="muted small">(${l.forcees} passée${l.forcees > 1 ? 's' : ''})</span>` : ''}${l.sansMicro ? ` <span class="muted small">(${l.sansMicro} sans micro)</span>` : ''}` : '-'}</td><td>${l && l.questions ? `${l.comprises}/${l.questions}` : '-'}</td></tr>`; }).join('')}</table></div>
        <p class="muted small">« 👁 Voir » : chaque exercice avec sa réponse, celle du premier essai et la bonne réponse. «&nbsp;Consignes lues&nbsp;» : lues assez longtemps au micro. «&nbsp;Passée&nbsp;» : deux essais trop courts, l'exercice s'est ouvert quand même. «&nbsp;Questions comprises&nbsp;» : bonne réponse à «&nbsp;Qu'est-ce qu'on te demande&nbsp;?&nbsp;» en deux essais au plus.</p></div>
      <div class="card"><h3>🗓️ Travail réalisé</h3>
        <div class="tscroll">${travailTable(60)}</div>
        <p class="muted small">Tout est enregistré sur cet appareil au fil de l'eau : une mission interrompue (appli fermée, retour à la carte) reprend là où elle s'était arrêtée. Le temps compte les minutes passées dans les missions (une pause de plus de 5 minutes n'est pas comptée).</p></div>
      <div class="card"><h3>Réglages</h3>
        <label class="chk"><input type="checkbox" data-set="son"${S.settings.son ? ' checked' : ''}> Sons du jeu : applaudissements, nouvelle mission ouverte, fin du chronomètre</label>
        <label class="chk"><input type="checkbox" data-set="unParJour"${S.settings.unParJour ? ' checked' : ''}> Une seule nouvelle mission par jour (limite le temps d'écran)</label>
        <label class="chk"><input type="checkbox" data-set="voix"${S.settings.voix !== false ? ' checked' : ''}> 🎙️ Lire chaque consigne à voix haute avant de jouer (micro)</label>
        <label class="chk"><input type="checkbox" data-set="fetes"${S.settings.fetes !== false ? ' checked' : ''}> 🎆 Fêtes animées : feu d'artifice, applaudissements, petits mots pendant les exercices (sans cela, les messages d'encouragement restent, sans animation)</label></div>
      <div class="card"><h3>Comment ça marche</h3>
        <p>Une mission par jour pendant les vacances, puis deux ou trois par semaine. Compter 15 à 20 minutes. Les rédactions, la dictée et la copie se font sur le cahier papier : l'écran sert aux exercices qui se corrigent seuls.</p>
        <p>À la fin d'une mission, le jeu annonce seulement le nombre d'erreurs par exercice. ${TH.prenom} part à leur recherche (chasse aux erreurs) ; chaque erreur retrouvée ${TH.seul} rapporte une étoile bonus (2 au maximum par mission, pour qu'il ne soit jamais rentable de se tromper exprès). Puis la correction complète s'affiche, avec des notes pour vous.</p>
        <p>Étoiles : 1 pour la mission terminée, 1 si 70 % est juste du premier coup, 1 si tout est réparé à la fin. Grades : ${D.GRADES.slice(1).map(g => `${g.min} ⭐ ${g.nom}`).join(', ')}.</p>
        <p>🎙️ Lecture des consignes : avant chaque exercice, ${TH.prenom} lit la consigne à voix haute. Le micro mesure seulement qu'${TH.il} parle assez longtemps pour la longueur du texte : <b>aucun son n'est enregistré ni conservé</b>, rien ne quitte l'appareil. Après deux essais trop courts, l'exercice s'ouvre quand même et c'est noté dans le tableau des missions. Sans micro, ${TH.il} lit la consigne à un adulte. Pour les problèmes, une mini-question « Qu'est-ce qu'on te demande ? » vérifie qu'${TH.il} a compris ce qu'il faut trouver.</p>
        <p>Lecture chrono : lancez le chrono, comptez les mots lus correctement (le nombre gris en fin de ligne aide) et saisissez le score dans la zone parent de l'exercice.</p></div>
      <div class="card"><button class="btn danger" data-reset="1">Effacer toute la progression</button></div>
      <p class="center muted small" data-version="1">${versionJeu()}</p>
      <div class="actions"><button class="btn primary" data-map="1">🗺️ Carte</button></div>`, 'parent-screen');
    el.addEventListener('change', e => { const k = e.target.dataset.set; if (k) { S.settings[k] = e.target.checked; save(); updateHeader(); } });
    if (ENTR) ENTR.brancherParent(el);
    el.addEventListener('click', e => { const b = e.target.closest('[data-voir]'); if (b) showTravail(+b.dataset.voir); });
    el.querySelector('[data-reset]').onclick = () => {
      if (window.confirm('Effacer toutes les étoiles, missions, scores de lecture et tout le travail enregistré ?')) { S = fresh(); save(); showMap(); toast('Progression effacée.', 'info'); }
    };
    el.querySelector('[data-map]').onclick = () => showMap();
  }
  function showDiplome() {
    route('diplome');
    const allDone = MISSIONS.every(m => mState(m.id).done);
    const el = screen(`<div class="diplome">
        <div class="d-medal">🏅</div><div class="d-big">Diplôme ${/^[aeiouyhéèêàâîôû]/i.test(grade().nom) ? "d'" : 'de '}${grade().nom}</div>
        <p class="d-name">décerné à <b>${esc(TH.prenom)}</b></p>
        <p>${allDone ? TH.diplomeTexte : `Missions accomplies : ${MISSIONS.filter(m => mState(m.id).done).length} sur 10. ${TH.diplomeEncore}`}</p>
        <p class="d-stats">⭐ Étoiles gagnées : <b>${totalStars()}</b> · 📖 Meilleur record de lecture : <b>${bestFluence() || '-'}</b> mots/min</p>
        <div class="d-gadgets">${MISSIONS.filter(m => mState(m.id).done).map(m => m.gadget.emoji).join(' ')}</div>
        <p class="d-sign">${TH.signature} : ..........................................</p></div>
      <div class="actions"><button class="btn ghost" data-print="1">🖨️ Imprimer</button><button class="btn primary" data-map="1">🗺️ Carte</button></div>`, 'diplome-screen');
    if (allDone) ENC.jouer('trophee');
    el.querySelector('[data-print]').onclick = () => window.print();
    el.querySelector('[data-map]').onclick = () => showMap();
  }

  /* ------------------------------------------------------------------ */
  /* En-tête, erreurs, démarrage                                         */
  /* ------------------------------------------------------------------ */
  document.getElementById('hdr').addEventListener('click', e => {
    const b = e.target.closest('[data-nav]'); if (!b) return;
    const to = b.dataset.nav;
    if (to === 'son') { S.settings.son = !S.settings.son; save(); updateHeader(); return; }
    if (to === 'map') { if (leaveRunOk()) showMap(); }
    if (to === 'carnet') showCarnet();
    if (to === 'parent') showParent();
  });
  window.addEventListener('error', e => {
    console.error(e.error || e.message);
    toast('Oups, un petit souci technique. Si quelque chose ne répond plus, recharge la page : ta progression est gardée.', 'warn');
  });

  /* Réponses fausses pour les démos (premier item de chaque exercice). */
  function demoAnswers(ex) {
    const a = deepCopy(T[ex.type].correct(ex));
    if (!GRADED(ex.type)) return a;
    switch (ex.type) {
      case 'number': a[0] = String(ex.items[0].a + 100); break;
      case 'choice': a[0] = ex.items[0].opts.find(o => o !== ex.items[0].a); break;
      case 'text': a[0] = 'xx'; break;
      case 'vertical': a[0].r = String(compute(ex.items[0]) + 10); break;
      case 'select': a[0] = !a[0]; break;
      case 'classify': a[0] = (a[0] + 1) % ex.cats.length; break;
      case 'order': a.reverse(); break;
      case 'repair': a[0] = tokenize(ex.items[0].s); break;
    }
    return a;
  }
  // Missions terminées pour les démos, avec des réponses gardées (sauf les &ancien=n premières,
  // comme une sauvegarde faite avant le tableau de bord).
  function seedDone(n) {
    const ancien = +params.get('ancien') || 0;
    for (let k = 0; k < n; k++) {
      const m = MISSIONS[k], d = `2026-12-${String(8 + k).padStart(2, '0')}`;
      S.missions[m.id] = { done: true, stars: k % 3 === 2 ? 2 : 3, bonus: k % 2, date: d, pct: 80 + k, lecture: { total: 6, lues: 6 - (k % 2), forcees: k % 2, sansMicro: 0, questions: 1 + (k % 2), comprises: 1 } };
      S.fluence[m.id] = 62 + k * 3;
      S.journal.push({ d, m: m.id, exos: m.exercices.length, ms: (14 + k) * 60000, fini: true, etoiles: (k % 3 === 2 ? 2 : 3) + k % 2 });
      if (k < ancien) continue;
      const juste = ex => deepCopy(T[ex.type].correct(ex));
      S.travail[m.id] = [{ d, nEx: m.exercices.length, flu: S.fluence[m.id], ms: (14 + k) * 60000, etoiles: 3, pct: 80 + k,
        a1: m.exercices.map((ex, j) => ((j + k) % 3 === 0 ? demoAnswers(ex) : juste(ex))),
        a2: m.exercices.map((ex, j) => ((j + k) % 6 === 0 ? demoAnswers(ex) : juste(ex))) }];
    }
  }
  const toutLu = m => Object.fromEntries(m.exercices.map((ex, k) => [k, { s: 'ok', ok: true, essais: 1 }]));
  function demo(what) {
    const mi = Math.max(0, Math.min(9, (+params.get('m') || 1) - 1));
    seedDone(+params.get('done') || (['brief', 'ex', 'report', 'hunt', 'correction', 'reward'].includes(what) ? mi : what === 'travail' ? mi + 1 : 0));
    // ?encours : une mission commencée (exercice 4), pour voir la reprise sur la carte et le journal.
    if (params.has('encours')) {
      const i = Math.min(9, +params.get('done') || 0), m = MISSIONS[i];
      S.encours = { idx: i, id: m.id, nEx: m.exercices.length, ex: 3, phase: 'play', ecran: 'ex', answers: m.exercices.slice(0, 3).map(demoAnswers), lu: { 0: { s: 'ok' }, 1: { s: 'ok' }, 2: { s: 'ok' } }, comp: {}, hunt: [], hp: 0, valides: { 0: 1, 1: 1, 2: 1 }, elapsed: 7 * 60000 };
      S.journal.push({ d: '2026-12-21', m: m.id, exos: 3, ms: 7 * 60000, fini: false });
    }
    const fakeRun = () => {
      run = { idx: mi, m: MISSIONS[mi], ex: 0, answers: MISSIONS[mi].exercices.map(ex => (params.has('juste') ? deepCopy(T[ex.type].correct(ex)) : demoAnswers(ex))), phase: 'play', t0: Date.now() - 9 * 60000, warned: true, hunt: [], hp: 0 };
      run.first = gradeAll(run.answers); run.firstAnswers = deepCopy(run.answers);
      const exs = MISSIONS[mi].exercices.map((ex, k) => [k, ex]);
      run.lu = Object.fromEntries(exs.filter(([, ex]) => lectureActive(ex)).map(([k]) => [k, { s: k === 1 ? 'force' : 'ok' }]));
      run.comp = Object.fromEntries(exs.filter(([, ex]) => ex.question).map(([k]) => [k, { ok: true }]));
    };
    switch (what) {
      case 'brief': return showBriefing(mi);
      case 'ex': run = { idx: mi, m: MISSIONS[mi], ex: +params.get('e') || 0, answers: [], phase: 'play', t0: Date.now(), warned: true, hunt: [], hp: 0, lu: toutLu(MISSIONS[mi]), comp: toutLu(MISSIONS[mi]) }; showExercise(); if (params.has('mot')) ENC.exerciceFait(run.ex, run.m.exercices.length, true); return;
      case 'lecture': case 'question': {
        const e = +params.get('e') || 0;
        run = { idx: mi, m: MISSIONS[mi], ex: e, answers: [], phase: 'play', t0: Date.now(), warned: true, hunt: [], hp: 0, lu: {}, comp: {} };
        if (what === 'lecture') return showLecture(e, params.get('etat') || 'attente');
        if (!MISSIONS[mi].exercices[e].question) return showExercise();
        return showQuestion(e, params.get('etat'));
      }
      case 'report': fakeRun(); return showReport(true);
      case 'hunt': fakeRun(); run.phase = 'hunt'; run.hunt = run.first.map((r, k) => (r && r.some(x => !x.ok) ? k : -1)).filter(k => k >= 0); run.hp = +params.get('e') || 0; return showExercise();
      case 'correction': fakeRun(); run.answers = MISSIONS[mi].exercices.map((ex, k) => (k % 2 ? T[ex.type].correct(ex) : run.answers[k])); run.final = gradeAll(run.answers); return showCorrection();
      case 'reward': fakeRun(); run.final = params.has('rate') ? run.first : gradeAll(MISSIONS[mi].exercices.map(ex => T[ex.type].correct(ex))); if (params.has('rate')) run.first.forEach(r => r && r.forEach((x, j) => { if (j % 3 < 2) x.ok = false; })); return showReward();
      case 'entr': return ENTR ? ENTR.demo(params) : showMap();
      case 'carnet': return showCarnet();
      case 'parent': return showParent();
      case 'porte': return showPorteParent();
      case 'travail': return showTravail(mi + 1);
      case 'diplome': seedDone(10); return showDiplome();
      default: return showMap({ justDone: params.has('anim') ? Math.max(0, (+params.get('done') || 1) - 1) : null });
    }
  }

  /* Autotest : cohérence des données, correcteurs et rendu de chaque exercice. */
  function autotest() {
    const out = []; let fail = 0, nChecks = 0;
    const check = (c, msg) => { nChecks++; if (!c) { fail++; out.push('ECHEC  ' + msg); } };
    const sandbox = document.createElement('div'); sandbox.style.display = 'none'; document.body.appendChild(sandbox);
    let nEx = 0, nItems = 0;
    MISSIONS.forEach(m => m.exercices.forEach((ex, k) => {
      const where = `M${m.id} ex${k + 1} (${ex.type})`;
      nEx++;
      if (!T[ex.type]) { check(false, where + ' : type inconnu'); return; }
      if (ex.type === 'vertical') ex.items.forEach(it => check(compute(it) === it.r, `${where} : ${it.a} ${it.op} ${it.b} = ${compute(it)}, le corrigé dit ${it.r}`));
      if (ex.type === 'choice') ex.items.forEach(it => check(it.opts.includes(it.a), `${where} : réponse hors des choix (${it.q})`));
      if (ex.type === 'select') ex.a.forEach(w => check(ex.words.includes(w), `${where} : mot absent ${w}`));
      if (ex.type === 'classify') ex.items.forEach(it => check(it.c >= 0 && it.c < ex.cats.length, `${where} : colonne invalide ${it.w}`));
      if (ex.type === 'order') check(ex.a.length === ex.items.length && ex.a.every(x => ex.items.includes(x)), `${where} : ordre invalide`);
      if (ex.type === 'repair') ex.items.forEach(it => {
        check(tokenize(it.s).length === tokenize(it.a).length, `${where} : nombre de mots différent « ${it.s} »`);
        check(normText(it.s) !== normText(it.a), `${where} : phrase sans erreur « ${it.s} »`);
      });
      if (ex.type === 'reading') check(!!D.TEXTES[ex.texte], `${where} : texte ${ex.texte} absent`);
      if (ex.type === 'paper') check(Array.isArray(ex.checklist) && !!ex.solution, `${where} : checklist ou corrigé manquant`);
      // Rendu avec les bonnes réponses pré-remplies, puis collecte : tout doit être juste.
      const body = document.createElement('div'); sandbox.appendChild(body);
      try {
        const collect = T[ex.type].render(ex, T[ex.type].correct(ex), body, { mission: m });
        const got = collect();
        if (GRADED(ex.type)) {
          const res = T[ex.type].grade(ex, got);
          nItems += res.length;
          check(res.length > 0 && res.every(r => r.ok), `${where} : réponses justes refusées ${JSON.stringify(res.filter(r => !r.ok).map(r => r.q))}`);
          const bad = T[ex.type].grade(ex, demoAnswers(ex));
          check(!bad[0].ok || ex.type === 'order', `${where} : réponse fausse acceptée`);
          check(T[ex.type].empty(ex, got) === null, `${where} : réponses complètes jugées incomplètes`);
        }
        // Rendu vide : pas d'exception, et l'exercice est jugé incomplet.
        const body2 = document.createElement('div'); sandbox.appendChild(body2);
        const empty = T[ex.type].render(ex, undefined, body2, { mission: m })();
        if (GRADED(ex.type) && ex.type !== 'repair') check(T[ex.type].empty(ex, empty) !== null, `${where} : exercice vide jugé complet`);
      } catch (e) { check(false, `${where} : exception ${e.message}`); }
    }));
    // Comptage cumulé des mots des textes de lecture (mots séparés par espaces et apostrophes).
    Object.entries(D.TEXTES).forEach(([key, txt]) => {
      let c = 0;
      txt.lignes.forEach(([l, n]) => {
        c += l.split(/[\s']+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
        if (c !== n) out.push(`INFO   texte ${key}, ligne « ${l.slice(0, 30)}… » : ${c} mots comptés, ${n} affichés`);
        c = n;
      });
    });
    check(MISSIONS.length === 10, 'il faut 10 missions');
    // Leçons animées : chaque renvoi existe, la leçon s'ouvre puis se ferme, et le suivi s'ajoute.
    MISSIONS.forEach(m => m.exercices.forEach((ex, k) => { if (ex.lecon) check(!!LECONS[ex.lecon], `M${m.id} ex${k + 1} : leçon ${ex.lecon} absente`); }));
    Object.keys(LECONS).forEach(id => {
      check(OBJ.some(o => o.id === LECONS[id].obj), `leçon ${id} : objectif inconnu`);
      const f = ouvrirLecon(id);
      check(!!document.querySelector('.lecon-o iframe'), `leçon ${id} : ne s'ouvre pas`);
      f.fermer(); check(!document.querySelector('.lecon-o'), `leçon ${id} : ne se ferme pas`);
      const avant = S.lecons; S.lecons = {}; leconFinie(id, 3, 5); leconFinie(id, 5, 5);
      check(S.lecons[id].n === 2 && impactObjectifs().some(r => r.extra.includes('3 sur 5, puis 5 sur 5')), `leçon ${id} : suivi absent du bilan`);
      S.lecons = avant;
    });
    // Interactions fines : saisie chiffre par chiffre et preuve, réparation d'un mot.
    try {
      // Première soustraction posée du jeu : réponse et preuve saisies chiffre par chiffre.
      const mV = MISSIONS.find(m => m.exercices.some(ex => ex.type === 'vertical' && ex.items[0].op === '-'));
      const exV = mV.exercices.find(ex => ex.type === 'vertical' && ex.items[0].op === '-'), itV = exV.items[0], nV = nCols(itV);
      const chiffres = v => String(v).padStart(nV, '0');
      const bV = document.createElement('div'); sandbox.appendChild(bV);
      const colV = T.vertical.render(exV, undefined, bV, { mission: mV });
      const typeRow = (row, digits) => digits.split('').forEach((d, c) => {
        const box = bV.querySelector(`.vd[data-i="0"][data-row="${row}"][data-c="${c}"]`); box.value = d;
        box.dispatchEvent(new Event('input', { bubbles: true }));
      });
      typeRow('r', chiffres(compute(itV))); typeRow('p', chiffres(itV.a));
      bV.querySelector('.btn-proof[data-i="0"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
      const v0 = colV()[0];
      check(parseNum(v0.r) === compute(itV) && v0.proofOk === true, `Saisie posée : ${JSON.stringify(v0)}`);
      typeRow('p', chiffres(itV.a + 10));
      bV.querySelector('.btn-proof[data-i="0"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
      check(colV()[0].proofOk === false && bV.querySelector('.pmsg.warn'), 'Preuve fausse non signalée');
      // Première phrase à réparer du jeu : chaque mot faux est touché puis réécrit.
      const mR = MISSIONS.find(m => m.exercices.some(ex => ex.type === 'repair'));
      const exR = mR.exercices.find(ex => ex.type === 'repair'), bR = document.createElement('div'); sandbox.appendChild(bR);
      const colR = T.repair.render(exR, undefined, bR, { mission: mR });
      const tS = tokenize(exR.items[0].s), tA = tokenize(exR.items[0].a);
      tS.forEach((t, j) => {
        if (t === tA[j]) return;
        bR.querySelector(`.tok[data-i="0"][data-j="${j}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true }));
        const inp = bR.querySelector('.tok-in'); inp.value = tA[j];
        inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      });
      const r0 = T.repair.grade(exR, colR())[0];
      check(r0.ok, `Réparation d'un mot : « ${r0.given} »`);
    } catch (e) { check(false, 'Interactions fines : ' + e.message); }
    sandbox.remove();
    // Mini-questions des problèmes et textes à lire avant chaque exercice.
    let nQ = 0;
    MISSIONS.forEach(m => m.exercices.forEach((ex, k) => {
      const where = `M${m.id} ex${k + 1}`;
      if (ex.question) {
        nQ++;
        check(ex.question.opts.length === 3 && ex.question.opts.includes(ex.question.a) && new Set(ex.question.opts).size === 3, `${where} : mini-question mal formée`);
      }
      if (lectureActive(ex)) check(countWords(lectureParts(ex)) >= 3, `${where} : texte à lire trop court (${countWords(lectureParts(ex))} mots)`);
    }));
    check(nQ === 10, `10 mini-questions attendues, ${nQ} trouvées`);
    // Porte de lecture : micro simulé (durée de voix choisie par le test).
    const click = sel => { const b = app.querySelector(sel); if (!b) throw new Error('bouton absent : ' + sel); b.dispatchEvent(new MouseEvent('click', { bubbles: true })); };
    let fakeVoix = 0;
    const fakeMic = { ok: () => true, start: lvl => { lvl(0.5, true); return { stop: () => fakeVoix }; } };
    micImpl = fakeMic;
    const lire = ms => { fakeVoix = ms; click('[data-lire]'); click('[data-lire]'); };
    try {
      S = fresh();
      run = { idx: 0, m: MISSIONS[0], ex: 1, answers: [], phase: 'play', t0: Date.now(), warned: true, hunt: [], hp: 0, lu: {}, comp: {} };
      showExercise();
      check(!!app.querySelector('.lire-screen'), 'Lecture : la consigne n\'est pas demandée avant l\'exercice');
      check(!app.querySelector('.ex-body'), 'Lecture : l\'exercice est visible avant la lecture');
      lire(500);
      check(!!app.querySelector('.lire-zone.echec'), 'Lecture : un premier essai trop court devrait être refusé');
      lire(500);
      check(!!app.querySelector('.lire-zone.force'), 'Lecture : après deux essais, le jeu devrait laisser jouer');
      click('[data-lire]');
      check(run.lu[1] && run.lu[1].s === 'force' && run.lu[1].essais === 2, `Lecture : statut forcé mal noté ${JSON.stringify(run.lu[1])}`);
      check(!!app.querySelector('.question-screen'), 'Mini-question absente après la lecture d\'un problème');
      const q = MISSIONS[0].exercices[1].question;
      const faux = [...app.querySelectorAll('[data-o]')].filter(b => q.opts[+b.dataset.o] !== q.a);
      faux[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
      check(!!app.querySelector('.question-screen') && !run.comp[1], 'Mini-question : une mauvaise réponse ne doit pas faire passer');
      faux[1].dispatchEvent(new MouseEvent('click', { bubbles: true }));
      check(!!app.querySelector('.opt.good') && run.comp[1] && run.comp[1].ok === false, 'Mini-question : la bonne réponse n\'est pas montrée après deux erreurs');
      click('[data-q-next]');
      check(!!app.querySelector('.ex-screen .ex-body'), 'Mini-question : l\'exercice ne s\'ouvre pas après l\'aide');
      // Lecture réussie du premier coup, puis retour en arrière sans relire.
      run.ex = 0; showExercise();
      lire(60000);
      check(run.lu[0] && run.lu[0].s === 'ok' && !!app.querySelector('.ex-screen'), 'Lecture réussie : l\'exercice ne s\'ouvre pas');
      run.ex = 1; showExercise();
      check(!!app.querySelector('.ex-screen'), 'Lecture : un exercice déjà lu ne doit pas être redemandé');
      // Lecture réussie au deuxième essai : statut « ok ».
      run.ex = 3; showExercise(); lire(0); lire(60000);
      check(run.lu[3] && run.lu[3].s === 'ok' && run.lu[3].essais === 2, `Lecture au 2e essai mal notée ${JSON.stringify(run.lu[3])}`);
      // Durée exigée : proportionnelle au nombre de mots, bornée.
      check(voixRequise(2) === VOIX_MIN && voixRequise(1000) === VOIX_MAX && voixRequise(20) === 6, 'Durée de voix exigée incorrecte');
      // Micro indisponible : lecture à un adulte.
      micImpl = { ok: () => false };
      run.ex = 4; showExercise();
      click('[data-lire]');
      check(!!app.querySelector('.lire-zone.sansmicro'), 'Sans micro : pas de repli « lis à un adulte »');
      click('[data-lire]');
      check(run.lu[4] && run.lu[4].s === 'sansmicro' && !!app.querySelector('.ex-screen'), 'Sans micro : l\'exercice ne s\'ouvre pas');
      // Micro refusé (permission) : même repli, sans erreur affichée.
      micImpl = { ok: () => true, start: () => { throw new Error('NotAllowedError'); } };
      run.ex = 5; showExercise(); click('[data-lire]');
      check(!!app.querySelector('.lire-zone.sansmicro'), 'Micro refusé : pas de repli');
      // Lecture désactivée par le parent : pas de porte (la mini-question reste).
      S.settings.voix = false; run.lu = {}; run.comp = {}; run.ex = 1; showExercise();
      check(!!app.querySelector('.question-screen'), 'Lecture désactivée : la mini-question devrait rester');
      S.settings.voix = true;
    } catch (e) { check(false, 'Porte de lecture : ' + e.message); }
    micImpl = fakeMic;
    // Passe la lecture (bien lue) et la mini-question (bonne réponse) si elles s'affichent.
    const passerPorte = () => {
      if (app.querySelector('.lire-screen')) lire(60000);
      if (app.querySelector('.question-screen')) {
        const ex = run.m.exercices[run.ex];
        [...app.querySelectorAll('[data-o]')].find(b => ex.question.opts[+b.dataset.o] === ex.question.a).dispatchEvent(new MouseEvent('click', { bubbles: true }));
      }
    };
    // Sauvegarde : une mission interrompue reprend là où elle s'était arrêtée, même après
    // un redémarrage (l'état repasse par JSON, comme dans localStorage, et le run est perdu).
    const redemarrer = () => { run = null; S = JSON.parse(JSON.stringify(S)); showMap(); };
    try {
      S = fresh();
      const m1 = MISSIONS[0];
      showMap(); click('.node[data-m="0"]'); click('[data-start]');
      run.answers = m1.exercices.map(demoAnswers); showExercise();
      for (let k = 0; k < 3; k++) { passerPorte(); click('[data-ok]'); }
      check(S.encours && S.encours.id === 1 && S.encours.ex === 3, `Sauvegarde : mission en cours non enregistrée ${JSON.stringify(S.encours && S.encours.ex)}`);
      const j1 = (S.journal || []).find(l => l.m === 1);
      check(j1 && j1.exos === 3 && !j1.fini, `Journal : ${JSON.stringify(j1)}`);
      const avant = JSON.stringify(run.answers.slice(0, 3));
      redemarrer();
      check(!!app.querySelector('[data-reprendre]') && app.textContent.includes('exercice 4 sur'), 'Reprise : bouton ou étape absents sur la carte');
      check(!!app.querySelector('.encours-badge'), 'Reprise : badge de la mission en cours absent');
      click('[data-reprendre]');
      check(run.ex === 3 && JSON.stringify(run.answers.slice(0, 3)) === avant, 'Reprise : mauvais exercice ou réponses perdues');
      check([0, 1, 2].every(k => !lectureActive(m1.exercices[k]) || run.lu[k]), 'Reprise : les consignes déjà lues sont redemandées');
      passerPorte();
      check(!!app.querySelector('.ex-screen'), 'Reprise : l\'exercice 4 ne s\'affiche pas');
      // Appli fermée en plein exercice : les réponses affichées sont sauvegardées.
      S.encours.answers[3] = null;
      window.dispatchEvent(new Event('pagehide'));
      check(S.encours.answers[3] != null, 'Sauvegarde en sortant : réponses de l\'exercice affiché perdues');
      // Retour à la carte par l'en-tête : plus de perte, la mission reste reprenable.
      document.querySelector('#hdr [data-nav="map"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
      check(enCours() && enCours().ex === 3 && !!app.querySelector('[data-reprendre]'), 'Retour carte : mission en cours perdue');
      // Recommencer à zéro depuis le briefing, puis reprise normale jusqu'au rapport.
      click('.node[data-m="0"]');
      check(!!app.querySelector('.brief-screen [data-reprendre]'), 'Briefing : bouton Reprendre absent');
      click('[data-reprendre]');
      for (let k = run.ex; k < m1.exercices.length; k++) { passerPorte(); click('[data-ok]'); }
      check(!!app.querySelector('.report-screen') && S.encours.ecran === 'report', 'Sauvegarde : rapport non enregistré');
      redemarrer(); click('[data-reprendre]');
      check(!!app.querySelector('.report-screen'), 'Reprise : le rapport ne revient pas');
      click('[data-skip]');
      check(S.encours.ecran === 'correction', 'Sauvegarde : correction non enregistrée');
      redemarrer(); click('[data-reprendre]');
      check(!!app.querySelector('.corr-screen'), 'Reprise : la correction ne revient pas');
      click('[data-reward]');
      const j2 = S.journal.find(l => l.m === 1);
      check(S.encours === null && j2.fini && j2.exos === m1.exercices.length && S.missions[1].done, `Fin de mission : ${JSON.stringify(j2)}`);
      redemarrer();
      check(!app.querySelector('[data-reprendre]') && !!app.querySelector('.node.open[data-m="1"]'), 'Après la mission : reprise fantôme ou mission 2 fermée');
      parentOuvert = true; showParent();
      check(!!app.querySelector('.ptable.journal') && app.textContent.includes('terminée'), 'Zone parent : travail réalisé absent');
      showCarnet();
      check(app.textContent.includes('Mon travail') && app.textContent.includes('1 jour'), 'Carnet : travail absent');
      // Sauvegarde ancienne ou contenu modifié : pas de reprise cassée.
      S.encours = { idx: 0, id: 99, nEx: 1 }; showMap();
      check(!app.querySelector('[data-reprendre]'), 'Sauvegarde incohérente : reprise proposée à tort');
    } catch (e) { check(false, 'Sauvegarde : ' + e.message); }
    // Parcours complet par l'interface (clics simulés) : une erreur par exercice,
    // réparée pendant la chasse, puis récompense et déblocage sur la carte.
    S = fresh();
    MISSIONS.forEach((m, i) => {
      const where = `Parcours M${m.id}`;
      try {
        showMap(); click(`.node[data-m="${i}"]`); click('[data-start]');
        run.answers = m.exercices.map(demoAnswers); showExercise();
        for (let k = 0; k < m.exercices.length; k++) { passerPorte(); click('[data-ok]'); }
        check(!!app.querySelector('.report-screen'), `${where} : pas de rapport à la fin`);
        check(!!app.querySelector('.fete-pouce') && !app.querySelector('.fete-bravo'), `${where} : avec des erreurs, un pouce est attendu`);
        const nGraded = m.exercices.filter(ex => GRADED(ex.type)).length;
        check(app.querySelectorAll('.badge.err').length === nGraded, `${where} : le rapport devrait signaler ${nGraded} exercices à reprendre`);
        m.exercices.forEach((ex, k) => { run.answers[k] = deepCopy(T[ex.type].correct(ex)); });
        click('[data-hunt]');
        for (let k = 0; k < run.hunt.length; k++) click('[data-ok]');
        check(!!app.querySelector('.corr-screen'), `${where} : pas de correction après la chasse`);
        check(app.querySelectorAll('.res-row.ko').length === 0, `${where} : erreurs restantes après réparation`);
        click('[data-reward]');
        const st = S.missions[m.id] || {};
        check(st.done && st.stars >= 2 && st.bonus > 0, `${where} : récompense inattendue ${JSON.stringify(st)}`);
        const nLire = m.exercices.filter(lectureActive).length, nQm = m.exercices.filter(ex => ex.question).length;
        check(st.lecture && st.lecture.total === nLire && st.lecture.lues === nLire && st.lecture.questions === nQm && st.lecture.comprises === nQm, `${where} : bilan de lecture inattendu ${JSON.stringify(st.lecture)}`);
        check(!!app.querySelector('.reward-screen .fete'), `${where} : pas d'encouragement à la fin`);
        click('[data-map]');
        if (i + 1 < MISSIONS.length) check(!!app.querySelector(`.node.open[data-m="${i + 1}"]`), `${where} : la mission suivante ne s'ouvre pas`);
      } catch (e) { check(false, `${where} : ${e.message}`); }
    });
    check(MISSIONS.every(m => S.missions[m.id] && S.missions[m.id].done), 'Parcours : les 10 missions ne sont pas toutes terminées');
    try { showDiplome(); check(app.innerHTML.includes(TH.diplomeTexte) && app.querySelector('.d-name').textContent.includes(TH.prenom), 'Diplôme final absent'); } catch (e) { check(false, 'Diplôme : ' + e.message); }
    out.push(`INFO   parcours complet : ${totalStars()} étoiles, grade ${grade().nom}`);
    // Tableau de bord du parent : réponses gardées, objectifs, porte, relecture.
    const entrer = juste => {
      const [a, b] = app.querySelector('.porte-q b').textContent.split('×').map(x => parseInt(x, 10));
      app.querySelector('[data-porte]').value = String(a * b + (juste ? 0 : 1)); click('[data-entrer]');
    };
    try {
      check(MISSIONS.every(m => essaisDe(m).length === 1), 'Travail : réponses non gardées pour chaque mission');
      MISSIONS.forEach(m => m.exercices.forEach((ex, k) => check(ex.obj.length && ex.obj.every(id => OBJ.some(o => o.id === id)), `M${m.id} ex${k + 1} : objectif absent ou inconnu`)));
      check(OBJ.length > 0 && OBJ.every(o => MISSIONS.some(m => m.exercices.some(ex => ex.obj.includes(o.id)))), 'Objectifs : un objectif n\'est travaillé par aucun exercice');
      const imp = impactObjectifs();
      // Parcours : une erreur dans chaque exercice au 1er essai, tout réparé pendant la chasse.
      const mal = imp.filter(r => r.o.id !== TH.objLecture && !(r.n > 0 && r.ok2 === r.n && r.ok1 < r.n)).map(r => r.o.id);
      check(!mal.length, `Impact sur les objectifs inattendu : ${mal.join(', ')}`);
      check(imp.find(r => r.o.id === TH.objLecture).pts.length === 10, 'Objectif lecture : scores de lecture absents');
      parentOuvert = false; showParent();
      check(!!app.querySelector('.porte-screen') && !app.querySelector('.obj-card'), 'Porte parent : la zone s\'ouvre sans question');
      entrer(false);
      check(!!app.querySelector('.porte-screen'), 'Porte parent : un mauvais résultat ouvre la zone');
      entrer(true);
      check(app.querySelectorAll('.evaluation .ev').length >= 8 && !/globale? :/.test(app.querySelector('.evaluation').textContent), 'Tableau de bord : évaluation par compétence absente');
      check(app.querySelectorAll('.obj-card').length === OBJ.length && !!app.querySelector('.obj-bilan') && app.querySelectorAll('[data-voir]').length === 10, 'Tableau de bord : objectifs ou boutons Voir absents');
      click('[data-voir="3"]');
      check(!!app.querySelector('.travail-screen') && !!app.querySelector('.travail-screen .r1') && !!app.querySelector('.travail-screen .res-row .badge.ok'), 'Relecture : premier essai ou réparation absents');
      MISSIONS.forEach(m => { showTravail(m.id); check(app.querySelectorAll('.travail-screen article.corr').length === m.exercices.length, `Relecture M${m.id} incomplète`); });
      click('[data-retour]');
      check(!!app.querySelector('.parent-screen'), 'Relecture : pas de retour au tableau de bord');
      showMap(); showParent();
      check(!!app.querySelector('.porte-screen'), 'Porte parent : ne se referme pas après le retour au jeu');
      // Mission rejouée : le 1er essai reste, le nouveau s'ajoute.
      showMap(); click('.node[data-m="0"]'); click('[data-start]');
      run.answers = MISSIONS[0].exercices.map(ex => deepCopy(T[ex.type].correct(ex))); showExercise();
      for (let k = 0; k < MISSIONS[0].exercices.length; k++) { passerPorte(); click('[data-ok]'); }
      click('[data-skip]'); click('[data-reward]');
      const e1 = essaisDe(MISSIONS[0]);
      check(e1.length === 2 && e1[1].pct === 100 && e1[0].pct < 100, 'Mission rejouée : essais mal gardés');
      const o1 = impactObjectifs().find(r => MISSIONS[0].exercices.some(ex => GRADED(ex.type) && ex.obj.includes(r.o.id)));
      check(o1.ok1 < o1.n, 'Mission rejouée : le score des objectifs devrait rester celui de la 1re fois');
    } catch (e) { check(false, 'Tableau de bord : ' + e.message); }
    // Mise à jour du jeu : une sauvegarde d'une version précédente se charge sans rien perdre.
    try {
      const m3 = MISSIONS[2], ans3 = m3.exercices.slice(0, 2).map(demoAnswers);
      const lignes3 = m3.exercices.slice(0, 2).reduce((t, ex, k) => t + (GRADED(ex.type) ? T[ex.type].grade(ex, ans3[k]).length : 0), 0);
      const ancienne = {
        missions: { 1: { done: true, stars: 3, bonus: 1, date: '2026-12-18', pct: 83, lecture: { total: 5, lues: 5, forcees: 0, sansMicro: 0, questions: 1, comprises: 1 } },
                    2: { done: true, stars: 2, bonus: 0, date: '2026-12-19', pct: 64, lecture: { total: 4, lues: 3, forcees: 1, sansMicro: 0, questions: 0, comprises: 0 } } },
        fluence: { 1: 64, 2: 70 }, settings: { son: false, unParJour: true, voix: true },
        encours: { idx: 2, id: 3, nEx: m3.exercices.length, ex: 2, phase: 'play', ecran: 'ex', answers: ans3, lu: { 0: { s: 'ok' }, 1: { s: 'ok' } }, comp: { 1: { ok: true }, 2: { ok: true } }, hunt: [], hp: 0, valides: { 0: 1, 1: 1 }, elapsed: 300000 },
        journal: [{ d: '2026-12-18', m: 1, exos: 6, ms: 900000, fini: true, etoiles: 4 }, { d: '2026-12-19', m: 2, exos: 5, ms: 800000, fini: true, etoiles: 2 }, { d: '2026-12-20', m: 3, exos: 2, ms: 300000, fini: false }]
      };
      S = chargerEtat(JSON.stringify(ancienne));
      check(totalStars() === 6 && S.fluence[2] === 70 && S.settings.son === false && S.settings.unParJour === true && S.journal.length === 3 && enCours() && enCours().id === 3 && !Object.keys(S.travail).length,
        'Mise à jour : la sauvegarde précédente a perdu des données');
      const premiere = chargerEtat(JSON.stringify({ missions: { 1: { done: true, stars: 2, bonus: 0, date: '2026-12-15', pct: 70 } }, fluence: {}, settings: { son: true, unParJour: false } }));
      check(premiere.missions[1].done && premiere.settings.voix === true && Array.isArray(premiere.journal) && premiere.encours === null && premiere.travail,
        'Mise à jour depuis la 1re version : état incomplet');
      parentOuvert = true; showParent();
      check(app.querySelectorAll('.obj-card').length === OBJ.length && app.textContent.includes('non gardées') && app.textContent.includes('Missions 1, 2 : terminées avant') && !!app.querySelector('[data-voir="3"]'),
        'Mise à jour : tableau de bord incomplet');
      click('[data-voir="3"]');
      check(app.textContent.includes('Mission en cours') && app.textContent.includes('Pas encore fait') && app.querySelectorAll('.travail-screen .res-row').length === lignes3,
        'Mise à jour : relecture de la mission en cours');
      showMap(); click('[data-reprendre]'); passerPorte();
      check(run && run.idx === 2 && run.ex === 2 && !!app.querySelector('.ex-screen'), 'Mise à jour : la mission en cours ne reprend pas');
      run = null;
    } catch (e) { check(false, 'Mise à jour : ' + e.message); }
    // Compétences, évaluation et encouragements.
    try {
      const vues = new Set();
      MISSIONS.forEach(m => m.exercices.forEach((ex, k) => {
        const L = CPT.deExercice(ex); L.forEach(x => vues.add(x[0]));
        check(L.length > 0 && L.every(CPT.connue), `M${m.id} ex${k + 1} : compétence absente ou inconnue`);
      }));
      Object.keys((D.COMPETENCES || {}).ex || {}).forEach(k => { const [m, e] = k.split('.'); check(MISSIONS[m - 1] && MISSIONS[m - 1].exercices[e - 1], `Compétence d'un exercice inexistant : ${k}`); });
      check(OBJ.every(o => CPT.connue(((D.COMPETENCES || {}).obj || {})[o.id])), 'Compétences : un objectif n\'en a pas');
      const sr = (nom, d, n, ok1, ok2, comp) => ({ comp: comp || 'ma.pose', nom, d, n, ok1, ok2 }), ev = L => CPT.evaluer(L)[0];
      check(ev([sr('a', '1', 5, 5, 5), sr('a', '2', 5, 4, 5)]).cls === 'vert', 'Évaluation : réussi');
      check(ev([sr('a', '1', 5, 5, 5), sr('a', '2', 5, 5, 5), sr('b', '2', 5, 2, 2)]).cls === 'jaune', 'Évaluation : un savoir-faire raté empêche « réussi »');
      const p1 = ev([sr('a', '1', 5, 0, 0), sr('a', '2', 5, 0, 0), sr('a', '3', 5, 5, 5), sr('a', '4', 5, 5, 5)]);
      check(p1.cls === 'vert' && p1.progres === 100, 'Évaluation : les anciens échecs ne doivent plus peser, le progrès se voit');
      check(ev([sr('a', '1', 5, 1, 5)]).attention && !ev([sr('a', '1', 5, 1, 1)]).attention, 'Évaluation : attention ou à réexpliquer');
      check(CPT.evaluer([sr('a', '1', 5, 5, 5), sr('b', '1', 5, 0, 0, 'fr.conj')]).map(e => e.cls).join() === 'vert,rouge', 'Évaluation : deux compétences ne se mélangent pas');
      check(/après la première mission/.test(CPT.evaluation([], null)), 'Évaluation : écran vide');
      // Le petit mot pendant une mission ne dit jamais si les réponses sont justes.
      S = fresh(); run = { idx: 0, m: MISSIONS[0], ex: 0, answers: [], phase: 'play', t0: Date.now(), warned: true, hunt: [], hp: 0, lu: toutLu(MISSIONS[0]), comp: toutLu(MISSIONS[0]) };
      const mot = juste => { run.ex = 0; run.answers[0] = juste ? deepCopy(T[MISSIONS[0].exercices[0].type].correct(MISSIONS[0].exercices[0])) : demoAnswers(MISSIONS[0].exercices[0]); showExercise(); check(!!app.querySelector('.ex-screen .comp'), 'Étiquette de compétence absente'); click('[data-ok]'); const x = document.querySelector('.petit-mot'); return x ? x.textContent.replace(/·.*/, '') : ''; };
      check(mot(true) && mot(true) === mot(false), 'Petit mot : il ne doit pas dépendre des réponses');
      S.settings.fetes = false; document.querySelectorAll('.petit-mot').forEach(x => x.remove());
      check(!mot(true), 'Fêtes coupées : aucun petit mot attendu'); run = null; S = fresh();
      const cas = [ENC.rapport({ reussis: ['x'], fragiles: [] }), ENC.rapport({ reussis: ['x'], fragiles: ['y'] }), ENC.rapport({ reussis: [], fragiles: ['y'] }), ENC.mission({ pct: 1, tout: true, reussis: ['x'], fragiles: [] }), ENC.mission({ pct: .5, reussis: [], fragiles: ['y'], repare: 1 }),
        ENC.seance({ acquis: ['x'], montes: [], reussis: [], fragiles: ['y'] }), ENC.seance({ acquis: [], montes: ['x'], reussis: [], fragiles: [] }), ENC.seance({ acquis: [], montes: [], reussis: ['x'], fragiles: ['y'] }), ENC.seance({ acquis: [], montes: [], reussis: [], fragiles: ['y'] })];
      check(cas.map(x => x.genre).join() === 'bravo,pouce,pouce,trophee,pouce,trophee,bravo,bien,pouce', 'Encouragements : ' + cas.map(x => x.genre).join());
      check(cas.every(x => !/undefined|null|\s:\s*\./.test(ENC.html(x)) && !/intelligent|génie|parfait/i.test(ENC.html(x))), 'Encouragements : message vide ou compliment sur la personne');
      out.push(`INFO   compétences : ${vues.size} domaines travaillés dans les missions`);
    } catch (e) { check(false, 'Compétences et encouragements : ' + e.message); }
    if (ERR) {
      out.push(ERR.autotest(check));
      MISSIONS.forEach(m => m.exercices.forEach((ex, k) => (GRADED(ex.type) && ex.items || []).forEach(it => check(ERR.itemValide(it), `M${m.id} ex${k + 1} : erreur annoncée invalide`))));
      // Un vrai parcours : 4 805 − 2 370 répondu 2 575 (soustraction retournée), vu dans la correction puis par le parent.
      const vm = MISSIONS.find(m => m.exercices.some(ex => ex.type === 'vertical' && ex.items.some(it => it.op === '-'))), vk = vm.exercices.findIndex(ex => ex.type === 'vertical' && ex.items.some(it => it.op === '-')), vx = vm.exercices[vk], vi = vx.items.findIndex(it => it.op === '-');
      const rep = vm.exercices.map(ex => deepCopy(T[ex.type].correct(ex))), it = vx.items[vi]; rep[vk][vi].r = String(it.a + it.b);
      const g = T.vertical.grade(vx, rep[vk]); check(g[vi].err && g[vi].err.id === 'signe' && g.filter(r => r.err).length === 1, 'Erreurs : non jointe au résultat');
      check(/class="indice"/.test(resRows(g, g, false, vx.rtl)) && !/class="indice"/.test(resRows(g, g, true, vx.rtl)) && /🔎/.test(resRows(g, g, true, vx.rtl)), 'Erreurs : indice à l\'enfant, nom au parent');
      S = fresh(); S.travail[vm.id] = [{ d: today(), nEx: vm.exercices.length, a1: rep, a2: rep }]; check(erreursRecentes().length === 1 && erreursRecentes()[0].id === 'signe', 'Erreurs : relevé des missions'); S = fresh();
    }
    // Routes : chaque écran se retrouve depuis son adresse, une adresse sans objet mène à un écran valable.
    try {
      const va = (r, attendu) => { aller(r); check(routeCourante === attendu && !!app.querySelector('.screen'), `Route ${r} : ${routeCourante} au lieu de ${attendu}`); };
      S = fresh(); run = null; parentOuvert = false;
      const m1 = MISSIONS[0], id = m1.id, der = MISSIONS[MISSIONS.length - 1].id;
      va('carte', 'carte'); va('carnet', 'carnet'); va(`mission/${id}`, `mission/${id}`); va(`mission/${der}`, 'carte'); va('mission/99', 'carte'); va('n\'importe/quoi', 'carte'); va('diplome', 'carte'); va(`mission/${id}/recompense`, 'carte');
      va(`mission/${id}/jeu`, `mission/${id}`);
      startMission(0); run.ex = 1; run.answers[0] = deepCopy(T[m1.exercices[0].type].correct(m1.exercices[0])); saveRun(); check(routeCourante === `mission/${id}/jeu`, 'Route de la mission en cours');
      S = chargerEtat(JSON.stringify(S)); run = null; va(`mission/${id}/jeu`, `mission/${id}/jeu`); check(run && run.ex === 1 && run.answers[0] != null, 'Route : la mission ne reprend pas au même exercice');
      va(`mission/${id}`, `mission/${id}`); check(!run && enCours() && enCours().ex === 1, 'Route : quitter la mission a perdu l\'étape');
      va(`parent/mission/${id}`, `parent/mission/${id}`); check(!!app.querySelector('.porte-screen'), 'Route : la porte de la zone parent est contournée');
      parentOuvert = true; va(`parent/mission/${id}`, `parent/mission/${id}`); check(!!app.querySelector('.travail-screen'), 'Route : relecture d\'une mission'); va('parent', 'parent'); parentOuvert = false;
      const h = 36e5, dep = (r, age, adr) => routeDepart(adr || null, r && { r, t: 0 }, age);
      check([dep(null, 0), dep('entrainement/bilan', h / 2), dep('entrainement/bilan', 2 * h), dep(`mission/${id}/jeu`, 2 * h), dep('parent', 1), dep('carte', 1, 'carnet')].join() === 'carte,entrainement/bilan,entrainement,carte,carte,carnet', 'Route de départ');
      S = fresh(); run = null;
    } catch (e) { check(false, 'Routes : ' + e.message); }
    if (ENTR) {
      const lireSiBesoin = () => { if (app.querySelector('[data-lire]')) lire(60000); if (app.querySelector('.question-screen')) { const q = run.m.exercices[run.ex].question; click(`[data-o="${q.opts.indexOf(q.a)}"]`); } };
      out.push(ENTR.autotest(check, { app, click, lireSiBesoin }));
    }
    out.push(`INFO   ${nChecks} vérifications, dont tableau de bord et mise à jour de la sauvegarde`);
    const head = `${fail ? 'AUTOTEST ECHEC' : 'AUTOTEST OK'} : ${MISSIONS.length} missions, ${nEx} exercices, ${nItems} items corrigés automatiquement, ${fail} échec(s)`;
    document.title = head;
    app.innerHTML = `<pre id="autotest">${esc([head].concat(out).join('\n'))}</pre>`;
  }

  // Encouragements et compétences : deux modules du moteur, chargés avant ce fichier.
  const ENC = window.MODULE_ENCOURAGEMENTS({ TH, esc, S: () => S, audio, SFX, confetti, DEMO, montrer: params.has('feu') });
  const ERR = window.MODULE_ERREURS ? window.MODULE_ERREURS({ TH, esc, rich, plural, dateCourte, parseNum, compute }) : null;
  const CPT = window.MODULE_COMPETENCES({ D, TH, esc, pc, plural, couleur, objItem });
  if (DEMO && params.get('fetes') === 'non') S.settings.fetes = false;
  // Entraînement au quotidien : facultatif, seulement si le pack charge entrainement.js et son contenu.
  const ENTR = window.MODULE_ENTRAINEMENT ? window.MODULE_ENTRAINEMENT({
    ENC, CPT, ERR, T, TH, KIND, SFX, AUTO, DEMO, esc, rich, plural, today, deepCopy, compute, tokenize, dateCourte, minutes, couleur, pc,
    S: () => S, setS: x => { S = x; }, sens, run: () => run, setRun: x => { run = x; }, fresh, chargerEtat, save, saveRun, journalLigne, compterTemps, leaveRunOk,
    route, screen, toast, confetti, missionBar, startClock, boutonLecon, brancherLecons, showExercise, showMap, reprendreEcran, gradeAll, demoAnswers,
    ouvrirParent: () => { parentOuvert = true; showParent(); }
  }) : null;

  updateHeader();
  // Demande au navigateur de ne pas effacer la progression quand l'appareil manque de place.
  if (!DEMO && navigator.storage && navigator.storage.persist) { try { navigator.storage.persist().catch(() => {}); } catch (e) { /* rien */ } }
  if (params.has('autotest')) autotest();
  else if (params.has('demo')) demo(params.get('demo'));
  else demarrer();
})();
