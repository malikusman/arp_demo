import { useMemo } from 'react'
import { useTypingEffect } from '../hooks/useTypingEffect'

function StreamLine({ text, type }: { text: string; type: 'normal' | 'selected' | 'rejected' | 'warning' }) {
  const typed = useTypingEffect(text, 40)
  const cls =
    type === 'selected'
      ? 'text-emerald-300'
      : type === 'rejected'
        ? 'text-red-300 line-through'
        : type === 'warning'
          ? 'text-amber-200'
          : 'text-slate-300'
  return <p className={`text-sm italic ${cls}`}>{typed}</p>
}

export function AgentReasoningPanel({
  lines,
}: {
  lines: Array<{ id: string; text: string; type: 'normal' | 'selected' | 'rejected' | 'warning' }>
}) {
  const visible = useMemo(() => lines.slice(-24), [lines])
  return (
    <section className="rounded-xl border border-[rgba(0,212,255,0.08)] bg-[#060a10] p-4 font-mono">
      <h3 className="mb-2 text-xs uppercase tracking-[0.18em] text-slate-400">Agent Reasoning</h3>
      <div className="max-h-[250px] space-y-1 overflow-auto">
        {visible.length === 0 ? <p className="text-sm text-slate-500">Reasoning stream will appear during run...</p> : visible.map((line) => <StreamLine key={line.id} text={line.text} type={line.type} />)}
      </div>
    </section>
  )
}
