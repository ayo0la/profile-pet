import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fetchContributions } from '../src/github.js'

function fakeFetch(responses) {
  const calls = []
  const fn = async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) })
    const next = responses.shift()
    return { ok: next.ok ?? true, status: next.status ?? 200, json: async () => next.json }
  }
  fn.calls = calls
  return fn
}

const calendar = {
  weeks: [
    { contributionDays: [{ date: '2026-12-27', contributionCount: 1 }, { date: '2026-12-28', contributionCount: 0 }] },
    { contributionDays: [{ date: '2026-12-29', contributionCount: 4 }] },
  ],
}

test('returns the days in order and the lifetime total across every year', async () => {
  const fetch = fakeFetch([
    { json: { data: { user: { contributionsCollection: { contributionYears: [2026, 2025], contributionCalendar: calendar } } } } },
    { json: { data: { user: { y2026: { contributionCalendar: { totalContributions: 1500 } }, y2025: { contributionCalendar: { totalContributions: 230 } } } } } },
  ])
  const result = await fetchContributions('ayo0la', 'tok', { fetch })
  assert.deepEqual(result.days, [
    { date: '2026-12-27', count: 1 },
    { date: '2026-12-28', count: 0 },
    { date: '2026-12-29', count: 4 },
  ])
  assert.equal(result.lifetime, 1730)
  assert.equal(fetch.calls[0].init.headers.authorization, 'bearer tok')
  assert.equal(fetch.calls[0].body.variables.login, 'ayo0la')
})

test('a missing user is a clear error', async () => {
  const fetch = fakeFetch([{ json: { data: { user: null } } }])
  await assert.rejects(fetchContributions('nobody', 'tok', { fetch }), /No GitHub user "nobody"/)
})

test('a GraphQL error is passed on', async () => {
  const fetch = fakeFetch([{ json: { errors: [{ message: 'Bad credentials' }] } }])
  await assert.rejects(fetchContributions('ayo0la', 'tok', { fetch }), /Bad credentials/)
})

test('a login that is not a valid GitHub username is refused before any request', async () => {
  const fetch = fakeFetch([])
  await assert.rejects(fetchContributions('a"b', 'tok', { fetch }), /not a valid GitHub username/)
  assert.equal(fetch.calls.length, 0)
})
