// Draws every pet in every mood into assets/ for the README. No API calls.
import { writeFileSync } from 'node:fs'
import { renderCard } from '../src/render.js'
import { levelFor } from '../src/stats.js'
import { PETS } from '../src/sprites.js'

const samples = {
  asleep: { streak: 0, week: 4, lifetime: 310 },
  content: { streak: 2, week: 5, lifetime: 640 },
  happy: { streak: 4, week: 16, lifetime: 1130 },
  fire: { streak: 12, week: 41, lifetime: 1782 },
}
for (const pet of Object.keys(PETS)) {
  for (const [mood, s] of Object.entries(samples)) {
    const { level, into, needed } = levelFor(s.lifetime)
    writeFileSync(`assets/${pet}-${mood}.svg`, renderCard({ mood, today: 1, level, progress: into / needed, toNext: needed - into, ...s }, { pet }))
  }
}
console.log('gallery written')
