import { useEffect, useState } from 'react'
import { getGlassEngine, prepareGlassEngine } from './engine'

export function useGlassEngine(disabled: boolean) {
  const [engine, setEngine] = useState(getGlassEngine)
  useEffect(() => {
    if (disabled || engine) return
    let mounted = true
    void prepareGlassEngine().then((ready) => {
      if (mounted && ready) setEngine(ready)
    })
    return () => {
      mounted = false
    }
  }, [disabled, engine])
  return disabled ? null : engine
}
