import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { LanguageProvider } from './context/LanguageContext'
import { StartupProvider } from './context/StartupContext'
import { Landing } from './pages/Landing'
import { StartOnboarding } from './pages/StartOnboarding'
import { CommandCenter } from './pages/CommandCenter'
import { BusinessModelCanvas } from './pages/BusinessModelCanvas'
import { Foundation } from './pages/Foundation'
import { Plan } from './pages/Plan'
import { Launch } from './pages/Launch'
import { Grow } from './pages/Grow'
import { GrowthExperiments } from './pages/GrowthExperiments'
import { KPIDashboard } from './pages/KPIDashboard'
import { ABTestingPlanner } from './pages/ABTestingPlanner'
import { RetentionStrategy } from './pages/RetentionStrategy'
import { GrowthLoops } from './pages/GrowthLoops'
import { NorthStarMetrics } from './pages/NorthStarMetrics'
import { ReferralEngine } from './pages/ReferralEngine'
import { CustomerFeedback } from './pages/CustomerFeedback'
import { GrowthScorecard } from './pages/GrowthScorecard'
import { ScalingPlaybook } from './pages/ScalingPlaybook'
import { Financials } from './pages/Financials'
import { FinancialToolPlaceholder } from './pages/FinancialToolPlaceholder'
import { RunwayCalculator } from './pages/RunwayCalculator'
import { BudgetTracker } from './pages/BudgetTracker'
import { CashFlow } from './pages/CashFlow'
import { CapTable } from './pages/CapTable'
import { ValuationCalculator } from './pages/ValuationCalculator'
import { FundraisingTracker } from './pages/FundraisingTracker'
import { PitchDeckOutline } from './pages/PitchDeckOutline'
import { InvestorUpdate } from './pages/InvestorUpdate'
import { InvestorPipeline } from './pages/InvestorPipeline'
import { FinancialModel } from './pages/FinancialModel'
import { UnitEconomics } from './pages/UnitEconomics'
import { LaunchPlan } from './pages/LaunchPlan'
import { MVPScope } from './pages/MVPScope'
import { LaunchChecklist } from './pages/LaunchChecklist'
import { MarketingMaterials } from './pages/MarketingMaterials'
import { PRPlan } from './pages/PRPlan'
import { BrandIdentity } from './pages/BrandIdentity'
import { LandingPageBrief } from './pages/LandingPageBrief'
import { LandingPagePreview } from './pages/LandingPagePreview'
import { CustomerAcquisition } from './pages/CustomerAcquisition'
import { PricingStrategy } from './pages/PricingStrategy'
import { ContentStrategy } from './pages/ContentStrategy'
import { DistributionChannels } from './pages/DistributionChannels'
import { ChannelStrategy } from './pages/ChannelStrategy'
import { Partnerships } from './pages/Partnerships'
import { LaunchEvent } from './pages/LaunchEvent'
import { LaunchToolPlaceholder } from './pages/LaunchToolPlaceholder'
import { GrowToolPlaceholder } from './pages/GrowToolPlaceholder'
import { MarketResearch } from './pages/MarketResearch'
import { CompetitorAnalysis } from './pages/CompetitorAnalysis'
import { GoToMarketStrategy } from './pages/GoToMarketStrategy'
import { RevenueModel } from './pages/RevenueModel'
import { LeanCanvas } from './pages/LeanCanvas'
import { FundingStrategy } from './pages/FundingStrategy'
import { AssumptionsTracker } from './pages/AssumptionsTracker'
import { FinancialProjections } from './pages/FinancialProjections'
import { IpStrategy } from './pages/IpStrategy'
import { LegalChecklist } from './pages/LegalChecklist'
import { RiskAssessment } from './pages/RiskAssessment'
import { FraudSafetyReadiness } from './pages/FraudSafetyReadiness'
import { ScamDetector } from './pages/ScamDetector'
import { ContractChecker } from './pages/ContractChecker'
import { WomenFoundersHub } from './pages/WomenFoundersHub'
import { WomenFoundersCommunity } from './pages/WomenFoundersCommunity'
import { MentorMatching } from './pages/MentorMatching'
import { FundingOpportunities } from './pages/FundingOpportunities'
import { MilestoneRoadmap } from './pages/MilestoneRoadmap'
import { MilestonesRoadmap } from './pages/MilestonesRoadmap'
import { ProductDescription } from './pages/ProductDescription'
import { PitchDeck } from './pages/PitchDeck'
import { MVPDefinition } from './pages/MVPDefinition'
import { DevelopmentRoadmap } from './pages/DevelopmentRoadmap'
import { MarketSizing } from './pages/MarketSizing'
import { MarketingStrategy } from './pages/MarketingStrategy'
import { SalesStrategy } from './pages/SalesStrategy'
import { PlanToolPlaceholder } from './pages/PlanToolPlaceholder'
import { VisionMission } from './pages/VisionMission'
import { ValueProposition } from './pages/ValueProposition'
import { TargetAudience } from './pages/TargetAudience'
import { ProblemStatement } from './pages/ProblemStatement'
import { SWOTAnalysis } from './pages/SWOTAnalysis'
import { ElevatorPitch } from './pages/ElevatorPitch'
import { TeamStructure } from './pages/TeamStructure'
import { CompanyCulture } from './pages/CompanyCulture'
import { TeamRoles } from './pages/TeamRoles'
import { OKRs } from './pages/OKRs'

