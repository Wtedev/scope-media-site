/* ============================================================
   SCOPE MEDIA — طبقة التصيير من المحتوى
   يقرأ window.SCOPE_CONTENT (content/site.js) ويملأ الصفحة
   بالنص العربي قبل تشغيل i18n.js، ويبني window.SCOPE_PAIRS
   (أزواج عربي→إنجليزي) ليستخدمها المترجم.
   إن غاب SCOPE_CONTENT يبقى المحتوى المكتوب في HTML كما هو.
   ============================================================ */
(() => {
  "use strict";
  const C = window.SCOPE_CONTENT;
  if (!C) return;

  const PAIRS = [];
  const ar = (t) => {
    if (t == null) return "";
    if (typeof t === "string") return t;
    if (t.ar != null) {
      if (t.en && t.en !== t.ar) PAIRS.push([t.ar, t.en]);
      return t.ar;
    }
    return "";
  };
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  /* ---------- إظهار الأقسام وإخفاؤها ----------
     الحالة في خريطة مستقلة C.sections لا داخل كل قسم: محتوى الشريط
     والأرقام والقيم مصفوفاتٌ لا كائنات، فلا موضع لمفتاح فيها. وغياب
     المفتاح يعني الإظهار، فلا يختفي قسمٌ يعمل لأن المحفوظ أقدم.
     الحذف لا الإخفاء: قسمٌ مخفيّ بسمة hidden يبقى في الشجرة فيقرأه
     قارئ الشاشة ومحرّك البحث. ومعه تُحذف روابط القائمة المؤدية إليه،
     وإلا نقر الزائر «أعمالنا» فلم يتحرّك شيء. */
  const SECTIONS = [
    ["ticker",      [".ticker"]],
    ["stats",       [".impact-stats"]],
    ["vision",      [".vm__grid"]],
    ["values",      [".values"]],
    ["brandMoment", [".brand-moment"]],
    ["services",    ["#services"], "#services"],
    ["work",        ["#work"], "#work"],
    ["campaigns",   [".brand-work__head", ".success-stories"]],
    ["clients",     ["#clients"], "#clients"],
    ["identity",    [".identity-section__head", "#identityTags", "#identityGrid", ".brand-cases--identity"]],
    ["reviews",     ["#reviews"]],
  ];
  SECTIONS.forEach(([key, sels, anchorHref]) => {
    if (C.sections && C.sections[key] === false) {
      sels.forEach((sel) => $$(sel).forEach((el) => el.remove()));
      if (anchorHref) $$('a[href="' + anchorHref + '"]').forEach((a) => a.remove());
    }
  });

  /* أرقام قائمة الجوال متسلسلة في الصفحة، فحذف بند يترك 01 ثم 04 */
  $$(".menu nav a em").forEach((em, n) => (em.textContent = String(n + 1).padStart(2, "0")));

  /* غلافٌ فرغ من كل محتواه يترك حشوًا رأسيًا وخطًا فاصلًا بلا شيء بينهما */
  [".sec.vm", ".sec.brand-work"].forEach((sel) => {
    const box = $(sel);
    if (box && !box.querySelector(".vm__grid, .values, .brand-work__head, .success-stories, .identity-section__head, #identityGrid, .brand-cases")) box.remove();
  });
  const setText = (sel, t) => { const el = $(sel); const v = ar(t); if (el && v) el.textContent = v; };
  const setAttr = (sel, attr, t) => { const el = $(sel); const v = ar(t); if (el && v) el.setAttribute(attr, v); };

  /* ---------- صياغة التواريخ ----------
     تُبنى يدويًا لا بـtoLocaleDateString: المتصفّحات تُرجع مع «ar-SA»
     تقويمًا هجريًا افتراضيًا، فيظهر للزائر تاريخٌ غير الذي كُتب في اللوحة. */
  const MON_AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
                  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  const MON_EN = ["January", "February", "March", "April", "May", "June",
                  "July", "August", "September", "October", "November", "December"];
  const DOW_AR = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  const DOW_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const parseDay = (s) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "").trim());
    if (!m) return null;
    const y = +m[1], mo = +m[2] - 1, d = +m[3];
    if (mo < 0 || mo > 11 || d < 1 || d > 31) return null;
    /* UTC في حساب اسم اليوم: التوقيت المحلي يزحلق التاريخ يومًا كاملًا
       في المناطق ذات الإزاحة السالبة، فيظهر «الثلاثاء» بدل «الأربعاء». */
    return { y, mo, d, k: m[0], w: new Date(Date.UTC(y, mo, d)).getUTCDay() };
  };
  const rangeAr = (a, b) =>
    !b ? `${DOW_AR[a.w]} ${a.d} ${MON_AR[a.mo]} ${a.y}`
    : a.y === b.y && a.mo === b.mo ? `من ${DOW_AR[a.w]} ${a.d} إلى ${DOW_AR[b.w]} ${b.d} ${MON_AR[a.mo]} ${a.y}`
    : a.y === b.y ? `من ${DOW_AR[a.w]} ${a.d} ${MON_AR[a.mo]} إلى ${DOW_AR[b.w]} ${b.d} ${MON_AR[b.mo]} ${a.y}`
    : `من ${DOW_AR[a.w]} ${a.d} ${MON_AR[a.mo]} ${a.y} إلى ${DOW_AR[b.w]} ${b.d} ${MON_AR[b.mo]} ${b.y}`;
  const rangeEn = (a, b) =>
    !b ? `${DOW_EN[a.w]} ${a.d} ${MON_EN[a.mo]} ${a.y}`
    : a.y === b.y && a.mo === b.mo ? `${DOW_EN[a.w]} ${a.d} – ${DOW_EN[b.w]} ${b.d} ${MON_EN[a.mo]} ${a.y}`
    : a.y === b.y ? `${DOW_EN[a.w]} ${a.d} ${MON_EN[a.mo]} – ${DOW_EN[b.w]} ${b.d} ${MON_EN[b.mo]} ${a.y}`
    : `${DOW_EN[a.w]} ${a.d} ${MON_EN[a.mo]} ${a.y} – ${DOW_EN[b.w]} ${b.d} ${MON_EN[b.mo]} ${b.y}`;

  /* ---------- meta ---------- */
  if (C.meta) {
    if (C.meta.title?.ar) document.title = C.meta.title.ar;
    if (C.meta.description?.ar) $('meta[name="description"]')?.setAttribute("content", C.meta.description.ar);
    if (C.meta.title?.en) window.SCOPE_META_EN = { title: C.meta.title.en, desc: C.meta.description?.en || "" };
    if (C.meta.title?.en) PAIRS.push([C.meta.title.ar, C.meta.title.en]);
    if (C.meta.description?.en) PAIRS.push([C.meta.description.ar, C.meta.description.en]);
  }

  /* ---------- الهيرو ---------- */
  if (C.hero) {
    const ey = $(".eyebrow"); if (ey && ar(C.hero.eyebrow)) ey.childNodes.forEach((n) => { if (n.nodeType === 3 && n.nodeValue.trim()) n.nodeValue = ar(C.hero.eyebrow); });
    // fallback: eyebrow نصه بعد <i>
    if (ey && ar(C.hero.eyebrow) && !ey.textContent.includes(C.hero.eyebrow.ar)) ey.innerHTML = "<i></i>" + ar(C.hero.eyebrow);
    setText(".hero__title", C.hero.title);
    const lead = $(".hero__lead");
    if (lead && ar(C.hero.lead)) lead.innerHTML = ar(C.hero.lead) + " <b>" + ar(C.hero.leadBold) + "</b>";
    setText('.hero__cta a[href="#work"] span', C.hero.btnWork);
    setText('.hero__cta a[href="#contact"] span', C.hero.btnContact);
  }

  /* ---------- التيكر ---------- */
  if (Array.isArray(C.ticker) && C.ticker.length) {
    const track = $(".ticker__track");
    if (track) {
      const one = C.ticker.map((t) => `<span>${ar(t)}</span><b>◆</b>`).join("");
      track.innerHTML = one + one; // نسختان لسلاسة اللوب
    }
  }

  /* ---------- الإعلانات / التقديم ----------
     القسم فارغ في HTML، وتُبنى بطاقةٌ لكل إعلان مفعّل له عنوان. بلا أي
     إعلان يُحذف القسم كلّه حتى لا يبقى لوح فارغ أو إعلان منتهٍ.
     الترقيم المرسَل مع الطلب هو موضع الإعلان في القائمة الكاملة لا في
     المعروضة، ليطابق ما يقرأه الخادم من نفس الملف. */
  {
    const sec = $("#promo"), listEl = $("#promoList"), tpl = $("#promoTpl");
    const all = Array.isArray(C.promos) ? C.promos : (C.promo ? [C.promo] : []);
    /* الإخفاء بعد انتهاء التاريخ اختياري لكنه يمنع أسوأ حالة: دورةٌ انتهت
       وما زال الموقع يدعو للتسجيل فيها. المقارنة بتوقيت UTC فتتأخّر ساعات
       عن الرياض — والتأخّر أهون من إخفاء إعلانٍ في يومه الأخير. */
    const today = new Date().toISOString().slice(0, 10);
    const expired = (p) => {
      if (!p.dateHide) return false;
      const end = (p.dateTo || p.dateFrom || "").trim();
      return !!end && end < today;
    };
    const live = all.map((p, i) => ({ p, i }))
      .filter(({ p }) => p && p.show !== false && ar(p.title) && !expired(p));

    if (!sec || !listEl || !tpl || !live.length) sec?.remove();
    else {
      live.forEach(({ p: P, i: idx }) => {
        const card = tpl.content.firstElementChild.cloneNode(true);
        const q = (s) => card.querySelector(s);
        const title = ar(P.title);

        const tag = ar(P.tag);
        if (tag) q(".promo__tag span").textContent = tag;
        else q(".promo__tag").remove();

        q(".promo__title").textContent = title;

        const text = ar(P.text);
        if (text) q(".promo__text").textContent = text;
        else q(".promo__text").remove();

        /* الصورة اختيارية — بدونها تصير البطاقة عمودًا واحدًا بعرض كامل.
           والقصّ يُضبط من اللوحة: صورة طولية في إطار عرضي تُقصّ بلا رحمة،
           فإمّا تُغيَّر النسبة أو يُنقل مركز القصّ أو تُعرض كاملة. */
        if (P.image) {
          const img = q(".promo__media img");
          img.src = P.image; img.alt = title;
          if (P.imageFit === "contain") img.style.objectFit = "contain";
          if (P.imagePos && P.imagePos !== "center") img.style.objectPosition = P.imagePos;
          /* النسبة الافتراضية تُترك للتنسيق وحده، ليبقى تحوّلها على الجوال عاملًا */
          if (P.imageRatio && P.imageRatio !== "4/3") img.style.aspectRatio = P.imageRatio;
          q(".promo__media").hidden = false;
        } else {
          q(".promo__media").remove();
          card.classList.add("promo__card--solo");
        }

        /* ---- التاريخ ---- */
        const from = parseDay(P.dateFrom);
        let to = parseDay(P.dateTo);
        if (from && to && to.k <= from.k) to = null;   // نهاية قبل البداية = خطأ إدخال
        if (from) {
          const whenAr = rangeAr(from, to), whenEn = rangeEn(from, to);
          const w = q(".promo__when");
          w.querySelector("span").textContent = whenAr;
          w.hidden = false;
          PAIRS.push([whenAr, whenEn]);
        } else q(".promo__when").remove();

        const facts = (P.facts || []).map(ar).filter(Boolean);
        if (facts.length) {
          const ul = q(".promo__facts");
          ul.hidden = false;
          facts.forEach((f) => { const li = document.createElement("li"); li.textContent = f; ul.append(li); });
        } else q(".promo__facts").remove();

        /* ---- السعر والخصم ---- */
        const pr = P.price || {};
        const amount = String(pr.amount == null ? "" : pr.amount).trim();
        const was = String(pr.was == null ? "" : pr.was).trim();
        if (pr.free || amount) {
          const box = q(".promo__price");
          const cur = ar(pr.currency);
          const money = (v) => v + (cur ? " " + cur : "");
          box.hidden = false;
          if (pr.free) {
            box.classList.add("is-free");
            q(".promo__now").textContent = ar(pr.freeLabel) || "مجانًا";
          } else q(".promo__now").textContent = money(amount);

          if (was) { const w = q(".promo__was"); w.hidden = false; w.textContent = money(was); }

          /* نسبة الخصم تُحسب من الرقمين، فلا يسهو أحد عن تحديثها بعد تغيير
             السعر. والشارة المكتوبة يدويًا تتقدّم على المحسوبة. */
          /* «مجانًا» مع «خصم 100%» تكرار — الكلمة وحدها أوقع */
          let badge = ar(pr.badge);
          if (!badge && was && !pr.free) {
            const num = (v) => parseFloat(String(v).replace(/[^\d.]/g, "")) || 0;
            const a = num(amount), b = num(was);
            if (b > 0 && a < b) {
              const pct = Math.round((1 - a / b) * 100);
              badge = `خصم ${pct}%`;
              PAIRS.push([badge, `${pct}% off`]);
            }
          }
          if (badge) { const o = q(".promo__off"); o.hidden = false; o.textContent = badge; }

          const pnote = ar(pr.note);
          if (pnote) { const e = q(".promo__pnote"); e.hidden = false; e.textContent = pnote; }
        } else q(".promo__price").remove();

        const btn = q(".promo__btn");
        const label = ar(P.btn) || "قدّم الآن";
        btn.querySelector("span").textContent = label;
        btn.dataset.cursor = label;
        /* رابط خارجي إن حُدّد (نموذج جوجل مثلًا)، وإلا نموذج الموقع نفسه
           موسومًا باسم الإعلان وموضعه — يقرأهما contact.js. */
        const url = (P.url || "").trim();
        if (url) { btn.href = url; btn.target = "_blank"; btn.rel = "noopener"; }
        else { btn.dataset.source = title; btn.dataset.promo = String(idx); }

        const note = ar(P.note);
        if (note) { const e = q(".promo__note"); e.textContent = note; e.hidden = false; }
        else q(".promo__note").remove();

        /* حقول نموذج التقديم تُبنى عند الضغط على الزر لا الآن، والمترجم يسجّل
           النصوص عند التحميل فقط — فنمرّرها عليه هنا ليعرف مقابلها الإنجليزي. */
        (P.form?.fields || []).forEach((f) => {
          ar(f.label); ar(f.ph);
          (f.options || []).forEach(ar);
        });

        listEl.append(card);
      });
      sec.hidden = false;
    }
  }

  /* ---------- الأرقام ---------- */
  if (Array.isArray(C.stats) && C.stats.length) {
    const wrap = $(".impact-stats__inner");
    if (wrap) wrap.innerHTML = C.stats.map((s) => {
      const label = `<span>${ar(s.label)}</span>`;
      if (s.count) return `<div class="stat"><b data-count="${s.count}"${s.suffix ? ` data-suffix="${s.suffix}"` : ""}>0</b>${label}</div>`;
      return `<div class="stat"><b>${s.value || ""}</b>${label}</div>`;
    }).join("");
  }

  /* ---------- الرؤية والرسالة ---------- */
  if (C.vision) { setText(".slate--lit .slate__k", C.vision.k); setText(".slate--lit .slate__text", C.vision.text); }
  if (C.mission) { setText(".slate--dark .slate__k", C.mission.k); setText(".slate--dark .slate__text", C.mission.text); }

  /* ---------- القيم ---------- */
  setText(".values__hint", C.valuesHint);
  if (Array.isArray(C.values) && C.values.length) {
    const reel = $(".reel");
    if (reel) reel.innerHTML = C.values.map((v, i) =>
      `<article class="reel__frame"><span class="reel__n">${String(i + 1).padStart(2, "0")}</span><b>${ar(v.title)}</b><p>${ar(v.body)}</p></article>`
    ).join("");
  }

  /* ---------- الخدمات ---------- */
  if (C.services) {
    setText("#services .sec__head h2", C.services.title);
    if (C.services.subtitleEn) setText("#services .h2__en", C.services.subtitleEn);
    setText("#services .sec__note", C.services.note);
    (C.services.cards || []).forEach((card, i) => {
      const el = $$("#services .svc__card")[i];
      if (!el) return;
      setTextIn(el, "h3", card.title);
      setTextIn(el, "header + p, h3 ~ p", card.desc);
      const ul = el.querySelector(".svc__list");
      if (ul && Array.isArray(card.items)) ul.innerHTML = card.items.map((it) => `<li><span>${ar(it)}</span></li>`).join("");
    });
  }
  function setTextIn(root, sel, t) { const el = root.querySelector(sel); const v = ar(t); if (el && v) el.textContent = v; }

  /* ---------- الأعمال ---------- */
  if (C.work) {
    setText("#work .sec__head h2", C.work.title);
    if (C.work.subtitleEn) setText("#work .h2__en", C.work.subtitleEn);
    const linkEl = $("#work .link-arrow");
    if (linkEl && ar(C.work.link)) linkEl.innerHTML = ar(C.work.link) + "<i></i>";

    const f = C.work.feature;
    if (f) {
      setText(".feature__kind", f.kind);
      setText(".feature__body h3", f.title);
      setText(".feature__desc", f.desc);
      if (f.shahidUrl) { setAttr(".feature__media", "href", f.shahidUrl); setAttr(".feature__watch--primary", "href", f.shahidUrl); }
      if (f.youtubeUrl) setAttr(".feature__links .feature__watch:not(.feature__watch--primary)", "href", f.youtubeUrl);
      if (f.image) setAttr(".feature__preview", "src", f.image);
      if (f.timecode) setText(".feature .tc", f.timecode);
      const meta = $(".feature__meta");
      if (meta && Array.isArray(f.meta)) meta.innerHTML = f.meta.map((m) => `<li><b>${ar(m.b)}</b><span>${ar(m.s)}</span></li>`).join("");
    }

    if (Array.isArray(C.work.cards) && C.work.cards.length) {
      const grid = $(".grid-work");
      if (grid) grid.innerHTML = C.work.cards.map((w, i) => {
        const t = ar(w.title), s = ar(w.subtitle);
        const watchAr = "مشاهدة " + (w.title.ar || "");
        if (w.title.en) PAIRS.push([watchAr, "Watch: " + w.title.en]);
        return `<a class="wcard reveal" href="https://drive.google.com/file/d/${w.driveId}/view" data-drive-id="${w.driveId}"${i % 3 ? ` data-delay="${i % 3}"` : ""} data-cursor="تشغيل" aria-label="${watchAr}">
        <div class="wcard__media" data-hue="${i % 6}"><img src="${w.image}" alt="${t}" loading="lazy" decoding="async" /><span class="play play--sm"><i></i></span></div>
        <div class="wcard__foot"><b>${t}</b><span>${s}</span></div></a>`;
      }).join("");
    }
  }

  /* ---------- الحملات ---------- */
  if (C.campaigns) {
    const bw = $(".brand-work");
    if (bw) {
      const tagEl = bw.querySelector(".tag");
      if (tagEl && ar(C.campaigns.tag)) tagEl.innerHTML = "<i></i>" + ar(C.campaigns.tag);
      setText("#brandWorkTitle", C.campaigns.title);
      setText(".brand-work__intro", C.campaigns.intro);
      setText(".success-stories__label p", C.campaigns.label);
      (C.campaigns.stories || []).forEach((st, i) => {
        const el = $$(".success-story")[i];
        if (!el) return;
        setTextIn(el, ".success-story__meta p", st.client);
        const h3 = el.querySelector("h3");
        if (h3 && ar(st.titleA)) h3.innerHTML = ar(st.titleA) + "<br />" + ar(st.titleB);
        setTextIn(el, ".success-story__copy > p", st.body);
        setTextIn(el, "aside span", st.why);
        setTextIn(el, ".success-story__badge b", st.badgeB);
        setTextIn(el, ".success-story__badge i", st.badgeI);
        if (st.image) el.querySelector(".success-story__image")?.setAttribute("src", st.image);
        if (st.shot) el.querySelector(".success-story__shot")?.setAttribute("src", st.shot);
        const stats = el.querySelector(".success-story__stats");
        if (stats && Array.isArray(st.stats)) stats.innerHTML = st.stats.map((x) => `<li><b>${ar(x.b)}</b><span>${ar(x.s)}</span></li>`).join("");
      });
    }
  }

  /* ---------- الهويات البصرية ----------
     بلا أعمال محفوظة تبقى البطاقة التوضيحية كما هي، وبأول عمل يتحوّل
     القسم إلى معرض وتُحذف البطاقة — فلا تبقى نموذجًا بجانب أعمال حقيقية. */
  if (C.identity) {
    setText(".identity-section__head p", C.identity.p);
    setText(".identity-section__head h3", C.identity.h);

    const tpl = $("#identityTpl"), grid = $("#identityGrid");
    const works = (C.identity.works || []).filter((w) =>
      w && ((Array.isArray(w.images) && w.images.some((s) => String(s || "").trim())) || w.image || ar(w.client)));

    if (works.length && tpl && grid) {
      $(".brand-cases--identity")?.remove();
      /* الشارات كانت داخل البطاقة المحذوفة، فتنتقل تحت عنوان القسم */
      const tags = (C.identity.items || []).map(ar).filter(Boolean);
      if (tags.length) {
        const ul = $("#identityTags");
        ul.hidden = false;
        tags.forEach((t) => { const li = document.createElement("li"); li.textContent = t; ul.append(li); });
      }
      works.forEach((w) => {
        const card = tpl.content.firstElementChild.cloneNode(true);
        const name = ar(w.client);
        /* images هي المصدر، وimage المفردة تبقى مقروءة من محتوى أقدم */
        const imgs = (Array.isArray(w.images) ? w.images : [])
          .map((s) => String(s || "").trim()).filter(Boolean);
        if (!imgs.length && w.image) imgs.push(w.image);

        const img = card.querySelector("img");
        if (imgs.length) { img.src = imgs[0]; img.alt = name || ""; }
        else card.querySelector(".idwork__media").remove();
        if (imgs.length > 1) {
          const more = card.querySelector(".idwork__more");
          more.hidden = false;
          more.textContent = "+" + (imgs.length - 1);
        }
        if (w.fit === "contain") card.classList.add("idwork--contain");
        card.querySelector("b").textContent = name;
        card.querySelector("i").textContent = ar(w.kind);

        /* العارض يقرأ هذه السمات — لا نسخة ثانية من المحتوى في جافاسكربت */
        const u = (w.url || "").trim();
        if (imgs.length) {
          card.dataset.imgs = imgs.join("|");
          card.dataset.name = name;
          if (u) card.dataset.link = u;
          card.dataset.cursor = imgs.length > 1 ? "تصفّح" : "شاهد";
        } else if (u) {
          card.href = u; card.target = "_blank"; card.rel = "noopener"; card.dataset.cursor = "شاهد";
        }
        grid.append(card);
      });
      grid.hidden = false;
    } else {
      const bc = $(".brand-case--identity .brand-case__copy");
      if (bc) {
        setTextIn(bc, "p", C.identity.p);
        const h3 = bc.querySelector("h3");
        if (h3 && ar(C.identity.cardA)) h3.innerHTML = ar(C.identity.cardA) + "<br />" + ar(C.identity.cardB);
        const ul = bc.querySelector("ul");
        if (ul && Array.isArray(C.identity.items)) ul.innerHTML = C.identity.items.map((x) => `<li>${ar(x)}</li>`).join("");
      }
    }
  }

  /* ---------- العملاء ---------- */
  if (C.clients) {
    const spans = $$(".clients__title span");
    if (spans[0] && ar(C.clients.titleA)) spans[0].textContent = ar(C.clients.titleA);
    if (spans[1] && ar(C.clients.titleB)) spans[1].textContent = ar(C.clients.titleB);
    if (C.clients.subtitleEn) setText("#clients .h2__en", C.clients.subtitleEn);
    if (Array.isArray(C.clients.logos) && C.clients.logos.length) {
      const grid = $(".partner-gallery__grid");
      if (grid) {
        const v = C.version ? `?v=${C.version}` : "";
        grid.innerHTML = C.clients.logos.map((l) => {
          const style = (l.w || l.h) ? ` style="${l.w ? `width:${l.w};` : ""}${l.h ? `height:${l.h};` : ""}"` : "";
          return `<figure class="partner-logo${l.priority ? " partner-logo--priority" : ""}"><span class="tv-screen"><img src="${l.src}${v}"${l.white ? ' class="logo-white"' : ""}${style} alt="${ar(l.alt)}" loading="lazy" /></span></figure>`;
        }).join("") +
        `<div class="partner-gallery__more" aria-label="${ar(C.clients.more)}"><span>${ar(C.clients.more)}</span></div>`;
      }
    }
  }

  /* ---------- آراء العملاء ----------
     البطاقات يجلبها reviews.js لاحقًا؛ هنا رأس القسم ومفتاح إظهاره فقط.
     المرور عبر ar() يسجّل الأزواج الإنجليزية للمترجم. */
  if (C.reviews) {
    {
      setText("#reviews .sec__head h2", C.reviews.sectionTitle);
      setText("#reviews .reviews__intro", C.reviews.sectionIntro);
      if (C.reviews.sectionSubEn) setText("#reviews .h2__en", C.reviews.sectionSubEn);
    }
  }

  /* ---------- التواصل ---------- */
  if (C.cta) {
    const tagEl = $(".wall__front .tag");
    if (tagEl && ar(C.cta.tag)) tagEl.innerHTML = "<i></i>" + ar(C.cta.tag);
    setText(".cta__title", C.cta.title);
    setText(".cta__lead", C.cta.lead);
    setText("#flipOpen span", C.cta.btn);
    const menu = $(".multi-select__menu");
    if (menu && Array.isArray(C.cta.services) && C.cta.services.length) {
      menu.innerHTML = C.cta.services.map((s, i) =>
        `<label><input type="checkbox" name="service" value="${s.ar}"${i === C.cta.services.length - 1 ? " data-unspecified" : ""} /><span>${ar(s)}</span></label>`
      ).join("");
    }
  }

  /* ---------- التذييل ---------- */
  if (C.footer) {
    setText(".ftr__brand p", C.footer.tagline);
    const cols = $$(".ftr__col");
    if (cols[0] && ar(C.footer.addr1)) cols[0].querySelector("p").innerHTML = [ar(C.footer.addr1), ar(C.footer.addr2), ar(C.footer.addr3)].join("<br />");
    if (cols[1] && ar(C.footer.hours1)) cols[1].querySelector("p").innerHTML = [ar(C.footer.hours1), ar(C.footer.hours2)].join("<br />");
    setText("#ftrCopy", C.footer.copyright);

    /* جهة التطوير — الرابط اختياري: بلا رابط يظهر الشعار بلا وصلة */
    const by = $("#ftrBy"), cr = C.footer.credit;
    if (by) {
      if (!cr || cr.show === false) {
        by.remove();
      } else {
        const lbl = $("#ftrByLabel"), logo = $("#ftrByLogo");
        if (lbl && ar(cr.label)) { lbl.textContent = ar(cr.label); if (cr.label?.en) PAIRS.push([cr.label.ar, cr.label.en]); }
        if (logo) {
          if (cr.logo) logo.src = "" + cr.logo;
          const nm = ar(cr.name);
          if (nm) logo.alt = nm + (cr.name?.en && cr.name.en !== nm ? " — " + cr.name.en : "");
        }
        const u = (cr.url || "").trim();
        if (u) { by.href = u; by.title = ar(cr.name) || ""; }
        else { by.removeAttribute("href"); by.removeAttribute("target"); by.removeAttribute("rel"); }
      }
    }
  }

  /* ---------- بيانات التواصل (يقرأها contact.js) + السوشال ---------- */
  if (C.contact) {
    window.SCOPE_CFG = C.contact;
    const mail = $('a[href^="mailto:"]');
    if (mail && C.contact.email) { mail.href = "mailto:" + C.contact.email; mail.querySelector("bdi") && (mail.querySelector("bdi").textContent = C.contact.email); }
    const ig = $$('a[href*="instagram.com"]');
    if (C.contact.instagramUrl) ig.forEach((a) => (a.href = C.contact.instagramUrl));
    const igHandle = $('.ftr__col a[href*="instagram.com"] bdi');
    if (igHandle && C.contact.instagramHandle) igHandle.textContent = C.contact.instagramHandle;
    // السوشال: span يتحول لرابط إن وُجد URL
    const linkify = (cls, url) => {
      const el = $(".ftr__social-item--" + cls);
      if (!el || !url) return;
      if (el.tagName === "A") { el.href = url; return; }
      const a = document.createElement("a");
      a.className = el.className; a.href = url; a.target = "_blank"; a.rel = "noopener";
      a.setAttribute("aria-label", el.getAttribute("aria-label") || cls);
      a.setAttribute("title", el.getAttribute("title") || cls);
      a.innerHTML = el.innerHTML;
      el.replaceWith(a);
    };
    linkify("x", C.contact.xUrl);
    linkify("linkedin", C.contact.linkedinUrl);
    linkify("tiktok", C.contact.tiktokUrl);
    linkify("instagram", C.contact.instagramUrl);
  }

  /* ---------- تسليم الأزواج للمترجم ---------- */
  window.SCOPE_PAIRS = PAIRS;
})();
