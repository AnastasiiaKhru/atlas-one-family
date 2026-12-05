import assert from 'node:assert/strict'
import test from 'node:test'
import { COUNTRIES, REGIONS } from '../src/atlas/countries.ts'
import { countryScreen, layoutFlags } from '../src/atlas/globe.ts'
import { apply, demoState, emptyState, hasDemo, mapLine, parseAction, rankedSupporters } from '../src/atlas/logic.ts'

const TIKTOK_COUNTRIES = [
  'ca', 'us', 'mx',
  'br', 'ar', 'co', 'cl', 'pe', 've', 'ec', 'uy', 'py', 'bo',
  'gb', 'fr', 'de', 'it', 'es', 'pt', 'nl', 'be', 'pl', 'ua', 'ro', 'gr', 'se', 'no', 'fi', 'ch', 'at', 'ie', 'cz', 'hu', 'rs', 'al', 'dk', 'hr', 'bg', 'sk', 'si', 'lt', 'lv', 'ee',
  'jp', 'kr', 'ph', 'id', 'th', 'vn', 'my', 'sg', 'pk', 'bd', 'np', 'lk', 'tw', 'kh', 'mn', 'la', 'mv',
  'ae', 'sa', 'qa', 'kw', 'bh', 'om', 'tr', 'il', 'lb', 'iq',
  'za', 'ng', 'ke', 'eg', 'ma', 'gh', 'tz', 'ug', 'dz', 'tn', 'et', 'sn', 'cm', 'ci', 'zm', 'zw', 'rw',
  'au', 'nz', 'fj', 'pg', 'ws',
  'gt', 'cr', 'pa', 'sv', 'hn', 'ni', 'do', 'jm', 'tt', 'bs', 'bb', 'ht',
]

test('admin regions list every TikTok country in place', () => {
  const ids = REGIONS.flatMap((region) => region.ids)
  assert.deepEqual(ids, COUNTRIES.map((country) => country.id))
  assert.deepEqual(REGIONS.map((region) => region.name), [
    'North America',
    'South America',
    'Europe',
    'Asia',
    'Middle East',
    'Africa',
    'Oceania',
    'Central America & Caribbean',
  ])
  let state = emptyState()
  for (const id of ['mx', 'bo', 'ee', 'mv', 'iq', 'rw', 'ws', 'ht']) {
    const result = apply(state, { type: 'checkin', countryId: id }, 1_000)
    assert.ok(result)
    state = result.state
  }
  assert.deepEqual(state.countries.map((country) => country.id), ['ht', 'ws', 'rw', 'iq', 'mv', 'ee', 'bo', 'mx'])
})

test('every TikTok country can be placed on the map', () => {
  assert.equal(COUNTRIES.length, TIKTOK_COUNTRIES.length)
  assert.deepEqual(COUNTRIES.map((country) => country.id), TIKTOK_COUNTRIES)
  for (const country of COUNTRIES) {
    assert.ok(country.lat >= -90 && country.lat <= 90)
    assert.ok(country.lon >= -180 && country.lon <= 180)
  }
})

test('check-in counts unique countries and celebrates a milestone once', () => {
  let state = emptyState()
  let celebrated = false
  for (const country of COUNTRIES.slice(0, 10)) {
    const result = apply(state, { type: 'checkin', countryId: country.id }, 1_000)
    assert.ok(result)
    state = result.state
    celebrated = result.effects.some((effect) => effect.kind === 'celebrate' && effect.milestone && effect.count === 10)
  }
  assert.equal(state.countries.length, 10)
  assert.equal(celebrated, true)
  const again = apply(state, { type: 'checkin', countryId: 'ca' }, 2_000)
  assert.ok(again)
  assert.equal(again.state.countries.length, 10)
  assert.equal(again.effects.some((effect) => effect.kind === 'celebrate'), false)
})

test('welcome stores the typed message and does not invent a rank', () => {
  const result = apply(emptyState(), { type: 'welcome', username: '@Mia', countryId: 'au', message: 'Australia here!' }, 5)
  assert.ok(result)
  assert.equal(result.state.arrivals[0]?.username, 'Mia')
  assert.equal(result.state.arrivals[0]?.message, 'Australia here!')
  assert.equal(result.effects[0]?.kind, 'welcome')
  assert.equal(apply(emptyState(), { type: 'checkin', countryId: 'atlantis' }), null)
  assert.equal(apply(emptyState(), { type: 'welcome', username: ' ', countryId: 'fr' }), null)
})

