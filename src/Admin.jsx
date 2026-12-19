import { useEffect, useRef, useState } from 'react'
import { Aperture, ArrowDown, ArrowUp, ArrowUpRight, LogOut, Pencil, Plus, Trash2, X } from 'lucide-react'
import { translations } from './content'
import { icons } from './Ecosystem'
import { announcePublication, requestContent } from './useContent'
import './admin.css'

const categories = translations.az.skillGroups
const messages = {
  400: 'Adları, şəkli və HTTPS keçidlərini yoxla. Hər siyahıda ən çox 100 element ola bilər.',
  401: 'Giriş uğursuz oldu. Parolu yoxla və yenidən daxil ol.',
  409: 'Məzmun başqa pəncərədə dəyişib. Son versiyanı yükləmək üçün səhifəni yenilə.',
  413: 'Şəkil çox böyükdür. Daha kiçik fayl seç.',
  429: 'Giriş cəhdlərinin sayı çoxdur. 10 dəqiqə sonra yenidən yoxla.',
  503: 'Serverə qoşulmaq olmur. MongoDB və admin parametrlərini yoxla.',
}

async function prepareCover(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 12000000) {
    throw new Error('12 MB-a qədər JPG, PNG və ya WebP faylı seç.')
  }
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const image = canvas.toDataURL('image/webp', .85)
  if (!image.startsWith('data:image/webp;') || image.length > 2000000) {
    throw new Error('Şəkli kiçildib yenidən yoxla.')
  }
  return image
}

function Cover({ image, change, busy }) {
  const [reading, setReading] = useState(false)
  const [warning, setWarning] = useState('')
  const internal = image.startsWith('/') || image.startsWith('data:')

  async function upload(event) {
    const file = event.target.files[0]
    if (!file) return
    event.target.value = ''
    setReading(true)
    setWarning('')
    try {
      change('image', await prepareCover(file))
    } catch (error) {
      setWarning(error.name === 'Error' ? error.message : 'Şəkil oxunmadı.')
    } finally {
      setReading(false)
    }
  }

  return (
    <div className="cover-picker">
      {image && (internal || image.startsWith('https://')) &&
        <img className="cover-preview" src={image} referrerPolicy="no-referrer" alt="Üz qabığı" />}
      <label>Üz qabığı
        <input type="file" accept="image/png,image/webp,image/jpeg" disabled={reading} onChange={upload} />
      </label>
      <label>Və ya şəkil keçidi
        <input type="url" pattern="https://.+" placeholder="https://" required={!internal}
          value={internal ? '' : image} disabled={reading} onChange={event => {
            setWarning('')
            change('image', event.target.value)
          }} />
      </label>
      {warning && <p role="alert">{warning}</p>}
      <button className="button primary" disabled={reading || busy || !!warning}>
        {reading ? 'Şəkil hazırlanır…' : busy ? 'Saxlanılır…' : 'Saxla və yayımla'}
      </button>
    </div>
  )
}

function Editor({ item, project, close, save, busy, error }) {
  const modal = useRef(null)
  const [draft, setDraft] = useState(item)
  const change = (field, value) => setDraft(previous => ({ ...previous, [field]: value }))
  useEffect(() => {
    modal.current.showModal()
  }, [])

  function submit(event) {
    event.preventDefault()
    save({ ...draft, id: draft.id || crypto.randomUUID(), name: draft.name.trim(), url: draft.url.trim() })
  }

  return (
    <dialog className="panel editor" aria-labelledby="edit-title" ref={modal}
      onCancel={event => { event.preventDefault(); if (!busy) close() }}>
      <form onSubmit={submit}>
        <fieldset disabled={busy}>
          <div className="admin-bar">
            <h2 id="edit-title">{project ? 'Layihə' : 'Bacarıq'}</h2>
            <button className="icon-button" type="button" aria-label="Bağla" onClick={close}><X /></button>
          </div>
          <label>Ad<input required maxLength={100} pattern=".*\S.*" value={draft.name}
            onChange={event => change('name', event.target.value)} /></label>
          <label>{project ? 'Layihənin keçidi' : 'Keçid (istəyə bağlı)'}
            <input type="url" required={project} pattern="https://.+" maxLength={2048} placeholder="https://"
              value={draft.url} onChange={event => change('url', event.target.value)} />
          </label>
          {project ? <Cover image={draft.image} change={change} busy={busy} /> : <>
            <label>Kateqoriya
              <select value={draft.category} onChange={event => change('category', Number(event.target.value))}>
                {categories.map((category, index) => <option key={category} value={index}>{category}</option>)}
              </select>
            </label>
            <div className="icon-picker" role="group" aria-label="Orbit ikonu">
              {icons.map((Icon, index) => (
                <button key={index} className="icon-button" type="button" aria-label={'İkon ' + (index + 1)}
                  aria-pressed={index === draft.icon} onClick={() => change('icon', index)}><Icon /></button>
              ))}
            </div>
            <button className="button primary">{busy ? 'Saxlanılır…' : 'Saxla və yayımla'}</button>
          </>}
          {error && <p role="alert">{error}</p>}
        </fieldset>
      </form>
    </dialog>
  )
}

