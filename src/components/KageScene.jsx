import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import './KageScene.css'

export default function KageScene() {
  const frameRef = useRef(null)
  const { pathname } = useLocation()

  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return undefined

    let syncFrame = 0
    const postScroll = () => {
      syncFrame = 0
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      frame.contentWindow?.postMessage({
        type: 'kage-scroll',
        progress: maxScroll ? window.scrollY / maxScroll : 0,
      }, window.location.origin)
    }
    const scheduleScroll = () => {
      if (!syncFrame) syncFrame = window.requestAnimationFrame(postScroll)
    }
    const postPointer = event => {
      frame.contentWindow?.postMessage({
        type: 'kage-pointer',
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: -((event.clientY / window.innerHeight) * 2 - 1),
      }, window.location.origin)
    }
    const handleMessage = event => {
      if (event.source === frame.contentWindow &&
          event.origin === window.location.origin &&
          event.data?.type === 'kage-ready') {
        scheduleScroll()
      }
    }

    frame.addEventListener('load', scheduleScroll)
    window.addEventListener('scroll', scheduleScroll, { passive: true })
    window.addEventListener('resize', scheduleScroll, { passive: true })
    window.addEventListener('pointermove', postPointer, { passive: true })
    window.addEventListener('message', handleMessage)

    const resizeObserver = typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(scheduleScroll)
    resizeObserver?.observe(document.documentElement)
    const pageMain = document.querySelector('.page-main')
    if (pageMain) resizeObserver?.observe(pageMain)
    scheduleScroll()

    return () => {
      if (syncFrame) window.cancelAnimationFrame(syncFrame)
      frame.removeEventListener('load', scheduleScroll)
      window.removeEventListener('scroll', scheduleScroll)
      window.removeEventListener('resize', scheduleScroll)
      window.removeEventListener('pointermove', postPointer)
      window.removeEventListener('message', handleMessage)
      resizeObserver?.disconnect()
    }
  }, [pathname])

  return (
    <div className="kage-scene-layer" aria-hidden="true">
      <iframe
        ref={frameRef}
        src="/landing-pages/kage-scene.html?scene=1"
        title="Animated Japanese temple scene"
        tabIndex={-1}
      />
    </div>
  )
}
