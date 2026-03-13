import { useState } from 'react'
import { faqItems } from '../data/project'
import { useLanguage } from '../context/LanguageContext'
import { translations } from '../data/translations'
import type { Lang } from '../data/translations'
import styles from './FAQ.module.css'

export function FAQ() {
  const { lang } = useLanguage()
  const tr = translations[lang as Lang].faq
  const [openId, setOpenId] = useState<string | null>(faqItems[0]?.id ?? null)

  return (
    <section className={styles.section} id="faq">
      <p className={styles.subtitle}>// FAQ</p>
      <h2 className={styles.title}>{tr.title}</h2>
      <div className={styles.list}>
        {faqItems.map((item) => {
          const isOpen = openId === item.id
          return (
            <div
              key={item.id}
              className={styles.item}
              data-open={isOpen}
            >
              <button
                className={styles.question}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                aria-expanded={isOpen}
              >
                <span>{item.question}</span>
                <span className={styles.icon} aria-hidden>
                  {isOpen ? (
                    <span className={styles.closeIcon}>×</span>
                  ) : (
                    <span className={styles.plusIcon}>+</span>
                  )}
                </span>
              </button>
              {isOpen && (
                <div className={styles.answer}>
                  {item.answer}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
