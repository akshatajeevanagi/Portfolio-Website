import { memo, type CSSProperties, type Ref } from 'react'
import type { Certificate } from '../../data/certificates'
import { seeded } from '../../lib/math'

type Props = {
  cert: Certificate
  index: number
  cardRef: Ref<HTMLDivElement>
  innerRef: Ref<HTMLDivElement>
  badgeRef: Ref<HTMLDivElement>
  frameRef: Ref<HTMLDivElement>
  onOpen: (index: number) => void
  onHover: (index: number, hovering: boolean) => void
}

/** A hand-painted brush-stroke tag, tinted per certificate. */
function BrushBadge({ color, label }: { color: string; label: string }) {
  return (
    <div className="brush-badge">
      <svg viewBox="0 0 200 40" preserveAspectRatio="none" style={{ filter: `drop-shadow(0 2px 6px ${color}55)` }}>
        <path
          d="M7 9C3 11 1.5 16 2.5 22 3.5 28 6.5 33 12.5 34.5 30 36.5 61 35 100 34 139 33 171 35.5 188.5 32.5 196 31 199 25 198.5 18 198 11.5 193.5 6.5 186 5.5 164 3.5 131 5.5 100 4.5 69 3.5 35 5.5 7 9Z"
          fill={color}
        />
      </svg>
      <span>{label}</span>
    </div>
  )
}

/**
 * Edge-to-edge artwork for a certificate. The title sits in a band at the top,
 * the part of a card that stays visible when cards overlap in the fan and track.
 * Sized with container units, so it scales with whatever box holds it.
 */
export function CardArt({ cert, eager = false }: { cert: Certificate; eager?: boolean }) {
  const Icon = cert.icon
  const doc = cert.document
  return (
    <div className={`card-art${doc ? ' card-art--doc' : ' card-art--cover'}`} style={{ '--accent': cert.accent } as CSSProperties}>
      {doc ? (
        <>
          <img className="card-art__backdrop" src={doc.backdrop} alt="" draggable={false} />
          <div className="card-art__tint" />
        </>
      ) : (
        <div className="card-art__paint" />
      )}

      <div className="card-art__head">
        <span className="card-art__cat">{cert.category}</span>
        <span className="card-art__title">{cert.title}</span>
      </div>

      {doc ? (
        <div className="card-art__doc">
          <img src={doc.thumb} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} />
        </div>
      ) : (
        <div className="card-art__emblem">
          <span className="card-art__ring">
            <Icon strokeWidth={1.4} />
          </span>
        </div>
      )}

      <span className="card-art__issuer">{cert.issuerShort}</span>
      <div className="card-art__light" />
      <div className="card-art__vignette" />
    </div>
  )
}

function CertificateCardBase({ cert, index, cardRef, innerRef, badgeRef, frameRef, onOpen, onHover }: Props) {
  const badgeTilt = ((seeded(index * 13 + 5) - 0.5) * 5).toFixed(2)

  return (
    <div
      ref={cardRef}
      data-card
      role="button"
      tabIndex={0}
      aria-label={`${cert.title}, ${cert.issuerShort}. Open details`}
      className="cert-card"
      style={{ '--accent': cert.accent } as CSSProperties}
      onClick={(e) => {
        e.stopPropagation()
        onOpen(index)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpen(index)
        }
      }}
      onPointerEnter={() => onHover(index, true)}
      onPointerLeave={() => onHover(index, false)}
    >
      <div ref={innerRef} className="cert-card__inner">
        <div ref={frameRef} className="cert-card__frame" aria-hidden="true" />
        <CardArt cert={cert} />
        <div
          ref={badgeRef}
          className="cert-card__badge"
          aria-hidden="true"
          style={{ transform: `translateX(-50%) translateZ(2px) rotate(${badgeTilt}deg)` }}
        >
          <BrushBadge color={cert.accent} label={cert.stat} />
        </div>
      </div>
    </div>
  )
}

/** Memoised: the gallery re-renders as the "now passing" index changes, the cards never need to. */
export const CertificateCard = memo(CertificateCardBase)
