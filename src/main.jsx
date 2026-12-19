import OrbitArt from './OrbitArt'
import Ecosystem from './Ecosystem'
import '@fontsource-variable/manrope'
import '@fontsource-variable/space-grotesk'
import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { ArrowDown, ArrowRight, ArrowUpRight, Aperture, Clapperboard, Compass, DraftingCompass, Instagram, Linkedin, Mail, Menu, X } from 'lucide-react'
import { publicEmail, socials, translations } from './content'
import { useContent } from './useContent'
import Admin from './Admin'
import './styles.css'

const paths = ['/', '/portfolio', '/skills', '/about', '/contact']
const skillIcons = [Compass, DraftingCompass, Clapperboard]

function Brand() {
  return <Link className="brand" to="/" aria-label="Aitheria"><Aperture size={25} /> Aitheria<span>.</span></Link>
}

function External({ href, children, ...props }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{children}</a>
}

function Header({ t, language, setLanguage }) {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])

  return (
    <header className="header">
      <div className="wrap header-inner">
        <Brand />
        <nav id="site-menu" className={open ? 'nav open' : 'nav'}>
          {paths.map((path, index) => <NavLink to={path} end key={path} onClick={() => setOpen(false)}>{t.nav[index]}</NavLink>)}
        </nav>
        <div className="header-actions">
          <div className="languages" role="group" aria-label={t.lang}>
            {['az', 'en'].map((option) => (
              <button key={option} type="button" aria-pressed={language === option} onClick={() => setLanguage(option)}>{option.toUpperCase()}</button>
            ))}
          </div>
          <button type="button" className="menu-toggle" aria-label={t.menu} aria-controls="site-menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>
    </header>
  )
}

function Portrait() {
  return (
    <div className="portrait">
      <div className="portrait-scene">
        <div className="halo" aria-hidden="true" />
        <OrbitArt />
        <img className="portrait-image" src="/hero-aysu.png" alt="" width="700" height="875" fetchPriority="high" />
      </div>
    </div>
  )
}

function Home({ t, projects, tools }) {
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="eyebrow"><span />{t.role}</p>
            <h1>Aysu <strong>Veysova</strong></h1>
            <p className="hero-intro">{t.intro}</p>
            <div className="actions">
              <Link className="button primary" to="/portfolio">{t.viewWorks}<ArrowUpRight size={19} /></Link>
              <Link className="button quiet" to="/contact">{t.nav[4]}<ArrowRight size={17} /></Link>
            </div>
          </div>
          <Portrait />
          <a className="scroll-link" href="#selected-work" aria-label={t.workTitle}><ArrowDown size={16} /></a>
        </div>
      </section>
      <Ecosystem t={t} tools={tools} />
      <section id="selected-work" className="wrap section work-preview">
        <div className="section-title"><h2>{t.workTitle}</h2><Link className="text-link" to="/portfolio">{t.nav[1]}<ArrowUpRight size={17} /></Link></div>
        <ProjectGrid t={t} items={projects?.slice(0, 3)} />
      </section>
      <section className="wrap section home-about">
        <div className="section-title"><h2>{t.aboutTitle}</h2></div>
        <p>{t.about}</p>
        <Link className="text-link" to="/about">{t.more}<ArrowRight size={17} /></Link>
      </section>
    </>
  )
}

function ProjectGrid({ t, items }) {
  if (!items) return <p role="status">{t.contentStatus}</p>
  if (!items.length) return <p>{t.emptyProjects}</p>
  return (
    <div className="project-grid">
      {items.map(({ id, name, image, url }) => {
        const label = /(^|\.)instagram\.com$/.test(new URL(url).hostname) ? t.instagram : t.openProject
        return (
          <article className="project-card" key={id}>
            <External href={url} aria-label={name + ' — ' + label}>
              <div className="project-art"><img src={image} alt="" loading="lazy" /></div>
              <div className="project-caption"><div><h3>{name}</h3><span>{label}</span></div><ArrowUpRight size={21} /></div>
            </External>
          </article>
        )
      })}
    </div>
  )
}

function PageTitle({ title, children }) {
  return <div className="page-title"><h1>{title}</h1>{children && <p>{children}</p>}</div>
}

function Portfolio({ t, projects }) {
  return <section className="wrap inner-page"><PageTitle title={t.workTitle}>{t.workIntro}</PageTitle><ProjectGrid t={t} items={projects} /></section>
}

