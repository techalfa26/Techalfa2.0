import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, CreditCard, LoaderCircle, QrCode, ShieldCheck, UserRound, Users, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { FEST_NAME, HACKATHON_DURATION_LABEL, HACKATHON_FEE } from '../config/event'
import { api } from '../utils/api'
import '../pages/RegistrationReference.css'

const draftKey = 'techalfa-registration-draft-v1'
const yearOptions = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate']
const steps = [
  { label: 'Team', title: 'Team Details', tone: 'blue', icon: Users },
  { label: 'Leader', title: 'Team Leader Details', tone: 'purple', icon: UserRound },
  { label: 'Members', title: 'Team Members Details', tone: 'green', icon: Users },
  { label: 'Payment', title: 'Payment Details', tone: 'orange', icon: CreditCard },
  { label: 'Confirm', title: 'Confirmation & Declaration', tone: 'coral', icon: ShieldCheck },
]

const blankMember = () => ({ name: '', email: '', phone: '', branch: '', year: '' })
const blankForm = () => ({
  teamName: '',
  teamSize: '2',
  college: '',
  leader: { name: '', email: '', phone: '', branch: '', year: '', address: '' },
  members: [blankMember()],
  transactionId: '',
  termsAccepted: false,
  accuracyConfirmed: false,
})

const isString = value => typeof value === 'string'

function readDraft() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(draftKey) || 'null')
    if (saved?.data?.leader && Array.isArray(saved.data.members)) {
      const empty = blankForm()
      const requestedSize = Number(saved.data.teamSize) || saved.data.members.length + 1
      const teamSize = String(Math.min(4, Math.max(2, requestedSize)))
      const members = saved.data.members.slice(0, Number(teamSize) - 1).map(member => ({
        name: isString(member?.name) ? member.name : '',
        email: isString(member?.email) ? member.email : '',
        phone: isString(member?.phone) ? member.phone : '',
        branch: isString(member?.branch) ? member.branch : '',
        year: isString(member?.year) ? member.year : '',
      }))
      while (members.length < Number(teamSize) - 1) members.push(blankMember())

      return {
        data: {
          ...empty,
          teamName: isString(saved.data.teamName) ? saved.data.teamName : '',
          teamSize,
          college: isString(saved.data.college)
            ? saved.data.college
            : isString(saved.data.leader.college) ? saved.data.leader.college : '',
          leader: Object.fromEntries(Object.keys(empty.leader).map(key => [
            key,
            isString(saved.data.leader[key]) ? saved.data.leader[key] : '',
          ])),
          members,
          transactionId: isString(saved.data.transactionId) ? saved.data.transactionId : '',
          termsAccepted: saved.data.termsAccepted === true,
          accuracyConfirmed: saved.data.accuracyConfirmed === true,
        },
        step: Math.min(5, Math.max(1, Number.isInteger(saved.step) ? saved.step : 1)),
      }
    }
  } catch (error) {
    console.error('Unable to read the saved registration draft:', error)
    try {
      window.localStorage.removeItem(draftKey)
    } catch (removeError) {
      console.error('Unable to clear the invalid registration draft:', removeError)
    }
  }
  return { data: blankForm(), step: 1 }
}

function hasFormInput(data) {
  return Boolean(
    data.teamName.trim()
    || data.college.trim()
    || Object.values(data.leader).some(value => value.trim())
    || data.members.some(member => Object.values(member).some(value => value.trim()))
    || data.transactionId.trim()
    || data.termsAccepted
    || data.accuracyConfirmed,
  )
}

function removeSavedDraft() {
  try {
    window.localStorage.removeItem(draftKey)
  } catch (error) {
    console.error('Unable to clear the registration draft:', error)
  }
}

function FormField({
  id,
  name,
  label,
  value,
  onChange,
  type = 'text',
  error,
  errorKey = name,
  as = 'input',
  className = '',
  children,
  ...props
}) {
  const errorId = `${id}-error`
  return (
    <div className={`registration-field ${className}`} data-field={errorKey}>
      <label htmlFor={id}>{label}</label>
      {as === 'select' ? (
        <select
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          {...props}
        >
          {children}
        </select>
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          {...props}
        />
      )}
      {error && <span id={errorId} role="alert">{error}</span>}
    </div>
  )
}

