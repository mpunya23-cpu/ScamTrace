export const accounts = [
  { id: 'a1', name: 'Maya Chen', handle: '@mayac', type: 'Source', region: 'San Francisco, US', joined: 'Mar 2022', followers: '2.4k', risk: 'Critical', initials: 'MC' },
  { id: 'a2', name: 'Jordan Lee', handle: '@jordl', type: 'Amplifier', region: 'Austin, US', joined: 'Aug 2021', followers: '1.8k', risk: 'High', initials: 'JL' },
  { id: 'a3', name: 'Sam Rivera', handle: '@samrivera', type: 'Amplifier', region: 'Toronto, CA', joined: 'Jan 2023', followers: '920', risk: 'High', initials: 'SR' },
  { id: 'a4', name: 'Alex Morgan', handle: '@alexm', type: 'Amplifier', region: 'London, UK', joined: 'Nov 2020', followers: '3.1k', risk: 'Medium', initials: 'AM' },
  { id: 'a5', name: 'Priya Shah', handle: '@priyash', type: 'Amplifier', region: 'New York, US', joined: 'Jun 2022', followers: '640', risk: 'Medium', initials: 'PS' },
  { id: 'a6', name: 'Noah Kim', handle: '@noahk', type: 'Amplifier', region: 'Seattle, US', joined: 'Feb 2021', followers: '1.2k', risk: 'Low', initials: 'NK' },
  { id: 'a7', name: 'Taylor Brooks', handle: '@tayb', type: 'Amplifier', region: 'Denver, US', joined: 'Sep 2023', followers: '410', risk: 'Low', initials: 'TB' },
  { id: 'a8', name: 'Morgan Patel', handle: '@morganp', type: 'Amplifier', region: 'Chicago, US', joined: 'Apr 2020', followers: '2.0k', risk: 'Low', initials: 'MP' },
  { id: 'a9', name: 'Casey Nguyen', handle: '@caseyn', type: 'Amplifier', region: 'Vancouver, CA', joined: 'Dec 2022', followers: '780', risk: 'Low', initials: 'CN' },
  { id: 'a10', name: 'Riley Park', handle: '@rileypark', type: 'Amplifier', region: 'Boston, US', joined: 'Jul 2021', followers: '1.5k', risk: 'Low', initials: 'RP' },
  { id: 'a11', name: 'Avery Wilson', handle: '@averyw', type: 'Amplifier', region: 'Dublin, IE', joined: 'May 2023', followers: '350', risk: 'Low', initials: 'AW' },
  { id: 'a12', name: 'Quinn Davis', handle: '@quinnd', type: 'Amplifier', region: 'Miami, US', joined: 'Oct 2022', followers: '990', risk: 'Low', initials: 'QD' },
  { id: 'a13', name: 'Skylar Evans', handle: '@skye', type: 'Amplifier', region: 'Portland, US', joined: 'Jan 2021', followers: '1.1k', risk: 'Low', initials: 'SE' },
  { id: 'a14', name: 'Emerson Gray', handle: '@emgray', type: 'Amplifier', region: 'Amsterdam, NL', joined: 'Jun 2023', followers: '520', risk: 'Low', initials: 'EG' },
  { id: 'a15', name: 'Reese Allen', handle: '@reesea', type: 'Amplifier', region: 'Phoenix, US', joined: 'Mar 2022', followers: '860', risk: 'Low', initials: 'RA' },
  { id: 'a16', name: 'Drew Foster', handle: '@drewf', type: 'Amplifier', region: 'Melbourne, AU', joined: 'Aug 2020', followers: '1.7k', risk: 'Low', initials: 'DF' },
  { id: 'a17', name: 'Harper Bell', handle: '@harperb', type: 'Amplifier', region: 'Atlanta, US', joined: 'Feb 2024', followers: '290', risk: 'Low', initials: 'HB' },
  { id: 'a18', name: 'Rowan Price', handle: '@rowanp', type: 'Amplifier', region: 'Paris, FR', joined: 'May 2022', followers: '1.0k', risk: 'Low', initials: 'RP' },
  { id: 'a19', name: 'Cameron Ward', handle: '@camw', type: 'Amplifier', region: 'Los Angeles, US', joined: 'Apr 2021', followers: '2.2k', risk: 'Low', initials: 'CW' },
  { id: 'a20', name: 'Finley Scott', handle: '@finscott', type: 'Amplifier', region: 'Singapore, SG', joined: 'Sep 2022', followers: '680', risk: 'Low', initials: 'FS' },
]

