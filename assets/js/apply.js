/* ============================================================
   SCOPE MEDIA — التقديم على الإعلانات
   زر أي إعلان يفتح نافذة منبثقة فيها نموذجه، لا ينزل بالزائر إلى
   لوح التواصل. حقول النموذج تُبنى من المحفوظ في اللوحة، ولكل إعلان
   حقوله. الإعلان الذي لا حقول له يعرض نموذجًا افتراضيًا مختصرًا.
   الإرسال يمرّ على /api/contact نفسه، فيرث حدود الإغراق والإشعار
   وسجلّ الطلبات — بلا مسار خلفيّ ثانٍ يُصان.
   ============================================================ */
(() => {
  "use strict";

  const modal = document.getElementById("applyModal");
  const triggers = [...document.querySelectorAll(".promo__btn[data-source]")];
  if (!modal || !triggers.length) { modal?.remove(); return; }

  const C = window.SCOPE_CONTENT || {};
  const PROMOS = Array.isArray(C.promos) ? C.promos : (C.promo ? [C.promo] : []);

  const CFG = window.SCOPE_CFG || {};
  const PHONE_INTL = CFG.phoneIntl || "";
  const INBOX = CFG.email || "info@scopemedia.sa";
  const ENDPOINT = CFG.endpoint || "";
  const hasPhone = /^\d{9,15}$/.test(PHONE_INTL);

  const T = (s) => (window.SCOPE_T ? window.SCOPE_T(s) : s);
  const pick = (o) => { const a = o?.ar || ""; return a ? T(a) : (o?.en || ""); };
  const key = (o) => o?.ar || o?.en || "";

  const form = document.getElementById("applyForm");
  const panel = modal.querySelector(".modal__panel");
  const titleEl = document.getElementById("applyTitle");
  const subEl = document.getElementById("applySub");
  const doneWa = document.getElementById("applyDoneWa");
  const doneTitle = document.getElementById("applyDoneTitle");
  const doneText = document.getElementById("applyDoneText");
  const actions = form.querySelector(".form__actions");

  /* نموذج مختصر للإعلان الذي لم تُبنَ له حقول — أفضل من نافذة فارغة */
  const DEFAULT_FIELDS = [
    { type: "text",  role: "name",  req: true,  label: { ar: "الاسم", en: "Name" }, ph: { ar: "اسمك أو اسم الجهة", en: "Your name" } },
    { type: "phone", role: "phone", req: true,  label: { ar: "رقم الجوال", en: "Mobile number" }, ph: { ar: "05XXXXXXXX", en: "05XXXXXXXX" } },
    { type: "email", role: "email", req: false, label: { ar: "البريد الإلكتروني", en: "Email" }, ph: { ar: "name@company.com", en: "name@company.com" } },
    { type: "long",  role: "",      req: false, full: true, label: { ar: "تفاصيل إضافية", en: "More details" }, ph: { ar: "اكتب باختصار…", en: "Tell us briefly…" } },
  ];

  const SIMPLE = {
    text:   { tag: "input",    attrs: { type: "text" } },
    number: { tag: "input",    attrs: { type: "number", inputmode: "numeric", dir: "ltr" } },
    email:  { tag: "input",    attrs: { type: "email", dir: "ltr", autocomplete: "email" } },
    phone:  { tag: "input",    attrs: { type: "tel", inputmode: "tel", dir: "ltr", autocomplete: "tel" } },
    date:   { tag: "input",    attrs: { type: "date", dir: "ltr" } },
    long:   { tag: "textarea", attrs: { rows: "3" } },
  };

  const PHONE = /^(?:\+?966|00966|0)?5\d{8}$/;
  const MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const clean = (v) => v.replace(/[\s\-()]/g, "");

  let FIELDS = [];
  let dyn = [];            // عناصر .field بترتيب FIELDS
  let source = "";
  let promoIdx = -1;
  let opener = null;       // الزر الذي فتح النافذة — يعود إليه التركيز

  /* ---------- بناء حقل ---------- */
  function buildField(f, i) {
    const w = document.createElement("div");
    const wide = f.full || f.type === "long" || f.type === "checks";
    w.className = "field field--dyn" + (wide ? " field--full" : "");
    const id = "af-" + i;

    const label = document.createElement("label");
    label.textContent = pick(f.label);
    if (f.req) { const b = document.createElement("b"); b.textContent = " *"; label.append(b); }
    w.append(label);

    if (f.type === "select" || f.type === "checks") {
      /* المجموعة لا تُربط بـfor، فنستعمل aria-labelledby بدلها */
      label.id = id + "-l";
      const opts = (f.options || []).filter((o) => o?.ar || o?.en);
      if (f.type === "select") {
        const sel = document.createElement("select");
        sel.id = id;
        sel.setAttribute("aria-labelledby", label.id);
        const first = document.createElement("option");
        first.value = ""; first.textContent = T("اختر…");
        sel.append(first);
        opts.forEach((o) => {
          const op = document.createElement("option");
          op.value = key(o); op.textContent = pick(o);
          sel.append(op);
        });
        sel.addEventListener("change", () => { if (w.classList.contains("is-bad")) checkField(f, w); });
        w.append(sel);
      } else {
        const box = document.createElement("div");
        box.className = "opts";
        box.setAttribute("role", "group");
        box.setAttribute("aria-labelledby", label.id);
        opts.forEach((o, j) => {
          const l = document.createElement("label");
          const inp = document.createElement("input");
          inp.type = "checkbox"; inp.name = id; inp.value = key(o); inp.id = id + "-" + j;
          inp.addEventListener("change", () => { if (w.classList.contains("is-bad")) checkField(f, w); });
          const sp = document.createElement("span");
          sp.textContent = pick(o);
          l.append(inp, sp);
          box.append(l);
        });
        w.append(box);
      }
    } else {
      const spec = SIMPLE[f.type] || SIMPLE.text;
      const el = document.createElement(spec.tag);
      Object.entries(spec.attrs).forEach(([k, v]) => el.setAttribute(k, v));
      el.id = id;
      label.htmlFor = id;
      const ph = pick(f.ph);
      if (ph) el.placeholder = ph;
      el.addEventListener("input", () => { if (w.classList.contains("is-bad")) checkField(f, w); });
      w.append(el);
    }

    const err = document.createElement("small");
    err.className = "field__err";
    w.append(err);
    return w;
  }

  function buildForm() {
    dyn.splice(0).forEach((w) => w.remove());
    FIELDS.forEach((f, i) => {
      const w = buildField(f, i);
      form.insertBefore(w, actions);
      dyn.push(w);
    });
  }

  /* تبديل اللغة يعيد كتابة النصوص فقط — القيم المكتوبة تبقى كما هي */
  function relabel() {
    if (!dyn.length) return;
    titleEl.textContent = T(source);
    dyn.forEach((w, i) => {
      const f = FIELDS[i];
      const label = w.querySelector("label");
      label.textContent = pick(f.label);
      if (f.req) { const b = document.createElement("b"); b.textContent = " *"; label.append(b); }
      const sel = w.querySelector("select");
      const opts = (f.options || []).filter((o) => o?.ar || o?.en);
      if (sel) {
        sel.options[0].textContent = T("اختر…");
        opts.forEach((o, j) => { if (sel.options[j + 1]) sel.options[j + 1].textContent = pick(o); });
      }
      w.querySelectorAll(".opts span").forEach((sp, j) => { if (opts[j]) sp.textContent = pick(opts[j]); });
      const inp = w.querySelector("input:not([type=checkbox]),textarea");
      if (inp) { const ph = pick(f.ph); if (ph) inp.placeholder = ph; }
    });
  }
  addEventListener("scope:lang", relabel);

  /* ---------- القيم والتحقّق ---------- */
  function fieldValue(f, w) {
    if (f.type === "checks") return [...w.querySelectorAll("input:checked")].map((i) => i.value).join("، ");
    const el = w.querySelector("select,input,textarea");
    return el ? el.value.trim() : "";
  }
  const roleValue = (role) => {
    const i = FIELDS.findIndex((f) => f.role === role);
    return i < 0 || !dyn[i] ? "" : fieldValue(FIELDS[i], dyn[i]);
  };

  function checkField(f, w) {
    const v = fieldValue(f, w);
    let msg = "";
    if (f.req && !v) msg = T("هذا الحقل مطلوب");
    else if (v && f.type === "phone" && !PHONE.test(clean(v))) msg = T("أدخل رقم جوال سعودي صحيح، مثل 0512345678.");
    else if (v && f.type === "email" && !MAIL.test(v)) msg = T("تحقّق من صيغة البريد.");
    else if (v && f.type === "number" && !/^-?\d+(\.\d+)?$/.test(v)) msg = T("أدخل رقمًا صحيحًا");
    w.classList.toggle("is-bad", !!msg);
    w.querySelector(".field__err").textContent = msg;
    return !msg;
  }
  function validate() {
    let ok = true;
    FIELDS.forEach((f, i) => { if (dyn[i] && !checkField(f, dyn[i])) ok = false; });
    return ok;
  }

  /* ---------- فتح وإغلاق ---------- */
  function open(name, idx, trigger) {
    source = name || "";
    promoIdx = idx;
    const own = PROMOS[idx]?.form?.fields;
    FIELDS = (Array.isArray(own) ? own.filter((f) => f && (f.label?.ar || f.label?.en)) : []);
    if (!FIELDS.length) FIELDS = DEFAULT_FIELDS;

    opener = trigger || null;
    titleEl.textContent = T(source);
    const sub = pick(PROMOS[idx]?.note);
    subEl.hidden = !sub;
    if (sub) subEl.textContent = sub;

    modal.classList.remove("is-sent");
    form.reset();
    buildForm();

    modal.hidden = false;
    document.body.classList.add("is-locked");
    /* التخطيط يُحسب قسرًا قبل إضافة الصنف ليبدأ الانتقال من حالته الأولى.
       لا نعتمد على requestAnimationFrame: في التبويب المخفي أو حين يتوقف
       المتصفّح عن رسم الإطارات لا يُستدعى أبدًا — فتبقى النافذة شفافة. */
    void modal.offsetWidth;
    modal.classList.add("is-on");
    setTimeout(() => panel.querySelector("input,select,textarea")?.focus({ preventScroll: true }), 260);
  }

  function close() {
    modal.classList.remove("is-on");
    document.body.classList.remove("is-locked");
    setTimeout(() => { modal.hidden = true; }, 320);
    opener?.focus({ preventScroll: true });
    /* الرابط المنشور يحمل ?apply=… — نزيله بعد الإغلاق فلا تعود النافذة
       بالتحديث أو بزرّ الرجوع، ويبقى الرابط الأصلي صالحًا لمن يفتحه. */
    const u = new URL(location.href);
    if (u.searchParams.has("apply")) {
      u.searchParams.delete("apply");
      history.replaceState(null, "", u.pathname + u.search + u.hash);
    }
  }

  triggers.forEach((b) => b.addEventListener("click", (e) => {
    e.preventDefault();
    open(b.dataset.source, parseInt(b.dataset.promo, 10) || 0, b);
  }));
  document.getElementById("applyClose").addEventListener("click", close);
  document.getElementById("applyDoneClose").addEventListener("click", close);
  modal.querySelector("[data-close]").addEventListener("click", close);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) close();
    /* حبس التنقّل داخل النافذة: بدونه يتنقّل Tab إلى الصفحة خلفها */
    if (e.key === "Tab" && !modal.hidden) {
      const f = [...panel.querySelectorAll("a[href],button,input,select,textarea")]
        .filter((el) => !el.disabled && el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- رابط مباشر للنشر ----------
     ‎?apply=<الرابط المختصر> أو رقم الإعلان — يفتح نافذة تقديمه فور فتح
     الصفحة. يُنتظر انتهاء شاشة التحميل أولًا: هي فوق كل شيء، ولو فُتحت
     النافذة قبلها لظهرت خلفها، ثم إن bootDone يرفع قفل التمرير الذي
     نضعه نحن. */
  function whenReady(fn) {
    const l = document.getElementById("loader");
    if (!l || l.classList.contains("done")) return fn();
    let fired = false;
    const go = () => { if (fired) return; fired = true; mo.disconnect(); setTimeout(fn, 420); };
    const mo = new MutationObserver(() => { if (l.classList.contains("done")) go(); });
    mo.observe(l, { attributes: true, attributeFilter: ["class"] });
    setTimeout(go, 6000);   // حارس: لا يبقى الرابط بلا استجابة لو تعطّل المحمِّل
  }

  (function fromUrl() {
    const raw = new URLSearchParams(location.search).get("apply");
    if (!raw) return;
    const wanted = raw.trim().toLowerCase();
    if (!wanted) return;
    let idx = PROMOS.findIndex((p) => String(p?.slug || "").trim().toLowerCase() === wanted);
    if (idx < 0 && /^\d+$/.test(wanted)) idx = parseInt(wanted, 10) - 1;
    /* زرُّ الإعلان لا يوجد إن كان مُطفأً أو منتهيًا أو يفتح رابطًا خارجيًا */
    const btn = triggers.find((b) => (parseInt(b.dataset.promo, 10) || 0) === idx);
    if (!btn) return;
    whenReady(() => {
      btn.closest(".promo__card")?.scrollIntoView({ behavior: "smooth", block: "center" });
      open(btn.dataset.source, idx, btn);
    });
  })();

  /* ---------- الإرسال ---------- */
  function payload() {
    const custom = FIELDS.map((f, i) => ({ k: key(f.label), v: dyn[i] ? fieldValue(f, dyn[i]) : "" }));
    let name = roleValue("name");
    /* بلا حقل اسم، أول إجابة قصيرة تكفي لتمييز الطلب في اللوحة */
    if (!name) name = (custom.find((c) => c.v && c.v.length <= 60)?.v || "").trim();
    return {
      name,
      phone: clean(roleValue("phone")),
      email: roleValue("email"),
      source,
      promoIndex: promoIdx,
      custom,
      company: (new FormData(form).get("company") || "").toString(),   // فخ العناكب
      page: location.href,
    };
  }

  const summary = (p) =>
    `طلب تقديم على «${p.source}» — موقع سكوب ميديا\n\n` +
    p.custom.map((c) => `${c.k}: ${c.v || "—"}`).join("\n") + "\n";

  function showDone(saved, p) {
    if (doneWa && hasPhone) {
      doneWa.href = `https://wa.me/${PHONE_INTL}?text=${encodeURIComponent(summary(p))}`;
      doneWa.hidden = false;
    }
    if (saved) {
      doneTitle.textContent = T("وصلنا طلب تقديمك");
      doneText.textContent = T("شكرًا لك. سنتواصل معك على الرقم الذي تركته خلال يوم عمل واحد.");
    } else {
      /* لم يصل لخادمنا — لا ندّعي وصوله، ونوجّهه لإكمال الإرسال بنفسه */
      doneTitle.textContent = T("خطوة أخيرة");
      doneText.textContent = hasPhone
        ? T("اضغط الزر أدناه ليفتح واتساب برسالتك جاهزة، ثم أرسلها ليصلنا طلبك.")
        : T("راسلنا على البريد أدناه ليصلنا طلبك.");
      if (!hasPhone && doneWa) {
        doneWa.href = `mailto:${INBOX}?subject=${encodeURIComponent("تقديم من الموقع: " + p.name)}&body=${encodeURIComponent(summary(p))}`;
        doneWa.querySelector("span").textContent = T("أرسل بالبريد");
        doneWa.removeAttribute("target");
        doneWa.hidden = false;
      }
    }
    modal.classList.add("is-sent");
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validate()) {
      form.querySelector(".is-bad input,.is-bad select,.is-bad textarea")?.focus({ preventScroll: true });
      return;
    }
    const btn = form.querySelector('button[type="submit"]');
    const span = btn.querySelector("span");
    const original = span.textContent;
    btn.disabled = true;
    span.textContent = T("جارٍ الإرسال…");

    const p = payload();
    let saved = false, busy = false, blocked = "";
    try {
      if (!ENDPOINT) throw new Error("no-backend"); /* بدون باكند: يكمل بمسار واتساب */
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(p),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) saved = true;
      else if (res.status === 429 && data?.busy) busy = true;
      else blocked = data?.error || "";
    } catch { /* لا خدمة على هذا النطاق — نكمل بمسار واتساب */ }

    btn.disabled = false;
    span.textContent = original;
    /* رسالة الخادم قد تسمّي حقلًا بعينه، فعرضها أنفع من شاشة نجاح كاذبة */
    if (blocked) {
      span.textContent = blocked.slice(0, 60);
      setTimeout(() => (span.textContent = original), 3600);
      return;
    }
    showDone(saved && !busy, p);
  });
})();
