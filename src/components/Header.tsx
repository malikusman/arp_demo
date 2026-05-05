import { Activity, CircleDot, RadioTower } from 'lucide-react'
import { useEffect, useState } from 'react'
import { formatClock } from '../utils/formatters'

interface HeaderProps {
  mode: 'mock' | 'live'
  connected: boolean
  onToggleTheme: () => void
  theme: 'dark' | 'light'
}

export function Header({ mode, connected, onToggleTheme, theme }: HeaderProps) {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const i = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(i)
  }, [])

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-[var(--surface)]/95 px-4 py-3 backdrop-blur">
      <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Activity className="h-6 w-6 text-cyan-300" />
          <div>
            <p className="font-heading text-lg font-bold text-white">Autonomous Resolution Planner</p>
            <p className="inline-flex items-center gap-1 text-xs text-emerald-300"><CircleDot className="h-3 w-3 animate-pulse" />ARP live</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <span className="rounded-full border border-white/10 px-2 py-1 uppercase">{mode}</span>
          <span>{formatClock(now)}</span>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/10 px-2 py-1">
            <RadioTower className={`h-3 w-3 ${connected ? 'text-emerald-400' : 'text-red-400'}`} />
            {connected ? 'connected' : 'disconnected'}
          </span>
          <button type="button" onClick={onToggleTheme} className="rounded-full border border-white/10 px-2 py-1" aria-label="Toggle light and dark theme">
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>
      </div>
    </header>
  )
}
