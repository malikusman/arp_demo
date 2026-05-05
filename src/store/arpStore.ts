import { create } from 'zustand'
import { nanoid } from 'nanoid'
import type { ARPPhase, ARPRun, Incident, IncidentScenario, ResolutionPlan, TraceStep } from '../types/arp.types'

interface ARPStore {
  currentRun: ARPRun | null
  runHistory: ARPRun[]
  activeScenario: IncidentScenario | null
  historyOpen: boolean
  selectedHistoryRunId: string | null
  customMode: boolean

  startRun: (scenario: IncidentScenario, runId: string) => void
  appendTraceStep: (step: Omit<TraceStep, 'id' | 'timestamp'>) => void
  setPhase: (phase: ARPPhase, message: string) => void
  setResult: (incident: Incident, plan: ResolutionPlan) => void
  completeRun: () => void
  reset: () => void
  setHistoryOpen: (open: boolean) => void
  selectHistoryRun: (runId: string | null) => void
  setCustomMode: (enabled: boolean) => void
}

export const useARPStore = create<ARPStore>((set) => ({
  currentRun: null,
  runHistory: [],
  activeScenario: null,
  historyOpen: false,
  selectedHistoryRunId: null,
  customMode: false,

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
      }
    }),

  reset: () =>
    set({
      currentRun: null,
      activeScenario: null,
      selectedHistoryRunId: null,
    }),

  setHistoryOpen: (open) => set({ historyOpen: open }),
  selectHistoryRun: (runId) => set({ selectedHistoryRunId: runId }),
  setCustomMode: (enabled) => set({ customMode: enabled }),
}))
