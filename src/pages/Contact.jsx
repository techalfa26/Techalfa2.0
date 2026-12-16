import { useState } from 'react'
import { LoaderCircle, Mail, MapPin, Phone, Send, Zap } from 'lucide-react'
import { DATES, FEST_NAME, HACKATHON_DURATION_LABEL, ORGANIZER_SHORT, VENUE_DISPLAY } from '../config/event'
import { api } from '../utils/api'
import './ContactReference.css'

const contactNumbers = ['8830079798', '8766787283']
const contactEmail = 'techalfa2026@gmail.com'

export default function Contact() {
  const [status, setStatus] = useState('')
  const [statusTone, setStatusTone] = useState('')
  const [loading, setLoading] = useState(false)

  const sendMessage = async (values) => {
    setLoading(true)
    setStatus('Sending…')
    setStatusTone('pending')
    try {
      await api.post('/api/contact', values, { retryAction: () => sendMessage(values) })
      setStatus('Message sent successfully.')
      setStatusTone('success')
    } catch (error) {
      setStatus(error.message || 'Unable to send. Please try again.')
      setStatusTone('error')
    } finally {
      setLoading(false)
    }
  }

  const submit = (event) => {
    event.preventDefault()
    sendMessage(Object.fromEntries(new FormData(event.currentTarget).entries()))
  }

  return (
    <div className="contact-reference-page">
      <section className="contact-reference-hero">
        <div className="contact-reference-grid-texture" aria-hidden="true" />
        <div className="contact-reference-decoration" aria-hidden="true">
          <div className="contact-reference-shape contact-reference-circle" />
          <div className="contact-reference-shape contact-reference-orange" />
          <div className="contact-reference-shape contact-reference-purple" />
          <svg className="contact-reference-geometry" viewBox="0 0 280 220" fill="none">
            <circle cx="180" cy="90" r="64" stroke="#2563EB" strokeOpacity=".16" strokeWidth="1.5" />
            <circle cx="180" cy="90" r="92" stroke="#712AE2" strokeOpacity=".12" strokeWidth="1" strokeDasharray="5 5" />
            <rect x="64" y="34" width="18" height="18" rx="5" fill="#EEF0FF" stroke="#2563EB" strokeOpacity=".35" strokeWidth="1.5" />
            <circle cx="96" cy="170" r="5" fill="#006243" fillOpacity=".28" />
            <circle cx="116" cy="170" r="4" fill="#BC0B3B" fillOpacity=".3" />
          </svg>
        </div>
        <div className="contact-reference-hero-inner">
          <div className="contact-reference-badges">
            <span className="contact-reference-badge badge-blue"><Mail aria-hidden="true" />TECHALFA 2.0 · Contact Us</span>
            <span className="contact-reference-badge badge-green"><Zap aria-hidden="true" />Organized by {ORGANIZER_SHORT}</span>
          </div>
          <div className="contact-reference-heading">
            <h1>Get in Touch</h1>
            <p>Have a question about team registration, event details, or TECHALFA 2.0? Reach out to the organizing team.</p>
          </div>
        </div>
      </section>

      <section className="contact-reference-main">
        <div className="contact-reference-grid-texture contact-reference-main-texture" aria-hidden="true" />
        <div className="contact-reference-layout">
          <div className="contact-reference-details">
            <article className="contact-detail-card tone-blue">
              <span className="contact-detail-icon"><Mail aria-hidden="true" /></span>
              <div>
                <span className="contact-detail-label">EMAIL</span>
                <a className="contact-detail-value" href={`mailto:${contactEmail}`}>{contactEmail}</a>
                <p>General inquiries &amp; team support.</p>
              </div>
            </article>
            <article className="contact-detail-card tone-purple">
              <span className="contact-detail-icon"><Phone aria-hidden="true" /></span>
              <div>
                <span className="contact-detail-label">PHONE</span>
                {contactNumbers.map(number => (
                  <a className="contact-detail-value" href={`tel:+91${number}`} key={number}>+91 {number}</a>
                ))}
                <p>Direct organizer desk for urgent event queries.</p>
              </div>
            </article>
            <article className="contact-detail-card tone-coral">
              <span className="contact-detail-icon"><MapPin aria-hidden="true" /></span>
              <div>
                <span className="contact-detail-label">LOCATION</span>
                <span className="contact-detail-value">{VENUE_DISPLAY}</span>
                <p>{DATES} · {FEST_NAME} — {HACKATHON_DURATION_LABEL} National Hackathon</p>
              </div>
            </article>
          </div>

          <div className="contact-form-column">
            <article className="contact-form-card">
              <div className="contact-form-heading">
                <span>MESSAGE US</span>
                <h2>Send a Message</h2>
                <p>Fill out the form below and our organizing team will get back to you.</p>
              </div>

              <form className="contact-reference-form" onSubmit={submit}>
                <div className="contact-reference-fields">
                  <div className="contact-reference-field">
                    <label htmlFor="contact-name">Name</label>
                    <input id="contact-name" name="name" type="text" autoComplete="name" minLength={2} maxLength={100} required placeholder="Your full name" />
                  </div>
                  <div className="contact-reference-field">
                    <label htmlFor="contact-email">Email</label>
                    <input id="contact-email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
                  </div>
                </div>
                <div className="contact-reference-field">
                  <label htmlFor="contact-subject">Subject</label>
                  <input id="contact-subject" name="subject" type="text" minLength={2} maxLength={180} required placeholder="Team registration, sponsorship, or general question" />
                </div>
                <div className="contact-reference-field">
                  <label htmlFor="contact-message">Message</label>
                  <textarea id="contact-message" name="message" rows={4} minLength={10} maxLength={5000} required placeholder="Write your message here..." />
                </div>

                {status && <div className={`contact-reference-feedback feedback-${statusTone}`} role="status" aria-live="polite">{status}</div>}

                <div className="contact-form-actions">
                  <button type="submit" disabled={loading}>
                    {loading ? <LoaderCircle className="contact-submit-spinner" aria-hidden="true" /> : <Send aria-hidden="true" />}
                    <span>{loading ? 'Sending…' : 'Submit Message'}</span>
                  </button>
                  <span>Organized by {ORGANIZER_SHORT}</span>
                </div>
              </form>
            </article>
          </div>
        </div>
      </section>
    </div>
  )
}
