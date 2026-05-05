import type { Signal } from '../types/arp.types'

const statusClass = {
  normal: 'bg-emerald-500',
  warning: 'bg-amber-500',
  critical: 'bg-red-500',
} as const

export function SignalBadge({ signal }: { signal: Signal }) {
  return (
    <article className="rounded-lg border border-white/10 bg-[#0b121e] p-3">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-xs text-slate-300">{signal.label}</p>
        <span className={`h-1.5 w-10 rounded-full ${statusClass[signal.status]}`} />
      </div>
      <p className="text-lg font-semibold text-white">
        {signal.value}
        <span className="ml-1 text-sm text-slate-400">{signal.unit}</span>
      </p>
    </article>
  )
}
