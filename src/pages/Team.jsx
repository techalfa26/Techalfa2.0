import { BadgeCheck, UserRound, UsersRound } from 'lucide-react'
import { teamGroups } from '../data/team'
import './TeamReference.css'

const leadTeam = teamGroups.find((group) => group.title === 'LEAD TEAM').members.slice(0, 2)

function TeamMemberCard({ member, index }) {
  const tone = index === 0 ? 'blue' : 'purple'

  return (
    <article className={`team-reference-card tone-${tone}`}>
      <div className="team-reference-profile">
        <div className={`team-reference-photo tone-${tone}`}>
          {member.photo
            ? <img src={member.photo} alt={member.name} loading="lazy" decoding="async" />
            : <><UserRound aria-hidden="true" /><span>Photo</span></>}
        </div>
        <div className="team-reference-identity">
          <h2>{member.name}</h2>
          <span>{member.role}</span>
        </div>
      </div>
      {member.socials?.length > 0 && (
        <div className="team-reference-socials">
          {member.socials.map(({ label, href }) => (
            <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={`${label} profile for ${member.name}`}>
              {label}
            </a>
          ))}
        </div>
      )}
    </article>
  )
}

export default function Team() {
  return (
    <div className="team-reference-page">
      <section className="team-reference-hero">
        <div className="team-reference-grid-texture" aria-hidden="true" />
        <div className="team-reference-decoration" aria-hidden="true">
          <div className="team-reference-shape team-reference-circle" />
          <div className="team-reference-shape team-reference-orange" />
          <div className="team-reference-shape team-reference-purple" />
          <svg className="team-reference-geometry" viewBox="0 0 280 220" fill="none">
            <circle cx="180" cy="90" r="64" stroke="#2563EB" strokeOpacity=".16" strokeWidth="1.5" />
            <circle cx="180" cy="90" r="92" stroke="#712AE2" strokeOpacity=".12" strokeWidth="1" strokeDasharray="5 5" />
            <rect x="64" y="34" width="18" height="18" rx="5" fill="#EEF0FF" stroke="#2563EB" strokeOpacity=".35" strokeWidth="1.5" />
            <circle cx="96" cy="170" r="5" fill="#006243" fillOpacity=".28" />
            <circle cx="116" cy="170" r="4" fill="#BC0B3B" fillOpacity=".3" />
          </svg>
        </div>
        <div className="team-reference-hero-inner">
          <div className="team-reference-badges">
            <span className="team-reference-badge badge-purple"><UsersRound aria-hidden="true" />TECHALFA 2.0 · Core Team</span>
            <span className="team-reference-badge badge-coral"><BadgeCheck aria-hidden="true" />Organized by TechAlfa India</span>
          </div>
          <div className="team-reference-heading">
            <h1>Meet the Team</h1>
            <p>Meet the people organising TECHALFA 2.0 and bringing the ENVISION 24-hour national hackathon together.</p>
          </div>
        </div>
      </section>

      <section className="team-reference-members">
        <div className="team-reference-grid-texture team-reference-members-texture" aria-hidden="true" />
        <div className="team-reference-cards">
          {leadTeam.map((member, index) => <TeamMemberCard key={member.name} member={member} index={index} />)}
        </div>
      </section>
    </div>
  )
}
