export type IncidentSeverity = 'info' | 'warning' | 'major' | 'critical'
export type ActionType = 'analyze' | 'mitigate' | 'check' | 'verify' | 'remediate'
export type ARPPhase = 'idle' | 'connecting' | 'analyzing' | 'planning' | 'executing' | 'completed' | 'error'

export interface Signal {
  label: string
  value: string
  unit: string
  status: 'normal' | 'warning' | 'critical'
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
