/* ============================================================
   SCOPE MEDIA — Hero FX  «سبوت لايت مسرحي»
   كشّاف مثبّت أعلى يسار الكادر يرسل مخروط ضوء حجمي يسقط على العنوان،
   ويتبع المؤشر بانسيابية كأن أحدهم يوجّه الكشّاف يدويًا.
   غبار يتوهّج داخل المخروط فقط + بركة ضوء عند نقطة السقوط + وميض عدسة نادر.
   الألوان: أخضر النمو #92E0A1 والأبيض النقي فقط (BRAND-SYSTEM.md §3)
   ============================================================ */
(() => {
  "use strict";
  const cv = document.getElementById("heroFx");
  if (!cv) return;
  const hero = cv.closest(".hero") || document.body;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ctx = cv.getContext("2d", { alpha: true });
  const G = "146,224,161";
  const W = "255,255,255";

  let w = 0, h = 0, dpr = 1, raf = 0, t = 0, alive = true;
  let dust = [], streaks = [];
  let hasMouse = false, mvx = 0.5, mvy = 0.5;   // موضع المؤشر (نسبي)
  let tx = 0, ty = 0, ctx_ = 0, cty = 0;        // هدف الكشّاف الحالي والمنعّم

  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* مصدر الضوء: خارج الكادر أعلى اليسار — كشّاف معلّق */
  const src = () => ({ x: -0.06 * w, y: -0.12 * h });
  /* الهدف الافتراضي: كتلة العنوان (يمين الكادر في التخطيط العربي) */
  const home = () => ({ x: 0.66 * w, y: 0.38 * h });

  function resize() {
    const r = cv.getBoundingClientRect();
    w = r.width; h = r.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const hm = home();
    if (!ctx_) { ctx_ = hm.x; cty = hm.y; }
    seedDust();
  }

  function seedDust() {
    const n = Math.max(50, Math.min(210, Math.round((w * h) / 7000)));
    dust = Array.from({ length: n }, () => ({
      x: rnd(0, w), y: rnd(0, h),
      r: rnd(0.5, 2.4),
      vx: rnd(-0.05, 0.13), vy: rnd(-0.20, -0.03),
      a: rnd(0.25, 1), ph: rnd(0, Math.PI * 2), sp: rnd(0.004, 0.014),
    }));
  }

  /* ---------- مخروط الضوء الحجمي ---------- */
  function drawBeam(S, T, flick) {
    const dx = T.x - S.x, dy = T.y - S.y;
    const ang = Math.atan2(dy, dx);
    const L = Math.hypot(w, h) * 1.7;
    const layers = 1;

    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < layers; i++) {
      const k = 0;
      const ha = 0.19;                               // مخروط واحد واسع وواضح
      const alpha = 0.32 * flick;
      const a1 = ang - ha, a2 = ang + ha;

      const g = ctx.createLinearGradient(S.x, S.y, S.x + Math.cos(ang) * L, S.y + Math.sin(ang) * L);
      g.addColorStop(0, `rgba(${W},${alpha * 1.15})`);
      g.addColorStop(0.14, `rgba(${G},${alpha})`);
      g.addColorStop(0.62, `rgba(${G},${alpha * 0.42})`);
      g.addColorStop(1, `rgba(${G},0)`);

      ctx.beginPath();
      ctx.moveTo(S.x, S.y);
      ctx.lineTo(S.x + Math.cos(a1) * L, S.y + Math.sin(a1) * L);
      ctx.lineTo(S.x + Math.cos(a2) * L, S.y + Math.sin(a2) * L);
      ctx.closePath();
      ctx.fillStyle = g;
      ctx.fill();
    }

    /* عدسة الكشّاف نفسها — نقطة ضوء ساطعة عند المصدر */
    const lens = ctx.createRadialGradient(S.x, S.y, 0, S.x, S.y, Math.min(w, h) * 0.3);
    lens.addColorStop(0, `rgba(${W},${0.22 * flick})`);
    lens.addColorStop(0.35, `rgba(${G},${0.10 * flick})`);
    lens.addColorStop(1, `rgba(${G},0)`);
    ctx.fillStyle = lens;
    ctx.beginPath();
    ctx.arc(S.x, S.y, Math.min(w, h) * 0.3, 0, Math.PI * 2);
    ctx.fill();

    /* بركة الضوء عند نقطة السقوط — بيضاوية بميل المخروط */
    const R = Math.min(w, h) * 0.34;
    ctx.save();
    ctx.translate(T.x, T.y);
    ctx.rotate(ang);
    ctx.scale(1.45, 1);
    const pool = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
    pool.addColorStop(0, `rgba(${W},${0.13 * flick})`);
    pool.addColorStop(0.28, `rgba(${G},${0.14 * flick})`);
    pool.addColorStop(0.7, `rgba(${G},${0.04 * flick})`);
    pool.addColorStop(1, `rgba(${G},0)`);
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.globalCompositeOperation = "source-over";
  }

  // يمرر شكل مخروط الضوء نفسه إلى CSS حتى يكشف النص أينما عبر الشعاع، لا عند نقطة نهايته فقط.
  function syncBeamMask(S, T) {
    const ang = Math.atan2(T.y - S.y, T.x - S.x);
    const L = Math.hypot(w, h) * 1.7;
    const ha = 0.19;
    const p1 = { x: S.x + Math.cos(ang - ha) * L, y: S.y + Math.sin(ang - ha) * L };
    const p2 = { x: S.x + Math.cos(ang + ha) * L, y: S.y + Math.sin(ang + ha) * L };
    const x = (v) => ((v / w) * 100).toFixed(2) + "%";
    const y = (v) => ((v / h) * 100).toFixed(2) + "%";
    hero.style.setProperty("--beam-clip", `polygon(${x(S.x)} ${y(S.y)},${x(p1.x)} ${y(p1.y)},${x(p2.x)} ${y(p2.y)})`);
  }

  /* ---------- الغبار: يضيء داخل المخروط فقط ---------- */
  function drawDust(S, T, flick) {
    const ang = Math.atan2(T.y - S.y, T.x - S.x);
    ctx.globalCompositeOperation = "lighter";
    for (const m of dust) {
      m.x += m.vx; m.y += m.vy; m.ph += m.sp;
      if (m.y < -4) { m.y = h + 4; m.x = rnd(0, w); }
      if (m.x < -4) m.x = w + 4;
      if (m.x > w + 4) m.x = -4;

      let da = Math.atan2(m.y - S.y, m.x - S.x) - ang;
      while (da > Math.PI) da -= Math.PI * 2;
      while (da < -Math.PI) da += Math.PI * 2;
      const inBeam = clamp(1 - Math.abs(da) / 0.22, 0, 1);   // 1 داخل المخروط
      if (inBeam <= 0.02) continue;

      const twinkle = 0.45 + Math.sin(m.ph) * 0.55;
      const a = m.a * twinkle * inBeam * 0.75 * flick;
      if (a < 0.02) continue;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${inBeam > 0.75 ? W : G},${a})`;
      ctx.fill();
      if (m.r > 1.6 && a > 0.3) {
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * 5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${G},${a * 0.1})`;
        ctx.fill();
      }
    }
    ctx.globalCompositeOperation = "source-over";
  }

  /* ---------- وميض عدسة أنامورفيك نادر ---------- */
  function spawnStreak(T) {
    streaks.push({ y: T.y, born: t, life: 1500, h: rnd(1.2, 2.4) });
    if (streaks.length > 1) streaks.shift();
  }
  function drawStreaks() {
    ctx.globalCompositeOperation = "lighter";
    for (let i = streaks.length - 1; i >= 0; i--) {
      const s = streaks[i];
      const p = (t - s.born) / s.life;
      if (p > 1) { streaks.splice(i, 1); continue; }
      const a = Math.sin(p * Math.PI) * 0.3;
      const half = w * 0.34;
      const cx = w * 0.5;
      const core = ctx.createLinearGradient(cx - half, 0, cx + half, 0);
      core.addColorStop(0, `rgba(${G},0)`);
      core.addColorStop(0.5, `rgba(${W},${a})`);
      core.addColorStop(1, `rgba(${G},0)`);
      ctx.fillStyle = core;
      ctx.fillRect(cx - half, s.y - s.h / 2, half * 2, s.h);
    }
    ctx.globalCompositeOperation = "source-over";
  }

  /* ---------- الحلقة ---------- */
  let lastS = 0;
  let lastMouseMove = 0;
  function frame(now) {
    if (!alive) return;
    t = now;
    ctx.clearRect(0, 0, w, h);

    const S = src(), hm = home();
    // الهدف: ينجذب للمؤشر مع بقاء ميل نحو كتلة العنوان
    const mouseActive = hasMouse && now - lastMouseMove < 1800;
    if (mouseActive) {
      tx = hm.x * 0.22 + mvx * w * 0.78;
      ty = hm.y * 0.22 + mvy * h * 0.78;
    } else {
      // مسار تلقائي للكشاف: يعبر الشاشة ويكشف الرسالة المخفية حتى دون استخدام المؤشر.
      tx = w * (0.5 + Math.sin(now / 3100) * 0.39);
      ty = h * (0.47 + Math.sin(now / 4300 + 0.85) * 0.16);
    }
    ctx_ += (tx - ctx_) * 0.055;                 // تنعيم كحركة كشّاف ثقيل
    cty += (ty - cty) * 0.055;
    const T = { x: ctx_, y: cty };

    // رجفة إضاءة خفيفة جدًا كمصابيح المسرح
    const flick = 0.94 + Math.sin(now / 620) * 0.035 + Math.sin(now / 217) * 0.025;

    drawBeam(S, T, flick);
    syncBeamMask(S, T);
    drawDust(S, T, flick);
    drawStreaks();

    // تمرير موضع بركة الضوء إلى CSS لإضاءة النص نفسه
    hero.style.setProperty("--sx", ((T.x / w) * 100).toFixed(2) + "%");
    hero.style.setProperty("--sy", ((T.y / h) * 100).toFixed(2) + "%");

    if (now - lastS > 8000) { lastS = now; spawnStreak(T); }
    raf = requestAnimationFrame(frame);
  }

  resize();
  addEventListener("resize", resize, { passive: true });
  addEventListener("mousemove", (e) => {
    const r = cv.getBoundingClientRect();
    mvx = clamp((e.clientX - r.left) / r.width, -0.2, 1.2);
    mvy = clamp((e.clientY - r.top) / r.height, -0.2, 1.2);
    hasMouse = true;
    lastMouseMove = performance.now();
  }, { passive: true });

  if (reduced) {
    const S = src(), T = home();
    drawBeam(S, T, 1);
    syncBeamMask(S, T);
    drawDust(S, T, 1);
    hero.style.setProperty("--sx", "66%");
    hero.style.setProperty("--sy", "38%");
  } else {
    raf = requestAnimationFrame(frame);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { alive = false; cancelAnimationFrame(raf); }
      else if (!alive) { alive = true; raf = requestAnimationFrame(frame); }
    });
    new IntersectionObserver((es) => {
      const vis = es[0].isIntersecting;
      if (vis && !alive) { alive = true; raf = requestAnimationFrame(frame); }
      if (!vis && alive) { alive = false; cancelAnimationFrame(raf); }
    }, { threshold: 0 }).observe(cv);
  }
})();
