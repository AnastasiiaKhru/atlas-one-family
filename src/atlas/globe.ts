const STAGE_W = 1080
const STAGE_H = 1920
const CX = 540
const CY = 1040
const RADIUS = 450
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

export class EarthView {
  private readonly ctx: CanvasRenderingContext2D
  private readonly samples: Sample[] = []
  private readonly buffer: HTMLCanvasElement
  private readonly bctx: CanvasRenderingContext2D
  private readonly pixels: ImageData
  private readonly stars: { x: number; y: number; r: number; a: number }[]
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
  private backup = 0
  private sparks: Spark[] = []
  private effectsOn = true
  private reduced = false
  private running = false
  private alive = true

  constructor(canvas: HTMLCanvasElement) {
    canvas.width = STAGE_W
    canvas.height = STAGE_H
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) throw new Error('Canvas is unavailable')
    this.ctx = ctx
    this.buffer = document.createElement('canvas')
    this.buffer.width = MAP
    this.buffer.height = MAP
    const bctx = this.buffer.getContext('2d', { willReadFrequently: true })
    if (!bctx) throw new Error('Canvas is unavailable')
    this.bctx = bctx
    this.pixels = bctx.createImageData(MAP, MAP)
    this.stars = Array.from({ length: 80 }, () => ({
      x: Math.random() * STAGE_W,
      y: Math.random() * STAGE_H,
      r: Math.random() * 1.2 + 0.3,
      a: Math.random() * 0.45 + 0.12,
    }))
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
      this.backup = 0
      this.sparks = []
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

  pulseBackup(): void {
    if (!this.effectsOn) return
    this.backup = 1
  }

  celebrate(): void {
    if (!this.effectsOn || this.reduced) return
    this.sparks = Array.from({ length: 16 }, (_, index) => ({
      angle: (index / 16) * Math.PI * 2,
      distance: RADIUS + 6,
      life: 1,
    }))
  }

  private frame = (now: number): void => {
    if (!this.running) return
    const dt = Math.min(0.05, (now - this.last) / 1000)
    this.last = now
    if (this.target != null) {
      const delta = wrap(this.target - this.spin)
      this.spin += delta * Math.min(1, dt * 2.4)
      if (Math.abs(delta) < 0.012) {
        this.spin = this.target
        this.target = null
        this.holdUntil = now + 8000
      }
    } else if (now > this.holdUntil && !this.reduced) {
      this.spin -= dt * 0.045
    }
    this.backup = Math.max(0, this.backup - dt / 6.2)
    for (const spark of this.sparks) {
      spark.life -= dt * 0.34
      spark.distance += dt * 28
    }
    this.sparks = this.sparks.filter((spark) => spark.life > 0)
    this.draw(now)
    this.raf = requestAnimationFrame(this.frame)
  }

  private draw(now: number): void {
    const ctx = this.ctx
    ctx.clearRect(0, 0, STAGE_W, STAGE_H)
    for (const star of this.stars) {
      ctx.fillStyle = `rgba(244, 236, 214, ${star.a})`
      ctx.beginPath()
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2)
      ctx.fill()
    }

    const floor = ctx.createRadialGradient(CX, CY + RADIUS * 0.2, 20, CX, CY + 40, RADIUS)
    floor.addColorStop(0, `rgba(228, 197, 122, ${0.14 + this.backup * 0.2})`)
    floor.addColorStop(1, 'rgba(228, 197, 122, 0)')
    ctx.fillStyle = floor
    ctx.beginPath()
    ctx.ellipse(CX, CY + RADIUS * 0.72, RADIUS * 0.78, 46, 0, 0, Math.PI * 2)
    ctx.fill()

    const air = ctx.createRadialGradient(CX, CY, RADIUS * 0.86, CX, CY, RADIUS * 1.08)
    air.addColorStop(0, 'rgba(80, 170, 255, 0)')
    air.addColorStop(0.55, `rgba(90, 170, 255, ${0.12 + this.backup * 0.22})`)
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
    const sheen = ctx.createRadialGradient(CX - RADIUS * 0.3, CY - RADIUS * 0.36, 6, CX - RADIUS * 0.05, CY - RADIUS * 0.08, RADIUS * 0.62)
    sheen.addColorStop(0, 'rgba(255,255,255,0.5)')
    sheen.addColorStop(0.14, 'rgba(186, 220, 255, 0.16)')
    sheen.addColorStop(0.42, 'rgba(0,0,0,0)')
    sheen.addColorStop(1, 'rgba(0, 8, 24, 0.42)')
    ctx.fillStyle = sheen
    ctx.fillRect(CX - RADIUS, CY - RADIUS, RADIUS * 2, RADIUS * 2)
    ctx.restore()

