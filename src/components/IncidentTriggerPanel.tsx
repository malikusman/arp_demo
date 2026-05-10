import { motion } from 'framer-motion'
import { Activity, CheckCircle2, Cpu, LoaderCircle, Network, TrendingUp, Wifi, XCircle } from 'lucide-react'
import { SeverityChip } from './SeverityChip'
import type { IncidentScenario } from '../types/arp.types'

const iconMap = { Activity, Network, TrendingUp, Wifi, Cpu } as const

interface IncidentTriggerPanelProps {
  scenarios: IncidentScenario[]
  activeScenarioId: string | null
  runPhase: 'idle' | 'running' | 'completed' | 'error'
  lastScenarioId: string | null
  lastConfidence: number | null
  onTrigger: (scenario: IncidentScenario) => void
}

export function IncidentTriggerPanel({
  scenarios,
  activeScenarioId,
  runPhase,
  lastScenarioId,
  lastConfidence,
  onTrigger,
}: IncidentTriggerPanelProps) {
  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-4">
      <h2 className="mb-3 text-sm uppercase tracking-wide text-[var(--fg-muted)]">Incident Trigger Panel</h2>
      <motion.div initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.07 } } }} className="space-y-2">
        {scenarios.map((scenario) => {
          const Icon = iconMap[scenario.icon as keyof typeof iconMap] ?? Activity
          const isActive = activeScenarioId === scenario.id && runPhase === 'running'
          const isCompleted = lastScenarioId === scenario.id && runPhase === 'completed'
          const isError = lastScenarioId === scenario.id && runPhase === 'error'
          return (
            <motion.button
              key={scenario.id}
              variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}
              type="button"
              onClick={() => onTrigger(scenario)}
              disabled={runPhase === 'running'}
              className={`w-full rounded-lg border p-3 text-left transition-all hover:-translate-y-0.5 ${
                isError
                  ? 'border-red-400/60 bg-red-500/10'
                  : isCompleted
                    ? 'border-emerald-400/60 bg-emerald-500/10'
                    : isActive
                      ? 'border-cyan-400 bg-cyan-500/10'
                      : 'border-[var(--border)] bg-[var(--panel-muted)] hover:border-cyan-300/60'
              }`}
              aria-label={`Trigger ${scenario.label}`}
            >
              <div className="mb-1 flex items-center justify-between">
                <p className={`inline-flex items-center gap-2 ${isActive ? 'text-cyan-200' : 'text-[var(--fg)]'}`}>
                  <Icon className="h-4 w-4 text-cyan-300" />
                  {scenario.label}
                </p>
                {isActive ? (
                  <LoaderCircle className="h-4 w-4 animate-spin text-cyan-300" />
                ) : isCompleted ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                ) : isError ? (
                  <XCircle className="h-4 w-4 text-red-400" />
                ) : (
                  <SeverityChip severity={scenario.defaultSeverity} />
                )}
              </div>
              <p className="text-sm text-[var(--fg-muted)]">{scenario.description}</p>
              {isActive && <p className="mt-1 text-xs text-cyan-300">AI analyzing...</p>}
              {isCompleted && <p className="mt-1 text-xs text-emerald-300">Resolved · Confidence {lastConfidence ?? 0}%</p>}
              {isError && <p className="mt-1 text-xs text-red-300">Agent error — retry</p>}
            </motion.button>
          )
        })}
      </motion.div>
    </section>
  )
}
