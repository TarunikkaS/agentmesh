import { useRef, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import AgentNode from './AgentNode'
import DataPulse from './DataPulse'

// Node positions as percentages of container [x%, y%]
const NODE_POSITIONS = {
  user_request:     { x: 50, y: 4 },
  router_agent:     { x: 50, y: 18 },
  research_agent:   { x: 18, y: 38 },
  coding_agent:     { x: 38, y: 38 },
  reasoning_agent:  { x: 62, y: 38 },
  writer_agent:     { x: 82, y: 38 },
  critic_agent:     { x: 50, y: 58 },
  synthesizer_agent:{ x: 50, y: 75 },
  final_output:     { x: 50, y: 92 },
}

const CONNECTIONS = [
  { from: 'user_request',     to: 'router_agent',      primary: true },
  { from: 'router_agent',     to: 'research_agent',    primary: false },
  { from: 'router_agent',     to: 'coding_agent',      primary: false },
  { from: 'router_agent',     to: 'reasoning_agent',   primary: false },
  { from: 'router_agent',     to: 'writer_agent',      primary: false },
  { from: 'research_agent',   to: 'critic_agent',      primary: false },
  { from: 'coding_agent',     to: 'critic_agent',      primary: false },
  { from: 'reasoning_agent',  to: 'critic_agent',      primary: false },
  { from: 'writer_agent',     to: 'critic_agent',      primary: false },
  { from: 'critic_agent',     to: 'synthesizer_agent', primary: true },
  { from: 'synthesizer_agent',to: 'final_output',      primary: true },
]

const PULSE_SEQUENCES = {
  router_agent:     { connection: 'user_request→router_agent',     color: '#ff00ff' },
  research_agent:   { connection: 'router_agent→research_agent',   color: '#00d4ff' },
  coding_agent:     { connection: 'router_agent→coding_agent',     color: '#00d4ff' },
  reasoning_agent:  { connection: 'router_agent→reasoning_agent',  color: '#00d4ff' },
  writer_agent:     { connection: 'router_agent→writer_agent',     color: '#00d4ff' },
  critic_agent:     { connection: 'specialist→critic_agent',       color: '#ffaa00' },
  synthesizer_agent:{ connection: 'critic_agent→synthesizer_agent',color: '#00ff88' },
  final_output:     { connection: 'synthesizer_agent→final_output',color: '#00ff88' },
}

function nodeCenter(id, w, h) {
  const pos = NODE_POSITIONS[id]
  return { x: (pos.x / 100) * w, y: (pos.y / 100) * h }
}

function getLineColor(from, to, agentStates) {
  const fromState = agentStates[from]
  const toState = agentStates[to]
  if (fromState === 'running' || toState === 'running') return '#ff00ff'
  if (fromState === 'completed' && toState !== 'idle') return '#00ff88'
  if (fromState === 'completed') return '#00ff8860'
  return '#2a2a3a'
}

function getActiveConnections(agentStates) {
  const active = []
  for (const [from, to] of [
    ['user_request', 'router_agent'],
    ['router_agent', 'research_agent'],
    ['router_agent', 'coding_agent'],
    ['router_agent', 'reasoning_agent'],
    ['router_agent', 'writer_agent'],
    ['research_agent', 'critic_agent'],
    ['coding_agent', 'critic_agent'],
    ['reasoning_agent', 'critic_agent'],
    ['writer_agent', 'critic_agent'],
    ['critic_agent', 'synthesizer_agent'],
    ['synthesizer_agent', 'final_output'],
  ]) {
    const fromState = agentStates[from]
    const toState = agentStates[to]
    if (fromState === 'running' || (fromState === 'completed' && (toState === 'running' || toState === 'queued'))) {
      active.push({ from, to })
    }
  }
  return active
}

export default function AgentNetwork({ agentStates = {}, agentResults = {}, isRunning = false }) {
  const containerRef = useRef(null)
  const [dimensions, setDimensions] = useState({ width: 600, height: 500 })

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver(entries => {
      for (const entry of entries) {
        setDimensions({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        })
      }
    })
    ro.observe(el)
    setDimensions({ width: el.offsetWidth, height: el.offsetHeight })
    return () => ro.disconnect()
  }, [])

  const { width: W, height: H } = dimensions
  const activeConnections = getActiveConnections(agentStates)

  const allNodeIds = Object.keys(NODE_POSITIONS)

  return (
    <div ref={containerRef} className="relative w-full h-full" style={{ minHeight: '480px' }}>
      <svg
        width={W}
        height={H}
        className="absolute inset-0"
        style={{ overflow: 'visible' }}
      >
        <defs>
          <filter id="neon-glow-green" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="neon-glow-magenta" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <marker id="arrowhead-green" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#00ff8860" />
          </marker>
          <marker id="arrowhead-active" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#ff00ff" />
          </marker>
        </defs>

        {/* Connection lines */}
        {CONNECTIONS.map(({ from, to }) => {
          const a = nodeCenter(from, W, H)
          const b = nodeCenter(to, W, H)
          const lineColor = getLineColor(from, to, agentStates)
          const isActive = activeConnections.some(c => c.from === from && c.to === to)

          // Adjust endpoints to not overlap nodes
          const dx = b.x - a.x
          const dy = b.y - a.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          const nx = dx / dist
          const ny = dy / dist
          const r = 26
          const x1 = a.x + nx * r
          const y1 = a.y + ny * r
          const x2 = b.x - nx * r
          const y2 = b.y - ny * r

          return (
            <g key={`${from}-${to}`}>
              <motion.line
                x1={x1} y1={y1} x2={x2} y2={y2}
                stroke={lineColor}
                strokeWidth={isActive ? 2 : 1}
                strokeOpacity={isActive ? 0.9 : 0.4}
                strokeDasharray={isActive ? 'none' : '4 4'}
                markerEnd={isActive ? 'url(#arrowhead-active)' : 'url(#arrowhead-green)'}
                style={{
                  filter: isActive ? 'drop-shadow(0 0 4px #ff00ff)' : 'none',
                }}
                animate={isActive ? { strokeOpacity: [0.6, 1, 0.6] } : {}}
                transition={isActive ? { duration: 1.5, repeat: Infinity } : {}}
              />

              {/* Data pulse packets */}
              {isActive && (
                <>
                  <DataPulse x1={x1} y1={y1} x2={x2} y2={y2} active color="#ff00ff" delay={0} />
                  <DataPulse x1={x1} y1={y1} x2={x2} y2={y2} active color="#00d4ff" delay={0.6} />
                </>
              )}
            </g>
          )
        })}

        {/* Agent nodes */}
        {allNodeIds.map((id) => {
          const result = agentResults[id] || {}
          const state = agentStates[id] || 'idle'
          return (
            <AgentNode
              key={id}
              id={id}
              x={NODE_POSITIONS[id].x}
              y={NODE_POSITIONS[id].y}
              state={state}
              provider={result.provider}
              model={result.model}
              latencyMs={result.latency_ms}
              containerWidth={W}
              containerHeight={H}
            />
          )
        })}
      </svg>

      {/* Status overlay */}
      {!isRunning && Object.values(agentStates).every(s => s === 'idle') && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <p className="font-label text-xs text-muted-fg tracking-widest text-center">
            AWAITING TASK INPUT<br />
            <span className="text-accent opacity-60">◈ NETWORK IDLE ◈</span>
          </p>
        </div>
      )}
    </div>
  )
}
