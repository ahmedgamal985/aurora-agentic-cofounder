import { useState, useCallback, useEffect } from 'react'
import { project } from '../data/project'
import styles from './StartOnboarding.module.css'

const ONBOARDING_STORAGE_KEY = 'aurora-onboarding'
const STARTUP_CONTEXT_KEY = 'aurora-agentic-cofounder-startup-context'
const CURRENCY_STORAGE_KEY = 'aurora-project-currency'

const INDUSTRIES = [
  'Tech',
  'E-commerce',
  'Fintech',
  'EdTech',
  'HealthTech',
  'SaaS',
  'Marketplace',
  'Other',
]

const STAGES = [
  { id: 'idea', title: 'Idea Stage', titleAr: 'مرحلة الفكرة', desc: "I have an idea but haven't started building", icon: '💡' },
  { id: 'building', title: 'Building', titleAr: 'مرحلة البناء', desc: "I'm building my product/MVP", icon: '🔨' },
  { id: 'launched', title: 'Launched', titleAr: 'تم الإطلاق', desc: 'My product is live with early users', icon: '🚀' },
  { id: 'growing', title: 'Growing', titleAr: 'مرحلة النمو', desc: 'I have traction and growing', icon: '📈' },
  { id: 'scaling', title: 'Scaling', titleAr: 'مرحلة التوسع', desc: "I'm scaling operations and team", icon: '⚡' },
]

const CURRENCIES_STEP3 = [
  { code: 'USD', name: 'US Dollar' },
  { code: 'SAR', name: 'Saudi Riyal' },
  { code: 'EGP', name: 'Egyptian Pound' },
  { code: 'AED', name: 'UAE Dirham' },
]

const CHALLENGES = [
  'Finding product-market fit',
  'Building the right team',
  'Raising funding',
  'Customer acquisition',
  'Financial planning',
  'Product development',
  'Going to market',
]

interface OnboardingData {
  startupName: string
  tagline: string
  industry: string
  country: string
  stage: string
  currency: string
  challenges: string[]
}

