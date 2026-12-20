/** Ambient orbs behind every view. Placement shifts per view so each page has its own composition. */
const LAYOUTS: Record<string, [string, number, string, string, number][]> = {
  // [colour, size px, left, top, animation seconds]
  lock: [['violet', 460, '-8%', '52%', 12], ['pink', 300, '74%', '6%', 14], ['sky-o', 380, '80%', '64%', 10], ['violet', 96, '14%', '12%', 8]],
  talks: [['violet', 420, '-13%', '38%', 12], ['pink', 270, '80%', '4%', 14], ['sky-o', 340, '86%', '72%', 10], ['violet', 86, '30%', '6%', 8]],
  talk: [['pink', 300, '-9%', '60%', 13], ['sky-o', 260, '88%', '30%', 11], ['violet', 80, '90%', '8%', 8]],
  words: [['sky-o', 380, '-12%', '20%', 12], ['pink', 240, '86%', '60%', 13], ['violet', 110, '70%', '4%', 9]],
  phrases: [['pink', 420, '78%', '-6%', 13], ['violet', 300, '-10%', '62%', 11], ['sky-o', 120, '40%', '82%', 9]],
  notes: [['violet', 340, '82%', '10%', 12], ['sky-o', 260, '-8%', '70%', 11]],
}

export default function Sky({ view }: { view: string }) {
  const orbs = LAYOUTS[view] || LAYOUTS.talks
  return (
    <div className="sky" aria-hidden="true">
      {orbs.map(([c, s, l, t, d], i) => (
        <div key={`${view}${i}`} className={`orb ${c}`}
          style={{ width: s, height: s, left: l, top: t, animationDuration: `${d}s`, transition: 'left 1.2s, top 1.2s' }} />
      ))}
    </div>
  )
}
