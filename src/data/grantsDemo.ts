/**
 * Real and demo grants/competitions/support programs for women founders.
 * Organized for the Funding Opportunities page. Links are real where available.
 */

export type GrantType = 'grant' | 'competition' | 'support'

export interface GrantItem {
  id: string
  name: string
  nameAr?: string
  description: string
  amount: string
  deadline: string
  region: string
  type: GrantType
  link: string
  source: string
}

export const GRANTS_LIST: GrantItem[] = [
  {
    id: 'g1',
    name: 'TiE Women MENA 2025',
    nameAr: 'مسابقة TiE Women MENA 2025',
    description: 'Sixth annual competition. Five tracks: UAE, Saudi Arabia, Egypt, Rest of MENA. Global winner: $50,000 equity-free. Female-led or co-led startups, incorporated after Jan 2018, min 33% founder equity.',
    amount: '$50,000 (global winner), equity-free',
    deadline: 'June 15, 2025',
    region: 'MENA (UAE, KSA, Egypt, Rest of MENA)',
    type: 'competition',
    link: 'https://www.tie.org/tie-women/',
    source: 'TiE Global',
  },
  {
    id: 'g2',
    name: 'Visa She\'s Next Grant Program',
    nameAr: 'منحة فيزا She\'s Next',
    description: '$10,000 USD grant + one-year coaching membership. Five winners per country. Business must be 51% women-owned, operating 1+ year, min $5,000 annual revenue.',
    amount: '$10,000 + 1-year coaching',
    deadline: 'Check Visa MENA / local CIB (Egypt)',
    region: 'Egypt, KSA, UAE, Morocco',
    type: 'grant',
    link: 'https://usa.visa.com/partner-with-us/partner-resources/shes-next.html',
    source: 'Visa / CIB',
  },
  {
    id: 'g3',
    name: 'InspireHer Contest 2025',
    nameAr: 'مسابقة InspireHer 2025',
    description: 'Union of Arab Banks & Union for the Mediterranean. Nine MENA countries including Egypt. Prizes $1,500–$3,000 per category + $2,000 special grant. Business development support from UNIDO, mentorship, Women Business Forum invitation (Palermo, July 2025).',
    amount: '$1,500 – $3,000 + $2,000 special grant',
    deadline: 'May 5, 2025',
    region: 'MENA (9 countries)',
    type: 'competition',
    link: 'https://aen-aqaba.net/inspireher-contest-2025/',
    source: 'UfM / UNIDO',
  },
  {
    id: 'g4',
    name: 'She WINS Arabia',
    nameAr: 'She WINS Arabia',
    description: 'IFC initiative: capacity building, mentorship, finance connections for women-led startups. 100+ startups, 30+ fund managers, 15+ countries including KSA, UAE, Egypt.',
    amount: 'Non-financial (capacity + mentorship + investor access)',
    deadline: 'Rolling / cohort-based',
    region: 'MENA',
    type: 'support',
    link: 'https://www.ifc.org/en/where-we-work/middle-east/promoting-inclusion/she-wins-arabia',
    source: 'IFC',
  },
  {
    id: 'g5',
    name: 'UBS Female Founder Award',
    nameAr: 'جائزة UBS للمؤسسات',
    description: 'Fourth annual award for fintech and enterprise tech female founders. $10,000 prize + year-long mentorship and networking. Global program.',
    amount: '$10,000 + mentorship',
    deadline: 'Check UBS Female Founder program',
    region: 'Global',
    type: 'competition',
    link: 'https://www.ubs.com/global/en/media/display-page-ndp/en-20240925-female-founder-award.html',
    source: 'UBS',
  },
  {
    id: 'g6',
    name: 'Project Female Founder (UBS)',
    nameAr: 'مشروع المؤسسات — UBS',
    description: 'Eight-week investor readiness program with UBS advisors and Coralus network. 75 founders (LATAM, US, Canada, Europe, MENA, APAC) in 2024 cohort.',
    amount: 'Program (no direct grant)',
    deadline: 'Cohort-based',
    region: 'Global',
    type: 'support',
    link: 'https://www.ubs.com/global/de/media/display-page-ndp/en-20240410-female-founders.html',
    source: 'UBS',
  },
  {
    id: 'g7',
    name: 'Women Founders Grant (Grantaura)',
    nameAr: 'منحة مؤسسات الأعمال',
    description: 'Monthly $5,000 merit-based grant for US-based women entrepreneurs. Idea-stage OK (no LLC or revenue required). Rolling deadline (last day of month).',
    amount: '$5,000 monthly',
    deadline: 'Last day of each month',
    region: 'USA',
    type: 'grant',
    link: 'https://grantaura.com/grant/women-founders-grant/',
    source: 'Grantaura',
  },
  {
    id: 'g8',
    name: 'WEIDE Fund (Women in Digital Economy)',
    nameAr: 'صندوق WEIDE',
    description: 'Discovery Grants up to $5,000 (early-stage) and Booster Grants up to $30,000 (export-ready). Working capital, coaching, e-commerce training. 219 women-led enterprises (Nigeria, Mongolia, Dominican Republic in current round).',
    amount: 'Up to $5,000 / $30,000',
    deadline: 'Check WEIDE Fund rounds',
    region: 'Selected countries (expandable)',
    type: 'grant',
    link: 'https://www.devdiscourse.com/article/business/3829474-weide-fund-announces-176m-grants',
    source: 'WEIDE Fund',
  },
  {
    id: 'g9',
    name: 'HERA International Grants (Women)',
    nameAr: 'منح HERA الدولية',
    description: 'Grants €300–€1,000 (avg €700) for women entrepreneurs from Armenia, Georgia, Moldova, Ukraine. Priority: established owners training young women, young entrepreneurs (6+ months), social/STEM/environmental.',
    amount: '€300 – €1,000',
    deadline: 'Check HERA (e.g. May 2024 cycle)',
    region: 'Eastern Europe / Caucasus',
    type: 'grant',
    link: 'https://hera.international',
    source: 'HERA',
  },
]

export function getGrantsByType(type: GrantType): GrantItem[] {
  return GRANTS_LIST.filter((g) => g.type === type)
}

export function getGrantsByRegion(region: string): GrantItem[] {
  if (!region || region === 'All') return GRANTS_LIST
  return GRANTS_LIST.filter((g) => g.region.toLowerCase().includes(region.toLowerCase()))
}
