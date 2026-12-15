import { ArrowRight, Handshake, Zap } from 'lucide-react'
import { HACKATHON_DURATION_LABEL } from '../config/event'
import { sponsors, sponsorsPageContent } from '../data/sponsors'
import './SponsorsReference.css'

function getTierSponsors(tier) {
  return sponsors.filter((sponsor) => sponsor.tier?.toLowerCase() === tier)
}

function SponsorLinkCard({ sponsor, cardClassName, artClassName }) {
  return (
    <a
      className={cardClassName}
      href={sponsor.website}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${sponsor.name}, ${sponsor.category}. Open official website in a new tab`}
    >
      <div className={artClassName}>
        <img className="sponsor-reference-logo" src={sponsor.logo} alt={`${sponsor.name} logo`} />
      </div>
      <div className="sponsors-card-caption">
        <span>{sponsor.name}</span>
        <small>{sponsor.category}</small>
      </div>
    </a>
  )
}

export default function Sponsors() {
  const contactHref = `mailto:${sponsorsPageContent.contactEmail}?subject=${encodeURIComponent(sponsorsPageContent.contactSubject)}`

  return (
    <div className="sponsors-reference-page">
      <section className="sponsors-ref-hero">
        <div className="sponsors-ref-grid-texture" aria-hidden="true" />
        <div className="sponsors-ref-decoration" aria-hidden="true">
          <div className="sponsors-ref-shape sponsors-ref-circle" />
          <div className="sponsors-ref-shape sponsors-ref-orange" />
          <div className="sponsors-ref-shape sponsors-ref-purple" />
          <svg className="sponsors-ref-geometry" viewBox="0 0 280 220" fill="none">
            <circle cx="180" cy="90" r="64" stroke="#2563EB" strokeOpacity=".16" strokeWidth="1.5" />
            <circle cx="180" cy="90" r="92" stroke="#712AE2" strokeOpacity=".12" strokeWidth="1" strokeDasharray="5 5" />
            <rect x="64" y="34" width="18" height="18" rx="5" fill="#EEF0FF" stroke="#2563EB" strokeOpacity=".35" strokeWidth="1.5" />
            <circle cx="96" cy="170" r="5" fill="#006243" fillOpacity=".28" />
            <circle cx="116" cy="170" r="4" fill="#BC0B3B" fillOpacity=".3" />
          </svg>
        </div>
        <div className="sponsors-ref-hero-inner">
          <div className="sponsors-ref-badges">
            <span className="sponsors-ref-badge badge-blue"><Handshake aria-hidden="true" />TECHALFA 2.0 · Sponsors &amp; Partners</span>
            <span className="sponsors-ref-badge badge-green"><Zap aria-hidden="true" />{HACKATHON_DURATION_LABEL} National Hackathon</span>
          </div>
          <div className="sponsors-ref-heading">
            <h1>Powering Student Innovation Together</h1>
            <p>Meet the TECHALFA 2.0 partners: Code For Simples Community as our Community Sponsor and Wide Softech Pvt. Ltd. as our Powered By partner.</p>
          </div>
          <nav className="sponsors-ref-anchor-links" aria-label="Sponsor categories">
            <a href="#powered-by">Powered By</a>
            <a href="#community-sponsor">Community Sponsor</a>
          </nav>
        </div>
      </section>

      <section id="powered-by" className="sponsors-reference-section sponsors-powered-section">
        <div className="sponsors-ref-grid-texture sponsors-powered-texture" aria-hidden="true" />
        <div className="sponsors-ref-container sponsors-section-content">
          <div className="sponsors-section-heading">
            <div>
              <span className="sponsors-section-label label-purple">POWERED BY</span>
              <h2>Powered By</h2>
            </div>
            <p>Wide Softech Pvt. Ltd. · TECHALFA 2.0 Powered By partner.</p>
          </div>
          <div className="sponsors-powered-grid">
            {getTierSponsors('powered-by').map((sponsor) => (
              <SponsorLinkCard
                key={sponsor.name}
                sponsor={sponsor}
                cardClassName="sponsors-powered-card"
                artClassName="sponsors-powered-art"
              />
            ))}
          </div>
        </div>
      </section>
      <section id="community-sponsor" className="sponsors-reference-section">
        <div className="sponsors-ref-container sponsors-section-content">
          <div className="sponsors-section-heading">
            <div>
              <span className="sponsors-section-label label-green">COMMUNITY SPONSOR</span>
              <h2>Community Sponsor</h2>
            </div>
            <p>Code For Simples Community.</p>
          </div>
          <div className="sponsors-community-layout">
            <div className="sponsors-community-grid">
              {getTierSponsors('community').map((sponsor) => (
                <SponsorLinkCard
                  key={sponsor.name}
                  sponsor={sponsor}
                  cardClassName="sponsors-community-slot"
                  artClassName="sponsors-community-art"
                />
              ))}
            </div>
            <article className="sponsors-cta-card">
              <header>
                <span>ORGANISER</span>
                <h3>Connect with TechAlfa India</h3>
              </header>
              <p>For questions about TECHALFA 2.0 partnerships, contact the event organisers.</p>
              <a href={contactHref}>
                <span>Contact the organisers</span><ArrowRight aria-hidden="true" />
              </a>
            </article>
          </div>
        </div>
      </section>
    </div>
  )
}
