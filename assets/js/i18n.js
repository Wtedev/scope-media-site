/* ============================================================
   SCOPE MEDIA — Arabic / English switcher
   يعمل قبل بقية السكربتات: يلتقط النصوص والخصائص القابلة للترجمة
   مرة واحدة، ثم يبدّلها مع اتجاه الصفحة، ويحفظ الاختيار.
   ============================================================ */
(() => {
  "use strict";

  const PAIRS = [
    /* --- عام / اللودر / الهيدر --- */
    ["سكوب ميديا .. نروح أبعد", "Scope Media .. We go further"],
    ["خدماتنا", "Services"],
    ["أعمالنا", "Our Work"],
    ["عملاؤنا", "Clients"],
    ["تواصل معنا", "Contact Us"],
    ["القائمة", "Menu"],
    ["سكوب ميديا: الصفحة الرئيسية", "Scope Media: Home"],

    /* --- الهيرو --- */
    ["للإنتاج المرئي والحلول التسويقية", "Visual Production & Marketing Solutions"],
    ["نصنع محتوى يُترجم الأفكار إلى أثر", "We craft content that turns ideas into impact"],
    ["شركة متخصصة في الإنتاج المرئي والحلول التسويقية الإبداعية، وُلدنا من شغفٍ بصناعة محتوى يعكس هويتنا ويحمل صوت أرضنا وقصصها.", "A studio specialized in visual production and creative marketing — born from a passion for content that reflects who we are and carries the voice of our land and its stories."],
    ["لنكون شركاء المرحلة في كل خطوة.", "Partners of the journey, at every step."],
    ["شاهد أعمالنا", "See Our Work"],
    ["نروح", "GO"],
    ["أبعـد", "FURTHER"],
    ["مرّر", "Scroll"],

    /* --- التيكر --- */
    ["الإعلانات المرئية", "Video Ads"],
    ["الأفلام الوثائقية", "Documentaries"],
    ["الأفلام السينمائية", "Cinematic Films"],
    ["موشن جرافيك", "Motion Graphics"],
    ["برامج تلفزيونية", "TV Shows"],
    ["حلقات البودكاست", "Podcast Episodes"],
    ["ريلز وسوشال ميديا", "Reels & Social"],
    ["تغطية الفعاليات", "Event Coverage"],

    /* --- الأرقام --- */
    ["أرقام سكوب ميديا", "Scope Media in numbers"],
    ["المشاريع المنتجة", "Projects delivered"],
    ["حلقة منتجة — موسم كامل", "Episodes produced — a full season"],
    ["جهة وطنية شريكة", "National partners"],

    /* --- الرؤية والرسالة والقيم --- */
    ["الرؤية", "Vision"],
    ["الوجهة الأولى في صناعة المحتوى المرئي والتسويقي.", "To be the first destination in visual and marketing content."],
    ["الرسالة", "Mission"],
    ["بناء حملات واستراتيجيات تسويقية قائمة على الإبداع والابتكار تمنح عملاءنا قيمة حقيقية وميزة تنافسية مستدامة.", "Building creative, innovation-driven campaigns and strategies that give our clients real value and a lasting competitive edge."],
    ["قيمنا", "Our Values"],
    ["خمس لقطات تصنع أسلوبنا", "Five frames that define our style"],
    ["الإبداع", "Creativity"],
    ["لا نكتفي بالأفكار المألوفة، بل نبحث عن الزاوية التي تمنح كل قصة حضورًا مختلفًا.", "We go beyond familiar ideas, hunting for the angle that gives every story a presence of its own."],
    ["الجودة", "Quality"],
    ["نوازن بين الإبداع والإتقان، لنقدّم جودةً تُرى وتُسمع.", "We balance creativity with craft — quality you can see and hear."],
    ["الابتكار", "Innovation"],
    ["نكتشف زوايا جديدة، لنقدّم محتوى يصنع الفارق.", "We uncover new angles to create content that makes the difference."],
    ["التميز", "Excellence"],
    ["نرفع سقف الجودة في كل عمل، لنترك أثرًا لا يُنسى.", "We raise the bar with every project, leaving a mark that lasts."],
    ["الاحترافية", "Professionalism"],
    ["نحوّل الخبرة إلى نتائج، والإتقان إلى قيمة.", "We turn expertise into results, and precision into value."],

    /* --- الخدمات --- */
    ["خدمات صُممت لتواكب رحلة علامتكم", "Services built for your brand's journey"],
    ["من صناعة المحتوى إلى تحقيق النتائج.", "From content creation to measurable results."],
    ["الإنتاج المرئي", "Visual Production"],
    ["نحوّل الأفكار إلى صورة ومعنى، انطلاقًا من توليد الفكرة وكتابة المحتوى وتنفيذه، انتهاءً بتقديمه كمنتجٍ مرئي متكامل — من خلال أمهر الخبرات وأحدث التقنيات.", "We turn ideas into image and meaning — from concept and scriptwriting to execution — delivered as a complete visual product through top talent and the latest technology."],
    ["الأفلام القصيرة", "Short Films"],
    ["محتوى التواصل الاجتماعي السريع (ريلز)", "Fast social content (Reels)"],
    ["تغطية الفعاليات والمؤتمرات", "Events & conference coverage"],
    ["الحلول التسويقية", "Marketing Solutions"],
    ["نقود حضور العلامات التجارية عبر حلول تسويقية متكاملة تحقق نموًا مستدامًا وأثرًا ملموسًا.", "We lead brand presence with integrated marketing solutions that drive sustainable growth and tangible impact."],
    ["إنتاج الهويات البصرية والرقمية", "Visual & digital identity design"],
    ["إعداد الاستراتيجيات التسويقية", "Marketing strategy"],
    ["إدارة منصات التواصل الاجتماعي", "Social media management"],
    ["كتابة المحتوى التسويقي", "Marketing copywriting"],
    ["التصاميم الجرافيكية", "Graphic design"],
    ["إدارة الحملات الإعلانية", "Ad campaign management"],
    ["تحليل الأداء وقياس النتائج", "Performance analysis & reporting"],

    /* --- لحظة العلامة --- */
    ["سكوب ميديا: نروح أبعد", "Scope Media: We go further"],
    ["في الفكرة، في الصورة، في الأثر", "In the idea, in the image, in the impact"],
    ["في الفكرة", "In the idea"],
    ["في الصورة", "In the image"],
    ["في الأثر", "In the impact"],
    ["نروح أبعد", "We go further"],

    /* --- الأعمال --- */
    ["أبرز أعمالنا", "Featured Work"],
    ["قصص أنتجناها وتحوّلت إلى أثر", "Stories we produced that became impact"],
    ["اطلب عرض الأعمال الكامل", "Request the full portfolio"],
    ["برنامج ترفيهي توثيقي", "Documentary entertainment show"],
    ["بنتي السنعة", "Benti Al-Sanaa"],
    ["برنامج عن فنون الطهي، يسلّط الضوء على غنى التراث السعودي للطعام الشعبي بأسلوب بصري دافئ وقصص إنسانية.", "A culinary show spotlighting the richness of Saudi food heritage through a warm visual style and human stories."],
    ["مشاهدة بنتي السنعة على شاهد", "Watch Benti Al-Sanaa on Shahid"],
    ["روابط مشاهدة بنتي السنعة", "Benti Al-Sanaa watch links"],
    ["شاهد على شاهد", "Watch on Shahid"],
    ["شاهد على يوتيوب", "Watch on YouTube"],
    ["حلقة منتجة", "Episodes produced"],
    ["موسم", "Season"],
    ["كامل", "Complete"],
    ["شاهد", "Shahid"],
    ["وقناة SBC", "& SBC channel"],
    ["هوية برنامج بنتي السنعة داخل مطبخ تراثي", "Benti Al-Sanaa show identity in a heritage kitchen"],

    ["فريق يصنع بطل", "A Team Makes a Hero"],
    ["فيلم — قصة ملهمة عن صناعة الأبطال", "Film — an inspiring story of making heroes"],
    ["مشاهدة فيلم فريق يصنع بطل", "Watch: A Team Makes a Hero"],
    ["لقطة من فيلم فريق يصنع بطل", "Still from A Team Makes a Hero"],
    ["الرعاية النهارية", "Daycare"],
    ["فيلم قصير — قصة عن تحديات القطاع", "Short film — the sector's challenges"],
    ["مشاهدة فيلم الرعاية النهارية", "Watch: Daycare"],
    ["لقطة من فيلم الرعاية النهارية", "Still from Daycare"],
    ["جمعية إرواء", "Erwaa Association"],
    ["موشن جرافيك — فيلم تعريفي", "Motion graphic — introductory film"],
    ["مشاهدة فيلم إرواء التعريفي", "Watch: Erwaa introductory film"],
    ["لقطة من فيلم إرواء التعريفي", "Still from the Erwaa film"],
    ["خطوة", "Khotwa"],
    ["فيلم يوم التأسيس — مركز أكتف موفمنت", "Founding Day film — Active Movement Center"],
    ["مشاهدة فيلم خطوة", "Watch: Khotwa"],
    ["لقطة من فيلم خطوة ليوم التأسيس", "Still from the Khotwa Founding Day film"],
    ["تسويق لفرصة", "Marketing an Opportunity"],
    ["إعلان — الميناء الجاف بالقصيم", "Ad — Qassim Dry Port"],
    ["مشاهدة إعلان تسويق لفرصة", "Watch: Marketing an Opportunity"],
    ["لقطة من إعلان الميناء الجاف بالقصيم", "Still from the Qassim Dry Port ad"],
    ["صح بدنك", "Sah Badanak"],
    ["إعلان — حملة صحية", "Ad — health campaign"],
    ["مشاهدة إعلان صح بدنك", "Watch: Sah Badanak"],
    ["لقطة من إعلان صح بدنك", "Still from the Sah Badanak ad"],

    /* --- الحملات والهويات --- */
    ["الحملات والهويات", "Campaigns & Identities"],
    ["حضور يُرى قبل أن يُشرح", "Presence that is seen before it is explained"],
    ["نحوّل الفكرة إلى منظومة بصرية متكاملة، تحضر بذات القوة في الحملة والهوية وكل نقطة اتصال.", "We turn the idea into a complete visual system that shows up with equal force across campaign, identity, and every touchpoint."],
    ["قصص نجاح الحملات التسويقية", "Marketing campaign success stories"],
    ["قصص نجاح موثقة بالأرقام", "Success stories, documented in numbers"],
    ["التنقل بين حملات التسويق", "Navigate campaigns"],
    ["الحملة السابقة", "Previous campaign"],
    ["الحملة التالية", "Next campaign"],

    ["أكتف موفمنت · القسم النسائي", "Active Movement · Women's Section"],
    ["خصوصية تبني الثقة.", "Privacy that builds trust."],
    ["وثقة تحرّك المبيعات.", "Trust that moves sales."],
    ["بمحتوى يخاطب المرأة ويدعم خصوصيتها، وحملات ممولة وتعاون مع مؤثرات، تحوّل حضور القسم النسائي إلى اهتمام وحجز ونمو ملموس.", "With content that speaks to women and protects their privacy — plus paid campaigns and influencer collaborations — the women's section turned presence into interest, bookings, and measurable growth."],
    ["لماذا نجحت؟", "Why it worked"],
    ["فهم دقيق للجمهور، ورسالة تبني الثقة قبل أن تطلب الحجز.", "A precise read of the audience — and a message that builds trust before asking for the booking."],
    ["نمو المبيعات", "Sales growth"],
    ["تيك توك", "TikTok"],
    ["سناب", "Snapchat"],
    ["إنستقرام", "Instagram"],
    ["نماذج محتوى حملة القسم النسائي للعلاج الطبيعي", "Content samples from the women's physiotherapy campaign"],
    ["مقطع من محتوى الحملة الرقمية", "Clip from the digital campaign"],

    ["أكتف موفمنت · تنشيط الحجوزات", "Active Movement · Booking Revival"],
    ["أسبوعان أعادا", "Two weeks that"],
    ["ترتيب الطلب.", "reset demand."],
    ["حملة مركزة سوّقت التخصصات بمواد مرئية وعرض حتى 30%، لتوزيع الحجوزات على الأطباء ورفع إشغال الجداول.", "A focused campaign marketed each specialty with visual content and offers up to 30% — spreading bookings across physicians and lifting schedule occupancy."],
    ["عرض واضح، مدة محددة، ومحتوى يربط كل تخصص بحاجة حقيقية.", "A clear offer, a fixed window, and content linking every specialty to a real need."],
    ["إغلاق جدول الفترة", "Full schedule closed"],
    ["عبر الروابط", "Via links"],
    ["الاستفسارات", "Inquiries"],
    ["نماذج المحتوى البصري لحملة تنشيط الحجوزات", "Visual content samples from the booking revival campaign"],
    ["مقطع من حملة تنشيط الحجوزات", "Clip from the booking revival campaign"],

    ["قدراتي · حملة القبول والتسجيل", "Qudurati · Admission Campaign"],
    ["من نصف مليون", "From half a million"],
    ["إلى أكثر من مليون ونصف.", "to over a million and a half."],
    ["أعدنا بناء حملة القبول برسالة وتنفيذ وتوزيع أقوى، فتجاوزت نتيجة العام السابق بثلاثة أضعاف والحملة ما زالت مستمرة.", "We rebuilt the admission campaign with a stronger message, execution, and distribution — beating last year's result threefold, and the campaign is still running."],
    ["تعلمنا من الأداء السابق، ثم رفعنا قوة الفكرة وسرعة التوزيع.", "We learned from past performance, then raised the idea's power and the speed of distribution."],
    ["أضعاف العام الماضي", "× last year"],
    ["هذا العام", "This year"],
    ["الأسبوع الأول", "First week"],
    ["العام الماضي", "Last year"],
    ["المنظومة البصرية لحملة قدراتي الخبرة تفرق", "Visual system of the Qudurati campaign"],
    ["تطبيق حملة قدراتي على لوحة خارجية", "Qudurati campaign on an outdoor board"],

    ["الهويات البصرية", "Visual Identities"],
    ["هوية تُعرف، حتى قبل أن تُقرأ.", "An identity you recognize before you read it."],
    ["هوية تُعرف.", "An identity you recognize."],
    ["حتى قبل أن تُقرأ.", "Before you even read it."],
    ["الاستراتيجية", "Strategy"],
    ["النظام البصري", "Visual System"],
    ["تطبيقات الهوية", "Identity Applications"],

    /* --- العملاء --- */
    ["جهات", "Names"],
    ["وثقت بنا", "that trusted us"],
    ["شعارات الجهات التي وثقت بسكوب ميديا", "Logos of organizations that trusted Scope Media"],
    ["وأكثر", "And more"],

    /* --- التواصل --- */
    ["لنبدأ", "Let's begin"],
    ["كل حكاية تحمل هوية أصحابها، وكل علامة تستحق أن تظهر بصورة تشبهها", "Every story carries its owners' identity — and every brand deserves to appear in a picture that looks like it"],
    ["في سكوب ميديا، نصنع محتوى يعبّر عنك، يلامس جمهورك، ويحوّل قصتك إلى تجربة تُروى.", "At Scope Media we craft content that speaks for you, reaches your audience, and turns your story into an experience worth telling."],
    ["أو اتصل مباشرة", "Or call directly"],
    ["واتساب", "WhatsApp"],
    ["نموذج التواصل", "Contact form"],
    ["احكِ لنا عن مشروعك", "Tell us about your project"],
    ["رجوع", "Back"],
    ["الاسم", "Name"],
    ["اسمك أو اسم الجهة", "Your name or organization"],
    ["رقم الجوال", "Mobile number"],
    ["البريد الإلكتروني", "Email"],
    ["الخدمة المطلوبة", "Requested service"],
    ["اختر خدمة أو أكثر", "Choose one or more services"],
    ["مشروع إعلامي", "Media project"],
    ["غير محدد", "Not specified"],
    ["تفاصيل المشروع", "Project details"],
    ["الفكرة، النطاق، الجدول الزمني…", "The idea, scope, timeline…"],
    ["إرسال الطلب", "Send request"],
    ["نرد خلال يوم عمل واحد.", "We reply within one business day."],
    ["وصلنا طلبك", "Request received"],
    ["شكرًا لك. سنتواصل معك على الرقم الذي تركته خلال يوم عمل واحد.", "Thank you — we will reach you on the number you left within one business day."],
    ["إرسال طلب آخر", "Send another request"],

    /* --- رسائل التحقق (تُستدعى من contact.js عبر SCOPE_T) --- */
    ["نحتاج اسمك من فضلك.", "We need your name, please."],
    ["أدخل رقم جوال سعودي صحيح، مثل 0512345678.", "Enter a valid Saudi mobile number — e.g. 0512345678."],
    ["تحقّق من صيغة البريد.", "Check the email format."],
    ["خدمات محددة", "services selected"],

    /* --- التقديم على إعلان (نموذج مبنيّ من اللوحة) --- */
    ["التقديم على:", "Applying for:"],
    ["هذا الحقل مطلوب", "This field is required."],
    ["اختر…", "Choose…"],
    ["مجانًا", "Free"],
    ["قدّم الآن", "Apply now"],
    ["نموذج التقديم", "Application form"],
    ["تفاصيل إضافية", "More details"],
    ["اكتب باختصار…", "Tell us briefly…"],
    ["إغلاق", "Close"],
    ["افتح العمل", "Open project"],

    /* --- تقييم الخدمة (صفحة rate/ وقسم الآراء) --- */
    ["عميل", "Client"],
    ["آراء عملائنا", "Client reviews"],
    ["ثقة تُروى بكلماتهم", "Trust, in their words"],
    ["تقييم الخدمة", "Rate our service"],
    ["أوافق على نشر تقييمي على موقع سكوب ميديا", "I agree to publish my review on Scope Media’s website"],
    ["انشروه بدون ذكر اسمي", "Publish it without my name"],
    ["إرسال التقييم", "Send review"],
    ["شكرًا لك", "Thank you"],
    ["زيارة الموقع", "Visit the website"],
    ["اختر عدد النجوم", "Choose a star rating"],
    ["من 5", "of 5"],
    ["جارٍ التحميل…", "Loading…"],
    ["الرابط غير صالح أو انتهت صلاحيته. تواصل معنا.", "This link is invalid or expired. Please contact us."],
    ["تم استلام تقييمك مسبقًا، شكرًا لك.", "Your review was already received. Thank you."],
    ["معاينة للفريق: لن يُحفظ أي تقييم", "Team preview: no review will be saved"],
    ["أعد فتح الرابط بعد قليل، أو تواصل معنا.", "Open the link again shortly, or contact us."],
    ["تعذّر الإرسال، أعد المحاولة بعد قليل.", "Could not send — please try again shortly."],
    ["اسمك أو اسم جهتك", "Your name or organization"],
    ["هذا الرابط ناقص: ينقصه رمز التقييم. اطلب الرابط من جديد.", "This link is incomplete — it must carry the rating code after ?t= — please request it again."],
    ["كما تحب أن يظهر", "As you'd like it to appear"],
    ["جارٍ الإرسال…", "Sending…"],
    ["خطوة أخيرة", "One last step"],
    ["اضغط الزر أدناه ليفتح واتساب برسالتك جاهزة، ثم أرسلها ليصلنا طلبك.",
     "Tap the button below to open WhatsApp with your message ready — send it so we receive your request."],
    ["راسلنا على البريد أدناه ليصلنا طلبك.", "Email us below so we receive your request."],
    ["تابع على واتساب", "Continue on WhatsApp"],
    ["أرسل بالبريد", "Send by email"],
    ["أدخل رقمًا صحيحًا", "Enter a valid number."],
    ["وصلنا طلب تقديمك", "Application received"],

    /* --- التذييل --- */
    ["العنوان", "Address"],
    ["52381 — شارع تركي عبدالله العطيشان", "52381 — Turki Abdullah Al-Otaishan St."],
    ["حي المنتزه، بريدة | القصيم", "Al-Muntazah Dist., Buraydah | Qassim"],
    ["المملكة العربية السعودية", "Saudi Arabia"],
    ["أوقات العمل", "Working Hours"],
    ["الأحد — الخميس", "Sunday — Thursday"],
    ["8:00 صباحًا — 4:00 مساءً", "8:00 AM — 4:00 PM"],
    ["تواصل", "Contact"],
    ["تابعنا", "Follow Us"],
    ["وسائل التواصل الاجتماعي", "Social media"],
    ["إكس", "X"],
    ["لينكدإن", "LinkedIn"],
    ["تيك توك", "TikTok"],
    ["إنستقرام", "Instagram"],
    ["© سكوب ميديا. جميع الحقوق محفوظة.", "© Scope Media. All rights reserved."],
    ["سكوب ميديا", "Scope Media"],

    /* --- المشغّل وزر التواصل السريع --- */
    ["مشغّل أعمال سكوب ميديا", "Scope Media works player"],
    ["عرض العمل", "Watch the work"],
    ["إغلاق الفيديو", "Close video"],
    ["فيديو من أعمال سكوب ميديا", "A video from Scope Media works"],
    ["تواصل سريع", "Quick chat"],

    /* --- قيم data-cursor --- */
    ["ابدأ", "Start"],
    ["تشغيل", "Play"],
    ["اكتب لنا", "Write to us"],
    ["اتصل", "Call"],
    ["أرسل", "Send"],
  ];

  const norm = (s) => String(s || "").replace(/\s+/g, " ").trim();
  /* أزواج المحتوى القادمة من content/site.js (عبر render.js) تُدمج فوق
     القاموس المدمج — فتغلبه عند التعارض ويبقى هو احتياطًا للنصوص الثابتة */
  const ALL = Array.isArray(window.SCOPE_PAIRS) ? PAIRS.concat(window.SCOPE_PAIRS) : PAIRS;
  const MAP = new Map(ALL.map(([a, e]) => [norm(a), e]));

  const META = {
    titleAr: document.title,
    titleEn: window.SCOPE_META_EN?.title || "Scope Media | Visual Production & Marketing Solutions",
    descEl: document.querySelector('meta[name="description"]'),
    descAr: document.querySelector('meta[name="description"]')?.getAttribute("content") || "",
    descEn: window.SCOPE_META_EN?.desc || "Scope Media — a Saudi studio for visual production and creative marketing solutions. We craft content that turns ideas into impact.",
  };

  /* العناوين المُقسَّمة حرفيًا (data-split) تُبدَّل ككتلة واحدة */
  const splitReg = [];
  document.querySelectorAll("[data-split]").forEach((el) => {
    const en = MAP.get(norm(el.textContent));
    if (en) splitReg.push({ el, ar: norm(el.textContent), en });
  });

  /* العقد النصية */
  const textReg = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      const p = n.parentElement;
      if (!p || /^(SCRIPT|STYLE|IFRAME)$/.test(p.tagName)) return NodeFilter.FILTER_REJECT;
      if (p.closest("[data-split]")) return NodeFilter.FILTER_REJECT;
      return MAP.has(norm(n.nodeValue)) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    },
  });
  let tn;
  while ((tn = walker.nextNode())) textReg.push({ node: tn, ar: tn.nodeValue, en: MAP.get(norm(tn.nodeValue)) });

  /* الخصائص */
  const ATTRS = ["data-cursor", "aria-label", "placeholder", "title", "alt"];
  const attrReg = [];
  document.querySelectorAll("*").forEach((el) => {
    for (const a of ATTRS) {
      const v = el.getAttribute?.(a);
      if (v && MAP.has(norm(v))) attrReg.push({ el, attr: a, ar: v, en: MAP.get(norm(v)) });
    }
  });

  let lang = "ar";
  const apply = (next) => {
    lang = next === "en" ? "en" : "ar";
    const en = lang === "en";
    document.documentElement.lang = en ? "en" : "ar";
    document.documentElement.dir = en ? "ltr" : "rtl";
    document.body.classList.toggle("lang-en", en);
    textReg.forEach((r) => { r.node.nodeValue = en ? r.en : r.ar; });
    attrReg.forEach((r) => r.el.setAttribute(r.attr, en ? r.en : r.ar));
    splitReg.forEach((r) => { r.el.textContent = en ? r.en : r.ar; });
    document.title = en ? META.titleEn : META.titleAr;
    META.descEl?.setAttribute("content", en ? META.descEn : META.descAr);
    document.querySelectorAll(".lang-switch").forEach((b) => {
      b.textContent = en ? "ع" : "EN";
      b.setAttribute("aria-label", en ? "التبديل إلى العربية" : "Switch to English");
    });
    try { localStorage.setItem("scope-lang", lang); } catch {}
    window.SCOPE_LANG = lang;
    dispatchEvent(new CustomEvent("scope:lang", { detail: { lang } }));
  };

  window.SCOPE_T = (s) => (lang === "en" ? MAP.get(norm(s)) || s : s);
  window.SCOPE_LANG = "ar";

  document.querySelectorAll(".lang-switch").forEach((b) =>
    b.addEventListener("click", () => apply(lang === "en" ? "ar" : "en"))
  );

  let saved = "ar";
  try { saved = localStorage.getItem("scope-lang") || "ar"; } catch {}
  if (saved === "en") apply("en");
})();
