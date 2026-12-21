import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { DoctorsCtaSection } from './DoctorsCtaSection'
import { FeaturesSection } from './FeaturesSection'
import { FinalCtaSection } from './FinalCtaSection'
import { HeroSection } from './HeroSection'
import { HowItWorksSection } from './HowItWorksSection'
import { LandingFooter } from './LandingFooter'
import { LandingHeader } from './LandingHeader'
import { TrustSection } from './TrustSection'
import { scrollToHash } from './scrollToHash'

export function LandingPage() {
  const { hash } = useLocation()

  useEffect(() => {
    if (hash) {
      scrollToHash(hash)
    }
  }, [hash])

  return (
    <div className="min-h-screen bg-slate-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-blue-700 focus:shadow-lg focus:ring-2 focus:ring-blue-500"
      >
        Skip to main content
      </a>

      <LandingHeader />

      <main id="main-content">
        <HeroSection />
        <TrustSection />
        <HowItWorksSection />
        <FeaturesSection />
        <DoctorsCtaSection />
        <FinalCtaSection />
      </main>

      <LandingFooter />
    </div>
  )
}
