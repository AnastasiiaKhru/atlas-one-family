import { COUNTRIES, COUNTRY_BY_ID } from './countries.ts'

export const MISSION_TARGET = 50
export const MILESTONES = [10, 25, 40, 50] as const
export const GIFT_LABELS = ['Rose', 'Heart', 'Globe'] as const
export const ROLES = ['founder', 'ambassador', 'active', 'supporter'] as const

export type GiftLabel = (typeof GIFT_LABELS)[number]
export type Role = (typeof ROLES)[number]

export interface Presence {
  id: string
  at: number
  demo: boolean
}

export interface Arrival {
  id: string
  username: string
  countryId: string
  message: string
  at: number
  demo: boolean
}

export interface Supporter {
  id: string
  username: string
  countryId: string
  role: Role
  note: string
  at: number
  demo: boolean
}

export interface FeedItem {
  id: string
  username: string
  countryId: string
  text: string
  at: number
  demo: boolean
}

export interface AtlasState {
  countries: Presence[]
  arrivals: Arrival[]
  feed: FeedItem[]
  supporters: Supporter[]
  celebrated: number[]
  effectsEnabled: boolean
  muted: boolean
  missionTarget: number
}

export type AtlasEffect =
  | { kind: 'checkin'; countryId: string }
  | { kind: 'welcome'; username: string; countryId: string; message: string }
  | { kind: 'backup' }
  | { kind: 'celebrate'; count: number; milestone: boolean }
  | { kind: 'gift'; username: string; countryId: string; label: GiftLabel }

export type AtlasAction =
  | { type: 'checkin'; countryId: string }
  | { type: 'welcome'; username: string; countryId: string; message?: string }
  | { type: 'backup' }
  | { type: 'gift'; username: string; countryId: string; label: string }
  | { type: 'supporter'; username: string; countryId: string; role: string; note?: string }
  | { type: 'removeSupporter'; id: string }
  | { type: 'celebrate' }
  | { type: 'resetMission' }
  | { type: 'resetAll' }
  | { type: 'loadDemo' }
  | { type: 'clearDemo' }
  | { type: 'effects'; enabled: boolean }
  | { type: 'mute'; muted: boolean }

const ARRIVAL_CAP = 6
const FEED_CAP = 6
const SUPPORTER_CAP = 12

const ROLE_RANK: Record<Role, number> = {
  founder: 0,
  ambassador: 1,
  active: 2,
  supporter: 3,
}

export const ROLE_LABEL: Record<Role, string> = {
  founder: 'Founder',
  ambassador: 'Ambassador',
  active: 'Active',
  supporter: 'Supporter',
}

const DEMO_COUNTRIES = ['ca', 'us', 'gb', 'de', 'fr', 'it', 'br', 'mx', 'tr', 'jp', 'kr', 'ph', 'id', 'au']

export function emptyState(): AtlasState {
  return {
    countries: [],
    arrivals: [],
    feed: [],
    supporters: [],
    celebrated: [],
    effectsEnabled: true,
    muted: false,
    missionTarget: MISSION_TARGET,
  }
}

export function demoState(now = Date.now()): AtlasState {
  const countries = DEMO_COUNTRIES.map((id, index) => ({ id, at: now - index * 60_000, demo: true }))
  const arrivals: Arrival[] = [
    { id: 'demo-rafael', username: 'Rafael', countryId: 'br', message: 'Brazil in the house!', at: now - 20_000, demo: true },
    { id: 'demo-yuki', username: 'Yuki', countryId: 'jp', message: 'Japan supporting!', at: now - 60_000, demo: true },
    { id: 'demo-mia', username: 'Mia', countryId: 'au', message: 'Australia here!', at: now - 120_000, demo: true },
    { id: 'demo-carlos', username: 'Carlos', countryId: 'mx', message: 'Mexico joined ATLAS', at: now - 180_000, demo: true },
    { id: 'demo-emma', username: 'Emma', countryId: 'gb', message: 'UK team ready!', at: now - 240_000, demo: true },
  ]
  const supporters: Supporter[] = [
    { id: 'demo-sakura', username: 'Sakura', countryId: 'jp', role: 'ambassador', note: 'Community voice', at: now - 5_000, demo: true },
    { id: 'demo-carlos-s', username: 'Carlos', countryId: 'mx', role: 'active', note: 'Always in the room', at: now - 4_000, demo: true },
    { id: 'demo-emma-s', username: 'Emma', countryId: 'gb', role: 'founder', note: 'Founding member', at: now - 3_000, demo: true },
    { id: 'demo-leo', username: 'Leo', countryId: 'br', role: 'supporter', note: 'Brings the room together', at: now - 2_000, demo: true },
    { id: 'demo-yuki-s', username: 'Yuki', countryId: 'jp', role: 'active', note: 'Opens every show', at: now - 1_000, demo: true },
  ]
  return {
    countries,
    arrivals,
    feed: arrivals.map((item) => ({
      id: `feed-${item.id}`,
      username: item.username,
      countryId: item.countryId,
      text: item.message,
      at: item.at,
      demo: true,
    })),
    supporters,
    celebrated: [10],
    effectsEnabled: true,
    muted: false,
    missionTarget: MISSION_TARGET,
  }
}

