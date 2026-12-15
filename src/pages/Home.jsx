import { motion } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BadgeCheck,
  BarChart3,
  BrainCircuit,
  Building2,
  Clock3,
  Code2,
  Compass,
  Handshake,
  Lightbulb,
  MapPin,
  Rocket,
  Smartphone,
  Sparkles,
  Trophy,
  UsersRound,
  WandSparkles,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { HACKATHON_DURATION_LABEL, HACKATHON_FEE, HACKATHON_TEAM_MAX, HACKATHON_TEAM_MIN, PRIZE_POOL, VENUE } from '../config/event'
import { sponsors } from '../data/sponsors'
import './HomeReference.css'

const highlights = [
  { title:'24 Hours of Innovation', description:'A focused, fast-moving sprint to take an idea from first sketch to working prototype.', icon:Clock3, tone:'blue' },
  { title:'National-Level Participation', description:'Meet student builders and perspectives from across India.', icon:Compass, tone:'purple' },
  { title:'Industry Exposure', description:'Connect your work to practical challenges, product thinking, and the world beyond the classroom.', icon:Building2, tone:'coral' },
  { title:'Expert Judging', description:'Present your solution and explain the thinking, craft, and impact behind it.', icon:Award, tone:'orange' },
  { title:'Team Collaboration', description:'Bring different strengths together and make progress as one team.', icon:UsersRound, tone:'green' },
  { title:'Real-World Problem Solving', description:'Build with real needs in mind and turn technology into something useful.', icon:Lightbulb, tone:'blue' },
]

const domains = [
  { title:'AI & Machine Learning', image:'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=85', alt:'Abstract artificial intelligence visualization', icon:BrainCircuit, tone:'purple' },
  { title:'Web Development', image:'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=85', alt:'Laptop displaying a web development workspace', icon:Code2, tone:'blue' },
  { title:'App Development', image:'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=85', alt:'Mobile phone representing app development', icon:Smartphone, tone:'green' },
  { title:'Data Analytics', image:'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=85', alt:'Analytics dashboard with charts and data visualizations', icon:BarChart3, tone:'orange' },
  { title:'Open Innovation', image:'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=85', alt:'Circuit board representing creative technology projects', icon:WandSparkles, tone:'coral' },
]

const reasons = [
  { title:'Showcase Your Skills', description:'Put your ideas, craft, and technical strengths in front of an audience.', icon:Award, tone:'blue' },
  { title:'Build Innovative Projects', description:'Turn an early concept into a thoughtful, working solution.', icon:Rocket, tone:'purple' },
  { title:'Collaborate with Developers', description:'Learn from teammates with different skills and points of view.', icon:Handshake, tone:'green' },
  { title:'Learn New Technologies', description:'Explore tools and approaches through hands-on building.', icon:Sparkles, tone:'orange' },
  { title:'Get Recognised', description:'Share the work your team creates during the hackathon.', icon:Trophy, tone:'coral' },
]

const eventFacts = [
  { label:'24-Hour Hackathon', description:'A full-day build sprint from concept to working solution.', icon:Clock3, tone:'blue' },
  { label:'National-Level Participation', description:'Student developers come together from across India.', icon:Compass, tone:'purple' },
  { label:`Team Size: ${HACKATHON_TEAM_MIN}–${HACKATHON_TEAM_MAX} Members`, description:'Build with a small team and combine your strengths.', icon:UsersRound, tone:'green' },
  { label:`Prize Pool: ₹${PRIZE_POOL.toLocaleString('en-IN')}`, description:'Five awards across main and best-category prizes.', icon:Trophy, tone:'orange' },
  { label:`Venue: ${VENUE}`, description:'Venue information will be shared by the organisers soon.', icon:MapPin, tone:'coral' },
]

