import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

const revisionKey = 'aisu-published-revision'

export function announcePublication(revision) {
  try {
    localStorage.setItem(revisionKey, String(revision))
  } catch {
    // Public tabs also poll the API when browser storage is disabled.
  }
}

export async function requestContent(method = 'GET', body, query = '') {
  const response = await fetch('/api/content' + query, {
    method,
    cache: 'no-store',
    signal: AbortSignal.timeout(15000),
    headers: method === 'GET' ? {} : { 'Content-Type': 'application/json', 'X-Aisu': 'admin' },
    body: body && JSON.stringify(body),
  })
  if (!response.ok) throw new Error(String(response.status))
  if (response.status !== 204) return response.json()
}

export function useContent(admin) {
  const { pathname } = useLocation()
  const [content, setContent] = useState(null)
  useEffect(() => {
    if (admin) return
    let active = true
    let busy = false
    let pending = false
    let revision
    function onPublish(event) {
      if (event.key !== revisionKey) return
      if (busy) pending = true
      else refresh()
    }
    async function refresh() {
      if (busy || document.hidden) return
      busy = true
      try {
        const data = await requestContent('GET', null, revision == null ? '' : '?revision=' + revision)
        if (active && data) {
          revision = data.revision
          setContent(data)
        }
      } catch {
        if (active) setContent(previous => previous || { unavailable: true })
      } finally {
        busy = false
        if (active && pending) {
          pending = false
          refresh()
        }
      }
    }
    refresh()
    const timer = setInterval(refresh, 5000)
    window.addEventListener('storage', onPublish)
    window.addEventListener('pageshow', refresh)
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      active = false
      clearInterval(timer)
      window.removeEventListener('storage', onPublish)
      window.removeEventListener('pageshow', refresh)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [admin, pathname])
  return content
}
