import type { CSSProperties } from 'react'
import { ArrowLeft, Download, Eye } from 'lucide-react'
import type { Certificate } from '../../data/certificates'

type Props = {
  cert: Certificate
  onView: () => void
  onClose: () => void
}

function Chips({ label, items }: { label: string; items?: string[] }) {
  if (!items || items.length === 0) return null
  return (
    <div data-panel-item className="cert-detail__group">
      <p className="cert-detail__label">{label}</p>
      <ul className="cert-detail__chips">
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  )
}

/** The panel that slides in beside a selected certificate. */
export function CertificateDetail({ cert, onView, onClose }: Props) {
  const doc = cert.document

  return (
    <div className="cert-detail" style={{ '--accent': cert.accent } as CSSProperties}>
      {/* First in the panel and sticky, so it stays in reach however far the details scroll. */}
      <div className="cert-detail__top">
        <button data-panel-item type="button" className="cert-detail__back" onClick={onClose}>
          <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
          Back to collection
        </button>
      </div>

      <p data-panel-item className="cert-detail__format">
        {cert.format}
      </p>
      <h3 data-panel-item className="cert-detail__title">
        {cert.title}
      </h3>
      <p data-panel-item className="cert-detail__issuer">
        by {cert.issuer}
      </p>

      <div data-panel-item className="cert-detail__stat">
        <span className="cert-detail__stat-value">{cert.stat}</span>
        <span className="cert-detail__stat-note">{cert.statNote}</span>
      </div>

      <p data-panel-item className="cert-detail__desc">
        {cert.description}
      </p>

      <Chips label="Covers" items={cert.topics} />
      <Chips label="Recognition" items={cert.recognition} />

      {cert.credentialId && (
        <p data-panel-item className="cert-detail__id">
          Certificate ID <code>{cert.credentialId}</code>
        </p>
      )}

      {/* Only certificates with a PDF or photo get buttons; the rest simply show their details. */}
      {doc && (
        <div data-panel-item className="cert-detail__actions">
          <button type="button" className="cert-detail__cta" onClick={onView}>
            <Eye size={15} strokeWidth={2} aria-hidden="true" />
            {doc.kind === 'photo' ? 'View photo' : 'View certificate'}
          </button>
          <a className="cert-detail__download" href={doc.file} download>
            <Download size={15} strokeWidth={2} aria-hidden="true" />
            Download
          </a>
        </div>
      )}

      {cert.excerpt && (
        <blockquote data-panel-item className="cert-detail__quote">
          “{cert.excerpt}”<footer>— From the certificate</footer>
        </blockquote>
      )}
    </div>
  )
}
