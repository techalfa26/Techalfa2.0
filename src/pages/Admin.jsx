import { useCallback, useEffect, useMemo, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { get, onValue, ref, update } from 'firebase/database'
import { useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  CheckCircle2,
  CircleX,
  ClipboardList,
  Clock3,
  CreditCard,
  Download,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Mail,
  MapPin,
  Menu,
  RefreshCw,
  Search,
  ShieldCheck,
  TrendingUp,
  UserRound,
  UsersRound,
  X,
} from 'lucide-react'
import { auth, database, isAuthorizedAdmin } from '../firebase'
import { DATES, EDITION, FEST_NAME, HACKATHON_DURATION_LABEL, HACKATHON_FEE, VENUE_DISPLAY } from '../config/event'
import { api } from '../utils/api'
import './AdminReference.css'

const labels = { pending: 'Pending Verification', verified: 'Verified', rejected: 'Rejected' }
const paymentStates = [
  { key: 'pending', label: 'Pending Verification', color: '#A73A00', icon: Clock3 },
  { key: 'verified', label: 'Verified', color: '#006243', icon: CheckCircle2 },
  { key: 'rejected', label: 'Rejected', color: '#BC0B3B', icon: CircleX },
]
const sidebarItems = [
  { label: 'Dashboard', href: '#dashboard-top', icon: LayoutDashboard },
  { label: 'Registrations', href: '#registrations', icon: ClipboardList },
  { label: 'Contact Messages', href: '#contact-messages', icon: Mail },
  { label: 'Team Details', href: '#team-details', icon: UsersRound },
  { label: 'Payment Status', href: '#payment-status', icon: CreditCard },
  { label: 'Admin Session', href: '#admin-session', icon: UserRound },
]

function getSummary(registration) {
  return {
    id: registration.registrationId,
    name: registration.teamName,
    college: registration.leader?.college || '—',
    leader: registration.leader?.name || '—',
    teamSize: registration.teamSize || 1,
    utr: registration.transactionId || '—',
    status: registration.paymentStatus,
    createdAt: registration.createdAt,
  }
}

function formatDate(value, options = { day: '2-digit', month: 'short', year: 'numeric' }) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-IN', options)
}

