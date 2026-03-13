/**
 * Aurora Agentic Co-Founder AI Backend — AI via BYOK (keys from app Settings).
 * Optional .env: DEEPINFRA_API_KEY (fallback), PORT.
 */
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(__dirname, '..')
const envPath = path.join(projectRoot, '.env')

// Load .env: first from project root (next to /server), then from cwd if key still missing
function loadEnv (filePath) {
  if (!fs.existsSync(filePath)) return false
  let envContent = fs.readFileSync(filePath, 'utf8')
  if (envContent.charCodeAt(0) === 0xFEFF) envContent = envContent.slice(1)
  const result = dotenv.parse(envContent)
  Object.keys(result).forEach((k) => {
    const v = result[k]
    process.env[k] = typeof v === 'string' ? v.trim() : v
  })
  return true
}

loadEnv(envPath)
const cwdEnv = path.join(process.cwd(), '.env')
if (!fs.existsSync(envPath) && fs.existsSync(cwdEnv)) loadEnv(cwdEnv)

const app = express()
app.use(cors({ origin: true }))
app.use(express.json())

const DEEPINFRA_API_KEY = process.env.DEEPINFRA_API_KEY
const DEEPINFRA_URL = 'https://api.deepinfra.com/v1/openai/chat/completions'
const MODEL = 'meta-llama/Meta-Llama-3.1-70B-Instruct'

/** BYOK: provider -> OpenAI-compatible endpoint and model */
const BYOK_ENDPOINTS = {
  openai: { url: 'https://api.openai.com/v1/chat/completions', model: 'gpt-4o-mini' },
  deepinfra: { url: 'https://api.deepinfra.com/v1/openai/chat/completions', model: MODEL },
  openrouter: { url: 'https://openrouter.ai/api/v1/chat/completions', model: 'meta-llama/llama-3.1-70b-instruct' },
  gemini: { url: 'https://openrouter.ai/api/v1/chat/completions', model: 'google/gemini-2.0-flash-exp' },
  claude: { url: 'https://openrouter.ai/api/v1/chat/completions', model: 'anthropic/claude-3.5-haiku' },
}

