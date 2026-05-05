const BASE = '/api'

export async function runTask(prompt, providerPreference = 'auto') {
  const res = await fetch(`${BASE}/tasks/run`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, provider_preference: providerPreference }),
  })
  if (!res.ok) throw new Error(`Failed to start task: ${res.statusText}`)
  return res.json()
}

export function streamTask(taskId, onEvent, onDone, onError) {
  const es = new EventSource(`${BASE}/tasks/${taskId}/stream`)
  // Track whether we received a terminal event so we don't fire onError on normal stream close
  let terminated = false

  es.onmessage = (e) => {
    try {
      const data = JSON.parse(e.data)

      // Ignore keepalive pings
      if (data.event === 'ping') return

      onEvent(data)

      if (data.event === 'workflow_complete' || data.event === 'error') {
        terminated = true
        es.close()
        onDone(data)
      }
    } catch (err) {
      console.warn('SSE parse error:', err, e.data)
    }
  }

  es.onerror = () => {
    // EventSource fires onerror when the server closes the stream normally.
    // Only treat this as an actual error if we never received a terminal event.
    if (terminated) return
    es.close()
    onError(new Error('Stream closed unexpectedly'))
  }

  return () => es.close()
}

export async function getHealth() {
  const res = await fetch(`${BASE}/health`)
  return res.json()
}

export async function getProviderStatus() {
  const res = await fetch(`${BASE}/providers/status`)
  return res.json()
}

export async function getTasks() {
  const res = await fetch(`${BASE}/tasks`)
  return res.json()
}

export async function getTask(taskId) {
  const res = await fetch(`${BASE}/tasks/${taskId}`)
  return res.json()
}
