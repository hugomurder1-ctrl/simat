/* SIMAT assistant · مساعد سمات
   A guided genetic-counselling conversation. Deterministic: every answer is pre-written
   content, pending clinical review. No generative model. Free-text questions are matched to that content;
   anything unmatched is handed to a human counsellor.
   Mount: SIMAT_ASSISTANT.mount(element, { persona, cond, provider })
   persona: 'carrier' | 'couple' | 'newborn' | 'relative'   cond: 'thal' | 'scd' | 'cf' */
(function () {
  'use strict';

  /* ---------- language ---------- */
  function lang() { return document.documentElement.getAttribute('data-lang') === 'en' ? 'en' : 'ar'; }
  function tr(p) { return p == null ? '' : (typeof p === 'string' ? p : (lang() === 'en' ? p[1] : p[0])); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var I = {
    send: '<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    print: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z"/>',
    list: '<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>'
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[n] + '</svg>'; }

  /* ---------- names that depend on the condition ---------- */
  var CN = {
    thal: { trait: ['صفة الثلاسيميا بيتا', 'beta thalassaemia trait'], dis: ['الثلاسيميا بيتا الكبرى', 'beta thalassaemia major'], short: ['الثلاسيميا', 'thalassaemia'] },
    scd: { trait: ['صفة الخلية المنجلية', 'sickle cell trait'], dis: ['مرض الخلية المنجلية', 'sickle cell disease'], short: ['الخلية المنجلية', 'sickle cell'] },
    cf: { trait: ['صفة التليف الكيسي', 'a cystic fibrosis gene variant'], dis: ['التليف الكيسي', 'cystic fibrosis'], short: ['التليف الكيسي', 'cystic fibrosis'] }
  };
  function cn(c, k) { return (CN[c.cond] || CN.thal)[k]; }
  function sub(pair, c) {
    return [0, 1].map(function (i) {
      return pair[i].replace(/\{trait\}/g, cn(c, 'trait')[i]).replace(/\{dis\}/g, cn(c, 'dis')[i]).replace(/\{short\}/g, cn(c, 'short')[i]).replace(/\{prov\}/g, c.provider[i]);
    });
  }

  /* ---------- knowledge base ----------
     t: title · b(c): paragraphs · kw: match terms (Arabic is normalised before matching)
     rel: related topics · src: what the answer rests on · kind: info | care | refer | urgent */
  var K = {
    means: {
      t: ['ماذا تعني نتيجتي؟', 'What does my result mean?'],
      b: function (c) { return [
        ['لا أستطيع أن أقرأ نتيجتك أنت أو أؤكدها، ولا أشخّص أحدًا. شرح نتيجتك يصلك في بوابة المستفيد بعد أن يعتمده المختص في {prov}. ما يلي معلومة عامة فقط.', 'I cannot read or confirm your own result, and I do not diagnose anyone. The explanation of your result reaches My SIMAT after the specialist at {prov} approves it. What follows is general information only.'],
        ['إذا كانت النتيجة أنك <b>تحمل {trait}</b>، فحمل الصفة في العموم ليس مرضًا، ولا يتحوّل إلى مرض مع العمر. والفحص التأكيدي يطلبه طبيبك.', 'If a result says you <b>carry {trait}</b>, carrying the trait is, in general, not a disease and does not turn into one with age. Any confirmatory test is ordered by your doctor.'],
        ['لكل إنسان نسختان من هذا الجين، واحدة من الأب وواحدة من الأم. حامل الصفة عنده نسخة متغيّرة ونسخة سليمة، والنسخة السليمة تكفي جسمه.', 'Everyone has two copies of this gene, one from each parent. A carrier has one changed copy and one working copy, and the working copy is enough for the body.'],
        ['أهمية النتيجة أنها معلومة تخص أسرتك: أبناءك في المستقبل، وأقاربك الذين قد يحملون الصفة نفسها دون أن يعلموا.', 'The result matters because it is family information: for your future children, and for relatives who may carry the same trait without knowing.']
      ]; },
      kw: ['معنى', 'تعني', 'يعني ايش', 'وش يعني', 'ايش يعني', 'نتيجتي~', 'نتيجه~', 'حامل~', 'مصاب', 'عندي مرض', 'انا مريض', 'mean', 'result~', 'carrier~', 'trait~', 'am i sick', 'do i have'],
      rel: ['health', 'inherit', 'gone'], src: ['محتوى الاستشارة الوراثية', 'Genetic counselling content']
    },
    health: {
      t: ['هل تؤثر الصفة في صحتي؟', 'Does the trait affect my health?'],
      b: function (c) { return c.cond === 'scd' ? [
        ['غالبًا لا. أغلب حاملي صفة الخلية المنجلية لا تظهر عليهم أي أعراض ويعيشون حياة طبيعية.', 'Usually not. Most people with sickle cell trait have no symptoms and live a normal life.'],
        ['في ظروف قاسية ونادرة، مثل الجهد البدني الشديد جدًا مع الجفاف والحرارة أو المرتفعات العالية، قد تظهر مشكلات. شرب الماء والتدرّج في المجهود يكفيان في العادة.', 'In rare, extreme conditions, such as very intense exertion with dehydration and heat, or high altitude, problems can appear. Drinking water and building up effort gradually is normally enough.'],
        ['أخبر طبيبك أنك حامل للصفة، خصوصًا قبل العمليات أو عند ظهور دم في البول.', 'Tell your doctor that you carry the trait, especially before surgery or if you notice blood in your urine.']
      ] : [
        ['غالبًا لا. حامل صفة الثلاسيميا بيتا سليم، وقد يكون عنده فقر دم خفيف وكريات دم حمراء أصغر من المعتاد دون أعراض.', 'Usually not. A beta thalassaemia carrier is healthy, and may have mild anaemia and smaller-than-usual red cells without symptoms.'],
        ['نقطة مهمة: هذه الصورة تشبه نقص الحديد في تحليل الدم. لا تأخذ مكملات الحديد إلا إذا أثبت تحليل مخزون الحديد أنك تحتاجها.', 'One important point: on a blood count this can look like iron deficiency. Do not take iron supplements unless an iron-store test shows you need them.'],
        ['أخبر طبيبك أنك حامل للصفة حتى تُقرأ تحاليلك قراءة صحيحة، خصوصًا في الحمل.', 'Tell your doctor that you carry the trait so your blood tests are read correctly, especially in pregnancy.']
      ]; },
      kw: ['صحتي', 'اعراض', 'تعب', 'فقر دم', 'انيميا', 'حديد', 'رياضه', 'مجهود', 'يأثر علي', 'يؤثر علي', 'تاثير', 'خطر علي', 'health', 'symptom', 'anaemia', 'anemia', 'iron', 'tired', 'exercise', 'sport', 'affect me'],
      rel: ['gone', 'means', 'pregnant'], src: ['محتوى الاستشارة الوراثية', 'Genetic counselling content']
    },
    gene: {
      t: ['ما الجين، وما الصفة الوراثية؟', 'What is a gene, and what is a trait?'],
      b: function () { return [
        ['الجينات تعليمات موروثة يستخدمها الجسم ليبني نفسه ويعمل. نرث نسخة من كل جين من الأب ونسخة من الأم.', 'Genes are inherited instructions the body uses to build itself and work. We inherit one copy of each gene from our father and one from our mother.'],
        ['الجين المعني هنا يحمل تعليمات الهيموغلوبين، وهو البروتين الذي ينقل الأكسجين في كريات الدم الحمراء.', 'The gene in question carries the instructions for haemoglobin, the protein that carries oxygen in red blood cells.'],
        ['«حامل الصفة» عنده نسخة متغيّرة واحدة. «المصاب» عنده نسختان متغيّرتان، واحدة من كل والد.', 'A "carrier" has one changed copy. An "affected" person has two changed copies, one from each parent.']
      ]; },
      kw: ['جين', 'جينات', 'مورث', 'دي ان اي', 'حمض نووي', 'هيموغلوبين', 'هيموجلوبين', 'كروموسوم', 'gene', 'dna', 'haemoglobin', 'hemoglobin', 'chromosome'],
      rel: ['inherit', 'means'], src: ['محتوى تثقيفي أساسي', 'Basic education content']
    },
    inherit: {
      t: ['كيف تنتقل الصفة في الأسرة؟', 'How is the trait passed on in a family?'],
      b: function () { return [
        ['الصفة تنتقل من أحد الوالدين إلى الأبناء. الحالة نفسها لا تظهر إلا إذا ورث الطفل نسخة متغيّرة من <b>كلا</b> الوالدين. هذا يسمى الوراثة المتنحية.', 'The trait passes from a parent to children. The condition itself only appears when a child inherits a changed copy from <b>both</b> parents. This is called recessive inheritance.'],
        ['لذلك الاحتمالات تعتمد على نتيجة الطرف الآخر. اختر نتيجته في البطاقة التالية لترى الاحتمالات في كل حمل.', 'So the chances depend on the other partner’s result. Pick their result in the card below to see the chances in each pregnancy.']
      ]; },
      card: 'chance',
      kw: ['تنتقل', 'وراثه', 'ورث', 'يورث', 'ينتقل', 'متنحي', 'احتمال', 'نسبه', 'اولادي', 'عيالي', 'اطفالي', 'ابنائي', 'ذريتي', 'inherit', 'pass', 'chance', 'risk', 'recessive', 'children', 'kids', 'probability', 'percent'],
      rel: ['partner', 'siblings', 'cousin'], src: ['قواعد الوراثة المتنحية', 'Recessive inheritance rules']
    },
    partner: {
      t: ['هل يحتاج الطرف الآخر إلى فحص؟', 'Does my partner need a test?'],
      b: function (c) { return [
        ['نعم، نتيجة الطرف الآخر هي التي تحسم الاحتمالات. الفحص تحليل دم بسيط.', 'Yes. The other partner’s result is what settles the chances. The test is a simple blood test.'],
        ['إن كنتما مقبلين على الزواج: {short} ضمن فحص ما قبل الزواج في المملكة، فيُفحص الطرف الآخر في الطلب نفسه ولا حاجة إلى دعوة منفصلة.', 'If you are planning to marry: {short} is part of premarital screening in Saudi Arabia, so your partner is tested in the same request and no separate invitation is needed.'],
        ['إن كنتما متزوجين، يمكن حجز الفحص من نظام المواعيد لدى {prov}، وتظهر التكلفة والتغطية التأمينية قبل تأكيد الحجز.', 'If you are already married, the test can be booked through {prov}’s appointment system, and the cost and insurance cover are shown before you confirm.']
      ]; },
      kw: ['خطيبتي', 'خطيبي', 'خطيبه', 'زوجتي', 'زوجي', 'الطرف الاخر', 'شريك', 'يفحص', 'تفحص', 'فحص الزواج', 'partner', 'fiance', 'wife', 'husband', 'spouse'],
      rel: ['marry', 'inherit', 'test'], src: ['برنامج فحص ما قبل الزواج، وزارة الصحة', 'MoH premarital screening programme']
    },
    marry: {
      t: ['هل تمنعني النتيجة من الزواج؟', 'Does the result stop me from marrying?'],
      b: function () { return [
        ['لا. حمل الصفة لا يمنع الزواج. فحص ما قبل الزواج إلزامي، أما قرار إتمام الزواج فيبقى للطرفين حتى لو كان كلاهما حاملًا للصفة.', 'No. Carrying the trait does not prevent marriage. Premarital screening is mandatory, but the decision to marry stays with the couple, even when both carry the trait.'],
        ['إذا كان الطرف الآخر غير حامل، فلن يُصاب أي من أبنائكما بالحالة.', 'If your partner is not a carrier, none of your children will have the condition.'],
        ['سمات لا توصي بالزواج ولا بعدمه. دورها أن تكون المعلومة واضحة أمامكما، والقرار قراركما.', 'SIMAT does not recommend for or against marriage. Its role is to make the information clear to you both; the decision is yours.']
      ]; },
      kw: ['اتزوج', 'زواج', 'ازوج', 'اتمام الزواج', 'نكمل', 'افسخ', 'فسخ', 'الخطوبه', 'ممنوع', 'توافق', 'غير متوافق', 'شهاده التوافق', 'marry', 'marri', 'wedding', 'engagement', 'compatible', 'allowed'],
      rel: ['partner', 'options', 'religion'], src: ['برنامج فحص ما قبل الزواج، وزارة الصحة', 'MoH premarital screening programme']
    },
    options: {
      t: ['ما الخيارات إذا كنا نحن الاثنين حاملين للصفة؟', 'What are the options if we both carry the trait?'],
      b: function () { return [
        ['هذه الخيارات التي يناقشها المستشار الوراثي مع الأزواج. كلها معروضة بوزن متساوٍ، ولا يُعدّ أي منها توصية.', 'These are the options a genetic counsellor discusses with couples. They are shown with equal weight, and none of them is a recommendation.']
      ]; },
      card: 'options',
      kw: ['خيارات', 'خيار', 'ايش نسوي', 'وش نسوي', 'ماذا نفعل', 'الحل', 'اطفال انابيب', 'فحص الاجنه', 'الجنين', 'كلانا', 'كلنا حاملين', 'نحن الاثنين', 'option', 'choices', 'ivf', 'pgt', 'embryo', 'prenatal', 'both carriers', 'what can we do'],
      rel: ['disease', 'treat', 'human'], src: ['محتوى الاستشارة الوراثية', 'Genetic counselling content']
    },
    disease: {
      t: ['ما الحالة التي نتحدث عنها؟', 'What is the condition we are talking about?'],
      b: function (c) { return c.cond === 'scd' ? [
        ['مرض الخلية المنجلية حالة وراثية تأخذ فيها كريات الدم الحمراء شكلًا منجليًا، فتتكسّر بسرعة وقد تسدّ الأوعية الدموية الصغيرة.', 'Sickle cell disease is an inherited condition in which red blood cells take a sickle shape, break down quickly and can block small blood vessels.'],
        ['يسبب ذلك فقر دم ونوبات ألم وقابلية أعلى للعدوى، وتختلف شدته كثيرًا من شخص إلى آخر.', 'This causes anaemia, pain episodes and a higher risk of infection, and severity varies a lot from one person to another.'],
        ['يظهر المرض عند من ورث نسختين متغيّرتين. حامل الصفة ليس مصابًا به.', 'The disease appears in people who inherited two changed copies. A carrier does not have it.']
      ] : [
        ['الثلاسيميا بيتا الكبرى حالة وراثية لا ينتج فيها الجسم ما يكفي من الهيموغلوبين، فيظهر فقر دم شديد في السنتين الأوليين من العمر.', 'Beta thalassaemia major is an inherited condition in which the body does not make enough haemoglobin, so severe anaemia appears in the first two years of life.'],
        ['يحتاج المصاب إلى نقل دم منتظم مدى الحياة مع علاج لإزالة الحديد الزائد.', 'An affected person needs regular lifelong blood transfusions, with treatment to remove excess iron.'],
        ['تظهر الحالة عند من ورث نسختين متغيّرتين. حامل الصفة ليس مصابًا بها.', 'The condition appears in people who inherited two changed copies. A carrier does not have it.']
      ]; },
      kw: ['ما هو المرض', 'ما هي الثلاسيميا', 'ايش الثلاسيميا', 'وش الثلاسيميا', 'ثلاسيميا~', 'منجلي~', 'انيميا منجليه', 'فقر الدم المنجلي', 'انيميا البحر', 'الكبرى', 'خطير', 'خطوره', 'thalassaemia~', 'thalassemia~', 'sickle~', 'تليف~', 'كيسي~', 'تكيس~', 'cystic~', 'fibrosis~', 'what is the disease', 'serious', 'severe'],
      rel: ['treat', 'inherit', 'options'], src: ['محتوى تثقيفي عن الحالة', 'Condition education content']
    },
    treat: {
      t: ['هل للحالة علاج؟', 'Is there treatment for the condition?'],
      b: function (c) { return c.cond === 'scd' ? [
        ['نعم، للمرض علاج ورعاية منتظمة: أدوية تقلل نوبات الألم، وتطعيمات ووقاية من العدوى، ونقل دم عند الحاجة.', 'Yes, there is treatment and regular care: medicines that reduce pain episodes, vaccines and infection prevention, and transfusion when needed.'],
        ['زراعة الخلايا الجذعية قد تكون شافية في حالات مختارة، والعلاج الجيني متاح لبعض المرضى.', 'A stem-cell transplant can be curative in selected cases, and gene therapy is available for some patients.'],
        ['الخطة العلاجية يحددها طبيب أمراض الدم لكل مريض.', 'The treatment plan is set by a haematologist for each patient.']
      ] : [
        ['نعم. العلاج الأساسي نقل دم منتظم مع أدوية تزيل الحديد الزائد، ومتابعة مستمرة مع طبيب أمراض الدم.', 'Yes. The mainstay is regular transfusion with medicines that remove excess iron, and ongoing follow-up with a haematologist.'],
        ['زراعة الخلايا الجذعية قد تكون شافية في حالات مختارة، خصوصًا مع وجود متبرع مطابق من الإخوة، والعلاج الجيني متاح لبعض المرضى.', 'A stem-cell transplant can be curative in selected cases, especially with a matched sibling donor, and gene therapy is available for some patients.'],
        ['حمل الصفة نفسه لا يحتاج إلى علاج.', 'Carrying the trait itself needs no treatment.']
      ]; },
      kw: ['علاج', 'يتعالج', 'شفاء', 'دواء', 'نقل دم', 'زراعه', 'نخاع', 'علاج جيني', 'treat', 'cure', 'therapy', 'transfusion', 'transplant', 'medicine', 'معدلات', 'انزيمات', 'modulator', 'enzyme'],
      rel: ['disease', 'options'], src: ['محتوى تثقيفي عن الحالة', 'Condition education content']
    },
    family: {
      t: ['من في أسرتي تعنيه هذه النتيجة؟', 'Who in my family does this result concern?'],
      b: function () { return [
        ['الصفة ورثتها من أحد والديك، فقد يحملها أيضًا إخوتك وأخواتك، وأبناؤك، وأقارب من جهة الوالد الحامل.', 'You inherited the trait from one of your parents, so your brothers and sisters, your children, and relatives on that parent’s side may carry it too.'],
        ['سمات تعرض المعنيين بصفاتهم العائلية فقط: أب، أم، إخوة. لا أسماء ولا تفاصيل عن أي قريب.', 'SIMAT shows the people concerned by family role only: father, mother, siblings. No names and no details about any relative.']
      ]; },
      card: 'roles',
      kw: ['اسرتي', 'اهلي', 'اقاربي', 'عائلتي', 'عايلتي', 'اخواني', 'اخوتي', 'اخواتي', 'امي', 'ابوي', 'والدي', 'عمي', 'خالي', 'يهمهم', 'اخبر', 'اقول لهم', 'اعلمهم', 'ابلغ', 'family', 'relatives', 'brother', 'sister', 'mother', 'father', 'tell them', 'inform', 'who else'],
      rel: ['letter', 'siblings', 'privacy'], src: ['قواعد الوراثة المتنحية', 'Recessive inheritance rules']
    },
    siblings: {
      t: ['ما احتمال أن يحمل إخوتي الصفة؟', 'What is the chance my siblings carry the trait?'],
      b: function () { return [
        ['واحد من والديك على الأقل يحمل الصفة. إن كان واحدًا فقط، فلكل أخ أو أخت احتمال 1 من 2 أن يحملها.', 'At least one of your parents carries the trait. If only one does, each brother or sister has a 1 in 2 chance of carrying it.'],
        ['لا يمكن معرفة من يحملها إلا بتحليل دم لكل شخص. القرار في الفحص يعود لكل واحد منهم.', 'The only way to know who carries it is a blood test for each person. Whether to test is each person’s own decision.']
      ]; },
      kw: ['اخوي', 'اختي', 'اخواني يحملون', 'اشقائي', 'sibling', 'my brother', 'my sister'],
      rel: ['family', 'letter', 'test'], src: ['قواعد الوراثة المتنحية', 'Recessive inheritance rules']
    },
    letter: {
      t: ['كيف تُبلَّغ أسرتي؟', 'How are my relatives told?'],
      b: function (c) { return [
        ['بموافقتك المكتوبة، تختار في بوابة المستفيد من تريد إبلاغه من أقاربك المعنيّين، وتُدخل أرقامهم حسب صلة القرابة، فترسل لهم سمات رسالة توعية بالفحص. الرسالة لا تذكر اسمك ولا الحالة ولا أي نتيجة.', 'With your written consent, you choose in My SIMAT which concerned relatives to notify and enter their numbers by family role, and SIMAT sends them a screening-awareness message. The message names neither you nor the condition and contains no result.'],
        ['أنت من يقرر هل تُرسل ولمن، أو لا تُرسل لأحد. موظفو {prov} لا يتواصلون مع أقاربك ولا يجمعون أرقامهم، وتُستخدم الأرقام للإرسال فقط. ومن يقبل يفتح رابطه الخاص ويوافق بنفسه قبل أي سجل.', 'You decide whether it is sent and to whom, or to no one. Staff at {prov} never contact your relatives or collect their numbers, and the numbers are used for sending only. A relative who accepts opens his private link and gives his own consent before any record exists.'],
        ['يمكنك سحب موافقتك في أي وقت، فيتوقف الرابط عن العمل.', 'You can withdraw your consent at any time, and the link stops working.']
      ]; },
      kw: ['يوصل الخبر', 'كيف ابلغ', 'كيف يعرفون', 'كيف يوصل', 'رساله التوعيه', 'رساله', 'الرساله الاسريه', 'رساله الاسره', 'خطاب', 'دعوه', 'رابط', 'ارسل', 'واتساب', 'مشاركه', 'اشارك', 'letter', 'invite', 'invitation', 'link', 'share', 'whatsapp', 'send'],
      rel: ['privacy', 'family', 'withdraw'], src: ['تصميم المنصة: موافقة المريض، وترسل سمات (محاكاة في النموذج)', 'Platform design: patient consent, sent by SIMAT (simulated in the demo)']
    },
    gotletter: {
      t: ['لماذا وصلتني هذه الرسالة؟', 'Why did I receive this message?'],
      b: function (c) { return [
        ['وصلتك من سمات رسالة توعية بالفحص، لأن أحد أفراد العائلة وافق على إرسالها. الرسالة لا تذكر اسم أحد ولا الحالة ولا أي نتيجة، ومعناها أن فحصًا بسيطًا متاح لك إن رغبت.', 'SIMAT sent you a screening-awareness message because a family member agreed to it being sent. It names no one, no condition and no result; it means a simple test is available to you if you want it.'],
        ['وصول الرسالة لا يعني أنك مريض، ولا يعني أنك تحمل الصفة. الفحص وحده يجيب عن ذلك.', 'Receiving the letter does not mean you are ill, and does not mean you carry the trait. Only a test can answer that.'],
        ['لا شيء مطلوب منك، ويحق لك ألا تعرف: إن تجاهلت الرسالة لا يُسجَّل عنك شيء. وإن أردت، تفتح رابطك الخاص وتوافق بنفسك، فترى الفحص المقترح لك، ويمكنك إجراؤه في أي مختبر مرخّص.', 'Nothing is required of you, and you have the right not to know: if you ignore the message, nothing about you is recorded. If you wish, you open your private link and give your own consent, then see the test suggested for you, which you can have at any licensed laboratory.']
      ]; },
      kw: ['وصلتني رساله', 'جاتني رساله', 'جتني رساله', 'وصلني رابط', 'جاني رابط', 'الرساله اللي وصلتني', 'ليش انا', 'لماذا انا', 'مين ارسل', 'من ارسل', 'من المرسل', 'مين اللي', 'received', 'got a letter', 'got a text', 'got an sms', 'got a message', 'text from simat', 'sms from simat', 'message from simat', 'وصلني مسج', 'جاني مسج', 'رساله من سمات', 'why me', 'who sent'],
      rel: ['inherit', 'test', 'privacy'], src: ['تصميم المنصة: رسالة التوعية', 'Platform design: awareness message']
    },
    test: {
      t: ['ما الفحص، وكيف يُجرى؟', 'What is the test, and how is it done?'],
      b: function (c) { return [
        ['تحليل دم عادي من الذراع: صورة دم كاملة وتحليل لأنواع الهيموغلوبين. لا يحتاج إلى صيام.', 'An ordinary blood test from the arm: a full blood count and a haemoglobin analysis. No fasting is needed.'],
        ['يمكن إجراؤه لدى {prov} أو في أي مختبر مرخّص. موعد صدور النتيجة يختلف من مختبر إلى آخر ويظهر عند الحجز.', 'It can be done at {prov} or at any licensed laboratory. Turnaround time varies by laboratory and is shown when you book.'],
        ['إذا احتاجت النتيجة إلى تأكيد، يطلب الطبيب فحصًا وراثيًا تكميليًا.', 'If the result needs confirming, the doctor requests a follow-up genetic test.']
      ]; },
      kw: ['الفحص~', 'افحص', 'تحليل~', 'عينه', 'صيام', 'ابره', 'مختبر', 'وين افحص', 'فين افحص', 'كيف افحص', 'test~', 'blood~', 'fasting', 'lab', 'where', 'how do i get tested', 'sample', 'لعاب', 'اختبار العرق', 'فحص العرق', 'فحص وراثي', 'saliva', 'sweat test', 'genetic test'],
      rel: ['cost', 'time', 'accuracy'], src: ['محتوى تثقيفي عن الفحص', 'Test education content']
    },
    cost: {
      t: ['كم تكلفة الفحص؟ وهل يغطيه التأمين؟', 'How much does the test cost, and is it insured?'],
      b: function (c) { return [
        ['أنت وأقاربك لا تدفعون شيئًا لسمات. أما الفحص نفسه فتكلفته وتغطيته التأمينية تختلفان حسب المختبر ووثيقة التأمين، لذلك لا أذكر رقمًا عامًا.', 'You and your relatives pay SIMAT nothing. The test itself costs different amounts, with different insurance cover, depending on the laboratory and the policy, so I do not quote a general figure.'],
        ['عند الحجز من نظام مواعيد {prov} تظهر لك التكلفة وما يغطيه تأمينك قبل تأكيد الموعد.', 'When you book through {prov}’s appointment system, the cost and what your insurance covers are shown before you confirm.']
      ]; },
      kw: ['تكلفه', 'سعر', 'بكم', 'كم يكلف', 'فلوس', 'مجاني', 'ببلاش', 'تامين', 'ادفع', 'cost', 'price', 'pay', 'insurance', 'free', 'how much'],
      rel: ['test', 'human'], src: ['نظام مواعيد المنشأة', 'Provider appointment system']
    },
    time: {
      t: ['متى تظهر النتيجة؟', 'When will the result be ready?'],
      b: function () { return [
        ['المدة تختلف من مختبر إلى آخر. يظهر الموعد المتوقع عند الحجز، وتصلك النتيجة في بوابتك مع شرح بلغة بسيطة.', 'It varies by laboratory. The expected date is shown when you book, and the result arrives in your portal with a plain-language explanation.']
      ]; },
      kw: ['متى', 'كم يوم', 'مده', 'تطلع النتيجه', 'تاخذ وقت', 'when', 'how long', 'days', 'ready', 'turnaround'],
      rel: ['test', 'means'], src: ['نظام مواعيد المنشأة', 'Provider appointment system']
    },
    accuracy: {
      t: ['هل يمكن أن تكون النتيجة خاطئة؟', 'Could the result be wrong?'],
      b: function () { return [
        ['تحاليل الهيموغلوبين موثوقة، لكن بعض الحالات تؤثر في قراءتها، مثل نقص الحديد أو نقل دم حديث.', 'Haemoglobin tests are reliable, but some situations affect how they read, such as iron deficiency or a recent transfusion.'],
        ['إن كان عندك شك، اطلب من المستشار مراجعة النتيجة. قد يُعاد التحليل أو يُطلب فحص وراثي تأكيدي.', 'If you have doubts, ask the counsellor to review the result. The test may be repeated or a confirmatory genetic test requested.']
      ]; },
      kw: ['خطا', 'غلط', 'متاكد', 'دقيق', 'دقه', 'اعيد', 'اعاده', 'تاكيد', 'wrong', 'mistake', 'accurate', 'sure', 'repeat', 'confirm', 'false'],
      rel: ['test', 'human'], src: ['محتوى تثقيفي عن الفحص', 'Test education content']
    },
    gone: {
      t: ['هل تزول الصفة بالعلاج أو الغذاء؟', 'Can the trait go away with treatment or diet?'],
      b: function () { return [
        ['لا. الصفة جزء من جيناتك منذ الولادة ولا تتغيّر بدواء ولا غذاء ولا حجامة ولا مكملات.', 'No. The trait has been part of your genes since birth and does not change with medicine, diet, cupping or supplements.'],
        ['وهي لا تحتاج إلى علاج أصلًا، لأنها ليست مرضًا.', 'And it needs no treatment in the first place, because it is not a disease.']
      ]; },
      kw: ['تزول', 'تروح', 'تختفي', 'اتخلص', 'غذاء', 'اكل', 'حميه', 'حجامه', 'مكملات', 'اعشاب', 'go away', 'diet', 'food', 'get rid', 'supplement', 'herbal', 'cupping'],
      rel: ['health', 'means'], src: ['محتوى الاستشارة الوراثية', 'Genetic counselling content']
    },
    newborn: {
      t: ['ماذا تعني نتيجة طفلي؟', 'What does my baby’s result mean?'],
      b: function (c) { return [
        ['لا أستطيع أن أقرأ نتيجة طفلك أو أؤكدها، ولا أشخّص أحدًا. شرح نتيجة طفلك يصلك في بوابة المستفيد بعد أن يعتمده المختص في {prov}. ما يلي معلومة عامة فقط.', 'I cannot read or confirm your baby’s result, and I do not diagnose anyone. The explanation of your baby’s result reaches My SIMAT after the specialist at {prov} approves it. What follows is general information only.'],
        ['إذا أظهر فحص المولود أنه <b>يحمل {trait}</b>، فحمل الصفة في العموم ليس مرضًا ولا يحتاج إلى علاج أو متابعة خاصة.', 'If a newborn screen shows a baby <b>carries {trait}</b>, carrying the trait is, in general, not a disease and needs no treatment or special follow-up.'],
        ['النتيجة تعني أن أحد الوالدين على الأقل يحمل الصفة. فحص دم بسيط لكل منكما يوضّح ذلك، وهو مهم لأي حمل قادم.', 'The result means at least one parent carries the trait. A simple blood test for each of you clarifies this, and it matters for any future pregnancy.'],
        ['أخبروا طبيب الأطفال، واحتفظوا بالنتيجة في سجل الطفل، فستفيده عندما يكبر.', 'Tell your paediatrician and keep the result in the child’s record; it will matter to them later in life.']
      ]; },
      kw: ['طفلي', 'طفلتي', 'مولود', 'ولدي', 'بنتي', 'ابني', 'حديثي الولاده', 'كعب القدم', 'رضيع', 'baby', 'newborn', 'my son', 'my daughter', 'heel', 'infant', 'my child', 'نتيجه~', 'نتيجتها', 'نتيجته', 'يعني ايش', 'ايش يعني', 'وش يعني', 'result~', 'mean'],
      rel: ['inherit', 'partner', 'kids'], src: ['البرنامج الوطني لفحص حديثي الولادة', 'National newborn screening programme']
    },
    kids: {
      t: ['هل أفحص أبنائي الآخرين؟', 'Should my other children be tested?'],
      b: function () { return [
        ['حمل الصفة لا يؤثر في صحة الطفل، لذلك لا استعجال في فحص الأبناء الأصحاء.', 'Carrying the trait does not affect a child’s health, so there is no urgency to test healthy children.'],
        ['كثير من المختصين يفضّلون أن يُترك فحص حمل الصفة حتى يكبر الابن ويشارك في القرار، ما لم تظهر عليه أعراض. ناقش ذلك مع المستشار.', 'Many specialists prefer to leave carrier testing until the child is old enough to take part in the decision, unless there are symptoms. Discuss this with the counsellor.']
      ]; },
      kw: ['ابني', 'بنتي', 'ولدي', 'افحص اولادي', 'افحص عيالي', 'ابنائي الاخرين', 'اولادي الثانيين', 'باقي عيالي', 'test my children', 'other children', 'test my kids'],
      rel: ['newborn', 'human'], src: ['محتوى الاستشارة الوراثية', 'Genetic counselling content']
    },
    cousin: {
      t: ['هل لزواج الأقارب علاقة بالموضوع؟', 'Does marrying a relative matter here?'],
      b: function () { return [
        ['الأقارب يتشاركون جزءًا من جيناتهم، لذلك يرتفع احتمال أن يحمل الزوجان القريبان الصفة نفسها.', 'Relatives share some of their genes, so a couple who are related are more likely to both carry the same trait.'],
        ['هذا لا يعني أن زواج الأقارب يسبب المرض حتمًا. الذي يحسم الأمر هو نتيجة فحص الطرفين.', 'This does not mean marrying a relative always causes the condition. What settles it is the test result of both partners.'],
        ['وإن كان سؤالك عن أبناء عمومتك أو خؤولتك أنفسهم: فهم خطوة لاحقة، لا يُبلَّغون في الجولة الأولى، وتُرسل لهم رسالة التوعية فقط بعد أن يتبيّن أن والدهم أو والدتهم يحمل الصفة. والفحص وحده يجيب إن كانوا يحملونها.', 'If your question is about your first cousins themselves: they are a later step. They are not notified in the first round and are sent the awareness message only after their own parent is found to carry the trait. Only a test can show whether they carry it.']
      ]; },
      kw: ['زواج الاقارب', 'بنت عمي', 'ولد عمي', 'ابن عمي', 'بنت خالي', 'ولد خالي', 'قريبتي', 'قرابه', 'cousin', 'consanguin', 'related to me'],
      rel: ['partner', 'inherit'], src: ['محتوى الاستشارة الوراثية', 'Genetic counselling content']
    },
    privacy: {
      t: ['من يرى نتيجتي؟', 'Who can see my result?'],
      b: function (c) { return [
        ['نتيجتك في ملفك لدى {prov}، ويراها فريقك العلاجي فقط. لا تُشارك مع جهة عملك ولا مع أي طرف آخر دون موافقتك.', 'Your result is in your file at {prov} and is seen only by your care team. It is not shared with your employer or any other party without your consent.'],
        ['أقاربك لا يرون نتيجتك، ورسالة التوعية لا تذكر اسمك ولا الحالة. وإذا وافق قريب وفحص، فلا ترى أنت نتيجته. الربط بين الملفات لا يحدث إلا بموافقة الطرفين.', 'Your relatives do not see your result, and the awareness message names neither you nor the condition. If a relative consents and tests, you do not see theirs. Files are linked only if both sides consent.'],
        ['المنصة مصمّمة لتتوافق مع نظام حماية البيانات الشخصية، ولتُستضاف بياناتها داخل المملكة. وفي هذا النموذج لا تغادر أي بيانات جهازك.', 'The platform is designed to align with the Personal Data Protection Law and to host its data inside the Kingdom. In this demo, no data leaves your device.']
      ]; },
      kw: ['خصوصيه', 'سريه', 'يشوف', 'يطلع علي', 'يعرف احد', 'احد يدري', 'جهه عملي', 'شغلي', 'وظيفتي', 'بياناتي', 'معلوماتي', 'privacy', 'private', 'confidential', 'who sees', 'employer', 'job', 'my data', 'secret'],
      rel: ['letter', 'withdraw'], src: ['تصميم المنصة: الخصوصية', 'Platform design: privacy']
    },
    withdraw: {
      t: ['هل أستطيع سحب موافقتي؟', 'Can I withdraw my consent?'],
      b: function () { return [
        ['نعم، في أي وقت ومن بوابتك مباشرة. عند السحب يتوقف رابط رسالة التوعية عن العمل ويتوقف استخدام بياناتك في هذا الغرض.', 'Yes, at any time, directly from your portal. On withdrawal the awareness-message link stops working and your data stop being used for this purpose.'],
        ['السحب لا يؤثر في رعايتك الطبية.', 'Withdrawing does not affect your medical care.']
      ]; },
      kw: ['سحب', 'اسحب', 'الغي', 'الغاء', 'حذف', 'احذف', 'امسح', 'تراجع', 'withdraw', 'cancel', 'delete', 'remove', 'opt out'],
      rel: ['privacy', 'letter'], src: ['تصميم المنصة: الموافقة', 'Platform design: consent']
    },
    pregnant: {
      t: ['أنا حامل الآن، أو زوجتي حامل', 'I am pregnant now, or my wife is'],
      b: function () { return [
        ['في الحمل يصبح الوقت مهمًا. أخبري طبيب النساء والولادة بالنتيجة في أقرب زيارة، واطلبي فحص الطرف الآخر إن لم يكن قد فُحص.', 'In pregnancy, timing matters. Tell your obstetrician about the result at your next visit, and ask for your partner to be tested if they have not been.'],
        ['أنصحك بموعد مع مستشار وراثي قريبًا حتى تُشرح لك الخيارات المتاحة في وقتها. يمكنني تجهيز الطلب الآن.', 'A genetic counselling appointment soon is the best next step, so that the options are explained while they are still open. I can prepare the request now.']
      ]; },
      kind: 'care',
      kw: ['حامل الان', 'حامل الحين', 'حامل حاليا', 'زوجتي حامل', 'حامل في الشهر', 'حامل بالشهر', 'حامل بطفل', 'pregnan', 'expecting'],
      rel: ['options', 'partner', 'human'], src: ['محتوى الاستشارة الوراثية', 'Genetic counselling content']
    },
    religion: {
      t: ['ما الحكم الشرعي؟', 'What is the religious ruling?'],
      b: function () { return [
        ['هذا سؤال شرعي، وسمات لا تجيب عنه. نقترح عرضه على عالم موثوق أو جهة فتوى معتمدة.', 'This is a religious question, and SIMAT does not answer it. We suggest taking it to a trusted scholar or a recognised fatwa body.'],
        ['يستطيع المستشار الوراثي أن يشرح لك الجوانب الطبية التي يحتاجها العالِم ليفهم سؤالك.', 'A genetic counsellor can explain the medical facts the scholar will need to understand your question.']
      ]; },
      kind: 'refer',
      kw: ['حكم', 'شرع', 'حلال', 'حرام', 'يجوز', 'فتوى', 'دين', 'شيخ', 'اجهاض', 'religio', 'halal', 'haram', 'fatwa', 'islam', 'abortion', 'permissible'],
      rel: ['human', 'options'], src: ['إحالة إلى أهل العلم', 'Referral to scholars']
    },
    feel: {
      t: ['أنا قلق من هذه النتيجة', 'I am worried about this result'],
      b: function () { return [
        ['القلق بعد نتيجة كهذه مفهوم، وكثيرون يشعرون به. أنت لم تفعل شيئًا سبّب هذه الصفة، فهي موروثة ولا ذنب لأحد فيها.', 'Feeling worried after a result like this is understandable, and many people feel it. Nothing you did caused the trait; it is inherited and it is no one’s fault.'],
        ['حمل الصفة شائع، ومعرفتك بها مبكرًا تعطيك وقتًا ومعلومات لم تكن متاحة من قبل.', 'Carrying a trait is common, and knowing early gives you time and information you did not have before.'],
        ['إن أحببت أن تتحدث مع إنسان، فالمستشار الوراثي متاح. لا يلزمك أي قرار الآن.', 'If you would rather talk to a person, a genetic counsellor is available. You do not have to decide anything now.']
      ]; },
      kind: 'care',
      kw: ['خايف', 'خايفه', 'قلق', 'قلقان', 'متوتر', 'حزين', 'مصدوم', 'صدمه', 'ذنبي', 'ذنب', 'عيب', 'فضيحه', 'كلام الناس', 'مهموم', 'زعلان', 'worried', 'scared', 'afraid', 'anxious', 'sad', 'shock', 'fault', 'guilt', 'shame', 'stigma', 'upset'],
      rel: ['means', 'human', 'privacy'], src: ['محتوى الاستشارة الوراثية', 'Genetic counselling content']
    },
    urgent: {
      t: ['عندي أعراض الآن', 'I have symptoms now'],
      b: function (c) { return [
        ['سمات ليست لحالات الطوارئ ولا تشخّص الأعراض. إن كان عندك ألم شديد، ضيق في التنفس، حرارة مرتفعة أو إغماء، فتوجّه إلى الطوارئ أو اتصل بالإسعاف الآن.', 'SIMAT is not for emergencies and does not assess symptoms. If you have severe pain, difficulty breathing, a high fever or fainting, go to an emergency department or call an ambulance now.'],
        ['لغير الطارئ، تواصل مع خط رعاية المرضى لدى {prov} أو احجز موعدًا مع طبيبك.', 'For anything non-urgent, contact {prov}’s patient-care line or book an appointment with your doctor.']
      ]; },
      kind: 'urgent',
      kw: ['الم شديد', 'وجع شديد', 'ضيق تنفس', 'ما اقدر اتنفس', 'حراره', 'اغماء', 'دوخه شديده', 'طوارئ', 'اسعاف', 'نزيف', 'severe pain', 'cannot breathe', 'fever', 'faint', 'emergency', 'ambulance', 'bleeding'],
      rel: ['human'], src: ['تنبيه سلامة', 'Safety notice']
    },
    other: {
      t: ['نتيجتي عن حالة أخرى', 'My result is about a different condition'],
      b: function () { return [
        ['هذا النموذج يشرح ثلاث حالات حاليًا: الثلاسيميا بيتا والخلية المنجلية والتليف الكيسي. لنتائج الفحوص الوراثية الأخرى، المستشار الوراثي هو من يشرح النتيجة.', 'This prototype currently explains three conditions: beta thalassaemia, sickle cell and cystic fibrosis. For other genetic test results, a genetic counsellor explains the result.'],
        ['أستطيع تجهيز طلب تواصل مع مستشار وإرفاق سؤالك به.', 'I can prepare a counsellor request and attach your question to it.']
      ]; },
      kind: 'refer',
      kw: ['حاله اخرى', 'مرض ثاني', 'مرض اخر', 'سرطان', 'برکا', 'g6pd', 'انيميا الفول', 'ضمور', 'سكري', 'طفره', 'brca', 'cancer', 'other condition', 'different condition', 'mutation'],
      rel: ['human'], src: ['نطاق النموذج', 'Prototype scope']
    },
    gov: {
      t: ['هل تشغّل الحكومة سمات؟', 'Does the government run SIMAT?'],
      b: function () { return [
        ['لا. سمات منصة يقترحها فريق Diploidy الطلابي، وتتعاقد عليها المستشفيات والمختبرات الخاصة لتقدّمها لمرضاها. ولا تتبع أي جهة حكومية ولا تتحدث باسمها.', 'No. SIMAT is a platform proposed by Team Diploidy, a student team, for private hospitals and laboratories to offer their patients. It is not affiliated with, and does not speak for, any government body.'],
        ['التجمعات الصحية والقطاع الحكومي مرحلة لاحقة في خطة الفريق، وليسا العميل الحالي.', 'Health clusters and the government sector are a later phase of the team’s plan, not the current customer.']
      ]; },
      kw: ['الحكومه', 'حكومي', 'وزاره الصحه', 'الوزاره', 'جهه رسميه', 'برنامج وطني', 'تابعه للدوله', 'الدوله', 'government', 'ministry', 'state run', 'official body', 'national programme', 'national program', 'moh'],
      rel: ['about', 'privacy'], src: ['خطة الفريق', 'Team plan']
    },
    reg: {
      t: ['هل سمات معتمدة من هيئة الغذاء والدواء؟', 'Is SIMAT approved by the SFDA?'],
      b: function () { return [
        ['لا، ليس بعد. لم تعتمد سمات أي جهة، ولا تحمل أي شهادة أو تصنيف حتى الآن. هذا نموذج عرض.', 'No, not yet. No body has approved SIMAT, and it holds no certificate or classification yet. This is a demonstration.'],
        ['قبل أي تجربة، سيطلب الفريق تصنيف الهيئة العامة للغذاء والدواء، ويعيّن مسؤولًا لحماية البيانات، ويختبر المنصة في البيئة التنظيمية التجريبية لسدايا.', 'Before any pilot, the team will request SFDA classification, appoint a data protection officer, and test the platform in the SDAIA regulatory sandbox.']
      ]; },
      kw: ['معتمد', 'معتمده', 'هيئه الغذاء', 'الغذاء والدواء', 'ترخيص', 'مرخص', 'مرخصه', 'سدايا', 'sfda', 'approved', 'approval', 'certified', 'licensed', 'sdaia', 'regulated', 'legal'],
      rel: ['about', 'privacy'], src: ['المسار التنظيمي المخطّط', 'Planned regulatory pathway']
    },
    knowme: {
      t: ['هل سيعرف أقاربي أنني أنا؟', 'Will my relatives know it was me?'],
      b: function () { return [
        ['رسالة التوعية تصل من سمات، ولا تذكر اسمك ولا الحالة ولا نتيجتك. ولا يرى أي قريب نتيجتك.', 'The awareness message comes from SIMAT and names neither you, nor the condition, nor your result. No relative ever sees your result.'],
        ['قد يستنتج بعض الأقارب أنها جاءت من داخل العائلة، فهذا لا يمكن منعه تمامًا. وإن فضّلت أن تحدّثهم بنفسك، فذلك قرارك.', 'Some relatives may guess it came from within the family; that cannot be ruled out completely. If you would rather tell them yourself, that is your decision.']
      ]; },
      kw: ['اني انا', 'انه انا', 'انا اللي', 'يعرفون اني', 'يعرفوا اني', 'بيعرفون اني', 'يعرفون مين', 'بيعرفون', 'يدرون اني', 'يعرفون انه انا', 'يعرف انه انا', 'اسمي', 'هويتي', 'know it was me', 'know it is me', 'find out it was me', 'my name', 'my identity', 'anonymous'],
      rel: ['letter', 'privacy'], src: ['تصميم المنصة: رسالة التوعية', 'Platform design: awareness message']
    },
    facility: {
      t: ['أنا من منشأة صحية: كم تكلفة سمات؟', 'I work at a healthcare provider: what does SIMAT cost?'],
      b: function () { return [
        ['للمستشفيات والمختبرات الخاصة: اشتراك شهري ثابت 2,500 ريال للمنشأة (تقدير الفريق، لم يطّلع عليه أي مشترٍ بعد). لا يتغيّر بعدد الأقارب الذين يُفحصون، ولا عمولة من أحد. ولا يدفع المريض ولا أقاربه شيئًا.', 'For private hospitals and laboratories: a flat SAR 2,500 a month per facility (a team estimate; no buyer has seen it yet). It does not change with how many relatives are tested, and there is no commission from anyone. Patients and relatives pay nothing.'],
        ['البداية تجربة مجانية ستة أشهر في مستشفى خاص واحد في جدة، والمقياس عدد الأقارب الذين فُحصوا خلال 90 يومًا من النتيجة الأولى. للتفاصيل، صفحة المنشآت الصحية أو نموذج التواصل.', 'The start is a free six-month pilot in one private hospital in Jeddah, measured by relatives tested within 90 days of the first result. For details, see the healthcare providers page or the contact form.']
      ]; },
      kw: ['اشتراك', 'الاشتراك', 'منشاتنا', 'مستشفانا', 'مختبرنا', 'للمنشات', 'للمستشفيات', 'تكلفه سمات', 'سعر سمات', 'كم تكلف سمات', 'تجربه مجانيه', 'subscription', 'our hospital', 'our lab', 'our clinic', 'for providers', 'for hospitals', 'pilot', 'simat cost', 'simat price', 'pricing', 'what does simat cost'],
      rel: ['about', 'gov'], src: ['نموذج العمل (تقدير الفريق)', 'Business model (team estimate)']
    },
    about: {
      t: ['من أنت؟ وهل أنت ذكاء اصطناعي؟', 'Who are you? Are you an AI?'],
      b: function () { return [
        ['أنا مساعد سمات. كل إجابة تقرؤها هنا مكتوبة مسبقًا ضمن محتوى استشاري، ولا أولّد إجابات طبية من عندي.', 'I am the SIMAT assistant. Every answer you read here was written in advance as counselling content; I do not generate medical answers of my own.'],
        ['أفهم سؤالك المكتوب وأطابقه مع الإجابة المناسبة. وإذا لم أجد إجابة، أحوّل سؤالك إلى مستشار وراثي بشري بدل أن أخمّن.', 'I read your typed question and match it to the right answer. If I cannot find one, I pass your question to a human genetic counsellor instead of guessing.'],
        ['لا أشخّص أحدًا، ولا أوصي بقرار، ولا أغني عن الطبيب. وشرح نتيجتك أنت يصلك بعد اعتماد المختص، وأي اشتباه ينتهي بفحص مخبري تأكيدي يطلبه طبيبك.', 'I never diagnose anyone, I do not recommend decisions and I do not replace a doctor. The explanation of your own result reaches you after a specialist approves it, and any suspicion ends in a confirmatory lab test your doctor orders.']
      ]; },
      kw: ['تشخصني', 'تشخص', 'تشخيص', 'diagnose', 'diagnosis', 'من انت', 'مين انت', 'ذكاء اصطناعي', 'روبوت', 'بوت', 'من كتب', 'ما هي سمات', 'ايش سمات', 'وش سمات', 'who are you', 'are you ai', 'are you an ai', 'robot', 'bot', 'who wrote', 'chatgpt', 'what is simat'],
      rel: ['human', 'privacy'], src: ['عن المساعد', 'About the assistant']
    }
  };

  /* cystic fibrosis: topic bodies that differ from the haemoglobin conditions */
  var CF = {
    health: function () { return [
      ['غالبًا لا. حامل صفة التليف الكيسي سليم، وليس مصابًا بالتليف الكيسي ولن يُصاب به مع العمر.', 'Usually not. A cystic fibrosis carrier is healthy, does not have cystic fibrosis and will not develop it with age.'],
      ['تشير بعض الدراسات إلى ارتفاع بسيط عند الحاملين في احتمال مشكلات مثل التهاب البنكرياس أو التهاب الجيوب الأنفية المزمن. معظم الحاملين لا يلاحظون شيئًا.', 'Some studies suggest carriers have a slightly higher chance of problems such as pancreatitis or chronic sinus disease. Most carriers never notice anything.'],
      ['أخبر طبيبك أنك حامل للصفة، خصوصًا إن تكررت عندك أعراض صدرية أو هضمية.', 'Tell your doctor that you are a carrier, especially if you have repeated chest or digestive symptoms.']
    ]; },
    gene: function () { return [
      ['الجينات تعليمات موروثة يستخدمها الجسم ليبني نفسه ويعمل. نرث نسخة من كل جين من الأب ونسخة من الأم.', 'Genes are inherited instructions the body uses to build itself and work. We inherit one copy of each gene from our father and one from our mother.'],
      ['الجين المعني هنا اسمه CFTR. يحمل تعليمات بروتين ينظّم حركة الملح والماء في خلايا الرئتين والجهاز الهضمي والغدد العرقية.', 'The gene in question is called CFTR. It carries the instructions for a protein that controls how salt and water move in the cells of the lungs, the digestive system and the sweat glands.'],
      ['«حامل الصفة» عنده نسخة متغيّرة واحدة. «المصاب» عنده نسختان متغيّرتان، واحدة من كل والد.', 'A "carrier" has one changed copy. An "affected" person has two changed copies, one from each parent.']
    ]; },
    partner: function () { return [
      ['نعم، نتيجة الطرف الآخر هي التي تحسم الاحتمالات.', 'Yes. The other partner’s result is what settles the chances.'],
      ['التليف الكيسي ليس ضمن فحص ما قبل الزواج في المملكة، فلا يُفحص الطرف الآخر تلقائيًا. يحتاج إلى فحص وراثي لجين CFTR يطلبه الطبيب أو المستشار الوراثي، ويمكنك دعوته إلى الفحص من بوابة المستفيد.', 'Cystic fibrosis is not part of premarital screening in Saudi Arabia, so your partner is not tested automatically. They need a genetic test of the CFTR gene, requested by a doctor or genetic counsellor, and you can invite them to test from My SIMAT.'],
      ['الأفضل أن يكون فحصه قراءة كاملة للجين. الفحوص المحدودة بقائمة طفرات شائعة قد لا تلتقط الطفرات المنتشرة في المنطقة. النتيجة السليمة تخفض الاحتمال كثيرًا ولا تلغيه تمامًا.', 'Full reading (sequencing) of the gene is the better test for them. Tests limited to a list of common variants can miss the variants found in this region. A clear result lowers the chance a great deal but does not remove it entirely.'],
      ['يمكن حجز الفحص من نظام المواعيد لدى {prov}، وتظهر التكلفة والتغطية التأمينية قبل تأكيد الحجز.', 'The test can be booked through {prov}’s appointment system, and the cost and insurance cover are shown before you confirm.']
    ]; },
    marry: function () { return [
      ['لا. حمل الصفة لا يمنع الزواج، والقرار يبقى للطرفين.', 'No. Carrying the variant does not prevent marriage, and the decision stays with the couple.'],
      ['التليف الكيسي غير مشمول في فحص ما قبل الزواج الإلزامي، فلن يظهر في نتيجته. معرفة نتيجة الطرف الآخر تحتاج إلى فحص وراثي منفصل.', 'Cystic fibrosis is not covered by the mandatory premarital screening, so it will not appear in that result. Knowing your partner’s status takes a separate genetic test.'],
      ['إذا جاء فحص الطرف الآخر سليمًا، فاحتمال إصابة أبنائكما منخفض جدًا.', 'If your partner’s test is clear, the chance of an affected child is very low.'],
      ['سمات لا توصي بالزواج ولا بعدمه. دورها أن تكون المعلومة واضحة أمامكما، والقرار قراركما.', 'SIMAT does not recommend for or against marriage. Its role is to make the information clear to you both; the decision is yours.']
    ]; },
    disease: function () { return [
      ['التليف الكيسي حالة وراثية تجعل الإفرازات في الجسم سميكة ولزجة، فتؤثر خصوصًا في الرئتين والجهاز الهضمي.', 'Cystic fibrosis is an inherited condition that makes the body’s secretions thick and sticky, affecting the lungs and the digestive system most of all.'],
      ['من آثاره التهابات صدرية متكررة، وصعوبة في هضم الطعام واكتساب الوزن بسبب تأثر البنكرياس، وعرق شديد الملوحة. تختلف شدته من شخص إلى آخر، ويحتاج إلى رعاية مدى الحياة.', 'Its effects include repeated chest infections, difficulty digesting food and gaining weight because the pancreas is affected, and very salty sweat. Severity varies from person to person, and it needs lifelong care.'],
      ['يظهر عند من ورث نسختين متغيّرتين من الجين. حامل الصفة ليس مصابًا به.', 'It appears in people who inherited two changed copies of the gene. A carrier does not have it.']
    ]; },
    treat: function () { return [
      ['لا يوجد علاج شافٍ حتى الآن، لكن الرعاية المنتظمة تحسّن الصحة كثيرًا: علاج طبيعي لتنظيف الصدر، مضادات حيوية عند الالتهاب، إنزيمات هاضمة وتغذية مدروسة.', 'There is no cure yet, but regular care improves health a great deal: physiotherapy to clear the chest, antibiotics for infections, digestive enzymes and planned nutrition.'],
      ['توجد أدوية حديثة تسمى معدِّلات CFTR تعالج الخلل نفسه، لكنها تناسب طفرات محددة فقط، فلا تصلح لكل المرضى.', 'Newer medicines called CFTR modulators treat the underlying fault, but they work only for particular variants, so they do not suit every patient.'],
      ['الخطة العلاجية يضعها فريق متخصص في التليف الكيسي لكل مريض. حمل الصفة نفسه لا يحتاج إلى علاج.', 'The treatment plan is set by a specialist cystic fibrosis team for each patient. Being a carrier needs no treatment.']
    ]; },
    test: function () { return [
      ['فحص وراثي لجين CFTR من عينة دم أو لعاب. لا يحتاج إلى صيام.', 'A genetic test of the CFTR gene from a blood or saliva sample. No fasting is needed.'],
      ['إن كانت الطفرة الموجودة في الأسرة معروفة، يكفي فحص موجَّه لها. وإن لم تكن معروفة لك، فالقراءة الكاملة للجين هي الخيار الأدق. أخبر المختبر أن الفحص بسبب صفة التليف الكيسي في الأسرة.', 'If the variant in the family is known, a test targeted at it is enough. If you do not know it, full reading of the gene is the more accurate choice. Tell the laboratory the test is because cystic fibrosis runs in the family.'],
      ['يمكن إجراؤه لدى {prov} أو في أي مختبر مرخّص يقدّم الفحوص الوراثية. نتيجته تأخذ عادة وقتًا أطول من تحاليل الدم المعتادة، ويظهر الموعد المتوقع عند الحجز.', 'It can be done at {prov} or at any licensed laboratory that offers genetic testing. The result usually takes longer than routine blood tests, and the expected date is shown when you book.'],
      ['اختبار العرق يُستخدم لتشخيص المرض عند من عنده أعراض، وليس لمعرفة من يحمل الصفة.', 'The sweat test is used to diagnose the condition in someone with symptoms, not to find carriers.']
    ]; },
    accuracy: function () { return [
      ['الفحص الوراثي دقيق في الطفرات التي يبحث عنها. حدّه في ما لا يبحث عنه: الفحص المحدود بقائمة طفرات قد لا يلتقط طفرة نادرة.', 'A genetic test is accurate for the variants it looks for. Its limit is what it does not look for: a test restricted to a list of variants can miss a rare one.'],
      ['لذلك النتيجة السليمة تخفض الاحتمال ولا تلغيه تمامًا، وبعض النتائج تأتي «غير محددة الدلالة» وتحتاج إلى تفسير مختص.', 'So a clear result lowers the chance without removing it entirely, and some results come back as "of uncertain significance" and need a specialist to interpret.'],
      ['إن كان عندك شك، اطلب من المستشار مراجعة نوع الفحص الذي أُجري ونتيجته.', 'If you have doubts, ask the counsellor to review which test was done and its result.']
    ]; },
    siblings: function () { return [
      ['واحد من والديك على الأقل يحمل الصفة. إن كان واحدًا فقط، فلكل أخ أو أخت احتمال 1 من 2 أن يحملها.', 'At least one of your parents carries the variant. If only one does, each brother or sister has a 1 in 2 chance of carrying it.'],
      ['لا يمكن معرفة من يحملها إلا بفحص وراثي لكل شخص، والأفضل أن يكون موجَّهًا للطفرة الموجودة في الأسرة. القرار في الفحص يعود لكل واحد منهم.', 'The only way to know who carries it is a genetic test for each person, ideally targeted at the variant in the family. Whether to test is each person’s own decision.']
    ]; },
    newborn: function (c) { return [
      ['لا أستطيع أن أقرأ نتيجة طفلك أو أؤكدها، ولا أشخّص أحدًا. شرح نتيجة طفلك يصلك في بوابة المستفيد بعد أن يعتمده المختص في {prov}. ما يلي معلومة عامة فقط.', 'I cannot read or confirm your baby’s result, and I do not diagnose anyone. The explanation of your baby’s result reaches My SIMAT after the specialist at {prov} approves it. What follows is general information only.'],
        ['إذا أظهر الفحص أن الطفل <b>يحمل {trait}</b>، أي نسخة متغيّرة واحدة، فحمل الصفة في العموم ليس مرضًا ولا يحتاج إلى علاج. وتشخيص الإصابة أو نفيها يكون بفحص العرق واختبار جين CFTR يطلبهما الطبيب.', 'If a test shows a baby <b>carries {trait}</b>, meaning one changed copy, being a carrier is, in general, not a disease and needs no treatment. Diagnosing or ruling out the condition takes a sweat test and CFTR gene testing that the doctor orders.'],
      ['التليف الكيسي لا يُفحص للمواليد إلا في بعض المراكز، فمثل هذه النتيجة تأتي غالبًا من فحص وراثي أُجري للطفل. وقد يطلب الطبيب اختبار العرق للتأكد، خصوصًا إن لم يكن الفحص قراءة كاملة للجين.', 'Newborns are screened for cystic fibrosis only in some centres, so a result like this usually comes from a genetic test done for the baby. The doctor may ask for a sweat test to confirm, especially if the test was not a full reading of the gene.'],
      ['النتيجة تعني أن أحد الوالدين على الأقل يحمل الصفة. فحص وراثي لكل منكما يوضّح ذلك، وهو مهم لأي حمل قادم.', 'The result means at least one parent carries the variant. A genetic test for each of you clarifies this, and it matters for any future pregnancy.']
    ]; }
  };
  var CFSRC = { partner: ['محتوى الاستشارة الوراثية', 'Genetic counselling content'], marry: ['محتوى الاستشارة الوراثية', 'Genetic counselling content'], newborn: ['محتوى الاستشارة الوراثية', 'Genetic counselling content'] };
  function body(id, c) { return (c.cond === 'cf' && CF[id] ? CF[id] : K[id].b)(c); }
  function srcOf(id, c) { return c.cond === 'cf' && CFSRC[id] ? CFSRC[id] : K[id].src; }

  /* core path per entry point */
  var PATH = {
    carrier: ['means', 'health', 'inherit', 'partner', 'family', 'letter'],
    couple: ['inherit', 'options', 'disease', 'treat', 'family'],
    newborn: ['newborn', 'inherit', 'partner', 'family'],
    relative: ['gotletter', 'inherit', 'test', 'privacy']
  };
  var PERSONA = {
    carrier: ['وصلتني نتيجة تقول إنني حامل للصفة', 'I got a result saying I carry a trait'],
    couple: ['أنا والطرف الآخر حاملان للصفة', 'My partner and I both carry the trait'],
    newborn: ['وصلتني نتيجة فحص طفلي المولود', 'I got my newborn’s screening result'],
    relative: ['وصلتني رسالة توعية من سمات', 'I received an awareness message from SIMAT']
  };

  var S = {
    name: ['مساعد سمات', 'SIMAT assistant'],
    tag: ['محتوى استشاري مكتوب مسبقًا · لا توليد آلي للإجابات', 'Pre-written counselling content · no generated answers'],
    hello: ['أهلًا بك. أنا مساعد سمات. أشرح بلغة بسيطة، وخطوة بخطوة، ما تعنيه نتائج مثل نتيجتك بصورة عامة. لا أشخّص أحدًا، وشرح نتيجتك أنت يصلك بعد اعتماد المختص.', 'Welcome. I am the SIMAT assistant. I explain in plain language, step by step, what results like yours mean in general. I do not diagnose anyone, and the explanation of your own result reaches you after a specialist approves it.'],
    hello2: ['يمكنك الضغط على الاقتراحات، أو كتابة سؤالك بكلماتك في أي وقت. ما الذي جاء بك اليوم؟', 'You can tap the suggestions, or type your question in your own words at any time. What brings you here today?'],
    askCond: ['عن أي حالة تتحدث النتيجة؟', 'Which condition is the result about?'],
    askCondRel: ['رسالة التوعية لا تذكر أي حالة. إن فتحت رابطك الخاص ووافقت، تظهر لك الحالة والفحص المقترح؛ اختر الحالة المذكورة هناك لأشرح لك عنها.', 'The awareness message names no condition. If you opened your private link and consented, it shows the condition and the suggested test; pick the condition shown there and I will explain it.'],
    condThal: ['الثلاسيميا بيتا', 'Beta thalassaemia'], condScd: ['الخلية المنجلية', 'Sickle cell'], condCf: ['التليف الكيسي', 'Cystic fibrosis'], condOther: ['حالة أخرى / لست متأكدًا', 'Something else / not sure'],
    start: ['ممتاز. سنمرّ على {n} نقاط أساسية، ويمكنك التوقف أو السؤال عن أي شيء بينها.', 'Good. We will go through {n} core points, and you can stop or ask about anything in between.'],
    cont: ['التالي: ', 'Next: '],
    ph: ['اكتب سؤالك بكلماتك…', 'Type your question in your own words…'],
    sendA: ['إرسال', 'Send'],
    related: ['أسئلة قريبة', 'Related questions'],
    miss: ['لم أجد إجابة مكتوبة لهذا السؤال، ولن أخمّن في موضوع طبي.', 'I have no written answer for this question, and I will not guess on a medical matter.'],
    missMaybe: ['هل تقصد أحد هذه الأسئلة؟', 'Did you mean one of these?'],
    missHand: ['أرسل سؤالي إلى مستشار وراثي', 'Send my question to a genetic counsellor'],
    human: ['تحدّث مع مستشار وراثي', 'Talk to a genetic counsellor'],
    handT: ['طلب تواصل مع مستشار وراثي', 'Request to a genetic counsellor'],
    handB: ['سيصل المستشار ملخص هذه المحادثة حتى لا تعيد الشرح من البداية:', 'The counsellor receives a summary of this conversation so you do not have to start again:'],
    handTopics: ['النقاط التي قرأتها', 'Points you have read'], handQs: ['أسئلتك المكتوبة', 'Your typed questions'], handOpen: ['بلا إجابة حتى الآن', 'Not answered yet'],
    handGo: ['إرسال الطلب', 'Send request'], handDone: ['أُرسل الطلب (محاكاة). في المنصة الفعلية يتواصل معك المستشار عبر عيادة الاستشارة عن بُعد لدى المنشأة.', 'Request sent (simulated). In the live platform the counsellor contacts you through the provider’s tele-clinic.'],
    none: ['لا شيء', 'None'],
    checkQ: ['سؤال سريع للتأكد من أن شرحي كان واضحًا. ليس اختبارًا لك.', 'A quick question to check that my explanation was clear. It is not a test of you.'],
    checkP: ['والدان كلاهما حامل للصفة، ورُزقا بطفل سليم. ما احتمال إصابة الطفل التالي؟', 'Both parents carry the trait, and their first child is unaffected. What is the chance the next child is affected?'],
    cA: ['1 من 4، كما في كل حمل', '1 in 4, as in every pregnancy'], cB: ['أقل، لأن الأول سليم', 'Lower, because the first was unaffected'], cC: ['لا يوجد احتمال', 'No chance'],
    cOk: ['صحيح. كل حمل مستقل عن الذي قبله، والاحتمال يبقى 1 من 4 في كل مرة.', 'Correct. Each pregnancy is independent of the one before, and the chance stays 1 in 4 every time.'],
    cNo: ['هذا لبس شائع، والخطأ في شرحي لا فيك. الاحتمال لا «يُستهلك»: كل حمل مستقل عن الذي قبله، ويبقى الاحتمال 1 من 4 في كل مرة.', 'This is a common mix-up, and the fault is in my explanation, not in you. The chance is not "used up": each pregnancy is independent of the one before, and it stays 1 in 4 every time.'],
    endQ: ['مررنا على النقاط الأساسية. هل لديك الآن ما تحتاجه لتقرر خطوتك التالية؟', 'We have covered the core points. Do you now have what you need to decide your next step?'],
    endYes: ['نعم، الصورة واضحة', 'Yes, it is clear'], endMore: ['عندي أسئلة أخرى', 'I still have questions'], endHum: ['أفضّل الحديث مع مستشار', 'I would rather talk to a counsellor'],
    endMoreR: ['تفضّل، اكتب سؤالك أو اختر من الأسئلة التالية.', 'Go ahead. Type your question or pick from the ones below.'],
    sumT: ['ملخص جلستك', 'Your session summary'],
    sumNote: ['القرار قرارك، ولا يلزمك شيء الآن. يمكنك العودة إلى هذه المحادثة متى أردت.', 'The decision is yours, and nothing is required now. You can come back to this conversation whenever you like.'],
    sumKey: ['أهم ما ورد', 'Key points'],
    copy: ['نسخ الملخص', 'Copy summary'], print: ['طباعة', 'Print'], copied: ['نُسخ الملخص', 'Summary copied'],
    restart: ['بدء محادثة جديدة', 'Start again'],
    path: ['مسار الجلسة', 'Session path'], extra: ['قرأت أيضًا', 'Also read'],
    foot: ['نموذج عرض أوّلي. المحتوى الطبي قيد المراجعة السريرية، ولا يغني عن استشارة الطبيب. لا تُحفظ المحادثة خارج جهازك.', 'Early prototype. Medical content is pending clinical review and does not replace a doctor. The conversation is not stored outside your device.'],
    thanks: ['العفو. أنا هنا إن احتجت شيئًا آخر.', 'You are welcome. I am here if you need anything else.'],
    hi: ['أهلًا بك. اكتب سؤالك أو اختر من الاقتراحات.', 'Hello. Type your question or pick a suggestion.'],
    typing: ['يكتب…', 'typing…'],
    src: ['المصدر: ', 'Source: '],
    chT: ['الاحتمالات في كل حمل', 'Chances in each pregnancy'],
    chAsk: ['نتيجة الطرف الآخر:', 'The other partner’s result:'],
    pUnk: ['غير معروفة', 'Not known'], pNon: ['غير حامل', 'Not a carrier'], pCar: ['حامل للصفة نفسها', 'Carries the same trait'], pOth: ['يحمل صفة هيموغلوبين أخرى', 'Carries another haemoglobin trait'],
    lgA: ['مصاب بالحالة', 'Has the condition'], lgC: ['حامل للصفة، سليم', 'Carrier, healthy'], lgN: ['لا يحمل الصفة', 'Does not carry it'],
    chUnk: ['النتيجة غير معروفة بعد. فحص الطرف الآخر هو ما يحسم أيًّا من الصورتين التاليتين تنطبق عليكما.', 'The result is not known yet. Testing the other partner settles which of the two pictures below applies to you.'],
    chNon: ['لن يُصاب أي طفل بالحالة. في كل حمل: احتمال 1 من 2 أن يحمل الطفل الصفة، و1 من 2 ألا يحملها.', 'No child will have the condition. In each pregnancy: a 1 in 2 chance the child carries the trait, and 1 in 2 that they do not.'],
    chNonCf: ['إذا كان فحص الطرف الآخر قراءة كاملة للجين وجاء سليمًا، فاحتمال إصابة الطفل منخفض جدًا، وليس صفرًا. في كل حمل: احتمال 1 من 2 أن يحمل الطفل الصفة، و1 من 2 ألا يحملها.', 'If your partner’s test was a full reading of the gene and came back clear, the chance of an affected child is very low, though not zero. In each pregnancy: a 1 in 2 chance the child is a carrier, and 1 in 2 that they are not.'],
    chCar: ['في كل حمل: 1 من 4 أن يُصاب الطفل، 2 من 4 أن يحمل الصفة وهو سليم، و1 من 4 ألا يحملها. الاحتمال نفسه يتكرر في كل حمل.', 'In each pregnancy: 1 in 4 the child is affected, 2 in 4 the child is a healthy carrier, and 1 in 4 the child does not carry it. The same chance repeats in every pregnancy.'],
    chOth: ['اجتماع صفتين مختلفتين للهيموغلوبين قد يسبب حالة مرضية في بعض التركيبات، مثل صفة منجلية مع صفة ثلاسيميا بيتا. هذه الحالة تحتاج إلى مراجعة مستشار وراثي لنتيجتي الطرفين.', 'Two different haemoglobin traits together can cause a condition in some combinations, such as sickle trait with beta thalassaemia trait. This needs a genetic counsellor to review both results.'],
    rolesT: ['المعنيون في الأسرة (صفات فقط)', 'People concerned in the family (roles only)'],
    rolesN: ['لا أسماء ولا نتائج. أنت من يقرر من يُبلَّغ. وأبناء العمومة والخؤولة خطوة لاحقة، فقط بعد أن يتبيّن أن والدهم أو والدتهم يحمل الصفة.', 'No names and no results. You decide who is told. First cousins are a later step, only after their own parent is found to carry the trait.'],
    you: ['أنت', 'You']
  };
  var OPTS = [
    [['المتابعة الطبية للحمل', 'Medical follow-up in pregnancy'], ['متابعة الحمل مع الطبيب، وفحص المولود بعد الولادة ضمن فحص حديثي الولادة.', 'Pregnancy care with your doctor, and testing the baby after birth through newborn screening.']],
    [['التشخيص أثناء الحمل', 'Diagnosis during pregnancy'], ['فحص في مرحلة مبكرة من الحمل لمعرفة حالة الجنين. ما يترتب عليه يُناقش مع الطبيب وفق الأنظمة المعمول بها في المملكة.', 'A test early in pregnancy to learn the baby’s status. What follows is discussed with your physician within Saudi regulations.']],
    [['فحص الأجنة مع أطفال الأنابيب', 'Embryo testing with IVF (PGT)'], ['فحص الأجنة قبل إرجاعها إلى الرحم. تُناقش الإجراءات والتكلفة والنتائج المتوقعة مع طبيب الإخصاب.', 'Testing embryos before transfer. The process, cost and expected results are discussed with a fertility physician.']],
    [['التعرّف على العلاج والرعاية', 'Learning about treatment and care'], ['معرفة ما تتضمنه رعاية المصاب اليوم قبل اتخاذ أي قرار.', 'Understanding what care for an affected person involves today, before making any decision.']],
    [['إعادة النظر في إتمام الزواج', 'Reconsidering the marriage'], ['للمقبلين على الزواج. بعض الأزواج يختارون ذلك وبعضهم لا. هو خيار من بين الخيارات.', 'For couples not yet married. Some choose this and others do not. It is one option among several.']],
    [['أخذ وقت قبل أي قرار', 'Taking time before deciding'], ['لا يلزمكما قرار الآن. يمكن العودة إلى الجلسة أو التحدث مع مستشار متى أردتما.', 'You do not need to decide now. Come back to the session or talk to a counsellor whenever you like.']]
  ];
  var ROLES = [['الأب', 'Father'], ['الأم', 'Mother'], ['الإخوة والأخوات', 'Brothers and sisters'], ['الأبناء', 'Children'], ['الأعمام والأخوال', 'Uncles and aunts']];

  /* ---------- free-text matching ---------- */
  function norm(s) {
    return String(s || '').toLowerCase()
      .replace(/[ً-ٰٟـ]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/[؟?!.,،؛:"'()\[\]«»\-_/\\]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function bare(t) { var m = /^(وال|بال|لل|ال|و|ب|ل|ف)(.{3,})$/.exec(t); return m ? m[2] : t; }
  function phrase(s) { return norm(s).split(' ').map(bare).join(' '); }
  var IDX = Object.keys(K).map(function (id) {
    return { id: id, kw: K[id].kw.map(function (k) { var weak = /~$/.test(k); k = norm(k.replace(/~$/, '')); return { k: k, p: phrase(k), multi: k.indexOf(' ') > 0, ar: /[؀-ۿ]/.test(k), w: weak ? 1 : 2 }; }) };
  });
  var SUF = /^(ي|ه|ها|هم|نا|ك|كم|ين|ون|ات|ني)$/;
  function wordHit(k, toks) {
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i], c = [t, bare(t)];
      for (var j = 0; j < 2; j++) {
        if (c[j] === k) return true;
        if (c[j].indexOf(k) === 0 && (k.length >= 4 || SUF.test(c[j].slice(k.length)))) return true;
      }
    }
    return false;
  }
  function match(text, ctx) {
    var n = norm(text), q = ' ' + n + ' ', qp = ' ' + phrase(text) + ' ', toks = n.split(' '), out = [];
    var OWN = { newborn: 'newborn', gotletter: 'relative' };
    IDX.forEach(function (e) {
      var sc = 0;
      if (OWN[e.id] && ctx.persona && ctx.persona !== OWN[e.id]) return;
      if (e.id === 'means' && ctx.persona === 'newborn') return; /* a parent asking what the result means gets the baby's answer */
      if (e.id === 'kids' && ctx.persona === 'newborn' && !/(اخر|ثاني|باقي|other)/.test(q)) return;
      if (e.id === 'pregnant' && /(^| )(انا|زوجتي|مرتي|حرمتي) حامل( |$)/.test(q) && !/(صفه|ثلاسيميا|منجل)/.test(q)) sc += 4;
      e.kw.forEach(function (k) {
        var hit = k.multi ? (q.indexOf(k.k) >= 0 || qp.indexOf(k.p) >= 0) : k.ar ? wordHit(bare(k.k), toks) || wordHit(k.k, toks) : q.indexOf(' ' + k.k) >= 0;
        if (hit) sc += k.multi ? 3 : k.w;
      });
      if (sc > 0) { if (ctx.persona && PATH[ctx.persona].indexOf(e.id) >= 0) sc += 0.2; out.push({ id: e.id, sc: sc }); }
    });
    out.sort(function (a, b) { return b.sc - a.sc; });
    return out;
  }
  var RX_THANKS = /(شكر|يعطيك العافيه|مشكور|جزاك|thank|thx)/, RX_HI = /^(السلام|سلام|هلا|مرحبا|اهلا|هاي|صباح|مساء|hi|hello|hey)\b/,
    RX_HUMAN = /(مستشار|دكتور|طبيب|انسان|موظف|اتصل|اكلم احد|اكلم شخص|counsel|doctor|human|person|agent|call me)/;

  /* ---------- instance ---------- */
  function mount(root, opt) {
    opt = opt || {};
    var KEY = 'simat-assistant-v1';
    var st = { persona: opt.persona || null, cond: opt.cond || null, partner: 'unk', log: [], seen: [], asked: [], missed: [], quick: [], step: 'intro', check: null, hand: false, provider: opt.provider || ['مستشفى المثال التخصصي', 'Mithal Specialist Hospital'] };
    var busy = 0, timers = [];
    try { var sv = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (sv && sv.log && sv.log.length && !opt.fresh) { sv.provider = st.provider; st = sv; } } catch (e) {}
    function save() { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
    function ctx() { return { cond: st.cond || 'thal', persona: st.persona, provider: st.provider }; }
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    root.classList.add('sa');
    root.innerHTML =
      '<aside class="sa-side" aria-label="Session path"><h2 class="sa-side-h"></h2><ol class="sa-path"></ol><div class="sa-extra"></div>' +
      '<button type="button" class="sa-link" data-a="restart">' + ic('refresh') + '<span></span></button></aside>' +
      '<section class="sa-main"><header class="sa-head"><img src="assets/logo/simat-symbol-small-primary.svg" alt="" width="14" height="32"><div><strong class="sa-name"></strong><span class="sa-tag"></span></div>' +
      '<button type="button" class="sa-hum" data-a="human">' + ic('phone') + '<span></span></button></header>' +
      '<div class="sa-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div>' +
      '<div class="sa-log" role="log" aria-live="polite" tabindex="0"></div>' +
      '<div class="sa-quick" role="group"></div>' +
      '<form class="sa-in" autocomplete="off"><label class="sa-sr" for="sa-input">Message</label><input id="sa-input" type="text" maxlength="300" enterkeyhint="send"><button type="submit" class="sa-send">' + ic('send') + '</button></form>' +
      '<p class="sa-foot"></p></section>';
    var $ = function (s) { return root.querySelector(s); };
    var logEl = $('.sa-log'), quickEl = $('.sa-quick'), input = $('#sa-input');

    /* ----- message rendering (by language, from stored keys) ----- */
    function bubble(m, i) {
      if (m.w === 'me') return '<div class="sa-row me"><div class="sa-b">' + (m.raw != null ? esc(m.raw) : tr(m.l)) + '</div></div>';
      var h = '';
      if (m.k === 'p') h = '<p>' + tr(m.a ? [S[m.s][0].replace('{n}', m.a), S[m.s][1].replace('{n}', m.a)] : S[m.s]) + '</p>';
      else if (m.k === 'topic') {
        var t = K[m.id], c = { cond: m.cond, persona: st.persona, provider: st.provider };
        h = '<div class="sa-topic kind-' + (t.kind || 'info') + '"><h3>' + tr(sub(t.t, c)) + '</h3>' + body(m.id, c).map(function (p) { return '<p>' + tr(sub(p, c)) + '</p>'; }).join('') +
          '<span class="sa-src">' + ic(t.kind === 'urgent' ? 'alert' : 'book') + tr(S.src) + tr(srcOf(m.id, c)) + '</span></div>';
        if (t.card === 'chance') h += chance(m.cond); else if (t.card === 'options') h += options(m.cond); else if (t.card === 'roles') h += roles();
      }
      else if (m.k === 'check') h = check(m);
      else if (m.k === 'miss') h = '<p>' + tr(S.miss) + '</p>' + (m.sg && m.sg.length ? '<p class="sa-mut">' + tr(S.missMaybe) + '</p><div class="sa-chips">' + m.sg.map(function (id) { return '<button type="button" data-a="topic" data-v="' + id + '">' + tr(sub(K[id].t, ctx())) + '</button>'; }).join('') + '</div>' : '') +
        '<button type="button" class="sa-btn" data-a="human">' + ic('phone') + tr(S.missHand) + '</button>';
      else if (m.k === 'hand') h = hand(m);
      else if (m.k === 'sum') h = summary();
      return '<div class="sa-row bot"><div class="sa-b">' + h + '</div></div>';
    }
    function figs(a, c, n) {
      var o = '', k;
      for (k = 0; k < a; k++) o += '<span class="f a" title="' + tr(S.lgA) + '">' + ic('user') + '</span>';
      for (k = 0; k < c; k++) o += '<span class="f c" title="' + tr(S.lgC) + '">' + ic('user') + '</span>';
      for (k = 0; k < n; k++) o += '<span class="f n" title="' + tr(S.lgN) + '">' + ic('user') + '</span>';
      return '<div class="sa-figs" aria-hidden="true">' + o + '</div>';
    }
    function chance(cond) {
      var isCf = cond === 'cf', p = st.partner, tabs = [['unk', S.pUnk], ['non', S.pNon], ['car', S.pCar]];
      if (isCf) { if (p === 'oth') p = 'unk'; } else tabs.push(['oth', S.pOth]);
      var body = p === 'non' ? figs(0, 2, 2) + '<p>' + tr(isCf ? S.chNonCf : S.chNon) + '</p>' : p === 'car' ? figs(1, 2, 1) + '<p>' + tr(S.chCar) + '</p>' : p === 'oth' ? '<p>' + tr(S.chOth) + '</p><button type="button" class="sa-btn" data-a="human">' + ic('phone') + tr(S.human) + '</button>' :
        '<p>' + tr(S.chUnk) + '</p><div class="sa-two"><div><b>' + tr(S.pNon) + '</b>' + figs(0, 2, 2) + '</div><div><b>' + tr(S.pCar) + '</b>' + figs(1, 2, 1) + '</div></div>';
      return '<div class="sa-card"><h4>' + tr(S.chT) + '</h4><p class="sa-mut">' + tr(S.chAsk) + '</p><div class="sa-seg" role="group">' +
        tabs.map(function (t) { return '<button type="button" data-a="partner" data-v="' + t[0] + '" aria-pressed="' + (p === t[0]) + '">' + tr(t[1]) + '</button>'; }).join('') + '</div>' + body +
        (p !== 'oth' ? '<ul class="sa-leg"><li><span class="f a"></span>' + tr(S.lgA) + '</li><li><span class="f c"></span>' + tr(S.lgC) + '</li><li><span class="f n"></span>' + tr(S.lgN) + '</li></ul>' : '') + '</div>';
    }
    function options(cond) { return '<div class="sa-card"><ol class="sa-opts">' + OPTS.map(function (o, i) { if (i === 0 && cond === 'cf') o = [o[0], ['متابعة الحمل مع الطبيب، وفحص المولود بعد الولادة بفحص وراثي يطلبه الطبيب، لأن التليف الكيسي ليس ضمن الفحص الوطني لحديثي الولادة.', 'Pregnancy care with your doctor, and a genetic test for the baby after birth requested by the doctor, because cystic fibrosis is not in the national newborn screen.']]; return '<li><b>' + tr(o[0]) + '</b><span>' + tr(o[1]) + '</span></li>'; }).join('') + '</ol></div>'; }
    function roles() { return '<div class="sa-card"><h4>' + tr(S.rolesT) + '</h4><div class="sa-roles"><span class="me">' + tr(S.you) + '</span>' + ROLES.map(function (r) { return '<span>' + tr(r) + '</span>'; }).join('') + '</div><p class="sa-mut">' + ic('lock') + tr(S.rolesN) + '</p></div>'; }
    function check(m) {
      var h = '<p class="sa-mut">' + tr(S.checkQ) + '</p><p><b>' + tr(S.checkP) + '</b></p><div class="sa-chips col">' + [['a', S.cA], ['b', S.cB], ['c', S.cC]].map(function (o) {
        return '<button type="button" data-a="check" data-v="' + o[0] + '"' + (m.ans ? ' disabled' : '') + ' aria-pressed="' + (m.ans === o[0]) + '">' + tr(o[1]) + '</button>'; }).join('') + '</div>';
      if (m.ans) h += '<p class="sa-fb ' + (m.ans === 'a' ? 'ok' : 'fix') + '">' + tr(m.ans === 'a' ? S.cOk : S.cNo) + '</p>';
      return h;
    }
    function listTopics() { return st.seen.length ? st.seen.map(function (id) { return '<li>' + tr(sub(K[id].t, ctx())) + '</li>'; }).join('') : '<li>' + tr(S.none) + '</li>'; }
    function hand(m) {
      return '<div class="sa-card hand"><h4>' + ic('phone') + tr(S.handT) + '</h4><p>' + tr(S.handB) + '</p>' +
        '<h5>' + tr(S.handTopics) + '</h5><ul>' + listTopics() + '</ul>' +
        '<h5>' + tr(S.handQs) + '</h5><ul>' + (st.asked.length ? st.asked.map(function (q) { return '<li>' + esc(q) + (st.missed.indexOf(q) >= 0 ? ' <em>' + tr(S.handOpen) + '</em>' : '') + '</li>'; }).join('') : '<li>' + tr(S.none) + '</li>') + '</ul>' +
        (m.done ? '<p class="sa-fb ok">' + ic('check') + tr(S.handDone) + '</p>' : '<button type="button" class="sa-btn pri" data-a="handgo">' + tr(S.handGo) + '</button>') + '</div>';
    }
    function keyPoints() {
      var c = ctx(), o = [];
      if (st.seen.indexOf('means') >= 0 || st.seen.indexOf('newborn') >= 0) o.push(sub(['حمل {trait} ليس مرضًا ولا يحتاج إلى علاج.', 'Carrying {trait} is not a disease and needs no treatment.'], c));
      if (st.seen.indexOf('inherit') >= 0) o.push(['الحالة تظهر فقط إذا ورث الطفل نسخة متغيّرة من كلا الوالدين، والاحتمال يتكرر في كل حمل.', 'The condition appears only if a child inherits a changed copy from both parents, and the chance repeats in every pregnancy.']);
      if (st.seen.indexOf('partner') >= 0 || st.seen.indexOf('inherit') >= 0) o.push(['نتيجة الطرف الآخر هي التي تحسم الاحتمالات.', 'The other partner’s result is what settles the chances.']);
      if (st.seen.indexOf('family') >= 0 || st.seen.indexOf('letter') >= 0) o.push(['رسالة التوعية لا تذكر اسمك ولا الحالة، وترسلها سمات فقط لمن تختار.', 'The awareness message names neither you nor the condition, and SIMAT sends it only to the relatives you choose.']);
      if (st.seen.indexOf('gotletter') >= 0) o.push(['وصول الرسالة لا يعني أنك تحمل الصفة. الفحص اختياري ويجيب عن ذلك.', 'Receiving the message does not mean you carry the trait. The test is optional and answers that.']);
      return o;
    }
    function summary() {
      return '<div class="sa-card sum" id="sa-sum"><h4>' + tr(S.sumT) + '</h4><h5>' + tr(S.sumKey) + '</h5><ul>' + keyPoints().map(function (p) { return '<li>' + tr(p) + '</li>'; }).join('') + '</ul>' +
        '<h5>' + tr(S.handTopics) + '</h5><ul>' + listTopics() + '</ul>' +
        (st.missed.length ? '<h5>' + tr(S.handOpen) + '</h5><ul>' + st.missed.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ul>' : '') +
        '<p class="sa-mut">' + tr(S.sumNote) + '</p><div class="sa-acts"><button type="button" class="sa-btn" data-a="copy">' + ic('copy') + tr(S.copy) + '</button><button type="button" class="sa-btn" data-a="print">' + ic('print') + tr(S.print) + '</button><button type="button" class="sa-btn" data-a="human">' + ic('phone') + tr(S.human) + '</button></div></div>';
    }

    function render(keepScroll) {
      $('.sa-name').textContent = tr(S.name); $('.sa-tag').textContent = tr(S.tag); $('.sa-hum span').textContent = tr(S.human);
      $('.sa-side-h').textContent = tr(S.path); $('.sa-link span').textContent = tr(S.restart); $('.sa-foot').textContent = tr(S.foot);
      input.placeholder = tr(S.ph); $('.sa-send').setAttribute('aria-label', tr(S.sendA));
      logEl.innerHTML = st.log.map(bubble).join('') + (busy ? '<div class="sa-row bot"><div class="sa-b typing" aria-label="' + tr(S.typing) + '"><i></i><i></i><i></i></div></div>' : '');
      quickEl.innerHTML = busy ? '' : st.quick.map(function (q, i) { return '<button type="button" data-a="quick" data-v="' + i + '" class="' + (q.pri ? 'pri' : '') + '">' + (q.pri ? ic('arrow') : '') + '<span>' + tr(q.l) + '</span></button>'; }).join('');
      var path = st.persona ? PATH[st.persona] : [], done = path.filter(function (id) { return st.seen.indexOf(id) >= 0; }).length;
      $('.sa-path').innerHTML = path.map(function (id) { var d = st.seen.indexOf(id) >= 0; return '<li class="' + (d ? 'done' : '') + '"><button type="button" data-a="topic" data-v="' + id + '">' + (d ? ic('check') : '<i></i>') + '<span>' + tr(sub(K[id].t, ctx())) + '</span></button></li>'; }).join('') ||
        Object.keys(PERSONA).map(function (p) { return '<li><button type="button" data-a="persona" data-v="' + p + '"><i></i><span>' + tr(PERSONA[p]) + '</span></button></li>'; }).join('');
      var ex = st.seen.filter(function (id) { return path.indexOf(id) < 0; });
      $('.sa-extra').innerHTML = ex.length ? '<h3>' + tr(S.extra) + '</h3><ul>' + ex.map(function (id) { return '<li>' + tr(sub(K[id].t, ctx())) + '</li>'; }).join('') + '</ul>' : '';
      var pct = path.length ? Math.round(done / path.length * 100) : 0, bar = $('.sa-bar'); bar.setAttribute('aria-valuenow', pct); bar.firstChild.style.width = pct + '%';
      if (!keepScroll) logEl.scrollTop = logEl.scrollHeight;
      save();
    }

    /* ----- conversation engine ----- */
    function say(list, then) {
      busy++; render();
      var i = 0;
      (function step() {
        var d = reduce || opt.instant ? 0 : (i === 0 ? 420 : 520);
        timers.push(setTimeout(function () {
          st.log.push(list[i]); i++;
          if (i < list.length) { render(); step(); } else { busy--; if (then) then(); render(); var rows = logEl.querySelectorAll('.sa-row'), first = rows[rows.length - list.length]; if (first) logEl.scrollTop = Math.max(0, first.offsetTop - 12); }
        }, d));
      })();
    }
    function P(s, a) { return { w: 'bot', k: 'p', s: s, a: a }; }
    function nextCore() { var p = st.persona ? PATH[st.persona] : []; for (var i = 0; i < p.length; i++) if (st.seen.indexOf(p[i]) < 0) return p[i]; return null; }
    function setQuick(after) {
      var q = [], n = nextCore(), c = ctx();
      if (st.step === 'intro') q = Object.keys(PERSONA).map(function (p) { return { l: PERSONA[p], a: 'persona', v: p }; });
      else if (st.step === 'cond') q = [{ l: S.condThal, a: 'cond', v: 'thal' }, { l: S.condScd, a: 'cond', v: 'scd' }, { l: S.condCf, a: 'cond', v: 'cf' }, { l: S.condOther, a: 'topic', v: 'other' }];
      else if (st.step === 'end') q = [{ l: S.endYes, a: 'end', v: 'yes', pri: 1 }, { l: S.endMore, a: 'end', v: 'more' }, { l: S.endHum, a: 'human' }];
      else {
        if (n) q.push({ l: [S.cont[0] + sub(K[n].t, c)[0], S.cont[1] + sub(K[n].t, c)[1]], a: 'topic', v: n, pri: 1 });
        ((after && K[after].rel) || ['means', 'inherit', 'privacy']).forEach(function (id) { if (id === 'human') q.push({ l: S.human, a: 'human' }); else if (id !== n && st.seen.indexOf(id) < 0 && q.length < 4) q.push({ l: sub(K[id].t, c), a: 'topic', v: id }); });
        if (!n && st.step === 'core' && !st.ended) q.unshift({ l: ['إنهاء الجلسة وعرض الملخص', 'Finish and show the summary'], a: 'finish', pri: 1 });
      }
      st.quick = q;
    }
    function topic(id, viaText, condAs) {
      if (st.seen.indexOf(id) < 0) st.seen.push(id);
      var msgs = [{ w: 'bot', k: 'topic', id: id, cond: condAs || st.cond || 'thal' }], wantCheck = id === 'inherit' && !st.check && st.persona && st.persona !== 'relative';
      if (wantCheck) { st.check = 'asked'; msgs.push({ w: 'bot', k: 'check', ans: null }); }
      say(msgs, function () {
        if (st.persona && st.step !== 'end' && !nextCore() && !st.ended && !wantCheck && !viaText) { st.step = 'end'; st.log.push(P('endQ')); }
        setQuick(id);
      });
    }
    function human() { st.hand = true; say([{ w: 'bot', k: 'hand', done: false }], function () { setQuick(); }); }
    function finish() { st.ended = true; st.step = 'core'; say([{ w: 'bot', k: 'sum' }], function () { setQuick(); }); }
    function begin() {
      st.step = 'core'; var n = PATH[st.persona].length;
      say([P('start', n)], function () { topic(PATH[st.persona][0]); });
    }
    function choosePersona(p) { st.persona = p;
      if (p === 'relative' && !st.cond) { st.step = 'cond'; if (st.seen.indexOf('gotletter') < 0) st.seen.push('gotletter'); return say([{ w: 'bot', k: 'topic', id: 'gotletter', cond: 'thal' }, P('askCondRel')], function () { setQuick(); }); }
      if (!st.cond) { st.step = 'cond'; say([P('askCond')], function () { setQuick(); }); } else begin(); }
    /* a condition named in the question: answer about that one, whatever the session's condition */
    function namedCond(n) { return /(تليف|كيسي|تكيس|cystic|fibrosis|\bcf\b)/.test(n) ? 'cf' : /(منجل|sickle)/.test(n) ? 'scd' : /(ثلاسيميا|thalass)/.test(n) ? 'thal' : null; }
    function userText(text) {
      text = text.trim(); if (!text) return;
      st.log.push({ w: 'me', raw: text }); st.asked.push(text);
      var n = norm(text), m = match(text, ctx());
      if (st.step === 'cond') { /* the condition can be typed instead of tapped */
        var pick = namedCond(n);
        if (pick) { st.asked.pop(); st.cond = pick; return begin(); }
      }
      /* a bare condition name ("الثلاسيميا", "cystic fibrosis") answers what that condition is */
      if (namedCond(n) && n.split(/\s+/).length <= 3 && (!m.length || m[0].id !== 'disease')) { if (st.step === 'intro' || st.step === 'cond') st.cond = namedCond(n); m = [{ id: 'disease', sc: 9 }].concat(m); }
      if (!m.length && RX_THANKS.test(n)) { st.asked.pop(); return say([P('thanks')], function () { setQuick(); }); }
      if (!m.length && RX_HI.test(n)) { st.asked.pop(); return say([P('hi')], function () { setQuick(); }); }
      if (m.length && m[0].sc >= 1) {
        if (m[0].id === 'other' && st.step === 'cond') st.step = 'core';
        if (st.step === 'intro' && (m[0].id === 'newborn' || m[0].id === 'gotletter')) { st.asked.pop(); if (namedCond(n)) st.cond = namedCond(n); return choosePersona(m[0].id === 'newborn' ? 'newborn' : 'relative'); }
        if (st.step === 'intro' || st.step === 'cond') { /* answer, then return to setup */
          if (namedCond(n)) st.cond = namedCond(n); /* remember a condition the person named */
          var keep = st.step; if (st.seen.indexOf(m[0].id) < 0) st.seen.push(m[0].id);
          return say([{ w: 'bot', k: 'topic', id: m[0].id, cond: namedCond(n) || st.cond || 'thal' }], function () { st.step = keep; setQuick(); });
        }
        if (st.step === 'end') st.step = 'core';
        var id = m[0].id; topic(id, true, namedCond(n));
        return;
      }
      if (RX_HUMAN.test(n)) return human();
      st.missed.push(text);
      say([{ w: 'bot', k: 'miss', sg: m.slice(0, 3).map(function (x) { return x.id; }) }], function () { setQuick(); });
    }
    function act(a, v, el) {
      if (busy && a !== 'restart') return;
      var q;
      switch (a) {
        case 'quick': q = st.quick[+v]; if (!q) return; st.log.push({ w: 'me', l: q.a === 'topic' && q.pri ? sub(K[q.v].t, ctx()) : q.l }); act(q.a, q.v, null, true); break;
        case 'persona': if (el) st.log.push({ w: 'me', l: PERSONA[v] }); choosePersona(v); break;
        case 'cond': st.cond = v; begin(); break;
        case 'topic': if (el) st.log.push({ w: 'me', l: sub(K[v].t, ctx()) }); if (st.step === 'cond' && v === 'other') { st.cond = 'thal'; st.step = 'core'; st.persona = st.persona || 'carrier'; st.seen.push('other'); return say([{ w: 'bot', k: 'topic', id: 'other', cond: 'thal' }], function () { st.quick = [{ l: S.human, a: 'human', pri: 1 }, { l: S.condThal, a: 'cond', v: 'thal' }, { l: S.condScd, a: 'cond', v: 'scd' }, { l: S.condCf, a: 'cond', v: 'cf' }]; }); } if (st.step === 'end') st.step = 'core'; topic(v, !!el); break;
        case 'partner': st.partner = v; render(true); break;
        case 'check': for (var i = st.log.length - 1; i >= 0; i--) if (st.log[i].k === 'check') { st.log[i].ans = v; break; } st.check = v; if (!nextCore() && !st.ended) { st.step = 'end'; st.log.push(P('endQ')); } setQuick('inherit'); render(true); break;
        case 'end': if (v === 'yes') finish(); else { st.step = 'core'; st.ended = false; say([P('endMoreR')], function () { st.quick = ['cost', 'privacy', 'treat', 'marry', 'feel'].filter(function (id) { return st.seen.indexOf(id) < 0; }).slice(0, 4).map(function (id) { return { l: sub(K[id].t, ctx()), a: 'topic', v: id }; }); st.quick.push({ l: ['إنهاء الجلسة وعرض الملخص', 'Finish and show the summary'], a: 'finish' }); }); } break;
        case 'finish': finish(); break;
        case 'human': if (el && !el.closest('.sa-quick')) st.log.push({ w: 'me', l: S.human }); human(); break;
        case 'handgo': for (var j = st.log.length - 1; j >= 0; j--) if (st.log[j].k === 'hand') { st.log[j].done = true; break; } render(true); break;
        case 'copy': var t = $('#sa-sum'); if (t && navigator.clipboard) navigator.clipboard.writeText(t.innerText).then(function () { el.lastChild.textContent = tr(S.copied); }, function () {}); break;
        case 'print': document.body.classList.add('sa-printing'); window.print(); setTimeout(function () { document.body.classList.remove('sa-printing'); }, 400); break;
        case 'restart': timers.forEach(clearTimeout); timers = []; busy = 0; st = { persona: opt.persona || null, cond: opt.cond || null, partner: 'unk', log: [], seen: [], asked: [], missed: [], quick: [], step: 'intro', check: null, hand: false, provider: st.provider }; boot(); break;
      }
    }
    root.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (!b || !root.contains(b) || b.disabled) return; act(b.getAttribute('data-a'), b.getAttribute('data-v'), b); });
    $('.sa-in').addEventListener('submit', function (e) { e.preventDefault(); if (busy) return; var v = input.value; input.value = ''; userText(v); });
    document.addEventListener('simat:lang', function () { render(true); });

    function boot() {
      if (st.log.length) { render(); return; }
      if (st.persona && st.cond) { st.step = 'core'; say([P('hello')], begin); }
      else say([P('hello'), P('hello2')], function () { setQuick(); });
    }
    boot();
    return { state: function () { return st; }, ask: userText, act: act, restart: function () { act('restart'); }, match: function (t) { return match(t, ctx()); } };
  }

  window.SIMAT_ASSISTANT = { mount: mount, topics: K, norm: norm };
})();
