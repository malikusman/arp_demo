import { useEffect } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { getScenarioMetricTargets, METRIC_PROFILES } from '../data/metricProfiles'
import { useARPStore } from '../store/arpStore'
import type { IncidentScenario } from '../types/arp.types'

const drift = (current: number, target: number, noise: number): number => {
  const delta = (target - current) * 0.18
  const jitter = (Math.random() * 2 - 1) * noise
  return current + delta + jitter
}

export const useMetricSimulator = (activeScenario: IncidentScenario | null, running: boolean): void => {
  const { liveMetrics, setLiveMetricValue } = useARPStore(
    useShallow((s) => ({
      liveMetrics: s.liveMetrics,
      setLiveMetricValue: s.setLiveMetricValue,
    })),
  )

  useEffect(() => {
    const i = window.setInterval(() => {
      const scenarioTargets = getScenarioMetricTargets(running ? activeScenario : null)
      liveMetrics.forEach((metric) => {
        const base = METRIC_PROFILES[metric.key].baseline
        const target = scenarioTargets[metric.key] ?? base
        const next = drift(metric.value, target, metric.key === 'latency' ? 12 : 0.2)
        setLiveMetricValue(metric.key, Math.max(0, Number(next.toFixed(metric.key === 'latency' || metric.key === 'cpu' ? 0 : 2))))
      })
    }, 2000)
    return () => window.clearInterval(i)
  }, [activeScenario, liveMetrics, running, setLiveMetricValue])
}
