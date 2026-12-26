/*
 * Compétences : ce qu'un exercice fait travailler (étiquette en haut à droite) et l'évaluation par
 * compétence de la zone parent. Chargé AVANT jeu.js, qui l'appelle avec ses outils (J).
 *
 * D'où vient la compétence d'un exercice, dans cet ordre :
 *   1. entraînement : window.AGENT_COMPETENCES[notion] (pack/trimestre-competences.js) ;
 *   2. missions : AGENT_DATA.COMPETENCES.ex['mission.exercice'] ;
 *   3. missions : AGENT_DATA.COMPETENCES.obj[objectif], par question quand la question a son objectif.
 * Chaque valeur est [domaine, savoir-faire en français] ; les domaines sont ci-dessous.
 */
window.MODULE_COMPETENCES = function (J) {
  'use strict';
  const { esc, pc, plural, TH } = J, D = J.D, C = D.COMPETENCES || {}, NOTIONS = window.AGENT_COMPETENCES || {};
  const MATIERES = { ma: ['🧮', 'Maths'], ar: ['✍️', 'Arabe'], ev: ['🔬', 'Éveil scientifique'], fr: ['✏️', 'Français'], en: ['🔤', 'Anglais'], me: ['🔍', 'Méthode'] };
  const COMP = {
    'ma.nombres': 'Nombres', 'ma.pose': 'Calcul posé', 'ma.mental': 'Calcul mental', 'ma.problemes': 'Problèmes', 'ma.mesures': 'Mesures et monnaie', 'ma.temps': 'Heures et durées', 'ma.geo': 'Géométrie', 'ma.logique': 'Logique',
    'ar.lire': 'Lecture', 'ar.gram': 'Grammaire', 'ar.conj': 'Conjugaison', 'ar.ortho': 'Orthographe', 'ar.ecrire': 'Écriture',
    'ev.vivant': 'Animaux et plantes', 'ev.corps': 'Corps et alimentation', 'ev.env': 'Environnement', 'ev.matiere': 'Matière et énergie', 'ev.temps': 'Temps',
    'fr.voix': 'Lecture à voix haute', 'fr.lire': 'Compréhension', 'fr.gram': 'Grammaire', 'fr.conj': 'Conjugaison', 'fr.ortho': 'Orthographe', 'fr.voc': 'Vocabulaire', 'fr.ecrire': 'Écriture',
    'en.phrases': 'Construire des phrases', 'en.voc': 'Vocabulaire', 'me.consignes': 'Consignes et soin'
  };
  const matiereDe = comp => MATIERES[comp.slice(0, 2)];
  const VERT = 80, JAUNE = 60, PEU = 8;

  /* ---------- compétences d'un exercice, puis d'une question ---------- */
  const posExercice = ex => { for (const m of D.MISSIONS) { const k = m.exercices.indexOf(ex); if (k >= 0) return `${m.id}.${k + 1}`; } return ''; };
  const parObj = ids => ids.map(id => (C.obj || {})[id]).filter(Boolean);
  function deItem(ex, j) {
    if (ex.notion) return NOTIONS[ex.notion] ? [NOTIONS[ex.notion]] : [];
    const propre = (C.ex || {})[posExercice(ex)];
    return propre ? [propre] : parObj(J.objItem(ex, j));
  }
  function deExercice(ex) {
    const L = ex.items && !ex.notion ? ex.items.flatMap((_, j) => deItem(ex, j)) : deItem(ex, 0);
    return [...new Map(L.map(x => [x.join('|'), x])).values()];
  }
  // Étiquette discrète, en français pour le parent : toujours de gauche à droite, même au-dessus d'un exercice en arabe.
  function etiquette(ex) {
    const L = deExercice(ex); if (!L.length) return '';
    const texte = L.length === 1 ? `<b>${COMP[L[0][0]]}</b> · ${esc(L[0][1])}` : L.slice(0, 3).map(x => `<b>${COMP[x[0]]}</b>`).filter((x, i, a) => a.indexOf(x) === i).join(' + ') + (new Set(L.map(x => x[0])).size === 1 ? ` · ${L.map(x => esc(x[1])).join(', ')}` : '');
    return `<div class="comp-l" dir="ltr" lang="fr"><span class="comp" title="Compétence travaillée">🎯 ${texte}${ex.niv ? ` <i>niveau ${ex.niv} sur 3</i>` : ''}</span></div>`;
  }

  /* ---------- résultats d'une mission ou d'une séance, savoir-faire par savoir-faire ---------- */
  function resultats(exercices, g1, g2) {
    const R = new Map();
    exercices.forEach((ex, k) => { if (g1[k]) g1[k].forEach((r, j) => deItem(ex, j).forEach(x => {
      const cle = x.join('|'), v = R.get(cle) || { comp: x[0], nom: x[1], n: 0, ok1: 0, ok2: 0 }; R.set(cle, v);
      v.n++; if (r.ok) v.ok1++; if (((g2 || g1)[k][j] || r).ok) v.ok2++;
    })); });
    return [...R.values()];
  }
  const trier = (L, seuil) => ({ reussis: L.filter(x => pc(x.ok1, x.n) >= seuil).map(x => x.nom), fragiles: L.filter(x => pc(x.ok1, x.n) < seuil).sort((a, b) => a.ok1 / a.n - b.ok1 / b.n).map(x => x.nom) });
  function pastilles(L) { // une pastille par domaine : « Calcul posé 4/5 »
    const M = new Map(); L.forEach(x => { const v = M.get(x.comp) || { n: 0, ok1: 0 }; v.n += x.n; v.ok1 += x.ok1; M.set(x.comp, v); });
    return `<span class="comp-pts">${[...M].map(([c, v]) => `<span class="pt ${J.couleur(pc(v.ok1, v.n), VERT, JAUNE)}">${matiereDe(c)[0]} ${COMP[c]} : ${v.ok1}/${v.n}</span>`).join('')}</span>`;
  }

  /* ---------- évaluation par compétence : missions et entraînement réunis ---------- */
  // series : une ligne par savoir-faire et par passage { comp, nom, d, n, ok1, ok2 }, du plus ancien au plus récent.
  function evaluer(series) {
    const S = new Map(), E = {};
    series.slice().sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0)).forEach(s => { const k = s.comp + '|' + s.nom; if (!S.has(k)) S.set(k, { comp: s.comp, nom: s.nom, L: [], suivi: '' }); const v = S.get(k); v.L.push(s); if (s.suivi) v.suivi = s.suivi; });
    const somme = (L, k) => L.reduce((t, x) => t + x[k], 0);
    S.forEach(v => { const rec = v.L.slice(-2), av = v.L.slice(-4, -2); Object.assign(v, { n: somme(rec, 'n'), ok1: somme(rec, 'ok1'), ok2: somme(rec, 'ok2'), total: somme(v.L, 'n') }); v.p = pc(v.ok1, v.n); v.avant = av.length ? pc(somme(av, 'ok1'), somme(av, 'n')) : null; (E[v.comp] || (E[v.comp] = { comp: v.comp, sf: [] })).sf.push(v); });
    return Object.keys(COMP).filter(c => E[c]).map(c => {
      const e = E[c], L = e.sf; e.n = somme(L, 'n'); e.ok1 = somme(L, 'ok1'); e.ok2 = somme(L, 'ok2'); e.total = somme(L, 'total'); e.p = pc(e.ok1, e.n);
      e.fragiles = L.filter(x => x.p < VERT).sort((a, b) => a.p - b.p);
      e.cls = e.p >= VERT && L.every(x => x.p >= JAUNE) ? 'vert' : e.p >= JAUNE ? 'jaune' : 'rouge';
      const err = e.n - e.ok1; e.attention = err >= 3 && (e.ok2 - e.ok1) / err >= .6;
      const anc = L.filter(x => x.avant != null); e.progres = anc.length ? Math.round(anc.reduce((t, x) => t + x.p - x.avant, 0) / anc.length) : null;
      return e;
    });
  }
  const ETATS = { vert: '🟢 réussi', jaune: '🟡 encore fragile', rouge: '🔴 à retravailler' };
  const conseil = e => (e.cls === 'vert' ? '' : e.attention ? `${TH.il === 'elle' ? 'Elle' : 'Il'} retrouve seul${TH.e} la plupart de ses erreurs : c'est surtout une question de relecture.` : 'Erreurs peu réparées à la chasse : à réexpliquer ensemble, avec un exemple.');
  function ligne(e) {
    return `<details class="ev ${e.cls}"><summary><span class="ev-nom">${COMP[e.comp]}</span><span class="obj-bar"><span class="${e.cls}" style="width:${e.p}%"></span></span><b class="ev-p">${e.p} %</b>
        <span class="obj-etat ${e.cls}">${ETATS[e.cls]}${e.total < PEU ? ' <small>(à confirmer)</small>' : ''}${e.progres >= 10 ? ' <small>↗ en progrès</small>' : e.progres <= -10 && e.cls !== 'vert' ? ' <small>↘ en baisse</small>' : ''}</span></summary>
      ${conseil(e) ? `<p class="small">💡 ${conseil(e)}</p>` : ''}
      <ul class="ev-sf">${e.sf.slice().sort((a, b) => a.p - b.p).map(x => `<li><span class="pt ${J.couleur(x.p, VERT, JAUNE)}">${x.p} %</span> ${esc(x.nom)} <span class="muted small">· ${plural(x.total, 'réponse')}, ${pc(x.ok2, x.n)} % après la chasse${x.suivi ? ' · ' + x.suivi : ''}</span></li>`).join('')}</ul></details>`;
  }
  function evaluation(series, lecture) { // lecture : { txt, cls } de l'objectif de lecture chronométrée
    const L = evaluer(series), noms = (X, max) => X.slice(0, max).map(e => `${COMP[e.comp]} <span class="muted">(${matiereDe(e.comp)[1].toLowerCase()})</span>`).join(', ');
    const forts = L.filter(e => e.cls === 'vert' && e.total >= PEU).sort((a, b) => b.p - a.p), faibles = L.filter(e => e.cls !== 'vert').sort((a, b) => a.p - b.p);
    return `<div class="card evaluation"><h3>🎯 Évaluation par compétence</h3>
      ${L.length ? `<p>${window.MODULE_ENTRAINEMENT ? 'Missions et entraînement réunis' : 'Toutes les missions réunies'}. Chaque compétence est évaluée séparément : il n'y a pas de note globale. Touchez une ligne pour voir le détail.</p>
      <div class="ev-resume">${faibles.length ? `<p>🔧 <b>À travailler en premier :</b> ${noms(faibles, 3)}.<br><span class="small">Commencez par : ${esc(faibles[0].fragiles.length ? faibles[0].fragiles[0].nom : COMP[faibles[0].comp])}.</span></p>` : ''}${forts.length ? `<p>💪 <b>Points forts :</b> ${noms(forts, 4)}.</p>` : ''}</div>
      ${Object.keys(MATIERES).map(m => { const X = L.filter(e => e.comp.startsWith(m + '.')), voix = m === 'fr' && lecture; if (!X.length && !voix) return '';
        return `<section class="ev-mat"><h4>${MATIERES[m][0]} ${MATIERES[m][1]}</h4>${voix ? `<div class="ev ev-voix"><span class="ev-nom">${COMP['fr.voix']}</span><span class="obj-etat ${lecture.cls}">${lecture.txt}</span></div>` : ''}${X.map(ligne).join('')}</section>`; }).join('')}
      <p class="muted small">Pourcentage : réponses justes du premier coup, sur les deux derniers passages de chaque savoir-faire. 🟢 réussi : 80 % ou plus, aucun savoir-faire sous 60 % · 🟡 encore fragile : 60 % ou plus · 🔴 à retravailler : moins de 60 %. « À confirmer » : moins de ${PEU} réponses en tout. Les étoiles et les niveaux restent des récompenses de jeu, pas une évaluation.</p>`
      : '<p class="muted">L\'évaluation apparaîtra ici après la première mission ou la première séance, compétence par compétence.</p>'}</div>`;
  }
  return { COMP, deExercice, etiquette, resultats, trier, pastilles, evaluer, evaluation, connue: x => Array.isArray(x) && !!COMP[x[0]] && !!x[1] };
};