/** Tool definitions: each has sectionIds and a prompt builder so we generate all sections in one call */
const FOUNDATION_TOOLS = {
  'vision-mission': {
    name: 'Vision & Mission',
    sectionIds: ['problem', 'audience', 'future', 'values'],
    buildPrompt (ctx) {
      return `You are an expert startup advisor. Generate professional, concise content for the "Vision & Mission" foundation tool.
Startup context: ${ctx.name || 'My Startup'} — ${ctx.oneLiner || 'A new venture'}.
Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input for this tool: "${ctx.toolInput}"\n` : ''}

Return a JSON object only, no markdown, with these exact keys. Each value must be 1-3 short paragraphs, in English, professional tone:
- "problem": In one sentence, what problem does this startup solve?
- "audience": Who specifically are they solving it for?
- "future": What does the world look like when they succeed?
- "values": What values guide how they will get there?

Example format: {"problem":"...","audience":"...","future":"...","values":"..."}`
    },
  },
  'value-proposition': {
    name: 'Value Proposition',
    sectionIds: ['customer', 'pain', 'solution', 'benefit', 'alternative', 'differentiator'],
    buildPrompt (ctx) {
      return `You are an expert startup advisor. Generate professional content for the "Value Proposition" tool.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input for this tool: "${ctx.toolInput}"\n` : ''}

Return a JSON object only with these exact keys (short paragraphs, English):
- "customer": Who is the target customer?
- "pain": What pain do they have?
- "solution": What is the product/solution?
- "benefit": What benefit do they get?
- "alternative": What alternatives exist?
- "differentiator": What makes this startup unique?

Format: {"customer":"...","pain":"...","solution":"...","benefit":"...","alternative":"...","differentiator":"..."}`
    },
  },
  'target-audience': {
    name: 'Target Audience',
    sectionIds: ['segment', 'demographics', 'psychographics', 'painpoints', 'hangout', 'trigger'],
    buildPrompt (ctx) {
      return `You are an expert startup advisor. Generate "Target Audience" foundation content.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}.
${ctx.toolInput ? `Founder input for this tool: "${ctx.toolInput}"\n` : ''}

Return JSON only with keys: "segment", "demographics", "psychographics", "painpoints", "hangout", "trigger". Short, professional text for each.`
    },
  },
  'problem-statement': {
    name: 'Problem Statement',
    sectionIds: ['problem', 'who', 'evidence', 'cost', 'current'],
    buildPrompt (ctx) {
      return `You are an expert startup advisor. Generate "Problem Statement" content.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}.
${ctx.toolInput ? `Founder input for this tool: "${ctx.toolInput}"\n` : ''}

Return JSON only with keys: "problem" (one clear problem sentence), "who" (who has it), "evidence" (evidence/size), "cost" (cost of inaction), "current" (current alternatives).`
    },
  },
  'swot-analysis': {
    name: 'SWOT Analysis',
    sectionIds: ['strengths', 'weaknesses', 'opportunities', 'threats'],
    buildPrompt (ctx) {
      return `You are an expert startup advisor. Generate a SWOT analysis.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}.
${ctx.toolInput ? `Founder input for this tool: "${ctx.toolInput}"\n` : ''}

Return JSON only: "strengths", "weaknesses", "opportunities", "threats". Each value: 3-4 bullet points or short paragraph.`
    },
  },
  'elevator-pitch': {
    name: 'Elevator Pitch',
    sectionIds: ['hook', 'problem', 'solution', 'traction', 'ask'],
    buildPrompt (ctx) {
      return `You are an expert startup advisor. Generate a 30-second elevator pitch.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}.
${ctx.toolInput ? `Founder input for this tool: "${ctx.toolInput}"\n` : ''}

Return JSON only: "hook" (attention-grabbing opening), "problem", "solution", "traction", "ask". Keep each concise for a pitch.`
    },
  },
  'team-structure': {
    name: 'Team Structure',
    sectionIds: ['current', 'hires', 'org', 'gaps', 'timeline'],
    buildPrompt (ctx) {
      return `You are an expert startup advisor. Generate "Team Structure" content.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}.
${ctx.toolInput ? `Founder input for this tool: "${ctx.toolInput}"\n` : ''}

Return JSON only: "current" (current team), "hires" (next hires), "org" (org structure), "gaps" (gaps/risks), "timeline" (hiring timeline).`
    },
  },
  'company-culture': {
    name: 'Company Culture',
    sectionIds: ['values', 'workstyle', 'decision', 'rituals', 'nonneg'],
    buildPrompt (ctx) {
      return `You are an expert startup advisor. Generate "Company Culture" content.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}.
${ctx.toolInput ? `Founder input for this tool: "${ctx.toolInput}"\n` : ''}

Return JSON only: "values", "workstyle", "decision", "rituals", "nonneg". Short, actionable items for each.`
    },
  },
  'team-roles': {
    name: 'Team Roles & Hiring',
    sectionIds: ['role1', 'role2', 'role3', 'role4', 'raci'],
    buildPrompt (ctx) {
      return `You are an expert startup advisor. Generate "Team Roles & Hiring" content.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}.
${ctx.toolInput ? `Founder input for this tool: "${ctx.toolInput}"\n` : ''}

Return JSON only: "role1" (CEO/Founder), "role2" (CTO), "role3" (Growth/Marketing), "role4" (additional), "raci". Brief role descriptions and ownership.`
    },
  },
  'okrs': {
    name: 'OKRs',
    sectionIds: ['quarter', 'obj1', 'kr11', 'kr12', 'kr13', 'obj2', 'kr21', 'kr22', 'kr23', 'obj3', 'kr31', 'kr32', 'kr33'],
    buildPrompt (ctx) {
      return `You are an expert startup advisor. Generate one quarter of OKRs.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}.
${ctx.toolInput ? `Founder input for this tool: "${ctx.toolInput}"\n` : ''}

Return JSON only: "quarter", "obj1","kr11","kr12","kr13", "obj2","kr21","kr22","kr23", "obj3","kr31","kr32","kr33". Objectives and key results, each 1 short line.`
    },
  },
  'business-model-canvas': {
    name: 'Business Model Canvas',
    sectionIds: ['recommended_model', 'partners', 'activities', 'value', 'relationships', 'segments', 'resources', 'channels', 'cost', 'revenue'],
    buildPrompt (ctx) {
      return `You are an expert startup advisor. Generate a Business Model Canvas. You MUST output valid JSON with the exact keys below. No markdown, no code fence.

Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

RULES:
1. "recommended_model" (REQUIRED): One sentence stating the business model type and why. Examples: "B2B SaaS with freemium — fits SMBs who need low-friction trial." or "Marketplace model — connects X with Y and takes commission."
2. "channels" (REQUIRED): List 4-6 SPECIFIC platforms by name, one per line. Each line: platform name then colon then short purpose. Use real names: WhatsApp, Telegram, Facebook, Instagram, LinkedIn, YouTube, TikTok, Email, Website, App Store, Google Play, Events, Sales team. Do NOT write "digital marketing" or "social media" alone. Example format:
"• WhatsApp: customer support and order updates\\n• Instagram: paid ads and brand\\n• LinkedIn: B2B leads\\n• Website: signup and pricing"
3. All other keys: 2-4 bullet points or short paragraph each.

Output ONLY this JSON (replace ... with your content):
{"recommended_model":"[ONE SENTENCE: model type + why it fits]","partners":"...","activities":"...","value":"...","relationships":"...","segments":"...","resources":"...","channels":"• [Platform1]: [purpose]\\n• [Platform2]: [purpose]\\n• [Platform3]: [purpose]\\n• [Platform4]: [purpose]","cost":"...","revenue":"..."}`
    },
  },
  'market-research': {
    name: 'Market Research',
    sectionIds: ['tam', 'sam', 'som', 'growth', 'trends', 'sources'],
    buildPrompt (ctx) {
      return `You are an expert startup advisor. Generate a complete Market Research (TAM/SAM/SOM, growth, trends, sources) for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

Return a JSON object only, no markdown, with these exact keys. Use realistic numbers and cite-style sources. English, professional:
- "tam": TAM — total addressable market (one short paragraph, include a dollar figure if applicable)
- "sam": SAM — serviceable addressable market (who you can realistically reach)
- "som": SOM — serviceable obtainable market (what you can capture in 2-3 years, with brief rationale)
- "growth": Market growth rate / CAGR (one short paragraph)
- "trends": 3-5 key market trends, one per line (bullet list as single string with \\n)
- "sources": Data sources (reports, stats, interviews) — 2-4 items

Format: {"tam":"...","sam":"...","som":"...","growth":"...","trends":"...","sources":"..."}`
    },
  },
  'competitor-analysis': {
    name: 'Competitor Analysis',
    sectionIds: ['comp1', 'comp2', 'comp3', 'advantage', 'gap'],
    buildPrompt (ctx) {
      return `You are an expert startup advisor. Generate a Competitor Analysis for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

Return a JSON object only, no markdown, with these exact keys. English, professional, 2-4 sentences each:
- "comp1": Direct competitor 1 — name, what they do well, where they fall short
- "comp2": Direct or indirect competitor 2 — their approach, where the gap is
- "comp3": Indirect competitor or substitute — what customers use today
- "advantage": This startup's unfair advantage (what others cannot easily replicate)
- "gap": The market gap this startup fills, one sentence

Format: {"comp1":"...","comp2":"...","comp3":"...","advantage":"...","gap":"..."}`
    },
  },
  'go-to-market-strategy': {
    name: 'Go-to-Market Strategy',
    sectionIds: ['launch', 'channels', 'pricing', 'ninety', 'partnerships'],
    buildPrompt (ctx) {
      return `You are an expert startup advisor. Generate a Go-to-Market Strategy for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

Return a JSON object only, no markdown, with these exact keys. English, professional, specific:
- "launch": Launch market — which market/segment first and why (one short paragraph)
- "channels": Top 3 acquisition channels with one-line note each (use \\n between items)
- "pricing": Pricing strategy — model, tiers, free/paid, conversion target (one short paragraph)
- "ninety": 90-day launch goal — measurable targets (signups, revenue, partnerships, etc.)
- "partnerships": Strategic partnerships — who to partner with and what value exchange

Format: {"launch":"...","channels":"...","pricing":"...","ninety":"...","partnerships":"..."}`
    },
  },
  'revenue-model': {
    name: 'Revenue Model',
    sectionIds: ['model', 'tiers', 'arpu', 'ltv', 'cac'],
    buildPrompt (ctx) {
      return `You are an expert startup advisor. Generate a Revenue Model for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

Return a JSON object only, no markdown, with these exact keys. English, professional; include numbers where relevant:
- "model": Revenue model type and short description (e.g. subscription, marketplace, freemium)
- "tiers": Pricing tiers — each tier with price, features, target segment (2-5 bullets or short paragraph)
- "arpu": Average revenue per user (ARPU) — expected per month with brief rationale
- "ltv": Customer lifetime value (LTV) — with retention assumption
- "cac": Customer acquisition cost (CAC) — blended or by channel, and LTV:CAC ratio if possible

Format: {"model":"...","tiers":"...","arpu":"...","ltv":"...","cac":"..."}`
    },
  },
  'lean-canvas': {
    name: 'Lean Canvas',
    sectionIds: ['problems', 'segments', 'uvp', 'solution', 'channels', 'revenue', 'costs', 'metrics', 'unfair'],
    buildPrompt (ctx) {
      return `You are an expert startup advisor. Generate a Lean Canvas (one-page business plan) for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

Return a JSON object only, no markdown, with these exact keys. English, professional, concise (2-4 bullets or short paragraph each):
- "problems": Top 3 problems customers face
- "segments": Customer segments / early adopters / who pays first
- "uvp": Unique value proposition — one sentence that makes someone sign up
- "solution": Solution — map to each problem (bullets ok)
- "channels": How customers find you (specific channels, e.g. Twitter, YouTube, partnerships)
- "revenue": Revenue streams and pricing model
- "costs": Cost structure — main cost categories
- "metrics": Key metrics to track (e.g. signups, conversion, MRR, churn)
- "unfair": Unfair advantage — what cannot be easily copied

Format: {"problems":"...","segments":"...","uvp":"...","solution":"...","channels":"...","revenue":"...","costs":"...","metrics":"...","unfair":"..."}`
    },
  },
  'milestones-roadmap': {
    name: 'Milestones & Roadmap',
    sectionIds: ['month1to3', 'month4to6', 'month7to9', 'month10to12', 'northStar'],
    buildPrompt (ctx) {
      const name = (ctx.name || ctx.startupName || '').trim()
      const oneLiner = (ctx.oneLiner || ctx.one_liner || '').trim()
      const sector = (ctx.sector || '').trim()
      const userInput = (ctx.toolInput || '').trim()
      const context = [name && `Company: ${name}`, oneLiner && `Tagline: ${oneLiner}`, sector && `Sector: ${sector}`].filter(Boolean).join('. ')
      const mainPrompt = userInput
        ? `The founder described their milestones/roadmap or startup as follows:\n\n"${userInput}"\n\nUse this to generate a full 12-month milestones and roadmap. ${context ? `Company context: ${context}.` : ''}`
        : `Generate a professional 12-month milestones and roadmap. ${context || 'Use a typical early-stage B2B SaaS startup.'}`
      return `You are an expert startup advisor. ${mainPrompt}

Your Milestones & Roadmap turns vision into a concrete, time-bound plan. Work backwards from Month 12. Each quarter has a theme: Months 1-3 Foundation, 4-6 Traction, 7-9 Growth, 10-12 Scale. Each milestone should be measurable (numbers, not feelings). Include product, revenue, user, AND team milestones where relevant. Pick ONE North Star Metric that best captures the value delivered to customers.

Return a JSON object with exactly these keys. Keep each value within the character limit. Use plain text, no markdown. Use \\n for line breaks in lists.
- "month1to3": Months 1-3 (Foundation) — What must be achieved in the first 90 days? List 3-5 milestones. Measurable, specific. (~500 chars max)
- "month4to6": Months 4-6 (Traction) — What milestones prove product-market fit? List 3-5. (~500 chars max)
- "month7to9": Months 7-9 (Growth) — What milestones show you can scale? List 3-5. (~500 chars max)
- "month10to12": Months 10-12 (Scale) — What does the startup look like at month 12? List 3-5 milestones. (~500 chars max)
- "northStar": North Star Metric — The single metric that best captures the value you deliver to customers. One clear sentence or short paragraph. (~300 chars max)

Example style for month1to3: "1. MVP live + Product Hunt launch (top 5 of day) 2. 500 signups, 50 paying users 3. $2,450 MRR 4. 3 accelerator partnerships 5. 10 user testimonials collected"
Example for northStar: "Tools Completed Per Founder — captures engagement, value delivery, and retention in one number."

Output valid JSON only, no markdown.`
    },
  },
  'product-description': {
    name: 'Product Description',
    sectionIds: ['whatItIs', 'whoItsFor', 'coreProblem', 'keyFeatures', 'howItWorks', 'differentiator'],
    buildPrompt (ctx) {
      const name = (ctx.name || ctx.startupName || '').trim()
      const oneLiner = (ctx.oneLiner || ctx.one_liner || '').trim()
      const sector = (ctx.sector || '').trim()
      const userInput = (ctx.toolInput || '').trim()
      const context = [name && `Company: ${name}`, oneLiner && `Tagline: ${oneLiner}`, sector && `Sector: ${sector}`].filter(Boolean).join('. ')
      const mainPrompt = userInput
        ? `The founder described their product as follows:\n\n"${userInput}"\n\nUse this to generate a complete product description. ${context ? `Company context: ${context}.` : ''}`
        : `Generate a professional product description. ${context || 'Use a typical B2B SaaS product.'}`
      return `You are an expert startup advisor. ${mainPrompt}

A great product description answers 3 questions in under 30 seconds: What is it? Who is it for? Why should I care? Start with category + one-line description. Name the specific person who uses it (not "everyone"). Describe the pain BEFORE the product existed. List features as benefits — "what it enables" beats "what it does". Show the 3-step journey from signup to value. End with what makes the product impossible to ignore (complete: "Unlike [alternatives], our product is the only one that...").

Return a JSON object with exactly these keys. Keep each value within the character limit. Use plain text, no markdown. Use \\n for line breaks where needed.
- "whatItIs": What the product is in one clear sentence. Category + one-line description. (~300 chars max)
- "whoItsFor": Primary user — demographics, role, context. Be specific. (~300 chars max)
- "coreProblem": What specific pain does the product eliminate? What were users doing before? (~400 chars max)
- "keyFeatures": Top 5 features that deliver the most value. For each: feature name + what it enables. Numbered list. (~600 chars max)
- "howItWorks": How a new user goes from signup to value in 3 simple steps. (~400 chars max)
- "differentiator": Complete: "Unlike [alternatives], our product is the only one that..." (~300 chars max)

Output valid JSON only, no markdown.`
    },
  },
  'pitch-deck': {
    name: 'Pitch Deck',
    sectionIds: ['cover', 'problem', 'solution', 'marketSize', 'businessModel', 'traction', 'competition', 'team', 'financials', 'theAsk', 'vision', 'contact'],
    buildPrompt (ctx) {
      const name = (ctx.name || ctx.startupName || '').trim()
      const oneLiner = (ctx.oneLiner || ctx.one_liner || '').trim()
      const sector = (ctx.sector || '').trim()
      const userInput = (ctx.toolInput || '').trim()
      const context = [name && `Company: ${name}`, oneLiner && `Tagline: ${oneLiner}`, sector && `Sector: ${sector}`].filter(Boolean).join('. ')
      const mainPrompt = userInput
        ? `The founder described their startup and pitch as follows:\n\n"${userInput}"\n\nUse this to generate a complete 12-slide pitch deck. ${context ? `Company context: ${context}.` : ''}`
        : `Generate a professional 12-slide investor pitch deck. ${context || 'Use a typical B2B SaaS startup.'}`
      return `You are an expert startup advisor and pitch coach. ${mainPrompt}

The pitch deck is the single most important fundraising asset. It tells a compelling story in 12 slides that takes an investor from "I'm curious" to "Let's schedule a call." Every slide has a job — no filler, no fluff. Use data where possible; make Problem and Solution emotional and relatable.

Return a JSON object with exactly these keys. Keep each value within the character limit. Use plain text, use \\n for line breaks where needed. No markdown.
- "cover": Company name, tagline, your name & title, contact info. (~300 chars max)
- "problem": What problem are you solving? Make it emotional and relatable. Use data if possible. (~500 chars max)
- "solution": How does your product solve this problem? Show, don't tell. Include product screenshot or demo description. (~500 chars max)
- "marketSize": TAM, SAM, SOM with sources. Show the funnel from total market to your target. (~400 chars max)
- "businessModel": How do you make money? Pricing tiers, unit economics, LTV:CAC. (~400 chars max)
- "traction": What proof do you have that this works? Users, revenue, growth rate, testimonials, partnerships. (~500 chars max)
- "competition": Who are your competitors? Use a 2×2 matrix or comparison table. Show your unique positioning. (~500 chars max)
- "team": Who is building this? Highlight relevant experience, domain expertise, and why THIS team wins. (~400 chars max)
- "financials": 3-year revenue projections, key assumptions, and path to profitability. (~400 chars max)
- "theAsk": How much are you raising? At what valuation? What will you use it for? (~400 chars max)
- "vision": Where is this company in 5 years? What's the big, audacious goal? (~300 chars max)
- "contact": How can investors reach you? Include a clear call-to-action. (~300 chars max)

Output valid JSON only, no markdown.`
    },
  },
  'launch-plan': {
    name: 'Launch Plan',
    sectionIds: ['launchDate', 'launchType', 'prelaunchChecklist', 'launchChannels', 'successMetrics', 'contingencyPlan'],
    buildPrompt (ctx) {
      return `You are an expert startup advisor. Generate a complete Launch Plan for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

The Launch Plan is the operational playbook for getting the product into the world. Generate professional, specific content for each section. Use the startup context to make dates, channels, and metrics realistic. Output valid JSON only, no markdown.

Return a JSON object with these exact keys (respect approximate max lengths; use \\n for line breaks where needed):
- "launchDate": Target launch date and why this timing is strategic (1 short paragraph, ~300 chars). Include a specific date and rationale (e.g. before Ramadan, Q2 applications, Product Hunt best days).
- "launchType": Launch type and strategy (soft, public, beta, Product Hunt, phased rollout). Describe the phased approach with weeks if relevant (~400 chars).
- "prelaunchChecklist": What must be 100% ready BEFORE launch day. List 5-7 non-negotiables as numbered or bullet points, one per line (~600 chars).
- "launchChannels": Where they will announce in Day 1-7. List each day/channel and the specific action. Be concrete (e.g. "Day 1: Product Hunt 12:01 AM PST + Twitter thread") (~500 chars).
- "successMetrics": How success is measured. Define specific numbers for Week 1, Week 2, Month 1 (signups, revenue, NPS, etc.) (~400 chars).
- "contingencyPlan": What could go wrong and the backup plan for each scenario (e.g. server overload, low traction, payment bugs, negative feedback). 3-5 scenarios with clear backups (~400 chars).

Format: {"launchDate":"...","launchType":"...","prelaunchChecklist":"...","launchChannels":"...","successMetrics":"...","contingencyPlan":"..."}`
    },
  },
  'mvp-scope': {
    name: 'MVP Scope',
    sectionIds: ['coreHypothesis', 'mustHaveFeatures', 'explicitlyOut', 'validationMetrics', 'mvpTimeline', 'buildVsBuy'],
    buildPrompt (ctx) {
      return `You are an expert startup advisor. Generate a complete MVP Scope for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

MVP Scope defines the smallest version of the product that tests the core hypothesis. Goal: maximum learning with minimum effort. Output valid JSON only, no markdown.

Return a JSON object with these exact keys (use \\n for line breaks where needed):
- "coreHypothesis": What must be true for the product to succeed. Write as: "We believe [user] will [action] because [reason]." One clear sentence or short paragraph (~400 chars).
- "mustHaveFeatures": The 5 features that MUST be in the MVP to test the hypothesis. Numbered list, concrete and specific (~500 chars).
- "explicitlyOut": What is intentionally NOT in the MVP (scope boundaries to prevent creep). Bullet or numbered list (~400 chars).
- "validationMetrics": Exactly 3 metrics that prove the MVP works. Include target numbers (e.g. completion rate > X%, NPS > Y) (~400 chars).
- "mvpTimeline": How long to build the MVP. Break into weekly sprints (e.g. Week 1: X, Week 2: Y). Keep total to 4-6 weeks if possible (~400 chars).
- "buildVsBuy": What they will build custom vs use existing tools/services. Use BUILD / BUY / LATER format with concrete tool names (~400 chars).

Format: {"coreHypothesis":"...","mustHaveFeatures":"...","explicitlyOut":"...","validationMetrics":"...","mvpTimeline":"...","buildVsBuy":"..."}`
    },
  },
  'mvp-definition': {
    name: 'MVP Definition',
    sectionIds: ['hypothesis', 'mustHave', 'niceToHave', 'successMetrics', 'timeline', 'buildApproach'],
    buildPrompt (ctx) {
      const name = (ctx.name || ctx.startupName || '').trim()
      const oneLiner = (ctx.oneLiner || ctx.one_liner || '').trim()
      const sector = (ctx.sector || '').trim()
      const userInput = (ctx.toolInput || '').trim()
      const context = [name && `Company: ${name}`, oneLiner && `Tagline: ${oneLiner}`, sector && `Sector: ${sector}`].filter(Boolean).join('. ')
      const mainPrompt = userInput
        ? `The founder described their MVP and product as follows:\n\n"${userInput}"\n\nUse this to generate a complete MVP Definition. ${context ? `Company context: ${context}.` : ''}`
        : `Generate a professional MVP Definition. ${context || 'Use a typical early-stage startup.'}`
      return `You are an expert startup advisor. ${mainPrompt}

The MVP is not a smaller version of the product — it's the smallest experiment that tests the riskiest assumption. The goal is to learn whether anyone actually wants what you're building. Ship fast, measure, iterate. Apply the 'hair on fire' test: is the problem urgent enough that users will tolerate a rough v1? Cut features until it hurts. Define success metrics BEFORE building. Set a hard deadline.

Return a JSON object with exactly these keys. Keep each value within the character limit. Use plain text, use \\n for line breaks where needed. No markdown.
- "hypothesis": Core hypothesis. Complete: "We believe that [target users] will [desired action] because [reason]." One clear sentence. (~400 chars max)
- "mustHave": Must-Have Features (max 5). What 5 features MUST be in the MVP to test the hypothesis? Be ruthless — cut everything else. Numbered list. (~500 chars max)
- "niceToHave": Nice-to-Have (Post-MVP). What features are tempting but should wait until AFTER validating the MVP? Bullet or short list. (~400 chars max)
- "successMetrics": Success Metrics (3 measurable). How will you know the MVP worked? Define 3 specific, measurable success criteria with target numbers. (~400 chars max)
- "timeline": Build Timeline. How many weeks to build and launch the MVP? Break into phases (e.g. Weeks 1-2: X, Week 3: Y). (~400 chars max)
- "buildApproach": Build Approach. How will you build it? Tech stack, team, tools, build-vs-buy decisions. Be concrete (e.g. stack names, no-code vs custom). (~400 chars max)

Output valid JSON only, no markdown.`
    },
  },
  'development-roadmap': {
    name: 'Development Roadmap',
    sectionIds: ['q1Features', 'q2Features', 'q3Features', 'q4Features', 'techStack', 'techDebt'],
    buildPrompt (ctx) {
      const name = (ctx.name || ctx.startupName || '').trim()
      const oneLiner = (ctx.oneLiner || ctx.one_liner || '').trim()
      const sector = (ctx.sector || '').trim()
      const userInput = (ctx.toolInput || '').trim()
      const context = [name && `Company: ${name}`, oneLiner && `Tagline: ${oneLiner}`, sector && `Sector: ${sector}`].filter(Boolean).join('. ')
      const mainPrompt = userInput
        ? `The founder described their product and development vision as follows:\n\n"${userInput}"\n\nUse this to generate a complete Development Roadmap. ${context ? `Company context: ${context}.` : ''}`
        : `Generate a professional Development Roadmap. ${context || 'Use a typical B2B SaaS or product startup.'}`
      return `You are an expert startup and product advisor. ${mainPrompt}

The Development Roadmap translates product vision into a sequenced plan of what to build and when. Use MoSCoW (Must/Should/Could/Won't) or RICE (Reach, Impact, Confidence, Effort) thinking. Q1 = MVP only; Q2 = growth and engagement; Q3 = scale (10× users without 10× effort); Q4 = expansion and defensibility. Document tech stack and be honest about tech debt and migration plans.

Return a JSON object with exactly these keys. Keep each value within the character limit. Use plain text, use \\n for line breaks where needed. No markdown.
- "q1Features": Q1 — Core/MVP features. What core features ship in Q1? These should deliver the minimum viable product. Numbered or bullet list. (~600 chars max)
- "q2Features": Q2 — Growth features. What features drive user growth and engagement in Q2? (~600 chars max)
- "q3Features": Q3 — Scale features. What features help scale and expand (more users without proportionally more effort)? (~600 chars max)
- "q4Features": Q4 — Expansion features. What features position for the next year? Think expansion, new markets, defensibility. (~600 chars max)
- "techStack": Tech stack. What technologies power the product? Frontend, backend, infra, third-party services. Be concrete (e.g. React, Supabase, Stripe). (~400 chars max)
- "techDebt": Tech debt and migration plan. What technical debt exists? What migrations are planned? How will they manage quality (tests, CI/CD, monitoring)? (~500 chars max)

Output valid JSON only, no markdown.`
    },
  },
  'market-sizing': {
    name: 'Market Sizing',
    sectionIds: ['tamTopDown', 'tamBottomUp', 'samFilters', 'somCalculation', 'marketGrowth', 'dataSources'],
    buildPrompt (ctx) {
      const name = (ctx.name || ctx.startupName || '').trim()
      const oneLiner = (ctx.oneLiner || ctx.one_liner || '').trim()
      const sector = (ctx.sector || '').trim()
      const userInput = (ctx.toolInput || '').trim()
      const context = [name && `Company: ${name}`, oneLiner && `Tagline: ${oneLiner}`, sector && `Sector: ${sector}`].filter(Boolean).join('. ')
      const mainPrompt = userInput
        ? `The founder described their market and product as follows:\n\n"${userInput}"\n\nUse this to generate a complete Market Sizing (TAM/SAM/SOM). ${context ? `Company context: ${context}.` : ''}`
        : `Generate a professional Market Sizing. ${context || 'Use a typical B2B SaaS or product startup.'}`
      return `You are an expert startup and market analyst. ${mainPrompt}

Market Sizing proves the opportunity is big enough for a venture-scale business. Investors red-flag: absurdly large TAMs with no filtering, and bottom-up SOMs with no math. You need BOTH top-down (big picture) and bottom-up (shows you can count). The two TAM numbers should be in the same ballpark (within ~3×). Cite sources. Show your math for SOM.

Return a JSON object with exactly these keys. Keep each value within the character limit. Use plain text, use \\n for line breaks where needed. No markdown.
- "tamTopDown": TAM — Top-Down. Total addressable market using industry reports and research. Include your source (e.g. Statista, MAGNiTT, Gartner). (~400 chars max)
- "tamBottomUp": TAM — Bottom-Up Validation. Validate TAM with bottom-up math: [# of potential customers] × [annual spend per customer]. Show the calculation. (~400 chars max)
- "samFilters": SAM — Serviceable Market + Filters. What portion can you realistically serve? List each filter you apply to narrow from TAM (geography, language, stage, willingness to pay). (~500 chars max)
- "somCalculation": SOM — Bottom-Up Calculation. Calculate SOM: [realistic users you can reach] × [conversion %] × [price]. Show your math step by step. (~500 chars max)
- "marketGrowth": Market Growth Drivers. What is the CAGR? What trends drive growth? Why is NOW the right time? Name 3+ drivers. (~500 chars max)
- "dataSources": Data Sources & Methodology. List every source used. Include methodology notes and confidence level (High/Medium/Low). (~400 chars max)

Output valid JSON only, no markdown.`
    },
  },
  'marketing-strategy': {
    name: 'Marketing Strategy',
    sectionIds: ['positioning', 'coreMessages', 'channels', 'contentStrategy', 'budget', 'kpis'],
    buildPrompt (ctx) {
      const name = (ctx.name || ctx.startupName || '').trim()
      const oneLiner = (ctx.oneLiner || ctx.one_liner || '').trim()
      const sector = (ctx.sector || '').trim()
      const userInput = (ctx.toolInput || '').trim()
      const context = [name && `Company: ${name}`, oneLiner && `Tagline: ${oneLiner}`, sector && `Sector: ${sector}`].filter(Boolean).join('. ')
      const mainPrompt = userInput
        ? `The founder described their product and marketing context as follows:\n\n"${userInput}"\n\nUse this to generate a complete Marketing Strategy. ${context ? `Company context: ${context}.` : ''}`
        : `Generate a professional Marketing Strategy. ${context || 'Use a typical B2B SaaS or product startup.'}`
      return `You are an expert startup and marketing advisor. ${mainPrompt}

Marketing Strategy turns the product into a story people share. It covers: positioning (how you're perceived), messaging (what you say), channels (where you say it), content (how you say it), budget (what you spend), and KPIs (how you measure). Nail positioning first. Craft 3 messages for different buyer motivations (speed, cost, identity). Pick max 3 channels — prove each before scaling. Plan content around what the audience actually searches for. Start with $0/organic where possible; track KPIs weekly.

Return a JSON object with exactly these keys. Keep each value within the character limit. Use plain text, use \\n for line breaks where needed. No markdown.
- "positioning": Positioning Statement. Complete: "For [target], [product] is the [category] that [key benefit] unlike [alternatives]." One clear sentence. (~400 chars max)
- "coreMessages": 3 Core Messages. What are the 3 key messages that drive your marketing? Each should speak to a different motivation (e.g. speed, cost, identity). Numbered list. (~500 chars max)
- "channels": Top 3 Channels + Rationale. For each channel: why this channel, expected CAC, content type. (~600 chars max)
- "contentStrategy": Content Strategy. What content will you create? Topics, formats, frequency, and distribution. (~500 chars max)
- "budget": Monthly Marketing Budget. How much will you spend on marketing monthly? Break down by channel. Can start at $0 (organic). (~400 chars max)
- "kpis": Marketing KPIs. What metrics will you track weekly to measure marketing success? List 4-6 specific metrics with targets if possible. (~400 chars max)

Output valid JSON only, no markdown.`
    },
  },
  'sales-strategy': {
    name: 'Sales Strategy',
    sectionIds: ['salesModel', 'idealCustomer', 'salesCycle', 'objections', 'pricingNegotiation', 'salesTargets'],
    buildPrompt (ctx) {
      const name = (ctx.name || ctx.startupName || '').trim()
      const oneLiner = (ctx.oneLiner || ctx.one_liner || '').trim()
      const sector = (ctx.sector || '').trim()
      const userInput = (ctx.toolInput || '').trim()
      const context = [name && `Company: ${name}`, oneLiner && `Tagline: ${oneLiner}`, sector && `Sector: ${sector}`].filter(Boolean).join('. ')
      const mainPrompt = userInput
        ? `The founder described their product and sales context as follows:\n\n"${userInput}"\n\nUse this to generate a complete Sales Strategy. ${context ? `Company context: ${context}.` : ''}`
        : `Generate a professional Sales Strategy. ${context || 'Use a typical B2B SaaS or product startup.'}`
      return `You are an expert startup and sales advisor. ${mainPrompt}

Sales Strategy defines how money actually enters the bank account. It covers: the model (how customers buy — self-serve, PLG, inside sales, field sales, or hybrid), ICP (ideal paying customer in detail), the cycle (stages from first touch to closed deal with timeline), objection handling (top 5 objections + responses), pricing and negotiation rules, and quarterly sales targets. Even PLG companies need a sales strategy — the product IS the salesperson. Choose model by price point: under $100/yr = self-serve/PLG, over $5K = inside sales. Define ICP with painful specificity. Map every stage with expected timeline. Write out top 5 objections and rehearse responses. Set pricing rules BEFORE negotiating. Set quarterly targets that ramp realistically.

Return a JSON object with exactly these keys. Keep each value within the character limit. Use plain text, use \\n for line breaks where needed. No markdown.
- "salesModel": Sales Model. What's the primary sales model? Self-serve, PLG, inside sales, field sales, or hybrid? Why? (~400 chars max)
- "idealCustomer": Ideal Customer Profile (ICP). Describe the ideal paying customer: demographics, behavior, triggers, budget. Be specific. (~400 chars max)
- "salesCycle": Sales Cycle & Stages. Map the cycle from first touch to closed deal. Include timeline for each stage. (~500 chars max)
- "objections": Top 5 Objections + Responses. What are the top 5 objections? Write the response for each. Format: "Objection" → Response. (~600 chars max)
- "pricingNegotiation": Pricing & Negotiation. How do you handle pricing? Discounts, enterprise pricing, negotiation rules. (~400 chars max)
- "salesTargets": Quarterly Sales Targets. Sales targets for each quarter of Year 1. (~400 chars max)

Output valid JSON only, no markdown.`
    },
  },
  'milestone-roadmap': {
    name: 'Milestone Roadmap',
    sectionIds: ['preSeed', 'seed', 'seriesA', 'teamMilestones', 'productMilestones', 'revenueMilestones'],
    buildPrompt (ctx) {
      const name = (ctx.name || ctx.startupName || '').trim()
      const oneLiner = (ctx.oneLiner || ctx.one_liner || '').trim()
      const sector = (ctx.sector || '').trim()
      const userInput = (ctx.toolInput || '').trim()
      const context = [name && `Company: ${name}`, oneLiner && `Tagline: ${oneLiner}`, sector && `Sector: ${sector}`].filter(Boolean).join('. ')
      const mainPrompt = userInput
        ? `The founder described their startup and funding ambitions as follows:\n\n"${userInput}"\n\nUse this to generate a complete Milestone Roadmap tied to funding stages. ${context ? `Company context: ${context}.` : ''}`
        : `Generate a professional Milestone Roadmap. ${context || 'Use a typical B2B SaaS or product startup.'}`
      return `You are an expert startup and fundraising advisor. ${mainPrompt}

The Milestone Roadmap connects business milestones to funding stages. Investors at each stage look for specific proof points: pre-seed wants working product and early traction, seed wants product-market fit, Series A wants scalable growth. Use leading indicators (signups, engagement) not just lagging (revenue). Team milestones are as important as product. Revenue milestones should show clear growth trajectory. Be realistic — missing milestones erodes trust.

Return a JSON object with exactly these keys. Keep each value within the character limit. Use plain text, use \\n for line breaks where needed. No markdown.
- "preSeed": Pre-Seed Milestones (What to Prove). What must they prove before raising pre-seed? List 4-6 concrete milestones. (~500 chars max)
- "seed": Seed Milestones (PMF Indicators). What milestones prove product-market fit for a seed round? (~500 chars max)
- "seriesA": Series A Milestones (Scale Proof). What milestones prove they can scale for Series A? (~500 chars max)
- "teamMilestones": Team Milestones. What team milestones must they hit at each stage (pre-seed, seed, Series A)? (~400 chars max)
- "productMilestones": Product Milestones. What product milestones define each stage? (~400 chars max)
- "revenueMilestones": Revenue Milestones. What revenue milestones must they hit at each stage? (~400 chars max)

Output valid JSON only, no markdown.`
    },
  },
  'funding-strategy': {
    name: 'Funding Strategy',
    sectionIds: ['fundingStage', 'raiseAmount', 'useOfFunds', 'investorCriteria', 'timeline', 'terms'],
    buildPrompt (ctx) {
      const name = (ctx.name || ctx.startupName || '').trim()
      const oneLiner = (ctx.oneLiner || ctx.one_liner || '').trim()
      const sector = (ctx.sector || '').trim()
      const userInput = (ctx.toolInput || '').trim()
      const context = [name && `Company: ${name}`, oneLiner && `Tagline: ${oneLiner}`, sector && `Sector: ${sector}`].filter(Boolean).join('. ')
      const mainPrompt = userInput
        ? `The founder described their fundraising context as follows:\n\n"${userInput}"\n\nUse this to generate a complete Funding Strategy. ${context ? `Company context: ${context}.` : ''}`
        : `Generate a professional Funding Strategy. ${context || 'Use a typical B2B SaaS or product startup.'}`
      return `You are an expert startup and fundraising advisor. ${mainPrompt}

Funding Strategy is the business plan for the fundraise. It covers: how much they need, at what valuation, from whom, on what terms, and on what timeline. A good strategy means raising efficiently (3-4 months) not desperately (12+ months). Calculate how much they NEED (18 months runway minimum). Set valuation based on comparable deals (e.g. AngelList, MAGNiTT for MENA). Target 50+ investors (10:1 meeting-to-close ratio). Prefer SAFE for pre-seed; know walk-away terms.

Return a JSON object with exactly these keys. Keep each value within the character limit. Use plain text, use \\n for line breaks where needed. No markdown.
- "fundingStage": Current & Target Stage. What stage are they at now? What stage are they raising for? (~300 chars max)
- "raiseAmount": Raise Amount & Valuation. How much are they raising? At what valuation? How did they arrive at this number? (~400 chars max)
- "useOfFunds": Use of Funds (% Breakdown). How will they spend the money? Break down by category with percentages. (~500 chars max)
- "investorCriteria": Ideal Investor Profile. What does the ideal investor look like? Beyond money — what value do they add? (~500 chars max)
- "timeline": Fundraising Timeline. Map the process from preparation to close. Include dates/milestones. (~500 chars max)
- "terms": Deal Structure & Terms. What structure (SAFE, equity, convertible note)? Key terms. (~400 chars max)

Output valid JSON only, no markdown.`
    },
  },
  'risk-assessment': {
    name: 'Risk Assessment',
    sectionIds: ['marketRisks', 'productRisks', 'financialRisks', 'teamRisks', 'regulatoryRisks', 'mitigationPlan'],
    buildPrompt (ctx) {
      const name = (ctx.name || ctx.startupName || '').trim()
      const oneLiner = (ctx.oneLiner || ctx.one_liner || '').trim()
      const sector = (ctx.sector || '').trim()
      const userInput = (ctx.toolInput || '').trim()
      const context = [name && `Company: ${name}`, oneLiner && `Tagline: ${oneLiner}`, sector && `Sector: ${sector}`].filter(Boolean).join('. ')
      const mainPrompt = userInput
        ? `The founder described their startup and risk context as follows:\n\n"${userInput}"\n\nUse this to generate a complete Risk Assessment. ${context ? `Company context: ${context}.` : ''}`
        : `Generate a professional Risk Assessment. ${context || 'Use a typical B2B SaaS or product startup.'}`
      return `You are an expert startup advisor. ${mainPrompt}

Risk Assessment is about being prepared, not pessimistic. Investors expect founders to know their risks. Use the probability × impact matrix (1-5 each) to prioritize. Brainstorm across 5 categories: market, product, financial, team, regulatory. For each risk you can note probability and impact. Focus mitigation on the top 3 highest-scoring risks. Each mitigation needs a specific ACTION, owner, and timeline. Always pair every risk with a specific mitigation — risk + mitigation = confidence.

Return a JSON object with exactly these keys. Keep each value within the character limit. Use plain text, use \\n for line breaks where needed. No markdown.
- "marketRisks": Market Risks. What could go wrong with demand, competition, or timing? List 2-3 risks. Optionally include probability/impact (e.g. P:2, I:4). (~400 chars max)
- "productRisks": Product Risks. What could go wrong with building, scaling, or dependencies? (~400 chars max)
- "financialRisks": Financial Risks. What could go wrong with runway, revenue, or costs? (~400 chars max)
- "teamRisks": Team Risks. What could go wrong with hiring, retention, or capability gaps? (~400 chars max)
- "regulatoryRisks": Regulatory & Legal Risks. What regulatory, legal, or compliance risks exist? (~400 chars max)
- "mitigationPlan": Top 3 Risks + Mitigation Actions. Pick the top 3 risks (highest probability × impact). For each: risk name, then specific mitigation plan (action, owner, timeline). (~600 chars max)

Output valid JSON only, no markdown.`
    },
  },
  'legal-checklist': {
    name: 'Legal Checklist',
    sectionIds: ['companyFormation', 'agreements', 'ipProtection', 'compliance', 'dataPrivacy', 'insuranceAndLiability'],
    buildPrompt (ctx) {
      const name = (ctx.name || ctx.startupName || '').trim()
      const oneLiner = (ctx.oneLiner || ctx.one_liner || '').trim()
      const sector = (ctx.sector || '').trim()
      const userInput = (ctx.toolInput || '').trim()
      const context = [name && `Company: ${name}`, oneLiner && `Tagline: ${oneLiner}`, sector && `Sector: ${sector}`].filter(Boolean).join('. ')
      const mainPrompt = userInput
        ? `The founder described their startup and legal context as follows:\n\n"${userInput}"\n\nUse this to generate a complete Legal Checklist. ${context ? `Company context: ${context}.` : ''}`
        : `Generate a professional Legal Checklist. ${context || 'Use a typical B2B SaaS or product startup.'}`
      return `You are an expert startup and legal advisor. ${mainPrompt}

The Legal Checklist ensures critical legal steps are not skipped — investors do legal due diligence; missing co-founder agreement or IP assignment can kill a deal. Start with company formation (need a legal entity to sign contracts). Co-founder agreement is the single most important document (equity, vesting, IP assignment, roles). Use checkbox-style (✅/⬜) where appropriate. Cover: entity type and jurisdiction, key agreements (co-founder, employee, contractor, advisor, NDA), IP (trademarks, copyrights), industry compliance (e.g. PDPL, ZATCA, GDPR), data privacy and ToS/Privacy Policy, insurance and liability. Don't over-invest at pre-seed — templates + limited lawyer time covers most.

Return a JSON object with exactly these keys. Keep each value within the character limit. Use plain text, use \\n for line breaks where needed. No markdown.
- "companyFormation": Company Formation. Entity type, jurisdiction, registration status. Where and how is the company incorporated? (~400 chars max)
- "agreements": Key Agreements. What agreements do they need? Co-founder, employee, contractor, advisor, NDA. Status of each (✅/⬜). (~500 chars max)
- "ipProtection": IP Protection. What IP to protect? Trademarks, patents, copyrights. (~400 chars max)
- "compliance": Industry Compliance. What industry-specific regulations apply? (~400 chars max)
- "dataPrivacy": Data Privacy & Terms. What data privacy laws apply? Do they have ToS and Privacy Policy? (~400 chars max)
- "insuranceAndLiability": Insurance & Liability. What insurance or liability protection do they need? (~400 chars max)

Output valid JSON only, no markdown.`
    },
  },
  'fraud-safety-readiness': {
    name: 'Fraud & Safety Readiness',
    sectionIds: ['commonFraudScenarios', 'paymentFraud', 'accountAbuse', 'dataProtection', 'mitigationChecklist', 'launchReadiness'],
    buildPrompt (ctx) {
      const name = (ctx.name || ctx.startupName || '').trim()
      const oneLiner = (ctx.oneLiner || ctx.one_liner || '').trim()
      const sector = (ctx.sector || '').trim()
      const userInput = (ctx.toolInput || '').trim()
      const context = [name && `Company: ${name}`, oneLiner && `Product: ${oneLiner}`, sector && `Sector: ${sector}`].filter(Boolean).join('. ')
      const mainPrompt = userInput
        ? `The founder described their app/product and context as follows:\n\n"${userInput}"\n\nGenerate a Fraud & Safety Readiness report for this product. ${context ? `Context: ${context}.` : ''}`
        : `Generate a professional Fraud & Safety Readiness report for a typical web/mobile app or SaaS. ${context || 'Assume a B2B or B2C digital product.'}`
      return `You are an expert in user safety, fraud prevention, and product security. ${mainPrompt}

Focus on closing gaps before launch. List possible fraud and abuse scenarios (fake signups, payment fraud, account takeover, identity abuse, content abuse, data scraping, etc.) and for each give clear mitigation steps. This helps women founders and all founders launch with fewer safety and fraud risks. Output actionable, specific items — not generic advice.

Return a JSON object with exactly these keys. Keep each value within the character limit. Use plain text, use \\n for line breaks. No markdown.
- "commonFraudScenarios": Common fraud/abuse scenarios that could affect this type of app. List 4–6 specific scenarios (e.g. fake accounts, chargebacks, credential stuffing). (~500 chars max)
- "paymentFraud": Payment and financial fraud risks. Card fraud, refund abuse, currency/region issues. Mitigations (3DS, velocity checks, etc.). (~450 chars max)
- "accountAbuse": Account takeover, fake signups, bot abuse, multi-accounting. How to detect and prevent. (~450 chars max)
- "dataProtection": Data and privacy safety. Leaks, scraping, PII handling, consent. What to implement before launch. (~450 chars max)
- "mitigationChecklist": Concrete checklist of actions to close gaps (e.g. email verification, rate limits, fraud rules, logging). Numbered or bullet list. (~550 chars max)
- "launchReadiness": Safety launch checklist: what must be in place before going live (auth, moderation, support, legal). (~400 chars max)

Output valid JSON only, no markdown.`
    },
  },
  'scam-detector': {
    name: 'Scam Detector',
    sectionIds: ['verdict', 'scamType', 'redFlags', 'recommendation'],
    buildPrompt (ctx) {
      const userInput = (ctx.toolInput || '').trim()
      if (!userInput) {
        return `You are an expert in fraud detection and user safety. The user will paste a message, email, or investment offer to check. Since no text was provided yet, return a JSON object with: "verdict": "Paste a message, email, or offer above and click Analyze.", "scamType": "", "redFlags": "", "recommendation": "Use this tool to detect: fraudulent messages, fake investment offers, phishing emails."`
      }
      return `You are an expert in fraud detection, phishing, and scam prevention. Analyze the following text that a user received (message, email, or investment offer). Decide if it is likely a scam and why.

User's pasted text:
---
${userInput}
---

Return a JSON object with exactly these keys. Use plain text, \\n for line breaks. No markdown.
- "verdict": One of: "High risk — likely scam", "Medium risk — be cautious", "Low risk — verify sender", "Likely legitimate". Plus one short sentence. (~200 chars max)
- "scamType": If scam/fraud: type (e.g. Phishing email, Fake investment offer, Romance scam, Impersonation). If legitimate: "None detected". (~150 chars max)
- "redFlags": List 3–5 specific red flags in this text (urgency, fake authority, too-good returns, grammar, suspicious links, etc.). If none: "No obvious red flags." (~400 chars max)
- "recommendation": What should the user do? (e.g. Do not reply. Do not click links. Verify via official channels. Report.) (~300 chars max)

Output valid JSON only, no markdown.`
    },
  },
  'assumptions-tracker': {
    name: 'Assumptions Tracker',
    sectionIds: ['customerAssumptions', 'productAssumptions', 'marketAssumptions', 'financialAssumptions', 'validationStatus', 'nextExperiments'],
    buildPrompt (ctx) {
      const name = (ctx.name || ctx.startupName || '').trim()
      const oneLiner = (ctx.oneLiner || ctx.one_liner || '').trim()
      const sector = (ctx.sector || '').trim()
      const userInput = (ctx.toolInput || '').trim()
      const context = [name && `Company: ${name}`, oneLiner && `Tagline: ${oneLiner}`, sector && `Sector: ${sector}`].filter(Boolean).join('. ')
      const mainPrompt = userInput
        ? `The founder described their startup and key assumptions as follows:\n\n"${userInput}"\n\nUse this to generate a complete Assumptions Tracker. ${context ? `Company context: ${context}.` : ''}`
        : `Generate a professional Assumptions Tracker. ${context || 'Use a typical B2B SaaS or product startup.'}`
      return `You are an expert startup advisor. ${mainPrompt}

Every startup is built on assumptions — about customers, product, market, and finances. The tracker forces naming every assumption, categorizing validation status (✅ Validated, 🧪 Testing, ⬜ Assumed, ❌ Invalidated), and planning experiments to test the riskiest ones. Use tags where helpful. List concrete assumptions with status. For "Next 3 Experiments" give specific experiments with success criteria, owner, and timeline.

Return a JSON object with exactly these keys. Keep each value within the character limit. Use plain text, use \\n for line breaks where needed. No markdown.
- "customerAssumptions": Customer Assumptions. What do they assume about customers? Who they are, how they behave, willingness to pay. Tag with ✅/🧪/⬜/❌ where relevant. (~500 chars max)
- "productAssumptions": Product Assumptions. What do they assume about the product? Features, usability, technical feasibility. (~500 chars max)
- "marketAssumptions": Market Assumptions. What do they assume about the market? Size, growth, timing, competition. (~500 chars max)
- "financialAssumptions": Financial Assumptions. What do they assume about finances? Pricing, costs, margins, growth rates. (~500 chars max)
- "validationStatus": Validation Status Overview. Categorize all assumptions: Validated, Testing, Assumed (untested), or Invalidated. Summary counts and key items. (~500 chars max)
- "nextExperiments": Next 3 Experiments. What 3 experiments will they run next to validate the riskiest assumptions? For each: name, success criteria, owner, timeline. (~600 chars max)

Output valid JSON only, no markdown.`
    },
  },
  'ip-strategy': {
    name: 'IP Strategy',
    sectionIds: ['ipAssets', 'trademarks', 'patents', 'tradeSecrets', 'openSourceStrategy', 'ipTimeline'],
    buildPrompt (ctx) {
      const name = (ctx.name || ctx.startupName || '').trim()
      const oneLiner = (ctx.oneLiner || ctx.one_liner || '').trim()
      const sector = (ctx.sector || '').trim()
      const userInput = (ctx.toolInput || '').trim()
      const context = [name && `Company: ${name}`, oneLiner && `Tagline: ${oneLiner}`, sector && `Sector: ${sector}`].filter(Boolean).join('. ')
      const mainPrompt = userInput
        ? `The founder described their startup and IP situation as follows:\n\n"${userInput}"\n\nUse this to generate a complete IP Strategy. ${context ? `Company context: ${context}.` : ''}`
        : `Generate a professional IP Strategy. ${context || 'Use a typical software/SaaS startup.'}`
      return `You are an expert startup and IP advisor. ${mainPrompt}

Your IP Strategy protects what makes the startup valuable. For most software startups, trademarks and trade secrets matter more than patents. The goal is defensible advantages that compound over time — not a legal fortress. Be concrete: list assets, jurisdictions, timelines, and budget ranges where relevant.

Return a JSON object with exactly these keys. Keep each value within the character limit. Use plain text, use \\n for line breaks where needed. No markdown.
- "ipAssets": IP Asset Inventory. List everything the company owns with intellectual value: software, content, data, methods, brand. Numbered list format. (~500 chars max)
- "trademarks": Trademark Strategy. What names, logos, slogans to trademark? Where (jurisdictions)? Timeline and budget. Include priority order and search note if relevant. (~400 chars max)
- "patents": Patent Potential. Do they have patentable methods, algorithms, or processes? Is it worth pursuing? Give honest assessment and reasoning (cost, timeline, enforcement). (~400 chars max)
- "tradeSecrets": Trade Secrets. What proprietary information gives competitive edge? How do they protect it (NDA, access control, etc.)? (~400 chars max)
- "openSourceStrategy": Open Source vs. Proprietary. What to open-source for community/growth, and what must stay proprietary? Bullet or list format. (~500 chars max)
- "ipTimeline": IP Protection Timeline & Budget. When will they take each IP action? What is the budget? Quarters and dollar amounts where relevant. (~400 chars max)

Output valid JSON only, no markdown.`
    },
  },
  'financial-projections': {
    name: 'Financial Projections',
    sectionIds: ['content'],
    buildPrompt (ctx) {
      const name = (ctx.name || ctx.startupName || '').trim()
      const oneLiner = (ctx.oneLiner || ctx.one_liner || '').trim()
      const sector = (ctx.sector || '').trim()
      const userInput = (ctx.toolInput || '').trim()
      const context = [name && `Company: ${name}`, oneLiner && `Tagline: ${oneLiner}`, sector && `Sector: ${sector}`].filter(Boolean).join('. ')
      const mainPrompt = userInput
        ? `The founder described their startup and financial situation as follows:\n\n"${userInput}"\n\nUse this to generate a complete Financial Projections write-up for the plan section. ${context ? `Company context: ${context}.` : ''}`
        : `Generate a professional Financial Projections write-up for the plan section. ${context || 'Use a typical B2B SaaS or product startup.'}`
      return `You are an expert startup and financial advisor. ${mainPrompt}

Financial Projections in the plan section should outline revenue and cost assumptions, growth expectations, key drivers, and a clear narrative that supports the business model. Include: revenue streams and assumptions; main cost categories; growth rates and milestones; break-even or key targets; and any caveats or dependencies. Use clear paragraphs or bullet points. Plain English, no markdown in the content.

Return a JSON object with exactly one key: "content" (value = your full Financial Projections narrative, ~800-2000 chars). Use \\n for line breaks.`
    },
  },
  'women-community-tips': {
    name: 'Women Founder Community Tips',
    sectionIds: ['communityTips'],
    buildPrompt (ctx) {
      const userInput = (ctx.toolInput || '').trim()
      const prompt = userInput
        ? `The user asked for community tips with this context:\n\n"${userInput}"\n\nGenerate 5-6 short, actionable community tips for women founders (networking, peer support, sharing experiences, finding accountability partners).`
        : 'Generate 5-6 short, actionable community tips for women founders: how to find and join communities, benefit from peer support, share experiences, and build accountability. Be specific and encouraging.'
      return `You are an expert in women founder ecosystems and community building. ${prompt}

Return a JSON object with exactly one key: "communityTips" (value = your tips as a numbered or bullet list, ~400-600 chars). Use \\n for line breaks. Plain text, no markdown.`
    },
  },
  'women-qa': {
    name: 'Women Founder Q&A',
    sectionIds: ['answer'],
    buildPrompt (ctx) {
      const question = (ctx.toolInput || '').trim()
      if (!question) {
        return 'Return a JSON object with one key: "answer" (value = "Ask your question above and click Get answer to receive AI-generated guidance for women founders.")'
      }
      return `You are an expert advisor for women founders and entrepreneurs. A founder asked:\n\n"${question}"\n\nGive a clear, supportive, and actionable answer in 2-5 short paragraphs. Focus on practical steps and resources where relevant.

Return a JSON object with exactly one key: "answer" (value = your full answer, ~300-700 chars). Use \\n for line breaks. Plain text, no markdown.`
    },
  },
  'women-experience-tips': {
    name: 'Women Founder Experience Tips',
    sectionIds: ['tips'],
    buildPrompt (ctx) {
      const userInput = (ctx.toolInput || '').trim()
      const prompt = userInput
        ? `The user shared or asked about:\n\n"${userInput}"\n\nGenerate 4-5 short experience-based tips or lessons for women founders (what works, what to avoid, how to share and learn from others).`
        : 'Generate 4-5 short experience-based tips for women founders: lessons learned, what to share with peers, what to avoid, and how to get value from community. Be concrete and encouraging.'
      return `You are an expert in women founder success and peer learning. ${prompt}

Return a JSON object with exactly one key: "tips" (value = your tips as a short list, ~350-550 chars). Use \\n for line breaks. Plain text, no markdown.`
    },
  },
  'mentor-matching-request': {
    name: 'Mentor Matching Request',
    sectionIds: ['pitch'],
    buildPrompt (ctx) {
      const type = (ctx.mentorType || 'mentor').toLowerCase()
      const userInput = (ctx.toolInput || '').trim()
      const label = type === 'investor' ? 'investor' : type === 'expert' ? 'expert' : 'mentor'
      const prompt = userInput
        ? `The founder described what they need:\n\n"${userInput}"\n\nGenerate a short, professional "matching request" or intro pitch (3-6 sentences) that they can use when reaching out to ${label}s. Include: who they are, what they're building, what they're looking for, and one clear ask.`
        : `Generate a short template "matching request" (3-5 sentences) that a woman founder can use when reaching out to ${label}s. Include: brief intro, what they're building, what they need, and a clear ask. The user can then customize it.`
      return `You are an expert in mentorship and founder-investor matching. ${prompt}

Return a JSON object with exactly one key: "pitch" (value = the matching request text, ~250-450 chars). Use \\n for line breaks. Plain text, no markdown.`
    },
  },
  'funding-opportunities-guide': {
    name: 'Funding Opportunities Guide',
    sectionIds: ['grants', 'competitions', 'support'],
    buildPrompt (ctx) {
      const userInput = (ctx.toolInput || '').trim()
      const context = userInput
        ? `Founder context (sector, stage, country/region if shared):\n\n"${userInput}"\n\nUse this to tailor the guide.`
        : 'Use a typical early-stage woman-founded startup (e.g. tech/SaaS, pre-seed or seed).'
      return `You are an expert in grants, competitions, and support programs for founders (especially women founders). ${context}

Generate a short, actionable guide with three sections. Be specific: name types of programs, where to look (e.g. government, accelerators, corporates), and 1-2 concrete tips per section. Focus on opportunities that support women-led ventures where relevant.

Return a JSON object with exactly these keys. Use \\n for line breaks. Plain text, no markdown.
- "grants": Where to find grants (government, foundations, corporates). What to prepare. 2-4 concrete pointers. (~350 chars max)
- "competitions": Startup competitions, pitch events, challenges. How to find them and prepare. (~350 chars max)
- "support": Accelerators, incubators, and support programs (especially for women founders). Where to look and what to expect. (~350 chars max)`
    },
  },
  'unit-economics-summary': {
    name: 'Unit Economics Summary',
    sectionIds: ['summary'],
    buildPrompt (ctx) {
      let metrics = {}
      try {
        if (ctx.toolInput && typeof ctx.toolInput === 'string') metrics = JSON.parse(ctx.toolInput)
      } catch (_) {}
      const arpu = metrics.arpu ?? 0
      const ltv = metrics.ltv ?? 0
      const cac = metrics.blendedCAC ?? metrics.cac ?? 0
      const ratio = metrics.ltvcacRatio ?? 0
      const margin = metrics.grossMarginPct ?? 0
      const payback = metrics.paybackMonths
      const churn = metrics.monthlyChurn ?? 0
      const notes = (metrics.notes || '').trim()
      return `You are an expert startup and unit economics advisor. The founder has calculated their unit economics. Do NOT recalculate or change any numbers — use them only for context.

Metrics (use these exact values in your response): ARPU $${arpu}/mo, LTV $${ltv}, CAC $${cac}, LTV:CAC ${ratio}:1, Gross Margin ${margin}%, Payback ${payback != null ? payback + ' mo' : 'N/A'}, Monthly Churn ${churn}%.${notes ? ` Founder notes: "${notes}"` : ''}

Write a short narrative (2-4 sentences) that: (1) interprets whether these unit economics are strong for investors (benchmarks: LTV:CAC ≥ 3:1, gross margin ≥ 70%, payback < 12 mo, churn < 5%); (2) calls out one strength and one risk or improvement if relevant; (3) is direct and actionable. Plain English, no markdown.

Return a JSON object with exactly one key: "summary" (value = your narrative, ~150-350 chars).`
    },
  },
  'launch-checklist': {
    name: 'Launch Checklist',
    sectionIds: ['productReadiness', 'marketingReadiness', 'technicalReadiness', 'legalReadiness', 'supportReadiness', 'launchDayPlan'],
    buildPrompt (ctx) {
      return `You are an expert startup advisor. Generate a complete Launch Checklist for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

The Launch Checklist ensures nothing falls through the cracks — product, marketing, technical, legal, and support. Pre-flight check for launch. Use checkbox-style items (e.g. ☐ or - [ ]) where appropriate. Output valid JSON only, no markdown.

Return a JSON object with these exact keys (use \\n for line breaks; each item can start with ☐ for checklist style):
- "productReadiness": What product items must be complete before launch. Concrete checklist items: features, bugs, performance, responsive, onboarding (~600 chars).
- "marketingReadiness": What marketing assets must be ready. Landing page, screenshots, demo video, Product Hunt, content calendar, email sequence, press kit (~600 chars).
- "technicalReadiness": What technical infrastructure must be in place. Hosting, SSL, backups, error monitoring, analytics, domain, rate limiting (~500 chars).
- "legalReadiness": What legal items must be done. Terms, Privacy Policy, cookie consent, refund policy, registrations as relevant to sector (~400 chars).
- "supportReadiness": What support systems must be in place. Support email, FAQ, bug report, feedback widget, tooltips, response SLA (~400 chars).
- "launchDayPlan": Hour-by-hour launch day schedule. Specific times and actions (e.g. 12:01 AM — Product Hunt live, 6:00 AM — Twitter thread) (~500 chars).

Format: {"productReadiness":"...","marketingReadiness":"...","technicalReadiness":"...","legalReadiness":"...","supportReadiness":"...","launchDayPlan":"..."}`
    },
  },
  'marketing-materials': {
    name: 'Marketing Materials',
    sectionIds: ['tagline', 'shortDescription', 'longDescription', 'keyVisuals', 'socialMediaBio', 'emailSignature'],
    buildPrompt (ctx) {
      return `You are an expert startup advisor and copywriter. Generate complete Marketing Materials for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

Marketing Materials are the building blocks of all communications: tagline, descriptions, visuals list, social bio, email signature. Output valid JSON only, no markdown.

Return a JSON object with these exact keys:
- "tagline": Single-line tagline that captures what they do. MAX 10 words. Punchy and memorable (~100 chars).
- "shortDescription": 2-sentence description for bios, listings, and social profiles (~250 chars).
- "longDescription": Full marketing description for website and Product Hunt. 2-4 sentences, value-focused (~600 chars).
- "keyVisuals": What visuals/screenshots they need. List each asset with a brief spec (e.g. "1. Hero — Dashboard overview (light mode)") (~400 chars).
- "socialMediaBio": Official social bio. Keep under 160 chars for Twitter compatibility. Can include emoji or region flags (~200 chars).
- "emailSignature": Professional email signature with key pitch: name, title, one-line value, link/handle (~250 chars).

Format: {"tagline":"...","shortDescription":"...","longDescription":"...","keyVisuals":"...","socialMediaBio":"...","emailSignature":"..."}`
    },
  },
  'pr-plan': {
    name: 'PR Plan',
    sectionIds: ['storyAngle', 'targetMedia', 'pressRelease', 'mediaPitch', 'pressKit', 'prTimeline'],
    buildPrompt (ctx) {
      return `You are an expert startup advisor and PR strategist. Generate a complete PR Plan for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

The PR Plan earns free media coverage that builds credibility and drives traffic. Lead with the STORY, not just the product. Output valid JSON only, no markdown.

Return a JSON object with these exact keys (use \\n for line breaks where needed):
- "storyAngle": What's newsworthy about the launch. Why would journalists care? One clear angle, not just promotional (~400 chars).
- "targetMedia": List 5-10 specific publications, journalists, or influencers to pitch. Include names/outlets and contact or channel where relevant (~500 chars).
- "pressRelease": Draft headline and first paragraph of a press release. Hook in sentence one (~500 chars).
- "mediaPitch": A 3-4 sentence cold pitch email to journalists. Short, personalized, story-led (~400 chars).
- "pressKit": What's in the press kit. Checklist style (e.g. logo pack, screenshots, founder bio, fact sheet) (~400 chars).
- "prTimeline": Pre-launch and post-launch PR activity. Map key milestones (e.g. 3 weeks before: finalize list; launch day: release) (~400 chars).

Format: {"storyAngle":"...","targetMedia":"...","pressRelease":"...","mediaPitch":"...","pressKit":"...","prTimeline":"..."}`
    },
  },
  'brand-identity': {
    name: 'Brand Identity',
    sectionIds: ['brandPersonality', 'brandVoice', 'visualIdentity', 'logoDescription', 'brandDosAndDonts', 'brandInspiration'],
    buildPrompt (ctx) {
      return `You are an expert brand strategist. Generate a complete Brand Identity for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

Brand Identity is how the world recognizes them: personality + voice + visuals + rules. Output valid JSON only, no markdown.

Return a JSON object with these exact keys (use \\n for line breaks where needed):
- "brandPersonality": If the brand were a person, how would they talk and act? 3-5 traits. Concrete, memorable (~400 chars).
- "brandVoice": How does the brand communicate? Formal/casual, funny/serious, tone. Short sentences or bullets (~300 chars).
- "visualIdentity": Colors (hex if possible), typography, imagery style. Clean and specific (~400 chars).
- "logoDescription": Describe the logo and what it represents. Should work at favicon size (~300 chars).
- "brandDosAndDonts": What the brand DO and NOT DO in communication. Two clear lists (~400 chars).
- "brandInspiration": 3-5 brands that inspire this one and what they admire (~400 chars).

Format: {"brandPersonality":"...","brandVoice":"...","visualIdentity":"...","logoDescription":"...","brandDosAndDonts":"...","brandInspiration":"..."}`
    },
  },
  'landing-brief': {
    name: 'Landing Page Brief',
    sectionIds: ['heroSection', 'problemSection', 'solutionSection', 'socialProof', 'pricingSection', 'conversionStrategy'],
    buildPrompt (ctx) {
      return `You are an expert conversion copywriter. Generate a complete Landing Page Brief for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

The Landing Page Brief is the blueprint for the most important page: structure + copy + conversion strategy. Output valid JSON only, no markdown.

Return a JSON object with these exact keys (use \\n for line breaks where needed):
- "heroSection": Headline, subheadline, and CTA button text. Clear and punchy (~400 chars).
- "problemSection": How to present the problem. Pain points as bullets or short lines (~400 chars).
- "solutionSection": How to showcase the solution. Features, screenshots idea, key differentiators (~400 chars).
- "socialProof": Testimonials, logos, numbers, badges. Concrete elements (~300 chars).
- "pricingSection": How pricing will be presented. Tiers, anchor line (~300 chars).
- "conversionStrategy": Primary CTA, secondary CTA, urgency elements. Where CTAs appear (~300 chars).

Format: {"heroSection":"...","problemSection":"...","solutionSection":"...","socialProof":"...","pricingSection":"...","conversionStrategy":"..."}`
    },
  },
  'customer-acquisition': {
    name: 'Customer Acquisition',
    sectionIds: ['acquisitionChannels', 'funnelStages', 'targetCAC', 'conversionTargets', 'retentionStrategy', 'scalingPlan'],
    buildPrompt (ctx) {
      return `You are an expert growth advisor. Generate a complete Customer Acquisition plan for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

Customer Acquisition covers where they find users, how they convert them, what they spend, and how they scale. Start with channels where the founder has an unfair advantage. Output valid JSON only, no markdown.

Return a JSON object with these exact keys (use \\n for line breaks where needed):
- "acquisitionChannels": Top 3 acquisition channels. For each: channel name, why it fits, expected cost per user (~500 chars).
- "funnelStages": Map the funnel: Awareness → Interest → Trial → Paid. What happens at each stage? Concrete actions (~500 chars).
- "targetCAC": Target Customer Acquisition Cost. How calculated? Reference LTV if relevant (~300 chars).
- "conversionTargets": Conversion rate targets at each funnel stage (e.g. Visit → Signup: X%, Signup → Paid: Y%) (~300 chars).
- "retentionStrategy": How to keep users after acquisition. Email, in-app, stickiness (~400 chars).
- "scalingPlan": How acquisition scales from 100 to 1K to 10K users. Phased plan with tactics (~400 chars).

Format: {"acquisitionChannels":"...","funnelStages":"...","targetCAC":"...","conversionTargets":"...","retentionStrategy":"...","scalingPlan":"..."}`
    },
  },
  'pricing-strategy': {
    name: 'Pricing Strategy',
    sectionIds: ['pricingModel', 'pricingTiers', 'valueJustification', 'competitorPricing', 'discountStrategy', 'pricingExperiments'],
    buildPrompt (ctx) {
      return `You are an expert pricing and monetization advisor. Generate a complete Pricing Strategy for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

Pricing Strategy determines how they capture value. Design 2-3 tiers (middle = obvious choice), justify with value not cost, position vs competitors, plan launch discounts and 90-day experiments. Output valid JSON only, no markdown.

Return a JSON object with these exact keys (use \\n for line breaks where needed):
- "pricingModel": What pricing model? (Freemium, subscription, one-time, usage-based, hybrid). One short paragraph (~300 chars).
- "pricingTiers": Define each tier: name, price, features included, target user. 2-3 tiers (~500 chars).
- "valueJustification": Why this price? Compare to alternatives and show the value (~400 chars).
- "competitorPricing": How do competitors price? Where does this startup position? (~400 chars).
- "discountStrategy": Launch pricing, annual discounts, lifetime deals, urgency (~300 chars).
- "pricingExperiments": What pricing tests in the first 90 days? (~300 chars).

Format: {"pricingModel":"...","pricingTiers":"...","valueJustification":"...","competitorPricing":"...","discountStrategy":"...","pricingExperiments":"..."}`
    },
  },
  'content-strategy': {
    name: 'Content Strategy',
    sectionIds: ['contentPillars', 'contentFormats', 'publishingCadence', 'distributionPlan', 'contentCalendar', 'contentMetrics'],
    buildPrompt (ctx) {
      return `You are an expert content and growth advisor. Generate a complete Content Strategy for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

Content Strategy builds audience, authority, and organic acquisition. Define 3-5 pillars, formats that match founder strengths, sustainable cadence, distribution/repurposing plan, first 30 days calendar, and metrics. Output valid JSON only, no markdown.

Return a JSON object with these exact keys (use \\n for line breaks where needed):
- "contentPillars": 3-5 topics they will consistently create content about (~400 chars).
- "contentFormats": What formats? (Blog, video, threads, newsletter, podcast). Primary and support (~300 chars).
- "publishingCadence": How often on each platform? Specific schedule (~300 chars).
- "distributionPlan": Where and how to distribute each piece. Repurposing strategy (1 creation = many distribution points) (~400 chars).
- "contentCalendar": First 30 days of content. List specific topics by week (~500 chars).
- "contentMetrics": How to measure content success. Vanity, engagement, conversion, revenue (~300 chars).

Format: {"contentPillars":"...","contentFormats":"...","publishingCadence":"...","distributionPlan":"...","contentCalendar":"...","contentMetrics":"..."}`
    },
  },
  'distribution-channels': {
    name: 'Distribution Channels',
    sectionIds: ['directChannels', 'platformChannels', 'partnerChannels', 'channelPriority', 'channelExperiments', 'channelBudget'],
    buildPrompt (ctx) {
      return `You are an expert distribution and growth advisor. Generate a complete Distribution Channels plan for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

Distribution Channels map every path the product takes to reach customers: owned (website, email), platform/marketplace listings, partner/referral channels. Rank top 3 by impact, plan 60-day experiments, allocate time and money per channel. Output valid JSON only, no markdown.

Return a JSON object with these exact keys (use \\n for line breaks where needed):
- "directChannels": What channels do they own? (Website, app, email list, social accounts). List each with scale if relevant (~400 chars).
- "platformChannels": What platforms/marketplaces will they list on? (Product Hunt, AppSumo, G2, directories, etc.) (~400 chars).
- "partnerChannels": Who can distribute for them? (Accelerators, influencers, affiliates, integrations) (~400 chars).
- "channelPriority": Top 3 channels ranked by expected impact. Why each? (~300 chars).
- "channelExperiments": What channel experiments in the first 60 days? Week-by-week or phase (~400 chars).
- "channelBudget": How much time and money per channel per month? (~300 chars).

Format: {"directChannels":"...","platformChannels":"...","partnerChannels":"...","channelPriority":"...","channelExperiments":"...","channelBudget":"..."}`
    },
  },
  'channel-strategy': {
    name: 'Channel Strategy',
    sectionIds: ['primaryChannel', 'channelPlaybook', 'growthTactics', 'contentMix', 'channelGoals', 'toolsAndAutomation'],
    buildPrompt (ctx) {
      return `You are an expert channel and growth advisor. Generate a deep-dive Channel Strategy for this startup's #1 distribution channel.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

Channel Strategy is the execution playbook for the ONE channel that matters most. Pick the channel where the founder has unfair advantage. Include: why this channel, step-by-step playbook (what to post, when, how to engage, what to avoid), growth tactics, content mix ratio (educational vs promotional vs engagement vs personal), 30/60/90 day goals, and tools/automation. Output valid JSON only, no markdown.

Return a JSON object with these exact keys (use \\n for line breaks where needed):
- "primaryChannel": What is the #1 channel and why did they choose it? (~300 chars).
- "channelPlaybook": Step-by-step: what to post, when, how to engage, what to avoid (~500 chars).
- "growthTactics": Specific tactics to grow this channel (hashtags, collabs, SEO, paid, etc.) (~400 chars).
- "contentMix": Content ratio: educational vs promotional vs engagement vs personal. Never more than 10% promotional (~300 chars).
- "channelGoals": Specific goals at 30, 60, and 90 days with metrics (~400 chars).
- "toolsAndAutomation": What tools to manage and automate this channel? (~300 chars).

Format: {"primaryChannel":"...","channelPlaybook":"...","growthTactics":"...","contentMix":"...","channelGoals":"...","toolsAndAutomation":"..."}`
    },
  },
  'partnerships': {
    name: 'Partnerships',
    sectionIds: ['partnerTypes', 'targetPartners', 'valueExchange', 'partnershipModel', 'outreachPlan', 'partnerMetrics'],
    buildPrompt (ctx) {
      return `You are an expert partnership and business development advisor. Generate a complete Partnerships plan for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

Partnerships leverage other organizations' audiences, credibility, and distribution. Define partner types needed, 5-10 specific target partners (name, offer, get), value exchange (lead with what's in it for THEM), partnership model (revenue share, co-marketing, affiliate, etc.), outreach plan with timeline, and metrics. Output valid JSON only, no markdown.

Return a JSON object with these exact keys (use \\n for line breaks where needed):
- "partnerTypes": What types of partners do they need? (Distribution, technology, content, co-marketing). 4-5 types (~400 chars).
- "targetPartners": List 5-10 specific partners. For each: name, what they offer the partner, what they get (~500 chars).
- "valueExchange": What value do they provide partners? What do partners provide them? Lead with partner benefit (~400 chars).
- "partnershipModel": How will partnerships work? (Revenue share, co-marketing, API, affiliate, white-label). Tiers if relevant (~400 chars).
- "outreachPlan": How will they reach and pitch partners? Include timeline (Month 1, 2, 3, ongoing) (~400 chars).
- "partnerMetrics": How will they measure partnership success? (~300 chars).

Format: {"partnerTypes":"...","targetPartners":"...","valueExchange":"...","partnershipModel":"...","outreachPlan":"...","partnerMetrics":"..."}`
    },
  },
  'launch-event': {
    name: 'Launch Event',
    sectionIds: ['eventType', 'eventAgenda', 'speakers', 'promotionPlan', 'eventGoals', 'followUp'],
    buildPrompt (ctx) {
      return `You are an expert event and launch advisor. Generate a complete Launch Event plan for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

A Launch Event turns the product launch into a moment people remember. Define: event type and format (webinar, Twitter Space, hybrid, etc.), detailed agenda with timing (45-60 min ideal), speakers and participants, 3-week promotion plan, specific goals (registrations, attendees, signups), and post-event follow-up (recording, emails, offers). Optimize for the recording as evergreen asset. Output valid JSON only, no markdown.

Return a JSON object with these exact keys (use \\n for line breaks where needed):
- "eventType": What type of event? (Webinar, live demo, Twitter Space, in-person, hybrid, launch party). Format and duration (~300 chars).
- "eventAgenda": Detailed agenda with timing for each segment. 45-60 min total (~500 chars).
- "speakers": Who will speak or present? (Founder, beta users, investors, partners). Roles and names/types (~300 chars).
- "promotionPlan": How to promote and drive registrations? 3-week plan with specific actions (~400 chars).
- "eventGoals": Specific goals: registrations, attendees, signups, media. Include numbers (~300 chars).
- "followUp": What happens after the event? Recording, emails, offers, content, evergreen use (~400 chars).

Format: {"eventType":"...","eventAgenda":"...","speakers":"...","promotionPlan":"...","eventGoals":"...","followUp":"..."}`
    },
  },
  'growth-experiments': {
    name: 'Growth Experiments',
    sectionIds: ['experiments', 'sprintFocus', 'prioritizationFramework', 'experimentsSummary'],
    buildPrompt (ctx) {
      return `You are an expert growth and experimentation advisor. Generate a Growth Experiment Board for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

Output a structured experiment board: 3-5 experiments with clear hypothesis, channel, metric, status (planned/running/won/lost), result and learning where relevant; a 2-week sprint focus (dates, goal, experiments running, resources, review); an ICE prioritization framework (Impact × Confidence × Ease, 1-10) with a ranked list and a rule; and a short experiments summary (1-2 sentences). Use a realistic mix of statuses: at least 1 experiment with status "won" (include "result" and "learning"), 1-2 with "running", rest "planned" or one "lost". Output valid JSON only, no markdown.

Return a JSON object with these exact keys:
- "experiments": A JSON array of experiment objects. Each object MUST have: "id" (string "1","2",...), "hypothesis" (string), "channel" (string), "metric" (string), "status" (one of: "planned","running","won","lost"), "result" (string; required when status is "won" or "lost"), "learning" (string; required when status is "won" or "lost"). Provide 3-5 experiments. Include at least one with status "won" (with result and learning filled) so Win Rate is not always 0%. Format as a real JSON array.
- "sprintFocus": Current 2-week sprint: dates, sprint goal, list of experiments running, resources (who, hours), review date. Use line breaks for readability (~400 chars).
- "prioritizationFramework": ICE Framework (Impact × Confidence × Ease 1-10). Numbered list of experiments with ICE score and status. Add a rule e.g. "Run top 3 ICE each sprint. Kill below 200 after 2 weeks." (~400 chars).
- "experimentsSummary": One or two sentence summary of experiments tracked, won count, and current sprint focus (~200 chars).

Format: {"experiments":[...],"sprintFocus":"...","prioritizationFramework":"...","experimentsSummary":"..."}`
    },
  },
  'kpi-dashboard': {
    name: 'KPI Dashboard',
    sectionIds: ['funnelData', 'northStarDef', 'northStarCurrent', 'northStarTarget', 'weeklyNotes', 'funnelSummary'],
    buildPrompt (ctx) {
      return `You are an expert growth and metrics advisor. Generate a KPI Dashboard for this startup using the AARRR funnel (Acquisition, Activation, Retention, Revenue, Referral).
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

Output a complete KPI dashboard. CRITICAL: Only use REAL numbers that the user explicitly provided. If the user does NOT give specific numbers (e.g. visitor count, signups, North Star current/target), set those to 0. Do NOT invent or guess numbers. When the user only describes their focus (e.g. "free trial signups") without numbers, use 0 for all funnel values and "0" for northStarCurrent and northStarTarget. Use funnelSummary to say "Add your funnel numbers and North Star in the input below, then regenerate to see your metrics." when no numbers were given. Output valid JSON only, no markdown.

Return a JSON object with these exact keys:
- "funnelData": JSON object with "visitors", "signups", "activated", "retained", "paying", "referrers" (each a number). Use 0 for any stage the user did not specify. If user gave numbers, keep them consistent (visitors >= signups >= ...).
- "northStarDef": Name of the North Star metric from context (~80 chars).
- "northStarCurrent": Current value as string; use "0" if user did not provide it.
- "northStarTarget": Target value as string; use "0" if user did not provide it.
- "weeklyNotes": 3-5 bullet points with icons (✅ ⚠️ 🎯 ❌ 🔥). Use \\n between bullets (~400 chars).
- "funnelSummary": One sentence; if user provided no numbers use e.g. "Add your funnel numbers and North Star below, then regenerate to see your metrics." Otherwise e.g. "2,340 visitors → 28 paying (1.2%). North Star: 462 / 900."

Format: {"funnelData":{...},"northStarDef":"...","northStarCurrent":"...","northStarTarget":"...","weeklyNotes":"...","funnelSummary":"..."}`
    },
  },
  'ab-testing-planner': {
    name: 'A/B Testing Planner',
    sectionIds: ['tests', 'testingVelocity', 'testingRules', 'testingSummary'],
    buildPrompt (ctx) {
      return `You are an expert growth and experimentation advisor. Generate an A/B Testing Planner for this startup with structured hypothesis cards.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

Output a complete A/B testing plan: 3-5 tests with name, hypothesis, variant A (control), variant B (challenger), metric, sample size, duration, status (draft/running/winner-a/winner-b/no-winner), and for completed tests include lift and confidence; plus testing velocity (current and target tests/month, backlog list); testing rules (5-7 numbered rules); and a one-line testing summary. Use a mix of statuses: at least 1 running or winner. Output valid JSON only, no markdown.

Return a JSON object with these exact keys:
- "tests": A JSON array of test objects. Each object MUST have: "id" (string "1","2",...), "name" (string), "hypothesis" (string), "variantA" (string), "variantB" (string), "metric" (string), "sampleSize" (string e.g. "1,000/variant"), "duration" (string e.g. "2 weeks"), "status" (one of: "draft","running","winner-a","winner-b","no-winner"), "lift" (string e.g. "+18.5%" or ""), "confidence" (string e.g. "97%" or ""). Include at least one with status "running" or "winner-a" or "winner-b". Format as a real JSON array.
- "testingVelocity": Current tests/month, target tests/month with timeline, and backlog as numbered list (one line per item, use \\n). (~250 chars).
- "testingRules": 5-7 numbered rules for A/B testing (min sample, min duration, statistical significance, one variable, documentation, deploy winner, no test during launch). Use \\n between rules (~400 chars).
- "testingSummary": One sentence e.g. "3 tests, 1 significant win. Velocity: 2 tests/month → 4/month by Q2." (~120 chars).

Format: {"tests":[...],"testingVelocity":"...","testingRules":"...","testingSummary":"..."}`
    },
  },
  'retention-strategy': {
    name: 'Retention Strategy',
    sectionIds: ['retentionBaseline', 'ahaMoment', 'engagementLoops', 'churnAnalysis', 'reactivation', 'retentionTargets', 'retentionSummary'],
    buildPrompt (ctx) {
      return `You are an expert retention and growth advisor. Generate a Retention Strategy for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

Output a complete retention strategy: (1) Retention baseline — current D1/D7/D30 rates, monthly retention and churn %, cohort analysis (Month 1→2, 2→3, etc.), top churn reasons with percentages. (2) Aha moment — what action correlates with long-term retention, when users "get it", comparison (e.g. users who do X: Y% retention vs those who don't: Z%), goal and tactics (emails, nudges, CSM). (3) Engagement loops — daily, weekly, monthly loops that bring users back (existing and planned). (4) Churn analysis — high-risk indicators with risk multiplier, intervention plan. (5) Reactivation campaigns — how to win back churned/dormant users (30-day, 60-day, 90-day), win-back rate, focus message. (6) 90-day retention targets — specific D1/D7/D30 and churn improvement targets. (7) One-line retention summary. Output valid JSON only, no markdown.

Return a JSON object with these exact keys:
- "retentionBaseline": D1/D7/D30 rates, monthly retention % and churn %, cohort analysis bullets, churn reasons with n and %. Use \\n for line breaks (~400 chars).
- "ahaMoment": Aha moment definition, retention comparison (who does X vs who doesn't), goal, tactics (Day 1, Day 3, Day 7, etc.). Use \\n (~400 chars).
- "engagementLoops": Daily, weekly, monthly engagement loops. Use \\n (~500 chars).
- "churnAnalysis": High-risk indicators with risk multiplier, intervention steps. Use \\n (~500 chars).
- "reactivation": Churned user campaigns (30/60/90 day), win-back rates, focus message. Use \\n (~400 chars).
- "retentionTargets": 90-day targets for D1/D7/D30 and churn. Use \\n (~400 chars).
- "retentionSummary": One sentence summary (~150 chars).

Format: {"retentionBaseline":"...","ahaMoment":"...","engagementLoops":"...","churnAnalysis":"...","reactivation":"...","retentionTargets":"...","retentionSummary":"..."}`
    },
  },
  'growth-loops': {
    name: 'Growth Loops',
    sectionIds: ['currentLoops', 'primaryLoop', 'loopMetrics', 'accelerators', 'newLoopDesign', 'loopPriority', 'loopsSummary'],
    buildPrompt (ctx) {
      return `You are an expert growth and loops advisor. Generate a Growth Loops strategy for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

Output a complete growth loops plan: (1) Current growth loops — 2-3 loops that exist today (even informal), each with name, flow (step → step → step), velocity, and strength. (2) Primary loop design — the main loop step by step (input, action, output, feedback), viral coefficient if relevant, why it's strongest, and its limit. (3) Loop metrics — metrics that measure each step of the primary loop, cycle time. (4) Loop accelerators — 4-5 things that can speed up each step (numbered list). (5) New loop to build — one NEW loop to build in the next 90 days (design, flow, rough numbers, implementation timeline). (6) Priority and timeline — which loop gets focus first, implementation timeline for each. (7) One-line loops summary. Output valid JSON only, no markdown.

Return a JSON object with these exact keys:
- "currentLoops": 2-3 existing loops with name, flow description, velocity (e.g. X signups/week), strength (active/moderate/weak). Use \\n between loops (~500 chars).
- "primaryLoop": Primary loop as step chain (A → B → C → D → back to A), viral coefficient, why strongest, limit. Use \\n (~500 chars).
- "loopMetrics": Metrics per step of primary loop, cycle time. Use \\n (~400 chars).
- "accelerators": 4-5 numbered accelerators. Use \\n (~400 chars).
- "newLoopDesign": One new loop to build: name, flow, rough numbers, implementation (e.g. Q2 2026). Use \\n (~500 chars).
- "loopPriority": Which loop first, timeline (P1/P2/P3 with when). Use \\n (~400 chars).
- "loopsSummary": One sentence summary (~150 chars).

Format: {"currentLoops":"...","primaryLoop":"...","loopMetrics":"...","accelerators":"...","newLoopDesign":"...","loopPriority":"...","loopsSummary":"..."}`
    },
  },
  'north-star-metrics': {
    name: 'North Star & Metrics',
    sectionIds: ['northStarMetric', 'inputMetrics', 'supportingMetrics', 'guardrailMetrics', 'measurementSetup', 'metricsTargets', 'metricsSummary'],
    buildPrompt (ctx) {
      return `You are an expert growth and metrics advisor. Generate a North Star & Metrics framework for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

Output a complete North Star framework: (1) North Star metric — the ONE metric that best captures value delivered, with clear definition and why it matters. (2) Input metrics (Level 1) — 3-5 metrics that directly drive the North Star, each with target. (3) Supporting metrics (Level 2) — metrics that support each Level 1 metric (activation, time-to-value, adoption, NPS, ARPU, etc.) with targets. (4) Guardrail metrics — what must NOT get worse while optimizing (vanity metrics, things to avoid). (5) Measurement setup — tools, dashboards, review frequency (daily/weekly/monthly). (6) 90-day targets — specific targets for North Star and key inputs. (7) One-line metrics summary. Output valid JSON only, no markdown.

Return a JSON object with these exact keys:
- "northStarMetric": Name and definition of the North Star metric, why it captures value. Use \\n if needed (~400 chars).
- "inputMetrics": 3-5 Level 1 metrics with targets (e.g. "1. New customers/month → target: 24"). Use \\n (~400 chars).
- "supportingMetrics": Level 2 metrics (activation rate, time-to-first-X, adoption, NPS, ARPU, etc.) with targets. Use \\n (~500 chars).
- "guardrailMetrics": What NOT to optimize (vanity metrics, things that must not get worse). Numbered list. Use \\n (~300 chars).
- "measurementSetup": Tools (e.g. PostHog, Mixpanel), dashboard structure, review cadence (daily glance, weekly deep dive, monthly report). Use \\n (~350 chars).
- "metricsTargets": 90-day targets for North Star and key inputs. Use \\n (~300 chars).
- "metricsSummary": One sentence summary (~150 chars).

Format: {"northStarMetric":"...","inputMetrics":"...","supportingMetrics":"...","guardrailMetrics":"...","measurementSetup":"...","metricsTargets":"...","metricsSummary":"..."}`
    },
  },
  'referral-engine': {
    name: 'Referral Engine',
    sectionIds: ['referralMechanic', 'incentiveStructure', 'viralCoefficient', 'shareableAssets', 'referralChannels', 'implementationPlan', 'referralSummary'],
    buildPrompt (ctx) {
      return `You are an expert growth advisor. Generate a Referral Engine plan for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

Output a complete referral program: (1) Referral mechanic — how users refer others: trigger, flow (click Refer → link → signup → credit), friction points. (2) Incentive structure — what referrer gets, what invitee/referee gets, any bonuses (badges, tiers). (3) Viral coefficient — K = avg invites × conversion rate; current vs target, rough signups/paid from referrals. (4) Shareable assets — 3-5 specific assets users will share (WhatsApp message, email template, LinkedIn card, PDF, dashboard). (5) Referral channels — where referrals happen, ranked by volume (Primary/Secondary/Tertiary). (6) Implementation plan — when to build each feature (weeks/months). (7) One-line referral summary (K-factor, top channel). Output valid JSON only, no markdown.

Return a JSON object with these exact keys:
- "referralMechanic": Trigger, flow (step by step), friction points. Use \\n (~400 chars).
- "incentiveStructure": Referrer rewards, referee/invitee rewards, bonuses, tiers. Use \\n (~400 chars).
- "viralCoefficient": K formula, current K, target K, signups/paid impact. Use \\n (~300 chars).
- "shareableAssets": 3-5 numbered assets (message, template, card, PDF, dashboard). Use \\n (~300 chars).
- "referralChannels": Primary, Secondary, Tertiary channels with why. Use \\n (~300 chars).
- "implementationPlan": Timeline for each referral feature (Wk1-2, M2, etc.). Use \\n (~300 chars).
- "referralSummary": One sentence (K-factor, top channel). (~150 chars).

Format: {"referralMechanic":"...","incentiveStructure":"...","viralCoefficient":"...","shareableAssets":"...","referralChannels":"...","implementationPlan":"...","referralSummary":"..."}`
    },
  },
  'customer-feedback': {
    name: 'Customer Feedback System',
    sectionIds: ['feedbackChannels', 'npsSatisfaction', 'userInterviews', 'feedbackActionLoop', 'topInsights', 'closingTheLoop', 'feedbackSummary'],
    buildPrompt (ctx) {
      return `You are an expert product and growth advisor. Generate a Customer Feedback System for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

Output a complete feedback system: (1) Feedback channels — how they collect feedback: active (NPS, surveys, interviews) and passive (support, social). List 4-6 specific channels. (2) NPS & satisfaction — current NPS if known, breakdown by segment (Promoters/Passives/Detractors), top promoter and detractor reasons, one action. (3) User interviews — how they run interviews: frequency, types (new, power user, churned), process (who schedules, who conducts, where notes live, how insights flow). (4) Feedback → action loop — pipeline from feedback to product decisions: log → categorize → review → backlog/roadmap. Include SLA (bugs, UX, features). (5) Top insights — 3-5 top insights from feedback so far with one action each. (6) Closing the loop — how they tell users they were heard (tag customers, personal message, changelog, feature board). (7) One-line feedback summary (NPS or top insight). Output valid JSON only, no markdown.

Return a JSON object with these exact keys:
- "feedbackChannels": 4-6 channels (active + passive). Use \\n (~400 chars).
- "npsSatisfaction": Current NPS, breakdown, top promoter/detractor reasons, one action. Use \\n (~400 chars).
- "userInterviews": Frequency, types, process (schedule, conduct, notes, insights). Use \\n (~400 chars).
- "feedbackActionLoop": Pipeline (feedback → log → categorize → review → backlog). SLA. Use \\n (~350 chars).
- "topInsights": 3-5 numbered insights with actions. Use \\n (~400 chars).
- "closingTheLoop": How users are told they were heard. Use \\n (~300 chars).
- "feedbackSummary": One sentence (~150 chars).

Format: {"feedbackChannels":"...","npsSatisfaction":"...","userInterviews":"...","feedbackActionLoop":"...","topInsights":"...","closingTheLoop":"...","feedbackSummary":"..."}`
    },
  },
  'growth-scorecard': {
    name: 'Growth Scorecard',
    sectionIds: ['acquisitionScore', 'activationScore', 'retentionScore', 'revenueScore', 'referralScore', 'systemsScore', 'scorecardSummary'],
    buildPrompt (ctx) {
      return `You are an expert growth advisor. Generate a Growth Scorecard for this startup across 6 dimensions (each scored 1-10).
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

Score each dimension 1-10 with: (1) Acquisition — can they acquire customers predictably? Strong/Weak points, grade. (2) Activation — do new users experience value quickly? Strong/Weak, grade. (3) Retention — do users come back and form habits? Strong/Weak, grade. (4) Revenue — can they capture value? Strong/Weak, grade. (5) Referral — do users actively recommend? Strong/Weak, grade. (6) Growth Systems — loops, experiments, processes? Strong/Weak, grade. (7) One-line scorecard summary: overall score (e.g. 6.4/10), weakest dimension, focus recommendation. Output valid JSON only, no markdown.

Return a JSON object with these exact keys (each dimension ~350 chars: score X/10, Strong:, Weak:, Grade:):
- "acquisitionScore": Acquisition score 1-10, strengths, weaknesses, grade. Use \\n.
- "activationScore": Activation score 1-10, strengths, weaknesses, grade. Use \\n.
- "retentionScore": Retention score 1-10, strengths, weaknesses, grade. Use \\n.
- "revenueScore": Revenue score 1-10, strengths, weaknesses, grade. Use \\n.
- "referralScore": Referral score 1-10, strengths, weaknesses, grade. Use \\n.
- "systemsScore": Growth systems score 1-10, strengths, weaknesses, grade. Use \\n.
- "scorecardSummary": One sentence: overall X/10, weakest dimension, focus. (~150 chars).

Format: {"acquisitionScore":"...","activationScore":"...","retentionScore":"...","revenueScore":"...","referralScore":"...","systemsScore":"...","scorecardSummary":"..."}`
    },
  },
  'scaling-playbook': {
    name: 'Scaling Playbook',
    sectionIds: ['scalingCriteria', 'channelPlan', 'automation', 'teamScaling', 'risksMitigation', 'scalingRoadmap', 'scalingSummary'],
    buildPrompt (ctx) {
      return `You are an expert growth and scaling advisor. Generate a Scaling Playbook for this startup.
Startup: ${ctx.name || 'My Startup'}. ${ctx.oneLiner || 'A new venture'}. Sector: ${ctx.sector || 'General'}.
${ctx.toolInput ? `Founder input: "${ctx.toolInput}"\n` : ''}

Output a complete scaling playbook: (1) Scaling criteria — what must be true before scaling a channel (PMF, unit economics, repeatable process, self-serve, infrastructure). List 4-6 criteria with met/not met. (2) Channel-by-channel plan — for each growth channel: stage, scale trigger, how to scale. Order by priority/timeline. (3) Automation — which manual processes need automation to scale (onboarding, billing, support, sales, compliance, reporting). (4) Team scaling — what hires unlock what growth; phases (e.g. 0-6mo, 6-12mo) with roles and headcount. (5) Risks & mitigation — what could go wrong when scaling (quality, culture, support, infra, burnout) and how to mitigate. (6) 12-month roadmap — quarterly breakdown of scaling plan. (7) One-line scaling summary (channels mapped, next step). Output valid JSON only, no markdown.

Return a JSON object with these exact keys:
- "scalingCriteria": 4-6 criteria (what must be true before scaling), met/not met. Use \\n (~400 chars).
- "channelPlan": Per-channel: stage, trigger, how to scale. Order by priority. Use \\n (~500 chars).
- "automation": 4-6 manual processes to automate for scale. Use \\n (~400 chars).
- "teamScaling": Hire phases (0-6mo, 6-12mo, etc.) with roles and headcount. Use \\n (~400 chars).
- "risksMitigation": 4-5 risks when scaling + mitigation. Use \\n (~400 chars).
- "scalingRoadmap": 12-month quarterly breakdown. Use \\n (~400 chars).
- "scalingSummary": One sentence (~150 chars).

Format: {"scalingCriteria":"...","channelPlan":"...","automation":"...","teamScaling":"...","risksMitigation":"...","scalingRoadmap":"...","scalingSummary":"..."}`
    },
  },
  'runway-calculator': {
    name: 'Runway Calculator',
    sectionIds: ['assumptions', 'contingencyPlan', 'runwaySummary'],
    buildPrompt (ctx) {
      let data = {}
      try {
        if (ctx.toolInput && typeof ctx.toolInput === 'string') {
          data = JSON.parse(ctx.toolInput)
        }
      } catch (_) {}
      const cash = data.cashBalance ?? 0
      const revenue = data.monthlyRevenue ?? 0
      const growth = data.revenueGrowthRate ?? 0
      const expenses = Array.isArray(data.expenses) ? data.expenses : []
      const totalExpenses = expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0)
      const netBurn = totalExpenses - revenue
      const runwayMonths = data.runwayMonths != null ? data.runwayMonths : (netBurn > 0 ? cash / netBurn : 0)
      const expenseList = expenses.map((e) => `${e.name || 'Item'}: $${Number(e.amount) || 0}`).join(', ') || 'None'
      return `You are a startup financial advisor. Based on the following runway data, generate three short texts. The numbers are already calculated; do NOT recalculate. Use them only for context.

Runway data: Cash balance: $${cash}. Monthly revenue: $${revenue}. Revenue growth: ${growth}%/month. Monthly expenses (total $${totalExpenses}): ${expenseList}. Net burn: $${netBurn}/mo. Runway: ${runwayMonths <= 0 ? 'N/A (no burn or surplus)' : Math.round(runwayMonths * 10) / 10 + ' months'}.

Return a JSON object with these exact keys:
- "assumptions": 2-4 sentences on what assumptions drive this burn rate (e.g. team size, no paid ads until X, growth assumption). Use \\n if needed. (~250 chars).
- "contingencyPlan": 2-4 sentences on what to do if runway drops below 6 months (freeze spending, accelerate monetization, fundraising, etc.). Use \\n if needed. (~250 chars).
- "runwaySummary": One line for the auto-generated output, e.g. "X months. Cash: $Y. Net burn: $Z/mo." Use the exact numbers from the data. (~120 chars).

Output valid JSON only, no markdown.`
    },
  },
  'budget-tracker': {
    name: 'Budget Tracker',
    sectionIds: ['budgetSummary', 'budgetNotes'],
    buildPrompt (ctx) {
      let data = {}
      try {
        if (ctx.toolInput && typeof ctx.toolInput === 'string') {
          data = JSON.parse(ctx.toolInput)
        }
      } catch (_) {}
      const month = data.month || 'This month'
      const categories = Array.isArray(data.categories) ? data.categories : []
      const totalBudget = data.totalBudget ?? 0
      const totalActual = data.totalActual ?? 0
      const totalVariance = data.totalVariance ?? (totalBudget - totalActual)
      const categoryList = categories.map((c) => `${c.name || 'Item'}: budget $${Number(c.budget) || 0}, actual $${Number(c.actual) || 0}`).join('; ') || 'None'
      const overUnder = totalVariance > 0 ? 'under by $' + totalVariance : totalVariance < 0 ? 'over by $' + Math.abs(totalVariance) : 'on budget'
      return `You are a startup financial advisor. Based on the following budget vs actual data, generate two short texts. Do NOT recalculate numbers; use them only for context.

Budget data: Month: ${month}. Total Budget: $${totalBudget}. Total Actual: $${totalActual}. Total Variance: $${totalVariance} (${overUnder}). Categories: ${categoryList}.

Return a JSON object with these exact keys:
- "budgetSummary": One line for the auto-generated output, e.g. "${month}: Budget $X vs Actual $Y (over by $Z)" or "(under by $Z)" or "(on budget)". Use the exact numbers from the data. (~120 chars).
- "budgetNotes": 1-3 short insights or recommendations (e.g. which category overspent, what to reallocate, one actionable tip). Use \\n between points. (~250 chars).

Output valid JSON only, no markdown.`
    },
  },
  'cash-flow': {
    name: 'Cash Flow',
    sectionIds: ['cashFlowSummary', 'cashFlowNotes'],
    buildPrompt (ctx) {
      let data = {}
      try {
        if (ctx.toolInput && typeof ctx.toolInput === 'string') {
          data = JSON.parse(ctx.toolInput)
        }
      } catch (_) {}
      const startingCash = data.startingCash ?? 0
      const months = Array.isArray(data.months) ? data.months : []
      const monthSummary = months.map((m) => {
        const inTotal = (m.totalInflows ?? 0)
        const outTotal = (m.totalOutflows ?? 0)
        const net = (m.net ?? inTotal - outTotal)
        const cumul = m.cumulativeCash != null ? m.cumulativeCash : 0
        return `${m.month || 'Month'}: in $${inTotal}, out $${outTotal}, net $${net}, cumulative $${cumul}`
      }).join('; ')
      return `You are a startup financial advisor. Based on the following cash flow data, generate two short texts. Do NOT recalculate numbers; use them only for context.

Cash flow data: Starting cash: $${startingCash}. ${months.length} months tracked. ${monthSummary}.

Return a JSON object with these exact keys:
- "cashFlowSummary": One line for the auto-generated output, e.g. "X months tracked. Latest: +$Y in, -$Z out." or similar using the exact numbers from the data. (~120 chars).
- "cashFlowNotes": 2-4 short insights (e.g. burn trend, when breakeven might occur, runway, one actionable tip). Use \\n between points. (~300 chars).

Output valid JSON only, no markdown.`
    },
  },
  'cap-table': {
    name: 'Cap Table',
    sectionIds: ['capTableSummary', 'capTableNotes'],
    buildPrompt (ctx) {
      let data = {}
      try {
        if (ctx.toolInput && typeof ctx.toolInput === 'string') {
          data = JSON.parse(ctx.toolInput)
        }
      } catch (_) {}
      const totalAuthorized = data.totalAuthorizedShares ?? 0
      const shareholders = Array.isArray(data.shareholders) ? data.shareholders : []
      const totalShares = data.totalShares ?? shareholders.reduce((s, h) => s + (Number(h.shares) || 0), 0)
      const totalPct = data.totalPct ?? (totalAuthorized > 0 ? (totalShares / totalAuthorized) * 100 : 0)
      const userNotes = (data.capTableNotes || '').trim()
      const list = shareholders.map((h) => `${h.name || 'N/A'}: ${h.type || 'N/A'}, ${Number(h.shares) || 0} shares, ${(Number(h.pct) || 0).toFixed(1)}%`).join('; ') || 'None'
      return `You are a startup financial advisor. Based on the following cap table data, generate two short texts. Do NOT recalculate numbers; use them only for context.

Cap table: Total authorized shares: ${totalAuthorized}. ${shareholders.length} shareholders. Total issued: ${totalShares} (${totalPct.toFixed(1)}% of authorized). List: ${list}.${userNotes ? ' User notes: ' + userNotes : ''}

Return a JSON object with these exact keys:
- "capTableSummary": One line for the auto-generated output, e.g. "X shareholders. Founders own Y%." or "Total issued Z shares." Use the exact numbers from the data. (~100 chars).
- "capTableNotes": 2-4 short insights (e.g. dilution risk, ESOP adequacy, vesting note, one actionable tip). Use \\n between points. (~280 chars).

Output valid JSON only, no markdown.`
    },
  },
  'valuation-calculator': {
    name: 'Valuation Calculator',
    sectionIds: ['valuationSummary', 'valuationNotes'],
    buildPrompt (ctx) {
      let data = {}
      try {
        if (ctx.toolInput && typeof ctx.toolInput === 'string') {
          data = JSON.parse(ctx.toolInput)
        }
      } catch (_) {}
      const arr = data.arr ?? 0
      const revenueMultipleVal = data.revenueMultipleVal ?? 0
      const raiseEquityVal = data.raiseEquityVal ?? 0
      const growthAdjustedVal = data.growthAdjustedVal ?? 0
      const averageVal = data.averageVal ?? 0
      const plannedRaise = data.plannedRaise ?? 0
      const equityOffered = data.equityOffered ?? 0
      const mrr = data.mrr ?? 0
      const comparableMultiple = data.comparableMultiple ?? 0
      return `You are a startup financial advisor. Based on the following valuation data, generate two short texts. Do NOT recalculate numbers; use them only for context.

Valuation data: ARR $${arr}. Revenue Multiple method: $${revenueMultipleVal}. Raise/Equity (pre-money): $${raiseEquityVal}. Growth-Adjusted: $${growthAdjustedVal}. Average: $${averageVal}. Planned raise: $${plannedRaise}. Equity offered: ${equityOffered}%. MRR: $${mrr}. Multiple: ${comparableMultiple}x.

Return a JSON object with these exact keys:
- "valuationSummary": One line for the auto-generated output, e.g. "ARR: $X. Revenue multiple: $Y. Raise: $Z for W%." Use the exact numbers from the data. (~120 chars).
- "valuationNotes": 2-3 short tips (e.g. how to defend the number, when to use which method). Use \\n between points. (~200 chars).

Output valid JSON only, no markdown.`
    },
  },
  'fundraising-tracker': {
    name: 'Fundraising Tracker',
    sectionIds: ['fundraisingSummary', 'fundraisingNotes'],
    buildPrompt (ctx) {
      let data = {}
      try {
        if (ctx.toolInput && typeof ctx.toolInput === 'string') {
          data = JSON.parse(ctx.toolInput)
        }
      } catch (_) {}
      const investors = Array.isArray(data.investors) ? data.investors : []
      const committed = data.committed ?? 0
      const pipeline = data.pipeline ?? 0
      const raiseGoal = (data.raiseGoal || '').trim()
      const list = investors.map((i) => `${i.name || 'N/A'}: ${i.type || 'N/A'}, ${i.stage || 'N/A'}, $${Number(i.amount) || 0}`).join('; ') || 'None'
      return `You are a startup fundraising advisor. Based on the following fundraising data, generate two short texts. Do NOT recalculate numbers; use them only for context.

Fundraising data: ${investors.length} investors. Committed: $${committed}. Pipeline: $${pipeline}. Raise goal: ${raiseGoal || 'Not set'}. List: ${list}.

Return a JSON object with these exact keys:
- "fundraisingSummary": One line for the auto-generated output, e.g. "X investors tracked. $Y committed. Goal: Z." Use the exact numbers from the data. (~100 chars).
- "fundraisingNotes": 2-3 short tips (e.g. conversion funnel, next steps, follow-up). Use \\n between points. (~200 chars).

Output valid JSON only, no markdown.`
    },
  },
  'pitch-deck-outline': {
    name: 'Pitch Deck Outline',
    sectionIds: ['slide1Cover', 'slide2Problem', 'slide3Solution', 'slide4Market', 'slide5Traction', 'slide6Product', 'slide7BusinessModel', 'slide8Team', 'slide9Ask', 'slide10Vision'],
    buildPrompt (ctx) {
      const name = (ctx.name || ctx.startupName || '').trim()
      const oneLiner = (ctx.oneLiner || ctx.one_liner || '').trim()
      const sector = (ctx.sector || '').trim()
      const userInput = (ctx.toolInput || '').trim()
      const context = [name && `Company: ${name}`, oneLiner && `Tagline: ${oneLiner}`, sector && `Sector: ${sector}`].filter(Boolean).join('. ')
      const mainPrompt = userInput
        ? `The founder described their startup/pitch as follows:\n\n"${userInput}"\n\nUse this to generate all 10 slides of their investor pitch deck. ${context ? `Company context: ${context}.` : ''}`
        : `Generate a 10-slide investor pitch deck. ${context || 'Use a general B2B SaaS startup.'}`
      return `You are a pitch deck expert. ${mainPrompt}

Return a JSON object with exactly these keys. Keep each value under the character limit (Cover ~300 chars, others ~400 chars). Use plain text, no markdown.
- "slide1Cover": Company name, tagline, founder name & title. One line or short block.
- "slide2Problem": The pain point — make it visceral. 2-3 sentences.
- "slide3Solution": The solution in one compelling slide. What + How + Why different.
- "slide4Market": TAM, SAM, SOM with clear logic. One short paragraph.
- "slide5Traction": Best metrics: revenue, users, growth rate, engagement. Bullet-style ok.
- "slide6Product": Key product screenshots or features — show, don't tell. 2-3 sentences.
- "slide7BusinessModel": How you make money. Unit economics if relevant.
- "slide8Team": Why THIS team is uniquely qualified to win. 2-3 sentences.
- "slide9Ask": How much raising, use of funds, milestones. Be specific.
- "slide10Vision": The big picture — where in 5 years. One compelling paragraph.

Output valid JSON only, no markdown.`
    },
  },
  'investor-update': {
    name: 'Investor Update',
    sectionIds: ['updateMonth', 'highlights', 'lowlights', 'keyMetrics', 'priorities', 'askForHelp', 'cashPosition'],
    buildPrompt (ctx) {
      const name = (ctx.name || ctx.startupName || '').trim()
      const oneLiner = (ctx.oneLiner || ctx.one_liner || '').trim()
      const sector = (ctx.sector || '').trim()
      const userInput = (ctx.toolInput || '').trim()
      const context = [name && `Company: ${name}`, oneLiner && `Tagline: ${oneLiner}`, sector && `Sector: ${sector}`].filter(Boolean).join('. ')
      const mainPrompt = userInput
        ? `The founder described their month as follows:\n\n"${userInput}"\n\nUse this to generate a full investor update. ${context ? `Company context: ${context}.` : ''}`
        : `Generate a professional investor update. ${context || 'Use a typical early-stage startup.'}`
      return `You are an expert at writing monthly investor updates. ${mainPrompt}

Return a JSON object with exactly these keys. Keep each value within the character limit (updateMonth ~50, highlights ~500, lowlights ~400, keyMetrics ~500, priorities ~400, askForHelp ~400, cashPosition ~300). Use plain text, no markdown.
- "updateMonth": The month and year only, e.g. "February 2026".
- "highlights": Top 3-5 wins this month. Lead with the best. Bullet or numbered format.
- "lowlights": Top 2-3 challenges. Be honest; investors respect transparency.
- "keyMetrics": 5-8 key metrics with month-over-month comparison (e.g. MRR: $X (+Y%), Users: N).
- "priorities": Top 3 priorities for next month.
- "askForHelp": What the founder needs from investors: intros, advice, resources. Be specific.
- "cashPosition": Current cash, burn, runway in one short line (e.g. "Cash: $X | Burn: $Y | Runway: Z months").

Output valid JSON only, no markdown.`
    },
  },
  'investor-pipeline': {
    name: 'Investor Pipeline',
    sectionIds: ['pipelineData'],
    buildPrompt (ctx) {
      const name = (ctx.name || ctx.startupName || '').trim()
      const oneLiner = (ctx.oneLiner || ctx.one_liner || '').trim()
      const sector = (ctx.sector || '').trim()
      const userInput = (ctx.toolInput || '').trim()
      const context = [name && `Company: ${name}`, oneLiner && `Tagline: ${oneLiner}`, sector && `Sector: ${sector}`].filter(Boolean).join('. ')
      const mainPrompt = userInput
        ? `The founder described their investor pipeline as follows:\n\n"${userInput}"\n\nGenerate a visual pipeline (Kanban) of investors. ${context ? `Company context: ${context}.` : ''}`
        : `Generate an investor pipeline (Kanban) for a typical early-stage startup. ${context || ''}`
      return `You are an expert at investor pipeline and fundraising. ${mainPrompt}

Return a JSON object with exactly one key: "pipelineData". The value of "pipelineData" must be an object with one key "investors" — an array of 5-10 investor objects. Each investor: "id" (unique string, e.g. "inv1"), "name" (investor or fund name), "amount" (number, dollars), "type" (e.g. "VC", "Angel", "Government Fund", "Accelerator"), "stage" (exactly one of: "researching", "contacted", "meeting", "due_diligence", "term_sheet", "closed"). Distribute investors across the 6 stages. Use realistic names and amounts (e.g. Wa'ed Ventures 300000, BECO Capital 200000).

Example: {"pipelineData":{"investors":[{"id":"inv1","name":"Wa'ed Ventures","amount":300000,"type":"Government Fund","stage":"researching"},{"id":"inv2","name":"BECO Capital","amount":200000,"type":"VC","stage":"contacted"}]}}

Output valid JSON only, no markdown.`
    },
  },
}