function ReviewItem({ label, value, strong = false, wide = false }) {
  return (
    <div className={`registration-review-item${wide ? ' review-wide' : ''}`}>
      <p className="registration-review-label">{label}</p>
      <p className={`registration-review-value${strong ? ' strong' : ''}`}>{value || '—'}</p>
    </div>
  )
}

export default function RegistrationWizard() {
  const [savedDraft] = useState(readDraft)
  const [step, setStep] = useState(savedDraft.step)
  const [data, setData] = useState(savedDraft.data)
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(null)
  const submissionLock = useRef(false)

  useEffect(() => {
    const previousTitle = document.title
    document.title = `Register — ${FEST_NAME.toUpperCase()} | ${HACKATHON_DURATION_LABEL} National Hackathon`
    return () => { document.title = previousTitle }
  }, [])

  useEffect(() => {
    if (success) return
    try {
      if (hasFormInput(data) || step > 1) window.localStorage.setItem(draftKey, JSON.stringify({ data, step }))
      else window.localStorage.removeItem(draftKey)
    } catch (error) {
      console.error('Unable to save the registration draft:', error)
    }
  }, [data, step, success])

  const updateValue = (event) => {
    const { name, value } = event.target
    setData(current => ({ ...current, [name]: value }))
    setErrors(current => ({ ...current, [name]: undefined }))
  }

  const updateLeader = (event) => {
    const { name, value } = event.target
    setData(current => ({ ...current, leader: { ...current.leader, [name]: value } }))
    setErrors(current => ({ ...current, [`leader.${name}`]: undefined }))
  }

  const updateMember = (index, event) => {
    const { name, value } = event.target
    setData(current => ({
      ...current,
      members: current.members.map((member, memberIndex) => memberIndex === index
        ? { ...member, [name]: value }
        : member),
    }))
    setErrors(current => ({ ...current, [`members.${index}.${name}`]: undefined, members: undefined }))
  }

  const updateTeamSize = (event) => {
    const teamSize = Number(event.target.value)
    setData(current => ({
      ...current,
      teamSize: String(teamSize),
      members: Array.from({ length: teamSize - 1 }, (_, index) => current.members[index] || blankMember()),
    }))
    setErrors(current => ({ ...current, teamSize: undefined, members: undefined }))
  }

  const validateStep = (currentStep) => {
    const nextErrors = {}
    const required = (key, value, label) => {
      if (!String(value || '').trim()) nextErrors[key] = `${label} is required.`
    }
    const validEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
    const validPhone = value => /^[6-9]\d{9}$/.test(value.trim())

    if (currentStep === 1) {
      required('teamName', data.teamName, 'Team name')
      if (data.teamName.trim() && (data.teamName.trim().length < 3 || data.teamName.trim().length > 40)) {
        nextErrors.teamName = 'Team name must be 3–40 characters.'
      }
      if (!['2', '3', '4'].includes(data.teamSize)) nextErrors.teamSize = 'Choose a team size from 2 to 4.'
      required('college', data.college, 'College or university')
      if (data.college.trim().length > 160) nextErrors.college = 'College or university must be 160 characters or fewer.'
    }

    if (currentStep === 2) {
      for (const [key, label, maxLength] of [
        ['name', 'Full name', 100],
        ['email', 'Email address', 254],
        ['phone', 'Mobile number', 10],
        ['branch', 'Branch or department', 100],
        ['year', 'Year of study', 40],
      ]) {
        required(`leader.${key}`, data.leader[key], label)
        if (data.leader[key].length > maxLength) nextErrors[`leader.${key}`] = `${label} must be ${maxLength} characters or fewer.`
      }
      if (data.leader.email.trim() && !validEmail(data.leader.email)) nextErrors['leader.email'] = 'Enter a valid email address.'
      if (data.leader.phone.trim() && !validPhone(data.leader.phone)) nextErrors['leader.phone'] = 'Enter a valid 10-digit Indian mobile number.'
      if (data.leader.year && !yearOptions.includes(data.leader.year)) nextErrors['leader.year'] = 'Select a valid year of study.'
    }

    if (currentStep === 3) {
      if (data.members.length !== Number(data.teamSize) - 1) nextErrors.members = 'Team member details must match the selected team size.'
      data.members.forEach((member, index) => {
        for (const [key, label, maxLength] of [
          ['name', 'Full name', 100],
          ['email', 'Email address', 254],
          ['phone', 'Mobile number', 10],
          ['branch', 'Branch or department', 100],
          ['year', 'Year of study', 40],
        ]) {
          required(`members.${index}.${key}`, member[key], `${label} for member ${index + 2}`)
          if (member[key].length > maxLength) nextErrors[`members.${index}.${key}`] = `${label} must be ${maxLength} characters or fewer.`
        }
        if (member.email.trim() && !validEmail(member.email)) nextErrors[`members.${index}.email`] = 'Enter a valid email address.'
        if (member.phone.trim() && !validPhone(member.phone)) nextErrors[`members.${index}.phone`] = 'Enter a valid 10-digit Indian mobile number.'
        if (member.year && !yearOptions.includes(member.year)) nextErrors[`members.${index}.year`] = 'Select a valid year of study.'
      })

      const people = [data.leader, ...data.members]
      for (const key of ['email', 'phone']) {
        const values = people.map(person => person[key].trim().toLowerCase()).filter(Boolean)
        if (new Set(values).size !== values.length) {
          nextErrors.members = `Team ${key === 'email' ? 'email addresses' : 'mobile numbers'} must be unique.`
        }
      }
    }

    if (currentStep === 4) {
      required('transactionId', data.transactionId, 'UTR Number')
      if (data.transactionId.trim() && !/^[A-Za-z0-9]{8,25}$/.test(data.transactionId.trim())) {
        nextErrors.transactionId = 'Enter 8–25 letters or numbers.'
      }
    }

    if (currentStep === 5) {
      if (!data.termsAccepted) nextErrors.termsAccepted = 'Accept the Terms and Conditions to continue.'
      if (!data.accuracyConfirmed) nextErrors.accuracyConfirmed = 'Confirm that the submitted details are accurate.'
    }

    setErrors(nextErrors)
    const firstError = Object.keys(nextErrors)[0]
    if (firstError) {
      requestAnimationFrame(() => {
        const element = document.querySelector(`[data-field="${firstError}"]`)
        element?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        element?.querySelector('input, select, textarea, button')?.focus()
      })
      return false
    }
    return true
  }

  const moveNext = () => {
    setApiError('')
    if (validateStep(step)) setStep(current => Math.min(5, current + 1))
  }

  const movePrevious = () => {
    setApiError('')
    setStep(current => Math.max(1, current - 1))
  }

  const submit = async () => {
    if (submissionLock.current) return
    for (let currentStep = 1; currentStep <= 5; currentStep += 1) {
      if (!validateStep(currentStep)) {
        setStep(currentStep)
        return
      }
    }

    submissionLock.current = true
    setLoading(true)
    setApiError('')
    try {
      const payload = {
        leader: {
          ...Object.fromEntries(Object.entries(data.leader).map(([key, value]) => [key, value.trim()])),
          college: data.college.trim(),
        },
        teamName: data.teamName.trim(),
        teamSize: Number(data.teamSize),
        members: data.members.map(member => Object.fromEntries(
          Object.entries(member).map(([key, value]) => [key, value.trim()]),
        )),
        transactionId: data.transactionId.trim(),
        termsAccepted: data.termsAccepted,
        accuracyConfirmed: data.accuracyConfirmed,
      }
      const { registrationId } = await api.post('/api/registrations/hackathon', payload, { timeout:60_000 })
      removeSavedDraft()
      setSuccess({
        registrationId,
        teamName: data.teamName.trim(),
        teamSize: Number(data.teamSize),
        college: data.college.trim(),
        leaderName: data.leader.name.trim(),
        leaderEmail: data.leader.email.trim(),
        paymentStatus: 'Pending Verification',
      })
    } catch (error) {
      if (Array.isArray(error.fields) && error.fields.length) {
        const nextErrors = Object.fromEntries(error.fields.map(field => {
          const key = field.field === 'leader.college' ? 'college' : field.field
          return [key, field.message]
        }))
        setErrors(nextErrors)
        const firstField = error.fields[0].field
        if (firstField === 'teamName' || firstField === 'teamSize' || firstField === 'leader.college') setStep(1)
        else if (firstField.startsWith('leader.')) setStep(2)
        else if (firstField.startsWith('members')) setStep(3)
        else if (firstField === 'transactionId') setStep(4)
        else setStep(5)
      }
      setApiError(error.message || 'The registration could not be saved. Your draft is saved; please try again.')
    } finally {
      submissionLock.current = false
      setLoading(false)
    }
  }

  const currentStep = steps[step - 1]
  const StepIcon = currentStep.icon

  return (
    <div className="registration-reference-page">
      <section className="registration-reference-hero">
        <div className="registration-reference-grid-texture" aria-hidden="true" />
        <div className="registration-reference-decor" aria-hidden="true">
          <div className="registration-reference-shape registration-reference-circle" />
          <div className="registration-reference-shape registration-reference-orange" />
          <div className="registration-reference-shape registration-reference-purple" />
          <svg className="registration-reference-geometry" viewBox="0 0 280 220" fill="none">
            <circle cx="180" cy="90" r="64" stroke="#2563EB" strokeOpacity=".16" strokeWidth="1.5" />
            <circle cx="180" cy="90" r="92" stroke="#712AE2" strokeOpacity=".12" strokeWidth="1" strokeDasharray="5 5" />
            <rect x="64" y="34" width="18" height="18" rx="5" fill="#EEF0FF" stroke="#2563EB" strokeOpacity=".35" strokeWidth="1.5" />
            <circle cx="96" cy="170" r="5" fill="#006243" fillOpacity=".28" />
            <circle cx="116" cy="170" r="4" fill="#BC0B3B" fillOpacity=".3" />
          </svg>
        </div>
        <div className="registration-reference-hero-inner">
          <div className="registration-reference-badges">
            <span className="registration-reference-badge badge-blue"><Users aria-hidden="true" />{FEST_NAME} · Team Registration</span>
            <span className="registration-reference-badge badge-green"><Zap aria-hidden="true" />{HACKATHON_DURATION_LABEL} National Hackathon</span>
          </div>
          <div className="registration-reference-heading">
            <h1>Register Your Team</h1>
            <p>Complete the five steps below to register your squad of 2 to 4 builders for {FEST_NAME}.</p>
          </div>
        </div>
      </section>

      <section className="registration-reference-main">
        <div className="registration-reference-grid-texture registration-reference-main-texture" aria-hidden="true" />
        <div className="registration-reference-content">
          {!success ? (
            <>
              <nav className="registration-progress" aria-label="Registration Progress">
                <ol>
                  {steps.map((item, index) => (
                    <li
                      key={item.label}
                      className={index + 1 < step ? 'complete' : index + 1 === step ? 'active' : ''}
                      aria-current={index + 1 === step ? 'step' : undefined}
                    >
                      <span className="registration-step-dot">{index + 1 < step ? <Check aria-hidden="true" size={16} /> : index + 1}</span>
                      <span className="registration-step-label">{item.label}</span>
                    </li>
                  ))}
                </ol>
              </nav>

              <form className="registration-reference-card" noValidate onSubmit={event => event.preventDefault()}>
                {apiError && <p className="registration-api-error" role="alert">{apiError}</p>}

                <div className={`registration-step-heading tone-${currentStep.tone}`}>
                  <span className="registration-step-icon"><StepIcon aria-hidden="true" /></span>
                  <div className="registration-step-title-wrap">
                    <h2>{currentStep.title}</h2>
                    <p>{[
                      'Basic information about your team and institution.',
                      'Primary point of contact for all hackathon updates.',
                      'Add details for each additional member based on your selected team size.',
                      'Enter your payment reference. The organizers will verify your payment.',
                      'Review your registration summary and confirm your submission.',
                    ][step - 1]}</p>
                  </div>
                </div>

                {step === 1 && (
                  <div className="registration-fields">
                    <FormField
                      id="registration-team-name"
                      name="teamName"
                      label="Team Name"
                      value={data.teamName}
                      onChange={updateValue}
                      error={errors.teamName}
                      minLength={3}
                      maxLength={40}
                      placeholder="Enter your team name"
                    />
                    <FormField
                      id="registration-team-size"
                      name="teamSize"
                      label="Team Size (2–4 Members)"
                      value={data.teamSize}
                      onChange={updateTeamSize}
                      error={errors.teamSize}
                      as="select"
                      className="registration-team-size-options"
                      errorKey="teamSize"
                    >
                      <option value="2">2 Members (Leader + 1 Member)</option>
                      <option value="3">3 Members (Leader + 2 Members)</option>
                      <option value="4">4 Members (Leader + 3 Members)</option>
                    </FormField>
                    <FormField
                      id="registration-college"
                      name="college"
                      label="College / University Name"
                      value={data.college}
                      onChange={updateValue}
                      error={errors.college}
                      maxLength={160}
                      placeholder="Enter your college or university name"
                      className="field-wide"
                    />
                  </div>
                )}

                {step === 2 && (
                  <div className="registration-fields">
                    <FormField
                      id="registration-leader-name"
                      name="name"
                      label="Full Name"
                      value={data.leader.name}
                      onChange={updateLeader}
                      error={errors['leader.name']}
                      errorKey="leader.name"
                      maxLength={100}
                      autoComplete="name"
                      placeholder="Team leader full name"
                    />
                    <FormField
                      id="registration-leader-email"
                      name="email"
                      label="Email"
                      type="email"
                      value={data.leader.email}
                      onChange={updateLeader}
                      error={errors['leader.email']}
                      errorKey="leader.email"
                      maxLength={254}
                      autoComplete="email"
                      placeholder="leader@college.edu"
                    />
                    <FormField
                      id="registration-leader-phone"
                      name="phone"
                      label="Mobile Number"
                      type="tel"
                      value={data.leader.phone}
                      onChange={updateLeader}
                      error={errors['leader.phone']}
                      errorKey="leader.phone"
                      inputMode="numeric"
                      pattern="[6-9][0-9]{9}"
                      maxLength={10}
                      autoComplete="tel"
                      placeholder="10-digit mobile number"
                    />
                    <FormField
                      id="registration-leader-branch"
                      name="branch"
                      label="Branch / Department"
                      value={data.leader.branch}
                      onChange={updateLeader}
                      error={errors['leader.branch']}
                      errorKey="leader.branch"
                      maxLength={100}
                      placeholder="e.g., Computer Science"
                    />
                    <FormField
                      id="registration-leader-year"
                      name="year"
                      label="Year of Study"
                      value={data.leader.year}
                      onChange={updateLeader}
                      error={errors['leader.year']}
                      errorKey="leader.year"
                      as="select"
                    >
                      <option value="">Select year of study</option>
                      {yearOptions.map(year => <option key={year} value={year}>{year}</option>)}
                    </FormField>
                  </div>
                )}

                {step === 3 && (
                  <div className="registration-members-panel">
                    <div className="registration-members-summary">
                      <p>Add the details of each teammate. The team leader is already included in the selected team size.</p>
                      <span className="registration-member-count">{data.members.length} Additional {data.members.length === 1 ? 'Member' : 'Members'}</span>
                    </div>
                    {errors.members && <p className="registration-inline-error" role="alert">{errors.members}</p>}
                    {data.members.map((member, index) => (
                      <article className="registration-member-card" key={`member-${index}`}>
                        <div className="registration-member-heading">
                          <h3>Member {index + 2}</h3>
                          <span className="registration-member-required">Required</span>
                        </div>
                        <div className="registration-fields">
                          <FormField
                            id={`registration-member-${index}-name`}
                            name="name"
                            label="Full Name"
                            value={member.name}
                            onChange={event => updateMember(index, event)}
                            error={errors[`members.${index}.name`]}
                            errorKey={`members.${index}.name`}
                            maxLength={100}
                            placeholder="Member full name"
                          />
                          <FormField
                            id={`registration-member-${index}-email`}
                            name="email"
                            label="Email"
                            type="email"
                            value={member.email}
                            onChange={event => updateMember(index, event)}
                            error={errors[`members.${index}.email`]}
                            errorKey={`members.${index}.email`}
                            maxLength={254}
                            placeholder="member@college.edu"
                          />
                          <FormField
                            id={`registration-member-${index}-phone`}
                            name="phone"
                            label="Mobile Number"
                            type="tel"
                            value={member.phone}
                            onChange={event => updateMember(index, event)}
                            error={errors[`members.${index}.phone`]}
                            errorKey={`members.${index}.phone`}
                            inputMode="numeric"
                            pattern="[6-9][0-9]{9}"
                            maxLength={10}
                            placeholder="10-digit mobile number"
                          />
                          <FormField
                            id={`registration-member-${index}-branch`}
                            name="branch"
                            label="Branch"
                            value={member.branch}
                            onChange={event => updateMember(index, event)}
                            error={errors[`members.${index}.branch`]}
                            errorKey={`members.${index}.branch`}
                            maxLength={100}
                            placeholder="e.g., Information Technology"
                          />
                          <FormField
                            id={`registration-member-${index}-year`}
                            name="year"
                            label="Year of Study"
                            value={member.year}
                            onChange={event => updateMember(index, event)}
                            error={errors[`members.${index}.year`]}
                            errorKey={`members.${index}.year`}
                            as="select"
                            className="field-wide"
                          >
                            <option value="">Select year of study</option>
                            {yearOptions.map(year => <option key={year} value={year}>{year}</option>)}
                          </FormField>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                {step === 4 && (
                  <div className="registration-payment-layout">
                    <div className="registration-fee-panel">
                      <div>
                        <span>Registration Fee</span>
                        <p className="registration-fee-amount">₹{HACKATHON_FEE.toLocaleString('en-IN')} per team</p>
                        <p>The configured event registration fee. Payment verification remains pending until reviewed by the organizers.</p>
                      </div>
                      <div className="registration-qr-panel" aria-live="polite">
                        <QrCode aria-hidden="true" />
                        <strong>Official payment QR code unavailable</strong>
                        <p>No verified QR asset is configured. Do not send payment to unverified accounts.</p>
                      </div>
                    </div>

                    <div className="registration-payment-fields">
                      <FormField
                        id="registration-transaction-id"
                        name="transactionId"
                        label="UTR Number"
                        value={data.transactionId}
                        onChange={updateValue}
                        error={errors.transactionId}
                        minLength={8}
                        maxLength={25}
                        autoComplete="off"
                        placeholder="Enter your UPI / bank transaction reference"
                      />
                    </div>
                  </div>
                )}

                {step === 5 && (
                  <>
                    <div className="registration-review-grid">
                      <ReviewItem label="Team Name" value={data.teamName} strong />
                      <ReviewItem label="Team Size" value={`${data.teamSize} Members`} strong />
                      <ReviewItem label="College / University" value={data.college} />
                      <ReviewItem label="Team Leader" value={data.leader.name} />
                      <ReviewItem label="Leader Email" value={data.leader.email} />
                      <ReviewItem label="Leader Mobile" value={data.leader.phone} />
                      <ReviewItem label="Branch / Year" value={`${data.leader.branch} · ${data.leader.year}`} />
                      {data.members.map((member, index) => (
                        <ReviewItem
                          key={`review-member-${index}`}
                          label={`Member ${index + 2}`}
                          value={`${member.name} · ${member.email} · ${member.phone} · ${member.branch} · ${member.year}`}
                          wide
                        />
                      ))}
                      <ReviewItem label="Registration Fee" value={`₹${HACKATHON_FEE.toLocaleString('en-IN')} per team`} />
                      <ReviewItem label="UTR Number" value={data.transactionId} />
                    </div>

                    <div className="registration-confirmations">
                      <div className="registration-confirmation" data-field="termsAccepted">
                        <input
                          id="registration-terms-accepted"
                          type="checkbox"
                          checked={data.termsAccepted}
                          aria-invalid={Boolean(errors.termsAccepted)}
                          aria-describedby={errors.termsAccepted ? 'registration-terms-error' : undefined}
                          onChange={event => {
                            setData(current => ({ ...current, termsAccepted: event.target.checked }))
                            setErrors(current => ({ ...current, termsAccepted: undefined }))
                          }}
                        />
                        <div>
                          <label htmlFor="registration-terms-accepted">I agree to the <Link to="/terms" target="_blank" rel="noreferrer">TECHALFA 2.0 Terms &amp; Conditions</Link> and Code of Conduct.</label>
                          {errors.termsAccepted && <span id="registration-terms-error" role="alert">{errors.termsAccepted}</span>}
                        </div>
                      </div>
                      <div className="registration-confirmation" data-field="accuracyConfirmed">
                        <input
                          id="registration-accuracy-confirmed"
                          type="checkbox"
                          checked={data.accuracyConfirmed}
                          aria-invalid={Boolean(errors.accuracyConfirmed)}
                          aria-describedby={errors.accuracyConfirmed ? 'registration-accuracy-error' : undefined}
                          onChange={event => {
                            setData(current => ({ ...current, accuracyConfirmed: event.target.checked }))
                            setErrors(current => ({ ...current, accuracyConfirmed: undefined }))
                          }}
                        />
                        <div>
                          <label htmlFor="registration-accuracy-confirmed">I declare that all team, participant, and payment information provided above is accurate and verifiable.</label>
                          {errors.accuracyConfirmed && <span id="registration-accuracy-error" role="alert">{errors.accuracyConfirmed}</span>}
                        </div>
                      </div>
                    </div>
                  </>
                )}

                <div className="registration-form-actions">
                  {step > 1 && (
                    <button className="registration-form-button button-secondary" type="button" onClick={movePrevious} disabled={loading}>
                      <ArrowLeft aria-hidden="true" />Previous
                    </button>
                  )}
                  <div className="actions-right">
                    {step < 5 ? (
                      <button className="registration-form-button" type="button" onClick={moveNext}>
                        <span>Continue</span><ArrowRight aria-hidden="true" />
                      </button>
                    ) : (
                      <button className="registration-form-button button-success" type="button" onClick={submit} disabled={loading}>
                        {loading ? <LoaderCircle className="registration-page-spinner" aria-hidden="true" /> : <CheckCircle2 aria-hidden="true" />}
                        <span>{loading ? 'Submitting…' : 'Submit Registration'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </form>
            </>
          ) : (
            <section className="registration-success-card" aria-live="polite">
              <span className="registration-success-icon"><CheckCircle2 aria-hidden="true" /></span>
              <span className="registration-success-eyebrow">Registration Submitted</span>
              <h2>You Are Registered for {FEST_NAME}</h2>
              <p>Your team registration has been recorded. Keep your unique Registration ID handy for check-in and event updates. Payment verification remains pending until reviewed by the organizers.</p>
              <div className="registration-success-summary">
                <div>
                  <p className="registration-success-label">Unique Registration ID</p>
                  <p className="registration-success-value registration-id">{success.registrationId}</p>
                </div>
                <div>
                  <p className="registration-success-label">Team Name</p>
                  <p className="registration-success-value">{success.teamName}</p>
                </div>
                <div>
                  <p className="registration-success-label">Registration Details</p>
                  <p className="registration-success-value">{success.teamSize} members · {success.college}</p>
                </div>
                <div>
                  <p className="registration-success-label">Team Leader Email</p>
                  <p className="registration-success-value">{success.leaderEmail}</p>
                </div>
                <div>
                  <p className="registration-success-label">Payment Status</p>
                  <p className="registration-success-value registration-success-status">{success.paymentStatus}</p>
                </div>
              </div>
              <div className="registration-success-actions">
                <Link className="registration-form-button" to="/">Return to Website</Link>
              </div>
            </section>
          )}
        </div>
      </section>
    </div>
  )
}
