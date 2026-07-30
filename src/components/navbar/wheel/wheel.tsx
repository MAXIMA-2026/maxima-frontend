import { useEffect, useRef, useState, type CSSProperties } from 'react'

import pegs from '@/assets/navbarComponents/pegs.png'
import stand from '@/assets/navbarComponents/stand.png'
import wheel from '@/assets/navbarComponents/wheel.png'

type WheelProps = {
  className?: string
  style?: CSSProperties
}

const wheelStyles = {
  container: {
    position: 'relative',
    display: 'inline-block',
    width: 96,
    height: 96,
    flexShrink: 0,
    cursor: 'pointer',
    filter: 'drop-shadow(0 5px 4px rgba(40, 19, 73, 0.28))',
  },
  pegsAssembly: {
    position: 'absolute',
    inset: 0,
    transformOrigin: 'center',
    willChange: 'transform',
    zIndex: 0,
  },
  pegs: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 96,
    height: 96,
    pointerEvents: 'none',
    userSelect: 'none',
    zIndex: 0,
  },
  wheel: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 78,
    height: 75,
    transform: 'translate(-50%, -50%)',
    pointerEvents: 'none',
    userSelect: 'none',
    zIndex: 1,
  },
  stand: {
    position: 'absolute',
    bottom: 0,
    left: '50%',
    width: 18,
    height: 55,
    transform: 'translate(-50%, 35%)',
    pointerEvents: 'none',
    userSelect: 'none',
    zIndex: 0,
  },
} satisfies Record<string, CSSProperties>

export default function Wheel({ className = '', style }: WheelProps) {
  const pegsAssemblyRef = useRef<HTMLSpanElement>(null)
  const rotationRef = useRef(0)
  const velocityRef = useRef(0)
  const [isHovered, setIsHovered] = useState(false)
  const [isPressed, setIsPressed] = useState(false)
  const shouldSpin = isHovered || isPressed

  useEffect(() => {
    const pegsAssembly = pegsAssemblyRef.current
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    if (!pegsAssembly || prefersReducedMotion.matches) {
      return
    }

    const element = pegsAssembly
    let animationFrame = 0
    let previousTime = 0

    function animate(time: number) {
      const elapsed = Math.min(time - previousTime || 16, 64)
      previousTime = time

      if (shouldSpin) {
        const spinVelocity = 360 / 900
        const acceleration = 1 - Math.exp(-elapsed / 180)

        velocityRef.current += (spinVelocity - velocityRef.current) * acceleration
        rotationRef.current += velocityRef.current * elapsed
      } else {
        const idleAngle = Math.sin((time / 900) * Math.PI) * 10
        const nearestIdleAngle =
          idleAngle + 360 * Math.round((rotationRef.current - idleAngle) / 360)
        const deceleration = Math.exp(-elapsed / 300)
        const settling = 1 - Math.exp(-elapsed / 800)

        velocityRef.current *= deceleration
        rotationRef.current += velocityRef.current * elapsed
        rotationRef.current += (nearestIdleAngle - rotationRef.current) * settling
      }

      element.style.transform = `rotate(${rotationRef.current}deg)`
      animationFrame = window.requestAnimationFrame(animate)
    }

    animationFrame = window.requestAnimationFrame(animate)

    return () => window.cancelAnimationFrame(animationFrame)
  }, [shouldSpin])

  function handlePointerDown(event: React.PointerEvent<HTMLSpanElement>) {
    event.currentTarget.setPointerCapture(event.pointerId)
    setIsPressed(true)
  }

  function handlePointerEnd(event: React.PointerEvent<HTMLSpanElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    setIsPressed(false)
  }

  return (
    <span
      aria-hidden="true"
      className={className}
      style={{ ...wheelStyles.container, ...style }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
    >
      <span ref={pegsAssemblyRef} style={wheelStyles.pegsAssembly}>
        <img alt="" src={pegs} style={wheelStyles.pegs} />
      </span>
      <img alt="" src={wheel} style={wheelStyles.wheel} />
      <img alt="" src={stand} style={wheelStyles.stand} />
    </span>
  )
}
