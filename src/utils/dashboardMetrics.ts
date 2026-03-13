/**
 * Reads real metrics from tool localStorage for the Command Center dashboard.
 * All values are 100% driven by user inputs in Runway, Valuation, Unit Economics, etc.
 */

import { getToolCompletionStatus } from './toolCompletion'

const RUNWAY_KEY = 'aurora-runway-calculator'
const VALUATION_KEY = 'aurora-valuation-calculator'
const UNIT_ECONOMICS_KEY = 'aurora-unit-economics'

export interface RunwaySnapshot {
  runwayMonths: number | null
  cashBalance: number
  netBurn?: number
  hasData: boolean
}

export function getRunwayFromStorage(): RunwaySnapshot {
  try {
    const raw = localStorage.getItem(RUNWAY_KEY)
    if (!raw) return { runwayMonths: null, cashBalance: 0, netBurn: 0, hasData: false }
    const data = JSON.parse(raw) as {
      cashBalance?: number
      monthlyRevenue?: number
      expenses?: Array<{ amount?: number }>
    }
    const cashBalance = Number(data.cashBalance) || 0
    const monthlyRevenue = Number(data.monthlyRevenue) || 0
    const expenses = Array.isArray(data.expenses) ? data.expenses : []
    const totalExpenses = expenses.reduce((s, e) => s + (Number(e?.amount) || 0), 0)
    const netBurn = totalExpenses - monthlyRevenue
    const runwayMonths =
      netBurn > 0 && cashBalance > 0 ? cashBalance / netBurn : null
    return {
      runwayMonths,
      cashBalance,
      netBurn,
      hasData: cashBalance > 0 || totalExpenses > 0,
    }
  } catch {
    return { runwayMonths: null, cashBalance: 0, netBurn: 0, hasData: false }
  }
}

export interface RunwaySnapshotFull extends RunwaySnapshot {
  netBurn: number
}

export interface ValuationSnapshot {
  value: number
  methodLabel: string
  mrr: number
  hasData: boolean
}

export function getValuationFromStorage(): ValuationSnapshot {
  try {
    const raw = localStorage.getItem(VALUATION_KEY)
    if (!raw) return { value: 0, methodLabel: '', mrr: 0, hasData: false }
    const data = JSON.parse(raw) as {
      mrr?: number
      mrrGrowth?: number
      comparableMultiple?: number
      plannedRaise?: number
      equityOffered?: number
    }
    const mrr = Number(data.mrr) || 0
    const arr = mrr * 12
    const comparableMultiple = Number(data.comparableMultiple) || 0
    const plannedRaise = Number(data.plannedRaise) || 0
    const equityOffered = Number(data.equityOffered) || 0
    const mrrGrowth = Number(data.mrrGrowth) || 0

    const revenueMultipleVal = arr * comparableMultiple
    const raiseEquityVal =
      equityOffered > 0 ? (plannedRaise * (100 - equityOffered)) / equityOffered : 0
    const growthAdjustedVal = arr * 10 * (1 + mrrGrowth / 10)
    const count = raiseEquityVal > 0 ? 3 : 2
    const sum = revenueMultipleVal + (raiseEquityVal > 0 ? raiseEquityVal : 0) + growthAdjustedVal
    const averageVal = count > 0 ? sum / count : 0

    let methodLabel = '—'
    if (averageVal > 0) {
      if (revenueMultipleVal > 0 && comparableMultiple > 0) methodLabel = 'Revenue multiple'
      else if (raiseEquityVal > 0) methodLabel = 'Raise / equity'
      else methodLabel = 'Growth-adjusted'
    }

    return {
      value: averageVal,
      methodLabel,
      mrr,
      hasData: mrr > 0 || comparableMultiple > 0,
    }
  } catch {
    return { value: 0, methodLabel: '', mrr: 0, hasData: false }
  }
}

export interface UnitEconomicsSnapshot {
  ltv: number
  cac: number
  ltvcacRatio: number
  paybackMonths: number | null
  grossMarginPct: number
  hasData: boolean
}

export function getUnitEconomicsFromStorage(): UnitEconomicsSnapshot {
  try {
    const raw = localStorage.getItem(UNIT_ECONOMICS_KEY)
    if (!raw) return { ltv: 0, cac: 0, ltvcacRatio: 0, paybackMonths: null, grossMarginPct: 0, hasData: false }
    const data = JSON.parse(raw) as {
      arpu?: number
      cogsItems?: Array<{ amount?: number }>
      channels?: Array<{ cac?: number; pct?: number }>
      monthlyChurn?: number
    }
    const arpu = Number(data.arpu) || 0
    const cogsItems = Array.isArray(data.cogsItems) ? data.cogsItems : []
    const totalCOGS = cogsItems.reduce((s, c) => s + (Number(c?.amount) || 0), 0)
    const profitPerUser = Math.max(0, arpu - totalCOGS)
    const grossMarginPct = arpu > 0 ? (profitPerUser / arpu) * 100 : 0
    const monthlyChurn = Number(data.monthlyChurn) || 0
    const lifespanMonths = monthlyChurn > 0 ? 100 / monthlyChurn : 0
    const ltv = profitPerUser * lifespanMonths

    const channels = Array.isArray(data.channels) ? data.channels : []
    const totalPct = channels.reduce((s, c) => s + (Number(c?.pct) || 0), 0)
    const blendedCAC =
      totalPct > 0
        ? channels.reduce(
            (s, c) => s + (Number(c?.cac) || 0) * (Number(c?.pct) || 0),
            0
          ) / totalPct
        : 0

    const ltvcacRatio = blendedCAC > 0 ? ltv / blendedCAC : 0
    const paybackMonths =
      profitPerUser > 0 ? blendedCAC / profitPerUser : null

    return {
      ltv,
      cac: blendedCAC,
      ltvcacRatio,
      paybackMonths,
      grossMarginPct,
      hasData: arpu > 0 || channels.length > 0,
    }
  } catch {
    return { ltv: 0, cac: 0, ltvcacRatio: 0, paybackMonths: null, grossMarginPct: 0, hasData: false }
  }
}