const glanceDetails = [
  { label:'The event', value:'TECHALFA 2.0', description:'A national student innovation experience.', icon:Zap },
  { label:'The format', value:`${HACKATHON_DURATION_LABEL} Hackathon`, description:'Collaborate and build within a focused 24-hour sprint.', icon:Clock3 },
  { label:'Teams', value:`${HACKATHON_TEAM_MIN}–${HACKATHON_TEAM_MAX} Members`, description:'Official teams include two to four student participants.', icon:UsersRound },
  { label:'Innovation domains', value:'5 Focus Areas', description:'AI/ML, web, apps, analytics and open innovation.', icon:BrainCircuit },
  { label:'Evaluation', value:'2 Rounds', description:'A structured two-stage review of submitted projects.', icon:Award },
  { label:'Registration', value:`₹${HACKATHON_FEE.toLocaleString('en-IN')} per team`, description:'The official registration fee is charged per team.', icon:BadgeCheck },
]

const prizeAwards = [
  { category:'Main Prize', place:'01', icon:Trophy, tone:'first' },
  { category:'Main Prize', place:'02', icon:Trophy, tone:'second' },
  { category:'Best Category Prize', place:'01', icon:Award, tone:'category' },
  { category:'Best Category Prize', place:'02', icon:Award, tone:'category' },
  { category:'Best Category Prize', place:'03', icon:Award, tone:'category' },
]

function Reveal({ children, className = '', delay = 0 }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity:0, y:22 }}
      whileInView={{ opacity:1, y:0 }}
      viewport={{ once:true, amount:.16 }}
      transition={{ duration:.55, delay, ease:'easeOut' }}
    >
      {children}
    </motion.div>
  )
}

function SectionHeading({ eyebrow, title, emphasis, description, centered = false, id }) {
  return (
    <div className={`home-section-heading${centered ? ' is-centered' : ''}`}>
      <span className="home-section-eyebrow"><i aria-hidden="true" />{eyebrow}</span>
      <h2 id={id}>{title}{emphasis && <> <em>{emphasis}</em></>}</h2>
      {description && <p>{description}</p>}
    </div>
  )
}

