import { useState } from 'react'
import { LoaderCircle, Send } from 'lucide-react'
import { LOCATION_NOTE, VENUE_DISPLAY, VENUE_NOTE } from '../config/event'
import { api } from '../utils/api'

export default function Contact(){
  const [status,setStatus]=useState('')
  const [loading,setLoading]=useState(false)
  const sendMessage=async values=>{
    setLoading(true)
    setStatus('Sending…')
    try{
      await api.post('/api/contact',values,{retryAction:()=>sendMessage(values)})
      setStatus('Message sent successfully.')
    }catch{
      setStatus('Unable to send. Please try again.')
    }finally{
      setLoading(false)
    }
  }
  const submit=e=>{
    e.preventDefault()
    sendMessage(Object.fromEntries(new FormData(e.currentTarget).entries()))
  }
  return <div className="inner-page contact-page">
    <section className="parchment-banner"><div className="banner-rod"/><span>OFFICIAL COMMUNICATION</span><h1>CONTACT US</h1><p>Have a question, an idea, or something exciting to discuss? We'd love to hear from you.</p></section>
    <section className="contact-grid">
      <form className="glass-card contact-form" onSubmit={submit}>
        <span className="eyebrow-cosmic">REGISTRY</span><h2>Send a Message</h2>
        <div className="field-row"><label>Name<input name="name" required/></label><label>Email<input name="email" type="email" required/></label></div>
        <label>Subject<input name="subject" required/></label>
        <label>Message<textarea name="message" rows={6} required/></label>
        <button className="gold-button" disabled={loading}>{loading?<><LoaderCircle className="button-spinner"/> SENDING…</>:<>SEND <Send/></>}</button>
        {status&&<p role="status">{status}</p>}
      </form>
      <aside className="glass-card location-card">
        <span className="eyebrow-cosmic">OUR LOCATION</span><h2>Venue</h2><p>{VENUE_DISPLAY}</p>
        <div className="map-placeholder">{LOCATION_NOTE}</div><p>{VENUE_NOTE}</p>
        <h3>Event Coordinator</h3><strong>Lekh Tembhare</strong>
        <a href="tel:+918766787283">8766787283</a><a href="mailto:lekhtembhare@gmail.com">lekhtembhare@gmail.com</a>
      </aside>
    </section>
  </div>
}
