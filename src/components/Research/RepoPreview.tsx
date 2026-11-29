import { useEffect, useLayoutEffect, useRef, type MouseEvent as ReactMouseEvent } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUpRight, Lock, X } from 'lucide-react'
import { research } from '../../data/research'
import { gsap, prefersReducedMotion } from '../../lib/gsap'

type Props = { onClose: () => void }

/**
 * Pop-up with a screenshot of the private code repository. Same look as the slide viewer:
 * Esc, the × button or a click outside closes it; Tab stays inside; the page behind does not scroll.
 */
export function RepoPreview({ onClose }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)
  useLayoutEffect(() => {
    onCloseRef.current = onClose
  })
  const shot = research.code.screenshot

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const html = document.documentElement
    const prevOverflow = html.style.overflow
    html.style.overflow = 'hidden'

    const root = rootRef.current
    if (root && !prefersReducedMotion()) {
      gsap.fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.3 })
      gsap.fromTo(
        root.querySelector('.rrepo__img'),
        { y: 18, scale: 0.97, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.45, ease: 'power3.out', delay: 0.05 },
      )
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onCloseRef.current()
        return
      }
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
  }, [])

  const closeOnBackdrop = (e: ReactMouseEvent) => {
    if (e.target === e.currentTarget) onClose()
  }

  return createPortal(
    <div
      ref={rootRef}
      className="rviewer rrepo"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rrepo-title"
      aria-describedby="rrepo-text"
      onClick={closeOnBackdrop}
    >
      <div className="rviewer__bar">
        <p className="rviewer__count">
          <span className="rviewer__group rrepo__pill">
            <Lock size={11} strokeWidth={2.2} aria-hidden="true" />
            {research.code.status}
          </span>
        </p>
        <button ref={closeRef} type="button" className="rviewer__btn rviewer__btn--icon" onClick={onClose} aria-label="Close preview">
          <X size={18} strokeWidth={2} />
        </button>
      </div>

      {/* Same stage and figure as the slide viewer: the screenshot fits the screen on every device. */}
      <div className="rviewer__stage" onClick={closeOnBackdrop}>
        <figure className="rviewer__figure" onClick={closeOnBackdrop}>
          <img
            className="rviewer__img rrepo__img"
            src={shot.src}
            width={shot.width}
            height={shot.height}
            alt={shot.alt}
            decoding="async"
            draggable={false}
          />
        </figure>
      </div>

      <div className="rviewer__caption rrepo__caption">
        <h2 id="rrepo-title" className="rrepo__title">
          {research.name}
        </h2>
        <p id="rrepo-text" className="rviewer__text">
          {shot.caption}
        </p>
        <a
          className="rviewer__btn rrepo__link"
          href={research.code.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${research.code.repo} on GitHub (private repository, opens in a new tab)`}
        >
          <span>{research.code.repo}</span>
          <ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" />
        </a>
      </div>
    </div>,
    document.body,
  )
}
