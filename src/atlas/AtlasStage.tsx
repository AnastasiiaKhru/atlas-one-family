import { useEffect, useRef, useState } from 'react'
import type { AudioRoute } from '../audio/AudioManager.ts'
import { useAnimatedNumber } from '../components/useAnimatedNumber.ts'
import 'flag-icons/css/flag-icons.css'
import { COUNTRY_BY_ID, countryName } from './countries.ts'
import { Flag } from './flags.tsx'
import { EarthView } from './globe.ts'
import { mapLine, rankedSupporters, timeAgo } from './logic.ts'
import type { AtlasModel } from './useAtlas.ts'
import { AtlasAudio } from './sound.ts'
import { WORLD_FLAGS } from './worldFlags.ts'

export function AtlasStage({ model, soundRoute, showSafeZones }: { model: AtlasModel; soundRoute: AudioRoute; showSafeZones: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const earthRef = useRef<EarthView | null>(null)
  const audioRef = useRef<AtlasAudio | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const [showFx, setShowFx] = useState(false)
  const count = useAnimatedNumber(model.state.countries.length)
  const supporters = rankedSupporters(model.state.supporters)
  const celebrate = [...model.effects].reverse().find((effect) => effect.kind === 'celebrate')
  const backup = model.effects.some((effect) => effect.kind === 'backup')
  const visual = showFx && model.state.effectsEnabled
  const ratio = Math.max(0, Math.min(1, model.state.countries.length / model.state.missionTarget))
  const joined = [...model.effects].reverse().find((effect) => effect.kind === 'checkin' || effect.kind === 'welcome')
  const lead = ['ca', 'us', 'gb', 'it', 'es', 'jp', 'de', 'br', 'ua', 'nl']
  const ribbon = [...lead, ...WORLD_FLAGS.filter((code) => !lead.includes(code))]

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const earth = new EarthView(canvas)
    const audio = new AtlasAudio(soundRoute)
    earthRef.current = earth
    audioRef.current = audio
    earth.start()
    audio.attach()
    const clock = window.setInterval(() => setNow(Date.now()), 15000)
    return () => {
      window.clearInterval(clock)
      earth.stop()
      audio.detach()
      earthRef.current = null
      audioRef.current = null
    }
  }, [soundRoute])

  useEffect(() => {
    const markers = model.state.countries.flatMap((item) => {
      const country = COUNTRY_BY_ID.get(item.id)
      return country ? [{ id: country.id, lat: country.lat, lon: country.lon, name: country.name }] : []
    })
    earthRef.current?.setMarkers(markers)
    earthRef.current?.setEffects(model.state.effectsEnabled)
    audioRef.current?.setHeard(model.state.muted)
  }, [model.state])

  useEffect(() => {
    if (model.effectKey === 0 || model.effects.length === 0) return
    const earth = earthRef.current
    const focus = model.effects.find((effect) => effect.kind === 'checkin' || effect.kind === 'welcome' || effect.kind === 'gift')
    if (earth && focus && 'countryId' in focus) {
      const country = COUNTRY_BY_ID.get(focus.countryId)
      if (country) earth.focus(country.lon)
      earth.flash(focus.countryId)
    }
    const sent = model.effects.find((effect) => effect.kind === 'gift')
    if (sent && sent.kind === 'gift') earth?.deliverGift(sent.countryId, sent.username, sent.label)
    if (model.effects.some((effect) => effect.kind === 'backup')) earth?.pulseBackup()
    const party = model.effects.find((effect) => effect.kind === 'celebrate')
    if (party && party.kind === 'celebrate') earth?.celebrate(party.count)
    audioRef.current?.play(model.effects, model.state.muted, model.state.effectsEnabled)
    setShowFx(true)
    const hold = model.effects.some((effect) => effect.kind === 'backup' || effect.kind === 'celebrate') ? 7400 : 4800
    const timer = window.setTimeout(() => setShowFx(false), hold)
    return () => window.clearTimeout(timer)
  }, [model.effectKey])

  return (
    <div className={`atlas-stage${visual && backup ? ' atlas-dim' : ''}${visual && celebrate ? ' atlas-celebrate' : ''}`}>
      <canvas ref={canvasRef} className="atlas-sky" />
      <div className="atlas-shade" />
      <header className="atlas-brand">
        <h1>ATLAS</h1>
        <p className="atlas-kicker">ONE WORLD · ONE TEAM</p>
      </header>
      <p className="atlas-note">
        <strong>
          Welcome Home <em>♡</em>
        </strong>
      </p>
      <aside className="atlas-panel atlas-left">
        <div className="atlas-panel-head">
          <span>Countries online</span>
          <strong>{count}</strong>
        </div>
        <ul className="atlas-countries">
          {[...model.state.countries].reverse().slice(0, 7).map((item) => (
            <li key={item.id}>
              <Flag id={item.id} />
              <span>{countryName(item.id)}</span>
              <b className="atlas-live" />
            </li>
          ))}
          {model.state.countries.length === 0 && <li className="atlas-empty">Waiting for the first country</li>}
        </ul>
        {model.state.arrivals.length > 0 && (
        <div className="atlas-panel-head sub">
          <span>Recent arrivals</span>
        </div>
        )}
        <ul className="atlas-arrivals">
          {model.state.arrivals.slice(0, 3).map((item) => (
            <li key={item.id}>
              <Flag id={item.countryId} />
              <div>
                <b>{countryName(item.countryId)}</b>
                <span>{item.username}</span>
              </div>
              <time>{timeAgo(item.at, now)}</time>
            </li>
          ))}
        </ul>
      </aside>

      <aside className="atlas-panel atlas-right">
        <div className="atlas-mission">
          <div className="atlas-mission-kicker">
            <span>Our global mission</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="7.5" />
              <circle cx="12" cy="12" r="3" />
              <path d="M12 2.5v3.2M12 18.3v3.2M2.5 12h3.2M18.3 12h3.2" />
            </svg>
          </div>
          <h2>
            <b>{model.state.missionTarget}</b>
            <span>Countries</span>
            <em>One family</em>
          </h2>
          <p className="atlas-mission-count">
            <b>{model.state.countries.length}</b> of {model.state.missionTarget} connected
          </p>
          <div className="atlas-bar" aria-hidden="true">
            <span style={{ width: `${ratio * 100}%` }} />
          </div>
          <p className="atlas-now">{mapLine(model.state.countries.length, model.state.missionTarget)}</p>
        </div>
        {supporters.length > 0 && (
          <>
            <div className="atlas-panel-head sub">
              <span>With us</span>
            </div>
            <ul className="atlas-supporters">
              {supporters.slice(0, 3).map((item) => (
                <li key={item.id}>
                  <Flag id={item.countryId} />
                  <div>
                    <b>{item.username}</b>
                    <span>{item.note}</span>
                  </div>
                  <em>{labelFor(item.role)}</em>
                </li>
              ))}
            </ul>
          </>
        )}
      </aside>

      <WebcamFrame />

      <div className="atlas-cta">
        <svg className="atlas-cta-bubble" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 6.5A3.5 3.5 0 0 1 8.5 3h7A3.5 3.5 0 0 1 19 6.5v5A3.5 3.5 0 0 1 15.5 15H12l-3.2 3.2c-.6.6-1.8.2-1.8-.7V15H8.5A3.5 3.5 0 0 1 5 11.5v-5Z" />
        </svg>
        <div>
          <strong>Comment your country</strong>
          <span>to join our world</span>
        </div>
        <svg className="atlas-cta-arrow" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 6l6 6-6 6" />
        </svg>
      </div>

      <footer className="atlas-family" aria-label="Different countries. One community. One family.">
        <div className="atlas-arc">
          <div className="atlas-arc-track">
            {[...ribbon, ...ribbon].map((code, index) => (
              <span key={`${code}-${index}`} className={`fi fi-${code}`} />
            ))}
          </div>
        </div>
        <div className="atlas-creed">
          <span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 11a3 3 0 1 0-3-3 3 3 0 0 0 3 3Zm8 0a3 3 0 1 0-3-3 3 3 0 0 0 3 3ZM8 13c-2.8 0-5 1.3-5 3v1h6.2M16 13c2.8 0 5 1.3 5 3v1h-6.2M10.2 17c.4-1.4 1.8-2.4 3.8-2.4s3.4 1 3.8 2.4" /></svg>
            Different countries
          </span>
          <span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" /><path d="M4 12h16M12 4c2.2 2.4 3.2 5.2 3.2 8s-1 5.6-3.2 8c-2.2-2.4-3.2-5.2-3.2-8s1-5.6 3.2-8Z" /></svg>
            One community
          </span>
          <span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19s-6.2-3.8-6.2-8A3.6 3.6 0 0 1 12 8a3.6 3.6 0 0 1 6.2 3c0 4.2-6.2 8-6.2 8Z" /></svg>
            One family
          </span>
        </div>
      </footer>

      {visual && joined && 'countryId' in joined && (
        <div className="atlas-welcome" key={`w-${model.effectKey}`}>
          <Flag id={joined.countryId} />
          <div>
            <b>{countryName(joined.countryId)} joined ATLAS</b>
            <span>Welcome Home</span>
          </div>
        </div>
      )}

      {showSafeZones && (
        <>
          <div className="atlas-safe top">TikTok header</div>
          <div className="atlas-safe bottom">TikTok chat</div>
        </>
      )}
    </div>
  )
}

