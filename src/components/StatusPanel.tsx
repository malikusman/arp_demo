import { motion } from 'framer-motion'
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
  const elapsed = formatElapsed(run?.startedAt, run?.completedAt)
  const phase = run?.phase ?? 'idle'
  return (
    <motion.section layout className={`relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-r ${tone[phase]} bg-[#0d1421] p-5`}>
      <h2 className="text-sm uppercase tracking-wide text-slate-300">Status Panel</h2>
      <p className="mt-2 text-2xl font-semibold text-white">{run?.statusMessage ?? 'Awaiting incident trigger'}</p>
      <p className="mt-1 font-mono text-xs text-slate-400">{run ? run.runId : 'run_not_started'}</p>
      <p className="mt-3 text-sm text-slate-300">Duration: {elapsed}</p>
      <motion.div className="absolute bottom-0 left-0 h-1 bg-cyan-400" animate={{ width: `${phaseProgress[phase]}%` }} transition={{ duration: 0.35 }} />
    </motion.section>
  )
}
