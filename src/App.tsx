import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AdminPanel } from './atlas/AdminPanel.tsx'
import { AtlasStage } from './atlas/AtlasStage.tsx'
import { useAtlas } from './atlas/useAtlas.ts'
import { CAPTURE_SCALE, DESIGN_WIDTH, broadcastScale, fitCaptureWindow, isCaptureMode } from './broadcast/stage.ts'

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
      <SideStars />
      <div className="broadcast-stage" ref={stageRef}>
        {children}
      </div>
    </div>
  )
}

function SideStars() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const viewport = canvas?.parentElement
    if (!canvas || !viewport) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let stars: { lane: number; span: number; y: number; size: number; phase: number; twinkle: number; color: string; dark: boolean }[] = []
    let raf = 0

    const retarget = (star: (typeof stars)[number]) => {
      star.lane = Math.random() < 0.5 ? -1 : 1
      star.span = Math.random()
      star.y = Math.random()
    }

    const seed = () => {
      const count = 90
      stars = Array.from({ length: count }, () => {
        const tone = Math.random()
        const star = {
          lane: -1,
          span: 0,
          y: 0,
          size: 0.6 + Math.random() * 1.3,
          phase: Math.random() * Math.PI * 2,
          twinkle: 0.45 + Math.random() * 1.4,
          color: tone < 0.12 ? '232, 214, 176' : tone < 0.28 ? '198, 216, 242' : '244, 247, 252',
          dark: false,
        }
        retarget(star)
        return star
      })
    }

    const paint = (now: number) => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const width = viewport.clientWidth
      const height = viewport.clientHeight
      const pixelW = Math.max(1, Math.floor(width * dpr))
      const pixelH = Math.max(1, Math.floor(height * dpr))
      if (canvas.width !== pixelW || canvas.height !== pixelH) {
        canvas.width = pixelW
        canvas.height = pixelH
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)
      const stage = viewport.querySelector('.broadcast-stage')
      const zoom = stage instanceof HTMLElement ? Number(stage.style.zoom) || 1 : 1
      const stageW = (stage?.clientWidth ?? width) * zoom
      const left = (width - stageW) / 2
      const right = left + stageW
      const gutter = right - left < width - 8
      if (gutter) {
        const t = now / 1000
        for (const star of stars) {
          const y = star.y * height
          const glow = reduced ? 0.75 : Math.max(0, Math.sin(t * star.twinkle + star.phase))
          if (glow < 0.04) {
            if (!star.dark) {
              retarget(star)
              star.dark = true
            }
            continue
          }
          star.dark = false
          const x = star.lane < 0 ? star.span * left : right + star.span * (width - right)
          ctx.fillStyle = `rgba(${star.color}, ${glow})`
          ctx.beginPath()
          ctx.arc(x, y, star.size, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      raf = requestAnimationFrame(paint)
    }

    seed()
    raf = requestAnimationFrame(paint)
    return () => cancelAnimationFrame(raf)
  }, [])

  return <canvas ref={ref} className="broadcast-side-stars" aria-hidden="true" />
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
    viewport?.setAttribute('content', `width=${DESIGN_WIDTH * CAPTURE_SCALE}, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no`)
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
