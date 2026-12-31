import { test } from 'node:test'
import assert from 'node:assert/strict'
import { renderCard } from '../src/render.js'
import { PETS, MOODS } from '../src/sprites.js'

const base = { mood: 'content', streak: 2, week: 5, today: 1, level: 9, lifetime: 1730, progress: 0.3, toNext: 295 }

test('every pet has a 16x16 grid that only uses its own palette', () => {
  for (const [key, pet] of Object.entries(PETS)) {
    assert.equal(pet.grid.length, 16, key)
    for (const row of pet.grid) {
      assert.equal(row.length, 16, `${key}: "${row}"`)
      for (const ch of row) assert.ok(ch === '.' || pet.palette[ch], `${key}: unknown key "${ch}"`)
    }
  }
})

test('renders a card for every pet in every mood', () => {
  for (const pet of Object.keys(PETS)) {
    for (const mood of MOODS) {
      const svg = renderCard({ ...base, mood }, { pet })
      assert.match(svg, /^<svg /)
      assert.match(svg, /<\/svg>\n$/)
      assert.ok(svg.includes(`bob-${mood}`), `${pet}/${mood}`)
      assert.ok(!svg.includes('undefined') && !svg.includes('NaN'), `${pet}/${mood}`)
    }
  }
})

test('shows the level, the stats and the default name', () => {
  const svg = renderCard(base, { pet: 'boots' })
  assert.ok(svg.includes('LEVEL 9'))
  assert.ok(svg.includes('>Boots<'))
  assert.ok(svg.includes('1,730'))
  assert.ok(svg.includes('295 to level 10'))
})

test('a custom name is escaped', () => {
  const svg = renderCard(base, { name: '<b>&"x"' })
  assert.ok(svg.includes('&lt;b&gt;&amp;&quot;x&quot;'))
  assert.ok(!svg.includes('<b>'))
})

test('an unknown pet is a clear error', () => {
  assert.throws(() => renderCard(base, { pet: 'dragon' }), /Unknown pet "dragon"/)
})

test('the progress bar never overflows or disappears', () => {
  assert.ok(renderCard({ ...base, progress: 0 }).includes('width="6" height="10"'))
  assert.ok(renderCard({ ...base, progress: 5 }).includes('width="380" height="10" rx="5" fill="#ffd700"'))
})
