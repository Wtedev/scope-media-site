/* ============================================================
   SCOPE MEDIA — عارض صور الهويات
   كل عمل هوية قد يحمل عدة لوحات، فالبطاقة تعرض أولاها والعارض يفتح
   بقيتها. الصور تُقرأ من سمات البطاقة نفسها لا من نسخة ثانية للمحتوى.
   ============================================================ */
(() => {
  "use strict";

  const box = document.getElementById("lightbox");
  const cards = [...document.querySelectorAll(".idwork[data-imgs]")];
  if (!box || !cards.length) { box?.remove(); return; }

  const img = document.getElementById("lbxImg");
  const nameEl = document.getElementById("lbxName");
  const countEl = document.getElementById("lbxCount");
  const linkEl = document.getElementById("lbxLink");
  const prevBtn = box.querySelector(".lbx__prev");
  const nextBtn = box.querySelector(".lbx__next");

  let list = [];
  let at = 0;
  let opener = null;

  const rtl = () => document.documentElement.dir !== "ltr";

  function paint() {
    img.src = list[at];
    img.alt = nameEl.textContent || "";
    countEl.textContent = list.length > 1 ? `${at + 1} / ${list.length}` : "";
    const many = list.length > 1;
    prevBtn.hidden = nextBtn.hidden = !many;
    /* الأسهم تتبع اتجاه القراءة: «التالي» يسارًا في العربية ويمينًا في
       الإنجليزية — فنكتب رمزها عند العرض لا في HTML. */
    prevBtn.textContent = rtl() ? "›" : "‹";
    nextBtn.textContent = rtl() ? "‹" : "›";
  }
  const step = (d) => { at = (at + d + list.length) % list.length; paint(); };

  function open(card) {
    list = (card.dataset.imgs || "").split("|").filter(Boolean);
    if (!list.length) return;
    at = 0;
    opener = card;
    nameEl.textContent = card.dataset.name || "";
    const u = card.dataset.link || "";
    linkEl.hidden = !u;
    if (u) linkEl.href = u;
    paint();
    box.hidden = false;
    document.body.classList.add("is-locked");
    void box.offsetWidth;          // يُحسب التخطيط قسرًا ليبدأ الانتقال
    box.classList.add("is-on");
    box.querySelector(".lbx__x").focus({ preventScroll: true });
  }
  function close() {
    box.classList.remove("is-on");
    document.body.classList.remove("is-locked");
    setTimeout(() => { box.hidden = true; img.removeAttribute("src"); }, 300);
    opener?.focus({ preventScroll: true });
  }

  cards.forEach((c) => {
    c.tabIndex = 0;
    c.addEventListener("click", (e) => { e.preventDefault(); open(c); });
    c.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(c); }
    });
  });

  prevBtn.addEventListener("click", () => step(-1));
  nextBtn.addEventListener("click", () => step(1));
  box.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", close));

  document.addEventListener("keydown", (e) => {
    if (box.hidden) return;
    if (e.key === "Escape") return close();
    if (list.length < 2) return;
    /* السهم الأيسر يتقدّم في العربية ويتراجع في الإنجليزية */
    if (e.key === "ArrowLeft") step(rtl() ? 1 : -1);
    if (e.key === "ArrowRight") step(rtl() ? -1 : 1);
  });

  /* سحب بالإصبع على الجوال — العتبة 45px حتى لا يُفهم النقر سحبًا */
  let x0 = null;
  box.addEventListener("touchstart", (e) => { x0 = e.changedTouches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", (e) => {
    if (x0 === null || list.length < 2) return;
    const dx = e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) < 45) return;
    const forward = rtl() ? dx > 0 : dx < 0;
    step(forward ? 1 : -1);
  }, { passive: true });
})();
