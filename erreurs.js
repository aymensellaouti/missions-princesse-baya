/*
 * Les erreurs qui parlent : reconnaît, dans une réponse de calcul ou de numération, l'erreur
 * d'enfant la plus probable (retenue oubliée, soustraction retournée, zéro oublié...).
 * Facultatif : chargé AVANT jeu.js par la page d'un pack ; sans lui, rien ne change.
 *
 *   reconnaitre(ex, it, donne)  -> { id, ... } ou null. Jamais au hasard : la réponse donnée doit être
 *                                  exactement celle que produit l'erreur, refaite colonne par colonne.
 *   indice(err, ar)             -> phrase pour l'enfant (arabe ou français) : ce qu'il peut faire,
 *                                  sans reproche ni le mot « faux ».
 *   carte(L)                    -> zone parent : ce qui se répète, avec un conseil court.
 *
 * Une question peut annoncer elle-même ses erreurs : it.err = { réponse: 'identifiant' ou { id, ... } }
 * (helper « err » de trimestre-outils.js), ou demander l'analyse du nombre écrit : it.nombre = 1.
 * Ajouter une erreur : une entrée dans CAT, sa détection dans reconnaitre, un cas dans CAS (autotest).
 */
window.MODULE_ERREURS = function (J) {
  'use strict';
  const { TH, esc, rich, plural, dateCourte } = J;
  const RF = ['unités', 'dizaines', 'centaines', 'milliers', 'dizaines de mille'], RA = ['الآحاد', 'العشرات', 'المئات', 'الآلاف', 'عشرات الآلاف'];
  const X = s => `\u2066${s}\u2069`;                                   // un calcul se lit de gauche à droite, même dans une phrase arabe
  const ch = (n, i) => Math.floor(n / 10 ** i) % 10, L10 = n => String(n).length;
  const NOM_OP = { '+': ['addition', 'جمع'], '-': ['soustraction', 'طرح'], '×': ['multiplication', 'ضرب'] };
  const decompose = n => [3, 2, 1, 0].filter(i => i < L10(n)).map(i => [ch(n, i), i]);
  const table = (v, ar) => { const [x, y] = v.x >= v.y ? [v.x, v.y] : [v.y, v.x]; // x × y, en partant du résultat juste avant
    const suite = y > 2 ? (ar ? ` أبدأ من نتيجة أعرفها : ${X(`${x} × ${y - 1} = ${x * (y - 1)}`)}، وأضيف ${x}.` : ` Je pars d'un résultat connu : ${x} × ${y - 1} = ${x * (y - 1)}, et ${x} de plus.`) : '';
    return (ar ? `أراجع الجدول : ${X(`${x} × ${y} = ${x * y}`)}.` : `On reprend la table : ${x} × ${y} = ${x * y}.`) + suite; };

  /* ---------- catalogue : nom et conseil pour le parent, fr et ar pour l'enfant ---------- */
  const CAT = {
    'add-retenue': { nom: 'Retenue oubliée dans l\'addition', conseil: `Demandez-lui d'écrire la retenue dans la case jaune avant de passer à la colonne suivante, et de la barrer quand ${TH.il} l'a ajoutée.`,
      fr: v => (!v.fin ? `Dans la colonne des ${RF[v.i]}, une retenue attend en haut : ${v.x} + ${v.y} + 1 = ${v.x + v.y + 1}.` : `La dernière retenue s'écrit aussi : c'est le 1 des ${RF[v.i]}, tout à gauche.`),
      ar: v => (!v.fin ? `في منزلة ${RA[v.i]}، الاحتفاظ 1 ينتظر في الأعلى : ${X(`${v.x} + ${v.y} + 1 = ${v.x + v.y + 1}`)}.` : `أكتب الاحتفاظ الأخير أيضًا : هو 1 في منزلة ${RA[v.i]}، على اليسار.`) },
    'add-colle': { nom: 'Somme entière écrite dans une seule colonne', conseil: 'Rappelez la règle : un seul chiffre par case. Avec 15, on écrit 5 et on garde 1 dizaine pour la colonne suivante.',
      fr: v => `Un seul chiffre par case : ${v.x} + ${v.y} = ${v.x + v.y}, j'écris ${(v.x + v.y) % 10} et je garde 1 pour les ${RF[v.i + 1]}.`,
      ar: v => `أكتب رقمًا واحدًا في كلّ منزلة : ${X(`${v.x} + ${v.y} = ${v.x + v.y}`)}، أكتب ${(v.x + v.y) % 10} وأحتفظ بـ1 لمنزلة ${RA[v.i + 1]}.` },
    'add-trop': { nom: 'Retenue ajoutée sans raison', conseil: 'Faites-lui dire la somme de la colonne : moins de 10, pas de retenue.',
      fr: v => `Dans la colonne des ${RF[v.i]}, la somme est plus petite que 10 : pas de retenue à garder.`, ar: v => `في منزلة ${RA[v.i]}، المجموع أصغر من 10 : لا يوجد احتفاظ.` },
    'add-aligne': { nom: 'Nombres mal alignés', conseil: 'Faites-lui poser l\'opération sur du papier quadrillé, en commençant par écrire les unités sous les unités.',
      fr: () => 'Les unités se placent sous les unités, puis les dizaines sous les dizaines. Je commence par la droite.', ar: () => 'أضع الآحاد تحت الآحاد، ثمّ العشرات تحت العشرات. أبدأ من اليمين.' },
    signe: { nom: 'Signe de l\'opération mal lu', conseil: `Avant de calculer, ${TH.il} entoure le signe et dit à voix haute le nom de l'opération.`,
      fr: v => `Je regarde bien le signe avant de commencer : ici, c'est une ${NOM_OP[v.op][0]}.`, ar: v => `أنظر جيّدًا إلى العلامة قبل أن أبدأ : هنا عمليّة ${NOM_OP[v.op][1]}.` },
    'sub-inverse': { nom: 'Soustraction retournée (le petit chiffre enlevé du grand)', conseil: 'C\'est l\'erreur la plus courante. Reprenez la règle : quand le chiffre du haut est plus petit, on ajoute dix en haut et 1 en bas dans la colonne suivante. La leçon animée de la soustraction la montre pas à pas.',
      fr: v => `Dans la colonne des ${RF[v.i]}, ${v.t} est plus petit que ${v.s}, et je garde le même ordre : j'ajoute dix en haut, ${v.t + 10} − ${v.s} = ${v.t + 10 - v.s}, puis 1 en bas dans la colonne suivante.`,
      ar: v => `في منزلة ${RA[v.i]}، ${v.t} أصغر من ${v.s}، ولا أبدّل الترتيب : أضيف عشرة في الأعلى، ${X(`${v.t + 10} − ${v.s} = ${v.t + 10 - v.s}`)}، ثمّ أضيف 1 في الأسفل في المنزلة الموالية.` },
    'sub-zero': { nom: 'Zéro en haut dans une soustraction', conseil: 'Travaillez deux ou trois soustractions avec des zéros (3 000 − 1 245) : 0 devient 10, et on ajoute 1 en bas à chaque fois.',
      fr: v => `Dans la colonne des ${RF[v.i]}, j'ai 0 en haut : j'ajoute dix, 10 − ${v.s} = ${10 - v.s}, puis 1 en bas dans la colonne suivante.`,
      ar: v => `في منزلة ${RA[v.i]}، عندي 0 في الأعلى : أضيف عشرة، ${X(`10 − ${v.s} = ${10 - v.s}`)}، ثمّ أضيف 1 في الأسفل في المنزلة الموالية.` },
    'sub-retenue': { nom: 'Retenue oubliée dans la soustraction', conseil: `Dès que ${TH.il} ajoute dix en haut, ${TH.il} écrit tout de suite le 1 dans la case jaune du bas, avant même de soustraire.`,
      fr: v => `Dans la colonne des ${RF[v.i]}, la retenue 1 attend en bas : ${v.b} et 1 font ${v.b + 1}. C'est ${v.b + 1} que je soustrais.`,
      ar: v => `في منزلة ${RA[v.i]}، الحَمل 1 ينتظر في الأسفل : ${X(`${v.b} + 1 = ${v.b + 1}`)}. أطرح ${v.b + 1}.` },
    'sub-trop': { nom: 'Retenue ajoutée sans raison dans la soustraction', conseil: 'Faites-lui comparer les deux chiffres avant chaque colonne : si celui du haut suffit, rien à ajouter.',
      fr: v => `Dans la colonne des ${RF[v.i]}, ${v.t} suffit pour enlever ${v.s} : je n'ajoute pas dix, donc pas de retenue ensuite.`,
      ar: v => `في منزلة ${RA[v.i]}، ${v.t} يكفي لأطرح ${v.s} : لا أضيف عشرة، إذن لا يوجد حَمل بعدها.` },
    'mul-retenue': { nom: 'Retenue oubliée dans la multiplication', conseil: 'Même geste que pour l\'addition : la retenue s\'écrit en petit en haut, et se barre une fois ajoutée.',
      fr: v => `Dans la colonne des ${RF[v.i]} : ${v.d} × ${v.b} = ${v.d * v.b}, puis j'ajoute la retenue ${v.c} : ${v.d * v.b + v.c}.`,
      ar: v => `في منزلة ${RA[v.i]} : ${X(`${v.d} × ${v.b} = ${v.d * v.b}`)}، ثمّ أضيف الاحتفاظ ${v.c} : ${v.d * v.b + v.c}.` },
    'mul-avant': { nom: 'Retenue ajoutée avant de multiplier', conseil: 'Faites-lui dire l\'ordre à chaque colonne : « je multiplie, puis j\'ajoute la retenue ».',
      fr: v => `Je multiplie d'abord, j'ajoute la retenue après : ${v.d} × ${v.b} = ${v.d * v.b}, puis ${v.d * v.b} + ${v.c} = ${v.d * v.b + v.c}.`,
      ar: v => `أضرب أوّلًا، ثمّ أضيف الاحتفاظ : ${X(`${v.d} × ${v.b} = ${v.d * v.b}`)}، ثمّ ${X(`${v.d * v.b} + ${v.c} = ${v.d * v.b + v.c}`)}.` },
    'mul-copie': { nom: 'Un chiffre recopié au lieu d\'être multiplié', conseil: `Demandez-lui de tracer une flèche du multiplicateur vers chaque chiffre du nombre du haut : ${TH.il} voit s'il en manque une.`,
      fr: v => `Chaque chiffre du haut se multiplie, celui des ${RF[v.i]} aussi : ${v.d} × ${v.b} = ${v.d * v.b}.`, ar: v => `أضرب كلّ أرقام العدد الأعلى، ورقم ${RA[v.i]} أيضًا : ${X(`${v.d} × ${v.b} = ${v.d * v.b}`)}.` },
    'mul-zero': { nom: 'Multiplier zéro', conseil: 'Parlez en paquets : 4 boîtes avec 0 bonbon, combien de bonbons ? Zéro.',
      fr: v => `${v.b} fois zéro, cela fait zéro : 0 × ${v.b} = 0.${v.c ? ` J'écris seulement la retenue ${v.c}.` : ''}`, ar: v => `${X(`0 × ${v.b} = 0`)} : الصّفر مهما ضربته يبقى صفرًا.${v.c ? ` أكتب الاحتفاظ ${v.c} فقط.` : ''}` },
    'mul-table': { nom: 'Résultat voisin dans la table', conseil: `La table est presque sue. Deux minutes par jour sur les produits manqués suffisent, en partant d'un résultat que ${TH.il} connaît.`, fr: v => table(v, false), ar: v => table(v, true) },
    zeros: { nom: 'Nombre de zéros', conseil: 'Faites-lui compter les zéros avant d\'écrire : × 10, un zéro ; × 100, deux ; × 1 000, trois.',
      fr: () => 'Je compte les zéros avant d\'écrire : dix en a 1, cent en a 2, mille en a 3.', ar: () => 'أعدّ الأصفار قبل أن أكتب : العشرة لها صفر واحد، والمئة صفران، والألف ثلاثة أصفار.' },
    compense: { nom: 'Astuce du +9 ou du −9 à moitié faite', conseil: 'Avec des pièces : pour donner 9, je donne 10 et on me rend 1.',
      fr: v => (v.op === '+' ? `J'ajoute ${v.b + 1}, c'est 1 de trop : à la fin, j'enlève 1.` : `J'enlève ${v.b + 1}, c'est 1 de trop : à la fin, je rends 1.`),
      ar: v => (v.op === '+' ? `أضيف {${v.b + 1}}، وهذا أكثر بـ1 : في النّهاية أطرح 1.` : `أطرح {${v.b + 1}}، وهذا أكثر بـ1 : في النّهاية أضيف 1.`) },
    complement: { nom: 'Dizaine ou centaine de trop dans un complément', conseil: `Faites-lui avancer par étapes sur une droite : 750, puis 800, puis 1 000. Et vérifier en additionnant.`,
      fr: v => (v.etape ? `J'avance par étapes : {${v.a}} + {${v.etape - v.a}} = {${v.etape}}, puis {${v.etape}} + {${v.c - v.etape}} = {${v.c}}.` : `Je vérifie en additionnant : {${v.a}} + {${v.g}} = {${v.a + v.g}}, et je cherche {${v.c}}.`),
      ar: v => (v.etape ? `أتقدّم خطوةً خطوة : ${X(`{${v.a}} + {${v.etape - v.a}} = {${v.etape}}`)}، ثمّ ${X(`{${v.etape}} + {${v.c - v.etape}} = {${v.c}}`)}.` : `أتثبّت بالجمع : ${X(`{${v.a}} + {${v.g}} = {${v.a + v.g}}`)}، وأنا أبحث عن {${v.c}}.`) },
    manque: { nom: 'Nombre manquant trouvé avec la mauvaise opération', conseil: `Faites-lui remettre sa réponse à la place du trou et relire l'égalité : ${TH.il} verra seul${TH.e} si elle tombe juste.`,
      fr: v => (v.retour ? `Je reviens en arrière : il reste {${v.c}}, et {${v.b}} étaient partis. Je les remets ensemble.` : `Je remets mon nombre dans le trou pour vérifier : ${v.verif}, et je cherche {${v.c}}.`), ar: v => (v.retour ? `أرجع إلى الوراء : بقي {${v.c}}، وذهب {${v.b}}. أجمعهما.` : `أضع العدد في الفراغ لأتثبّت : ${X(v.verif)}، وأنا أبحث عن {${v.c}}.`) },
    calcul: { nom: 'Petit écart de calcul', conseil: 'La méthode est comprise. Il reste à recompter tranquillement, ou à vérifier par l\'opération inverse.',
      fr: v => (v.i ? `La méthode est bonne. Je recompte seulement la colonne des ${RF[v.i]}.` : 'La méthode est bonne. Je recompte seulement les unités.'), ar: v => `الطّريقة جيّدة. أعيد فقط حساب منزلة ${RA[v.i]}.` },
    'nb-zero': { nom: 'Zéro oublié ou mal placé dans un nombre', conseil: 'Dessinez un tableau milliers, centaines, dizaines, unités : une colonne vide se remplit avec un 0.',
      fr: v => `${v.D.map(([c, i]) => `${c} ${c > 1 ? RF[i] : RF[i].replace(/s$/, '')}`).join(', ')}. Le zéro garde la place de la colonne vide.`, ar: v => `${v.D.map(([c, i]) => `${RA[i]} : ${c}`).join('، ')}. الصّفر يحرس المنزلة الفارغة.` },
    'nb-colle': { nom: 'Nombre écrit comme on l\'entend', conseil: '« Trois mille cinquante » s\'écrit 3 050, pas 3 000 50. Le tableau des colonnes aide : un seul chiffre par case.',
      fr: v => `Un seul chiffre par colonne : ${v.D.map(([c, i]) => `${c} en ${RF[i]}`).join(', ')}.`, ar: v => `رقم واحد في كلّ منزلة. ${v.D.map(([c, i]) => `${RA[i]} : ${c}`).join('، ')}.` },
    'nb-ordre': { nom: 'Bons chiffres, dans un autre ordre', conseil: 'Faites-lui relire le nombre à voix haute après l\'avoir écrit, en montrant chaque colonne.',
      fr: v => `Tous les chiffres sont là. Je vérifie leur place : ${v.D.map(([c, i]) => `${c} en ${RF[i]}`).join(', ')}.`, ar: v => `كلّ الأرقام موجودة. أتثبّت من مكانها. ${v.D.map(([c, i]) => `${RA[i]} : ${c}`).join('، ')}.` },
    'nb-chiffre': { nom: 'Chiffre, nombre ou valeur d\'une colonne', conseil: 'Dans 3 529 : le chiffre des centaines est 5, sa valeur est 500, et il y a 35 centaines en tout (des paquets de cent). Reprenez avec un nombre de la maison.',
      fr: () => 'Le chiffre est celui de la colonne. Sa valeur compte ses zéros. Et le nombre de centaines, c\'est tous les paquets de cent : dans {3529}, 5, puis {500}, puis 35.', ar: () => 'الرّقم هو المكتوب في المنزلة، وقيمته تحسب الأصفار، وعدد المئات هو كلّ المئات الكاملة. في {3529} : الرّقم 5، وقيمته {500}، وعدد المئات 35.' },
    'nb-colonne': { nom: 'Colonne confondue avec une autre', conseil: 'Faites-lui nommer les colonnes en partant de la droite, en posant le doigt sur chaque chiffre.',
      fr: () => 'Je nomme les colonnes en partant de la droite : unités, dizaines, centaines, milliers.', ar: () => 'أسمّي المنازل من اليمين : الآحاد، العشرات، المئات، الآلاف.' },
    'nb-suite': { nom: 'Passage à la centaine ou au millier voisin', conseil: 'Comptez ensemble à voix haute autour du passage : 3 998, 3 999, 4 000, 4 001, dans les deux sens.',
      fr: () => 'Je compte autour du passage : {3998}, {3999}, {4000}, {4001}. Juste après, c\'est 1 de plus ; juste avant, 1 de moins.', ar: () => `أعدّ حول الألف : ${X('{3998}')}، ${X('{3999}')}، ${X('{4000}')}، ${X('{4001}')}. مباشرةً بعد : 1 أكثر. مباشرةً قبل : 1 أقلّ.` },
    'nb-grand': { nom: 'Former le plus grand nombre', conseil: 'Avec des étiquettes de chiffres : le plus grand chiffre va dans la colonne qui vaut le plus, à gauche.',
      fr: () => 'Le plus grand chiffre va tout à gauche, là où il vaut le plus. Les zéros viennent à la fin.', ar: () => 'أضع أكبر رقم على اليسار، حيث قيمته أكبر. والأصفار في الأخير.' },
    'cmp-sens': { nom: 'Signes < et > échangés', conseil: 'Faites-lui lire la comparaison à voix haute, de gauche à droite : « 4 205 est plus petit que 4 250 ».',
      fr: () => 'Le côté ouvert du signe regarde le plus grand nombre. Je compare d\'abord les milliers, puis les centaines, puis les dizaines.', ar: () => 'الجهة المفتوحة من العلامة تنظر إلى العدد الأكبر. أقارن الآلاف أوّلًا، ثمّ المئات، ثمّ العشرات.' },
    'cmp-egal': { nom: 'Égalité non vue, ou vue trop vite', conseil: 'Demandez-lui de calculer les deux côtés avant de choisir le signe.',
      fr: () => 'Je calcule les deux côtés jusqu\'au dernier chiffre, puis je compare.', ar: () => 'أحسب الجهتين إلى آخر رقم، ثمّ أقارن.' },
    'sens-signes': { nom: 'Nombre de fois mal compté', conseil: 'Faites-lui pointer chaque nombre en comptant : 6 + 6 + 6 + 6, c\'est 4 fois 6 (il y a pourtant 3 signes +).',
      fr: () => 'Je compte combien de fois le nombre est écrit, en le montrant du doigt. Les signes + ne se comptent pas.', ar: () => `أعدّ كم مرّةً كُتب العدد، وأشير إليه بإصبعي. لا أعدّ علامات ${X('+')}.` },
    'sens-plus': { nom: 'Addition répétée non reliée à la multiplication', conseil: 'Avec des objets : 4 assiettes de 6 dattes. « 4 fois 6 » compte des assiettes et des dattes, alors que 4 + 6 les mélange.',
      fr: () => 'Un nombre répété plusieurs fois : c\'est une multiplication. Le nombre de fois, puis le nombre répété.', ar: () => 'عدد يتكرّر عدّة مرّات : هذا ضرب. أكتب عدد المرّات، ثمّ العدد الذي يتكرّر.' }
  };

  /* ---------- les opérations refaites comme un enfant : toutes les erreurs possibles, colonne par colonne ---------- */
  // colonne(i, retenue) -> [[chiffre écrit, retenue suivante, null ou { id, ... }], ...] ; rend l'erreur (la première) qui mène à g.
  // Un enfant refait la même erreur à chaque colonne : une seule sorte d'erreur passe avant un mélange.
  const sorte = e => (e.id === 'sub-zero' ? 'sub-inverse' : e.id), poids = errs => 10 * new Set(errs.map(sorte)).size + errs.length;
  function refaire(n, colonne, g, max) {
    let mieux = null;
    (function va(i, c, val, errs) {
      if (errs.length > max || (mieux && poids(errs) >= poids(mieux))) return;
      if (i === n) { if (val + c * 10 ** n === g && errs.length) mieux = errs; return; }
      colonne(i, c, i === n - 1).forEach(([d, r, e]) => va(i + 1, r, val + d * 10 ** i, e ? errs.concat(e) : errs));
    })(0, 0, 0, []);
    return mieux && mieux[0];
  }
  const add = (a, b, g) => { const n = Math.max(L10(a), L10(b));
    // La colonne en plus reçoit la dernière retenue.
    return refaire(n + 1, (i, c) => { const x = ch(a, i), y = ch(b, i), s = x + y + c, L = [[s % 10, s > 9 ? 1 : 0, null]];
      if (c) L.push([(x + y) % 10, x + y > 9 ? 1 : 0, { id: 'add-retenue', i, x, y, fin: i === n }]);
      if (s <= 9 && i < n - 1) L.push([s, 1, { id: 'add-trop', i }]);
      return L; }, g, n); };
  const sub = (a, b, g) => { const n = Math.max(L10(a), L10(b));
    return refaire(n, (i, c, fin) => { const t = ch(a, i), y = ch(b, i), F = s => {
      if (t >= s) return [[t - s, 0, null]].concat(fin ? [] : [[t - s, 1, { id: 'sub-trop', i, t, s }]]);
      if (fin) return [];
      const L = [[t + 10 - s, 1, null], [s - t, 0, { id: t ? 'sub-inverse' : 'sub-zero', i, t, s }]]; if (!t) L.push([0, 0, { id: 'sub-zero', i, t, s }]); return L.filter(x => x[0] < 10); };
      return F(y + c).concat(c ? F(y).map(([d, r, e]) => [d, r, [{ id: 'sub-retenue', i, b: y }].concat(e || [])]) : []); }, g, n); };
  const mul = (a, b, g) => { const n = L10(a);
    const col = tables => (i, c, fin) => { const d = ch(a, i), ecrit = (p, e) => (fin ? [p % 10, Math.floor(p / 10), e] : [p % 10, Math.floor(p / 10), e]), L = [ecrit(d * b + c, null)];
      if (c) L.push(ecrit(d * b, { id: 'mul-retenue', i, d, b, c }));
      if (c && d) L.push(ecrit((d + c) * b, { id: 'mul-avant', i, d, b, c }));
      if (!d) L.push(ecrit(b + c, { id: 'mul-zero', i, b, c }));
      if (i && d) L.push(ecrit(d + c, { id: 'mul-copie', i, d, b }));
      if (tables && d > 1) [d * b - b, d * b + b, d * b - d, d * b + d].forEach(p => L.push(ecrit(p + c, { id: 'mul-table', x: d, y: b })));
      return L; };
    return refaire(n, col(false), g, n) || refaire(n, col(true), g, 1); };

  const exact = (a, op, b) => (op === '+' ? a + b : op === '-' ? a - b : a * b);
  function ecart(vrai, g) { const d = Math.abs(vrai - g); for (let i = 0; i < 4; i++) if (d === 10 ** i || d === 2 * 10 ** i) return { id: 'calcul', i }; return null; }
  function operation(a, op, b, g, pose) {
    const vrai = exact(a, op, b);
    if (!pose && op !== '×' && b % 10 === 9 && [1, 2].includes(op === '+' ? g - vrai : vrai - g)) return { id: 'compense', op, b };
    if (op === '×') {
      if (a > 0 && b > 0 && g !== vrai && (g * 10 === vrai || g * 100 === vrai || g * 1000 === vrai || g === vrai * 10 || g === vrai * 100) && (a % 10 === 0 || b % 10 === 0)) return { id: 'zeros' };
      if (g === a + b) return { id: 'signe', op };
      if (a < 10 && b < 10) return [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]].some(([x, y]) => x * y === g) ? { id: 'mul-table', x: a, y: b } : Math.abs(g - vrai) <= 2 ? { id: 'calcul', i: 0 } : null;
      return b < 10 ? mul(a, b, g) : a < 10 ? mul(b, a, g) : null;
    }
    if (g === exact(a, op === '+' ? '-' : '+', b)) return { id: 'signe', op };
    if (op === '+') {
      const r = add(a, b, g); if (r) return r;
      const n = Math.max(L10(a), L10(b)); let colle = '', i0 = -1; for (let i = 0; i < n; i++) { const s = ch(a, i) + ch(b, i); if (s > 9 && i0 < 0) i0 = i; colle = s + colle; }
      if (i0 >= 0 && +colle === g) return { id: 'add-colle', i: i0, x: ch(a, i0), y: ch(b, i0) };
      if (L10(a) !== L10(b)) { const [G, P] = a > b ? [a, b] : [b, a], k = L10(G) - L10(P); if (Array.from({ length: k }, (_, j) => G + P * 10 ** (j + 1)).includes(g)) return { id: 'add-aligne' }; }
    } else { const r = sub(a, b, g); if (r) return r; }
    return ecart(vrai, g);
  }
  // Nombre à écrire (composition, lecture, conversion simple).
  function numeration(vrai, g) {
    const s = String(vrai), t = String(g), nz = x => x.replace(/0/g, ''); if (vrai < 10 || !g) return null;
    const D = decompose(vrai), parts = D.filter(([c]) => c);
    if (L10(vrai) > 1 && (t.replace(/0+$/, '') === s.replace(/0+$/, '')) && nz(s).length === 1) return { id: 'zeros' };
    if (parts.length > 1 && t === parts.map(([c, i]) => c * 10 ** i).join('')) return { id: 'nb-colle', D };
    if (vrai > 99 && nz(s) === nz(t)) return { id: 'nb-zero', D };
    if (vrai > 99 && [...s].sort().join() === [...t].sort().join()) return { id: 'nb-ordre', D };
    return null;
  }

  const nue = q => String(q || '').replace(/[{}\s\u2066\u2069\u202F\u00A0]/g, '').replace(/−/g, '-');
  const maths = ex => ex.type === 'vertical' || ((ex.kind === 'maths' || ex.kind === 'defi') && ex.type === 'number') || (ex.kind === 'maths' && ex.type === 'choice');
  // Ce module explique les nombres et les calculs. La question en fait-elle partie ?
  function concerne(ex, it) {
    if (!maths(ex)) return false; if (ex.type === 'vertical' || it.err) return true;
    if (ex.type === 'choice') return it.opts.includes('>') && /^[\d+]+…[\d+]+$/.test(nue(it.q));
    return /^[\d+×=_-]+$/.test(nue(it.q)) || !!it.nombre;
  }
  function reconnaitre(ex, it, donne) {
    if (!concerne(ex, it)) return null;
    const dite = it.err && it.err[ex.type === 'number' ? J.parseNum(donne) : donne];
    if (dite) return typeof dite === 'string' ? { id: dite } : Object.assign({}, dite);
    if (ex.type === 'choice') return donne === '' ? null : it.opts.includes('>') ? { id: donne === '=' || it.a === '=' ? 'cmp-egal' : 'cmp-sens' } : null;
    const g = J.parseNum(donne); if (g == null) return null;
    if (ex.type === 'vertical') return g === J.compute(it) ? null : operation(it.a, it.op || '+', it.b, g, true) || numeration(J.compute(it), g);
    if (g === it.a) return null;
    const q = nue(it.q); let m;
    if ((m = /^(\d+)([+×-])(\d+)=(?:__)?$/.exec(q))) { const [a, op, b] = [+m[1], m[2], +m[3]];
      if (op === '+' && a % 1000 === 0 && b < 1000 && b) return numeration(it.a, g) || operation(a, op, b, g); // 3000 + 50 : on compose un nombre
      return operation(a, op, b, g) || numeration(it.a, g); }
    if ((m = /^(\d+)([+×-])__=(\d+)$/.exec(q)) || (m = /^(\d+)=(\d+)([+×-])__$/.exec(q))) {
      const [a, op, c] = m[0].endsWith('__') ? [+m[2], m[3], +m[1]] : [+m[1], m[2], +m[3]];
      if (op === '×') { const x = c / a; return Math.abs(g - x) === 1 ? { id: 'mul-table', x: a, y: x } : numeration(it.a, g); }
      if (op === '+') {
        if (g === a + c) return { id: 'manque', verif: `{${a}} + {${g}} = {${a + g}}`, c };
        if ([10, 100, 110, 1000, 1100, 1110].includes(g - it.a) && c % 100 === 0) { const pas = a % 100 ? 100 : 1000, e = Math.ceil(a / pas) * pas; return { id: 'complement', a, g, c, etape: e > a && e < c ? e : 0 }; }
        return numeration(it.a, g) || ecart(it.a, g);
      }
      return null;
    }
    if ((m = /^__([+-])(\d+)=(\d+)$/.exec(q))) { const [op, b, c] = [m[1], +m[2], +m[3]]; if (g === Math.abs(exact(c, op, b))) return op === '-' ? { id: 'manque', retour: 1, b, c } : { id: 'manque', verif: `{${g}} + {${b}} = {${g + b}}`, c }; return numeration(it.a, g); }
    if (/^\d+(\+\d+){2,}=$/.test(q)) { const P = q.slice(0, -1).split('+').map(Number); if (new Set(P).size > 1) return numeration(it.a, g); return P.length < 10 && Math.abs(g - it.a) === P[0] ? { id: 'sens-signes' } : g === P[0] + P.length ? { id: 'sens-plus' } : Math.abs(g - it.a) <= 2 ? { id: 'calcul', i: 0 } : null; }
    return it.nombre ? numeration(it.a, g) : null;
  }

  const indice = (err, ar) => (err && CAT[err.id] ? rich(CAT[err.id][ar ? 'ar' : 'fr'](err)).replace(/\u2066(.*?)\u2069/g, '<span class="eq" dir="ltr">$1</span>') : '');
  const nom = err => (err && CAT[err.id] ? CAT[err.id].nom : '');

  /* ---------- zone parent. L : [{ d, id ('' si non reconnue), q, given, exp }], les 30 derniers jours ---------- */
  function carte(L) {
    const par = {}; L.filter(x => CAT[x.id]).forEach(x => { (par[x.id] = par[x.id] || []).push(x); });
    const T = Object.entries(par).map(([id, l]) => ({ id, l: l.sort((a, b) => (a.d < b.d ? -1 : 1)) })).sort((a, b) => b.l.length - a.l.length || (a.l[a.l.length - 1].d < b.l[b.l.length - 1].d ? 1 : -1));
    const rep = T.filter(t => t.l.length > 1).slice(0, 3), une = T.filter(t => !rep.includes(t)).slice(0, 4), vues = T.reduce((n, t) => n + t.l.length, 0);
    const ex = x => { if (!x.q) return ''; const ar = /[\u0600-\u06FF]/.test(x.q); return `<bdi class="err-ex" ${ar ? 'dir="rtl" lang="ar"' : 'dir="ltr"'}>${rich(x.q)} <s>${esc(x.given)}</s> ${ar ? '←' : '→'} <b>${esc(x.exp)}</b></bdi>`; };
    return `<div class="card e-erreurs"><h3>🔎 Ce que montrent ses calculs</h3>
      ${rep.length ? `<p>Ce qui revient le plus souvent en nombres et en calcul, au premier essai, ces 30 derniers jours :</p><ol class="err-l">${rep.map(({ id, l }) => `<li><b>${esc(CAT[id].nom)}</b> <span class="tag">${l.length} fois, la dernière le ${dateCourte(l[l.length - 1].d)}</span><br>${ex(l[l.length - 1])}<p class="err-c">👉 ${esc(CAT[id].conseil)}</p></li>`).join('')}</ol>`
    : `<p>${L.length ? 'Rien ne se répète pour le moment : pas de difficulté installée en calcul.' : 'Rien à signaler pour le moment. Les explications apparaissent ici après quelques exercices de calcul.'}</p>`}
      ${une.length ? `<p>Vu aussi, à surveiller seulement : ${une.map(t => esc(CAT[t.id].nom.replace(/^./, x => x.toLowerCase()))).join(' ; ')}.</p>` : ''}
      ${L.length ? `<p class="muted small">${plural(L.length, 'réponse')} à reprendre sur la période, dont ${vues} qui ${vues > 1 ? 'correspondent' : 'correspond'} exactement à une erreur connue. C'est l'explication la plus probable, pas une certitude : demandez-lui de vous raconter comment ${TH.il} a fait.</p>` : ''}</div>`;
  }

  /* ---------- autotest : cas écrits à la main, et règles de rédaction ---------- */
  const V = (a, op, b) => [{ type: 'vertical', kind: 'maths' }, { a, b, op }], N = (q, a, plus) => [{ type: 'number', kind: 'maths' }, Object.assign({ q, a }, plus)], C = (q, a) => [{ type: 'choice', kind: 'maths' }, { q, a, opts: ['>', '<', '='] }];
  const CAS = [
    [V(1475, '+', 2368), 3733, 'add-retenue'], [V(1475, '+', 2368), 3833, 'add-retenue'], [V(47, '+', 38), 715, 'add-colle'], [V(900, '+', 300), 200, 'add-retenue'], [V(2070, '+', 2099), 4069, 'add-retenue'], [V(2456, '+', 78), 10256, 'add-aligne'], [V(1200, '+', 300), 900, 'signe'], [V(1234, '+', 1111), 2355, 'add-trop'], [V(1475, '+', 2368), 3845, 'calcul'],
    [V(52, '-', 38), 26, 'sub-inverse'], [V(52, '-', 38), 24, 'sub-retenue'], [V(4352, '-', 1728), 3436, 'sub-inverse'], [V(4352, '-', 1728), 3634, 'sub-retenue'], [V(3000, '-', 1245), 2245, 'sub-zero'], [V(3000, '-', 1245), 2000, 'sub-zero'], [V(7040, '-', 2395), 9435, 'signe'], [V(4859, '-', 1236), 3613, 'sub-trop'], [V(6000, '-', 3750), 2350, 'sub-retenue'],
    [V(425, '×', 3), 1265, 'mul-retenue'], [V(425, '×', 3), 1295, 'mul-avant'], [V(243, '×', 2), 246, 'mul-copie'], [V(205, '×', 3), 645, 'mul-zero'], [V(425, '×', 3), 428, 'signe'], [V(37, '×', 6), 216, 'mul-table'],
    [N('{7} × {6} =', 42), 48, 'mul-table'], [N('{7} × {6} =', 42), 13, 'signe'], [N('{7} × {100} =', 700), 70, 'zeros'], [N('{4} × {30} =', 120), 12, 'zeros'], [N('{6} × __ = {42}', 7), 8, 'mul-table'],
    [N('{47} + {9} =', 56), 57, 'compense'], [N('{347} − {99} =', 248), 246, 'compense'], [N('{47} − {9} =', 38), 56, 'signe'], [N('{250} + {250} =', 500), 400, 'add-retenue'],
    [N('{750} + __ = {1000}', 250), 350, 'complement'], [N('{750} + __ = {1000}', 250), 1750, 'manque'], [N('{2400} + __ = {3000}', 600), 1600, 'complement'], [N('__ − {2000} = {3000}', 5000), 1000, 'manque'],
    [N('{3000} + {50} =', 3050), 350, 'nb-zero'], [N('{3000} + {50} =', 3050), 300050, 'nb-colle'], [N('{3000} + {500} + {40} + {2} =', 3542), 3524, 'nb-ordre'], [N('ثلاثة آلاف وخمسون :', 3050, { nombre: 1 }), 3500, 'nb-zero'], [N('{3} آلاف =', 3000, { nombre: 1 }), 300, 'zeros'],
    [N('رقم المئات', 5, { err: { 35: 'nb-chiffre' } }), 35, 'nb-chiffre'], [N('6 + 6 + 6 + 6 =', 24), 18, 'sens-signes'], [N('6 + 6 + 6 + 6 =', 24), 10, 'sens-plus'],
    [C('{4205} … {4250}', '<'), '>', 'cmp-sens'], [C('{4205} … {4000} + {205}', '='), '>', 'cmp-egal'],
    // Sans explication certaine, le module se tait.
    [V(1475, '+', 2368), 9999, null], [V(52, '-', 38), 14, null], [N('{7} × {6} =', 42), 99, null], [N('ثمن الكرّاسات؟', 2700), 270, null]
  ];
  function autotest(check) {
    let n = 0; const vus = new Set();
    CAS.forEach(([[ex, it], g, id]) => { const r = reconnaitre(ex, it, String(g)); n++; check((r && r.id) === id, `Erreurs : ${it.q || it.a + it.op + it.b} répondu ${g} : ${r && r.id} au lieu de ${id}`); if (r) { vus.add(r.id); ecrit(r); } });
    function ecrit(r) { ['fr', 'ar'].forEach(l => { const t = CAT[r.id][l](r); check(t && !/undefined|NaN|null/.test(t), `Erreurs : ${r.id} (${l}) mal écrit : ${t}`); check(!/\bfaux|fausse|erreur|tromp|خطأ|أخطأ/i.test(t), `Erreurs : ${r.id} (${l}) contient un reproche`); check(l === 'fr' || /[\u0600-\u06FF]/.test(t), `Erreurs : ${r.id} sans texte arabe`); }); }
    Object.keys(CAT).forEach(id => { check(CAT[id].nom && CAT[id].conseil && CAT[id].fr && CAT[id].ar, `Erreurs : fiche ${id} incomplète`); if (!vus.has(id)) check(['nb-colonne', 'nb-suite', 'nb-grand'].includes(id) && (ecrit({ id }), true), `Erreurs : ${id} n'a pas de cas de test`); });
    // Une opération juste n'est jamais expliquée, et chaque erreur simulée est bien une autre réponse.
    for (let a = 1005; a < 9900; a += 487) for (const [op, b] of [['+', 688], ['-', 678], ['×', 6]]) { n++; check(reconnaitre(...V(a, op, b), String(exact(a, op, b))) === null, `Erreurs : réponse juste expliquée (${a} ${op} ${b})`); }
    check(/Rien à signaler/.test(carte([])) && /2 fois/.test(carte([1, 2].map(d => ({ d: `2026-12-0${d}`, id: 'sub-inverse', q: '52 − 38 =', given: '26', exp: '14' })))) && /Rien ne se répète/.test(carte([{ d: '2026-12-01', id: 'signe', q: '', given: '', exp: '' }])), 'Erreurs : carte du parent');
    return `INFO   erreurs reconnues : ${Object.keys(CAT).length} types, ${n} cas vérifiés`;
  }
  // Les identifiants annoncés par une question existent, et n'expliquent jamais la bonne réponse.
  const itemValide = it => !it.err || Object.entries(it.err).every(([k, x]) => CAT[x.id || x] && k !== String(it.a) && !/undefined|NaN/.test(CAT[x.id || x].fr(x.id ? x : {}) + CAT[x.id || x].ar(x.id ? x : {})));
  return { reconnaitre, concerne, indice, nom, carte, autotest, itemValide };
};
