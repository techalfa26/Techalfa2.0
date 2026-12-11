import { ArrowRight, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { sponsors, sponsorsPageContent } from '../data/sponsors'

export default function Sponsors(){
  const contactHref=`mailto:${sponsorsPageContent.contactEmail}?subject=${encodeURIComponent(sponsorsPageContent.contactSubject)}`
  return <section className="page-shell sponsors-page"><span className="eyebrow-cosmic">{sponsorsPageContent.eyebrow}</span><h1>{sponsorsPageContent.title} <em>{sponsorsPageContent.emphasis}</em></h1><p>{sponsorsPageContent.description}</p><div className="partner-card"><Star aria-hidden="true"/><span>{sponsorsPageContent.announcement}</span><p>{sponsorsPageContent.announcementDescription}</p><div className="partner-list">{sponsors.map(sponsor=><strong key={sponsor.name}>{sponsor.name}</strong>)}</div></div><div className="page-actions"><Link className="gold-button" to="/envision">{sponsorsPageContent.exploreLabel} <ArrowRight/></Link><a className="outline-button" href={contactHref}>{sponsorsPageContent.contactLabel}</a></div></section>
}
