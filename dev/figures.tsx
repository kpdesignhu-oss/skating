import { createRoot } from 'react-dom/client'
import '../src/index.css'
import { ANIMATIONS } from '../src/data/poses'
import { Figure } from '../src/components/Figure'
// Static grid of every keyframe, for visual checks
const only = new URLSearchParams(location.search).get('a')
const items = Object.entries(ANIMATIONS).filter(([k]) => !only || only.split(',').includes(k))
function One({ id, i }: { id: string; i: number }) {
  const a = ANIMATIONS[id]
  const one = { ...a, frames: [a.frames[i]], still: 0 }
  ANIMATIONS[`${id}__${i}`] = one
  return <div style={{ border: '1px solid #333', color: '#888', font: '11px sans-serif' }}>{id} #{i}<Figure animation={`${id}__${i}`} paused className="w-full" /></div>
}
createRoot(document.getElementById('root')!).render(
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, padding: 6 }}>
    {items.flatMap(([id, a]) => a.frames.map((_, i) => <One key={id + i} id={id} i={i} />))}
  </div>,
)