export const edges = [
  ['a1','a2'],['a1','a3'],['a1','a4'],['a2','a5'],['a2','a6'],['a3','a6'],['a3','a7'],['a4','a7'],['a4','a8'],['a5','a9'],['a5','a10'],['a6','a10'],['a6','a11'],['a7','a11'],['a7','a12'],['a8','a12'],['a8','a13'],['a9','a13'],['a9','a14'],['a10','a14'],['a10','a15'],['a11','a15'],['a11','a16'],['a12','a16'],['a12','a17'],['a13','a17'],['a14','a18'],['a15','a18'],['a16','a19'],['a17','a19'],['a18','a20'],['a19','a20'],['a3','a10'],['a5','a12'],['a8','a16'],['a2','a9'],['a13','a20'],['a4','a11'],['a6','a15'],['a1','a5'],['a7','a14'],['a10','a18'],['a12','a19'],['a9','a17'],['a2','a13'],['a15','a20'],['a3','a8'],['a5','a16'],['a11','a19'],['a4','a16'],['a14','a20'],
].map(([source, target], i) => ({ id: `e${i+1}`, source, target }))

export function adjacencyFor(nodes, links) {
  const adjacency = new Map(nodes.map(({ id }) => [id, []]))
  links.forEach(({ source, target }) => {
    adjacency.get(source)?.push(target)
    adjacency.get(target)?.push(source)
  })
  return adjacency
}

export function bfs(start, adjacency) {
  if (!adjacency.has(start)) return []
  const order = [], queue = [start], seen = new Set([start]), levels = new Map([[start, 0]])
  while (queue.length) {
    const current = queue.shift(); order.push(current)
    for (const neighbor of adjacency.get(current) || []) if (!seen.has(neighbor)) {
      seen.add(neighbor); levels.set(neighbor, levels.get(current) + 1); queue.push(neighbor)
    }
  }
  return order.map((id) => ({ id, level: levels.get(id) }))
}

export function dfs(start, adjacency) {
  if (!adjacency.has(start)) return []
  const order = [], stack = [start], seen = new Set()
  while (stack.length) {
    const current = stack.pop()
    if (seen.has(current)) continue
    seen.add(current); order.push(current)
    ;[...(adjacency.get(current) || [])].reverse().forEach((neighbor) => { if (!seen.has(neighbor)) stack.push(neighbor) })
  }
  return order
}

export function shortestPath(start, end, adjacency) {
  if (!adjacency.has(start) || !adjacency.has(end)) return []
  const queue = [start], parent = new Map([[start, null]])
  while (queue.length) {
    const current = queue.shift()
    if (current === end) break
    for (const neighbor of adjacency.get(current) || []) if (!parent.has(neighbor)) { parent.set(neighbor, current); queue.push(neighbor) }
  }
  if (!parent.has(end)) return []
  const path = []; for (let at = end; at !== null; at = parent.get(at)) path.unshift(at)
  return path
}

export function connectedComponents(nodes, adjacency) {
  const unseen = new Set(nodes.map(({ id }) => id)), components = []
  while (unseen.size) {
    const start = unseen.values().next().value, component = [], queue = [start]; unseen.delete(start)
    while (queue.length) { const current = queue.shift(); component.push(current); for (const neighbor of adjacency.get(current) || []) if (unseen.has(neighbor)) { unseen.delete(neighbor); queue.push(neighbor) } }
    components.push(component)
  }
  return components.sort((a, b) => b.length - a.length)
}

function brandesCentrality(nodes, adjacency) {
  const scores = new Map(nodes.map(({ id }) => [id, 0]))
  for (const { id: source } of nodes) {
    const stack = [], predecessors = new Map(nodes.map(({ id }) => [id, []]))
    const paths = new Map(nodes.map(({ id }) => [id, 0])); paths.set(source, 1)
    const distance = new Map(nodes.map(({ id }) => [id, -1])); distance.set(source, 0)
    const queue = [source]
    while (queue.length) {
      const current = queue.shift(); stack.push(current)
      for (const neighbor of adjacency.get(current) || []) {
        if (distance.get(neighbor) === -1) { distance.set(neighbor, distance.get(current) + 1); queue.push(neighbor) }
        if (distance.get(neighbor) === distance.get(current) + 1) {
          paths.set(neighbor, paths.get(neighbor) + paths.get(current)); predecessors.get(neighbor).push(current)
        }
      }
    }
    const dependency = new Map(nodes.map(({ id }) => [id, 0]))
    while (stack.length) {
      const target = stack.pop()
      for (const parent of predecessors.get(target)) {
        const contribution = (paths.get(parent) / paths.get(target)) * (1 + dependency.get(target))
        dependency.set(parent, dependency.get(parent) + contribution)
      }
      if (target !== source) scores.set(target, scores.get(target) + dependency.get(target))
    }
  }
  const scale = nodes.length > 2 ? 2 / ((nodes.length - 1) * (nodes.length - 2)) : 0
  return new Map([...scores].map(([id, score]) => [id, score * scale]))
}

