import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AdminPanel } from './atlas/AdminPanel.tsx'
import { AtlasStage } from './atlas/AtlasStage.tsx'
import { useAtlas } from './atlas/useAtlas.ts'
import { broadcastScale, fitCaptureWindow, isCaptureMode } from './broadcast/stage.ts'

function isAdminRoute(): boolean {
  return window.location.pathname.replace(/\/+$/, '').endsWith('/admin')
}

export function App() {
  return isAdminRoute() ? <AdminView /> : <Overlay />
}

function BroadcastFrame({ className, children, native = false }: { className?: string; children: ReactNode; native?: boolean }) {
  const stageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const apply = () => {
      stage.style.zoom = String(native ? 1 : broadcastScale())
    }
    apply()
    window.addEventListener('resize', apply)
    return () => window.removeEventListener('resize', apply)
  }, [native])

  return (
    <div className={className}>
      <div className="broadcast-stage" ref={stageRef}>
        {children}
      </div>
    </div>
  )
}

function Overlay() {
  const model = useAtlas()
  const capture = isCaptureMode()
  const [cursorHidden, setCursorHidden] = useState(false)

  useEffect(() => {
    if (!capture) return
    const root = document.documentElement
    const viewport = document.querySelector('meta[name="viewport"]')
    const previous = viewport?.getAttribute('content') ?? ''
    viewport?.setAttribute('content', 'width=1080, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no')
    root.classList.add('capture-lock')
    fitCaptureWindow()
    window.addEventListener('resize', fitCaptureWindow)
    return () => {
      root.classList.remove('capture-lock')
      if (previous) viewport?.setAttribute('content', previous)
      window.removeEventListener('resize', fitCaptureWindow)
    }
  }, [capture])

  useEffect(() => {
    if (!capture) return
    let timer = window.setTimeout(() => setCursorHidden(true), 2000)
    const move = () => {
      setCursorHidden(false)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setCursorHidden(true), 2000)
    }
    window.addEventListener('pointermove', move)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('pointermove', move)
    }
  }, [capture])

  return (
    <BroadcastFrame className={`broadcast-viewport${capture ? ' capture' : ''}${cursorHidden ? ' cursor-hidden' : ''}`} native={capture}>
      <AtlasStage model={model} soundRoute={capture ? 'battle' : 'admin'} showSafeZones={false} />
    </BroadcastFrame>
  )
}

function AdminView() {
  const model = useAtlas()
  const [safeZones, setSafeZones] = useState(false)

  return (
    <div className="atlas-admin">
      <div className="atlas-admin-stage">
        <BroadcastFrame className="broadcast-viewport">
          <AtlasStage model={model} soundRoute="admin" showSafeZones={safeZones} />
        </BroadcastFrame>
      </div>
      <AdminPanel model={model} safeZones={safeZones} onSafeZones={setSafeZones} />
    </div>
  )
}
