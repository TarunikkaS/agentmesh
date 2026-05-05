import { motion } from 'framer-motion'
import { Zap } from 'lucide-react'

const EXAMPLES = [
  "Research multi-agent AI systems, explain the architecture, and generate a project plan.",
  "Create a Python dashboard for sales analytics and write a short technical explanation.",
  "Debug this API design, suggest improvements, and write cleaner backend architecture.",
  "Generate a report outline and implementation plan for an AI onboarding LMS.",
  "Compare three approaches for building a multi-agent orchestration platform.",
]

export default function ExamplePrompts({ onSelect }) {
  return (
    <div>
      <div className="section-label">
        <Zap size={10} className="text-accent" />
        EXAMPLE PROMPTS
      </div>
      <div className="space-y-1.5">
        {EXAMPLES.map((ex, i) => (
          <motion.button
            key={i}
            onClick={() => onSelect(ex)}
            className="w-full text-left font-mono text-[10px] text-muted-fg hover:text-accent border border-transparent hover:border-accent/30 px-3 py-2 rounded transition-all duration-150 hover:bg-muted/40"
            whileHover={{ x: 4 }}
            transition={{ duration: 0.1 }}
          >
            <span className="text-accent mr-2">{'>'}</span>
            {ex.length > 70 ? ex.slice(0, 67) + '...' : ex}
          </motion.button>
        ))}
      </div>
    </div>
  )
}
