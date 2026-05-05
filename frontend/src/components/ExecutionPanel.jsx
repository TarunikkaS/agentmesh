import { motion, AnimatePresence } from 'framer-motion'
import { Clock, Cpu, AlertTriangle, CheckCircle, XCircle, Loader, SkipForward } from 'lucide-react'
import { AGENT_LABELS, formatMs, getProviderColor } from '../lib/utils'

const STATE_ICONS = {
  idle: null,
  queued: <Loader size={10} className="text-accent-3 animate-spin" />,
  running: <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
    <Loader size={10} style={{ color: '#ff00ff' }} />
  </motion.div>,
  completed: <CheckCircle size={10} className="text-accent" />,
  failed: <XCircle size={10} className="text-destructive" />,
  skipped: <SkipForward size={10} className="text-muted-fg" />,
}

const STATE_COLORS = {
  idle: 'text-muted-fg',
  queued: 'text-accent-3',
  running: 'text-accent-2',
  completed: 'text-accent',
  failed: 'text-destructive',
  skipped: 'text-muted-fg',
}

const ALL_AGENTS = [
  'router_agent', 'research_agent', 'coding_agent',
  'reasoning_agent', 'writer_agent', 'critic_agent', 'synthesizer_agent'
]

export default function ExecutionPanel({ agentStates, agentResults, fallbackEvents, executionTimeMs, taskBreakdown }) {
  const detectedCategories = taskBreakdown?.detected_categories || []
  const subtasks = taskBreakdown?.subtasks || []

  return (
    <div className="flex flex-col gap-4 h-full overflow-y-auto">
      {/* Task breakdown */}
      {taskBreakdown && (
        <div>
          <div className="section-label">
            <Cpu size={10} className="text-accent" />
            TASK CLASSIFICATION
          </div>
          <div className="cyber-card p-3 space-y-2">
            {detectedCategories.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {detectedCategories.map(cat => (
                  <span key={cat} className="font-label text-[9px] uppercase tracking-wider px-2 py-0.5 border border-accent/40 text-accent bg-accent/5">
                    {cat}
                  </span>
                ))}
              </div>
            )}
            {taskBreakdown.main_task && (
              <p className="font-mono text-[10px] text-muted-fg line-clamp-2">{taskBreakdown.main_task}</p>
            )}
          </div>
        </div>
      )}

      {/* Agent execution status */}
      <div>
        <div className="section-label">
          <Clock size={10} className="text-accent" />
          AGENT EXECUTION
          {executionTimeMs && (
            <span className="ml-auto text-accent font-mono">{formatMs(executionTimeMs)}</span>
          )}
        </div>
        <div className="space-y-1.5">
          <AnimatePresence>
            {ALL_AGENTS.map((agentId) => {
              const state = agentStates[agentId] || 'idle'
              const result = agentResults[agentId]
              if (state === 'idle' && !result) return null

              return (
                <motion.div
                  key={agentId}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="cyber-card px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <div className="flex-shrink-0">{STATE_ICONS[state]}</div>
                    <span className={`font-label text-[10px] uppercase tracking-wider flex-1 ${STATE_COLORS[state]}`}>
                      {AGENT_LABELS[agentId] || agentId}
                    </span>
                    {result?.latency_ms && (
                      <span className="font-mono text-[9px] text-muted-fg">{formatMs(result.latency_ms)}</span>
                    )}
                  </div>

                  {result && (
                    <div className="mt-1.5 pl-4 space-y-1">
                      {result.provider && result.provider !== 'none' && (
                        <div className="flex items-center gap-2">
                          <div
                            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                            style={{ backgroundColor: getProviderColor(result.provider) }}
                          />
                          <span className="font-mono text-[9px] text-muted-fg">
                            {result.provider} / {result.model?.split('/').pop()?.slice(0, 30)}
                          </span>
                        </div>
                      )}
                      {result.fallback_used && (
                        <span className="font-label text-[8px] text-yellow-500 tracking-wider">⚡ FALLBACK USED</span>
                      )}
                      {result.error && (
                        <span className="font-mono text-[9px] text-destructive line-clamp-1">{result.error}</span>
                      )}
                    </div>
                  )}
                </motion.div>
              )
            })}
          </AnimatePresence>

          {Object.values(agentStates).every(s => s === 'idle') && (
            <p className="font-label text-[9px] text-muted-fg tracking-widest text-center py-4">
              AWAITING EXECUTION
            </p>
          )}
        </div>
      </div>

      {/* Fallback events */}
      {fallbackEvents && fallbackEvents.length > 0 && (
        <div>
          <div className="section-label">
            <AlertTriangle size={10} className="text-yellow-500" />
            FALLBACK EVENTS
          </div>
          <div className="space-y-1.5">
            {fallbackEvents.map((ev, i) => (
              <div key={i} className="cyber-card px-3 py-2 border-yellow-500/30">
                <div className="font-label text-[9px] text-yellow-500 uppercase tracking-wider">
                  {AGENT_LABELS[ev.agent_name] || ev.agent_name}
                </div>
                <div className="font-mono text-[9px] text-muted-fg mt-0.5">
                  {ev.failed_provider} → {ev.fallback_provider}
                </div>
                <div className="font-mono text-[8px] text-muted-fg line-clamp-1 mt-0.5 opacity-60">
                  {ev.reason}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
