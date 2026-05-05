export function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}

export function formatMs(ms) {
  if (!ms) return '—'
  if (ms < 1000) return `${ms}ms`
  return `${(ms / 1000).toFixed(1)}s`
}

export function formatDate(dateStr) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleString()
}

export const AGENT_LABELS = {
  user_request: 'User Request',
  router_agent: 'Router Agent',
  research_agent: 'Research Agent',
  coding_agent: 'Coding Agent',
  reasoning_agent: 'Reasoning Agent',
  writer_agent: 'Writer Agent',
  critic_agent: 'Critic Agent',
  synthesizer_agent: 'Synthesizer Agent',
  final_output: 'Final Output',
}

export const AGENT_COLORS = {
  idle: { border: '#2a2a3a', glow: 'none', text: '#6b7280', bg: '#12121a' },
  queued: { border: '#00d4ff60', glow: '0 0 10px #00d4ff30', text: '#00d4ff', bg: '#12121a' },
  running: { border: '#ff00ff', glow: '0 0 15px #ff00ff, 0 0 30px #ff00ff40', text: '#ff00ff', bg: '#1a0a1a' },
  completed: { border: '#00ff88', glow: '0 0 10px #00ff88, 0 0 20px #00ff8840', text: '#00ff88', bg: '#0a1a12' },
  failed: { border: '#ff3366', glow: '0 0 10px #ff3366, 0 0 20px #ff336640', text: '#ff3366', bg: '#1a0a0f' },
  skipped: { border: '#2a2a3a', glow: 'none', text: '#4a4a5a', bg: '#12121a' },
}

export const PROVIDER_COLORS = {
  gemini: '#4285F4',
  groq: '#F55036',
  openrouter: '#7C3AED',
  huggingface: '#FFB800',
  ollama: '#00d4ff',
  none: '#6b7280',
  'rule-based': '#00ff88',
}

export function getProviderColor(provider) {
  if (!provider) return '#6b7280'
  const key = Object.keys(PROVIDER_COLORS).find(k => provider.toLowerCase().includes(k))
  return key ? PROVIDER_COLORS[key] : '#6b7280'
}
