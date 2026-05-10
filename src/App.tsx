import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useShallow } from 'zustand/react/shallow'
import { Header } from './components/Header'
import { IncidentTriggerPanel } from './components/IncidentTriggerPanel'
import { StatusPanel } from './components/StatusPanel'
import { ExecutionTrace } from './components/ExecutionTrace'
import { IncidentCard } from './components/IncidentCard'
import { PlanCard } from './components/PlanCard'
import { IncidentAlertBanner } from './components/IncidentAlertBanner'
import { LiveMetricsBar } from './components/LiveMetricsBar'
import { AgentReasoningPanel } from './components/AgentReasoningPanel'
import { IncidentTimeline } from './components/IncidentTimeline'
import { ApprovalModal } from './components/ApprovalModal'
import { INCIDENT_SCENARIOS } from './data/incidents'
import { useARPEngine } from './hooks/useARPEngine'
import { useMetricSimulator } from './hooks/useMetricSimulator'
import { useARPStore } from './store/arpStore'

const mode = ((import.meta.env.VITE_ARP_MODE as string | undefined) ?? 'mock') as 'mock' | 'live'

function App() {
  const [booting, setBooting] = useState(true)
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const { triggerARP, resetRun, isRunning } = useARPEngine()
  const {
    currentRun,
    activeScenario,
    runHistory,
    historyOpen,
    selectedHistoryRunId,
    liveMetrics,
    reasoningStream,
    timeline,
    approvalModal,
    alertBanner,
    runOutcomes,
    resolveApproval,
    tickSla,
    setHistoryOpen,
    selectHistoryRun,
    setAlertBanner,
  } = useARPStore(
    useShallow((s) => ({
      currentRun: s.currentRun,
      activeScenario: s.activeScenario,
      runHistory: s.runHistory,
      historyOpen: s.historyOpen,
      selectedHistoryRunId: s.selectedHistoryRunId,
      liveMetrics: s.liveMetrics,
      reasoningStream: s.reasoningStream,
      timeline: s.timeline,
      approvalModal: s.approvalModal,
      alertBanner: s.alertBanner,
      runOutcomes: s.runOutcomes,
      resolveApproval: s.resolveApproval,
      tickSla: s.tickSla,
      setHistoryOpen: s.setHistoryOpen,
      selectHistoryRun: s.selectHistoryRun,
      setAlertBanner: s.setAlertBanner,
    })),
  )

  const selectedRun = useMemo(
    () => runHistory.find((item) => item.runId === selectedHistoryRunId) ?? currentRun,
    [currentRun, runHistory, selectedHistoryRunId],
  )

  useMetricSimulator(activeScenario, isRunning)

  useEffect(() => {
    const t = window.setTimeout(() => setBooting(false), 1500)
    return () => window.clearTimeout(t)
  }, [])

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

  useEffect(() => {
    if (!isRunning) return
    const i = window.setInterval(() => tickSla(), 1000)
    return () => window.clearInterval(i)
  }, [isRunning, tickSla])

  const runPhase = currentRun?.phase === 'completed' ? 'completed' : currentRun?.phase === 'error' ? 'error' : isRunning ? 'running' : 'idle'

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <Header
        mode={mode}
        connected={mode === 'mock' || Boolean(import.meta.env.VITE_ARP_API_URL)}
        activeIncidents={isRunning ? 1 : 0}
        outcomes={runOutcomes}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
      />
      <IncidentAlertBanner message={alertBanner} onDismiss={() => setAlertBanner(null)} />
      {booting ? (
        <div className="mx-auto mt-8 max-w-[1500px] rounded-xl border border-[var(--border)] bg-[var(--panel)] p-10 text-center text-cyan-500">
          Connecting to ARP network...
        </div>
      ) : <main className="mx-auto grid max-w-[1500px] grid-cols-1 gap-4 p-4 xl:grid-cols-[1.2fr_1fr]">
        <div className="space-y-4">
          <LiveMetricsBar metrics={liveMetrics} />
          <StatusPanel run={currentRun} />
          <IncidentTriggerPanel
            scenarios={INCIDENT_SCENARIOS}
            activeScenarioId={activeScenario?.id ?? null}
            runPhase={runPhase}
            lastScenarioId={currentRun?.incident?.title ? activeScenario?.id ?? null : null}
            lastConfidence={currentRun?.plan?.confidence ?? null}
            onTrigger={(scenario) => void triggerARP(scenario)}
          />
        </div>
        <div className="space-y-4">
          <div className="hidden xl:block">
            <ExecutionTrace trace={currentRun?.trace ?? []} running={isRunning} />
          </div>
          <details className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-3 xl:hidden" open>
            <summary className="cursor-pointer text-sm text-[var(--fg)]">Execution Trace</summary>
            <div className="mt-3">
              <ExecutionTrace trace={currentRun?.trace ?? []} running={isRunning} />
            </div>
          </details>
          <AgentReasoningPanel lines={reasoningStream} />
        </div>

        <AnimatePresence>
          {selectedRun?.incident && selectedRun.plan && (
            <>
              <IncidentCard incident={selectedRun.incident} />
              <PlanCard incident={selectedRun.incident} plan={selectedRun.plan} />
            </>
          )}
        </AnimatePresence>
        <div className="xl:col-span-2">
          <IncidentTimeline entries={timeline} />
        </div>
      </main>}
      <ApprovalModal request={approvalModal} onApprove={() => resolveApproval('approved')} onReject={() => resolveApproval('rejected')} />
      <button type="button" onClick={() => setHistoryOpen(!historyOpen)} className="fixed right-4 top-20 rounded-md border border-[var(--border)] bg-[var(--panel)] px-3 py-1 text-xs text-[var(--fg)]">
        History
      </button>
      <aside className={`fixed right-0 top-0 h-full w-80 border-l border-[var(--border)] bg-[var(--panel)] p-4 transition-transform ${historyOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <h3 className="mb-3 text-sm uppercase tracking-wide text-[var(--fg-muted)]">Run History</h3>
        <div className="space-y-2">
          {runHistory.map((run) => (
            <button key={run.runId} type="button" onClick={() => selectHistoryRun(run.runId)} className="w-full rounded-md border border-[var(--border)] bg-[var(--panel-muted)] p-2 text-left text-xs hover:border-cyan-400/40">
              <p className="text-[var(--fg)]">{run.incident?.title ?? 'Unknown Incident'}</p>
              <p className="text-[var(--fg-muted)]">{run.runId}</p>
              <p className="text-[var(--fg-muted)]">{run.plan?.confidence ?? 0}% confidence</p>
            </button>
          ))}
        </div>
      </aside>
    </div>
  )
}

export default App
