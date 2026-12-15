import { useState } from 'react'
import { LoaderCircle, Search } from 'lucide-react'
import { api } from '../utils/api'

const statusLabels = {
  pending:'Pending Verification',
  verified:'Payment Verified',
  rejected:'Payment Rejected',
}

export default function Status() {
  const [registrationId,setRegistrationId] = useState('')
  const [leaderEmail,setLeaderEmail] = useState('')
  const [transactionId,setTransactionId] = useState('')
  const [registration,setRegistration] = useState(null)
  const [message,setMessage] = useState('')
  const [loading,setLoading] = useState(false)

  const lookup = async id => {
    setLoading(true)
    setMessage('')
    setRegistration(null)
    try {
      const result = await api.post(`/api/registrations/hackathon/${encodeURIComponent(id)}/status`, {
        leaderEmail:leaderEmail.trim(),
        transactionId:transactionId.trim(),
      })
      setRegistration(result)
    } catch (error) {
      setMessage(error.message || 'Unable to look up this registration.')
    } finally {
      setLoading(false)
    }
  }
  const submit = event => {
    event.preventDefault()
    const id = registrationId.trim().toUpperCase()
    if (!/^TA27-[A-Z0-9_-]+$/.test(id)) {
      setRegistration(null)
      setMessage('Enter the Registration ID shown after successful registration.')
      return
    }
    if (!leaderEmail.trim() || !transactionId.trim()) {
      setRegistration(null)
      setMessage('Enter the team leader email and UTR Number used during registration.')
      return
    }
    lookup(id)
  }

  return <section className="utility-page status-page">
    <header className="utility-heading"><span className="eyebrow-cosmic">REGISTRATION SERVICES</span><h1>CHECK <em>STATUS</em></h1><p>Look up your TechAlfa 2.0 registration using its confirmation ID.</p></header>
    <form className="utility-card lookup-form" onSubmit={submit}>
      <label htmlFor="registration-lookup">Registration ID</label>
      <div className="lookup-control"><input id="registration-lookup" autoComplete="off" value={registrationId} onChange={event=>setRegistrationId(event.target.value)} placeholder="TA27-…"/><button className="gold-button" disabled={loading}>{loading?<LoaderCircle className="button-spinner" size={17}/>:<Search size={17}/>} {loading?'CHECKING…':'CHECK STATUS'}</button></div>
      <label htmlFor="registration-leader-email">Team leader email</label>
      <div className="lookup-control"><input id="registration-leader-email" type="email" autoComplete="email" value={leaderEmail} onChange={event=>setLeaderEmail(event.target.value)} required /></div>
      <label htmlFor="registration-transaction-id">UTR Number</label>
      <div className="lookup-control"><input id="registration-transaction-id" autoComplete="off" value={transactionId} onChange={event=>setTransactionId(event.target.value)} required /></div>
      <small>For privacy, verify the registration with the team leader email and payment reference. Only payment status and registration date are returned.</small>
      {message&&<p className="utility-error" role="alert">{message}</p>}
    </form>
    {loading&&<div className="utility-card loading-skeleton" role="status" aria-label="Checking registration"><i/><i/><i/></div>}
    {registration&&<article className="utility-card status-result" aria-live="polite">
      <div className="utility-card-header"><div><span className="eyebrow-cosmic">REGISTRATION FOUND</span><h2>{registration.registrationId}</h2></div><span className={`status-badge ${registration.paymentStatus}`}>{statusLabels[registration.paymentStatus] || registration.paymentStatus}</span></div>
      <dl>
        <div><dt>Registration ID</dt><dd>{registration.registrationId}</dd></div>
        {registration.createdAt&&<div><dt>Submitted</dt><dd>{new Date(registration.createdAt).toLocaleString('en-IN')}</dd></div>}
      </dl>
      <p className="status-note">Only payment status and registration date are shown; team and payment details remain private.</p>
    </article>}
  </section>
}
