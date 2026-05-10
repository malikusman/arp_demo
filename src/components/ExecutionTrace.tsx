import { motion } from 'framer-motion'
import { useEffect, useMemo, useRef } from 'react'
import { useTypingEffect } from '../hooks/useTypingEffect'
import type { TraceStep } from '../types/arp.types'
import { formatClock } from '../utils/formatters'

function TypingStep({ step }: { step: TraceStep }) {
  const typed = useTypingEffect(step.text, 8)
  const prefix = step.type === 'success' ? '✓' : step.type === 'warning' ? '△' : step.index != null ? `${step.index}.` : '•'
  const prefixColor = step.type === 'success' ? 'text-emerald-400' : step.type === 'warning' ? 'text-amber-400' : 'text-cyan-400'
  const blocks = Math.max(1, Math.round((step.durationMs ?? 120) / 150))
  return (
    <motion.li initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-[auto_1fr_auto_auto] gap-2 text-sm">
      <span className={`font-semibold ${prefixColor}`}>{prefix}</span>
      <span>{typed}</span>
      <span className="text-xs text-slate-500">{formatClock(step.timestamp)}</span>
      <span className="text-xs text-slate-500">{'█'.repeat(blocks)} {(step.durationMs ?? 120) / 1000}s</span>
    </motion.li>
  )
}

export function ExecutionTrace({ trace, running }: { trace: TraceStep[]; running: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (containerRef.current) containerRef.current.scrollTop = containerRef.current.scrollHeight
  }, [trace])

  const steps = useMemo(() => trace.slice(-100), [trace])

  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--panel-muted)] p-4 font-mono text-[var(--fg)]">
      <header className="mb-3 flex items-center justify-between border-b border-[var(--border)] pb-2">
        <p className="text-xs uppercase tracking-wide text-[var(--fg-muted)]">Execution Trace</p>
        {running && <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />}
      </header>
      <div ref={containerRef} className="max-h-[340px] overflow-auto">
        {steps.length === 0 ? <p className="text-sm text-[var(--fg-muted)]">waiting...</p> : <ol className="space-y-2">{steps.map((step) => <TypingStep key={step.id} step={step} />)}</ol>}
      </div>
    </section>
  )
}
