import { useState } from 'react'
import { LoaderCircle, Search } from 'lucide-react'
import { api } from '../utils/api'

const statusLabels = {
  pending:'Payment Verification Pending',
  verified:'Payment Verified',
  rejected:'Payment Rejected',
}

export default function Status() {
  const [registrationId,setRegistrationId] = useState('')
  const [registration,setRegistration] = useState(null)
  const [message,setMessage] = useState('')
  const [loading,setLoading] = useState(false)

  const lookup = async id => {
    setLoading(true)
    setMessage('')
    setRegistration(null)
    try {
      const track = id.startsWith('ENV27-') ? 'envision' : 'workshop'
      setRegistration(await api.get(`/api/registrations/${track}/${encodeURIComponent(id)}`,{retryAction:()=>lookup(id)}))
    } catch (error) {
      setMessage(error.status === 404 ? 'No registration was found for that ID.' : error.message)
    } finally {
      setLoading(false)
    }
  }
  const submit = event => {
    event.preventDefault()
    const id = registrationId.trim().toUpperCase()
    if (!/^(ENV27-\d{6}|TWS27-\d{6})$/.test(id)) {
      setRegistration(null)
      setMessage('Enter an ID in the ENV27-000001 or TWS27-000001 format.')
      return
    }
    lookup(id)
  }

  const person = registration?.leader || registration
  const label = registration?.teamName || registration?.workshop || 'Workshop'

  return <section className="utility-page status-page">
    <header className="utility-heading"><span className="eyebrow-cosmic">REGISTRATION SERVICES</span><h1>CHECK <em>STATUS</em></h1><p>Look up your ENVISION or Workshop registration using its confirmation ID.</p></header>
    <form className="utility-card lookup-form" onSubmit={submit}>
      <label htmlFor="registration-lookup">Registration ID</label>
      <div className="lookup-control"><input id="registration-lookup" autoComplete="off" value={registrationId} onChange={event=>setRegistrationId(event.target.value)} placeholder="ENV27-000001 or TWS27-000001"/><button className="gold-button" disabled={loading}>{loading?<LoaderCircle className="button-spinner" size={17}/>:<Search size={17}/>} {loading?'CHECKING…':'CHECK STATUS'}</button></div>
      <small>Use the ID shown after successful registration.</small>
      {message&&<p className="utility-error" role="alert">{message}</p>}
    </form>
    {loading&&<div className="utility-card loading-skeleton" role="status" aria-label="Checking registration"><i/><i/><i/></div>}
    {registration&&<article className="utility-card status-result" aria-live="polite">
      <div className="utility-card-header"><div><span className="eyebrow-cosmic">REGISTRATION FOUND</span><h2>{label}</h2></div><span className={`status-badge ${registration.paymentStatus}`}>{statusLabels[registration.paymentStatus] || registration.paymentStatus}</span></div>
      <dl>
        <div><dt>Registration ID</dt><dd>{registration.registrationId}</dd></div>
        {registration.teamSize&&<div><dt>Team Size</dt><dd>{registration.teamSize}</dd></div>}
        {person?.name&&<div><dt>{registration.teamName?'Team Leader':'Participant'}</dt><dd>{person.name}</dd></div>}
        {person?.email&&<div><dt>Email</dt><dd>{person.email}</dd></div>}
        {person?.phone&&<div><dt>Phone</dt><dd>{person.phone}</dd></div>}
        {registration.fee&&<div><dt>Fee</dt><dd>₹{registration.fee.toLocaleString('en-IN')}</dd></div>}
        {registration.createdAt&&<div><dt>Submitted</dt><dd>{new Date(registration.createdAt).toLocaleString('en-IN')}</dd></div>}
      </dl>
      <p className="status-note">Payment verification is confirmed by the organizers. This lookup never shows full contact details.</p>
    </article>}
  </section>
}