function formatDateTime(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleString('en-IN', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' })
}

function RegistrationDonut({ summary }) {
  const total = Number(summary.total) || 0
  const radius = 46
  const circumference = 2 * Math.PI * radius
  const segments = paymentStates.map((item, index) => {
    const length = total ? circumference * (Number(summary[item.key]) || 0) / total : 0
    const offset = paymentStates.slice(0, index).reduce(
      (sum, previous) => sum + circumference * (Number(summary[previous.key]) || 0) / Math.max(total, 1),
      0,
    )
    return { item, length, offset }
  })

  return (
    <div className="admin-reference-donut-wrap">
      <svg className="admin-reference-donut" viewBox="0 0 120 120" role="img" aria-label={`${total} registrations by payment status`}>
        <circle className="admin-reference-donut-track" cx="60" cy="60" r={radius} />
        {segments.map(({ item, length, offset }) => {
          return (
            <circle
              key={item.key}
              className="admin-reference-donut-segment"
              cx="60"
              cy="60"
              r={radius}
              stroke={item.color}
              strokeDasharray={`${length} ${circumference}`}
              strokeDashoffset={-offset}
            />
          )
        })}
      </svg>
      <div className="admin-reference-donut-center">
        <strong>{total.toLocaleString('en-IN')}</strong>
        <span>Teams</span>
      </div>
    </div>
  )
}

export default function Admin() {
  const navigate = useNavigate()
  const [authorized, setAuthorized] = useState(false)
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [allRows, setAllRows] = useState([])
  const [contactMessages, setContactMessages] = useState([])
  const [contactsLoading, setContactsLoading] = useState(false)
  const [contactsError, setContactsError] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)
  const [selectedContact, setSelectedContact] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const selectRegistration = registration => {
    setSelected(registration)
  }

  const closeRegistrationDetails = () => {
    setSelected(null)
  }

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const snapshot = await get(ref(database, 'registrations'))
      setAllRows(Object.values(snapshot.val() || {}).sort((a, b) => b.createdAt - a.createdAt))
    } catch (requestError) {
      setError(requestError.message || 'Unable to load registrations.')
    } finally {
      setLoading(false)
    }
  }, [])

  const loadContactMessages = useCallback(async () => {
    setContactsLoading(true)
    setContactsError('')
    try {
      const user = auth.currentUser
      if (!user) throw new Error('Your admin session has ended. Please sign in again.')
      const idToken = await user.getIdToken()
      const result = await api.get('/api/contact/admin', {
        headers:{ Authorization:`Bearer ${idToken}` },
      })
      if (!Array.isArray(result.messages)) throw new Error('The contact message response was invalid.')
      setContactMessages(result.messages)
    } catch (requestError) {
      setContactsError(requestError.message || 'Unable to load contact messages.')
    } finally {
      setContactsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    let unsubscribeRegistrations
    const unsubscribeAuth = onAuthStateChanged(auth, async user => {
      if (!user) {
        navigate('/admin/login', { replace: true })
        return
      }
      try {
        if (!(await isAuthorizedAdmin(user))) {
          navigate('/admin/login', { replace: true })
          return
        }
        if (!active) return
        setAuthorized(true)
        void loadContactMessages()
        unsubscribeRegistrations = onValue(ref(database, 'registrations'), snapshot => {
          const records = Object.values(snapshot.val() || {})
          records.sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
          setAllRows(records)
          setLoading(false)
          setError('')
        }, databaseError => {
          setError(databaseError.message || 'Unable to load registrations.')
          setLoading(false)
        })
      } catch (authError) {
        if (!active) return
        setError(authError.message || 'Unable to verify admin access.')
        setLoading(false)
      }
    })
    return () => {
      active = false
      unsubscribeAuth()
      unsubscribeRegistrations?.()
    }
  }, [loadContactMessages, navigate])

  useEffect(() => {
    if (!selected && !selectedContact) return undefined
    const previousFocus = document.activeElement
    const drawer = document.querySelector('.admin-reference-drawer')
    const focusable = drawer?.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled])') || []
    focusable[0]?.focus()
    const onKeyDown = event => {
      if (event.key === 'Escape') {
        setSelected(null)
        setSelectedContact(null)
        return
      }
      if (event.key !== 'Tab' || !focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      previousFocus?.focus?.()
    }
  }, [selected, selectedContact])

  const updateStatus = async (registration, statusValue) => {
    try {
      await update(ref(database, `registrations/${registration.registrationId}`), { paymentStatus: statusValue })
      setSelected(current => current?.registrationId === registration.registrationId
        ? { ...current, paymentStatus: statusValue }
        : current)
    } catch (requestError) {
      setError(requestError.message || 'Unable to update payment status.')
    }
  }

  const exportCsv = () => {
    const escape = value => {
      const text = String(value ?? '')
      const safeText = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text
      return `"${safeText.replaceAll('"', '""')}"`
    }
    const fields = ['registrationId', 'teamName', 'teamSize', 'leaderName', 'leaderEmail', 'leaderPhone', 'utrNumber', 'paymentStatus', 'createdAt']
    const records = filteredRows.map(registration => {
      const createdAt = new Date(registration.createdAt)
      return [
        registration.registrationId, registration.teamName, registration.teamSize,
        registration.leader?.name, registration.leader?.email, registration.leader?.phone,
        registration.transactionId, labels[registration.paymentStatus] || registration.paymentStatus,
        Number.isNaN(createdAt.getTime()) ? '' : createdAt.toISOString(),
      ]
    })
    const csv = [fields, ...records].map(row => row.map(escape).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'techalfa-registrations.csv'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const logout = async () => {
    try {
      await signOut(auth)
      navigate('/admin/login', { replace: true })
    } catch (signOutError) {
      setError(signOutError.message || 'Unable to sign out.')
    }
  }

  const filteredRows = allRows.filter(registration => {
    if (status && registration.paymentStatus !== status) return false
    const term = search.trim().toLowerCase()
    if (!term) return true
    return [
      registration.registrationId, registration.teamName, registration.leader?.name,
      registration.leader?.email, registration.leader?.college, registration.transactionId,
    ].some(value => String(value || '').toLowerCase().includes(term))
  })
  const total = filteredRows.length
  const rows = filteredRows.slice((page - 1) * 100, page * 100)
  const stats = useMemo(() => allRows.reduce((summary, registration) => {
    summary.total += 1
    if (summary[registration.paymentStatus] !== undefined) summary[registration.paymentStatus] += 1
    if (registration.paymentStatus !== 'rejected') summary.revenueEstimate += HACKATHON_FEE
    return summary
  }, { total: 0, pending: 0, verified: 0, rejected: 0, revenueEstimate: 0 }), [allRows])
  const activity = useMemo(() => {
    const grouped = new Map()
    allRows.forEach(registration => {
      const timestamp = new Date(registration.createdAt)
      if (Number.isNaN(timestamp.getTime())) return
      const dateKey = timestamp.toISOString().slice(0, 10)
      grouped.set(dateKey, (grouped.get(dateKey) || 0) + 1)
    })
    return [...grouped.entries()]
      .sort(([first], [second]) => first.localeCompare(second))
      .slice(-7)
      .map(([date, count]) => ({
        date,
        label: formatDate(`${date}T12:00:00`, { day: '2-digit', month: 'short' }),
        count,
      }))
  }, [allRows])

  const summary = stats
  const activityMax = Math.max(1, ...activity.map(item => item.count))
  const numberOfPages = Math.max(1, Math.ceil(total / 100))

  if (!authorized) {
    return (
      <section className="admin-reference-auth">
        <div className="admin-reference-grid-texture" aria-hidden="true" />
        <div className="admin-reference-auth-card" role="status" aria-live="polite">
          <div className="admin-reference-auth-icon"><ShieldCheck aria-hidden="true" /></div>
          <span className="admin-reference-eyebrow">Verifying Organizer Access</span>
          <h1>{error ? 'Dashboard Unavailable' : 'Checking Credentials'}</h1>
          <p>{error || 'Confirming your Firebase account before loading dashboard data.'}</p>
          {error ? (
            <div className="admin-reference-auth-actions">
              <button className="admin-reference-button" type="button" onClick={() => navigate('/admin/login', { replace: true })}>Return to admin login</button>
            </div>
          ) : <LoaderCircle className="admin-reference-spinner auth-loading-spinner" aria-hidden="true" />}
        </div>
      </section>
    )
  }

  const statCards = [
    { label: 'Total Registrations', value: summary.total, note: 'All registered hackathon teams', tone: 'blue', icon: ClipboardList },
    { label: 'Pending Payments', value: summary.pending, note: 'Awaiting organizer verification', tone: 'orange', icon: Clock3 },
    { label: 'Verified Payments', value: summary.verified, note: 'Payment records confirmed', tone: 'green', icon: CheckCircle2 },
    { label: 'Revenue Estimate', value: `₹${Number(summary.revenueEstimate || 0).toLocaleString('en-IN')}`, note: `At ₹${HACKATHON_FEE.toLocaleString('en-IN')} per team, excludes rejected`, tone: 'purple', icon: TrendingUp },
  ]

  return (
    <div className="admin-reference-page">
      <aside className="admin-reference-sidebar">
        <div className="admin-reference-sidebar-top">
          <a className="admin-reference-brand" href="#dashboard-top">
            <img src="/techalfa-logo.webp" alt="" width="34" height="34" />
            <span><strong>{FEST_NAME.toUpperCase()}</strong><small>{EDITION}</small></span>
          </a>
          <nav aria-label="Dashboard Navigation">
            {sidebarItems.map(({ label, href, icon: Icon }, index) => (
              <a className={index === 0 ? 'active' : ''} href={href} key={href} onClick={() => setMobileMenuOpen(false)}>
                <Icon aria-hidden="true" /><span>{label}</span>
              </a>
            ))}
          </nav>
        </div>
        <div className="admin-reference-event-status">
          <span>Event Status</span>
          <strong>{HACKATHON_DURATION_LABEL} National Hackathon</strong>
          <small>{DATES} · {VENUE_DISPLAY}</small>
        </div>
      </aside>

      <div className="admin-reference-main" id="dashboard-top">
        <header className="admin-reference-mobilebar">
          <a className="admin-reference-brand" href="#dashboard-top">
            <img src="/techalfa-logo.webp" alt="" width="30" height="30" />
            <span><strong>{FEST_NAME.toUpperCase()}</strong></span>
          </a>
          <button
            className="admin-reference-menu-button"
            type="button"
            aria-label={mobileMenuOpen ? 'Close dashboard menu' : 'Open dashboard menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(open => !open)}
          >
            {mobileMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
          {mobileMenuOpen && (
            <nav className="admin-reference-mobile-menu" aria-label="Mobile Dashboard Navigation">
              {sidebarItems.map(({ label, href, icon: Icon }) => (
                <a href={href} key={href} onClick={() => setMobileMenuOpen(false)}>
                  <Icon aria-hidden="true" /><span>{label}</span>
                </a>
              ))}
              <button type="button" onClick={logout}><LogOut aria-hidden="true" />Sign out</button>
            </nav>
          )}
        </header>

        <section className="admin-reference-hero">
          <div className="admin-reference-grid-texture" aria-hidden="true" />
          <div className="admin-reference-hero-inner">
            <div>
              <span className="admin-reference-badge"><ShieldCheck aria-hidden="true" />Admin Portal · {EDITION}</span>
              <h1>Admin Dashboard</h1>
              <p>Monitor registrations, payment verification, contact messages, and event records for {FEST_NAME}.</p>
            </div>
            <div className="admin-reference-hero-actions">
              <button className="admin-reference-button button-secondary" type="button" onClick={load} disabled={loading}>
                {loading ? <LoaderCircle className="admin-reference-spinner" aria-hidden="true" /> : <RefreshCw aria-hidden="true" />}
                Refresh Data
              </button>
              <a className="admin-reference-button" href="#registrations">
                View Registrations<ArrowUpRight aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        <div className="admin-reference-content">
          <section className="admin-reference-stats" aria-label="Registration Overview">
            {statCards.map(({ label, value, note, tone, icon: Icon }) => (
              <article className={`admin-reference-stat tone-${tone}`} key={label}>
                <div className="admin-reference-stat-top">
                  <span>{label}</span>
                  <span className="admin-reference-stat-icon"><Icon aria-hidden="true" /></span>
                </div>
                <div>
                  <strong>{value}</strong>
                  <p>{note}</p>
                </div>
              </article>
            ))}
          </section>

          <section className="admin-reference-panel admin-reference-registration-panel" id="team-details">
            <header className="admin-reference-panel-heading">
              <div className="admin-reference-heading-icon tone-blue"><UsersRound aria-hidden="true" /></div>
              <div>
                <h2>Team Information &amp; Registrations</h2>
                <p>Live registration records and team rosters from the registration service.</p>
              </div>
              <span className="admin-reference-count-badge">{total.toLocaleString('en-IN')} Records</span>
            </header>

            <div className="admin-reference-toolbar" id="registrations">
              <form onSubmit={event => { event.preventDefault(); load() }}>
                <Search aria-hidden="true" />
                <input
                  aria-label="Search registrations"
                  placeholder="Search ID, team, college, leader or UTR"
                  value={search}
                  onChange={event => { setSearch(event.target.value); setPage(1) }}
                />
                <button className="admin-reference-button button-secondary" type="submit">Search</button>
              </form>
              <select aria-label="Filter by payment status" value={status} onChange={event => { setStatus(event.target.value); setPage(1) }}>
                <option value="">All payment statuses</option>
                {Object.entries(labels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
              </select>
              <button className="admin-reference-button button-secondary" type="button" onClick={exportCsv}>
                <Download aria-hidden="true" />Export CSV
              </button>
            </div>
            {error && <p className="admin-reference-error" role="alert">{error}</p>}

            <div className="admin-reference-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th><th>Team</th><th>College / University</th><th>Team Leader</th><th>Team Size</th><th>UTR Number</th><th>Payment</th><th>Submitted</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && <tr><td className="admin-reference-table-message" colSpan="9">Loading registration records…</td></tr>}
                  {!loading && !rows.length && <tr><td className="admin-reference-table-message" colSpan="9">No registrations match this search.</td></tr>}
                  {!loading && rows.map(registration => {
                    const row = getSummary(registration)
                    return (
                      <tr key={registration.registrationId}>
                        <td><button className="admin-reference-table-link" type="button" onClick={() => selectRegistration(registration)}>{row.id}</button></td>
                        <td>{row.name}</td>
                        <td>{row.college}</td>
                        <td>{row.leader}</td>
                        <td>{row.teamSize}</td>
                        <td>{row.utr}</td>
                        <td><span className={`admin-reference-status status-${row.status}`}>{labels[row.status] || row.status}</span></td>
                        <td>{formatDate(row.createdAt)}</td>
                        <td className="admin-reference-row-actions">
                          <button type="button" onClick={() => selectRegistration(registration)}>Details</button>
                          <button type="button" disabled={row.status === 'verified'} onClick={() => updateStatus(registration, 'verified')}>Verify</button>
                          <button className="reject-action" type="button" disabled={row.status === 'rejected'} onClick={() => updateStatus(registration, 'rejected')}>Reject</button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <div className="admin-reference-pagination">
              <span>{total.toLocaleString('en-IN')} registrations · page {page} of {numberOfPages}</span>
              <div>
                <button type="button" disabled={page <= 1 || loading} onClick={() => setPage(current => Math.max(1, current - 1))}>Previous</button>
                <button type="button" disabled={page >= numberOfPages || loading} onClick={() => setPage(current => current + 1)}>Next</button>
              </div>
            </div>
          </section>

          <section className="admin-reference-panel admin-reference-contact-panel" id="contact-messages">
            <header className="admin-reference-panel-heading">
              <div className="admin-reference-heading-icon tone-purple"><Mail aria-hidden="true" /></div>
              <div>
                <h2>Contact Messages</h2>
                <p>Private messages submitted through the public contact form.</p>
              </div>
              <span className="admin-reference-count-badge">{contactMessages.length.toLocaleString('en-IN')} Messages</span>
            </header>
            <div className="admin-reference-contact-toolbar">
              <span>Submissions are visible only to authorized administrators.</span>
              <button className="admin-reference-button button-secondary" type="button" onClick={loadContactMessages} disabled={contactsLoading}>
                {contactsLoading ? <LoaderCircle className="admin-reference-spinner" aria-hidden="true" /> : <RefreshCw aria-hidden="true" />}
                Refresh Messages
              </button>
            </div>
            {contactsError && <p className="admin-reference-error" role="alert">{contactsError}</p>}
            <div className="admin-reference-table-wrap">
              <table>
                <thead>
                  <tr><th>Name</th><th>Email</th><th>Phone</th><th>Subject</th><th>Submitted</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {contactsLoading && <tr><td className="admin-reference-table-message" colSpan="6">Loading contact messages…</td></tr>}
                  {!contactsLoading && !contactsError && !contactMessages.length && <tr><td className="admin-reference-table-message" colSpan="6">No contact messages have been submitted.</td></tr>}
                  {!contactsLoading && contactMessages.map(contact => (
                    <tr key={contact.id}>
                      <td>{contact.name}</td>
                      <td>{contact.email}</td>
                      <td>{contact.phone || '—'}</td>
                      <td>{contact.subject}</td>
                      <td>{formatDateTime(contact.createdAt)}</td>
                      <td className="admin-reference-row-actions">
                        <button type="button" onClick={() => setSelectedContact(contact)}>View message</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="admin-reference-bottom-grid">
            <section className="admin-reference-panel admin-reference-chart-panel" id="payment-status">
              <header className="admin-reference-panel-heading">
                <div className="admin-reference-heading-icon tone-purple"><CreditCard aria-hidden="true" /></div>
                <div><h2>Payment Status</h2><p>Real payment review totals from the backend.</p></div>
              </header>
              <div className="admin-reference-payment-chart">
                <RegistrationDonut summary={summary} />
                <ul>
                  {paymentStates.map(({ key: stateKey, label, color, icon: Icon }) => (
                    <li key={stateKey}>
                      <span className="admin-reference-chart-label"><Icon aria-hidden="true" style={{ color }} />{label}</span>
                      <strong>{Number(summary[stateKey] || 0).toLocaleString('en-IN')}</strong>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="admin-reference-chart-footnote">Revenue estimate: ₹{Number(summary.revenueEstimate || 0).toLocaleString('en-IN')} at ₹{HACKATHON_FEE.toLocaleString('en-IN')} per team, excluding rejected payments.</p>
            </section>

            <section className="admin-reference-panel admin-reference-activity-panel">
              <header className="admin-reference-panel-heading">
                <div className="admin-reference-heading-icon tone-green"><TrendingUp aria-hidden="true" /></div>
                <div><h2>Registration Activity</h2><p>Counts by date for the latest records shown above.</p></div>
              </header>
              {activity.length ? (
                <div className="admin-reference-activity-chart" role="img" aria-label="Registration counts by submission date">
                  {activity.map(item => (
                    <div className="admin-reference-activity-item" key={item.date}>
                      <span>{item.count}</span>
                      <div className="admin-reference-activity-bar"><i style={{ height: `${Math.max(8, item.count / activityMax * 100)}%` }} /></div>
                      <small>{item.label}</small>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="admin-reference-empty-chart">Activity will appear when registration records are available.</p>
              )}
              <div className="admin-reference-dashboard-foot">
                <span><MapPin aria-hidden="true" />{VENUE_DISPLAY}</span>
                <span><ShieldCheck aria-hidden="true" />Organizer session verified</span>
              </div>
            </section>
          </div>

          <section className="admin-reference-session" id="admin-session">
            <div>
              <p>ORGANIZER ACCESS</p>
              <strong>Authenticated admin session</strong>
              <span>{HACKATHON_DURATION_LABEL} National Hackathon · {EDITION}</span>
            </div>
            <button type="button" onClick={logout}><LogOut aria-hidden="true" />Sign Out</button>
          </section>
        </div>
      </div>

      {(selected || selectedContact) && (
        <div
          className="admin-reference-drawer-backdrop"
          role="presentation"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              setSelected(null)
              setSelectedContact(null)
            }
          }}
        >
          {selected ? (
            <aside className="admin-reference-drawer" role="dialog" aria-modal="true" aria-labelledby="admin-registration-details-title">
              <header>
                <div><span>REGISTRATION DETAILS</span><h2 id="admin-registration-details-title">{selected.registrationId}</h2></div>
                <button type="button" aria-label="Close details" onClick={closeRegistrationDetails}><X aria-hidden="true" /></button>
              </header>
              <dl>
                {Object.entries(selected)
                  .filter(([field, value]) => !['_id', '__v', 'versionKey'].includes(field) && typeof value !== 'object' && value !== undefined)
                  .map(([field, value]) => (
                    <div key={field}>
                      <dt>{field === 'transactionId' ? 'UTR Number' : field.replace(/[A-Z]/g, letter => ` ${letter}`).replace(/^./, letter => letter.toUpperCase())}</dt>
                      <dd>{field === 'createdAt'
                        ? new Date(value).toLocaleString('en-IN')
                        : field === 'paymentStatus' ? labels[value] || String(value) : String(value)}</dd>
                    </div>
                  ))}
                {selected.leader && Object.entries(selected.leader).map(([field, value]) => (
                  <div key={`leader-${field}`}><dt>Leader {field}</dt><dd>{String(value || '—')}</dd></div>
                ))}
                {selected.members?.map((member, index) => (
                  <div key={`member-${index}`}>
                    <dt>Member {index + 2}</dt>
                    <dd>{[member.name, member.email, member.phone, member.branch, member.year].filter(Boolean).join(' · ') || '—'}</dd>
                  </div>
                ))}
              </dl>
              <div className="admin-reference-drawer-actions">
                <button className="admin-reference-button button-success" type="button" onClick={() => updateStatus(selected, 'verified')}>Verify Payment</button>
                <button className="admin-reference-button button-danger" type="button" onClick={() => updateStatus(selected, 'rejected')}>Reject Payment</button>
              </div>
            </aside>
          ) : (
            <aside className="admin-reference-drawer" role="dialog" aria-modal="true" aria-labelledby="admin-contact-details-title">
              <header>
                <div><span>CONTACT MESSAGE</span><h2 id="admin-contact-details-title">{selectedContact.subject}</h2></div>
                <button type="button" aria-label="Close message" onClick={() => setSelectedContact(null)}><X aria-hidden="true" /></button>
              </header>
              <dl>
                <div><dt>Name</dt><dd>{selectedContact.name}</dd></div>
                <div><dt>Email</dt><dd><a href={`mailto:${selectedContact.email}`}>{selectedContact.email}</a></dd></div>
                {selectedContact.phone && <div><dt>Phone</dt><dd><a href={`tel:${selectedContact.phone}`}>{selectedContact.phone}</a></dd></div>}
                <div><dt>Submitted</dt><dd>{formatDateTime(selectedContact.createdAt)}</dd></div>
              </dl>
              <div className="admin-reference-contact-body">
                <span>MESSAGE</span>
                <p>{selectedContact.message}</p>
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  )
}