function buildMessages (toolId, context) {
  const tool = FOUNDATION_TOOLS[toolId]
  if (!tool) return null
  const userPrompt = tool.buildPrompt(context || {})
  const systemContent = toolId === 'business-model-canvas'
    ? 'You are a startup advisor. Output ONLY valid JSON. You MUST include the key "recommended_model" with one sentence (business model type + why). You MUST include "channels" with 4-6 specific platform names (e.g. WhatsApp, Instagram, LinkedIn), one per line, each line: platform name, colon, purpose. No markdown, no code fence.'
    : 'You are a professional startup advisor. You only output valid JSON with the exact keys requested. No markdown, no code fence, no explanation.'
  return [
    { role: 'system', content: systemContent },
    { role: 'user', content: userPrompt },
  ]
}

/** Call any OpenAI-compatible chat API (DeepInfra, OpenAI, Open Router, etc.) */
async function callOpenAICompatible (url, apiKey, model, messages, maxTokens = 2048) {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model || MODEL,
      messages,
      max_tokens: maxTokens,
      temperature: 0.4,
    }),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(`AI API error: ${res.status} ${err}`)
  }
  const data = await res.json()
  const text = data.choices?.[0]?.message?.content?.trim()
  if (!text) throw new Error('Empty response from AI')
  return text
}

