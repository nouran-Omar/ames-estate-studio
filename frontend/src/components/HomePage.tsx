import type { Language, Theme } from "../i18n";

type Copy = {
  nav: [string, string, string]; language: string; theme: string; cta: string;
  eyebrow: string; title: string; lead: string; primary: string; secondary: string; photo: string;
  stats: [string, string][]; howEyebrow: string; howTitle: string; howLead: string;
  pipeline: { title: string; body: string }[]; capabilitiesEyebrow: string; capabilitiesTitle: string;
  capabilities: { title: string; body: string }[]; previewEyebrow: string; previewTitle: string;
  preview: { number: string; title: string; body: string }[]; start: string; faqEyebrow: string;
  faqTitle: string; faq: { q: string; a: string }[]; footerLead: string; attribution: string;
  disclaimer: string; footerHome: string; startAlt: string;
};

const COPY: Record<Language, Copy> = {
  en: {
    nav: ["How it works", "Data & pipeline", "FAQ"], language: "العربية", theme: "Toggle color theme",
    cta: "Start 4-step valuation", eyebrow: "A clear view of a home’s modeled value",
    title: "Understand the numbers behind a home estimate.",
    lead: "Build a property profile in four guided steps, then explore an estimate grounded in Ames, Iowa’s historical home sales.",
    primary: "Start valuation", secondary: "How the pipeline works", photo: "A considered view of residential architecture · Photo via Unsplash",
    stats: [["1,460", "training homes"], ["261", "encoded features"], ["0.8942", "validation R²"], ["0.1405", "validation log RMSE"]],
    howEyebrow: "From raw records to a useful estimate", howTitle: "How the project works, end to end",
    howLead: "A compact view of the real data and inference path behind this portfolio project.",
    pipeline: [
      { title: "Audit the data", body: "Keep structural absences meaningful: a missing garage, pool, fence, fireplace, alley or basement is represented as “None”. Other gaps use training-set medians or modes." },
      { title: "Build useful features", body: "Derive TotalSF from basement and floor areas, and HouseAgeAtSale from the sale year minus the construction year." },
      { title: "Encode and align", body: "One-hot encode categories, then align every request to the same 261 training columns. New categories cannot shift the model’s inputs." },
      { title: "Scale and estimate", body: "Fit StandardScaler on training features and use GradientBoostingRegressor on log1p(SalePrice); convert the output back with expm1." },
      { title: "Explore the result", body: "Complete a guided four-step property profile, then review the estimate, model price factors, dataset context and recent scenarios." },
    ],
    capabilitiesEyebrow: "Designed to be inspectable", capabilitiesTitle: "Useful details, clearly bounded",
    capabilities: [
      { title: "One consistent pipeline", body: "Training and inference share the same engineered features, scaler and feature-column alignment." },
      { title: "An indicative range", body: "The displayed range uses ±1 validation log RMSE. It is an uncertainty guide, not a confidence interval or appraisal." },
      { title: "Arabic and English", body: "Switch language and reading direction instantly. The brand stays in English while Arabic content uses RTL layout." },
      { title: "A fast, static landing", body: "The overview, pipeline, project facts and FAQs render without a model call. The API starts only when you enter the valuation." },
    ],
    previewEyebrow: "Know what you will enter", previewTitle: "Four steps from context to estimate",
    preview: [
      { number: "01", title: "Property context", body: "Construction and sale years, neighborhood and zoning." },
      { number: "02", title: "Structure & dimensions", body: "Build quality, condition, living and basement areas, floors and lot size." },
      { number: "03", title: "Rooms & amenities", body: "Baths, bedrooms, kitchen quality, garage, fireplaces and central air." },
      { number: "04", title: "Review the estimate", body: "Explore the estimate, model factors, dataset context and saved scenarios." },
    ],
    start: "Start step 1", faqEyebrow: "Straight answers", faqTitle: "Frequently asked questions",
    faq: [
      { q: "What currency does the estimate use?", a: "The model predicts SalePrice in US dollars (USD), the unit used in the Ames Housing training data." },
      { q: "Why show log RMSE as well as a dollar range?", a: "The model is trained on log1p(SalePrice). Validation log RMSE (0.1405) summarizes typical error in log space; the interface converts the prediction to dollars and shows an indicative ±1 log-RMSE range." },
      { q: "How are missing optional features handled?", a: "Structural absences such as no garage, basement, pool or fireplace use the dataset’s “None” category. Remaining numeric or categorical gaps use training-set medians or modes." },
      { q: "What if the valuation service is starting up?", a: "The landing page remains available. When you start a valuation, the interface shows a waiting or offline message and lets you retry after the API wakes." },
    ],
    footerLead: "A transparent, guided home-value modeling experience for Ames, Iowa.",
    attribution: "Dataset: Ames Housing by Dean De Cock.",
    disclaimer: "Estimates are statistical projections from historical sales. They are not current-market values or certified appraisals.",
    footerHome: "Home", startAlt: "Open the four-step valuation",
  },
  ar: {
    nav: ["كيف يعمل", "البيانات والنموذج", "الأسئلة الشائعة"], language: "EN", theme: "تغيير المظهر الفاتح أو الداكن",
    cta: "ابدئي التقييم في 4 خطوات", eyebrow: "صورة واضحة للقيمة التي يتوقعها النموذج",
    title: "افهمي الأرقام وراء تقدير العقار.",
    lead: "أنشئي ملفًا للعقار في أربع خطوات بسيطة، ثم استكشفي تقديرًا مبنيًا على مبيعات المنازل التاريخية في أميس، آيوا.",
    primary: "ابدئي التقييم", secondary: "كيف يعمل النموذج؟", photo: "نظرة على العمارة السكنية · الصورة من Unsplash",
    stats: [["1,460", "منزلًا في التدريب"], ["261", "ميزة مشفّرة"], ["0.8942", "R² للتحقق"], ["0.1405", "خطأ لوغاريتمي للتحقق"]],
    howEyebrow: "من السجلات إلى التقدير", howTitle: "كيف يعمل المشروع من البداية للنهاية",
    howLead: "ملخص لمسار البيانات والاستدلال الفعلي داخل هذا المشروع.",
    pipeline: [
      { title: "مراجعة البيانات", body: "نحافظ على معنى غياب بعض العناصر: عدم وجود جراج أو مسبح أو سور أو مدفأة أو ممر أو قبو يُمثّل بالقيمة “None”. أما الفجوات الأخرى فتُعالج بوسيط أو منوال بيانات التدريب." },
      { title: "إنشاء ميزات مفيدة", body: "نحسب TotalSF من مساحة القبو والطابقين، وHouseAgeAtSale من سنة البيع ناقص سنة البناء." },
      { title: "الترميز والمحاذاة", body: "نحوّل الفئات إلى أعمدة رقمية ثم نحاذي كل طلب مع أعمدة التدريب الـ261 نفسها، حتى لا تغيّر الفئات الجديدة مدخلات النموذج." },
      { title: "التحجيم والتقدير", body: "نلائم StandardScaler على ميزات التدريب، ونستخدم GradientBoostingRegressor لتوقع log1p(SalePrice)، ثم نحوّل الناتج عبر expm1." },
      { title: "استكشاف النتيجة", body: "أكملي ملف العقار في أربع خطوات، ثم راجعي التقدير وعوامل النموذج وبيانات التدريب والسيناريوهات الأخيرة." },
    ],
    capabilitiesEyebrow: "تجربة قابلة للفهم", capabilitiesTitle: "تفاصيل مفيدة وحدود واضحة",
    capabilities: [
      { title: "مسار متسق", body: "تستخدم عملية التدريب والاستدلال الميزات المُهندسة والمقياس ومحاذاة الأعمدة نفسها." },
      { title: "نطاق إرشادي", body: "يعرض النطاق ±1 من خطأ التحقق اللوغاريتمي. هو مؤشر تقريبي، وليس فترة ثقة أو تقييمًا عقاريًا." },
      { title: "عربي وإنجليزي", body: "بدّلي اللغة واتجاه القراءة فورًا. يظل اسم العلامة بالإنجليزية، بينما يُعرض المحتوى العربي باتجاه RTL." },
      { title: "صفحة بداية سريعة", body: "تُعرض المقدمة وخطوات المشروع وحقائقه والأسئلة الشائعة دون الاتصال بالنموذج. يبدأ طلب الـAPI عند دخول التقييم فقط." },
    ],
    previewEyebrow: "اعرفي البيانات المطلوبة", previewTitle: "أربع خطوات من معلومات العقار إلى التقدير",
    preview: [
      { number: "01", title: "معلومات العقار", body: "سنوات البناء والبيع والحي والتصنيف العمراني." },
      { number: "02", title: "المساحة والإنشاء", body: "جودة البناء وحالته ومساحات المعيشة والقبو والطوابق والأرض." },
      { number: "03", title: "الغرف والمرافق", body: "الحمامات وغرف النوم وجودة المطبخ والجراج والمدفأة والتكييف المركزي." },
      { number: "04", title: "مراجعة التقدير", body: "استكشفي التقدير وعوامل النموذج وسياق البيانات والسيناريوهات المحفوظة." },
    ],
    start: "ابدئي من الخطوة الأولى", faqEyebrow: "إجابات مباشرة", faqTitle: "الأسئلة الشائعة",
    faq: [
      { q: "ما العملة المستخدمة في التقدير؟", a: "يتوقع النموذج سعر البيع بالدولار الأمريكي (USD)، وهي العملة المستخدمة في بيانات تدريب Ames Housing." },
      { q: "لماذا يظهر الخطأ اللوغاريتمي بجانب نطاق بالدولار؟", a: "يتدرب النموذج على log1p(SalePrice). يلخص خطأ التحقق اللوغاريتمي (0.1405) مقدار الخطأ المعتاد في المقياس اللوغاريتمي؛ ثم يحوّل التطبيق التقدير إلى دولار ويعرض نطاقًا إرشاديًا قدره ±1 من هذا الخطأ." },
      { q: "كيف تُعالج الميزات الاختيارية الغائبة؟", a: "غياب عنصر بنيوي مثل الجراج أو القبو أو المسبح أو المدفأة يُمثّل بفئة “None”. وتُملأ الفجوات العددية أو الفئوية الأخرى بوسيط أو منوال بيانات التدريب." },
      { q: "ماذا لو كانت خدمة التقييم قيد التشغيل؟", a: "تظل صفحة البداية متاحة. عند بدء التقييم، تعرض الواجهة رسالة انتظار أو عدم اتصال، ويمكنك إعادة المحاولة بعد بدء الـAPI." },
    ],
    footerLead: "تجربة واضحة وتفاعلية لتقدير قيمة المنازل في أميس، آيوا.",
    attribution: "البيانات: Ames Housing من Dean De Cock.",
    disclaimer: "التقديرات توقعات إحصائية من مبيعات تاريخية، وليست قيمة سوقية حالية أو تقييمًا عقاريًا معتمدًا.",
    footerHome: "الرئيسية", startAlt: "افتحي التقييم في أربع خطوات",
  },
};

