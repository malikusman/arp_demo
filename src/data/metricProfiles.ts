import type { IncidentScenario } from '../types/arp.types'

export interface MetricProfile {
  baseline: number
  warning: number
  critical: number
  unit: string
}

export const METRIC_PROFILES: Record<'latency' | 'packetLoss' | 'cpu' | 'errorRate', MetricProfile> = {
  latency: { baseline: 42, warning: 200, critical: 1800, unit: 'ms' },
  packetLoss: { baseline: 0.1, warning: 2, critical: 15, unit: '%' },
  cpu: { baseline: 23, warning: 65, critical: 94, unit: '%' },
  errorRate: { baseline: 0.04, warning: 1, critical: 3.5, unit: '%' },
}

export const getScenarioMetricTargets = (scenario: IncidentScenario | null): Partial<Record<keyof typeof METRIC_PROFILES, number>> => {
  if (!scenario) return {}
  switch (scenario.id) {
    case 'cpu-saturation':
      return { cpu: 98, errorRate: 2.8 }
    case 'api-latency':
      return { latency: 2200, errorRate: 4.3, cpu: 78 }
    case 'packet-loss':
      return { packetLoss: 18.5, latency: 210, errorRate: 5.1 }
    case 'port-flapping':
      return { packetLoss: 6, latency: 160, errorRate: 1.1 }
    default:
      return { latency: 65, cpu: 30 }
  }
}
