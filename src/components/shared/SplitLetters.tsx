import { Fragment } from 'react'

type Props = {
  text: string
  /** data-attribute put on every letter, used as an animation hook */
  letterAttr?: string
  /** wrap each letter twice so entrance and idle motion can use separate transforms */
  doubleWrap?: boolean
  innerAttr?: string
}

/** Splits text into per-word spans (cheaper than letters for long passages). */
export function SplitWords({ text, wordAttr = 'data-word' }: { text: string; wordAttr?: string }) {
  const words = text.split(' ')
  return (
    <>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span {...{ [wordAttr]: '' }} style={{ display: 'inline-block' }}>
            {word}
          </span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </>
  )
}

/**
 * Splits text into per-letter spans (words stay unbroken) for letter animations.
 * The parent should carry the readable text in an aria-label.
 */
export function SplitLetters({ text, letterAttr = 'data-letter', doubleWrap = false, innerAttr = 'data-letter-inner' }: Props) {
  const words = text.split(' ')
  return (
    <>
      {words.map((word, wi) => (
        <Fragment key={wi}>
          <span className="split-word" style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
            {Array.from(word).map((ch, ci) => (
              <span key={ci} {...{ [letterAttr]: '' }} style={{ display: 'inline-block' }}>
                {doubleWrap ? (
                  <span {...{ [innerAttr]: '' }} style={{ display: 'inline-block' }}>
                    {ch}
                  </span>
                ) : (
                  ch
                )}
              </span>
            ))}
          </span>
          {wi < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </>
  )
}
