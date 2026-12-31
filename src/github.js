// Reads a user's contribution calendar and lifetime total from the GitHub GraphQL API.

const API = 'https://api.github.com/graphql'

async function gql(query, variables, token, fetchImpl) {
  const res = await fetchImpl(API, {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'profile-pet' },
    body: JSON.stringify({ query, variables }),
  })
  const json = await res.json()
  if (json.errors) throw new Error(`GitHub API: ${json.errors.map((e) => e.message).join('; ')}`)
  if (!res.ok) throw new Error(`GitHub API: HTTP ${res.status}`)
  return json.data
}

export async function fetchContributions(login, token, { fetch: fetchImpl = fetch } = {}) {
  if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(login)) throw new Error(`"${login}" is not a valid GitHub username`)

  const first = await gql(
    `query($login: String!) { user(login: $login) { contributionsCollection {
      contributionYears
      contributionCalendar { weeks { contributionDays { date contributionCount } } }
    } } }`,
    { login }, token, fetchImpl,
  )
  if (!first.user) throw new Error(`No GitHub user "${login}"`)
  const collection = first.user.contributionsCollection
  const days = collection.contributionCalendar.weeks
    .flatMap((w) => w.contributionDays)
    .map((d) => ({ date: d.date, count: d.contributionCount }))

  // One aliased field per year gives the all-time total in a single request.
  const years = collection.contributionYears
  const fields = years.map((y) => `y${y}: contributionsCollection(from: "${y}-01-01T00:00:00Z", to: "${y}-12-31T23:59:59Z") { contributionCalendar { totalContributions } }`)
  const second = await gql(`query($login: String!) { user(login: $login) { ${fields.join('\n')} } }`, { login }, token, fetchImpl)
  const lifetime = years.reduce((n, y) => n + second.user[`y${y}`].contributionCalendar.totalContributions, 0)

  return { days, lifetime }
}
