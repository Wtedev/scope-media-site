/* إضافات: تصنيف الأعمال في قسم واحد + سلايدر العملاء */
(() => {
  "use strict";

  /* ---------- الأعمال: الإبداع / التسويق / الإنتاج المرئي ---------- */
  const work = document.querySelector("#work");
  if (work) {
    work.querySelectorAll(".wgroup").forEach((g) => {
      // مجموعة بلا محتوى بعد العنوان تُحذف هي وزرّها
      if (g.children.length <= 1) {
        work.querySelector(`.wfilter__btn[data-filter="${g.dataset.cat}"]`)?.remove();
        g.remove();
      }
    });
    const btns = [...work.querySelectorAll(".wfilter__btn")];
    btns.forEach((b) => b.addEventListener("click", () => {
      const f = b.dataset.filter;
      btns.forEach((x) => { const on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-selected", String(on)); });
      work.querySelectorAll(".wgroup").forEach((g) => {
        const show = f === "all" || g.dataset.cat === f;
        g.hidden = !show;
        if (show) g.querySelectorAll(".reveal").forEach((e) => e.classList.add("in"));
      });
      work.classList.toggle("is-filtered", f !== "all");
      dispatchEvent(new Event("resize"));   // سلايدر الحملات يعيد قياسه
    }));
  }

  /* ---------- العملاء: سلايدر شعارات متحرك ---------- */
  const grid = document.querySelector(".partner-gallery__grid");
  if (grid) {
    const gal = grid.closest(".partner-gallery");
    const logos = [...grid.querySelectorAll(".partner-logo img")].map((i) => ({ src: i.getAttribute("src"), alt: i.getAttribute("alt") || "" }));
    if (logos.length) {
      const half = Math.ceil(logos.length / 2);
      const rows = [logos.slice(0, half), logos.slice(half)].filter((r) => r.length);
      const item = (l, dup) => `<li class="cslider__item"${dup ? ' aria-hidden="true"' : ""}><img src="${l.src}" alt="${dup ? "" : l.alt}" loading="lazy" decoding="async" /></li>`;
      gal.innerHTML = rows.map((r, k) => {
        const once = r.map((l) => item(l, false)).join("");
        const dup = r.map((l) => item(l, true)).join("");
        // أربع نسخ: الحركة بنصف الطول فتتصل الحلقة بلا فراغ على أي عرض شاشة
        return `<div class="cslider${k ? " cslider--rev" : ""}"><ul class="cslider__track">${once}${dup}${dup}${dup}</ul></div>`;
      }).join("");
      gal.classList.add("partner-gallery--slider");
    }
  }
})();
