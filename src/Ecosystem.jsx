import { useState } from 'react'
import {
  BrainCog, Brush, Clapperboard, Image, MessageSquareText, Pause, PenTool,
  Play, Sparkles, Video, WandSparkles,
} from 'lucide-react'
import { tools } from './content'
import './ecosystem.css'

const icons = [
  [MessageSquareText, Sparkles, BrainCog],
  [Brush, Image, PenTool],
  [WandSparkles, Clapperboard, Video],
]

export default function Ecosystem({ t, paused, toggleMotion }) {
  const [selected, setSelected] = useState(null)

  return (
    <section className="ecosystem" aria-labelledby="ecosystem-title">
      <div className="wrap section-title">
        <h2 id="ecosystem-title">{t.ecosystem}</h2>
        <button className="playback" aria-label={paused ? t.play : t.pause}
          onClick={() => { setSelected(null); toggleMotion() }}>
          {paused ? <Play size={18} /> : <Pause size={18} />}
        </button>
      </div>
      <div className="universe" data-paused={paused || !!selected}
        onKeyDown={event => { if (event.key === 'Escape') setSelected(null) }}>
        <img className="core" src="/avatar-aysu.png" alt="Aysu Veysova" loading="lazy" />
        {tools.map((group, ring) => (
          <div key={group[0]} className={'plane plane-' + ring}>
            <div className="track">
              {group.map((tool, index) => {
                const Icon = icons[ring][index]
                const angle = index * 120 + [35, 96, 155][ring]
                return (
                  <div className="spoke" key={tool} style={{ '--angle': angle + 'deg' }}>
                    <div className="satellite">
                      <button type="button" className="tool-orb" aria-label={tool}
                        aria-pressed={selected === tool}
                        onClick={() => setSelected(selected === tool ? null : tool)}>
                        <Icon aria-hidden="true" />
                        <span>{tool}</span>
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
