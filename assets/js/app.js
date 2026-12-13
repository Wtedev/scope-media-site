/* ============================================================
   SCOPE MEDIA — motion layer (dependency-free)
   ============================================================ */
(() => {
  "use strict";

  const q = (s, c = document) => c.querySelector(s);
  const qa = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = window.matchMedia("(hover: none)").matches;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------- 1. PRELOADER ---------- */
  const loader = q("#loader");
  const count = q("#loaderCount");
  const fill = q("#loaderFill");

  function bootDone() {
    document.body.classList.remove("is-locked");
    loader.classList.add("done");
    // fire hero intro
    q(".hero")?.classList.add("ready");
    playSplit(q(".hero__title"));
    revealVisible();
  }

  document.body.classList.add("is-locked");
  if (reduced) {
    // يُؤجَّل إلى ما بعد تنفيذ الملف كاملًا، وإلا استُدعي المراقب قبل تعريفه
    requestAnimationFrame(bootDone);
  } else {
    let p = 0;
    const tick = setInterval(() => {
      p += Math.random() * 2 + 2;
      if (p >= 100) {
        p = 100;
        clearInterval(tick);
        setTimeout(bootDone, 650);
      }
      count.textContent = Math.floor(p);
      fill.style.width = p + "%";
    }, 100);
  }

  /* ---------- 2. SPLIT TEXT (word mask reveal) ---------- */
  function split(el) {
    if (!el || el.dataset.done) return;
    el.dataset.done = "1";
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    words.forEach((w, i) => {
      const line = document.createElement("span");
      line.className = "line";
      const word = document.createElement("span");
      word.className = "word";
      word.textContent = w;
      word.style.transitionDelay = Math.min(i * 0.038, 0.42) + "s";
      line.appendChild(word);
      el.appendChild(line);
      el.appendChild(document.createTextNode(" "));
    });
    el.classList.add("split");
  }
  function playSplit(el) {
    if (el) el.classList.add("in");
  }
  qa("[data-split]").forEach(split);

  /* ---------- 3. REVEAL ON SCROLL ---------- */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        if (e.target.dataset.count !== undefined) runCounter(e.target);
        io.unobserve(e.target);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
  );
  function revealVisible() {
    qa(".reveal, [data-split], [data-count]").forEach((el) => io.observe(el));
  }
  revealVisible();
  /* الأقسام المبنية بعد الإقلاع (آراء العملاء) تسجّل عناصرها في المراقب نفسه —
     فترث العتبة والتوقيت واحترام تقليل الحركة بدل مراقب ثانٍ يخالفهما */
  window.SCOPE_REVEAL = revealVisible;

  /* ---------- 4. COUNTERS ---------- */
  function runCounter(el) {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    if (reduced) {
      el.textContent = target + suffix;
      return;
    }
    const dur = 1600;
    const t0 = performance.now();
    const step = (t) => {
      const p = clamp((t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.floor(target * eased).toLocaleString("en-US") + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- 5. HEADER ---------- */
  const hdr = q("#hdr");
  const bar = q("#scrollBar");
  let lastY = 0;

  const quick = q("#quick");

  function onScrollHeader() {
    const y = window.scrollY;
    hdr.classList.toggle("solid", y > 40);
    hdr.classList.toggle("hide", y > 320 && y > lastY && !menuOpen);
    // زر التواصل السريع يظهر بعد تجاوز الهيرو ويختفي عند لوح التواصل
    if (quick) {
      const cta = q("#contact");
      const nearCta = cta && cta.getBoundingClientRect().top < innerHeight * 0.75;
      quick.classList.toggle("on", y > innerHeight * 0.9 && !nearCta);
    }
    lastY = y;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
  }

  /* ---------- 6. MOBILE MENU ---------- */
  const burger = q("#burger");
  const menu = q("#menu");
  let menuOpen = false;
  burger.addEventListener("click", () => {
    menuOpen = !menuOpen;
    burger.classList.toggle("on", menuOpen);
    menu.classList.toggle("on", menuOpen);
    document.body.classList.toggle("is-locked", menuOpen);
  });
  qa("#menu a").forEach((a) =>
    a.addEventListener("click", () => {
      menuOpen = false;
      burger.classList.remove("on");
      menu.classList.remove("on");
      document.body.classList.remove("is-locked");
    })
  );

  /* ---------- 7. CUSTOM CURSOR ---------- */
  const cursor = q("#cursor");
  const label = q(".cursor__label", cursor);
  if (!isTouch && !reduced) {
    let cx = innerWidth / 2,
      cy = innerHeight / 2,
      tx = cx,
      ty = cy;
    cursor.classList.add("on");
    addEventListener("mousemove", (e) => {
      tx = e.clientX;
      ty = e.clientY;
      cursor.classList.add("live");
    });
    (function loop() {
      cx = lerp(cx, tx, 0.18);
      cy = lerp(cy, ty, 0.18);
      cursor.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    })();

    // تفويض الحدث بدل الربط لكل عنصر — ليعمل مع العناصر التي تُنشأ لاحقًا
    let cursorTarget = null;
    document.addEventListener("mouseover", (e) => {
      const el = e.target.closest("[data-cursor]");
      if (el === cursorTarget) return;
      cursorTarget = el;
      if (el) {
        cursor.classList.add("grow");
        label.textContent = el.dataset.cursor;
      } else {
        cursor.classList.remove("grow");
        label.textContent = "";
      }
    });
  }

  /* ---------- 8. MAGNETIC BUTTONS ---------- */
  if (!isTouch && !reduced) {
    qa(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * 0.22}px,${y * 0.3}px)`;
      });
      el.addEventListener("mouseleave", () => (el.style.transform = ""));
    });
  }

  /* ---------- 9. SERVICE CARD GLOW FOLLOW ---------- */
  qa(".svc__card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", r.right - e.clientX + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });

  /* ---------- 10. PARALLAX + HORIZONTAL PROCESS ---------- */
  const parallaxEls = qa("[data-parallax]");
  const process = q("#process");
  const track = q("#procTrack");
  const procBar = q("#procBar");
  let targetX = 0,
    currentX = 0;

  function measure() {
    if (!track || !process) return 0;
    if (process.classList.contains("process--grid")) {
      process.style.removeProperty("height");
      return 0;
    }
    const shift = Math.max(0, track.scrollWidth - innerWidth);
    // scroll distance == horizontal travel (×1.25 for a calmer pace) + one viewport
    process.style.height = innerHeight + shift * 1.25 + "px";
    return shift;
  }
  let maxShift = measure();

  function onScroll() {
    onScrollHeader();

    if (!reduced) {
      parallaxEls.forEach((el) => {
        const r = el.getBoundingClientRect();
        const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        el.style.transform = `translate3d(0,${p * parseFloat(el.dataset.parallax) * 260}px,0)`;
      });
    }

    if (process && track && !process.classList.contains("process--grid")) {
      const r = process.getBoundingClientRect();
      const total = process.offsetHeight - innerHeight;
      const p = clamp(-r.top / total);
      targetX = p * maxShift;
      procBar.style.width = p * 100 + "%";
    }
  }

  (function raf() {
    currentX = lerp(currentX, targetX, reduced ? 1 : 0.1);
    if (track && !process?.classList.contains("process--grid")) track.style.transform = `translate3d(${currentX}px,0,0)`; // RTL: content flows right→left
    requestAnimationFrame(raf);
  })();

  addEventListener("scroll", onScroll, { passive: true });
  addEventListener(
    "resize",
    () => {
      maxShift = measure();
      onScroll();
    },
    { passive: true }
  );
  onScroll();

  /* ---------- 11. STUDIO LIGHT — follows the pointer across the three pillars ---------- */
  qa(".pillars li").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
      card.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
      card.classList.add("is-tracking");
    });
    card.addEventListener("pointerleave", () => {
      card.classList.remove("is-tracking");
      card.style.removeProperty("--mx");
      card.style.removeProperty("--my");
    });
  });

  /* ---------- 12. SMOOTH ANCHORS ---------- */
  qa('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const t = q(id);
      if (!t) return;
      e.preventDefault();
      window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 70, behavior: "smooth" });
    });
  });

  /* ---------- 13. MOBILE CAMPAIGN SLIDER ---------- */
  const campaignSlider = q("#campaignSlider");
  if (campaignSlider) {
    const campaignCards = [...campaignSlider.querySelectorAll(".success-story")];
    const campaignPrev = q("[data-campaign-prev]");
    const campaignNext = q("[data-campaign-next]");
    let campaignIndex = 0;

    const showCampaign = (step) => {
      if (!campaignCards.length) return;
      campaignIndex = (campaignIndex + step + campaignCards.length) % campaignCards.length;
      campaignCards[campaignIndex].scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "nearest",
        inline: "start",
      });
    };

    campaignPrev?.addEventListener("click", () => showCampaign(-1));
    campaignNext?.addEventListener("click", () => showCampaign(1));
  }

  /* ---------- 14. GOOGLE DRIVE VIDEO PLAYER ---------- */
  const videoModal = q("#videoModal");
  const drivePlayer = q("#drivePlayer");
  const videoModalTitle = q("#videoModalTitle");
  let lastVideoTrigger = null;

  const closeVideo = () => {
    if (!videoModal || !drivePlayer) return;
    videoModal.classList.remove("is-open");
    videoModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("video-is-open");
    drivePlayer.src = "about:blank";
    lastVideoTrigger?.focus({ preventScroll: true });
  };

  qa("[data-drive-id]").forEach((card) => {
    card.addEventListener("click", (event) => {
      if (!videoModal || !drivePlayer) return;
      event.preventDefault();
      const id = card.dataset.driveId;
      if (!id) return;
      lastVideoTrigger = card;
      const title = card.querySelector(".wcard__foot b")?.textContent?.trim() || (window.SCOPE_T ? window.SCOPE_T("عرض العمل") : "عرض العمل");
      if (videoModalTitle) videoModalTitle.textContent = title;
      drivePlayer.src = `https://drive.google.com/file/d/${encodeURIComponent(id)}/preview?autoplay=1`;
      videoModal.classList.add("is-open");
      videoModal.setAttribute("aria-hidden", "false");
      document.body.classList.add("video-is-open");
      q(".video-modal__close", videoModal)?.focus({ preventScroll: true });
    });
  });

  qa("[data-video-close]").forEach((button) => button.addEventListener("click", closeVideo));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && videoModal?.classList.contains("is-open")) closeVideo();
  });
})();
