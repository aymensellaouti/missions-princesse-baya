/*
 * Entraînement du 1er trimestre, suite : arabe (programme tunisien, unités 1 à 3), français
 * (programme français, CE2, périodes 1 et 2) et anglais. À charger après trimestre1.js.
 */
(function () {
  'use strict';
  const { c, serie, conj, hom, parmi, ecrire, trier, ajouter, MAT } = window.OUTILS_TRIMESTRE;
  const ranger = L => L.map(a => ({ a }));

  /* ================================ ARABE ================================ */
  const VERBES = [['لعب', 'في السّاحة'], ['كتب', 'الدّرس'], ['خرج', 'من القسم'], ['رسم', 'شجرة'], ['جلس', 'قرب النّافذة'], ['فتح', 'الباب'], ['دخل', 'إلى المكتبة'], ['شرب', 'الماء'], ['ركب', 'الحافلة'], ['حمل', 'المحفظة']];
  const FIN = { 'أنا': 'تُ', 'أنتَ': 'تَ', 'أنتِ': 'تِ', 'هو': 'َ', 'هي': 'تْ', 'نحن': 'نا' };
  const madi = P => r => ({ items: serie(5, i => { const [v, s] = r.un(VERBES), p = P[i % P.length]; return c(`${p} … ${s}.`, v + FIN[p], ...r.tirer(Object.keys(FIN).filter(x => x !== p).map(x => v + FIN[x]), 3)); }) });
  const NOMS = ['صديق', 'كتاب', 'قلم', 'بيت', 'قسم', 'معلّم'];
  const POSS = { 'أنا': 'ي', 'أنتَ': 'كَ', 'أنتِ': 'كِ', 'هو': 'ه', 'هي': 'ها', 'نحن': 'نا' };
  const milk = P => r => ({ items: serie(5, i => { const n = r.un(NOMS), p = P[i % P.length]; return c(`${p} : هذا … (${n})`, n + POSS[p], ...r.tirer(Object.keys(POSS).filter(x => x !== p).map(x => n + POSS[x]), 3)); }) });
  const RENTREE = '«استيقظ فارس باكرًا يوم العودة المدرسيّة. لبس ميدعته وحمل محفظته الجديدة. أمام باب المدرسة، رأى طفلًا يبكي وحده. اقترب منه وسأله : ما اسمك؟ قال الطّفل : ستيتش. أمسك فارس يده ودخلا معًا إلى السّاحة.»';
  const BIBLIO = '«ذهبت بيّة إلى المكتبة مساء السّبت. بحثت عن قصّة عن البحر، فلم تجدها. سألت أمين المكتبة، فأخرج القصّة من رفّ عالٍ. جلست بيّة قرب النّافذة وقرأت حتّى أغلقت المكتبة أبوابها.»';
  const JARDIN = '«في يوم الأحد، عمل ماوي مع جدّه في الحديقة. قلع الجدّ الأعشاب، وسقى ماوي الأزهار. فجأةً صاح ماوي : انظر يا جدّي، سلحفاة صغيرة! وضعها في الظّلّ وقدّم لها ورقة خسّ. ابتسم الجدّ وقال : قلبك كبير يا ماوي.»';
  const ARABE = [
    { id: 'a1-jumla', titre: 'الجملة التّامّة', src: 'Guide officiel, unité 1, et épreuves du 1er trimestre',
      fiche: { but: 'سأتعلّم كيف أميّز الجملة التّامّة من الجملة النّاقصة.', sit: '📞 يقول فارس في الهاتف : «أمس ذهبت إلى...» ثمّ ينقطع الخطّ. هل فهمت ما أراد أن يقول؟',
        regles: ['الجملة التّامّة لها معنى كامل.', 'أبدأ بأوّل كلمة وأختم بنقطة، أو بعلامة ؟ أو !', 'إذا سألت «ماذا؟» أو «أين؟» ولم أجد الجواب، فقد تكون الجملة ناقصة.'], ex: '«أكل الولد التّفّاحة.» تامّة. «أكل الولد في...» ناقصة.' },
      niv: [
        { type: 'choice', consigne: 'هل الجملة تامّة أم ناقصة؟', banque: parmi([['«لعب الأطفال في السّاحة» …', 'تامّة'], ['«ذهبت أمّي إلى» …', 'ناقصة'], ['«الجوّ جميل اليوم» …', 'تامّة'], ['«وضع ماوي الكتاب فوق» …', 'ناقصة'], ['«كتب التّلميذ الدّرس» …', 'تامّة'], ['«الولد الذي ربح» …', 'ناقصة'], ['«عاد أبي من العمل» …', 'تامّة']], ['تامّة', 'ناقصة']) },
        { type: 'choice', consigne: 'أكمل الجملة لتصبح تامّة.', banque: [c('سافر فارس إلى …', 'العاصمة', 'يأكل', 'جميل'), c('شربت بيّة …', 'الماء', 'خرجت', 'فوق'), c('السّماء …', 'صافية', 'في', 'كتب'), c('يحبّ ماوي …', 'الرّياضة', 'أمس', 'تحت'), c('وضعت الكرّاس في …', 'المحفظة', 'سريع', 'كتبت'), c('… التّلاميذ إلى القسم.', 'دخل', 'كبير', 'باب')] },
        { type: 'order', consigne: 'أرتّب الكلمات لأكوّن جملة تامّة.', puce: '🔤', vide: 'رتّب كلّ الكلمات.', variantes: ranger([['ذهب', 'فارس', 'إلى', 'المدرسة'], ['المعلّمة', 'تقرأ', 'قصّةً', 'للتّلاميذ'], ['جلست', 'بيّة', 'تحت', 'الشّجرة'], ['لعب', 'الأطفال', 'في', 'السّاحة']]) }] },
    { id: 'a1-nawaa', titre: 'الجملة الفعليّة والجملة الاسميّة', src: 'Guide officiel, unités 1 à 3',
      fiche: { but: 'سأتعلّم كيف أميّز الجملة الفعليّة من الجملة الاسميّة.', sit: '🔎 «نام القطّ.» و«القطّ نائم.» نفس القطّ، لكنّ الجملتين لا تبدآن بنفس النّوع من الكلمات.',
        regles: ['الجملة الفعليّة تبدأ بفعل.', 'الجملة الاسميّة تبدأ باسم.', 'أنظر إلى أوّل كلمة في الجملة.'], ex: '«كتب ماوي» : فعليّة. «ماوي مجتهد» : اسميّة.' },
      niv: [
        { type: 'classify', consigne: 'أصنّف الجمل.', cats: ['جملة فعليّة', 'جملة اسميّة'], n: 6, banque: trier([['نام القطّ', 'كتب ماوي الدّرس', 'خرجت بيّة', 'نزل المطر'], ['القطّ نائم', 'ماوي مجتهد', 'الجوّ بارد', 'المدرسة كبيرة']]) },
        { type: 'classify', consigne: 'أنتبه إلى أوّل كلمة، ثمّ أصنّف.', cats: ['جملة فعليّة', 'جملة اسميّة'], n: 6, banque: trier([['يلعب فارس بالكرة', 'أغلقت المعلّمة الباب', 'يشرب الطّفل الحليب', 'سافر أبي أمس'], ['فارس يلعب بالكرة', 'الباب مغلق', 'الحليب في الكأس', 'أبي سافر أمس']]) },
        { type: 'choice', consigne: 'أحوّل : الجملة الفعليّة تصبح اسميّة، والاسميّة تصبح فعليّة.', banque: [c('نام الطّفل. ← …', 'الطّفل نام.', 'نام الطّفل.', 'الطّفل.'), c('العصفور طار. ← …', 'طار العصفور.', 'العصفور طائر.', 'طارت العصفور.'), c('رجعت بيّة. ← …', 'بيّة رجعت.', 'بيّة رجع.', 'رجعت بيّة.'), c('المطر نزل. ← …', 'نزل المطر.', 'نزلت المطر.', 'المطر غزير.'), c('فاز الفريق. ← …', 'الفريق فاز.', 'الفريق فازت.', 'فاز الفريق.')] }] },
    { id: 'a1-madi', titre: 'الفعل الماضي مع المفرد', src: 'Guide officiel, unités 1, 2 et 4',
      fiche: { but: 'سأتعلّم كيف أصرّف الفعل في الماضي مع أنا وأنتَ وأنتِ وهو وهي.', sit: '📔 أكتب في مذكّرتي ما فعلت أمس : لعبتُ، قرأتُ، رسمتُ. وإذا حكيت عن بيّة؟',
        regles: ['أنا لعبتُ · نحن لعبنا', 'أنتَ لعبتَ · أنتِ لعبتِ', 'هو لعبَ · هي لعبتْ'], ex: 'أنا كتبتُ، وهي كتبتْ : أنتبه إلى الحركة الأخيرة.' },
      niv: [{ type: 'choice', consigne: 'أختار الفعل المناسب للضّمير.', gen: madi(['أنا', 'هو', 'هي']) }, { type: 'choice', consigne: 'أختار الفعل المناسب للضّمير.', gen: madi(['أنتَ', 'أنتِ', 'أنا', 'نحن']) },
        { type: 'choice', consigne: 'أختار الضّمير المناسب للفعل.', banque: parmi([['… كتبتُ رسالة', 'أنا'], ['… لعبتْ بالحبل', 'هي'], ['… رسمتِ وردة يا بيّة', 'أنتِ'], ['… خرجنا إلى السّاحة', 'نحن'], ['… حملتَ المحفظة يا فارس', 'أنتَ'], ['… جلسنا قرب الجدّ', 'نحن'], ['… فتحتِ النّافذة يا تيانا', 'أنتِ']], ['أنا', 'هي', 'أنتِ', 'أنتَ', 'نحن']) }] },
    { id: 'a1-mukhatab', titre: 'أخاطب صديقي : زرتَ صديقكَ', src: 'Épreuves du 1er trimestre (transformation)',
      fiche: { but: 'سأتعلّم كيف أغيّر الجملة عندما أخاطب شخصًا آخر.', sit: '🔁 يحكي ستيتش : «زرتُ صديقي ولعبتُ معه.» أعيد الحكاية له : «زرتَ صديقكَ ولعبتَ معه.» ماذا تغيّر؟',
        regles: ['يتغيّر الفعل : زرتُ ← زرتَ ← زرتِ.', 'يتغيّر أيضًا آخر الاسم : كتابي، كتابكَ، كتابكِ، كتابه، كتابها.', 'أراجع كلّ كلمات الجملة، لا الفعل فقط.'], ex: 'أنا حملتُ محفظتي ← أنتَ حملتَ محفظتكَ.' },
      niv: [{ type: 'choice', consigne: 'لمن هذا الشّيء؟ أختار الكلمة المناسبة.', gen: milk(['أنا', 'أنتَ', 'أنتِ']) }, { type: 'choice', consigne: 'لمن هذا الشّيء؟ أختار الكلمة المناسبة.', gen: milk(['هو', 'هي', 'نحن', 'أنتَ', 'أنتِ']) },
        { type: 'choice', consigne: 'أحوّل الجملة حسب الضّمير.', banque: [c('زرتُ صديقي. (أنتَ) ← …', 'زرتَ صديقكَ.', 'زرتَ صديقي.', 'زرتُ صديقكَ.'), c('حملتُ محفظتي. (أنتِ) ← …', 'حملتِ محفظتكِ.', 'حملتِ محفظتي.', 'حملتَ محفظتكَ.'), c('كتبتُ درسي. (هو) ← …', 'كتبَ درسه.', 'كتبَ درسي.', 'كتبتْ درسها.'), c('رتّبتُ غرفتي. (هي) ← …', 'رتّبتْ غرفتها.', 'رتّبتْ غرفتي.', 'رتّبَ غرفته.'), c('ساعدتُ أمّي. (أنتَ) ← …', 'ساعدتَ أمّكَ.', 'ساعدتَ أمّي.', 'ساعدتُ أمّكَ.'), c('أكلتُ لمجتي. (نحن) ← …', 'أكلنا لمجتنا.', 'أكلنا لمجتي.', 'أكلتُ لمجتنا.')] }] },
    { id: 'a1-marbuta', titre: 'التّاء المربوطة : ة أو ـة', src: 'Guide officiel, unité 2, et épreuves du 1er trimestre',
      fiche: { but: 'سأتعلّم كيف أكتب التّاء المربوطة في آخر الكلمة.', sit: '✍️ «شجرة» و«حديقة» تنتهيان بنفس الصّوت، لكنّ شكل التّاء يختلف. لماذا؟',
        regles: ['بعد الحروف د، ذ، ر، ز، و، ا : أكتب ة منفصلة.', 'بعد الحروف الأخرى : أكتب ـة متّصلة.', 'عندما أقف، أنطقها «ه».'], ex: 'سيّارة (بعد الرّاء)، مدرسة (بعد السّين).' },
      niv: [
        { type: 'choice', consigne: 'أكمل الكلمة بالشّكل المناسب.', banque: parmi([['شجر…', 'ة'], ['مدرس…', 'ـــة'], ['ورد…', 'ة'], ['حديق…', 'ـــة'], ['سيّار…', 'ة'], ['قصّ…', 'ـــة'], ['كر…', 'ة'], ['محفظ…', 'ـــة']], ['ة', 'ـــة']) },
        { type: 'choice', consigne: 'أختار الكتابة الصّحيحة.', banque: [c('أكلت …', 'تفّاحة', 'تفّاحت', 'تفّاحه'), c('ركبت …', 'سيّارة', 'سيّارت', 'سيّاره'), c('فتحت …', 'النّافذة', 'النّافذت', 'النّافذه'), c('زرت … جميلة.', 'مدينة', 'مدينت', 'مدينه'), c('قرأت … ممتعة.', 'قصّة', 'قصّت', 'قصّه'), c('لعبت بـ… جديدة.', 'كرة', 'كرت', 'كره')] },
        { type: 'choice', consigne: 'أحوّل الكلمة إلى المؤنّث.', banque: [c('معلّم ← …', 'معلّمة', 'معلّمت', 'معلّمه'), c('كبير ← …', 'كبيرة', 'كبيرت', 'كبيرات'), c('قطّ ← …', 'قطّة', 'قطّت', 'قطّات'), c('لاعب ← …', 'لاعبة', 'لاعبت', 'لاعبه'), c('ماهر ← …', 'ماهرة', 'ماهرت', 'ماهره'), c('جديد ← …', 'جديدة', 'جديدت', 'جديده')] }] },
    { id: 'a1-madd', titre: 'المدّ بالألف والواو والياء', src: 'Guide officiel, unité 1',
      fiche: { but: 'سأتعلّم كيف أكتب المدّ عندما أسمع صوتًا طويلًا.', sit: '👂 «كَتَبَ» و«كاتَبَ» : حرف واحد يغيّر المعنى! يجب أن أسمع جيّدًا.',
        regles: ['صوت طويل «آ» : أكتب ا (باب).', 'صوت طويل «أو» : أكتب و (سوق).', 'صوت طويل «إي» : أكتب ي (كبير).', 'الحركة القصيرة لا أكتب لها حرفًا.'], ex: 'عصفور : أسمع واوًا طويلة بعد الفاء.' },
      niv: [
        { type: 'classify', consigne: 'أصنّف الكلمات حسب المدّ.', cats: ['مدّ بالألف', 'مدّ بالواو', 'مدّ بالياء'], n: 6, banque: trier([['باب', 'كتاب', 'نار'], ['سوق', 'عصفور', 'حوت'], ['كبير', 'فيل', 'طريق']]) },
        { type: 'choice', consigne: 'أختار الكتابة الصّحيحة.', banque: [c('يعيش … في البحر.', 'الحوت', 'الحت', 'الحيت'), c('كتبت بـ…', 'القلم', 'القالم', 'القليم'), c('… في السّماء.', 'العصفور', 'العصفر', 'العصفار'), c('الفيل حيوان …', 'كبير', 'كبر', 'كبور'), c('أغلقت …', 'الباب', 'البب', 'البوب'), c('اشترينا الخضر من …', 'السّوق', 'السّق', 'السّيق')] },
        { type: 'choice', consigne: 'أنتبه إلى المدّ في آخر الكلمة.', banque: [c('هذا … الكبير. (لي)', 'أخي', 'أخ', 'أخو'), c('الأولاد … إلى السّاحة.', 'خرجوا', 'خرجو', 'خرج'), c('أنا وفارس … الدّرس.', 'كتبنا', 'كتبن', 'كتبنَ'), c('يا بيّة، … الباب.', 'افتحي', 'افتحِ', 'افتحو'), c('زرت … في المستشفى. (أنا)', 'جدّي', 'جدِّ', 'جدّو')] }] },
    { id: 'a1-tartib', titre: 'أرتّب الأحداث : و، فـ، ثمّ', src: 'Épreuves du 1er trimestre (ordre des événements)',
      fiche: { but: 'سأتعلّم كيف أرتّب أحداث الحكاية وأربط بينها.', sit: '🎬 شاهدت حكاية مقطّعة إلى صور مخلوطة. كيف أعيدها إلى التّرتيب؟',
        regles: ['و : أجمع بين شيئين.', 'فـ : حدث يأتي بسرعة بعد الأوّل.', 'ثمّ : حدث يأتي بعد وقت.', 'أبحث عن البداية، ثمّ المشكل، ثمّ النّهاية.'], ex: 'سقط الطّفل فبكى، ثمّ جاءت أمّه.' },
      niv: [
        { type: 'choice', consigne: 'أختار البداية أو النّهاية المناسبة.', banque: [c('تبدأ الحكاية غالبًا بـ…', 'في يوم من الأيّام', 'وفي النّهاية', 'ثمّ عاد'), c('تنتهي الحكاية غالبًا بـ…', 'وفي النّهاية', 'ذات صباح', 'فجأةً'), c('لأعلن عن المشكل، أكتب …', 'فجأةً', 'وهكذا انتهى', 'كان يا ما كان'), c('غسلت يديّ … أكلت.', 'ثمّ', 'أو', 'لكن'), c('اشتريت خبزًا … حليبًا.', 'و', 'ثمّ لا', 'لكن')] },
        { type: 'order', consigne: 'أرتّب الأحداث (ألمس بالتّرتيب).', puce: '📖', vide: 'رتّب كلّ الأحداث.', variantes: ranger([['استيقظ فارس', 'غسل وجهه', 'تناول فطور الصّباح', 'خرج إلى المدرسة'], ['خلطت أمّي الدّقيق والبيض', 'صبّت العجين في الطّبق', 'وضعت الطّبق في الفرن', 'أكلنا الكعكة'], ['زرع الجدّ بذرة', 'سقاها كلّ يوم', 'ظهرت نبتة صغيرة', 'تفتّحت الزّهرة']]) },
        { type: 'order', consigne: 'أرتّب جمل الحكاية (ألمس بالتّرتيب).', puce: '📖', vide: 'رتّب كلّ الجمل.', variantes: ranger([['ذات صباح، خرجت بيّة إلى الحديقة', 'فجأةً، سمعت صوتًا ضعيفًا', 'بحثت فوجدت عصفورًا جريحًا', 'عالجته بلطف أيّامًا', 'وفي النّهاية، طار العصفور سعيدًا'], ['في يوم من الأيّام، ذهب ماوي إلى السّوق', 'اشترى الخبز ودفع الثّمن', 'في الطّريق، اكتشف أنّ محفظته ضاعت', 'رجع إلى المتجر مسرعًا', 'وأخيرًا، أعادها له البائع']]) }] },
    { id: 'a1-fahm', titre: 'أقرأ وأفهم حكاية قصيرة', src: 'Épreuves du 1er trimestre (personnages, indices)',
      fiche: { but: 'سأتعلّم كيف أجد في الحكاية من؟ وأين؟ ومتى؟ وماذا حدث؟', sit: '👑 الأميرة تقرأ مرّتين : مرّة ليفهم، ومرّة ليجد الدّليل.',
        regles: ['الشّخصيّات : من؟', 'المكان : أين؟ الزّمان : متى؟', 'لأثبت جوابي، أبحث عن كلمة في النّصّ.'], ex: '«رأى طفلًا يبكي» : القرينة التي تدلّ على أنّ الطّفل حزين.' },
      niv: [
        { type: 'choice', consigne: 'أقرأ الحكاية كلّها، ثمّ أجيب.', variantes: [
          { histoire: RENTREE, items: [c('متى حدثت الحكاية؟ …', 'يوم العودة المدرسيّة', 'يوم العيد', 'في العطلة'), c('ماذا حمل فارس؟ …', 'محفظة جديدة', 'كرة', 'قصّة'), c('ما اسم الطّفل؟ …', 'ستيتش', 'ماوي', 'فارس')] },
          { histoire: BIBLIO, items: [c('أين ذهبت بيّة؟ …', 'إلى المكتبة', 'إلى البحر', 'إلى السّوق'), c('متى ذهبت؟ …', 'مساء السّبت', 'صباح الأحد', 'ليلًا'), c('عن ماذا تتحدّث القصّة التي تبحث عنها؟ …', 'البحر', 'الغابة', 'الفضاء')] }] },
        { type: 'choice', consigne: 'أقرأ الحكاية كلّها، ثمّ أبحث عن القرينة.', variantes: [
          { histoire: JARDIN, items: [c('من سقى الأزهار؟ …', 'ماوي', 'الجدّ', 'السّلحفاة'), c('أين وضع ماوي السّلحفاة؟ …', 'في الظّلّ', 'في الماء', 'في صندوق'), c('القرينة التي تدلّ على أنّ ماوي يحبّ الحيوانات : …', 'قدّم لها ورقة خسّ', 'سقى الأزهار', 'عمل يوم الأحد')] },
          { histoire: RENTREE, items: [c('القرينة التي تدلّ على أنّ ستيتش حزين : …', 'يبكي وحده', 'محفظته جديدة', 'دخلا معًا'), c('أين كان ستيتش؟ …', 'أمام باب المدرسة', 'في القسم', 'في المنزل'), c('ماذا فعل فارس في النّهاية؟ …', 'أمسك يد ستيتش', 'ترك ستيتش وحده', 'عاد إلى المنزل')] }] },
        { type: 'choice', consigne: 'أقرأ وأفكّر : الجواب غير مكتوب مباشرةً.', variantes: [
          { histoire: BIBLIO, items: [c('كيف هي بيّة؟ …', 'تحبّ المطالعة', 'تخاف من الكتب', 'كسولة'), c('القرينة التي تثبت ذلك : …', 'قرأت حتّى أغلقت المكتبة', 'لم تجد القصّة', 'الرّفّ عالٍ'), c('لماذا لم تجد القصّة وحدها؟ …', 'لأنّها في رفّ عالٍ', 'لأنّ المكتبة مغلقة', 'لأنّها لا تقرأ')] },
          { histoire: JARDIN, items: [c('ماذا يقصد الجدّ بـ«قلبك كبير»؟ …', 'أنت حنون', 'أنت مريض', 'أنت طويل'), c('أفضل عنوان للحكاية : …', 'ضيفة في الحديقة', 'رحلة إلى البحر', 'يوم في المدرسة'), c('لماذا وضع ماوي السّلحفاة في الظّلّ؟ …', 'ليحميها من الشّمس', 'ليخفيها عن جدّه', 'لتنام في اللّيل')] }] }] }
  ];

  /* =============================== FRANÇAIS =============================== */
  const er = r => ['e', 'es', 'e', 'ons', 'ez', 'ent'].map(f => r + f);
  const PRES = { 'être': ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'], avoir: ['ai', 'as', 'a', 'avons', 'avez', 'ont'], chanter: er('chant'), jouer: er('jou'), regarder: er('regard'), dessiner: er('dessin'), aimer: er('aim'), porter: er('port') };
  const SUITE = { 'être': 'en classe', avoir: 'un ballon', chanter: 'une chanson', jouer: 'dans la cour', regarder: 'un film', dessiner: 'un dragon', aimer: 'les histoires', porter: 'un sac' };
  const CABANE = 'Pendant les vacances, Maui et Baya construisent une cabane au fond du jardin. Maui apporte des planches. Baya accroche un vieux drap bleu pour faire le toit. Soudain, un grand coup de vent emporte le drap dans le figuier ! Les deux enfants éclatent de rire. Le grand-père arrive avec une corde et un escabeau. Une heure plus tard, la cabane est solide.';
  const CHAT = 'Ce matin, Tiana ne trouve plus son chat Moka. Elle regarde sous le lit, derrière le canapé et dans le placard. Rien ! Elle pose alors sa gamelle près de la porte et attend sans faire de bruit. Le panier à linge bouge un peu. Deux oreilles grises sortent d\'une serviette. « Te voilà, petit coquin ! » dit Tiana.';
  const FRANCAIS = [
    { id: 'f1-phrase', titre: 'La phrase', src: 'Progression type du CE2, période 1',
      fiche: { but: 'tu vas apprendre à reconnaître une phrase et à choisir son point.', sit: '🤖 Un robot parle : « mange pomme le garçon une ». Les mots sont là, mais on ne comprend rien !',
        regles: ['Une phrase a du sens. Elle commence par une **majuscule** et finit par un **point**.', '**.** pour raconter, **?** pour poser une question, **!** pour montrer une émotion ou donner un ordre fort.'], ex: 'Où vas-tu **?** Je vais au stade**.** Quelle chance **!**' },
      niv: [
        { type: 'choice', consigne: 'Choisis le signe qui termine la phrase.', banque: parmi([['Où est mon cahier …', '?'], ['Le chat dort sur le tapis …', '.'], ['Quel but magnifique …', '!'], ['Est-ce que tu viens …', '?'], ['Nous habitons à Tunis …', '.'], ['Attention, ça brûle …', '!'], ['Combien coûte ce livre …', '?'], ['Aladdin range sa chambre …', '.']], ['.', '?', '!']) },
        { type: 'choice', consigne: 'Trouve la vraie phrase, bien écrite.', banque: [c('…', 'Le chien aboie.', 'le chien aboie.', 'Chien le aboie.'), c('…', 'Baya lit un livre.', 'Baya lit un livre', 'Un lit Baya livre.'), c('…', 'As-tu faim ?', 'as-tu faim', 'Faim as tu ?'), c('…', 'Il pleut.', 'il pleut', 'Pleut il.'), c('…', 'Nous jouons dehors.', 'nous jouons dehors.', 'Dehors nous jouons'), c('…', 'Quel beau dessin !', 'quel beau dessin', 'Dessin beau quel !')] },
        { type: 'order', consigne: 'Remets les mots dans l\'ordre pour faire une phrase.', puce: '🔤', vide: 'Range tous les mots.', variantes: ranger([['Le', 'petit', 'chat', 'boit', 'son lait.'], ['Stitch', 'range', 'ses livres', 'dans son sac.'], ['Est-ce que', 'tu', 'viens', 'au stade ?'], ['Ma', 'grand-mère', 'prépare', 'un gâteau.']]) }] },
    { id: 'f1-verbe', titre: 'Le verbe et son infinitif', src: 'Progression type du CE2, périodes 1 et 2',
      fiche: { but: 'tu vas apprendre à trouver le verbe et à donner son infinitif.', sit: '🎬 « Aladdin court. Hier, il courait. Demain, il courra. » Un mot change tout le temps : c\'est lui, le verbe !',
        regles: ['Pour trouver le verbe, je change le temps : hier, demain. Le mot qui change est le verbe.', 'Je peux aussi l\'encadrer : il **ne** court **pas**.', 'Son nom, c\'est l\'**infinitif** : courir, manger, prendre.'], ex: 'Nous mang**eons** une pomme → verbe **manger**.' },
      niv: [
        { type: 'choice', consigne: 'Trouve le verbe de la phrase.', banque: [c('Le chat dort sur le lit. → …', 'dort', 'chat', 'lit'), c('Baya chante une chanson. → …', 'chante', 'chanson', 'Baya'), c('Les enfants jouent dehors. → …', 'jouent', 'enfants', 'dehors'), c('Aujourd\'hui, il pleut. → …', 'pleut', 'aujourd\'hui', 'il'), c('Mon frère mange une pomme. → …', 'mange', 'pomme', 'frère'), c('Nous sommes contents. → …', 'sommes', 'contents', 'nous')] },
        { type: 'choice', consigne: 'Trouve l\'infinitif du verbe.', banque: [c('Il finit son dessin. → …', 'finir', 'fini', 'finit'), c('Nous mangeons. → …', 'manger', 'mangé', 'mangeons'), c('Tu prends le bus. → …', 'prendre', 'prends', 'prener'), c('Je suis en retard. → …', 'être', 'avoir', 'suivre'), c('Elles ont un chien. → …', 'avoir', 'être', 'aller'), c('Vous allez au parc. → …', 'aller', 'avoir', 'allez'), c('Il voit un oiseau. → …', 'voir', 'vouloir', 'voit')] },
        { type: 'text', consigne: 'Écris l\'infinitif du verbe.', banque: ecrire([['Je dessine un chat. → __', 'dessiner'], ['Tu es gentil. → __', 'être'], ['Nous avons faim. → __', 'avoir'], ['Ils dansent. → __', 'danser'], ['Elle va à l\'école. → __', 'aller'], ['Vous regardez la mer. → __', 'regarder'], ['On parle doucement. → __', 'parler']]) }] },
    { id: 'f1-sujet', titre: 'Le sujet du verbe', src: 'Progression type du CE2, périodes 1 et 2',
      fiche: { but: 'tu vas apprendre à trouver le sujet, celui qui commande le verbe.', sit: '🎮 Le sujet tient la manette : s\'il change, le verbe change aussi. « Le chien aboie. Les chiens aboient. »',
        regles: ['Je pose la question : **Qui est-ce qui** + verbe ?', 'Je peux remplacer le sujet par il, elle, ils ou elles.', 'Le verbe s\'accorde toujours avec son sujet.'], ex: 'Mes amis arrivent. Qui est-ce qui arrive ? **Mes amis**.' },
      niv: [
        { type: 'choice', consigne: 'Trouve le sujet du verbe.', banque: [c('Le facteur apporte une lettre. → …', 'Le facteur', 'une lettre', 'apporte'), c('Ma sœur dessine un arbre. → …', 'Ma sœur', 'un arbre', 'dessine'), c('Nous lavons la voiture. → …', 'Nous', 'la voiture', 'lavons'), c('Les oiseaux chantent. → …', 'Les oiseaux', 'chantent'), c('Ce matin, Aladdin court. → …', 'Aladdin', 'Ce matin', 'court'), c('Le vent pousse les nuages. → …', 'Le vent', 'les nuages', 'pousse')] },
        { type: 'choice', consigne: 'Par quel pronom peut-on remplacer le sujet ?', banque: parmi([['Mon père travaille. → …', 'Il'], ['Baya et Tiana dansent. → …', 'Elles'], ['La maîtresse lit. → …', 'Elle'], ['Stitch et Baya jouent. → …', 'Ils'], ['Les chats dorment. → …', 'Ils'], ['Les fleurs poussent. → …', 'Elles'], ['Ma tante arrive. → …', 'Elle']], ['Il', 'Elle', 'Ils', 'Elles']) },
        { type: 'choice', consigne: 'Accorde le verbe avec son sujet.', banque: [c('Les enfants … dans la cour.', 'jouent', 'joue', 'joues'), c('Le chien de mes voisins … fort.', 'aboie', 'aboient', 'aboies'), c('Tiana et moi … un gâteau.', 'préparons', 'prépare', 'préparent'), c('Dans le jardin … les oiseaux.', 'chantent', 'chante', 'chantes'), c('Tu … très bien.', 'nages', 'nage', 'nagent'), c('Toute la classe … le film.', 'regarde', 'regardent', 'regardes')] }] },
    { id: 'f1-present', titre: 'Le présent : être, avoir et verbes en -er', src: 'Progression type du CE2, périodes 1 et 2',
      fiche: { but: 'tu vas apprendre à conjuguer être, avoir et les verbes en -er au présent.', sit: '🎤 Au téléphone, Maui raconte ce qu\'il fait en ce moment : « Je suis dehors, j\'ai mon ballon et je joue ! »',
        regles: ['Verbes en -er : **-e, -es, -e, -ons, -ez, -ent**.', 'Être : je suis, tu es, il est, nous sommes, vous êtes, ils sont.', 'Avoir : j\'ai, tu as, il a, nous avons, vous avez, ils ont.', 'Avec **tu**, il y a toujours un **s** ici.'], ex: 'Tu chant**es** et elles chant**ent** : le son est le même, pas la fin !' },
      niv: [{ type: 'choice', consigne: 'Choisis la bonne forme du verbe au présent.', gen: conj(PRES, SUITE, ['être', 'avoir'], '') }, { type: 'choice', consigne: 'Choisis la bonne forme du verbe au présent.', gen: conj(PRES, SUITE, ['chanter', 'jouer', 'regarder', 'dessiner', 'aimer', 'porter'], '') }, { type: 'text', consigne: 'Écris le verbe au présent.', gen: conj(PRES, SUITE, Object.keys(PRES), '', 1) }] },
    { id: 'f1-nom', titre: 'Le nom et son déterminant', src: 'Progression type du CE2, périodes 1 et 2',
      fiche: { but: 'tu vas apprendre à reconnaître les noms, leur genre et leur nombre.', sit: '🏷️ Imagine une étiquette sur chaque chose : table, chat, Tunis, Baya. Ce sont des noms !',
        regles: ['Le **nom commun** a souvent un déterminant : le chat, une table.', 'Le **nom propre** commence par une majuscule : Tunis, Baya.', 'Le déterminant donne le genre et le nombre : un, une, des.', 'Au pluriel, le nom prend souvent un **-s**.'], ex: 'une table → des table**s**.' },
      niv: [
        { type: 'classify', consigne: 'Nom commun ou nom propre ?', cats: ['Nom commun', 'Nom propre'], n: 6, banque: trier([['ballon', 'école', 'chat', 'montagne'], ['Tunis', 'Baya', 'Afrique', 'Paris']]) },
        { type: 'choice', consigne: 'Choisis le bon déterminant.', banque: [c('… maison est grande.', 'La', 'Le', 'Les'), c('Je mange … pommes.', 'des', 'un', 'une'), c('… chien aboie.', 'Le', 'La', 'Les'), c('Elle porte … robe rouge.', 'une', 'un', 'des'), c('… amis de Maui arrivent.', 'Les', 'Le', 'La'), c('Il a … nouveau vélo.', 'un', 'une', 'des'), c('J\'ai perdu … clés.', 'mes', 'mon', 'ma')] },
        { type: 'classify', consigne: 'Range chaque mot à sa place.', cats: ['Nom', 'Verbe', 'Déterminant'], n: 7, banque: trier([['jardin', 'histoire', 'fenêtre'], ['courir', 'écrire', 'dormir'], ['une', 'mes', 'les']]) }] },
    { id: 'f1-alphabet', titre: 'L\'ordre alphabétique et le dictionnaire', src: 'Progression type du CE2, période 1',
      fiche: { but: 'tu vas apprendre à ranger des mots pour les trouver vite dans le dictionnaire.', sit: '📚 Chercher « girafe » dans tout le dictionnaire prendrait des heures. Avec l\'alphabet, il faut une minute !',
        regles: ['Je compare la **première lettre** des mots.', 'Si elle est la même, je compare la **deuxième**, puis la troisième.', 'Dans le dictionnaire : le verbe est à l\'infinitif, le nom au singulier.'], ex: 'b**a**lle, b**o**l, b**u**s.' },
      niv: [
        { type: 'order', consigne: 'Range les mots dans l\'ordre alphabétique.', puce: '🔤', vide: 'Range tous les mots.', variantes: ranger([['arbre', 'école', 'lune', 'soleil'], ['ballon', 'gomme', 'maison', 'vélo'], ['chat', 'fleur', 'neige', 'train']]) },
        { type: 'order', consigne: 'Range les mots : regarde aussi la deuxième lettre.', puce: '🔤', vide: 'Range tous les mots.', variantes: ranger([['balle', 'bille', 'bol', 'bus'], ['lapin', 'lettre', 'livre', 'loup'], ['main', 'mer', 'miel', 'mur']]) },
        { type: 'choice', consigne: 'Où chercher dans le dictionnaire ?', banque: [c('Pour comprendre « nous mangions », je cherche …', 'manger', 'mangions', 'nous'), c('Pour comprendre « chevaux », je cherche …', 'cheval', 'chevaux', 'cheveu'), c('« Piano » se trouve entre …', 'phare et pied', 'pluie et pomme', 'pain et peur'), c('Entre « carte » et « cerise », on trouve …', 'casque', 'citron', 'cage'), c('Pour comprendre « belles », je cherche …', 'beau', 'belles', 'balle'), c('Le mot qui vient juste après « table » : …', 'tableau', 'tabac', 'soupe')] }] },
    { id: 'f1-homophones', titre: 'a ou à, et ou est', src: 'Progression type du CE2, périodes 1 et 2',
      fiche: { but: 'tu vas apprendre à choisir entre a et à, puis entre et et est.', sit: '👯 Ces mots sont des jumeaux : on les entend pareil, mais on ne les écrit pas pareil.',
        regles: ['**a** : je peux dire « avait » (Elle a faim → Elle avait faim).', '**à** : je ne peux pas dire « avait ».', '**est** : je peux dire « était ».', '**et** : je peux dire « et puis ».'], ex: 'Aladdin **est** content **et** il **a** un cadeau **à** ouvrir.' },
      niv: [
        { type: 'choice', consigne: 'Choisis : a ou à.', banque: hom([['Baya … un nouveau livre.', 0], ['Je vais … l\'école.', 1], ['Il … mal au pied.', 0], ['Nous partons … midi.', 1], ['Ma sœur … huit ans.', 0], ['Il apprend … nager.', 1], ['Le chat … soif.', 0], ['On joue … cache-cache.', 1]], ['a', 'à']) },
        { type: 'choice', consigne: 'Choisis : et ou est.', banque: hom([['Le ciel … bleu.', 1], ['J\'ai un chat … un chien.', 0], ['La porte … ouverte.', 1], ['Aladdin … Maui arrivent.', 0], ['Mon père … au travail.', 1], ['Il mange … il boit.', 0], ['Où … ton cahier ?', 1], ['Un pull rouge … noir.', 0]], ['et', 'est']) },
        { type: 'text', consigne: 'Écris a, à, et ou est.', banque: ecrire([['Tiana __ une idée.', 'a'], ['Le bus __ en retard.', 'est'], ['Il pense __ ses vacances.', 'à'], ['Du pain __ du beurre.', 'et'], ['Mon ami habite __ Sfax.', 'à'], ['Elle __ gagné le match.', 'a'], ['La soupe __ chaude.', 'est'], ['Maui rit __ chante.', 'et']], 'exact') }] },
    { id: 'f1-lire', titre: 'Lire et comprendre une histoire', src: 'Progression type du CE2, périodes 1 et 2',
      fiche: { but: 'tu vas apprendre à chercher les réponses dans une histoire.', sit: '👑 La princesse lit deux fois : une fois pour découvrir l\'histoire, une fois pour trouver les preuves.',
        regles: ['Qui ? Où ? Quand ? Que se passe-t-il ?', 'Je retourne dans le texte pour vérifier.', 'Parfois la réponse n\'est pas écrite : je réunis les indices.'], ex: '« Deux oreilles grises sortent » : je comprends que le chat est gris.' },
      niv: [
        { type: 'choice', consigne: 'Lis toute l\'histoire, puis réponds.', variantes: [
          { histoire: CABANE, items: [c('Où est la cabane ? …', 'au fond du jardin', 'dans la forêt', 'sur la plage'), c('De quelle couleur est le drap ? …', 'bleu', 'rouge', 'blanc'), c('Qui apporte les planches ? …', 'Maui', 'Baya', 'le grand-père')] },
          { histoire: CHAT, items: [c('Comment s\'appelle le chat ? …', 'Moka', 'Tiana', 'Coquin'), c('Où Tiana regarde-t-elle d\'abord ? …', 'sous le lit', 'dans le jardin', 'dans le panier'), c('Où était le chat ? …', 'dans le panier à linge', 'derrière le canapé', 'dans le placard')] }] },
        { type: 'choice', consigne: 'Lis toute l\'histoire, puis réponds.', variantes: [
          { histoire: CABANE, items: [c('Quel est le problème ? …', 'Le vent emporte le toit.', 'La cabane brûle.', 'Il n\'y a plus de planches.'), c('Qui aide les enfants ? …', 'le grand-père', 'un voisin', 'personne'), c('Combien de temps faut-il ensuite ? …', 'une heure', 'une minute', 'une semaine')] },
          { histoire: CHAT, items: [c('Pourquoi Tiana pose-t-elle la gamelle ? …', 'pour attirer le chat', 'pour la laver', 'pour manger'), c('Quel indice montre où est le chat ? …', 'Le panier bouge.', 'La porte s\'ouvre.', 'Le lit grince.'), c('Pourquoi attend-elle sans bruit ? …', 'pour ne pas faire peur au chat', 'parce qu\'elle dort', 'parce qu\'elle est punie')] }] },
        { type: 'choice', consigne: 'Réfléchis : la réponse n\'est pas écrite directement.', variantes: [
          { histoire: CABANE, items: [c('Pourquoi les enfants rient-ils ? …', 'Ils prennent le problème avec humour.', 'Ils se moquent du grand-père.', 'Ils ont peur.'), c('À quoi sert l\'escabeau ? …', 'à attraper le drap dans l\'arbre', 'à s\'asseoir', 'à couper les planches'), c('Le meilleur titre : …', 'Une cabane contre le vent', 'Un voyage en train', 'Le chat perdu')] },
          { histoire: CHAT, items: [c('De quelle couleur est Moka ? …', 'gris', 'noir', 'roux'), c('Comment se sent Tiana à la fin ? …', 'soulagée et amusée', 'en colère', 'triste'), c('Le meilleur titre : …', 'Moka joue à cache-cache', 'Le linge sale', 'Une nuit au zoo')] }] }] }
  ];

  /* ================================ ANGLAIS ================================ */
  const ANGLAIS = [
    { id: 'n1-hello', titre: 'Hello! Se présenter', src: 'Socle de début d\'année',
      fiche: { but: 'tu vas apprendre à saluer et à te présenter en anglais.', sit: '👋 Un nouvel élève arrive d\'Angleterre. Que lui dis-tu ?',
        regles: ['**Hello! What\'s your name?** Bonjour, comment t\'appelles-tu ?', '**My name\'s Aladdin.** Je m\'appelle Aladdin.', '**How old are you? I\'m eight.** Quel âge as-tu ? J\'ai huit ans.', '**How are you? I\'m fine, thank you.** Comment vas-tu ? Bien, merci.'], ex: 'Pour l\'âge, on dit **I\'m** eight, jamais « I have eight ».' },
      niv: [
        { type: 'choice', consigne: 'Choisis la bonne réponse.', banque: [c('What\'s your name? …', 'My name\'s Aladdin.', 'I\'m eight.', 'It\'s blue.'), c('How old are you? …', 'I\'m eight.', 'I\'m fine.', 'My name\'s Baya.'), c('How are you? …', 'I\'m fine, thank you.', 'I\'m eight.', 'It\'s Monday.'), c('« Au revoir » se dit …', 'Goodbye', 'Hello', 'Please'), c('« S\'il te plaît » se dit …', 'Please', 'Thank you', 'Sorry'), c('« Merci » se dit …', 'Thank you', 'Please', 'Goodbye')] },
        { type: 'order', consigne: 'Remets les mots dans l\'ordre.', puce: '🔤', vide: 'Range tous les mots.', variantes: ranger([['What\'s', 'your', 'name?'], ['How', 'old', 'are', 'you?'], ['I\'m', 'fine,', 'thank', 'you.'], ['Nice', 'to', 'meet', 'you.']]) },
        { type: 'text', consigne: 'Écris le mot qui manque.', banque: ecrire([['What\'s your __? My name\'s Maui.', 'name'], ['How __ are you? I\'m eight.', 'old'], ['How are __? I\'m fine.', 'you'], ['Thank __!', 'you'], ['My __ is Baya.', 'name'], ['How old __ you?', 'are']]) }] },
    { id: 'n1-days', titre: 'Days, numbers and colours', src: 'Socle de début d\'année',
      fiche: { but: 'tu vas apprendre les jours, les nombres jusqu\'à 20 et les couleurs.', sit: '📅 « On Monday, I play football. » Pour raconter ta semaine, il te faut les jours !',
        regles: ['**Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday** : toujours avec une majuscule.', '**eleven, twelve** puis **-teen** : thirteen, fourteen, fifteen...', 'La couleur se place **avant** le nom : a **red** ball.'], ex: 'a blue pen : un stylo bleu.' },
      niv: [
        { type: 'choice', consigne: 'Choisis la bonne traduction.', banque: [c('rouge : …', 'red', 'blue', 'green'), c('jaune : …', 'yellow', 'white', 'brown'), c('lundi : …', 'Monday', 'Sunday', 'Friday'), c('dimanche : …', 'Sunday', 'Saturday', 'Monday'), c('douze : …', 'twelve', 'twenty', 'two'), c('noir : …', 'black', 'blue', 'grey'), c('quinze : …', 'fifteen', 'five', 'fourteen')] },
        { type: 'choice', consigne: 'Complète.', banque: [c('Monday, Tuesday, …', 'Wednesday', 'Friday', 'Sunday'), c('After Friday comes …', 'Saturday', 'Thursday', 'Monday'), c('seven + six = …', 'thirteen', 'twelve', 'fifteen'), c('ten + ten = …', 'twenty', 'twelve', 'eleven'), c('« un ballon rouge » : …', 'a red ball', 'a ball red', 'red a ball'), c('eleven, twelve, …', 'thirteen', 'fourteen', 'ten'), c('blue + yellow = …', 'green', 'orange', 'pink')] },
        { type: 'text', consigne: 'Écris en anglais, en toutes lettres.', banque: ecrire([['8 : __', 'eight'], ['11 : __', 'eleven'], ['3 : __', 'three'], ['vert : __', 'green'], ['blanc : __', 'white'], ['5 : __', 'five'], ['bleu : __', 'blue']]) }] },
    { id: 'n1-school', titre: 'At school: It\'s a..., There is...', src: 'Socle de début d\'année',
      fiche: { but: 'tu vas apprendre à nommer les objets de la classe.', sit: '🎒 Vide ton cartable en anglais : a pen, a book, a ruler... Que reste-t-il au fond ?',
        regles: ['**What\'s this? It\'s a pen.** Qu\'est-ce que c\'est ? C\'est un stylo.', '**a** devant une consonne, **an** devant une voyelle : a book, **an** eraser.', 'Au pluriel : **They\'re** pens.'], ex: 'It\'s **an** apple. They\'re apple**s**.' },
      niv: [
        { type: 'choice', consigne: 'Choisis la bonne traduction.', banque: [c('un livre : …', 'a book', 'a bag', 'a desk'), c('une règle : …', 'a ruler', 'a pen', 'a chair'), c('un cartable : …', 'a school bag', 'a pencil case', 'a book'), c('une chaise : …', 'a chair', 'a board', 'a desk'), c('un crayon : …', 'a pencil', 'a pen', 'a ruler'), c('un professeur : …', 'a teacher', 'a pupil', 'a friend')] },
        { type: 'choice', consigne: 'a ou an ?', banque: hom([['It\'s … apple.', 1], ['It\'s … book.', 0], ['It\'s … orange.', 1], ['It\'s … pencil.', 0], ['It\'s … eraser.', 1], ['It\'s … desk.', 0], ['It\'s … elephant.', 1]], ['a', 'an']) },
        { type: 'choice', consigne: 'Choisis la bonne phrase.', banque: [c('What\'s this? …', 'It\'s a pen.', 'They\'re pens.', 'I\'m a pen.'), c('What are these? …', 'They\'re books.', 'It\'s a books.', 'It\'s books.'), c('Is it a ruler? Yes, …', 'it is.', 'it isn\'t.', 'they are.'), c('Is it a bag? No, …', 'it isn\'t.', 'it is.', 'I\'m not.'), c('« un stylo bleu » : …', 'a blue pen', 'a pen blue', 'an blue pen'), c('The pen is … the bag. (dans)', 'in', 'on', 'under')] }] },
    { id: 'n1-have', titre: 'I have got: ce que j\'ai', src: 'Socle de début d\'année',
      fiche: { but: 'tu vas apprendre à dire ce que tu as et à parler des animaux.', sit: '🐶 Stitch montre une photo : « I\'ve got a dog. » Et toi ?',
        regles: ['**I\'ve got** a cat : j\'ai un chat.', '**He\'s got / She\'s got** : il a, elle a.', '**Have you got** a pet? Yes, I have. No, I haven\'t.'], ex: 'I **haven\'t got** a dog : je n\'ai pas de chien.' },
      niv: [
        { type: 'choice', consigne: 'Choisis l\'animal.', banque: [c('un chien : …', 'a dog', 'a cat', 'a duck'), c('un oiseau : …', 'a bird', 'a fish', 'a horse'), c('un poisson : …', 'a fish', 'a bird', 'a frog'), c('un lapin : …', 'a rabbit', 'a mouse', 'a cow'), c('un cheval : …', 'a horse', 'a house', 'a sheep'), c('une souris : …', 'a mouse', 'a cat', 'a goat')] },
        { type: 'choice', consigne: 'Complète la phrase.', banque: [c('I … got a bike.', 'have', 'has', 'am'), c('Baya … got a cat.', 'has', 'have', 'is'), c('… you got a pen?', 'Have', 'Has', 'Are'), c('He … got a red ball.', 'has', 'have', 'are'), c('We … got a dog.', 'have', 'has', 'is'), c('Have you got a pet? Yes, I …', 'have', 'has', 'am')] },
        { type: 'order', consigne: 'Remets les mots dans l\'ordre.', puce: '🔤', vide: 'Range tous les mots.', variantes: ranger([['I', 'have', 'got', 'a', 'dog.'], ['Have', 'you', 'got', 'a', 'pen?'], ['She', 'has', 'got', 'a', 'bird.'], ['I', 'haven\'t', 'got', 'a', 'bike.']]) }] },
    { id: 'n1-family', titre: 'My family: he\'s, she\'s', src: 'Socle de début d\'année',
      fiche: { but: 'tu vas apprendre à présenter ta famille.', sit: '👨‍👩‍👧 Tiana ouvre un album photo : « This is my mother. She\'s nice. »',
        regles: ['**mother, father, sister, brother, grandmother, grandfather**.', '**He\'s** pour un garçon ou un homme, **She\'s** pour une fille ou une femme.', '**This is my brother.** Voici mon frère.'], ex: 'This is my sister. **She\'s** ten.' },
      niv: [
        { type: 'choice', consigne: 'Choisis la bonne traduction.', banque: [c('la mère : …', 'mother', 'father', 'sister'), c('le frère : …', 'brother', 'father', 'sister'), c('la sœur : …', 'sister', 'mother', 'brother'), c('le grand-père : …', 'grandfather', 'grandmother', 'father'), c('le père : …', 'father', 'brother', 'mother'), c('un ami : …', 'a friend', 'a family', 'a teacher')] },
        { type: 'choice', consigne: 'He\'s ou She\'s ?', banque: hom([['This is my mother. … nice.', 1], ['This is my father. … tall.', 0], ['This is my sister. … six.', 1], ['This is my brother. … ten.', 0], ['This is my grandmother. … kind.', 1], ['This is my grandfather. … funny.', 0]], ['He\'s', 'She\'s']) },
        { type: 'choice', consigne: 'Lis, puis réponds.', variantes: [
          { histoire: '"Hello! My name\'s Stitch. I\'m eight. This is my sister. Her name\'s Lina and she\'s five. We\'ve got a white rabbit."', items: [c('How old is Stitch? …', 'He\'s eight.', 'He\'s five.', 'He\'s ten.'), c('Who is Lina? …', 'his sister', 'his mother', 'his teacher'), c('What pet have they got? …', 'a rabbit', 'a dog', 'a bird')] },
          { histoire: '"Hi! I\'m Baya. I\'ve got a brother and he\'s twelve. My father is a teacher. My grandmother has got a black cat."', items: [c('How old is her brother? …', 'He\'s twelve.', 'He\'s two.', 'He\'s eight.'), c('What is her father? …', 'a teacher', 'a doctor', 'a pupil'), c('What colour is the cat? …', 'black', 'white', 'grey')] }] }] }
  ];

  ajouter('t1', '1er trimestre', [MAT.arabe(ARABE), MAT.francais(FRANCAIS), MAT.anglais(ANGLAIS)]);
})();
