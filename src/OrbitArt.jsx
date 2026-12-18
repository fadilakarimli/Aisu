import { useEffect, useRef } from 'react'

export default function OrbitArt() {
  const canvas = useRef(null)

  useEffect(() => {
    let disposed = false
    let cleanup
    import('./orbitScene').then(({ mountScene }) => {
      if (!disposed) cleanup = mountScene(canvas.current)
    })
    return () => {
      disposed = true
      cleanup?.()
    }
  }, [])

  return <canvas className="orbit-art" ref={canvas} aria-hidden="true" />
}
