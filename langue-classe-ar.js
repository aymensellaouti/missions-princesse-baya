/*
 * L'Princesse Baya en arabe, quand le parent choisit l'arabe comme langue de l'application : thème, missions, équipe,
 * grades, règles, objectifs et compétences. Le contenu des exercices garde sa langue (celle de la matière).
 * Clé : la phrase française du pack ou du thème, telle quelle. [garçon|fille] : la forme selon l'enfant.
 * Vocabulaire : manuels du CNP (referentiel-tunisie-primaire/lexique-tunisien.json).
 */
(function () {
  'use strict';
  const L = window.AGENT_LANGUES || (window.AGENT_LANGUES = {});
  L.ar = Object.assign(L.ar || {}, {
    // Page et en-tête
    // Thème
    // Règles et grades
    // Équipe
    // Missions
    'Le trésor du souk': 'كنز السّوق',
    'Lampe de poche': 'مصباح يدويّ',
    'Princesse Baya ! Un trésor est caché au fond du souk. Pour ouvrir le coffre, il faut des soustractions justes… et vérifiées par la preuve.': 'أيّتها الأميرة بيّة! في آخر السّوق كنز مخفيّ. لفتح الصّندوق، نحتاج إلى عمليّات طرح صحيحة… ومتثبَّت منها بالجمع.',
    'La course des escargots': 'سباق الحلزون',
    'Mètre ruban': 'شريط القيس',
    'La grande course des escargots commence ! Aide-moi à mesurer qui est allé le plus loin. Attention aux mètres, décimètres et centimètres.': 'بدأ سباق الحلزون الكبير! [ساعدني|ساعديني] على قيس المسافات لنعرف من ذهب أبعد. انتبه[|ي] إلى الأمتار والدّيسمترات والصّنتمترات.',
    'La boutique de Tiana': 'دكّان تيانا',
    'Bourse de la princesse': 'كيس نقود الأميرة',
    'Ma boutique est ouverte ! Mais attention aux pièges : un prix, un reste et la monnaie rendue, ce n\'est pas la même chose.': 'دكّاني مفتوح! لكن انتبه[|ي] إلى الفخاخ : الثّمن وما بقي والنّقود المُرجَعة ليست نفس الشّيء.',
    'L\'horloge du château': 'ساعة القلعة',
    'Montre secrète': 'السّاعة السّرّيّة',
    'L\'horloge du vieux château est bloquée. Pour la réparer, il faut des additions avec retenue et des minutes bien comptées.': 'توقّفت ساعة القلعة القديمة. لإصلاحها، نحتاج إلى عمليّات جمع بالاحتفاظ ودقائق محسوبة جيّدًا.',
    'Expédition à Ichkeul': 'رحلة إلى إشكل',
    'Boussole': 'بوصلة',
    'Expédition à Ichkeul ! Un problème en plusieurs étapes nous attend, et le carnet de l\'explorateur a été abîmé par la pluie.': 'رحلة إلى إشكل! تنتظرنا مسألة ذات مراحل، وقد أفسد المطر كرّاس المستكشف.',
    'Les robots du calcul': 'آليّو الحساب',
    'Robot calculateur': 'الآليّ الحاسب',
    'Les robots du calcul se sont réveillés. Ils comptent très vite dans leur tête : sauras-tu les suivre ?': 'استيقظ آليّو الحساب. هم يحسبون ذهنيًّا بسرعة كبيرة : هل [تستطيع|تستطيعين] مجاراتهم؟',
    'La tortue de Maui': 'سلحفاة ماوي',
    'Loupe d\'exploratrice': 'مكبّرة المستكشفة',
    'La tortue de Maui a besoin de toi ! Compare les longueurs, range les animaux et lis bien son histoire.': 'سلحفاة ماوي تحتاج إليك! [قارن|قارني] الأطوال و[صنّف|صنّفي] الحيوانات و[اقرأ|اقرئي] قصّتها جيّدًا.',
    'La librairie de Belle': 'مكتبة بيل',
    'Carnet codé': 'الكرّاس المشفّر',
    'Bienvenue à la librairie ! Aujourd\'hui, la princesse rend la monnaie sans se tromper.': 'مرحبًا بك في المكتبة! اليوم، تُرجع الأميرة الباقي دون خطأ.',
    'L\'atelier du scribe': 'ورشة الخطّاط',
    'Plume du scribe': 'ريشة الخطّاط',
    'L\'atelier du scribe : ici, chaque chiffre et chaque lettre comptent. Un vrai scribe vérifie tout.': 'ورشة الخطّاط : هنا كلّ رقم وكلّ حرف له أهمّيّته. الخطّاط الحقيقيّ يتثبّت من كلّ شيء.',
    'La grande épreuve du palais': 'اختبار القصر الكبير',
    'Coupe de l\'équipe': 'كأس الفريق',
    'La grande épreuve du palais ! Toute l\'équipe compte sur toi, Princesse Baya. Montre tout ce que tu as appris.': 'اختبار القصر الكبير! كلّ الفريق يعوّل عليك، أيّتها الأميرة بيّة. [أظهر|أظهري] كلّ ما تعلّمت.',
    // Notes au parent
    'Phrases typiques des productions écrites de 3e année. À dire à l\'enfant : « les idées sont bonnes, maintenant on les rend parfaites ».': 'جمل مألوفة في الإنتاج الكتابيّ للسّنة الثّالثة. قولوا للطّفل : «الأفكار جيّدة، والآن نجعلها ممتازة».',
    'Piège fréquent : prendre « j\'écris » ou « elles dessinent » pour des infinitifs.': 'فخّ شائع : اعتبار « j\'écris » أو « elles dessinent » في صيغة infinitif.',
    'Exiger une phrase complète et un argument tiré du texte : c\'est la question la plus souvent ratée.': 'اطلبوا جملة تامّة وحجّة من النّصّ : هذا هو السّؤال الذي تكثر فيه الأخطاء.',
    // Objectifs
    // Compétences
    'Choisir les données et l\'opération': 'اختيار المعطيات والعمليّة',
    'Lire de façon fluide': 'القراءة بطلاقة',
    'Accorder dans la phrase': 'المطابقة في الجملة',
    'Lire toute la consigne': 'قراءة التّعليمة كاملة',
    'Écrire et ponctuer des phrases': 'كتابة جمل وتنقيطها',
    'Utiliser des mots précis': 'استعمال كلمات دقيقة',
    'Lire l\'heure et calculer une durée': 'قراءة السّاعة وحساب مدّة',
    'Écrire les mots à retenir': 'كتابة الكلمات المحفوظة',
    'Utiliser am, is et are': 'استعمال am و is و are',
    'Distinguer ovipares et vivipares': 'التّمييز بين البيوض والولود',
    'Comparer et ranger des longueurs': 'مقارنة الأطوال وترتيبها',
    'Soustraire de tête': 'الطّرح ذهنيًّا',
    'Conjuguer au présent': 'التّصريف في الحاضر',
    'Écrire une phrase : majuscules et espaces': 'كتابة جملة : الحروف الكبيرة والفراغات',
    'Choisir -é ou -er': 'الاختيار بين é- و er-',
    'Recopier sans erreur': 'النّقل دون خطأ',
  });
})();
