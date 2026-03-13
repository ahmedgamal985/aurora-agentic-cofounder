/**
 * مدخل خاص بكل أداة فقط — سؤال واحد يظهر فوق زر التوليد.
 * السياق العام (الاسم + وصف سطر واحد) يُحدَّث من الداشبورد الرئيسية.
 */
export interface ToolPromptConfig {
  label: string
  labelAr: string
  placeholder: string
  placeholderAr: string
}

export const FOUNDATION_TOOL_PROMPTS: Record<string, ToolPromptConfig> = {
  'vision-mission': {
    label: 'What problem does your startup solve, and for whom?',
    labelAr: 'ما المشكلة التي تحلها شركتك ولمن؟',
    placeholder: 'e.g. SMBs waste 15+ hours/week on manual HR; we automate it for 10–200 employee companies',
    placeholderAr: 'مثال: المشاريع الصغيرة تضيع وقتاً كبيراً في الإدارة اليدوية؛ نحن ن automatize ذلك',
  },
  'value-proposition': {
    label: 'Who is your ideal customer and what\'s their main pain?',
    labelAr: 'من عميلك المثالي وما ألمه الرئيسي؟',
    placeholder: 'e.g. HR managers at mid-size companies who fear compliance errors',
    placeholderAr: 'مثال: مدراء الموارد البشرية في شركات متوسطة يخشون أخطاء الامتثال',
  },
  'target-audience': {
    label: 'Describe your primary customer in one line (role, size, region)',
    labelAr: 'صف عميلك الأساسي في سطر واحد (الدور، الحجم، المنطقة)',
    placeholder: 'e.g. Founders and ops managers at 10–50 person companies worldwide',
    placeholderAr: 'مثال: المؤسسون ومديرو العمليات في شركات 10–50 موظف حول العالم',
  },
  'problem-statement': {
    label: 'State the core problem your startup addresses in one sentence',
    labelAr: 'صغ المشكلة الأساسية التي تعالجها شركتك في جملة واحدة',
    placeholder: 'e.g. Teams lack a single tool that handles local compliance and their language',
    placeholderAr: 'مثال: الفرق تفتقد أداة واحدة تتعامل مع الامتثال المحلي ولغتهم',
  },
  'swot-analysis': {
    label: 'Your main strength and biggest external opportunity (one line)',
    labelAr: 'أهم نقطة قوة وأكبر فرصة خارجية (سطر واحد)',
    placeholder: 'e.g. Local compliance expertise; government push for SMB digitization',
    placeholderAr: 'مثال: خبرة محلية في الامتثال؛ دفع حكومي لرقمنة المشاريع الصغيرة',
  },
  'elevator-pitch': {
    label: 'In one line: what do you do and why should someone care?',
    labelAr: 'في سطر واحد: ماذا تفعل ولماذا يهم ذلك أحداً؟',
    placeholder: 'e.g. We cut HR admin time by 80% for SMBs with local-law compliance',
    placeholderAr: 'مثال: نخفض وقت إدارة الموارد البشرية 80% للمشاريع الصغيرة مع الامتثال المحلي',
  },
  'team-structure': {
    label: 'Current team size and the next role you need (one line)',
    labelAr: 'حجم الفريق الحالي وأهم دور تحتاج توظيفه (سطر واحد)',
    placeholder: 'e.g. 2 co-founders + 1 part-time designer; need CTO next',
    placeholderAr: 'مثال: مؤسسان + مصمم part-time؛ نحتاج CTO التالي',
  },
  'company-culture': {
    label: 'Your top 2–3 values or how you work (one line)',
    labelAr: 'أهم 2–3 قيم أو كيف تعملون (سطر واحد)',
    placeholder: 'e.g. Ship fast, async-first, user feedback drives decisions',
    placeholderAr: 'مثال: إطلاق سريع، عمل غير متزامن، ملاحظات المستخدم تقود القرارات',
  },
  'team-roles': {
    label: 'Who owns product vs growth vs tech decisions? (one line)',
    labelAr: 'من يملك قرارات المنتج مقابل النمو مقابل التقنية؟ (سطر واحد)',
    placeholder: 'e.g. CEO strategy/fundraising, CTO product+tech, growth lead channels',
    placeholderAr: 'مثال: CEO الاستراتيجية والتمويل، CTO المنتج والتقنية، قائد النمو القنوات',
  },
  'okrs': {
    label: 'Your main goal this quarter in one line',
    labelAr: 'هدفك الرئيسي هذا الربع في سطر واحد',
    placeholder: 'e.g. Reach $30K MRR and close pre-seed round',
    placeholderAr: 'مثال: الوصول إلى 30 ألف دولار MRR وإغلاق جولة pre-seed',
  },
  'business-model-canvas': {
    label: 'Describe your startup and who you serve in one line (or add a hint for the canvas)',
    labelAr: 'صف شركتك ومن تخدم في سطر واحد (أو أضف تلميحاً لنموذج العمل)',
    placeholder: 'e.g. B2B SaaS for SMBs — we automate HR and payroll with local compliance; target 10–200 employee companies',
    placeholderAr: 'مثال: ساس B2B للمشاريع الصغيرة — ن automatize الموارد البشرية والرواتب مع الامتثال المحلي',
  },
  'market-research': {
    label: 'Describe your market and target customers in one line',
    labelAr: 'صف السوق والعملاء المستهدفين في سطر واحد',
    placeholder: 'e.g. SMB HR software globally; companies with 10–200 employees needing local compliance',
    placeholderAr: 'مثال: برمجيات موارد بشرية للمشاريع الصغيرة عالمياً؛ شركات 10–200 موظف',
  },
  'competitor-analysis': {
    label: 'Who are your main competitors or alternatives? (one line)',
    labelAr: 'من هم منافسوك أو البدائل الرئيسية؟ (سطر واحد)',
    placeholder: 'e.g. BambooHR, Gusto, local payroll vendors; we add Arabic + local law',
    placeholderAr: 'مثال: BambooHR و Gusto وموردو رواتب محليون؛ نحن نضيف العربية والقانون المحلي',
  },
  'go-to-market-strategy': {
    label: 'Where will you launch first and how will you reach customers? (one line)',
    labelAr: 'أين ستنطلق أولاً وكيف ستصل للعملاء؟ (سطر واحد)',
    placeholder: 'e.g. Saudi pre-seed founders first; Twitter, YouTube, accelerator partnerships',
    placeholderAr: 'مثال: مؤسسو مرحلة ما قبل البذرة في السعودية؛ تويتر ويوتيوب وشراكات مسرعات',
  },
  'revenue-model': {
    label: 'How will you make money? Pricing idea in one line',
    labelAr: 'كيف ستحقق الإيرادات؟ فكرة التسعير في سطر واحد',
    placeholder: 'e.g. Freemium SaaS $49/yr; free tier for Foundation tools, paid for full platform',
    placeholderAr: 'مثال: ساس فريميوم 49 دولار/سنة؛ مستوى مجاني للأساسيات ومدفوع للباقة الكاملة',
  },
  'lean-canvas': {
    label: 'Summarize your startup and who it is for (one line)',
    labelAr: 'لخّص مشروعك ولمن هو (سطر واحد)',
    placeholder: 'e.g. B2B SaaS helping SMBs automate HR and payroll with local compliance in one place',
    placeholderAr: 'مثال: ساس B2B يساعد المشاريع الصغيرة في أتمتة الموارد البشرية والرواتب مع الامتثال المحلي',
  },
  'launch-plan': {
    label: 'When do you plan to launch and what type (e.g. beta, Product Hunt, phased)?',
    labelAr: 'متى تخطط للإطلاق وما النوع (مثلاً بيتا، Product Hunt، مراحل)؟',
    placeholder: 'e.g. March 2026 — phased: beta Week 1, Product Hunt + Twitter Week 2, paid acquisition Week 4',
    placeholderAr: 'مثال: مارس 2026 — مراحل: بيتا الأسبوع 1، Product Hunt وتويتر الأسبوع 2، إعلانات مدفوعة الأسبوع 4',
  },
  'mvp-scope': {
    label: 'What is your core hypothesis and who is the MVP for? (one line)',
    labelAr: 'ما فرضيتك الأساسية ولمن المنتج الأولي؟ (سطر واحد)',
    placeholder: 'e.g. Founders worldwide will pay for an Agentic AI Co-Founder toolkit; we test with 50 beta users in 4 weeks',
    placeholderAr: 'مثال: المؤسسون حول العالم سيدفعون لأداة الشريك المؤسس بالذكاء الاصطناعي؛ نختبر مع 50 مستخدم بيتا في 4 أسابيع',
  },
  'launch-checklist': {
    label: 'What is your product and launch channel? (one line)',
    labelAr: 'ما منتجك وقناة الإطلاق؟ (سطر واحد)',
    placeholder: 'e.g. B2B SaaS launching on Product Hunt + Twitter; web app with Stripe',
    placeholderAr: 'مثال: ساس B2B إطلاق على Product Hunt وتويتر؛ تطبيق ويب مع Stripe',
  },
  'marketing-materials': {
    label: 'What does your product do and who is it for? (one line)',
    labelAr: 'ماذا يفعل منتجك ولمن؟ (سطر واحد)',
    placeholder: 'e.g. Agentic AI Co-Founder for founders worldwide — 47 guided tools, idea to investor-ready',
    placeholderAr: 'مثال: الشريك المؤسس بالذكاء الاصطناعي للمؤسسين حول العالم — 47 أداة، من الفكرة إلى جاهز للمستثمر',
  },
  'pr-plan': {
    label: 'What is your launch story and which media do you want to reach? (one line)',
    labelAr: 'ما زاوية إطلاقك وأي إعلام تريد الوصول إليه؟ (سطر واحد)',
    placeholder: 'e.g. First Agentic AI Co-Founder for founders worldwide; target tech and startup press',
    placeholderAr: 'مثال: أول شريك مؤسس بالذكاء الاصطناعي للمؤسسين عالمياً؛ نستهدف الصحافة التقنية والمؤسسيين',
  },
  'brand-identity': {
    label: 'How do you want your brand to feel? Who is it for? (one line)',
    labelAr: 'كيف تريد أن تبدو علامتك ولمن؟ (سطر واحد)',
    placeholder: 'e.g. Expert friend for founders worldwide — professional, warm, action-oriented, bilingual',
    placeholderAr: 'مثال: صديق خبير للمؤسسين حول العالم — احترافي، دافئ، موجه للإجراء، ثنائي اللغة',
  },
  'landing-brief': {
    label: 'What is your main offer and who is the landing page for? (one line)',
    labelAr: 'ما عرضك الرئيسي ولمن صفحة الهبوط؟ (سطر واحد)',
    placeholder: 'e.g. Agentic AI Co-Founder for founders worldwide — 47 tools, idea to investor-ready, from $49/yr',
    placeholderAr: 'مثال: شريك مؤسس بالذكاء الاصطناعي للمؤسسين حول العالم — 47 أداة، من الفكرة إلى جاهز للمستثمر',
  },
  'customer-acquisition': {
    label: 'Where will you find your first 100 customers? What channel do you have an advantage in? (one line)',
    labelAr: 'أين ستجد أول 100 عميل؟ أي قناة تملك فيها ميزة؟ (سطر واحد)',
    placeholder: 'e.g. Twitter organic + Product Hunt + WhatsApp founder groups; we have 10K followers in startup niche',
    placeholderAr: 'مثال: تويتر عضوي + Product Hunt + مجموعات واتساب للمؤسسين؛ لدينا 10 آلاف متابع في نيش المؤسسين',
  },
  'pricing-strategy': {
    label: 'What pricing model do you want? Who pays and for what? (one line)',
    labelAr: 'ما نموذج التسعير الذي تريده؟ من يدفع ولماذا؟ (سطر واحد)',
    placeholder: 'e.g. Freemium + annual subscription; free tier to hook, paid for full access and AI',
    placeholderAr: 'مثال: فريميوم + اشتراك سنوي؛ مستوى مجاني للجذب، مدفوع للوصول الكامل والذكاء الاصطناعي',
  },
  'content-strategy': {
    label: 'What content are you best at? Which platforms do you already use? (one line)',
    labelAr: 'ما المحتوى الذي تجيده؟ أي منصات تستخدمها بالفعل؟ (سطر واحد)',
    placeholder: 'e.g. Twitter threads and YouTube; I write well and can do short tutorials',
    placeholderAr: 'مثال: ثريدات تويتر ويوتيوب؛ أكتب جيداً وأستطيع عمل دروس قصيرة',
  },
  'distribution-channels': {
    label: 'Where do your ideal users already spend time? What channels do you own or have access to? (one line)',
    labelAr: 'أين يقضي جمهورك المثالي وقته؟ أي قنوات تملكها أو لديك وصول لها؟ (سطر واحد)',
    placeholder: 'e.g. Twitter, Product Hunt, accelerator cohorts; we have a site and 500 email subs',
    placeholderAr: 'مثال: تويتر وProduct Hunt ومسرعات؛ لدينا موقع و500 مشترك بريد',
  },
  'channel-strategy': {
    label: 'What is your #1 channel and why? (one line)',
    labelAr: 'ما قناتك رقم 1 ولماذا؟ (سطر واحد)',
    placeholder: 'e.g. Twitter/X — I have 10K followers in startup niche, founders are active here',
    placeholderAr: 'مثال: تويتر — لدي 10 آلاف متابع في نيش المؤسسين، المؤسسون نشطون هنا',
  },
  'partnerships': {
    label: 'What types of partners do you need? Any specific targets or warm intros? (one line)',
    labelAr: 'ما أنواع الشركاء الذين تحتاجهم؟ أي أهداف محددة أو معارف؟ (سطر واحد)',
    placeholder: 'e.g. Accelerators, tech ecosystem (Supabase/Vercel), complementary SaaS; we have intro to Flat6Labs',
    placeholderAr: 'مثال: مسرعات، نظام تقني، ساس مكمل؛ لدينا معرفة بـ Flat6Labs',
  },
  'launch-event': {
    label: 'What type of launch event do you want? Who is your audience? (one line)',
    labelAr: 'ما نوع حدث الإطلاق الذي تريده؟ من جمهورك؟ (سطر واحد)',
    placeholder: 'e.g. Twitter Space + YouTube Live hybrid for founders; 60 min, global, recorded',
    placeholderAr: 'مثال: تويتر سبيس + يوتيوب لايف للمؤسسين؛ 60 دقيقة، عالمي، مسجل',
  },
  'growth-experiments': {
    label: 'What growth experiments do you want to run? (channels, goals, or one hypothesis)',
    labelAr: 'ما تجارب النمو التي تريد تشغيلها؟ (قنوات، أهداف، أو فرضية واحدة)',
    placeholder: 'e.g. Increase demo booking rate; test LinkedIn carousels, WhatsApp drip, exit-intent popup',
    placeholderAr: 'مثال: رفع معدل حجز الديمو؛ تجربة كروت لينكدإن، تسلسل واتساب، نافذة منبثقة',
  },
  'kpi-dashboard': {
    label: 'Describe your funnel or North Star (e.g. SaaS signups, B2B MAPE, weekly completions)',
    labelAr: 'صف قمع التحويل أو المقياس الأهم (مثلاً تسجيلات ساس، MAPE للشركات، إكمالات أسبوعية)',
    placeholder: 'e.g. B2B HR SaaS: visitors → signups → activated → retained → paying → referrers; North Star: MAPE',
    placeholderAr: 'مثال: ساس موارد بشرية: زوار → تسجيلات → تفعيل → احتفاظ → دفع → إحالات؛ المقياس الأهم: MAPE',
  },
  'ab-testing-planner': {
    label: 'What do you want to A/B test? (pages, hypotheses, or metrics)',
    labelAr: 'ماذا تريد اختبار A/B؟ (صفحات، فرضيات، أو مقاييس)',
    placeholder: 'e.g. Landing hero copy, onboarding length, pricing layout; signup CVR, activation rate',
    placeholderAr: 'مثال: نص الهيرو، طول الأونبوردينج، تخطيط التسعير؛ معدل التسجيل، معدل التفعيل',
  },
  'retention-strategy': {
    label: 'Describe your product and retention focus (e.g. D1/D7/D30, aha moment, churn)',
    labelAr: 'صف منتجك وتركيزك على الاحتفاظ (مثلاً D1/D7/D30، لحظة الإدراك، الانسحاب)',
    placeholder: 'e.g. HR SaaS: payroll as aha moment; biggest drop D1→D7; churn reasons: too small, price',
    placeholderAr: 'مثال: ساس موارد بشرية: الرواتب لحظة الإدراك؛ أكبر انخفاض D1→D7؛ أسباب الانسحاب',
  },
  'growth-loops': {
    label: 'Describe your growth loops or channels (e.g. content, referral, product-led)',
    labelAr: 'صف حلقات النمو أو القنوات (مثلاً محتوى، إحالة، قائد بالمنتج)',
    placeholder: 'e.g. Content → authority → leads; customer success → referral; no formal program yet',
    placeholderAr: 'مثال: محتوى → سلطة → عملاء محتملين؛ نجاح العميل → إحالة؛ لا برنامج رسمي بعد',
  },
  'north-star-metrics': {
    label: 'What value do you deliver? What one number would capture it?',
    labelAr: 'ما القيمة التي تقدمها؟ ما الرقم الواحد الذي يجسدها؟',
    placeholder: 'e.g. B2B HR SaaS: employees managed; SaaS: weekly active completions; marketplace: GMV',
    placeholderAr: 'مثال: ساس موارد بشرية: موظفون managed؛ ساس: إكمالات أسبوعية؛ ماركت بليس: GMV',
  },
  'referral-engine': {
    label: 'How do happy users refer others? Trigger, incentive, and main channel.',
    labelAr: 'كيف يحيل المستخدمون السعداء الآخرين؟ المحفّز، الحافز، والقناة الرئيسية.',
    placeholder: 'e.g. Double-sided: 1 month free each. Flow: Refer → link → signup → credit. WhatsApp primary.',
    placeholderAr: 'مثال: ثنائي: شهر مجاني لكل طرف. التدفق: إحالة → رابط → تسجيل → استحقاق. واتساب أساسي.',
  },
  'customer-feedback': {
    label: 'How do you collect and act on customer feedback?',
    labelAr: 'كيف تجمع الملاحظات وتتحرك بناءً عليها؟',
    placeholder: 'e.g. NPS monthly, WhatsApp support, quarterly reviews, feature board, churn interviews',
    placeholderAr: 'مثال: NPS شهري، دعم واتساب، مراجعات ربع سنوية، لوحة طلبات الميزات، مقابلات المغادرين',
  },
  'growth-scorecard': {
    label: 'Describe your growth across acquisition, activation, retention, revenue, referral, and systems.',
    labelAr: 'صف نموك في الاكتساب، التفعيل، الاحتفاظ، الإيرادات، الإحالات، والأنظمة.',
    placeholder: 'e.g. Strong acquisition via LinkedIn, 72% activation, 96% retention, SAR 45K MRR, no referral program yet',
    placeholderAr: 'مثال: اكتساب قوي عبر لينكدإن، تفعيل 72%، احتفاظ 96%، إيرادات شهرية، لا برنامج إحالة بعد',
  },
  'scaling-playbook': {
    label: 'What channels are you scaling? What must be true before scaling?',
    labelAr: 'ما القنوات التي توسّعها؟ ما الشروط قبل التوسع؟',
    placeholder: 'e.g. Content now, partnerships Q2, referral Q2, paid Q3. Need PMF, unit economics, repeatable sales.',
    placeholderAr: 'مثال: محتوى الآن، شراكات Q2، إحالة Q2، إعلانات Q3. شرط: PMF، اقتصاديات الوحدة، مبيعات قابلة للتكرار',
  },
}
