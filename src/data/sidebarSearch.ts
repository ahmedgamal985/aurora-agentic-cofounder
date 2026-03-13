export interface SearchableItem {
  id: string
  title: string
  titleAr: string
  href: string
  section?: string
}

export const SEARCHABLE_TOOLS: SearchableItem[] = [
  { id: 'cmd', title: 'Command Center', titleAr: 'مركز القيادة', href: '/demo', section: 'Overview' },
  { id: 'foundation', title: 'Foundation', titleAr: 'الأساسيات', href: '/demo/foundation', section: 'Build' },
  { id: 'plan', title: 'Plan', titleAr: 'الخطة', href: '/demo/plan', section: 'Build' },
  { id: 'market-research', title: 'Market Research', titleAr: 'دراسة السوق', href: '/demo/plan/market-research', section: 'Plan' },
  { id: 'competitor-analysis', title: 'Competitor Analysis', titleAr: 'تحليل المنافسين', href: '/demo/plan/competitor-analysis', section: 'Plan' },
  { id: 'gtm', title: 'Go-to-Market Strategy', titleAr: 'خطة دخول السوق', href: '/demo/plan/go-to-market-strategy', section: 'Plan' },
  { id: 'revenue-model', title: 'Revenue Model', titleAr: 'مصادر الدخل', href: '/demo/plan/revenue-model', section: 'Plan' },
  { id: 'lean-canvas', title: 'Lean Canvas', titleAr: 'لوحة الرشيقة', href: '/demo/plan/lean-canvas', section: 'Plan' },
  { id: 'bmc', title: 'Business Model Canvas', titleAr: 'نموذج العمل', href: '/demo/business-model-canvas', section: 'Foundation' },
  { id: 'vision', title: 'Vision & Mission', titleAr: 'الرؤية والمهمة', href: '/demo/foundation/vision-mission', section: 'Foundation' },
  { id: 'value', title: 'Value Proposition', titleAr: 'القيمة المقدمة', href: '/demo/foundation/value-proposition', section: 'Foundation' },
  { id: 'audience', title: 'Target Audience', titleAr: 'الجمهور المستهدف', href: '/demo/foundation/target-audience', section: 'Foundation' },
  { id: 'problem', title: 'Problem Statement', titleAr: 'المشكلة اللي بتحلها', href: '/demo/foundation/problem-statement', section: 'Foundation' },
  { id: 'swot', title: 'SWOT Analysis', titleAr: 'تحليل SWOT', href: '/demo/foundation/swot-analysis', section: 'Foundation' },
  { id: 'pitch', title: 'Elevator Pitch', titleAr: 'الـ Pitch السريع', href: '/demo/foundation/elevator-pitch', section: 'Foundation' },
  { id: 'team', title: 'Team Structure', titleAr: 'هيكل الفريق', href: '/demo/foundation/team-structure', section: 'Foundation' },
  { id: 'culture', title: 'Company Culture', titleAr: 'ثقافة الشركة', href: '/demo/foundation/company-culture', section: 'Foundation' },
  { id: 'hiring', title: 'Team Roles & Hiring', titleAr: 'الأدوار والتوظيف', href: '/demo/foundation/team-roles', section: 'Foundation' },
  { id: 'okrs', title: 'OKRs', titleAr: 'أهداف OKRs', href: '/demo/foundation/okrs', section: 'Foundation' },
]

export function filterSearchableTools(query: string): SearchableItem[] {
  const q = query.trim().toLowerCase()
  if (!q) return SEARCHABLE_TOOLS
  return SEARCHABLE_TOOLS.filter(
    (item) =>
      item.title.toLowerCase().includes(q) ||
      item.titleAr.includes(q) ||
      item.title.toLowerCase().replace(/\s+/g, ' ').includes(q)
  )
}
