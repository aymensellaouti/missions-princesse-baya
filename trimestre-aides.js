/*
 * L'aide « 💡 » propre à chaque niveau d'une notion, partagée par les deux jeux.
 * Sans ligne ici, l'exercice affiche la première règle du cours. On écrit une aide quand cette
 * règle donnerait la réponse, ou quand elle parle d'autre chose que l'exercice.
 * AIDES['notion'] = [niveau 1, niveau 2, niveau 3] ; null = la première règle convient.
 * L'aide du niveau 3 ne s'affiche que dans le jeu où ce niveau devient le niveau 2 (questions décalées).
 * À charger après les trimestres, avant trimestre-defis.js.
 */
(function () {
  'use strict';
  const POSE = 'الجمع : أكتب الاحتفاظ فوق المنزلة الموالية. الطّرح : إذا كان الرّقم الأعلى أصغر من الرّقم الأسفل، أضيف إليه عشرة، وأضيف 1 إلى الرّقم الأسفل في المنزلة الموالية.';
  const MESURES = '1 كم = {1000} م · 1 هم = {100} م · 1 دكم = 10 م · 1 هل = {100} ل · 1 دكل = 10 ل';
  const UNITES = 'الأطوال : كم، هم، دكم، م، دسم، صم. السّعات : هل، دكل، ل، دسل، صل.';
  const PREUVE = 'أعود إلى النّصّ وأبحث عن الجملة التي تثبت جوابي.';
  const MADD = 'أنطق الكلمة ببطء وأبحث عن الصّوت الطّويل. بعد واو الجماعة في آخر الفعل، أكتب ألفًا لا أنطقها.';
  const SOUFFLE = 'أضع يدي على صدري وأتنفّس بعمق : بماذا أشعر؟';
  const ORIGINE = 'أتساءل : هل نحصل على هذا الغذاء من حيوان أم من نبتة؟';
  const DIGESTION = 'أتذكّر طريق الغذاء داخل الجسم، من بدايته إلى نهايته.';
  const FEVE = 'أتذكّر مراحل حياة حبّة الفول : ماذا خرج أوّلًا؟ وماذا حدث بعد ذلك؟';
  const CHALEUR = 'أسأل نفسي : هل يكتسب الجسم الحرارة أم يفقدها؟';
  const ET_EST = '**est** : je peux dire « était ». **et** : je peux dire « et puis ».';
  const PRESENT = 'Regarde le sujet, puis la fin du verbe : je, tu → **-s** ou **-x** ; il, elle → **-t** ou **-d** ; nous → **-ons**.';
  const INFINITIF = 'L\'infinitif, c\'est le nom du verbe. Je dis « il va… » : il va **courir**.';
  const MOTS = 'Le **préfixe** se place devant : **re**lire. Le **suffixe** se place à la fin : dent → dent**iste**.';

  const AIDES = {
    /* maths */
    'm1-milliers': [null, 'لأقارن الآلاف الكاملة، أقارن عدد الآلاف.', null],
    'm1-monnaie': ['1 د = {1000} مي. ولأجد النّصف، أقسم على 2.', null, null],
    'm-calcul': [POSE, POSE, POSE],
    'm-dix': [null, 'لأضرب في 30، أضرب في 3 ثمّ في 10. لأضرب في {200}، أضرب في 2 ثمّ في {100}.', null],
    'm-mesures': [MESURES, MESURES, MESURES],
    'm3-jouda': ['أفكّك العدد : {21} × 3 = {20} × 3 + 1 × 3.', 'أغيّر التّرتيب : 5 × 11 × 2 = 5 × 2 × 11 = 10 × 11. وأستعمل نتيجة أعرفها.', null],
    'm3-operations': [null, 'الطّرح : أضيف عشرة إلى الرّقم الأعلى، و1 إلى الرّقم الأسفل في المنزلة الموالية. الضّرب : أكتب الاحتفاظ فوق المنزلة الموالية.', null],
    'm3-rectangle': [null, 'أرسم الشّكل، ثمّ أعدّ أضلاعه وزواياه، وأقارن أطوال أضلاعه.', null],
    'm3-temps': ['أقول أيّام الأسبوع أو أشهر السّنة بالتّرتيب، وأتوقّف عند الاسم الذي يأتي بعد الاسم المذكور.', 'الأسبوع = 7 أيّام. لأحوّل الأسابيع إلى أيّام، أضرب في 7.', null],
    'm3-unites': [UNITES, UNITES, UNITES],
    /* arabe */
    'a1-madd': ['أنطق الكلمة ببطء : هل أسمع في وسطها «آ» أم «أو» أم «إي»؟', 'أنطق الكلمة ببطء وأبحث عن الصّوت الطّويل.', MADD],
    'a1-madi': ['أنا سمعتُ · هو سمعَ · هي سمعتْ', 'أنا سمعتُ · نحن سمعنا · أنتَ سمعتَ · أنتِ سمعتِ', 'أنظر إلى آخر الفعل : نهايته تدلّ على الضّمير.'],
    'a1-mukhatab': ['يتغيّر آخر الاسم : محفظتي (أنا)، محفظتكَ (أنتَ)، محفظتكِ (أنتِ).', 'يتغيّر آخر الاسم حسب صاحبه : أختي، أختكَ، أختكِ، أخته، أختها، أختنا.', null],
    'a1-marbuta': [null, 'أقف على آخر الاسم : إذا سمعت «ه»، وسمعت «ت» عندما أواصل القراءة، أكتب تاءً مربوطة بنقطتين.', null],
    'a-rawabit': [null, 'قبل أن + مضارع : غسلت يديّ قبل أن آكل. بعد أن + ماضٍ : لعبت بعد أن أكلت.', null],
    'a1-tartib': ['أقرأ الجملة كاملة : هل المعنى صحيح؟', 'أبحث عن البداية : ماذا حدث أوّلًا؟ وماذا حدث بعد ذلك؟', 'أبحث عن البداية، ثمّ المشكل، ثمّ النّهاية.'],
    'a-madi': ['أنا سمعتُ · نحن سمعنا · أنتَ سمعتَ · أنتِ سمعتِ · هو سمعَ · هي سمعتْ', 'أنتما سمعتما · أنتم سمعتم · أنتنّ سمعتنّ · هما سمعا (ولدان)، سمعتا (بنتان) · هم سمعوا · هنّ سمعنَ', 'أعوّض الاسم بضمير : الأولاد = هم، البنات = هنّ. ثمّ أتذكّر نهاية الفعل.'],
    'a-ichara': [null, 'هذان : مثنّى مذكّر · هاتان : مثنّى مؤنّث · هؤلاء : جمع (أشخاص)', 'أسأل : مذكّر أم مؤنّث؟ واحد، اثنان أم أكثر؟ وأتذكّر : لا أكتب دائمًا كلّ ما أسمع.'],
    'a-mawsoul': [null, 'اللّذان : مثنّى مذكّر · اللّتان : مثنّى مؤنّث · الذين : جمع مذكّر · اللّاتي : جمع مؤنّث', 'أعدّ اللّامات : لام واحدة في المفرد وفي «الذين»، ولامان في المثنّى وفي «اللّاتي».'],
    'a-ta': [null, 'أقف على آخر الاسم : أسمع «ه» فأكتب ة، أسمع «ت» فأكتب ت. وفي آخر الفعل : ت دائمًا.', 'أقف على آخر الاسم : أسمع «ه» فأكتب ة، أسمع «ت» فأكتب ت. وفي آخر الفعل : ت دائمًا.'],
    'a-fahm': [null, PREUVE, 'القرينة : كلمة أو جملة من النّصّ تثبت جوابي.'],
    'a3-amr': ['أنتَ : اسمعْ · أنتِ : اسمعي · أنتم : اسمعوا', 'أنتما : اسمعا · أنتم : اسمعوا · أنتنّ : اسمعنَ', null],
    'a3-nahy': ['لا + مضارع : لا تخرجْ (أنتَ)، لا تخرجي (أنتِ)، لا تخرجوا (أنتم).', 'لا تخرجا (أنتما)، لا تخرجوا (أنتم)، لا تخرجنَ (أنتنّ).', null],
    'a3-fahm': [null, PREUVE, 'أستنتج الجواب من أفعال الشّخصيّات وأقوالها.'],
    'a3-irab': [null, 'المفعول به منصوب : في آخره فتحة، مثل «قرأتُ الكتابَ».', null],
    'a3-mubtada': [null, 'الخبر يتبع المبتدأ : مذكّر أو مؤنّث، مفرد أو مثنّى أو جمع.', null],
    'a3-rasm': ['في بعض الكلمات ألف أسمعها ولا أكتبها. أتذكّر صورة الكلمة.', 'عندما تدخل «لـ» على «الـ»، تختفي الألف.', 'أضع «و» قبل الكلمة وأنطقها : إذا اختفت الهمزة أكتب ا، وإذا بقيت أكتب أ.'],
    'a3-istifham': [null, null, 'أنفي الماضي بـ«ما»، أو بـ«لم» مع المضارع. وأنفي المضارع بـ«لا»، والمستقبل بـ«لن».'],
    /* éveil */
    'e1-aliments': [ORIGINE, ORIGINE, ORIGINE],
    'e1-corps': ['أتذكّر ما أحسّ به بعد سباق في السّاحة، وأفكّر في شكل كلّ سنّ.', null, null],
    'e1-eau-air': [null, 'أفكّر : أين يتنقّل هذا الحيوان، في الماء أم في الهواء؟ وما الذي يساعده على ذلك؟', null],
    'e1-equilibre': ['أتساءل : هل يعطيني هذا الغذاء الطّاقة، أم يبني جسمي، أم يقيني من الأمراض؟', 'أبحث عن المجموعة النّاقصة : الطّاقة، النّموّ أم الوقاية؟', null],
    'e1-plante': ['النّبتة لا تأكل مثل الإنسان : أفكّر فيما تجده في التّربة وحولها.', 'أفكّر : أيّ جزء من النّبتة يوجد داخل التّربة؟ وأيّ جزء يرى الضّوء؟', 'أقارن بين الحالتين : ما الشّيء الوحيد الذي تغيّر؟'],
    'e1-regimes': ['أسأل : هل يأكل النّباتات فقط، أم يأكل لحم حيوانات أخرى؟', 'أسأل : هل يأكل النّبات، أم الحيوان، أم الاثنين معًا؟', 'أنظر إلى الأسنان أو إلى المنقار : ماذا يستطيع الحيوان أن يأكل بها؟'],
    'e-energie': [null, 'أفكّر : ما الذي يعطي الطّاقة هنا؟', null],
    'e-hygiene': ['أسأل نفسي : أهواءً نقيًّا يُدخل هذا السّلوك إلى الرّئتين أم هواءً فاسدًا؟', 'أفكّر : كيف أحافظ على هواء نقيّ يدخل إلى رئتيّ؟', 'أفكّر : ما الذي أفسد الهواء هنا؟'],
    'e-maladies': ['أتذكّر الدّرس : أيّ المرضين يصيب العين؟ وأيّهما ينتقل من حيوان مصاب؟', null, null],
    'e-respiration': [SOUFFLE, SOUFFLE, null],
    'e-temps': [null, 'أفكّر في شكل كلّ أداة : ماذا يتحرّك فيها؟', 'أتذكّر : كم من الوقت يمرّ قبل أن يعود الحدث؟'],
    'e3-arbre': [null, 'أفكّر في فوائد الأوراق والجذور والأغصان.', null],
    'e3-digestion': [DIGESTION, DIGESTION, DIGESTION],
    'e3-etats': ['الصّلب له شكل ثابت، والسّائل يأخذ شكل الإناء، والغاز ينتشر في كلّ مكان.', 'أفكّر : هل أستطيع مسكه؟ هل يتغيّر شكله؟ هل أراه؟', null],
    'e3-evaporation': [null, 'أتذكّر القدر على النّار : ماذا يحدث للماء؟ وماذا يظهر على الغطاء البارد؟', null],
    'e3-fusion': [null, CHALEUR, CHALEUR],
    'e3-plantes': [FEVE, FEVE, null],
    /* français */
    'f1-verbe': [null, INFINITIF, INFINITIF],
    'f1-present': ['Être et avoir ne suivent pas la règle des verbes en -er. Récite-les dans ta tête, de « je » à « ils ».', null, null],
    'f1-nom': [null, 'Le déterminant donne le genre et le nombre : **un** (masculin), **une** (féminin), **des** (pluriel).', null],
    'f1-alphabet': [null, 'Si la première lettre est la même, je compare la **deuxième**, puis la troisième.', 'Dans le dictionnaire : le verbe est à l\'infinitif, le nom au singulier, l\'adjectif au masculin singulier.'],
    'f1-homophones': [null, ET_EST, null],
    'f-present': ['Regarde le pronom, puis récite dans ta tête le verbe entre parenthèses, de « je » à « ils ».', PRESENT, PRESENT],
    'f-futur': [null, 'Être, avoir, aller et faire changent de début au futur : **ser-**, **aur-**, **ir-**, **fer-**.', null],
    'f-homophones': [null, ET_EST, null],
    'f-synonymes': ['Synonyme : **même sens** (beau, joli).', 'Contraire : **sens opposé** (content, triste).', 'Je lis bien la question : **synonyme** (même sens) ou **contraire** (sens opposé) ?'],
    'f3-homophones': [null, '**ont** : je peux dire « avaient ». **on** : je peux dire « il ».', '**sont** : je peux dire « étaient ». **ont** : je peux dire « avaient ».'],
    'f3-mots': ['Le **préfixe** se place devant et peut donner le contraire : **mal**adroit, **in**connu.', MOTS, MOTS],
    'f3-temps': [null, 'Je regarde la fin du verbe : jou**ait** (passé), jou**e** (présent), jou**era** (futur).', null],
    'f3-texte': [null, 'Je lis toute la phrase et je cherche le lien : l\'ordre, la cause, la conséquence, le contraire ou la surprise ?', 'Quand un personnage parle : deux-points, puis guillemets « ».'],
    /* anglais */
    'n1-hello': [null, 'Le premier mot commence par une majuscule. Une question commence souvent par **What** ou **How**, et finit par un point d\'interrogation.', 'Je relis la question et la réponse : de quoi parlent-elles ?'],
    'n1-days': [null, '**After** veut dire « après ». Récite les jours ou les nombres dans ta tête, dans l\'ordre.', null],
    'n1-school': [null, '**a** devant une consonne, **an** devant une voyelle (a, e, i, o, u).', null],
    'n1-family': [null, '**He\'s** pour un garçon ou un homme, **She\'s** pour une fille ou une femme.', null],
    'n-outdoors': [null, 'En train de : **I\'m** jump**ing**, **He\'s** runn**ing**, **They\'re** play**ing**.', null],
    'n-food': ['**Healthy** : bon pour la santé. **Not every day** : pas tous les jours.', null, null],
    'n3-weather': [null, '**It\'s sunny, rainy, windy, cloudy, hot, cold** : il fait beau, il pleut, il y a du vent, il y a des nuages, il fait chaud, il fait froid.', null],
    'n-birthday': [null, '**How old** demande l\'âge. **When** demande à quel moment.', 'Récite les mois dans ta tête, dans l\'ordre. Et n\'oublie pas la majuscule !'],
    'n-where': [null, '**There\'s** a cat (un seul). **There are** two cats (plusieurs).', null],
    'n3-clothes': [null, 'I **am**, you **are**, he / she **is**, they **are**. Et pour « en train de » : le verbe en **-ing**.', null],
    'n3-house': [null, '**There is** pour une seule chose, **There are** pour plusieurs.', null]
  };

  const N = {}; window.AGENT_TRIMESTRES.forEach(t => t.MATIERES.forEach(m => m.notions.forEach(n => { N[n.id] = n; })));
  Object.entries(AIDES).forEach(([id, L]) => {
    if (!N[id]) throw new Error(`trimestre-aides.js : notion inconnue « ${id} »`);
    L.forEach((aide, i) => { if (aide) N[id].niv[i].aide = aide; });
  });
})();
