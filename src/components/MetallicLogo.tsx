import { memo } from 'react'
import MetallicPaint from './MetallicPaint.jsx'
import { USER_LOGO_SRC } from './MoxieLogo'

export const MetallicLogo = memo(function MetallicLogo({
  size = 184,
  ariaLabel = 'Maloxie metallic logo',
}: {
  size?: number
  ariaLabel?: string
}) {
  return (
    <div
      role="img"
      aria-label={ariaLabel}
      style={{
        width: size,
        height: size,
        position: 'relative',
        flexShrink: 0,
      }}
    >
      <MetallicPaint
        imageSrc={USER_LOGO_SRC}
        text={undefined}
        color="#dfd4ff"
        backgroundColor="transparent"
        density={2.2}
        softness={0.12}
        dispersion={0.35}
        distortion={0.07}
        edgeBend={0.65}
        angle={65}
        speed={0.85}
        scale={0.88}
        mouseTilt={0.55}
        lightMode={false}
        intro
        dpr={1.5}
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  )
})
