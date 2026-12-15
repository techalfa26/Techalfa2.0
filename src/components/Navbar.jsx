import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { TAGLINE } from '../config/event'
import './Navbar.css'

const links = [
  ['/', 'Home'],
  ['/about', 'About'],
  ['/sponsors', 'Sponsors'],
  ['/gallery', 'Gallery'],
  ['/team', 'Team'],
  ['/contact', 'Contact'],
]

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="site-navbar">
      <div className="site-navbar-inner">
        <NavLink className="site-navbar-brand" to="/" onClick={closeMenu} aria-label="TechAlfa 2.0 home">
          <img src="/techalfa-logo.webp" alt="" width="40" height="40" />
          <span>
            <strong>TECHALFA 2.0</strong>
            <small>{TAGLINE}</small>
          </span>
        </NavLink>

        <nav className="site-navbar-links" aria-label="Primary navigation">
          {links.map(([path, label]) => (
            <NavLink key={path} to={path} end={path === '/'}>
              {label}
            </NavLink>
          ))}
        </nav>

        <NavLink className="site-navbar-register" to="/register?type=hackathon">
          Register <span aria-hidden="true">↗</span>
        </NavLink>

        <button
          className="site-navbar-toggle"
          type="button"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="site-mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>

      {menuOpen && (
        <nav id="site-mobile-navigation" className="site-navbar-mobile" aria-label="Mobile navigation">
          {links.map(([path, label]) => (
            <NavLink key={path} to={path} end={path === '/'} onClick={closeMenu}>
              {label}
            </NavLink>
          ))}
          <NavLink className="site-navbar-mobile-register" to="/register?type=hackathon" onClick={closeMenu}>
            Register for the hackathon <span aria-hidden="true">↗</span>
          </NavLink>
        </nav>
      )}
    </header>
  )
}
