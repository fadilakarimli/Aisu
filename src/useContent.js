import { useEffect, useState } from 'react'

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
  const [content, setContent] = useState(null)
  useEffect(() => {
    if (admin) return
    let active = true
    let busy = false
    let revision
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
      }
    }
    refresh()
    const timer = setInterval(refresh, 10000)
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      active = false
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [admin])
  return content
}
