import { Link } from 'react-router-dom'
import { project } from '../data/project'
import { useLanguage } from '../context/LanguageContext'
import { translations } from '../data/translations'
import type { Lang } from '../data/translations'
import styles from './Pricing.module.css'

export function Pricing() {
  const { lang } = useLanguage()
  const tr = translations[lang as Lang].pricing
  return (
    <section className={styles.section} id="pricing">
      <p className={styles.subtitle}>// {tr.label}</p>
      <h2 className={styles.title}>{tr.title}</h2>
      <p className={styles.tagline}>{tr.subtitle}</p>
      <div className={styles.cards}>
        {project.pricingPlans.map((plan) => (
          <article key={plan.plan} className={styles.card} data-highlighted={plan.highlighted}>
            {plan.tag && (
              <span className={styles.badge}>{plan.tag}</span>
            )}
            <h3 className={styles.planName}>{plan.plan}</h3>
            <div className={styles.priceRow}>
              <span className={styles.price}>{plan.price}</span>
              {plan.originalPrice && (
                <span className={styles.originalPrice}>{plan.originalPrice}</span>
              )}
              <span className={styles.period}>{plan.period}</span>
            </div>
            <p className={styles.desc}>{plan.description}</p>
            <ul className={styles.features}>
              {plan.features.map((f) => (
                <li key={f}>
                  {plan.highlighted ? (
                    <span className={styles.check} aria-hidden>✓</span>
                  ) : (
                    <span className={styles.circle} aria-hidden>◦</span>
                  )}
                  {f}
                </li>
              ))}
            </ul>
            {plan.plan === 'Free' ? (
              <Link to="/start" className={plan.highlighted ? styles.ctaPrimary : styles.ctaSecondary}>
                {plan.cta}
              </Link>
            ) : (
              <a href="#cta" className={plan.highlighted ? styles.ctaPrimary : styles.ctaSecondary}>
                {plan.cta}
              </a>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
