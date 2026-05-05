import { motion } from 'framer-motion'
import { Activity } from 'lucide-react'

export default function Header({ providerStatus }) {
  const PROVIDERS = ['gemini', 'groq', 'openrouter', 'huggingface', 'ollama']

  function statusColor(s) {
    if (s === 'available') return '#00ff88'
    if (s === 'offline') return '#ff3366'
    return '#6b7280'
  }

  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-screen-2xl mx-auto px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 border border-accent flex items-center justify-center"
            style={{ clipPath: 'polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px))' }}>
            <Activity size={14} className="text-accent" />
          </div>
          <div>
            <h1
              className="font-heading text-lg font-black tracking-[0.25em] glitch-text neon-green"
              data-text="AGENTMESH"
            >
              AGENTMESH
            </h1>
            <p className="font-label text-[9px] text-muted-fg tracking-widest">
              FREE-TIER MULTI-AGENT AI ORCHESTRATION CONSOLE
            </p>
          </div>
        </div>

        {/* Provider indicators */}
        <div className="flex items-center gap-3 flex-wrap">
          <span className="font-label text-[9px] text-muted-fg tracking-widest">PROVIDERS:</span>
          {PROVIDERS.map((p) => {
            const s = providerStatus?.[p] || 'unknown'
            return (
              <motion.div
                key={p}
                className="flex items-center gap-1.5"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <motion.div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: statusColor(s) }}
                  animate={s === 'available' ? { opacity: [0.5, 1, 0.5] } : {}}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <span
                  className="font-label text-[9px] uppercase tracking-wider"
                  style={{ color: statusColor(s) }}
                >
                  {p}
                </span>
              </motion.div>
            )
          })}
        </div>

        {/* System status */}
        <div className="flex items-center gap-2">
          <motion.div
            className="w-2 h-2 rounded-full bg-accent"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <span className="font-label text-[9px] text-accent tracking-widest">SYSTEM ONLINE</span>
        </div>
      </div>
    </header>
  )
}
