import { useEffect, useRef, useState } from 'react'
import type { AudioRoute } from '../audio/AudioManager.ts'
import { useAnimatedNumber } from '../components/useAnimatedNumber.ts'
import 'flag-icons/css/flag-icons.css'
import { COUNTRY_BY_ID, countryName } from './countries.ts'
import { Flag } from './flags.tsx'
import { EarthView } from './globe.ts'
import { hasDemo, rankedSupporters, timeAgo } from './logic.ts'
import type { AtlasModel } from './useAtlas.ts'
import { AtlasAudio } from './sound.ts'
import { WORLD_FLAGS } from './worldFlags.ts'

const GIFT_IMAGE: Record<string, string> = {
  Rose: '/gifts/rose.webp',
  Heart: '/gifts/finger_heart.webp',
}

export function AtlasStage({ model, soundRoute, showSafeZones }: { model: AtlasModel; soundRoute: AudioRoute; showSafeZones: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const earthRef = useRef<EarthView | null>(null)
  const audioRef = useRef<AtlasAudio | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const [showFx, setShowFx] = useState(false)
  const count = useAnimatedNumber(model.state.countries.length)
  const demo = hasDemo(model.state)
  const supporters = rankedSupporters(model.state.supporters)
  const welcome = model.effects.find((effect) => effect.kind === 'welcome')
  const celebrate = [...model.effects].reverse().find((effect) => effect.kind === 'celebrate')
  const gift = model.effects.find((effect) => effect.kind === 'gift')
  const backup = model.effects.some((effect) => effect.kind === 'backup')
  const visual = showFx && model.state.effectsEnabled
  const ratio = Math.max(0, Math.min(1, model.state.countries.length / model.state.missionTarget))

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
    if (model.effects.some((effect) => effect.kind === 'backup')) earth?.pulseBackup()
    if (model.effects.some((effect) => effect.kind === 'celebrate')) earth?.celebrate()
    audioRef.current?.play(model.effects, model.state.muted, model.state.effectsEnabled)
    setShowFx(true)
    const hold = model.effects.some((effect) => effect.kind === 'backup') ? 6400 : 4800
    const timer = window.setTimeout(() => setShowFx(false), hold)
    return () => window.clearTimeout(timer)
  }, [model.effectKey])

  return (
    <div className="atlas-stage">
      <canvas ref={canvasRef} className="atlas-sky" />
      <div className="atlas-shade" />
      <header className="atlas-brand">
        <div className="atlas-mark">
          <Crown />
          <h1>ATLAS</h1>
          <span className="atlas-mini" aria-hidden="true" />
        </div>
        <p className="atlas-kicker">ONE WORLD · ONE TEAM</p>
        <p className="atlas-host">Alisa's Global Headquarters</p>
      </header>
      {demo && <p className="atlas-demo">DEMO DATA</p>}

      <aside className="atlas-panel atlas-left">
        <div className="atlas-panel-head">
          <span>Countries online</span>
          <strong>{count}</strong>
        </div>
        <ul className="atlas-countries">
          {model.state.countries.map((item) => (
            <li key={item.id}>
              <Flag id={item.id} />
              <span>{countryName(item.id)}</span>
              {item.demo && <i>Demo</i>}
            </li>
          ))}
          {model.state.countries.length === 0 && <li className="atlas-empty">No countries yet</li>}
        </ul>
        <div className="atlas-panel-head sub">
          <span>Recent arrivals</span>
        </div>
        <ul className="atlas-arrivals">
          {model.state.arrivals.map((item) => (
            <li key={item.id}>
              <Flag id={item.countryId} />
              <div>
                <b>{item.username}</b>
                <span>{item.message}</span>
              </div>
              <time>{timeAgo(item.at, now)}</time>
            </li>
          ))}
        </ul>
      </aside>

      <aside className="atlas-panel atlas-right">
        <div className="atlas-panel-head">
          <span>Top community</span>
        </div>
        <ul className="atlas-supporters">
          {supporters.map((item) => (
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
        <div className="atlas-mission">
          <div className="atlas-panel-head sub">
            <span>Global mission</span>
          </div>
          <p>Connect {model.state.missionTarget} countries</p>
          <div className="atlas-bar" aria-hidden="true">
            <span style={{ width: `${ratio * 100}%` }} />
          </div>
          <strong>
            {count} / {model.state.missionTarget}
          </strong>
        </div>
        <div className={`atlas-backup-pill${visual && backup ? ' hot' : ''}`}>
          <span>Atlas global backup</span>
        </div>
      </aside>

      <footer className="atlas-family" aria-label="Different Flags. One Family.">
        <div className="atlas-arc">
          <div className="atlas-arc-track">
            {WORLD_FLAGS.map((code) => (
              <span key={code} className={`fi fi-${code}`} />
            ))}
            {WORLD_FLAGS.map((code) => (
              <span key={`${code}-loop`} className={`fi fi-${code}`} />
            ))}
          </div>
        </div>
        <p>Different flags</p>
        <h2>One family</h2>
      </footer>

      {visual && welcome && welcome.kind === 'welcome' && (
        <div className="atlas-welcome" key={`w-${model.effectKey}`}>
          <Flag id={welcome.countryId} />
          <div>
            <b>{welcome.username}</b>
            <span>
              {countryName(welcome.countryId)} · {welcome.message}
            </span>
          </div>
        </div>
      )}

      {visual && gift && gift.kind === 'gift' && (
        <div className="atlas-gift" key={`g-${model.effectKey}`}>
          {gift.label === 'Globe' ? <span className="atlas-mini" /> : <img src={GIFT_IMAGE[gift.label]} alt="" />}
          <b>{gift.username}</b>
          <span>{gift.label}</span>
        </div>
      )}

      {visual && backup && (
        <div className="atlas-alert" key={`b-${model.effectKey}`}>
          <p>ATLAS</p>
          <h2>GLOBAL BACKUP</h2>
          <div className="atlas-alert-flags">
            {model.state.countries.slice(0, 10).map((item) => (
              <Flag key={item.id} id={item.id} />
            ))}
          </div>
        </div>
      )}

      {visual && celebrate && celebrate.kind === 'celebrate' && (
        <div className="atlas-party" key={`c-${model.effectKey}`}>
          <p>{celebrate.milestone ? 'Milestone' : 'Celebration'}</p>
          <h2>
            {celebrate.count} {celebrate.count === 1 ? 'country' : 'countries'}
          </h2>
          <span>One family</span>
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

function labelFor(role: string): string {
  if (role === 'founder') return 'Founder'
  if (role === 'ambassador') return 'Ambassador'
  if (role === 'active') return 'Active'
  return 'Supporter'
}

function Crown() {
  return (
    <svg className="atlas-crown" viewBox="0 0 64 36" aria-hidden="true">
      <path d="M4 28 L10 10 L22 20 L32 4 L42 20 L54 10 L60 28 Z" fill="none" stroke="#f3d48a" strokeWidth="2" />
      <path d="M8 30 H56" stroke="#f3d48a" strokeWidth="2" />
    </svg>
  )
}
