import { create } from 'zustand'
import { nanoid } from 'nanoid'
import type {
  ARPPhase,
  ARPRun,
  ActionExecutionState,
  ApprovalRequest,
  Incident,
  IncidentScenario,
  LiveMetric,
  MetricStatus,
  ResolutionPlan,
  TimelineEntry,
  TraceStep,
} from '../types/arp.types'

const baselineMetrics: LiveMetric[] = [
  { key: 'latency', label: 'API LATENCY', value: 42, unit: 'ms', status: 'normal', history: [42, 40, 41, 43, 42, 41, 42, 41] },
  { key: 'packetLoss', label: 'PACKET LOSS', value: 0.1, unit: '%', status: 'normal', history: [0.1, 0.1, 0.09, 0.1, 0.11, 0.1, 0.09, 0.1] },
  { key: 'cpu', label: 'CPU (AVG)', value: 23, unit: '%', status: 'normal', history: [21, 22, 23, 24, 23, 22, 23, 24] },
  { key: 'errorRate', label: 'ERROR RATE', value: 0.04, unit: '%', status: 'normal', history: [0.03, 0.04, 0.05, 0.04, 0.03, 0.04, 0.04, 0.05] },
]

const toMetricStatus = (value: number, key: LiveMetric['key']): MetricStatus => {
  if (key === 'latency') return value > 1200 ? 'critical' : value > 200 ? 'warning' : 'normal'
  if (key === 'packetLoss') return value > 10 ? 'critical' : value > 2 ? 'warning' : 'normal'
  if (key === 'cpu') return value > 88 ? 'critical' : value > 65 ? 'warning' : 'normal'
  return value > 2.5 ? 'critical' : value > 0.5 ? 'warning' : 'normal'
}

interface ARPStore {
  currentRun: ARPRun | null
  runHistory: ARPRun[]
  activeScenario: IncidentScenario | null
  historyOpen: boolean
  selectedHistoryRunId: string | null
  customMode: boolean
  liveMetrics: LiveMetric[]
  reasoningStream: Array<{ id: string; text: string; type: 'normal' | 'selected' | 'rejected' | 'warning' }>
  timeline: TimelineEntry[]
  actionExecution: Record<string, ActionExecutionState>
  approvalModal: ApprovalRequest | null
  alertBanner: string | null
  runOutcomes: Array<'success' | 'failed'>
  slaMsRemaining: number
  slaMsInitial: number

  startRun: (scenario: IncidentScenario, runId: string) => void
  appendTraceStep: (step: Omit<TraceStep, 'id' | 'timestamp'>) => void
  setPhase: (phase: ARPPhase, message: string) => void
  setResult: (incident: Incident, plan: ResolutionPlan) => void
  completeRun: () => void
  reset: () => void
  setHistoryOpen: (open: boolean) => void
  selectHistoryRun: (runId: string | null) => void
  setCustomMode: (enabled: boolean) => void
  setLiveMetricValue: (key: LiveMetric['key'], value: number) => void
  resetLiveMetrics: () => void
  appendReasoningLine: (line: { text: string; type: 'normal' | 'selected' | 'rejected' | 'warning' }) => void
  pushTimelineEntry: (entry: Omit<TimelineEntry, 'id' | 'timestamp'>) => void
  setActionStatus: (actionId: string, status: ActionExecutionState['status']) => void
  requestApproval: (request: ApprovalRequest) => Promise<'approved' | 'rejected' | 'auto'>
  resolveApproval: (decision: 'approved' | 'rejected') => void
  setAlertBanner: (text: string | null) => void
  tickSla: () => void
  setSlaInitialBySeverity: (severity: IncidentScenario['defaultSeverity']) => void
}

let approvalResolver: ((value: 'approved' | 'rejected' | 'auto') => void) | null = null

