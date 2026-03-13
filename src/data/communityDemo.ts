/**
 * Demo Reddit-style posts and comments for Women Founder Community.
 * Looks real for testing/demo; all data is static + user-generated (localStorage).
 */

export interface CommunityPost {
  id: string
  title: string
  body: string
  author: string
  authorInitials: string
  date: string
  upvotes: number
  commentCount: number
  flair?: string
}

export interface CommunityComment {
  id: string
  postId: string
  author: string
  authorInitials: string
  body: string
  date: string
  upvotes: number
}

const now = new Date()
function daysAgo(d: number) {
  const x = new Date(now)
  x.setDate(x.getDate() - d)
  return x.toISOString().slice(0, 10)
}

export const DEMO_POSTS: CommunityPost[] = [
  {
    id: 'p1',
    title: 'How did you get your first 10 paying customers?',
    body: 'I\'m pre-revenue and struggling to convert trials. For those who made it past the first 10 paying customers — what actually moved the needle? Was it cold outreach, content, referrals, or something else? Would love to hear real stories from this community.',
    author: 'Sara M.',
    authorInitials: 'SM',
    date: daysAgo(2),
    upvotes: 47,
    commentCount: 12,
    flair: 'Question',
  },
  {
    id: 'p2',
    title: 'TiE Women MENA 2025 — anyone applying?',
    body: 'Deadline is June 15. $50K equity-free for the global winner. I\'m in the Egypt track. Would be great to connect with others applying so we can share feedback on applications.',
    author: 'Noura K.',
    authorInitials: 'NK',
    date: daysAgo(1),
    upvotes: 31,
    commentCount: 8,
    flair: 'Funding',
  },
  {
    id: 'p3',
    title: 'Lesson learned: Don’t skip the co-founder agreement',
    body: 'We were best friends and thought we could figure it out later. Two years in, we had different expectations on equity and roles. We eventually got a lawyer and fixed it, but it was stressful and expensive. If you’re starting with a co-founder, get it on paper early. Even a simple template is better than nothing.',
    author: 'Layla H.',
    authorInitials: 'LH',
    date: daysAgo(3),
    upvotes: 89,
    commentCount: 24,
    flair: 'Experience',
  },
  {
    id: 'p4',
    title: 'Best resources for pitch deck feedback?',
    body: 'I have a first draft and need honest feedback before applying to accelerators. Has anyone used Aurora’s Pitch Deck tool or other communities for review? Looking for constructive, founder-to-founder feedback.',
    author: 'Dina R.',
    authorInitials: 'DR',
    date: daysAgo(0),
    upvotes: 18,
    commentCount: 5,
    flair: 'Question',
  },
  {
    id: 'p5',
    title: 'Visa She’s Next Grant — won last cycle, AMA',
    body: 'I was one of the five winners in my country. $10K + 1-year coaching. The application is straightforward but they really care about your story and how you’ll use the grant. Happy to answer questions about the process or what helped.',
    author: 'Maha S.',
    authorInitials: 'MS',
    date: daysAgo(5),
    upvotes: 62,
    commentCount: 19,
    flair: 'Funding',
  },
  {
    id: 'p6',
    title: 'How do you balance building the product vs. selling?',
    body: 'Solo founder here. I feel like I’m either coding and ignoring sales or selling and falling behind on product. How do you all split your time? What worked in the early days?',
    author: 'Yasmin A.',
    authorInitials: 'YA',
    date: daysAgo(4),
    upvotes: 41,
    commentCount: 15,
    flair: 'Question',
  },
]

export const DEMO_COMMENTS: Record<string, CommunityComment[]> = {
  p1: [
    { id: 'c1-1', postId: 'p1', author: 'Maha S.', authorInitials: 'MS', body: 'For me it was 80% referrals from the first 3 design partners. I gave them so much attention and asked for one intro each. Those intros turned into real customers. The other 20% was LinkedIn — not cold DM, but helpful comments on posts in my niche.', date: daysAgo(2), upvotes: 22 },
    { id: 'c1-2', postId: 'p1', author: 'Noura K.', authorInitials: 'NK', body: 'Content + SEO. Took 4 months to see results but once we ranked for a few keywords, inbound started. We also did one webinar with a partner and got 3 customers from it.', date: daysAgo(2), upvotes: 15 },
    { id: 'c1-3', postId: 'p1', author: 'Layla H.', authorInitials: 'LH', body: 'Cold outreach but very personalized. I spent time on each prospect’s LinkedIn and website and wrote 2–3 sentences that showed I understood their problem. Conversion was low but the ones who replied were serious.', date: daysAgo(1), upvotes: 11 },
  ],
  p2: [
    { id: 'c2-1', postId: 'p2', author: 'Dina R.', authorInitials: 'DR', body: 'I’m applying from UAE track. Would love to form a small group to review each other’s applications. DM me if interested.', date: daysAgo(1), upvotes: 14 },
    { id: 'c2-2', postId: 'p2', author: 'Sara M.', authorInitials: 'SM', body: 'Applied last year and made it to semifinals. The video pitch matters a lot — keep it under 2 min and focus on problem + traction if you have any. Good luck!', date: daysAgo(1), upvotes: 9 },
  ],
  p3: [
    { id: 'c3-1', postId: 'p3', author: 'Maha S.', authorInitials: 'MS', body: 'Same story here. We used a template from a local accelerator and had a lawyer review it. Cost us maybe $500 and saved us later. Everyone thinks “we’re different” until they’re not.', date: daysAgo(3), upvotes: 34 },
    { id: 'c3-2', postId: 'p3', author: 'Yasmin A.', authorInitials: 'YA', body: 'Thank you for sharing. Do you have a recommendation for a simple template (MENA-friendly)?', date: daysAgo(2), upvotes: 8 },
  ],
  p4: [
    { id: 'c4-1', postId: 'p4', author: 'Noura K.', authorInitials: 'NK', body: 'I used the Pitch Deck tool here in Aurora and then sent the output to 2 other founders in this community. Got great feedback on clarity and flow. Happy to do a swap if you want.', date: daysAgo(0), upvotes: 6 },
  ],
  p5: [
    { id: 'c5-1', postId: 'p5', author: 'Sara M.', authorInitials: 'SM', body: 'How long did the whole process take from application to decision?', date: daysAgo(4), upvotes: 5 },
    { id: 'c5-2', postId: 'p5', author: 'Maha S.', authorInitials: 'MS', body: 'About 6 weeks. Application → shortlist → video interview → final selection. They’re well organized and communicate clearly at each step.', date: daysAgo(4), upvotes: 12 },
  ],
  p6: [
    { id: 'c6-1', postId: 'p6', author: 'Layla H.', authorInitials: 'LH', body: 'I did 2 days product, 3 days outreach/sales in the early days. Once we had 5 customers I switched to 3/2. The key was blocking time — no context switching in the same day.', date: daysAgo(4), upvotes: 19 },
    { id: 'c6-2', postId: 'p6', author: 'Dina R.', authorInitials: 'DR', body: 'Same struggle. I started using “sales Fridays” — no code, only calls and emails. It helped me stop feeling guilty and actually show up for both.', date: daysAgo(3), upvotes: 14 },
  ],
}

export function getCommentsForPost(postId: string): CommunityComment[] {
  return DEMO_COMMENTS[postId] || []
}
