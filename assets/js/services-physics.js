/* ============================================================
   SCOPE MEDIA — بوكسات الخدمات بفيزياء حقيقية
   كل خدمة كبسولة لها كتلة وجاذبية: تسقط من أعلى البطاقة، تصطدم
   بأخواتها وترتدّ وتتكوّم في القاع. ويمكن سحبها ورميها بالمؤشر.
   المحرّك: Matter.js (محلي، بلا CDN) · الألوان: أخضر النمو والأبيض فقط
   ============================================================ */
(() => {
  "use strict";
  const M = window.Matter;
  if (!M) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const { Engine, Runner, World, Bodies, Body, Composite, Mouse, MouseConstraint, Events } = M;

  const setups = [];

  function build(card) {
    const list = card.querySelector(".svc__list");
    if (!list) return null;
    const items = [...list.querySelectorAll("li")];
    // 1) نقيس الكبسولات وهي في تدفّقها الطبيعي
    const sizes = items.map((li) => {
      const s = li.firstElementChild;
      return { w: Math.round(s.offsetWidth), h: Math.round(s.offsetHeight) };
    });
    // 2) ثم نحوّل الحاوية إلى حوض فيزياء ونقيس أبعاده الحقيقية
    items.forEach((li, i) => {
      li.style.width = sizes[i].w + "px";
      li.style.height = sizes[i].h + "px";
    });
    list.classList.add("phys-on");
    const rect = list.getBoundingClientRect();
    const W = rect.width;
    const H = rect.height;
    if (W < 40 || H < 40) { list.classList.remove("phys-on"); return null; }

    const engine = Engine.create({ gravity: { x: 0, y: 1.05 } });
    const world = engine.world;

    const wall = (x, y, w, h) =>
      Bodies.rectangle(x, y, w, h, { isStatic: true, restitution: 0.25, friction: 0.4 });

    const T = 200; // سماكة الجدران
    World.add(world, [
      wall(W / 2, H + T / 2, W * 3, T),          // الأرضية
      wall(-T / 2, H / 2, T, H * 4),              // الجدار الأيسر
      wall(W + T / 2, H / 2, T, H * 4),           // الجدار الأيمن
    ]);

    const bodies = items.map((li, i) => {
      const { w, h } = sizes[i];
      // نقطة البداية: أعلى البطاقة خارج الإطار، بترتيب عشوائي أفقيًا
      const x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, W * (0.2 + Math.random() * 0.6)));
      const y = -80 - i * 90 - Math.random() * 60;
      const body = Bodies.rectangle(x, y, w, h, {
        chamfer: { radius: h / 2 - 0.5 },            // كبسولة كاملة الاستدارة
        restitution: 0.42,                          // ارتداد
        friction: 0.32,
        frictionAir: 0.012,
        density: 0.0016,
        angle: (Math.random() - 0.5) * 0.5,
      });
      body.plugin.el = li;
      body.plugin.w = w;
      body.plugin.h = h;
      // المؤشر يقول ما يمكن فعله فعلًا: هذه الكبسولة تُسحب وتُرمى
      li.dataset.cursor = "اسحب";
      return body;
    });

    // سقوط متتابع بدل دفعة واحدة
    bodies.forEach((b, i) => setTimeout(() => World.add(world, b), i * 130));

    // السحب والرمي بالمؤشر — على الأجهزة ذات المؤشر الدقيق فقط،
    // حتى لا يعترض اللمس تمرير الصفحة على الجوّال.
    if (matchMedia("(pointer: fine)").matches) {
      const mouse = Mouse.create(list);
      const mc = MouseConstraint.create(engine, {
        mouse,
        constraint: { stiffness: 0.16, render: { visible: false } },
      });
      World.add(world, mc);
      // لا نمنع تمرير الصفحة بعجلة الماوس فوق المنطقة
      mouse.element.removeEventListener("wheel", mouse.mousewheel);
      mouse.element.removeEventListener("DOMMouseScroll", mouse.mousewheel);
      Events.on(mc, "startdrag", () => list.classList.add("is-dragging"));
      Events.on(mc, "enddrag", () => list.classList.remove("is-dragging"));
    }

    const runner = Runner.create();
    Runner.run(runner, engine);

    /* الحلقة تحمل مفتاح إيقافها معها — بدونه تبقى حلقة قديمة تكتب من أجسام
       ميتة بينما تكتب الجديدة على العناصر نفسها، فتتجمّد الكبسولات. */
    let alive = true;
    let raf = 0;
    (function sync() {
      if (!alive) return;
      for (const b of bodies) {
        const el = b.plugin.el;
        el.style.transform =
          `translate3d(${(b.position.x - b.plugin.w / 2).toFixed(2)}px,` +
          `${(b.position.y - b.plugin.h / 2).toFixed(2)}px,0) rotate(${b.angle.toFixed(3)}rad)`;
      }
      raf = requestAnimationFrame(sync);
    })();

    const destroy = () => {
      alive = false;
      cancelAnimationFrame(raf);
      Runner.stop(runner);
      World.clear(world, false);
      Engine.clear(engine);
      list.classList.remove("phys-on");
      items.forEach((li) => { li.style.transform = ""; li.style.width = ""; li.style.height = ""; });
    };

    return { card, list, destroy, W, H };
  }

  const observers = [];

  function init() {
    document.querySelectorAll(".svc__card").forEach((card) => {
      const io = new IntersectionObserver(
        (es) => {
          if (!es[0].isIntersecting) return;
          const s = build(card);
          /* لا نفصل المراقب إلا بعد نجاح البناء — قد يفشل القياس مرة
             (مقاس صفري أثناء التخطيط) فنترك له فرصة أخرى بدل فشل صامت دائم. */
          if (!s) return;
          io.disconnect();
          setups.push(s);
        },
        { threshold: 0.25 }
      );
      io.observe(card);
      observers.push(io);
    });
  }

  function teardown() {
    while (observers.length) observers.pop().disconnect();
    while (setups.length) setups.pop().destroy();
  }

  // ننتظر الخطوط حتى تُقاس الكبسولات بمقاسها الحقيقي
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() =>
    setTimeout(init, 60)
  );

  /* إعادة البناء عند تغيّر العرض وحده. على الجوال يطوي شريط العنوان نفسه
     مع كل تمرير فيُطلق resize بارتفاع مختلف — وإعادة البناء حينها تقطع
     السقوط في منتصفه. العرض هو ما يغيّر تخطيط الحوض فعلًا. */
  let lastW = innerWidth;
  let rt;
  addEventListener("resize", () => {
    if (Math.abs(innerWidth - lastW) < 48) return;
    lastW = innerWidth;
    clearTimeout(rt);
    rt = setTimeout(() => {
      teardown();
      init();   // نعيد المراقبة: البطاقة خارج الشاشة تنتظر ظهورها بدل أن تسقط سرًّا
    }, 320);
  }, { passive: true });
})();
