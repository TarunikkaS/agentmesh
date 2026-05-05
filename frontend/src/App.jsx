import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { History, RefreshCw } from 'lucide-react'

import CyberShell from './components/CyberShell'
import Header from './components/Header'
import PromptPanel from './components/PromptPanel'
import AgentNetwork from './components/AgentNetwork'
import ExecutionPanel from './components/ExecutionPanel'
import FinalOutput from './components/FinalOutput'
import CriticReview from './components/CriticReview'
import LogsPanel from './components/LogsPanel'
import TaskBreakdown from './components/TaskBreakdown'
import ProviderStatus from './components/ProviderStatus'

import { runTask, streamTask, getHealth, getTasks, getTask } from './api/client'

const INITIAL_AGENT_STATES = {
  user_request: 'idle',
  router_agent: 'idle',
  research_agent: 'idle',
  coding_agent: 'idle',
  reasoning_agent: 'idle',
  writer_agent: 'idle',
  critic_agent: 'idle',
  synthesizer_agent: 'idle',
  final_output: 'idle',
}

export default function App() {
  const [providerStatus, setProviderStatus] = useState({})
  const [isRunning, setIsRunning] = useState(false)
  const [agentStates, setAgentStates] = useState({ ...INITIAL_AGENT_STATES })
  const [agentResults, setAgentResults] = useState({})
  const [taskBreakdown, setTaskBreakdown] = useState(null)
  const [finalOutput, setFinalOutput] = useState(null)
  const [criticReview, setCriticReview] = useState(null)
  const [agentOutputs, setAgentOutputs] = useState([])
  const [fallbackEvents, setFallbackEvents] = useState([])
  const [executionTimeMs, setExecutionTimeMs] = useState(null)
  const [modelsUsed, setModelsUsed] = useState([])
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('output')
  const [taskHistory, setTaskHistory] = useState([])
  const [showHistory, setShowHistory] = useState(false)
  const [logs, setLogs] = useState([])

  // Load provider status on mount
  useEffect(() => {
    getHealth()
      .then(data => setProviderStatus(data.provider_status || {}))
      .catch(() => setProviderStatus({}))
  }, [])

  // Load task history
  const loadHistory = useCallback(async () => {
    try {
      const tasks = await getTasks()
      setTaskHistory(tasks)
    } catch (e) {
      console.error('Failed to load task history:', e)
    }
  }, [])

  useEffect(() => {
    loadHistory()
  }, [loadHistory])

  function resetState() {
    setAgentStates({ ...INITIAL_AGENT_STATES })
    setAgentResults({})
    setTaskBreakdown(null)
    setFinalOutput(null)
    setCriticReview(null)
    setAgentOutputs([])
    setFallbackEvents([])
    setExecutionTimeMs(null)
    setModelsUsed([])
    setError(null)
    setLogs([])
  }

  function addLog(msg) {
    setLogs(prev => [...prev, { time: new Date().toISOString(), msg }])
  }

  function setAgentState(agentId, state) {
    setAgentStates(prev => ({ ...prev, [agentId]: state }))
  }

  async function handleRun(prompt, pref) {
    resetState()
    setIsRunning(true)
    setError(null)
    setActiveTab('output')

    setAgentState('user_request', 'running')
    addLog('Submitting task to AgentMesh...')

    try {
      const { task_id } = await runTask(prompt, pref)
      addLog(`Task created: ID=${task_id}`)
      setAgentState('user_request', 'completed')
      setAgentState('router_agent', 'queued')

      const cleanup = streamTask(
        task_id,
        (data) => handleSSEEvent(data),
        (data) => {
          setIsRunning(false)
          loadHistory()
        },
        (err) => {
          console.error('SSE error:', err)
          setIsRunning(false)
          setError('Connection to backend lost. The task may still be running.')
          loadHistory()
        }
      )

      return cleanup
    } catch (err) {
      setError(`Failed to start task: ${err.message}`)
      setAgentState('user_request', 'failed')
      setIsRunning(false)
    }
  }

  function handleSSEEvent(data) {
    const { event, agent, result, task_breakdown, message, provider_status } = data

    if (event === 'status') {
      addLog(message || 'Initializing...')
      if (provider_status) setProviderStatus(provider_status)
      return
    }

    if (event === 'agent_start') {
      addLog(`[START] ${agent}`)
      setAgentState(agent, 'running')
      if (agent === 'router_agent') {
        setAgentState('user_request', 'completed')
      }
      return
    }

    if (event === 'agent_complete') {
      addLog(`[DONE] ${agent} — ${result?.latency_ms}ms via ${result?.provider}`)
      setAgentState(agent, result?.status === 'failed' ? 'failed' : 'completed')
      if (result) {
        setAgentResults(prev => ({ ...prev, [agent]: result }))
        setAgentOutputs(prev => [...prev, result])
      }
      if (task_breakdown) {
        setTaskBreakdown(task_breakdown)
      }
      if (agent === 'router_agent' && result) {
        try {
          const bd = JSON.parse(result.output)
          setTaskBreakdown(bd)
          bd.subtasks?.forEach(s => {
            setAgentState(s.agent, 'queued')
          })
        } catch {}
      }
      if (agent === 'critic_agent' && result) {
        setCriticReview(result.output)
      }
      if (agent === 'synthesizer_agent' && result) {
        setAgentState('final_output', 'running')
        setTimeout(() => setAgentState('final_output', 'completed'), 400)
      }
      return
    }

    if (event === 'agent_skipped') {
      setAgentState(agent, 'skipped')
      addLog(`[SKIP] ${agent}`)
      return
    }

    if (event === 'workflow_complete') {
      const r = result || {}
      addLog(`Workflow complete in ${r.execution_time_ms}ms`)
      setFinalOutput(r.final_output || '')
      setCriticReview(r.critic_review || '')
      setFallbackEvents(r.fallback_events || [])
      setExecutionTimeMs(r.execution_time_ms)
      setModelsUsed(r.models_used || [])
      setAgentOutputs(r.agent_outputs || [])
      if (r.provider_status) setProviderStatus(r.provider_status)

      const agentResultMap = {}
      for (const ao of r.agent_outputs || []) {
        agentResultMap[ao.agent_name] = ao
      }
      setAgentResults(agentResultMap)
      setAgentState('final_output', 'completed')
      setActiveTab('output')
      return
    }

    if (event === 'error') {
      addLog(`[ERROR] ${message}`)
      setError(message)
      setIsRunning(false)
    }
  }

  async function loadHistoryTask(taskId) {
    try {
      const task = await getTask(taskId)
      resetState()
      setFinalOutput(task.final_output || '')
      setCriticReview(task.critic_review || '')
      setExecutionTimeMs(task.execution_time_ms)
      setAgentOutputs(task.agent_runs || [])

      const resultMap = {}
      for (const run of task.agent_runs || []) {
        resultMap[run.agent_name] = run
        setAgentState(run.agent_name, run.status === 'completed' ? 'completed' : 'failed')
      }
      setAgentResults(resultMap)
      setAgentState('user_request', 'completed')
      setAgentState('final_output', task.status === 'completed' ? 'completed' : 'idle')
      setActiveTab('output')
      setShowHistory(false)
    } catch (e) {
      console.error('Failed to load task:', e)
    }
  }

  return (
    <CyberShell>
      <Header providerStatus={providerStatus} />

      <main className="max-w-screen-2xl mx-auto px-4 py-4">
        {/* Provider status bar */}
        <div className="mb-4">
          <ProviderStatus status={providerStatus} />
        </div>

        {/* Error banner */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-4 cyber-card p-3 border-destructive/60 flex items-center gap-2"
            >
              <span className="text-destructive font-label text-[10px] uppercase tracking-wider">⚠ ERROR</span>
              <span className="font-mono text-xs text-muted-fg flex-1">{error}</span>
              <button onClick={() => setError(null)} className="text-muted-fg hover:text-foreground font-mono text-xs">✕</button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main 3-column grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr_280px] gap-4">
          {/* Left Panel: Prompt */}
          <div className="cyber-card p-4">
            <PromptPanel onRun={handleRun} isRunning={isRunning} />
          </div>

          {/* Center Panel: Agent Network */}
          <div className="cyber-card p-4 flex flex-col gap-3" style={{ minHeight: '520px' }}>
            <div className="flex items-center justify-between">
              <div className="section-label mb-0">
                <span className="text-[10px] font-label text-muted-fg tracking-widest">// AGENT NETWORK TOPOLOGY</span>
              </div>
              {isRunning && (
                <motion.div
                  className="flex items-center gap-1.5"
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-accent-2" />
                  <span className="font-label text-[9px] text-accent-2 tracking-widest">EXECUTING</span>
                </motion.div>
              )}
            </div>
            <div className="flex-1">
              <AgentNetwork
                agentStates={agentStates}
                agentResults={agentResults}
                isRunning={isRunning}
              />
            </div>
          </div>

          {/* Right Panel: Execution details */}
          <div className="cyber-card p-4 overflow-y-auto" style={{ maxHeight: '600px' }}>
            <ExecutionPanel
              agentStates={agentStates}
              agentResults={agentResults}
              fallbackEvents={fallbackEvents}
              executionTimeMs={executionTimeMs}
              taskBreakdown={taskBreakdown}
            />
          </div>
        </div>

        {/* Bottom Panels */}
        <AnimatePresence>
          {(finalOutput || criticReview || agentOutputs.length > 0) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 space-y-4"
            >
              {/* Tab bar */}
              <div className="flex gap-0 border-b border-border">
                {[
                  { key: 'output', label: 'FINAL OUTPUT' },
                  { key: 'breakdown', label: 'TASK BREAKDOWN' },
                  { key: 'logs', label: `AGENT LOGS (${agentOutputs.length})` },
                ].map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`font-label text-[10px] tracking-widest uppercase px-5 py-2.5 border-b-2 transition-all ${
                      activeTab === tab.key
                        ? 'border-accent text-accent'
                        : 'border-transparent text-muted-fg hover:text-foreground'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab content */}
              <div className="min-h-[200px]">
                {activeTab === 'output' && (
                  <div className="space-y-4">
                    <CriticReview review={criticReview} />
                    <FinalOutput
                      output={finalOutput}
                      executionTimeMs={executionTimeMs}
                      modelsUsed={modelsUsed}
                    />
                  </div>
                )}
                {activeTab === 'breakdown' && (
                  <TaskBreakdown breakdown={taskBreakdown} />
                )}
                {activeTab === 'logs' && (
                  <LogsPanel agentOutputs={agentOutputs} logs={logs} />
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Task history sidebar toggle */}
        <div className="fixed bottom-6 right-6 flex flex-col items-end gap-2 z-40">
          <AnimatePresence>
            {showHistory && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 10 }}
                className="cyber-card-lg p-4 w-80 max-h-96 overflow-y-auto"
                style={{ boxShadow: '0 0 30px #00ff8820' }}
              >
                <div className="section-label mb-3">TASK HISTORY</div>
                {taskHistory.length === 0 ? (
                  <p className="font-mono text-xs text-muted-fg text-center py-4">No previous tasks</p>
                ) : (
                  <div className="space-y-2">
                    {taskHistory.map(t => (
                      <button
                        key={t.id}
                        onClick={() => loadHistoryTask(t.id)}
                        className="w-full text-left cyber-card px-3 py-2 hover:border-accent/40 transition-all"
                      >
                        <div className="font-mono text-[9px] text-foreground line-clamp-1">{t.original_prompt}</div>
                        <div className="flex gap-2 mt-1">
                          <span className={`font-label text-[8px] ${t.status === 'completed' ? 'text-accent' : 'text-destructive'}`}>
                            {t.status.toUpperCase()}
                          </span>
                          {t.execution_time_ms && (
                            <span className="font-label text-[8px] text-muted-fg">
                              {(t.execution_time_ms / 1000).toFixed(1)}s
                            </span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <button
            onClick={() => { setShowHistory(prev => !prev); if (!showHistory) loadHistory() }}
            className="cyber-btn flex items-center gap-2 text-xs"
          >
            <History size={12} />
            {showHistory ? 'CLOSE' : 'HISTORY'}
          </button>
        </div>
      </main>
    </CyberShell>
  )
}
