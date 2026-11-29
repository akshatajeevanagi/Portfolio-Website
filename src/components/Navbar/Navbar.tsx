import { useEffect, useState, type MouseEvent } from 'react'
import { profile } from '../../data/profile'
import { scrollToTarget } from '../../lib/gsap'
import './Navbar.css'

const links = [
  { id: 'research', label: 'Research' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'about', label: 'About' },
]

export function Navbar() {
  const [solid, setSolid] = useState(false)

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > window.innerHeight * 0.6)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (id: string) => (e: MouseEvent) => {
    e.preventDefault()
    scrollToTarget(id === 'top' ? 0 : id)
  }

  const initials = `${profile.firstName[0]}${profile.lastName[0]}`

  return (
    <header className={`nav${solid ? ' nav--solid' : ''}`}>
      <a href="#top" className="nav__brand" onClick={go('top')} aria-label={`${profile.fullName}, back to top`}>
        <span className="nav__mark" aria-hidden="true">
          {initials}
        </span>
        <span className="nav__name">{profile.fullName}</span>
      </a>
      <nav className="nav__links" aria-label="Sections">
        {links.map((l) => (
          <a key={l.id} href={`#${l.id}`} onClick={go(l.id)}>
            {l.label}
          </a>
        ))}
        <a href="#contact" className="nav__cta" onClick={go('contact')}>
          Contact
        </a>
      </nav>
    </header>
  )
}
