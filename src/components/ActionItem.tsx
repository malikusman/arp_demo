import { Shield, Search, CheckCircle2, RotateCw, Wrench } from 'lucide-react'
import type { Action, ActionExecutionState } from '../types/arp.types'

const typeMeta = {
  analyze: { icon: Search, color: 'border-cyan-500' },
  mitigate: { icon: Shield, color: 'border-amber-500' },
  check: { icon: CheckCircle2, color: 'border-emerald-500' },
  verify: { icon: RotateCw, color: 'border-blue-500' },
  remediate: { icon: Wrench, color: 'border-purple-500' },
} as const

const statusChip = {
  pending: 'bg-slate-500/20 text-slate-300',
  running: 'bg-cyan-500/20 text-cyan-300',
  done: 'bg-emerald-500/20 text-emerald-300',
  failed: 'bg-red-500/20 text-red-300',
  skipped: 'bg-amber-500/20 text-amber-300',
} as const

const borderState = {
  pending: 'border-l-slate-500',
  running: 'border-l-cyan-400 animate-pulse',
  done: 'border-l-emerald-400',
  failed: 'border-l-red-400',
  skipped: 'border-l-amber-400',
} as const

export function ActionItem({ action, index, execution }: { action: Action; index: number; execution?: ActionExecutionState }) {
  const meta = typeMeta[action.type]
  const Icon = meta.icon
  const state = execution?.status ?? 'pending'
  return (
    <article className={`group relative overflow-hidden rounded-lg border border-white/10 bg-[#0a111b] p-4 transition-all hover:-translate-y-0.5 hover:border-white/30 ${meta.color} border-l-4 ${borderState[state]}`}>
      <span className="absolute right-3 top-2 text-4xl font-bold text-white/5">{index + 1}</span>
      <span className={`absolute right-3 top-3 rounded-full px-2 py-0.5 text-[10px] uppercase ${statusChip[state]}`}>{state === 'done' ? 'DONE' : state.toUpperCase()}</span>
      <div className="flex items-start gap-2">
        <Icon className="mt-0.5 h-4 w-4 text-cyan-300" />
        <div>
          <h4 className="font-medium text-white">{action.name}</h4>
          <p className="mt-1 text-sm text-slate-300">{action.description}</p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 uppercase text-slate-300">{action.type}</span>
            <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-slate-300">{action.target}</span>
          </div>
        </div>
      </div>
    </article>
  )
}
