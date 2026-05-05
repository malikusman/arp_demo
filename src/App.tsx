import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Header } from './components/Header'
import { IncidentTriggerPanel } from './components/IncidentTriggerPanel'
import { StatusPanel } from './components/StatusPanel'
import { ExecutionTrace } from './components/ExecutionTrace'
import { IncidentCard } from './components/IncidentCard'
import { PlanCard } from './components/PlanCard'
import { INCIDENT_SCENARIOS } from './data/incidents'
import { useARPEngine } from './hooks/useARPEngine'
import { useARPStore } from './store/arpStore'
import type { IncidentScenario, IncidentSeverity } from './types/arp.types'

const mode = ((import.meta.env.VITE_ARP_MODE as string | undefined) ?? 'mock') as 'mock' | 'live'

function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const { triggerARP, resetRun, isRunning } = useARPEngine()
  const {
    currentRun,
    activeScenario,
    runHistory,
    historyOpen,
    selectedHistoryRunId,
    customMode,
    setHistoryOpen,
    selectHistoryRun,
    setCustomMode,
  } = useARPStore((s) => s)

  const selectedRun = useMemo(
    () => runHistory.find((item) => item.runId === selectedHistoryRunId) ?? currentRun,
    [currentRun, runHistory, selectedHistoryRunId],
  )

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key >= '1' && event.key <= '5' && !isRunning) {
        const idx = Number(event.key) - 1
        const scenario = INCIDENT_SCENARIOS[idx]
        if (scenario) void triggerARP(scenario)
      }
      if (event.key.toLowerCase() === 'r') resetRun()
      if (event.key === 'Escape') resetRun()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isRunning, resetRun, triggerARP])

  const triggerCustomIncident = (description: string, severity: IncidentSeverity) => {
    const customScenario: IncidentScenario = {
      id: `custom-${Date.now()}`,
      label: 'Custom Incident',
      icon: 'Activity',
      description,
      scenario: description,
      defaultSeverity: severity,
      expectedTrace: ['Assess Custom Input', 'Generate Mitigation Plan', 'Validate Resolution Steps'],
    }
    void triggerARP(customScenario)
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <Header mode={mode} connected={mode === 'mock' || Boolean(import.meta.env.VITE_ARP_API_URL)} onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))} theme={theme} />
      <main className="mx-auto grid max-w-[1500px] grid-cols-1 gap-4 p-4 xl:grid-cols-[1.2fr_1fr]">
        <div className="space-y-4">
          <StatusPanel run={currentRun} />
          <IncidentTriggerPanel
            scenarios={INCIDENT_SCENARIOS}
            activeScenarioId={activeScenario?.id ?? null}
            disabled={isRunning}
            onTrigger={(scenario) => void triggerARP(scenario)}
            onCustomTrigger={triggerCustomIncident}
            customMode={customMode}
            setCustomMode={setCustomMode}
          />
        </div>
        <div className="hidden xl:block">
          <ExecutionTrace trace={currentRun?.trace ?? []} running={isRunning} />
        </div>
        <details className="rounded-xl border border-white/10 bg-[#0d1421] p-3 xl:hidden" open>
          <summary className="cursor-pointer text-sm text-slate-200">Execution Trace</summary>
          <div className="mt-3">
            <ExecutionTrace trace={currentRun?.trace ?? []} running={isRunning} />
          </div>
        </details>

        <AnimatePresence>
          {selectedRun?.incident && selectedRun.plan && (
            <>
              <IncidentCard incident={selectedRun.incident} />
              <PlanCard incident={selectedRun.incident} plan={selectedRun.plan} />
            </>
          )}
        </AnimatePresence>
      </main>
      <button type="button" onClick={() => setHistoryOpen(!historyOpen)} className="fixed right-4 top-20 rounded-md border border-white/10 bg-[#0d1421] px-3 py-1 text-xs">
        History
      </button>
      <aside className={`fixed right-0 top-0 h-full w-80 border-l border-white/10 bg-[#0b121d] p-4 transition-transform ${historyOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <h3 className="mb-3 text-sm uppercase tracking-wide text-slate-300">Run History</h3>
        <div className="space-y-2">
          {runHistory.map((run) => (
            <button key={run.runId} type="button" onClick={() => selectHistoryRun(run.runId)} className="w-full rounded-md border border-white/10 p-2 text-left text-xs hover:border-white/30">
              <p className="text-white">{run.incident?.title ?? 'Unknown Incident'}</p>
              <p className="text-slate-400">{run.runId}</p>
              <p className="text-slate-400">{run.plan?.confidence ?? 0}% confidence</p>
            </button>
          ))}
        </div>
      </aside>
    </div>
  )
}

export default App
