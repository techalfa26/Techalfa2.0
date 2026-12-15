import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { EVENT_YEAR, FEST_NAME, ORGANIZER_SHORT, VENUE, VENUE_LABEL } from '../config/event'
import { sponsors } from '../data/sponsors'
import { API_UNAVAILABLE_EVENT } from '../utils/api'
import Navbar from './Navbar'
import KageScene from './KageScene'

const techalfaLogo='/techalfa-logo.webp'

export default function Layout({ children }) {
  const { pathname } = useLocation()
  const [serverToast,setServerToast] = useState('')
  useEffect(()=>{
    let timer
    const handleApiUnavailable=event=>{
      clearTimeout(timer)
      const {error,retryAction}=event.detail
      const message=typeof navigator!=='undefined'&&navigator.onLine===false
        ? "You're offline. Check your connection."
        : error.message || (error.networkUnavailable
          ? 'The API service could not be reached. Check the server and proxy configuration.'
          : 'Something went wrong. Please try again.')
      setServerToast({message,retryAction})
      timer=setTimeout(()=>setServerToast(null),6000)
    }
    window.addEventListener(API_UNAVAILABLE_EVENT,handleApiUnavailable)
    return()=>{
      clearTimeout(timer)
      window.removeEventListener(API_UNAVAILABLE_EVENT,handleApiUnavailable)
    }
  },[])
  useEffect(()=>{
    const main=document.querySelector('.page-main')
    if(!main||window.matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return undefined
    const observed=new WeakSet()
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(!entry.isIntersecting)return
        entry.target.classList.add('is-kage-visible')
        observer.unobserve(entry.target)
      })
    },{rootMargin:'0px 0px -10% 0px',threshold:.04})
    const revealContent=()=>{
      main.querySelectorAll('section, article').forEach(element=>{
        if(observed.has(element)||element.closest('.reference-home'))return
        observed.add(element)
        if(element.tagName==='ARTICLE'&&element.parentElement){
          const cards=Array.from(element.parentElement.children).filter(sibling=>sibling.tagName==='ARTICLE')
          const order=cards.indexOf(element)
          if(order>=0)element.style.setProperty('--kage-reveal-delay',`${Math.min(order,8)*85}ms`)
        }
        element.classList.add('kage-reveal')
        observer.observe(element)
      })
    }
    const mutations=new MutationObserver(revealContent)
    mutations.observe(main,{childList:true,subtree:true})
    revealContent()
    return()=>{
      mutations.disconnect()
      observer.disconnect()
    }
  },[pathname])
  const retryToastAction=()=>{
    const retry=serverToast?.retryAction
    setServerToast(null)
    if(retry) void retry()
  }
  return (
    <div className="cosmic-shell">
      <KageScene/>
      <Navbar/>
      {serverToast&&<div className="server-toast" role="alert"><span>{serverToast.message}</span><div className="server-toast-actions"><button onClick={retryToastAction}>Retry</button><button onClick={()=>setServerToast(null)}>Close</button></div></div>}
      <main className="page-main">{children}</main>
      <footer className="cosmic-footer">
        <NavLink className="footer-brand" to="/">
          <img src={techalfaLogo} alt="" width="32" height="32" loading="lazy" decoding="async" />
          <span>TECHALFA <b>2.0</b></span>
        </NavLink>
        <span>© {EVENT_YEAR} {FEST_NAME} · {VENUE_LABEL} {VENUE} · Organized by {ORGANIZER_SHORT}</span>
        <div className="cosmic-footer-sponsors" aria-label="Sponsors and partners">
          {sponsors.map(sponsor => (
            <a
              key={sponsor.name}
              className={`footer-sponsor-${sponsor.tier}`}
              href={sponsor.website}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${sponsor.name} website`}
            >
              <img src={sponsor.logo} alt={`${sponsor.name} logo`} loading="lazy" decoding="async" />
            </a>
          ))}
        </div>
        {pathname==='/team'&&<NavLink to="/admin" style={{color:'#59645d',fontSize:'.68rem',flex:'0 0 auto'}}>Admin</NavLink>}
        <NavLink to="/rulebook">Hackathon Rulebook</NavLink>
        <NavLink to="/terms">Terms &amp; Conditions</NavLink>
      </footer>
    </div>
  )
}

