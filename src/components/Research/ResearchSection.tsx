import { useRef, useState } from 'react'
import { Eye, FileText, Images, Lock, Maximize2 } from 'lucide-react'
import { featuredSlugs, research, researchSlides, upcomingProject } from '../../data/research'
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '../../lib/gsap'
import { RepoPreview } from './RepoPreview'
import { ResearchViewer } from './ResearchViewer'
import './Research.css'

const slideIndex = (slug: string) => researchSlides.findIndex((s) => s.slug === slug)
const featured = featuredSlugs.map((slug) => researchSlides[slideIndex(slug)])
const cover = researchSlides[slideIndex(research.coverSlug)]

/** The repository screenshot loads only when wanted: hovering or focusing its button starts the download, so the
 *  pop-up opens with it ready. */
const preloadRepoPreview = () => {
  const img = new Image()
  img.src = research.code.screenshot.src
}

export function ResearchSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const [open, setOpen] = useState<number | null>(null)
  const [repoOpen, setRepoOpen] = useState(false)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const items = gsap.utils.toArray<HTMLElement>('[data-reveal]')
      gsap.set(items, { opacity: 0, y: 28 })
      ScrollTrigger.batch(items, {
        start: 'top 88%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, overwrite: true }),
      })
    },
    { scope: sectionRef },
  )

  return (
    <section ref={sectionRef} id="research" className="research" aria-labelledby="research-title">
      <div className="research__inner">
        {/* Intro: what the project is, with the cover figure beside it */}
        <div className="research__intro">
          <div className="research__copy">
            <p data-reveal className="eyebrow">
              Research
            </p>
            <h2 data-reveal id="research-title" className="section-title">
              Can the pulse help <em>read the ECG?</em>
            </h2>
            <p data-reveal className="research__kind">
              <span>{research.name}</span>
              <span aria-hidden="true">·</span>
              <span>{research.kind}</span>
              <span aria-hidden="true">·</span>
              <span>{research.author}</span>
            </p>
            <p data-reveal className="research__summary">
              {research.summary}
            </p>
            <ul data-reveal className="research__facts">
              {research.facts.map((f) => (
                <li key={f.label}>
                  <span className="research__fact-value">{f.value}</span>
                  <span className="research__fact-label">{f.label}</span>
                </li>
              ))}
            </ul>
            <div data-reveal className="research__ctas">
              <button type="button" className="btn btn--solid" onClick={() => setOpen(0)}>
                <Images size={16} strokeWidth={2} aria-hidden="true" />
                View all {researchSlides.length} slides
              </button>
              <button
                type="button"
                className="btn btn--ghost research__repo-btn"
                onClick={() => setRepoOpen(true)}
                onPointerEnter={preloadRepoPreview}
                onFocus={preloadRepoPreview}
                aria-haspopup="dialog"
                aria-label={`${research.code.label}, ${research.code.status.toLowerCase()}: preview a screenshot of the private repository`}
              >
                <Lock size={16} strokeWidth={2} aria-hidden="true" />
                <span className="research__soon-text">{research.code.label}</span>
                <span className="research__soon-tag research__soon-tag--locked">{research.code.status}</span>
                <span className="research__eye" aria-hidden="true">
                  <Eye size={14} strokeWidth={2} />
                </span>
              </button>
              <span className="btn btn--ghost research__soon" aria-disabled="true">
                <FileText size={16} strokeWidth={2} aria-hidden="true" />
                <span className="research__soon-text">{research.paper.label}</span>
                <span className="research__soon-tag">{research.paper.status}</span>
              </span>
            </div>
          </div>

          <button
            data-reveal
            type="button"
            className="research__cover"
            onClick={() => setOpen(slideIndex(research.coverSlug))}
            aria-label={`Open slides at “${cover.title}”`}
          >
            <span className="research__cover-frame">
              <img src={cover.thumb} width={cover.width} height={cover.height} alt="" loading="lazy" decoding="async" />
            </span>
            <span className="research__cover-caption">
              <span>
                <strong>{cover.title}</strong>
                <span>Good, bad-quality and noise ECG, with the PPG below</span>
              </span>
              <Maximize2 size={16} strokeWidth={2} aria-hidden="true" />
            </span>
          </button>
        </div>

        {/* How it was done */}
        <div className="research__block">
          <p data-reveal className="research__label">
            How it was done
          </p>
          <ol className="research__steps">
            {research.steps.map((s, i) => (
              <li key={s.title} data-reveal className="research__step">
                <span className="research__step-num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* Results */}
        <div className="research__block">
          <p data-reveal className="research__label">
            Results on 63 unseen patients
          </p>
          <div className="research__results">
            <ul className="research__stats">
              {research.results.map((r) => (
                <li key={r.label} data-reveal className="research__stat">
                  <span className="research__stat-value">{r.value}</span>
                  <span className="research__stat-label">{r.label}</span>
                </li>
              ))}
            </ul>
            <blockquote data-reveal className="research__verdict">
              <p className="research__verdict-head">The finding</p>
              <p>{research.verdict}</p>
            </blockquote>
          </div>
        </div>

        {/* Figures: click any to open the slide show at that figure */}
        <div className="research__gallery">
          <div data-reveal className="research__gallery-head">
            <h3>Figures &amp; real test windows</h3>
            <p>Click any figure to open the slides. Use ← → or swipe to move through all {researchSlides.length}.</p>
          </div>
          <ul className="research__grid">
            {featured.map((s) => (
              <li key={s.slug} data-reveal>
                <button type="button" className="research__thumb" onClick={() => setOpen(slideIndex(s.slug))}>
                  <span className="research__thumb-frame">
                    <img src={s.thumb} width={s.width} height={s.height} alt="" loading="lazy" decoding="async" />
                  </span>
                  <span className="research__thumb-title">{s.title}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Next project: short on purpose */}
        <aside data-reveal className="research__next" aria-labelledby="research-next-title">
          <div className="research__next-head">
            <p className="research__label">{upcomingProject.label}</p>
            <span className="research__soon-tag">Planned</span>
          </div>
          <h3 id="research-next-title">
            {upcomingProject.name}
            <span>{upcomingProject.title}</span>
          </h3>
          <p className="research__next-text">{upcomingProject.text}</p>
          <p className="research__tags">
            {upcomingProject.tags.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </p>
        </aside>

        <footer data-reveal className="research__foot">
          <p className="research__full-title">{research.title}</p>
          <p className="research__byline">
            {research.author} · {research.affiliation}
          </p>
          <p className="research__tags">
            {research.tags.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </p>
          <p className="research__status">{research.status}</p>
        </footer>
      </div>

      {open !== null && (
        <ResearchViewer slides={researchSlides} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
      )}
      {repoOpen && <RepoPreview onClose={() => setRepoOpen(false)} />}
    </section>
  )
}
