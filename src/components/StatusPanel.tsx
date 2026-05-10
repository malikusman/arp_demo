import { motion } from 'framer-motion'
import { useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useARPStore } from '../store/arpStore'
import type { ARPRun } from '../types/arp.types'
import { formatElapsed, phaseProgress } from '../utils/formatters'

const tone = {
  idle: 'from-white/0 to-white/0',
  connecting: 'from-cyan-500/15 to-cyan-500/0',
  analyzing: 'from-cyan-400/20 to-cyan-500/0',
  planning: 'from-blue-500/20 to-cyan-500/0',
  executing: 'from-indigo-500/20 to-cyan-500/0',
  completed: 'from-emerald-500/20 to-emerald-500/0',
  error: 'from-red-500/20 to-red-500/0',
}

export function StatusPanel({ run }: { run: ARPRun | null }) {
  const { slaMsInitial, slaMsRemaining } = useARPStore(
    useShallow((s) => ({ slaMsInitial: s.slaMsInitial, slaMsRemaining: s.slaMsRemaining })),
  )
  const elapsed = formatElapsed(run?.startedAt, run?.completedAt)
  const phase = run?.phase ?? 'idle'
  const ratio = useMemo(() => (slaMsInitial ? slaMsRemaining / slaMsInitial : 1), [slaMsInitial, slaMsRemaining])
  const slaColor = ratio < 0.2 ? 'text-red-300' : ratio < 0.5 ? 'text-amber-300' : 'text-emerald-300'
  const minutes = Math.floor(slaMsRemaining / 60000)
  const seconds = Math.floor((slaMsRemaining % 60000) / 1000)
  return (
    <motion.section layout className={`relative overflow-hidden rounded-xl border border-[var(--border)] bg-gradient-to-r ${tone[phase]} bg-[var(--panel)] p-5`}>
      <h2 className="text-sm uppercase tracking-wide text-[var(--fg-muted)]">Status Panel</h2>
      <p className="mt-2 text-2xl font-semibold text-[var(--fg)]">{run?.statusMessage ?? 'Awaiting incident trigger'}</p>
      <p className="mt-1 font-mono text-xs text-[var(--fg-muted)]">{run ? run.runId : 'run_not_started'}</p>
      <p className="mt-3 text-sm text-[var(--fg-muted)]">Duration: {elapsed}</p>
      <p className={`mt-1 font-mono text-sm ${slaColor}`}>
        {phase === 'completed' ? `SLA maintained — resolved with ${minutes}:${String(seconds).padStart(2, '0')} remaining` : `SLA breach in ${minutes}:${String(seconds).padStart(2, '0')}`}
      </p>
      <motion.div className="absolute bottom-0 left-0 h-1 bg-cyan-400" animate={{ width: `${phaseProgress[phase]}%` }} transition={{ duration: 0.35 }} />
    </motion.section>
  )
}
