import { memo, useEffect, useState, type RefObject } from 'react'
import Crosshair from './Crosshair.jsx'

export const CrosshairOverlay = memo(function CrosshairOverlay({
  containerRef,
}: {
  containerRef: RefObject<HTMLDivElement | null>
}) {
  const [hasFinePointer, setHasFinePointer] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true
    return !window.matchMedia('(pointer: coarse) and (hover: none)').matches
  })

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const mq = window.matchMedia('(pointer: coarse) and (hover: none)')
    const sync = () => setHasFinePointer(!mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  if (!hasFinePointer) return null

  return (
    <Crosshair
      containerRef={containerRef as unknown as null}
      color="#a78bfa"
      thickness={1}
      opacity={0.45}
      gap={6}
      fade={0.35}
      smoothing={0.35}
      showCoordinates={false}
      targetEffect="lock"
      clickPulse
      blendMode="screen"
      style={{ position: 'fixed', zIndex: 40 }}
    />
  )
})