export function hasDemo(state: AtlasState): boolean {
  return (
    state.countries.some((item) => item.demo) ||
    state.arrivals.some((item) => item.demo) ||
    state.supporters.some((item) => item.demo) ||
    state.feed.some((item) => item.demo)
  )
}

export function mapLine(count: number, target: number): string {
  const left = Math.max(0, target - count)
  if (left === 0) return 'The goal is complete'
  if (left === 1) return '1 more country to reach our goal'
  return `${left} more countries to reach our goal`
}

export function rankedSupporters(list: Supporter[]): Supporter[] {
  return [...list].sort((a, b) => ROLE_RANK[a.role] - ROLE_RANK[b.role] || b.at - a.at)
}

export function timeAgo(at: number, now: number): string {
  const seconds = Math.max(0, Math.round((now - at) / 1000))
  if (seconds < 20) return 'just now'
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  return `${hours}h ago`
}

export function apply(input: AtlasState, action: AtlasAction, now = Date.now()): { state: AtlasState; effects: AtlasEffect[] } | null {
  const state = cloneState(input)
  const effects: AtlasEffect[] = []

  switch (action.type) {
    case 'checkin': {
      if (!COUNTRY_BY_ID.has(action.countryId)) return null
      const added = upsertCountry(state, action.countryId, now)
      effects.push({ kind: 'checkin', countryId: action.countryId })
      if (added) pushMilestone(state, effects)
      break
    }
    case 'welcome': {
      const username = cleanName(action.username)
      if (!username || !COUNTRY_BY_ID.has(action.countryId)) return null
      const message = cleanLine(action.message, 80) || 'joined ATLAS'
      const added = upsertCountry(state, action.countryId, now)
      const id = uid(now)
      state.arrivals = [{ id, username, countryId: action.countryId, message, at: now, demo: false }, ...state.arrivals].slice(0, ARRIVAL_CAP)
      state.feed = [{ id: `feed-${id}`, username, countryId: action.countryId, text: message, at: now, demo: false }, ...state.feed].slice(0, FEED_CAP)
      effects.push({ kind: 'welcome', username, countryId: action.countryId, message })
      if (added) pushMilestone(state, effects)
      break
    }
    case 'backup': {
      state.feed = [{ id: uid(now), username: 'ATLAS', countryId: '', text: 'Global backup is live', at: now, demo: false }, ...state.feed].slice(0, FEED_CAP)
      effects.push({ kind: 'backup' })
      break
    }
    case 'gift': {
      const username = cleanName(action.username)
      const label = asGift(action.label)
      if (!username || !label || !COUNTRY_BY_ID.has(action.countryId)) return null
      state.feed = [{ id: uid(now), username, countryId: action.countryId, text: `Sent ${label}`, at: now, demo: false }, ...state.feed].slice(0, FEED_CAP)
      effects.push({ kind: 'gift', username, countryId: action.countryId, label })
      break
    }
    case 'supporter': {
      const username = cleanName(action.username)
      const role = asRole(action.role)
      if (!username || !role || !COUNTRY_BY_ID.has(action.countryId)) return null
      const note = cleanLine(action.note, 42)
      const next: Supporter = { id: uid(now), username, countryId: action.countryId, role, note, at: now, demo: false }
      state.supporters = [next, ...state.supporters.filter((item) => item.username.toLowerCase() !== username.toLowerCase())].slice(0, SUPPORTER_CAP)
      state.feed = [{ id: uid(now + 1), username, countryId: action.countryId, text: ROLE_LABEL[role], at: now, demo: false }, ...state.feed].slice(0, FEED_CAP)
      break
    }
    case 'removeSupporter': {
      if (!action.id) return null
      const next = state.supporters.filter((item) => item.id !== action.id)
      if (next.length === state.supporters.length) return null
      state.supporters = next
      break
    }
    case 'celebrate':
      effects.push({ kind: 'celebrate', count: state.countries.length, milestone: false })
      break
    case 'resetMission':
      state.countries = []
      state.celebrated = []
      break
    case 'resetAll': {
      const fresh = emptyState()
      fresh.muted = state.muted
      fresh.effectsEnabled = state.effectsEnabled
      return { state: fresh, effects: [] }
    }
    case 'loadDemo': {
      const demo = demoState(now)
      demo.muted = state.muted
      demo.effectsEnabled = state.effectsEnabled
      return { state: demo, effects: [] }
    }
    case 'clearDemo':
      state.countries = state.countries.filter((item) => !item.demo)
      state.arrivals = state.arrivals.filter((item) => !item.demo)
      state.feed = state.feed.filter((item) => !item.demo)
      state.supporters = state.supporters.filter((item) => !item.demo)
      state.celebrated = state.celebrated.filter((mark) => mark <= state.countries.length)
      break
    case 'effects':
      state.effectsEnabled = action.enabled
      break
    case 'mute':
      state.muted = action.muted
      break
    default:
      return null
  }

  return { state, effects }
}

