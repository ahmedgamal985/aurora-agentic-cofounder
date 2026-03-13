import { Header } from '../components/Header'
import { Hero } from '../components/Hero'
import { SectionsOverview } from '../components/SectionsOverview'
import { HowItWorks } from '../components/HowItWorks'
import { DemoSection } from '../components/DemoSection'
import { Testimonials } from '../components/Testimonials'
import { Pricing } from '../components/Pricing'
import { FAQ } from '../components/FAQ'
import { CtaBlock } from '../components/CtaBlock'
import { Footer } from '../components/Footer'

export function Landing() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <SectionsOverview />
        <HowItWorks />
        <DemoSection />
        <Testimonials />
        <Pricing />
        <FAQ />
        <CtaBlock />
        <Footer />
      </main>
    </>
  )
}
