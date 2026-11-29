import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowRight, Check, FileText, Sparkles } from 'lucide-react'
import { certificates, certificateStats, focusAreas } from '../../data/certificates'
import { profile } from '../../data/profile'
import { gsap, prefersReducedMotion, ScrollTrigger, scrollToTarget, useGSAP } from '../../lib/gsap'
import { clamp, seeded } from '../../lib/math'
import { usePauseOffscreen } from '../../hooks/usePauseOffscreen'
import { SplitLetters, SplitWords } from '../shared/SplitLetters'
import { CardArt, CertificateCard } from './CertificateCard'
import { CertificateDetail } from './CertificateDetail'
import { CertificateViewer } from './CertificateViewer'
import { computeLayout, fanPose, MORPH, PIN_SCREENS, trackPose, type Layout } from './layout'
import './Certificates.css'

const N = certificates.length
const SLIDES = 4

type CardState = { x: number; y: number; r: number; s: number; o: number; flip: number; z: number; badge: number }
type IntroState = 'idle' | 'running' | 'done'

/** Lerp toward a target and land on it exactly once within `eps`. */
const approach = (value: number, target: number, k: number, eps: number) => {
  const next = value + (target - value) * k
  return Math.abs(target - next) < eps ? target : next
}

/** Write an inline style only when its value changed (saves style recalculation every frame). */
const written = new WeakMap<HTMLElement, Record<string, string>>()
const put = (el: HTMLElement, prop: string, value: string) => {
  let cache = written.get(el)
  if (!cache) written.set(el, (cache = {}))
  if (cache[prop] === value) return
  cache[prop] = value
  el.style.setProperty(prop, value)
}

function Laurel({ flip = false }: { flip?: boolean }) {
  const leaves = Array.from({ length: 6 }, (_, k) => {
    const t = 0.12 + k * 0.15
    return { x: 30 - 22 * t + 10 * t * t, y: 74 - 66 * t, rot: -38 + k * 9 }
  })
  return (
    <svg className="laurel" viewBox="0 0 40 80" aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M31 77C17 62 12 40 19 6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      {leaves.map((l, k) => (
        <g key={k}>
          <ellipse cx={l.x - 5} cy={l.y} rx="2.8" ry="6.5" transform={`rotate(${l.rot} ${l.x - 5} ${l.y})`} fill="currentColor" />
          <ellipse cx={l.x + 4} cy={l.y + 3} rx="2.6" ry="6" transform={`rotate(${-l.rot + 70} ${l.x + 4} ${l.y + 3})`} fill="currentColor" />
        </g>
      ))}
    </svg>
  )
}

