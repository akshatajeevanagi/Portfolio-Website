import { useEffect, useRef, useState } from 'react'
import { Award, Check, ChevronDown, Copy, GraduationCap, Languages, Mail, Microscope } from 'lucide-react'
import { gsap, prefersReducedMotion, scrollToTarget, useGSAP } from '../../lib/gsap'
import { rand } from '../../lib/math'
import { profile } from '../../data/profile'
import { certificateStats } from '../../data/certificates'
import { researchProjects } from '../../data/research'
import { usePauseOffscreen } from '../../hooks/usePauseOffscreen'
import { Petal } from '../shared/Petal'
import { SplitLetters } from '../shared/SplitLetters'
import './Hero.css'

const FALLING_PETALS = 6
const WIND_PETALS = 20

/** Keep in sync with the poster preloads in index.html. */
const PORTRAIT_QUERY = '(max-aspect-ratio: 3/5)'
const PORTRAIT = window.matchMedia(PORTRAIT_QUERY).matches

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const pillRef = useRef<HTMLDivElement>(null)
  const petalRefs = useRef<(HTMLDivElement | null)[]>([])
  const windRefs = useRef<(HTMLDivElement | null)[]>([])
  const videoRef = useRef<HTMLVideoElement>(null)
  const [copied, setCopied] = useState(false)
  const resetTimer = useRef<number>(0)
  usePauseOffscreen(sectionRef)

  // Background video. The poster (its first frame) shows at once; the video itself (1–3 MB) only starts
  // downloading after the page has loaded, so it never competes with the fonts, script and poster.
  // Reduced motion or Data Saver: stay on the poster and never download it. Paused while off screen.
  useEffect(() => {
    const video = videoRef.current
    const section = sectionRef.current
    if (!video || !section) return
    video.muted = true
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    if (prefersReducedMotion() || saveData) return

    let started = false
    let visible = true
    const play = () => {
      if (started && visible) video.play().catch(() => {})
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) play()
      else video.pause()
    })
    io.observe(section)

    let idleId = 0
    let timerId = 0
    const start = () => {
      started = true
      video.preload = 'auto'
      play()
    }
    const schedule = () => {
      if (typeof window.requestIdleCallback === 'function') idleId = window.requestIdleCallback(start, { timeout: 1500 })
      else timerId = window.setTimeout(start, 300)
    }
    if (document.readyState === 'complete') schedule()
    else window.addEventListener('load', schedule, { once: true })

    return () => {
      io.disconnect()
      window.removeEventListener('load', schedule)
      if (idleId) window.cancelIdleCallback(idleId)
      window.clearTimeout(timerId)
    }
  }, [])

  useGSAP(
    () => {
      const section = sectionRef.current
      const title = titleRef.current
      const pill = pillRef.current
      if (!section || !title || !pill) return

      const entranceLetters = title.querySelectorAll('[data-letter]')
      const windLetters = Array.from(title.querySelectorAll<HTMLElement>('[data-letter-inner]'))
      const reveals = section.querySelectorAll('[data-reveal]')

      if (prefersReducedMotion()) return

      // 1. Entrance: letters blow in from the left, then the rest of the content settles.
      gsap.fromTo(
        entranceLetters,
        { opacity: 0, x: -26, y: 10, filter: 'blur(12px)' },
        // clearProps: a lingering `filter: blur(0px)` keeps each letter on its own soft-rendered layer.
        { opacity: 1, x: 0, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'power3.out', stagger: 0.045, delay: 0.15, clearProps: 'filter' },
      )
      gsap.fromTo(
        reveals,
        { opacity: 0, y: 22, filter: 'blur(8px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1, ease: 'power3.out', stagger: 0.13, delay: 0.45, clearProps: 'filter' },
      )

      // 2. Particles.
      const bounds = { w: section.clientWidth, h: section.clientHeight }
      const titleBox = { left: 0, top: 0, width: 0, height: 0 }
      const measure = () => {
        bounds.w = section.clientWidth
        bounds.h = section.clientHeight
        const t = title.getBoundingClientRect()
        const s = section.getBoundingClientRect()
        titleBox.left = t.left - s.left
        titleBox.top = t.top - s.top
        titleBox.width = t.width
        titleBox.height = t.height
      }
      measure()
      document.fonts?.ready.then(measure).catch(() => {})

      const petals = petalRefs.current.filter(Boolean) as HTMLDivElement[]
      const falling = petals.map((el) => {
        const size = rand(16, 28)
        el.style.width = `${size}px`
        el.style.height = `${size}px`
        el.style.opacity = `${rand(0.5, 0.85)}`
        return { x: rand(0, 1), y: rand(-0.2, 0.9), vx: rand(0.00012, 0.0004), vy: rand(0.0003, 0.0007), rot: rand(0, 360), spin: rand(-0.5, 0.5) }
      })

      const gustEls = windRefs.current.filter(Boolean) as HTMLDivElement[]
      const gusts = gustEls.map((el) => {
        const size = rand(7, 15)
        el.style.width = `${size}px`
        el.style.height = `${size}px`
        return {
          phase: rand(0, 6),
          period: rand(2.8, 5),
          speed: rand(80, 210),
          wobbleAmp: rand(4, 14),
          wobbleFreq: rand(1.4, 3.6),
          lift: rand(6, 18),
          spin: (Math.random() < 0.5 ? -1 : 1) * rand(10, 50),
          maxOpacity: rand(0.5, 0.85),
          cycle: -1,
          ox: 0,
          oy: 0,
          baseRot: 0,
        }
      })

      // 3. Pointer: the title leans toward the cursor; the pill gets a moving sheen.
      let mx = 0.5
      let my = 0.5
      let tiltX = 0.5
      let tiltY = 0.5
      const onMove = (e: PointerEvent) => {
        const r = section.getBoundingClientRect()
        mx = (e.clientX - r.left) / r.width
        my = (e.clientY - r.top) / r.height
      }
      const onLeave = () => {
        mx = 0.5
        my = 0.5
      }
      const onPillMove = (e: PointerEvent) => {
        const r = pill.getBoundingClientRect()
        pill.style.setProperty('--sheen-x', `${e.clientX - r.left}px`)
        pill.style.setProperty('--sheen-y', `${e.clientY - r.top}px`)
        pill.dataset.sheen = 'on'
      }
      const onPillLeave = () => {
        pill.dataset.sheen = 'off'
      }

      section.addEventListener('pointermove', onMove)
      section.addEventListener('pointerleave', onLeave)
      pill.addEventListener('pointermove', onPillMove)
      pill.addEventListener('pointerleave', onPillLeave)
      window.addEventListener('resize', measure)

      // Only animate while the hero is on screen.
      let visible = true
      const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting))
      io.observe(section)

      const tick = (time: number, deltaMs: number) => {
        if (!visible) return
        const t = time // seconds
        const dt = Math.min(deltaMs, 50)

        tiltX += (mx - tiltX) * 0.05
        tiltY += (my - tiltY) * 0.05
        title.style.transform = `rotateX(${((tiltY - 0.5) * 5).toFixed(2)}deg) rotateY(${(-(tiltX - 0.5) * 7).toFixed(2)}deg)`

        // Gusts swell every ~5.5 s; each letter rides the wave a little behind the previous one.
        const pulse = Math.max(0, Math.sin(t * Math.PI * 2 * 0.18) - 0.3) / 0.7
        const strength = 1.2 + 3.2 * pulse
        for (let i = 0; i < windLetters.length; i++) {
          const wave = Math.sin(t * 1.4 - i * 0.24)
          windLetters[i].style.transform = `translateY(${(wave * strength).toFixed(2)}px) rotate(${(wave * strength * 0.38).toFixed(2)}deg)`
        }

        // Small petals spawn inside the name and blow to the right.
        for (let i = 0; i < gusts.length; i++) {
          const g = gusts[i]
          const local = t + g.phase
          const cycle = Math.floor(local / g.period)
          if (cycle !== g.cycle) {
            g.cycle = cycle
            g.ox = titleBox.left + Math.random() * titleBox.width
            g.oy = titleBox.top + Math.random() * titleBox.height
            g.baseRot = Math.random() * 360
          }
          const age = local - cycle * g.period
          const life = age / g.period
          const x = g.ox + g.speed * age
          const y = g.oy + Math.sin(age * g.wobbleFreq + g.phase) * g.wobbleAmp - g.lift * age
          const fade = life < 0.18 ? life / 0.18 : life > 0.7 ? Math.max(0, (1 - life) / 0.3) : 1
          gustEls[i].style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${(g.baseRot + g.spin * age).toFixed(1)}deg)`
          gustEls[i].style.opacity = (fade * g.maxOpacity).toFixed(3)
        }

        // Large petals drift down across the whole sky and wrap around.
        for (let i = 0; i < falling.length; i++) {
          const p = falling[i]
          p.x += p.vx * dt
          p.y += p.vy * dt
          p.rot += p.spin * dt * 0.06
          if (p.y > 1.1) {
            p.y = -0.1
            p.x = Math.random()
          }
          if (p.x > 1.1) p.x = -0.05
          petals[i].style.transform = `translate3d(${(p.x * bounds.w).toFixed(1)}px, ${(p.y * bounds.h).toFixed(1)}px, 0) rotate(${p.rot.toFixed(1)}deg)`
        }
      }

      gsap.ticker.add(tick)
      return () => {
        gsap.ticker.remove(tick)
        io.disconnect()
        section.removeEventListener('pointermove', onMove)
        section.removeEventListener('pointerleave', onLeave)
        pill.removeEventListener('pointermove', onPillMove)
        pill.removeEventListener('pointerleave', onPillLeave)
        window.removeEventListener('resize', measure)
      }
    },
    { scope: sectionRef },
  )

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      window.clearTimeout(resetTimer.current)
      resetTimer.current = window.setTimeout(() => setCopied(false), 2600)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  const titleLines = [`${profile.firstName} ${profile.middleInitial}`, profile.lastName]

  return (
    <section ref={sectionRef} className="hero" id="top" aria-label="Introduction">
      <div className="hero__sky" aria-hidden="true" />
      {/* Tall screens (phones) get a 540×900 cut of the frame's centre: all they would show anyway, at a third of the size. */}
      <video
        ref={videoRef}
        className="hero__video"
        muted
        loop
        playsInline
        preload="none"
        poster={PORTRAIT ? '/media/spring-hero-poster-portrait.webp' : '/media/spring-hero-poster.webp'}
        aria-hidden="true"
      >
        <source src="/media/spring-hero-portrait.webm" type="video/webm" media={PORTRAIT_QUERY} />
        <source src="/media/spring-hero-portrait.mp4" type="video/mp4" media={PORTRAIT_QUERY} />
        <source src="/media/spring-hero.webm" type="video/webm" />
        <source src="/media/spring-hero.mp4" type="video/mp4" />
      </video>
      <div className="hero__scrim" aria-hidden="true" />
      <div className="hero__petals" aria-hidden="true">
        {Array.from({ length: FALLING_PETALS }, (_, i) => (
          <div key={i} className="hero__petal" ref={(el) => void (petalRefs.current[i] = el)}>
            <Petal />
          </div>
        ))}
      </div>
      <div className="grain" aria-hidden="true" />
      <div className="hero__wind" aria-hidden="true">
        {Array.from({ length: WIND_PETALS }, (_, i) => (
          <div key={i} className="hero__gust" ref={(el) => void (windRefs.current[i] = el)}>
            <Petal />
          </div>
        ))}
      </div>

      <div className="hero__content">
        <span className="hero__eyebrow" data-reveal>
          <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true">
            <g fill="#ffb3c6">
              <circle cx="12" cy="6.5" r="3.2" />
              <circle cx="17.5" cy="10" r="3.2" />
              <circle cx="15.5" cy="16.5" r="3.2" />
              <circle cx="8.5" cy="16.5" r="3.2" />
              <circle cx="6.5" cy="10" r="3.2" />
            </g>
            <circle cx="12" cy="11.5" r="1.8" fill="#fff3c4" />
          </svg>
          <span className="hero__eyebrow-prefix">Portfolio · </span>
          {profile.shortRole}
        </span>

        <h1 ref={titleRef} className="hero__title" aria-label={profile.fullName}>
          {titleLines.map((line) => (
            <span key={line} className="hero__line" aria-hidden="true">
              <SplitLetters text={line} doubleWrap />
            </span>
          ))}
        </h1>

        <p className="hero__summary" data-reveal>
          {profile.summary}
        </p>

        <div className="hero__pill-wrap" data-reveal>
          <div ref={pillRef} className="glass-pill" data-state={copied ? 'success' : 'idle'}>
            <div className="glass-pill__rim" aria-hidden="true" />
            <div className="glass-pill__sheen" aria-hidden="true" />
            <Mail className="glass-pill__icon" size={18} strokeWidth={1.8} aria-hidden="true" />
            <a className="glass-pill__text" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
            <span className="glass-pill__success" aria-hidden={!copied}>
              Email copied to clipboard
            </span>
            <button type="button" className="glass-pill__button" onClick={copyEmail} aria-label={copied ? 'Email copied' : 'Copy email address'}>
              <span className="glass-pill__slot glass-pill__slot--idle" aria-hidden="true">
                <Copy size={15} strokeWidth={2} />
                <span className="glass-pill__label">Copy email</span>
              </span>
              <span className="glass-pill__slot glass-pill__slot--success" aria-hidden="true">
                <Check size={16} strokeWidth={2.4} className="glass-pill__check" />
                <span className="glass-pill__label">Copied</span>
              </span>
            </button>
          </div>
          <span className="sr-only" aria-live="polite">
            {copied ? 'Email address copied' : ''}
          </span>
        </div>

        <p className="hero__meta" data-reveal>
          <span>
            <GraduationCap size={14} strokeWidth={1.8} aria-hidden="true" /> {profile.university}
          </span>
          <span className="hero__dot" aria-hidden="true">
            ·
          </span>
          <span>
            <Microscope size={14} strokeWidth={1.8} aria-hidden="true" /> {researchProjects.length} research{' '}
            {researchProjects.length === 1 ? 'project' : 'projects'}
          </span>
          <span className="hero__dot" aria-hidden="true">
            ·
          </span>
          <span>
            <Award size={14} strokeWidth={1.8} aria-hidden="true" /> {certificateStats.total} courses &amp; certificates
          </span>
          <span className="hero__dot" aria-hidden="true">
            ·
          </span>
          <span>
            <Languages size={14} strokeWidth={1.8} aria-hidden="true" /> {profile.languages.length} languages
          </span>
        </p>

        {/* Last in the column and pushed to the bottom: it sits at the foot of the hero when there is room and
            follows the facts when there is not, so it never covers them. */}
        <button type="button" className="hero__scroll" data-reveal onClick={() => scrollToTarget('research')}>
          <span>Explore research</span>
          <ChevronDown size={16} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      <div className="hero__fade" aria-hidden="true" />
    </section>
  )
}
