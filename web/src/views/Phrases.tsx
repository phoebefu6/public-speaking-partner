import { useMemo, useState } from 'react'
import type { Library } from '../types'

// A rhythm of sizes so the wall reads like a bento, not a grid of equals.
const SIZE = ['xl', '', 'l', 'l', '', '', 'xl', '', 'l', 'l']

export default function Phrases({ lib }: { lib: Library }) {
  const [cat, setCat] = useState('')
  const cats = useMemo(() => {
    const m = new Map<string, string>()
    lib.phrases.forEach((p) => m.set(p.category, p.categoryLabel || p.category))
    return [...m.entries()]
  }, [lib])
  const shown = lib.phrases.filter((p) => !cat || p.category === cat)
  return (
    <>
      <header className="hero" style={{ textAlign: 'left', margin: '20px 0 36px' }}>
        <h1 className="mega" style={{ fontSize: 'clamp(48px,7vw,104px)' }}>Lines worth <em>saying.</em></h1>
        <p className="lede" style={{ margin: '18px 0 0' }}>{lib.phrases.length} lines to say out loud, grouped by the job they do in a talk.</p>
      </header>
      <div className="chips" role="group" aria-label="Filter by job">
        <button className={`chip${!cat ? ' on' : ''}`} onClick={() => setCat('')}>Every job</button>
        {cats.map(([k, l]) => <button key={k} className={`chip${cat === k ? ' on' : ''}`} onClick={() => setCat(cat === k ? '' : k)}>{l}</button>)}
      </div>
      <div className="quotes">
        {shown.map((p, i) => {
          const size = SIZE[i % SIZE.length]
          const deep = i % 7 === 0
          return (
            <figure key={p.id || i} className={`pane quote ${size}${deep ? ' deep' : ''}`} style={{ margin: 0 }}>
              <span className="eyebrow">{p.categoryLabel}</span>
              <blockquote><span>{p.text}</span></blockquote>
              {p.body && size && <div className="why" dangerouslySetInnerHTML={{ __html: p.body }} />}
              <figcaption className="by">{[p.speaker, p.talkTitle].filter(Boolean).join(' · ')}</figcaption>
            </figure>
          )
        })}
      </div>
    </>
  )
}
