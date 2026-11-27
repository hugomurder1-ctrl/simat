/* SIMAT tele-clinic: the genetic counsellor's own dashboard for remote sessions.
   Today, week schedule, booking requests, secure messages, notes to sign, own metrics, safeguards;
   every appointment opens its case file, and every session runs in the same room with the same wrap-up.
   B2B: this is the tele-clinic of the contracted healthcare provider (hospital, hospital group, health cluster), or, for a
   medical laboratory with no genetics clinic, of a contracted genetics clinic reached through SIMAT.
   All people, results and numbers are illustrative; video, Nafath and the provider's systems (appointments, SMS,
   e-prescription, interpreter service, laboratory system) are simulated. Relatives: awareness message + private link
   that the patient shares himself; nothing is ever sent to a relative from here (spec section 4). */
(function () {
  'use strict';
  var S = window.SIMAT, L = S.L, esc = S.esc;
  function T(a, e) { return S.lang() === 'ar' ? a : e; }
  function P(p) { return T(p[0], p[1]); }
  function LP(p) { return L(p[0], p[1]); }
  function ic(n) { return S.icon(n); }
  var ILLUS = '<span class="illus">' + L('بيانات توضيحية', 'Illustrative data') + '</span>';
  var NOW = 8 * 60 + 52; // demo clock: 08:52
  function hm(m) { return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
  function mins(t) { var a = t.split(':'); return +a[0] * 60 + +a[1]; }
  function num(s) { return '<bdi class="num" dir="ltr">' + s + '</bdi>'; }

  /* ======================= DATA ======================= */
  var TYPES = {
    disclose: ['إبلاغ نتيجة واستشارة', 'Result and counselling', 'c1'],
    couple: ['جلسة مشتركة للخطيبين', 'Couple session', 'c2'],
    guardian: ['موافقة وليّ أمر لطفل', 'Guardian consent for a child', 'c3'],
    mdt: ['مراجعة رعاية مع طبيب الدم', 'Care review with haematologist', 'c4'],
    newborn: ['نتيجة مولود: الوالدان', 'Newborn result: parents', 'c5'],
    relative: ['قريب سجّل بنفسه: نتيجته', 'Self-registered relative: own result', 'c6'],
    followup: ['متابعة', 'Follow-up', 'c7']
  };
  var MODES = { video: ['فيديو', 'Video', 'connect'], audio: ['صوت فقط', 'Audio only', 'phone'], phone: ['هاتف', 'Phone', 'phone'] };
  var SRC = {
    clinical: ['مساحة العمل السريرية', 'Clinical workspace'], portal: ['طلب من بوابة المستفيد', 'Portal request'],
    console: ['إحالة من عيادة داخل المنشأة', 'Referral from a clinic within the provider'], lab: ['نتيجة جديدة من مختبر المنشأة', 'New result from the provider’s laboratory'],
    extlab: ['مختبر طبي متعاقد بلا عيادة وراثية', 'Contracted medical laboratory with no genetics clinic'],
    invite: ['رابط الأسرة: قريب سجّل بنفسه', 'Family link: relative registered himself'], self: ['متابعة مجدولة', 'Scheduled follow-up']
  };
  // status: signed | waiting (checked in) | ready | action | wait (condition) | risk (no-show risk)
  var APPTS = [
    { id: 'saeed', t: '08:30', dur: 20, type: 'followup', mode: 'video', st: 'signed', src: 'self', fam: 'FAM-0427', who: ['سعيد ومنى (الوالدان)', 'Saeed and Mona (parents)'] },
    { id: 'yousef', t: '09:00', dur: 30, type: 'disclose', mode: 'video', st: 'waiting', src: 'clinical', fam: 'FAM-0427', who: ['يوسف · 20', 'Yousef · 20'] },
    { id: 'mona', t: '09:45', dur: 20, type: 'guardian', mode: 'video', st: 'action', src: 'console', fam: 'FAM-0427', who: ['منى · وليّة أمر لما (6)', 'Mona · guardian of Lama (6)'], flags: ['female'] },
    { id: 'noura', t: '10:30', dur: 45, type: 'mdt', mode: 'video', st: 'ready', src: 'clinical', fam: 'FAM-0427', who: ['نورة · 15 + والدتها', 'Noura · 15 + her mother'], flags: ['mdt', 'minor'] },
    { id: 'hind', t: '11:30', dur: 30, type: 'newborn', mode: 'video', st: 'ready', src: 'lab', fam: 'FAM-0533', who: ['هند وفيصل', 'Hind and Faisal'] },
    { id: 'abdullah', t: '12:30', dur: 20, type: 'relative', mode: 'audio', st: 'ready', src: 'invite', fam: 'FAM-0427·B', who: ['عبدالله · 24', 'Abdullah · 24'], flags: ['lowbw'] },
    { id: 'couple', t: '13:00', dur: 30, type: 'couple', mode: 'video', st: 'wait', src: 'clinical', fam: 'FAM-0427', who: ['يوسف وريم', 'Yousef and Reem'] },
    { id: 'imran', t: '13:45', dur: 30, type: 'disclose', mode: 'video', st: 'ready', src: 'lab', fam: 'FAM-0619', who: ['محمد عمران · 31', 'Mohammed Imran · 31'], flags: ['interp'] },
    { id: 'layla', t: '14:30', dur: 20, type: 'followup', mode: 'phone', st: 'ready', src: 'portal', fam: 'FAM-0588', who: ['ليلى · 27', 'Layla · 27'] },
    { id: 'fahd', t: '15:15', dur: 20, type: 'disclose', mode: 'video', st: 'risk', src: 'lab', fam: 'FAM-0702', who: ['فهد · 22', 'Fahd · 22'] }
  ];
  var FLAG = {
    female: ['طلبت مستشارة', 'Asked for a female counsellor'], mdt: ['متعدد التخصصات', 'Multidisciplinary'], minor: ['قاصر: موافقة وليّ الأمر', 'Minor: guardian consent'],
    lowbw: ['اتصال ضعيف في منطقته', 'Low bandwidth area'], interp: ['مترجم أردي محجوز', 'Urdu interpreter booked']
  };

  var CASES = {
    saeed: { name: ['سعيد ومنى', 'Saeed and Mona'], age: '52 · 47', sex: ['أب وأم', 'Father and mother'], mrn: '4-10260', reason: ['متابعة بعد تشخيص إحدى بناتهما: أسئلة عن احتمال إصابة أبنائهما الآخرين.', 'Follow-up after one of their daughters was diagnosed: questions about their other children.'],
      result: [['حاملان للصفة', 'Both carriers']], labs: [], q: [], hist: [['2026-10-02', 'جلسة أولى: شرح الوراثة واحتمال 1 من 4', 'First session: inheritance, 1-in-4 chance']], cons: { tele: '2026-09-28', rec: false, inv: 'n/a' } },
    yousef: { name: ['يوسف', 'Yousef'], age: 20, sex: ['ذكر', 'Male'], mrn: '4-10271', cond: 'thal', reason: ['نتيجة فحص ما قبل الزواج الذي أُجري لدى المنشأة: حامل لصفة الثلاسيميا بيتا. خطيبته ضمن الطلب نفسه، ونتيجتها لم تصدر.', 'Premarital screening result from the provider: β-thalassaemia carrier. His fiancée is in the same request; her result is not out.'],
      result: [['صفة الثلاسيميا بيتا: حامل', 'β-thalassaemia trait: carrier']],
      labs: [['HbA2', '5.2', '%', '2.0–3.5', 1], ['HbF', '1.4', '%', '< 2.0', 0], ['MCV', '64.2', 'fL', '80–100', 1], ['MCH', '19.8', 'pg', '27–33', 1], ['Hb', '11.8', 'g/dL', '13.5–17.5', 1], ['Ferritin', '88', 'ng/mL', '30–400', 0]],
      q: [['هل أنا مريض؟ هل سيؤثر هذا عليّ صحيًا؟', 'Am I sick? Will this affect my health?'], ['هل يمكنني الزواج من خطيبتي؟', 'Can I still marry my fiancée?']],
      know: ['قرأ النتيجة في البوابة، وأكمل خطوتين من الجلسة الذاتية.', 'Read the result in the portal and completed two steps of the self-guided session.'],
      hist: [], cons: { tele: '2026-11-23', rec: false, inv: false }, files: ['HPLC-premarital.pdf', 'CBC-2026-11-22.pdf'] },
    mona: { name: ['منى (عن لما، 6 سنوات)', 'Mona (for Lama, 6)'], age: '47 · 6', sex: ['وليّة أمر وطفلة', 'Guardian and child'], mrn: '4-10275', cond: 'thal', reason: ['طلبت منى بنفسها فحص ابنتها الصغرى لما ضمن رعاية الأسرة لدى المنشأة، بإحالة من عيادة أمراض الدم للأطفال التي تتابع أختها. لأن لما قاصر، تُطلب موافقة وليّة الأمر، ويشمل الفحص تنميط HLA لاحتمال التوافق كمتبرعة لأختها.', 'Mona herself asked for her younger daughter Lama to be tested within the family’s care at the provider, on referral from the paediatric haematology clinic that follows her sister. As Lama is a minor, her guardian’s consent is needed; the test includes HLA typing for a possible donor match for her sister.'],
      result: [['لم تُفحص', 'Not tested']], labs: [], q: [['هل يؤلمها الفحص؟ وهل عليّ أن أخبرها بالسبب؟', 'Will the test hurt her? Do I have to tell her why?']],
      know: ['تعرف نتيجة ابنتها الأخرى ونتيجتها هي من جلسة سابقة.', 'Knows her other daughter’s and her own results from an earlier session.'], hist: [['2026-10-02', 'حضرت جلسة الوالدين', 'Attended the parents’ session']], cons: { tele: null, rec: false, inv: 'n/a', guard: true }, files: ['Guardianship-documents-at-registration.pdf'] },
    noura: { name: ['نورة', 'Noura'], age: 15, sex: ['أنثى', 'Female'], mrn: '4-10273', cond: 'thal', reason: ['ثلاسيميا بيتا معتمدة على نقل الدم. الفيريتين يرتفع، وT2* القلبي متأخر 14 شهرًا، ولا يتوفر في المستشفى المحلي الذي تتابع فيه.', 'Transfusion-dependent β-thalassaemia. Ferritin rising; cardiac T2* is 14 months overdue and not available at the local hospital where she is followed.'],
      result: [['ثلاسيميا بيتا معتمدة على نقل الدم', 'Transfusion-dependent β-thalassaemia']],
      labs: [['Ferritin (6 mo ago)', '2,120', 'ng/mL', '< 1,000 target', 1], ['Ferritin (3 mo ago)', '2,490', 'ng/mL', '< 1,000 target', 1], ['Ferritin (latest)', '2,850', 'ng/mL', '< 1,000 target', 1], ['Pre-transfusion Hb', '8.6', 'g/dL', '9.5–10.5', 1], ['Cardiac T2* (14 mo ago)', '18', 'ms', '> 20', 1]],
      q: [['هل يمكن أن تتجنب السفر إلى المدينة كل مرة؟', 'Can she avoid travelling to the city every time?']], know: ['تتابع منذ الطفولة؛ تريد جزءًا من المكالمة مع الطبيب على انفراد.', 'Followed since childhood; wants part of the call alone with the doctor.'],
      hist: [['2026-08-14', 'مراجعة افتراضية: رُفعت جرعة الخالب (قرار طبيب الدم)', 'Virtual review: chelation increased (haematologist’s decision)']], cons: { tele: '2026-08-10', rec: false, inv: 'n/a', guard: true, assent: true }, files: ['Ferritin-trend.pdf', 'T2star-2025.pdf'] },
    hind: { name: ['هند وفيصل', 'Hind and Faisal'], age: '29 · 31', sex: ['والدا المولودة سارة', 'Parents of baby Sara'], mrn: '1-53300', cond: 'scd', reason: ['فحص حديثي الولادة لسارة، المولودة لدى المنشأة، يُظهر صفة الخلايا المنجلية (نمط الهيموغلوبين FAS)، فأحد الوالدين على الأقل حامل. فحص الوالدين محجوز.', 'The newborn screen of Sara, born at the provider, shows sickle cell trait (Hb pattern FAS), so at least one parent carries it. The parents’ tests are booked.'],
      result: [['سارة: حاملة لصفة الخلايا المنجلية · نمط الهيموغلوبين FAS', 'Sara: sickle cell trait (carrier) · Hb pattern FAS']], labs: [], q: [['هل ابنتنا مريضة؟', 'Is our daughter ill?'], ['هل يحتاج ابننا عمر (4) فحصًا؟', 'Does our son Omar (4) need a test?']],
      know: ['خائفان من عبارة «فقر الدم المنجلي».', 'Frightened by the words “sickle cell disease”.'], hist: [], cons: { tele: '2026-11-21', rec: false, inv: false }, files: ['Newborn-screen.pdf'] },
    abdullah: { name: ['عبدالله', 'Abdullah'], age: 24, sex: ['ذكر', 'Male'], mrn: '4-11902', cond: 'thal', reason: ['شاركه أحد أقاربه رسالة التوعية والرابط الخاص، فسجّل بنفسه وفُحص: حامل لصفة الثلاسيميا بيتا. النتيجة له وحده، وملفه خاص به، ورُبط بملف قريبه برمز الأسرة لأن كليهما وافق، ولا يرى أيٌّ منهما نتيجة الآخر.', 'A relative shared the awareness message and the private link with him; he registered himself and was tested: β-thalassaemia carrier. The result is his alone and the record is his own; it is linked to his relative’s file through a family code because both consented, and neither sees the other’s result.'],
      result: [['صفة الثلاسيميا بيتا: حامل', 'β-thalassaemia trait: carrier']], labs: [['HbA2', '5.0', '%', '2.0–3.5', 1], ['MCV', '65.1', 'fL', '80–100', 1]],
      q: [['هل يعرف قريبي الذي أرسل لي الرسالة نتيجتي؟', 'Will the relative who sent me the letter know my result?']], know: ['يعيش في منطقة ضعيفة الاتصال؛ اختار الصوت فقط.', 'Lives in a low-bandwidth area; chose audio only.'], hist: [], cons: { tele: '2026-11-24', rec: false, inv: false }, files: ['HPLC-2026-11-20.pdf'] },
    couple: { name: ['يوسف وريم', 'Yousef and Reem'], age: '20 · 19', sex: ['خطيبان', 'Engaged couple'], mrn: '4-10271 · 4-10298', cond: 'thal', reason: ['جلسة مشتركة بعد صدور النتيجتين. الخطيبة ضمن طلب فحص ما قبل الزواج نفسه لدى المنشأة، فلا تحتاج إلى رسالة توعية ولا إلى تسجيل منفصل.', 'Joint session once both results are out. The fiancée is in the same premarital screening request at the provider, so she needs no awareness message and no separate registration.'],
      result: [['يوسف: حامل · ريم: النتيجة قيد الإصدار', 'Yousef: carrier · Reem: result pending']], labs: [], q: [['ما احتمال إصابة أبنائنا؟', 'What are the chances for our children?'], ['هل هناك حكم شرعي يجب أن نعرفه؟', 'Is there a religious ruling we should know?']], hist: [], cons: { tele: '2026-11-23', rec: false, inv: 'n/a' } },
    imran: { name: ['محمد عمران', 'Mohammed Imran'], age: 31, sex: ['ذكر', 'Male'], mrn: '6-19044', cond: 'scd', reason: ['نتيجة فحص ما قبل الزواج الذي أُجري لدى المنشأة: صفة الخلايا المنجلية. لغته المفضلة الأردية.', 'Premarital screening result from the provider: sickle cell trait. Prefers Urdu.'],
      result: [['صفة الخلايا المنجلية (HbAS)', 'Sickle cell trait (HbAS)']], labs: [['HbS', '38', '%', '< 0.1', 1], ['HbA2', '2.7', '%', '2.0–3.5', 0], ['MCV', '85', 'fL', '80–100', 0]],
      q: [['کیا میں بیمار ہوں؟ (هل أنا مريض؟)', 'کیا میں بیمار ہوں؟ (Am I ill?)']], know: ['يفهم العربية قليلًا؛ مترجم أردي من خدمة الترجمة لدى المنشأة.', 'Little Arabic; Urdu interpreter from the provider’s interpreter service.'], hist: [], cons: { tele: '2026-11-24', rec: false, inv: false }, files: ['HPLC-2026-11-21.pdf'] },
    layla: { name: ['ليلى', 'Layla'], age: 27, sex: ['أنثى', 'Female'], mrn: '5-88120', cond: 'scd', reason: ['حاملة وزوجها حامل لصفة الخلايا المنجلية. طلبت عبر البوابة الحديث عن الخيارات قبل الحمل القادم.', 'She and her husband both carry sickle cell trait. Asked through the portal to talk about options before the next pregnancy.'],
      result: [['زوجان حاملان: احتمال 1 من 4 في كل حمل', 'Carrier couple: 1 in 4 in each pregnancy']], labs: [], q: [['ما الخيارات المتاحة قبل الحمل؟', 'What options are there before pregnancy?']], know: ['جلسة أولى قبل شهر؛ تفضّل الهاتف.', 'First session a month ago; prefers the phone.'],
      hist: [['2026-10-26', 'جلسة الزوجين: شرح الاحتمال والخيارات بوزن متساوٍ', 'Couple session: chance and options with equal weight']], cons: { tele: '2026-10-24', rec: false, inv: true }, files: [] },
    fahd: { name: ['فهد', 'Fahd'], age: 22, sex: ['ذكر', 'Male'], mrn: '7-02215', cond: 'thal', reason: ['نتيجة فحص ما قبل الزواج لدى المنشأة: حامل. لم يحضر موعدين سابقين، ولم يُجرِ اختبار الجهاز.', 'Premarital screening result from the provider: carrier. Missed two earlier appointments and has not done the device test.'],
      result: [['صفة الثلاسيميا بيتا: حامل', 'β-thalassaemia trait: carrier']], labs: [['HbA2', '4.8', '%', '2.0–3.5', 1]], q: [], know: ['لم يفتح النتيجة في البوابة بعد.', 'Has not opened the result in the portal yet.'], hist: [['2026-11-11', 'لم يحضر', 'No-show'], ['2026-11-18', 'لم يحضر', 'No-show']], cons: { tele: '2026-11-10', rec: false, inv: false }, files: [] }
  };

  var MSGS = [
    { id: 'm1', who: ['والدة نورة', 'Noura’s mother'], appt: 'noura', urgent: true, t: '08:41', body: ['نورة عندها حرارة 39 بعد نقل الدم أمس، وتعبانة. هل نحضر الموعد؟', 'Noura has a temperature of 39 after yesterday’s transfusion and feels unwell. Should we still join the appointment?'] },
    { id: 'm2', who: ['يوسف', 'Yousef'], appt: 'yousef', t: '08:12', body: ['هل أحتاج أن أحضر خطيبتي في الجلسة؟', 'Do I need to bring my fiancée to the session?'] },
    { id: 'm3', who: ['ليلى', 'Layla'], appt: 'layla', t: 'أمس', body: ['هل يجوز شرعًا الفحص قبل الزرع؟', 'Is preimplantation testing religiously permitted?'], religious: true },
    { id: 'm4', who: ['هند', 'Hind'], appt: 'hind', t: 'أمس', body: ['هل نحتاج أن يكون عمر معنا في الجلسة؟', 'Does Omar need to be with us in the session?'] }
  ];
  var TEMPLATES = [
    ['سنناقش هذا بالتفصيل في جلستك اليوم.', 'We will go through this in detail in your session today.'],
    ['هذا سؤال شرعي، ونحيله إلى العلماء المختصين، ونرسل لك جهة التواصل.', 'This is a religious question; we refer it to qualified scholars and will send you their contact.'],
    ['لا حاجة لحضوره؛ يكفي الوالدان.', 'No need for him to attend; the parents are enough.']
  ];
  var URGENT_REPLY = ['هذه أعراض قد تكون عاجلة ولا تُعالج عبر الرسائل. توجّهوا إلى أقرب طوارئ الآن أو اتصلوا بـ 997. سنؤجل الموعد ونتصل بكم بعد التقييم.', 'These symptoms may be urgent and cannot be handled by message. Go to the nearest emergency department now or call 997. We will postpone the appointment and call you after the assessment.'];

  var REQS = [
    { id: 'r1', src: 'console', who: ['نورة (عبر طابور الفرز)', 'Noura (from the triage queue)'], why: ['مراجعة عاجلة للحديد قبل نقل الدم القادم', 'Urgent iron review before the next transfusion'], pri: 'high', sla: ['اليوم', 'Today'], pref: ['فيديو · مع طبيب الدم', 'Video · with haematologist'], done: true },
    { id: 'r2', src: 'extlab', who: ['سلمان · 26', 'Salman · 26'], why: ['نتيجة جديدة: صفة الخلايا المنجلية', 'New result: sickle cell trait'], pri: 'normal', sla: ['خلال 14 يومًا', 'Within 14 days'], pref: ['فيديو · مساءً', 'Video · evenings'] },
    { id: 'r3', src: 'invite', who: ['ابنة العم · 22', 'Paternal cousin · 22'], why: ['وصلتها رسالة التوعية بعد أن تبيّن أن والدها، عمّ المريض، يحمل الصفة، فسجّلت بنفسها عبر الرابط الخاص وفُحصت: تريد شرح نتيجتها', 'Received the awareness message after her father, the patient’s paternal uncle, was found to carry the trait; she registered herself through the private link and was tested: wants her result explained'], pri: 'normal', sla: ['خلال 14 يومًا', 'Within 14 days'], pref: ['مستشارة · صوت فقط', 'Female counsellor · audio only'] },
    { id: 'r4', src: 'clinical', who: ['خالد · 17 (مع والده)', 'Khalid · 17 (with his father)'], why: ['أسئلة عن الزواج المستقبلي بعد فحصه', 'Questions about future marriage after his test'], pri: 'low', sla: ['خلال 30 يومًا', 'Within 30 days'], pref: ['فيديو', 'Video'] }
  ];
  var FREE = ['16:00', '16:30', 'غدًا 09:00'];

  var WEEK = [ // other days, for the week grid (day index 0=Sun … 4=Thu; today = 3)
    [0, '09:00', 30, 'disclose'], [0, '10:00', 45, 'mdt'], [0, '11:30', 20, 'relative'], [0, '13:00', 30, 'couple'],
    [1, '08:30', 20, 'followup'], [1, '09:30', 30, 'newborn'], [1, '11:00', 30, 'disclose'], [1, '14:00', 20, 'guardian'],
    [2, '09:00', 30, 'disclose'], [2, '10:00', 20, 'relative'], [2, '12:30', 30, 'couple'], [2, '14:30', 20, 'followup'],
    [4, '09:00', 30, 'disclose'], [4, '10:30', 45, 'mdt'], [4, '13:00', 20, 'followup']
  ];
  var DAYS = [['الأحد', 'Sun'], ['الاثنين', 'Mon'], ['الثلاثاء', 'Tue'], ['الأربعاء', 'Wed'], ['الخميس', 'Thu']];

  /* ======================= SESSION CONTENT ======================= */
  var AGENDA = {
    disclose: ['result', 'inherit', 'options', 'questions', 'teach', 'decide', 'family', 'next'],
    couple: ['both', 'chance', 'options', 'religious', 'teach', 'decide', 'next'],
    guardian: ['why_child', 'hla', 'consent_child', 'questions', 'next'],
    mdt: ['review_fer', 'review_img', 'plan', 'assent', 'next'],
    newborn: ['calm', 'result_nb', 'parents_test', 'sibling', 'questions', 'next'],
    relative: ['result', 'privacy_r', 'inherit', 'options', 'next'],
    followup: ['since', 'options', 'questions', 'next']
  };
  var AG = {
    result: ['النتيجة بلغة واضحة', 'The result in plain words'], inherit: ['طريقة الوراثة', 'How it is inherited'], options: ['الخيارات بوزن متساوٍ', 'Options, with equal weight'],
    questions: ['أسئلة المريض نفسه', 'The person’s own questions'], teach: ['إعادة الشرح بكلماته', 'Teach-back in their own words'], decide: ['«هل لديك ما تحتاجه لتقرر؟»', '“Do you have what you need to decide?”'],
    family: ['الأقارب: موافقة مكتوبة على إبلاغ الأسرة برسالة توعية ترسلها سمات', 'Relatives: written consent to an awareness message he shares himself'], next: ['الخطوات التالية والملخص', 'Next steps and summary'],
    both: ['النتيجتان معًا', 'Both results together'], chance: ['الاحتمال في كل حمل', 'Chance in each pregnancy'], religious: ['الأسئلة الشرعية: تُحال إلى العلماء', 'Religious questions: referred to scholars'],
    why_child: ['لماذا يهمّ فحصها', 'Why her test matters'], hla: ['تنميط HLA لاحتمال التوافق', 'HLA typing for a possible match'], consent_child: ['شرح موافقة وليّ الأمر', 'Guardian consent, explained'],
    review_fer: ['الحديد الزائد: منحنى الفيريتين', 'Iron overload: ferritin trend'], review_img: ['التصوير: أُجري أم يُحال', 'Imaging: done or referred'], plan: ['خطة يعتمدها طبيب الدم', 'Plan agreed by the haematologist'], assent: ['أسئلتها هي، على انفراد إن رغبت', 'Her own questions, alone if she wants'],
    calm: ['طمأنة: الصفة ليست مرضًا', 'Reassure: a trait is not a disease'], result_nb: ['نتيجة سارة وما تعنيه', 'Sara’s result and what it means'], parents_test: ['فحص الوالدين المحجوز', 'The parents’ booked tests'], sibling: ['عمر (4): هل يحتاج فحصًا؟', 'Omar (4): does he need a test?'],
    privacy_r: ['الخصوصية: نتيجته له وحده، والربط بموافقة الطرفين', 'Privacy: his result is his alone; linking needs both to consent'], since: ['ما تغيّر منذ الجلسة السابقة', 'What changed since last session']
  };
  var SAY = {
    result: ['«يعني أنا مو مريض، بس أحمل الصفة؟»', '“So I’m not sick, I just carry it?”'], inherit: ['«وإذا خطيبتي تحمله بعد؟»', '“And if my fiancée carries it too?”'],
    options: ['«محد بيقول لي وش أسوي، صح؟»', '“Nobody is telling me what to do, right?”'], teach: ['«كل طفل له احتماله، وما تتراكم.»', '“Each child has its own chance; it doesn’t add up.”'],
    decide: ['«إيه، فاهم بما يكفي عشان نقرر سوا.»', '“Yes, I understand enough to decide with her.”'], family: ['«يعني أنا اللي أرسلها لهم؟» — «نعم. الرسالة لا تحمل اسمًا ولا نتيجة، وأنت تقرر هل ترسلها.»', '“So I’m the one who sends it?” — “Yes. The letter contains no name and no result; you decide whether to send it.”'],
    hla: ['«إذا طلعت متوافقة، ممكن تنقذ أختها؟»', '“If she matches, could she save her sister?”'], religious: ['«طيب، نسأل الشيخ عن هذا.»', '“We’ll ask the sheikh about that, then.”'],
    privacy_r: ['«يعني قريبي ما يشوف نتيجتي؟» — «لا، نتيجتك لك وحدك.»', '“So my relative won’t see my result?” — “No. Your result is yours alone.”'], calm: ['«يعني بنتنا مو مريضة؟»', '“So our daughter isn’t ill?”'],
    generic: ['«تمام، واضح.»', '“OK, that’s clear.”']
  };
  var AIDS = { disclose: ['card', 'chance', 'tree'], couple: ['chance', 'card'], guardian: ['tree'], mdt: ['fer'], newborn: ['card', 'tree'], relative: ['card', 'chance'], followup: ['chance'] };
  var AIDN = { card: ['النتيجة بلغة واضحة', 'Result in plain words'], chance: ['الاحتمال في كل حمل', 'Chance for each pregnancy'], tree: ['الأسرة بالأدوار فقط', 'Family, roles only'], fer: ['منحنى الفيريتين', 'Ferritin trend'] };
  var OUTS = {
    disclose: [['consent_inv', 1], ['family_letter', 0], ['couple_book', 0], ['portal', 0]], couple: [['scholar', 0], ['prenatal_info', 0], ['portal', 0]],
    guardian: [['consent_child', 1], ['portal', 0]], mdt: [['refer_img', 0], ['wasfaty', 0], ['next_mdt', 0], ['portal', 0]],
    newborn: [['parents_confirm', 0], ['sara_recheck', 0], ['portal', 0]], relative: [['own_path', 0], ['consent_inv', 1], ['family_letter', 0], ['portal', 0]],
    followup: [['prenatal_info', 0], ['scholar', 0], ['portal', 0]]
  };
  var OUTN = {
    consent_inv: ['موافقة مكتوبة على إبلاغ الأسرة برسالة توعية ترسلها سمات (اختيارية وقابلة للسحب)', 'Written consent to family notification through an awareness message SIMAT sends (optional, can be withdrawn)'],
    family_letter: ['إعداد رسالة التوعية والرابط الخاص في بوابة المستفيد ليختار من ترسل إليه سمات: بلا اسم ولا حالة، ولا يُرسل شيء من هنا', 'Prepare the awareness message and private link in My SIMAT (patient portal) for him to choose who SIMAT sends it to: no name, no condition, nothing sent from here'], couple_book: ['حجز جلسة مشتركة عند صدور نتيجة الخطيبة', 'Book a couple session when the fiancée’s result is out'],
    portal: ['إرسال الملخص إلى بوابة المستفيد', 'Send the summary to My SIMAT (patient portal)'], scholar: ['إحالة الأسئلة الشرعية إلى العلماء المختصين', 'Refer religious questions to qualified scholars'],
    prenatal_info: ['إحالة معلوماتية: مختص الخيارات قبل الحمل وأثناءه', 'Information referral: specialist in options before and during pregnancy'], consent_child: ['موافقة وليّ الأمر: فحص للأطفال + تنميط HLA', 'Guardian consent: paediatric test + HLA typing'],
    refer_img: ['إحالة T2* القلبي إلى مركز داخل شبكة المنشأة، أو خطاب إحالة إلى مركز خارجي', 'Cardiac T2* referral to a centre in the provider’s network, or a referral letter to an external centre'], wasfaty: ['تعديل خطة الخالب بوصفة يصدرها طبيب الدم في نظام الوصفات الإلكترونية لدى المنشأة', 'Chelation plan change, prescribed by the haematologist in the provider’s e-prescription system'],
    next_mdt: ['المراجعة الافتراضية التالية بعد 3 أشهر', 'Next virtual review in 3 months'], parents_confirm: ['تأكيد موعدي فحص الوالدين في نظام المواعيد لدى المنشأة', 'Confirm both parents’ test appointments in the provider’s appointment system'],
    sara_recheck: ['تذكير بإبلاغ طبيب الأطفال بنتيجة سارة وحفظها في سجلها', 'Reminder to tell Sara’s paediatrician and keep the result in her record'], own_path: ['بدء مساره الخاص في ملفه هو، ومنه رسالة توعية لأقاربه إن وافق', 'Start his own pathway in his own record, including an awareness message for his relatives if he consents'],
    psych: ['إحالة للدعم النفسي', 'Psychological-support referral'], inperson: ['تحويل إلى زيارة حضورية', 'Move to an in-person visit']
  };
  var DIRECTIVE = [/ننصح(ك|كم)?\s+(ب|بعدم)/, /يجب\s+(أن|ألا|عليك)/, /لا\s+(تتزوج|تتزوجي|تتزوجا|تنجب)/, /عليك\s+(أن|ألا)/, /من\s+الأفضل\s+(أن|ألا)/, /(أنصح|نوصي|أوصي)/,
    /\b(you|we)\s+(should|must|recommend|advise)\b/i, /\bdo(n'?t| not) marry\b/i, /\bbest (not )?to\b/i, /\bI recommend\b/i];
  function hits(txt) { return DIRECTIVE.filter(function (r) { return r.test(txt); }).map(function (r) { return (txt.match(r) || [''])[0]; }); }
  function draft(a) {
    var D = {
      disclose: ['ناقشنا اليوم نتيجتك: أنت تحمل الصفة، وأنت سليم. شرحنا طريقة الوراثة، وأن الاحتمال لأبنائك يعتمد على نتيجة الطرف الآخر. عرضنا كل الخيارات بوزن متساوٍ، والقرار لك. إن وافقت كتابيًا على إبلاغ أسرتك، تختار في البوابة من تريد إبلاغه وتُدخل رقمه، فترسل له سمات رسالة التوعية؛ الرسالة لا تذكر اسمك ولا الحالة، وأنت تقرر هل تُرسل.', 'Today we discussed your result: you carry the trait and you are healthy. We explained how it is inherited and that the chance for your children depends on your partner’s result. Every option was shown with equal weight; the decision is yours. If you consent in writing to family notification, you choose in your portal whom to notify and enter their numbers, and SIMAT sends them the awareness message; it names neither you nor the condition, and you decide whether it is sent.'],
      couple: ['ناقشنا نتيجتيكما معًا. في كل حمل احتمال 1 من 4 أن يكون الطفل مصابًا. عرضنا كل الخيارات بوزن متساوٍ، والقرار لكما وحدكما. أحلنا أسئلتكما الشرعية إلى العلماء المختصين.', 'We discussed both your results together. In each pregnancy there is a 1 in 4 chance the child is affected. Every option was shown with equal weight; the decision is yours alone. Your religious questions were referred to qualified scholars.'],
      guardian: ['شرحنا سبب أهمية فحص ابنتك، وأنه يتضمن تنميط HLA لمعرفة إن كانت متوافقة كمتبرعة لأختها. الفحص سحب دم بسيط. سُجّلت موافقتك كوليّة للأمر.', 'We explained why testing your daughter matters, and that it includes HLA typing to see whether she could be a donor match for her sister. The test is a simple blood draw. Your consent as her guardian is recorded.'],
      mdt: ['راجع طبيب الدم معكم منحنى الفيريتين وحالة التصوير. يحدد طبيب الدم أي تعديل على خطة الخالب. المراجعة الافتراضية التالية بعد 3 أشهر.', 'The haematologist reviewed the ferritin trend and imaging status with you. Any change to the chelation plan is decided by the haematologist. The next virtual review is in 3 months.'],
      newborn: ['سارة سليمة وتحمل الصفة فقط، ولا تحتاج بسببها إلى علاج أو متابعة خاصة؛ أخبروا طبيب الأطفال واحتفظوا بالنتيجة في سجلها. فحصكما محجوز لمعرفة من يحمل الصفة منكما. ناقشنا متى يحتاج عمر إلى فحص.', 'Sara is healthy and only carries the trait; it needs no treatment or special follow-up. Tell her paediatrician and keep the result in her record. Your tests are booked to find out which of you carries it. We discussed when Omar needs a test.'],
      relative: ['يُظهر فحصك أنك تحمل الصفة، وأنت سليم. هذه النتيجة لك وحدك. شرحنا طريقة الوراثة والخيارات المتاحة لك، ويبدأ الآن مسارك الخاص.', 'Your test shows you carry the trait and you are healthy. This result is yours alone. We explained how it is inherited and the options open to you; your own pathway starts now.'],
      followup: ['راجعنا ما تغيّر منذ جلستكما الأولى، وأعدنا عرض الخيارات قبل الحمل بوزن متساوٍ. أحلنا سؤالك الشرعي إلى العلماء، وأرسلنا إحالة معلوماتية إلى مختص.', 'We reviewed what changed since your first session and went through the options before pregnancy again, with equal weight. Your religious question was referred to scholars, and an information referral was sent to a specialist.']
    };
    return P(D[a.type] || D.followup);
  }

  /* ======================= STATE ======================= */
  var st = {
    avail: 'on', late: false, phase: {}, agenda: {}, aid: {}, net: 'good', mic: true, cam: true, cc: true, paused: false, dist: false,
    added: {}, priv: {}, summary: {}, und: {}, dec: {}, out: {}, signed: {}, pending: {}, fixed: {}, audit: {}, started: {},
    tab: 'summary', ftype: 'all', fmode: 'all', thread: 'm1', replied: {}, booking: null, reqDone: {}, extra: [], remind: {}, notesSigned: {}, admitted: {}
  };
  try { var pr = JSON.parse(localStorage.getItem('simat-tele-req') || 'null'); if (pr && pr.at) REQS.unshift({ id: 'rp', src: 'portal', live: true, who: [pr.ar || 'مستفيد من البوابة', pr.en || 'Portal user'], why: ['طلب موعدًا مرئيًا الآن من بوابة المستفيد', 'Requested a video slot just now from the portal'], pri: 'normal', sla: ['خلال 48 ساعة', 'Within 48 hours'], pref: ['فيديو', 'Video'] }); } catch (e) {}

  st.signed['saeed:session'] = true; st.out.saeed = { portal: true, scholar: false };
  st.audit.saeed = [['08:30:04', 'إعادة التحقق من الهوية عند الانضمام (نفاذ)', 'Identity re-checked on joining (Nafath)'], ['08:30:09', 'بدء الجلسة · الموافقة في الملف', 'Session started · consent on file'], ['08:49:40', 'انتهت الجلسة', 'Session ended']];
  function appt(id) { return APPTS.concat(st.extra).filter(function (a) { return a.id === id; })[0]; }
  function allAppts() { return APPTS.concat(st.extra).slice().sort(function (a, b) { return mins(a.t) - mins(b.t); }); }
  function stOf(a) {
    if (st.signed[a.id + ':session']) return 'signed';
    if (st.phase[a.id] === 'live') return 'live';
    if (st.phase[a.id] === 'wrap') return 'wrap';
    if (a.st === 'action' && fixedAll(a)) return 'ready';
    if (a.st === 'risk' && st.remind[a.id]) return 'ready';
    return a.st;
  }
  var STN = { signed: ['مُعتمدة', 'Signed', 'ok'], waiting: ['في غرفة الانتظار', 'In waiting room', 'teal'], ready: ['جاهزة', 'Ready', 'ok'], action: ['تحتاج إجراء', 'Needs action', 'warn'],
    wait: ['بانتظار شرط', 'Waiting on a condition', 'neu'], risk: ['خطر عدم الحضور', 'No-show risk', 'crit'], live: ['جارية', 'In session', 'teal'], wrap: ['إغلاق الجلسة', 'Wrap-up', 'teal'] };
  function chip(s) { var x = STN[s]; return '<span class="chip ' + x[2] + '">' + L(x[0], x[1]) + '</span>'; }
  function log(id, ar, en) { (st.audit[id] = st.audit[id] || []).push([new Date().toTimeString().slice(0, 8), ar, en]); }

  /* ======================= READINESS ======================= */
  function checks(a) {
    var c = CASES[a.id] || {}, cons = c.cons || {}, L2 = [];
    function add(id, hard, ok, ar, en, fix) { L2.push({ id: id, hard: hard, ok: ok, ar: ar, en: en, fix: fix }); }
    add('id', 1, true, 'الهوية موثّقة عبر نفاذ عند الحجز، ويُعاد التحقق عند الانضمام.', 'Identity verified through Nafath at booking; re-checked on joining.');
    var tele = cons.tele || st.fixed[a.id + ':consent'];
    add('consent', 1, !!tele, tele ? 'نموذج موافقة الرعاية عن بُعد موقّع' + (cons.tele ? ' (' + cons.tele + ')' : '') + '، وللمريض الإيقاف في أي وقت.' : 'موافقة الرعاية عن بُعد لم تُوقَّع بعد.',
      tele ? 'Telehealth consent signed' + (cons.tele ? ' (' + cons.tele + ')' : '') + '; the patient may stop at any time.' : 'Telehealth consent not signed yet.', tele ? null : 'consent');
    if (cons.guard) add('guard', 1, true, 'الولاية موثّقة عند التسجيل من الوثائق الرسمية.', 'Guardianship verified at registration from official documents.');
    if (cons.assent) add('assent', 1, true, 'قبلت المريضة (15 سنة) الانضمام، وجزءًا من الحديث على انفراد.', 'The patient (15) agreed to join, and to part of the call alone.');
    var wait = a.st === 'wait';
    add('rec', 1, !wait, wait ? 'ناقص: نتيجة ريم ضمن طلب ما قبل الزواج نفسه.' : 'كل النتائج اللازمة في الملف وقد رُوجعت.', wait ? 'Missing: Reem’s result from the same premarital request.' : 'All results needed are on file and pre-read.');
    var devBad = (a.id === 'mona' || a.id === 'fahd') && !st.fixed[a.id + ':device'];
    add('device', 0, !devBad, devBad ? 'لم يُجرَ اختبار الجهاز والاتصال.' : 'اختبار الجهاز ناجح: الكاميرا والميكروفون والسرعة.', devBad ? 'Device and connection test not done.' : 'Device test passed: camera, microphone, bandwidth.', devBad ? 'device' : null);
    add('priv', 0, true, 'يُعلن الحاضرون عند تسجيل الوصول ويُؤكَّدون أمام الكاميرا.', 'Who is present is declared at check-in and confirmed on camera.');
    if (a.flags && a.flags.indexOf('interp') > -1) add('interp', 0, true, 'مترجم أردي محجوز من خدمة الترجمة لدى المنشأة.', 'Urdu interpreter booked from the provider’s interpreter service.');
    if (a.flags && a.flags.indexOf('female') > -1) add('pref', 0, true, 'طلبت مستشارة: عُيّنت مستشارة.', 'Asked for a female counsellor: assigned.');
    if (a.type === 'mdt') add('local', 0, true, 'طبيب وممرضة المستشفى المحلي مع المريضة: علامات حيوية وفحص أمام الكاميرا.', 'Local physician and nurse with the patient: vitals and examination on camera.');
    add('fb', 0, true, 'رقم جوال موثّق للتحويل الهاتفي إن انقطع الفيديو.', 'Verified mobile for phone fallback if video drops.');
    return L2;
  }
  function fixedAll(a) { return checks(a).every(function (k) { return k.ok; }); }
  function hardOk(a) { return checks(a).every(function (k) { return !k.hard || k.ok; }); }

  /* ======================= NAV ======================= */
  function counts() {
    return { req: REQS.filter(function (r) { return !r.done && !st.reqDone[r.id]; }).length, msg: MSGS.filter(function (m) { return !st.replied[m.id]; }).length, notes: notesList().filter(function (n) { return !st.notesSigned[n.id]; }).length };
  }
  var ROUTES = [['g', 'العيادة', 'Clinic'], ['today', 'اليوم', 'Today', 'home'], ['schedule', 'الجدول', 'Schedule', 'calendar'], ['requests', 'طلبات الحجز', 'Booking requests', 'bell', 'req'],
    ['inbox', 'الرسائل الآمنة', 'Secure messages', 'message', 'msg'], ['notes', 'التوثيق والتوقيع', 'Notes to sign', 'edit', 'notes'], ['g', 'الجودة', 'Quality'], ['metrics', 'أدائي', 'My metrics', 'activity'], ['safe', 'الضمانات', 'Safeguards', 'shield']];
  function route() { var h = (location.hash || '').replace('#', ''); return h || 'today'; }
  function renderNav() {
    var cur = route().split('-')[0], c = counts();
    if (cur === 'case' || cur === 'room') cur = 'today';
    document.getElementById('cx-nav').innerHTML = ROUTES.map(function (r) {
      if (r[0] === 'g') return '<div class="grp">' + L(r[1], r[2]) + '</div>';
      var b = r[4] && c[r[4]] ? '<span class="tx-badge">' + c[r[4]] + '</span>' : '';
      return '<a href="#' + r[0] + '"' + (r[0] === cur ? ' aria-current="page"' : '') + '>' + ic(r[3]) + L(r[1], r[2]) + b + '</a>';
    }).join('');
    document.getElementById('tx-avail').innerHTML = '<div class="tx-seg" role="group" aria-label="' + T('حالتي', 'My status') + '">' + [['on', 'متاحة', 'Available'], ['busy', 'مشغولة', 'Busy'], ['off', 'خارج الدوام', 'Off duty']].map(function (o) {
      return '<button type="button" data-avail="' + o[0] + '" aria-pressed="' + (st.avail === o[0]) + '">' + L(o[1], o[2]) + '</button>'; }).join('') + '</div>';
  }
  function head(ar, en, subAr, subEn, extra) { return '<div class="cx-head"><div><h1>' + L(ar, en) + '</h1>' + (subAr ? '<p>' + L(subAr, subEn) + '</p>' : '') + '</div>' + (extra || '') + '</div>'; }
  function panel(ar, en, body, o) { o = o || {}; return '<section class="panel ' + (o.cls || '') + '"' + (o.id ? ' id="' + o.id + '"' : '') + '><div class="panel-h"><div><h2>' + L(ar, en) + '</h2>' + (o.subAr ? '<div class="sub">' + L(o.subAr, o.subEn) + '</div>' : '') + '</div><div class="row" style="gap:8px">' + (o.right || '') + (o.noIllus ? '' : ILLUS) + '</div></div>' + body + '</section>'; }
  function typeTag(a) { var t = TYPES[a.type]; return '<span class="tx-type ' + t[2] + '">' + L(t[0], t[1]) + '</span>'; }
  function modeTag(a) { var m = MODES[a.mode]; return '<span class="tx-mode">' + ic(m[2]) + L(m[0], m[1]) + '</span>'; }

  /* ======================= VIEWS ======================= */
  var V = {};
  V.today = function () {
    var list = allAppts(), next = list.filter(function (a) { return ['waiting', 'ready', 'action', 'risk'].indexOf(stOf(a)) > -1; })[0];
    var n = function (s) { return list.filter(function (a) { return stOf(a) === s; }).length; };
    var kp = [['جلسات اليوم', 'Sessions today', list.length], ['مُعتمدة', 'Signed', n('signed')], ['في غرفة الانتظار', 'In waiting room', n('waiting')], ['تحتاج إجراء', 'Need action', n('action') + n('risk')],
      ['متوسط الانتظار', 'Average wait', '<bdi dir="ltr">4</bdi> ' + T('د', 'min')], ['رسائل بلا رد', 'Unanswered messages', counts().msg]];
    var kpis = '<div class="kpis">' + kp.map(function (k) { return '<div class="kpi"><div class="k">' + L(k[0], k[1]) + '</div><div class="v">' + k[2] + '</div></div>'; }).join('') + '</div>';
    var nx = next ? (function () {
      var c = CASES[next.id], diff = mins(next.t) - NOW;
      return '<div class="tx-next"><div class="tx-next-t"><span class="num">' + next.t + '</span><small>' + (diff > 0 ? L('تبدأ خلال ' + diff + ' دقيقة', 'Starts in ' + diff + ' min') : L('حان موعدها', 'Due now')) + '</small></div>' +
        '<div><b class="tx-big">' + LP(next.who) + '</b><div class="row" style="gap:8px;margin-top:6px">' + typeTag(next) + modeTag(next) + chip(stOf(next)) + '</div><p class="tx-p">' + LP(c.reason) + '</p></div>' +
        '<div class="row" style="gap:8px"><a class="cbtn" href="#case-' + next.id + '">' + ic('report') + L('ملف الحالة', 'Case file') + '</a>' +
        '<button type="button" class="cbtn primary" data-start="' + next.id + '"' + (hardOk(next) ? '' : ' disabled') + '>' + ic('connect') + L(stOf(next) === 'waiting' ? 'إدخاله إلى الجلسة' : 'بدء الجلسة', stOf(next) === 'waiting' ? 'Admit to session' : 'Start session') + '</button></div></div>';
    })() : '<p class="tx-p">' + L('لا جلسات متبقية اليوم.', 'No sessions left today.') + '</p>';
    var wr = list.filter(function (a) { return stOf(a) === 'waiting'; }).map(function (a) {
      return '<li><span class="tx-dot"></span><div><b>' + LP(a.who) + '</b><div class="s">' + L('وصل 08:47 · ينتظر 5 دقائق · الجهاز ✓ 24 ميغابت/ث · بمفرده ✓', 'Checked in 08:47 · waiting 5 min · device ✓ 24 Mbps · alone ✓') + (st.late ? ' · ' + L('أُبلغ بالتأخير', 'told of the delay') : '') + '</div></div><button type="button" class="cbtn sm primary" data-start="' + a.id + '">' + L('إدخال', 'Admit') + '</button></li>';
    }).join('') || '<li><div class="s">' + L('لا أحد في الانتظار الآن.', 'Nobody waiting right now.') + '</div></li>';
    var waiting = '<ul class="tx-wait">' + wr + '</ul><div class="row" style="gap:8px"><button type="button" class="cbtn sm" id="late-btn"' + (st.late ? ' disabled' : '') + '>' + ic('clock') + L(st.late ? 'أُرسل إشعار التأخير' : 'إشعار المرضى التاليين بتأخير 10 دقائق', st.late ? 'Delay notice sent' : 'Tell the next patients I am running 10 min late') + '</button></div>';
    var tl = '<ol class="tx-tl">' + list.map(function (a) {
      var s = stOf(a), past = mins(a.t) + a.dur < NOW;
      return '<li data-now="' + (mins(a.t) <= NOW && NOW < mins(a.t) + a.dur) + '"><a href="#case-' + a.id + '" class="tx-row' + (past && s === 'signed' ? ' past' : '') + '"><span class="num tx-time">' + a.t + '<small>' + a.dur + T('د', 'm') + '</small></span>' +
        '<span class="tx-who"><b>' + LP(a.who) + '</b><span class="row" style="gap:6px">' + typeTag(a) + modeTag(a) + (a.flags || []).map(function (f) { return '<span class="tx-flag">' + LP(FLAG[f]) + '</span>'; }).join('') + '</span></span>' + chip(s) + '</a></li>' +
        (mins(a.t) <= NOW && list[list.indexOf(a) + 1] && mins(list[list.indexOf(a) + 1].t) > NOW ? '<li class="tx-nowline"><span>' + L('الآن ', 'Now ') + num(hm(NOW)) + '</span></li>' : '');
    }).join('') + '</ol>';
    var al = [
      ['crit', 'alert', 'رسالة قد تكون عاجلة: حرارة 39 بعد نقل الدم (نورة)', 'Possibly urgent message: temperature 39 after transfusion (Noura)', 'لا تُعالج عبر الرسائل: وجّه للطوارئ.', 'Not handled by message: direct to emergency.', '#inbox', !st.replied.m1],
      ['warn', 'edit', 'توقيع ناقص: موافقة الرعاية عن بُعد (منى، 09:45)', 'Missing signature: telehealth consent (Mona, 09:45)', 'أرسل طلب التوقيع عبر نفاذ.', 'Send the Nafath signature request.', '#case-mona', !st.fixed['mona:consent']],
      ['crit', 'clock', 'خطر عدم الحضور: فهد (15:15)', 'No-show risk: Fahd (15:15)', 'فاته موعدان، ولم يُجرِ اختبار الجهاز.', 'Missed two appointments; no device test.', '#case-fahd', !st.remind.fahd],
      ['info', 'calendar', 'جلسة الخطيبين (13:00) بانتظار نتيجة ريم', 'Couple session (13:00) waiting on Reem’s result', 'تُنقل تلقائيًا إن لم تصدر النتيجة قبل 12:00.', 'Moved automatically if the result is not out by 12:00.', '#case-couple', true],
      ['info', 'edit', 'ملاحظة جلسة أمس غير معتمدة', 'Yesterday’s session note not signed', 'سعيد ومنى · 08:30', 'Saeed and Mona · 08:30', '#notes', !st.notesSigned.n1]
    ].filter(function (x) { return x[7]; });
    var alerts = '<ul class="alerts">' + al.map(function (x) { return '<li class="' + x[0] + '">' + ic(x[1]) + '<div><a class="t" href="' + x[6] + '">' + L(x[2], x[3]) + '</a><div class="s">' + L(x[4], x[5]) + '</div></div><span></span></li>'; }).join('') + '</ul>';
    return head('اليوم', 'Today', 'الأربعاء · الساعة الآن ' + hm(NOW) + ' · كل الجلسات في عيادة الاستشارة عن بُعد لدى مستشفى المثال التخصصي (اسم توضيحي) على منصة سمات (محاكاة)', 'Wednesday · now ' + hm(NOW) + ' · all sessions run in the tele-clinic of Mithal Specialist Hospital (illustrative name) on SIMAT (simulated)') + kpis +
      '<div class="cx-grid">' + panel('الجلسة التالية', 'Next up', nx, { cls: 'span-7', id: 'tx-next' }) + panel('غرفة الانتظار الافتراضية', 'Virtual waiting room', waiting, { cls: 'span-5', id: 'tx-wait' }) +
      panel('جدول اليوم', 'Today’s schedule', tl, { cls: 'span-8', id: 'tx-day', subAr: 'انقر أي موعد لفتح ملف الحالة', subEn: 'Select any appointment to open its case file' }) + panel('تنبيهات ومهام', 'Alerts and tasks', alerts, { cls: 'span-4', noIllus: true }) + '</div>';
  };

  V.schedule = function () {
    var start = 8 * 60, end = 16 * 60 + 30, slot = 30, rows = (end - start) / slot;
    var items = [];
    WEEK.forEach(function (w, i) { items.push({ d: w[0], t: w[1], dur: w[2], type: w[3], id: null, mode: i % 4 === 3 ? 'audio' : 'video', who: ['موعد', 'Appointment'] }); });
    allAppts().forEach(function (a) { items.push({ d: 3, t: a.t, dur: a.dur, type: a.type, id: a.id, mode: a.mode, who: a.who, s: stOf(a) }); });
    items = items.filter(function (x) { return (st.ftype === 'all' || x.type === st.ftype) && (st.fmode === 'all' || x.mode === st.fmode); });
    var grid = '<div class="tx-week" style="--rows:' + rows + '"><div class="tx-wh"></div>' + DAYS.map(function (d, i) { return '<div class="tx-wh' + (i === 3 ? ' today' : '') + '">' + LP(d) + (i === 3 ? ' · ' + T('اليوم', 'today') : '') + '</div>'; }).join('');
    for (var r = 0; r < rows; r++) { grid += '<div class="tx-wt" style="grid-row:' + (r + 2) + '">' + (r % 2 === 0 ? num(hm(start + r * slot)) : '') + '</div>'; for (var d = 0; d < 5; d++) grid += '<div class="tx-wc" style="grid-row:' + (r + 2) + ';grid-column:' + (d + 2) + '"></div>'; }
    grid += '<div class="tx-blk brk" style="grid-row:' + (2 + (12 * 60 - start) / slot) + ' / span 1;grid-column:2 / span 5">' + L('استراحة', 'Break') + '</div>';
    items.forEach(function (x) {
      var r0 = 2 + Math.floor((mins(x.t) - start) / slot), span = Math.max(1, Math.round(x.dur / slot)), t = TYPES[x.type];
      var inner = '<b>' + x.t + '</b> ' + (x.id ? LP(x.who) : LP(t));
      grid += x.id ? '<a class="tx-blk ' + t[2] + (x.s === 'signed' ? ' done' : '') + '" href="#case-' + x.id + '" style="grid-row:' + r0 + ' / span ' + span + ';grid-column:' + (x.d + 2) + '">' + inner + '</a>'
        : '<div class="tx-blk ' + t[2] + ' other" style="grid-row:' + r0 + ' / span ' + span + ';grid-column:' + (x.d + 2) + '">' + inner + '</div>';
    });
    grid += '</div>';
    var ft = '<div class="row" style="gap:10px;flex-wrap:wrap"><label class="tx-lbl">' + L('النوع', 'Type') + ' <select class="cx-select" id="f-type"><option value="all">' + T('الكل', 'All') + '</option>' + Object.keys(TYPES).map(function (k) { return '<option value="' + k + '"' + (st.ftype === k ? ' selected' : '') + '>' + P(TYPES[k]) + '</option>'; }).join('') + '</select></label>' +
      '<label class="tx-lbl">' + L('الوسيلة', 'Mode') + ' <select class="cx-select" id="f-mode"><option value="all">' + T('الكل', 'All') + '</option>' + Object.keys(MODES).map(function (k) { return '<option value="' + k + '"' + (st.fmode === k ? ' selected' : '') + '>' + P(MODES[k]) + '</option>'; }).join('') + '</select></label></div>';
    var legend = '<div class="tx-legend">' + Object.keys(TYPES).map(function (k) { return '<span><i class="' + TYPES[k][2] + '"></i>' + LP(TYPES[k]) + '</span>'; }).join('') + '</div>';
    var used = WEEK.length + allAppts().length;
    return head('الجدول', 'Schedule', 'الأسبوع الحالي · السعة: ' + used + ' من 45 موعدًا · المواعيد الحرّة تظهر في طلبات الحجز', 'This week · capacity: ' + used + ' of 45 slots · free slots are offered in Booking requests', ft) +
      panel('الأسبوع', 'Week', '<div class="tx-week-wrap">' + grid + '</div>' + legend, { cls: 'span-12' });
  };

  V.requests = function () {
    var rows = REQS.map(function (r) {
      var done = r.done || st.reqDone[r.id], pri = { high: ['عالية', 'High', 'crit'], normal: ['عادية', 'Normal', 'neu'], low: ['منخفضة', 'Low', 'neu'] }[r.pri];
      var act = done ? '<span class="chip ok">' + L('مجدول', 'Scheduled') + (st.reqDone[r.id] ? ' · ' + st.reqDone[r.id] : '') + '</span>'
        : (st.booking === r.id ? '<div class="row" style="gap:6px">' + FREE.map(function (f) { return '<button type="button" class="cbtn sm" data-book="' + r.id + '" data-slot="' + f + '">' + (f.indexOf('غدًا') === 0 ? T(f, 'Tomorrow 09:00') : f) + '</button>'; }).join('') + '</div>'
          : '<button type="button" class="cbtn sm primary" data-pick="' + r.id + '">' + ic('calendar') + L('جدولة', 'Schedule') + '</button>');
      return '<tr' + (r.live ? ' class="tx-live"' : '') + '><td>' + LP(SRC[r.src]) + (r.live ? ' <span class="chip teal">' + L('جديد الآن', 'New now') + '</span>' : '') + '</td><td><b>' + LP(r.who) + '</b><div class="s">' + LP(r.why) + '</div></td><td><span class="chip ' + pri[2] + '">' + L(pri[0], pri[1]) + '</span></td><td>' + LP(r.sla) + '</td><td>' + LP(r.pref) + '</td><td>' + act + '</td></tr>';
    }).join('');
    return head('طلبات الحجز', 'Booking requests', 'كل الطلبات في طابور واحد: من بوابة المستفيد، وعيادات المنشأة، ومختبرها والمختبرات المتعاقدة معها، ورابط الأسرة (قريب سجّل بنفسه)، ومساحة العمل السريرية. تُحترم تفضيلات المريض عند الجدولة.', 'Every request in one queue: My SIMAT (patient portal), the provider’s own clinics, its laboratory and contracted laboratories, the family link (a relative who registered himself) and the clinical workspace. The patient’s preferences are kept when scheduling.') +
      panel('الطابور', 'Queue', '<div class="tbl-wrap"><table class="ct"><thead><tr><th>' + L('المصدر', 'Source') + '</th><th>' + L('الشخص والسبب', 'Person and reason') + '</th><th>' + L('الأولوية', 'Priority') + '</th><th>' + L('المهلة', 'Response target') + '</th><th>' + L('التفضيل', 'Preference') + '</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p class="tx-note">' + L('جرّب: من بوابة المستفيد اطلب موعدًا مرئيًا، ثم افتح هذه الصفحة؛ يظهر الطلب أعلى الطابور.', 'Try it: request a video slot in My SIMAT (patient portal), then open this page; the request appears at the top of the queue.') + '</p>', { cls: 'span-12' });
  };

  V.inbox = function () {
    var cur = MSGS.filter(function (m) { return m.id === st.thread; })[0] || MSGS[0];
    var list = '<ul class="tx-threads">' + MSGS.map(function (m) {
      return '<li><button type="button" data-thread="' + m.id + '" aria-current="' + (m.id === cur.id) + '"><b>' + LP(m.who) + '</b>' + (m.urgent ? ' <span class="chip crit">' + L('قد تكون عاجلة', 'Possibly urgent') + '</span>' : '') + (st.replied[m.id] ? ' <span class="chip ok">' + L('رُدّ', 'Replied') + '</span>' : '') + '<span class="s">' + esc(P(m.body)).slice(0, 70) + '…</span><span class="tm">' + (m.t === 'أمس' ? T('أمس', 'Yesterday') : m.t) + '</span></button></li>';
    }).join('') + '</ul>';
    var a = appt(cur.appt);
    var thread = '<div class="tx-thread"><div class="tx-bub in">' + LP(cur.body) + '<small>' + (cur.t === 'أمس' ? T('أمس', 'Yesterday') : cur.t) + '</small></div>' + (st.replied[cur.id] ? '<div class="tx-bub out">' + esc(st.replied[cur.id]) + '<small>' + L('أُرسل', 'Sent') + '</small></div>' : '') + '</div>' +
      (cur.urgent ? '<div class="note-box crit">' + ic('alert') + '<div><b>' + L('فرز آلي: كلمات تدل على حالة قد تكون عاجلة', 'Automatic triage: words that suggest a possibly urgent condition') + '</b><p>' + L('لا تُعالج الأعراض العاجلة عبر الرسائل. الرد المقترح يوجّه إلى الطوارئ، ويؤجَّل الموعد تلقائيًا.', 'Urgent symptoms are not handled by message. The suggested reply directs to emergency care, and the appointment is postponed automatically.') + '</p></div></div>' : '') +
      (cur.religious ? '<div class="note-box">' + ic('mosque') + '<div>' + L('سؤال شرعي: لا يجيب عنه النظام ولا المستشار، ويُحال إلى العلماء المختصين.', 'Religious question: neither the system nor the counsellor answers it; it is referred to qualified scholars.') + '</div></div>' : '') +
      (st.replied[cur.id] ? '' : '<div class="tx-reply"><div class="row" style="gap:6px;flex-wrap:wrap">' + (cur.urgent ? [URGENT_REPLY] : TEMPLATES).map(function (tp, i) { return '<button type="button" class="cbtn sm" data-tpl="' + (cur.urgent ? 'u' : i) + '">' + esc(P(tp)).slice(0, 48) + '…</button>'; }).join('') + '</div>' +
        '<label class="sr-only" for="tx-replytext">' + L('الرد', 'Reply') + '</label><textarea id="tx-replytext" class="cinput" rows="3"></textarea><div class="row" style="gap:8px"><button type="button" class="cbtn primary" id="tx-send">' + ic('send') + L('إرسال عبر البوابة', 'Send through the portal') + '</button>' + (a ? '<a class="cbtn" href="#case-' + a.id + '">' + L('ملف الحالة', 'Case file') + '</a>' : '') + '</div></div>');
    return head('الرسائل الآمنة', 'Secure messages', 'أسئلة المرضى بين الجلسات، داخل البوابة لا عبر تطبيقات خارجية. مهلة الرد: يوم عمل واحد.', 'Patients’ questions between sessions, inside the portal, not on outside apps. Response target: one working day.') +
      '<div class="cx-grid">' + panel('الوارد', 'Inbox', list, { cls: 'span-4', noIllus: true }) + panel(P(cur.who), P(cur.who), thread, { cls: 'span-8' }) + '</div>';
  };

  function notesList() {
    var n = [{ id: 'n1', ar: 'ملاحظة جلسة: سعيد ومنى (08:30)', en: 'Session note: Saeed and Mona (08:30)', d: ['جاهزة للاعتماد · فحص الحياد ✓', 'Ready to sign · neutrality check ✓'] },
      { id: 'n2', ar: 'رسالة ملخص: ليلى (جلسة 26 أكتوبر)', en: 'Summary letter: Layla (26 Oct session)', d: ['المسودة من قالب معتمد', 'Draft from an approved template'] }];
    allAppts().forEach(function (a) { if (st.phase[a.id] === 'wrap') n.unshift({ id: 'w-' + a.id, ar: 'جلسة بانتظار الإغلاق: ' + P(a.who), en: 'Session awaiting wrap-up: ' + P(a.who), link: '#room-' + a.id, d: ['افتحها لإكمال الملخص والتوقيع', 'Open it to finish the summary and sign'] }); });
    return n;
  }
  V.notes = function () {
    var rows = notesList().map(function (n) {
      var done = st.notesSigned[n.id];
      return '<li class="info">' + ic('edit') + '<div><div class="t">' + L(n.ar, n.en) + '</div><div class="s">' + LP(n.d) + '</div></div>' + (n.link ? '<a class="cbtn sm" href="' + n.link + '">' + L('فتح', 'Open') + '</a>' : done ? '<span class="chip ok">' + L('اعتُمدت', 'Signed') + '</span>' : '<button type="button" class="cbtn sm primary" data-note="' + n.id + '">' + L('اعتماد', 'Sign') + '</button>') + '</li>';
    }).join('');
    return head('التوثيق والتوقيع', 'Notes to sign', 'كل ملاحظة تُكتب من قالب معتمد، وتمر بفحص الحياد، ولا تُرسل للمريض قبل اعتمادك.', 'Every note starts from an approved template, passes the neutrality check, and reaches the patient only after you sign.') + panel('بانتظارك', 'Waiting for you', '<ul class="alerts">' + rows + '</ul>', { cls: 'span-12', noIllus: true });
  };

  V.metrics = function () {
    var k = [['جلسات هذا الشهر', 'Sessions this month', '112', '+9%'], ['من النتيجة إلى الجلسة (الوسيط)', 'Result to session (median)', '3 ' + T('أيام', 'days'), '−2'], ['عدم الحضور', 'No-shows', '6%', '−3'], ['تحويل إلى الهاتف أثناء الجلسة', 'Fell back to phone mid-session', '4%', ''],
      ['شرح صحيح عند إعادة الشرح', 'Correct teach-back', '91%', '+4'], ['جاهز للقرار عند الإغلاق', 'Ready to decide at close', '88%', '+2'], ['جلسات بمترجم', 'Sessions with an interpreter', '7%', ''], ['رضا المرضى', 'Patient satisfaction', '4.7 / 5', ''], ['وقت التوثيق لكل جلسة', 'Documentation time per session', '6 ' + T('د', 'min'), '−5']];
    var kp = '<div class="kpis">' + k.map(function (x) { return '<div class="kpi"><div class="k">' + L(x[0], x[1]) + '</div><div class="v"><bdi dir="ltr">' + x[2] + '</bdi></div>' + (x[3] ? '<div class="d"><span class="up">' + num(x[3]) + '</span>' + L('عن الشهر السابق', 'vs last month') + '</div>' : '') + '</div>'; }).join('') + '</div>';
    var bars = [['إبلاغ نتيجة', 'Result', 46], ['جلسة مشتركة', 'Couple', 18], ['وليّ أمر', 'Guardian', 9], ['مراجعة رعاية', 'Care review', 14], ['مولود', 'Newborn', 11], ['قريب سجّل بنفسه', 'Self-registered relative', 14]];
    var mx = 46, bw = bars.map(function (b) { return '<div class="tx-bar"><span>' + L(b[0], b[1]) + '</span><i style="--w:' + Math.round(b[2] / mx * 100) + '%"></i><b class="num">' + b[2] + '</b></div>'; }).join('');
    return head('أدائي', 'My metrics', 'لتحسين ممارستك، لا لتقييم قرارات المرضى: لا يُقاس أي قرار زواج أو حمل.', 'For improving your own practice, not for judging patients’ decisions: no marriage or pregnancy decision is measured.') + kp +
      '<div class="cx-grid">' + panel('الجلسات حسب النوع (هذا الشهر)', 'Sessions by type (this month)', '<div class="tx-bars">' + bw + '</div>', { cls: 'span-12' }) + '</div>';
  };

  V.safe = function () {
    var s = [['موافقة موقّعة على الرعاية عن بُعد قبل الاتصال، وحق الإيقاف في أي وقت.', 'Signed telehealth consent before the call, and the right to stop at any time.'],
      ['الهوية عبر نفاذ (أو رقم الملف ورمز لمرة واحدة) عند الحجز وعند الانضمام، والولاية موثّقة عند التسجيل من الوثائق الرسمية.', 'Identity through Nafath (or file number and one-time code) at booking and on joining; guardianship verified at registration from official documents.'],
      ['يُعلن الحاضرون ويُؤكَّدون أمام الكاميرا، والإيقاف للخصوصية بنقرة من أي طرف.', 'Who is present is declared and confirmed on camera; a privacy pause is one click for either side.'],
      ['الفيديو يتحول إلى صوت ثم إلى الجوال الموثّق دون فقدان المحاور أو الملاحظات.', 'Video falls back to audio, then to the verified mobile, without losing the agenda or notes.'],
      ['ما يُعرض للمريض يُختصر إلى الأدوار؛ تُحذف أسماء الأقارب ونتائجهم تلقائيًا.', 'What the patient sees is reduced to roles; relatives’ names and results are removed automatically.'],
      ['لا يُبلَّغ أي قريب إلا بموافقة المريض المكتوبة، وبرسالة توعية ترسلها سمات إلى أرقام يُدخلها المريض: الرسالة لا تذكر اسمًا ولا حالة، والمريض يقرر هل تُرسل. لا تتواصل المنشأة مع أي قريب، ولا تطلب بيانات تواصله.', 'No relative is told anything without the patient’s written consent, and only through an awareness message SIMAT sends to numbers the patient enters: it names no one and no condition; the patient decides whether it is sent. The provider never contacts a relative and never asks for relatives’ contact details.'],
      ['لا يظهر قريب في هذه العيادة إلا إذا سجّل بنفسه، فيكون له ملفه الخاص؛ ولا يُربط ملفان إلا بموافقة الطرفين عبر رمز الأسرة، ولا يرى أيٌّ منهما نتيجة الآخر.', 'A relative appears in this clinic only if he registered himself, with his own record; two files are linked only if both consent through a family code, and neither sees the other’s result.'],
      ['فحص حياد على كل ملخص قبل الاعتماد.', 'A neutrality check on every summary before signing.'],
      ['يُتحقق من الفهم بإعادة الشرح، ولا يُسجَّل إلا الجاهزية للقرار، لا القرار.', 'Understanding is checked by teach-back; only readiness to decide is recorded, never the decision.'],
      ['يغطي طبيب محلي ما يحتاج فحصًا سريريًا، أو يُحوَّل إلى زيارة حضورية بخطوة واحدة.', 'A local clinician covers what needs examination, or the visit moves in person in one step.'],
      ['المترجم والترجمة النصية وجنس المستشار المطلوب تُحجز قبل الاتصال.', 'Interpreter, captions and the requested counsellor gender are booked before the call.'],
      ['بروتوكول للضيق النفسي، وإحالة للدعم النفسي في كل جلسة.', 'A distress protocol and psychological-support referral in every session.'],
      ['الرسائل العاجلة تُفرز آليًا وتوجَّه إلى الطوارئ، لا تُعالج كتابةً.', 'Urgent messages are triaged automatically and directed to emergency care, never handled in writing.'],
      ['كل طلب ووصفة وإحالة يصدرها كادر مُعتمد وتُسجَّل في سجل التدقيق.', 'Every order, prescription and referral is issued by a privileged clinician and logged in the audit trail.'],
      ['لا تسجيل إلا بموافقة المريض، والمنصة مصمّمة لاستضافة البيانات داخل المملكة، وتُحفظ النتائج فقط دون البيانات الجينومية الخام.', 'No recording unless the patient agrees; the platform is designed to host data inside Saudi Arabia, and results only are kept, never raw genomic data.']];
    var fr = '<dl class="kv"><dt>' + L('من يشغّل العيادة', 'Who runs this clinic') + '</dt><dd>' + L('المنشأة الصحية المتعاقدة (مستشفى أو مجموعة مستشفيات أو تجمع صحي) لمرضاها. والمختبر الطبي الذي لا يملك عيادة وراثية يحيل مرضاه إلى عيادة وراثية متعاقدة عبر عيادة الاستشارة عن بُعد في سمات.', 'The contracted healthcare provider (hospital, hospital group or health cluster), for its own patients. A medical laboratory with no genetics clinic refers its patients to a contracted genetics clinic through the SIMAT tele-clinic.') + '</dd>' +
      '<dt>' + L('أدوار البيانات', 'Data roles') + '</dt><dd>' + L('المنشأة: جهة التحكم بالبيانات؛ سمات (تشغّلها Diploidy): جهة المعالجة بموجب اتفاقية معالجة بيانات. البيانات الجينية والصحية بيانات حساسة وفق نظام حماية البيانات الشخصية: موافقة صريحة مسجّلة قابلة للسحب، ووصول الموظفين بقدر الحاجة فقط.', 'Provider: data controller; SIMAT (operated by Diploidy): data processor under a data-processing agreement. Genetic and health data are sensitive data under the Personal Data Protection Law: explicit, recorded, withdrawable consent, and staff access limited to what each role needs.') + '</dd>' +
      '<dt>' + L('السرية المهنية', 'Professional confidentiality') + '</dt><dd>' + L('لا يُفصح عن شيء يخص المريض لأسرته دون موافقته المكتوبة (نظام مزاولة المهن الصحية، المادة 21).', 'Nothing about a patient is disclosed to his family without his written consent (Law of Practicing Healthcare Professions, Art. 21).') + '</dd>' +
      '<dt>' + L('الأنظمة ذات الصلة', 'Applicable frameworks') + '</dt><dd>' + L('صُمّمت لتتوافق مع نظام حماية البيانات الشخصية (سدايا)، وترخيص وزارة الصحة للمنشأة ولخدمة الرعاية عن بُعد لديها، وتصنيف هيئة الغذاء والدواء للبرمجيات إن انطبق، وضوابط الأمن السيبراني الوطنية. لم تراجعها أي جهة تنظيمية.', 'Designed to align with the Personal Data Protection Law (SDAIA), MoH licensing of the provider and its telehealth service, SFDA software classification where it applies, and the national cybersecurity controls. Not reviewed by a regulator.') + '</dd></dl>';
    return head('الضمانات', 'Safeguards', 'مدمجة في كل جلسة، وصُمّمت لتتوافق مع لوائح وزارة الصحة لخدمات الرعاية الصحية عن بُعد التي تسري على المنشآت المرخّصة. لم تراجعها أي جهة تنظيمية.', 'Built into every session and designed to align with the Ministry of Health’s telehealth regulations that apply to licensed providers. Not reviewed by a regulator.') +
      '<div class="cx-grid">' + panel('القائمة', 'List', '<ol class="tx-safe">' + s.map(function (x) { return '<li>' + LP(x) + '</li>'; }).join('') + '</ol>', { cls: 'span-12', noIllus: true }) +
      panel('الإطار التشغيلي والنظامي', 'Operating and legal frame', fr, { cls: 'span-12', id: 'tx-frame', noIllus: true }) + '</div>';
  };

  /* ---------- Case file ---------- */
  // Clinician view of the family: roles only, as the patient sees it (js/roletree.js). No relative's name, age, result or record.
  function treeSpec(a, c) {
    var res = c.result && c.result[0];
    if (a.id === 'hind') return { layout: 'parents', meSub: ['الوالدان', 'Parents'], child: ['المولودة', 'Newborn'], childSub: ['موضوع الجلسة', 'Session subject'], meKey: ['الوالدان (المريضان)', 'The parents (patients)'] };
    if (a.id === 'saeed') return { layout: 'parents', meSub: ['الوالدان', 'Parents'], child: ['الأبناء', 'Children'], childSub: ['موضوع الأسئلة', 'Subject of the questions'], others: false, meKey: ['الوالدان (المريضان)', 'The parents (patients)'] };
    if (a.id === 'mona') return { layout: 'ext', me: ['الطفلة', 'The child'], meSub: ['موضوع الجلسة', 'Session subject'], meKey: ['الطفلة (وليّة أمرها في الجلسة)', 'The child (her guardian is in the session)'] };
    if (a.id === 'yousef' || a.id === 'couple' || a.id === 'fahd' || a.id === 'imran') return { layout: 'ext', meSub: res, partner: ['الخطيبة', 'Fiancée'], partnerSub: ['ضمن فحص الزواج', 'premarital screening'] };
    if (a.id === 'layla') return { layout: 'ext', meSub: res && [res[0].split(':')[0], res[1].split(':')[0]], partner: ['الزوج', 'Husband'] };
    return { layout: 'ext', meSub: res };
  }
  function caseView(id) {
    var a = appt(id), c = CASES[id];
    if (!a || !c) return V.today();
    var s = stOf(a), ck = checks(a);
    var hdr = '<div class="tx-case-h"><div><div class="row" style="gap:8px">' + typeTag(a) + modeTag(a) + chip(s) + '</div><h1>' + LP(c.name) + '</h1><p class="tx-p">' + L((typeof c.age === 'number' ? c.age + ' سنة' : c.age) + ' · ' + c.sex[0], (typeof c.age === 'number' ? c.age + ' y' : c.age) + ' · ' + c.sex[1]) + ' · ' + L('الملف', 'File') + ' ' + num(c.mrn) + ' · ' + L('الأسرة', 'Family') + ' ' + num(a.fam) + ' · ' + L('اليوم', 'Today') + ' ' + num(a.t) + ' (' + a.dur + T(' د', ' min') + ')</p></div>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap">' + (s === 'signed' ? '<a class="cbtn" href="#room-' + id + '">' + L('سجل الجلسة', 'Session record') + '</a>' : '<button type="button" class="cbtn primary" data-start="' + id + '"' + (hardOk(a) ? '' : ' disabled') + '>' + ic('connect') + L(s === 'live' || s === 'wrap' ? 'العودة إلى الجلسة' : 'بدء الجلسة', s === 'live' || s === 'wrap' ? 'Back to session' : 'Start session') + '</button>') +
      '<a class="cbtn" href="#inbox">' + ic('message') + L('رسالة', 'Message') + '</a>' +
      '<details class="tx-pop"><summary class="cbtn">' + ic('sliders') + L('المزيد', 'More') + '</summary><div>' +
      '<button type="button" class="cbtn sm" data-mode="' + id + '" data-v="audio">' + L('تحويل إلى صوت فقط', 'Switch to audio only') + '</button><button type="button" class="cbtn sm" data-mode="' + id + '" data-v="phone">' + L('تحويل إلى هاتف', 'Switch to phone') + '</button>' +
      '<button type="button" class="cbtn sm" data-resched="' + id + '">' + L('إعادة جدولة', 'Reschedule') + '</button><button type="button" class="cbtn sm" data-handover="' + id + '">' + L('تحويل إلى زميل', 'Hand over to a colleague') + '</button></div></details></div></div>';
    if (!hardOk(a) && a.st === 'wait') hdr += '<div class="note-box">' + ic('clock') + '<div>' + L('هذه الجلسة لا تبدأ قبل صدور نتيجة ريم ضمن طلب فحص ما قبل الزواج نفسه لدى المنشأة. تُنقل تلقائيًا إن لم تصدر قبل 12:00، ولا تحتاج ريم إلى تسجيل منفصل.', 'This session cannot start before Reem’s result is out through the same premarital screening request at the provider. It moves automatically if not out by 12:00; Reem needs no separate registration.') + '</div></div>';
    if (a.st === 'risk' && !st.remind[id]) hdr += '<div class="note-box crit">' + ic('alert') + '<div><b>' + L('خطر عدم الحضور', 'No-show risk') + '</b><p>' + L('فاته موعدان ولم يُجرِ اختبار الجهاز. إن لم ينضم خلال 5 دقائق من الموعد يُتصل تلقائيًا بجواله الموثّق، ثم يُعرض عليه موعد آخر.', 'Missed two appointments and no device test. If he has not joined 5 minutes after the start, his verified mobile is called automatically, then another slot is offered.') + '</p><button type="button" class="cbtn sm" data-remind="' + id + '">' + L('إرسال تذكير ورابط اختبار الجهاز الآن', 'Send a reminder and device-test link now') + '</button></div></div>';
    var gate = '<ul class="tx-gate">' + ck.map(function (k) {
      var pend = st.pending[id + ':' + k.fix];
      return '<li data-ok="' + k.ok + '"><span class="g">' + (k.ok ? '✓' : k.hard ? '!' : '•') + '</span><div>' + L(k.ar, k.en) + ' <span class="s">' + L(k.hard ? 'شرط أساسي' : 'موصى به', k.hard ? 'Required' : 'Recommended') + '</span></div>' +
        (k.fix ? '<button type="button" class="cbtn sm" data-fix="' + k.fix + '" data-id="' + id + '"' + (pend ? ' disabled' : '') + '>' + (pend ? L('بانتظار…', 'Waiting…') : k.fix === 'consent' ? L('طلب توقيع عبر نفاذ', 'Request Nafath signature') : L('إرسال رابط الاختبار', 'Send test link')) + '</button>' : '<span></span>') + '</li>';
    }).join('') + '</ul>';
    var tabs = [['summary', 'الملخص', 'Summary'], ['results', 'النتائج', 'Results'], ['family', 'الأسرة', 'Family'], ['history', 'الجلسات السابقة', 'Past sessions'], ['consents', 'الموافقات', 'Consents'], ['files', 'المرفقات', 'Attachments']];
    var tb = '<div class="tx-tabs" role="tablist">' + tabs.map(function (t) { return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (st.tab === t[0]) + '">' + L(t[1], t[2]) + '</button>'; }).join('') + '</div>';
    var body = '';
    if (st.tab === 'summary') body = '<dl class="kv"><dt>' + L('سبب الجلسة', 'Reason') + '</dt><dd>' + LP(c.reason) + '</dd><dt>' + L('النتيجة', 'Result') + '</dt><dd>' + c.result.map(LP).join('<br>') + '</dd><dt>' + L('مصدر الإحالة', 'Referred from') + '</dt><dd>' + LP(SRC[a.src]) + '</dd>' +
      (c.know ? '<dt>' + L('ما يعرفه قبل الجلسة', 'What they know already') + '</dt><dd>' + LP(c.know) + '</dd>' : '') + (a.flags ? '<dt>' + L('ترتيبات', 'Arrangements') + '</dt><dd>' + a.flags.map(function (f) { return LP(FLAG[f]); }).join(' · ') + '</dd>' : '') + '</dl>' +
      (c.q.length ? '<h3 class="tx-h3">' + L('أسئلة أُرسلت قبل الجلسة', 'Questions sent before the session') + '</h3><ul class="tx-q">' + c.q.map(function (q) { return '<li>' + LP(q) + '</li>'; }).join('') + '</ul>' : '');
    else if (st.tab === 'results') body = c.labs.length ? '<div class="tbl-wrap"><table class="ct"><thead><tr><th>' + L('الفحص', 'Test') + '</th><th>' + L('النتيجة', 'Result') + '</th><th>' + L('الوحدة', 'Unit') + '</th><th>' + L('المرجع', 'Reference') + '</th></tr></thead><tbody>' + c.labs.map(function (l) { return '<tr' + (l[4] ? ' class="flag"' : '') + '><td>' + l[0] + '</td><td class="num"><b>' + l[1] + '</b>' + (l[4] ? ' ▲' : '') + '</td><td>' + l[2] + '</td><td class="num">' + l[3] + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="tx-p">' + c.result.map(LP).join('<br>') + '</p>';
    else if (st.tab === 'family') body = window.SIMAT_ROLETREE.render(treeSpec(a, c), S.lang()) + (a.type === 'relative' && a.fam && a.fam !== '—' ? '<p class="tx-note" id="tx-linked">' + ic('privacy') + L('مسجَّل ومرتبط: سجّل بنفسه، ورُبط ملفه بملف قريب واحد برمز الأسرة بموافقة الطرفين. لا يرى أيٌّ منهما نتيجة الآخر.', 'Registered and linked: he registered himself, and his record is linked to one relative’s through a family code with both consenting. Neither sees the other’s result.') + '</p>' : '');
    else if (st.tab === 'history') body = c.hist.length ? '<ul class="tline">' + c.hist.map(function (h) { return '<li><span class="day num">' + h[0] + '</span><span class="dot"></span><div>' + L(h[1], h[2]) + '</div></li>'; }).join('') + '</ul>' : '<p class="tx-p">' + L('لا جلسات سابقة.', 'No previous sessions.') + '</p>';
    else if (st.tab === 'consents') {
      var cs = c.cons, inv = cs.inv === 'n/a' ? ['لا ينطبق', 'Not applicable'] : (cs.inv || st.signed[id + ':consent_inv']) ? ['موقّعة · قابلة للسحب', 'Signed · can be withdrawn'] : ['لم تُوقَّع؛ تُعرض في الجلسة، وهي اختيارية', 'Not signed; offered in the session, optional'];
      body = '<dl class="kv"><dt>' + L('الرعاية عن بُعد', 'Telehealth') + '</dt><dd>' + ((cs.tele || st.fixed[id + ':consent']) ? L('موقّعة عبر نفاذ ', 'Signed via Nafath ') + (cs.tele ? num(cs.tele) : '') : L('لم تُوقَّع', 'Not signed')) + '</dd><dt>' + L('تسجيل الجلسة', 'Recording') + '</dt><dd>' + L('لا (لم يوافق)', 'No (declined)') + '</dd><dt>' + L('إبلاغ الأسرة برسالة توعية ترسلها سمات', 'Family notification through an awareness message SIMAT sends') + '</dt><dd>' + LP(inv) + '</dd>' + (cs.guard ? '<dt>' + L('الولاية', 'Guardianship') + '</dt><dd>' + L('موثّقة عند التسجيل من الوثائق الرسمية', 'Verified at registration from official documents') + '</dd>' : '') + '<dt>' + L('مشاركة الملخص مع الطبيب المعالج', 'Share summary with treating doctor') + '</dt><dd>' + L('نعم، قابلة للسحب', 'Yes, can be withdrawn') + '</dd></dl>';
    } else body = (c.files && c.files.length) ? '<ul class="tx-files">' + c.files.map(function (f) { return '<li>' + ic('report') + '<span class="num">' + f + '</span><span class="illus">' + L('محاكاة', 'Simulated') + '</span></li>'; }).join('') + '</ul>' : '<p class="tx-p">' + L('لا مرفقات.', 'No attachments.') + '</p>';
    return '<a class="tx-back" href="#today">' + ic('arrow') + L('اليوم', 'Today') + '</a>' + hdr +
      '<div class="cx-grid">' + panel('ملف الحالة', 'Case file', tb + '<div class="tx-tabbody">' + body + '</div>', { cls: 'span-8', id: 'tx-file' }) + panel('قبل الاتصال', 'Before the call', '<p class="tx-note">' + L('لا تبدأ الجلسة وفي القائمة شرط أساسي غير مكتمل.', 'A session cannot start while a required check is open.') + '</p>' + gate, { cls: 'span-4', id: 'tx-gate', noIllus: true }) + '</div>';
  }

  /* ---------- Room ---------- */
  function avatar(seed) { var c = ['#C9A27E', '#B88A64', '#D8B48F', '#A9774F'][seed % 4]; return '<svg viewBox="0 0 120 120" aria-hidden="true" class="av"><circle cx="60" cy="46" r="24" fill="' + c + '"/><path d="M14 120c4-30 22-44 46-44s42 14 46 44z" fill="' + c + '" opacity=".85"/></svg>'; }
  function people(a) {
    var p = [{ l: a.who, v: ['موثَّق عبر نفاذ', 'Nafath verified'] }];
    if (a.type === 'mdt') p.push({ l: ['طبيب الدم · من شبكة المنشأة', 'Haematologist · provider’s network'], v: ['كادر مُعتمد', 'Credentialed staff'] }, { l: ['طبيب وممرضة المستشفى المحلي', 'Local physician and nurse'], v: ['كادر مُعتمد', 'Credentialed staff'] });
    if (a.flags && a.flags.indexOf('interp') > -1) p.push({ l: ['مترجم أردي', 'Urdu interpreter'], v: ['كادر مُعتمد', 'Credentialed staff'] });
    (st.added[a.id] || []).forEach(function (k) { p.push({ l: k === 'interp' ? ['مترجم', 'Interpreter'] : ['طبيب الدم', 'Haematologist'], v: ['كادر مُعتمد', 'Credentialed staff'] }); });
    return p;
  }
  function aidHtml(a, k) {
    if (k === 'card') return '<div class="tx-aidcard">' + L({ newborn: 'سارة تحمل الصفة فقط وهي سليمة. الصفة ليست مرضًا، ولا تحتاج إلى علاج.', relative: 'يُظهر فحصك أنك تحمل الصفة. أنت سليم، وهذه النتيجة لك وحدك.' }[a.type] || 'أنت تحمل الصفة. أنت سليم، والصفة ليست مرضًا، لكنها تهمّ أبناءك وأقاربك.',
      { newborn: 'Sara only carries the trait and is healthy. A trait is not a disease and needs no treatment.', relative: 'Your test shows you carry the trait. You are healthy, and this result is yours alone.' }[a.type] || 'You carry the trait. You are healthy and it is not a disease, but it matters for your children and relatives.') + '</div>';
    if (k === 'chance') {
      if (a.id === 'yousef' || a.type === 'relative') return '<p class="tx-p">' + L('يعتمد على نتيجة الطرف الآخر.', 'Depends on the partner’s result.') + '</p>';
      var kid = function (c, ar, en) { return '<figure><svg viewBox="0 0 40 52" aria-hidden="true"><circle cx="20" cy="14" r="10" fill="' + c + '" stroke="#103500" stroke-width="2"/><path d="M4 50c0-11 7-18 16-18s16 7 16 18z" fill="' + c + '" stroke="#103500" stroke-width="2"/></svg><figcaption>' + L(ar, en) + '</figcaption></figure>'; };
      return '<div class="tx-kids">' + kid('#103500', 'مصاب', 'Affected') + kid('#00717A', 'حامل', 'Carrier') + kid('#00717A', 'حامل', 'Carrier') + kid('#DFE8DC', 'غير حامل', 'Not a carrier') + '</div><p class="tx-p">' + L('الاحتمال نفسه في كل حمل، وكل خيار يُعرض بوزن متساوٍ.', 'The same chance in every pregnancy; each option is shown with equal weight.') + '</p>';
    }
    if (k === 'tree') return '<div class="tx-roles">' + [['الأب', 'Father'], ['الأم', 'Mother'], ['الإخوة', 'Siblings'], ['العم', 'Paternal uncle'], ['أبناء العمومة والخؤولة · خطوة لاحقة', 'First cousins · next step', 'next']].map(function (r) { return '<span' + (r[2] ? ' class="next" data-rt-state="next"' : '') + '>' + LP(r) + '</span>'; }).join('') + '</div><p class="tx-note">' + L('يُعرض بالأدوار فقط: تُحذف الأسماء والأعمار والنتائج تلقائيًا. أبناء العمومة والخؤولة خطوة لاحقة: غير معنيّين في الجولة الأولى، وتُقدَّم لهم رسالة التوعية فقط بعد أن يتبيّن أن والدهم أو والدتهم (عمّ المريض أو عمّته أو خاله أو خالته) يحمل الصفة.', 'Shown with roles only: names, ages and results are removed automatically. First cousins are a next step: not concerned in the first round; they are offered the awareness message only after their own parent (the patient’s aunt or uncle) is found to carry the trait.') + '</p>';
    if (k === 'fer') return '<div class="tx-ferbars">' + [['قبل 6 أشهر', '6 mo ago', 2120], ['قبل 3 أشهر', '3 mo ago', 2490], ['الأحدث', 'Latest', 2850]].map(function (f) { return '<div><i style="--h:' + Math.round(f[2] / 3000 * 100) + '%"></i><b class="num">' + f[2].toLocaleString('en') + '</b><span>' + L(f[0], f[1]) + '</span></div>'; }).join('') + '</div><p class="tx-note">' + L('الهدف أقل من 1,000 · خطر قلبي فوق 2,500 (ng/mL)', 'Target below 1,000 · cardiac risk above 2,500 (ng/mL)') + '</p>';
    return '';
  }
  function roomView(id) {
    var a = appt(id), c = CASES[id];
    if (!a) return V.today();
    if (st.signed[id + ':session']) return doneView(a);
    if (st.phase[id] === 'wrap') return wrapView(a);
    if (st.phase[id] !== 'live') { location.hash = 'case-' + id; return ''; }
    var ag = AGENDA[a.type], got = st.agenda[id] || [], net = st.net, cur = st.aid[id];
    var tiles = people(a).map(function (p, i) { return '<figure class="tile' + (i === 0 ? ' main' : '') + '">' + (net === 'good' && st.cam ? avatar(i + 1) : '<div class="off">' + (net === 'lost' ? '☎' : '♪') + '</div>') + '<figcaption><b>' + LP(p.l) + '</b><span class="ver">' + ic('privacy') + LP(p.v) + '</span></figcaption><span class="bars" data-net="' + net + '"><i></i><i></i><i></i></span></figure>'; }).join('');
    var last = got.slice().reverse().filter(function (k) { return SAY[k]; })[0];
    var stage = '<div class="tx-stage"><div class="tiles">' + tiles + '</div><figure class="tile self">' + (st.cam && net === 'good' ? avatar(0) : '<div class="off">—</div>') + '<figcaption><b>' + L('أنتِ', 'You') + '</b></figcaption></figure>' +
      (st.paused ? '<div class="paused">' + L('الجلسة متوقفة للخصوصية. الصوت والصورة مغلقان للطرفين حتى الاستئناف.', 'Paused for privacy. Audio and video are off for both sides until resumed.') + '</div>' : '') +
      (st.cc && got.length ? '<div class="cc" aria-live="polite"><b>' + L('ترجمة نصية', 'Captions') + '</b> ' + LP(SAY[last] || SAY.generic) + '</div>' : '') + '</div>';
    var netMsg = net === 'weak' ? '<p class="tx-net warn" role="status">' + L('انخفض الاتصال، فأُوقف الفيديو تلقائيًا، ويستمر الصوت والملاحظات.', 'Bandwidth fell. Video paused automatically; audio and notes continue.') + '</p>' : net === 'lost' ? '<p class="tx-net crit" role="status">' + L('انقطع الفيديو. يجري الاتصال الآن بالجوال الموثّق، والجلسة والمحاور والملاحظات محفوظة.', 'Video dropped. Calling the verified mobile now; the session, agenda and notes are kept.') + '</p>' : '';
    var bar = '<div class="tx-roombar"><span class="row" style="gap:10px"><b class="num" id="tx-clock">00:00</b><span class="illus">' + L('الفيديو محاكاة', 'Video simulated') + '</span><span class="s">' + L('غير مسجّلة · لم يوافق المريض', 'Not recorded · patient declined') + '</span></span>' +
      '<span class="tx-seg" role="group" aria-label="' + T('الاتصال', 'Connection') + '">' + [['good', 'جيد', 'Good'], ['weak', 'ضعيف', 'Weak'], ['lost', 'انقطع', 'Dropped']].map(function (n) { return '<button type="button" data-net="' + n[0] + '" aria-pressed="' + (net === n[0]) + '">' + L(n[1], n[2]) + '</button>'; }).join('') + '</span></div>';
    var ctl = '<div class="tx-ctl">' + [['mic', 'الميكروفون', 'Microphone'], ['cam', 'الكاميرا', 'Camera'], ['cc', 'ترجمة نصية', 'Captions']].map(function (b) { return '<button type="button" class="cbtn sm" data-ctl="' + b[0] + '" aria-pressed="' + st[b[0]] + '"' + (b[0] === 'cam' && net !== 'good' ? ' disabled' : '') + '>' + L(b[1], b[2]) + '</button>'; }).join('') +
      '<button type="button" class="cbtn sm" data-ctl="paused" aria-pressed="' + st.paused + '">' + L(st.paused ? 'استئناف' : 'إيقاف للخصوصية', st.paused ? 'Resume' : 'Privacy pause') + '</button>' +
      '<details class="tx-pop"><summary class="cbtn sm">' + L('إضافة إلى الاتصال', 'Add to call') + '</summary><div><p class="s">' + L('يُتحقق من هوية كل من يُضاف، ولا ينضم إلا بموافقة المريض على الشاشة.', 'Anyone added is identity-checked and joins only with the patient’s on-screen agreement.') + '</p><button type="button" class="cbtn sm" data-add="interp">' + L('مترجم', 'Interpreter') + '</button>' + (a.type !== 'mdt' ? '<button type="button" class="cbtn sm" data-add="haem">' + L('طبيب الدم', 'Haematologist') + '</button>' : '') + '</div></details>' +
      '<button type="button" class="cbtn sm" data-ctl="dist" aria-pressed="' + st.dist + '">' + L('بروتوكول الضيق', 'Distress protocol') + '</button>' +
      '<details class="tx-pop"><summary class="cbtn sm">' + L('تحويل إلى حضوري', 'Move in person') + '</summary><div>' + [['exam', 'يلزم فحص سريري', 'Examination needed'], ['distress', 'ضيق نفسي', 'Distress'], ['tech', 'تعذّر الاتصال مرارًا', 'Repeated connection failure']].map(function (x) { return '<button type="button" class="cbtn sm" data-inp="' + x[0] + '">' + L(x[1], x[2]) + '</button>'; }).join('') + '</div></details>' +
      '<button type="button" class="cbtn sm primary tx-end" id="tx-end">' + L('إنهاء الجلسة', 'End session') + '</button></div>';
    var dist = st.dist ? '<div class="note-box warn">' + ic('alert') + '<div><b>' + L('بروتوكول الضيق النفسي', 'Distress protocol') + '</b><p>' + L('أوقف المحاور، واعترف بالمشاعر وامنح وقتًا للصمت، واعرض الإكمال لاحقًا أو حضوريًا، واعرض الإحالة للدعم النفسي، ولا تُنهِ الاتصال على خبر صعب وحده.', 'Pause the agenda; acknowledge and allow silence; offer to continue later or in person; offer the psychological-support referral; never end the call on bad news alone.') + '</p><button type="button" class="cbtn sm" id="tx-psych"' + ((st.out[id] || {}).psych ? ' disabled' : '') + '>' + L('إضافة إحالة للدعم النفسي', 'Add psychological-support referral') + '</button></div></div>' : '';
    var agenda = '<ul class="tx-agenda">' + ag.map(function (k) { return '<li><label><input type="checkbox" data-ag="' + k + '"' + (got.indexOf(k) > -1 ? ' checked' : '') + '><span>' + LP(AG[k]) + '</span></label></li>'; }).join('') + '</ul>';
    var aids = '<div class="tx-seg" role="group">' + AIDS[a.type].map(function (k) { return '<button type="button" data-aid="' + k + '" aria-pressed="' + (cur === k) + '">' + LP(AIDN[k]) + '</button>'; }).join('') + '</div><div class="tx-aid">' + (cur ? '<span class="chip teal">' + L('يُعرض الآن', 'Showing now') + '</span>' + aidHtml(a, cur) : '<p class="s">' + L('لا شيء معروض؛ يرى المريض الاتصال فقط.', 'Nothing shared; the patient sees the call only.') + '</p>') + '</div>';
    var side = '<dl class="kv"><dt>' + L('النتيجة', 'Result') + '</dt><dd>' + c.result.map(LP).join('<br>') + '</dd></dl>' + (c.q.length ? '<h3 class="tx-h3">' + L('أسئلته', 'Their questions') + '</h3><ul class="tx-q">' + c.q.map(function (q) { return '<li>' + LP(q) + '</li>'; }).join('') + '</ul>' : '') +
      '<label class="tx-h3" for="tx-priv">' + L('ملاحظاتك الخاصة (لا تُشارك)', 'Your private notes (not shared)') + '</label><textarea id="tx-priv" class="cinput" rows="5" data-for="' + id + '">' + esc(st.priv[id] || '') + '</textarea><a class="cbtn sm" href="#case-' + id + '">' + L('ملف الحالة الكامل', 'Full case file') + '</a>';
    return '<div class="tx-room-h"><div><h1>' + LP(a.who) + '</h1><div class="row" style="gap:8px">' + typeTag(a) + modeTag(a) + chip('live') + '</div></div></div>' +
      '<div class="cx-grid">' + '<section class="panel span-8 tx-room">' + bar + netMsg + stage + ctl + dist + '<div class="tx-two"><section><h3 class="tx-h3">' + L('محاور الجلسة', 'Agenda') + ' <span class="s">' + got.length + ' / ' + ag.length + '</span></h3>' + agenda + '</section><section><h3 class="tx-h3">' + L('على شاشة المريض', 'On the patient’s screen') + '</h3>' + aids + '</section></div></section>' +
      panel('ملف الحالة أثناء الجلسة', 'Case file during the call', side, { cls: 'span-4', noIllus: true }) + '</div>';
  }
  function wrapView(a) {
    var id = a.id, txt = st.summary[id] != null ? st.summary[id] : draft(a); st.summary[id] = txt;
    var h = hits(txt), o = st.out[id] || {}, outs = OUTS[a.type].concat(o.psych ? [['psych', 0]] : []).concat(o.inperson ? [['inperson', 0]] : []);
    var rows = outs.map(function (x) {
      var k = x[0], key = id + ':' + k, sg = st.signed[key], pend = st.pending[key];
      return '<li><label><input type="checkbox" data-out="' + k + '"' + (o[k] ? ' checked' : '') + '><span>' + LP(OUTN[k]) + '</span></label>' + (x[1] ? (sg ? '<span class="chip ok">' + L('وُقّعت عبر نفاذ', 'Signed via Nafath') + '</span>' : '<button type="button" class="cbtn sm" data-sign="' + k + '"' + (pend ? ' disabled' : '') + '>' + L(pend ? 'بانتظار نفاذ…' : 'طلب التوقيع', pend ? 'Waiting for Nafath…' : 'Request signature') + '</button>') : '') + '</li>';
    }).join('');
    var ok = canSign(a);
    return '<div class="tx-room-h"><div><h1>' + LP(a.who) + '</h1><div class="row" style="gap:8px">' + typeTag(a) + chip('wrap') + '</div></div></div><div class="cx-grid">' +
      panel('ملخص للمريض', 'Summary for the patient', '<p class="s">' + L('مسودة من قالب معتمد، تُرسل إلى بوابة المستفيد بعد اعتمادك.', 'Drafted from an approved template; sent to My SIMAT (patient portal) after you sign.') + '</p><label class="sr-only" for="tx-sum">' + L('الملخص', 'Summary') + '</label><textarea id="tx-sum" class="cinput" rows="8" data-for="' + id + '">' + esc(txt) + '</textarea><div class="tx-neutral" id="tx-neutral" data-ok="' + !h.length + '">' + neutralBox(h) + '</div><button type="button" class="cbtn sm" id="tx-try">' + L('أدخل عبارة توجيهية للتجربة', 'Insert a directive phrase to test') + '</button>', { cls: 'span-7', noIllus: true }) +
      panel('الفهم والإجراءات', 'Understanding and actions', '<fieldset><legend>' + L('الفهم (إعادة الشرح)', 'Understanding (teach-back)') + '</legend><div class="tx-seg">' + [['full', 'شرحها بشكل صحيح', 'Explained correctly'], ['part', 'جزئيًا', 'Partly'], ['again', 'يحتاج جلسة أخرى', 'Needs another session']].map(function (x) { return '<button type="button" data-und="' + x[0] + '" aria-pressed="' + (st.und[id] === x[0]) + '">' + L(x[1], x[2]) + '</button>'; }).join('') + '</div></fieldset>' +
        '<fieldset><legend>' + L('لديه ما يحتاجه ليقرر؟', 'Has what they need to decide?') + '</legend><div class="tx-seg">' + [['yes', 'نعم', 'Yes'], ['not', 'ليس بعد', 'Not yet']].map(function (x) { return '<button type="button" data-dec="' + x[0] + '" aria-pressed="' + (st.dec[id] === x[0]) + '">' + L(x[1], x[2]) + '</button>'; }).join('') + '</div><p class="s">' + L('هذه الإجابة وحدها تُحسب في مؤشر «القرار المستنير»، ولا يُسجَّل القرار نفسه.', 'This answer alone counts toward the “informed decision” indicator; the decision itself is never recorded.') + '</p></fieldset>' +
        '<h3 class="tx-h3">' + L('إجراءات الجلسة', 'Session actions') + '</h3><ul class="tx-outs">' + rows + '</ul><div class="row" style="gap:8px"><button type="button" class="cbtn primary" id="tx-signall"' + (ok ? '' : ' disabled') + '>' + ic('check') + L('اعتماد وإغلاق', 'Sign and close') + '</button>' + (ok ? '' : '<span class="s">' + L('للاعتماد: ملخص محايد، وتسجيل الفهم والجاهزية، وتوقيع ما يلزم', 'To sign: a neutral summary, understanding and readiness recorded, required signatures') + (letterOk(a) ? '' : L('؛ ورسالة التوعية لا تُعدّ إلا بموافقة المريض المكتوبة الموقّعة', '; the awareness message is prepared only with the patient’s signed written consent')) + '</span>') + '</div>' +
        (OUTS[a.type].some(function (x) { return x[0] === 'family_letter'; }) ? '<p class="s" id="tx-nosend">' + L('لا يُرسل من هنا شيء إلى أي قريب: رسالة التوعية والرابط الخاص يصلان إلى بوابة المستفيد، وهو يقرر لمن ترسلهما سمات.', 'Nothing is sent to any relative from here: the awareness message and the private link go to My SIMAT (patient portal), and he decides who SIMAT sends them to.') + '</p>' : ''), { cls: 'span-5', noIllus: true }) + '</div>';
  }
  function canSign(a) { var id = a.id, o = st.out[id] || {}; return !hits(st.summary[id] || '').length && st.und[id] && st.dec[id] && letterOk(a) && OUTS[a.type].every(function (x) { return !x[1] || !o[x[0]] || st.signed[id + ':' + x[0]]; }); }
  // The awareness message exists only with the patient's signed written consent (spec section 4.1).
  function letterOk(a) { var id = a.id, o = st.out[id] || {}; return !o.family_letter || !!(o.consent_inv && st.signed[id + ':consent_inv']); }
  function neutralBox(h) { return h.length ? '<b>' + L('فحص الحياد:', 'Neutrality check:') + '</b> ' + L('وُجدت عبارات توجيهية. صف الخيارات ولا تختر عن المريض.', 'Directive wording found. Describe the options; do not choose for the patient.') + ' ' + h.map(function (x) { return '<mark>' + esc(x) + '</mark>'; }).join(' ') : '<b>' + L('فحص الحياد:', 'Neutrality check:') + '</b> ' + L('لا توجد عبارات توجيهية.', 'No directive wording found.'); }
  function doneView(a) {
    var id = a.id, o = st.out[id] || {}, next = allAppts().filter(function (x) { return x.id !== id && ['waiting', 'ready', 'action', 'risk'].indexOf(stOf(x)) > -1; })[0];
    var eff = Object.keys(o).filter(function (k) { return o[k]; }).map(function (k) { return '<li>' + LP(OUTN[k]) + '</li>'; }).join('');
    var au = (st.audit[id] || []).map(function (r) { return '<li><span class="num">' + r[0] + '</span> ' + L(r[1], r[2]) + '</li>'; }).join('');
    return '<div class="tx-room-h"><div><h1>' + LP(a.who) + '</h1><div class="row" style="gap:8px">' + typeTag(a) + chip('signed') + '</div></div></div><div class="cx-grid">' +
      panel('سجل الجلسة', 'Session record', '<p>' + L('حُفظ في السجل الصحي لدى المنشأة وسجل التدقيق، ونُفّذت هذه الإجراءات:', 'Saved to the provider’s health record and the audit trail; these actions were carried out:') + '</p><ul class="tx-q">' + (eff || '<li>—</li>') + '</ul>' + (next ? '<a class="cbtn primary" href="#case-' + next.id + '">' + L('الموعد التالي: ', 'Next: ') + LP(next.who) + ' · ' + num(next.t) + '</a>' : ''), { cls: 'span-7', noIllus: true }) +
      panel('سجل التدقيق', 'Audit trail', '<ol class="tx-audit">' + au + '</ol>', { cls: 'span-5', noIllus: true }) + '</div>';
  }

  /* ======================= RENDER + EVENTS ======================= */
  var timer = null;
  function render() {
    renderNav();
    var r = route(), v = document.getElementById('cx-view'), html;
    var sum = document.getElementById('tx-sum'); if (sum && sum.dataset.for) st.summary[sum.dataset.for] = sum.value;
    var pv = document.getElementById('tx-priv'); if (pv && pv.dataset.for) st.priv[pv.dataset.for] = pv.value;
    if (r.indexOf('case-') === 0) html = caseView(r.slice(5));
    else if (r.indexOf('room-') === 0) html = roomView(r.slice(5));
    else html = (V[r] || V.today)();
    if (html) v.innerHTML = html;
    if (window.SIMAT.hydrateIcons) window.SIMAT.hydrateIcons(v);
    if (window.SIMAT_ROLETREE) window.SIMAT_ROLETREE.center(v);
    clearInterval(timer);
    if (r.indexOf('room-') === 0 && st.phase[r.slice(5)] === 'live') { timer = setInterval(tick, 1000); tick(); }
    var t = document.querySelector('meta[name="simat-title-' + S.lang() + '"]'); if (t) document.title = t.getAttribute('content');
  }
  function tick() { var r = route().slice(5), el = document.getElementById('tx-clock'); if (!el) return; var s = Math.floor((Date.now() - (st.started[r] || Date.now())) / 1000); el.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
  function go(h) { if (location.hash === '#' + h) render(); else location.hash = h; }
  function rerender() { var y = window.scrollY; render(); window.scrollTo(0, y); }
  function closeNav() { var sh = document.getElementById('cx-shell'); sh.setAttribute('data-nav', 'closed'); document.getElementById('cx-menu').setAttribute('aria-expanded', 'false'); }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('button, a'); if (!b || !b.closest('#cx-view, #tx-avail')) return;
    var d = b.dataset, r = route(), id = r.indexOf('-') > -1 ? r.slice(r.indexOf('-') + 1) : null;
    if (d.avail) { st.avail = d.avail; renderNav(); S.toast(L('تُحدَّث حالتك لدى فريق الفرز وغرفة الانتظار', 'Your status is updated for the triage team and the waiting room')); return; }
    if (d.start) { var a = appt(d.start); if (!a || !hardOk(a)) return; st.phase[a.id] = 'live'; st.started[a.id] = Date.now(); st.net = 'good'; st.paused = false; st.dist = false; st.cam = true; st.mic = true; log(a.id, 'إعادة التحقق من الهوية عند الانضمام (نفاذ)', 'Identity re-checked on joining (Nafath)'); log(a.id, 'بدء الجلسة · الموافقة في الملف', 'Session started · consent on file'); go('room-' + a.id); return; }
    if (d.tab) { st.tab = d.tab; rerender(); return; }
    if (d.fix) { var k = d.id + ':' + d.fix; st.pending[k] = true; rerender(); setTimeout(function () { st.pending[k] = false; st.fixed[k] = true; rerender(); }, 1200); return; }
    if (d.remind) { st.remind[d.remind] = true; st.fixed[d.remind + ':device'] = true; S.toast(L('أُرسل التذكير ورابط اختبار الجهاز برسالة نصية من المنشأة (محاكاة)', 'Reminder and device-test link sent by SMS from the provider (simulated)')); rerender(); return; }
    if (d.mode) { var m = appt(d.mode); m.mode = d.v; S.toast(L('تغيّرت وسيلة الجلسة، وأُبلغ المريض', 'Session mode changed; the patient was notified')); rerender(); return; }
    if (d.resched) { S.toast(L('عُرضت 3 مواعيد بديلة على المريض في البوابة (محاكاة)', '3 alternative slots offered to the patient in the portal (simulated)')); return; }
    if (d.handover) { S.toast(L('أُرسل طلب التحويل إلى زميلة متاحة؛ الملف ينتقل معه', 'Handover request sent to an available colleague; the case file goes with it')); return; }
    if (b.id === 'late-btn') { st.late = true; S.toast(L('أُبلغ المرضى التاليون بالتأخير برسالة نصية من المنشأة (محاكاة)', 'The next patients were told of the delay by SMS from the provider (simulated)')); rerender(); return; }
    if (d.pick) { st.booking = d.pick; rerender(); return; }
    if (d.book) { st.reqDone[d.book] = d.slot.indexOf('غدًا') === 0 ? T(d.slot, 'Tomorrow 09:00') : d.slot; st.booking = null; var rq = REQS.filter(function (x) { return x.id === d.book; })[0];
      CASES['x' + d.book] = { name: rq.who, age: '—', sex: ['—', '—'], mrn: '—', reason: rq.why, result: [['لم تُراجَع بعد', 'Not reviewed yet']], labs: [], q: [], hist: [], cons: { tele: null, rec: false, inv: false } };
      if (d.slot.indexOf('غدًا') !== 0) st.extra.push({ id: 'x' + d.book, t: d.slot, dur: 20, type: rq.src === 'invite' ? 'relative' : rq.src === 'clinical' ? 'followup' : 'disclose', mode: /audio|صوت/.test(P(rq.pref)) ? 'audio' : 'video', st: 'ready', src: rq.src, fam: '—', who: rq.who });
      S.toast(L('جُدول الموعد في نظام المواعيد لدى المنشأة، وأُرسل التأكيد برسالة نصية مع رابط اختبار الجهاز (محاكاة)', 'Booked in the provider’s appointment system; confirmation sent by SMS with a device-test link (simulated)')); rerender(); return; }
    if (d.thread) { st.thread = d.thread; rerender(); return; }
    if (d.tpl) { var ta = document.getElementById('tx-replytext'); ta.value = d.tpl === 'u' ? P(URGENT_REPLY) : P(TEMPLATES[+d.tpl]); ta.focus(); return; }
    if (b.id === 'tx-send') { var tv = document.getElementById('tx-replytext').value.trim(); if (!tv) return; st.replied[st.thread] = tv; S.toast(L('أُرسل الرد عبر البوابة', 'Reply sent through the portal')); rerender(); return; }
    if (d.note) { st.notesSigned[d.note] = true; rerender(); return; }
    if (!id) return;
    if (d.net) { if (st.net !== d.net) { st.net = d.net; log(id, 'تبديل الاتصال: ' + d.net, 'Connection fallback: ' + d.net); } rerender(); return; }
    if (d.ctl) { st[d.ctl] = !st[d.ctl]; if (d.ctl === 'paused' && st.paused) log(id, 'إيقاف للخصوصية', 'Privacy pause'); rerender(); return; }
    if (d.add) { (st.added[id] = st.added[id] || []).push(d.add); log(id, 'إضافة مشارك بموافقة المريض', 'Participant added with patient agreement'); S.toast(L('انضم بموافقة المريض', 'Joined with the patient’s agreement')); rerender(); return; }
    if (d.inp) { (st.out[id] = st.out[id] || {}).inperson = true; S.toast(L('أُضيفت زيارة حضورية إلى إجراءات الجلسة', 'In-person visit added to the session actions')); rerender(); return; }
    if (b.id === 'tx-psych') { (st.out[id] = st.out[id] || {}).psych = true; rerender(); return; }
    if (d.aid) { st.aid[id] = st.aid[id] === d.aid ? null : d.aid; rerender(); return; }
    if (b.id === 'tx-end') { st.phase[id] = 'wrap'; st.dist = false; st.paused = false; log(id, 'انتهت الجلسة', 'Session ended'); var o = st.out[id] = st.out[id] || {}; OUTS[appt(id).type].forEach(function (x) { if (!(x[0] in o)) o[x[0]] = !!x[1] || x[0] === 'portal' || x[0] === 'family_letter'; }); rerender(); window.scrollTo(0, 0); return; }
    if (b.id === 'tx-try') { var s2 = document.getElementById('tx-sum'); if (s2) s2.value = s2.value + ' ' + T('ننصحك بعدم الزواج.', 'We advise you not to marry.'); rerender(); return; }
    if (d.und) { st.und[id] = d.und; rerender(); return; }
    if (d.dec) { st.dec[id] = d.dec; rerender(); return; }
    if (d.sign) { var key = id + ':' + d.sign; st.pending[key] = true; (st.out[id] = st.out[id] || {})[d.sign] = true; rerender(); setTimeout(function () { st.pending[key] = false; st.signed[key] = true; rerender(); }, 1200); return; }
    if (b.id === 'tx-signall') { if (!canSign(appt(id))) return; st.signed[id + ':session'] = true; st.phase[id] = 'done'; log(id, 'اعتمدتِها؛ وأُرسل الملخص', 'Signed by you; summary sent'); S.toast(L('اعتُمدت الجلسة وأُرسلت إجراءاتها', 'Session signed and its actions sent')); rerender(); window.scrollTo(0, 0); return; }
  });
  document.addEventListener('change', function (e) {
    var t = e.target, r = route(), id = r.indexOf('-') > -1 ? r.slice(r.indexOf('-') + 1) : null;
    if (t.id === 'f-type') { st.ftype = t.value; rerender(); }
    else if (t.id === 'f-mode') { st.fmode = t.value; rerender(); }
    else if (t.dataset.ag && id) { var a = st.agenda[id] = st.agenda[id] || [], k = t.dataset.ag, i = a.indexOf(k); if (t.checked && i < 0) a.push(k); if (!t.checked && i > -1) a.splice(i, 1);
      var auto = { result: 'card', calm: 'card', inherit: 'chance', chance: 'chance', family: 'tree', hla: 'tree', review_fer: 'fer', sibling: 'tree' }[k]; if (t.checked && auto && AIDS[appt(id).type].indexOf(auto) > -1) st.aid[id] = auto; rerender(); }
    else if (t.dataset.out && id) { (st.out[id] = st.out[id] || {})[t.dataset.out] = t.checked; rerender(); }
  });
  document.addEventListener('input', function (e) {
    if (e.target.id === 'tx-sum') { var id = e.target.dataset.for; st.summary[id] = e.target.value; var h = hits(e.target.value), box = document.getElementById('tx-neutral'); box.dataset.ok = String(!h.length); box.innerHTML = neutralBox(h); var b = document.getElementById('tx-signall'); if (b) b.disabled = !canSign(appt(id)); }
    if (e.target.id === 'tx-priv') st.priv[e.target.dataset.for] = e.target.value;
  });

  function boot() {
    render();
    window.addEventListener('hashchange', function () { closeNav(); st.booking = null; if (route().indexOf('case-') === 0) st.tab = st.tab || 'summary'; render(); document.getElementById('cx-view').focus({ preventScroll: true }); window.scrollTo(0, 0); });
    document.addEventListener('simat:lang', render);
    document.getElementById('cx-menu').addEventListener('click', function () { var sh = document.getElementById('cx-shell'), open = sh.getAttribute('data-nav') !== 'open'; sh.setAttribute('data-nav', open ? 'open' : 'closed'); this.setAttribute('aria-expanded', open); });
    document.getElementById('cx-scrim').addEventListener('click', closeNav);
  }
  window.__tele = { st: st, render: render };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
