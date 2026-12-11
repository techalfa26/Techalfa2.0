import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { DATES, EVENT_START_ISO, getWorkshopPrice, HACKATHON_FEE, HACKATHON_TEAM_MAX, HACKATHON_TEAM_MIN, PRIZE_POOL, TAGLINE, VENUE, VENUE_LABEL, WORKSHOP_TOPICS } from '../config/event'
import { useNavigate } from 'react-router-dom'

function LaptopArtwork(){
  return <svg className="hero-laptop-art" width="360" height="280" viewBox="0 0 360 280" fill="none" role="img" aria-label="Stylized laptop illustration">
    <defs>
      <linearGradient id="laptop-screen" x1="86" y1="48" x2="274" y2="214" gradientUnits="userSpaceOnUse">
        <stop stopColor="#5CE1FF" stopOpacity=".16"/>
        <stop offset="1" stopColor="#D7263D" stopOpacity=".04"/>
      </linearGradient>
      <linearGradient id="laptop-edge" x1="42" y1="28" x2="319" y2="249" gradientUnits="userSpaceOnUse">
        <stop stopColor="#5CE1FF"/>
        <stop offset=".58" stopColor="#F2B632"/>
        <stop offset="1" stopColor="#D7263D"/>
      </linearGradient>
    </defs>
    <ellipse cx="180" cy="247" rx="131" ry="12" fill="#5CE1FF" fillOpacity=".08"/>
    <path d="M92 37h176a12 12 0 0 1 12 12v143H80V49a12 12 0 0 1 12-12Z" fill="#0E1424" stroke="url(#laptop-edge)" strokeWidth="2"/>
    <path d="M96 53h168v122H96z" fill="url(#laptop-screen)"/>
    <path d="m125 84 19 18-19 18m37-1 48-36m-48 54h75" stroke="#5CE1FF" strokeLinecap="round" strokeLinejoin="round" strokeOpacity=".78" strokeWidth="3"/>
    <circle cx="180" cy="44" r="2" fill="#5CE1FF"/>
    <path d="M59 199h242l31 31a7 7 0 0 1-5 12H33a7 7 0 0 1-5-12l31-31Z" fill="#0E1424" stroke="url(#laptop-edge)" strokeWidth="2"/>
    <path d="M146 207h68l8 13h-84l8-13Z" fill="#1B2A4A" stroke="#5CE1FF" strokeOpacity=".45"/>
    <path d="M73 234h214" stroke="#F2B632" strokeOpacity=".45"/>
  </svg>
}

function Countdown(){
  const [parts,setParts]=useState(()=>{
    if(!EVENT_START_ISO) return null
    const diff=Math.max(0,new Date(EVENT_START_ISO).getTime()-Date.now())
    return [Math.floor(diff/86400000),Math.floor(diff/3600000)%24,Math.floor(diff/60000)%60,Math.floor(diff/1000)%60]
  })
  useEffect(()=>{
    if(!EVENT_START_ISO)return
    const tick=()=>{const diff=Math.max(0,new Date(EVENT_START_ISO).getTime()-Date.now());setParts([Math.floor(diff/86400000),Math.floor(diff/3600000)%24,Math.floor(diff/60000)%60,Math.floor(diff/1000)%60])}
    tick();const id=setInterval(tick,1000);return()=>clearInterval(id)
  },[])
  if(!parts)return <div className="countdown unconfirmed">DATE TO BE ANNOUNCED</div>
  return <div className="countdown" aria-label="Countdown">{[['DAYS',parts[0]],['HOURS',parts[1]],['MINS',parts[2]],['SECS',parts[3]]].map(([label,value])=><div key={label}><strong key={`${label}-${value}`}>{String(value).padStart(2,'0')}</strong><span>{label}</span></div>)}</div>
}

export default function Home({openRegistration,openHackathonRegistration}){
  const navigate = useNavigate()
  const workshopPrice = getWorkshopPrice()
  return <>
    <section className="home-hero page-shell">
      <div className="home-beams" aria-hidden="true"/>
      <div className="hero-copy-cosmic"><span className="presentation">{DATES.toUpperCase()} • {VENUE_LABEL.toUpperCase()} {VENUE.toUpperCase()}</span><h1 className="visually-hidden">TECHALFA 2.0 2027</h1><div className="hero-title-source" aria-hidden="true"><span>TECHALFA</span><span>2.0 <sup>2027</sup></span></div><p>{TAGLINE}</p><Countdown/><button className="gold-button" onClick={openRegistration}>REGISTER NOW <ArrowRight/></button><div className="stat-chips"><span>3 DAYS</span><span>WORKSHOPS</span><span>24-HOUR HACKATHON</span><span>₹{PRIZE_POOL.toLocaleString('en-IN')} <small>Prize Pool</small></span></div></div>
      <div className="hero-object"><LaptopArtwork/></div>
    </section>
    <section className="home-teasers" aria-label="Featured TechAlfa tracks">
      <header><span className="eyebrow-cosmic">TECHALFA 2.0 · 29–31 JANUARY 2027</span><h2>CHOOSE YOUR <em>CHALLENGE</em></h2></header>
      <div className="teaser-grid">
        <article className="teaser-card workshop-teaser"><div className="teaser-meta"><span>29–30 JAN 2027</span><strong>{workshopPrice===899?'EARLY BIRD':'REGULAR'} ₹{workshopPrice}</strong></div><h3>WORKSHOPS</h3><p>{WORKSHOP_TOPICS.join(' · ')}</p><button className="outline-button" onClick={()=>navigate('/workshop')}>EXPLORE WORKSHOPS <ArrowRight size={17}/></button></article>
        <article className="teaser-card envision-teaser"><div className="teaser-meta"><span>30–31 JAN 2027 · 24 HOURS</span><strong>₹{PRIZE_POOL.toLocaleString('en-IN')} PRIZE POOL</strong></div><h3>ENVISION HACKATHON</h3><p>{HACKATHON_TEAM_MIN}–{HACKATHON_TEAM_MAX} members per team. Top 40% advance to Round 2.</p><button className="gold-button" onClick={openHackathonRegistration}>ENTER ENVISION <ArrowRight size={17}/></button><span className="teaser-fee">₹{HACKATHON_FEE.toLocaleString('en-IN')} PER TEAM</span></article>
      </div>
    </section>
  </>
}
