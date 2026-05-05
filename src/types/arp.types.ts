export type IncidentSeverity = 'info' | 'warning' | 'major' | 'critical'
export type ActionType = 'analyze' | 'mitigate' | 'check' | 'verify' | 'remediate'
export type ARPPhase = 'idle' | 'connecting' | 'analyzing' | 'planning' | 'executing' | 'completed' | 'error'
export type ActionExecutionStatus = 'pending' | 'running' | 'done' | 'failed' | 'skipped'
export type MetricStatus = 'normal' | 'warning' | 'critical'

export interface Signal {
  label: string
  value: string
  unit: string
  status: MetricStatus
  history?: number[]
}

export interface Incident {
  id: string
  title: string
  summary: string
  service: string
  severity: IncidentSeverity
  environment: string
  status: 'open' | 'investigating' | 'resolved'
  signals: Signal[]
}

export interface Action {
  id: string
  name: string
  description: string
  type: ActionType
  target: string
  estimatedDuration?: string
}

export interface ResolutionPlan {
  id: string
  summary: string
  confidence: number
  actions: Action[]
}

export interface TraceStep {
  id: string
  index: number | null
  text: string
  type: 'info' | 'warning' | 'success' | 'running'
  timestamp: Date
  durationMs?: number
}

export interface ARPRun {
  runId: string
  phase: ARPPhase
  statusMessage: string
  trace: TraceStep[]
  incident?: Incident
  plan?: ResolutionPlan
  startedAt?: Date
  completedAt?: Date
}

export interface IncidentScenario {
  id: string
  label: string
  icon: string
  description: string
  scenario: string
  defaultSeverity: IncidentSeverity
  expectedTrace: string[]
}

export interface ReasoningLine {
  text: string
  type: 'normal' | 'selected' | 'rejected' | 'warning'
  delayAfterPrevious: number
}

export interface ReasoningScript {
  scenarioId: string
  sections: {
    header: string
    lines: ReasoningLine[]
  }[]
}

export interface TimelineEntry {
  id: string
  timestamp: Date
  icon: 'alert' | 'ai' | 'doc' | 'analysis' | 'human' | 'success' | 'ops'
  text: string
}

export interface LiveMetric {
  key: 'latency' | 'packetLoss' | 'cpu' | 'errorRate'
  label: string
  value: number
  unit: string
  status: MetricStatus
  history: number[]
}

export interface ActionExecutionState {
  actionId: string
  status: ActionExecutionStatus
  startedAt?: number
  completedAt?: number
}

export interface ApprovalRequest {
  actionId: string
  actionName: string
  target: string
  riskLevel: 'low' | 'medium' | 'high'
  impact: string
  estimatedDuration: string
  rollbackAvailable: boolean
  countdownSeconds: number
}

export interface OrchestratorEvent {
  delayMs: number
  type:
    | 'trace_step'
    | 'metric_spike'
    | 'timeline_entry'
    | 'phase_change'
    | 'reasoning_line'
    | 'alert_banner'
    | 'approval_modal'
    | 'action_start'
    | 'action_complete'
    | 'metric_recover'
    | 'result_ready'
    | 'run_complete'
  payload: Record<string, unknown>
}
