import { CAPTURE_SCALE, isCaptureMode } from '../broadcast/stage.ts'

const STAGE_W = 1700
const STAGE_H = 1920
/** Full Earth, rim included, centered under the title. */
const CX = 850
const CY = 914
const RADIUS = 717
const MAP = 760
const TEX_W = 2048
const TEX_H = 1024

interface Sample {
  offset: number
  lon0: number
  lat: number
  light: number
  shade: number
  edge: number
}

interface Marker {
  id: string
  lat: number
  lon: number
  name?: string
}

interface Spark {
  angle: number
  distance: number
  life: number
}

interface Ember {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  span: number
  pull: number
  color: string
}

interface Shell {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  color: string
  shape: 'bloom' | 'willow' | 'ring' | 'palm'
}

interface SkyStar {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  born: number
  life: number
  fade: number
  twinkle: number
  phase: number
  color: string
}

interface Constellation {
  stars: readonly (readonly [number, number])[]
  links: readonly (readonly [number, number])[]
}

interface SkySign {
  index: number
  x: number
  y: number
  scale: number
  rot: number
  born: number
  /** 1 is the normal pace. Smaller finishes the figure sooner. */
  pace: number
}

/** Open sky only. The title, welcome line, cards, comment button, and creed stay clear. */
const SKY_ROOMS = [
  { x0: 24, y0: 14, x1: 1056, y1: 86, min: 36, max: 56 },
  { x0: 16, y0: 96, x1: 168, y1: 250, min: 30, max: 46 },
  { x0: 912, y0: 96, x1: 1064, y1: 250, min: 30, max: 46 },
  { x0: 12, y0: 276, x1: 150, y1: 412, min: 30, max: 48 },
  { x0: 930, y0: 276, x1: 1068, y1: 412, min: 30, max: 48 },
  { x0: 28, y0: 1664, x1: 1052, y1: 1892, min: 44, max: 110 },
] as const

const SHELL_COLORS = ['243, 212, 138', '255, 112, 162', '176, 132, 255', '112, 206, 255', '98, 224, 164', '255, 146, 92', '255, 248, 234'] as const
const SHELL_SHAPES = ['bloom', 'ring'] as const
/** Open sky beside the Earth. The title, cards, and creed are left out. */
const SKY_POCKETS = [
  { x0: 36, y0: 28, x1: 168, y1: 168 },
  { x0: 1532, y0: 28, x1: 1664, y1: 168 },
  { x0: 36, y0: 332, x1: 380, y1: 408 },
  { x0: 1320, y0: 332, x1: 1664, y1: 408 },
  { x0: 36, y0: 1124, x1: 220, y1: 1456 },
  { x0: 1480, y0: 1124, x1: 1664, y1: 1456 },
] as const

const SKY_BLOCKS = [
  { x: 290, y: 0, w: 1120, h: 180 },
  { x: 290, y: 168, w: 1120, h: 160 },
  { x: 0, y: 416, w: 470, h: 820 },
  { x: 1230, y: 416, w: 470, h: 820 },
  { x: 0, y: 1484, w: 1700, h: 168 },
] as const

/** Ten stick figures. Coordinates are centered, y grows upward. */
const SIGNS: readonly Constellation[] = [
  {
    stars: [[-0.55, 0.72], [0.5, 0.78], [-0.32, 0.08], [0, 0.02], [0.32, -0.04], [-0.62, -0.78], [0.48, -0.7]],
    links: [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]],
  },
  {
    stars: [[-0.9, 0.28], [-0.45, -0.4], [0, 0.46], [0.45, -0.34], [0.95, 0.3]],
    links: [[0, 1], [1, 2], [2, 3], [3, 4]],
  },
  {
    stars: [[-1, 0.12], [-0.62, -0.08], [-0.22, -0.14], [0.16, 0.16], [0.62, 0.4], [0.8, -0.14], [0.22, -0.24]],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]],
  },
  {
    stars: [[0, 0.86], [0, -0.82], [-0.44, 0.06], [0.5, -0.04]],
    links: [[0, 1], [2, 3]],
  },
  {
    stars: [[0.06, 0.92], [0.02, 0.46], [0, 0], [-0.88, 0.1], [0.9, -0.04], [0.02, -0.88]],
    links: [[0, 1], [1, 2], [2, 3], [2, 4], [2, 5]],
  },
  {
    stars: [[-0.12, 0.88], [-0.52, 0.52], [-0.74, 0.12], [-0.42, -0.28], [0.08, -0.52], [0.52, -0.26], [0.8, 0.14], [0.58, 0.58]],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]],
  },
  {
    stars: [[-0.9, -0.16], [-0.6, 0.18], [-0.3, 0.4], [0, 0.5], [0.3, 0.4], [0.6, 0.18], [0.9, -0.16]],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]],
  },
  {
    stars: [[0.12, 0.9], [-0.18, 0.55], [-0.42, 0.14], [-0.14, -0.2], [0.24, -0.04], [0.56, -0.36], [0.96, -0.1], [0.7, -0.74]],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 5]],
  },
  {
    stars: [[-0.42, 0.44], [0.44, 0.5], [0.52, -0.38], [-0.34, -0.44], [0.9, -0.74]],
    links: [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4]],
  },
  {
    stars: [[-0.58, 0.86], [-0.88, 0.46], [-0.28, 0.46], [-0.58, 0.04], [-0.8, -0.76], [-0.34, -0.76], [0.48, 0.8], [0.16, 0.4], [0.78, 0.42], [0.48, -0.02], [0.22, -0.78], [0.74, -0.74]],
    links: [[0, 3], [1, 2], [3, 4], [3, 5], [6, 9], [7, 8], [9, 10], [9, 11]],
  },
]

/** Time between one star lighting and the next. */
const SIGN_STEP = 700
const SIGN_STAR = 480
const SIGN_HOLD = 1700
const SIGN_OUT = 2400

