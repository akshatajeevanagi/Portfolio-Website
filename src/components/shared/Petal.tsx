/** Shared gradient defs. Render once per page. */
export function PetalDefs() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
      <defs>
        <linearGradient id="petal-grad" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0%" stopColor="#ffe6ee" />
          <stop offset="55%" stopColor="#f7b7c8" />
          <stop offset="100%" stopColor="#e98ca5" />
        </linearGradient>
      </defs>
    </svg>
  )
}

/** A single cherry-blossom petal with a notched tip. */
export function Petal() {
  return (
    <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
      <path
        d="M12 22.5C6.4 18.6 4.2 13.3 5.4 8.6 6.3 5 8.7 2.6 10.7 1.6l1.3 2.1 1.3-2.1c2 1 4.4 3.4 5.3 7 1.2 4.7-1 10-6.6 13.9Z"
        fill="url(#petal-grad)"
      />
      <path d="M12 21c-.6-4.5-.6-9.6 0-15" stroke="#fff" strokeOpacity=".35" strokeWidth=".7" fill="none" />
    </svg>
  )
}
