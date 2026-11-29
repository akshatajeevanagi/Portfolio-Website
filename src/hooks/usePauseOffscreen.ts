import { useEffect, type RefObject } from 'react'

/**
 * Marks an element with `data-offscreen` while it is out of view; global CSS then pauses
 * every CSS animation inside it, so decorative loops cost nothing when nobody can see them.
 */
export function usePauseOffscreen(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) el.removeAttribute('data-offscreen')
      else el.setAttribute('data-offscreen', '')
    })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
}
