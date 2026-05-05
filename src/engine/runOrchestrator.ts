import type { Incident, IncidentScenario, OrchestratorEvent, ReasoningScript, ResolutionPlan } from '../types/arp.types'

interface BuildTimelineArgs {
  scenario: IncidentScenario
  runId: string
  incident: Incident
  plan: ResolutionPlan
  reasoning: ReasoningScript
}

const phaseMessage: Record<string, string> = {
  connecting: 'Establishing ARP orchestration channel...',
  analyzing: 'Analyzing incident context and telemetry...',
  planning: 'Generating structured remediation plan...',
  executing: 'Executing guided remediation workflow...',
  completed: 'Run completed successfully.',
}

export const buildScenarioTimeline = ({
  scenario,
  runId,
  incident,
  plan,
  reasoning,
}: BuildTimelineArgs): OrchestratorEvent[] => {
  const traceBase: Array<{ text: string; durationMs: number }> = [
    { text: 'Initializing ARP request...', durationMs: 100 },
    { text: 'Connected to Agent API', durationMs: 300 },
    { text: 'Response received from orchestrator', durationMs: 200 },
    { text: `Run ID assigned: ${runId}`, durationMs: 100 },
    { text: 'Analyzing incident context', durationMs: 1200 },
    { text: 'Generating resolution plan', durationMs: 1100 },
    { text: 'Evaluating remediation actions', durationMs: 700 },
    { text: 'Plan created successfully', durationMs: 200 },
  ]

  const events: OrchestratorEvent[] = [
    {
      delayMs: 0,
      type: 'alert_banner',
      payload: {
        text: `INCIDENT DETECTED — ${incident.title} on ${incident.service} — Severity: ${incident.severity.toUpperCase()}`,
      },
    },
    { delayMs: 0, type: 'metric_spike', payload: { scenarioId: scenario.id } },
    {
      delayMs: 0,
      type: 'timeline_entry',
      payload: { icon: 'alert', text: 'Anomaly detected by ARP monitor' },
    },
    {
      delayMs: 150,
      type: 'timeline_entry',
      payload: { icon: 'ai', text: 'AI Agent activated — incident classification started' },
    },
    { delayMs: 180, type: 'phase_change', payload: { phase: 'connecting', message: phaseMessage.connecting } },
  ]

  let offset = 220
  traceBase.forEach((step, idx) => {
    events.push({
      delayMs: offset,
      type: 'trace_step',
      payload: { index: idx + 1, text: step.text, stepType: 'info', durationMs: step.durationMs },
    })
    if (idx === 3) {
      events.push({ delayMs: offset + 40, type: 'timeline_entry', payload: { icon: 'doc', text: `Incident created: ${incident.id}` } })
      events.push({ delayMs: offset + 60, type: 'phase_change', payload: { phase: 'analyzing', message: phaseMessage.analyzing } })
    }
    if (idx === 5) {
      events.push({ delayMs: offset + 60, type: 'phase_change', payload: { phase: 'planning', message: phaseMessage.planning } })
    }
    offset += 250
  })

  let reasoningOffset = 900
  reasoning.sections.forEach((section) => {
    events.push({ delayMs: reasoningOffset, type: 'reasoning_line', payload: { text: section.header, lineType: 'selected' } })
    reasoningOffset += 220
    section.lines.forEach((line) => {
      events.push({ delayMs: reasoningOffset, type: 'reasoning_line', payload: { text: line.text, lineType: line.type } })
      reasoningOffset += line.delayAfterPrevious
    })
  })

  events.push({
    delayMs: 2400,
    type: 'timeline_entry',
    payload: { icon: 'analysis', text: `Resolution plan generated (${plan.actions.length} actions, confidence: ${plan.confidence}%)` },
  })
  events.push({ delayMs: 2450, type: 'phase_change', payload: { phase: 'executing', message: phaseMessage.executing } })
  events.push({ delayMs: 2500, type: 'result_ready', payload: { incident, plan } })

  let actionDelay = 3500
  plan.actions.forEach((action, idx) => {
    events.push({ delayMs: actionDelay, type: 'action_start', payload: { actionId: action.id } })
    if (action.type === 'mitigate' || action.type === 'remediate') {
      events.push({
        delayMs: actionDelay + 400,
        type: 'approval_modal',
        payload: {
          actionId: action.id,
          actionName: action.name,
          target: action.target,
          riskLevel: action.type === 'remediate' ? 'high' : 'medium',
          impact: 'This action may reduce throughput during mitigation.',
          estimatedDuration: action.estimatedDuration ?? '45s',
          rollbackAvailable: true,
          countdownSeconds: 10,
        },
      })
      events.push({
        delayMs: actionDelay + 550,
        type: 'timeline_entry',
        payload: { icon: 'human', text: `Awaiting operator approval for ${action.name}` },
      })
    }
    events.push({ delayMs: actionDelay + 2400, type: 'action_complete', payload: { actionId: action.id, failed: false } })
    actionDelay += 2100
    if (idx === 1) {
      events.push({ delayMs: actionDelay + 300, type: 'metric_recover', payload: { scenarioId: scenario.id } })
    }
  })

  events.push({
    delayMs: actionDelay + 500,
    type: 'timeline_entry',
    payload: { icon: 'success', text: 'Incident resolved — SLA maintained' },
  })
  events.push({ delayMs: actionDelay + 650, type: 'phase_change', payload: { phase: 'completed', message: phaseMessage.completed } })
  events.push({ delayMs: actionDelay + 700, type: 'trace_step', payload: { index: null, text: 'Completed', stepType: 'success', durationMs: 120 } })
  events.push({ delayMs: actionDelay + 850, type: 'run_complete', payload: {} })

  return events.sort((a, b) => a.delayMs - b.delayMs)
}
