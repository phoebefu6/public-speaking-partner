import type { Note } from '../types'

export default function Notes({ notes, title, sub }: { notes: Note[]; title: string; sub: string }) {
  return (
    <>
      <header className="hero" style={{ textAlign: 'left', margin: '20px 0 36px' }}>
        <h1 className="mega" style={{ fontSize: 'clamp(48px,7vw,104px)' }}>{title}<em>.</em></h1>
        <p className="lede" style={{ margin: '18px 0 0' }}>{sub}</p>
      </header>
      {notes.length ? (
        <div className="notes">
          {notes.map((n) => <article key={n.title} className="pane prose"><h3>{n.title}</h3><div dangerouslySetInnerHTML={{ __html: n.body }} /></article>)}
        </div>
      ) : <div className="empty pane">No {title.toLowerCase()} notes yet. They appear here after the next build.</div>}
    </>
  )
}
