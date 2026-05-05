import { animate, motion, useMotionValue, useMotionValueEvent, useTransform } from 'framer-motion'
import { useEffect, useState } from 'react'

const colorFor = (value: number) => (value < 70 ? '#EF4444' : value <= 85 ? '#F59E0B' : '#10B981')

export function ConfidenceMeter({ value }: { value: number }) {
  const progress = useMotionValue(0)
  const [displayValue, setDisplayValue] = useState(0)
  useMotionValueEvent(progress, 'change', (latest) => setDisplayValue(Math.round(latest)))

  useEffect(() => {
    const controls = animate(progress, value, { duration: 1.2, ease: 'easeOut' })
    return () => controls.stop()
  }, [progress, value])

  const radius = 50
  const circumference = 2 * Math.PI * radius
  const stroke = colorFor(value)

  return (
    <div className="relative flex h-32 w-32 items-center justify-center">
      <svg className="h-full w-full -rotate-90">
        <circle cx="64" cy="64" r={radius} stroke="rgba(255,255,255,0.08)" strokeWidth="8" fill="none" />
        <motion.circle
          cx="64"
          cy="64"
          r={radius}
          stroke={stroke}
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          style={{
            strokeDasharray: circumference,
            strokeDashoffset: useTransform(progress, (v) => circumference - (v / 100) * circumference),
          }}
        />
      </svg>
      <motion.span className="absolute text-xl font-semibold text-white">{displayValue}%</motion.span>
    </div>
  )
}
