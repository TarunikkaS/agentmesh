import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Terminal, ChevronDown, ChevronRight } from 'lucide-react'
import { AGENT_LABELS, formatMs, formatDate } from '../lib/utils'

function AgentLogEntry({ result }) {
  const [expanded, setExpanded] = useState(false)

  const borderColor = result.status === 'completed' ? '#00ff8840' : result.status === 'failed' ? '#ff336640' : '#2a2a3a'

  return (
    <div className="cyber-card" style={{ borderColor }}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-2 p-3 text-left"
      >
        <span className="font-mono text-[9px]" style={{ color: result.status === 'completed' ? '#00ff88' : result.status === 'failed' ? '#ff3366' : '#6b7280' }}>
          {result.status === 'completed' ? '✓' : result.status === 'failed' ? '✗' : '○'}
        </span>
        <span className="font-label text-[10px] uppercase tracking-wider text-foreground flex-1">
          {AGENT_LABELS[result.agent_name] || result.agent_name}
        </span>
        <span className="font-mono text-[9px] text-muted-fg">{formatMs(result.latency_ms)}</span>
        <span className="font-mono text-[9px] text-muted-fg">{result.provider}</span>
        {expanded ? <ChevronDown size={10} className="text-muted-fg" /> : <ChevronRight size={10} className="text-muted-fg" />}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3 space-y-2 border-t border-border pt-2">
              <div className="flex gap-4 flex-wrap">
                <div>
                  <span className="font-label text-[8px] text-muted-fg block">PROVIDER</span>
                  <span className="font-mono text-[9px] text-accent-3">{result.provider}</span>
                </div>
                <div>
                  <span className="font-label text-[8px] text-muted-fg block">MODEL</span>
                  <span className="font-mono text-[9px] text-accent-3">{result.model?.slice(0, 40)}</span>
                </div>
                <div>
                  <span className="font-label text-[8px] text-muted-fg block">LATENCY</span>
                  <span className="font-mono text-[9px] text-accent">{formatMs(result.latency_ms)}</span>
                </div>
                {result.fallback_used && (
                  <div>
                    <span className="font-label text-[8px] text-yellow-500 block">FALLBACK</span>
                    <span className="font-mono text-[9px] text-yellow-500">YES</span>
                  </div>
                )}
              </div>
              {result.task && (
                <div>
                  <span className="font-label text-[8px] text-muted-fg block mb-1">TASK</span>
                  <p className="font-mono text-[9px] text-muted-fg">{result.task}</p>
                </div>
              )}
              {result.output && (
                <div>
                  <span className="font-label text-[8px] text-muted-fg block mb-1">OUTPUT PREVIEW</span>
                  <div className="bg-muted/50 p-2 max-h-32 overflow-y-auto">
                    <p className="font-mono text-[9px] text-foreground whitespace-pre-wrap leading-relaxed">
                      {result.output.slice(0, 600)}{result.output.length > 600 ? '...' : ''}
                    </p>
                  </div>
                </div>
              )}
              {result.error && (
                <div>
                  <span className="font-label text-[8px] text-destructive block mb-1">ERROR</span>
                  <p className="font-mono text-[9px] text-destructive">{result.error}</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function LogsPanel({ agentOutputs, logs }) {
  const outputs = agentOutputs || []

  if (outputs.length === 0 && (!logs || logs.length === 0)) return null

  return (
    <div>
      <div className="section-label">
        <Terminal size={10} className="text-accent" />
        AGENT EXECUTION LOGS
        <span className="ml-auto font-label text-[9px]">{outputs.length} AGENTS</span>
      </div>
      <div className="space-y-2">
        {outputs.map((result, i) => (
          <AgentLogEntry key={`${result.agent_name}-${i}`} result={result} />
        ))}
      </div>
    </div>
  )
}