function Home() {
  return (
    <div className="reference-home">
      <div className="reference-grid-texture" aria-hidden="true" />
      <div className="reference-decorations" aria-hidden="true">
        <div className="reference-shape reference-circle" />
        <div className="reference-shape reference-square" />
        <div className="reference-shape reference-block" />
        <svg className="reference-geometry" viewBox="0 0 560 520" fill="none">
          <line x1="0" y1="96" x2="480" y2="96" stroke="#DBE1FF" strokeWidth="1" strokeDasharray="4 6" />
          <line x1="56" y1="0" x2="56" y2="480" stroke="#EADDFF" strokeWidth="1" strokeDasharray="4 6" />
          <line x1="0" y1="430" x2="520" y2="430" stroke="#FFDBCE" strokeWidth="1" />
          <circle cx="96" cy="112" r="76" stroke="#2563EB" strokeOpacity=".16" strokeWidth="1.5" />
          <circle cx="96" cy="112" r="108" stroke="#712AE2" strokeOpacity=".12" strokeWidth="1" strokeDasharray="6 6" />
          <rect x="404" y="54" width="22" height="22" rx="6" fill="#EEF0FF" stroke="#2563EB" strokeOpacity=".35" strokeWidth="1.5" />
          <rect x="434" y="68" width="14" height="14" rx="4" fill="#FFEDE7" stroke="#A73A00" strokeOpacity=".35" strokeWidth="1.5" />
          <circle cx="348" cy="430" r="6" fill="#006243" fillOpacity=".25" />
          <circle cx="372" cy="430" r="4" fill="#BC0B3B" fillOpacity=".3" />
          <path d="M24 388 L44 368 L64 388" stroke="#712AE2" strokeOpacity=".28" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      <div className="reference-home-inner">
        <div className="reference-hero-grid">
          <div className="reference-hero-copy">
            <motion.h1
              className="cinematic-home-title"
              initial={{ opacity:0, y:24, scale:.97, filter:'blur(12px)' }}
              animate={{ opacity:1, y:0, scale:1, filter:'blur(0px)' }}
              transition={{ duration:1.15, delay:.18, ease:[.16, 1, .3, 1] }}
            >
              TECHALFA 2.0
            </motion.h1>
          </div>
        </div>
      </div>

      <section className="home-section home-about" id="about-event" aria-labelledby="home-about-title">
        <div className="home-section-inner home-about-layout">
          <Reveal className="home-about-copy">
            <SectionHeading
              eyebrow="The event"
              title="A 24-hour stage"
              emphasis="for bold ideas."
              id="home-about-title"
            />
            <p>
              TECHALFA 2.0 is a 24-hour national hackathon where student developers collaborate to build innovative, real-world solutions. It celebrates innovation, teamwork and creativity, with practical problem-solving at the heart of every build.
            </p>
          </Reveal>
          <Reveal className="home-about-art" delay={.1}>
            <div className="home-about-art-orbit home-orbit-one" />
            <div className="home-about-art-orbit home-orbit-two" />
            <div className="home-about-art-core"><span>24</span><small>HOURS</small></div>
            <span className="home-art-tag art-tag-top"><Sparkles aria-hidden="true" /> THINK</span>
            <span className="home-art-tag art-tag-right"><Code2 aria-hidden="true" /> BUILD</span>
            <span className="home-art-tag art-tag-bottom"><UsersRound aria-hidden="true" /> TOGETHER</span>
            <span className="home-art-spark home-spark-one" />
            <span className="home-art-spark home-spark-two" />
          </Reveal>
        </div>
        <div className="home-event-facts" aria-label="Event highlights">
          {eventFacts.map(({ label, description, icon:Icon, tone }, index) => (
            <Reveal key={label} delay={index * .045}>
              <article className={`home-event-fact-card tone-${tone}`}>
                <span className="home-event-fact-icon"><Icon aria-hidden="true" /></span>
                <h3>{label}</h3>
                <p>{description}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="home-section home-highlights" aria-labelledby="home-highlights-title">
        <div className="home-section-inner">
          <Reveal>
            <SectionHeading
              eyebrow="The experience"
              title="Make every hour"
              emphasis="count."
              id="home-highlights-title"
              description="A focused hackathon experience built around making, collaboration, and clear ideas."
              centered
            />
          </Reveal>
          <div className="home-card-grid home-highlight-grid">
            {highlights.map(({ title, description, icon:Icon, tone }, index) => (
              <Reveal key={title} delay={index * .045}>
                <article className={`home-info-card tone-${tone}`}>
                  <span className="home-card-icon"><Icon aria-hidden="true" /></span>
                  <span className="home-card-index">0{index + 1}</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="home-section home-domains" aria-labelledby="home-domains-title">
        <div className="home-section-inner">
          <Reveal>
            <SectionHeading
              eyebrow="Choose your direction"
              title="Five ways to"
              emphasis="innovate."
              description="Pick a domain that sparks your curiosity—or bring a fresh perspective to Open Innovation."
              id="home-domains-title"
              centered
            />
          </Reveal>
          <div className="home-domain-grid">
            {domains.map(({ title, image, alt, icon:Icon, tone }, index) => (
              <Reveal key={title} delay={index * .05}>
                <article className={`home-domain-card tone-${tone}`}>
                  <img className="home-domain-image" src={image} alt={alt} loading="lazy" decoding="async" />
                  <span className="home-domain-number">0{index + 1}</span>
                  <div className="home-domain-content">
                    <span className="home-domain-icon"><Icon aria-hidden="true" /></span>
                    <h3>{title}</h3>
                    <span className="home-domain-line" />
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="home-prize-section" aria-labelledby="home-prize-title">
        <div className="home-section-inner home-prize-inner">
          <Reveal className="home-prize-copy">
            <span className="home-prize-eyebrow"><Trophy aria-hidden="true" /> A big idea deserves a big stage</span>
            <h2 id="home-prize-title">Build boldly.<br /><em>Be recognised.</em></h2>
            <p>Two Main Prizes and three Best Category Prizes celebrate standout work. Award allocations and category titles will be announced by the organisers.</p>
          </Reveal>
          <Reveal className="home-prize-value" delay={.1}>
            <span className="home-prize-overline">TOTAL PRIZE POOL</span>
            <strong>₹{PRIZE_POOL.toLocaleString('en-IN')}</strong>
            <span className="home-prize-footnote"><Sparkles aria-hidden="true" /> For the hackathon</span>
          </Reveal>
          <div className="home-prize-decoration" aria-hidden="true"><span /><span /><span /></div>
        </div>
        <div className="home-prize-awards">
          {prizeAwards.map(({ category, place, icon:Icon, tone }, index) => (
            <Reveal key={`${category}-${place}`} delay={index * .05}>
              <article className={`home-prize-award home-prize-award-${tone}`}>
                <span className="home-prize-award-icon"><Icon aria-hidden="true" /></span>
                <span className="home-prize-award-place">AWARD {place}</span>
                <h3>{category}</h3>
                <p>Prize details to be announced</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="home-section home-sponsors" aria-labelledby="home-sponsors-title">
        <div className="home-section-inner">
          <Reveal>
            <SectionHeading
              eyebrow="With our partners"
              title="Our sponsors"
              emphasis="& partners."
              description="We’re grateful to the organisations supporting the TECHALFA 2.0 community."
              centered
              id="home-sponsors-title"
            />
          </Reveal>
          <div className="home-sponsor-grid">
            {sponsors.map((sponsor, index) => (
              <Reveal key={sponsor.name} delay={index * .08}>
                <a className={`home-sponsor-card sponsor-${sponsor.tier}`} href={sponsor.website} target="_blank" rel="noopener noreferrer">
                  <span className="home-sponsor-category">{sponsor.category}</span>
                  <span className="home-sponsor-logo">
                    <img src={sponsor.logo} alt={`${sponsor.name} logo`} loading="lazy" />
                  </span>
                  <span className="home-sponsor-name">{sponsor.name}</span>
                  <span className="home-sponsor-link">Visit website <ArrowUpRight aria-hidden="true" /></span>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="home-organizer-section" aria-labelledby="home-organizer-title">
        <div className="home-section-inner home-organizer-inner">
          <Reveal className="home-organizer-logo">
            <img src="/techalfa-logo.webp" alt="TechAlfa India" loading="lazy" />
          </Reveal>
          <Reveal className="home-organizer-copy" delay={.08}>
            <span className="home-section-eyebrow"><i aria-hidden="true" />The people behind the event</span>
            <h2 id="home-organizer-title">Organised by <em>TechAlfa India</em></h2>
            <p>
              TechAlfa India is the organisation behind TECHALFA 2.0, bringing students together to think beyond, solve problems, and build real-world technology solutions.
            </p>
          </Reveal>
          <div className="home-organizer-decoration" aria-hidden="true"><span /><span /></div>
        </div>
      </section>

      <section className="home-section home-why" aria-labelledby="home-why-title">
        <div className="home-section-inner">
          <Reveal>
            <SectionHeading
              eyebrow="Why participate?"
              title="More than"
              emphasis="a weekend."
              description="Make something meaningful, stretch your skills, and share the process with people who love building."
              centered
              id="home-why-title"
            />
          </Reveal>
          <div className="home-reasons-grid">
            {reasons.map(({ title, description, icon:Icon, tone }, index) => (
              <Reveal key={title} delay={index * .055}>
                <article className={`home-reason-card tone-${tone}`}>
                  <span className="home-reason-icon"><Icon aria-hidden="true" /></span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="home-section home-event-info" aria-labelledby="home-event-info-title">
        <div className="home-section-inner">
          <Reveal>
            <SectionHeading
              eyebrow="At a glance"
              title="Event"
              emphasis="information."
              centered
              id="home-event-info-title"
            />
          </Reveal>
          <div className="home-event-info-grid">
            {glanceDetails.map(({ label, value, description, icon:Icon }, index) => (
              <Reveal key={label} delay={index * .04}>
                <article className="home-event-detail">
                  <span className="home-event-detail-icon"><Icon aria-hidden="true" /></span>
                  <span className="home-event-detail-label">{label}</span>
                  <strong>{value}</strong>
                  <p>{description}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="home-cta-section" aria-labelledby="home-cta-title">
        <div className="home-section-inner home-cta-panel">
          <div className="home-cta-geometry" aria-hidden="true"><span /><span /><span /></div>
          <Reveal className="home-cta-content">
            <span className="home-cta-eyebrow"><Zap aria-hidden="true" /> Your next idea starts here</span>
            <h2 id="home-cta-title">Ready to Build Something <em>Extraordinary?</em></h2>
            <p>Bring your curiosity, find your team, and make something that matters.</p>
            <Link className="home-cta-button" to="/register?type=hackathon">
              Register Now <ArrowRight aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  )
}

export default Home
