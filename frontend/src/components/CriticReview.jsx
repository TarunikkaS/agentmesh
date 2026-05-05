import { motion } from 'framer-motion'
import { ShieldCheck } from 'lucide-react'
import ReactMarkdown from 'react-markdown'

export default function CriticReview({ review }) {
  if (!review) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="cyber-card p-4"
    >
      <div className="section-label mb-3">
        <ShieldCheck size={10} className="text-yellow-500" />
        <span className="text-yellow-500">CRITIC REVIEW</span>
      </div>
      <div className="markdown-output font-mono text-xs text-muted-fg leading-relaxed max-h-48 overflow-y-auto">
        <ReactMarkdown>{review}</ReactMarkdown>
      </div>
    </motion.div>
  )
}
