// Pixel art for each pet: a 16x16 grid of palette keys, plus anchor points the
// renderer uses to draw a face for each mood. '.' is transparent.

export const PETS = {
  facet: {
    name: 'Facet',
    blurb: 'a crystal',
    palette: { o: '#8a6400', y: '#ffd700', w: '#fff6b3', d: '#d9a400', b: '#4FC3F7', n: '#2b8fc0' },
    ink: '#241a00',
    grid: [
      '................',
      '......oooo......',
      '.....owwyyo.....',
      '....owwyyyyo....',
      '...owwyyyyydo...',
      '...owyyyyyydo...',
      '...oyyyyyyydo...',
      '...oyyyyyyydo...',
      '...oyyyyyyydo...',
      '...oyyyyyyddo...',
      '....oyyyyddo....',
      '.....oddddo.....',
      '......oooo......',
      '.....bb..bb.....',
      '....nbb..bbn....',
      '................',
    ],
    eyes: [[6, 6], [9, 6]],
    mouth: [7, 9],
    cheeks: [[5, 8], [10, 8]],
  },
  boots: {
    name: 'Boots',
    blurb: 'a football',
    palette: { o: '#9a9a9a', W: '#f7f7f7', K: '#2a2a2a', s: '#c9c9c9', g: '#ffd700', h: '#b8860b' },
    ink: '#1d1d1d',
    grid: [
      '................',
      '.....oooooo.....',
      '...ooWWKKWWoo...',
      '..oWWWWKKWWWWo..',
      '..oWWWWWWWWWWo..',
      '.oKWWWWWWWWWWKo.',
      '.oKKWWWWWWWWKKo.',
      '.oKWWWWWWWWWWKo.',
      '.oWWWWWWWWWWWso.',
      '..oWWWWWWWWWso..',
      '..oWWWWKKWWsso..',
      '...ooWKKKKsoo...',
      '.....oooooo.....',
      '....gg....gg....',
      '...hgg....ggh...',
      '................',
    ],
    eyes: [[5, 5], [10, 5]],
    mouth: [7, 8],
    cheeks: [[4, 8], [11, 8]],
  },
  mochi: {
    name: 'Mochi',
    blurb: 'a cat',
    palette: { o: '#4a2a00', f: '#ff9f1c', c: '#fff1d6', p: '#ff8fa3', t: '#e07b00' },
    ink: '#2b1700',
    grid: [
      '................',
      '..oo........oo..',
      '.ofpo......opfo.',
      '.offfoooooofffo.',
      '.offffffffffffo.',
      '.offffffffffffo.',
      '.offffffffffffo.',
      '.offfccccccfffo.',
      '.offccccccccffo.',
      '..offccccccffo..',
      '...oooooooooo...',
      '...offccccffo.oo',
      '...offccccffoofo',
      '...offccccfftfo.',
      '...ooooooooooo..',
      '................',
    ],
    eyes: [[5, 5], [10, 5]],
    mouth: [7, 8],
    cheeks: [[3, 7], [12, 7]],
  },
}

export const MOODS = ['asleep', 'content', 'happy', 'fire']

// Face pixels for a mood, as [x, y, colour] triples.
export function face(pet, mood) {
  const [[lx, ly], [rx, ry]] = pet.eyes
  const [mx, my] = pet.mouth
  const ink = pet.ink
  const px = []
  const openEyes = () => px.push([lx, ly, ink], [lx, ly + 1, ink], [rx, ry, ink], [rx, ry + 1, ink])
  if (mood === 'asleep') {
    px.push([lx - 1, ly + 1, ink], [lx, ly + 1, ink], [rx, ry + 1, ink], [rx + 1, ry + 1, ink])
    px.push([mx, my, ink])
  } else if (mood === 'content') {
    openEyes()
    px.push([mx, my, ink], [mx + 1, my, ink])
  } else if (mood === 'happy') {
    openEyes()
    px.push([mx, my, '#b3261e'], [mx + 1, my, '#b3261e'], [mx, my + 1, '#ff6b6b'], [mx + 1, my + 1, '#ff6b6b'])
    for (const [cx, cy] of pet.cheeks) px.push([cx, cy, '#ff8fa3'])
  } else if (mood === 'fire') {
    openEyes()
    px.push([lx - 1, ly - 2, ink], [lx, ly - 1, ink], [rx + 1, ry - 2, ink], [rx, ry - 1, ink])
    px.push([mx - 1, my, ink], [mx, my, '#b3261e'], [mx + 1, my, '#b3261e'], [mx + 2, my, ink])
  }
  return px
}

// A small flame, drawn on an 8x8 grid.
export const FLAME = {
  palette: { r: '#ff5a1f', a: '#ffb000', y: '#fff3a6' },
  grid: [
    '...r....',
    '..rr.r..',
    '..rarr..',
    '.rraar..',
    '.raayar.',
    '.rayyar.',
    '..rayr..',
    '...rr...',
  ],
}
