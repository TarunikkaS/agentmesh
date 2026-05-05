import { motion } from 'framer-motion'
import { GitBranch } from 'lucide-react'
import { AGENT_LABELS } from '../lib/utils'

export default function TaskBreakdown({ breakdown }) {
  if (!breakdown || !breakdown.subtasks?.length) return null

  return (
    <div>
      <div className="section-label">
        <GitBranch size={10} className="text-accent" />
        TASK ROUTING PLAN
      </div>
      <div className="space-y-1.5">
        {breakdown.subtasks.map((subtask, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="cyber-card px-3 py-2 flex gap-3"
          >
            <div className="flex-shrink-0 w-5 h-5 border border-accent/40 flex items-center justify-center">
              <span className="font-label text-[8px] text-accent">{subtask.priority}</span>
            </div>
            <div>
              <div className="font-label text-[9px] text-accent uppercase tracking-wider">
                {AGENT_LABELS[subtask.agent] || subtask.agent}
              </div>
              <div className="font-mono text-[9px] text-muted-fg mt-0.5 leading-relaxed">
                {subtask.task.slice(0, 100)}{subtask.task.length > 100 ? '...' : ''}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
