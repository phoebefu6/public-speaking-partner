import { useEffect, useMemo, useState } from 'react'
import { unlock } from './crypto'
import type { Library } from './types'
import Lock from './components/Lock'
import Sky from './components/Sky'
import Mark from './components/Mark'
import Talks from './views/Talks'
import TalkPage from './views/TalkPage'
import Words from './views/Words'
import Phrases from './views/Phrases'
import Notes from './views/Notes'

const KEY = 'sp-pass'
const TABS: [string, string][] = [['#/talks', 'Talks'], ['#/words', 'Words'], ['#/phrases', 'Phrases'], ['#/craft', 'Craft'], ['#/coaching', 'Coaching']]

function useHash() {
  const [hash, setHash] = useState(location.hash || '#/talks')
  useEffect(() => {
    const on = () => { setHash(location.hash || '#/talks'); window.scrollTo({ top: 0 }) }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return hash
}

export default function App() {
  const [lib, setLib] = useState<Library | null>(null)
  const [checking, setChecking] = useState(true)
  const hash = useHash()

  async function open(pass: string) {
    const data = await unlock(pass)
    try { sessionStorage.setItem(KEY, pass) } catch { /* private mode */ }
    setLib(data)
  }
  useEffect(() => {
    let saved: string | null = null
    try { saved = sessionStorage.getItem(KEY) } catch { /* ignore */ }
    if (!saved) { setChecking(false); return }
    open(saved).catch(() => { try { sessionStorage.removeItem(KEY) } catch { /* ignore */ } }).finally(() => setChecking(false))
  }, [])

  const view = !lib ? 'lock' : hash.startsWith('#/talk/') ? 'talk' : hash.startsWith('#/words') ? 'words'
    : hash.startsWith('#/phrases') ? 'phrases' : hash.startsWith('#/craft') || hash.startsWith('#/coaching') ? 'notes' : 'talks'

  const page = useMemo(() => {
    if (!lib) return null
    if (hash.startsWith('#/talk/')) {
      const id = decodeURIComponent(hash.slice(7))
      const t = lib.talks.find((x) => x.id === id)
      return t ? <TalkPage key={id} talk={t} lib={lib} /> : <div className="empty">That talk is not in the library. <a href="#/talks">Back to all talks</a></div>
    }
    if (hash.startsWith('#/words')) return <Words lib={lib} />
    if (hash.startsWith('#/phrases')) return <Phrases lib={lib} />
    if (hash.startsWith('#/craft')) return <Notes key="craft" notes={lib.craft} title="Craft" sub="One note per talk: the opening move, the spine, the devices, the close." />
    if (hash.startsWith('#/coaching')) return <Notes key="coaching" notes={lib.coaching} title="Coaching" sub="Recurring patterns across the whole library." />
    return <Talks lib={lib} />
  }, [lib, hash])

  if (checking) return <Sky view="lock" />
  if (!lib) return <><Sky view="lock" /><Lock onUnlock={open} /></>

  return (
    <>
      <Sky view={view} />
      <div className="top">
        <div className="navbar">
          <a className="brand" href="#/talks"><Mark size={28} /><span>Speech Partner</span></a>
          <nav aria-label="Sections">
            {TABS.map(([href, label]) => {
              const on = hash.startsWith(href) || (href === '#/talks' && (view === 'talk' || view === 'talks'))
              return <a key={href} href={href} className={on ? 'on' : ''} aria-current={on ? 'page' : undefined}>{label}</a>
            })}
          </nav>
          <button className="lockbtn" onClick={() => { try { sessionStorage.removeItem(KEY) } catch { /* ignore */ } setLib(null) }}>Lock</button>
        </div>
      </div>
      <main key={hash} className="view">{page}</main>
    </>
  )
}
