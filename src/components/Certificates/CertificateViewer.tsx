import { useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUpRight, Download, X } from 'lucide-react'
import type { Certificate } from '../../data/certificates'
import { gsap, prefersReducedMotion } from '../../lib/gsap'

type Props = {
  cert: Certificate
  onClose: () => void
}

/** Full-screen view of a certificate document. */
export function CertificateViewer({ cert, onClose }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)
  useLayoutEffect(() => {
    onCloseRef.current = onClose
  })
  const doc = cert.document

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
        root.querySelector('.viewer__figure'),
        { y: 24, scale: 0.96, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.5, ease: 'power3.out', delay: 0.05 },
      )
    }

    // Escape closes; Tab stays inside the dialog.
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

  if (!doc) return null
  const isPhoto = doc.kind === 'photo'

  return createPortal(
    <div
      ref={rootRef}
      className="viewer"
      role="dialog"
      aria-modal="true"
      aria-label={`${cert.title} ${isPhoto ? 'photo' : 'certificate'}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="viewer__bar">
        <div className="viewer__heading">
          <p className="viewer__title">{cert.title}</p>
          <p className="viewer__issuer">{cert.issuer}</p>
        </div>
        <div className="viewer__actions">
          <a className="viewer__btn" href={doc.file} target="_blank" rel="noopener noreferrer">
            <ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" />
            <span>{isPhoto ? 'Open photo' : 'Open PDF'}</span>
          </a>
          <a className="viewer__btn" href={doc.file} download>
            <Download size={16} strokeWidth={2} aria-hidden="true" />
            <span>Download</span>
          </a>
          <button ref={closeRef} type="button" className="viewer__btn viewer__btn--icon" onClick={onClose} aria-label="Close">
            <X size={18} strokeWidth={2} />
          </button>
        </div>
      </div>
      <figure className="viewer__figure" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <img src={doc.image} width={doc.width} height={doc.height} alt={isPhoto ? `Photo from ${cert.title}, ${cert.issuer}` : `${cert.title} certificate issued by ${cert.issuer}`} />
      </figure>
    </div>,
    document.body,
  )
}
