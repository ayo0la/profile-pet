#!/usr/bin/env node
// profile-pet: draws your GitHub profile pet as an animated SVG.
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { parseArgs } from 'node:util'
import { fetchContributions } from '../src/github.js'
import { petState } from '../src/stats.js'
import { renderCard } from '../src/render.js'
import { PETS } from '../src/sprites.js'

const HELP = `profile-pet: a pixel pet for your GitHub profile

Usage: profile-pet --user <login> [options]

  --user <login>   GitHub username (required)
  --pet <name>     ${Object.keys(PETS).join(', ')} (default: facet)
  --name <text>    What to call your pet (default: the pet's own name)
  --out <file>     Where to write the SVG (default: pet.svg)
  --help           Show this message

Needs a GitHub token in the GITHUB_TOKEN environment variable.`

try {
  const { values } = parseArgs({
    options: {
      user: { type: 'string' }, pet: { type: 'string', default: 'facet' },
      name: { type: 'string' }, out: { type: 'string', default: 'pet.svg' }, help: { type: 'boolean' },
    },
  })
  if (values.help) { console.log(HELP); process.exit(0) }
  if (!values.user) throw new Error('Missing --user <login>. Run with --help for usage.')
  if (!PETS[values.pet]) throw new Error(`Unknown pet "${values.pet}". Choose one of: ${Object.keys(PETS).join(', ')}`)
  const token = process.env.GITHUB_TOKEN
  if (!token) throw new Error('Set GITHUB_TOKEN to a GitHub token.')

  const state = petState(await fetchContributions(values.user, token))
  mkdirSync(dirname(values.out), { recursive: true })
  writeFileSync(values.out, renderCard(state, { pet: values.pet, name: values.name || undefined }))
  console.log(`${values.out}: ${values.name || PETS[values.pet].name} is ${state.mood}, level ${state.level} (${state.streak}-day streak, ${state.week} this week, ${state.lifetime} all time)`)
} catch (err) {
  console.error(`profile-pet: ${err.message}`)
  process.exit(1)
}