    this.drawOrbit()
    ctx.beginPath()
    ctx.arc(CX, CY, RADIUS + 1.5, 0, Math.PI * 2)
    ctx.strokeStyle = `rgba(186, 220, 255, ${0.45 + this.backup * 0.35})`
    ctx.lineWidth = 1.25
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(CX, CY, RADIUS + 5, 0, Math.PI * 2)
    ctx.strokeStyle = `rgba(228, 197, 122, ${0.28 + this.backup * 0.4})`
    ctx.lineWidth = 1 + this.backup * 5
    ctx.stroke()
    if (this.backup > 0.05) {
      ctx.beginPath()
      ctx.arc(CX, CY, RADIUS + 10 + this.backup * 16, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(90, 180, 255, ${this.backup * 0.45})`
      ctx.lineWidth = 2
      ctx.stroke()
    }

    this.drawLinks(now)
    for (const spark of this.sparks) {
      ctx.fillStyle = `rgba(243, 212, 138, ${spark.life})`
      ctx.beginPath()
      ctx.arc(CX + Math.cos(spark.angle) * spark.distance, CY + Math.sin(spark.angle) * spark.distance * 0.42, 2.2, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  private drawLinks(now: number): void {
    const ctx = this.ctx
    const visible = this.markers
      .map((marker) => ({ marker, point: project(marker.lat, marker.lon, this.spin) }))
      .filter((item) => item.point.z > 0.08)
    ctx.lineWidth = 1.25
    ctx.strokeStyle = `rgba(228, 197, 122, ${0.45 + this.backup * 0.4})`
    for (let i = 0; i < visible.length - 1 && i < 7; i += 1) {
      const a = visible[i].point
      const b = visible[i + 1].point
      const mx = (a.x + b.x) / 2
      const my = (a.y + b.y) / 2
      const lift = 1 - Math.min(a.z, b.z)
      ctx.beginPath()
      ctx.moveTo(CX + a.x * RADIUS, CY - a.y * RADIUS)
      ctx.quadraticCurveTo(CX + mx * RADIUS * (1 - lift * 0.35), CY - my * RADIUS * (1 - lift * 0.35) - 18, CX + b.x * RADIUS, CY - b.y * RADIUS)
      ctx.stroke()
    }
    const hot = now < this.hotUntil
    for (const item of visible) {
      const x = CX + item.point.x * RADIUS
      const y = CY - item.point.y * RADIUS
      const active = hot && item.marker.id === this.hotId
      const scale = 0.7 + item.point.z * 0.4
      if (active && this.effectsOn) {
        const pulse = 14 + ((now / 160) % 18)
        ctx.beginPath()
        ctx.arc(x, y, pulse * scale, 0, Math.PI * 2)
        ctx.strokeStyle = 'rgba(243, 212, 138, 0.85)'
        ctx.lineWidth = 2
        ctx.stroke()
      }
      ctx.beginPath()
      ctx.arc(x, y, 6 * scale, 0, Math.PI * 2)
      ctx.fillStyle = '#fff8ea'
      ctx.fill()
      ctx.lineWidth = 2
      ctx.strokeStyle = '#c8963e'
      ctx.stroke()
      const w = 36 * scale
      const h = 26 * scale
      const fx = x - w / 2
      const fy = y - h - 12 * scale
      const flag = this.flagFor(item.marker.id)
      ctx.save()
      ctx.shadowColor = 'rgba(0, 0, 0, 0.55)'
      ctx.shadowBlur = 8
      if (flag) {
        ctx.drawImage(flag, fx, fy, w, h)
      } else {
        ctx.fillStyle = '#f3d48a'
        ctx.fillRect(fx, fy, w, h)
      }
      ctx.restore()
      ctx.strokeStyle = 'rgba(255, 248, 234, 0.9)'
      ctx.lineWidth = 1.5
      ctx.strokeRect(fx, fy, w, h)
      ctx.beginPath()
      ctx.moveTo(x, y - 6 * scale)
      ctx.lineTo(x, fy + h)
      ctx.strokeStyle = '#f3d48a'
      ctx.lineWidth = 1.5
      ctx.stroke()
      if (active) {
        const label = item.marker.name ?? item.marker.id.toUpperCase()
        ctx.font = '600 22px Outfit, sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'bottom'
        ctx.lineWidth = 5
        ctx.strokeStyle = 'rgba(5, 8, 18, 0.9)'
        ctx.strokeText(label, x, fy - 4)
        ctx.fillStyle = '#fff8ea'
        ctx.fillText(label, x, fy - 4)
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
    const boost = 1 + this.backup * 0.45
    for (let i = 0; i < this.samples.length; i += 1) {
      const sample = this.samples[i]
      const lon = sample.lon0 + this.spin
      const color = texel(day, lon, sample)
      let r = color[0] * sample.light
      let g = color[1] * sample.light
      let b = color[2] * sample.light
      if (night && sample.shade > 0) {
        const glow = texel(night, lon, sample)
        const k = sample.shade * (glow[0] / 255) * 1.25
        r += k * 255
        g += k * 214
        b += k * 130
      }
      r += sample.edge * 28
      g += sample.edge * 78
      b += sample.edge * 150
      const o = sample.offset
      out[o] = clamp(r * boost)
      out[o + 1] = clamp(g * boost)
      out[o + 2] = clamp(b * (1 + this.backup * 0.2))
      out[o + 3] = 255
    }
    this.bctx.putImageData(this.pixels, 0, 0)
  }

  private buildSamples(): void {
    const radius = MAP / 2 - 1
    for (let y = 0; y < MAP; y += 1) {
      for (let x = 0; x < MAP; x += 1) {
        const nx = (x + 0.5 - MAP / 2) / radius
        const ny = (MAP / 2 - (y + 0.5)) / radius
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
        this.samples.push({ offset: (y * MAP + x) * 4, lon0, lat, light, shade, edge })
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

  private drawOrbit(): void {
    const ctx = this.ctx
    ctx.beginPath()
    ctx.ellipse(CX, CY + 8, RADIUS * 1.16, RADIUS * 0.34, -0.42, 0, Math.PI * 2)
    ctx.strokeStyle = `rgba(120, 196, 255, ${0.34 + this.backup * 0.3})`
    ctx.lineWidth = 1.4
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(CX, CY + 8, RADIUS * 1.24, RADIUS * 0.38, -0.42, Math.PI * 0.85, Math.PI * 1.72)
    ctx.strokeStyle = 'rgba(243, 212, 138, 0.7)'
    ctx.lineWidth = 1.6
    ctx.stroke()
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