export function CertificatesSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLDivElement>(null)
  const subRef = useRef<HTMLDivElement>(null)
  const displayRef = useRef<HTMLDivElement>(null)
  const slidesRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  // Per-card DOM nodes plus stable ref setters (created once, so the memoised cards never re-render).
  const [{ nodes, setters }] = useState(() => {
    const nodes = {
      card: [] as (HTMLDivElement | null)[],
      inner: [] as (HTMLDivElement | null)[],
      badge: [] as (HTMLDivElement | null)[],
      frame: [] as (HTMLDivElement | null)[],
    }
    const make = (list: (HTMLDivElement | null)[]) =>
      certificates.map((_, i) => (el: HTMLDivElement | null) => {
        list[i] = el
      })
    return { nodes, setters: { card: make(nodes.card), inner: make(nodes.inner), badge: make(nodes.badge), frame: make(nodes.frame) } }
  })

  const [selected, setSelected] = useState<number | null>(null)
  const [viewerOpen, setViewerOpen] = useState(false)
  const [nowIndex, setNowIndex] = useState(0)
  const [slide, setSlide] = useState(0)
  usePauseOffscreen(sectionRef)

  // Mutable animation state read by the frame loop (never triggers renders by itself).
  const engine = useRef({
    progress: 0,
    selected: -1,
    selectedAt: 0,
    hovered: -1,
    intro: 'idle' as IntroState,
    snapAfter: 0,
    heroOpacity: 1,
    sideOn: false,
    slide: 0,
    now: 0,
    cards: [] as CardState[],
    layout: null as Layout | null,
    st: null as ScrollTrigger | null,
  })

  const select = useCallback((i: number) => {
    const e = engine.current
    if (e.selected >= 0 || e.intro !== 'done') return
    e.selected = i
    e.selectedAt = e.progress
    setSelected(i)
  }, [])

  const deselect = useCallback(() => {
    const e = engine.current
    const i = e.selected
    if (i < 0) return
    e.selected = -1
    e.snapAfter = performance.now() + 900
    if (e.cards[i]) e.cards[i].flip = 0
    const frame = nodes.frame[i]
    if (frame) gsap.to(frame, { opacity: 0, duration: 0.3 })
    const panel = panelRef.current
    const clear = () => {
      if (engine.current.selected < 0) setSelected(null)
    }
    if (panel) gsap.to(panel, { opacity: 0, y: 12, duration: 0.25, onComplete: clear })
    else clear()
  }, [nodes])

  const onCardOpen = useCallback(
    (i: number) => {
      const e = engine.current
      if (e.selected === i) {
        if (certificates[i].document) setViewerOpen(true)
        return
      }
      select(i)
    },
    [select],
  )

  const onCardHover = useCallback((i: number, on: boolean) => {
    const e = engine.current
    if (on) e.hovered = i
    else if (e.hovered === i) e.hovered = -1
  }, [])

  // Panel + frame entrance when a card is selected.
  useEffect(() => {
    if (selected === null) return
    const panel = panelRef.current
    if (panel) {
      gsap.killTweensOf(panel)
      gsap.fromTo(panel, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' })
      gsap.fromTo(
        panel.querySelectorAll('[data-panel-item]'),
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: 'power3.out' },
      )
      panel.scrollTop = 0
    }
    const frame = nodes.frame[selected]
    if (frame) {
      gsap.killTweensOf(frame)
      gsap.fromTo(frame, { opacity: 0 }, { opacity: 1, duration: 0.95, ease: 'power2.out' })
    }
    const art = nodes.inner[selected]?.querySelector('.card-art__doc img, .card-art__ring')
    if (art) gsap.fromTo(art, { scale: 1.2 }, { scale: 1, duration: 0.95, ease: 'power3.out' })
  }, [selected, nodes])

  // Side slides: blur/scale in, then the title writes itself letter by letter.
  useEffect(() => {
    const root = slidesRef.current
    if (!root) return
    const slides = root.querySelectorAll<HTMLElement>('[data-slide]')
    slides.forEach((el, k) => {
      if (k !== slide) {
        gsap.killTweensOf(el)
        gsap.killTweensOf(el.querySelectorAll('[data-quote-letter], [data-quote-word], [data-slide-item]'))
        gsap.set(el, { autoAlpha: 0 })
      }
    })
    const el = slides[slide]
    if (!el) return
    const tl = gsap.timeline()
    // The blur lives on the composited slide container; letters and words only fade (cheap to draw).
    tl.fromTo(el, { autoAlpha: 0, scale: 0.92, y: 20, filter: 'blur(8px)' }, { autoAlpha: 1, scale: 1, y: 0, filter: 'blur(0px)', duration: 0.5, ease: 'power3.out', clearProps: 'filter' })
    const letters = el.querySelectorAll('[data-quote-letter]')
    if (letters.length) {
      tl.set(letters, { opacity: 0, scale: 1.4 }, 0)
      tl.to(letters, { opacity: 1, scale: 1, duration: 0.25, stagger: 0.012, ease: 'power2.out' }, 0.2)
    }
    const words = el.querySelectorAll('[data-quote-word]')
    if (words.length) {
      tl.fromTo(words, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.025, ease: 'power2.out' }, 0.2)
    }
    tl.fromTo(el.querySelectorAll('[data-slide-item]'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.05, ease: 'power2.out' }, 0.3)
    return () => {
      tl.kill()
    }
  }, [slide])

  // "On display" swap when a new certificate crosses the middle of the track.
  useEffect(() => {
    const el = displayRef.current
    if (!el) return
    gsap.fromTo(el.querySelector('.certs__display-art'), { opacity: 0, scale: 1.06 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'power2.out' })
    // One composited block, not five separate spans: no redraw while it moves.
    gsap.fromTo(el.querySelector('.certs__display-text'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' })
  }, [nowIndex])

  useGSAP(
    () => {
      const section = sectionRef.current
      const stage = stageRef.current
      const heading = headingRef.current
      const sub = subRef.current
      if (!section || !stage || !heading || !sub) return
      const e = engine.current
      const reduced = prefersReducedMotion()

      e.cards = Array.from({ length: N }, (_, i) => ({
        x: window.innerWidth / 2,
        y: window.innerHeight + 400,
        r: (seeded(i * 3 + 1) - 0.5) * 10,
        s: 0.9,
        o: 0,
        flip: 0,
        z: 1,
        badge: 0,
      }))

      const letters = heading.querySelectorAll('[data-letter]')
      const reveals = sub.querySelectorAll('[data-reveal]')
      gsap.set(letters, { opacity: reduced ? 1 : 0 })
      gsap.set(reveals, { opacity: reduced ? 1 : 0 })
      gsap.set([displayRef.current, slidesRef.current], { autoAlpha: 0 })

      // Lay out against the stage, not the window: on phones the stage is the toolbar-visible height (100svh).
      let measuredW = 0
      let measuredH = 0
      const measure = () => {
        measuredW = window.innerWidth
        measuredH = stage.clientHeight
        const L = computeLayout(measuredW, measuredH, heading.getBoundingClientRect().height, sub.getBoundingClientRect().height, N)
        e.layout = L
        heading.style.top = `${L.headingTop}px`
        sub.style.top = `${L.subTop}px`
        nodes.card.forEach((el) => {
          if (!el) return
          el.style.width = `${L.cardW * L.baseScale}px`
          el.style.height = `${L.cardH * L.baseScale}px`
        })
      }
      measure()

      // Intro, as in the reference: cards rise into a loose stack at the centre, then fan out from the middle.
      let introTl: gsap.core.Timeline | null = null
      const startIntro = () => {
        if (e.intro !== 'idle' || !e.layout) return
        e.intro = 'running'
        const L = e.layout
        if (reduced) {
          e.cards.forEach((c, i) => Object.assign(c, fanPose(i, L), { o: 1 }))
          e.intro = 'done'
          return
        }
        e.cards.forEach((c) => {
          c.x = L.vw / 2
          c.y = L.vh + L.cardH
          c.o = 0
        })
        const pose = (i: number) => fanPose(i, engine.current.layout ?? L)
        introTl = gsap.timeline({ delay: 0.1, onComplete: () => void (e.intro = 'done') })
        introTl
          .to(e.cards, { x: L.vw / 2, y: 0.46 * L.vh, o: 1, duration: 0.9, ease: 'power2.inOut', stagger: 0.015 }, 0)
          .to(e.cards, { s: 0.76, r: 'random(-3.5, 3.5)', duration: 1.2, ease: 'sine.inOut' }, 0)
          .addLabel('fan', '>-0.15')
          .to(
            e.cards,
            {
              x: (i: number) => pose(i).x,
              y: (i: number) => pose(i).y,
              r: (i: number) => pose(i).r,
              s: (i: number) => pose(i).s,
              duration: 1.1,
              ease: 'power4.out',
              stagger: { each: 0.045, from: 'center' },
            },
            'fan',
          )
          .fromTo(
            letters,
            { opacity: 0, y: 18, scale: 0.85, filter: 'blur(6px)' },
            { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.7, stagger: 0.02, ease: 'power3.out', clearProps: 'filter' },
            0.1,
          )
          .fromTo(
            reveals,
            { opacity: 0, y: 20, filter: 'blur(4px)' },
            { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.8, stagger: 0.1, ease: 'power4.out', clearProps: 'filter' },
            'fan+=0.3',
          )
      }

      const introTrigger = ScrollTrigger.create({ trigger: section, start: 'top 65%', once: true, onEnter: startIntro })
      if (window.scrollY > introTrigger.start) startIntro()

      // The stage is pinned by CSS (position: sticky) for PIN_SCREENS screens of scroll; this only reads progress.
      // Sticky instead of a GSAP pin: no style measuring at start-up and no layout shift when the pin engages.
      e.st = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: () => `+=${section.offsetHeight - stage.offsetHeight}`, // exactly the distance the stage stays stuck
        onUpdate: (self) => {
          e.progress = self.progress
        },
      })

      let visible = true
      const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting))
      io.observe(section)

      const tick = (_time: number, deltaMs: number) => {
        const L = e.layout
        if (!visible || !L) return
        const now = performance.now()
        const p = e.progress
        const ready = e.intro === 'done'
        const a = ready ? clamp(p / MORPH) : 0
        const travel = clamp((p - MORPH) / (1 - MORPH))
        const sel = e.selected
        const hasSel = sel >= 0
        const k = 1 - Math.pow(1 - (hasSel ? 0.15 : 0.25), Math.min(deltaMs, 50) / 16.67)

        // Scrolling away closes an open certificate.
        if (hasSel && Math.abs(p - e.selectedAt) > 0.035) deselect()

        // Heading and text fade out as the deck turns into the track.
        const heroTarget = hasSel ? 0 : clamp(1 - 2.5 * a)
        e.heroOpacity += (heroTarget - e.heroOpacity) * (1 - Math.pow(0.85, Math.min(deltaMs, 50) / 16.67))
        if (Math.abs(heroTarget - e.heroOpacity) < 0.004) e.heroOpacity = heroTarget
        const ho = e.heroOpacity
        put(heading, 'opacity', ho.toFixed(3))
        put(heading, 'transform', `translateY(${(-40 * a).toFixed(1)}px)`)
        put(heading, 'pointer-events', ho < 0.05 ? 'none' : 'auto')
        put(sub, 'opacity', ho.toFixed(3))
        put(sub, 'transform', `translateY(${(24 * a).toFixed(1)}px)`)
        put(sub, 'pointer-events', ho < 0.05 ? 'none' : 'auto')

        const sideOn = ready && a >= 1 && !hasSel
        if (sideOn !== e.sideOn) {
          e.sideOn = sideOn
          gsap.to([displayRef.current, slidesRef.current], {
            autoAlpha: sideOn ? 1 : 0,
            y: sideOn ? 0 : 20,
            duration: sideOn ? 0.6 : 0.4,
            ease: 'power2.out',
          })
        }
        if (sideOn) {
          const s = Math.min(SLIDES - 1, Math.floor(travel * SLIDES))
          if (s !== e.slide) {
            e.slide = s
            setSlide(s)
          }
        }

        let closest = e.now
        let closestD = Infinity

        for (let i = 0; i < N; i++) {
          const c = e.cards[i]

          if (ready) {
            let tx: number, ty: number, tr: number, ts: number, to: number, tz: number
            let tflip = 0
            let lift = 0
            if (hasSel) {
              if (i === sel) {
                tx = L.selX
                ty = L.selY
                tr = 0
                ts = L.selScale
                to = 1
                tflip = 360
                tz = 60
              } else {
                tx = c.x
                ty = c.y
                tr = c.r
                ts = c.s * 0.97
                to = 0
                tz = c.z
              }
            } else {
              const f = fanPose(i, L)
              const t = trackPose(i, travel, L)
              tx = f.x + (t.x - f.x) * a
              ty = f.y + (t.y - f.y) * a
              tr = f.r + (t.r - f.r) * a
              ts = f.s + (t.s - f.s) * a
              to = 1 + (t.o - 1) * a
              tz = Math.round(f.z + (t.z - f.z) * a)
              if (e.hovered === i) {
                ty -= 28
                lift = 1
              } else if (sideOn && e.now === i) {
                lift = 1 // the card mid-track wears its tag, matching the framed display
              }
              if (a >= 1 && t.t !== undefined) {
                const d = Math.abs(t.t - 0.5)
                if (d < closestD) {
                  closestD = d
                  closest = i
                }
              }
              // A card wrapping from the end of the track back to the start jumps instead of sliding across.
              if (a > 0.99 && now > e.snapAfter && (Math.abs(tx - c.x) > 0.3 * L.vw || Math.abs(ty - c.y) > 0.3 * L.vh)) {
                c.x = tx
                c.y = ty
                c.r = tr
                c.s = ts
              }
            }
            // Ease toward the target, then settle exactly so idle cards stop writing styles.
            c.x = approach(c.x, tx, k, 0.05)
            c.y = approach(c.y, ty, k, 0.05)
            c.r = approach(c.r, tr, k, 0.01)
            c.s = approach(c.s, ts, k, 0.0005)
            c.o = approach(c.o, to, k, 0.002)
            c.flip = approach(c.flip, tflip, k, 0.1)
            c.badge = approach(c.badge, lift, 0.2, 0.005)
            c.z = tz
          } else {
            // During the intro GSAP drives x/y/r/s/o directly.
            c.z = fanPose(i, L).z
          }

          const card = nodes.card[i]
          const inner = nodes.inner[i]
          if (card) {
            const halfW = (L.cardW * L.baseScale) / 2
            const halfH = (L.cardH * L.baseScale) / 2
            put(card, 'transform', `translate3d(${(c.x - halfW).toFixed(2)}px, ${(c.y - halfH).toFixed(2)}px, 0)`)
            put(card, 'opacity', c.o.toFixed(3))
            put(card, 'z-index', String(c.z))
            const hidden = c.o < 0.1
            if (card.dataset.hidden !== String(hidden)) {
              card.dataset.hidden = String(hidden)
              card.style.pointerEvents = hidden ? 'none' : 'auto'
              card.tabIndex = hidden ? -1 : 0
            }
          }
          if (inner) {
            put(inner, 'transform', `perspective(1100px) rotate(${c.r.toFixed(2)}deg) rotateY(${c.flip.toFixed(1)}deg) scale(${(c.s / L.baseScale).toFixed(4)})`)
            // Moving cards stay on cached GPU layers (smooth); the opened card drops the hint once it
            // has settled, so the browser redraws it sharp at full size.
            const crisp = hasSel && i === sel && c.flip === 360 && c.s === L.selScale
            if (inner.dataset.crisp !== String(crisp)) inner.dataset.crisp = String(crisp)
          }
          const badge = nodes.badge[i]
          if (badge) put(badge, 'opacity', c.badge.toFixed(3))
        }

        if (closest !== e.now) {
          e.now = closest
          setNowIndex(closest)
        }
      }

      gsap.ticker.add(tick)

      let resizeTimer = 0
      const onResize = () => {
        window.clearTimeout(resizeTimer)
        resizeTimer = window.setTimeout(() => {
          // Phone toolbars sliding in and out resize the window but not the stage: re-laying out then would jolt mid-scroll.
          if (window.innerWidth === measuredW && stage.clientHeight === measuredH) return
          measure()
          ScrollTrigger.refresh()
        }, 120)
      }
      const onKey = (ev: KeyboardEvent) => {
        if (ev.key === 'Escape' && engine.current.selected >= 0 && !document.querySelector('.viewer')) deselect()
      }
      const onSectionClick = (ev: MouseEvent) => {
        const target = ev.target as HTMLElement
        if (!target.closest('[data-card]') && !target.closest('[data-panel]') && !target.closest('[data-display]')) deselect()
      }
      window.addEventListener('resize', onResize)
      window.addEventListener('keydown', onKey)
      section.addEventListener('click', onSectionClick)
      document.fonts?.ready.then(() => {
        measure()
        ScrollTrigger.refresh()
      })

      return () => {
        gsap.ticker.remove(tick)
        introTl?.kill()
        io.disconnect()
        window.clearTimeout(resizeTimer)
        window.removeEventListener('resize', onResize)
        window.removeEventListener('keydown', onKey)
        section.removeEventListener('click', onSectionClick)
      }
    },
    { scope: sectionRef },
  )

  const browse = () => {
    const st = engine.current.st
    if (st) scrollToTarget(st.start + (st.end - st.start) * (MORPH + 0.06))
  }

  const current = selected !== null ? certificates[selected] : null
  const passing = certificates[nowIndex]
  const documents = certificates.filter((c) => c.document?.kind === 'pdf')

  return (
    <section
      ref={sectionRef}
      id="certificates"
      className="certs"
      aria-label="Courses and certificates"
      style={{ '--pin-screens': PIN_SCREENS } as CSSProperties}
    >
      <div ref={stageRef} className="certs__stage">
        <div className="certs__wall" aria-hidden="true" />
        <div className="certs__paper" aria-hidden="true" />

        <div ref={headingRef} className="certs__heading">
          <p className="eyebrow certs__eyebrow">Courses &amp; Certificates</p>
          <h2 aria-label="Every course, a step forward.">
            <span className="certs__line" aria-hidden="true">
              <SplitLetters text="Every course," />
            </span>
            <span className="certs__line certs__line--italic" aria-hidden="true">
              <SplitLetters text="a step forward." />
            </span>
          </h2>
        </div>

        <div ref={subRef} className="certs__sub">
          <p data-reveal className="certs__lead">
            Courses, programmes, conferences and webinars in anaesthesia, emergency and critical care, patient safety and research. Open any card to see what it covers.
          </p>
          <div data-reveal className="certs__ctas">
            <button type="button" className="btn btn--solid" onClick={browse}>
              View collection
              <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => scrollToTarget('contact')}>
              Get in touch
            </button>
          </div>
          <p data-reveal className="certs__meta">
            <span>{certificateStats.total} courses &amp; certificates</span>
            <span aria-hidden="true">•</span>
            <span>{certificateStats.withCertificate} certificates on file</span>
            <span aria-hidden="true">•</span>
            <span>{certificateStats.organisations} organisations</span>
          </p>
        </div>

        {certificates.map((cert, i) => (
          <CertificateCard
            key={cert.id}
            cert={cert}
            index={i}
            cardRef={setters.card[i]}
            innerRef={setters.inner[i]}
            badgeRef={setters.badge[i]}
            frameRef={setters.frame[i]}
            onOpen={onCardOpen}
            onHover={onCardHover}
          />
        ))}

        {/* Bottom-left: the certificate crossing the middle of the track, framed. Click to open it. */}
        <div
          ref={displayRef}
          role="button"
          tabIndex={0}
          data-display
          className="certs__display"
          style={{ '--accent': passing.accent } as CSSProperties}
          onClick={() => select(engine.current.now)}
          onKeyDown={(ev) => {
            if (ev.key === 'Enter' || ev.key === ' ') {
              ev.preventDefault()
              select(engine.current.now)
            }
          }}
          aria-label={`Now passing ${nowIndex + 1} of ${N}: ${passing.title}. Open details`}
        >
          <div className="certs__display-frame">
            <div className="certs__display-art">
              <CardArt cert={passing} eager />
            </div>
          </div>
          <span className="certs__display-text">
            <span data-display-text className="certs__display-label">
              Now passing · <b>{String(nowIndex + 1).padStart(2, '0')}</b> / {String(N).padStart(2, '0')}
            </span>
            <span className="certs__display-progress" aria-hidden="true">
              {certificates.map((c, i) => (
                <i key={c.id} className={i <= nowIndex ? 'is-done' : undefined} />
              ))}
            </span>
            <span data-display-text className="certs__display-title">
              {passing.title}
            </span>
            <span data-display-text className="certs__display-meta">
              {passing.issuerShort} · {passing.category}
            </span>
            <span data-display-text className="certs__display-stat">
              <strong>{passing.stat}</strong> {passing.statNote}
            </span>
            <span data-display-text className="certs__display-cta">
              View details <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
            </span>
          </span>
        </div>

        {/* Top-right: rotating highlights */}
        <div ref={slidesRef} className="certs__slides">
          <div data-slide className="certs__slide">
            <div className="certs__award">
              <Laurel />
              <span aria-label="Learning Record">
                <SplitLetters text="Learning Record" letterAttr="data-quote-letter" />
              </span>
              <Laurel flip />
            </div>
            <ul className="certs__stats">
              <li data-slide-item>
                <span>Courses &amp; certificates</span>
                <strong>{certificateStats.total}</strong>
              </li>
              <li data-slide-item>
                <span>With certificate on file</span>
                <strong>{certificateStats.withCertificate}</strong>
              </li>
              <li data-slide-item>
                <span>Issuing organisations</span>
                <strong>{certificateStats.organisations}</strong>
              </li>
              {certificates
                .filter((c) => c.credits)
                .map((c) => (
                  <li data-slide-item key={c.id}>
                    <span>{c.issuerShort}</span>
                    <strong className="certs__stat-small">{c.credits}</strong>
                  </li>
                ))}
            </ul>
          </div>

          <div data-slide className="certs__slide">
            <div data-slide-item className="certs__person">
              <span className="certs__avatar" aria-hidden="true">
                {profile.firstName[0]}
                {profile.lastName[0]}
              </span>
              <div>
                <p className="certs__person-name">{profile.fullName}</p>
                <p className="certs__person-role">{profile.shortRole}</p>
              </div>
            </div>
            <blockquote className="certs__quote" aria-label={profile.summary}>
              <span aria-hidden="true">
                <SplitWords text={profile.summary} wordAttr="data-quote-word" />
              </span>
            </blockquote>
          </div>

          <div data-slide className="certs__slide">
            <p className="certs__slide-title">
              <FileText size={16} strokeWidth={1.8} aria-hidden="true" />
              <span aria-label="Certificates on file">
                <SplitLetters text="Certificates on file" letterAttr="data-quote-letter" />
              </span>
            </p>
            <ul className="certs__issuers">
              {documents.map((c) => (
                <li data-slide-item key={c.id}>
                  <span className="certs__issuer-dot" style={{ background: c.accent }} />
                  <span className="certs__issuer-name">{c.issuerShort}</span>
                  <span className="certs__issuer-cat">{c.stat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div data-slide className="certs__slide">
            <p className="certs__slide-title">
              <Sparkles size={16} strokeWidth={1.8} aria-hidden="true" />
              <span aria-label="Focus areas">
                <SplitLetters text="Focus areas" letterAttr="data-quote-letter" />
              </span>
            </p>
            <ul className="certs__chips">
              {focusAreas.map((f) => (
                <li data-slide-item key={f}>
                  <Check size={13} strokeWidth={2.4} aria-hidden="true" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Detail panel for the selected certificate */}
        <div className="certs__panel" data-panel style={{ visibility: current ? 'visible' : 'hidden' }}>
          <div ref={panelRef} className="certs__panel-inner">
            {current && <CertificateDetail cert={current} onView={() => setViewerOpen(true)} onClose={deselect} />}
          </div>
        </div>
      </div>

      {viewerOpen && current && <CertificateViewer cert={current} onClose={() => setViewerOpen(false)} />}
    </section>
  )
}
