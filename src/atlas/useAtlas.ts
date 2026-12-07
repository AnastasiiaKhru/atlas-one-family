import { useCallback, useEffect, useRef, useState } from 'react'
import { apply, demoState, readSnapshot, type AtlasAction, type AtlasEffect, type AtlasState } from './logic.ts'

const SOCKET_URL = import.meta.env.VITE_ATLAS_WS_URL?.trim() || 'ws://localhost:8787'

export interface AtlasModel {
  state: AtlasState
  linked: boolean
  effects: AtlasEffect[]
  effectKey: number
  send: (action: AtlasAction) => void
}

export function useAtlas(): AtlasModel {
  const [state, setState] = useState<AtlasState>(() => demoState())
  const [linked, setLinked] = useState(false)
  const [effects, setEffects] = useState<AtlasEffect[]>([])
  const [effectKey, setEffectKey] = useState(0)
  const stateRef = useRef(state)
  const sendRef = useRef<(action: AtlasAction) => void>(() => {})
  stateRef.current = state

  useEffect(() => {
    let socket: WebSocket | null = null
    let stopped = false
    let timer = 0
    let retry = 800

    const applyLocal = (action: AtlasAction) => {
      const result = apply(stateRef.current, action)
      if (!result) return
      stateRef.current = result.state
      setState(result.state)
      if (result.effects.length > 0) {
        setEffects(result.effects)
        setEffectKey((key) => key + 1)
      }
    }

    const open = () => {
      if (stopped) return
      let next: WebSocket
      try {
        next = new WebSocket(SOCKET_URL)
      } catch {
        timer = window.setTimeout(open, retry)
        return
      }
      socket = next
      next.addEventListener('open', () => {
        retry = 800
        setLinked(true)
      })
      next.addEventListener('message', (event) => {
        if (typeof event.data !== 'string') return
        let value: unknown
        try {
          value = JSON.parse(event.data)
        } catch {
          return
        }
        const snapshot = readSnapshot(value)
        if (!snapshot) return
        stateRef.current = snapshot.state
        setState(snapshot.state)
        if (snapshot.effects.length > 0) {
          setEffects(snapshot.effects)
          setEffectKey((key) => key + 1)
        }
      })
      next.addEventListener('close', () => {
        setLinked(false)
        if (socket !== next || stopped) return
        socket = null
        retry = Math.min(6000, Math.round(retry * 1.6))
        timer = window.setTimeout(open, retry)
      })
      next.addEventListener('error', () => next.close())
    }

    sendRef.current = (action) => {
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: 'atlas_action', action }))
        return
      }
      applyLocal(action)
    }

    open()
    return () => {
      stopped = true
      window.clearTimeout(timer)
      socket?.close()
    }
  }, [])

  const send = useCallback((action: AtlasAction) => sendRef.current(action), [])
  return { state, linked, effects, effectKey, send }
}
