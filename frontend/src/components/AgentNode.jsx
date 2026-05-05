import { motion } from 'framer-motion'
import { AGENT_COLORS, AGENT_LABELS } from '../lib/utils'

const AGENT_ICONS = {
  user_request: '◈',
  router_agent: '⬡',
  research_agent: '◉',
  coding_agent: '</> ',
  reasoning_agent: '⟳',
  writer_agent: '✎',
  critic_agent: '⚑',
  synthesizer_agent: '⬢',
  final_output: '★',
}

export default function AgentNode({ id, x, y, state = 'idle', provider, model, latencyMs, containerWidth, containerHeight }) {
  const colors = AGENT_COLORS[state] || AGENT_COLORS.idle
  const label = AGENT_LABELS[id] || id
  const icon = AGENT_ICONS[id] || '◆'

  const px = (x / 100) * containerWidth
  const py = (y / 100) * containerHeight

  const isRunning = state === 'running'
  const isCompleted = state === 'completed'

  return (
    <motion.g
      transform={`translate(${px}, ${py})`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Outer glow ring when running */}
      {isRunning && (
        <motion.circle
          r={32}
          fill="none"
          stroke="#ff00ff"
          strokeWidth={1}
          opacity={0.3}
          animate={{ r: [28, 40, 28], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {/* Main node circle */}
      <motion.circle
        r={24}
        fill={colors.bg}
        stroke={colors.border}
        strokeWidth={isRunning ? 2 : 1.5}
        animate={
          isRunning
            ? { stroke: ['#ff00ff', '#00d4ff', '#ff00ff'] }
            : {}
        }
        transition={isRunning ? { duration: 1.5, repeat: Infinity } : {}}
        style={{
          filter: colors.glow !== 'none' ? `drop-shadow(0 0 6px ${colors.border})` : 'none',
        }}
      />

      {/* Icon */}
      <text
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={id === 'coding_agent' ? '9' : '14'}
        fill={colors.text}
        style={{ fontFamily: 'JetBrains Mono, monospace', userSelect: 'none' }}
      >
        {icon}
      </text>

      {/* Label */}
      <text
        y={34}
        textAnchor="middle"
        dominantBaseline="hanging"
        fontSize="8.5"
        fill={colors.text}
        style={{ fontFamily: 'Share Tech Mono, monospace', userSelect: 'none', letterSpacing: '0.05em' }}
      >
        {label.toUpperCase()}
      </text>

      {/* Latency badge */}
      {latencyMs && isCompleted && (
        <g transform="translate(16, -20)">
          <rect x={0} y={0} width={32} height={13} fill="#0a1a12" rx={2} stroke="#00ff8840" strokeWidth={0.5} />
          <text x={16} y={6.5} textAnchor="middle" dominantBaseline="central" fontSize="7" fill="#00ff88"
            style={{ fontFamily: 'JetBrains Mono, monospace' }}>
            {latencyMs < 1000 ? `${latencyMs}ms` : `${(latencyMs / 1000).toFixed(1)}s`}
          </text>
        </g>
      )}

      {/* State indicator dot */}
      {state !== 'idle' && (
        <circle
          cx={18}
          cy={-18}
          r={5}
          fill={colors.border}
          style={{ filter: `drop-shadow(0 0 4px ${colors.border})` }}
        />
      )}
    </motion.g>
  )
}