export const useARPStore = create<ARPStore>((set) => ({
  currentRun: null,
  runHistory: [],
  activeScenario: null,
  historyOpen: false,
  selectedHistoryRunId: null,
  customMode: false,
  liveMetrics: baselineMetrics,
  reasoningStream: [],
  timeline: [],
  actionExecution: {},
  approvalModal: null,
  alertBanner: null,
  runOutcomes: [],
  slaMsRemaining: 0,
  slaMsInitial: 0,

  startRun: (scenario, runId) =>
    set({
      activeScenario: scenario,
      currentRun: {
        runId,
        phase: 'connecting',
        statusMessage: 'Initializing autonomous remediation run...',
        trace: [],
        startedAt: new Date(),
      },
      reasoningStream: [],
      timeline: [],
      actionExecution: {},
      approvalModal: null,
    }),

  appendTraceStep: (step) =>
    set((state) => {
      if (!state.currentRun) return state
      return {
        currentRun: {
          ...state.currentRun,
          trace: [...state.currentRun.trace, { ...step, id: nanoid(), timestamp: new Date() }],
        },
      }
    }),

  setPhase: (phase, message) =>
    set((state) => {
      if (!state.currentRun) return state
      return { currentRun: { ...state.currentRun, phase, statusMessage: message } }
    }),

  setResult: (incident, plan) =>
    set((state) => {
      if (!state.currentRun) return state
      return { currentRun: { ...state.currentRun, incident, plan } }
    }),

  completeRun: () =>
    set((state) => {
      if (!state.currentRun) return state
      const completed = {
        ...state.currentRun,
        phase: 'completed' as const,
        statusMessage: 'Resolution plan generated successfully.',
        completedAt: new Date(),
      }
      return {
        currentRun: completed,
        runHistory: [completed, ...state.runHistory].slice(0, 20),
        runOutcomes: (['success', ...state.runOutcomes] as const).slice(0, 3),
      }
    }),

  reset: () =>
    set({
      currentRun: null,
      activeScenario: null,
      selectedHistoryRunId: null,
      reasoningStream: [],
      timeline: [],
      actionExecution: {},
      approvalModal: null,
      alertBanner: null,
    }),

  setHistoryOpen: (open) => set({ historyOpen: open }),
  selectHistoryRun: (runId) => set({ selectedHistoryRunId: runId }),
  setCustomMode: (enabled) => set({ customMode: enabled }),
  setLiveMetricValue: (key, value) =>
    set((state) => ({
      liveMetrics: state.liveMetrics.map((metric) =>
        metric.key === key
          ? {
              ...metric,
              value,
              status: toMetricStatus(value, metric.key),
              history: [...metric.history.slice(-29), value],
            }
          : metric,
      ),
    })),
  resetLiveMetrics: () => set({ liveMetrics: baselineMetrics }),
  appendReasoningLine: (line) =>
    set((state) => ({
      reasoningStream: [...state.reasoningStream, { id: nanoid(), ...line }].slice(-60),
    })),
  pushTimelineEntry: (entry) =>
    set((state) => ({
      timeline: [...state.timeline, { id: nanoid(), timestamp: new Date(), ...entry }],
    })),
  setActionStatus: (actionId, status) =>
    set((state) => ({
      actionExecution: {
        ...state.actionExecution,
        [actionId]: {
          actionId,
          status,
          startedAt: status === 'running' ? Date.now() : state.actionExecution[actionId]?.startedAt,
          completedAt: ['done', 'failed', 'skipped'].includes(status) ? Date.now() : state.actionExecution[actionId]?.completedAt,
        },
      },
    })),
  requestApproval: async (request) => {
    set({ approvalModal: request })
    return await new Promise<'approved' | 'rejected' | 'auto'>((resolve) => {
      approvalResolver = resolve
    })
  },
  resolveApproval: (decision) => {
    if (approvalResolver) {
      approvalResolver(decision)
      approvalResolver = null
    }
    set({ approvalModal: null })
  },
  setAlertBanner: (text) => set({ alertBanner: text }),
  tickSla: () =>
    set((state) => ({
      slaMsRemaining: Math.max(0, state.slaMsRemaining - 1000),
    })),
  setSlaInitialBySeverity: (severity) => {
    const initial =
      severity === 'critical' ? 15 * 60 * 1000 : severity === 'major' ? 30 * 60 * 1000 : severity === 'warning' ? 45 * 60 * 1000 : 2 * 60 * 60 * 1000
    set({ slaMsInitial: initial, slaMsRemaining: initial })
  },
}))
