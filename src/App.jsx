import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion'
import Layout from './components/Layout'
import Home from './pages/Home'
import Register from './pages/Register'
const About = lazy(() => import('./pages/About'))
const Sponsors = lazy(() => import('./pages/Sponsors'))
const Gallery = lazy(() => import('./pages/Gallery'))
const Team = lazy(() => import('./pages/Team'))
const Contact = lazy(() => import('./pages/Contact'))
const Status = lazy(() => import('./pages/Status'))
const Admin = lazy(() => import('./pages/Admin'))
const AdminLogin = lazy(() => import('./pages/AdminLogin'))
const Rulebook = lazy(() => import('./pages/Rulebook'))
const Terms = lazy(() => import('./pages/Terms'))
const NotFound = lazy(() => import('./pages/NotFound'))
import './App.css'
import './index.css'
import './source-theme.css'
import './premium-theme.css'
import './kage-theme.css'

function RoutedPages({ openRegistration, openHackathonRegistration }) {
  const location = useLocation()
  const reducedMotion = useReducedMotion()
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={reducedMotion ? false : { opacity: 0, y: 18, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        exit={{ opacity: 0, y: -12, filter: 'blur(6px)' }}
        transition={{ duration: reducedMotion ? 0 : .48, ease: [.22, .61, .36, 1] }}
      >
        <Suspense fallback={<div className="route-skeleton" role="status" aria-label="Loading page" />}>
        <Routes location={location}>
          <Route path="/" element={<Home openRegistration={openRegistration} openHackathonRegistration={openHackathonRegistration}/>} />
          <Route path="/about" element={<About openRegistration={openRegistration}/>} />
          <Route path="/sponsors" element={<Sponsors openRegistration={openRegistration}/>} />
          <Route path="/register" element={<Register/>} />
          <Route path="/gallery" element={<Gallery/>} />
          <Route path="/team" element={<Team/>} />
          <Route path="/contact" element={<Contact/>} />
          <Route path="/events" element={<Navigate to="/" replace/>} />
          <Route path="/status" element={<Status/>} />
          <Route path="/rulebook" element={<Rulebook/>} />
          <Route path="/admin" element={<Navigate to="/admin/login" replace/>} />
          <Route path="/admin/login" element={<AdminLogin/>} />
          <Route path="/admin/dashboard" element={<Admin/>} />
          <Route path="/terms" element={<Terms/>} />
          <Route path="*" element={<NotFound/>} />
        </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  )
}

function AppRoutes() {
  const location=useLocation()
  const navigate=useNavigate()
  const openRegistration=()=>navigate('/register',{state:{from:location.pathname}})
  const openHackathonRegistration=()=>navigate('/register?type=hackathon',{state:{from:location.pathname}})

  return (
    <>
      <Layout>
        <RoutedPages
          openRegistration={openRegistration}
          openHackathonRegistration={openHackathonRegistration}
        />
      </Layout>
    </>
  )
}

export default function App() {
  return <MotionConfig reducedMotion="user"><BrowserRouter><AppRoutes/></BrowserRouter></MotionConfig>
}