async function callDeepInfra (messages, maxTokens = 2048) {
  return callOpenAICompatible(DEEPINFRA_URL, DEEPINFRA_API_KEY, MODEL, messages, maxTokens)
}

function parseJsonFromResponse (text) {
  const stripped = text.replace(/^```\w*\n?|\n?```$/g, '').trim()
  const start = stripped.indexOf('{')
  const end = stripped.lastIndexOf('}') + 1
  if (start === -1 || end <= start) throw new Error('No JSON object in response')
  return JSON.parse(stripped.slice(start, end))
}

app.post('/api/ai/generate-foundation', async (req, res) => {
  const { toolId, startupContext, toolInput, byokProvider, byokApiKey } = req.body || {}
  if (!toolId || !FOUNDATION_TOOLS[toolId]) {
    return res.status(400).json({ error: 'Invalid toolId. Use one of: ' + Object.keys(FOUNDATION_TOOLS).join(', ') })
  }

  let apiKey = DEEPINFRA_API_KEY
  let url = DEEPINFRA_URL
  let model = MODEL
  if (byokProvider && typeof byokApiKey === 'string' && byokApiKey.trim() && BYOK_ENDPOINTS[byokProvider]) {
    const ep = BYOK_ENDPOINTS[byokProvider]
    url = ep.url
    model = ep.model
    apiKey = byokApiKey.trim()
  }
  if (!apiKey) {
    return res.status(503).json({ error: 'AI not configured. Add a key in Settings (BYOK) or set DEEPINFRA_API_KEY in .env' })
  }

  const context = { ...(startupContext || {}), toolInput: typeof toolInput === 'string' ? toolInput.trim() || undefined : undefined }
  try {
    const messages = buildMessages(toolId, context)
    const longResponseTools = ['business-model-canvas', 'lean-canvas', 'milestones-roadmap', 'product-description', 'pitch-deck', 'market-research', 'launch-plan', 'mvp-scope', 'mvp-definition', 'development-roadmap', 'market-sizing', 'marketing-strategy', 'sales-strategy', 'milestone-roadmap', 'funding-strategy', 'risk-assessment', 'legal-checklist', 'fraud-safety-readiness', 'scam-detector', 'assumptions-tracker', 'ip-strategy', 'financial-projections', 'women-community-tips', 'women-qa', 'women-experience-tips', 'mentor-matching-request', 'funding-opportunities-guide', 'launch-checklist', 'marketing-materials', 'pr-plan', 'brand-identity', 'landing-brief', 'customer-acquisition', 'pricing-strategy', 'content-strategy', 'distribution-channels', 'channel-strategy', 'partnerships', 'launch-event', 'growth-experiments', 'kpi-dashboard', 'ab-testing-planner', 'retention-strategy', 'growth-loops', 'north-star-metrics', 'referral-engine', 'customer-feedback', 'growth-scorecard', 'scaling-playbook', 'runway-calculator', 'budget-tracker', 'cash-flow', 'cap-table', 'valuation-calculator', 'fundraising-tracker', 'pitch-deck-outline', 'investor-update', 'investor-pipeline']
    const maxTokens = longResponseTools.includes(toolId) ? 3072 : 2048
    const raw = await callOpenAICompatible(url, apiKey, model, messages, maxTokens)
    const json = parseJsonFromResponse(raw)
    const tool = FOUNDATION_TOOLS[toolId]
    let sections = tool.sectionIds.map((id) => {
      let content = json[id] != null ? String(json[id]).trim() : ''
      if (id === 'recommended_model' && !content && toolId === 'business-model-canvas') {
        content = (json.business_model || json.model_type || json.model || '').trim()
      }
      if (id === 'experiments' && toolId === 'growth-experiments' && Array.isArray(json.experiments)) {
        content = JSON.stringify(json.experiments)
      }
      if (id === 'funnelData' && toolId === 'kpi-dashboard' && json.funnelData && typeof json.funnelData === 'object') {
        content = JSON.stringify(json.funnelData)
      }
      if (id === 'tests' && toolId === 'ab-testing-planner' && Array.isArray(json.tests)) {
        content = JSON.stringify(json.tests)
      }
      if (id === 'pipelineData' && toolId === 'investor-pipeline' && json.pipelineData && typeof json.pipelineData === 'object' && Array.isArray(json.pipelineData.investors)) {
        content = JSON.stringify(json.pipelineData)
      }
      return { id, content }
    })

    if (toolId === 'business-model-canvas') {
      const name = (context.name || 'Your startup').trim()
      const oneLiner = (context.oneLiner || 'your product and market').trim()
      const sector = (context.sector || 'your sector').trim()
      const recommendedSection = sections.find((s) => s.id === 'recommended_model')
      if (recommendedSection && !recommendedSection.content) {
        recommendedSection.content = `Recommended: B2B SaaS / subscription model for ${sector} — aligned with ${oneLiner}.`
      }
      const channelPlatforms = ['WhatsApp', 'Telegram', 'Facebook', 'Instagram', 'LinkedIn', 'YouTube', 'TikTok', 'Email', 'Website']
      const channelsSection = sections.find((s) => s.id === 'channels')
      if (channelsSection) {
        const hasSpecific = channelPlatforms.filter((p) => channelsSection.content.toLowerCase().includes(p.toLowerCase())).length >= 2
        if (!hasSpecific) {
          channelsSection.content = '• WhatsApp: customer support and notifications\n• Instagram: marketing and brand reach\n• LinkedIn: B2B leads and partnerships\n• Website: signups and product info\n• Email: newsletters and onboarding'
        }
      }
    }

    return res.json({ sections })
  } catch (e) {
    console.error('AI generate error:', e.message)
    return res.status(500).json({ error: e.message || 'AI generation failed' })
  }
})

