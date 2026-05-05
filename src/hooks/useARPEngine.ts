import { useCallback } from 'react'
import { nanoid } from 'nanoid'
import { useShallow } from 'zustand/react/shallow'
import { getReasoningScript } from '../data/agentReasoning'
import { getMockResponseForScenario } from '../data/mockResponses'
import { buildScenarioTimeline } from '../engine/runOrchestrator'
import { useARPStore } from '../store/arpStore'
import type { IncidentScenario, OrchestratorEvent } from '../types/arp.types'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export function useARPEngine() {
  const {
    startRun,
    appendTraceStep,
    setPhase,
    setResult,
    completeRun,
    currentRun,
    reset,
    setActionStatus,
    requestApproval,
    pushTimelineEntry,
    appendReasoningLine,
    setAlertBanner,
    setLiveMetricValue,
    setSlaInitialBySeverity,
  } = useARPStore(
    useShallow((s) => ({
      startRun: s.startRun,
      appendTraceStep: s.appendTraceStep,
      setPhase: s.setPhase,
      setResult: s.setResult,
      completeRun: s.completeRun,
      currentRun: s.currentRun,
      reset: s.reset,
      setActionStatus: s.setActionStatus,
      requestApproval: s.requestApproval,
      pushTimelineEntry: s.pushTimelineEntry,
      appendReasoningLine: s.appendReasoningLine,
      setAlertBanner: s.setAlertBanner,
      setLiveMetricValue: s.setLiveMetricValue,
      setSlaInitialBySeverity: s.setSlaInitialBySeverity,
    })),
  )

  const applyEvent = useCallback(
    async (event: OrchestratorEvent) => {
      if (event.type === 'trace_step') {
        appendTraceStep({
          index: (event.payload.index as number | null) ?? null,
          text: String(event.payload.text),
          type: (event.payload.stepType as 'info' | 'warning' | 'success' | 'running') ?? 'info',
          durationMs: Number(event.payload.durationMs ?? 100),
        })
      } else if (event.type === 'phase_change') {
        setPhase(event.payload.phase as never, String(event.payload.message))
      } else if (event.type === 'timeline_entry') {
        pushTimelineEntry({ icon: event.payload.icon as never, text: String(event.payload.text) })
      } else if (event.type === 'reasoning_line') {
        appendReasoningLine({ text: String(event.payload.text), type: (event.payload.lineType as never) ?? 'normal' })
      } else if (event.type === 'alert_banner') {
        setAlertBanner(String(event.payload.text))
        window.setTimeout(() => setAlertBanner(null), 3000)
      } else if (event.type === 'action_start') {
        setActionStatus(String(event.payload.actionId), 'running')
      } else if (event.type === 'action_complete') {
        setActionStatus(String(event.payload.actionId), event.payload.failed ? 'failed' : 'done')
      } else if (event.type === 'approval_modal') {
        const decision = await requestApproval({
          actionId: String(event.payload.actionId),
          actionName: String(event.payload.actionName),
          target: String(event.payload.target),
          riskLevel: event.payload.riskLevel as 'low' | 'medium' | 'high',
          impact: String(event.payload.impact),
          estimatedDuration: String(event.payload.estimatedDuration),
          rollbackAvailable: Boolean(event.payload.rollbackAvailable),
          countdownSeconds: Number(event.payload.countdownSeconds),
        })
        if (decision === 'rejected') {
          setActionStatus(String(event.payload.actionId), 'skipped')
        } else {
          pushTimelineEntry({ icon: 'human', text: `Operator approved — executing ${String(event.payload.actionName)}` })
        }
      } else if (event.type === 'metric_spike') {
        const id = String(event.payload.scenarioId)
        if (id === 'cpu-saturation') setLiveMetricValue('cpu', 98)
        if (id === 'api-latency') {
          setLiveMetricValue('latency', 2200)
          setLiveMetricValue('errorRate', 4.5)
        }
        if (id === 'packet-loss') setLiveMetricValue('packetLoss', 18.5)
      } else if (event.type === 'metric_recover') {
        setLiveMetricValue('latency', 60)
        setLiveMetricValue('packetLoss', 0.3)
        setLiveMetricValue('cpu', 45)
        setLiveMetricValue('errorRate', 0.2)
      } else if (event.type === 'result_ready') {
        setResult(event.payload.incident as never, event.payload.plan as never)
      } else if (event.type === 'run_complete') {
        completeRun()
      }
    },
    [
      appendReasoningLine,
      appendTraceStep,
      completeRun,
      pushTimelineEntry,
      requestApproval,
      setActionStatus,
      setAlertBanner,
      setLiveMetricValue,
      setPhase,
      setResult,
    ],
  )

  const runMockFlow = useCallback(
    async (scenario: IncidentScenario, runId: string) => {
      const mock = getMockResponseForScenario(scenario)
      const reasoning = getReasoningScript(scenario.id)
      const events = buildScenarioTimeline({
        scenario,
        runId,
        incident: mock.incident,
        plan: mock.plan,
        reasoning,
      })
      let previous = 0
      for (const event of events) {
        await sleep(Math.max(0, event.delayMs - previous))
        previous = event.delayMs
        await applyEvent(event)
      }
    },
    [applyEvent],
  )

  const triggerARP = useCallback(
    async (scenario: IncidentScenario) => {
      const runId = `run_${nanoid(16)}`
      try {
        startRun(scenario, runId)
        setSlaInitialBySeverity(scenario.defaultSeverity)
        await runMockFlow(scenario, runId)
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Unexpected ARP error'
        setPhase('error', msg)
      }
    },
    [runMockFlow, setPhase, setSlaInitialBySeverity, startRun],
  )

  return {
    triggerARP,
    resetRun: reset,
    isRunning: currentRun != null && !['completed', 'error'].includes(currentRun.phase),
  }
}
