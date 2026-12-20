import { useMemo, useState } from 'react'
import type { Library } from '../types'
import { hued } from '../text'

export default function Words({ lib }: { lib: Library }) {
  const [open, setOpen] = useState<Set<string>>(new Set())
  const [band, setBand] = useState('')
  const [q, setQ] = useState('')
  const bands = useMemo(() => [...new Set(lib.words.map((w) => w.band).filter(Boolean) as string[])].sort(), [lib])
  const shown = lib.words.filter((w) => (!band || w.band === band) && (!q || [w.word, w.zh, w.context].join(' ').toLowerCase().includes(q.toLowerCase())))
  const toggle = (w: string) => setOpen((s) => { const n = new Set(s); n.has(w) ? n.delete(w) : n.add(w); return n })

  return (
    <>
      <header className="hero" style={{ textAlign: 'left', margin: '20px 0 36px' }}>
        <h1 className="mega" style={{ fontSize: 'clamp(48px,7vw,104px)' }}>Words, <em>in context.</em></h1>
        <p className="lede" style={{ margin: '18px 0 0' }}>{lib.words.length} words, each one from a line a real speaker said. Tap a card to flip it.</p>
      </header>
      <div className="section-head" style={{ marginTop: 0 }}>
        <div className="chips" style={{ margin: 0 }} role="group" aria-label="Filter by level">
          <button className={`chip${!band ? ' on' : ''}`} onClick={() => setBand('')}>All levels</button>
          {bands.map((b) => <button key={b} className={`chip${band === b ? ' on' : ''}`} onClick={() => setBand(band === b ? '' : b)}>{b}</button>)}
        </div>
        <label className="pane search" style={{ padding: '4px 6px 4px 18px' }}><span className="sr">Search words</span>
          <input className="field" placeholder="Search words or meanings" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      </div>
      {shown.length ? (
        <div className="flips">
          {shown.map((w) => (
            <button key={w.word} className={`flip${open.has(w.word) ? ' open' : ''}`} onClick={() => toggle(w.word)} aria-pressed={open.has(w.word)} aria-label={`${w.word}. Press to flip.`}>
              <div className="card">
                <div className="face pane">
                  <div className="row">{w.band ? <span className="tag" style={hued(w.band)}>{w.band}</span> : <span />}{w.pos && <span className="hint">{w.pos}</span>}</div>
                  <div className="w">{w.word}</div>
                  <div className="ipa">{w.ipa}</div>
                </div>
                <div className="face back">
                  <span className="eyebrow">Meaning</span>
                  <div className="zh" style={{ marginTop: 6 }}>{w.zh || '-'}</div>
                  {w.context && <div className="ctx">&ldquo;{w.context}&rdquo;</div>}
                  <div className="from">{w.talkTitle}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : <div className="empty pane">No word matches that search. <button className="chip" onClick={() => { setQ(''); setBand('') }}>Show all words</button></div>}
    </>
  )
}
