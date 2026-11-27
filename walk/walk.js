/* SIMAT case walkthrough renderer. Each walk/N/index.html sets window.SIMAT_CASE, then loads this file. */
(function () {
  var C = window.SIMAT_CASE;
  var ROOT = '../../';
  var ICON = function (n) { return '<img src="' + ROOT + 'assets/icons/simat-icon-' + n + '.svg" alt="" aria-hidden="true">'; };
  var PROVIDER = 'مستشفى المثال التخصصي (اسم توضيحي)';
  var TOTAL = 6;

  function kicker(i, icon, label) {
    return '<p class="kicker">' + ICON(icon) + '<span>' + label + '</span><span class="n">· ' + i + ' / ' + TOTAL + '</span></p>';
  }
  function points(arr) { return '<ul class="points">' + arr.map(function (t) { return '<li><span>' + t + '</span></li>'; }).join('') + '</ul>'; }

  var steps = [];

  // 1 — result desk
  steps.push(
    kicker(1, 'report', 'مكتب النتائج') +
    '<h1>نتيجتك</h1>' +
    '<p class="lead">تصلك النتيجة من المنشأة التي أجرت الفحص، ومعها شرح مبسّط قبل أي خطوة أخرى.</p>' +
    '<div class="panel"><div class="panel-h"><span>' + PROVIDER + '</span><span>' + C.resultKind + '</span></div>' +
    '<p class="result-title">' + C.resultTitle + '</p><p class="result-sub">' + C.resultSub + '</p></div>' +
    '<div class="note">لا يُطلب منك أي شيء الآن. الخطوة التالية تشرح لك ماذا تعني النتيجة.</div>'
  );

  // 2 — meaning + assistant + tele-clinic
  steps.push(
    kicker(2, 'message', 'مساعد سمات والاستشارة عن بُعد') +
    '<h1>ماذا تعني لك؟</h1>' +
    '<div class="panel">' + points(C.meaning) + '</div>' +
    '<div class="panel"><div class="chat">' +
      '<div class="bubble me">' + C.qa.q + '</div>' +
      '<div class="bot-name">مساعد سمات</div>' +
      '<div class="bubble bot">' + C.qa.a + '</div>' +
    '</div>' +
    '<p class="fine">إجابات معتمدة مكتوبة مسبقًا. أي سؤال خارجها يُحوَّل إلى مستشار وراثي.</p>' +
    '<div class="btn-row"><button type="button" class="btn" data-fake="booked">احجز استشارة وراثية عن بُعد</button></div>' +
    '<p class="sent" data-show="booked">تم اختيار موعد توضيحي في عيادة الاستشارة عن بُعد.</p></div>'
  );

  // 3 — at-risk relatives engine
  var tree = C.tree.map(function (g) {
    return '<div class="group"><p class="group-h">' + g.label + '</p><div class="roles">' +
      g.items.map(function (r) { return '<div class="role ' + (r.level || '') + '"><b>' + r.role + '</b><small>' + r.note + '</small></div>'; }).join('') +
      '</div></div>';
  }).join('');
  steps.push(
    kicker(3, 'family', 'محرّك الأقارب المعنيّين') +
    '<h1>من في عائلتك معنيّ؟</h1>' +
    '<p class="lead">يحسبها سمات من قاعدة توارث المرض. تظهر الأدوار فقط: لا أسماء ولا بيانات.</p>' +
    '<p class="you"><i></i><span>' + C.indexLabel + '</span></p>' +
    tree +
    '<div class="note">' + C.treeNote + '</div>'
  );

  // 4 — consent, numbers by role, SIMAT sends
  var nums = C.inviteRoles.map(function (r, i) {
    var tail = ['47', '12', '80', '35', '63', '29'][i % 6];
    return '<div class="num"><span>' + r + '</span><span class="masked">05• ••• ••' + tail + '</span></div>';
  }).join('');
  steps.push(
    kicker(4, 'privacy', 'الموافقة والإرسال') +
    '<h1>توافق أنت، وسمات يتولّى الإرسال</h1>' +
    '<p class="lead">لا ترسل شيئًا بنفسك، ولا تتواصل المنشأة مع أقاربك. تُدخل أرقام المعنيّين فقط، وسمات يرسل لهم.</p>' +
    '<div class="panel"><label class="consent"><input type="checkbox" id="consent"> <span>أوافق على أن يرسل سمات رسالة لأقاربي المعنيّين، دون ذكر اسمي أو نتيجتي. ويمكنني سحب موافقتي في أي وقت.</span></label></div>' +
    '<div class="panel"><div class="panel-h"><span>أرقام الأقارب المعنيّين</span><span>بالأدوار</span></div>' + nums +
    '<div class="btn-row"><button type="button" class="btn primary" id="sendBtn" disabled>أرسل عبر سمات</button></div>' +
    '<p class="sent" id="sentMsg">أُرسلت ' + C.inviteRoles.length + ' رسائل تعريف بسمات. لا اسم ولا نتيجة ولا مرض فيها.</p>' +
    '<p class="fine">تُستخدم الأرقام للإرسال فقط، ولا تُحفظ بعده.</p></div>' +
    (C.inviteNote ? '<div class="note">' + C.inviteNote + '</div>' : '')
  );

  // 5 — what the relative receives (two steps)
  steps.push(
    kicker(5, 'connect', 'الدعوة على خطوتين') +
    '<h1>ماذا يصل قريبك؟</h1>' +
    '<p class="lead">الرسالة الأولى تعريف بسمات وهدفها فقط. ولا تظهر الدعوة إلا بعد موافقته داخل الرابط.</p>' +
    '<div class="phone"><p class="phone-h">هاتف القريب · الرسالة النصية</p><div class="sms"><p class="sms-from">SIMAT · سمات</p>' +
      'السلام عليكم. سمات منصة للاستشارات الوراثية، تساعد الناس على معرفة الصفات الوراثية التي قد يحملونها دون أن يعلموا، وما تعنيه لصحتهم وصحة أبنائهم. هل تودّ أن تصلك إشعارات صحية من سمات؟ للموافقة: <span class="ltr">simat…/m/••••</span></div></div>' +
    '<p class="stage-arrow">يفتح الرابط ↓</p>' +
    '<div class="phone link-page"><p class="phone-h">داخل الرابط · موافقته</p>' +
      '<h2>ما هي سمات؟</h2>' +
      '<p style="margin:0 0 6px"><strong>منصة للاستشارات الوراثية.</strong> يعتمد مختصون محتواها، وتشرح الفحوص الوراثية بلغة بسيطة.</p>' +
      '<p style="margin:0 0 6px"><strong>هدفها لك:</strong> أن تعرف مبكرًا إن كنت تحمل صفة وراثية دون أن تعلم، لتتخذ قراراتك الصحية وقرارات أسرتك عن علم.</p>' +
      '<p style="margin:0 0 6px"><strong>إن وافقت:</strong> تصلك إشعارات صحية تخصك وحدك، والقرار بعدها لك.</p>' +
      '<p style="margin:0 0 8px;font-weight:600">هل تودّ أن تصلك إشعارات صحية من سمات؟</p>' +
      '<div class="btn-row"><button type="button" class="btn gold" data-fake="accepted">نعم، أوافق</button><button type="button" class="btn">لا، شكرًا</button></div>' +
      '<p class="fine">لا نطلب منك أي بيانات هنا، ولا نبيعك شيئًا. إن رفضت، لا يُسجَّل شيء عنك ولا تصلك رسائل أخرى.</p></div>' +
    '<p class="stage-arrow">بعد موافقته فقط ↓</p>' +
    '<div class="phone link-page"><p class="phone-h">الإشعار · بعد الموافقة</p>' +
      '<span class="tag">دعوة</span><h2>ندعوك لفحص بسيط</h2>' +
      '<p style="margin:0 0 8px">' + C.relLine + '</p>' +
      '<div class="note" style="margin:0 0 8px"><strong>الفحص المقترح:</strong> ' + C.test + '</div>' +
      '<p style="margin:0;font-size:14px">اختر أي مختبر مرخّص. الحجز في المختبر الشريك متاح داخل المنصة لمن يريد، وليس شرطًا.</p>' +
      '<p class="fine">لا يُذكر من أُجري له الفحص، ولا نتيجته.</p></div>'
  );

  // 6 — provider console
  steps.push(
    kicker(6, 'next', 'لوحة المنشأة') +
    '<h1>ماذا ترى المنشأة؟</h1>' +
    '<p class="lead">أعدادًا فقط، لتقيس أثرها. لا أسماء الأقارب ولا أرقامهم.</p>' +
    '<div class="tiles">' +
      '<div class="tile hero"><div class="v">17</div><div class="k">قريبًا أُجري لهم الفحص خلال 90 يومًا من النتيجة الأولى (مؤشر النجاح)</div></div>' +
      '<div class="tile"><div class="v">18</div><div class="k">نتيجة إيجابية سُلّمت</div></div>' +
      '<div class="tile"><div class="v">64</div><div class="k">قريبًا معنيًّا حدّده المحرّك</div></div>' +
      '<div class="tile"><div class="v">52</div><div class="k">رسالة تعريف أُرسلت</div></div>' +
      '<div class="tile"><div class="v">31</div><div class="k">وافقوا على إشعارات سمات</div></div>' +
    '</div>' +
    '<p class="fine" style="margin:-4px 0 12px">أرقام توضيحية لمنشأة خيالية خلال ربع سنة.</p>' +
    '<div class="panel"><div class="panel-h"><span>نموذج الاشتراك</span><span>تقدير الفريق</span></div>' +
      '<p style="margin:0 0 10px"><strong>اشتراك شهري ثابت لكل منشأة: <span class="ltr">2,500</span> ريال.</strong> يشمل كل الحالات وكل الأقارب، دون تسعير لكل قريب.</p>' +
      '<div class="promises"><span>لا بيع للبيانات</span><span>لا عمولات</span><span>لا عرض تجاري في الرسالة</span><span>مصمّمة لتُستضاف داخل المملكة</span></div></div>' +
    '<div class="end-links">' +
      '<a class="btn primary" href="' + ROOT + 'index.html">افتح منصة سمات كاملة</a>' +
      C.others.map(function (o) { return '<a class="btn" href="../' + o.n + '/">جرّب حالة أخرى: ' + o.label + '</a>'; }).join('') +
    '</div>'
  );

  // render
  var main = document.getElementById('steps');
  main.innerHTML = steps.map(function (s, i) { return '<section class="step" data-i="' + i + '" aria-label="الخطوة ' + (i + 1) + '">' + s + '</section>'; }).join('');
  document.getElementById('chip').textContent = C.chip;
  document.title = 'سمات · ' + C.chip;
  var prog = document.getElementById('progress');
  prog.innerHTML = new Array(TOTAL + 1).join('<span></span>');

  var cur = 0;
  var prev = document.getElementById('prev'), next = document.getElementById('next'), count = document.getElementById('count');
  function go(i) {
    cur = Math.max(0, Math.min(TOTAL - 1, i));
    [].forEach.call(main.children, function (s, k) { s.classList.toggle('active', k === cur); });
    [].forEach.call(prog.children, function (p, k) { p.className = k < cur ? 'on' : (k === cur ? 'now' : ''); });
    prev.disabled = cur === 0;
    next.textContent = cur === TOTAL - 1 ? 'إلى البداية' : 'التالي';
    count.textContent = (cur + 1) + ' / ' + TOTAL;
    if (history.replaceState) history.replaceState(null, '', '#' + (cur + 1));
    window.scrollTo(0, 0);
  }
  prev.addEventListener('click', function () { go(cur - 1); });
  next.addEventListener('click', function () { go(cur === TOTAL - 1 ? 0 : cur + 1); });

  // swipe (RTL: swipe left = previous, swipe right = next)
  var x0 = null, y0 = null;
  main.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  main.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx > 0 ? cur + 1 : cur - 1);
    x0 = null;
  }, { passive: true });

  // demo interactions
  var consent = document.getElementById('consent'), sendBtn = document.getElementById('sendBtn');
  consent.addEventListener('change', function () { sendBtn.disabled = !consent.checked; });
  sendBtn.addEventListener('click', function () { document.getElementById('sentMsg').classList.add('show'); sendBtn.disabled = true; });
  [].forEach.call(document.querySelectorAll('[data-fake]'), function (b) {
    b.addEventListener('click', function () {
      var t = document.querySelector('[data-show="' + b.getAttribute('data-fake') + '"]');
      if (t) t.classList.add('show');
      if (b.getAttribute('data-fake') === 'accepted') b.textContent = 'تمت الموافقة';
    });
  });

  var h = parseInt((location.hash || '').slice(1), 10);
  go(h >= 1 && h <= TOTAL ? h - 1 : 0);
})();
