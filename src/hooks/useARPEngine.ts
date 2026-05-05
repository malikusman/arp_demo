import { useCallback } from 'react'
import { nanoid } from 'nanoid'
import { getMockResponseForScenario } from '../data/mockResponses'
import { useARPStore } from '../store/arpStore'
import type { Incident, IncidentScenario, ResolutionPlan } from '../types/arp.types'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const randomDelay = () => Math.floor(Math.random() * 250) + 150

const baseTrace = [
  'Initializing ARP request...',
  'Connected to Agent API',
  'Response received from orchestrator',
  'Run ID assigned',
  'Analyzing incident context',
  'Generating resolution plan',
  'Evaluating remediation actions',
  'Plan created successfully',
]

export function useARPEngine() {
  const {
    startRun,
    appendTraceStep,
    setPhase,
    setResult,
    completeRun,
    currentRun,
    reset,
  } = useARPStore((s) => s)

  const runMockFlow = useCallback(
    async (scenario: IncidentScenario, runId: string) => {
      const mock = getMockResponseForScenario(scenario)
      let traceNumber = 1

      for (const [idx, step] of baseTrace.entries()) {
        if (idx === 3) {
          appendTraceStep({
            index: traceNumber++,
            type: 'info',
            text: `${step}: ${runId}`,
          })
        } else {
          appendTraceStep({
            index: traceNumber++,
            type: 'info',
            text: step,
          })
        }

        if (idx === 1 && ['api-latency', 'packet-loss'].includes(scenario.id)) {
          appendTraceStep({
            index: null,
            type: 'warning',
            text: scenario.id === 'api-latency' ? 'Simulating latency fault injection...' : 'Simulating packet loss fault injection...',
          })
          appendTraceStep({
            index: traceNumber++,
            type: 'running',
            text: 'API responded (fault injected)',
          })
        }

        if (idx < 2) setPhase('connecting', 'Establishing orchestration link...')
        else if (idx < 5) setPhase('analyzing', 'Analyzing live incident context...')
        else if (idx < 7) setPhase('planning', 'Drafting autonomous resolution plan...')
        else setPhase('executing', 'Preparing execution checklist...')
        await sleep(randomDelay())
      }

      for (const action of mock.plan.actions) {
        appendTraceStep({ index: traceNumber++, type: 'running', text: action.name })
        await sleep(randomDelay())
      }

      appendTraceStep({ index: null, type: 'success', text: 'Completed' })
      setResult(mock.incident, mock.plan)
      completeRun()
    },
    [appendTraceStep, completeRun, setPhase, setResult],
  )

  const runLiveFlow = useCallback(
    async (scenario: IncidentScenario, runId: string) => {
      const apiUrl = import.meta.env.VITE_ARP_API_URL as string | undefined
      if (!apiUrl) throw new Error('VITE_ARP_API_URL is required in live mode')

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario: scenario.scenario, runId }),
      })
      if (!response.ok || !response.body) throw new Error('Failed to connect to live ARP backend')

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let incident: Incident | undefined
      let plan: ResolutionPlan | undefined

      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })

        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''
        for (const rawLine of lines) {
          const line = rawLine.trim()
          if (!line.startsWith('data:')) continue
          const payload = line.slice(5).trim()
          if (!payload) continue

          const parsed = JSON.parse(payload) as {
            type?: 'trace' | 'phase' | 'result' | 'done'
            step?: string
            index?: number | null
            level?: 'info' | 'warning' | 'success' | 'running'
            phase?: 'connecting' | 'analyzing' | 'planning' | 'executing' | 'completed' | 'error'
            message?: string
            incident?: Incident
            plan?: ResolutionPlan
          }

          if (parsed.type === 'trace' && parsed.step) {
            appendTraceStep({
              index: parsed.index ?? null,
              text: parsed.step,
              type: parsed.level ?? 'info',
            })
          } else if (parsed.type === 'phase' && parsed.phase && parsed.message) {
            setPhase(parsed.phase, parsed.message)
          } else if (parsed.type === 'result') {
            incident = parsed.incident
            plan = parsed.plan
          } else if (parsed.type === 'done') {
            if (incident && plan) {
              setResult(incident, plan)
              completeRun()
            }
          }
        }
      }
    },
    [appendTraceStep, completeRun, setPhase, setResult],
  )

  const triggerARP = useCallback(
    async (scenario: IncidentScenario) => {
      const runId = `run_${nanoid(16)}`
      try {
        startRun(scenario, runId)
        const mode = (import.meta.env.VITE_ARP_MODE as string | undefined) ?? 'mock'
        if (mode === 'live') {
          await runLiveFlow(scenario, runId)
        } else {
          await runMockFlow(scenario, runId)
        }
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Unexpected ARP error'
        setPhase('error', msg)
      }
    },
    [runLiveFlow, runMockFlow, setPhase, startRun],
  )

  return {
    triggerARP,
    resetRun: reset,
    isRunning: currentRun != null && !['completed', 'error'].includes(currentRun.phase),
  }
}
