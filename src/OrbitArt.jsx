import { useEffect, useRef } from 'react'

export default function OrbitArt({ paused }) {
  const canvas = useRef(null)

  const scene = useRef(null)
  const playback = useRef(paused)
  useEffect(() => {
    playback.current = paused
    scene.current?.setPaused(paused)
  }, [paused])

  useEffect(() => {
    let disposed = false
    import('./orbitScene').then(({ mountScene }) => {
      if (!disposed) scene.current = mountScene(canvas.current, playback.current)
    })
    return () => {
      disposed = true
      scene.current?.dispose()
    }
  }, [])

  return <canvas className="orbit-art" ref={canvas} aria-hidden="true" />
}
