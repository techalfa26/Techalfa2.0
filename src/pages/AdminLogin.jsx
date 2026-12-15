import { useEffect, useState } from 'react'
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'firebase/auth'
import { LoaderCircle, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { auth, isAuthorizedAdmin } from '../firebase'
import './AdminReference.css'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [unauthorizedUid, setUnauthorizedUid] = useState('')
  const [loading, setLoading] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)

  useEffect(() => onAuthStateChanged(auth, async user => {
    if (!user) {
      setCheckingSession(false)
      return
    }
    try {
      if (await isAuthorizedAdmin(user)) {
        navigate('/admin/dashboard', { replace: true })
        return
      }
      setUnauthorizedUid(user.uid)
      setError('This Firebase account is not registered as an admin. Ask a Firebase project owner to authorize this UID.')
    } catch (authError) {
      setError(`Could not verify admin permissions in Realtime Database. ${authError.message || 'Check the Firebase database connection and rules.'}`)
    }
    setCheckingSession(false)
  }), [navigate])

  const login = async event => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setUnauthorizedUid('')
    try {
      const { user } = await signInWithEmailAndPassword(auth, email.trim(), password)
      if (!(await isAuthorizedAdmin(user))) {
        setUnauthorizedUid(user.uid)
        setError('This Firebase account is not registered as an admin. Ask a Firebase project owner to authorize this UID.')
        return
      }
      navigate('/admin/dashboard', { replace: true })
    } catch (authError) {
      setError(authError.code?.startsWith('auth/')
        ? 'Unable to sign in. Check your email and password, then try again.'
        : `Could not verify admin permissions in Realtime Database. ${authError.message || 'Check the Firebase database connection and rules.'}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="admin-reference-auth">
      <div className="admin-reference-grid-texture" aria-hidden="true" />
      <div className="admin-reference-auth-card">
        <div className="admin-reference-auth-icon"><ShieldCheck aria-hidden="true" /></div>
        <span className="admin-reference-eyebrow">Organizer Access</span>
        <h1>Admin Login</h1>
        <p>Sign in with your authorized organizer account to continue to the dashboard.</p>
        <form onSubmit={login}>
          <label htmlFor="admin-email">Email address</label>
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={event => setEmail(event.target.value)}
            required
          />
          <label htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={event => setPassword(event.target.value)}
            required
          />
          {error && <p className="admin-reference-error" role="alert">{error}</p>}
          {unauthorizedUid && (
            <div className="admin-reference-auth-note" role="status">
              <span>Authenticated Firebase UID</span>
              <code>{unauthorizedUid}</code>
              <span>Authorize only this account by setting <code>admins/{unauthorizedUid}</code> to <code>true</code> in the Firebase Console Realtime Database Data view.</span>
            </div>
          )}
          <button className="admin-reference-button" type="submit" disabled={loading || checkingSession}>
            {loading || checkingSession
              ? <LoaderCircle className="admin-reference-spinner" aria-hidden="true" />
              : <ShieldCheck aria-hidden="true" />}
            {checkingSession ? 'Checking session' : 'Sign in'}
          </button>
        </form>
        {auth.currentUser && (
          <button className="admin-reference-button button-secondary" type="button" onClick={() => signOut(auth).then(() => {
            setUnauthorizedUid('')
            setError('')
          }).catch(authError => setError(`Unable to sign out. ${authError.message}`))}>
            Sign out of this account
          </button>
        )}
        <span className="admin-reference-auth-note">Admin accounts are provisioned by Firebase project owners. Authentication alone does not grant dashboard access.</span>
      </div>
    </section>
  )
}
