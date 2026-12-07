import { useEffect, useRef } from 'react'
import { MapEngine } from './engine'

export default function MapCanvas({ engineRef }) {
  const ref = useRef(null)
  useEffect(() => {
    const engine = new MapEngine(ref.current)
    engineRef.current = engine
    if (import.meta.env.DEV) window.__mapEngine = engine
    return () => engine.destroy()
  }, [engineRef])
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden="true" />
}