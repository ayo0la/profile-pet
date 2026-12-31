import { test } from 'node:test'
import assert from 'node:assert/strict'
import { currentStreak, levelFor, moodFor, petState } from '../src/stats.js'

// Build a run of days ending on 2026-12-31, newest last.
function days(counts, end = '2026-12-31') {
  const endMs = Date.parse(end + 'T00:00:00Z')
  return counts.map((count, i) => ({
    date: new Date(endMs - (counts.length - 1 - i) * 86400000).toISOString().slice(0, 10),
    count,
  }))
}

test('streak counts back from today while every day has a contribution', () => {
  assert.equal(currentStreak(days([0, 2, 1, 4])), 3)
})

test('a quiet today does not break a streak that ran through yesterday', () => {
  assert.equal(currentStreak(days([3, 1, 2, 0])), 3)
})

test('streak is zero when both today and yesterday are empty', () => {
  assert.equal(currentStreak(days([5, 5, 0, 0])), 0)
})

test('streak of an empty calendar is zero', () => {
  assert.equal(currentStreak([]), 0)
})

test('level starts at 1 and needs more contributions each time', () => {
  assert.deepEqual(levelFor(0), { level: 1, into: 0, needed: 25 })
  assert.deepEqual(levelFor(24), { level: 1, into: 24, needed: 25 })
  assert.deepEqual(levelFor(25), { level: 2, into: 0, needed: 75 })
  assert.deepEqual(levelFor(100), { level: 3, into: 0, needed: 125 })
  assert.equal(levelFor(1730).level, 9)
})

test('pet is asleep after three days with nothing', () => {
  assert.equal(moodFor(days([4, 4, 4, 4, 0, 0, 0])), 'asleep')
})

test('pet is content with light recent activity', () => {
  assert.equal(moodFor(days([0, 0, 0, 0, 1, 0, 2])), 'content')
})

test('pet is happy with ten or more contributions this week', () => {
  assert.equal(moodFor(days([0, 0, 0, 0, 0, 6, 5])), 'happy')
})

test('pet is on fire with a week-long streak and twenty or more this week', () => {
  assert.equal(moodFor(days([3, 3, 3, 3, 3, 3, 3])), 'fire')
})

test('a long streak with a thin week is happy at best, not on fire', () => {
  assert.equal(moodFor(days([1, 1, 1, 1, 1, 1, 1])), 'content')
})

test('petState puts it all together', () => {
  const state = petState({ days: days([3, 3, 3, 3, 3, 3, 3]), lifetime: 1730 })
  assert.equal(state.mood, 'fire')
  assert.equal(state.streak, 7)
  assert.equal(state.week, 21)
  assert.equal(state.level, 9)
  assert.equal(state.lifetime, 1730)
  assert.ok(state.progress >= 0 && state.progress < 1)
})
