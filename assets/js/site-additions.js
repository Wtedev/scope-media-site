/* إضافات: تصنيف الأعمال في قسم واحد + سلايدر العملاء */
(() => {
  "use strict";

  /* ---------- الأعمال: الإبداع / التسويق / الإنتاج المرئي ---------- */
  const work = document.querySelector("#work");
  if (work) {
    const esc = (t) => String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const card = (o) => `<a class="wcard wcard--${o.kind} reveal" ${o.attrs}>
      <div class="wcard__media">${o.media}</div>
      <div class="wcard__foot"><b>${esc(o.title)}</b><span>${esc(o.sub)}</span></div></a>`;
    const groupOf = (cat) => work.querySelector(`.wgroup[data-cat="${cat}"]`);
    const afterHead = (g, el) => g.querySelector(".wgroup__head").after(el);

    /* الإنتاج المرئي: «بنتي السنعة» تصير كارت أول بين بقية الأعمال */
    const prod = groupOf("production");
    const feat = prod?.querySelector(".feature");
    const pgrid = prod?.querySelector(".grid-work");
    if (feat && pgrid) {
      const a = feat.querySelector(".feature__media");
      const img = feat.querySelector(".feature__preview");
      const kind = feat.querySelector(".feature__kind")?.textContent.trim() || "";
      pgrid.insertAdjacentHTML("afterbegin", card({
        kind: "feature",
        attrs: `href="${esc(a?.href)}" target="_blank" rel="noopener" data-cursor="شاهد"`,
        media: `<img src="${esc(img?.getAttribute("src"))}" alt="${esc(img?.alt)}" loading="lazy" decoding="async" /><span class="play play--sm"><i></i></span><span class="wcard__badge"><b>30</b><i>حلقة على شاهد</i></span>`,
        title: feat.querySelector("h3")?.textContent.trim(),
        sub: kind + " — موسم كامل",
      }));
      feat.remove();
    }

    /* التسويق: كل حملة كارت، والقصة كاملة في نافذة منبثقة */
    const mkt = groupOf("marketing");
    const stories = mkt ? [...mkt.querySelectorAll(".success-story")] : [];
    if (stories.length) {
      const grid = document.createElement("div");
      grid.className = "grid-work grid-work--cases";
      grid.innerHTML = stories.map((st, i) => {
        const img = st.querySelector(".success-story__image");
        const b = st.querySelector(".success-story__badge b")?.textContent.trim();
        const bi = st.querySelector(".success-story__badge i")?.textContent.trim();
        const h = st.querySelector("h3");
        return card({
          kind: "case",
          attrs: `href="#case-${i + 1}" data-case="${i}" data-cursor="القصة" data-client="${esc(st.querySelector(".success-story__meta p")?.textContent.trim())}"`,
          media: `<img src="${esc(img?.getAttribute("src"))}" alt="${esc(img?.alt)}" loading="lazy" decoding="async" />${b ? `<span class="wcard__badge"><b>${esc(b)}</b><i>${esc(bi)}</i></span>` : ""}`,
          title: h ? h.innerText.replace(/\s+/g, " ").trim() : "",
          sub: st.querySelector(".success-story__meta p")?.textContent.trim(),
        });
      }).join("");
      afterHead(mkt, grid);
      mkt.querySelector(".success-stories")?.classList.add("is-source");

      const modal = document.createElement("div");
      modal.className = "case-modal"; modal.hidden = true;
      modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true"); modal.setAttribute("aria-label", "قصة الحملة");
      modal.innerHTML = `<button class="case-modal__backdrop" type="button" aria-label="إغلاق"></button>
        <div class="case-modal__panel"><button class="case-modal__close" type="button" aria-label="إغلاق">×</button><div class="case-modal__body"></div></div>`;
      document.body.append(modal);
      const body = modal.querySelector(".case-modal__body");
      let opener = null;
      const close = () => { modal.classList.remove("is-open"); document.body.classList.remove("case-is-open"); setTimeout(() => (modal.hidden = true), 320); opener?.focus({ preventScroll: true }); };
      work.addEventListener("click", (e) => {
        const a = e.target.closest("[data-case]"); if (!a) return;
        e.preventDefault(); opener = a;
        const st = stories[+a.dataset.case].cloneNode(true);
        st.classList.remove("reveal"); st.classList.add("in");
        st.querySelectorAll(".reveal").forEach((x) => x.classList.add("in"));
        body.replaceChildren(st);
        modal.hidden = false; void modal.offsetWidth; modal.classList.add("is-open");
        document.body.classList.add("case-is-open");
        modal.querySelector(".case-modal__close").focus({ preventScroll: true });
      });
      modal.querySelectorAll(".case-modal__backdrop, .case-modal__close").forEach((b) => b.addEventListener("click", close));
      addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) close(); });
    }

    /* الإبداع: أعمال الهويات إن وُجدت، وإلا كاردات مؤقتة حتى تُضاف الأعمال */
    const cre = groupOf("creative");
    if (cre) {
      cre.querySelector(".brand-cases--identity")?.remove();
      const idGrid = cre.querySelector("#identityGrid");
      if (!idGrid || !idGrid.children.length) {
        const grid = document.createElement("div");
        grid.className = "grid-work grid-work--creative";
        const icon = "assets/img/brand/scope-media-icon-white.svg";
        grid.innerHTML = [["هوية بصرية", "الهوية والنظام البصري"], ["تصاميم السوشال ميديا", "محتوى بصري للمنصات"], ["ملف تعريفي", "الملفات التعريفية والعروض"]]
          .map(([t, s]) => card({
            kind: "soon",
            attrs: `href="#work" aria-disabled="true" tabindex="-1"`,
            media: `<span class="wcard__ph"><img src="${icon}" alt="" aria-hidden="true" /></span><span class="wcard__badge wcard__badge--soon"><i>قريبًا</i></span>`,
            title: t, sub: s,
          })).join("");
        afterHead(cre, grid);
        work.addEventListener("click", (e) => { if (e.target.closest(".wcard--soon")) e.preventDefault(); });
      }
    }

    /* ---------- تجربة الكارد: نوع العمل + إجراء واضح دائم الظهور ---------- */
    const CTA = { case: "اقرأ القصة", soon: "قريبًا", feature: "شاهد على شاهد", video: "شاهد العمل" };
    work.querySelectorAll(".wgroup").forEach((g) => {
      const cat = g.dataset.cat;
      const cards = g.querySelectorAll(".wcard");
      cards.forEach((c) => {
        if (c.dataset.ux) return; c.dataset.ux = "1";
        const kind = c.classList.contains("wcard--case") ? "case" : c.classList.contains("wcard--soon") ? "soon"
          : c.classList.contains("wcard--feature") ? "feature" : "video";
        const sub = c.querySelector(".wcard__foot span");
        let type = "";
        if (kind === "case") type = "حملة تسويقية";
        else if (kind === "soon") type = "إبداع";
        else if (sub) { const t = sub.textContent.split("—")[0].trim(); type = t; const rest = sub.textContent.split("—").slice(1).join("—").trim(); if (rest) sub.textContent = rest; }
        const media = c.querySelector(".wcard__media");
        c.querySelector(".wcard__foot")?.insertAdjacentHTML("beforeend", `<span class="wcard__cta"><em>${CTA[kind]}</em><i aria-hidden="true"></i></span>`);
        /* نوع الخدمة + السنة فوق الصورة، وشعار العميل أسفل — من content/site.js (workMeta) */
        const META = (window.SCOPE_CONTENT && window.SCOPE_CONTENT.workMeta) || {};
        const ttl = c.querySelector(".wcard__foot b")?.textContent.trim() || "";
        const subTxt = (sub?.textContent || "") + " " + (c.dataset.client || "");
        const key = META[ttl] ? ttl : Object.keys(META).find((k) => k[0] !== "_" && subTxt.includes(k));
        const m = (key && META[key]) || {};
        const service = m.service || type;
        if (media) {
          if (service) media.insertAdjacentHTML("beforeend", `<span class="wcard__type">${service}</span>`);
          if (m.year) media.insertAdjacentHTML("beforeend", `<span class="wcard__year">${m.year}</span>`);
        }
        const client = m.client || c.dataset.client?.split("·")[0].trim() || "";
        if (m.logo || client) {
          c.querySelector(".wcard__foot").insertAdjacentHTML("afterbegin",
            `<div class="wcard__meta">${m.logo ? `<img class="wcard__logo" src="${m.logo}" alt="${client}" loading="lazy" />` : `<span class="wcard__client">${client}</span>`}</div>`);
        }
        c.classList.add("wcard--ux");
      });
      const head = g.querySelector(".wgroup__head");
      if (head && cards.length && !head.querySelector(".wgroup__count")) {
        const n = cards.length, soon = g.querySelector(".wcard--soon");
        head.querySelector("h3").insertAdjacentHTML("afterend", `<span class="wgroup__count">${soon ? "قريبًا" : n + (n > 2 && n < 11 ? " أعمال" : " عمل")}</span>`);
      }
    });

    if (typeof window.SCOPE_REVEAL === "function") window.SCOPE_REVEAL();
    else work.querySelectorAll(".wcard.reveal").forEach((e) => e.classList.add("in"));

    /* ---------- سلايدر واحد لكل الأعمال، والتبويبات تصفّيه ---------- */
    const groups = [...work.querySelectorAll(".wgroup")];
    const all = groups.flatMap((g) => [...g.querySelectorAll(".wgroup .wcard")].map((c) => { c.dataset.cat = g.dataset.cat; return c; }));
    const filter = work.querySelector(".wfilter");
    const bar = document.createElement("div"); bar.className = "wbar";
    filter.before(bar); bar.append(filter);
    bar.insertAdjacentHTML("beforeend", `<div class="wslider__nav">
      <button class="wslider__btn" type="button" data-dir="prev" aria-label="السابق"><span aria-hidden="true">→</span></button>
      <button class="wslider__btn" type="button" data-dir="next" aria-label="التالي"><span aria-hidden="true">←</span></button></div>`);
    const slider = document.createElement("div"); slider.className = "wslider";
    slider.innerHTML = `<div class="wslider__track" tabindex="0" aria-label="الأعمال"></div>`;
    const track = slider.firstElementChild;
    all.forEach((c) => track.append(c));
    bar.after(slider);
    // المصادر (قصص الحملات ومعرض الهويات) تبقى مخفية في الصفحة
    const src = document.createElement("div"); src.className = "wsources"; src.hidden = true;
    groups.forEach((g) => { g.querySelectorAll(".success-stories, #identityGrid").forEach((x) => src.append(x)); g.remove(); });
    slider.after(src);
    // تبويب بلا أعمال يُحذف
    work.querySelectorAll(".wfilter__btn").forEach((b) => {
      const f = b.dataset.filter;
      if (f !== "all" && !all.some((c) => c.dataset.cat === f)) b.remove();
    });
    const btns = [...work.querySelectorAll(".wfilter__btn")];
    const prev = bar.querySelector('[data-dir="prev"]'), next = bar.querySelector('[data-dir="next"]');
    const step = () => { const c = track.querySelector(".wcard:not([hidden])"); return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 20) : 300; };
    const edges = () => {
      const max = track.scrollWidth - track.clientWidth, pos = Math.abs(track.scrollLeft);
      prev.disabled = pos < 4; next.disabled = pos > max - 4;
    };
    // في RTL يتحرك «التالي» نحو اليسار
    next.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
    prev.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
    track.addEventListener("scroll", edges, { passive: true });
    addEventListener("resize", edges, { passive: true });
    btns.forEach((b) => b.addEventListener("click", () => {
      const f = b.dataset.filter;
      btns.forEach((x) => { const on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-selected", String(on)); });
      all.forEach((c) => { c.hidden = !(f === "all" || c.dataset.cat === f); });
      track.scrollTo({ left: 0, behavior: "instant" in track ? "instant" : "auto" });
      track.scrollLeft = 0; edges();
    }));
    edges();
    all.forEach((c) => c.classList.add("in"));
  }

  /* ---------- العملاء: سلايدر شعارات متحرك ---------- */
  const grid = document.querySelector(".partner-gallery__grid");
  if (grid) {
    const gal = grid.closest(".partner-gallery");
    const logos = [...grid.querySelectorAll(".partner-logo img")].map((i) => ({ src: i.getAttribute("src"), alt: i.getAttribute("alt") || "" }));
    if (logos.length) {
      const rows = [logos];   // سلايدر واحد بكل الشعارات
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

  /* ---------- التوقيع الختامي: كتابة الخط اليدوي عند الظهور ---------- */
  const fin = document.querySelector(".finale");
  if (fin) {
    const sv = fin.querySelector(".finale__script"), tx = sv.querySelector("text");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fit = () => {
      try {
        const b = tx.getBBox(); if (!b.width) return;
        sv.setAttribute("viewBox", `${b.x - 30} ${b.y - 20} ${b.width + 60} ${b.height + 40}`);
        const len = Math.min(9000, Math.max(600, Math.round((tx.getComputedTextLength() || b.width) * 1.9)));
        tx.style.strokeDasharray = len; if (!fin.classList.contains("write")) tx.style.strokeDashoffset = len;
      } catch (e) {}
    };
    fit(); document.fonts && document.fonts.ready.then(fit);
    if (reduce) fin.classList.add("write", "done");
    else new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { fit(); fin.classList.add("write"); io.disconnect(); } }, { threshold: 0.35 }).observe(fin);
  }

  /* ================= نافذة المشروع — تصميم عمودي واضح لكل الأعمال ================= */
  (() => {
    const work = document.querySelector("#work"); if (!work) return;
    const C = window.SCOPE_CONTENT || {}, META = C.workMeta || {};
    const esc = (t) => String(t || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const CAT = { creative: "الإبداع", marketing: "التسويق", production: "الإنتاج المرئي" };
    const stories = [...document.querySelectorAll(".wsources .success-story, .success-story")];

    const pm = document.createElement("div");
    pm.className = "pm"; pm.hidden = true;
    pm.setAttribute("role", "dialog"); pm.setAttribute("aria-modal", "true");
    pm.innerHTML = `<button class="pm__backdrop" type="button" aria-label="إغلاق"></button>
      <article class="pm__panel" tabindex="-1">
        <header class="pm__top">
          <p class="pm__crumb"></p>
          <div class="pm__ctrl">
            <button class="pm__btn" type="button" data-pm="prev" aria-label="المشروع السابق">→</button>
            <button class="pm__btn" type="button" data-pm="next" aria-label="المشروع التالي">←</button>
            <button class="pm__btn pm__btn--x" type="button" data-pm="close" aria-label="إغلاق">×</button>
          </div>
        </header>
        <div class="pm__scroll"><div class="pm__content"></div></div>
      </article>`;
    document.body.append(pm);
    const content = pm.querySelector(".pm__content"), crumb = pm.querySelector(".pm__crumb");
    let list = [], idx = 0, opener = null;

    const dataOf = (card) => {
      const cat = card.dataset.cat || card.closest("[data-cat]")?.dataset.cat || "";
      const title = card.querySelector(".wcard__foot b")?.textContent.trim() || "";
      const sub = card.querySelector(".wcard__foot span:not(.wcard__cta)")?.textContent.trim() || "";
      const img = card.querySelector(".wcard__media > img")?.getAttribute("src") || "";
      const key = META[title] ? title : Object.keys(META).find((k) => k[0] !== "_" && (sub + " " + (card.dataset.client || "")).includes(k));
      const m = (key && META[key]) || {};
      const d = { cat, title, sub, img, service: card.querySelector(".wcard__type")?.textContent.trim() || m.service || "", year: m.year || "",
        client: m.client || (card.dataset.client || "").split("·")[0].trim(), logo: m.logo || "" };
      if (card.classList.contains("wcard--case")) {
        const st = stories[+card.dataset.case]; d.kind = "case";
        if (st) {
          d.title = st.querySelector("h3")?.innerText.replace(/\s+/g, " ").trim() || title;
          d.lead = st.querySelector(".success-story__copy > p")?.textContent.trim();
          d.why = st.querySelector("aside span")?.textContent.trim();
          d.badge = [st.querySelector(".success-story__badge b")?.textContent.trim(), st.querySelector(".success-story__badge i")?.textContent.trim()];
          d.stats = [...st.querySelectorAll(".success-story__stats li")].map((li) => [li.querySelector("b")?.textContent.trim(), li.querySelector("span")?.textContent.trim()]);
          d.gallery = [...st.querySelectorAll(".success-story__media img")].map((i) => i.getAttribute("src")).filter(Boolean);
          d.scope = st.querySelector(".success-story__meta p")?.textContent.trim();
        }
      } else if (card.classList.contains("wcard--feature")) {
        const f = (C.work && C.work.feature) || {}; d.kind = "feature";
        d.lead = (f.desc && f.desc.ar) || sub;
        d.links = [[f.shahidUrl, "شاهد على شاهد", true], [f.youtubeUrl, "شاهد على يوتيوب", false]].filter((x) => x[0]);
        d.stats = [["30", "حلقة"], ["موسم", "كامل"], ["شاهد", "وقناة SBC"]];
      } else if (card.dataset.driveId) {
        d.kind = "video"; d.drive = card.dataset.driveId; d.lead = sub;
      } else d.kind = "other";
      return d;
    };

    const render = (d) => {
      crumb.innerHTML = `<b>${esc(CAT[d.cat] || "")}</b>${d.service ? `<i>·</i><span>${esc(d.service)}</span>` : ""}`;
      const media = d.kind === "video"
        ? `<div class="pm__media pm__media--video" data-drive="${esc(d.drive)}"><img src="${esc(d.img)}" alt="" /><button class="pm__play" type="button" aria-label="تشغيل الفيديو"><i></i></button></div>`
        : `<div class="pm__media"><img src="${esc(d.img || (d.gallery || [])[0])}" alt="${esc(d.title)}" />${d.badge && d.badge[0] ? `<span class="pm__badge"><b>${esc(d.badge[0])}</b><i>${esc(d.badge[1])}</i></span>` : ""}</div>`;
      const facts = [
        ["العميل", d.logo ? `<img class="pm__logo" src="${esc(d.logo)}" alt="${esc(d.client)}" />` : esc(d.client || "—")],
        ["نوع الخدمة", esc(d.service || "—")],
        ["السنة", esc(d.year || "—")],
        ["التصنيف", esc(CAT[d.cat] || "—")],
      ].map(([k, v]) => `<div class="pm__fact"><dt>${k}</dt><dd>${v}</dd></div>`).join("");
      const stats = (d.stats || []).filter((x) => x[0]).map(([b, s]) => `<li><b>${esc(b)}</b><span>${esc(s)}</span></li>`).join("");
      const links = (d.links || []).map(([u, t, p]) => `<a class="btn${p ? "" : " btn--ghost"}" href="${esc(u)}" target="_blank" rel="noopener"><span>${t}</span></a>`).join("");
      const gallery = (d.gallery || []).slice(1).map((g) => `<figure><img src="${esc(g)}" alt="" loading="lazy" /></figure>`).join("");
      content.innerHTML = `${media}
        <div class="pm__body">
          <div class="pm__main">
            ${d.scope ? `<p class="pm__scope">${esc(d.scope)}</p>` : ""}
            <h2 class="pm__title">${esc(d.title)}</h2>
            ${d.lead ? `<p class="pm__lead">${esc(d.lead)}</p>` : ""}
            ${stats ? `<ul class="pm__stats">${stats}</ul>` : ""}
            ${d.why ? `<div class="pm__why"><b>لماذا نجحت؟</b><p>${esc(d.why)}</p></div>` : ""}
            ${links ? `<div class="pm__links">${links}</div>` : ""}
          </div>
          <dl class="pm__facts">${facts}</dl>
        </div>
        ${gallery ? `<div class="pm__gallery">${gallery}</div>` : ""}
        <div class="pm__cta"><p>عندك مشروع مشابه؟</p><a class="btn" href="#contact" data-pm-contact><span>تواصل معنا</span></a></div>`;
      pm.querySelector(".pm__scroll").scrollTop = 0;
      const v = content.querySelector(".pm__media--video");
      v?.querySelector(".pm__play").addEventListener("click", () => {
        v.innerHTML = `<iframe src="https://drive.google.com/file/d/${encodeURIComponent(v.dataset.drive)}/preview?autoplay=1" allow="autoplay; fullscreen" allowfullscreen title="${esc(d.title)}"></iframe>`;
      });
      content.querySelector("[data-pm-contact]")?.addEventListener("click", () => close());
      pm.querySelector('[data-pm="prev"]').disabled = idx <= 0;
      pm.querySelector('[data-pm="next"]').disabled = idx >= list.length - 1;
    };

    const open = (card) => {
      list = [...work.querySelectorAll(".wcard:not(.wcard--soon)")].filter((c) => !c.hidden && c.offsetParent !== null);
      idx = Math.max(0, list.indexOf(card)); opener = card;
      render(dataOf(card));
      pm.hidden = false; void pm.offsetWidth; pm.querySelector(".pm__scroll").scrollTop = 0; pm.classList.add("is-open");
      document.documentElement.classList.add("pm-on");
      pm.querySelector(".pm__panel").focus({ preventScroll: true });
    };
    const close = () => {
      pm.classList.remove("is-open"); document.documentElement.classList.remove("pm-on");
      setTimeout(() => { pm.hidden = true; content.innerHTML = ""; }, 300);
      opener?.focus({ preventScroll: true });
    };
    const go = (dir) => { const n = idx + dir; if (n < 0 || n >= list.length) return; idx = n; render(dataOf(list[idx])); };

    // يلتقط النقر قبل مستمعات الكارد القديمة (نافذة الفيديو ونافذة القصة)
    document.addEventListener("click", (e) => {
      const card = e.target.closest("#work .wcard");
      if (!card || card.classList.contains("wcard--soon")) return;
      e.preventDefault(); e.stopPropagation(); open(card);
    }, true);
    pm.querySelector(".pm__backdrop").addEventListener("click", close);
    pm.querySelector('[data-pm="close"]').addEventListener("click", close);
    pm.querySelector('[data-pm="prev"]').addEventListener("click", () => go(-1));
    pm.querySelector('[data-pm="next"]').addEventListener("click", () => go(1));
    addEventListener("keydown", (e) => {
      if (pm.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") go(1);
      if (e.key === "ArrowRight") go(-1);
    });
  })();
})();
