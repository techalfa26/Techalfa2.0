import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  ClipboardCheck,
  Clock3,
  Globe2,
  GraduationCap,
  Hammer,
  Layers3,
  Network,
  Rocket,
  Sparkles,
  Target,
  Users,
  UsersRound,
  Eye,
  FileText,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { DATES, DOMAIN_COUNT, EDITION, HACKATHON_DURATION_LABEL, HACKATHON_TEAM_MAX, HACKATHON_TEAM_MIN, PRIZE_POOL, VENUE } from '../config/event'
import { domains } from '../data/content'
import './AboutReference.css'

const communityCards = [
  {
    tone: 'blue',
    icon: Globe2,
    title: 'National Reach',
    description: 'A national hackathon bringing student participants together around shared challenges.',
  },
  {
    tone: 'purple',
    icon: Hammer,
    title: 'Builder-First Culture',
    description: 'A 24-hour space for innovation, problem-solving, and technical creativity.',
  },
  {
    tone: 'green',
    icon: Network,
    title: 'Open Collaboration',
    description: 'Teams combine their skills and perspectives to build practical solutions.',
  },
  {
    tone: 'orange',
    icon: GraduationCap,
    title: 'Real-World Solutions',
    description: 'Turn ideas into useful solutions grounded in real-world problems.',
  },
]

const visionMission = [
  {
    tone: 'blue',
    icon: Eye,
    label: 'OUR VISION',
    title: 'Ideas Made to Be Built',
    description: 'Bring student teams together to explore innovation, solve problems, and build real-world solutions.',
    facts: [['FOCUS', 'Real-world solutions'], ['APPROACH', 'Student collaboration']],
  },
  {
    tone: 'purple',
    icon: Target,
    label: 'OUR MISSION',
    title: 'Think Beyond. Build Beyond.',
    description: 'Create a 24-hour national hackathon experience centered on problem-solving and technical creativity.',
    facts: [['FORMAT', '24-hour hackathon'], ['COMMUNITY', 'Team collaboration']],
  },
]

const coreValues = [
  {
    tone: 'coral',
    icon: Zap,
    title: 'Build Over Hype',
    description: 'We value working software, thoughtful craft, and honest problem-solving above buzzwords.',
  },
  {
    tone: 'green',
    icon: UsersRound,
    title: 'Inclusive Collaboration',
    description: 'Teams bring different strengths together and make progress through collaboration.',
  },
  {
    tone: 'orange',
    icon: BadgeCheck,
    title: 'Fair & Transparent',
    description: 'Clear judging rubrics, open track criteria, and merit-driven evaluation for every team.',
  },
]

const overviewCards = [
  {
    tone: 'green',
    icon: Clock3,
    label: 'FORMAT',
    title: '24-Hour Build Cycle',
    description: 'A focused 24-hour build cycle for student teams to turn ideas into working solutions.',
  },
  {
    tone: 'orange',
    icon: Layers3,
    label: 'TRACKS',
    title: `${DOMAIN_COUNT} Focused Domains`,
    description: domains.map((domain) => domain.name).join(', ') + '.',
  },
  {
    tone: 'coral',
    icon: ClipboardCheck,
    label: 'EVALUATION',
    title: 'Craft & Execution Jury',
    description: 'Teams present their solutions to expert judges.',
  },
  {
    tone: 'neutral',
    icon: Users,
    label: 'ELIGIBILITY',
    title: `Teams of ${HACKATHON_TEAM_MIN}–${HACKATHON_TEAM_MAX} Builders`,
    description: 'For student teams across India—bring your squad or form one.',
  },
]

function CommunityCard({ tone, icon: Icon, title, description }) {
  return (
    <article className={`about-community-card tone-${tone}`}>
      <div className="about-icon-box"><Icon aria-hidden="true" /></div>
      <div className="about-card-copy">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </article>
  )
}

