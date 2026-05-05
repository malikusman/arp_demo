import { AnimatePresence, motion } from 'framer-motion'
import { AlertOctagon, X } from 'lucide-react'

export function IncidentAlertBanner({ message, onDismiss }: { message: string | null; onDismiss: () => void }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -60, opacity: 0 }}
          className="mx-auto mt-2 flex max-w-[1500px] items-center justify-between gap-3 rounded-lg border-l-4 border-red-500 bg-[#1a1113] px-4 py-2 shadow-[0_0_20px_rgba(239,68,68,0.18)]"
        >
          <p className="inline-flex items-center gap-2 text-sm text-red-200">
            <AlertOctagon className="h-4 w-4 text-red-400" />
            {message}
          </p>
          <button type="button" className="text-red-300" onClick={onDismiss} aria-label="Dismiss incident alert">
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
