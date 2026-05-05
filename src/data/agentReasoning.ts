import type { ReasoningScript } from '../types/arp.types'

const cpuScript: ReasoningScript = {
  scenarioId: 'cpu-saturation',
  sections: [
    {
      header: '> Analyzing telemetry signals...',
      lines: [
        { text: 'CPU at 98% — consistent with worker process exhaustion', type: 'warning', delayAfterPrevious: 250 },
        { text: 'Memory at 91% — elevated but not primary cause', type: 'normal', delayAfterPrevious: 200 },
        { text: 'Load average 24.3 — confirms deep queue saturation', type: 'warning', delayAfterPrevious: 250 },
        { text: '340 req/s throttled — sustained pressure confirmed', type: 'warning', delayAfterPrevious: 240 },
      ],
    },
    {
      header: '> Cross-referencing incident history...',
      lines: [
        { text: 'Pattern match: worker pool exhaustion (confidence: 92%)', type: 'selected', delayAfterPrevious: 220 },
        { text: 'Ruled out: memory leak — memory stable pre-spike', type: 'rejected', delayAfterPrevious: 220 },
        { text: 'Ruled out: external DDoS — ingress within baseline', type: 'rejected', delayAfterPrevious: 220 },
        { text: 'Ruled out: storage bottleneck — disk latency nominal', type: 'rejected', delayAfterPrevious: 220 },
      ],
    },
    {
      header: '> Evaluating remediation strategies...',
      lines: [
        { text: 'Option A: restart workers — fast, disruptive', type: 'normal', delayAfterPrevious: 240 },
        { text: 'Option B: throttle + horizontal scale — selected', type: 'selected', delayAfterPrevious: 240 },
        { text: 'Option C: vertical scale — too slow for SLA', type: 'rejected', delayAfterPrevious: 230 },
        { text: 'Rationale: preserve queue state and avoid downtime', type: 'selected', delayAfterPrevious: 220 },
      ],
    },
  ],
}

const genericScript = (scenarioId: string): ReasoningScript => ({
  scenarioId,
  sections: [
    {
      header: '> Analyzing telemetry signals...',
      lines: [
        { text: 'Primary signal drift confirmed across key service indicators', type: 'warning', delayAfterPrevious: 220 },
        { text: 'Secondary indicators are correlated, not causal', type: 'normal', delayAfterPrevious: 220 },
        { text: 'Current behavior matches known degradation profile', type: 'selected', delayAfterPrevious: 220 },
      ],
    },
    {
      header: '> Cross-referencing incident patterns...',
      lines: [
        { text: 'High-confidence signature found in historical incidents', type: 'selected', delayAfterPrevious: 220 },
        { text: 'Ruled out: unrelated dependency failure patterns', type: 'rejected', delayAfterPrevious: 220 },
        { text: 'Ruled out: external traffic anomaly hypothesis', type: 'rejected', delayAfterPrevious: 220 },
      ],
    },
    {
      header: '> Selecting remediation strategy...',
      lines: [
        { text: 'Evaluating low-disruption and high-impact options', type: 'normal', delayAfterPrevious: 220 },
        { text: 'Selected strategy balances recovery speed and safety', type: 'selected', delayAfterPrevious: 220 },
        { text: 'Rollback path available if health does not recover', type: 'warning', delayAfterPrevious: 220 },
      ],
    },
  ],
})

export const AGENT_REASONING_SCRIPTS: ReasoningScript[] = [
  genericScript('health-check'),
  genericScript('port-flapping'),
  genericScript('api-latency'),
  genericScript('packet-loss'),
  cpuScript,
]

export const getReasoningScript = (scenarioId: string): ReasoningScript =>
  AGENT_REASONING_SCRIPTS.find((script) => script.scenarioId === scenarioId) ?? genericScript(scenarioId)
