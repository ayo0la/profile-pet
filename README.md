# Profile Pet

A pixel pet for your GitHub profile. It lives off your contributions: commit and it perks up, go quiet and it falls asleep.

![Facet, on fire](assets/facet-fire.svg)

The card is one animated SVG, redrawn once a day by a GitHub Action from your real contribution data. No server, no third-party image host, no dependencies.

## How the pet works

| | Mood | When |
|---|---|---|
| 😴 | **Asleep** | Nothing in the last three days |
| 🙂 | **Content** | Something in the last three days |
| 😄 | **Happy** | Ten or more contributions this week |
| 🔥 | **On fire** | A streak of seven days or more, and twenty or more contributions this week |

It also **levels up** with your all-time contributions. Each level takes more than the last: level 2 at 25, level 3 at 100, level 4 at 225, and so on.

## Pick a pet

| `facet` | `boots` | `mochi` |
|---|---|---|
| ![Facet](assets/facet-content.svg) | ![Boots](assets/boots-content.svg) | ![Mochi](assets/mochi-content.svg) |
| ![Facet happy](assets/facet-happy.svg) | ![Boots happy](assets/boots-happy.svg) | ![Mochi happy](assets/mochi-happy.svg) |
| ![Facet on fire](assets/facet-fire.svg) | ![Boots on fire](assets/boots-fire.svg) | ![Mochi on fire](assets/mochi-fire.svg) |
| ![Facet asleep](assets/facet-asleep.svg) | ![Boots asleep](assets/boots-asleep.svg) | ![Mochi asleep](assets/mochi-asleep.svg) |

## Put one on your profile

In your profile repo (the one named after your username), add `.github/workflows/pet.yml`:

```yaml
name: Profile pet
on:
  schedule:
    - cron: '0 6 * * *'
  workflow_dispatch:
permissions:
  contents: write
jobs:
  pet:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: ayo0la/profile-pet@v1
        with:
          pet: mochi          # facet, boots or mochi
          out: assets/pet.svg
      - run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add assets/pet.svg
          git diff --cached --quiet || (git commit -m "Pet updated." && git push)
```

Then show it in your `README.md`:

```markdown
![My profile pet](assets/pet.svg)
```

Run the workflow once from the Actions tab and your pet appears.

### Options

| Input | Default | What it does |
|---|---|---|
| `user` | the repo owner | Whose contributions feed the pet |
| `pet` | `facet` | `facet`, `boots` or `mochi` |
| `name` | the pet's own name | What to call it |
| `out` | `pet.svg` | Where the SVG is written |
| `token` | the workflow token | Token used to read the contribution calendar |

Private contributions count only if you have turned on "Private contributions" in your profile settings.

## Run it locally

```bash
GITHUB_TOKEN=$(gh auth token) node bin/cli.js --user your-login --pet boots --out pet.svg
npm test
```

## How it's built

- `src/github.js` reads the contribution calendar and all-time total from the GitHub GraphQL API in two requests.
- `src/stats.js` turns the calendar into a mood, a streak and a level. Pure functions, fully tested.
- `src/sprites.js` holds each pet as a 16x16 grid of palette keys, plus the points where the face goes.
- `src/render.js` draws the card and its CSS animations. It respects `prefers-reduced-motion`.

Plain JavaScript on Node 20 or later, tested with the built-in test runner.

## License

MIT
