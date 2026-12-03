import { memo } from 'react'
import GradualBlur from './GradualBlur.jsx'

export const GradualBlurFooter = memo(function GradualBlurFooter() {
  return (
    <GradualBlur
      position="bottom"
      target="page"
      height="5rem"
      width={undefined}
      strength={2}
      layers={3}
      curve="bezier"
      exponential
      opacity={1}
      tint="#060010"
      autoHide
      container={undefined}
      zIndex={35}
      style={undefined}
    />
  )
})