function Skills({ t, tools }) {
  return (
    <section className="wrap inner-page">
      <PageTitle title={t.skillsTitle}>{t.skillsIntro}</PageTitle>
      <div className="skill-grid">
        {!tools.some(group => group.length) && <p role="status">{t.contentStatus || t.emptySkills}</p>}
        {tools.map((group, index) => {
          if (!group.length) return null
          const Icon = skillIcons[index]
          return <article className="panel skill" key={index}>
            <Icon /><h2>{t.skillGroups[index]}</h2>
            <ul>{group.map(tool => <li key={tool.id}>
              {tool.url ? <External href={tool.url}>{tool.name}</External> : tool.name}
            </li>)}</ul>
          </article>
        })}
      </div>
    </section>
  )
}

function About({ t }) {
  return (
    <section className="wrap inner-page about-page">
      <div><PageTitle title={t.aboutTitle}>{t.about}</PageTitle><Link className="text-link" to="/skills">{t.skillsTitle}<ArrowRight size={17} /></Link></div>
      <Portrait />
    </section>
  )
}

function Socials({ compact = false }) {
  return (
    <>
      <External href={socials.Instagram} aria-label="Instagram"><Instagram size={19} />{!compact && 'Instagram'}</External>
      <External href={socials.LinkedIn} aria-label="LinkedIn"><Linkedin size={19} />{!compact && 'LinkedIn'}</External>
      <a href={'mailto:' + publicEmail} aria-label={compact ? publicEmail : undefined}><Mail size={19} />{!compact && publicEmail}</a>
    </>
  )
}

function Contact({ t }) {
  const [status, setStatus] = useState('')
  const inquiryId = useRef(null)

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    inquiryId.current ??= crypto.randomUUID()
    setStatus('sending')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, id: inquiryId.current }),
        signal: AbortSignal.timeout(15000),
      })
      const result = await response.json()
      if (response.ok) {
        form.reset()
        inquiryId.current = null
      }
      setStatus(['received', 'saved', 'invalid'].includes(result.status) ? result.status : 'unavailable')
    } catch {
      setStatus('unavailable')
    }
  }

  return (
    <section className="wrap inner-page contact-page">
      <div>
        <PageTitle title={t.contactTitle}>{t.contactIntro}</PageTitle>
        <div className="socials contact-socials"><Socials /></div>
      </div>
      <form className="panel contact-form" onSubmit={submit} onChange={() => { inquiryId.current = null }}>
        <fieldset disabled={status === 'sending'}>
          <label>{t.name}<input name="name" autoComplete="name" maxLength={100} required /></label>
          <label>{t.email}<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
          <label>{t.message}<textarea name="message" rows={5} minLength={10} maxLength={3000} required /></label>
          <label className="trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
          <button className="button primary" type="submit">{status === 'sending' ? t.sending : t.send}<ArrowUpRight size={17} /></button>
        </fieldset>
        <div className="form-status" role="status">{status && status !== 'sending' && t[status]}</div>
      </form>
    </section>
  )
}

function App() {
  const [language, setLanguage] = useState(() => localStorage.getItem('aisu-language') === 'en' ? 'en' : 'az')
  const { pathname } = useLocation()
  const admin = /^\/admin\/?$/.test(pathname)
  const content = useContent(admin)
  const t = translations[language]
  const publicText = { ...t, contentStatus: content?.unavailable ? t.retrying : !content ? t.loading : '' }
  const tools = t.skillGroups.map((_, index) => content?.skills?.filter(skill => skill.category === index) || [])
  useEffect(() => {
    localStorage.setItem('aisu-language', language)
    document.documentElement.lang = admin ? 'az' : language
    if (admin) {
      document.title = 'İdarəetmə — Aitheria'
      return
    }
    const section = t.nav[paths.indexOf(pathname)]
    document.title = pathname === '/' ? 'Aysu Veysova — Aitheria' : (section || t.missing) + ' — Aitheria'
  }, [admin, language, pathname, t])
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  if (admin) return <Admin />

  return (
    <>
      <a className="skip" href="#main">{t.skip}</a>
      <Header t={t} language={language} setLanguage={setLanguage} />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home t={publicText} projects={content?.projects} tools={tools} />} />
          <Route path="/portfolio" element={<Portfolio t={publicText} projects={content?.projects} />} />
          <Route path="/skills" element={<Skills t={publicText} tools={tools} />} />
          <Route path="/about" element={<About t={t} />} />
          <Route path="/contact" element={<Contact t={t} />} />
          <Route path="*" element={<section className="wrap inner-page"><PageTitle title={t.missing} /><Link className="text-link" to="/">{t.nav[0]}<ArrowRight size={17} /></Link></section>} />
        </Routes>
      </main>
      <footer><div className="wrap footer-inner"><Brand /><small>© {new Date().getFullYear()} Aysu Veysova</small><div className="socials"><Socials compact /></div></div></footer>
    </>
  )
}

createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>)
