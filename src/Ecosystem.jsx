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

const links = {
  ChatGPT: 'https://chatgpt.com/',
  Gemini: 'https://gemini.google.com/',
  Claude: 'https://claude.ai/',
  Midjourney: 'https://www.midjourney.com/',
  Photoshop: 'https://www.adobe.com/products/photoshop.html',
  Illustrator: 'https://www.adobe.com/products/illustrator.html',
  'After Effects': 'https://www.adobe.com/products/aftereffects.html',
  Kling: 'https://klingai.com/',
  Veo: 'https://deepmind.google/models/veo/',
}

export default function Ecosystem({ t, paused, toggleMotion }) {
  return (
    <section className="ecosystem" aria-labelledby="ecosystem-title">
      <div className="wrap section-title">
        <h2 id="ecosystem-title">{t.ecosystem}</h2>
        <button className="playback" aria-label={paused ? t.play : t.pause}
          onClick={toggleMotion}>
          {paused ? <Play size={18} /> : <Pause size={18} />}
        </button>
      </div>
      <div className="universe" data-paused={paused}>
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
                      <a className="tool-orb" aria-label={tool} href={links[tool]}>
                        <Icon aria-hidden="true" />
                        <span>{tool}</span>
                      </a>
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