function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
      <StartupProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/start" element={<StartOnboarding />} />
        <Route path="/demo" element={<CommandCenter />} />
        <Route path="/demo/foundation" element={<Foundation />} />
        <Route path="/demo/plan" element={<Plan />} />
        <Route path="/demo/launch" element={<Launch />} />
        <Route path="/demo/grow" element={<Grow />} />
        <Route path="/demo/grow/growth-experiments" element={<GrowthExperiments />} />
        <Route path="/demo/grow/kpi-dashboard" element={<KPIDashboard />} />
        <Route path="/demo/grow/ab-testing-planner" element={<ABTestingPlanner />} />
        <Route path="/demo/grow/retention-strategy" element={<RetentionStrategy />} />
        <Route path="/demo/grow/growth-loops" element={<GrowthLoops />} />
        <Route path="/demo/grow/north-star-metrics" element={<NorthStarMetrics />} />
        <Route path="/demo/grow/referral-engine" element={<ReferralEngine />} />
        <Route path="/demo/grow/customer-feedback" element={<CustomerFeedback />} />
        <Route path="/demo/grow/growth-scorecard" element={<GrowthScorecard />} />
        <Route path="/demo/grow/scaling-playbook" element={<ScalingPlaybook />} />
        <Route path="/demo/grow/tool/:toolId" element={<GrowToolPlaceholder />} />
        <Route path="/demo/financials" element={<Financials />} />
        <Route path="/demo/financials/runway-calculator" element={<RunwayCalculator />} />
        <Route path="/demo/financials/budget-tracker" element={<BudgetTracker />} />
        <Route path="/demo/financials/cash-flow" element={<CashFlow />} />
        <Route path="/demo/financials/cap-table" element={<CapTable />} />
        <Route path="/demo/financials/valuation-calculator" element={<ValuationCalculator />} />
        <Route path="/demo/financials/fundraising-tracker" element={<FundraisingTracker />} />
        <Route path="/demo/financials/pitch-deck-outline" element={<PitchDeckOutline />} />
        <Route path="/demo/financials/investor-update" element={<InvestorUpdate />} />
        <Route path="/demo/financials/investor-pipeline" element={<InvestorPipeline />} />
        <Route path="/demo/financials/financial-model" element={<FinancialModel />} />
        <Route path="/demo/financials/unit-economics" element={<UnitEconomics />} />
        <Route path="/demo/financials/tool/:toolId" element={<FinancialToolPlaceholder />} />
        <Route path="/demo/launch/launch-plan" element={<LaunchPlan />} />
        <Route path="/demo/launch/mvp-scope" element={<MVPScope />} />
        <Route path="/demo/launch/launch-checklist" element={<LaunchChecklist />} />
        <Route path="/demo/launch/marketing-materials" element={<MarketingMaterials />} />
        <Route path="/demo/launch/pr-plan" element={<PRPlan />} />
        <Route path="/demo/launch/brand-identity" element={<BrandIdentity />} />
        <Route path="/demo/launch/landing-brief/preview" element={<LandingPagePreview />} />
        <Route path="/demo/launch/landing-brief" element={<LandingPageBrief />} />
        <Route path="/demo/launch/customer-acquisition" element={<CustomerAcquisition />} />
        <Route path="/demo/launch/pricing-strategy" element={<PricingStrategy />} />
        <Route path="/demo/launch/content-strategy" element={<ContentStrategy />} />
        <Route path="/demo/launch/distribution-channels" element={<DistributionChannels />} />
        <Route path="/demo/launch/channel-strategy" element={<ChannelStrategy />} />
        <Route path="/demo/launch/partnerships" element={<Partnerships />} />
        <Route path="/demo/launch/launch-event" element={<LaunchEvent />} />
        <Route path="/demo/launch/tool/:toolId" element={<LaunchToolPlaceholder />} />
        <Route path="/demo/plan/market-research" element={<MarketResearch />} />
        <Route path="/demo/plan/competitor-analysis" element={<CompetitorAnalysis />} />
        <Route path="/demo/plan/go-to-market-strategy" element={<GoToMarketStrategy />} />
        <Route path="/demo/plan/revenue-model" element={<RevenueModel />} />
        <Route path="/demo/plan/lean-canvas" element={<LeanCanvas />} />
        <Route path="/demo/plan/milestones-roadmap" element={<MilestonesRoadmap />} />
        <Route path="/demo/plan/product-description" element={<ProductDescription />} />
        <Route path="/demo/plan/pitch-deck" element={<PitchDeck />} />
        <Route path="/demo/plan/mvp-definition" element={<MVPDefinition />} />
        <Route path="/demo/plan/development-roadmap" element={<DevelopmentRoadmap />} />
        <Route path="/demo/plan/market-sizing" element={<MarketSizing />} />
        <Route path="/demo/plan/marketing-strategy" element={<MarketingStrategy />} />
        <Route path="/demo/plan/sales-strategy" element={<SalesStrategy />} />
        <Route path="/demo/plan/milestone-roadmap" element={<MilestoneRoadmap />} />
        <Route path="/demo/plan/funding-strategy" element={<FundingStrategy />} />
        <Route path="/demo/plan/risk-assessment" element={<RiskAssessment />} />
        <Route path="/demo/plan/fraud-safety-readiness" element={<FraudSafetyReadiness />} />
        <Route path="/demo/plan/scam-detector" element={<ScamDetector />} />
        <Route path="/demo/plan/contract-checker" element={<ContractChecker />} />
        <Route path="/demo/plan/legal-checklist" element={<LegalChecklist />} />
        <Route path="/demo/women-founders" element={<WomenFoundersHub />} />
        <Route path="/demo/women-founders/community" element={<WomenFoundersCommunity />} />
        <Route path="/demo/women-founders/mentor-matching" element={<MentorMatching />} />
        <Route path="/demo/women-founders/funding" element={<FundingOpportunities />} />
        <Route path="/demo/plan/unit-economics" element={<UnitEconomics />} />
        <Route path="/demo/plan/assumptions-tracker" element={<AssumptionsTracker />} />
        <Route path="/demo/plan/ip-strategy" element={<IpStrategy />} />
        <Route path="/demo/plan/financial-projections" element={<FinancialProjections />} />
        <Route path="/demo/plan/tool/:toolId" element={<PlanToolPlaceholder />} />
        <Route path="/demo/foundation/vision-mission" element={<VisionMission />} />
        <Route path="/demo/foundation/value-proposition" element={<ValueProposition />} />
        <Route path="/demo/foundation/target-audience" element={<TargetAudience />} />
        <Route path="/demo/foundation/problem-statement" element={<ProblemStatement />} />
        <Route path="/demo/foundation/swot-analysis" element={<SWOTAnalysis />} />
        <Route path="/demo/foundation/elevator-pitch" element={<ElevatorPitch />} />
        <Route path="/demo/foundation/team-structure" element={<TeamStructure />} />
        <Route path="/demo/foundation/company-culture" element={<CompanyCulture />} />
        <Route path="/demo/foundation/team-roles" element={<TeamRoles />} />
        <Route path="/demo/foundation/okrs" element={<OKRs />} />
        <Route path="/demo/business-model-canvas" element={<BusinessModelCanvas />} />
      </Routes>
      </StartupProvider>
      </LanguageProvider>
    </BrowserRouter>
  )
}

export default App
