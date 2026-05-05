import { Shield, Search, CheckCircle2, RotateCw, Wrench } from 'lucide-react'
import type { Action } from '../types/arp.types'

const typeMeta = {
  analyze: { icon: Search, color: 'border-cyan-500' },
  mitigate: { icon: Shield, color: 'border-amber-500' },
  check: { icon: CheckCircle2, color: 'border-emerald-500' },
  verify: { icon: RotateCw, color: 'border-blue-500' },
  remediate: { icon: Wrench, color: 'border-purple-500' },
} as const

export function ActionItem({ action, index }: { action: Action; index: number }) {
  const meta = typeMeta[action.type]
  const Icon = meta.icon
  return (
    <article className={`group relative overflow-hidden rounded-lg border border-white/10 bg-[#0a111b] p-4 transition-all hover:-translate-y-0.5 hover:border-white/30 ${meta.color} border-l-4`}>
      <span className="absolute right-3 top-2 text-4xl font-bold text-white/5">{index + 1}</span>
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
