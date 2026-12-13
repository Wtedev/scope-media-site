/* ============================================================
   SCOPE MEDIA — لوح التواصل: قلب اللوح + نموذج الطلب
   عند الضغط على «تواصل معنا» ينقلب الجدار الأخضر إلى نموذج،
   يُتحقَّق منه محليًا ثم يُرسَل.
   ------------------------------------------------------------
   ENDPOINT: ضع هنا رابط استقبال الطلبات (API أو خدمة نماذج).
   إن بقي فارغًا يُفتح بريد جاهز الصياغة إلى INBOX كحل احتياطي.
   ============================================================ */
(() => {
  "use strict";

  /* بيانات التواصل تُقرأ من content/site.js (قسم contact) عبر لوحة الإدارة.
     القيم أدناه احتياط فقط إن غاب ملف المحتوى. */
  const CFG = window.SCOPE_CFG || {};
  const PHONE_INTL  = CFG.phoneIntl  || "966555555555";
  const PHONE_LOCAL = CFG.phoneLocal || "055 555 5555";
  const INBOX       = CFG.email      || "info@scopemedia.sa";
  const ENDPOINT    = CFG.endpoint   || "";

  const hasPhone = /^\d{9,15}$/.test(PHONE_INTL) && !/^9665000000/.test(PHONE_INTL);

  // نشر الرقم على كل مواضعه في الصفحة
  document.querySelectorAll("[data-phone]").forEach((el) => (el.textContent = PHONE_LOCAL));
  document.querySelectorAll("[data-tel]").forEach((el) => (el.href = "tel:+" + PHONE_INTL));
  document.querySelectorAll("[data-wa]").forEach((el) => (el.href = "https://wa.me/" + PHONE_INTL));
  if (!hasPhone) document.querySelectorAll("[data-needs-phone]").forEach((el) => el.remove());

  const wall = document.getElementById("wall");
  const form = document.getElementById("contactForm");
  if (!wall || !form) return;

  const openBtn = document.getElementById("flipOpen");
  const closeBtn = document.getElementById("flipClose");
  const front = document.getElementById("wallFront");
  const back = document.getElementById("wallBack");
  const againBtn = document.getElementById("formAgain");
  const servicePicker = form.querySelector("[data-multi]");
  const serviceToggle = servicePicker?.querySelector(".multi-select__toggle");
  const serviceLabel = servicePicker?.querySelector("#multiSelectLabel");
  const serviceInputs = servicePicker ? [...servicePicker.querySelectorAll('input[name="service"]')] : [];

  const T = (s) => (window.SCOPE_T ? window.SCOPE_T(s) : s);

  function updateServices() {
    const chosen = serviceInputs.filter((input) => input.checked);
    if (!serviceLabel) return;
    if (chosen.length === 0) serviceLabel.textContent = T("اختر خدمة أو أكثر");
    else if (chosen.length === 1) serviceLabel.textContent = T(chosen[0].value);
    else serviceLabel.textContent = `${chosen.length} ${T("خدمات محددة")}`;
  }
  // تحديث الملخص عند تبديل اللغة
  addEventListener("scope:lang", () => {
    updateServices();
    /* الإنجليزية أطول أو أقصر — نُعيد القياس بعد أن يستقرّ النص */
    if (wall.classList.contains("is-flipped")) setTimeout(() => syncHeight(true), 60);
  });

  function closeServices() {
    servicePicker?.classList.remove("is-open");
    serviceToggle?.setAttribute("aria-expanded", "false");
  }

  serviceToggle?.addEventListener("click", () => {
    const open = !servicePicker.classList.contains("is-open");
    servicePicker.classList.toggle("is-open", open);
    serviceToggle.setAttribute("aria-expanded", String(open));
  });
  serviceInputs.forEach((input) => input.addEventListener("change", () => {
    if (input.dataset.unspecified !== undefined && input.checked) serviceInputs.forEach((other) => { if (other !== input) other.checked = false; });
    else if (input.checked) serviceInputs.find((other) => other.dataset.unspecified !== undefined).checked = false;
    updateServices();
  }));
  document.addEventListener("click", (e) => { if (servicePicker && !servicePicker.contains(e.target)) closeServices(); });

  /* ---------- القلب ---------- */
  // moveFocus=false عند التهيئة: لا نخطف التركيز عند تحميل الصفحة
  /* ارتفاع اللوح يتبع محتوى الوجه المعروض بدل رقم ثابت في التنسيق.
     الوجهان position:absolute داخل حاوية بارتفاع أدنى مُقدَّر، فإن طال
     النموذج (لغة أطول، رسالة خطأ، خدمة جديدة) قُصّ صامتًا — وقد كان زر
     الإرسال نفسه خارج المنطقة المرئية على الجوال. */
  const innerEl = wall.querySelector(".wall__inner");
  function syncHeight(on) {
    if (!innerEl) return;
    if (!on) { innerEl.style.minHeight = ""; return; }   // الوجه الأمامي يعود لتنسيقه
    const h = Math.ceil(back.scrollHeight) + 4;
    if (h > 0) innerEl.style.minHeight = h + "px";
  }

  function flip(on, moveFocus = true) {
    wall.classList.toggle("is-flipped", on);
    syncHeight(on);
    front.setAttribute("aria-hidden", String(on));
    back.setAttribute("aria-hidden", String(!on));
    // منع التنقّل بالـTab إلى الوجه المخفي
    front.querySelectorAll("button,a").forEach((el) => (el.tabIndex = on ? -1 : 0));
    back.querySelectorAll("input,select,textarea,button").forEach((el) => (el.tabIndex = on ? 0 : -1));
    if (!moveFocus) return;
    if (on) setTimeout(() => {
      const first = [...form.querySelectorAll("input,select,textarea")]
        .find((el) => el.offsetParent !== null && el.type !== "hidden");
      first?.focus({ preventScroll: true });
    }, 620);
    else openBtn.focus({ preventScroll: true });
  }
  flip(false, false);

  let ht;
  addEventListener("resize", () => {
    if (!wall.classList.contains("is-flipped")) return;
    clearTimeout(ht);
    ht = setTimeout(() => syncHeight(true), 180);
  }, { passive: true });

  openBtn.addEventListener("click", () => flip(true));
  closeBtn.addEventListener("click", () => flip(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && wall.classList.contains("is-flipped")) flip(false);
  });

  /* ---------- التحقّق ---------- */
  const setErr = (input, msg) => {
    const field = input.closest(".field");
    field.classList.toggle("is-bad", !!msg);
    field.querySelector(".field__err").textContent = msg || "";
    input.setAttribute("aria-invalid", msg ? "true" : "false");
  };

  // 05XXXXXXXX · 5XXXXXXXX · ‎+9665XXXXXXXX · 009665XXXXXXXX
  const PHONE = /^(?:\+?966|00966|0)?5\d{8}$/;
  const clean = (v) => v.replace(/[\s\-()]/g, "");

  /* رسائل الخطأ تُطيل اللوح، وارتفاعه مقاسٌ لا محسوب — فبلا إعادة قياس
     يُقصّ آخر النموذج وقد يختفي زر الإرسال نفسه خلف الحافة. */
  function validate() {
    const ok = validateNow();
    if (wall.classList.contains("is-flipped")) syncHeight(true);
    return ok;
  }

  function validateNow() {
    let ok = true;
    const name = form.name_ || form.querySelector("#f-name");
    const phone = form.querySelector("#f-phone");
    const email = form.querySelector("#f-email");

    if (!name.value.trim() || name.value.trim().length < 2) {
      setErr(name, T("نحتاج اسمك من فضلك.")); ok = false;
    } else setErr(name, "");

    if (!PHONE.test(clean(phone.value))) {
      setErr(phone, T("أدخل رقم جوال سعودي صحيح — مثال 0512345678.")); ok = false;
    } else setErr(phone, "");

    if (email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) {
      setErr(email, T("تحقّق من صيغة البريد.")); ok = false;
    } else setErr(email, "");

    return ok;
  }

  form.querySelectorAll("input").forEach((i) =>
    i.addEventListener("input", () => {
      if (i.closest(".field").classList.contains("is-bad")) validate();
    })
  );

  /* ---------- الإرسال ---------- */
  function payload() {
    const d = new FormData(form);
    return {
      name: (d.get("name") || "").toString().trim(),
      phone: clean((d.get("phone") || "").toString()),
      email: (d.get("email") || "").toString().trim(),
      service: d.getAll("service").map(String).join("، ") || "غير محدد",
      message: (d.get("message") || "").toString().trim(),
      company: (d.get("company") || "").toString(),   // فخ العناكب
      page: location.href,
    };
  }

  function summary(p) {
    return (
      `طلب جديد من موقع سكوب ميديا\n\n` +
      `الاسم: ${p.name}\n` +
      `الجوال: ${p.phone}\n` +
      `البريد: ${p.email || "—"}\n` +
      `الخدمة: ${p.service}\n\n` +
      `التفاصيل:\n${p.message || "—"}\n`
    );
  }

  const waLink = (p) => `https://wa.me/${PHONE_INTL}?text=${encodeURIComponent(summary(p))}`;

  /* شاشة النجاح — نصّها يختلف بحسب ما إذا وصل الطلب لخادمنا فعلًا */
  const doneTitle = document.getElementById("doneTitle");
  const doneText = document.getElementById("doneText");
  const doneWa = document.getElementById("doneWa");

  function showDone(saved, p) {
    if (doneWa && hasPhone) {
      doneWa.href = waLink(p);
      doneWa.hidden = false;
    }
    if (saved) {
      doneTitle.textContent = T("وصلنا طلبك");
      doneText.textContent = T("شكرًا لك — سنتواصل معك على الرقم الذي تركته خلال يوم عمل واحد.");
    } else {
      /* لم يصل لخادمنا — لا ندّعي وصوله، ونوجّهه لإكمال الإرسال بنفسه */
      doneTitle.textContent = T("خطوة أخيرة");
      doneText.textContent = hasPhone
        ? T("اضغط الزر أدناه ليفتح واتساب برسالتك جاهزة — أرسلها ليصلنا طلبك.")
        : T("راسلنا على البريد أدناه ليصلنا طلبك.");
      if (!hasPhone && doneWa) {
        doneWa.href = `mailto:${INBOX}?subject=${encodeURIComponent("طلب جديد من الموقع — " + p.name)}&body=${encodeURIComponent(summary(p))}`;
        doneWa.querySelector("span").textContent = T("أرسل بالبريد");
        doneWa.removeAttribute("target");
        doneWa.hidden = false;
      }
    }
    wall.classList.add("is-sent");
    syncHeight(true);          // شاشة النجاح أقصر أو أطول من النموذج
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validate()) {
      form.querySelector(".is-bad input")?.focus({ preventScroll: true });
      return;
    }
    const btn = form.querySelector('button[type="submit"]');
    const span = btn.querySelector("span");
    const original = span.textContent;
    btn.disabled = true;
    span.textContent = T("جارٍ الإرسال…");

    const p = payload();
    let saved = false;
    let blocked = "";
    let busy = false;
    try {
      /* ENDPOINT مخصص إن حُدّد في اللوحة، وإلا خدمتنا على نفس النطاق */
      if (!ENDPOINT) throw new Error("no-backend"); /* بدون باكند: يكمل بمسار واتساب */
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(p),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) saved = true;
      /* الاستقبال ممتلئ: لا نردّ الزائر خائبًا — نعرض شاشة واتساب فيصلنا
         طلبه بطريق آخر بدل أن يذهب لمنافس. */
      else if (res.status === 429 && data?.busy) busy = true;
      else if (res.status === 429) blocked = data?.error || T("أرسلت عدة طلبات — انتظر قليلًا ثم حاول مجددًا");
    } catch { /* لا خدمة على هذا النطاق — نكمل بمسار واتساب */ }

    if (busy) { showDone(false, p); btn.disabled = false; span.textContent = original; return; }
    if (blocked) {
      span.textContent = blocked;
      setTimeout(() => (span.textContent = original), 3200);
      btn.disabled = false;
      return;
    }
    showDone(saved, p);
    btn.disabled = false;
    span.textContent = original;
  });

  againBtn.addEventListener("click", () => {
    form.reset();
    updateServices();
    closeServices();
    form.querySelectorAll(".field").forEach((f) => f.classList.remove("is-bad"));
    wall.classList.remove("is-sent");
    form.querySelector("#f-name").focus({ preventScroll: true });
  });
})();
