import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export default defineNuxtPlugin(() => {
  if (typeof window === 'undefined') return

  gsap.registerPlugin(ScrollTrigger)

  const lenis = new Lenis({
    duration: 1.1,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    overscroll: false,
    touchMultiplier: 1,
  })

  // Let ScrollTrigger recalculate positions every time Lenis moves the page
  lenis.on('scroll', ScrollTrigger.update)

  // Keep Lenis scroll limit in sync with GSAP pinned elements (HeroArch, StaySlider, etc.)
  ScrollTrigger.addEventListener('refresh', () => lenis.resize())

  const refreshBounds = () => {
    ScrollTrigger.refresh()
    lenis.resize()
  }

  if (document.readyState === 'complete') {
    refreshBounds()
  } else {
    window.addEventListener('load', refreshBounds, { once: true })
  }
  document.fonts?.ready?.then(refreshBounds)

  // Drive Lenis from GSAP's own frame loop instead of requestAnimationFrame directly,
  // so both stay in sync on the same clock
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000)
  })
  gsap.ticker.lagSmoothing(0)

  return {
    provide: { lenis },
  }
})
