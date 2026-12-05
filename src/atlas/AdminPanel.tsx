import { useRef, useState } from 'react'
import { openCaptureWindow } from '../broadcast/stage.ts'
import { countryRegions } from './countries.ts'
import { GIFT_LABELS, ROLE_LABEL, ROLES } from './logic.ts'
import type { AtlasModel } from './useAtlas.ts'

const regions = countryRegions()

export function AdminPanel({ model, safeZones, onSafeZones }: { model: AtlasModel; safeZones: boolean; onSafeZones: (value: boolean) => void }) {
  const [countryId, setCountryId] = useState('ca')
  const [username, setUsername] = useState('')
  const [message, setMessage] = useState('')
  const [giftName, setGiftName] = useState('')
  const [giftLabel, setGiftLabel] = useState<(typeof GIFT_LABELS)[number]>('Rose')
  const [giftCountry, setGiftCountry] = useState('ca')
  const [member, setMember] = useState('')
  const [memberCountry, setMemberCountry] = useState('jp')
  const [role, setRole] = useState<(typeof ROLES)[number]>('ambassador')
  const [note, setNote] = useState('')
  const [testing, setTesting] = useState(false)
  const run = useRef(0)

  const send = model.send
  const setCamera = (on: boolean) => {
    window.dispatchEvent(new CustomEvent('atlas-camera', { detail: on }))
    const channel = new BroadcastChannel('atlas-camera')
    channel.postMessage({ on })
    channel.close()
  }

  const testAll = () => {
    if (testing) return
    setTesting(true)
    const token = run.current + 1
    run.current = token
    const steps: { at: number; go: () => void }[] = [
      { at: 0, go: () => send({ type: 'checkin', countryId: 'es' }) },
      { at: 1400, go: () => send({ type: 'welcome', username: 'Nova', countryId: 'it', message: 'Italy is here' }) },
      { at: 3000, go: () => send({ type: 'gift', username: 'Nova', countryId: 'it', label: 'Heart' }) },
      { at: 4600, go: () => send({ type: 'backup' }) },
      { at: 11200, go: () => send({ type: 'celebrate' }) },
    ]
    for (const step of steps) {
      window.setTimeout(() => {
        if (run.current !== token) return
        step.go()
      }, step.at)
    }
    window.setTimeout(() => {
      if (run.current === token) setTesting(false)
    }, 12000)
  }

  return (
    <aside className="atlas-deck">
      <header>
        <p>ATLAS simulator</p>
        <strong className={model.linked ? 'on' : ''}>{model.linked ? 'Linked' : 'This window only'}</strong>
      </header>
      <p className="atlas-deck-note">Local controls only. TikTok is not connected.</p>

      <section>
        <h2>Country check-in</h2>
        <label>
          Country
          <CountrySelect value={countryId} onChange={setCountryId} />
        </label>
        <button type="button" onClick={() => send({ type: 'checkin', countryId })}>
          Add country
        </button>
      </section>

      <section>
        <h2>Welcome</h2>
        <label>
          Username
          <input value={username} maxLength={24} onChange={(event) => setUsername(event.target.value)} placeholder="Name" />
        </label>
        <label>
          Message
          <input value={message} maxLength={80} onChange={(event) => setMessage(event.target.value)} placeholder="Optional" />
        </label>
        <button type="button" onClick={() => send({ type: 'welcome', username, countryId, message })}>
          Trigger welcome
        </button>
      </section>

      <section>
        <h2>Gift animation</h2>
        <label>
          Username
          <input value={giftName} maxLength={24} onChange={(event) => setGiftName(event.target.value)} placeholder="Name" />
        </label>
        <label>
          Country
          <CountrySelect value={giftCountry} onChange={setGiftCountry} />
        </label>
        <div className="atlas-choice">
          {GIFT_LABELS.map((label) => (
            <button key={label} type="button" className={giftLabel === label ? 'on' : ''} onClick={() => setGiftLabel(label)}>
              {label}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => send({ type: 'gift', username: giftName, countryId: giftCountry, label: giftLabel })}>
          Play gift
        </button>
      </section>

      <section>
        <h2>Global backup</h2>
        <button type="button" className="primary" onClick={() => send({ type: 'backup' })}>
          Activate global backup
        </button>
      </section>

      <section>
        <h2>Community</h2>
        <label>
          Username
          <input value={member} maxLength={24} onChange={(event) => setMember(event.target.value)} placeholder="Name" />
        </label>
        <label>
          Country
          <CountrySelect value={memberCountry} onChange={setMemberCountry} />
        </label>
        <label>
          Role
          <select value={role} onChange={(event) => setRole(event.target.value as (typeof ROLES)[number])}>
            {ROLES.map((item) => (
              <option key={item} value={item}>
                {ROLE_LABEL[item]}
              </option>
            ))}
          </select>
        </label>
        <label>
          Note
          <input value={note} maxLength={42} onChange={(event) => setNote(event.target.value)} placeholder="Why they matter" />
        </label>
        <button type="button" onClick={() => send({ type: 'supporter', username: member, countryId: memberCountry, role, note })}>
          Update leaderboard
        </button>
        <ul className="atlas-remove">
          {model.state.supporters.map((item) => (
            <li key={item.id}>
              <span>
                {item.username} · {ROLE_LABEL[item.role]}
              </span>
              <button type="button" onClick={() => send({ type: 'removeSupporter', id: item.id })}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Mission</h2>
        <p>
          {model.state.countries.length} / {model.state.missionTarget} countries
        </p>
        <div className="atlas-row">
          <button type="button" onClick={() => send({ type: 'celebrate' })}>
            Trigger celebration
          </button>
          <button type="button" onClick={() => send({ type: 'resetMission' })}>
            Reset mission
          </button>
        </div>
      </section>

      <section>
        <h2>Stage</h2>
        <div className="atlas-row">
          <button type="button" className={model.state.effectsEnabled ? 'on' : ''} onClick={() => send({ type: 'effects', enabled: !model.state.effectsEnabled })}>
            {model.state.effectsEnabled ? 'Effects on' : 'Effects off'}
          </button>
          <button type="button" className={model.state.muted ? 'on' : ''} onClick={() => send({ type: 'mute', muted: !model.state.muted })}>
            {model.state.muted ? 'Muted' : 'Sound on'}
          </button>
        </div>
        <div className="atlas-row">
          <button type="button" onClick={() => send({ type: 'loadDemo' })}>
            Load demo
          </button>
          <button type="button" onClick={() => send({ type: 'clearDemo' })}>
            Clear demo
          </button>
        </div>
        <button type="button" onClick={() => send({ type: 'resetAll' })}>
          Reset all
        </button>
        <button type="button" onClick={testAll} disabled={testing}>
          {testing ? 'Testing…' : 'Test all animations'}
        </button>
        <button type="button" className={safeZones ? 'on' : ''} onClick={() => onSafeZones(!safeZones)}>
          Toggle safe zones
        </button>
        <a href="/atlas">Clean view</a>
        <button type="button" onClick={() => openCaptureWindow()}>
          Open capture window
        </button>
        <div className="atlas-row">
          <button type="button" onClick={() => setCamera(true)}>
            Start camera
          </button>
          <button type="button" onClick={() => setCamera(false)}>
            Stop camera
          </button>
        </div>
      </section>
    </aside>
  )
}

function CountrySelect({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return (
    <select value={value} onChange={(event) => onChange(event.target.value)}>
      {regions.map((region) => (
        <optgroup key={region.name} label={region.name}>
          {region.countries.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  )
}
