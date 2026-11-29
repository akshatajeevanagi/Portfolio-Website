import { profile } from '../../data/profile'
import './Footer.css'

const year = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div>
          <p className="footer__name">{profile.fullName}</p>
          <p className="footer__role">
            {profile.role} · {profile.university}
          </p>
        </div>
        <a className="footer__email" href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
      </div>
      <p className="footer__copy">
        © {year} {profile.fullName}
      </p>
    </footer>
  )
}
