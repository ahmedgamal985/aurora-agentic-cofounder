export type Lang = 'en' | 'ar'

const en = {
  header: {
    features: 'Features',
    pricing: 'Pricing',
    faq: 'FAQ',
    exploreDemo: 'Explore Demo',
    startFree: 'START FREE →',
  },
  hero: {
    line1: 'Meet Your Agentic',
    line2: 'AI Co-Founder',
    tagline: 'Built for women founders and all entrepreneurs. 5 sections. 70 tools. Women Founders hub. User safety & fraud readiness. From idea to pitch.',
    ctaPrimary: 'START FREE – NO CARD →',
    ctaSecondary: 'Explore Demo',
    rotating: [
      'How do I plan my runway and financials?',
      'How do I structure my founding team?',
      'When is the right time to launch?',
      'Where do I even start with my startup?',
      'How do I build a business model that works?',
      'What should my pitch deck actually include?',
      'Is my startup investor-ready?',
      "What's my go-to-market strategy?",
    ],
  },
  sectionsOverview: {
    hint: '← scroll to explore all 5 sections →',
    sectionLabel: 'SECTION',
    tools: 'tools',
    sections: {
      '01': { title: 'Foundation', description: 'Vision, model, and market positioning from day one.' },
      '02': { title: 'Planning', description: 'Product, marketing, sales, legal, IP strategy, Scam Detector, Contract Checker.' },
      '03': { title: 'Launch', description: 'Go-to-market, pricing, distribution, and launch event.' },
      '04': { title: 'Growth', description: 'Feedback, experiments, partnerships, and scaling ops.' },
      '05': { title: 'Financials', description: 'Budget, cash flow, fundraising, and investor readiness.' },
    },
  },
  howItWorks: {
    subtitle: '// How It Works',
    title: 'From Zero to Investor-Ready',
    tagline: 'Three steps. Zero blank pages.',
    steps: [
      { title: 'Answer Guided Questions', description: 'Each tool walks you through structured prompts. No guessing.' },
      { title: 'Watch It Connect', description: 'Your BMC auto-shapes your GTM. Financials feed the pitch deck.' },
      { title: 'Check Readiness', description: "See exactly what's missing. Fix gaps before investors find them." },
    ],
  },
  demoSection: {
    subtitle: '// See It In Action',
    title: 'Explore the Full',
    titleHighlight: 'Demo Experience',
    desc: 'Walk through every tool with CloudFlow — our sample startup. See how sections connect and outputs auto-generate.',
    cta: 'LAUNCH INTERACTIVE DEMO →',
    readinessScore: 'Readiness Score',
    cloudFlow: 'CloudFlow SaaS',
    progressList: [
      { label: 'Foundation', meta: '9/9 complete' },
      { label: 'Planning', meta: '10/10 complete' },
      { label: 'Launch', meta: '5/8 in progress' },
      { label: 'Growth', meta: 'not started' },
    ],
    generateDeck: 'Generate Pitch Deck →',
    option1: 'Browse all 70 tools with real sample data',
    option2: 'See auto-connections between sections',
    toggleLang: 'Toggle Arabic ↔ English instantly',
  },
  testimonials: {
    title: 'Trusted by women founders and entrepreneurs',
    subtitle: 'From idea to pitch — Aurora is for everyone',
  },
  pricing: {
    label: 'Pricing',
    title: 'Simple, Honest Pricing',
    subtitle: 'Start free. Upgrade when you’re ready.',
  },
  faq: {
    title: 'Frequently asked',
  },
  ctaBlock: {
    title: 'Ready to Build Your Startup',
    titleHighlight: 'the Right Way?',
    subline: 'Aurora supports women founders and entrepreneurs worldwide. 5 sections. 70 tools. Women Founders hub. User safety first. Your keys, your device (BYOK).',
    primary: 'START FREE — NO CARD →',
    secondary: 'Explore Demo',
    disclaimer: 'no credit card • cancel anytime',
  },
  footer: {
    tagline: "Meet Your Agentic AI Co-Founder",
    copyright: '© 2026',
    product: 'PRODUCT',
    features: 'Features',
    pricing: 'Pricing',
    demo: 'Demo',
    sections: 'SECTIONS',
    account: 'ACCOUNT',
    login: 'Login',
    signUp: 'Sign Up',
    support: 'Support',
    privacy: 'Privacy',
    terms: 'Terms',
    contact: 'Contact',
  },
}

