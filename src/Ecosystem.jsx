import {
  BrainCog, Brush, Clapperboard, Image, MessageSquareText, PenTool,
  Sparkles, Video, WandSparkles,
} from 'lucide-react'
import './ecosystem.css'

export const icons = [
  MessageSquareText, Sparkles, BrainCog,
  Brush, Image, PenTool,
  WandSparkles, Clapperboard, Video,
]

export default function Ecosystem({ t, tools }) {
  const rings = tools.map((group, index) => group.slice(0, [6, 9, 12][index]))
  const extra = tools.flatMap((group, index) => group.slice(rings[index].length))
  if (!tools.some(group => group.length)) return null
  return (
    <section className="ecosystem" aria-labelledby="ecosystem-title">
      <div className="wrap section-title">
        <h2 id="ecosystem-title">{t.ecosystem}</h2>
      </div>
      <div className="universe">
        <img className="core" src="/avatar-aysu.png" alt="Aysu Veysova" loading="lazy" />
        {rings.map((group, ring) => group.length > 0 && (
          <div key={ring} className={'plane plane-' + ring}>
            <div className="track">
              {group.map((tool, index) => {
                const Icon = icons[tool.icon]
                const angle = index * 360 / group.length + [35, 96, 155][ring]
                return (
                  <div className="spoke" key={tool.id} style={{ '--angle': angle + 'deg' }}>
                    <div className="satellite">
                      <a className="tool-orb" aria-label={tool.name} href={tool.url || "/skills"}>
                        <Icon aria-hidden="true" />
                        <span>{tool.name}</span>
                      </a>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
      {extra.length > 0 && <div className="wrap extra-skills">
        {extra.map(tool => <a key={tool.id} href={tool.url || '/skills'}>{tool.name}</a>)}
      </div>}
    </section>
  )
}
