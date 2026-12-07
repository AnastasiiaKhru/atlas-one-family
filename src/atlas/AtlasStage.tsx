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
  const [welcomeCard, setWelcomeCard] = useState<{ id: string; countryId: string } | null>(null)
  const seenArrival = useRef<string | null>(null)
  const count = useAnimatedNumber(model.state.countries.length)
  const supporters = rankedSupporters(model.state.supporters)
  const celebrate = [...model.effects].reverse().find((effect) => effect.kind === 'celebrate')
  const visual = showFx && model.state.effectsEnabled
  const ratio = Math.max(0, Math.min(1, model.state.countries.length / model.state.missionTarget))
  const joined = [...model.effects].reverse().find((effect) => effect.kind === 'checkin' || effect.kind === 'welcome')
  const welcomeCountry = welcomeCard?.countryId ?? (visual && joined && 'countryId' in joined ? joined.countryId : null)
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
    const arrival = model.state.arrivals[0]
    if (!arrival) return
    if (seenArrival.current === null) {
      seenArrival.current = arrival.id
      return
    }
    if (seenArrival.current === arrival.id) return
    seenArrival.current = arrival.id
    setWelcomeCard({ id: arrival.id, countryId: arrival.countryId })
    const timer = window.setTimeout(() => {
      setWelcomeCard((current) => (current?.id === arrival.id ? null : current))
    }, 4600)
    return () => window.clearTimeout(timer)
  }, [model.state.arrivals])

  useEffect(() => {
    if (model.effects.length === 0) return
    setShowFx(true)
    const earth = earthRef.current
    try {
      const focus = model.effects.find((effect) => effect.kind === 'checkin' || effect.kind === 'welcome' || effect.kind === 'gift')
      if (earth && focus && 'countryId' in focus) {
        const country = COUNTRY_BY_ID.get(focus.countryId)
        if (country) earth.focus(country.lon)
        earth.flash(focus.countryId)
      }
      const greet = [...model.effects].reverse().find((effect) => effect.kind === 'checkin' || effect.kind === 'welcome')
      if (earth && greet && 'countryId' in greet) {
        const country = COUNTRY_BY_ID.get(greet.countryId)
        if (country) earth.greet(country.id, country.name)
      }
      const sent = model.effects.find((effect) => effect.kind === 'gift')
      if (sent && sent.kind === 'gift') earth?.deliverGift(sent.countryId, sent.username, sent.label)
      if (model.effects.some((effect) => effect.kind === 'backup')) earth?.pulseBackup()
      const party = model.effects.find((effect) => effect.kind === 'celebrate')
      if (party && party.kind === 'celebrate') earth?.celebrate(party.count)
      audioRef.current?.play(model.effects, model.state.muted, model.state.effectsEnabled)
    } catch {
      // A stage effect must not block the card.
    }
    const hold = model.effects.some((effect) => effect.kind === 'backup' || effect.kind === 'celebrate') ? 7400 : 4800
    const timer = window.setTimeout(() => setShowFx(false), hold)
    return () => window.clearTimeout(timer)
  }, [model.effectKey, model.effects])

  return (
    <div className={`atlas-stage${visual && celebrate ? ' atlas-celebrate' : ''}`}>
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
        <div className="atlas-mission-kicker">
          <span>Countries online</span>
        </div>
        <h2 className="atlas-figure">
          <b>{count}</b>
          <span>Countries</span>
          <em>Online</em>
        </h2>
        <ul className="atlas-countries">
          {[...model.state.countries].reverse().slice(0, 6).map((item) => (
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
          </div>
          <h2 className="atlas-figure">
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
                    {item.note ? <span>{item.note}</span> : null}
                  </div>
                  <em>{labelFor(item.role)}</em>
                </li>
              ))}
            </ul>
          </>
        )}
      </aside>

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

      {welcomeCountry && (
        <div className="atlas-welcome" key={welcomeCard?.id ?? `w-${model.effectKey}`}>
          <Flag id={welcomeCountry} />
          <div>
            <b>{countryName(welcomeCountry)} joined ATLAS</b>
            <span>Welcome Home</span>
          </div>
        </div>
      )}

      {showSafeZones && (
        <div className="atlas-safe-guides" aria-hidden="true">
          <div className="atlas-safe-top" />
          <div className="atlas-safe-bottom" />
          <div className="atlas-safe-right" />
        </div>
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