/** Health snapshot for STARTUP HEALTH SNAPSHOT section (MRR, Gross Margin, TAM, CAC Payback, Net Burn) */
export interface HealthSnapshot {
  mrr: number
  grossMarginPct: number
  tam: number | null
  cacPaybackMonths: number | null
  netBurn: number
}

export function getHealthSnapshot(): HealthSnapshot {
  const runway = getRunwayFromStorage()
  const unitEcon = getUnitEconomicsFromStorage()
  const mrr = getMrrFromStorage()
  let tam: number | null = null
  try {
    const raw = localStorage.getItem('aurora-tool-data-market-research')
    if (raw) {
      const data = JSON.parse(raw) as Record<string, string>
      const tamStr = (data.tam || '').trim()
      const match = tamStr.match(/\$?\s*([\d.]+)\s*[BKM]?/i)
      if (match) {
        let v = parseFloat(match[1])
        if (/B/i.test(tamStr)) v *= 1e9
        else if (/M/i.test(tamStr)) v *= 1e6
        else if (/K/i.test(tamStr)) v *= 1e3
        if (!Number.isNaN(v)) tam = v
      }
    }
  } catch (_) {}
  return {
    mrr,
    grossMarginPct: unitEcon.grossMarginPct,
    tam,
    cacPaybackMonths: unitEcon.paybackMonths,
    netBurn: runway.netBurn ?? 0,
  }
}

/** MRR: prefer Runway monthly revenue, fallback to Valuation MRR */
export function getMrrFromStorage(): number {
  const runway = getRunwayFromStorage()
  if (runway.hasData) {
    try {
      const raw = localStorage.getItem(RUNWAY_KEY)
      if (raw) {
        const data = JSON.parse(raw) as { monthlyRevenue?: number }
        const v = Number(data.monthlyRevenue)
        if (!Number.isNaN(v)) return v
      }
    } catch (_) {}
  }
  return getValuationFromStorage().mrr
}

/** All tool IDs by section (same order as in each dashboard). Used for Tools Done and Journey. */
export const DASHBOARD_TOOL_IDS = {
  foundation: [
    'business-model-canvas',
    'vision-mission',
    'value-proposition',
    'target-audience',
    'problem-statement',
    'swot-analysis',
    'elevator-pitch',
    'team-structure',
    'company-culture',
    'team-roles',
    'okrs',
  ],
  plan: [
    'market-research',
    'competitor-analysis',
    'go-to-market-strategy',
    'revenue-model',
    'lean-canvas',
    'milestones-roadmap',
    'product-description',
    'pitch-deck',
    'mvp',
    'dev-roadmap',
    'market-sizing',
    'marketing',
    'sales',
    'milestone-roadmap',
    'funding-strategy',
    'risk-assessment',
    'fraud-safety-readiness',
    'scam-detector',
    'contract-checker',
    'legal-checklist',
    'unit-economics',
    'assumptions-tracker',
    'ip-strategy',
    'financial-projections',
  ],
  launch: [
    'launch-plan',
    'mvp-scope',
    'launch-checklist',
    'marketing-materials',
    'pr-plan',
    'brand-identity',
    'landing-brief',
    'customer-acquisition',
    'pricing-strategy',
    'content-strategy',
    'distribution-channels',
    'channel-strategy',
    'partnerships',
    'launch-event',
  ],
  grow: [
    'growth-experiments',
    'kpi-dashboard',
    'ab-testing-planner',
    'retention-strategy',
    'growth-loops',
    'north-star-metrics',
    'referral-engine',
    'customer-feedback',
    'growth-scorecard',
    'scaling-playbook',
  ],
  financials: [
    'runway-calculator',
    'budget-tracker',
    'cash-flow',
    'cap-table',
    'valuation-calculator',
    'fundraising-tracker',
    'pitch-deck-outline',
    'investor-update',
    'investor-pipeline',
    'financial-model',
    'unit-economics',
  ],
} as const

export interface SectionProgress {
  done: number
  total: number
  pct: number
}

export function getSectionProgress(
  section: keyof typeof DASHBOARD_TOOL_IDS
): SectionProgress {
  const ids = DASHBOARD_TOOL_IDS[section]
  const total = ids.length
  const done = ids.filter((id) => getToolCompletionStatus(id)).length
  const pct = total > 0 ? Math.round((done / total) * 100) : 0
  return { done, total, pct }
}

export function getToolsDoneTotal(): {
  done: number
  total: number
  bySection: Record<keyof typeof DASHBOARD_TOOL_IDS, SectionProgress>
} {
  const bySection = {
    foundation: getSectionProgress('foundation'),
    plan: getSectionProgress('plan'),
    launch: getSectionProgress('launch'),
    grow: getSectionProgress('grow'),
    financials: getSectionProgress('financials'),
  }
  const done = Object.values(bySection).reduce((s, p) => s + p.done, 0)
  const total = Object.values(bySection).reduce((s, p) => s + p.total, 0)
  return { done, total, bySection }
}

/** Format large numbers for dashboard (e.g. $2.4M, $168K) */
export function formatCurrency(n: number): string {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`
  if (n >= 1e3) return `$${Math.round(n / 1e3)}K`
  return `$${Math.round(n).toLocaleString()}`
}

export function formatCurrencyCompact(n: number): string {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`
  if (n >= 1e3) return `$${(n / 1e3).toFixed(0)}K`
  return `$${Math.round(n)}`
}