const ar: typeof en = {
  header: {
    features: 'المميزات',
    pricing: 'الأسعار',
    faq: 'الأسئلة الشائعة',
    exploreDemo: 'استكشف التجربة',
    startFree: 'ابدأ مجاناً ←',
  },
  hero: {
    line1: 'تعرف على الشريك المؤسس',
    line2: 'الذكي بالذكاء الاصطناعي',
    tagline: 'مصمم لمؤسسات الأعمال وجميع رواد الأعمال. ٥ أقسام. ٧٠ أداة. مركز رائدات الأعمال. سلامة المستخدم وجاهزية الاحتيال. من الفكرة إلى العرض.',
    ctaPrimary: 'ابدأ مجاناً – بدون بطاقة ←',
    ctaSecondary: 'استكشف التجربة',
    rotating: [
      'كيف أخطط للتمويل والجريان النقدي؟',
      'كيف أبني فريق التأسيس؟',
      'متى الوقت المناسب للإطلاق؟',
      'من أين أبدأ بمشروعي الناشئ؟',
      'كيف أبني نموذج عمل ناجح؟',
      'ماذا يجب أن يتضمن عرضي للمستثمرين؟',
      'هل مشروعي جاهز للمستثمرين؟',
      'ما استراتيجية دخولي للسوق؟',
    ],
  },
  sectionsOverview: {
    hint: '← مرر لاستكشاف الأقسام الخمسة →',
    sectionLabel: 'القسم',
    tools: 'أدوات',
    sections: {
      '01': { title: 'الأساسيات', description: 'الرؤية ونموذج العمل وموضع السوق من اليوم الأول.' },
      '02': { title: 'الخطة', description: 'المنتج والتسويق والمبيعات والقانون والملكية الفكرية وكاشف الاحتيال ومراجعة العقود.' },
      '03': { title: 'الإطلاق', description: 'دخول السوق والتسعير والتوزيع وفعالية الإطلاق.' },
      '04': { title: 'النمو', description: 'التغذية الراجعة والتجارب والشراكات والتوسع.' },
      '05': { title: 'الأرقام', description: 'الميزانية والتدفق النقدي وجمع التمويل والجاهزية للمستثمرين.' },
    },
  },
  howItWorks: {
    subtitle: '// كيف يعمل',
    title: 'من الصفر إلى الجاهزية للمستثمر',
    tagline: 'ثلاث خطوات. بدون صفحات فارغة.',
    steps: [
      { title: 'أجب على أسئلة موجهة', description: 'كل أداة تأخذك عبر أسئلة منظمة. بدون تخمين.' },
      { title: 'شاهد الربط التلقائي', description: 'نموذج عملك يحدد استراتيجية الدخول. الأرقام تغذي عرضك.' },
      { title: 'تحقق من الجاهزية', description: 'اعرف بالضبط ما ينقص. أصلح الفجوات قبل المستثمرين.' },
    ],
  },
  demoSection: {
    subtitle: '// شاهدها تعمل',
    title: 'استكشف تجربة',
    titleHighlight: 'الديمو الكاملة',
    desc: 'تجول في كل الأدوات مع CloudFlow — مشروعنا النموذجي. شاهد كيف تتصل الأقسام وتُولد المخرجات تلقائياً.',
    cta: 'تشغيل التجربة التفاعلية ←',
    readinessScore: 'درجة الجاهزية',
    cloudFlow: 'CloudFlow SaaS',
    progressList: [
      { label: 'الأساسيات', meta: '٩/٩ مكتمل' },
      { label: 'الخطة', meta: '١٠/١٠ مكتمل' },
      { label: 'الإطلاق', meta: '٥/٨ قيد التنفيذ' },
      { label: 'النمو', meta: 'لم يبدأ' },
    ],
    generateDeck: 'إنشاء عرض المستثمرين ←',
    option1: 'تصفح ٧٠ أداة مع بيانات نموذجية حقيقية',
    option2: 'شاهد الربط التلقائي بين الأقسام',
    toggleLang: 'تبديل العربية ↔ الإنجليزية فوراً',
  },
  testimonials: {
    title: 'يثق بنا مؤسسات الأعمال ورواد الأعمال',
    subtitle: 'من الفكرة إلى العرض — Aurora للجميع',
  },
  pricing: {
    label: 'الأسعار',
    title: 'أسعار بسيطة وواضحة',
    subtitle: 'ابدأ مجاناً. ترقّ عندما تكون جاهزاً. ابنِ للأبد.',
  },
  faq: {
    title: 'الأسئلة المتكررة',
  },
  ctaBlock: {
    title: 'جاهز لبناء مشروعك الناشئ',
    titleHighlight: 'بالطريقة الصحيحة؟',
    subline: 'Aurora يدعم مؤسسات الأعمال ورواد الأعمال. ٥ أقسام. ٧٠ أداة. مركز رائدات الأعمال. سلامة المستخدم أولاً. مفاتيحك على جهازك (BYOK).',
    primary: 'ابدأ مجاناً — بدون بطاقة ←',
    secondary: 'استكشف التجربة',
    disclaimer: 'بدون بطاقة ائتمان • إلغاء في أي وقت',
  },
  footer: {
    tagline: 'تعرف على الشريك المؤسس الذكي بالذكاء الاصطناعي',
    copyright: '© ٢٠٢٦',
    product: 'المنتج',
    features: 'المميزات',
    pricing: 'الأسعار',
    demo: 'التجربة',
    sections: 'الأقسام',
    account: 'الحساب',
    login: 'تسجيل الدخول',
    signUp: 'إنشاء حساب',
    support: 'الدعم',
    privacy: 'الخصوصية',
    terms: 'الشروط',
    contact: 'تواصل',
  },
}

export const translations: Record<Lang, typeof en> = { en, ar }

function get(obj: Record<string, unknown>, path: string): unknown {
  const keys = path.split('.')
  let current: unknown = obj
  for (const key of keys) {
    if (current == null || typeof current !== 'object') return undefined
    current = (current as Record<string, unknown>)[key]
  }
  return current
}

export function t(lang: Lang, path: string): unknown {
  const val = get(translations[lang] as Record<string, unknown>, path)
  if (val !== undefined && val !== null) return val
  return get(translations.en as Record<string, unknown>, path)
}
