import { useMemo, useState } from 'react'
import type { Library, Talk } from '../types'
import Wave, { WaveKey } from '../components/Wave'
import { hued, minutes, pick, sentencesOf, today } from '../text'

const LEVEL_COLOURS = ['#a6d3fa', '#9fa1f8', '#5686b8', '#433a8e', '#2f2870', '#c9c8d9']

function fixesOf(t: Talk) { return (t.corrections || []).filter((c) => c.type === 'g' || c.type === 't').length }

export default function Talks({ lib }: { lib: Library }) {
  const [q, setQ] = useState('')
  const [facet, setFacet] = useState('')
  const [flip, setFlip] = useState(false)

  const now = pick(lib.talks, today()) || lib.talks[0]
  const word = pick(lib.words, today() + 'w')
  const line = pick(lib.phrases, today() + 'p')
  const nowSent = useMemo(() => (now ? sentencesOf(now) : []), [now])

  const levels = useMemo(() => {
    const m = new Map<string, number>()
    lib.talks.forEach((t) => m.set(t.difficulty || 'Unrated', (m.get(t.difficulty || 'Unrated') || 0) + 1))
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  }, [lib])
  const ring = useMemo(() => {
    let acc = 0
    const total = lib.talks.length || 1
    return `conic-gradient(${levels.map(([, n], i) => { const a = acc; acc += (n / total) * 100; return `${LEVEL_COLOURS[i % 6]} ${a}% ${acc}%` }).join(',')})`
  }, [levels, lib])

  const facets = useMemo(() => {
    const m = new Map<string, number>()
    lib.talks.forEach((t) => [t.source, ...(t.topics || [])].filter(Boolean).forEach((f) => m.set(f, (m.get(f) || 0) + 1)))
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12)
  }, [lib])

  const shown = lib.talks.filter((t) => {
    if (facet && t.source !== facet && !(t.topics || []).includes(facet)) return false
    if (!q.trim()) return true
    const hay = [t.title, t.speaker, t.source, ...(t.topics || []), ...(t.reviewed || t.paragraphs || [])].join(' ').toLowerCase()
    return q.toLowerCase().split(/\s+/).every((w) => hay.includes(w))
  })

  return (
    <>
      <header className="hero">
        <h1 className="mega">Hear the <em>craft.</em></h1>
        <p className="lede">{lib.talks.length} talks, every line you want to say out loud, and why it lands.</p>
      </header>

      <div className="bento">
        {now && (
          <a className="pane deep now" href={`#/talk/${encodeURIComponent(now.id)}`}>
            <div className="eyebrow">Today's talk</div>
            <h3>{now.title}</h3>
            <div className="who">{[now.speaker, minutes(now.duration), now.difficulty].filter(Boolean).join(' · ')}</div>
            <Wave sentences={nowSent} live label={`Waveform of ${now.title}, ${nowSent.length} sentences`} />
            <div className="go">
              <span className="playdot"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M5 3 L15 9 L5 15 Z" fill="#433a8e" /></svg></span>
              <span>Read it line by line · {nowSent.length} sentences</span>
            </div>
          </a>
        )}
        <div className="pane">
          <div className="eyebrow">In the library</div>
          <div className="big">{lib.talks.length}</div>
          <p>talks · {lib.words.length} words · {lib.phrases.length} lines</p>
        </div>
        {word ? (
          <button className={`flip${flip ? ' open' : ''}`} onClick={() => setFlip(!flip)} aria-pressed={flip} aria-label={`Word of the day, ${word.word}. Press to flip.`}>
            <div className="card">
              <div className="face pane"><div className="row"><span className="eyebrow">Word of the day</span>{word.band && <span className="tag">{word.band}</span>}</div>
                <div className="w">{word.word}</div><div className="ipa">{word.ipa}</div><span className="hint" style={{ marginTop: 8 }}>Tap to flip</span></div>
              <div className="face back"><span className="eyebrow">Meaning</span><div className="zh" style={{ marginTop: 6 }}>{word.zh || word.word}</div>
                {word.context && <div className="ctx">&ldquo;{word.context}&rdquo;</div>}</div>
            </div>
          </button>
        ) : <div className="pane"><div className="eyebrow">Words</div><p className="hint">No words saved yet.</p></div>}
        {line && (
          <div className="pane lineday wide2">
            <div className="eyebrow">Line of the day</div>
            <blockquote><span>{line.text}</span></blockquote>
            <small>{[line.speaker, line.categoryLabel].filter(Boolean).join(' · ')}</small>
          </div>
        )}
        <div className="pane">
          <div className="eyebrow">By level</div>
          <div className="ringrow">
            <div className="ring" style={{ background: ring }} role="img" aria-label={levels.map(([l, n]) => `${l}: ${n}`).join(', ')} />
            <ul>{levels.map(([l, n], i) => <li key={l}><i className="sw" style={{ background: LEVEL_COLOURS[i % 6] }} />{l} · {n}</li>)}</ul>
          </div>
        </div>
      </div>

      <div className="section-head">
        <h2>Every talk has a shape</h2>
        <label className="pane search" style={{ padding: '4px 6px 4px 18px', borderRadius: 999 }}>
          <span className="sr">Search talks</span>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="none" stroke="#6b6a85" strokeWidth="1.8" /><path d="M11 11l3.5 3.5" stroke="#6b6a85" strokeWidth="1.8" strokeLinecap="round" /></svg>
          <input className="field" placeholder="Search titles, speakers, any line" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>
      <WaveKey />
      <div className="chips" style={{ marginTop: 18 }} role="group" aria-label="Filter talks">
        <button className={`chip${!facet ? ' on' : ''}`} onClick={() => setFacet('')}>All<span className="n">{lib.talks.length}</span></button>
        {facets.map(([f, n]) => <button key={f} className={`chip${facet === f ? ' on' : ''}`} onClick={() => setFacet(facet === f ? '' : f)}>{f}<span className="n">{n}</span></button>)}
      </div>

      {shown.length ? (
        <div className="talks">
          {shown.map((t) => {
            const fx = fixesOf(t)
            const s = sentencesOf(t)
            return (
              <a key={t.id} className="pane talkcard" href={`#/talk/${encodeURIComponent(t.id)}`}>
                <div className="tags">
                  {t.difficulty && <span className="tag" style={hued(t.difficulty)}>{t.difficulty}</span>}
                  <span className={`tag ${t.reviewed?.length ? 'ok' : 'todo'}`}>{t.reviewed?.length ? (fx ? `${fx} fixes` : 'Reviewed') : 'Not reviewed'}</span>
                </div>
                <h3>{t.title}</h3>
                <div className="meta">{[t.speaker, t.source, minutes(t.duration)].filter(Boolean).join(' · ')}</div>
                <Wave sentences={s} tone="light" max={60} label={`Waveform of ${t.title}`} />
              </a>
            )
          })}
        </div>
      ) : (
        <div className="empty pane">No talk matches “{q || facet}”. <button className="chip" onClick={() => { setQ(''); setFacet('') }}>Show all talks</button></div>
      )}
    </>
  )
}
