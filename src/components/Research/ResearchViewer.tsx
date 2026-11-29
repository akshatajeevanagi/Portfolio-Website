import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { Slide } from '../../data/research'
import { gsap, prefersReducedMotion } from '../../lib/gsap'

type Props = {
  slides: Slide[]
  index: number
  onIndex: (i: number) => void
  onClose: () => void
}

const SWIPE_PX = 50

/** Full-screen slide show of the research figures: arrows, ← / → keys, swipe, Esc to close. */
export function ResearchViewer({ slides, index, onIndex, onClose }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const swipeX = useRef<number | null>(null)
  const latest = useRef({ index, onIndex, onClose, count: slides.length })
  useLayoutEffect(() => {
    latest.current = { index, onIndex, onClose, count: slides.length }
  })

  const go = useCallback((step: number) => {
    const { index: i, onIndex: set, count } = latest.current
    set((i + step + count) % count)
  }, [])

  // Open: lock the page, focus the dialog, fade in. Close: restore everything.
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const html = document.documentElement
    const prevOverflow = html.style.overflow
    html.style.overflow = 'hidden'

    const root = rootRef.current
    if (root && !prefersReducedMotion()) {
      gsap.fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.3 })
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        latest.current.onClose()
        return
      }
      if (e.key === 'ArrowRight') return go(1)
      if (e.key === 'ArrowLeft') return go(-1)
      if (e.key === 'Home') return latest.current.onIndex(0)
      if (e.key === 'End') return latest.current.onIndex(latest.current.count - 1)
      if (e.key !== 'Tab' || !root) return
      const focusables = root.querySelectorAll<HTMLElement>('a[href], button')
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      html.style.overflow = prevOverflow
      previouslyFocused?.focus?.()
    }
  }, [go])

  // Each new slide eases in; its neighbours are fetched ahead so the next step is instant.
  useEffect(() => {
    const img = rootRef.current?.querySelector('.rviewer__img')
    if (img && !prefersReducedMotion()) {
      gsap.fromTo(img, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' })
    }
    for (const n of [index + 1, index - 1]) {
      const s = slides[(n + slides.length) % slides.length]
      const pre = new Image()
      pre.src = s.src
    }
  }, [index, slides])

  const slide = slides[index]

  return createPortal(
    <div
      ref={rootRef}
      className="rviewer"
      role="dialog"
      aria-modal="true"
      aria-roledescription="slide show"
      aria-label="Research figures"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="rviewer__bar">
        <p className="rviewer__count" aria-live="polite">
          <span className="rviewer__group">{slide.group}</span>
          <span>
            {index + 1} / {slides.length}
          </span>
        </p>
        <div className="rviewer__actions">
          <a className="rviewer__btn" href={slide.src} target="_blank" rel="noopener noreferrer" aria-label="Open this figure full size">

            <ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" />
            <span>Full size</span>
          </a>
          <button ref={closeRef} type="button" className="rviewer__btn rviewer__btn--icon" onClick={onClose} aria-label="Close slides">
            <X size={18} strokeWidth={2} />
          </button>
        </div>
      </div>

      <div
        className="rviewer__stage"
        onPointerDown={(e) => {
          swipeX.current = e.clientX
        }}
        onPointerUp={(e) => {
          if (swipeX.current === null) return
          const dx = e.clientX - swipeX.current
          swipeX.current = null
          if (Math.abs(dx) > SWIPE_PX) go(dx < 0 ? 1 : -1)
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose()
        }}
      >
        <button type="button" className="rviewer__nav rviewer__nav--prev" onClick={() => go(-1)} aria-label="Previous slide">
          <ChevronLeft size={22} strokeWidth={2} />
        </button>
        <figure className="rviewer__figure">
          <img
            key={slide.slug}
            className="rviewer__img"
            src={slide.src}
            width={slide.width}
            height={slide.height}
            alt={slide.title}
            draggable={false}
          />
        </figure>
        <button type="button" className="rviewer__nav rviewer__nav--next" onClick={() => go(1)} aria-label="Next slide">
          <ChevronRight size={22} strokeWidth={2} />
        </button>
      </div>

      <div className="rviewer__caption">
        <p className="rviewer__title">{slide.title}</p>
        <p className="rviewer__text">{slide.caption}</p>
        <div className="rviewer__progress" aria-hidden="true">
          <span style={{ width: `${((index + 1) / slides.length) * 100}%` }} />
        </div>
      </div>
    </div>,
    document.body,
  )
}
