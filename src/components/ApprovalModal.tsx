import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import type { ApprovalRequest } from '../types/arp.types'

const modalSpring = { type: 'spring', stiffness: 400, damping: 30 } as const

export function ApprovalModal({
  request,
  onApprove,
  onReject,
}: {
  request: ApprovalRequest | null
  onApprove: () => void
  onReject: () => void
}) {
  return (
    <AnimatePresence>
      {request && <ApprovalDialog key={request.actionId} request={request} onApprove={onApprove} onReject={onReject} />}
    </AnimatePresence>
  )
}

function ApprovalDialog({
  request,
  onApprove,
  onReject,
}: {
  request: ApprovalRequest
  onApprove: () => void
  onReject: () => void
}) {
  const [remaining, setRemaining] = useState(request.countdownSeconds)

  useEffect(() => {
    const i = window.setInterval(() => {
      setRemaining((value) => {
        if (value <= 1) {
          window.clearInterval(i)
          onApprove()
          return 0
        }
        return value - 1
      })
    }, 1000)
    return () => window.clearInterval(i)
  }, [onApprove])

  return (
    <motion.div className="fixed inset-0 z-50 grid place-items-center bg-black/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={modalSpring}
        className="w-full max-w-xl rounded-xl border border-[rgba(0,212,255,0.18)] bg-[#0d1421] p-6"
      >
        <h3 className="text-sm uppercase tracking-[0.15em] text-amber-300">Action Approval Required</h3>
        <p className="mt-3 text-lg font-semibold text-white">{request.actionName}</p>
        <p className="mt-2 text-sm text-slate-300">{request.impact}</p>
        <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-slate-300">
          <p>Risk Level: {request.riskLevel.toUpperCase()}</p>
          <p>Estimated Duration: {request.estimatedDuration}</p>
          <p>Rollback Available: {request.rollbackAvailable ? 'Yes' : 'No'}</p>
          <p>Target: {request.target}</p>
        </div>
        <div className="mt-4">
          <div className="h-2 rounded-full bg-slate-800">
            <motion.div className="h-2 rounded-full bg-cyan-400" animate={{ width: `${(remaining / request.countdownSeconds) * 100}%` }} />
          </div>
          <p className="mt-2 text-xs text-slate-400">Auto-approving in {remaining}s</p>
        </div>
        <div className="mt-5 flex gap-3">
          <button type="button" onClick={onApprove} className="rounded-md bg-cyan-500 px-4 py-2 text-sm font-medium text-black">
            Approve Now
          </button>
          <button type="button" onClick={onReject} className="rounded-md border border-red-400/40 bg-red-500/10 px-4 py-2 text-sm text-red-300">
            Reject
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
