import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Star, Copy, Check, Download } from 'lucide-react'
import ReactMarkdown from 'react-markdown'

export default function FinalOutput({ output, executionTimeMs, modelsUsed }) {
  const [copied, setCopied] = useState(false)

  if (!output) return null

  async function handleCopy() {
    await navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleDownload() {
    const blob = new Blob([output], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'agentmesh-output.md'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="cyber-card-lg p-5"
      style={{ border: '1px solid #00ff8840', boxShadow: '0 0 20px #00ff8815' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="section-label mb-0">
          <Star size={10} className="text-accent" />
          <span className="neon-green">SYNTHESIZED OUTPUT</span>
        </div>
        <div className="flex items-center gap-3">
          {executionTimeMs && (
            <span className="font-label text-[9px] text-muted-fg">
              COMPLETED IN {executionTimeMs < 1000 ? `${executionTimeMs}ms` : `${(executionTimeMs / 1000).toFixed(1)}s`}
            </span>
          )}
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 font-label text-[9px] uppercase tracking-wider text-muted-fg hover:text-accent transition-colors px-2 py-1 border border-border hover:border-accent/40"
          >
            {copied ? <Check size={10} className="text-accent" /> : <Copy size={10} />}
            {copied ? 'COPIED' : 'COPY'}
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 font-label text-[9px] uppercase tracking-wider text-muted-fg hover:text-accent transition-colors px-2 py-1 border border-border hover:border-accent/40"
          >
            <Download size={10} />
            EXPORT
          </button>
        </div>
      </div>

      {/* Models used badges */}
      {modelsUsed && modelsUsed.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          <span className="font-label text-[8px] text-muted-fg tracking-widest">MODELS:</span>
          {modelsUsed.map((m, i) => (
            <span key={i} className="font-label text-[8px] px-2 py-0.5 border border-accent-3/30 text-accent-3 bg-accent-3/5">
              {m.split('/').pop()?.slice(0, 40)}
            </span>
          ))}
        </div>
      )}

      {/* Output content */}
      <div
        className="markdown-output font-mono text-sm leading-relaxed overflow-y-auto"
        style={{ maxHeight: '500px' }}
      >
        <ReactMarkdown>{output}</ReactMarkdown>
      </div>
    </motion.div>
  )
}
