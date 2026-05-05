import { motion } from 'framer-motion'

const colorFor = (status: 'normal' | 'warning' | 'critical'): string =>
  status === 'critical' ? '#ef4444' : status === 'warning' ? '#f59e0b' : '#10b981'

export function Sparkline({
  points,
  status,
  height = 24,
}: {
  points: number[]
  status: 'normal' | 'warning' | 'critical'
  height?: number
}) {
  const width = 120
  const max = Math.max(...points, 1)
  const min = Math.min(...points, 0)
  const span = max - min || 1
  const step = width / Math.max(points.length - 1, 1)
  const path = points
    .map((point, idx) => {
      const x = idx * step
      const y = height - ((point - min) / span) * height
      return `${idx === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`
    })
    .join(' ')

  const area = `${path} L ${width} ${height} L 0 ${height} Z`
  const color = colorFor(status)

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-7 w-full">
      <defs>
        <linearGradient id={`spark-fill-${status}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#spark-fill-${status})`} />
      <motion.path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth="2"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      />
    </svg>
  )
}