test('the map line changes as countries arrive', () => {
  assert.equal(mapLine(0, 50), '50 more countries to reach our goal')
  assert.equal(mapLine(2, 50), '48 more countries to reach our goal')
  assert.equal(mapLine(49, 50), '1 more country to reach our goal')
  assert.equal(mapLine(50, 50), 'The goal is complete')
})

test('supporters are ordered by role, not by a gift total', () => {
  let state = emptyState()
  const first = apply(state, { type: 'supporter', username: 'Leo', countryId: 'br', role: 'supporter', note: 'kind' }, 1)
  assert.ok(first)
  state = first.state
  const second = apply(state, { type: 'supporter', username: 'Emma', countryId: 'gb', role: 'founder', note: 'first' }, 2)
  assert.ok(second)
  state = second.state
  assert.deepEqual(rankedSupporters(state.supporters).map((item) => item.username), ['Emma', 'Leo'])
  assert.equal('coins' in state.supporters[0], false)
})

test('backup and mission reset keep the records they should', () => {
  const demo = demoState(10)
  assert.equal(hasDemo(demo), true)
  assert.equal(demo.countries.length, 14)
  const backup = apply(demo, { type: 'backup' }, 20)
  assert.ok(backup)
  assert.equal(backup.state.countries.length, 14)
  assert.deepEqual(backup.effects, [{ kind: 'backup' }])
  const reset = apply(demo, { type: 'resetMission' }, 30)
  assert.ok(reset)
  assert.equal(reset.state.countries.length, 0)
  assert.equal(reset.state.supporters.length, demo.supporters.length)
  const cleared = apply(demo, { type: 'clearDemo' }, 40)
  assert.ok(cleared)
  assert.equal(hasDemo(cleared.state), false)
})

test('reference countries stay on their geographic centers', () => {
  const centers: Record<string, [number, number]> = {
    ca: [56.13, -106.35],
    us: [39.83, -98.58],
    gb: [55.38, -3.44],
    eg: [26.82, 30.8],
    jp: [36.2, 138.25],
  }
  for (const [id, [lat, lon]] of Object.entries(centers)) {
    const country = COUNTRIES.find((item) => item.id === id)
    assert.ok(country)
    assert.equal(country.lat, lat)
    assert.equal(country.lon, lon)
  }
})

test('a flag behind the Earth is on the far side', () => {
  for (const country of COUNTRIES) {
    const back = countryScreen(country.lat, country.lon, (country.lon * Math.PI) / 180 + Math.PI)
    assert.ok(back.z < 0, country.id)
  }
})

test('each flag stays on its country and turns when the Earth turns', () => {
  const boxes = layoutFlags([
    { x: 540, y: 1280, w: 28, h: 19 },
    { x: 180, y: 760, w: 28, h: 19 },
  ])
  assert.equal(boxes[0].x + boxes[0].w / 2, 540)
  assert.equal(boxes[0].y + boxes[0].h / 2, 1280)
  assert.equal(boxes[1].x + boxes[1].w / 2, 180)
  for (const country of COUNTRIES) {
    const facing = (country.lon * Math.PI) / 180
    const home = countryScreen(country.lat, country.lon, facing)
    const turned = countryScreen(country.lat, country.lon, facing + 0.6)
    assert.ok(Math.abs(home.x - 540) < 0.01, country.id)
    assert.ok(home.z > 0.2, country.id)
    assert.ok(Math.abs(turned.x - home.x) > 20, `${country.id} did not move with the Earth`)
  }
})

test('the socket rejects actions that are not simulator commands', () => {
  assert.equal(parseAction({ type: 'checkin' }), null)
  assert.deepEqual(parseAction({ type: 'backup' }), { type: 'backup' })
  assert.equal(parseAction({ type: 'gift', username: 'A', countryId: 'ca', label: 'Meteor' })?.type, 'gift')
  const played = apply(emptyState(), { type: 'gift', username: 'A', countryId: 'ca', label: 'Meteor' }, 3)
  assert.equal(played, null)
})