function loadOnboarding(): Partial<OnboardingData> {
  try {
    const s = localStorage.getItem(ONBOARDING_STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

function saveOnboarding(data: Partial<OnboardingData>) {
  try {
    localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(data))
  } catch (_) {}
}

export function StartOnboarding() {
  const [step, setStep] = useState(1)
  const [startupName, setStartupName] = useState('')
  const [tagline, setTagline] = useState('')
  const [industry, setIndustry] = useState('')
  const [country, setCountry] = useState('')
  const [stage, setStage] = useState('')
  const [currency, setCurrency] = useState('USD')
  const [challenges, setChallenges] = useState<string[]>([])

  const saved = loadOnboarding()
  useEffect(() => {
    if (saved.startupName) setStartupName(saved.startupName)
    if (saved.tagline) setTagline(saved.tagline ?? '')
    if (saved.industry) setIndustry(saved.industry)
    if (saved.country) setCountry(saved.country)
    if (saved.stage) setStage(saved.stage)
    if (saved.currency) setCurrency(saved.currency)
    if (saved.challenges?.length) setChallenges(saved.challenges)
  }, [])

  const persistStep1 = useCallback(() => {
    saveOnboarding({ startupName, tagline, industry, country })
  }, [startupName, tagline, industry, country])

  const persistStep2 = useCallback(() => {
    saveOnboarding({ ...loadOnboarding(), stage })
  }, [stage])

  const persistStep3 = useCallback(() => {
    saveOnboarding({ ...loadOnboarding(), currency, challenges })
  }, [currency, challenges])

  const countries = [...project.trustedByRegions, { code: 'Other', name: 'Other' }]

  const handleStep1Next = () => {
    persistStep1()
    setStep(2)
  }

  const handleStep2Back = () => setStep(1)
  const handleStep2Next = () => {
    persistStep2()
    setStep(3)
  }

  const handleStep3Back = () => setStep(2)
  const handleLaunch = () => {
    persistStep3()
    try {
      const existing = localStorage.getItem(STARTUP_CONTEXT_KEY)
      const prev = existing ? JSON.parse(existing) : {}
      localStorage.setItem(
        STARTUP_CONTEXT_KEY,
        JSON.stringify({
          ...prev,
          name: startupName.trim() || prev.name || '',
          oneLiner: tagline.trim() || prev.oneLiner || '',
          sector: industry || prev.sector || '',
        })
      )
      localStorage.setItem(CURRENCY_STORAGE_KEY, currency)
    } catch (_) {}
    window.location.href = '/demo'
  }

  const toggleChallenge = (c: string) => {
    setChallenges((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]))
  }

  const stageLabel = STAGES.find((s) => s.id === stage)?.title || stage || '—'

  return (
    <div className={styles.wrap}>
      <div className={styles.progress}>
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className={`${styles.progressDot} ${step > i ? styles.done : step === i ? styles.active : ''}`}
            aria-hidden
          >
            {step > i ? '✓' : i}
          </div>
        ))}
      </div>

      {step === 1 && (
        <>
          <h1 className={styles.title}>About Your Startup</h1>
          <p className={styles.titleAr}>عن شركتك الناشئة</p>
          <div className={styles.card}>
            <label className={styles.label}>Startup Name *</label>
            <input
              type="text"
              className={styles.input}
              value={startupName}
              onChange={(e) => setStartupName(e.target.value)}
              placeholder="e.g. inDrive, Noon, Careem"
            />
            <label className={styles.label}>Tagline (optional)</label>
            <input
              type="text"
              className={styles.input}
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="One sentence that describes what you do"
            />
            <label className={styles.label}>Industry</label>
            <div className={styles.chipGrid}>
              {INDUSTRIES.map((ind) => (
                <button
                  key={ind}
                  type="button"
                  className={industry === ind ? styles.chipActive : styles.chip}
                  onClick={() => setIndustry(ind)}
                >
                  {ind}
                </button>
              ))}
            </div>
            <label className={styles.label}>Country</label>
            <div className={styles.chipGrid}>
              {countries.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  className={country === c.code ? styles.chipActive : styles.chip}
                  onClick={() => setCountry(c.code)}
                >
                  {c.code === 'Other' ? (
                    <>
                      <span className={styles.globe} aria-hidden>🌐</span> Other
                    </>
                  ) : (
                    `${c.code} ${c.name}`
                  )}
                </button>
              ))}
            </div>
            <div className={styles.actions}>
              <button
                type="button"
                className={styles.continueBtn}
                onClick={handleStep1Next}
                disabled={!startupName.trim()}
              >
                Continue →
              </button>
            </div>
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <h1 className={styles.title}>Your Stage</h1>
          <p className={styles.titleAr}>مرحلتك الحالية</p>
          <div className={styles.card}>
            <p className={styles.instruction}>Select the stage that best describes where you are today.</p>
            <div className={styles.stageList}>
              {STAGES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`${styles.stageCard} ${stage === s.id ? styles.stageCardActive : ''}`}
                  onClick={() => setStage(s.id)}
                >
                  <span className={styles.stageIcon} aria-hidden>{s.icon}</span>
                  <div className={styles.stageText}>
                    <span className={styles.stageTitle}>{s.title}</span>
                    <span className={styles.stageTitleAr}>{s.titleAr}</span>
                    <span className={styles.stageDesc}>{s.desc}</span>
                  </div>
                  {stage === s.id && <span className={styles.check} aria-hidden>✓</span>}
                </button>
              ))}
            </div>
            <div className={styles.actions}>
              <button type="button" className={styles.backBtn} onClick={handleStep2Back}>
                ← Back
              </button>
              <button
                type="button"
                className={styles.continueBtn}
                onClick={handleStep2Next}
                disabled={!stage}
              >
                Continue →
              </button>
            </div>
          </div>
        </>
      )}

      {step === 3 && (
        <>
          <h1 className={styles.title}>Almost Ready</h1>
          <p className={styles.titleAr}>جاهز تقريباً</p>
          <div className={styles.card}>
            <label className={styles.label}>Preferred Currency</label>
            <div className={styles.currencyRow}>
              {CURRENCIES_STEP3.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  className={currency === c.code ? styles.currencyBtnActive : styles.currencyBtn}
                  onClick={() => setCurrency(c.code)}
                >
                  {c.code}
                </button>
              ))}
            </div>
            <label className={styles.label}>
              What&apos;s your biggest challenge? (optional, pick any)
            </label>
            <p className={styles.labelAr}>ما هو أكبر تحد تواجهه؟</p>
            <div className={styles.challengeRow}>
              {CHALLENGES.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={challenges.includes(c) ? styles.challengeActive : styles.challengeBtn}
                  onClick={() => toggleChallenge(c)}
                >
                  {challenges.includes(c) ? '✓ ' : ''}{c}
                </button>
              ))}
            </div>
            <div className={styles.summary}>
              <h3 className={styles.summaryTitle}>Your startup summary</h3>
              <dl className={styles.summaryList}>
                <dt>Name</dt>
                <dd>{startupName || '—'}</dd>
                <dt>Industry</dt>
                <dd>{industry || '—'}</dd>
                <dt>Stage</dt>
                <dd>{stageLabel}</dd>
                <dt>Currency</dt>
                <dd>{currency}</dd>
              </dl>
            </div>
            <div className={styles.actions}>
              <button type="button" className={styles.backBtn} onClick={handleStep3Back}>
                ← Back
              </button>
              <button type="button" className={styles.launchBtn} onClick={handleLaunch}>
                Launch Your OS →
              </button>
            </div>
          </div>
        </>
      )}

      <p className={styles.stepCounter}>Step {step} of 3</p>
    </div>
  )
}