function BrandMark() {
  return <a href="#home" className="landing-brand" aria-label="Ames Estate Studio — Home">
    <svg viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="11" fill="currentColor" /><path d="m7 18 11-10 11 10v10h-8v-7h-6v7H7z" fill="#C25934" /></svg>
    <span>Ames Estate Studio</span>
  </a>;
}

export default function HomePage({ language, theme, onLanguage, onTheme, onStart }: {
  language: Language; theme: Theme; onLanguage: () => void; onTheme: () => void; onStart: () => void;
}) {
  const c = COPY[language];
  const rtl = language === "ar";
  const goTo = (id: string) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return <div className="landing-shell" dir={rtl ? "rtl" : "ltr"}>
    <a className="landing-skip" href="#landing-main">{rtl ? "تخطي إلى المحتوى الرئيسي" : "Skip to main content"}</a>
    <header className="landing-header">
      <div className="landing-header-inner">
        <BrandMark />
        <nav className="landing-nav" aria-label={rtl ? "روابط الصفحة" : "Page navigation"}>
          <a href="#how-it-works" onClick={goTo("how-it-works")}>{c.nav[0]}</a>
          <a href="#pipeline" onClick={goTo("pipeline")}>{c.nav[1]}</a>
          <a href="#faq" onClick={goTo("faq")}>{c.nav[2]}</a>
        </nav>
        <div className="landing-controls">
          <button type="button" className="landing-utility" onClick={onLanguage} aria-label={rtl ? "Switch to English" : "التبديل إلى العربية"}>{c.language}</button>
          <button type="button" className="landing-utility landing-theme" onClick={onTheme} aria-label={c.theme} title={c.theme}>{theme === "light" ? "◐" : "☼"}</button>
          <button type="button" className="landing-cta landing-nav-cta" onClick={onStart}>{c.cta}<span aria-hidden="true"> ↗</span></button>
        </div>
      </div>
    </header>

    <main id="landing-main">
      <section className="landing-hero" id="home" aria-labelledby="hero-title">
        <div className="landing-container hero-grid">
          <div className="hero-copy">
            <p className="landing-eyebrow"><span />{c.eyebrow}</p>
            <h1 id="hero-title">{c.title}</h1>
            <p className="hero-lead">{c.lead}</p>
            <div className="hero-actions">
              <button type="button" className="landing-cta" onClick={onStart}>{c.primary}<span aria-hidden="true"> ↗</span></button>
              <a className="landing-secondary" href="#how-it-works" onClick={goTo("how-it-works")}>{c.secondary}<span aria-hidden="true"> ↓</span></a>
            </div>
            <div className="hero-stats" aria-label={rtl ? "حقائق عن النموذج" : "Model facts"}>
              {c.stats.map(([value, label]) => <div className="hero-stat" key={label}><strong className="landing-num">{value}</strong><span>{label}</span></div>)}
            </div>
          </div>
          <figure className="hero-visual">
            <div className="hero-photo-frame"><img src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85" alt={rtl ? "منزل عصري بتصميم داخلي مفتوح ومطبخ متصل بغرفة المعيشة" : "Contemporary home interior with an open kitchen and living area"} width="1200" height="1450" fetchPriority="high" />
              <div className="photo-index"><span className="photo-dot" />{rtl ? "العمارة السكنية · أميس" : "Residential architecture · Ames"}</div>
            </div>
            <figcaption>{c.photo}</figcaption>
            <div className="hero-stamp" aria-hidden="true"><span>AMES</span><strong>IA</strong><small>STUDIO<br />01 / 04</small></div>
          </figure>
        </div>
      </section>

      <section id="how-it-works" className="landing-section pipeline-section" aria-labelledby="pipeline-title">
        <div className="landing-container">
          <div className="section-heading"><p className="landing-eyebrow">{c.howEyebrow}</p><h2 id="pipeline-title">{c.howTitle}</h2><p>{c.howLead}</p></div>
          <div className="pipeline-grid" id="pipeline">
            {c.pipeline.map((item, index) => <article className="pipeline-card" key={item.title}>
              <div className="pipeline-card-top"><span className="pipeline-number landing-num">0{index + 1}</span><span className="pipeline-line" /></div>
              <h3>{item.title}</h3><p>{item.body}</p>
            </article>)}
          </div>
          <div className="dataset-band"><span className="dataset-label">{rtl ? "بيانات Ames Housing" : "AMES HOUSING DATASET"}</span><div><strong>1,460</strong><span>{rtl ? "عقار تدريب" : "training homes"}</span><i>·</i><strong>1,459</strong><span>{rtl ? "عقار اختبار" : "test homes"}</span><i>·</i><strong>261</strong><span>{rtl ? "عمودًا للنموذج" : "model columns"}</span></div></div>
        </div>
      </section>

      <section className="landing-section capabilities-section" aria-labelledby="capabilities-title">
        <div className="landing-container">
          <div className="section-heading"><p className="landing-eyebrow">{c.capabilitiesEyebrow}</p><h2 id="capabilities-title">{c.capabilitiesTitle}</h2></div>
          <div className="capabilities-grid">
            {c.capabilities.map((item, index) => <article className="capability-card" key={item.title}>
              <span className="capability-icon" aria-hidden="true">{["↗", "±", "文", "ϟ"][index]}</span><h3>{item.title}</h3><p>{item.body}</p>
            </article>)}
          </div>
        </div>
      </section>

      <section className="landing-section steps-section" aria-labelledby="steps-title">
        <div className="landing-container">
          <div className="section-heading"><p className="landing-eyebrow">{c.previewEyebrow}</p><h2 id="steps-title">{c.previewTitle}</h2></div>
          <div className="steps-preview-grid">
            {c.preview.map((item) => <article className="steps-preview-card" key={item.number}><span className="step-preview-number landing-num">{item.number}</span><h3>{item.title}</h3><p>{item.body}</p></article>)}
          </div>
          <div className="steps-callout"><p>{rtl ? "بيانات واقعية، خطوات واضحة، وحدود معلنة." : "Real data. Clear steps. Honest limits."}</p><button type="button" className="landing-cta" onClick={onStart}>{c.start}<span aria-hidden="true"> ↗</span></button></div>
        </div>
      </section>

      <section id="faq" className="landing-section faq-section" aria-labelledby="faq-title">
        <div className="landing-container faq-layout">
          <div className="section-heading"><p className="landing-eyebrow">{c.faqEyebrow}</p><h2 id="faq-title">{c.faqTitle}</h2></div>
          <div className="faq-list">{c.faq.map((item) => <details className="faq-item" key={item.q}><summary>{item.q}<span aria-hidden="true">+</span></summary><p>{item.a}</p></details>)}</div>
        </div>
      </section>
    </main>

    <footer className="landing-footer">
      <div className="landing-container">
        <div className="footer-main"><div className="footer-brand"><BrandMark /><p>{c.footerLead}</p></div>
          <nav className="footer-links" aria-label={rtl ? "روابط سريعة" : "Quick links"}>
            <a href="#home" onClick={goTo("home")}>{c.footerHome}</a><button type="button" onClick={onStart}>{c.startAlt}</button><a href="#pipeline" onClick={goTo("pipeline")}>{c.nav[1]}</a><a href="#faq" onClick={goTo("faq")}>{c.nav[2]}</a>
          </nav>
        </div>
        <div className="footer-bottom"><p>{c.attribution}</p><p>{c.disclaimer}</p><span className="footer-locale landing-num">{language.toUpperCase()} · {theme.toUpperCase()}</span></div>
      </div>
    </footer>
  </div>;
}