function WebcamFrame() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [live, setLive] = useState(false)

  useEffect(() => {
    let stream: MediaStream | null = null
    let closed = false
    const stop = () => {
      stream?.getTracks().forEach((track) => track.stop())
      stream = null
      if (videoRef.current) videoRef.current.srcObject = null
      if (!closed) setLive(false)
    }
    const start = () => {
      if (!navigator.mediaDevices?.getUserMedia) return
      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: 'user', width: 720, height: 720 }, audio: false })
        .then((next) => {
          if (closed) {
            next.getTracks().forEach((track) => track.stop())
            return
          }
          stop()
          stream = next
          const video = videoRef.current
          if (!video) return
          video.srcObject = next
          void video.play().then(() => setLive(true)).catch(() => setLive(false))
        })
        .catch(() => setLive(false))
    }
    const onWindow = (event: Event) => {
      const detail = (event as CustomEvent<boolean>).detail
      if (detail) start()
      else stop()
    }
    const channel = new BroadcastChannel('atlas-camera')
    channel.onmessage = (event) => {
      if (event.data?.on) start()
      else stop()
    }
    window.addEventListener('atlas-camera', onWindow)
    return () => {
      closed = true
      window.removeEventListener('atlas-camera', onWindow)
      channel.close()
      stop()
    }
  }, [])

  return (
    <div className="atlas-cam" aria-label="Live camera">
      <video ref={videoRef} className={live ? 'on' : ''} muted playsInline />
    </div>
  )
}

function labelFor(role: string): string {
  if (role === 'founder') return 'Founder'
  if (role === 'ambassador') return 'Ambassador'
  if (role === 'active') return 'Active'
  return 'Supporter'
}