export function parseAction(value: unknown): AtlasAction | null {
  if (!value || typeof value !== 'object') return null
  const raw = value as { type?: unknown }
  switch (raw.type) {
    case 'checkin':
      return typeof (raw as { countryId?: unknown }).countryId === 'string' ? { type: 'checkin', countryId: (raw as { countryId: string }).countryId } : null
    case 'welcome': {
      const item = raw as { username?: unknown; countryId?: unknown; message?: unknown }
      if (typeof item.username !== 'string' || typeof item.countryId !== 'string') return null
      return { type: 'welcome', username: item.username, countryId: item.countryId, ...(typeof item.message === 'string' ? { message: item.message } : {}) }
    }
    case 'backup':
      return { type: 'backup' }
    case 'gift': {
      const item = raw as { username?: unknown; countryId?: unknown; label?: unknown }
      if (typeof item.username !== 'string' || typeof item.countryId !== 'string' || typeof item.label !== 'string') return null
      return { type: 'gift', username: item.username, countryId: item.countryId, label: item.label }
    }
    case 'supporter': {
      const item = raw as { username?: unknown; countryId?: unknown; role?: unknown; note?: unknown }
      if (typeof item.username !== 'string' || typeof item.countryId !== 'string' || typeof item.role !== 'string') return null
      return { type: 'supporter', username: item.username, countryId: item.countryId, role: item.role, ...(typeof item.note === 'string' ? { note: item.note } : {}) }
    }
    case 'removeSupporter':
      return typeof (raw as { id?: unknown }).id === 'string' ? { type: 'removeSupporter', id: (raw as { id: string }).id } : null
    case 'celebrate':
      return { type: 'celebrate' }
    case 'resetMission':
      return { type: 'resetMission' }
    case 'resetAll':
      return { type: 'resetAll' }
    case 'loadDemo':
      return { type: 'loadDemo' }
    case 'clearDemo':
      return { type: 'clearDemo' }
    case 'effects':
      return typeof (raw as { enabled?: unknown }).enabled === 'boolean' ? { type: 'effects', enabled: (raw as { enabled: boolean }).enabled } : null
    case 'mute':
      return typeof (raw as { muted?: unknown }).muted === 'boolean' ? { type: 'mute', muted: (raw as { muted: boolean }).muted } : null
    default:
      return null
  }
}

export function readSnapshot(value: unknown): { seq: number; state: AtlasState; effects: AtlasEffect[] } | null {
  if (!value || typeof value !== 'object') return null
  const msg = value as { type?: unknown; seq?: unknown; state?: unknown; effects?: unknown }
  if (msg.type !== 'atlas_snapshot' || typeof msg.seq !== 'number' || !isState(msg.state) || !Array.isArray(msg.effects)) return null
  return { seq: msg.seq, state: msg.state, effects: msg.effects.filter(isEffect) }
}

export function countryChoices(): { id: string; name: string }[] {
  return COUNTRIES.map((country) => ({ id: country.id, name: country.name }))
}

function pushMilestone(state: AtlasState, effects: AtlasEffect[]): void {
  const count = state.countries.length
  if (!MILESTONES.includes(count as (typeof MILESTONES)[number])) return
  if (state.celebrated.includes(count)) return
  state.celebrated = [...state.celebrated, count]
  effects.push({ kind: 'celebrate', count, milestone: true })
}

