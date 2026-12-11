import { ArrowRight } from 'lucide-react'
import { aboutContent } from '../data/about'

export default function About({openRegistration}){
  return <div className="inner-page about-page">
    <section className="page-hero"><span className="eyebrow-cosmic">{aboutContent.eyebrow}</span><h1>{aboutContent.headline}<br/><em>{aboutContent.subheadline}</em></h1><p>{aboutContent.introduction}</p><button className="gold-button" onClick={()=>document.getElementById('envision-about')?.scrollIntoView({behavior:'smooth'})}>{aboutContent.explore} <ArrowRight/></button></section>
    <section className="stat-frame">{aboutContent.stats.map(({value,label})=><div key={label}><strong>{value}</strong><span>{label}</span></div>)}</section>
    <section id="envision-about" className="split-section"><div><span className="eyebrow-cosmic">{aboutContent.festivalLabel}</span><h2>{aboutContent.festivalTitle}</h2><p>{aboutContent.festivalDescription}</p></div><div className="framed-image"><div>{aboutContent.festivalLabel}</div><span>{aboutContent.illustrationLabel}</span></div></section>
    <section className="legacy-section"><span className="eyebrow-cosmic">{aboutContent.legacyEyebrow}</span><h2>{aboutContent.legacyTitle} <em>{aboutContent.legacyEmphasis}</em></h2><p>{aboutContent.legacyDescription}</p><div className="chips">{aboutContent.tags.map(tag=><span key={tag}>{tag}</span>)}</div></section>
    <section className="vision-grid"><article><span>01</span><h2>{aboutContent.visionLabel}</h2><p>{aboutContent.visionDescription}</p></article><article><span>02</span><h2>{aboutContent.missionLabel}</h2><p>{aboutContent.missionDescription}</p></article></section>
    <section className="final-cta"><span>{aboutContent.finalEyebrow}</span><h2><em>{aboutContent.finalTitle}</em></h2><button className="gold-button" onClick={openRegistration}>{aboutContent.register} <ArrowRight/></button></section>
  </div>
}
