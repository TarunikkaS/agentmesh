export default function CyberShell({ children }) {
  return (
    <div className="scanlines circuit-bg min-h-screen bg-bg text-foreground font-mono">
      {children}
    </div>
  )
}
