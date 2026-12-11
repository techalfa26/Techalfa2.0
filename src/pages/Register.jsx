import { ArrowLeft, ArrowRight, CalendarDays, Cpu } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getRegisterCards, registerComparisons, registerPageCopy } from '../data/register'

const icons={workshop:CalendarDays,hackathon:Cpu}

export default function Register() {
  const location=useLocation()
  const navigate=useNavigate()
  const cards=getRegisterCards()

  return <section className="registration-choice-page page-shell">
    <button className="register-back" type="button" onClick={()=>navigate(location.state?.from||'/',{replace:true})}>
      <ArrowLeft size={17}/>{registerPageCopy.back}
    </button>
    <header className="register-heading">
      <span className="eyebrow-cosmic">TECHALFA 2.0</span>
      <h1>{registerPageCopy.title}</h1>
      <p>{registerPageCopy.subtitle}</p>
    </header>
    <div className="register-card-grid">
      {cards.map(card=>{
        const Icon=icons[card.type]
        return <Link className="register-card" to={`/register?type=${card.type}`} state={{from:'/register'}} key={card.type} aria-label={`${card.title}: ${card.action}`}>
          <div className="register-card-heading"><Icon aria-hidden="true"/><span>{card.tagline}</span></div>
          <h2>{card.title}</h2>
          {card.type==='workshop'?<>
            <p className="register-card-dates">{card.dates} · {card.duration}</p>
            <p>{card.topics.join(' · ')}</p>
            <div className="register-fee"><strong>{card.fee}</strong><span>{card.feeType}</span></div>
            {card.showEarlyBirdNote&&<small className="register-note">{registerPageCopy.earlyBirdNote}</small>}
          </>:<>
            <ul className="register-details">
              <li>{card.dates}</li>
              <li>{card.prizePool} prize pool</li>
              <li>Team size {card.teamSize}</li>
              <li>{card.fee}</li>
              <li>{card.advance}</li>
              <li>{card.eligibility}</li>
            </ul>
          </>}
          <span className="gold-button register-card-action">{card.action}<ArrowRight size={17}/></span>
        </Link>
      })}
    </div>
    <section className="register-compare" aria-labelledby="register-compare-title">
      <h2 id="register-compare-title">{registerPageCopy.compareTitle}</h2>
      <div className="register-compare-grid">{registerComparisons.map(option=><article key={option.title}>
        <h3>{option.title}</h3>
        <ul>{option.lines.map(line=><li key={line}>{line}</li>)}</ul>
      </article>)}</div>
    </section>
    <nav className="register-help-links" aria-label="Registration help">
      <Link to="/status">{registerPageCopy.statusLink}</Link>
      <Link to="/contact">{registerPageCopy.contactLink}</Link>
    </nav>
  </section>
}
