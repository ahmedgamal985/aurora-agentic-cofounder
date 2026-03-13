/**
 * Demo mentors for Women Founder Mentor Matching.
 * Realistic names, expertise, hourly rates, and free-offer flags.
 */

export type MentorRole = 'mentor' | 'expert' | 'investor'

export interface MentorProfile {
  id: string
  name: string
  role: MentorRole
  title: string
  expertise: string[]
  bio: string
  /** Hourly rate in USD, or null for free */
  ratePerHour: number | null
  /** e.g. "Free first session", "Free for women founders" */
  freeOffer?: string
  region: string
  language: string[]
}

export const MENTORS: MentorProfile[] = [
  {
    id: 'm1',
    name: 'Noura Al-Rashid',
    role: 'mentor',
    title: 'Former VP Product, scale-up exit',
    expertise: ['Product strategy', 'Go-to-market', 'MENA markets'],
    bio: '15+ years in tech. Led product at two MENA scale-ups; one acquired. Focus on early-stage product-market fit and positioning.',
    ratePerHour: 150,
    freeOffer: 'Free first 30-min session for women founders',
    region: 'UAE / KSA',
    language: ['Arabic', 'English'],
  },
  {
    id: 'm2',
    name: 'Sara Hassan',
    role: 'mentor',
    title: 'Founder, EdTech startup',
    expertise: ['EdTech', 'Fundraising', 'Pitch preparation'],
    bio: 'Raised pre-seed and seed in MENA. Specializes in helping first-time founders nail their deck and investor conversations.',
    ratePerHour: null,
    freeOffer: 'Free 1:1 sessions (2 per month) for women in EdTech',
    region: 'Egypt',
    language: ['Arabic', 'English'],
  },
  {
    id: 'm3',
    name: 'Layla Khalil',
    role: 'mentor',
    title: 'Angel investor & operator',
    expertise: ['Unit economics', 'Pricing', 'Early traction'],
    bio: 'Angel in 12+ startups. Previously COO at a fintech. Loves helping founders get their numbers and story clear.',
    ratePerHour: 120,
    region: 'Jordan / MENA',
    language: ['Arabic', 'English'],
  },
  {
    id: 'm4',
    name: 'Maha Al-Saud',
    role: 'mentor',
    title: 'Strategy consultant, ex-McKinsey',
    expertise: ['Strategy', 'Market sizing', 'Business model'],
    bio: 'Strategy and growth advisor. Works with startups on market entry, positioning, and scaling in the Gulf.',
    ratePerHour: 200,
    freeOffer: 'Free intro call (20 min)',
    region: 'KSA',
    language: ['Arabic', 'English'],
  },
  {
    id: 'm5',
    name: 'Yasmin Fathy',
    role: 'expert',
    title: 'Legal counsel, startups & VC',
    expertise: ['Term sheets', 'Cap table', 'Founder agreements'],
    bio: 'Lawyer focused on startups and venture. Helps founders understand term sheets, incorporation, and co-founder agreements.',
    ratePerHour: 180,
    freeOffer: 'Free 15-min Q&A twice a month',
    region: 'Egypt / MENA',
    language: ['Arabic', 'English'],
  },
  {
    id: 'm6',
    name: 'Dina Mahmoud',
    role: 'expert',
    title: 'Growth & performance marketing',
    expertise: ['Paid acquisition', 'SEO', 'Conversion'],
    bio: 'Led growth at three Series A startups. Expert in paid channels, attribution, and early-stage marketing on a budget.',
    ratePerHour: 140,
    region: 'UAE',
    language: ['Arabic', 'English'],
  },
  {
    id: 'm7',
    name: 'Rania Nasser',
    role: 'expert',
    title: 'CFO, tech companies',
    expertise: ['Financial modeling', 'Fundraising metrics', 'Runway'],
    bio: 'CFO for multiple VC-backed companies. Helps founders build clean financials and speak the language of investors.',
    ratePerHour: 175,
    freeOffer: 'Free first session for pre-revenue founders',
    region: 'Lebanon / Remote',
    language: ['Arabic', 'English', 'French'],
  },
  {
    id: 'm8',
    name: 'Hala Ibrahim',
    role: 'investor',
    title: 'Partner, early-stage fund',
    expertise: ['Pitch feedback', 'Deck review', 'Fundraising strategy'],
    bio: 'Invests at pre-seed and seed in MENA. Often gives direct feedback on decks and pitch; no commitment to invest.',
    ratePerHour: null,
    freeOffer: 'Office hours: free 20-min slot weekly for women founders',
    region: 'UAE',
    language: ['Arabic', 'English'],
  },
  {
    id: 'm9',
    name: 'Amira Said',
    role: 'mentor',
    title: 'Ex-founder, healthtech',
    expertise: ['Healthtech', 'Regulation', 'B2B sales'],
    bio: 'Sold her healthtech startup. Now advises on regulatory path, B2B sales, and building in sensitive verticals.',
    ratePerHour: 100,
    freeOffer: 'Free first session',
    region: 'Egypt',
    language: ['Arabic', 'English'],
  },
  {
    id: 'm10',
    name: 'Lina Taha',
    role: 'expert',
    title: 'HR & culture consultant',
    expertise: ['Hiring first team', 'Culture', 'Remote teams'],
    bio: 'Helps startups hire and retain. From first hires to remote culture and avoiding common early mistakes.',
    ratePerHour: 95,
    freeOffer: 'Free 30 min for women-led teams',
    region: 'Jordan',
    language: ['Arabic', 'English'],
  },
  {
    id: 'm11',
    name: 'Nadia Farid',
    role: 'investor',
    title: 'Angel, 20+ startups',
    expertise: ['Pre-seed', 'Pitch', 'Founder mindset'],
    bio: 'Active angel in MENA and Europe. Loves supporting first-time founders and giving blunt, actionable feedback.',
    ratePerHour: 0,
    freeOffer: 'Fully free office hours for women founders (monthly)',
    region: 'MENA / Europe',
    language: ['Arabic', 'English'],
  },
  {
    id: 'm12',
    name: 'Reem Al-Otaibi',
    role: 'mentor',
    title: 'Tech lead, FAANG background',
    expertise: ['Technical roadmap', 'Hiring engineers', 'MVP scope'],
    bio: 'Former tech lead at big tech. Helps non-technical founders scope MVP, hire devs, and avoid costly mistakes.',
    ratePerHour: 160,
    region: 'KSA',
    language: ['Arabic', 'English'],
  },
]

export function getMentorsByRole(role: MentorRole): MentorProfile[] {
  return MENTORS.filter((m) => m.role === role)
}

export function getMentorsWithFreeOffer(): MentorProfile[] {
  return MENTORS.filter((m) => m.freeOffer != null)
}

export function formatRate(mentor: MentorProfile): string {
  if (mentor.ratePerHour === null || mentor.ratePerHour === 0) return 'Free'
  return `$${mentor.ratePerHour}/hr`
}
