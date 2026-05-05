import { Circle } from 'lucide-react'
import { Sparkline } from './Sparkline'
import type { LiveMetric } from '../types/arp.types'

export function LiveMetricsBar({ metrics }: { metrics: LiveMetric[] }) {
  return (
    <section className="rounded-xl border border-[rgba(0,212,255,0.08)] bg-[#0d1421] p-3">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <article key={metric.key} className="rounded-lg border border-[rgba(0,212,255,0.08)] bg-[#0a111b] p-3">
            <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">{metric.label}</p>
            <div className="mt-1 flex items-center justify-between">
              <p className="font-mono text-2xl text-white">
                {metric.value}
                <span className="ml-1 text-sm text-slate-400">{metric.unit}</span>
              </p>
              <Circle
                className={`h-3 w-3 ${
                  metric.status === 'critical' ? 'fill-red-400 text-red-400' : metric.status === 'warning' ? 'fill-amber-400 text-amber-400' : 'fill-emerald-400 text-emerald-400'
                }`}
              />
            </div>
            <Sparkline points={metric.history.slice(-8)} status={metric.status} />
          </article>
        ))}
      </div>
    </section>
  )
}
