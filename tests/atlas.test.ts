import assert from 'node:assert/strict'
import test from 'node:test'
import { COUNTRIES } from '../src/atlas/countries.ts'
import { apply, demoState, emptyState, hasDemo, parseAction, rankedSupporters } from '../src/atlas/logic.ts'

test('atlas catalog can complete the 50-country mission', () => {
  assert.equal(COUNTRIES.length, 50)
  assert.equal(new Set(COUNTRIES.map((country) => country.id)).size, 50)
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
  assert.equal(demo.countries.length, 15)
  const backup = apply(demo, { type: 'backup' }, 20)
  assert.ok(backup)
  assert.equal(backup.state.countries.length, 15)
  assert.deepEqual(backup.effects, [{ kind: 'backup' }])
  const reset = apply(demo, { type: 'resetMission' }, 30)
  assert.ok(reset)
  assert.equal(reset.state.countries.length, 0)
  assert.equal(reset.state.supporters.length, demo.supporters.length)
  const cleared = apply(demo, { type: 'clearDemo' }, 40)
  assert.ok(cleared)
  assert.equal(hasDemo(cleared.state), false)
})

test('the socket rejects actions that are not simulator commands', () => {
  assert.equal(parseAction({ type: 'checkin' }), null)
  assert.deepEqual(parseAction({ type: 'backup' }), { type: 'backup' })
  assert.equal(parseAction({ type: 'gift', username: 'A', countryId: 'ca', label: 'Meteor' })?.type, 'gift')
  const played = apply(emptyState(), { type: 'gift', username: 'A', countryId: 'ca', label: 'Meteor' }, 3)
  assert.equal(played, null)
})
