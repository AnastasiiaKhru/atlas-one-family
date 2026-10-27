import { claimStream, clearProducer, createAudioGraph, noteProducer, releaseStream, type AudioGraph, type AudioRoute } from '../audio/AudioManager.ts'
import type { AtlasEffect } from './logic.ts'

export class AtlasAudio {
  private readonly route: AudioRoute
  private graph: AudioGraph | null = null
  private cueBus: GainNode | null = null
  private ambient: OscillatorNode[] = []
  private removeUnlock: (() => void) | null = null
  private timer = 0
  private owned = false
  private muted = false

  constructor(route: AudioRoute) {
    this.route = route
  }

  setHeard(muted: boolean): void {
    this.muted = muted
    this.syncAmbient()
  }

  attach(): void {
    const unlock = () => {
      const graph = this.ensure()
      if (!graph) return
      void graph.context.resume()
      this.heartbeat()
    }
    window.addEventListener('pointerdown', unlock, true)
    this.timer = window.setInterval(() => this.heartbeat(), 700)
    this.heartbeat()
    this.removeUnlock = () => window.removeEventListener('pointerdown', unlock, true)
  }

  detach(): void {
    this.removeUnlock?.()
    window.clearInterval(this.timer)
    this.stopAmbient()
    releaseStream()
    clearProducer()
    this.graph?.context.suspend().catch(() => undefined)
  }

  play(effects: AtlasEffect[], muted: boolean, enabled: boolean): void {
    if (muted || !enabled || !this.owned) return
    const graph = this.ensure()
    if (!graph || !this.cueBus) return
    void graph.context.resume()
    const kind = dominant(effects)
    if (!kind) return
    const now = graph.context.currentTime
    if (kind === 'backup') {
      this.tone(78, now, 1.15, 0.09, 'triangle')
      this.tone(156, now + 0.04, 0.8, 0.04, 'sine')
      return
    }
    if (kind === 'celebrate') {
      ;[523, 659, 784, 1046].forEach((freq, index) => this.tone(freq, now + index * 0.14, 0.55, 0.045))
      return
    }
    if (kind === 'welcome') {
      this.tone(660, now, 0.45, 0.05)
      this.tone(880, now + 0.12, 0.5, 0.04)
      return
    }
    if (kind === 'gift') {
      this.tone(988, now, 0.22, 0.035)
      this.tone(1318, now + 0.08, 0.28, 0.03)
      return
    }
    this.tone(520, now, 0.28, 0.035)
  }

  private heartbeat(): void {
    this.owned = claimStream(this.route)
    noteProducer(this.route)
    this.syncAmbient()
  }

  private syncAmbient(): void {
    if (!this.owned || this.muted) {
      this.stopAmbient()
      return
    }
    const graph = this.ensure()
    if (!graph || this.ambient.length > 0) return
    void graph.context.resume()
    const filter = graph.context.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 420
    const gain = graph.context.createGain()
    gain.gain.value = 0.015
    filter.connect(gain)
    gain.connect(graph.effects)
    for (const freq of [98, 146.8]) {
      const osc = graph.context.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = freq
      osc.connect(filter)
      osc.start()
      this.ambient.push(osc)
    }
  }

  private ensure(): AudioGraph | null {
    if (this.graph) return this.graph
    const Ctx = window.AudioContext
    const graph = createAudioGraph(new Ctx())
    const cueBus = graph.context.createGain()
    cueBus.gain.value = 0.8
    cueBus.connect(graph.effects)
    this.graph = graph
    this.cueBus = cueBus
    return graph
  }

  private tone(freq: number, at: number, dur: number, level: number, type: OscillatorType = 'sine'): void {
    if (!this.graph || !this.cueBus) return
    const osc = this.graph.context.createOscillator()
    const amp = this.graph.context.createGain()
    osc.type = type
    osc.frequency.value = freq
    amp.gain.setValueAtTime(0.0001, at)
    amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, level), at + 0.03)
    amp.gain.exponentialRampToValueAtTime(0.0001, at + dur)
    osc.connect(amp)
    amp.connect(this.cueBus)
    osc.start(at)
    osc.stop(at + dur + 0.05)
  }

  private stopAmbient(): void {
    for (const osc of this.ambient) {
      try {
        osc.stop()
      } catch {
        // Already stopped.
      }
    }
    this.ambient = []
  }
}

function dominant(effects: AtlasEffect[]): AtlasEffect['kind'] | null {
  const order: AtlasEffect['kind'][] = ['backup', 'celebrate', 'welcome', 'gift', 'checkin']
  for (const kind of order) {
    if (effects.some((effect) => effect.kind === kind)) return kind
  }
  return null
}
