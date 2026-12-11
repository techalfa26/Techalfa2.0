import { useEffect, useState } from 'react'
import {
  ArrowUpRight,
  BarChart3,
  Cpu,
  Globe2,
  Menu,
  Radio,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react'
import './Envision.css'

const heroImage = '/assets/gallery/photo-010.webp'
const missionImage = '/assets/gallery/photo-050.webp'
const prizeImage = '/assets/gallery/photo-020.webp'

const tracks = [
  { title: 'AI & MACHINE LEARNING', description: 'Applied intelligence, autonomous agents, and neural automation.', Icon: Cpu },
  { title: 'WEB DEVELOPMENT', description: 'Scalable full-stack platforms, cloud tools, and real-time interfaces.', Icon: Globe2 },
  { title: 'APP DEVELOPMENT', description: 'Cross-platform mobile experiences built for speed and utility.', Icon: Smartphone },
  { title: 'INTERNET OF THINGS', description: 'Connected sensors, edge hardware, and real-time telemetry.', Icon: Radio },
  { title: 'DATA ANALYTICS', description: 'Data pipelines, predictive insights, and decision systems.', Icon: BarChart3 },
  { title: 'OPEN INNOVATION', description: 'Original engineering solutions across any emerging frontier.', Icon: Sparkles },
]

const eventDetails = [
  ['EVENT DATE', '30–31 JAN 2027'],
  ['DURATION', '24 HOURS'],
  ['TEAM SIZE', '1–5 STUDENTS'],
  ['FEE / TEAM', '₹1,000'],
  ['PRIZE POOL', '₹1,00,000', 'green'],
  ['VENUE', 'TO BE ANNOUNCED', 'red'],
]

const awards = [
  ['4TH PLACE', '₹6,000'],
  ['2ND PLACE', '₹30,000'],
  ['1ST PLACE', '₹50,000', 'winner'],
  ['3RD PLACE', '₹10,000'],
  ['5TH PLACE', '₹4,000'],
]

const timeline = [
  ['30 JAN 2027 • 09:00 AM', 'CHECK-IN & KICKOFF', 'Squad verification, problem statements, and 24-hour sprint launch.', 'green'],
  ['30 JAN 2027 • ROUND 1', 'MENTORING & TOP 40%', 'Overnight build, mentor checkpoints, and Top 40% qualification for Round 2.', 'red'],
  ['31 JAN 2027 • BY 01:00 PM', 'FINALS & PRIZE CEREMONY', 'Final Round 2 demos, jury evaluation, and ₹1,00,000 prize distribution.', 'green'],
]

const galleryImages = [
  ['/assets/gallery/photo-010.webp', 'TechAlfa participant at a workshop with student teams in the background'],
  ['/assets/gallery/photo-080.webp', 'TechAlfa students receiving an award'],
  ['/assets/gallery/photo-100.webp', 'Student teams working together at TechAlfa'],
]

const navigation = [
  ['ABOUT', '#about'],
  ['DOMAINS', '#domains'],
  ['DETAILS', '#details'],
  ['PRIZES', '#prizes'],
  ['TIMELINE', '#timeline'],
  ['GALLERY', '#gallery'],
  ['SPONSORS', '#sponsors'],
]

function SectionLabel({ children, tone = 'green' }) {
  return <span className={`envision-label ${tone}`}>{children}</span>
}

function SectionTitle({ children }) {
  return <h2 className="envision-title">{children}</h2>
}

export default function Envision({ openRegistration }) {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'ENVISION Hackathon — TechAlfa 2.0'
    return () => {
      document.title = previousTitle
    }
  }, [])

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="envision-page">
      <header className="envision-header">
        <div className="envision-header-inner">
          <a className="envision-brand" href="#hero" onClick={closeMenu}>
            <img className="envision-brand-mark" src="/assets/techalfa-mark.webp" alt="TechAlfa mark" width="32" height="32" />
            <span>TECHALFA <b>2.0</b></span>
          </a>
          <nav className="envision-nav" aria-label="ENVISION navigation">
            {navigation.map(([label, href]) => <a href={href} key={href}>{label}</a>)}
          </nav>
          <button className="envision-register envision-header-register" type="button" onClick={openRegistration}>
            REGISTER NOW <ArrowUpRight aria-hidden="true" size={17} />
          </button>
          <button
            className="envision-menu-toggle"
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(open => !open)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
        {menuOpen && (
          <nav className="envision-mobile-nav" aria-label="Mobile ENVISION navigation">
            {navigation.map(([label, href]) => <a href={href} key={href} onClick={closeMenu}>{label}</a>)}
            <button type="button" onClick={() => { closeMenu(); openRegistration() }}>REGISTER NOW</button>
          </nav>
        )}
      </header>

      <main>
        <section className="envision-hero envision-container" id="hero">
          <div className="envision-hero-copy">
            <div className="envision-presented"><span />TECHALFA 2.0 PRESENTS</div>
            <h1 className="envision-hero-title">ENVISION</h1>
            <p className="envision-tagline">THINK BEYOND. <span>BUILD BEYOND.</span></p>
            <p className="envision-hero-description">
              A platform where innovative minds come together to transform bold ideas into extraordinary solutions.
            </p>
            <div className="envision-meta">
              <span>30–31 JAN 2027</span>
              <span>24-HOUR HACKATHON</span>
              <span className="red">VENUE: TO BE ANNOUNCED</span>
            </div>
            <div className="envision-hero-actions">
              <button className="envision-register" type="button" onClick={openRegistration}>REGISTER NOW</button>
              <a className="envision-explore" href="#about">EXPLORE THE HACKATHON</a>
            </div>
          </div>
          <div className="envision-hero-art">
            <div className="envision-hero-image-frame">
              <img src={heroImage} alt="TechAlfa participant at a workshop with student teams in the background" fetchPriority="high" />
              <div className="envision-hero-image-shade" />
              <div className="envision-hero-image-caption"><span>₹1,00,000 PRIZE POOL</span><b>24H</b></div>
            </div>
          </div>
        </section>

        <section className="envision-container envision-about" id="about">
          <div className="envision-about-copy">
            <SectionLabel>01 // THE MISSION</SectionLabel>
            <SectionTitle>BEYOND THE ORDINARY.</SectionTitle>
            <p>ENVISION is the flagship 24-hour national hackathon of TechAlfa 2.0, organized by TechAlfa India. Designed for student builders ready to ship under pressure, squads of 1 to 5 participants collaborate across 10 emerging domains.</p>
            <p className="envision-muted">Teams compete through Round 1 mentoring and evaluation, where the top 40% advance to Round 2 finals for a share of the ₹1,00,000 prize pool.</p>
            <div className="envision-stats">
              <article><strong>10</strong><span>DOMAINS</span></article>
              <article className="red"><strong>TOP 40%</strong><span>TO ROUND 2</span></article>
              <article className="silver"><strong>300+</strong><span>TEAMS</span></article>
            </div>
          </div>
          <div className="envision-mission-image">
            <img src={missionImage} alt="TechAlfa student teams gathered at the event" loading="lazy" />
            <div />
          </div>
        </section>

        <section className="envision-container envision-section" id="domains">
          <div className="envision-section-heading envision-heading-split">
            <div><SectionLabel tone="red">02 // BATTLEGROUNDS</SectionLabel><SectionTitle>HACKATHON DOMAINS</SectionTitle></div>
            <p>6 Featured Tracks <span>•</span> 10 Total Challenge Domains</p>
          </div>
          <div className="envision-track-grid">
            {tracks.map(({ title, description, Icon }, index) => (
              <article className={`envision-track-card ${index % 2 ? 'red' : ''}`} key={title}>
                <div className="envision-track-icon"><span>{String(index + 1).padStart(2, '0')}</span><Icon aria-hidden="true" /></div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="envision-container envision-section envision-details" id="details">
          <div className="envision-section-heading">
            <SectionLabel>03 // MISSION PARAMETERS</SectionLabel>
            <SectionTitle>EVENT DETAILS</SectionTitle>
          </div>
          <div className="envision-detail-grid">
            {eventDetails.map(([label, value, tone]) => (
              <article className={tone || ''} key={label}><span>{label}</span><strong>{value}</strong></article>
            ))}
          </div>
        </section>

        <section className="envision-container envision-prizes" id="prizes">
          <div className="envision-prize-image"><img src={prizeImage} alt="Student receiving recognition at a TechAlfa event" loading="lazy" /></div>
          <div className="envision-prize-content">
            <SectionLabel tone="red">04 // REWARDS</SectionLabel>
            <SectionTitle>₹1,00,000 PRIZE POOL</SectionTitle>
            <div className="envision-awards">
              {awards.map(([place, amount, kind]) => (
                <article className={kind || ''} key={place}><span>{place}</span><strong>{amount}</strong></article>
              ))}
            </div>
          </div>
        </section>

        <section className="envision-container envision-section" id="timeline">
          <div className="envision-section-heading">
            <SectionLabel>05 // SCHEDULE</SectionLabel>
            <SectionTitle>EVENT TIMELINE</SectionTitle>
          </div>
          <div className="envision-timeline">
            {timeline.map(([date, title, description, tone]) => (
              <article className={tone} key={title}>
                <span>{date}</span><h3>{title}</h3><p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="envision-container envision-section" id="gallery">
          <div className="envision-section-heading">
            <SectionLabel tone="red">06 // VISUAL ARCHIVE</SectionLabel>
            <SectionTitle>VISUAL EXPERIENCE</SectionTitle>
          </div>
          <div className="envision-gallery">
            {galleryImages.map(([src, alt]) => (
              <div className="envision-gallery-image" key={alt}><img src={src} alt={alt} loading="lazy" /></div>
            ))}
          </div>
        </section>

        <section className="envision-container envision-sponsors" id="sponsors">
          <div>
            <SectionLabel>07 // PARTNERS &amp; COLLABORATORS</SectionLabel>
            <SectionTitle>SPONSORS — TO BE ANNOUNCED</SectionTitle>
            <p>Our sponsors and community partners will be announced soon.</p>
          </div>
          <a href="mailto:lekhtembhare@gmail.com?subject=Sponsorship%20%2F%20Partnership%20%E2%80%93%20TechAlfa%202.0">
            BECOME A SPONSOR / PARTNER <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </section>
      </main>

      <footer className="envision-footer">
        <div className="envision-container">
          <div className="envision-footer-wordmark">ENVISION</div>
          <div className="envision-footer-columns">
            <section><h2>NAVIGATION</h2><nav>{navigation.filter(([label]) => label !== 'DETAILS' && label !== 'GALLERY').map(([label, href]) => <a href={href} key={href}>{label}</a>)}</nav></section>
            <section><h2>COORDINATOR</h2><p>Lekh Tembhare • 8766787283 • lekhtembhare@gmail.com</p></section>
            <section><h2>SOCIALS</h2><nav>
              <a href="https://www.instagram.com/techalfa_?knvt=MTd5dDRjNWk0bGdwaA==" target="_blank" rel="noopener noreferrer">Instagram</a>
              <a href="https://www.linkedin.com/company/techalfa-india/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
              <a href="https://techalfa.vercel.app/" target="_blank" rel="noopener noreferrer">Website</a>
            </nav></section>
          </div>
          <p className="envision-copyright">© 2027 TechAlfa 2.0 • Venue: To Be Announced • Organized by TechAlfa India</p>
        </div>
      </footer>
    </div>
  )
}
