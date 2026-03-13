import { useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { useStartupContext } from '../context/StartupContext'
import { generateFoundationTool } from '../services/ai'
import {
  MENTORS,
  getMentorsByRole,
  formatRate,
  type MentorProfile,
  type MentorRole,
} from '../data/mentorsDemo'
import layoutStyles from './CommandCenter.module.css'
import styles from './MentorMatching.module.css'

const STORAGE_PREFIX = 'aurora-mentor-matching-'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

type SavedPitch = { id: string; type: MentorRole; need: string; pitch: string }

const ROLE_LABELS: Record<MentorRole, string> = {
  mentor: 'Mentor',
  expert: 'Expert',
  investor: 'Investor',
}

function loadSaved(type: MentorRole): SavedPitch[] {
  try {
    const s = localStorage.getItem(STORAGE_PREFIX + type)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return []
}

function saveSaved(type: MentorRole, list: SavedPitch[]) {
  try {
    localStorage.setItem(STORAGE_PREFIX + type, JSON.stringify(list))
  } catch (_) {}
}

export function MentorMatching() {
  const startup = useStartupContext()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [filterRole, setFilterRole] = useState<MentorRole | 'all'>('all')
  const [freeOnly, setFreeOnly] = useState(false)
  const [showAiSection, setShowAiSection] = useState(false)
  const [inputs, setInputs] = useState<Record<MentorRole, string>>({
    mentor: '',
    expert: '',
    investor: '',
  })
  const [saved, setSaved] = useState<Record<MentorRole, SavedPitch[]>>(() => ({
    mentor: loadSaved('mentor'),
    expert: loadSaved('expert'),
    investor: loadSaved('investor'),
  }))
  const [loadingType, setLoadingType] = useState<MentorRole | null>(null)
  const [error, setError] = useState<string | null>(null)

  const filteredMentors = (() => {
    let list = filterRole === 'all' ? MENTORS : getMentorsByRole(filterRole)
    if (freeOnly) list = list.filter((m) => m.freeOffer != null || m.ratePerHour === null || m.ratePerHour === 0)
    return list
  })()

  useEffect(() => {
    (['mentor', 'expert', 'investor'] as MentorRole[]).forEach((t) =>
      saveSaved(t, saved[t])
    )
  }, [saved])

  const handleGenerate = useCallback(
    async (type: MentorRole) => {
      const need = inputs[type].trim() || undefined
      setError(null)
      setLoadingType(type)
      try {
        const sections = await generateFoundationTool(
          'mentor-matching-request',
          { ...startup.toPayload(), mentorType: type },
          need
        )
        const pitch = sections.find((s) => s.id === 'pitch')?.content || ''
        const item: SavedPitch = {
          id: Date.now().toString(),
          type,
          need: need || '(general)',
          pitch,
        }
        setSaved((prev) => ({ ...prev, [type]: [item, ...prev[type]] }))
        setInputs((prev) => ({ ...prev, [type]: '' }))
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to generate request')
      } finally {
        setLoadingType(null)
      }
    },
    [inputs, startup]
  )

  const removePitch = useCallback((type: MentorRole, id: string) => {
    setSaved((prev) => ({ ...prev, [type]: prev[type].filter((x) => x.id !== id) }))
  }, [])

  const sidebarNav = (
    <>
      <div className={layoutStyles.navGroup}>
        <div className={layoutStyles.navGroupTitle}>OVERVIEW</div>
        <Link to="/demo" className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
          <span className={layoutStyles.navItemIcon}>00</span>
          <span>Command Center</span>
          <span className={layoutStyles.navItemAr}>مركز القيادة</span>
        </Link>
      </div>
      <div className={layoutStyles.navGroup}>
        <div className={layoutStyles.navGroupTitle}>BUILD</div>
        {SIDEBAR_SECTIONS.slice(0, 4).map((s) => (
          <Link
            key={s.id}
            to={
              s.id === '01'
                ? '/demo/foundation'
                : s.id === '02'
                  ? '/demo/plan'
                  : s.id === '03'
                    ? '/demo/launch'
                    : '/demo/grow'
            }
            className={layoutStyles.navItem}
            onClick={() => setSidebarOpen(false)}
          >
            <span className={layoutStyles.navItemNum}>{s.id}</span>
            <span>{s.title}</span>
            <span className={layoutStyles.navItemAr}>{s.titleAr}</span>
          </Link>
        ))}
      </div>
      <div className={layoutStyles.navGroup}>
        <div className={layoutStyles.navGroupTitle}>MANAGE</div>
        <Link to="/demo/financials" className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
          <span className={layoutStyles.navItemNum}>05</span>
          <span>Financials</span>
          <span className={layoutStyles.navItemAr}>الأرقام</span>
        </Link>
      </div>
      <div className={layoutStyles.navGroup}>
        <div className={layoutStyles.navGroupTitle}>WOMEN FOUNDERS</div>
        <Link to="/demo/women-founders" className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>Hub</Link>
        <Link to="/demo/women-founders/community" className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>Community</Link>
        <Link to="/demo/women-founders/mentor-matching" className={layoutStyles.navItemActive} onClick={() => setSidebarOpen(false)}>Mentor Matching</Link>
        <Link to="/demo/women-founders/funding" className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>Funding</Link>
      </div>
    </>
  )

  return (
    <div className={layoutStyles.layout}>
      <button
        type="button"
        className={layoutStyles.menuToggle}
        onClick={() => setSidebarOpen((o) => !o)}
        aria-label={sidebarOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={sidebarOpen}
      >
        <span className={layoutStyles.menuToggleBar} />
        <span className={layoutStyles.menuToggleBar} />
        <span className={layoutStyles.menuToggleBar} />
      </button>
      <div className={layoutStyles.sidebarBackdrop} data-open={sidebarOpen} onClick={() => setSidebarOpen(false)} aria-hidden="true" />
      <aside className={layoutStyles.sidebar} data-open={sidebarOpen}>
        <SidebarProjectHeader layoutStyles={layoutStyles} />
        <SidebarSearch layoutStyles={layoutStyles} onSelect={() => setSidebarOpen(false)} />
        <nav className={layoutStyles.nav}>{sidebarNav}</nav>
        <SidebarUserBlock layoutStyles={layoutStyles} />
      </aside>
      <main className={layoutStyles.main}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link to="/demo" className={styles.breadcrumbLink}>Dashboard</Link>
          <span className={styles.breadcrumbSep}>/</span>
          <Link to="/demo/women-founders" className={styles.breadcrumbLink}>Women Founders</Link>
          <span className={styles.breadcrumbSep}>/</span>
          <span>Mentor Matching</span>
        </nav>
        <header className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Mentor Matching</h1>
          <p className={styles.pageTitleAr}>مجتمع منتورز حقيقي — أسعار الساعة وعروض مجانية</p>
          <p className={styles.pageDesc}>
            Browse mentors, experts, and investors. Hourly rates and free-session offers. Use AI below to generate a personalized intro pitch.
          </p>
        </header>

        {error && <AiErrorBar message={error} />}

        <div className={styles.filters}>
          <span className={styles.filterLabel}>Role:</span>
          {(['all', 'mentor', 'expert', 'investor'] as const).map((r) => (
            <button
              key={r}
              type="button"
              className={filterRole === r ? styles.filterBtnActive : styles.filterBtn}
              onClick={() => setFilterRole(r)}
            >
              {r === 'all' ? 'All' : ROLE_LABELS[r]}
            </button>
          ))}
          <label className={styles.freeOnly}>
            <input type="checkbox" checked={freeOnly} onChange={(e) => setFreeOnly(e.target.checked)} />
            <span>Free sessions only</span>
          </label>
        </div>

        <div className={styles.mentorGrid}>
          {filteredMentors.map((mentor) => (
            <MentorCard key={mentor.id} mentor={mentor} />
          ))}
        </div>

        <section className={styles.aiSection}>
          <button
            type="button"
            className={styles.aiSectionToggle}
            onClick={() => setShowAiSection((v) => !v)}
            aria-expanded={showAiSection}
          >
            {showAiSection ? '−' : '+'} Get a personalized intro pitch (AI)
          </button>
          {showAiSection && (
            <div className={styles.aiSectionContent}>
              <p className={styles.aiHint}>
                Describe what you need — AI generates a short matching request or intro you can send when reaching out to a mentor, expert, or investor.
              </p>
              {(['mentor', 'expert', 'investor'] as MentorRole[]).map((type) => (
                <div key={type} className={styles.aiBlock}>
                  <h3 className={styles.aiBlockTitle}>{ROLE_LABELS[type]}</h3>
                  <textarea
                    className={styles.textarea}
                    value={inputs[type]}
                    onChange={(e) =>
                      setInputs((prev) => ({ ...prev, [type]: e.target.value }))
                    }
                    placeholder={`What do you need from a ${type}?`}
                    rows={2}
                  />
                  <button
                    type="button"
                    className={styles.btn}
                    onClick={() => handleGenerate(type)}
                    disabled={loadingType === type}
                  >
                    {loadingType === type ? 'Generating…' : `Generate ${type} request`}
                  </button>
                  <div className={styles.savedList}>
                    {saved[type].map((item) => (
                      <div key={item.id} className={styles.savedCard}>
                        <p className={styles.savedNeed}>{item.need}</p>
                        <p className={styles.savedPitch}>{item.pitch}</p>
                        <button
                          type="button"
                          className={styles.savedRemove}
                          onClick={() => removePitch(type, item.id)}
                          title="Remove"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

function MentorCard({ mentor }: { mentor: MentorProfile }) {
  return (
    <article className={styles.mentorCard}>
      <div className={styles.mentorCardHeader}>
        <div className={styles.mentorAvatar} aria-hidden>
          {mentor.name
            .split(' ')
            .map((w) => w[0])
            .join('')
            .slice(0, 2)}
        </div>
        <div className={styles.mentorNameBlock}>
          <h3 className={styles.mentorName}>{mentor.name}</h3>
          <p className={styles.mentorTitle}>{mentor.title}</p>
          <span className={styles.roleBadge} data-role={mentor.role}>
            {ROLE_LABELS[mentor.role]}
          </span>
        </div>
      </div>
      <p className={styles.mentorBio}>{mentor.bio}</p>
      <div className={styles.mentorExpertise}>
        {mentor.expertise.map((e) => (
          <span key={e} className={styles.expertiseTag}>
            {e}
          </span>
        ))}
      </div>
      <div className={styles.mentorMeta}>
        <span className={styles.rate}>{formatRate(mentor)}</span>
        <span className={styles.region}>{mentor.region}</span>
        <span className={styles.lang}>{mentor.language.join(', ')}</span>
      </div>
      {mentor.freeOffer && (
        <div className={styles.freeOffer}>{mentor.freeOffer}</div>
      )}
      <button type="button" className={styles.requestBtn} disabled>
        Request session (demo)
      </button>
    </article>
  )
}
