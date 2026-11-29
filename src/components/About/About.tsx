import { useRef } from 'react'
import { Droplets, GraduationCap, HeartPulse, Languages, Stethoscope, Activity } from 'lucide-react'
import { profile } from '../../data/profile'
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '../../lib/gsap'
import './About.css'

const specialtyIcons = [Droplets, HeartPulse]

export function About() {
  const sectionRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const items = gsap.utils.toArray<HTMLElement>('[data-reveal]')
      gsap.set(items, { opacity: 0, y: 28 })
      ScrollTrigger.batch(items, {
        start: 'top 88%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1, overwrite: true }),
      })
    },
    { scope: sectionRef },
  )

  return (
    <section ref={sectionRef} id="about" className="about" aria-labelledby="about-title">
      <div className="about__inner">
        <div className="about__intro">
          <header data-reveal>
            <p className="eyebrow">About</p>
            <h2 id="about-title" className="section-title">
              Care before, during <em>and after</em> surgery.
            </h2>
          </header>
          <blockquote data-reveal className="about__quote">
            <p>“{profile.summary}”</p>
            <footer>
              {profile.fullName} · {profile.university}
            </footer>
          </blockquote>
        </div>

        <div className="about__grid">
          <article data-reveal className="about__card about__card--education">
            <h3>
              <GraduationCap size={18} strokeWidth={1.8} aria-hidden="true" /> Education
            </h3>
            <ol className="timeline">
              {profile.education.map((e) => (
                <li key={e.title} className="timeline__item">
                  <span className="timeline__dot" aria-hidden="true" />
                  <div className="timeline__body">
                    <p className="timeline__title">{e.title}</p>
                    <p className="timeline__school">{e.school}</p>
                    <p className="timeline__meta">
                      <span>{e.period}</span>
                      <span className="score">{e.score}</span>
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </article>

          <article data-reveal className="about__card about__card--postings">
            <h3>
              <Stethoscope size={18} strokeWidth={1.8} aria-hidden="true" /> Clinical postings
            </h3>
            <p className="about__group">Intensive Care Units</p>
            <ul className="unit-grid">
              {profile.clinicalPostings.intensiveCare.map((u) => (
                <li key={u.code} className="unit">
                  <span className="unit__code">{u.code}</span>
                  <span className="unit__name">{u.name}</span>
                </li>
              ))}
            </ul>
            <p className="about__group">Specialty Units</p>
            <ul className="unit-grid unit-grid--wide">
              {profile.clinicalPostings.specialty.map((u, i) => {
                const Icon = specialtyIcons[i] ?? Activity
                return (
                  <li key={u.name} className="unit unit--row">
                    <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                    <span className="unit__name">{u.name}</span>
                  </li>
                )
              })}
            </ul>
          </article>

          <article data-reveal className="about__card about__card--skills">
            <h3>
              <HeartPulse size={18} strokeWidth={1.8} aria-hidden="true" /> Skills
            </h3>
            <ol className="skills">
              {profile.skills.map((s, i) => (
                <li key={s}>
                  <span className="skills__num">{String(i + 1).padStart(2, '0')}</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </article>

          <article data-reveal className="about__card about__card--languages">
            <h3>
              <Languages size={18} strokeWidth={1.8} aria-hidden="true" /> Languages
            </h3>
            <ul className="langs">
              {profile.languages.map((l) => (
                <li key={l.name}>
                  <span>{l.name}</span>
                  {'level' in l && <span className="langs__level">{l.level}</span>}
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  )
}
