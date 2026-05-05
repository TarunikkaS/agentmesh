import { motion } from 'framer-motion'

export default function DataPulse({ x1, y1, x2, y2, active, color = '#00ff88', delay = 0 }) {
  if (!active) return null

  return (
    <motion.circle
      r={4}
      fill={color}
      style={{ filter: `drop-shadow(0 0 6px ${color})` }}
      initial={{ cx: x1, cy: y1, opacity: 0 }}
      animate={{
        cx: [x1, x2],
        cy: [y1, y2],
        opacity: [0, 1, 1, 0],
      }}
      transition={{
        duration: 1.2,
        delay,
        repeat: Infinity,
        repeatDelay: 0.3,
        ease: 'easeInOut',
      }}
    />
  )
}