export class EarthView {
  private readonly ctx: CanvasRenderingContext2D
  private readonly paint: number
  private readonly mapSize: number
  private readonly samples: Sample[] = []
  private readonly buffer: HTMLCanvasElement
  private readonly bctx: CanvasRenderingContext2D
  private readonly pixels: ImageData
  private readonly stars: SkyStar[]
  private day: ImageData | null = null
  private night: ImageData | null = null
  private raf = 0
  private last = 0
  private spin = 0.6
  private target: number | null = null
  private holdUntil = 0
  private markers: Marker[] = []
  private readonly flags = new Map<string, HTMLImageElement>()
  private hotId = ''
  private hotUntil = 0
  private wave = -1
  private party = 0
  private packet: { id: string; name: string; label: string; t: number } | null = null
  private arrival: { id: string; name: string; t: number } | null = null
  private sparks: Spark[] = []
  private shells: Shell[] = []
  private embers: Ember[] = []
  private nextShell = 0
  private shellSlot = 0
  private starClock = 0
  private sign: SkySign | null = null
  private signLast = -1
  private scene: { kind: 'backup' | 'celebrate'; t0: number; count: number } | null = null
  private sceneAge = -1
  private sceneKind: '' | 'backup' | 'celebrate' = ''
  private turnRate = 2.4
  private spinBudget = 0
  /** Radians left in the celebration turn. -1 means it has not started. */
  private lapLeft = -1
  private lapEndAge = -1
  private blastRadius = 0
  private backupAngle = -1
  private citiesHold = 0
  private effectsOn = true
  private reduced = false
  private running = false
  private alive = true

