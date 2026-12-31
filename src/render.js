// Draws the pet card as a self-contained animated SVG.
import { PETS, face, FLAME } from './sprites.js'

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const plural = (n, word) => `${n.toLocaleString('en-US')} ${word}${n === 1 ? '' : 's'}`

function pixels(grid, palette, size) {
  let out = ''
  grid.forEach((row, y) => {
    // Merge runs of the same colour into one rect to keep the file small.
    for (let x = 0; x < row.length; ) {
      const key = row[x]
      let end = x + 1
      while (end < row.length && row[end] === key) end++
      if (key !== '.') out += `<rect x="${x * size}" y="${y * size}" width="${(end - x) * size}" height="${size}" fill="${palette[key]}"/>`
      x = end
    }
  })
  return out
}

const LINES = {
  asleep: () => 'Asleep. Nothing for three days, a commit wakes me up.',
  content: (s) => `Content. ${plural(s.week, 'contribution')} this week.`,
  happy: (s) => `Happy! ${plural(s.week, 'contribution')} this week.`,
  fire: (s) => `On fire! ${s.streak}-day streak.`,
}

export function renderCard(state, { pet: petKey = 'facet', name } = {}) {
  const pet = PETS[petKey]
  if (!pet) throw new Error(`Unknown pet "${petKey}". Choose one of: ${Object.keys(PETS).join(', ')}`)
  const petName = name || pet.name
  const W = 860, H = 220, P = 10 // P = size of one pet pixel
  const mood = state.mood
  const facePx = face(pet, mood)
  const eyeRows = new Set(mood === 'asleep' ? [] : [pet.eyes[0][1], pet.eyes[0][1] + 1])
  const eyes = facePx.filter(([x, y]) => eyeRows.has(y) && (x === pet.eyes[0][0] || x === pet.eyes[1][0]))
  const rest = facePx.filter((p) => !eyes.includes(p))
  const rect = ([x, y, c]) => `<rect x="${x * P}" y="${y * P}" width="${P}" height="${P}" fill="${c}"/>`
  const eyeCy = (pet.eyes[0][1] + 1) * P

  const extras = {
    asleep: `<g class="zz" fill="#9bdcff" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-weight="700"><text class="z1" x="150" y="48" font-size="18">z</text><text class="z2" x="166" y="30" font-size="24">Z</text></g>`,
    fire: [[-14, 44, 4, 0], [132, 36, 4, 0.25], [58, -34, 5, 0.12]].map(([x, y, s, d]) => `<g transform="translate(${x},${y})"><g class="flame" style="animation-delay:${d}s">${pixels(FLAME.grid, FLAME.palette, s)}</g></g>`).join(''),
    happy: [[8, 30, 0], [146, 50, 0.4], [136, 8, 0.8]].map(([x, y, d]) => `<path class="spark" style="animation-delay:${d}s" transform="translate(${x},${y})" d="M6 0 L7.5 4.5 L12 6 L7.5 7.5 L6 12 L4.5 7.5 L0 6 L4.5 4.5 Z" fill="#ffd700"/>`).join(''),
    content: '',
  }[mood]

  const barW = 380, fill = Math.max(6, Math.round(barW * Math.min(1, Math.max(0, state.progress))))
  const stats = [
    [String(state.streak), 'day streak'],
    [state.week.toLocaleString('en-US'), 'this week'],
    [state.lifetime.toLocaleString('en-US'), 'all time'],
  ]
  const label = `${petName}, a level ${state.level} profile pet. ${LINES[mood](state)}`

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(label)}" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif">
<style>
.pet{animation:bob-${mood} ${{ asleep: '3.2s', content: '1.6s', happy: '0.7s', fire: '0.45s' }[mood]} steps(2,jump-none) infinite}
.eyes{transform-box:fill-box;transform-origin:center;animation:blink 4.5s infinite}
.z1{animation:float 3.2s ease-in-out infinite}.z2{animation:float 3.2s ease-in-out 1.1s infinite}
.flame{transform-box:fill-box;transform-origin:50% 100%;animation:flick .35s steps(2,jump-none) infinite}
.spark{transform-box:fill-box;transform-origin:center;animation:twinkle 1.2s ease-in-out infinite}
.shadow{transform-box:fill-box;transform-origin:center;animation:shadow-${mood} ${{ asleep: '3.2s', content: '1.6s', happy: '0.7s', fire: '0.45s' }[mood]} steps(2,jump-none) infinite}
@keyframes bob-asleep{0%,100%{transform:translateY(0)}50%{transform:translateY(${P / 2}px)}}
@keyframes bob-content{0%,100%{transform:translateY(0)}50%{transform:translateY(-${P / 2}px)}}
@keyframes bob-happy{0%,100%{transform:translateY(0)}50%{transform:translateY(-${P * 1.5}px)}}
@keyframes bob-fire{0%,100%{transform:translateY(0)}50%{transform:translateY(-${P}px)}}
@keyframes shadow-asleep{0%,100%{transform:scaleX(1)}50%{transform:scaleX(1.04)}}
@keyframes shadow-content{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.94)}}
@keyframes shadow-happy{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.8)}}
@keyframes shadow-fire{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.86)}}
@keyframes blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@keyframes float{0%{opacity:0;transform:translate(0,8px)}40%{opacity:1}100%{opacity:0;transform:translate(8px,-14px)}}
@keyframes flick{0%,100%{transform:scale(1,1)}50%{transform:scale(.9,1.15)}}
@keyframes twinkle{0%,100%{opacity:0;transform:scale(.4)}50%{opacity:1;transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.pet,.eyes,.z1,.z2,.flame,.spark,.shadow{animation:none}.z1,.z2,.spark{opacity:1}}
</style>
<rect width="${W}" height="${H}" rx="18" fill="#080808"/>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="18" fill="none" stroke="#ffd700" stroke-opacity=".18"/>
<g transform="translate(44,26)">
<ellipse class="shadow" cx="80" cy="158" rx="54" ry="7" fill="#ffffff" fill-opacity=".07"/>
<g class="pet" shape-rendering="crispEdges">
${pixels(pet.grid, pet.palette, P)}
${rest.map(rect).join('')}
<g class="eyes" style="transform-origin:80px ${eyeCy}px">${eyes.map(rect).join('')}</g>
</g>
${extras}
</g>
<line x1="262" y1="36" x2="262" y2="${H - 36}" stroke="#ffffff" stroke-opacity=".08"/>
<text x="296" y="66" font-size="30" font-weight="700" fill="#ffffff">${esc(petName)}</text>
<text x="${W - 44}" y="66" font-size="15" font-weight="600" fill="#4FC3F7" text-anchor="end">LEVEL ${state.level}</text>
<text x="296" y="96" font-size="16" fill="#c9c9c9">${esc(LINES[mood](state))}</text>
<rect x="296" y="116" width="${barW}" height="10" rx="5" fill="#ffffff" fill-opacity=".1"/>
<rect x="296" y="116" width="${fill}" height="10" rx="5" fill="#ffd700"/>
<text x="${296 + barW + 14}" y="126" font-size="13" fill="#8a8a8a">${state.toNext.toLocaleString('en-US')} to level ${state.level + 1}</text>
${stats.map(([n, l], i) => `<text x="${296 + i * 170}" y="176" font-size="26" font-weight="700" fill="#ffd700">${esc(n)}</text><text x="${296 + i * 170}" y="196" font-size="13" fill="#8a8a8a">${l}</text>`).join('\n')}
</svg>
`
}
