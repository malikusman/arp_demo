import { motion } from 'framer-motion'
import { Bot, CheckCircle2, CircleDot, FileText, Search, ShieldAlert, User, Wrench } from 'lucide-react'
import type { TimelineEntry } from '../types/arp.types'
import { formatClock } from '../utils/formatters'

const iconMap = {
  alert: ShieldAlert,
  ai: Bot,
  doc: FileText,
  analysis: Search,
  human: User,
  success: CheckCircle2,
  ops: Wrench,
} as const

export function IncidentTimeline({ entries }: { entries: TimelineEntry[] }) {
  return (
    <section className="rounded-xl border border-[rgba(0,212,255,0.08)] bg-[#0d1421] p-4">
      <h3 className="mb-3 text-sm uppercase tracking-[0.15em] text-slate-300">Incident Timeline</h3>
      <div className="space-y-2">
        {entries.map((entry) => {
          const Icon = iconMap[entry.icon] ?? CircleDot
          return (
            <motion.article
              key={entry.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              className="grid grid-cols-[auto_auto_1fr] items-start gap-3 border-l border-[rgba(0,212,255,0.2)] pl-3"
            >
              <span className="font-mono text-xs text-slate-500">{formatClock(entry.timestamp)}</span>
              <Icon className="mt-0.5 h-4 w-4 text-cyan-300" />
              <p className="text-sm text-slate-200">{entry.text}</p>
            </motion.article>
          )
        })}
      </div>
    </section>
  )
}
