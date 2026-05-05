import type { ARPPhase, IncidentSeverity } from '../types/arp.types'

export const formatElapsed = (start?: Date, end?: Date): string => {
  if (!start) return '0.0s'
  const endTime = end ?? new Date()
  const seconds = (endTime.getTime() - start.getTime()) / 1000
  return `${seconds.toFixed(1)}s`
}

export const formatClock = (date: Date): string =>
  new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date)

export const severityColorClass: Record<IncidentSeverity, string> = {
  info: 'text-cyan-300 bg-cyan-500/10 border-cyan-400/40',
  warning: 'text-amber-300 bg-amber-500/10 border-amber-400/40',
  major: 'text-orange-300 bg-orange-500/10 border-orange-400/40',
  critical: 'text-red-300 bg-red-500/10 border-red-400/40',
}

export const phaseProgress: Record<ARPPhase, number> = {
  idle: 0,
  connecting: 20,
  analyzing: 45,
  planning: 70,
  executing: 88,
  completed: 100,
  error: 100,
}
