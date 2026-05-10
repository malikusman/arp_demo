import { motion } from 'framer-motion'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import { ConfidenceMeter } from './ConfidenceMeter'
import { ActionItem } from './ActionItem'
import { useARPStore } from '../store/arpStore'
import type { Incident, ResolutionPlan } from '../types/arp.types'

export function PlanCard({ plan, incident }: { plan: ResolutionPlan; incident: Incident }) {
  const actionExecution = useARPStore((s) => s.actionExecution)
  const exportPDF = async () => {
    const source = document.getElementById('plan-export-root')
    if (!source) return
    const canvas = await html2canvas(source, { backgroundColor: '#0d1421', scale: 2 })
    const image = canvas.toDataURL('image/png')
    const pdf = new jsPDF('p', 'mm', 'a4')
    const width = 190
    const height = (canvas.height * width) / canvas.width
    pdf.addImage(image, 'PNG', 10, 10, width, height)
    pdf.save(`${incident.id}-${plan.id}.pdf`)
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 32 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15, ease: 'easeOut' }}
      className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-5"
      id="plan-export-root"
    >
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-[var(--fg)]">Resolution Plan</h3>
        <button
          type="button"
          onClick={exportPDF}
          className="rounded-md border border-cyan-400/40 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300"
          aria-label="Export plan to PDF"
        >
          Export PDF
        </button>
      </div>
      <div className="mb-4 flex flex-col items-center gap-3 md:flex-row md:gap-6">
        <ConfidenceMeter value={plan.confidence} />
        <p className="text-sm text-[var(--fg-muted)]">{plan.summary}</p>
      </div>
      <div className="space-y-3">
        {plan.actions.map((action, index) => (
          <ActionItem key={action.id} action={action} index={index} execution={actionExecution[action.id]} />
        ))}
      </div>
    </motion.section>
  )
}
