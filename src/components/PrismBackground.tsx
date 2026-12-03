import { memo } from 'react'
import Prism from './Prism.jsx'

const isCoarsePointer =
  typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches

export const PrismBackground = memo(function PrismBackground() {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', transform: 'translateZ(0)' }}>
      <Prism
        animationType="rotate"
        timeScale={0.5}
        height={3.5}
        baseWidth={5.5}
        scale={3.6}
        hueShift={0}
        colorFrequency={1}
        glow={1}
        colors={[]}
        saturation={1.5}
        noise={0}
        offset={undefined}
        interactive={!isCoarsePointer}
        hoverStrength={2}
        inertia={0.05}
        intro
        resolution={0.35}
        lightMode={false}
        dpr={1}
        style={undefined}
      />
    </div>
  )
})
