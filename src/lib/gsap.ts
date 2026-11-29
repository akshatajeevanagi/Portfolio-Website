import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, useGSAP)

export { gsap, ScrollTrigger, useGSAP }

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Smooth-scroll to an element id or an absolute y position. */
export function scrollToTarget(target: string | number) {
  const y = typeof target === 'number' ? target : `#${target}`
  gsap.to(window, {
    duration: prefersReducedMotion() ? 0 : 1.1,
    ease: 'power3.inOut',
    scrollTo: typeof y === 'number' ? y : { y, autoKill: true },
  })
}
