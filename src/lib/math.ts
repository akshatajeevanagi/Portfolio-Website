export const clamp = (v: number, min = 0, max = 1) => (v < min ? min : v > max ? max : v)

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export const rand = (min: number, max: number) => min + Math.random() * (max - min)

/** Deterministic pseudo-random in [0, 1) for a given seed, stable across renders. */
export const seeded = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}
