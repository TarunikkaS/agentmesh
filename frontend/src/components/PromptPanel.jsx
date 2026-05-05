import { useState } from 'react'
import { motion } from 'framer-motion'
import { Play, RotateCcw, Terminal, Settings } from 'lucide-react'
import ExamplePrompts from './ExamplePrompts'

const PREF_OPTIONS = [
  { value: 'auto', label: 'Auto Route', desc: 'Best available provider' },
  { value: 'cloud', label: 'Prefer Cloud', desc: 'Free cloud APIs first' },
  { value: 'local', label: 'Prefer Local', desc: 'Ollama first' },
]

export default function PromptPanel({ onRun, isRunning }) {
  const [prompt, setPrompt] = useState('')
  const [pref, setPref] = useState('auto')

  function handleRun() {
    if (!prompt.trim() || isRunning) return
    onRun(prompt.trim(), pref)
  }

  function handleKey(e) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleRun()
  }

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Terminal prompt input */}
      <div>
        <div className="section-label">
          <Terminal size={10} className="text-accent" />
          MISSION INPUT
        </div>
        <div className="cyber-card p-0 overflow-hidden">
          <div className="flex items-center gap-2 px-3 py-2 border-b border-border bg-muted/40">
            <span className="font-label text-[9px] text-accent tracking-widest">TERMINAL://AGENTMESH</span>
            <div className="ml-auto flex gap-1">
              <div className="w-2 h-2 rounded-full bg-destructive opacity-60" />
              <div className="w-2 h-2 rounded-full bg-yellow-500 opacity-60" />
              <div className="w-2 h-2 rounded-full bg-accent opacity-60" />
            </div>
          </div>
          <div className="flex gap-2 p-3">
            <span className="text-accent font-mono text-sm mt-[3px] select-none">{'>'}</span>
            <textarea
              className="flex-1 bg-transparent text-sm font-mono text-foreground outline-none resize-none placeholder-muted-fg"
              style={{ minHeight: '120px', lineHeight: '1.6' }}
              placeholder="Enter a complex task for the agent network to execute...&#10;&#10;Try: Research AI agents, write code, and generate a report."
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              onKeyDown={handleKey}
              disabled={isRunning}
            />
          </div>
          <div className="px-3 pb-2 flex items-center justify-between">
            <span className="font-label text-[9px] text-muted-fg">
              {prompt.length > 0 ? `${prompt.length} CHARS` : 'CTRL+ENTER TO EXECUTE'}
            </span>
            <span className="font-label text-[9px] text-muted-fg">UTF-8</span>
          </div>
        </div>
      </div>

      {/* Provider preference */}
      <div>
        <div className="section-label">
          <Settings size={10} />
          ROUTING PREFERENCE
        </div>
        <div className="flex flex-col gap-1.5">
          {PREF_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => setPref(opt.value)}
              className={`flex items-center gap-3 px-3 py-2 border transition-all text-left ${
                pref === opt.value
                  ? 'border-accent/60 bg-accent/5 text-accent'
                  : 'border-border text-muted-fg hover:border-border/80 hover:text-foreground'
              }`}
              style={{
                clipPath: 'polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 0 100%)',
              }}
            >
              <div className={`w-2 h-2 rounded-full border ${pref === opt.value ? 'border-accent bg-accent' : 'border-muted-fg'}`} />
              <div>
                <div className="font-label text-[10px] uppercase tracking-wider">{opt.label}</div>
                <div className="font-mono text-[9px] text-muted-fg">{opt.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-2 mt-auto">
        <motion.button
          onClick={handleRun}
          disabled={!prompt.trim() || isRunning}
          className="cyber-btn flex-1 flex items-center justify-center gap-2"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
        >
          {isRunning ? (
            <>
              <motion.div
                className="w-3 h-3 border border-current rounded-full"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              />
              EXECUTING...
            </>
          ) : (
            <>
              <Play size={12} />
              EXECUTE WORKFLOW
            </>
          )}
        </motion.button>
        <button
          onClick={() => setPrompt('')}
          className="cyber-btn-secondary px-3"
          disabled={isRunning}
        >
          <RotateCcw size={12} />
        </button>
      </div>

      {/* Example prompts */}
      <div className="border-t border-border pt-4">
        <ExamplePrompts onSelect={setPrompt} />
      </div>
    </div>
  )
}
