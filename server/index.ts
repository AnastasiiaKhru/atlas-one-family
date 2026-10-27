import 'dotenv/config'
import { WebSocket, WebSocketServer } from 'ws'
import { apply, demoState, parseAction, type AtlasEffect, type AtlasState } from '../src/atlas/logic.ts'

const port = readPort(process.env.WS_PORT)
let state: AtlasState = demoState()
let seq = 0

const socket = new WebSocketServer({ port, host: '127.0.0.1' })

socket.on('connection', (client) => {
  send(client, [])
  client.on('message', (data) => {
    const text = typeof data === 'string' ? data : Buffer.isBuffer(data) ? data.toString() : Array.isArray(data) ? Buffer.concat(data).toString() : Buffer.from(data).toString()
    let value: unknown
    try {
      value = JSON.parse(text)
    } catch {
      return
    }
    if (!value || typeof value !== 'object' || (value as { type?: unknown }).type !== 'atlas_action') return
    const action = parseAction((value as { action?: unknown }).action)
    if (!action) return
    const result = apply(state, action)
    if (!result) return
    state = result.state
    seq += 1
    const body = JSON.stringify({ type: 'atlas_snapshot', seq, state, effects: result.effects })
    for (const peer of socket.clients) {
      if (peer.readyState === WebSocket.OPEN) peer.send(body)
    }
  })
})

socket.on('error', (error) => {
  console.error('[ATLAS]', error.message)
  process.exit(1)
})

console.log(`[ATLAS] simulator on ws://127.0.0.1:${port}`)
console.log('[ATLAS] TikTok is not connected')

function send(client: WebSocket, effects: AtlasEffect[]): void {
  if (client.readyState !== WebSocket.OPEN) return
  client.send(JSON.stringify({ type: 'atlas_snapshot', seq, state, effects }))
}

function readPort(value: string | undefined): number {
  const next = Number(value ?? 8787)
  if (!Number.isInteger(next) || next < 1 || next > 65535) return 8787
  return next
}
