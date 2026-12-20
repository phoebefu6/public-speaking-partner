import { useMemo, useRef, useState } from 'react'
import type { Correction, Library, Talk } from '../types'
import Wave, { WaveKey } from '../components/Wave'
import { minutes, sentencesOf, stageSplit } from '../text'

type Mode = 'reviewed' | 'verbatim' | 'both'
const LABEL = /^([A-Z][A-Za-z.'’-]*(?:\s+[A-Z][A-Za-z.'’-]*){0,3}):\s*/
const KIND: Record<string, string> = { line: 'Sentence', fragment: 'Short punch', question: 'Question to the room', fixed: 'Fixed in review' }

/** Paragraph text with stage directions dimmed and each fix underlined, so every edit stays visible. */
function Para({ text, who, fixes }: { text: string; who?: string | null; fixes?: Correction[] }) {
  let body = text
  const m = LABEL.exec(body)
  if (m && who) body = body.slice(m[0].length)
  const marks = (fixes || []).filter((f) => f.now && f.type !== 'k' && f.was !== f.now).map((f) => f.now as string)
  const parts: React.ReactNode[] = []
  const pattern = new RegExp(`(${[stageSplit.source, ...marks.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))].join('|')})`, 'gi')
  body.split(pattern).forEach((chunk, i) => {
    if (!chunk) return
    if (new RegExp(`^${stageSplit.source}$`, 'i').test(chunk)) parts.push(<span key={i} className="stage">{chunk}</span>)
    else if (marks.includes(chunk)) parts.push(<mark key={i} className="fix">{chunk}</mark>)
    else parts.push(chunk)
  })
  return <>{m && who && <span className="spk">{who}</span>}<p>{parts}</p></>
}

function FixNotes({ fixes }: { fixes: Correction[] }) {
  return (
    <div className="fixes">
      {fixes.map((f, i) => (
        <div key={i} className="fixnote">
          <span className={`ft ${f.type}`}>{f.type.toUpperCase()}</span>
          {f.type === 'k' ? <span>Craft, left exactly as spoken. {f.why}</span>
            : f.was === f.now ? <span>Flagged, not changed. {f.why}</span>
              : <span><span className="was">{f.was}</span> to <strong>{f.now}</strong>{f.why ? ` - ${f.why}` : ''}</span>}
        </div>
      ))}
    </div>
  )
}

