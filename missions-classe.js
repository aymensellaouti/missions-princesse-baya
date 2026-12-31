/*
 * Données du jeu « Les missions de l'Princesse Baya ».
 * Source : le cahier de révision des vacances (3e année) et son corrigé. Toute modification d'un exercice
 * du cahier doit être reportée ici.
 *
 * Notation dans les textes : {4805} affiche un nombre avec espace fine insécable,
 * **gras**, « … » marque la case à remplir d'un choix, « __ » la place d'une saisie.
 *
 * Types d'exercices : number, choice, text, vertical, select, classify, order,
 * repair, reading, paper (tâche sur le cahier papier, validée par le parent).
 */
(function () {
  'use strict';

  const TEXTES = {
    A: { titre: 'Le pique-nique', lignes: [
      ["Samedi matin, Baya et Flynn préparent un pique-nique. Ils mettent dans", 11],
      ["le panier des sandwichs, des oranges et une bouteille d'eau. Aladdin", 23],
      ["arrive avec son ballon rouge. Les trois amis marchent jusqu'au jardin,", 35],
      ["près du grand olivier. Le soleil brille et les oiseaux chantent.", 46],
      ["Après le repas, ils jouent au football. Aladdin tire très fort", 57],
      ["et le ballon tombe dans la fontaine ! Flynn retire ses", 67],
      ["chaussures et entre dans l'eau froide. Il attrape le ballon et", 79],
      ["le lève comme une coupe. Tout le monde rit. Baya sort", 90],
      ["une serviette de son sac. « Heureusement que j'ai tout", 100],
      ["prévu ! » dit-elle en souriant.", 104]] },
    B: { titre: 'La fusée de Stitch', lignes: [
      ["Stitch adore les étoiles. Un dimanche, il construit une fusée en", 11],
      ["carton avec son ami Flynn. Ils peignent le corps en blanc", 22],
      ["et les ailes en rouge. Ils dessinent aussi un hublot rond", 33],
      ["pour regarder dehors. Quand la fusée est prête, Stitch la pose", 44],
      ["sur la terrasse. « Attention, dit-il, départ dans dix secondes ! »", 53],
      ["Les deux garçons comptent ensemble : dix, neuf, huit… Au", 62],
      ["mot zéro, ils lèvent la fusée très haut et courent autour", 73],
      ["de la maison en faisant un grand bruit de moteur. La", 84],
      ["petite sœur de Stitch applaudit. Elle veut être la première astronaute", 95],
      ["de la famille. Les garçons acceptent, mais elle doit d'abord mettre", 107],
      ["son casque de vélo !", 111]] },
    C: { titre: 'Le chaton perdu', lignes: [
      ["Tiana entend un petit miaulement sous l'escalier de l'immeuble. Elle se", 13],
      ["penche et découvre un chaton gris, tout mouillé et tremblant. Il", 24],
      ["porte un collier bleu avec un nom : Pistache. Tiana le", 34],
      ["prend dans ses bras et monte chez elle. Sa maman lui", 45],
      ["donne une vieille serviette et un bol d'eau fraîche. Ensuite,", 56],
      ["Tiana et son amie Baya écrivent une affiche : « Chaton", 65],
      ["gris trouvé. Il s'appelle Pistache. Appelez-nous ! » Elles collent l'affiche", 76],
      ["à l'entrée de l'immeuble. Le soir même, un vieux monsieur sonne", 89],
      ["à la porte. Il sourit en voyant le chaton endormi.", 99],
      ["« Merci, les filles ! Pistache s'était échappé ce matin. » Pour", 109],
      ["les remercier, il leur offre une boîte de chocolats.", 118]] },
    D: { titre: "La finale d'Aladdin", lignes: [
      ["Aujourd'hui, l'équipe d'Aladdin joue la finale du tournoi de l'école. Aladdin", 15],
      ["est gardien de but. Avant le match, il a un peu", 26],
      ["peur, alors Maui lui donne un conseil : « Regarde toujours", 35],
      ["le ballon, jamais les joueurs. » Le match commence. Les adversaires", 45],
      ["attaquent sans arrêt. Le grand numéro neuf tire une première fois,", 56],
      ["puis une deuxième fois. Aladdin plonge et arrête les deux tirs !", 67],
      ["À la dernière minute, Flynn récupère le ballon au milieu", 77],
      ["du terrain. Il court, dribble un défenseur et passe le ballon", 88],
      ["à Stitch. Stitch frappe fort… et marque ! Les supporters crient", 98],
      ["de joie. Aladdin soulève la coupe avec ses amis. Ce soir,", 109],
      ["il dormira avec ses gants de gardien.", 116]] },
    E: { titre: 'La lettre de Baya', lignes: [
      ["Chère Mamie, je t'écris depuis Tunis. Les vacances sont presque finies,", 12],
      ["mais nous avons bien profité. Lundi, nous sommes allés au parc", 23],
      ["du Belvédère avec Flynn et Tiana. Nous avons vu des flamants", 34],
      ["roses, des zèbres et même un vieux lion qui dormait au", 45],
      ["soleil. Mercredi, j'ai aidé Papa à préparer un couscous au poisson.", 57],
      ["J'ai épluché les carottes toute seule ! Le soir, nous avons", 68],
      ["joué aux cartes et j'ai gagné trois fois. Demain, je dois", 80],
      ["ranger ma chambre et préparer mon cartable, car l'école recommence lundi.", 92],
      ["Tu me manques beaucoup. J'ai hâte de venir chez toi pendant", 104],
      ["les vacances de printemps. Je t'embrasse très fort. Baya", 114]] }
  };

  const EQUIPE = {
    aziz:    { nom: 'Aladdin',    emoji: '⚽', role: 'gardien de but' },
    youssef: { nom: 'Maui', emoji: '🐢', role: 'ami des animaux' },
    yassine: { nom: 'Stitch', emoji: '🚀', role: 'fou des étoiles' },
    baya:    { nom: 'Baya',    emoji: '🧺', role: 'prévoit tout' },
    sandra:  { nom: 'Tiana',  emoji: '🐱', role: 'curieuse' }
  };

  const REGLES = [
    "**1. Je lis TOUTE la consigne** et je repère les verbes d'action (recopie, souligne, entoure, calcule…). Un agent pressé tombe dans les pièges !",
    "**2. Je fais la preuve de mes calculs.** Une soustraction se vérifie avec une addition : {4805} − {2370} = {2435} car {2435} + {2370} = {4805} ✔",
    "**3. Je relis mes phrases avec MAPA :** **M**ajuscule au début · **A**ccords (les → s, une → e) · **P**oint à la fin · **A**vant de rendre, je relis mot par mot."
  ];

  const GRADES = [
    { min: 0,  nom: 'Apprenti' },
    { min: 10, nom: 'Agent junior' },
    { min: 20, nom: 'Agent confirmé' },
    { min: 30, nom: 'Agent spécial' },
    { min: 50, nom: 'Agent d\'élite' }
  ];

  // Soustraction par compensation (méthode de la classe) : retenue écrite en bas.
  const AIDE_SOUSTRACTION = "💡 عِنْدَمَا لَا أَسْتَطِيعُ أَنْ أَطْرَحَ، أُضِيفُ عَشَرَةً إِلَى الرَّقْمِ الْأَعْلَى، وَأَكْتُبُ الزِّيَادَةَ 1 تَحْتَ الرَّقْمِ الْأَسْفَلِ فِي الْمَنْزِلَةِ الْمُوَالِيَةِ، ثُمَّ أُضِيفُهَا إِلَيْهِ قَبْلَ أَنْ أَطْرَحَ.";
  const AIDE_LONGUEURS = "💡 {1} م = {10} دسم = {100} صم · {1} دسم = {10} صم · لأجد النّصف أقسم على 2، ولأجد الرّبع أقسم على 4";
  const AIDE_ACCORDS = "Une, la → le mot qui suit prend souvent un **-e**. Des, les, deux, quatre → les mots qui suivent prennent souvent un **-s**.";
  const AIDE_MAPA = "Je relis avec **MAPA** : Majuscule · Accords · Point · Avant de rendre, je relis mot par mot.";

  const HISTOIRE_TORTUE = "Ce matin, Maui se promène avec son père. Ils voient une petite tortue au milieu du chemin. Une voiture arrive : le père lui fait signe de s'arrêter. Maui prend doucement la tortue et la pose dans l'herbe, près du ruisseau. Sa sœur Tiana se moque de lui : « Tu as peur pour une tortue ? Elle est si lente ! » Maui ne répond pas. Le soir, Tiana cherche partout son bracelet perdu. Maui l'aide pendant une heure. Ils le retrouvent enfin… près du ruisseau, à côté de la tortue qui dort sur une pierre. Tiana sourit : « Finalement, ta tortue nous a montré le chemin ! »";

  // Mini-question « Qu'est-ce qu'on te demande ? » posée après la lecture d'un problème.
  // Les deux mauvais choix sont des données déjà fournies par l'énoncé : l'enfant doit
  // distinguer ce qu'on lui DONNE de ce qu'on lui DEMANDE (piège fréquent des problèmes).
  const QUOI = 'مَاذَا يُطْلَبُ مِنِّي أَنْ أَجِدَ؟';

  const PRONOMS_AR =['لعبتُ', 'لعبتَ', 'لعبتِ', 'لعبَ', 'لعبتْ', 'لعبنا'];
  const QUI_AR = ['أنا', 'أنتَ', 'أنتِ', 'هو', 'هي', 'نحن'];
  // Chaque mauvaise réponse est la forme d'un autre pronom : on le dit à l'enfant (moteur-missions/erreurs-langues.js).
  const erreursPronom = k => Object.fromEntries(PRONOMS_AR.map((f, j) => [f, { id: 'ar-pronom', f, qui: QUI_AR[j], p: QUI_AR[k], a: PRONOMS_AR[k] }]).filter((x, j) => j !== k));
  const enER = v => { const b = v.slice(0, -2); return [b + 'e', b + 'es', b + 'e', b + (/g$/.test(b) ? 'eons' : 'ons'), b + 'ez', b + 'ent']; };
  const COMPARER = { '>': '> أكبر', '<': '< أصغر', '=': '= يساوي' };
  const DEFINITIONS = [
    'les bandes noires et blanches du zèbre',
    'les ongles pointus du lion',
    'les longs poils autour de la tête du lion',
    'les marques brunes sur la peau de la girafe',
    'les poils qui couvrent le corps d\'un animal'
  ];

  const MISSIONS = [
    /* ===================== MISSION 1 ===================== */
    {
      id: 1, titre: 'Le trésor du souk', lieu: '🏺', guide: 'aziz',
      gadget: { emoji: '🔦', nom: 'Lampe de poche' },
      briefing: "Princesse Baya ! Un trésor est caché au fond du souk. Pour ouvrir le coffre, il faut des soustractions justes… et vérifiées par la preuve.",
      exercices: [
        { type: 'vertical', kind: 'maths', rtl: true, titre: 'الْحِسَابُ : أَحْسُبُ ثُمَّ أَتَثَبَّتُ',
          consigne: 'أَضَعُ الْعَمَلِيَّةَ عَمُودِيًّا، ثُمَّ أَتَثَبَّتُ بِالْجَمْعِ (الْقَاعِدَةُ السِّرِّيَّةُ 2).',
          aide: AIDE_SOUSTRACTION, lecon: 'soustraction',
          items: [ { a: 4805, b: 2370, op: '-', r: 2435 }, { a: 6000, b: 3750, op: '-', r: 2250 },
                   { a: 5302, b: 1468, op: '-', r: 3834 }, { a: 7040, b: 2395, op: '-', r: 4645 } ] },
        { type: 'number', kind: 'maths', rtl: true, titre: 'مَسْأَلَةٌ : كَمْ بَقِيَ؟ كَمْ أَصْبَحَ؟',
          consigne: 'مَعَ فلين {4500} مي. اِشْتَرَى كُرَةً بِـ{2750} مي. كَمْ بَقِيَ لَهُ؟ ثُمَّ أَعْطَاهُ أَبُوهُ {1500} مي. كَمْ أَصْبَحَ مَعَهُ؟',
          question: { q: QUOI, opts: ['ثَمَنُ الْكُرَةِ', 'مَا بَقِيَ لفلين بَعْدَ الشِّرَاءِ، ثُمَّ مَا أَصْبَحَ مَعَهُ', 'الْمَالُ الَّذِي أَعْطَاهُ إِيَّاهُ أَبُوهُ'], a: 'مَا بَقِيَ لفلين بَعْدَ الشِّرَاءِ، ثُمَّ مَا أَصْبَحَ مَعَهُ' },
          items: [ { q: 'كَمْ بَقِيَ لَهُ؟', a: 1750, suffix: 'مي' }, { q: 'كَمْ أَصْبَحَ مَعَهُ؟', a: 3250, suffix: 'مي' } ],
          solution: 'بَقِيَ لفلين {4500} − {2750} = {1750} مي، ثُمَّ أَصْبَحَ مَعَهُ {1750} + {1500} = {3250} مي.' },
        { type: 'reading', kind: 'flu', texte: 'A', titre: 'Lecture chrono (1 minute)' },
        { type: 'choice', kind: 'fr', titre: 'Le zoo des étiquettes', comme: 'f-gn', consigne: 'Choisis le bon mot.',
          aide: AIDE_ACCORDS,
          items: [ { q: 'une … girafe', opts: ['grand', 'grande'], a: 'grande' },
                   { q: 'un … cou', opts: ['long', 'longue'], a: 'long' },
                   { q: 'des zèbres …', opts: ['rayé', 'rayés'], a: 'rayés' },
                   { q: 'quatre pattes …', opts: ['solide', 'solides'], a: 'solides' },
                   { q: 'une crinière …', opts: ['doré', 'dorée'], a: 'dorée' },
                   { q: 'des lions …', opts: ['fort', 'forts'], a: 'forts' } ] },
        { type: 'select', kind: 'defi', titre: 'Défi consigne (1/2)',
          consigne: '**Entoure seulement les noms d\'animaux.** Touche un mot pour l\'entourer.',
          words: ['girafe', 'table', 'gazelle', 'ballon', 'crocodile', 'buffle', 'chocolat', 'hyène'],
          a: ['girafe', 'gazelle', 'crocodile', 'buffle', 'hyène'] },
        { type: 'choice', kind: 'defi', titre: 'Défi consigne (2/2)',
          consigne: '**Parmi les animaux**, barre celui qui s\'écrit avec deux « l ».',
          items: [ { q: 'J\'ai barré : …', opts: ['girafe', 'ballon', 'gazelle', 'crocodile', 'buffle'], a: 'gazelle',
                     note: 'Piège : « ballon » a deux l mais n\'est pas un animal.', car: 'Deux conditions à la fois : c\'est un animal, **et** son nom s\'écrit avec deux « l ». La girafe et le ballon ne remplissent qu\'une seule condition.' } ] }
      ]
    },
    /* ===================== MISSION 2 ===================== */
    {
      id: 2, titre: 'La course des escargots', lieu: '🐌', guide: 'youssef',
      gadget: { emoji: '📏', nom: 'Mètre ruban' },
      briefing: "La grande course des escargots commence ! Aide-moi à mesurer qui est allé le plus loin. Attention aux mètres, décimètres et centimètres.",
      exercices: [
        { type: 'number', kind: 'maths', rtl: true, titre: 'قيس الأطوال : أحوّل',
          consigne: 'أحوّل إلى الصّنتمتر.', aide: AIDE_LONGUEURS,
          items: [ { q: 'نصف متر =', a: 50, suffix: 'صم' }, { q: 'ربع متر =', a: 25, suffix: 'صم' },
                   { q: 'نصف دسم =', a: 5, suffix: 'صم' }, { q: '{3} دسم =', a: 30, suffix: 'صم' },
                   { q: '{2} م =', a: 200, suffix: 'صم' }, { q: '{1} م و{4} دسم =', a: 140, suffix: 'صم' },
                   { q: 'نصف متر و{10} صم =', a: 60, suffix: 'صم', note: 'Piège fréquent : « نصف متر » vaut 50 صم, pas 100 (erreur typique : 110).' },
                   { q: '{50} صم ونصف دسم =', a: 55, suffix: 'صم', note: 'Piège fréquent : « نصف دسم » vaut 5 صم (erreur typique : 550).' } ] },
        { type: 'order', kind: 'maths', rtl: true, titre: 'سباق الحلزونات 🐌',
          consigne: 'في المدّة نفسها، قطع حلزون فلين نصف متر، وقطع حلزون ستيتش {45} صم، وقطع حلزون بيّة {4} دسم و{8} صم. أرتّب الحلزونات من الأسرع إلى الأبطأ (ألمس بالتّرتيب).',
          items: ['حلزون فلين', 'حلزون ستيتش', 'حلزون بيّة'],
          a: ['حلزون فلين', 'حلزون بيّة', 'حلزون ستيتش'],
          solution: 'فلين ({50} صم) ثمّ بيّة ({48} صم) ثمّ ستيتش ({45} صم).' },
        { type: 'reading', kind: 'flu', texte: 'A', relire: true, titre: 'Lecture chrono : relis le texte A et bats ton record !' },
        { type: 'choice', kind: 'fr', titre: 'Le guépard ou le gépard ?', consigne: 'Complète avec **g**, **gu** ou **ge**.',
          aide: 'Devant **e, i, y**, le **g** chante [j] : genou. Pour entendre [g] devant e ou i, j\'écris **gu** : guirlande. Pour entendre [j] devant a ou o, j\'écris **ge** : plongeon.',
          items: [ { q: 'une …irafe', opts: ['g', 'gu', 'ge'], a: 'g', car: 'J\'entends [j] devant **i** : le **g** suffit, girafe.' }, { q: 'un …épard', opts: ['g', 'gu', 'ge'], a: 'gu', car: 'J\'entends [g] devant **é** : il faut **gu**, guépard.' },
                   { q: 'une …azelle', opts: ['g', 'gu', 'ge'], a: 'g', car: 'J\'entends [g] devant **a** : le **g** suffit, gazelle.' }, { q: 'un pin…ouin', opts: ['g', 'gu', 'ge'], a: 'g', car: 'J\'entends [g] devant **o** : le **g** suffit, pingouin.' },
                   { q: 'une …itare', opts: ['g', 'gu', 'ge'], a: 'gu', car: 'J\'entends [g] devant **i** : il faut **gu**, guitare.' }, { q: 'un pi…on', opts: ['g', 'gu', 'ge'], a: 'ge', car: 'J\'entends [j] devant **o** : il faut **ge**, pigeon.' },
                   { q: 'une ba…e', opts: ['g', 'gu', 'ge'], a: 'gu', car: 'J\'entends [g] devant **e** : il faut **gu**, bague.' }, { q: 'il man…e', opts: ['g', 'gu', 'ge'], a: 'g', car: 'J\'entends [j] devant **e** : le **g** suffit, mange.' },
                   { q: 'une oran…ade', opts: ['g', 'gu', 'ge'], a: 'ge', car: 'J\'entends [j] devant **a** : il faut **ge**, orangeade.' } ] },
        { type: 'text', kind: 'defi', titre: 'Défi consigne',
          consigne: '**Écris ton prénom en lettres capitales en commençant par la dernière lettre**, puis donne la troisième lettre que tu as écrite.',
          items: [ { q: 'Mon prénom à l\'envers :', a: ['AYAB'], prenom: 'envers', mode: 'exact' },
                   { q: 'La troisième lettre écrite :', a: ['A'], prenom: 3, mode: 'nocase', court: true } ] }
      ]
    },
    /* ===================== MISSION 3 ===================== */
    {
      id: 3, titre: 'La boutique de Tiana', lieu: '🛍️', guide: 'baya',
      gadget: { emoji: '👛', nom: 'Bourse de la princesse' },
      briefing: "Ma boutique est ouverte ! Mais attention aux pièges : un prix, un reste et la monnaie rendue, ce n'est pas la même chose.",
      exercices: [
        { type: 'choice', kind: 'maths', rtl: true, titre: 'ثمن، باقٍ أو مال مُرجَع؟',
          consigne: 'أختار أمام كلّ جملة : ثمن أو باقٍ أو مال مُرجَع.',
          aide: '👑 طريقة الأميرة : ① أسطّر السّؤال ② أحيط المعطيات المفيدة بخطّ ③ أرسم ④ أحسب وأتثبّت ⑤ أجيب بجملة.',
          items: [ { q: 'اشترت تيانا قصّة بـ{3200} مي. …', opts: ['ثمن', 'باقٍ', 'مال مُرجَع'], a: 'ثمن', car: 'هذا ما تدفعه تيانا لتأخذ القصّة : هو الثّمن.' },
                   { q: 'بقي لفارس {850} مي. …', opts: ['ثمن', 'باقٍ', 'مال مُرجَع'], a: 'باقٍ', car: '«بقي» : المال الذي ما زال مع فارس، هو الباقي.' },
                   { q: 'أرجع البائع لستيتش {300} مي. …', opts: ['ثمن', 'باقٍ', 'مال مُرجَع'], a: 'مال مُرجَع', car: '«أرجع البائع» : دفع ستيتش أكثر من الثّمن، فأعاد له البائع الفرق.' } ] },
        { type: 'number', kind: 'maths', rtl: true, titre: 'مسألة ①',
          consigne: 'دفعت بيّة ورقة بـ{5000} مي لشراء دمية ثمنها {3650} مي. كم أرجع لها البائع؟',
          question: { q: QUOI, opts: ['ثمن الدّمية', 'قيمة الورقة التي دفعتها بيّة', 'المال الذي أرجعه البائع لبيّة'], a: 'المال الذي أرجعه البائع لبيّة' },
          items: [ { q: 'أرجع لها البائع', a: 1350, suffix: 'مي' } ] },
        { type: 'number', kind: 'maths', rtl: true, titre: 'مسألة ②',
          consigne: 'مع فلين {6000} مي ومع فارس {2500} مي. اشترى فلين لعبة بـ{4200} مي، واشترى فارس كتابًا بـ{2500} مي.',
          question: { q: QUOI, opts: ['ما بقي لكلّ صديق، ثمّ ما بقي لهما معًا', 'ثمن اللّعبة والكتاب معًا', 'المال الذي كان مع الصّديقين في البداية'], a: 'ما بقي لكلّ صديق، ثمّ ما بقي لهما معًا' },
          items: [ { q: 'أ) كم بقي لفلين؟', a: 1800, suffix: 'مي' }, { q: 'ب) كم بقي لفارس؟', a: 0, suffix: 'مي' },
                   { q: 'ج) كم بقي للصّديقين معًا؟', a: 1800, suffix: 'مي', note: 'Piège fréquent : ne pas additionner le prix du livre (2 500).' } ] },
        { type: 'reading', kind: 'flu', texte: 'B', titre: 'Lecture chrono (1 minute)' },
        { type: 'select', kind: 'fr', titre: 'Phrase ou pas phrase ?',
          consigne: '**Touche uniquement les suites de mots qui sont des phrases.**', aide: 'Une phrase a du sens, une majuscule et un point.',
          words: ['Le lion dort sous le baobab.', 'Girafe mange la les feuilles.', 'Mes amis jouent au ballon.', 'Aladdin court vite le chat bleu pomme.', 'Baya lit une histoire.'],
          a: ['Le lion dort sous le baobab.', 'Mes amis jouent au ballon.', 'Baya lit une histoire.'] },
        { type: 'choice', kind: 'fr', titre: 'Le bon signe', comme: 'f1-phrase', consigne: 'Ajoute le bon signe : **.** **?** ou **!**',
          items: [ { q: 'Quelle belle journée …', opts: ['.', '?', '!'], a: '!' },
                   { q: 'Où vas-tu …', opts: ['.', '?', '!'], a: '?' },
                   { q: 'Flynn mange une pomme …', opts: ['.', '?', '!'], a: '.' } ] },
        { type: 'choice', kind: 'en', titre: 'English : am, is or are?', consigne: 'Choose the right word.',
          items: [ { q: 'I … hungry.', opts: ['am', 'is', 'are'], a: 'am' },
                   { q: '… I late?', opts: ['Am', 'Is', 'Are'], a: 'Am' },
                   { q: 'Baya … happy.', opts: ['am', 'is', 'are'], a: 'is' },
                   { q: 'Aladdin and Stitch … friends.', opts: ['am', 'is', 'are'], a: 'are' },
                   { q: '… you tired?', opts: ['Am', 'Is', 'Are'], a: 'Are' } ] }
      ]
    },
    /* ===================== MISSION 4 ===================== */
    {
      id: 4, titre: "L'horloge du château", lieu: '🏰', guide: 'yassine',
      gadget: { emoji: '⌚', nom: 'Montre secrète' },
      briefing: "L'horloge du vieux château est bloquée. Pour la réparer, il faut des additions avec retenue et des minutes bien comptées.",
      exercices: [
        { type: 'vertical', kind: 'maths', rtl: true, titre: 'أجمع بالاحتفاظ',
          consigne: 'أضع العمليّة عموديًّا وأحسب.', aide: '💡 الاحتفاظ أكتبه صغيرًا فوق المنزلة الموالية، وأشطبه بعد أن أضيفه.',
          items: [ { a: 4895, b: 1712, op: '+', r: 6607, note: 'Piège fréquent : oublier la retenue des milliers.' }, { a: 2768, b: 3456, op: '+', r: 6224 },
                   { a: 1587, b: 2645, op: '+', r: 4232 }, { a: 3999, b: 1001, op: '+', r: 5000 } ] },
        { type: 'number', kind: 'maths', rtl: true, titre: '⏰ الوقت', consigne: 'كم دقيقة؟',
          items: [ { q: 'ربع ساعة =', a: 15, suffix: 'دقيقة', car: 'السّاعة 60 دقيقة. أقسمها إلى 4 أجزاء متساوية : كلّ ربع 15 دقيقة.' }, { q: 'نصف ساعة =', a: 30, suffix: 'دقيقة', car: 'السّاعة 60 دقيقة، ونصفها 30 دقيقة.' },
                   { q: 'ساعة إلّا ربعًا =', a: 45, suffix: 'دقيقة', car: 'ساعة كاملة 60 دقيقة، وينقصها ربع ساعة : أطرح 15 دقيقة.' }, { q: 'ساعة وربع =', a: 75, suffix: 'دقيقة', car: 'ساعة كاملة 60 دقيقة، وأضيف ربع ساعة : 15 دقيقة.' } ] },
        { type: 'number', kind: 'maths', rtl: true, titre: '⏰ مباراة ستيتش',
          consigne: 'بدأت مباراة ستيتش على السّاعة الرّابعة، وانتهت على السّاعة الرّابعة وخمس وأربعين دقيقة. كم دامت المباراة؟',
          question: { q: QUOI, opts: ['الوقت الذي بدأت فيه المباراة', 'كم دامت المباراة', 'الوقت الذي انتهت فيه المباراة'], a: 'كم دامت المباراة' },
          items: [ { q: 'دامت المباراة', a: 45, suffix: 'دقيقة', car: 'من الرّابعة إلى الرّابعة وخمس وأربعين دقيقة : السّاعة هي نفسها، أحسب الدّقائق فقط.' } ] },
        { type: 'choice', kind: 'ar', rtl: true, titre: 'العربيّة : أصرّف الفعل «لَعِبَ» في الماضي', consigne: 'أختار الشّكل الصّحيح.',
          items: PRONOMS_AR.map((a, k) => ({ q: `${QUI_AR[k]} …`, opts: PRONOMS_AR, a, err: erreursPronom(k) })) },
        { type: 'choice', kind: 'ar', rtl: true, titre: 'العربيّة : فلين يخاطب ماوي',
          consigne: 'قال فلين عن نفسه : «نهضتُ باكرًا ثمّ خرجتُ.» أحوّل الجملة ليخاطب فلين ماوي.',
          items: [ { q: '← …', opts: ['نهضتُ باكرًا ثمّ خرجتُ.', 'نهضتَ باكرًا ثمّ خرجتَ.', 'نهضَ باكرًا ثمّ خرجَ.'], a: 'نهضتَ باكرًا ثمّ خرجتَ.',
                     note: 'Piège fréquent : نهضتُ au lieu de نهضتَ (on s\'adresse à Maui).', car: 'أخاطب ماوي، «أنتَ» : آخر كلّ فعل تاء عليها فتحة، نهضتَ وخرجتَ.' } ] },
        { type: 'reading', kind: 'flu', texte: 'B', relire: true, titre: 'Lecture chrono : relis le texte B et bats ton record !' },
        { type: 'classify', kind: 'fr', titre: 'Qui fait l\'action ?',
          consigne: 'Stitch dessine. · Les oiseaux chantent. · Elle lit. · Mon cousin nage. · Nous jouons. · Tiana rit.<br>**Range les sujets dans le tableau** : touche un sujet, puis sa colonne.',
          cats: ['Nom propre', 'Groupe nominal', 'Pronom personnel'],
          car: ['C\'est le nom d\'une seule personne, avec une majuscule : **nom propre**.', 'Un petit mot puis un nom (les oiseaux, mon cousin) : **groupe nominal**.', 'Un petit mot qui remplace un nom (il, elle, ils, elles), ou qui désigne ceux qui parlent ou à qui l\'on parle (je, tu, nous, vous) : **pronom personnel**.'],
          items: [ { w: 'Stitch', c: 0 }, { w: 'Les oiseaux', c: 1 }, { w: 'Elle', c: 2 },
                   { w: 'Mon cousin', c: 1 }, { w: 'Nous', c: 2 }, { w: 'Tiana', c: 0 } ] },
        { type: 'choice', kind: 'fr', titre: 'Il, elle, ils ou elles ?', comme: 'f1-sujet', consigne: 'Remplace le sujet par **il, elle, ils ou elles**.',
          items: [ { q: 'Les lions dorment. → … dorment.', opts: ['Il', 'Elle', 'Ils', 'Elles'], a: 'Ils' },
                   { q: 'Baya et Tiana chantent. → … chantent.', opts: ['Il', 'Elle', 'Ils', 'Elles'], a: 'Elles' },
                   { q: 'Le zèbre court. → … court.', opts: ['Il', 'Elle', 'Ils', 'Elles'], a: 'Il' } ] }
      ]
    },
    /* ===================== MISSION 5 ===================== */
    {
      id: 5, titre: 'Expédition à Ichkeul', lieu: '🦩', guide: 'sandra',
      gadget: { emoji: '🧭', nom: 'Boussole' },
      briefing: "Expédition à Ichkeul ! Un problème en plusieurs étapes nous attend, et le carnet de l'explorateur a été abîmé par la pluie.",
      exercices: [
        { type: 'number', kind: 'maths', rtl: true, titre: 'مسألة على مراحل (مثل الامتحان)',
          consigne: 'خرج فلين وأصدقاؤه في رحلة إلى محميّة إشكل. مع فلين {3450} مي. مع ماوي {1200} مي أكثر من فلين. مع بيّة {850} مي أقلّ من فلين.',
          question: { q: 'ما أوّل شيء يُطلَب منّي أن أجده؟', opts: ['المال الذي مع فلين', 'ثمن القبّعة', 'المال الذي مع ماوي'], a: 'المال الذي مع ماوي' },
          aide: '👑 قبل أن أستعمل نتيجة في السّؤال الموالي، أتثبّت منها : خطأ واحد في البداية يُفسد كلّ المسألة !',
          items: [ { q: '① كم مع ماوي؟', a: 4650, suffix: 'مي' }, { q: '② كم مع بيّة؟', a: 2600, suffix: 'مي' },
                   { q: '③ اشترى ماوي قبّعة بـ{2900} مي. كم بقي له؟', a: 1750, suffix: 'مي' },
                   { q: '④ اشترت بيّة عصيرًا وبقي لها {1000} مي. ما ثمن العصير؟', a: 1600, suffix: 'مي' } ] },
        { type: 'paper', kind: 'maths', rtl: true, titre: '⑤ أطرح سؤالًا مناسبًا ثمّ أجيب عنه',
          taches: ['بقي لماوي {1750} مي، وبقي لبيّة {1000} مي.', 'على كرّاسي : أكتب سؤالًا يناسب هذه المعطيات، ثمّ أجيب عنه بعمليّة وبجملة.'],
          checklist: ['سؤال منطقيّ', 'عمليّة صحيحة', 'جواب بجملة'],
          solution: 'مثال : كم بقي لماوي وبيّة معًا؟ {1750} + {1000} = {2750}. بقي لهما معًا {2750} مي. (كلّ سؤال منطقيّ مقبول إذا كانت العمليّة صحيحة.)' },
        { type: 'reading', kind: 'flu', texte: 'C', titre: 'Lecture chrono (1 minute)' },
        { type: 'repair', kind: 'fr', titre: 'Répare le carnet de l\'explorateur',
          consigne: 'Ces phrases viennent d\'un carnet abîmé par la pluie. Chaque phrase cache **1 ou 2 erreurs**. **Touche un mot pour le réparer.**',
          aide: AIDE_MAPA,
          note: 'Phrases typiques des productions écrites de 3e année. À dire à l\'enfant : « les idées sont bonnes, maintenant on les rend parfaites ».',
          items: [ { s: 'Les élèves sont aller à la réserve.', a: 'Les élèves sont allés à la réserve.', car: 'Je remplace par « parti » ou « partir » : ils sont partis. J\'écris donc **-é**, et un **s** car ils sont plusieurs : **allés**.' },
                   { s: 'La girafe a une long cou.', a: 'La girafe a un long cou.', car: 'On dit **un** cou : tous les mots qui vont avec le suivent, un long cou.' },
                   { s: 'Elle a deux couleur sur son vondre.', a: 'Elle a deux couleurs sur son ventre.', car: '« Deux » annonce un pluriel : **couleurs**. Et j\'entends [an] dans **ventre**, comme dans vent.' },
                   { s: 'Le lion monge des animaux.', a: 'Le lion mange des animaux.', car: 'Je cherche l\'infinitif : **manger**, avec « an ». Le lion **mange**.' },
                   { s: 'C\'est in animal carnivaur.', a: 'C\'est un animal carnivore.', car: 'Je relis lentement : **un** animal, et **carnivore** finit comme herbivore.' },
                   { s: 'Il a quatres pattes solide.', a: 'Il a quatre pattes solides.', car: '**Quatre** ne prend jamais de s. Les pattes sont plusieurs : **solides**.' } ] },
        { type: 'paper', kind: 'fr', titre: 'À toi d\'écrire : ta visite au zoo',
          taches: ['Sur ton cahier, raconte ta visite au zoo en **4 phrases**.', 'Utilise **D\'abord**, **Ensuite**, **Puis**, **Enfin** et au moins **3 mots** de la banque :'],
          banque: ['crinière', 'rayures', 'pelage', 'taches', 'sabots', 'griffes', 'rugir', 'savane'],
          checklist: ['4 phrases', 'D\'abord, Ensuite, Puis, Enfin', 'Au moins 3 mots de la banque', 'M : majuscule au début', 'A : accords', 'P : point à la fin', 'A : relu mot par mot'],
          solution: 'Vérifier les 4 connecteurs, au moins 3 mots de la banque, une majuscule et un point par phrase.' }
      ]
    },
    /* ===================== MISSION 6 ===================== */
    {
      id: 6, titre: 'Les robots du calcul', lieu: '🤖', guide: 'yassine',
      gadget: { emoji: '🤖', nom: 'Robot calculateur' },
      briefing: "Les robots du calcul se sont réveillés. Ils comptent très vite dans leur tête : sauras-tu les suivre ?",
      exercices: [
        { type: 'number', kind: 'maths', rtl: true, titre: 'الحساب الذّهني : الرّوبوت يكمل', consigne: 'أكمل.',
          items: [ { q: '{750} + __ = {1000}', a: 250, ltr: true }, { q: '{380} + __ = {1000}', a: 620, ltr: true },
                   { q: '{65} + __ = {100}', a: 35, ltr: true }, { q: '{2400} + __ = {3000}', a: 600, ltr: true },
                   { q: 'ضعف {250} =', a: 500 }, { q: 'نصف {1000} =', a: 500 },
                   { q: 'نصف {600} =', a: 300 }, { q: 'ضعف {1500} =', a: 3000 } ] },
        { type: 'number', kind: 'maths', rtl: true, titre: '🤖 روبوت ماوي',
          consigne: 'روبوت ماوي يبدأ من {1000} : يطرح {250}، ثمّ يضيف {500}، ثمّ يطرح {125}. بأيّ عدد ينتهي؟',
          question: { q: QUOI, opts: ['العدد الذي يبدأ منه الرّوبوت', 'العدد الذي ينتهي به الرّوبوت', 'العدد الذي يضيفه الرّوبوت'], a: 'العدد الذي ينتهي به الرّوبوت' },
          items: [ { q: 'ينتهي بالعدد', a: 1125 } ],
          solution: '{1000} − {250} = {750}، ثمّ {750} + {500} = {1250}، ثمّ {1250} − {125} = {1125}.' },
        { type: 'reading', kind: 'flu', texte: 'C', relire: true, titre: 'Lecture chrono : relis le texte C et bats ton record !' },
        { type: 'select', kind: 'fr', titre: 'Infinitif ou verbe conjugué ?',
          consigne: '**Colorie les infinitifs** (on peut dire « il faut … »).',
          words: ['chanter', 'il chante', 'finir', 'nous mangeons', 'prendre', 'elles dessinent', 'j\'écris', 'courir'],
          a: ['chanter', 'finir', 'prendre', 'courir'],
          note: 'Piège fréquent : prendre « j\'écris » ou « elles dessinent » pour des infinitifs.' },
        { type: 'text', kind: 'fr', titre: 'Conjugue au présent', consigne: 'Écris le verbe conjugué.',
          aide: 'Avec **ils / elles** (ou les enfants, mes amis…), les verbes en -er finissent par **-ent**, et ce -ent ne s\'entend pas !',
          items: [ { q: 'Les oiseaux (gazouiller) __', conj: { v: 'gazouiller', F: enER('gazouiller'), i: 5 }, a: ['gazouillent'], mode: 'nocase' },
                   { q: 'Tiana et moi (jouer) __', conj: { v: 'jouer', F: enER('jouer'), i: 3 }, a: ['jouons'], mode: 'nocase' },
                   { q: 'Tu (danser) __', conj: { v: 'danser', F: enER('danser'), i: 1 }, a: ['danses'], mode: 'nocase' },
                   { q: 'Aladdin (nager) __', conj: { v: 'nager', F: enER('nager'), i: 2 }, a: ['nage'], mode: 'nocase' },
                   { q: 'Vous (chanter) __', conj: { v: 'chanter', F: enER('chanter'), i: 4 }, a: ['chantez'], mode: 'nocase' },
                   { q: 'Je (voyager) __', conj: { v: 'voyager', F: enER('voyager'), i: 0 }, a: ['voyage'], mode: 'nocase' } ] },
        { type: 'text', kind: 'en', titre: 'English : capitals and spaces', consigne: 'Write the sentence with capitals and spaces.',
          items: [ { q: 'mynameisbaya →', a: ['My name is Baya.', 'My name is Baya'], mode: 'exact' },
                   { q: 'myfriendisaladdin →', a: ['My friend is Aladdin.', 'My friend is Aladdin'], mode: 'exact' } ] }
      ]
    },
    /* ===================== MISSION 7 ===================== */
    {
      id: 7, titre: 'La tortue de Maui', lieu: '🐢', guide: 'youssef',
      gadget: { emoji: '🔍', nom: 'Loupe d\'exploratrice' },
      briefing: "La tortue de Maui a besoin de toi ! Compare les longueurs, range les animaux et lis bien son histoire.",
      exercices: [
        { type: 'choice', kind: 'maths', rtl: true, titre: 'أقارن الأطوال : > أو < أو =', consigne: 'أختار العلامة المناسبة.',
          aide: AIDE_LONGUEURS, labels: COMPARER,
          items: [ { q: 'نصف متر … {50} صم', opts: ['>', '<', '='], a: '=', car: 'أحوّل أوّلًا : نصف متر = {50} صم. الطّولان متساويان.' },
                   { q: '{3} دسم … {25} صم', opts: ['>', '<', '='], a: '>', car: 'أحوّل أوّلًا : {3} دسم = {30} صم، و{30} أكبر من {25}.' },
                   { q: 'ربع متر … {3} دسم', opts: ['>', '<', '='], a: '<', car: 'أحوّل أوّلًا : ربع متر = {25} صم، و{3} دسم = {30} صم.' },
                   { q: '{1} م … {9} دسم و{10} صم', opts: ['>', '<', '='], a: '=', car: 'أحوّل أوّلًا : {1} م = {100} صم، و{9} دسم و{10} صم = {90} + {10} = {100} صم.' },
                   { q: '{70} صم … نصف متر و{2} دسم', opts: ['>', '<', '='], a: '=', car: 'أحوّل أوّلًا : نصف متر = {50} صم، و{2} دسم = {20} صم. المجموع {70} صم.' } ] },
        { type: 'number', kind: 'maths', rtl: true, titre: 'شريط تيانا',
          consigne: 'طول شريط تيانا متر واحد. قصّت منه ربع متر. كم بقي من الشّريط بالصّنتمتر؟',
          question: { q: QUOI, opts: ['طول الشّريط كلّه', 'طول ما بقي من الشّريط بالصّنتمتر', 'طول القطعة التي قصّتها تيانا'], a: 'طول ما بقي من الشّريط بالصّنتمتر' },
          items: [ { q: 'بقي', a: 75, suffix: 'صم', car: 'متر واحد = {100} صم، وربع المتر = {25} صم. الذي بقي : {100} − {25}.' } ] },
        { type: 'classify', kind: 'ev', rtl: true, titre: 'الإيقاظ العلمي : أصنّف الحيوانات',
          consigne: 'ألمس الحيوان ثمّ العمود المناسب.',
          cats: ['ولود', 'بيوض يرعى صغاره', 'بيوض لا يرعى صغاره'],
          car: ['تحمل الأمّ صغيرها في بطنها، ثمّ تلده وترضعه : ولود.', 'هذا طائر : يحضن بيضه، ثمّ يطعم صغاره أو يحميها.', 'تضع بيضها ثمّ تتركه : يخرج الصّغير ويعتمد على نفسه.'],
          items: [ { w: 'الضّفدعة', c: 2, note: 'Piège fréquent : la grenouille est souvent mal classée.' }, { w: 'الدّجاجة', c: 1 }, { w: 'القطّة', c: 0 },
                   { w: 'السّلحفاة', c: 2 }, { w: 'الحمامة', c: 1 }, { w: 'الأرنب', c: 0 }, { w: 'الحرباء', c: 2 } ] },
        { type: 'choice', kind: 'fr', titre: 'Lis l\'histoire, puis réponds', histoire: HISTOIRE_TORTUE,
          consigne: 'Lis bien toute l\'histoire avant de répondre.',
          items: [ { q: 'Tiana aide Maui à porter la tortue. …', opts: ['Vrai', 'Faux'], a: 'Faux', obj: [10], preuve: 'Maui prend doucement la tortue et la pose dans l\'herbe, près du ruisseau.' },
                   { q: 'Maui aide Tiana pendant une heure. …', opts: ['Vrai', 'Faux'], a: 'Vrai', obj: [10], preuve: 'Maui l\'aide pendant une heure.' },
                   { q: 'Le contraire de « vite » dans le texte : …', opts: ['arrive', 'doucement', 'partout', 'enfin'], a: 'doucement', obj: [11], car: 'Quand on ne va pas vite, on va **doucement**. Dans l\'histoire, « doucement » veut dire aussi « avec soin ».' },
                   { q: 'Quel verbe du texte dit le contraire de « perdre » ? …', opts: ['cherche', 'retrouvent', 'dort', 'sourit'], a: 'retrouvent', obj: [11], car: 'Un bracelet perdu, puis **retrouvé**. Je relis : « Ils le retrouvent enfin ».' } ] },
        { type: 'paper', kind: 'fr', titre: 'Explique avec le texte', histoire: HISTOIRE_TORTUE,
          taches: ['Réponds à voix haute ou sur ton cahier, **par une phrase complète** :',
                   '1. Pourquoi Maui pose-t-il la tortue dans l\'herbe ?',
                   '2. Tiana a-t-elle eu raison de se moquer de Maui ? Explique avec le texte.'],
          checklist: ['Phrase complète', 'Argument tiré du texte'],
          solution: '1. Maui pose la tortue dans l\'herbe parce qu\'une voiture arrive : il veut la protéger.<br>2. Non : la tortue les a aidés à retrouver le bracelet (« ta tortue nous a montré le chemin »), et Maui a aidé Tiana alors qu\'elle s\'était moquée de lui.',
          note: 'Exiger une phrase complète et un argument tiré du texte : c\'est la question la plus souvent ratée.' },
        { type: 'reading', kind: 'flu', texte: 'D', titre: 'Lecture chrono : découvre le texte D' }
      ]
    },
    /* ===================== MISSION 8 ===================== */
    {
      id: 8, titre: 'La librairie de Belle', lieu: '📚', guide: 'sandra',
      gadget: { emoji: '📕', nom: 'Carnet codé' },
      briefing: "Bienvenue à la librairie ! Aujourd'hui, la princesse rend la monnaie sans se tromper.",
      exercices: [
        { type: 'number', kind: 'maths', rtl: true, titre: 'أُرجِع المال ①',
          consigne: 'دفعت تيانا {10000} مي لشراء مقلمة ثمنها {7350} مي. كم أرجع لها البائع؟',
          question: { q: QUOI, opts: ['المال الذي أرجعه البائع لتيانا', 'ثمن المقلمة', 'المال الذي دفعته تيانا'], a: 'المال الذي أرجعه البائع لتيانا' },
          items: [ { q: 'أرجع لها البائع', a: 2650, suffix: 'مي' } ] },
        { type: 'number', kind: 'maths', rtl: true, titre: 'أُرجِع المال ②',
          consigne: 'اشترى فارس {3} كرّاسات، ثمن الكرّاس الواحد {900} مي، ودفع {5000} مي.',
          question: { q: QUOI, opts: ['ثمن الكرّاس الواحد', 'المال الذي دفعه فارس', 'ثمن الكرّاسات الثّلاثة، ثمّ المال الذي أُرجِع لفارس'], a: 'ثمن الكرّاسات الثّلاثة، ثمّ المال الذي أُرجِع لفارس' },
          items: [ { q: 'ما ثمن الكرّاسات؟', a: 2700, suffix: 'مي' }, { q: 'كم أُرجِع له؟', a: 2300, suffix: 'مي' } ] },
        { type: 'paper', kind: 'maths', rtl: true, titre: 'أُرجِع المال ③',
          taches: ['اشترى ستيتش قلمًا بـ{1250} مي ودفع قطعة نقديّة بـ{2000} مي.', 'على كرّاسي : أطرح سؤالًا ثمّ أجيب.'],
          checklist: ['سؤال منطقيّ', 'عمليّة صحيحة', 'جواب بجملة'],
          solution: 'مثال : كم أرجع البائع لستيتش؟ {2000} − {1250} = {750}. أرجع البائع لستيتش {750} مي.' },
        { type: 'reading', kind: 'flu', texte: 'D', relire: true, titre: 'Lecture chrono : relis le texte D et bats ton record !' },
        { type: 'choice', kind: 'fr', titre: '-é ou -er ?', consigne: 'Le truc de la princesse : remplace par « vendre / vendu ».',
          aide: 'Si je peux dire **vendre** → j\'écris **-er**. Si je peux dire **vendu** → j\'écris **-é**. Il va manger (il va vendre) · il a mangé (il a vendu).',
          items: [ { q: 'Je veux jou…', opts: ['-é', '-er'], a: '-er', car: 'Je veux **vendre** : ça se dit. J\'écris **-er**, jouer.' }, { q: 'Nous avons jou…', opts: ['-é', '-er'], a: '-é', car: 'Nous avons **vendu** : ça se dit. J\'écris **-é**, joué.' },
                   { q: 'Baya doit rang… sa chambre', opts: ['-é', '-er'], a: '-er', car: 'Baya doit **vendre** : ça se dit. J\'écris **-er**, ranger.' }, { q: 'Flynn a gagn…', opts: ['-é', '-er'], a: '-é', car: 'Flynn a **vendu** : ça se dit. J\'écris **-é**, gagné.' },
                   { q: 'Tu vas tomb…', opts: ['-é', '-er'], a: '-er', car: 'Tu vas **vendre** : ça se dit. J\'écris **-er**, tomber.' }, { q: 'Le livre est tomb…', opts: ['-é', '-er'], a: '-é', car: 'Le livre est **vendu**, et non « vendre » : j\'écris **-é**, tombé.' } ] },
        { type: 'choice', kind: 'fr', titre: 'Les mots de l\'explorateur', consigne: 'Relie chaque mot à sa définition.',
          items: [ { q: 'la crinière : …', opts: DEFINITIONS, a: 'les longs poils autour de la tête du lion', car: 'La **crinière** entoure la tête du lion. Le cheval en a une aussi, sur le cou.' },
                   { q: 'les rayures : …', opts: DEFINITIONS, a: 'les bandes noires et blanches du zèbre', car: 'Des **rayures** sont des bandes, comme sur le zèbre.' },
                   { q: 'le pelage : …', opts: DEFINITIONS, a: 'les poils qui couvrent le corps d\'un animal', car: 'Dans **pelage**, il y a l\'idée de poil : ce sont tous les poils qui couvrent le corps.' },
                   { q: 'les griffes : …', opts: DEFINITIONS, a: 'les ongles pointus du lion', car: 'Le lion **griffe** avec ses griffes : ce sont ses ongles.' },
                   { q: 'les taches : …', opts: DEFINITIONS, a: 'les marques brunes sur la peau de la girafe', car: 'Une **tache** est une marque d\'une autre couleur, comme sur la girafe.' } ] }
      ]
    },
    /* ===================== MISSION 9 ===================== */
    {
      id: 9, titre: "L'atelier du scribe", lieu: '🪶', guide: 'baya',
      gadget: { emoji: '🪶', nom: 'Plume du scribe' },
      briefing: "L'atelier du scribe : ici, chaque chiffre et chaque lettre comptent. Un vrai scribe vérifie tout.",
      exercices: [
        { type: 'vertical', kind: 'maths', rtl: true, titre: 'تحدّي الحساب : أحسب ثمّ أتثبّت',
          consigne: 'أحسب، وأتثبّت من كلّ عمليّة طرح بالجمع.', aide: AIDE_SOUSTRACTION, lecon: 'soustraction',
          items: [ { a: 6607, b: 590, op: '-', r: 6017 }, { a: 3000, b: 1245, op: '-', r: 1755 },
                   { a: 2875, b: 3548, op: '+', r: 6423 }, { a: 9000, b: 4999, op: '-', r: 4001 } ] },
        { type: 'reading', kind: 'flu', texte: 'E', titre: 'Lecture chrono : découvre le texte E' },
        { type: 'paper', kind: 'fr', titre: 'Dictée préparée des animaux de la savane',
          taches: ['1) Observe, épelle à voix haute, cache, écris sur ton cahier. Entoure la difficulté de chaque mot :',
                   '**éléphant · buffle · panthère · rhinocéros · guépard · gazelle · hyène · girafe · crocodile · lion**',
                   '2) Dictée : écoute chaque phrase (ou l\'adulte la lit), puis écris-la sur ton cahier.'],
          dictee: ['Dans la savane, un éléphant boit près du rhinocéros.', 'Le guépard court derrière une gazelle.', 'La hyène et le buffle regardent la girafe.', 'Le lion dort.'],
          checklist: ['Mots préparés', 'Dictée écrite', 'Relue avec MAPA'],
          solution: 'Difficultés : éléPHant · buFFle (deux f) · panthÈre (th, un seul r) · RHinocéros (rh, s final) · GUépard (gu, d final) · gaZeLLe · HYène · Girafe (un f) · croCodile · lion.<br>Texte : « Dans la savane, un éléphant boit près du rhinocéros. Le guépard court derrière une gazelle. La hyène et le buffle regardent la girafe. Le lion dort. »' },
        { type: 'paper', kind: 'defi', titre: 'Défi copie parfaite',
          taches: ['Recopie le poème sur ton cahier **sans une seule erreur**. Le truc : lis un morceau de vers, cache-le, écris-le de mémoire, puis vérifie mot par mot.',
                   '<i>La girafe a un long cou,<br>Le zèbre porte un pyjama rayé,<br>Le lion secoue sa crinière dorée,<br>Et le guépard court plus vite que nous !</i>'],
          checklist: ['Copie terminée', 'Zéro erreur'],
          solution: 'Compter les erreurs avec lui, mot par mot. Objectif zéro.' },
        { type: 'text', kind: 'en', titre: 'English : capitals and spaces', consigne: 'Write the sentence with capitals and spaces.',
          items: [ { q: 'iliketoys →', a: ['I like toys.', 'I like toys'], mode: 'exact' },
                   { q: 'mybirthdayisinnovember →', a: ['My birthday is in November.', 'My birthday is in November'], mode: 'exact' } ] }
      ]
    },
    /* ===================== MISSION 10 ===================== */
    {
      id: 10, titre: 'La grande épreuve du palais', lieu: '🏆', guide: 'aziz',
      gadget: { emoji: '🏆', nom: 'Coupe de l\'équipe' },
      briefing: "La grande épreuve du palais ! Toute l'équipe compte sur toi, Princesse Baya. Montre tout ce que tu as appris.",
      exercices: [
        { type: 'reading', kind: 'flu', texte: 'E', relire: true, titre: 'Lecture chrono : bats ton record sur le texte E !' },
        { type: 'vertical', kind: 'maths', rtl: true, titre: 'امتحان القصر ①', consigne: 'أحسب ثمّ أتثبّت.', aide: AIDE_SOUSTRACTION,
          items: [ { a: 5204, b: 2678, op: '-', r: 2526 } ] },
        { type: 'number', kind: 'maths', rtl: true, titre: 'امتحان القصر ②', consigne: 'أحوّل إلى الصّنتمتر.', aide: AIDE_LONGUEURS,
          items: [ { q: 'نصف متر و{5} صم =', a: 55, suffix: 'صم' }, { q: '{3} دسم ونصف دسم =', a: 35, suffix: 'صم' } ] },
        { type: 'number', kind: 'maths', rtl: true, titre: 'امتحان القصر ③',
          consigne: 'مع ستيتش {2500} مي. اشترى كرةً بـ{1850} مي، ثمّ أعطته أمّه {1000} مي.',
          question: { q: QUOI, opts: ['المال الذي أعطته له أمّه', 'ما بقي لستيتش بعد شراء الكرة، ثمّ ما أصبح معه', 'ثمن الكرة'], a: 'ما بقي لستيتش بعد شراء الكرة، ثمّ ما أصبح معه' },
          items: [ { q: 'كم بقي له بعد شراء الكرة؟', a: 650, suffix: 'مي' }, { q: 'كم أصبح معه؟', a: 1650, suffix: 'مي' } ] },
        { type: 'number', kind: 'maths', rtl: true, titre: 'امتحان القصر ④', consigne: 'كم دقيقة؟',
          items: [ { q: 'ساعة إلّا ربعًا =', a: 45, suffix: 'دقيقة', car: 'ساعة كاملة 60 دقيقة، وينقصها ربع ساعة : أطرح 15 دقيقة.' } ] },
        { type: 'repair', kind: 'fr', titre: 'L\'épreuve du français : corrige', comme: 'f-gn',
          consigne: '**Touche un mot pour le réparer.**', aide: AIDE_MAPA,
          items: [ { s: 'Les oiseaux chantons dans le jardin.', a: 'Les oiseaux chantent dans le jardin.', car: 'Les oiseaux, c\'est **ils** : le verbe finit par -ent, **chantent**.' },
                   { s: 'Une petit gazelle court.', a: 'Une petite gazelle court.' },
                   { s: 'Les zèbres ont des rayure noire.', a: 'Les zèbres ont des rayures noires.' } ] },
        { type: 'choice', kind: 'fr', titre: 'Sujet et verbe', consigne: 'Dans la phrase « **Aladdin mange une orange.** »',
          items: [ { q: 'Le sujet est : …', opts: ['Aladdin', 'mange', 'une', 'orange'], a: 'Aladdin', car: 'Je demande : qui est-ce qui mange ? C\'est **Aladdin** : voilà le sujet.' },
                   { q: 'Le verbe est : …', opts: ['Aladdin', 'mange', 'une', 'orange'], a: 'mange', car: 'Je change le temps : hier, Aladdin mang**eait**. Le mot qui change est le verbe, **mange**.' } ] },
        { type: 'paper', kind: 'fr', titre: 'Ta meilleure journée de vacances',
          taches: ['Sur ton cahier, raconte ta meilleure journée de vacances en **3 phrases** avec **D\'abord**, **Ensuite**, **Enfin**.'],
          checklist: ['3 phrases', 'D\'abord, Ensuite, Enfin', 'M : majuscule au début', 'A : accords', 'P : point à la fin', 'A : relu mot par mot'],
          solution: '3 phrases, 3 connecteurs, relecture MAPA.' }
      ]
    }
  ];

  /* Objectifs du cahier : les points à consolider relevés par l'évaluation du 1er trimestre,
   * qui a servi à construire les missions. nature : C connaissance, P procédure (technique pas
   * encore automatique), A attention, L lecture de consigne, F fluence. Les numéros restent
   * stables : la sauvegarde et le tableau de bord du parent s'y réfèrent. */
  const OBJECTIFS = [
    { id: 1,  domaine: 'Maths',    nature: 'P',   priorite: 'haute',   titre: 'Soustraction posée avec retenue, surtout avec des zéros', routine: 'Toujours faire la preuve par l\'addition.' },
    { id: 2,  domaine: 'Maths',    nature: 'C',   priorite: 'haute',   titre: 'Conversions m, dm, cm et fractions d\'unité (½, ¼)', routine: 'Tableau m | dm | cm en haut de la feuille.' },
    { id: 3,  domaine: 'Maths',    nature: 'C+L', priorite: 'haute',   titre: 'Problèmes à étapes : choisir la bonne donnée et la bonne opération', routine: 'Souligner la question, entourer les données utiles, faire un schéma.' },
    { id: 4,  domaine: 'Français', nature: 'F',   priorite: 'haute',   titre: 'Lire à voix haute de façon fluide (75 mots par minute, puis 90 en fin d\'année)', routine: 'Une minute de lecture chronométrée à chaque mission.' },
    { id: 5,  domaine: 'Français', nature: 'C+A', priorite: 'haute',   titre: 'Orthographe des sons et accords dans le groupe nominal', routine: 'Relire avec MAPA.' },
    { id: 6,  domaine: 'Méthode',  nature: 'L+A', priorite: 'haute',   titre: 'Lire la consigne jusqu\'au bout et faire exactement ce qu\'elle demande', routine: 'Défi consigne : repérer les verbes d\'action avant de répondre.' },
    { id: 7,  domaine: 'Français', nature: 'P',   priorite: 'haute',   titre: 'Construire et ponctuer une phrase à l\'écrit, avec des connecteurs', routine: 'D\'abord, Ensuite, Enfin, puis relecture MAPA.' },
    { id: 8,  domaine: 'Maths',    nature: 'A',   priorite: 'moyenne', titre: 'Retenue de l\'addition et recopie sans erreur', routine: 'Écrire la retenue en haut, relire ce qu\'on recopie.' },
    { id: 9,  domaine: 'Français', nature: 'C',   priorite: 'moyenne', titre: 'Sujet (nom propre, groupe nominal, pronom) et accord sujet-verbe', routine: 'Exercices courts ciblés.' },
    { id: 10, domaine: 'Français', nature: 'C+L', priorite: 'moyenne', titre: 'Comprendre un texte : déduire et justifier son avis avec le texte', routine: 'Répondre par une phrase complète, avec un argument du texte.' },
    { id: 11, domaine: 'Français', nature: 'C',   priorite: 'moyenne', titre: 'Vocabulaire précis : contraires et mots de description', routine: 'Banque de mots à réutiliser à l\'écrit.' },
    { id: 12, domaine: 'Maths',    nature: 'C',   priorite: 'moyenne', titre: 'Durées : quart d\'heure, demi-heure, trois quarts d\'heure', routine: 'Exercices courts ciblés.' },
    { id: 13, domaine: 'Français', nature: 'C',   priorite: 'basse',   titre: 'Orthographe des mots : g / gu / ge, rh, consonnes doubles', routine: 'Dictée préparée : observer, épeler, cacher, écrire.' },
    { id: 14, domaine: 'Anglais',  nature: 'A',   priorite: 'basse',   titre: 'Anglais : am / is / are, majuscules et espaces entre les mots', routine: 'Exercices courts ciblés.' },
    { id: 15, domaine: 'Arabe',    nature: 'A',   priorite: 'basse',   titre: 'Arabe : conjuguer au passé avec le bon pronom', routine: 'Exercices courts ciblés.' },
    { id: 16, domaine: 'Éveil',    nature: 'C',   priorite: 'basse',   titre: 'Éveil : classer les animaux (vivipares, ovipares)', routine: 'Exercices courts ciblés.' }
  ];
  // Objectifs travaillés par chaque exercice, dans l'ordre des exercices de chaque mission.
  // Opérations posées : la soustraction compte pour l'objectif 1, l'addition pour le 8.
  // Un item peut préciser les siens (champ obj), comme dans la mission 7.
  const OBJ_EXERCICES = {
    1:  [[1], [3], [4], [5], [6], [6]],
    2:  [[2], [2], [4], [13], [6]],
    3:  [[3], [3], [3], [4], [7], [7], [14]],
    4:  [[8], [12], [12, 3], [15], [15], [4], [9], [9]],
    5:  [[3], [3], [4], [5], [7, 11]],
    6:  [[1], [3], [4], [9], [9], [14]],
    7:  [[2], [2, 3], [16], [10, 11], [10], [4]],
    8:  [[3], [3], [3], [4], [5], [11]],
    9:  [[1, 8], [4], [13, 5], [8], [14]],
    10: [[4], [1], [2], [3], [12], [5, 9], [9], [7]]
  };
  MISSIONS.forEach(m => m.exercices.forEach((ex, k) => { ex.obj = (OBJ_EXERCICES[m.id] || [])[k] || []; }));

  // Leçons animées (lecons-animees/), ouvertes par le champ « lecon » d'un exercice.
  const LECONS = {
    soustraction: { titre: 'أطرح بالزّيادة', bouton: 'شاهد الدّرس', page: 'lecons/soustraction/ch01/index.html', obj: 1, kind: 'maths' },
    'maths-addition': { titre: 'الجمع بالاحتفاظ', bouton: 'شاهد الدّرس', page: 'lecons/maths-addition/index.html', obj: 8, kind: 'maths' },
    'arabe-marbuta': { titre: 'التّاء المربوطة : ة أو ـة', bouton: 'شاهد الدّرس', page: 'lecons/arabe-marbuta/index.html', kind: 'ar' },
    'eveil-regimes': { titre: 'الحيوانات وغذاؤها', bouton: 'شاهد الدّرس', page: 'lecons/eveil-regimes/index.html', kind: 'ev' }
  };

  // Compétence travaillée [domaine, savoir-faire], affichée sur chaque exercice et utilisée par l'évaluation
  // de la zone parent (moteur-missions/competences.js) : par objectif, ou propre à un exercice (« mission.exercice »).
  const COMPETENCES = {
    obj: {
      1: ['ma.pose', 'Soustraire avec retenue'], 2: ['ma.mesures', 'Convertir m, dm et cm'], 3: ['ma.problemes', 'Choisir les données et l\'opération'],
      4: ['fr.voix', 'Lire de façon fluide'], 5: ['fr.ortho', 'Accorder dans la phrase'], 6: ['me.consignes', 'Lire toute la consigne'],
      7: ['fr.ecrire', 'Écrire et ponctuer des phrases'], 8: ['ma.pose', 'Additionner avec retenue'], 9: ['fr.gram', 'Trouver le sujet et accorder le verbe'],
      10: ['fr.lire', 'Comprendre une histoire et déduire'], 11: ['fr.voc', 'Utiliser des mots précis'], 12: ['ma.temps', 'Lire l\'heure et calculer une durée'],
      13: ['fr.ortho', 'Écrire les mots à retenir'], 14: ['en.phrases', 'Utiliser am, is et are'], 15: ['ar.conj', 'Conjuguer au passé, au singulier'],
      16: ['ev.vivant', 'Distinguer ovipares et vivipares']
    },
    ex: {
      '2.2': ['ma.mesures', 'Comparer et ranger des longueurs'], '3.5': ['fr.gram', 'Reconnaître et ponctuer une phrase'], '3.6': ['fr.gram', 'Reconnaître et ponctuer une phrase'],
      '4.5': ['ar.conj', 'Changer de personne (verbe et possessif)'], '6.1': ['ma.mental', 'Soustraire de tête'], '6.4': ['fr.gram', 'Trouver le verbe et son infinitif'],
      '6.5': ['fr.conj', 'Conjuguer au présent'], '6.6': ['en.phrases', 'Écrire une phrase : majuscules et espaces'], '7.1': ['ma.mesures', 'Comparer et ranger des longueurs'],
      '8.5': ['fr.ortho', 'Choisir -é ou -er'], '9.4': ['me.consignes', 'Recopier sans erreur'], '9.5': ['en.phrases', 'Écrire une phrase : majuscules et espaces']
    }
  };

  // Thème par défaut du moteur (src/pack/contenu.js), avec les « erreurs qui parlent ».
  // Prénoms du contenu, remplacés par ceux que le parent saisit. Une réplique (genre compris) par prénom utilisé.
  const DISTRIBUTION = [
    { id: 'heros', fr: 'Flynn', ar: 'فلين', genre: 'm', heros: true }, { id: 'ami1', fr: 'Aladdin', ar: 'فارس', genre: 'm' }, { id: 'ami2', fr: 'Maui', ar: 'ماوي', genre: 'm' },
    { id: 'ami3', fr: 'Stitch', ar: 'ستيتش', genre: 'm' }, { id: 'amie1', fr: 'Baya', ar: 'بيّة', genre: 'f' }, { id: 'amie2', fr: 'Tiana', ar: 'تيانا', genre: 'f' }
  ];
  // Bandes dessinées à lire et à jouer (dossier bd/ du pack).
  const BD = { 'bd-faucons': { titre: 'Les Faucons et le trophée disparu', sous: 'é ou er, son ou sont', page: 'bd/faucons.html', pdf: 'bd/faucons.pdf' },
    'bd-mots': { titre: 'Le match des mots', sous: 'être et avoir, est ou et, a ou à', page: 'bd/match-des-mots.html', pdf: 'bd/match-des-mots.pdf' } };

  /* ============ LE PARCOURS : la classe, puis les défis (defis.js) ============ */
  const THEME = { erreurs: true };
  const DEFIS = window.AGENT_DEFIS;
  if (DEFIS) {
    const B = DEFIS.defis, vers = L => [...new Set(L.map(o => DEFIS.VERS[o]))];
    Object.assign(COMPETENCES.obj, DEFIS.COMPETENCES_OBJ);
    OBJECTIFS.push(...DEFIS.OBJECTIFS);
    Object.assign(TEXTES, DEFIS.TEXTES);
    B.MISSIONS.forEach((mi, i) => {
      const id = 11 + i, [titre, lieu, guide, [emoji, nom], briefing] = DEFIS.MISSIONS[i];
      mi.exercices.forEach((ex, k) => {
        // Compétence affichée : celle que le pack d'origine donne à cet exercice, rattachée aux objectifs d'ici.
        const K = B.COMPETENCES, propre = K.ex[`${mi.id}.${k + 1}`] || (ex.obj.length === 1 && !(ex.items || []).some(it => it.obj) && K.obj[ex.obj[0]]);
        if (propre) COMPETENCES.ex[`${id}.${k + 1}`] = propre;
        ex.obj = vers(ex.obj); (ex.items || []).forEach(it => { if (it.obj) it.obj = vers(it.obj); });
      });
      MISSIONS.push(Object.assign(mi, { id, titre, lieu, guide, gadget: { emoji, nom }, briefing, partie: 1, camarades: true }));
    });
    THEME.parties = [
      { nom: '👑 Mes missions', sous: 'le programme de l\'année', titre: 'La carte des missions' },
      { nom: '🏆 Mes défis', sous: 'pour finir', titre: 'Les défis de l\'agent', aria: 'Carte des 10 missions de défis', fluence: [90, 110],
        ouverte: 'Bravo, Princesse Baya ! Les défis sont ouverts : 10 missions plus difficiles t\'attendent. 🏆',
        fermee: 'Les défis s\'ouvrent quand tes 10 premières missions sont terminées.',
        diplomeTexte: 'pour avoir terminé les 10 missions, puis relevé les 10 défis<br>avec intelligence, patience et vérification !' }
    ];
  }

  window.AGENT_DATA = { BD, DISTRIBUTION, TEXTES, EQUIPE, REGLES, GRADES, MISSIONS, OBJECTIFS, LECONS, COMPETENCES, THEME };
})();
