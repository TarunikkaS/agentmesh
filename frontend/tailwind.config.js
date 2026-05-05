/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0a0a0f',
        card: '#12121a',
        muted: '#1c1c2e',
        'muted-fg': '#6b7280',
        accent: '#00ff88',
        'accent-2': '#ff00ff',
        'accent-3': '#00d4ff',
        border: '#2a2a3a',
        destructive: '#ff3366',
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', 'Consolas', 'monospace'],
        heading: ['Orbitron', '"Share Tech Mono"', 'monospace'],
        label: ['"Share Tech Mono"', 'monospace'],
      },
      animation: {
        'glitch': 'glitch 4s infinite',
        'pulse-neon': 'pulse-neon 2s ease-in-out infinite',
        'scanline': 'scanline 10s linear infinite',
        'blink': 'blink 1s step-end infinite',
        'data-flow': 'data-flow 2s ease-in-out infinite',
        'node-idle': 'node-idle 3s ease-in-out infinite',
      },
      keyframes: {
        glitch: {
          '0%, 90%, 100%': { transform: 'translate(0)' },
          '91%': { transform: 'translate(-2px, 1px)', filter: 'hue-rotate(90deg)' },
          '93%': { transform: 'translate(2px, -1px)', filter: 'hue-rotate(-90deg)' },
          '95%': { transform: 'translate(-1px, 2px)' },
          '97%': { transform: 'translate(1px, -1px)', filter: 'hue-rotate(45deg)' },
        },
        'pulse-neon': {
          '0%, 100%': { boxShadow: '0 0 5px #00ff88, 0 0 10px #00ff88' },
          '50%': { boxShadow: '0 0 15px #00ff88, 0 0 30px #00ff88, 0 0 45px #00ff88' },
        },
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        'data-flow': {
          '0%': { strokeDashoffset: '100' },
          '100%': { strokeDashoffset: '0' },
        },
        'node-idle': {
          '0%, 100%': { opacity: '0.6', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.02)' },
        },
      },
      boxShadow: {
        'neon-green': '0 0 10px #00ff88, 0 0 20px #00ff8840',
        'neon-magenta': '0 0 10px #ff00ff, 0 0 20px #ff00ff40',
        'neon-cyan': '0 0 10px #00d4ff, 0 0 20px #00d4ff40',
        'neon-red': '0 0 10px #ff3366, 0 0 20px #ff336640',
      },
    },
  },
  plugins: [],
}