  constructor(canvas: HTMLCanvasElement) {
    const dpr = window.devicePixelRatio || 1
    const paint = isCaptureMode() ? CAPTURE_SCALE : Math.max(2, dpr)
    const mapSize = isCaptureMode() ? 2048 : MAP
    this.paint = paint
    this.mapSize = mapSize
    canvas.width = Math.round(STAGE_W * paint)
    canvas.height = Math.round(STAGE_H * paint)
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) throw new Error('Canvas is unavailable')
    ctx.setTransform(paint, 0, 0, paint, 0, 0)
    this.ctx = ctx
    this.buffer = document.createElement('canvas')
    this.buffer.width = mapSize
    this.buffer.height = mapSize
    const bctx = this.buffer.getContext('2d', { willReadFrequently: true })
    if (!bctx) throw new Error('Canvas is unavailable')
    this.bctx = bctx
    this.pixels = bctx.createImageData(mapSize, mapSize)
    const skyNow = performance.now()
    this.stars = Array.from({ length: 108 }, () => {
      const star = this.makeStar(skyNow)
      star.born = skyNow - Math.random() * star.life
      return star
    })
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    this.buildSamples()
    this.paintFallback()
    void this.loadPhotos()
  }

  start(): void {
    if (this.running) return
    this.running = true
    this.last = performance.now()
    this.raf = requestAnimationFrame(this.frame)
  }

  stop(): void {
    this.running = false
    this.alive = false
    cancelAnimationFrame(this.raf)
  }

  setMarkers(markers: Marker[]): void {
    this.markers = markers
  }

  setEffects(enabled: boolean): void {
    this.effectsOn = enabled
    if (!enabled) {
      this.wave = -1
      this.party = 0
      this.packet = null
      this.arrival = null
      this.sparks = []
      this.shells = []
      this.embers = []
      this.scene = null
      this.sceneAge = -1
      this.sceneKind = ''
      this.blastRadius = 0
      this.backupAngle = -1
      this.citiesHold = 0
      this.spinBudget = 0
      this.lapLeft = -1
      this.lapEndAge = -1
    }
  }

  focus(lon: number): void {
    this.target = (lon * Math.PI) / 180
    this.holdUntil = 0
  }

  flash(id: string): void {
    this.hotId = id
    this.hotUntil = performance.now() + 4200
  }

  greet(id: string, name: string): void {
    if (!this.effectsOn) return
    this.arrival = { id, name, t: 0 }
  }

  pulseBackup(): void {
    if (!this.effectsOn) return
    this.wave = -1
    this.backupAngle = 0
    this.scene = { kind: 'backup', t0: performance.now(), count: 0 }
  }

  deliverGift(id: string, name: string, label: string): void {
    if (!this.effectsOn) return
    this.packet = { id, name, label, t: 0 }
  }

  celebrate(count = 0): void {
    if (!this.effectsOn) return
    this.party = 1
    this.sparks = []
    this.shells = []
    this.embers = []
    this.nextShell = 0
    this.scene = { kind: 'celebrate', t0: performance.now(), count }
    this.spinBudget = 0
    this.lapLeft = -1
    this.lapEndAge = -1
  }

  private frame = (now: number): void => {
    if (!this.running) return
    const dt = Math.min(0.05, (now - this.last) / 1000)
    this.last = now
    if (this.sceneKind === 'celebrate' && !this.reduced && this.sceneAge >= 0.4 && this.lapLeft < 0) {
      this.lapLeft = Math.PI * 2
    }
    if (this.lapLeft > 0) {
      const step = Math.min(this.lapLeft, dt * 1.35)
      this.spin -= step
      this.lapLeft -= step
      if (this.lapLeft <= 0) {
        this.lapLeft = 0
        this.lapEndAge = this.sceneAge
        const newest = this.markers[0]
        if (newest) {
          this.target = (newest.lon * Math.PI) / 180
          this.turnRate = 2.2
          this.holdUntil = 0
        }
      }
    } else if (this.spinBudget > 0) {
      const pace = 1.05 + Math.min(1.5, this.spinBudget * 0.28)
      const step = Math.min(this.spinBudget, dt * pace)
      this.spin -= step
      this.spinBudget -= step
      if (this.spinBudget <= 0) {
        const newest = this.markers[0]
        if (newest) {
          this.target = (newest.lon * Math.PI) / 180
          this.turnRate = 2.2
          this.holdUntil = 0
        }
      }
    } else if (this.target != null) {
      const delta = wrap(this.target - this.spin)
      this.spin += delta * Math.min(1, dt * this.turnRate)
      if (Math.abs(delta) < 0.012) {
        this.spin = this.target
        this.target = null
        this.turnRate = 2.4
        this.holdUntil = now + 8000
      }
    } else if (now > this.holdUntil && !this.reduced) {
      this.spin -= dt * 0.045
    }
    if (this.wave >= 0) {
      this.wave += dt / 1.7
      if (this.wave > 1.05) this.wave = -1
    }
    this.party = Math.max(0, this.party - dt / 2.3)
    if (this.packet) {
      this.packet.t += dt / 1.65
      if (this.packet.t > 1.45) this.packet = null
    }
    if (this.arrival) {
      this.arrival.t += dt / 4.4
      if (this.arrival.t > 1.12) this.arrival = null
    }
    for (const spark of this.sparks) {
      spark.life -= dt * 0.34
      spark.distance += dt * 28
    }
    this.sparks = this.sparks.filter((spark) => spark.life > 0)
    this.stepFireworks(dt, now)
    if (this.scene) {
      this.sceneAge = (now - this.scene.t0) / 1000
      this.sceneKind = this.scene.kind
      const age = this.sceneAge
      if (this.scene.kind === 'backup') {
        this.backupAngle = Math.min(1, age / 4.8) * Math.PI * 2
      }
      if (age > 7.15) {
        this.scene = null
        this.sceneAge = -1
        this.sceneKind = ''
        this.backupAngle = -1
      }
    }
    this.draw(now)
    this.raf = requestAnimationFrame(this.frame)
  }

  private draw(now: number): void {
    const ctx = this.ctx
    const paint = this.paint
    ctx.setTransform(paint, 0, 0, paint, 0, 0)
    ctx.clearRect(0, 0, STAGE_W, STAGE_H)
    this.drawStars(now)

    const shown = this.nightLevel()
    const floor = ctx.createRadialGradient(CX, CY + RADIUS * 0.2, 20, CX, CY + 40, RADIUS)
    floor.addColorStop(0, `rgba(228, 197, 122, ${0.14 * (1 - shown * 0.8)})`)
    floor.addColorStop(1, 'rgba(228, 197, 122, 0)')
    ctx.fillStyle = floor
    ctx.beginPath()
    ctx.ellipse(CX, CY + RADIUS * 0.72, RADIUS * 0.78, 46, 0, 0, Math.PI * 2)
    ctx.fill()

    const air = ctx.createRadialGradient(CX, CY, RADIUS * 0.72, CX, CY, RADIUS * 1.22)
    air.addColorStop(0, 'rgba(80, 170, 255, 0)')
    air.addColorStop(0.62, `rgba(70, 150, 255, ${0.28 * (1 - shown * 0.7)})`)
    air.addColorStop(0.82, 'rgba(40, 110, 220, 0.16)')
    air.addColorStop(1, 'rgba(90, 170, 255, 0)')
    ctx.fillStyle = air
    ctx.beginPath()
    ctx.arc(CX, CY, RADIUS * 1.08, 0, Math.PI * 2)
    ctx.fill()

    this.shadeSphere()
    ctx.save()
    ctx.beginPath()
    ctx.arc(CX, CY, RADIUS, 0, Math.PI * 2)
    ctx.clip()
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(this.buffer, CX - RADIUS, CY - RADIUS, RADIUS * 2, RADIUS * 2)
    const sheen = ctx.createRadialGradient(CX, CY, RADIUS * 0.72, CX, CY, RADIUS)
    sheen.addColorStop(0, 'rgba(0,0,0,0)')
    sheen.addColorStop(1, `rgba(0, 8, 24, ${0.28 * (1 - shown * 0.8)})`)
    ctx.fillStyle = sheen
    ctx.fillRect(CX - RADIUS, CY - RADIUS, RADIUS * 2, RADIUS * 2)
    ctx.restore()

    ctx.beginPath()
    ctx.arc(CX, CY, RADIUS + 1.5, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(186, 220, 255, 0.45)'
    ctx.lineWidth = 1.25
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(CX, CY, RADIUS + 5, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(228, 197, 122, 0.28)'
    ctx.lineWidth = 1
    ctx.stroke()

    this.drawCelebrateRing()
    this.drawBackup()
    this.drawWave()
    this.drawFireworks()
    this.drawArrival()
    this.drawLinks(now)
    this.drawNightBloom()
    this.drawPacket()
    for (const spark of this.sparks) {
      ctx.fillStyle = `rgba(243, 212, 138, ${spark.life})`
      ctx.beginPath()
      ctx.arc(CX + Math.cos(spark.angle) * spark.distance, CY + Math.sin(spark.angle) * spark.distance * 0.42, 2.2, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  private inSky(x: number, y: number): boolean {
    if (x < 6 || x > STAGE_W - 6 || y < 6 || y > STAGE_H - 6) return false
    if (Math.hypot(x - CX, y - CY) < RADIUS + 16) return false
    return true
  }

  private skyPoint(): { x: number; y: number } {
    for (let attempt = 0; attempt < 48; attempt += 1) {
      const x = 8 + Math.random() * (STAGE_W - 16)
      const y = 8 + Math.random() * (STAGE_H - 16)
      if (this.inSky(x, y)) return { x, y }
    }
    return { x: STAGE_W - 40, y: 48 + Math.random() * 120 }
  }

  private makeStar(now: number): SkyStar {
    const spot = this.skyPoint()
    const awayX = spot.x - CX
    const awayY = spot.y - CY
    const len = Math.hypot(awayX, awayY) || 1
    const speed = 0.55 + Math.random() * 1.15
    const turn = Math.random() < 0.5 ? 1 : -1
    const tone = Math.random()
    return {
      x: spot.x,
      y: spot.y,
      vx: ((-awayY / len) * turn + (awayX / len) * 0.22) * speed,
      vy: ((awayX / len) * turn + (awayY / len) * 0.22) * speed,
      size: 0.55 + Math.random() * 0.7,
      born: now,
      life: 16000 + Math.random() * 18000,
      fade: 2200 + Math.random() * 1600,
      twinkle: 0.25 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      color: tone < 0.12 ? '232, 214, 176' : tone < 0.28 ? '198, 216, 242' : '244, 247, 252',
    }
  }

  private drawStars(now: number): void {
    const ctx = this.ctx
    const t = now / 1000
    const dt = this.starClock ? Math.min(0.05, (now - this.starClock) / 1000) : 0.016
    this.starClock = now
    for (const star of this.stars) {
      let age = now - star.born
      if (!this.reduced) {
        star.x += star.vx * dt
        star.y += star.vy * dt
      }
      if (!this.inSky(star.x, star.y) && age < star.life - star.fade) {
        star.born = now - (star.life - star.fade)
        age = star.life - star.fade
      }
      if (age >= star.life) {
        const next = this.makeStar(now)
        star.x = next.x
        star.y = next.y
        star.vx = next.vx
        star.vy = next.vy
        star.size = next.size
        star.born = now
        star.life = next.life
        star.fade = next.fade
        star.twinkle = next.twinkle
        star.phase = next.phase
        star.color = next.color
        age = 0
      }
      if (Math.hypot(star.x - CX, star.y - CY) < RADIUS + 12) continue
      const fade = Math.min(star.fade, star.life * 0.32)
      let env = 1
      if (age < fade) env = age / fade
      else if (age > star.life - fade) env = Math.max(0, (star.life - age) / fade)
      env = env * env * (3 - 2 * env)
      const wave = this.reduced ? 0.7 : Math.max(0, Math.sin(t * star.twinkle + star.phase))
      const alpha = env * wave
      if (alpha < 0.04) continue
      ctx.fillStyle = `rgba(${star.color}, ${alpha})`
      ctx.beginPath()
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2)
      ctx.fill()
    }
    this.drawConstellation(now)
  }

  private pickSign(): number {
    if (SIGNS.length < 2) return 0
    let index = Math.floor(Math.random() * SIGNS.length)
    if (index === this.signLast) index = (index + 1 + Math.floor(Math.random() * (SIGNS.length - 1))) % SIGNS.length
    this.signLast = index
    return index
  }

  private skyBlocked(x: number, y: number): boolean {
    return SKY_BLOCKS.some((block) => x >= block.x && x <= block.x + block.w && y >= block.y && y <= block.y + block.h)
  }

  private placeSign(now: number): SkySign {
    const index = this.pickSign()
    const sign = SIGNS[index]
    const pace = 0.5 + Math.random() * 1.25
    for (let attempt = 0; attempt < 64; attempt += 1) {
      const room = SKY_ROOMS[Math.floor(Math.random() * SKY_ROOMS.length)]
      const scale = room.min + Math.random() * (room.max - room.min)
      const rot = (Math.random() - 0.5) * 0.7
      const spot = {
        x: room.x0 + Math.random() * (room.x1 - room.x0),
        y: room.y0 + Math.random() * (room.y1 - room.y0),
      }
      const cos = Math.cos(rot)
      const sin = Math.sin(rot)
      const clear = sign.stars.every(([px, py]) => {
        const x = spot.x + (px * cos - py * sin) * scale
        const y = spot.y - (px * sin + py * cos) * scale
        return this.inSky(x, y) && !this.skyBlocked(x, y)
      })
      if (clear) return { index, x: spot.x, y: spot.y, scale, rot, born: now, pace }
    }
    return { index, x: 540, y: 1760, scale: 52, rot: 0, born: now, pace }
  }

  private signLife(count: number, pace: number): number {
    return (count * SIGN_STEP + SIGN_STAR + SIGN_HOLD + SIGN_OUT) * pace
  }

  private starGlow(index: number, age: number, pace: number): number {
    const start = index * SIGN_STEP * pace
    if (age < start) return 0
    const t = Math.min(1, (age - start) / (SIGN_STAR * pace))
    return t * t * (3 - 2 * t)
  }

  private drawConstellation(now: number): void {
    if (!this.sign) this.sign = this.placeSign(now)
    let sign = SIGNS[this.sign.index]
    let age = now - this.sign.born
    const pace = this.sign.pace
    if (age >= this.signLife(sign.stars.length, pace)) {
      this.sign = this.placeSign(now)
      sign = SIGNS[this.sign.index]
      age = 0
    }
    const speed = this.sign.pace
    const built = (sign.stars.length * SIGN_STEP + SIGN_STAR) * speed
    let group = 1
    if (age > built + SIGN_HOLD * speed) {
      const t = Math.min(1, (age - built - SIGN_HOLD * speed) / (SIGN_OUT * speed))
      const fade = t * t * (3 - 2 * t)
      group = 1 - fade
    }
    if (group < 0.03) return
    const { x: cx, y: cy, scale, rot } = this.sign
    const cos = Math.cos(rot)
    const sin = Math.sin(rot)
    const points = sign.stars.map(([px, py]) => ({
      x: cx + (px * cos - py * sin) * scale,
      y: cy - (px * sin + py * cos) * scale,
    }))
    const glow = sign.stars.map((_, i) => this.starGlow(i, age, speed) * group)
    const ctx = this.ctx
    ctx.save()
    ctx.lineWidth = 0.75 + scale / 80
    ctx.lineCap = 'round'
    for (const [a, b] of sign.links) {
      const from = points[a]
      const to = points[b]
      const alpha = Math.min(glow[a] ?? 0, glow[b] ?? 0)
      if (!from || !to || alpha < 0.03) continue
      ctx.strokeStyle = `rgba(232, 214, 176, ${alpha * 0.55})`
      ctx.beginPath()
      ctx.moveTo(from.x, from.y)
      ctx.lineTo(to.x, to.y)
      ctx.stroke()
    }
    points.forEach((point, i) => {
      const alpha = glow[i] ?? 0
      if (alpha < 0.03) return
      ctx.fillStyle = `rgba(244, 247, 252, ${alpha * 0.95})`
      ctx.beginPath()
      ctx.arc(point.x, point.y, 1.15 + scale / 70, 0, Math.PI * 2)
      ctx.fill()
    })
    ctx.restore()
  }

  private drawWave(): void {
    if (this.wave < 0 || this.wave > 1) return
    const ctx = this.ctx
    const radius = 120 + this.wave * (RADIUS + 24 - 120)
    ctx.beginPath()
    ctx.arc(CX, CY, radius, 0, Math.PI * 2)
    ctx.strokeStyle = `rgba(186, 230, 255, ${0.9 * (1 - this.wave)})`
    ctx.lineWidth = 5
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(CX, CY, Math.max(8, radius - 16), 0, Math.PI * 2)
    ctx.strokeStyle = `rgba(243, 212, 138, ${0.45 * (1 - this.wave)})`
    ctx.lineWidth = 2
    ctx.stroke()
  }

  private drawArrival(): void {
    const arrival = this.arrival
    if (!arrival) return
    const marker = this.markers.find((item) => item.id === arrival.id)
    if (!marker) return
    const place = countryScreen(marker.lat, marker.lon, this.spin)
    const facing = place.z > 0.12
    const travel = facing ? Math.max(0, Math.min(1, (arrival.t - 0.08) / 0.38)) : Math.min(0.12, arrival.t * 2)
    const fade = arrival.t > 0.92 ? Math.max(0, 1 - (arrival.t - 0.92) / 0.2) : 1
    const sx = CX
    const sy = 392
    const tx = facing ? place.x : CX
    const ty = facing ? place.y : sy + 64
    const bend = (sx + tx) / 2
    const lift = Math.min(sy, ty) - 70
    const ctx = this.ctx
    const steps = 32
    const drawn = Math.max(1, Math.round(travel * steps))
    const pointAt = (u: number) => {
      const a = 1 - u
      return {
        x: a * a * sx + 2 * a * u * bend + u * u * tx,
        y: a * a * sy + 2 * a * u * lift + u * u * ty,
      }
    }
    ctx.save()
    ctx.lineCap = 'round'
    ctx.strokeStyle = `rgba(243, 212, 138, ${0.9 * fade})`
    ctx.lineWidth = 1.35
    ctx.beginPath()
    for (let i = 0; i <= drawn; i += 1) {
      const spot = pointAt(i / steps)
      if (i === 0) ctx.moveTo(spot.x, spot.y)
      else ctx.lineTo(spot.x, spot.y)
    }
    ctx.stroke()
    const head = pointAt(drawn / steps)
    ctx.fillStyle = `rgba(255, 248, 234, ${0.95 * fade})`
    ctx.beginPath()
    ctx.arc(head.x, head.y, 2.2, 0, Math.PI * 2)
    ctx.fill()
    if (facing && travel > 0.9) {
      const bloom = Math.min(1, (arrival.t - 0.42) / 0.34)
      ctx.beginPath()
      ctx.arc(tx, ty, 10 + bloom * 40, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(243, 212, 138, ${Math.max(0, 0.5 * (1 - bloom) * fade)})`
      ctx.lineWidth = 1.5
      ctx.stroke()
    }
    ctx.restore()
  }

  private drawPacket(): void {
    const packet = this.packet
    if (!packet) return
    const marker = this.markers.find((item) => item.id === packet.id)
    if (!marker) return
    const point = project(marker.lat, marker.lon, this.spin)
    const tx = CX + point.x * RADIUS
    const ty = CY - point.y * RADIUS
    const travel = Math.min(1, packet.t)
    const eased = travel * travel * (3 - 2 * travel)
    const sx = STAGE_W - 78
    const sy = 760
    const x = sx + (tx - sx) * eased
    const y = sy + (ty - sy) * eased
    const ctx = this.ctx
    ctx.save()
    ctx.strokeStyle = `rgba(150, 210, 255, ${0.65 * (1 - Math.max(0, packet.t - 1))})`
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(sx, sy)
    ctx.lineTo(x, y)
    ctx.stroke()
    if (packet.t < 1.05) {
      ctx.shadowColor = 'rgba(120, 190, 255, 0.8)'
      ctx.shadowBlur = 16
      ctx.fillStyle = 'rgba(6, 12, 24, 0.88)'
      ctx.strokeStyle = '#f3d48a'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.roundRect(x - 40, y - 15, 80, 30, 8)
      ctx.fill()
      ctx.stroke()
      ctx.shadowBlur = 0
      ctx.font = '400 13px Segoe UI, Arial, sans-serif'
      ctx.fillStyle = '#fff8ea'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(packet.label.toUpperCase(), x, y)
    }
    if (packet.t > 0.84) {
      ctx.font = '400 22px Segoe UI, Arial, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'bottom'
      ctx.lineWidth = 5
      ctx.strokeStyle = 'rgba(5, 8, 18, 0.9)'
      ctx.strokeText(packet.name, tx, ty - 22)
      ctx.fillStyle = '#fff8ea'
      ctx.fillText(packet.name, tx, ty - 22)
    }
    ctx.restore()
  }

  private drawLinks(now: number): void {
    const ctx = this.ctx
    const visible = this.markers.flatMap((marker) => {
      const place = countryScreen(marker.lat, marker.lon, this.spin)
      if (place.z <= 0.08) return []
      return [{ marker, place }]
    })
    const freshId = this.markers[0]?.id
    const waveRadius = this.wave >= 0 ? 120 + this.wave * (RADIUS + 24 - 120) : -1
    const hot = now < this.hotUntil
    const drafted = [...visible]
      .sort((a, b) => b.place.z - a.place.z)
      .map((item) => {
        const scale = 0.84 + item.place.z * 0.16
        return { item, x: item.place.x, y: item.place.y, scale, w: 48 * scale, h: 32 * scale }
      })
    const laid = layoutFlags(drafted)
    const pins = drafted.map((pin, index) => ({ ...pin, flag: laid[index] ?? null }))
    for (const pin of pins) {
      const active = hot && pin.item.marker.id === this.hotId
      if (active && this.effectsOn) {
        const pulse = 10 + ((now / 160) % 10)
        ctx.beginPath()
        ctx.arc(pin.x, pin.y, pulse * pin.scale, 0, Math.PI * 2)
        ctx.strokeStyle = 'rgba(243, 212, 138, 0.85)'
        ctx.lineWidth = 2
        ctx.stroke()
      }
      const fromCore = Math.hypot(pin.x - CX, pin.y - CY)
      const struck = waveRadius > 0 && Math.abs(fromCore - waveRadius) < 42
      const bright = pin.item.marker.id === freshId || struck || this.party > 0.2
      ctx.beginPath()
      ctx.arc(pin.x, pin.y, (bright ? 4.3 : 3.2) * pin.scale, 0, Math.PI * 2)
      ctx.fillStyle = '#fff8ea'
      ctx.fill()
      ctx.lineWidth = 1.5
      ctx.strokeStyle = '#c8963e'
      ctx.stroke()
    }
    for (const pin of pins) {
      if (!pin.flag) continue
      const { x: fx, y: fy, w, h } = pin.flag
      const flag = this.flagFor(pin.item.marker.id)
      let lift = 0
      if (this.sceneKind === 'celebrate') {
        const age = this.sceneAge
        if (age < 0.4) lift = age / 0.4
        else if (this.lapEndAge < 0) lift = 1
        else lift = Math.max(0, 1 - (age - this.lapEndAge) / 0.75)
      }
      const answer = lift > 0 ? 0 : this.backupNear(pin.x, pin.y)
      const grow = 1 + lift * 1.8 + answer * 0.45
      const dw = w * grow
      const dh = h * grow
      const awayX = pin.x - CX
      const awayY = pin.y - CY
      const away = Math.hypot(awayX, awayY) || 1
      const dx = fx - (dw - w) / 2 + (awayX / away) * lift * 16
      const dy = fy - (dh - h) / 2 + (awayY / away) * lift * 16
      ctx.save()
      ctx.shadowColor = 'rgba(0, 0, 0, 0.55)'
      ctx.shadowBlur = 8
      if (!flag) {
        ctx.restore()
        continue
      }
      ctx.drawImage(flag, dx, dy, dw, dh)
      ctx.restore()
      ctx.strokeStyle = 'rgba(255, 248, 234, 0.9)'
      ctx.lineWidth = 1.5
      ctx.strokeRect(dx, dy, dw, dh)
      const greeting = this.arrival && pin.item.marker.id === this.arrival.id
      if (!greeting && hot && pin.item.marker.id === this.hotId) {
        const label = pin.item.marker.name ?? pin.item.marker.id.toUpperCase()
        ctx.font = '400 22px Segoe UI, Arial, sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'bottom'
        ctx.lineWidth = 5
        ctx.strokeStyle = 'rgba(5, 8, 18, 0.9)'
        ctx.strokeText(label, fx + w / 2, fy - 4)
        ctx.fillStyle = '#fff8ea'
        ctx.fillText(label, fx + w / 2, fy - 4)
      }
    }
  }

  private flagFor(id: string): HTMLImageElement | null {
    let image = this.flags.get(id)
    if (!image) {
      image = new Image()
      image.src = `/node_modules/flag-icons/flags/4x3/${id}.svg`
      this.flags.set(id, image)
    }
    return image.complete && image.naturalWidth > 0 ? image : null
  }

  private shadeSphere(): void {
    const day = this.day
    if (!day) return
    const night = this.night
    const out = this.pixels.data
    const locked = this.citiesHold > 0.5
    for (let i = 0; i < this.samples.length; i += 1) {
      const sample = this.samples[i]
      const ny = Math.sin(sample.lat)
      const nx = Math.cos(sample.lat) * Math.sin(sample.lon0)
      const dist = RADIUS * Math.hypot(nx, ny)
      const mix = locked ? 1 : Math.max(0, Math.min(1, (this.blastRadius - dist) / 42))
      const lon = sample.lon0 + this.spin
      const color = texel(day, lon, sample)
      let r = color[0] * sample.light * 0.62
      let g = color[1] * sample.light * 0.68
      let b = color[2] * sample.light * 0.86
      if (night && mix < 0.04) {
        const glow = texel(night, lon, sample)
        const city = glow[0] / 255
        if (sample.shade > 0) {
          const k = sample.shade * city * 1.7
          r += k * 255
          g += k * 200
          b += k * 90
        }
        if (city > 0.28) {
          const spark = (city - 0.28) * 0.9
          r += spark * 255
          g += spark * 176
          b += spark * 70
        }
      }
      if (night && mix >= 0.04) {
        const lit = texel(night, lon, sample)
        const warmth = Math.max(0, lit[0] - lit[2])
        const lift = 0.92 + Math.min(0.28, sample.light * 0.2)
        const nr = Math.min(255, lit[0] + warmth * 1.25) * lift
        const ng = Math.min(255, lit[1] + warmth * 0.4) * lift
        const nb = lit[2] * lift
        r = r * (1 - mix) + nr * mix
        g = g * (1 - mix) + ng * mix
        b = b * (1 - mix) + nb * mix
      }
      r += sample.edge * 28 * (1 - mix * 0.45)
      g += sample.edge * 78 * (1 - mix * 0.45)
      b += sample.edge * 150 * (1 - mix * 0.25)
      const o = sample.offset
      out[o] = clamp(r)
      out[o + 1] = clamp(g)
      out[o + 2] = clamp(b)
      out[o + 3] = 255
    }
    this.bctx.putImageData(this.pixels, 0, 0)
  }

  private nightLevel(): number {
    if (this.citiesHold > 0.5) return 1
    return Math.max(0, Math.min(1, (this.blastRadius - 150) / RADIUS))
  }

  private drawBackup(): void {
    if (this.sceneKind !== 'backup' || this.backupAngle < 0) return
    const ctx = this.ctx
    const angle = this.backupAngle
    ctx.save()
    ctx.strokeStyle = 'rgba(243, 212, 138, 0.9)'
    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.arc(CX, CY, RADIUS + 28, angle - 0.42, angle)
    ctx.stroke()
    const x = CX + Math.cos(angle) * (RADIUS + 28)
    const y = CY + Math.sin(angle) * (RADIUS + 28)
    ctx.fillStyle = 'rgba(255, 248, 234, 0.95)'
    ctx.beginPath()
    ctx.arc(x, y, 3, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  private backupNear(x: number, y: number): number {
    if (this.sceneKind !== 'backup' || this.backupAngle < 0) return 0
    let delta = Math.atan2(y - CY, x - CX) - this.backupAngle
    while (delta > Math.PI) delta -= Math.PI * 2
    while (delta < -Math.PI) delta += Math.PI * 2
    const distance = Math.abs(delta)
    if (distance > 0.5) return 0
    return 1 - distance / 0.5
  }

  private drawCelebrateRing(): void {
    if (this.sceneKind !== 'celebrate') return
    const age = this.sceneAge
    let alpha = 0
    if (age < 0.4) alpha = age / 0.4
    else if (this.lapEndAge < 0) alpha = 1
    else alpha = Math.max(0, 1 - (age - this.lapEndAge) / 0.75)
    if (alpha <= 0) return
    const ctx = this.ctx
    ctx.save()
    ctx.lineCap = 'round'
    ctx.strokeStyle = `rgba(243, 212, 138, ${0.28 * alpha})`
    ctx.lineWidth = 1.25
    ctx.beginPath()
    ctx.arc(CX, CY, RADIUS + 22, 0, Math.PI * 2)
    ctx.stroke()
    const lead = -this.spin
    ctx.strokeStyle = `rgba(255, 248, 234, ${0.92 * alpha})`
    ctx.lineWidth = 2.25
    ctx.beginPath()
    ctx.arc(CX, CY, RADIUS + 22, lead - 0.55, lead)
    ctx.stroke()
    ctx.restore()
  }

  private stepFireworks(dt: number, now: number): void {
    const celebrating = this.sceneKind === 'celebrate' && !this.reduced && this.lapLeft > 0
    if (celebrating && now >= this.nextShell && this.shells.length < 3) {
      this.launchShell()
      this.nextShell = now + 900
    }
    for (const shell of this.shells) {
      shell.life -= dt
      shell.x += shell.vx * dt
      shell.y += shell.vy * dt
      shell.vy += 22 * dt
      if (shell.life <= 0) this.burstShell(shell)
    }
    this.shells = this.shells.filter((shell) => shell.life > 0)
    for (const ember of this.embers) {
      ember.life -= dt
      ember.x += ember.vx * dt
      ember.y += ember.vy * dt
      ember.vy += ember.pull * dt
    }
    this.embers = this.embers.filter((ember) => ember.life > 0).slice(-480)
  }

  private launchShell(): void {
    const spot = this.shellPoint()
    if (!spot) return
    const rise = 0.36 + Math.random() * 0.18
    const dx = spot.x - CX
    const dy = spot.y - CY
    const len = Math.hypot(dx, dy) || 1
    const travel = 42
    this.shells.push({
      x: spot.x - (dx / len) * travel,
      y: spot.y - (dy / len) * travel,
      vx: (dx / len) * (travel / rise),
      vy: (dy / len) * (travel / rise),
      life: rise,
      color: SHELL_COLORS[this.shellSlot % SHELL_COLORS.length],
      shape: SHELL_SHAPES[this.shellSlot % SHELL_SHAPES.length],
    })
    this.shellSlot += 1
  }

  private shellPoint(): { x: number; y: number } | null {
    for (let attempt = 0; attempt < SKY_POCKETS.length; attempt += 1) {
      const pocket = SKY_POCKETS[(this.shellSlot + attempt) % SKY_POCKETS.length]
      const x = pocket.x0 + Math.random() * (pocket.x1 - pocket.x0)
      const y = pocket.y0 + Math.random() * (pocket.y1 - pocket.y0)
      if (Math.hypot(x - CX, y - CY) < RADIUS + 36) continue
      return { x, y }
    }
    return null
  }

  private burstShell(shell: Shell): void {
    const push = (angle: number, speed: number, life: number, pull: number) => {
      this.embers.push({
        x: shell.x,
        y: shell.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life,
        span: life,
        pull,
        color: shell.color,
      })
    }
    if (shell.shape === 'ring') {
      const count = 24
      for (let i = 0; i < count; i += 1) push((i / count) * Math.PI * 2, 78, 0.85, 6)
      return
    }
    if (shell.shape === 'willow') {
      const count = 16
      for (let i = 0; i < count; i += 1) push(Math.random() * Math.PI * 2, 48 + Math.random() * 56, 1.45, 110)
      return
    }
    if (shell.shape === 'palm') {
      const arms = 7
      for (let arm = 0; arm < arms; arm += 1) {
        const angle = (arm / arms) * Math.PI * 2 + 0.2
        for (let step = 1; step <= 5; step += 1) push(angle, 24 * step, 1.15, 36)
      }
      return
    }
    const count = 28
    for (let i = 0; i < count; i += 1) push((i / count) * Math.PI * 2, 34 + Math.random() * 52, 0.95, 18)
  }

  private drawFireworks(): void {
    if (this.shells.length === 0 && this.embers.length === 0) return
    const ctx = this.ctx
    ctx.save()
    ctx.lineCap = 'round'
    for (const shell of this.shells) {
      ctx.strokeStyle = `rgba(${shell.color}, 0.7)`
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(shell.x, shell.y)
      ctx.lineTo(shell.x - shell.vx * 0.05, shell.y - shell.vy * 0.05)
      ctx.stroke()
    }
    for (const ember of this.embers) {
      if (Math.hypot(ember.x - CX, ember.y - CY) < RADIUS + 4) continue
      const alpha = Math.max(0, Math.min(1, ember.life / ember.span))
      ctx.strokeStyle = `rgba(${ember.color}, ${alpha * 0.55})`
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.moveTo(ember.x, ember.y)
      ctx.lineTo(ember.x - ember.vx * 0.08, ember.y - ember.vy * 0.08)
      ctx.stroke()
      ctx.fillStyle = `rgba(${ember.color}, ${alpha})`
      ctx.beginPath()
      ctx.arc(ember.x, ember.y, 2.1, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  private drawNightBloom(): void {
    if (this.nightLevel() < 0.72) return
    const ctx = this.ctx
    const bloom = ctx.createRadialGradient(CX, CY, RADIUS * 0.9, CX, CY, RADIUS * 1.22)
    bloom.addColorStop(0, 'rgba(150, 190, 255, 0)')
    bloom.addColorStop(0.62, 'rgba(190, 214, 255, 0.28)')
    bloom.addColorStop(1, 'rgba(190, 214, 255, 0)')
    ctx.fillStyle = bloom
    ctx.beginPath()
    ctx.arc(CX, CY, RADIUS * 1.22, 0, Math.PI * 2)
    ctx.fill()
  }

  private buildSamples(): void {
    const map = this.mapSize
    const radius = map / 2 - 1
    for (let y = 0; y < map; y += 1) {
      for (let x = 0; x < map; x += 1) {
        const nx = (x + 0.5 - map / 2) / radius
        const ny = (map / 2 - (y + 0.5)) / radius
        const dist = nx * nx + ny * ny
        if (dist > 1) continue
        const nz = Math.sqrt(1 - dist)
        const lat = Math.asin(ny)
        const lon0 = Math.atan2(nx, nz)
        const diffuse = Math.max(0, nx * 0.25 + ny * 0.42 + nz * 0.86)
        const rim = (1 - nz) ** 2
        const light = 0.1 + diffuse * 1.05 + rim * 0.08
        const shade = diffuse < 0.55 ? (0.55 - diffuse) * 1.65 : 0
        const edge = (1 - nz) ** 1.7
        this.samples.push({ offset: (y * map + x) * 4, lon0, lat, light, shade, edge })
      }
    }
  }

  private paintFallback(): void {
    const canvas = document.createElement('canvas')
    canvas.width = TEX_W
    canvas.height = TEX_H
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const ocean = ctx.createLinearGradient(0, 0, 0, TEX_H)
    ocean.addColorStop(0, '#e7eef4')
    ocean.addColorStop(0.12, '#1c4f8a')
    ocean.addColorStop(0.5, '#0d3c78')
    ocean.addColorStop(0.88, '#1c4f8a')
    ocean.addColorStop(1, '#e7eef4')
    ctx.fillStyle = ocean
    ctx.fillRect(0, 0, TEX_W, TEX_H)
    ctx.fillStyle = '#1f8a78'
    for (const land of LAND) fillLand(ctx, land)
    ctx.strokeStyle = 'rgba(243, 212, 138, 0.18)'
    ctx.lineWidth = 1
    for (let lon = -180; lon <= 180; lon += 30) {
      const x = ((lon + 180) / 360) * TEX_W
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, TEX_H)
      ctx.stroke()
    }
    for (let lat = -60; lat <= 60; lat += 30) {
      const y = ((90 - lat) / 180) * TEX_H
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(TEX_W, y)
      ctx.stroke()
    }
    this.day = ctx.getImageData(0, 0, TEX_W, TEX_H)
    this.grade(this.day)
  }

  private async loadPhotos(): Promise<void> {
    const day = await loadImage('/atlas/earth-day.jpg')
    if (!day || !this.alive) return
    const canvas = document.createElement('canvas')
    canvas.width = TEX_W
    canvas.height = TEX_H
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(day, 0, 0, TEX_W, TEX_H)
    this.day = ctx.getImageData(0, 0, TEX_W, TEX_H)
    this.grade(this.day)
    const night = await loadImage('/atlas/earth-night.jpg')
    if (!night || !this.alive) return
    ctx.clearRect(0, 0, TEX_W, TEX_H)
    ctx.drawImage(night, 0, 0, TEX_W, TEX_H)
    this.night = ctx.getImageData(0, 0, TEX_W, TEX_H)
  }

  private grade(image: ImageData): void {
    const data = image.data
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      data[i] = clamp((r - 128) * 1.18 + 112)
      data[i + 1] = clamp((g - 128) * 1.14 + 128)
      data[i + 2] = clamp((b - 128) * 1.08 + 148)
    }
  }
}

interface FlagBox {
  x: number
  y: number
  w: number
  h: number
}

/** The flag is centered on the country, so it travels with that point as the Earth turns. */
export function layoutFlags(pins: { x: number; y: number; w: number; h: number }[]): FlagBox[] {
  return pins.map((pin) => ({
    x: pin.x - pin.w / 2,
    y: pin.y - pin.h / 2,
    w: pin.w,
    h: pin.h,
  }))
}

export function countryScreen(lat: number, lon: number, spin: number): { x: number; y: number; z: number } {
  const point = project(lat, lon, spin)
  return { x: CX + point.x * RADIUS, y: CY - point.y * RADIUS, z: point.z }
}

function project(lat: number, lon: number, spin: number): { x: number; y: number; z: number } {
  const phi = (lat * Math.PI) / 180
  const lambda = (lon * Math.PI) / 180 - spin
  const x = Math.cos(phi) * Math.sin(lambda)
  const y = Math.sin(phi)
  const z = Math.cos(phi) * Math.cos(lambda)
  return { x, y, z }
}

function texel(image: ImageData, lon: number, sample: Sample): [number, number, number] {
  let u = (lon + Math.PI) / (Math.PI * 2)
  u -= Math.floor(u)
  const v = (Math.PI / 2 - sample.lat) / Math.PI
  const x = Math.min(TEX_W - 1, Math.max(0, Math.floor(u * TEX_W)))
  const y = Math.min(TEX_H - 1, Math.max(0, Math.floor(v * TEX_H)))
  const o = (y * TEX_W + x) * 4
  return [image.data[o], image.data[o + 1], image.data[o + 2]]
}

function fillLand(ctx: CanvasRenderingContext2D, points: number[][]): void {
  ctx.beginPath()
  points.forEach(([lat, lon], index) => {
    const x = ((lon + 180) / 360) * TEX_W
    const y = ((90 - lat) / 180) * TEX_H
    if (index === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  })
  ctx.closePath()
  ctx.fill()
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = src
  })
}

function clamp(value: number): number {
  return value < 0 ? 0 : value > 255 ? 255 : value
}

function wrap(delta: number): number {
  let next = delta % (Math.PI * 2)
  if (next > Math.PI) next -= Math.PI * 2
  if (next < -Math.PI) next += Math.PI * 2
  return next
}

const LAND: number[][][] = [
  [[72, -165], [70, -140], [74, -95], [70, -70], [62, -64], [52, -56], [47, -53], [44, -66], [31, -81], [25, -80], [18, -88], [15, -92], [21, -105], [32, -117], [48, -125], [60, -140], [66, -168]],
  [[12, -72], [8, -60], [5, -51], [-8, -35], [-23, -43], [-35, -58], [-55, -68], [-52, -70], [-18, -70], [-2, -80], [10, -76]],
  [[71, 28], [70, 20], [64, 12], [58, 6], [52, -5], [48, -4], [43, -8], [36, -5], [36, 0], [41, 12], [46, 15], [54, 10], [60, 5], [68, 18]],
  [[32, -10], [31, 10], [30, 32], [12, 43], [-2, 42], [-25, 35], [-34, 26], [-34, 18], [-15, 12], [5, 2], [15, -17], [28, -13]],
  [[66, 40], [70, 80], [76, 100], [72, 140], [66, 170], [60, 160], [52, 140], [38, 128], [30, 122], [22, 114], [8, 98], [20, 90], [25, 68], [28, 48], [40, 50], [55, 60]],
  [[-14, 130], [-18, 146], [-28, 153], [-38, 147], [-35, 136], [-31, 115], [-20, 114]],
  [[78, -68], [82, -40], [76, -18], [70, -22], [68, -50], [72, -70]],
]