function upsertCountry(state: AtlasState, id: string, now: number): boolean {
  const existing = state.countries.find((item) => item.id === id)
  if (existing) {
    state.countries = [{ ...existing, at: now }, ...state.countries.filter((item) => item.id !== id)]
    return false
  }
  state.countries = [{ id, at: now, demo: false }, ...state.countries]
  return true
}

function cloneState(state: AtlasState): AtlasState {
  return {
    ...state,
    countries: state.countries.map((item) => ({ ...item })),
    arrivals: state.arrivals.map((item) => ({ ...item })),
    feed: state.feed.map((item) => ({ ...item })),
    supporters: state.supporters.map((item) => ({ ...item })),
    celebrated: [...state.celebrated],
  }
}

function cleanName(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const name = value.trim().replace(/^@+/, '').replace(/\s+/g, ' ')
  if (name.length < 1 || name.length > 24) return null
  if (/[\u0000-\u001F]/.test(name)) return null
  return name
}

function cleanLine(value: unknown, max: number): string {
  if (typeof value !== 'string') return ''
  return value.replace(/\s+/g, ' ').trim().slice(0, max)
}

function asGift(value: string): GiftLabel | null {
  return GIFT_LABELS.includes(value as GiftLabel) ? (value as GiftLabel) : null
}

function asRole(value: string): Role | null {
  return ROLES.includes(value as Role) ? (value as Role) : null
}

function uid(now: number): string {
  return `a${now.toString(36)}${Math.random().toString(36).slice(2, 7)}`
}

function isState(value: unknown): value is AtlasState {
  if (!value || typeof value !== 'object') return false
  const state = value as AtlasState
  return (
    Array.isArray(state.countries) &&
    state.countries.every(isPresence) &&
    Array.isArray(state.arrivals) &&
    state.arrivals.every(isArrival) &&
    Array.isArray(state.feed) &&
    state.feed.every(isFeed) &&
    Array.isArray(state.supporters) &&
    state.supporters.every(isSupporter) &&
    Array.isArray(state.celebrated) &&
    state.celebrated.every((item) => typeof item === 'number') &&
    typeof state.effectsEnabled === 'boolean' &&
    typeof state.muted === 'boolean' &&
    state.missionTarget === MISSION_TARGET
  )
}

function isPresence(value: unknown): value is Presence {
  if (!value || typeof value !== 'object') return false
  const item = value as Presence
  return typeof item.id === 'string' && typeof item.at === 'number' && typeof item.demo === 'boolean'
}

function isArrival(value: unknown): value is Arrival {
  if (!value || typeof value !== 'object') return false
  const item = value as Arrival
  return typeof item.id === 'string' && typeof item.username === 'string' && typeof item.countryId === 'string' && typeof item.message === 'string' && typeof item.at === 'number' && typeof item.demo === 'boolean'
}

function isFeed(value: unknown): value is FeedItem {
  if (!value || typeof value !== 'object') return false
  const item = value as FeedItem
  return typeof item.id === 'string' && typeof item.username === 'string' && typeof item.countryId === 'string' && typeof item.text === 'string' && typeof item.at === 'number' && typeof item.demo === 'boolean'
}

function isSupporter(value: unknown): value is Supporter {
  if (!value || typeof value !== 'object') return false
  const item = value as Supporter
  return typeof item.id === 'string' && typeof item.username === 'string' && typeof item.countryId === 'string' && asRole(item.role) != null && typeof item.note === 'string' && typeof item.at === 'number' && typeof item.demo === 'boolean'
}

function isEffect(value: unknown): value is AtlasEffect {
  if (!value || typeof value !== 'object') return false
  const item = value as { kind?: unknown }
  if (item.kind === 'backup') return true
  if (item.kind === 'checkin') return typeof (item as { countryId?: unknown }).countryId === 'string'
  if (item.kind === 'welcome') {
    const welcome = item as { username?: unknown; countryId?: unknown; message?: unknown }
    return typeof welcome.username === 'string' && typeof welcome.countryId === 'string' && typeof welcome.message === 'string'
  }
  if (item.kind === 'celebrate') {
    const party = item as { count?: unknown; milestone?: unknown }
    return typeof party.count === 'number' && typeof party.milestone === 'boolean'
  }
  if (item.kind === 'gift') {
    const gift = item as { username?: unknown; countryId?: unknown; label?: unknown }
    return typeof gift.username === 'string' && typeof gift.countryId === 'string' && typeof gift.label === 'string' && asGift(gift.label) != null
  }
  return false
}
