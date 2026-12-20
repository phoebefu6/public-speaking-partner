import { useId } from 'react'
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

/** A talk drawn as sound: one bar per sentence, height = its word count. The shape is the talk.
    Drawn as one clipped SVG with fixed bar geometry: an earlier CSS-bar version drew stray
    full-height lines across the page on Phoebe's Chrome (2026-12-20), so nothing here can
    paint outside its own box. */
export default function Wave({ sentences, max = 90, tone = 'deep', live, tall, hot, onPick, onHover, label }: Props) {
  const uid = useId().replace(/:/g, '')
  const step = Math.max(1, Math.ceil(sentences.length / max))
  const bars: { s: Sentence; i: number }[] = []
  for (let i = 0; i < sentences.length; i += step) {
    const group = sentences.slice(i, i + step)
    const pickOne = group.find((g) => g.kind !== 'line') || group.reduce((a, b) => (b.words > a.words ? b : a))
    bars.push({ s: { ...pickOne, words: Math.max(...group.map((g) => g.words)) }, i })
  }
  const top = Math.max(12, ...bars.map((b) => (Number.isFinite(b.s.words) ? b.s.words : 0)))
  const W = 10
  const n = Math.max(bars.length, Math.round(max * 0.6))
  const width = n * W
  const x0 = (width - bars.length * W) / 2
  return (
    <svg className={`wave${tone === 'light' ? ' light' : ''}${live ? ' live' : ''}${tall ? ' tall' : ''}`}
      viewBox={`0 0 ${width} 100`} preserveAspectRatio="none" role="img" aria-label={label}
      onMouseLeave={() => onHover?.(null)}>
      <defs>
        <linearGradient id={`g${uid}`} x1="0" y1="0" x2="0" y2="1">
          {tone === 'light'
            ? <><stop offset="0" stopColor="#9fa1f8" /><stop offset="1" stopColor="#433a8e" /></>
            : <><stop offset="0" stopColor="#e3e4fd" /><stop offset="1" stopColor="#9fa1f8" /></>}
        </linearGradient>
        <clipPath id={`c${uid}`}><rect x="0" y="0" width={width} height="100" /></clipPath>
      </defs>
      <g clipPath={`url(#c${uid})`}>
        {bars.map(({ s, i }, k) => {
          const ratio = Math.min(1, Math.max(0.08, (Number.isFinite(s.words) ? s.words : 0) / top))
          const h = ratio * 96
          return (
            <rect key={k} className={`${s.kind}${hot === i ? ' hot' : ''}`}
              x={x0 + k * W + 2} y={(100 - h) / 2} width={W - 4} height={h} rx="2"
              fill={s.kind === 'line' ? `url(#g${uid})` : undefined}
              style={live ? { animationDelay: `${-((k * 137) % 1100) / 1000}s` } : undefined}
              onMouseEnter={() => onHover?.(i)} onClick={() => onPick?.(i)} />
          )
        })}
      </g>
    </svg>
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
