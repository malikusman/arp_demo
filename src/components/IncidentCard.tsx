import { motion } from 'framer-motion'
import { SignalBadge } from './SignalBadge'
import { SeverityChip } from './SeverityChip'
import { useARPStore } from '../store/arpStore'
import type { Incident } from '../types/arp.types'

export function IncidentCard({ incident }: { incident: Incident }) {
  const liveMetrics = useARPStore((s) => s.liveMetrics)
  const enrichedSignals = incident.signals.map((signal) => {
    const lower = signal.label.toLowerCase()
    const metric =
      lower.includes('latency')
        ? liveMetrics.find((m) => m.key === 'latency')
        : lower.includes('packet')
          ? liveMetrics.find((m) => m.key === 'packetLoss')
          : lower.includes('cpu') || lower.includes('load')
            ? liveMetrics.find((m) => m.key === 'cpu')
            : lower.includes('error')
              ? liveMetrics.find((m) => m.key === 'errorRate')
              : undefined
    return metric
      ? {
          ...signal,
          value: String(metric.value),
          status: metric.status,
          history: metric.history,
        }
      : signal
  })

  return (
    <motion.section
      initial={{ opacity: 0, y: 32 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-5"
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-[var(--fg)]">{incident.title}</h3>
          <p className="text-sm text-[var(--fg-muted)]">{incident.summary}</p>
        </div>
        <SeverityChip severity={incident.severity} />
      </div>
      <div className="mb-4 grid grid-cols-2 gap-3 text-sm text-[var(--fg-muted)]">
        <p>Service: {incident.service}</p>
        <p>Environment: {incident.environment}</p>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {enrichedSignals.map((signal) => (
          <SignalBadge key={signal.label} signal={signal} />
        ))}
      </div>
    </motion.section>
  )
}
