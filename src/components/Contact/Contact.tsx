import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Check, LoaderCircle, Mail, Send } from 'lucide-react'
import { profile } from '../../data/profile'
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/gsap'
import { seeded } from '../../lib/math'
import { usePauseOffscreen } from '../../hooks/usePauseOffscreen'
import { Petal } from '../shared/Petal'
import { SplitLetters } from '../shared/SplitLetters'
import '../shared/glass-pill.css'
import './Contact.css'

type State = 'idle' | 'loading' | 'success'

/**
 * There is no backend: submitting opens the visitor's email app with the
 * message pre-filled, addressed to the email in profile.ts.
 */
export function Contact() {
  const sectionRef = useRef<HTMLElement>(null)
  const pillRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const timers = useRef<number[]>([])
  const [state, setState] = useState<State>('idle')
  usePauseOffscreen(sectionRef)

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])

  useGSAP(
    () => {
      const section = sectionRef.current
      if (!section || prefersReducedMotion()) return
      const tl = gsap.timeline({ scrollTrigger: { trigger: section, start: 'top 70%', once: true } })
      tl.fromTo(
        section.querySelectorAll('[data-letter]'),
        { opacity: 0, x: -20, y: 8, filter: 'blur(10px)' },
        { opacity: 1, x: 0, y: 0, filter: 'blur(0px)', duration: 0.8, ease: 'power3.out', stagger: 0.04 },
      )
      tl.fromTo(
        section.querySelectorAll('[data-reveal]'),
        { opacity: 0, y: 20, filter: 'blur(6px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'power3.out', stagger: 0.12, clearProps: 'filter' },
        0.25,
      )

      const pill = pillRef.current
      if (!pill) return
      const onMove = (e: PointerEvent) => {
        const r = pill.getBoundingClientRect()
        pill.style.setProperty('--sheen-x', `${e.clientX - r.left}px`)
        pill.style.setProperty('--sheen-y', `${e.clientY - r.top}px`)
        pill.dataset.sheen = 'on'
      }
      const onLeave = () => (pill.dataset.sheen = 'off')
      pill.addEventListener('pointermove', onMove)
      pill.addEventListener('pointerleave', onLeave)
      return () => {
        pill.removeEventListener('pointermove', onMove)
        pill.removeEventListener('pointerleave', onLeave)
      }
    },
    { scope: sectionRef },
  )

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (state !== 'idle') return
    const message = inputRef.current?.value.trim() ?? ''
    if (!message) return
    setState('loading')
    timers.current.push(
      window.setTimeout(() => {
        const subject = encodeURIComponent(`Hello ${profile.firstName}`)
        const body = encodeURIComponent(message)
        window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`
        setState('success')
        timers.current.push(
          window.setTimeout(() => {
            setState('idle')
            if (inputRef.current) inputRef.current.value = ''
          }, 4000),
        )
      }, 700),
    )
  }

  return (
    <section ref={sectionRef} id="contact" className="contact" aria-labelledby="contact-title">
      <div className="contact__sky" aria-hidden="true" />
      <div className="contact__petals" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => {
          const size = 12 + seeded(i * 7 + 1) * 14
          const duration = 10 + seeded(i * 3 + 2) * 9
          return (
            <span
              key={i}
              style={{
                left: `${(i / 10) * 100 + seeded(i * 5 + 3) * 8}%`,
                width: size,
                height: size,
                animationDuration: `${duration.toFixed(1)}s`,
                animationDelay: `${(-seeded(i * 11 + 4) * duration).toFixed(1)}s`,
              }}
            >
              <Petal />
            </span>
          )
        })}
      </div>
      <div className="grain" aria-hidden="true" />

      <div className="contact__content">
        <span data-reveal className="contact__eyebrow">
          <Mail size={13} strokeWidth={1.8} aria-hidden="true" /> Contact
        </span>
        <h2 id="contact-title" className="contact__title" aria-label="Let's connect">
          <span aria-hidden="true">
            <SplitLetters text="Let's connect" />
          </span>
        </h2>
        <p data-reveal className="contact__lead">
          Have a question or an opportunity to share? Write a short note and it will open in your email app, addressed to me.
        </p>

        <form data-reveal className="contact__form" onSubmit={onSubmit} aria-label="Send a message">
          <div ref={pillRef} className="glass-pill" data-state={state}>
            <div className="glass-pill__rim" aria-hidden="true" />
            <div className="glass-pill__sheen" aria-hidden="true" />
            <Mail className="glass-pill__icon" size={18} strokeWidth={1.8} aria-hidden="true" />
            <input
              ref={inputRef}
              className="glass-pill__text"
              type="text"
              name="message"
              required
              maxLength={500}
              placeholder="Write a short message…"
              aria-label="Your message"
              autoComplete="off"
            />
            <span className="glass-pill__success" aria-hidden={state !== 'success'}>
              Opening your email app…
            </span>
            <button type="submit" className="glass-pill__button" disabled={state === 'loading'} aria-label="Send message">
              <span className="glass-pill__slot glass-pill__slot--idle" aria-hidden="true">
                <span className="glass-pill__label">Send message</span>
                <Send size={15} strokeWidth={2} />
              </span>
              <span className="glass-pill__slot glass-pill__slot--loading" aria-hidden="true">
                <LoaderCircle size={18} strokeWidth={2.2} className="glass-pill__spinner" />
              </span>
              <span className="glass-pill__slot glass-pill__slot--success" aria-hidden="true">
                <Check size={16} strokeWidth={2.4} className="glass-pill__check" />
                <span className="glass-pill__label">Ready</span>
              </span>
            </button>
          </div>
        </form>

        <p data-reveal className="contact__alt">
          or write directly to <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </p>
      </div>
    </section>
  )
}
