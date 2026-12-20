import type { Sentence } from '../text'

interface Props {
  sentences: Sentence[]
  max?: number
  tone?: 'deep' | 'light'
  live?: boolean
  tall?: boolean
  hot?: number
  onPick?: (i: number) => void
  onHover?: (i: number | null) => void
  label: string
}

/** A talk drawn as sound: one bar per sentence, height = its word count. The shape is the talk. */
export default function Wave({ sentences, max = 90, tone = 'deep', live, tall, hot, onPick, onHover, label }: Props) {
  // Long talks get bucketed so the strip still reads as one waveform.
  const step = Math.max(1, Math.ceil(sentences.length / max))
  const bars: { s: Sentence; i: number }[] = []
  for (let i = 0; i < sentences.length; i += step) {
    const group = sentences.slice(i, i + step)
    const s = group.reduce((a, b) => (b.kind !== 'line' && a.kind === 'line' ? b : b.words > a.words ? { ...b, kind: a.kind === 'line' ? b.kind : a.kind } : a))
    bars.push({ s, i })
  }
  const top = Math.max(12, ...bars.map((b) => b.s.words))
  return (
    <div className={`wave${tone === 'light' ? ' light' : ''}${live ? ' live' : ''}${tall ? ' tall' : ''}`}
      role="img" aria-label={label} onMouseLeave={() => onHover?.(null)}>
      {bars.map(({ s, i }, k) => (
        <i key={k} className={`${s.kind === 'line' ? '' : s.kind}${hot === i ? ' hot' : ''}`}
          style={{ height: `${Math.max(8, (s.words / top) * 100)}%`, animationDelay: `${-((k * 137) % 1100) / 1000}s` }}
          onMouseEnter={() => onHover?.(i)} onClick={() => onPick?.(i)} />
      ))}
    </div>
  )
}

export function WaveKey({ tone = 'light' }: { tone?: 'light' | 'deep' }) {
  const sw = tone === 'light'
    ? { line: 'linear-gradient(#9fa1f8,#433a8e)', fragment: '#2f2870', question: '#a6d3fa', fixed: '#f5d3e6' }
    : { line: 'linear-gradient(#e3e4fd,#9fa1f8)', fragment: '#f5d3e6', question: '#a6d3fa', fixed: '#ffffff' }
  return (
    <div className="wavekey" style={tone === 'deep' ? { color: '#c9cbfb' } : undefined}>
      <span><i className="sw" style={{ background: sw.line }} />One bar per sentence, height is its length</span>
      <span><i className="sw" style={{ background: sw.fragment }} />Short punch, four words or fewer</span>
      <span><i className="sw" style={{ background: sw.question }} />Question to the room</span>
      <span><i className="sw" style={{ background: sw.fixed, boxShadow: 'inset 0 0 0 1px #433a8e' }} />Fixed in review</span>
    </div>
  )
}
