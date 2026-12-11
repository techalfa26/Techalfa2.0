import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { House, Info, Handshake, Images, Users, Mail, Bot, Camera, Play, Link, Share2, Globe2, X, Send, Menu, Maximize2, Minimize2, LoaderCircle } from 'lucide-react'
import { socialLinks } from '../config/social'
import { EVENT_YEAR, FEST_NAME, ORGANIZER_SHORT, TAGLINE, VENUE, VENUE_LABEL } from '../config/event'
import { API_UNAVAILABLE_EVENT, api } from '../utils/api'

const techalfaLogo='/techalfa-logo.webp'

const links = [
  [ '/', 'Home', House ], ['/about','About',Info], ['/sponsors','Sponsors',Handshake],
  ['/gallery','Gallery',Images], ['/team','Team',Users], ['/contact','Contact',Mail],
]

export function ChatPanel({ close }) {
  const [messages,setMessages] = useState([{role:'assistant',text:`Welcome to ${FEST_NAME}. Ask me about workshops, ENVISION, registration, venue, or prize pool.`}])
  const [input,setInput] = useState('')
  const [sending,setSending] = useState(false)
  const answerCounter=useRef(0)
  const send = async (text, responseId) => {
    const question=(text||input).trim()
    if(!question||(!responseId&&sending)) return
    const answerId=responseId||`answer-${++answerCounter.current}`
    if(!responseId){
      setMessages(v=>[...v,{role:'user',text:question},{role:'assistant',text:'Connecting…',id:answerId}])
      setInput('')
    }
    setSending(true)
    try {
      const data=await api.post('/api/chat',{message:question},{retryAction:()=>send(question,answerId)})
      setMessages(v=>v.map(message=>message.id===answerId?{...message,text:data.answer||'To Be Announced — contact the coordinator.'}:message))
    } catch {
      setMessages(v=>v.map(message=>message.id===answerId?{...message,text:'To Be Announced — contact the coordinator.'}:message))
    } finally {
      setSending(false)
    }
  }
  return <div className="chat-panel" role="dialog" aria-label="TechAlfa 2.0 chat">  <div className="chat-head"><span><img src={techalfaLogo} alt="" width="30" height="30" decoding="async"/> TECHALFA GUIDE</span><button onClick={close} aria-label="Close chat"><X/></button></div><div className="chat-messages">{messages.map((m,i)=><p className={m.role} key={m.id||i}>{m.text}</p>)}</div><div className="suggestions">{['How to register?','Schedule','Prize pool'].map(s=><button key={s} disabled={sending} onClick={()=>send(s)}>{s}</button>)}</div><form className="chat-form" onSubmit={e=>{e.preventDefault();send()}}><input aria-label="Chat message" value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask ENVISION…"/><button aria-label="Send message" disabled={sending}>{sending?<LoaderCircle className="button-spinner" size={17}/>:<Send size={17}/>}</button></form></div>
}

export default function Layout({ children }) {
  const [chat,setChat] = useState(false)
  const [menu,setMenu] = useState(false)
  const [fullscreen,setFullscreen] = useState(false)
  const [serverToast,setServerToast] = useState('')
  const location=useLocation()
  const navigate=useNavigate()
  useEffect(()=>{
    let timer
    const handleApiUnavailable=event=>{
      clearTimeout(timer)
      const {error,retryAction}=event.detail
      const message=typeof navigator!=='undefined'&&navigator.onLine===false
        ? "You're offline. Check your connection."
        : error.status>=500&&!error.networkUnavailable
          ? 'Something went wrong. Please try again.'
          : 'Server is starting up, please try again in a few seconds.'
      setServerToast({message,retryAction})
      timer=setTimeout(()=>setServerToast(null),6000)
    }
    window.addEventListener(API_UNAVAILABLE_EVENT,handleApiUnavailable)
    return()=>{
      clearTimeout(timer)
      window.removeEventListener(API_UNAVAILABLE_EVENT,handleApiUnavailable)
    }
  },[])
  const toggleFullscreen=async()=>{if(!document.fullscreenElement){await document.documentElement.requestFullscreen?.();setFullscreen(true)}else{await document.exitFullscreen?.();setFullscreen(false)}}
  const retryToastAction=()=>{
    const retry=serverToast?.retryAction
    setServerToast(null)
    if(retry) void retry()
  }
  if(location.pathname.replace(/\/+$/,'')==='/envision') return children
  return (
    <div className="cosmic-shell">
      <div className="cosmos-bg" aria-hidden="true"><div className="nebula"/></div>
      <header className="topbar">
        <NavLink className="brand-cosmic" to="/" aria-label="TechAlfa 2.0 home"><img className="brand-mark" src={techalfaLogo} alt="" width="39" height="39" fetchPriority="high"/><span>TECHALFA 2.0<small>{TAGLINE}</small></span></NavLink>
        <nav className="top-links" aria-label="Primary navigation"><button onClick={()=>navigate('/workshop')}>WORKSHOP</button><button onClick={()=>navigate('/envision')}>ENVISION</button></nav>
        <button className="fullscreen-button" onClick={toggleFullscreen} aria-label={fullscreen?'Exit fullscreen':'Enter fullscreen'}>{fullscreen?<Minimize2/>:<Maximize2/>}</button>
        <button className="mobile-menu" onClick={()=>setMenu(v=>!v)} aria-label="Toggle menu" aria-expanded={menu}><Menu/></button>
      </header>
      {menu&&<div className="mobile-menu-panel">{links.map(([path,label])=> <button key={path} onClick={()=>{setMenu(false);navigate(path)}}>{label}</button>)}<button onClick={()=>{setMenu(false);navigate('/workshop')}}>WORKSHOP</button><button onClick={()=>{setMenu(false);navigate('/envision')}}>ENVISION</button></div>}
      <aside className="left-dock" aria-label="Page navigation">{links.map(([path,label,Icon])=><NavLink key={path} to={path} aria-label={label}><span className="dock-icon"><Icon/></span><span className="dock-label">{label}</span></NavLink>)}</aside>
      <aside className="right-dock" aria-label="Social and chat links">
        <button className="chat-orb" onClick={()=>setChat(v=>!v)} aria-label="Open TechAlfa 2.0 chat"><Bot/></button>
        <div className="social-stack">
          <a href={socialLinks.instagram} aria-label="Instagram"><Camera/></a><a href={socialLinks.youtube} aria-label="YouTube"><Play/></a><a href={socialLinks.linkedin} aria-label="LinkedIn"><Link/></a><a href={socialLinks.facebook} aria-label="Facebook"><Share2/></a><a href={socialLinks.community} aria-label="Community website"><Globe2/></a>
        </div>
      </aside>
      {chat&&<ChatPanel close={()=>setChat(false)}/>}
      {serverToast&&<div className="server-toast" role="alert"><span>{serverToast.message}</span><div className="server-toast-actions"><button onClick={retryToastAction}>Retry</button><button onClick={()=>setServerToast(null)}>Close</button></div></div>}
      <main className="page-main">{children}</main>
      <footer className="cosmic-footer"><img src={techalfaLogo} alt="" width="32" height="32" loading="lazy" decoding="async"/><span>© {EVENT_YEAR} {FEST_NAME} • {VENUE_LABEL} {VENUE} • Organized by {ORGANIZER_SHORT}</span><NavLink to="/terms">TERMS & REFUND POLICY</NavLink></footer>
    </div>
  )
}

