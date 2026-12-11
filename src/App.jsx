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
const Envision = lazy(() => import('./pages/Envision'))
const Workshop = lazy(() => import('./pages/Workshop'))
const Status = lazy(() => import('./pages/Status'))
const Admin = lazy(() => import('./pages/Admin'))
const Terms = lazy(() => import('./pages/Terms'))
const NotFound = lazy(() => import('./pages/NotFound'))
import './App.css'
import './index.css'
import './source-theme.css'

const RegistrationModal = lazy(() => import('./components/RegistrationModal'))
const WorkshopRegistrationModal = lazy(() => import('./components/WorkshopRegistrationModal'))

function RoutedPages({ openRegistration, openWorkshopRegistration, openHackathonRegistration }) {
  const location = useLocation()
  const reducedMotion = useReducedMotion()
  return (
    <AnimatePresence mode="wait">
      <motion.div key={location.pathname} initial={reducedMotion ? false : { opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }} transition={{ duration:reducedMotion ? 0 : .18 }}>
        <Suspense fallback={<div className="route-skeleton" role="status" aria-label="Loading page" />}>
        <Routes location={location}>
          <Route path="/" element={<Home openRegistration={openRegistration} openHackathonRegistration={openHackathonRegistration}/>} />
          <Route path="/about" element={<About openRegistration={openRegistration}/>} />
          <Route path="/sponsors" element={<Sponsors openRegistration={openRegistration}/>} />
          <Route path="/register" element={<Register/>} />
          <Route path="/gallery" element={<Gallery/>} />
          <Route path="/team" element={<Team/>} />
          <Route path="/contact" element={<Contact/>} />
          <Route path="/envision" element={<Envision openRegistration={openHackathonRegistration}/>} />
          <Route path="/workshop" element={<Workshop openRegistration={openWorkshopRegistration}/>} />
          <Route path="/status" element={<Status/>} />
          <Route path="/admin" element={<Admin/>} />
          <Route path="/terms" element={<Terms/>} />
          <Route path="/events" element={<Navigate to="/envision" replace/>} />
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
  const registrationType=location.pathname==='/register'
    ? new URLSearchParams(location.search).get('type')
    : null
  const openRegistration=()=>navigate('/register',{state:{from:location.pathname}})
  const openWorkshopRegistration=()=>navigate('/register?type=workshop',{state:{from:location.pathname}})
  const openHackathonRegistration=()=>navigate('/register?type=hackathon',{state:{from:location.pathname}})
  const closeRegistration=()=>{
    const previousPage=location.state?.from
    if(previousPage==='/register')navigate(-1)
    else navigate(previousPage||'/register',{replace:true})
  }

  return (
    <>
      <Layout>
        <RoutedPages
          openRegistration={openRegistration}
          openWorkshopRegistration={openWorkshopRegistration}
          openHackathonRegistration={openHackathonRegistration}
        />
      </Layout>
      {registrationType==='hackathon'&&<Suspense fallback={<div className="registration-loading">Opening registry…</div>}><RegistrationModal close={closeRegistration}/></Suspense>}
      {registrationType==='workshop'&&<Suspense fallback={<div className="registration-loading">Opening workshop registry…</div>}><WorkshopRegistrationModal close={closeRegistration}/></Suspense>}
    </>
  )
}

export default function App() {
  return <MotionConfig reducedMotion="user"><BrowserRouter><AppRoutes/></BrowserRouter></MotionConfig>
}
