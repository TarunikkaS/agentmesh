import { motion } from 'framer-motion'

const PROVIDER_INFO = {
  gemini: { label: 'GEMINI', color: '#4285F4' },
  groq: { label: 'GROQ', color: '#F55036' },
  openrouter: { label: 'OPENROUTER', color: '#7C3AED' },
  huggingface: { label: 'HUGGING FACE', color: '#FFB800' },
  ollama: { label: 'OLLAMA LOCAL', color: '#00d4ff' },
}

function statusColor(s) {
  if (s === 'available') return '#00ff88'
  if (s === 'offline') return '#ff3366'
  return '#6b7280'
}

function statusLabel(s) {
  if (s === 'available') return 'ONLINE'
  if (s === 'offline') return 'OFFLINE'
  if (s === 'missing_key') return 'NO KEY'
  return 'UNKNOWN'
}

export default function ProviderStatus({ status }) {
  return (
    <div className="flex flex-wrap gap-2">
      {Object.entries(PROVIDER_INFO).map(([key, info]) => {
        const s = status?.[key] || 'unknown'
        return (
          <motion.div
            key={key}
            className="flex items-center gap-2 px-2.5 py-1.5 cyber-card"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: statusColor(s) }}
              animate={s === 'available' ? { opacity: [0.4, 1, 0.4] } : {}}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <span className="font-label text-[9px]" style={{ color: info.color }}>
              {info.label}
            </span>
            <span className="font-label text-[8px]" style={{ color: statusColor(s) }}>
              {statusLabel(s)}
            </span>
          </motion.div>
        )
      })}
    </div>
  )
}