// Contract Checker: analyze contract text (extracted from PDF/DOCX on frontend)
app.post('/api/ai/analyze-contract', async (req, res) => {
  const { contractText, byokProvider, byokApiKey } = req.body || {}
  const text = typeof contractText === 'string' ? contractText.trim() : ''
  if (!text || text.length < 50) {
    return res.status(400).json({ error: 'Provide contractText (at least 50 characters). Upload a PDF or DOCX file on the page to extract text.' })
  }

  let apiKey = DEEPINFRA_API_KEY
  let url = DEEPINFRA_URL
  let model = MODEL
  if (byokProvider && typeof byokApiKey === 'string' && byokApiKey.trim() && BYOK_ENDPOINTS[byokProvider]) {
    const ep = BYOK_ENDPOINTS[byokProvider]
    url = ep.url
    model = ep.model
    apiKey = byokApiKey.trim()
  }
  if (!apiKey) {
    return res.status(503).json({ error: 'AI not configured. Add a key in Settings (BYOK) or set DEEPINFRA_API_KEY in .env' })
  }

  const truncated = text.length > 12000 ? text.slice(0, 12000) + '\n...[truncated]' : text
  const messages = [
    {
      role: 'user',
      content: `You are an expert contract reviewer. Analyze this contract text and return a JSON object with exactly these keys. Use plain text, \\n for line breaks. No markdown.

Contract text:
---
${truncated}
---

Return JSON only:
- "dangerousTerms": List any dangerous or unfair terms (e.g. unlimited liability, non-compete too broad, IP assignment of everything, termination without notice, one-sided indemnity). If none found, say "No obviously dangerous terms identified." (~500 chars max)
- "isFair": One of: "Generally fair", "Some concerns", "Unfair — negotiate or get a lawyer". Plus 1–2 sentences. (~250 chars max)
- "summary": Short overall summary of what the contract is about and key obligations. (~400 chars max)
- "recommendations": What the user should do next (e.g. ask to change clause X, get a lawyer for section Y). (~400 chars max)

Output valid JSON only, no markdown.`
    },
  ]

  try {
    const raw = await callOpenAICompatible(url, apiKey, model, messages, 2048)
    const json = parseJsonFromResponse(raw)
    const sections = [
      { id: 'dangerousTerms', content: (json.dangerousTerms != null ? String(json.dangerousTerms) : '').trim() },
      { id: 'isFair', content: (json.isFair != null ? String(json.isFair) : '').trim() },
      { id: 'summary', content: (json.summary != null ? String(json.summary) : '').trim() },
      { id: 'recommendations', content: (json.recommendations != null ? String(json.recommendations) : '').trim() },
    ]
    return res.json({ sections })
  } catch (e) {
    console.error('Contract analyze error:', e.message)
    return res.status(500).json({ error: e.message || 'Contract analysis failed' })
  }
})

// Production: serve frontend build and SPA fallback (so one deployment = 100% working)
const distPath = path.join(projectRoot, 'dist')
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath))
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next()
    res.sendFile(path.join(distPath, 'index.html'))
  })
}

const PORT = process.env.PORT || 3001
app.listen(Number(PORT), '0.0.0.0', () => {
  const toolCount = Object.keys(FOUNDATION_TOOLS).length
  console.log(`Aurora Agentic Co-Founder AI server running at http://localhost:${PORT}`)
  console.log(`AI: BYOK (keys from app Settings). Optional .env: DEEPINFRA_API_KEY (fallback), PORT`)
  console.log(`Tools loaded: ${toolCount} (Foundation + Plan + BMC)`)
  if (fs.existsSync(distPath)) console.log('Serving frontend from /dist')
})
