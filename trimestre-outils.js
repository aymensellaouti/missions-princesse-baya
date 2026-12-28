/*
 * Outils communs aux contenus des trimestres (trimestre1.js, trimestre2.js, trimestre3.js et leurs
 * fichiers -langues). À charger avant eux. Format des notions : ../moteur-missions/README.md.
 * c(question, bonne réponse, ...mauvaises, { car }) : question à choix, mélangée par le moteur. car (facultatif) :
 * la phrase qui explique la bonne réponse à l'enfant qui en a choisi une autre (moteur-missions/erreurs.js).
 * r : générateur au hasard du moteur (ent, un, tirer, melange).
 */
(function () {
  'use strict';
  const c = (q, a, ...faux) => { const plus = typeof faux[faux.length - 1] === 'object' ? faux.pop() : null; return Object.assign({ q, a, opts: [a, ...faux] }, plus); };
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

  /* ---------- dessins ---------- */
  const svg = (w, h, s) => `<svg class="fig" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${s}</svg>`;
  function horloge(h, m) {
    const p = (a, l) => [60 + l * Math.sin(a * Math.PI / 180), 60 - l * Math.cos(a * Math.PI / 180)].map(v => v.toFixed(1));
    const [hx, hy] = p(30 * (h % 12) + m / 2, 27), [mx, my] = p(6 * m, 42);
    return svg(120, 120, `<circle cx="60" cy="60" r="56" fill="#fff" stroke="#1b4d89" stroke-width="5"/>${range(1, 12).map(k => { const [x, y] = p(30 * k, 44); return `<text x="${x}" y="${+y + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="#5b6576">${k}</text>`; }).join('')}
      <line x1="60" y1="60" x2="${mx}" y2="${my}" stroke="#2e86de" stroke-width="4" stroke-linecap="round"/><line x1="60" y1="60" x2="${hx}" y2="${hy}" stroke="#b83220" stroke-width="7" stroke-linecap="round"/><circle cx="60" cy="60" r="5" fill="#1d2430"/>`);
  }
  function polygone(n, rot, aplati) {
    const pts = range(0, n - 1).map(k => { const a = (rot + 360 * k / n) * Math.PI / 180; return `${(65 + 52 * Math.cos(a)).toFixed(1)},${(60 + 52 * aplati * Math.sin(a)).toFixed(1)}`; });
    return svg(130, 120, `<polygon points="${pts.join(' ')}" fill="#dcecff" stroke="#1b4d89" stroke-width="5" stroke-linejoin="round"/>`);
  }
  function angle(deg, rot) {
    const b = a => { const t = a * Math.PI / 180; return [70 + 60 * Math.cos(t), 65 - 60 * Math.sin(t)]; };
    const xy = [[70, 65], b(rot), b(rot + deg)], cx = (Math.min(...xy.map(p => p[0])) + Math.max(...xy.map(p => p[0]))) / 2, cy = (Math.min(...xy.map(p => p[1])) + Math.max(...xy.map(p => p[1]))) / 2;
    const [s, u, v] = xy.map(p => [(p[0] - cx + 65).toFixed(1), (p[1] - cy + 65).toFixed(1)].join(' '));
    return svg(130, 130, `<path d="M${u}L${s}L${v}" fill="none" stroke="#1b4d89" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`);
  }

  /* ---------- petits outils de génération ---------- */
  const G = ['فلين', 'فارس', 'ماوي', 'ستيتش'], F = ['بيّة', 'تيانا'];
  const QUOI = 'ماذا يُطلَب منّي أن أجد؟';
  const eq = (q, a, o) => Object.assign({ q, a, ltr: true }, o);
  // n items différents (même question jamais deux fois dans un exercice).
  const serie = (n, f) => { const vus = new Set(), out = []; for (let k = 0; out.length < n && k < 400; k++) { const it = f(out.length); if (it && !vus.has(it.q + (it.fig || ''))) { vus.add(it.q + (it.fig || '')); out.push(it); } } return out; };
  const produit = (r, A, B) => { const a = r.un(A), b = r.un(B); return eq(`{${a}} × {${b}} =`, a * b); };
  const autres = (r, bon, liste, n) => r.tirer([...new Set(liste)].filter(x => x !== bon), n);

  // Problèmes d'achat : prénom, accords, quantité et prix (total 6 000 millimes au plus).
  // Le dernier mot dit à qui l'objet plaît (moteur-missions/src/noyau/gouts.js) : l'enfant qui aime la musique achète plus souvent des sifflets.
  const CHOSES = [['كرّاسات', 'الكرّاس الواحد', 100, 900], ['أقلام', 'القلم الواحد', 100, 800, 'dessin'], ['كرات', 'الكرة الواحدة', 500, 1500, 'sport'], ['قصص', 'القصّة الواحدة', 500, 1200, 'lecture'], ['عصائر', 'العصير الواحد', 300, 900, 'cuisine'],
    ['زهور', 'الزّهرة الواحدة', 300, 900, 'nature'], ['أسماك', 'السّمكة الواحدة', 500, 1200, 'animaux'], ['أقنعة', 'القناع الواحد', 500, 1200, 'contes'], ['صفّارات', 'الصّفّارة الواحدة', 300, 900, 'musique']];
  const selonGouts = (r, L) => { const A = L.filter(x => (r.gouts || []).includes(x[x.length - 1])); return r.un(A.length && r.ent(1, 10) <= 7 ? A : L); };
  // Un cadeau pour un ami : [ce qu'on achète, « ثمن … », goût].
  const CADEAUX = [['كرةً', 'الكرة', 'sport'], ['قصّةً', 'القصّة', 'lecture'], ['علبةَ ألوان', 'علبة الألوان', 'dessin'], ['دميةً', 'الدّمية', 'contes'], ['كعكةً', 'الكعكة', 'cuisine'], ['نبتةً', 'النّبتة', 'nature'], ['سمكةً', 'السّمكة', 'animaux'], ['دفًّا', 'الدّفّ', 'musique'], ['مجلّةً عن الفضاء', 'المجلّة', 'espace']];
  const cadeau = (r, qui) => { const [objet, nom] = selonGouts(r, CADEAUX); return { objet, nom, ami: r.un([...G, ...F].filter(x => x !== qui)) }; };
  const achat = r => { const [choses, une, a, b] = selonGouts(r, CHOSES), g = r.ent(0, 1), nom = r.un(g ? G : F), n = r.ent(4, 6), p = r.ent(a / 100, Math.min(b, Math.floor(6000 / n)) / 100 | 0) * 100; return { choses, une, nom, n, p, acheta: g ? 'اشترى' : 'اشترت', a: g ? 'معه' : 'معها', reste: g ? 'له' : 'لها', paya: g ? 'دفع' : 'دفعت' }; };
  const VF = (q, a, car) => c(q + ' …', a ? 'صحيح' : 'خطأ', a ? 'خطأ' : 'صحيح', car ? { car } : {});

  /* ---------- conjugaison en français ---------- */
  const uniq = L => [...new Set(L)];
  const P = ['Je', 'Tu', 'Il', 'Nous', 'Vous', 'Elles'];
  const suj = (i, f) => (i === 0 && /^[aeiouéêh]/.test(f) ? 'J\'' : P[i] + ' ');
  // table[v] : 6 formes ; suite[v] : complément. ecrit : réponse à écrire au lieu d'un choix.
  const conj = (table, suite, verbes, quand, ecrit) => r => ({ items: serie(6, i => {
    const v = r.un(verbes), F = table[v], a = F[i], q0 = `${quand}${quand ? suj(i, a).replace(/^./, x => x.toLowerCase()) : suj(i, a)}`;
    return ecrit ? { q: `${q0}(${v}) __ ${suite[v]}.`, a: [a], mode: 'nocase', conj: { v, F, i } } : c(`${q0}… ${suite[v]}. (${v})`, a, ...r.tirer(uniq(F).filter(x => x !== a), 3), { conj: { v, F, i } });
  }) });
  const hom = (paires, [a, b]) => paires.map(([q, k]) => c(q, k ? b : a, k ? a : b));

  /* ---------- petits raccourcis ---------- */
  const parmi = (L, choix) => L.map(([q, a]) => c(q, a, ...choix.filter(x => x !== a)));          // [question, réponse] parmi une liste fixe
  const ecrire = (L, mode) => L.map(([q, ...a]) => ({ q, a, mode: mode || 'nocase' }));
  const trier = L => L.flatMap((mots, k) => mots.map(w => ({ w, c: k })));                         // une liste de mots par colonne
  // Ajoute un trimestre, ou complète ses matières. ordre : rang d'affichage.
  const ordre = ['maths', 'arabe', 'eveil', 'francais', 'anglais'];
  function ajouter(id, trimestre, matieres) {
    const T = window.AGENT_TRIMESTRES = window.AGENT_TRIMESTRES || []; let t = T.find(x => x.id === id);
    if (!t) T.push(t = { id, trimestre, MATIERES: [] });
    t.MATIERES.push(...matieres); t.MATIERES.sort((a, b) => ordre.indexOf(a.id) - ordre.indexOf(b.id));
  }
  const MAT = {
    maths: n => ({ id: 'maths', nom: 'Maths', nomAr: 'الرّياضيات', kind: 'maths', rtl: true, notions: n }),
    arabe: n => ({ id: 'arabe', nom: 'Arabe', nomAr: 'العربيّة', kind: 'ar', rtl: true, notions: n }),
    eveil: n => ({ id: 'eveil', nom: 'Éveil', nomAr: 'الإيقاظ العلمي', kind: 'ev', rtl: true, notions: n }),
    francais: n => ({ id: 'francais', nom: 'Français', kind: 'fr', notions: n }),
    anglais: n => ({ id: 'anglais', nom: 'Anglais', kind: 'en', notions: n })
  };

  // Erreurs d'enfant annoncées par une question (moteur-missions/erreurs.js) : err(bonne réponse, ['identifiant', ...réponses]).
  const err = (a, ...L) => { const e = {}; L.forEach(([id, ...v]) => v.forEach(x => { if (String(x) !== String(a) && !(typeof x === 'number' && (x < 0 || x > 9999)) && !e[x]) e[x] = id; })); return e; };
  // Produit n × v dit avec des mots : additionner au lieu de multiplier, compter un groupe de trop ou de moins.
  const errProduit = (n, v) => err(n * v, ['sens-plus', n + v], [{ id: 'mul-table', x: n, y: v }, (n - 1) * v, (n + 1) * v, n * (v - 1), n * (v + 1)]);

  // Mauvaise terminaison en arabe : à quel autre pronom elle correspond. FIN : { pronom: terminaison }, base : le mot sans elle.
  const errPronom = (id, FIN, base, p, sujet) => { const e = {}; Object.keys(FIN).forEach(x => { const f = base + FIN[x]; if (x !== p && f !== base + FIN[p]) e[f] = { id, f, qui: x, p, a: base + FIN[p], sujet }; }); return { err: e }; };

  window.OUTILS_TRIMESTRE = { err, errProduit, errPronom, c, range, svg, horloge, polygone, angle, G, F, QUOI, eq, serie, produit, autres, achat, cadeau, VF, uniq, suj, conj, hom, parmi, ecrire, trier, ajouter, MAT };
})();
