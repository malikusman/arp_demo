import { motion } from 'framer-motion'
import { Activity, CheckCircle2, Cpu, Network, TrendingUp, Wifi } from 'lucide-react'
import { SeverityChip } from './SeverityChip'
import type { IncidentScenario, IncidentSeverity } from '../types/arp.types'

const iconMap = { Activity, Network, TrendingUp, Wifi, Cpu } as const

interface IncidentTriggerPanelProps {
  scenarios: IncidentScenario[]
  activeScenarioId: string | null
  disabled: boolean
  onTrigger: (scenario: IncidentScenario) => void
  onCustomTrigger: (description: string, severity: IncidentSeverity) => void
  customMode: boolean
  setCustomMode: (enabled: boolean) => void
}

export function IncidentTriggerPanel({
  scenarios,
  activeScenarioId,
  disabled,
  onTrigger,
  onCustomTrigger,
  customMode,
  setCustomMode,
}: IncidentTriggerPanelProps) {
  return (
    <section className="rounded-xl border border-white/10 bg-[#0d1421] p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm uppercase tracking-wide text-slate-300">Incident Trigger Panel</h2>
        <button type="button" className="rounded-md border border-white/10 px-2 py-1 text-xs" onClick={() => setCustomMode(!customMode)}>
          {customMode ? 'Preset Scenarios' : 'Custom Incident'}
        </button>
      </div>
      {customMode ? (
        <CustomIncidentForm disabled={disabled} onSubmit={onCustomTrigger} />
      ) : (
        <motion.div initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.07 } } }} className="space-y-2">
          {scenarios.map((scenario) => {
            const Icon = iconMap[scenario.icon as keyof typeof iconMap] ?? Activity
            const active = activeScenarioId === scenario.id
            return (
              <motion.button
                key={scenario.id}
                variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}
                type="button"
                onClick={() => onTrigger(scenario)}
                disabled={disabled}
                className={`w-full rounded-lg border p-3 text-left transition-all hover:-translate-y-0.5 ${active ? 'border-cyan-400 bg-cyan-500/10' : 'border-white/10 hover:border-white/30'}`}
                aria-label={`Trigger ${scenario.label}`}
              >
                <div className="mb-1 flex items-center justify-between">
                  <p className="inline-flex items-center gap-2 text-white"><Icon className="h-4 w-4 text-cyan-300" />{scenario.label}</p>
                  {active ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <SeverityChip severity={scenario.defaultSeverity} />}
                </div>
                <p className="text-sm text-slate-300">{scenario.description}</p>
              </motion.button>
            )
          })}
        </motion.div>
      )}
    </section>
  )
}

function CustomIncidentForm({
  disabled,
  onSubmit,
}: {
  disabled: boolean
  onSubmit: (description: string, severity: IncidentSeverity) => void
}) {
  return (
    <form
      className="space-y-2"
      onSubmit={(event) => {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        onSubmit(String(form.get('description') ?? ''), String(form.get('severity') ?? 'warning') as IncidentSeverity)
      }}
    >
      <textarea
        name="description"
        required
        disabled={disabled}
        className="min-h-[120px] w-full rounded-md border border-white/10 bg-[#08101b] p-2 text-sm text-white"
        placeholder="Describe the incident..."
      />
      <div className="flex items-center gap-2">
        <select name="severity" className="rounded-md border border-white/10 bg-[#08101b] px-2 py-1 text-sm text-white">
          <option value="info">info</option>
          <option value="warning">warning</option>
          <option value="major">major</option>
          <option value="critical">critical</option>
        </select>
        <button type="submit" disabled={disabled} className="rounded-md bg-cyan-500 px-3 py-1 text-sm text-black">
          Trigger custom incident
        </button>
      </div>
    </form>
  )
}
