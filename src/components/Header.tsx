import { Activity, RadioTower } from 'lucide-react'
import { useEffect, useState } from 'react'
import { formatClock } from '../utils/formatters'

interface HeaderProps {
  mode: 'mock' | 'live'
  connected: boolean
  activeIncidents: number
  outcomes: Array<'success' | 'failed'>
  theme: 'light' | 'dark'
  onToggleTheme: () => void
}

export function Header({ mode, connected, activeIncidents, outcomes, theme, onToggleTheme }: HeaderProps) {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const i = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(i)
  }, [])

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 py-3 backdrop-blur">
      <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Activity className="h-6 w-6 text-cyan-300" />
          <div>
            <p className="font-heading text-lg font-bold text-[var(--fg)]">Autonomous Resolution Planner</p>
            <p className="text-xs text-cyan-300">ARP</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-[var(--fg-muted)]">
          <span className="inline-flex items-center gap-1 rounded-full border border-[rgba(0,212,255,0.2)] px-2 py-1">
            SYSTEM HEALTH:
            {[0, 1, 2, 3, 4].map((idx) => (
              <span key={idx} className={`h-1.5 w-1.5 rounded-full ${idx < (activeIncidents > 0 ? 4 : 5) ? 'bg-emerald-400' : 'bg-slate-600'}`} />
            ))}
          </span>
          <span className={`rounded-full border px-2 py-1 ${activeIncidents > 0 ? 'border-red-400/40 bg-red-500/10 text-red-200 animate-pulse' : 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200'}`}>
            ACTIVE INCIDENTS: {activeIncidents}
          </span>
          <span className="inline-flex gap-1">
            {outcomes.map((item, idx) => <span key={idx} className={`h-2.5 w-2.5 rounded-full ${item === 'success' ? 'bg-emerald-400' : 'bg-red-400'}`} />)}
          </span>
          <span className="rounded-full border border-[var(--border)] px-2 py-1 uppercase">{mode}</span>
          <span>{formatClock(now)}</span>
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-2 py-1">
            <RadioTower className={`h-3 w-3 ${connected ? 'text-emerald-400' : 'text-red-400'}`} />
            {connected ? 'connected' : 'disconnected'}
          </span>
          <button
            type="button"
            onClick={onToggleTheme}
            className="rounded-full border border-[var(--border)] px-2 py-1"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? 'Dark' : 'Light'}
          </button>
        </div>
      </div>
    </header>
  )
}
