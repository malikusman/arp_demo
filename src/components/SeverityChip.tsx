import type { ComponentType } from 'react'
import { AlertTriangle, CircleAlert, Info, Siren } from 'lucide-react'
import type { IncidentSeverity } from '../types/arp.types'
import { severityColorClass } from '../utils/formatters'

const iconMap = {
  info: Info,
  warning: AlertTriangle,
  major: CircleAlert,
  critical: Siren,
} satisfies Record<IncidentSeverity, ComponentType<{ className?: string }>>

export function SeverityChip({ severity }: { severity: IncidentSeverity }) {
  const Icon = iconMap[severity]
  return (
    <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs uppercase ${severityColorClass[severity]}`}>
      <Icon className="h-3.5 w-3.5" />
      {severity}
    </span>
  )
}
