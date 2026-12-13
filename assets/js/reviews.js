/* ============================================================
   SCOPE MEDIA — آراء العملاء في الرئيسية
   يجلب المنشور من /api/testimonials (مفتاح مُجمَّع تبنيه اللوحة، قراءة
   واحدة بلا list) ويبني البطاقات. بلا آراء أو بلا خدمة يُحذف القسم كلّه.
   ============================================================ */
(() => {
  "use strict";
  const sec = document.getElementById("reviews");
  const grid = document.getElementById("reviewsGrid");
  if (!sec || !grid) return;

  const T = (s) => (window.SCOPE_T ? window.SCOPE_T(s) : s);
  /* الشهور يدويًا: toLocaleDateString مع ar-SA يُرجع تقويمًا هجريًا */
  const MON_AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  const MON_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.85 5.9 6.45.9-4.7 4.5 1.15 6.4L12 17.4l-5.75 3.1 1.15-6.4-4.7-4.5 6.45-.9z"/></svg>';

  const names = [];   // عناصر الاسم الاحتياطي «عميل» لتبديلها مع اللغة
  const dates = [];

  const monthOf = (ts) => {
    const d = new Date(ts);
    return window.SCOPE_LANG === "en"
      ? `${MON_EN[d.getMonth()]} ${d.getFullYear()}`
      : `${MON_AR[d.getMonth()]} ${d.getFullYear()}`;
  };

  function card(item, i) {
    const c = document.createElement("article");
    /* الظهور بالتتابع بنفس مفردات بقية الموقع (reveal + data-delay) */
    c.className = "rcard reveal";
    if (i % 4) c.dataset.delay = String(i % 4);
    const s = Math.max(0, Math.min(5, parseInt(item.stars, 10) || 0));

    const stars = document.createElement("div");
    stars.className = "rcard__stars";
    stars.setAttribute("aria-label", s + " / 5");
    stars.innerHTML = STAR.repeat(5);
    [...stars.children].forEach((svg, i) => { if (i >= s) svg.classList.add("off"); });

    const text = document.createElement("p");
    text.className = "rcard__text";
    text.textContent = item.comment || "";          // نصّ الزائر — لا HTML أبدًا

    const who = document.createElement("div");
    who.className = "rcard__who";
    const b = document.createElement("b");
    if (item.name) b.textContent = item.name;
    else { b.textContent = T("عميل"); names.push(b); }
    const sp = document.createElement("span");
    const parts = [item.project || ""].filter(Boolean);
    if (item.at) { const d = document.createElement("i"); d.textContent = monthOf(item.at); d.dataset.ts = item.at; dates.push(d); parts.push(d); }
    sp.append(...parts.map((p) => (typeof p === "string" ? document.createTextNode(p) : p)));
    if (parts.length === 2) sp.insertBefore(document.createTextNode(" · "), sp.lastChild);
    who.append(b, sp);

    c.append(stars, text, who);
    return c;
  }

  addEventListener("scope:lang", () => {
    names.forEach((b) => (b.textContent = T("عميل")));
    dates.forEach((d) => (d.textContent = monthOf(+d.dataset.ts)));
  });

  Promise.resolve({ ok: true, items: [] }) /* بدون باكند: لا آراء منشورة (مطابق للموقع الحالي) */
    .then((j) => {
      const items = (j && j.ok && Array.isArray(j.items)) ? j.items.filter((x) => x && x.comment) : [];
      if (!items.length) { sec.remove(); return; }
      items.forEach((it, i) => grid.append(card(it, i)));
      /* رأيان أو رأي واحد لا يملآن ثلاثة أعمدة؛ تضبط الشبكة نفسها بعددها */
      /* واحد أو اثنان يتوسّطان، وأربعة في عمودين (2×2) لئلا يتيم الرابع في صفٍّ وحده */
      grid.dataset.n = [1, 2, 4].includes(items.length) ? String(items.length) : "many";
      sec.hidden = false;
      /* القسم كان مخفيًا وقت الإقلاع، فيُسجّل الآن هو وبطاقاته */
      if (typeof window.SCOPE_REVEAL === "function") window.SCOPE_REVEAL();
      /* شبكة أمان: لو غاب app.js لما ظهرت البطاقات أبدًا (opacity:0) */
      else setTimeout(() => grid.querySelectorAll(".reveal").forEach((e) => e.classList.add("in")), 60);
    })
    .catch(() => sec.remove());
})();