export default function TalkPage({ talk, lib }: { talk: Talk; lib: Library }) {
  const hasReviewed = !!talk.reviewed && talk.reviewed.length === talk.paragraphs.length
  const [mode, setMode] = useState<Mode>(hasReviewed ? 'reviewed' : 'verbatim')
  const [hover, setHover] = useState<number | null>(null)
  const [flash, setFlash] = useState<number | null>(null)
  const sents = useMemo(() => sentencesOf(talk), [talk])
  const refs = useRef<(HTMLDivElement | null)[]>([])
  const byPara = useMemo(() => {
    const m: Record<number, Correction[]> = {}
    for (const c of talk.corrections || []) (m[c.p] ??= []).push(c)
    return m
  }, [talk])
  const words = lib.words.filter((w) => w.talk === talk.id || w.talkTitle === talk.title)
  const lines = lib.phrases.filter((p) => p.talk === talk.id || p.talkTitle === talk.title)

  function jump(i: number) {
    const p = sents[i]?.para ?? 0
    refs.current[p]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setFlash(p); setTimeout(() => setFlash(null), 1400)
  }
  const cur = hover != null ? sents[hover] : null
  const modes: [Mode, string][] = hasReviewed ? [['reviewed', 'Corrected'], ['verbatim', 'Verbatim'], ['both', 'Side by side']] : [['verbatim', 'Verbatim']]

  return (
    <article>
      <a className="back" href="#/talks">&larr; All talks</a>
      <section className="pane deep" style={{ padding: '34px 34px 26px', borderRadius: 30 }}>
        <div className="talkhead">
          <div>
            <div className="eyebrow">{talk.source || 'Talk'}{talk.difficulty ? ` · ${talk.difficulty}` : ''}</div>
            <h1 className="title" style={{ color: '#fff', marginTop: 12 }}>{talk.title}</h1>
            <div className="meta">{[talk.speaker, minutes(talk.duration), talk.words ? `${talk.words.toLocaleString()} words` : '', `${sents.length} sentences`].filter(Boolean).join(' · ')}</div>
          </div>
          {talk.url && <a className="btn" style={{ background: '#fff', color: 'var(--violet)', textDecoration: 'none', whiteSpace: 'nowrap' }} href={talk.url} target="_blank" rel="noopener">Watch the talk</a>}
        </div>
        <Wave sentences={sents} tall max={140} hot={hover ?? undefined} onHover={setHover} onPick={jump} label={`Waveform of ${talk.title}. Each bar is a sentence; select one to jump to it.`} />
        <div className="tip" aria-live="polite">{cur ? <><b>{KIND[cur.kind]} · {cur.words} words</b>{cur.text}</> : <span style={{ color: '#c9cbfb' }}>Hover a bar to hear that sentence. Click to jump to it in the transcript.</span>}</div>
        <WaveKey tone="deep" />
      </section>

      <div className="toolbar">
        <div className="seg pane" role="group" aria-label="Transcript layer">
          {modes.map(([k, l]) => <button key={k} className={mode === k ? 'on' : ''} aria-pressed={mode === k} onClick={() => setMode(k)}>{l}</button>)}
        </div>
        {!hasReviewed && <span className="hint">No reviewed layer yet</span>}
        {!!(talk.corrections || []).length && (
          <div className="legend">
            {[['g', 'Grammar fixed'], ['t', 'Transcript error fixed'], ['q', 'Judgment call, flagged'], ['k', 'Craft, never touched']].map(([k, l]) => <span key={k}><span className={`ft ${k}`}>{k.toUpperCase()}</span>{l}</span>)}
          </div>
        )}
      </div>

      <div className={`pane reader${mode === 'both' ? ' wide' : ''}`}>
        {mode === 'both' && <div className="para split" style={{ paddingBottom: 0, borderBottom: 0 }}><div className="colhead">Verbatim, as spoken</div><div className="colhead">Corrected, every edit shown</div></div>}
        {talk.paragraphs.map((verb, i) => {
          const rev = hasReviewed ? talk.reviewed![i] : verb
          const fx = byPara[i] || []
          const who = talk.speakers?.[i]
          return (
            <div key={i} ref={(el) => { refs.current[i] = el }} className={`para${mode === 'both' ? ' split' : ''}${flash === i ? ' flash' : ''}`}>
              {(mode === 'verbatim' || mode === 'both') && <div className={mode === 'both' ? 'verb' : ''}><Para text={verb} who={who} /></div>}
              {(mode === 'reviewed' || mode === 'both') && <div><Para text={rev} who={who} fixes={fx} />{fx.length > 0 && <FixNotes fixes={fx} />}</div>}
            </div>
          )
        })}
      </div>

      {(talk.languageNotes || talk.craft?.trim() || words.length > 0 || lines.length > 0) && (
        <div className="twocol">
          {talk.craft?.trim() && <div className="pane prose" dangerouslySetInnerHTML={{ __html: talk.craft }} />}
          {talk.languageNotes && <div className="pane prose"><h3>Language notes</h3><div dangerouslySetInnerHTML={{ __html: talk.languageNotes }} /></div>}
          {lines.length > 0 && <div className="pane lineday"><div className="eyebrow">Lines from this talk</div>{lines.slice(0, 3).map((l, i) => <blockquote key={i} style={{ fontSize: 24 }}><span>{l.text}</span></blockquote>)}</div>}
          {words.length > 0 && <div className="pane"><div className="eyebrow">Words from this talk</div><div className="chips" style={{ marginTop: 14, marginBottom: 0 }}>{words.map((w) => <a key={w.word} className="chip" href="#/words">{w.word}</a>)}</div></div>}
        </div>
      )}
    </article>
  )
}
