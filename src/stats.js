// Turns a contribution calendar into the pet's state. Pure functions, no I/O.
// `days` is a list of { date: 'YYYY-MM-DD', count } ordered oldest to newest,
// where the last entry is today.

const STEP = 25 // level n starts at STEP * (n - 1)^2 lifetime contributions

export function currentStreak(days) {
  let i = days.length - 1
  // Today may simply not be over yet, so an empty today does not end the streak.
  if (i >= 0 && days[i].count === 0) i--
  let streak = 0
  for (; i >= 0 && days[i].count > 0; i--) streak++
  return streak
}

export function levelFor(lifetime) {
  const level = Math.floor(Math.sqrt(lifetime / STEP)) + 1
  const floor = STEP * (level - 1) ** 2
  const ceiling = STEP * level ** 2
  return { level, into: lifetime - floor, needed: ceiling - floor }
}

const sum = (days) => days.reduce((n, d) => n + d.count, 0)

export function moodFor(days) {
  const week = sum(days.slice(-7))
  if (sum(days.slice(-3)) === 0) return 'asleep'
  if (currentStreak(days) >= 7 && week >= 20) return 'fire'
  if (week >= 10) return 'happy'
  return 'content'
}

export function petState({ days, lifetime }) {
  const { level, into, needed } = levelFor(lifetime)
  return {
    mood: moodFor(days),
    streak: currentStreak(days),
    week: sum(days.slice(-7)),
    today: days.length ? days[days.length - 1].count : 0,
    level,
    lifetime,
    progress: into / needed,
    toNext: needed - into,
  }
}
