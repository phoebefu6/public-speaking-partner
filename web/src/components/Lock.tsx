import { useState } from 'react'
import Mark from './Mark'
import Wave from './Wave'
import type { Sentence } from '../text'

// Decorative only: a fixed waveform so the lock page shows what lives inside, without decrypting anything.
const DEMO: Sentence[] = [9, 12, 3, 14, 4, 10, 13, 3, 3, 17, 3, 11, 7, 12, 13, 9, 7, 10, 14, 15, 10, 10, 8, 1, 5, 8, 7, 9, 9, 4, 5]
  .map((w, i) => ({ text: '', words: w, para: 0, kind: w <= 4 ? 'fragment' : i % 9 === 4 ? 'question' : i === 9 ? 'fixed' : 'line' }))

export default function Lock({ onUnlock }: { onUnlock: (pass: string) => Promise<void> }) {
  const [pass, setPass] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [bad, setBad] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!pass.trim()) { setBad(true); setMsg('Type the passphrase to open the library.'); return }
    setBusy(true); setBad(false); setMsg('Unlocking, this takes a second...')
    try { await onUnlock(pass.trim()) } catch {
      setBad(true); setMsg('That passphrase did not open the library. Check it and try again.')
    } finally { setBusy(false) }
  }

  return (
    <div className="lock">
      <div className="view" style={{ width: 'min(760px, 100%)' }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, marginBottom: 30 }}>
          <Mark size={36} /><span style={{ font: '700 18px var(--display)', letterSpacing: '-.02em' }}>Speech Partner</span>
        </div>
        <h1 className="mega">Hear the <em>craft.</em></h1>
        <p className="lede" style={{ margin: '0 auto' }}>Great talks, read line by line. Every fix shown, every word sourced, every line worth saying out loud.</p>
        <div className="pane deep" style={{ margin: '40px auto 0', maxWidth: 560, padding: '20px 26px' }}>
          <div className="eyebrow" style={{ textAlign: 'left' }}>What one talk looks like</div>
          <Wave sentences={DEMO} live label="Example waveform of a talk, one bar per sentence" />
        </div>
        <form className="pane" onSubmit={submit} style={{ borderRadius: 22 }}>
          <label htmlFor="pass" className="sr">Passphrase</label>
          <input id="pass" className="field" type="password" autoComplete="current-password" placeholder="Passphrase"
            value={pass} onChange={(e) => setPass(e.target.value)} autoFocus />
          <button className="btn" disabled={busy}>{busy ? 'Opening' : 'Open library'}</button>
        </form>
        <p className={`msg${bad ? ' bad' : ''}`} role="status" aria-live="polite">{msg}</p>
      </div>
    </div>
  )
}