function VisionMissionCard({ tone, icon: Icon, label, title, description, facts }) {
  return (
    <article className={`about-purpose-card tone-${tone}`}>
      <div className="about-purpose-main">
        <div className="about-purpose-top">
          <div className="about-icon-box"><Icon aria-hidden="true" /></div>
          <span className="about-purpose-label">{label}</span>
        </div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      <div className="about-purpose-facts">
        {facts.map(([name, value]) => (
          <div key={name}>
            <span>{name}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
    </article>
  )
}

function OverviewCard({ tone, icon: Icon, label, title, description }) {
  return (
    <article className={`about-overview-card tone-${tone}`}>
      <div className="about-overview-top">
        <div className="about-icon-box"><Icon aria-hidden="true" /></div>
        <span>{label}</span>
      </div>
      <div className="about-card-copy">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </article>
  )
}

export default function About({ openRegistration }) {
  return (
    <div className="about-reference-page">
      <section className="about-ref-hero">
        <div className="about-ref-grid-texture" aria-hidden="true" />
        <div className="about-ref-decoration" aria-hidden="true">
          <div className="about-ref-shape about-ref-circle" />
          <div className="about-ref-shape about-ref-orange-shape" />
          <div className="about-ref-shape about-ref-purple-shape" />
          <svg className="about-ref-geometry" viewBox="0 0 280 220" fill="none">
            <circle cx="180" cy="90" r="64" stroke="#2563EB" strokeOpacity=".16" strokeWidth="1.5" />
            <circle cx="180" cy="90" r="92" stroke="#712AE2" strokeOpacity=".12" strokeWidth="1" strokeDasharray="5 5" />
            <rect x="64" y="34" width="18" height="18" rx="5" fill="#EEF0FF" stroke="#2563EB" strokeOpacity=".35" strokeWidth="1.5" />
            <circle cx="96" cy="170" r="5" fill="#006243" fillOpacity=".28" />
            <circle cx="116" cy="170" r="4" fill="#BC0B3B" fillOpacity=".3" />
          </svg>
        </div>
        <div className="about-ref-hero-inner">
          <div className="about-ref-badges">
            <span className="about-ref-badge badge-purple"><Sparkles aria-hidden="true" />About TECHALFA 2.0</span>
            <span className="about-ref-badge badge-coral"><UsersRound aria-hidden="true" />Organized by TechAlfa India</span>
          </div>
          <div className="about-ref-heading">
            <h1>Empowering Student Builders to Think Beyond &amp; Build Beyond</h1>
            <p>Discover the story behind TechAlfa India, our mission to turn campus ideas into working products, and what makes the {EDITION} of our {HACKATHON_DURATION_LABEL} National Hackathon special.</p>
          </div>
          <nav className="about-ref-anchor-links" aria-label="About page sections">
            <a href="#techalfa-india">TechAlfa India</a>
            <a href="#vision-mission">Vision &amp; Mission</a>
            <a href="#event-overview">TechAlfa 2.0 Overview</a>
            <a href="#official-documents">Official Documents</a>
          </nav>
        </div>
      </section>

      <section id="techalfa-india" className="about-community-section">
        <div className="about-ref-container about-community-layout">
          <div className="about-community-intro">
            <span className="about-section-label label-blue">WHO WE ARE</span>
            <h2>A National Hackathon for Student Builders</h2>
            <p>TechAlfa India is the organization behind TECHALFA 2.0, bringing students together around technology, ideas, and collaborative building.</p>
            <p>Through ENVISION, students spend 24 hours exploring innovation and problem-solving, expressing technical creativity, and building real-world solutions as a team.</p>
          </div>
          <div className="about-community-grid">
            {communityCards.map((card) => <CommunityCard key={card.title} {...card} />)}
          </div>
        </div>
      </section>

      <section id="vision-mission" className="about-purpose-section">
        <div className="about-ref-grid-texture about-purpose-texture" aria-hidden="true" />
        <div className="about-ref-container about-purpose-content">
          <div className="about-section-heading">
            <div>
              <span className="about-section-label label-purple">PURPOSE &amp; DIRECTION</span>
              <h2>Our Vision &amp; Mission</h2>
            </div>
            <p>The principles behind ENVISION and the student experience at TECHALFA 2.0.</p>
          </div>
          <div className="about-purpose-grid">
            {visionMission.map((card) => <VisionMissionCard key={card.label} {...card} />)}
          </div>
          <div className="about-values-grid">
            {coreValues.map((value) => <CommunityCard key={value.title} {...value} />)}
          </div>
        </div>
      </section>

      <section id="event-overview" className="about-overview-section">
        <div className="about-ref-container">
          <div className="about-overview-heading">
            <span className="about-section-label label-green">TECHALFA 2.0 · {EDITION.toUpperCase()}</span>
            <h2>Event Overview</h2>
            <p>Everything you need to know about this edition of TechAlfa—format, domains, and rewards.</p>
          </div>
          <div className="about-overview-layout">
            <article className="about-overview-feature">
              <div className="about-feature-main">
                <span className="about-feature-badge"><Rocket aria-hidden="true" />{HACKATHON_DURATION_LABEL.toUpperCase()} NATIONAL HACKATHON</span>
                <h3>{'Think Beyond. Build Beyond.'}</h3>
                <p>ENVISION is a 24-hour national hackathon where student teams collaborate across five domains to build real-world solutions. The event runs {DATES}; the total prize pool is ₹{PRIZE_POOL.toLocaleString('en-IN')}.</p>
              </div>
              <div className="about-feature-bottom">
                <div className="about-feature-facts">
                  <div><span>PRIZE POOL</span><strong>₹{PRIZE_POOL.toLocaleString('en-IN')}</strong></div>
                  <div><span>VENUE</span><strong>{VENUE}</strong></div>
                </div>
                <button type="button" className="about-feature-button" onClick={openRegistration}>
                  <span>Explore Domains &amp; Register</span><ArrowRight aria-hidden="true" />
                </button>
              </div>
            </article>
            <div className="about-overview-cards">
              {overviewCards.map((card) => <OverviewCard key={card.label} {...card} />)}
            </div>
          </div>
        </div>
      </section>

      <section id="official-documents" className="about-official-documents-section">
        <div className="about-ref-container">
          <div className="about-overview-heading">
            <span className="about-section-label label-purple">EVENT POLICIES</span>
            <h2>Official Documents</h2>
            <p>Read the official rules and participation terms for ENVISION – 24-Hour National Hackathon.</p>
          </div>
          <div className="about-official-documents-grid">
            <article className="about-official-document-card tone-blue">
              <div className="about-official-document-icon"><BookOpen aria-hidden="true" /></div>
              <div className="about-official-document-copy">
                <span>ENVISION · 24-HOUR NATIONAL HACKATHON</span>
                <h3>Hackathon Rulebook</h3>
                <p>Eligibility, team formation, domains, evaluation, project rules, conduct and prizes.</p>
              </div>
              <Link className="about-official-document-button" to="/rulebook">
                View Rulebook <ArrowRight aria-hidden="true" />
              </Link>
            </article>
            <article className="about-official-document-card tone-purple">
              <div className="about-official-document-icon"><FileText aria-hidden="true" /></div>
              <div className="about-official-document-copy">
                <span>TECHALFA 2.0 · PARTICIPANT POLICIES</span>
                <h3>Terms &amp; Conditions</h3>
                <p>Registration, payment, participant responsibilities, privacy, intellectual property and dispute resolution.</p>
              </div>
              <Link className="about-official-document-button" to="/terms">
                View Terms &amp; Conditions <ArrowRight aria-hidden="true" />
              </Link>
            </article>
          </div>
        </div>
      </section>
    </div>
  )
}
