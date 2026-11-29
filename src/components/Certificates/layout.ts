import { seeded } from '../../lib/math'

/** Fraction of the pinned scroll spent morphing from the fan into the moving track. */
export const MORPH = 0.18
/** Pinned scroll length, in viewport heights. */
export const PIN_SCREENS = 3.2

export type Layout = ReturnType<typeof computeLayout>

export type Pose = { x: number; y: number; r: number; s: number; z: number; o: number; t?: number }

export function cardWidthFor(vw: number, vh: number) {
  let w = vw < 480 ? 120 : vw < 640 ? 142 : vw < 768 ? 164 : vw < 1024 ? 196 : 228
  if (vh < 500) w *= 0.55 // phone held sideways
  else if (vh < 700) w *= 0.74
  else if (vh < 800) w *= 0.84
  else if (vh < 900) w *= 0.92
  return Math.round(w)
}

/**
 * Everything position-related, derived from the viewport plus the measured
 * heights of the heading and the text block under the fan.
 */
export function computeLayout(vw: number, vh: number, headingH: number, subH: number, count: number) {
  const isMobile = vw < 768
  const isWide = vw >= 1024
  /** Phone held sideways: little height, so everything is tighter and details open beside the card. */
  const isShort = vh < 500 && vw > vh
  const cardW = cardWidthFor(vw, vh)
  const cardH = Math.round(cardW * (4 / 3))

  const fanScale = isMobile ? 0.86 : 1
  const fanH = cardH * fanScale
  const gapAbove = isShort ? 14 : isMobile ? 22 : 34
  const droop = isMobile || isShort ? 0.04 * vh : 0.07 * vh
  const gapBelow = isMobile ? 18 : 10
  const total = headingH + gapAbove + fanH + droop + gapBelow + subH
  const top = Math.max(isShort ? 68 : isMobile ? 76 : 84, (vh - total) / 2)
  const fanCenterY = top + headingH + gapAbove + fanH / 2

  return {
    vw,
    vh,
    count,
    mid: (count - 1) / 2,
    isMobile,
    isWide,
    cardW,
    cardH,
    fanScale,
    droop,
    headingTop: top,
    subTop: fanCenterY + fanH / 2 + droop + gapBelow,
    fanCenterY,
    spread: isMobile ? Math.min(0.075 * vw, cardW * 0.3) : Math.min(0.066 * vw, cardW * 0.46),
    rotPer: isMobile ? 3.2 : 4.2,

    // Track: a gentle S from top-left to bottom-right (desktop), kept further left on tablets so it
    // clears the side panel at the top right, or a low band (phones; a little lower on short ones).
    trackX0: isMobile ? -0.12 * vw : isWide ? 0.1 * vw : 0.06 * vw,
    trackX1: isMobile ? 1.12 * vw : isWide ? 0.8 * vw : 0.66 * vw,
    trackBulge: isMobile ? 0.05 * vw : isWide ? 0.11 * vw : 0.08 * vw,
    trackY0: isMobile ? (vh < 700 ? 0.58 : 0.54) * vh - cardH * 0.6 : -cardH * 0.8,
    trackY1: isMobile ? 0.72 * vh + cardH * 0.6 : vh + cardH * 0.8,
    trackScale0: isMobile ? 0.74 : 0.66,
    trackScale1: isMobile ? 1.02 : 1.0,

    // Where a selected card goes.
    ...selectedPose(vw, vh, cardH, isWide || isShort),
  }
}

function selectedPose(vw: number, vh: number, cardH: number, isWide: boolean) {
  let pose: { selX: number; selY: number; selScale: number }
  if (isWide) {
    pose = { selX: 0.3 * vw, selY: 0.5 * vh, selScale: Math.min(1.4, (0.56 * vh) / cardH) }
  } else {
    // Narrow screens: card centred above the detail panel (which starts at 45% height).
    const selScale = Math.min(1.5, (0.24 * vh) / cardH)
    const half = (cardH * selScale * 1.3) / 2 // includes the frame
    pose = { selX: 0.5 * vw, selY: Math.max(64 + 12 + half, 0.45 * vh - 16 - half), selScale }
  }
  // Cards are laid out at their largest (selected) size and scaled down elsewhere,
  // so the enlarged card is rendered sharp instead of a stretched bitmap.
  return { ...pose, baseScale: Math.max(1, pose.selScale) }
}

export function fanPose(i: number, L: Layout): Pose {
  const offset = i - L.mid
  const n = L.mid === 0 ? 0 : offset / L.mid
  return {
    x: L.vw / 2 + offset * L.spread,
    y: L.fanCenterY + n * n * L.droop,
    r: offset * L.rotPer,
    s: L.fanScale,
    z: Math.round(L.count - Math.abs(offset)) + 1,
    o: 1,
  }
}

export function trackPose(i: number, travel: number, L: Layout): Pose {
  // One pass, in order: card 0 sits mid-track when the track forms, each following
  // card reaches the middle in turn, and the last one arrives as the scroll ends.
  const t = (((0.5 - i / L.count + (travel * (L.count - 1)) / L.count) % 1) + 1) % 1
  const x = L.trackX0 + t * (L.trackX1 - L.trackX0) + Math.sin(t * Math.PI) * L.trackBulge
  const y = L.trackY0 + t * (L.trackY1 - L.trackY0)
  const edge = 0.07
  const o = t < edge ? t / edge : t > 1 - edge ? (1 - t) / edge : 1
  return {
    x,
    y,
    r: (seeded(i * 9 + 2) - 0.5) * 12,
    s: L.trackScale0 + (L.trackScale1 - L.trackScale0) * t,
    z: Math.round(t * L.count) + 1,
    o,
    t,
  }
}