function articulationPoints(nodes, adjacency) {
  let time = 0
  const discovery = new Map(), low = new Map(), parent = new Map(), points = new Set()
  function visit(id) {
    discovery.set(id, ++time); low.set(id, time)
    let children = 0
    for (const neighbor of adjacency.get(id) || []) {
      if (!discovery.has(neighbor)) {
        children += 1; parent.set(neighbor, id); visit(neighbor)
        low.set(id, Math.min(low.get(id), low.get(neighbor)))
        if (!parent.has(id) && children > 1) points.add(id)
        if (parent.has(id) && low.get(neighbor) >= discovery.get(id)) points.add(id)
      } else if (neighbor !== parent.get(id)) low.set(id, Math.min(low.get(id), discovery.get(neighbor)))
    }
  }
  for (const { id } of nodes) if (!discovery.has(id)) visit(id)
  return points
}

export function calculateRiskScores(nodes, adjacency) {
  const maxDegree = Math.max(1, ...nodes.map(({ id }) => (adjacency.get(id) || []).length))
  const maxReach = Math.max(1, nodes.length - 1)
  const betweenness = brandesCentrality(nodes, adjacency)
  const maxBetweenness = Math.max(0.0001, ...betweenness.values())
  const bridges = articulationPoints(nodes, adjacency)
  return new Map(nodes.map(({ id }) => {
    const degree = (adjacency.get(id) || []).length
    const reachable = bfs(id, adjacency).length - 1
    const bridge = betweenness.get(id) / maxBetweenness
    const score = Math.round(100 * (0.4 * degree / maxDegree + 0.35 * reachable / maxReach + 0.25 * (bridges.has(id) ? 1 : bridge)))
    const factors = [
      { label: 'direct connections', value: degree, weight: 0.4 * degree / maxDegree },
      { label: 'reachable accounts', value: reachable, weight: 0.35 * reachable / maxReach },
      { label: bridges.has(id) ? 'connects otherwise separate groups' : 'shortest-path bridge importance', value: bridges.has(id) ? 'bridge account' : `${Math.round(bridge * 100)}% relative`, weight: 0.25 * (bridges.has(id) ? 1 : bridge) },
    ].sort((a, b) => b.weight - a.weight)
    const level = score >= 85 ? 'High' : score >= 72 ? 'Medium' : 'Low'
    return [id, { id, score, level, degree, reachable, isBridge: bridges.has(id), betweenness: betweenness.get(id), explanation: `Score is based on ${factors.map((factor) => `${factor.value} ${factor.label}`).join(', ')}. This reflects simulated network influence, not proof of fraud.` }]
  }))
}

export function seededRandom(seed) {
  let state = Number(seed) >>> 0
  return () => {
    state += 0x6D2B79F5
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

export function simulatePropagation({ start, adjacency, probability = 1, seed = 42 }) {
  const safeProbability = Number.isFinite(Number(probability)) ? Math.max(0, Math.min(1, Number(probability))) : 1
  const safeSeed = Number.isFinite(Number(seed)) ? Number(seed) >>> 0 : 42
  if (!adjacency.has(start)) return { start, rounds: [], reached: [], unreached: [...adjacency.keys()], seed: safeSeed, probability: safeProbability }
  const random = seededRandom(safeSeed), visited = new Set([start]), attempted = new Set()
  const rounds = [[start]]
  let frontier = [start]
  while (frontier.length) {
    const next = []
    for (const current of frontier) for (const neighbor of adjacency.get(current) || []) {
      const edgeKey = [current, neighbor].sort().join('|')
      if (visited.has(neighbor) || attempted.has(edgeKey)) continue
      attempted.add(edgeKey)
      if (random() < safeProbability) { visited.add(neighbor); next.push(neighbor) }
    }
    if (!next.length) break
    rounds.push(next); frontier = next
  }
  return { start, rounds, reached: rounds.flat(), unreached: [...adjacency.keys()].filter((id) => !visited.has(id)), seed: safeSeed, probability: safeProbability }
}

export function networkInsights(nodes, links, adjacency, riskScores, components) {
  const byDegree = [...nodes].sort((a, b) => (adjacency.get(b.id)?.length || 0) - (adjacency.get(a.id)?.length || 0))
  const byRisk = [...nodes].sort((a, b) => riskScores.get(b.id).score - riskScores.get(a.id).score)
  const source = byRisk[0]
  const targets = byDegree.filter(({ id }) => id !== source?.id).slice(0, 3)
  const vulnerablePaths = source ? targets.map((target) => ({ source: source.id, target: target.id, path: shortestPath(source.id, target.id, adjacency) })).filter(({ path }) => path.length > 0) : []
  return {
    mostConnected: byDegree[0] || null,
    mostInfluential: byRisk[0] || null,
    largestComponent: components[0] || [],
    vulnerablePaths,
    propagationReach: source ? bfs(source.id, adjacency).length : 0,
    propagationDepth: source ? Math.max(0, ...bfs(source.id, adjacency).map(({ level }) => level)) : 0,
    density: nodes.length > 1 ? (2 * links.length / (nodes.length * (nodes.length - 1))) : 0,
  }
}
