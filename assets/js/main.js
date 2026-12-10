/* زُلال هوم — صفحة هبوط تجريبية
   سلوك الصفحة: الترويسة، شريط الجوال، الأسئلة، الظهور التدريجي، ونموذج الحجز. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------
     1. الترويسة: ظل خفيف عند التمرير
     ------------------------------------------------------------------ */
  var hdr = document.getElementById('hdr');
  function onScroll() {
    if (!hdr) return;
    hdr.classList.toggle('is-stuck', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------
     2. شريط الجوال السفلي: يظهر بعد الهيرو ويختفي عند النموذج
     ------------------------------------------------------------------ */
  var mbar = document.getElementById('mbar');
  var hero = document.querySelector('.hero');
  var bookSec = document.getElementById('book');
  var formVisible = false;

  function syncBar() {
    if (!mbar) return;
    var passedHero = hero ? window.scrollY > hero.offsetHeight * 0.75 : window.scrollY > 400;
    var show = passedHero && !formVisible;
    mbar.classList.toggle('is-on', show);
    mbar.setAttribute('aria-hidden', show ? 'false' : 'true');
    var link = mbar.querySelector('a');
    if (link) link.tabIndex = show ? 0 : -1;
  }
  window.addEventListener('scroll', syncBar, { passive: true });
  window.addEventListener('resize', syncBar);

  if ('IntersectionObserver' in window && bookSec) {
    new IntersectionObserver(function (entries) {
      formVisible = entries[0].isIntersecting;
      syncBar();
    }, { threshold: 0.16 }).observe(bookSec);
  }
  syncBar();

  /* ------------------------------------------------------------------
     3. الأسئلة الشائعة: فتح وإغلاق مع حركة ارتفاع
     ------------------------------------------------------------------ */
  var faq = document.querySelector('[data-faq]');
  if (faq) {
    var buttons = Array.prototype.slice.call(faq.querySelectorAll('.faq__q'));

    function close(btn) {
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (!panel) return;
      btn.setAttribute('aria-expanded', 'false');
      if (reduceMotion) { panel.hidden = true; return; }
      panel.style.height = panel.scrollHeight + 'px';
      requestAnimationFrame(function () {
        panel.style.transition = 'height .28s cubic-bezier(.22,.61,.36,1), opacity .2s';
        panel.style.height = '0px';
        panel.style.opacity = '0';
      });
      window.setTimeout(function () {
        panel.hidden = true;
        panel.style.cssText = '';
      }, 300);
    }

    function open(btn) {
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (!panel) return;
      btn.setAttribute('aria-expanded', 'true');
      panel.hidden = false;
      if (reduceMotion) return;
      panel.style.height = '0px';
      panel.style.opacity = '0';
      panel.style.overflow = 'hidden';
      requestAnimationFrame(function () {
        panel.style.transition = 'height .3s cubic-bezier(.22,.61,.36,1), opacity .25s';
        panel.style.height = panel.scrollHeight + 'px';
        panel.style.opacity = '1';
      });
      window.setTimeout(function () {
        panel.style.height = 'auto';
        panel.style.opacity = '1';
      }, 320);
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var isOpen = btn.getAttribute('aria-expanded') === 'true';
        buttons.forEach(function (other) {
          if (other !== btn && other.getAttribute('aria-expanded') === 'true') close(other);
        });
        if (isOpen) close(btn); else open(btn);
      });
    });
  }

  /* ------------------------------------------------------------------
     4. الظهور التدريجي للعناصر
     ------------------------------------------------------------------ */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var targets = document.querySelectorAll(
      '.sec__head, .split > *, .specs, .duo > *, .offer > *, .concerns > *, .faq__item, .book__copy, .book__panel, .close__in > *'
    );
    var list = Array.prototype.slice.call(targets);

    function showAll() {
      list.forEach(function (t) { t.classList.add('is-in'); });
    }

    if (!('IntersectionObserver' in window)) {
      showAll();
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        });
      }, { rootMargin: '0px 0px 6% 0px', threshold: 0.01 });

      list.forEach(function (t) {
        t.setAttribute('data-reveal', '');
        io.observe(t);
      });

      // شبكة أمان: لا يبقى أي عنصر مخفيًا إن لم يعمل المراقب كما يجب
      window.setTimeout(showAll, 2500);
    }
  }

  /* ------------------------------------------------------------------
     5. نموذج الحجز: تحقّق حقيقي + محاكاة إرسال + حالة نجاح
     ------------------------------------------------------------------ */
  var form = document.getElementById('lead-form');
  var done = document.getElementById('lead-done');
  var submitBtn = document.getElementById('submit-btn');
  var resetBtn = document.getElementById('reset-form');

  if (!form || !done) return;

  var F = {
    name: { el: document.getElementById('f-name'), err: document.getElementById('e-name') },
    phone: { el: document.getElementById('f-phone'), err: document.getElementById('e-phone') },
    area: { el: document.getElementById('f-area'), err: document.getElementById('e-area') },
    address: { el: document.getElementById('f-address'), err: document.getElementById('e-address') },
    consent: { el: document.getElementById('f-consent'), err: document.getElementById('e-consent') }
  };

  var ARABIC_LETTER = /[\u0621-\u064A\u0660-\u0669]/;

  function showError(key, msg) {
    var f = F[key];
    if (!f) return;
    f.err.textContent = msg;
    f.err.hidden = false;
    var field = f.el.closest('.field');
    if (field) field.classList.add('is-invalid');
    f.el.setAttribute('aria-invalid', 'true');
  }

  function clearError(key) {
    var f = F[key];
    if (!f) return;
    f.err.hidden = true;
    f.err.textContent = '';
    var field = f.el.closest('.field');
    if (field) field.classList.remove('is-invalid');
    f.el.removeAttribute('aria-invalid');
  }

  // يقبل 01012345678 أو 0101 234 5678 أو +201012345678
  function normalizePhone(raw) {
    var v = String(raw || '').replace(/[\s\-().]/g, '');
    if (v.indexOf('+20') === 0) v = '0' + v.slice(3);
    else if (v.indexOf('0020') === 0) v = '0' + v.slice(4);
    else if (/^1[0125]\d{8}$/.test(v)) v = '0' + v;
    return v;
  }

  function validPhone(raw) {
    return /^01[0125]\d{8}$/.test(normalizePhone(raw));
  }

  function check(key) {
    var v = F[key].el.value;
    switch (key) {
      case 'name':
        if (!v.trim()) return 'اكتب اسمك حتى نعرف بمن نتحدث.';
        if (v.trim().length < 3) return 'الاسم قصير جدًا، اكتب الاسم كما تحب أن نناديك به.';
        if (!ARABIC_LETTER.test(v) && !/[A-Za-z\u0600-\u06FF]/.test(v)) return 'اكتب الاسم بحروف، لا أرقام فقط.';
        return '';
      case 'phone':
        if (!v.trim()) return 'نحتاج رقم موبايل للتواصل.';
        if (!validPhone(v)) return 'الرقم غير صحيح. اكتب 11 خانة تبدأ بـ 010 أو 011 أو 012 أو 015.';
        return '';
      case 'area':
        if (!v) return 'اختر المحافظة لنعرف إن كانت داخل نطاق الزيارة.';
        return '';
      case 'address':
        if (!v.trim()) return 'اكتب المنطقة أو أقرب شارع، والعنوان التفصيلي عند المكالمة.';
        if (v.trim().length < 4) return 'العنوان قصير جدًا. اكتب المنطقة على الأقل.';
        return '';
      case 'consent':
        if (!F.consent.el.checked) return 'نحتاج موافقتك على الاتصال لتحديد الموعد.';
        return '';
    }
    return '';
  }

  var order = ['name', 'phone', 'area', 'address', 'consent'];

  function validateAll() {
    var firstBad = null;
    order.forEach(function (key) {
      var msg = check(key);
      if (msg) {
        showError(key, msg);
        if (!firstBad) firstBad = key;
      } else {
        clearError(key);
      }
    });
    return firstBad;
  }

  // تحقّق فوري بعد أن يترك المستخدم الحقل، ثم عند كل تعديل
  order.forEach(function (key) {
    var el = F[key].el;
    var touched = false;
    el.addEventListener('blur', function () {
      touched = true;
      var msg = check(key);
      if (msg) showError(key, msg); else clearError(key);
    });
    el.addEventListener('input', function () {
      if (!touched) return;
      var msg = check(key);
      if (msg) showError(key, msg); else clearError(key);
    });
    el.addEventListener('change', function () {
      var msg = check(key);
      if (msg) showError(key, msg); else clearError(key);
    });
  });

  function makeRef() {
    var n = Math.floor(100000 + Math.random() * 899999);
    return 'ZL-' + n;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = validateAll();
    if (bad) {
      F[bad].el.focus({ preventScroll: true });
      F[bad].el.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
      return;
    }

    var name = F.name.el.value.trim();
    var phone = normalizePhone(F.phone.el.value);

    submitBtn.classList.add('is-busy');
    submitBtn.setAttribute('aria-disabled', 'true');

    // محاكاة نداء الشبكة — لا يُرسل أي شيء إلى أي جهة
    window.setTimeout(function () {
      submitBtn.classList.remove('is-busy');
      submitBtn.removeAttribute('aria-disabled');

      document.getElementById('done-name').textContent = name.split(/\s+/)[0];
      document.getElementById('done-phone').textContent = phone;
      document.getElementById('done-ref').textContent = makeRef();

      form.hidden = true;
      done.hidden = false;
      done.focus({ preventScroll: true });
      done.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
    }, 1100);
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      form.reset();
      order.forEach(clearError);
      done.hidden = true;
      form.hidden = false;
      F.name.el.focus({ preventScroll: true });
      form.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }
  /* ------------------------------------------------------------------
     8. شريط الملاحظة التجريبية: يبقى مخفيًا بقية الزيارة بعد إغلاقه
     ------------------------------------------------------------------ */
  var dnote = document.getElementById('dnote');
  var dnoteX = document.getElementById('dnoteX');
  if (dnote && dnoteX) {
    dnoteX.addEventListener('click', function () {
      dnote.hidden = true;
      document.documentElement.classList.add('dnote-off');
      try { sessionStorage.setItem('zulal-demo-note', 'off'); } catch (e) {}
    });
  }
})();

/* ---------------------------------------------------------------
   شريط التنبيه يبقى مثبتًا أثناء التمرير: نقيس ارتفاعه ليجلس
   الترويسة تحته مباشرة بدل أن تختفي أو تتغطى.
   --------------------------------------------------------------- */
(function () {
  function sync() {
    var b = document.querySelector('.demo-bar, .demo-ribbon');
    if (!b) return;
    document.documentElement.style.setProperty('--demo-h', b.offsetHeight + 'px');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync);
  else sync();
  window.addEventListener('load', sync);
  window.addEventListener('resize', sync);
})();