export default function Admin() {
  const [data, setData] = useState(null)
  const [section, setSection] = useState('projects')
  const [editor, setEditor] = useState(null)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const project = section === 'projects'

  async function run(action) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await action()
    } catch (failure) {
      if (failure.message === '401') {
        setData(null)
        setEditor(null)
      }
      setError(messages[failure.message] || 'Bağlantı kəsildi. Yenidən yoxla.')
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    run(async () => {
      const session = await requestContent('GET', null, '?session=1')
      if (session.signedIn) setData(await requestContent())
    })
  }, [])

  function signIn(event) {
    event.preventDefault()
    const password = new FormData(event.currentTarget).get('password')
    run(async () => {
      await requestContent('POST', { password })
      setData(await requestContent())
    })
  }

  function publish(items) {
    run(async () => {
      const result = await requestContent('PUT', { ...data, [section]: items })
      announcePublication(result.revision)
      setData(result)
      setEditor(null)
      setNotice('Dəyişikliklər yayımlandı.')
    })
  }

  function save(item) {
    const items = data[section]
    publish(editor.id ? items.map(old => old.id === item.id ? item : old) : [item, ...items])
  }

  function move(index, direction) {
    const items = [...data.projects]
    const [item] = items.splice(index, 1)
    items.splice(index + direction, 0, item)
    publish(items)
  }

  function openEditor(item) {
    setError('')
    setNotice('')
    setEditor(item)
  }

  return (
    <main className="admin wrap">
      <div className="admin-bar admin-top">
        <a href="/" className="brand"><Aperture />Aitheria<span>.</span></a>
        <a href="/" className="text-link" target="_blank" rel="noopener noreferrer">Sayta bax <ArrowUpRight size={17} /></a>
        {data && <button className="icon-button" aria-label="Çıxış" disabled={busy} onClick={() => run(async () => {
          await requestContent('DELETE', {})
          setData(null)
        })}><LogOut /></button>}
      </div>
      {!data ? (
        <form className="panel login" onSubmit={signIn}>
          <h1>Admin girişi</h1>
          <label>Parol<input type="password" name="password" autoComplete="current-password" required /></label>
          <button className="button primary" disabled={busy}>{busy ? 'Yoxlanılır…' : 'Daxil ol'}</button>
          {error && <p role="alert">{error}</p>}
        </form>
      ) : <>
        <h1>Məzmunu idarə et</h1>
        <fieldset disabled={busy}>
          <div className="admin-bar controls">
            {['projects', 'skills'].map((key, index) => (
              <button key={key} className="tab" aria-pressed={section === key}
                onClick={() => { setSection(key); setNotice(''); setError('') }}>
                {translations.az.nav[index + 1]} · {data[key].length}
              </button>
            ))}
            <button className="button primary" onClick={() => openEditor(project
              ? { name: '', url: '', image: '' }
              : { name: '', url: '', category: 0, icon: 1 })}>
              <Plus size={18} />{project ? 'Layihə əlavə et' : 'Bacarıq əlavə et'}
            </button>
          </div>
          <p className="admin-hint">{project ? 'İlk üç layihə ana səhifədə görünür.' : 'Bacarıqlar ana səhifədə və Bacarıqlar bölməsində görünür.'}</p>
          <div role="status">{!editor && (error || (busy ? 'Saxlanılır…' : notice))}</div>
          {!data[section].length && <p>Siyahı boşdur.</p>}
          {data[section].map((item, index) => {
            const Icon = icons[item.icon]
            return <article key={item.id} className="admin-row">
              {project ? <img src={item.image} alt="" /> : <Icon className="admin-symbol" />}
              <div className="admin-name">
                <h2>{item.name}</h2>
                <small>{project ? new URL(item.url).hostname : categories[item.category]}</small>
              </div>
              {project && <>
                <button className="icon-button" aria-label={item.name + ' yuxarı'} disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp /></button>
                <button className="icon-button" aria-label={item.name + ' aşağı'} disabled={index === data.projects.length - 1} onClick={() => move(index, 1)}><ArrowDown /></button>
              </>}
              <button className="icon-button" aria-label={item.name + ' redaktə et'} onClick={() => openEditor(item)}><Pencil /></button>
              <button className="icon-button remove" aria-label={item.name + ' sil'} onClick={() => {
                if (window.confirm('“' + item.name + '” saytdan silinsin?')) publish(data[section].filter(old => old.id !== item.id))
              }}><Trash2 /></button>
            </article>
          })}
        </fieldset>
        {editor && <Editor item={editor} project={project} busy={busy} error={error} save={save}
          close={() => { setEditor(null); setError('') }} />}
      </>}
    </main>
  )
}
