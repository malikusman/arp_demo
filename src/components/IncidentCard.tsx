import { motion } from 'framer-motion'
import { SignalBadge } from './SignalBadge'
import { SeverityChip } from './SeverityChip'
import type { Incident } from '../types/arp.types'

export function IncidentCard({ incident }: { incident: Incident }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 32 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="rounded-xl border border-white/10 bg-[#0d1421] p-5"
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-white">{incident.title}</h3>
          <p className="text-sm text-slate-300">{incident.summary}</p>
        </div>
        <SeverityChip severity={incident.severity} />
      </div>
      <div className="mb-4 grid grid-cols-2 gap-3 text-sm text-slate-300">
        <p>Service: {incident.service}</p>
        <p>Environment: {incident.environment}</p>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {incident.signals.map((signal) => (
          <SignalBadge key={signal.label} signal={signal} />
        ))}
      </div>
    </motion.section>
  )
}
