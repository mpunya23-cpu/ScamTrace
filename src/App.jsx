import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Activity, ArrowDownRight, ArrowUpRight, Check, Clock3, Crosshair, Download, ExternalLink, Filter, GitBranch, Globe2, LayoutDashboard, Link2, ListTree, Menu, Minus, Pause, Play, Plus, Radio, RotateCcw, Search, ShieldAlert, ShieldCheck, Share2, Shuffle, SkipBack, SkipForward, Sparkles, Target, Users, X, Zap } from 'lucide-react'
import { accounts as baseAccounts, edges as baseEdges, adjacencyFor, bfs, calculateRiskScores, connectedComponents, dfs, networkInsights, shortestPath, simulatePropagation } from './graph'
import './App.css'

const GraphCanvas = lazy(() => import('./GraphCanvas.jsx'))

const navSections = [
  { title: 'WORKSPACE', items: [{ id: 'dashboard', label: 'Overview', icon: LayoutDashboard }, { id: 'explorer', label: 'Network explorer', icon: Share2 }, { id: 'simulator', label: 'Propagation simulator', icon: Radio }, { id: 'lab', label: 'Algorithm lab', icon: GitBranch }, { id: 'clusters', label: 'Cluster analysis', icon: ListTree }, { id: 'risk', label: 'Risk analysis', icon: ShieldAlert }] },
]
const initialStyles = [
  { selector: 'node', style: { width: 31, height: 31, label: 'data(initials)', color: '#fff', 'font-size': 9, 'font-weight': 700, 'text-valign': 'center', 'text-halign': 'center', 'background-color': '#9aabc0', 'border-width': 2, 'border-color': '#fff', 'overlay-opacity': 0, 'transition-property': 'background-color, width, height, opacity', 'transition-duration': 300 } },
  { selector: 'node[type = "Source"]', style: { width: 39, height: 39, 'font-size': 10, 'border-width': 3, 'border-color': '#fff0d9' } },
  { selector: 'node[riskLevel = "Low"]', style: { 'background-color': '#7696b7' } },
  { selector: 'node[riskLevel = "Medium"]', style: { 'background-color': '#d9a044' } },
  { selector: 'node[riskLevel = "High"]', style: { 'background-color': '#dc6e63' } },
  { selector: 'edge', style: { width: 1.4, 'line-color': '#d8e0eb', 'curve-style': 'bezier', opacity: 0.78 } },
  { selector: 'node:selected', style: { 'border-color': '#1e65cc', 'border-width': 4, width: 43, height: 43, 'z-index': 99 } },
]
const componentPalette = ['#2563eb','#10a37f','#ef8c38','#8a63d2','#d64f76']

function makeElements(nodes, links, riskScores) {
  return [...nodes.map((node) => ({ data: { ...node, id: node.id, initials: node.initials, riskScore: riskScores.get(node.id)?.score || 0, riskLevel: riskScores.get(node.id)?.level || 'Low' } })), ...links.map((edge) => ({ data: { ...edge } }))]
}

function App() {
  const [view, setView] = useState('dashboard')
  const [nodes, setNodes] = useState(baseAccounts)
  const [links, setLinks] = useState(baseEdges)
  const [selectedId, setSelectedId] = useState('a1')
  const [search, setSearch] = useState('')
  const [highRiskOnly, setHighRiskOnly] = useState(false)
  const [showMobileNav, setShowMobileNav] = useState(false)
  const [propagation, setPropagation] = useState({ start: 'a1', rounds: [], step: 0, playing: false, seed: 42 })
  const [scenario, setScenario] = useState({ probability: 0.75, speed: 700, seed: 42 })
  const [labMode, setLabMode] = useState('BFS traversal')
  const [labStart, setLabStart] = useState('a1')
  const [labEnd, setLabEnd] = useState('a20')
  const [labResult, setLabResult] = useState(null)
  const [highlightComponent, setHighlightComponent] = useState(null)
  const cyRef = useRef(null)
  const adjacency = useMemo(() => adjacencyFor(nodes, links), [nodes, links])
  const components = useMemo(() => connectedComponents(nodes, adjacency), [nodes, adjacency])
  const riskScores = useMemo(() => calculateRiskScores(nodes, adjacency), [nodes, adjacency])
  const insights = useMemo(() => networkInsights(nodes, links, adjacency, riskScores, components), [nodes, links, adjacency, riskScores, components])
  const selected = nodes.find((node) => node.id === selectedId) || nodes[0]
  const elements = useMemo(() => makeElements(nodes, links, riskScores), [nodes, links, riskScores])
  const filteredAccounts = nodes.filter((node) => `${node.name} ${node.handle}`.toLowerCase().includes(search.toLowerCase()) && (!highRiskOnly || riskScores.get(node.id)?.level === 'High'))

  const reachedRounds = propagation.rounds.slice(0, propagation.step)
  const visited = view === 'simulator' ? reachedRounds.flat() : []
  useEffect(() => {
    const cy = cyRef.current
    if (!cy) return
    cy.batch(() => {
      cy.nodes().removeClass('source visited unvisited component dimmed path-node traversal-node active-step')
      cy.edges().removeClass('path-edge')
      if (view === 'simulator' && propagation.rounds.length) {
        const completed = new Set(visited)
        completed.delete(propagation.start)
        const activeIds = propagation.rounds[propagation.step - 1] || []
        cy.nodes().forEach((node) => {
          if (node.id() === propagation.start) node.addClass('source')
          else if (completed.has(node.id())) node.addClass('visited')
          else node.addClass('unvisited')
        })
        activeIds.forEach((id) => cy.getElementById(id).addClass('active-step'))
      } else if (view === 'clusters' && highlightComponent !== null) {
        const members = new Set(components[highlightComponent] || [])
        cy.nodes().forEach((node) => node.addClass(members.has(node.id()) ? 'component' : 'dimmed'))
      } else if (view === 'lab' && labResult?.type === 'components') {
        const members = new Set(labResult.result.flat())
        cy.nodes().forEach((node) => node.addClass(members.has(node.id()) ? 'component' : 'dimmed'))
      } else if (view === 'lab' && labResult?.type === 'path') {
        const pathSet = new Set(labResult.result)
        cy.nodes().forEach((node) => node.addClass(pathSet.has(node.id()) ? 'path-node' : 'dimmed'))
        labResult.result.slice(1).forEach((id, i) => cy.edges().filter((edge) => (edge.data('source') === labResult.result[i] && edge.data('target') === id) || (edge.data('target') === labResult.result[i] && edge.data('source') === id)).addClass('path-edge'))
      } else if (view === 'lab' && labResult?.type === 'traversal') {
        const members = new Set(labResult.result)
        cy.nodes().forEach((node) => node.addClass(members.has(node.id()) ? 'traversal-node' : 'dimmed'))
      }
    })
  }, [view, propagation.step, propagation.rounds, propagation.start, components, highlightComponent, labResult, visited, elements])

  useEffect(() => {
    if (!propagation.playing) return undefined
    const timer = window.setInterval(() => setPropagation((current) => current.step >= current.rounds.length ? { ...current, playing: false } : { ...current, step: current.step + 1 }), scenario.speed)
    return () => window.clearInterval(timer)
  }, [propagation.playing, scenario.speed])

  useEffect(() => {
    if (view !== 'simulator') setPropagation((current) => current.playing ? { ...current, playing: false } : current)
  }, [view])

  function resetNetwork() {
    setNodes(baseAccounts); setLinks(baseEdges); setSelectedId('a1'); setSearch(''); setHighRiskOnly(false); setLabResult(null); setHighlightComponent(null)
    setPropagation({ start: 'a1', rounds: [], step: 0, playing: false, seed: 42 })
    setScenario({ probability: 0.75, speed: 700, seed: 42 })
    setLabStart('a1'); setLabEnd('a20'); setLabMode('BFS traversal')
    if (cyRef.current?.nodes().length) cyRef.current.layout({ name: 'cose', animate: true, animationDuration: 600, nodeRepulsion: 7000, idealEdgeLength: 80 }).run()
  }
  function runPropagation() {
    const start = adjacency.has(propagation.start) ? propagation.start : adjacency.keys().next().value
    if (!start) {
      setPropagation((current) => ({ ...current, start: '', rounds: [], result: null, step: 0, playing: false }))
      return
    }
    const result = simulatePropagation({ start, adjacency, probability: scenario.probability, seed: scenario.seed })
    setPropagation({ ...propagation, start, rounds: result.rounds, step: 0, playing: false, seed: result.seed, result })
  }
  function executeLab() {
    if (labMode === 'BFS traversal') setLabResult({ type: 'traversal', result: bfs(labStart, adjacency).map((item) => item.id), algo: 'Breadth-first search' })
    if (labMode === 'DFS traversal') setLabResult({ type: 'traversal', result: dfs(labStart, adjacency), algo: 'Depth-first search' })
    if (labMode === 'Shortest path') setLabResult({ type: 'path', result: shortestPath(labStart, labEnd, adjacency), algo: 'Shortest path · BFS' })
    if (labMode === 'Connected components') setLabResult({ type: 'components', result: components, algo: 'Connected components' })
  }
  function selectAccount(id) {
    if (!nodes.some((node) => node.id === id)) return
    setSelectedId(id)
    const target = cyRef.current?.getElementById(id)
    if (target?.length) target.select()
  }
  const title = ({ dashboard: ['Network overview', 'Explore how suspicious messages can move through a simulated social network.'], explorer: ['Network explorer', 'Explore account relationships and inspect the signals behind each connection.'], simulator: ['Propagation simulator', 'Model how a suspicious message travels from account to account.'], lab: ['Algorithm lab', 'Run graph algorithms against the active network and inspect their results.'], clusters: ['Cluster analysis', 'Find and investigate communities connected by suspicious activity.'], risk: ['Risk analysis', 'Assess simulated network influence using account centrality and reachability.'] })[view]

  return (
    <div className="app-shell">
      <aside className={`sidebar ${showMobileNav ? 'sidebar-open' : ''}`}>
        <div className="brand"><div className="brand-mark"><ShieldCheck size={19} strokeWidth={2.4} /></div><div><span className="brand-name">scamtrace</span><span className="brand-caption">THREAT INTELLIGENCE</span></div><button className="close-nav icon-button" onClick={() => setShowMobileNav(false)} aria-label="Close navigation"><X size={18}/></button></div>
        <div className="workspace-picker"><div className="workspace-avatar">N</div><div className="workspace-text"><strong>Northstar Security</strong><span>Simulated workspace</span></div></div>
        <div className="nav-scroll">{navSections.map((section) => <div className="nav-group" key={section.title}><div className="nav-heading">{section.title}</div>{section.items.map(({ id, label, icon: Icon }) => <button key={id} className={`nav-item ${view === id ? 'active' : ''}`} onClick={() => { setView(id); setShowMobileNav(false) }}><Icon size={17}/><span>{label}</span></button>)}</div>)}</div>
        <div className="sidebar-bottom"><div className="upgrade-card"><div className="upgrade-icon"><Sparkles size={15}/></div><strong>Explore propagation</strong><p>Configure BFS on the simulated network.</p><button onClick={() => setView('simulator')}>Open simulator <ArrowDownRight size={14}/></button></div><div className="profile-row"><div className="profile-avatar">ST</div><div className="profile-copy"><strong>ScamTrace analyst</strong><span>Local demo workspace</span></div></div></div>
      </aside>
      {showMobileNav && <button className="nav-scrim" onClick={() => setShowMobileNav(false)} aria-label="Close menu"/>}
      <main className="main-content">
        <header className="topbar"><div className="topbar-left"><button className="mobile-menu icon-button" onClick={() => setShowMobileNav(true)} aria-label="Open navigation"><Menu size={19}/></button><span className="breadcrumb-root">Workspace</span><span className="breadcrumb-slash">/</span><span className="breadcrumb-current">{title[0]}</span></div><div className="topbar-actions"><div className="system-status"><span className="status-dot"/> Simulated dataset</div><div className="top-avatar">ST</div></div></header>
        <div className="page-container"><div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-dot"/> THREAT INTELLIGENCE <span className="eyebrow-divider">/</span> NETWORK ANALYSIS</div><h1>{title[0]}</h1><p>{title[1]}</p></div><div className="heading-actions"><button className="button button-secondary" onClick={resetNetwork}><RotateCcw size={15}/> Reset network</button><button className="button button-primary" disabled={!nodes.length} onClick={() => { setView('simulator'); runPropagation() }}><Activity size={15}/> Run analysis</button></div></div>
          <Suspense fallback={<div className="panel graph-loading" role="status">Loading network visualization…</div>}>
          {view === 'dashboard' && <Dashboard nodes={nodes} links={links} adjacency={adjacency} components={components} riskScores={riskScores} insights={insights} setView={setView} setLabMode={setLabMode} elements={elements} styles={initialStyles} cyRef={cyRef} selectedId={selectedId} setSelectedId={setSelectedId} />}
          {view === 'explorer' && <Explorer nodes={nodes} links={links} elements={elements} styles={initialStyles} cyRef={cyRef} selected={selected} selectedId={selectedId} selectAccount={selectAccount} search={search} setSearch={setSearch} filteredAccounts={filteredAccounts} riskScores={riskScores} highRiskOnly={highRiskOnly} setHighRiskOnly={setHighRiskOnly} onZoom={(n) => cyRef.current?.zoom({ level: cyRef.current.zoom() + n, renderedPosition: { x: cyRef.current.width() / 2, y: cyRef.current.height() / 2 } })}/>}
          {view === 'simulator' && <Simulator nodes={nodes} links={links} elements={elements} styles={initialStyles} cyRef={cyRef} propagation={propagation} setPropagation={setPropagation} scenario={scenario} setScenario={setScenario} runPropagation={runPropagation} adjacency={adjacency} visited={visited} selectAccount={selectAccount}/>}
          {view === 'lab' && <AlgorithmLab nodes={nodes} links={links} elements={elements} styles={initialStyles} cyRef={cyRef} mode={labMode} setMode={(m) => { setLabMode(m); setLabResult(null) }} start={labStart} setStart={setLabStart} end={labEnd} setEnd={setLabEnd} result={labResult} execute={executeLab} adjacency={adjacency}/>}
          {view === 'clusters' && <Clusters nodes={nodes} links={links} components={components} elements={elements} styles={initialStyles} cyRef={cyRef} selected={highlightComponent} setSelected={setHighlightComponent} />}
          {view === 'risk' && <RiskAnalysis nodes={nodes} links={links} components={components} riskScores={riskScores} insights={insights} setView={setView} setSelectedId={setSelectedId}/>}
          </Suspense>
          <footer className="page-footer"><span>ScamTrace <span className="footer-dot">·</span> Network intelligence platform</span><span>Simulated network data</span></footer>
        </div>
      </main>
    </div>
  )
}

function MetricCard({ label, value, icon: Icon, tone, trend, note }) { return <div className="metric-card"><div className="metric-top"><span>{label}</span><span className={`metric-icon ${tone}`}><Icon size={17}/></span></div><div className="metric-value-row"><strong>{value}</strong>{trend && <span className="trend"><ArrowUpRight size={13}/>{trend}</span>}</div><div className="metric-note">{note}</div></div> }

function EmptyNotice({ title, detail }) {
  return <div className="panel empty-notice"><div className="result-empty-icon"><Share2 size={20}/></div><strong>{title}</strong><span>{detail}</span></div>
}

function Dashboard({ nodes, links, adjacency, components, riskScores, insights, setView, setLabMode, elements, styles, cyRef, selectedId, setSelectedId }) {
  const mostConnected = insights.mostConnected
  const averageDegree = nodes.length ? (2 * links.length / nodes.length).toFixed(1) : '0.0'
  const density = nodes.length > 1 ? (2 * links.length / (nodes.length * (nodes.length - 1)) * 100).toFixed(1) : '0.0'
  const reachable = bfs('a1', adjacency).length
  return <><div className="metric-grid"><MetricCard label="Total accounts" value={nodes.length} icon={Users} tone="blue" note="Simulated accounts"/><MetricCard label="Connections" value={links.length} icon={Link2} tone="purple" note="Undirected graph edges"/><MetricCard label="Connected components" value={components.length} icon={GitBranch} tone="orange" note="Computed from graph"/><MetricCard label="Reachable accounts" value={reachable} icon={Crosshair} tone="green" note="BFS from the source"/></div>
    <div className="dashboard-risk-legend"><strong>NODE RISK</strong><RiskLegend compact/><span>Graph influence only · not proof of fraud</span></div>
    <div className="dashboard-grid"><section className="panel graph-panel"><div className="panel-header"><div><h2>Propagation network</h2><p>Simulated accounts and connections · layout is interactive</p></div><button className="text-action" onClick={() => setView('explorer')}>Explore network <ArrowDownRight size={14}/></button></div><div className="graph-wrap dashboard-graph"><GraphCanvas elements={elements} styles={styles} cyRef={cyRef} selectedId={selectedId} onSelect={setSelectedId}/><div className="graph-toolbar"><span className="graph-live"><i/> DEMO NETWORK</span><span>{nodes.length} accounts <b>·</b> {links.length} connections</span></div></div><div className="legend-row"><span><i className="legend-dot source-dot"/> Source account</span><span><i className="legend-dot visited-dot"/> Amplifier</span><span><i className="legend-line"/> Share event</span><button className="legend-expand" onClick={() => setView('explorer')}>Open full view <ExternalLink size={13}/></button></div></section>
      <section className="panel activity-panel"><div className="panel-header"><div><h2>Network structure</h2><p>Metrics computed from current graph</p></div><span className="version-chip">DERIVED</span></div><div className="structure-metrics"><div><span>Average connections per account</span><strong>{averageDegree}</strong></div><div><span>Graph density</span><strong>{density}<small>%</small></strong></div><div><span>Largest component</span><strong>{Math.max(0,...components.map((group)=>group.length))}<small> accounts</small></strong></div></div><div className="activity-divider"/><button className="central-account" onClick={() => { setView('explorer'); setSelectedId(mostConnected?.id || 'a1') }}><span className="central-avatar">{mostConnected?.initials}</span><span><small>HIGHEST DEGREE</small><strong>{mostConnected?.name}</strong><em>{adjacency.get(mostConnected?.id)?.length || 0} direct connections</em></span><ArrowDownRight size={15}/></button></section></div>
    <div className="bottom-grid"><section className="panel algo-panel"><div className="panel-header"><div><h2>Algorithm overview</h2><p>Graph methods powering your analysis</p></div><span className="version-chip">4 METHODS</span></div><div className="algo-list"><AlgoRow icon={Share2} name="Breadth-first search" detail="Propagation & reachability" color="blue" onClick={() => { setLabMode('BFS traversal'); setView('lab') }}/><AlgoRow icon={GitBranch} name="Depth-first search" detail="Deep network traversal" color="purple" onClick={() => { setLabMode('DFS traversal'); setView('lab') }}/><AlgoRow icon={Target} name="Shortest path" detail="Fastest connection route" color="green" onClick={() => { setLabMode('Shortest path'); setView('lab') }}/><AlgoRow icon={ListTree} name="Connected components" detail={`${components.length} groups detected`} color="orange" onClick={() => setView('clusters')}/></div></section><section className="panel source-panel"><div className="panel-header"><div><h2>Propagation source</h2><p>Starting node used for reachability metrics</p></div><span className="version-chip">SIMULATED</span></div><div className="source-profile"><div className="source-avatar">{nodes[0]?.initials}</div><div><strong>{nodes[0]?.name}</strong><span>{nodes[0]?.handle} · {adjacency.get(nodes[0]?.id)?.length || 0} direct connections</span></div><button className="source-open" onClick={() => { setView('explorer'); setSelectedId(nodes[0]?.id || 'a1') }} aria-label="View source account"><ArrowDownRight size={15}/></button></div><div className="source-stats"><div><strong>{reachable}</strong><span>Reachable accounts</span></div><div><strong>{adjacency.get(nodes[0]?.id)?.length || 0}</strong><span>Direct connections</span></div><div><strong>{components.find((group)=>group.includes(nodes[0]?.id))?.length || 0}</strong><span>Component size</span></div></div><div className="source-foot"><span>Metadata is simulated</span><span>Graph-derived reach</span></div></section></div>
    <section className="panel high-risk-panel"><div className="panel-header"><div><h2>Highest network risk</h2><p>Graph influence scores · simulated risk, not fraud findings</p></div><button className="text-action" onClick={() => setView('risk')}>Full risk analysis <ArrowDownRight size={14}/></button></div><div className="high-risk-list">{[...nodes].sort((a,b)=>riskScores.get(b.id).score-riskScores.get(a.id).score).slice(0,5).map((account)=>{const risk=riskScores.get(account.id);return <button key={account.id} className="high-risk-row" onClick={()=>{setSelectedId(account.id);setView('explorer')}}><span className="table-avatar">{account.initials}</span><span className="high-risk-account"><strong>{account.name}</strong><small>{risk.degree} connections · {risk.reachable} reachable</small></span><span className={`risk-score-chip ${risk.level.toLowerCase()}`}>{risk.score}</span><span className={`risk-pill ${risk.level.toLowerCase()}`}><span/>{risk.level}</span></button>})}</div></section>
  </>
}

function AlgoRow({ icon: Icon, name, detail, color, onClick }) { return <button className="algo-row" onClick={onClick}><span className={`algo-icon ${color}`}><Icon size={15}/></span><span className="algo-copy"><strong>{name}</strong><span>{detail}</span></span><span className="algo-enabled"><Check size={12}/> Active</span><ArrowDownRight size={15} className="algo-arrow"/></button> }

function Explorer({ nodes, links, elements, styles, cyRef, selected, selectedId, selectAccount, search, setSearch, filteredAccounts, riskScores, highRiskOnly, setHighRiskOnly, onZoom }) {
  const [sortRisk, setSortRisk] = useState(true)
  if (!selected) return <EmptyNotice title="No accounts to explore" detail="Add accounts to the simulated network to inspect their connections."/>
  const score = riskScores.get(selected.id)
  const displayedAccounts = sortRisk ? [...filteredAccounts].sort((a, b) => riskScores.get(b.id).score - riskScores.get(a.id).score) : filteredAccounts
  const direct = adjacencyFor(nodes, links).get(selected.id) || []
  return <div className="explorer-layout"><section className="panel explorer-panel"><div className="explorer-toolbar"><div className="explorer-search"><Search size={15}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search accounts..."/></div><button className={`button button-secondary compact ${highRiskOnly ? 'filter-active' : ''}`} onClick={() => setHighRiskOnly(!highRiskOnly)}><Filter size={14}/>{highRiskOnly ? 'High risk' : 'Filters'}<span className="filter-count">{highRiskOnly ? '1' : '0'}</span></button><button className="button button-secondary compact" onClick={() => cyRef.current?.fit(undefined, 40)}><Crosshair size={14}/> Fit view</button><div className="tool-separator"/><button className="map-zoom icon-button" onClick={() => onZoom(0.15)} aria-label="Zoom in"><Plus size={15}/></button><button className="map-zoom icon-button" onClick={() => onZoom(-0.15)} aria-label="Zoom out"><Minus size={15}/></button></div><div className="explorer-graph"><GraphCanvas elements={elements} styles={styles} cyRef={cyRef} selectedId={selectedId} onSelect={selectAccount}/><div className="map-hint"><Shuffle size={13}/> Drag to rearrange <span>·</span> Scroll to zoom</div><div className="graph-legend risk-legend"><span><i className="legend-dot" style={{background:'#dc6e63'}}/> High</span><span><i className="legend-dot" style={{background:'#d9a044'}}/> Medium</span><span><i className="legend-dot" style={{background:'#7696b7'}}/> Low network risk</span></div></div><div className="explorer-footer"><span>{nodes.length} accounts <b>·</b> {links.length} connections</span><span><i className="live-indicator"/> Simulated graph</span></div></section>
    <aside className="panel detail-panel"><div className="detail-head"><div><span className="detail-label">SIMULATED ACCOUNT PROFILE</span></div><div className="detail-profile"><div className={`detail-avatar ${selected.id === 'a1' ? 'is-source' : ''}`}>{selected.initials}</div><h2>{selected.name}</h2><p>{selected.handle}</p><span className={`risk-pill ${score.level.toLowerCase()}`}><span/> {score.level.toUpperCase()} NETWORK RISK · {score.score}/100</span></div><div className="risk-explanation">{score.explanation}</div></div><div className="detail-section"><div className="detail-section-title">SAMPLE PROFILE DATA</div><DetailField icon={Globe2} label="Location" value={selected.region}/><DetailField icon={Clock3} label="Account created" value={selected.joined}/><DetailField icon={Users} label="Followers" value={selected.followers}/></div><div className="detail-section"><div className="detail-section-title">GRAPH ACTIVITY</div><div className="activity-stats"><div><span>Connections</span><strong>{score.degree}</strong></div><div><span>Reachable</span><strong>{score.reachable + 1}</strong></div></div><div className="connection-list-title">DIRECT CONNECTIONS <span>{direct.length}</span></div><div className="connections-list">{direct.slice(0,5).map((id) => { const account = nodes.find((n) => n.id === id); return <button key={id} className="connection-item" onClick={() => selectAccount(id)}><span className="connection-avatar">{account.initials}</span><span><strong>{account.name}</strong><small>{account.handle}</small></span><ArrowDownRight size={13}/></button> })}</div></div><button className="button button-secondary detail-action" onClick={() => selectAccount('a1')}><Target size={14}/> Trace to source account</button></aside>
    <section className="panel accounts-panel"><div className="panel-header"><div><h2>Accounts in this network</h2><p>Profiles are simulated · scores are computed from the graph</p></div><div className="accounts-tools"><label>Sort<select value={sortRisk ? 'risk' : 'name'} onChange={(event) => setSortRisk(event.target.value === 'risk')}><option value="risk">Risk score</option><option value="name">Account name</option></select></label><span className="count-chip">{displayedAccounts.length} accounts</span></div></div><div className="table-scroll"><table><thead><tr><th>ACCOUNT</th><th>TYPE</th><th>RISK SCORE</th><th>FOLLOWERS</th><th>CONNECTIONS</th><th/></tr></thead><tbody>{displayedAccounts.map((account) => { const risk = riskScores.get(account.id); return <tr className={selectedId === account.id ? 'row-selected' : ''} key={account.id} onClick={() => selectAccount(account.id)}><td><span className="table-avatar">{account.initials}</span><span className="table-account"><strong>{account.name}</strong><small>{account.handle}</small></span></td><td>{account.type}</td><td><span className={`risk-score-chip ${risk.level.toLowerCase()}`}>{risk.score}</span><span className={`risk-pill ${risk.level.toLowerCase()}`}><span/>{risk.level}</span></td><td>{account.followers}</td><td>{risk.degree}</td><td><ArrowDownRight size={14}/></td></tr> })}</tbody></table></div></section></div>
}

function DetailField({ icon: Icon, label, value }) { return <div className="detail-field"><Icon size={14}/><span>{label}</span><strong>{value}</strong></div> }

function Simulator({ nodes, elements, styles, cyRef, propagation, setPropagation, scenario, setScenario, runPropagation, visited, selectAccount }) {
  const rounds = propagation.rounds
  const reached = new Set(visited)
  const unreached = nodes.length - reached.size
  const activeLevel = Math.max(0, propagation.step - 1)
  const visibleAccounts = rounds.slice(0, propagation.step).flatMap((ids, level) => ids.map((id) => ({ id, level })))
  function updateScenario(key, value) {
    setScenario((current) => ({ ...current, [key]: value }))
    if (key !== 'speed') setPropagation((current) => ({ ...current, rounds: [], result: null, step: 0, playing: false }))
  }
  return <div className="simulation-layout"><div className="simulation-main">
    <section className="panel scenario-panel"><div className="panel-header"><div><h2>Propagation scenario</h2><p>Configure transmission probability and repeatable runs</p></div><span className="version-chip">SEEDED SIMULATION</span></div><div className="scenario-controls">
      <label>Source account<select disabled={!nodes.length} value={nodes.some((node) => node.id === propagation.start) ? propagation.start : nodes[0]?.id || ''} onChange={(event) => setPropagation((current) => ({ ...current, start: event.target.value, rounds: [], result: null, step: 0, playing: false }))}>{nodes.map((node) => <option key={node.id} value={node.id}>{node.name} · {node.handle}</option>)}</select></label>
      <label className="range-control">Propagation probability <strong>{Math.round(scenario.probability * 100)}%</strong><input type="range" min="0" max="1" step="0.05" value={scenario.probability} onChange={(event) => updateScenario('probability', Number(event.target.value))}/><small>Chance an unvisited neighbor receives the message</small></label>
      <label className="range-control">Simulation speed <strong>{scenario.speed < 400 ? 'Fast' : scenario.speed < 850 ? 'Normal' : 'Slow'}</strong><input type="range" min="150" max="1200" step="50" value={1350 - scenario.speed} onChange={(event) => updateScenario('speed', 1350 - Number(event.target.value))}/><small>Playback interval: {scenario.speed} ms per hop</small></label>
      <label>Random seed<input type="number" min="0" max="4294967295" value={scenario.seed} onChange={(event) => updateScenario('seed', Number(event.target.value) >>> 0)}/></label>
      <button className="button button-primary" onClick={runPropagation} disabled={!nodes.length}><Play size={14} fill="currentColor"/> Run seeded scenario</button>
    </div></section>
    <section className="panel sim-graph-panel"><div className="panel-header"><div><h2>Propagation map</h2><p>{rounds.length ? `Round ${Math.min(propagation.step, rounds.length)} of ${rounds.length} · seed ${propagation.seed}` : 'Run the scenario to visualize probabilistic spread'}</p></div><ScenarioLegend rounds={rounds}/></div><div className="sim-graph"><GraphCanvas elements={elements} styles={styles} cyRef={cyRef} selectedId={null} onSelect={selectAccount}/><div className="sim-graph-controls"><button className="map-zoom icon-button" onClick={() => cyRef.current?.fit(undefined, 35)} aria-label="Fit graph"><Crosshair size={14}/></button></div></div><div className="playback-bar"><div className="playback-time"><span>{rounds.length ? `${reached.size} reached · ${unreached} not reached` : 'Ready to simulate'}</span><span>{rounds.length ? `Hop level ${activeLevel}` : '—'}</span></div><div className="progress-track"><div style={{ width: `${nodes.length ? reached.size / nodes.length * 100 : 0}%` }}/></div><div className="playback-actions"><button className="playback-icon" disabled={!rounds.length} onClick={() => setPropagation({ ...propagation, step: 0, playing: false })} aria-label="Reset playback"><SkipBack size={15}/></button><button className="playback-icon" disabled={!rounds.length || propagation.step >= rounds.length} onClick={() => setPropagation({ ...propagation, playing: !propagation.playing })} aria-label={propagation.playing ? 'Pause' : 'Play'}>{propagation.playing ? <Pause size={15}/> : <Play size={15}/>}</button><button className="playback-icon" disabled={!rounds.length || propagation.step >= rounds.length} onClick={() => setPropagation({ ...propagation, step: Math.min(rounds.length, propagation.step + 1), playing: false })} aria-label="Step forward"><SkipForward size={15}/></button><span className="playback-spacer"/><span className="algorithm-tag"><Zap size={12}/> BFS rounds · {Math.round(scenario.probability * 100)}% probability</span></div></div></section>
  </div><aside className="simulation-side"><section className="panel sim-summary"><div className="panel-header"><div><h2>Scenario results</h2><p>Seeded simulation metrics</p></div><span className="live-pill">{rounds.length ? 'COMPLETE' : 'READY'}</span></div><div className="sim-metrics"><div><span>Accounts reached</span><strong>{reached.size}<small> / {nodes.length}</small></strong></div><div><span>Not reached</span><strong>{unreached}<small> accounts</small></strong></div><div><span>Rounds reached</span><strong>{propagation.step}<small> / {rounds.length}</small></strong></div><div><span>Reached share</span><strong>{nodes.length ? Math.round(reached.size / nodes.length * 100) : 0}<small>%</small></strong></div></div></section><section className="panel reached-panel"><div className="panel-header"><div><h2>Propagation timeline</h2><p>Accounts by BFS hop level</p></div><span className="count-chip">{reached.size} reached</span></div><div className="timeline-list">{visibleAccounts.length ? visibleAccounts.map(({ id, level }) => { const node = nodes.find((account) => account.id === id); return <div className="timeline-item" key={id}><div className={`timeline-avatar ${level === 0 ? 'timeline-source' : ''}`}>{node.initials}</div><div className="timeline-copy"><strong>{node.name}</strong><span>{level === 0 ? 'Source account' : `Discovered at hop ${level}`}</span></div><span className={`hop-badge ${level === 0 ? 'hop-zero' : ''}`}>{level === 0 ? 'SOURCE' : `HOP ${level}`}</span></div> }) : <div className="timeline-empty"><div className="timeline-empty-icon"><Radio size={20}/></div><strong>Waiting for simulation</strong><span>Set probability and seed, then run to see accounts appear hop by hop.</span></div>}</div></section><div className="bfs-note"><div><Zap size={14}/><strong>Reproducible runs</strong></div><p>The same source, probability, and random seed produce the same propagation rounds on this graph.</p></div></aside></div>
}

function downloadResult(result, nodes) {
  if (!result) return
  const csvCell = (value) => `"${String(value).replaceAll('"', '""')}"`
  const lines = result.type === 'components'
    ? ['component,account_id,account_name', ...result.result.flatMap((group, index) => group.map((id) => {
      const account = nodes.find((node) => node.id === id)
      return [csvCell(index + 1), csvCell(id), csvCell(account?.name || '')].join(',')
    }))]
    : ['position,account_id,account_name', ...result.result.map((id, index) => {
      const account = nodes.find((node) => node.id === id)
      return [csvCell(index + 1), csvCell(id), csvCell(account?.name || '')].join(',')
    })]
  const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }))
  const link = document.createElement('a'); link.href = url; link.download = 'scamtrace-algorithm-results.csv'; link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function AlgorithmLab({ nodes, links, elements, styles, cyRef, mode, setMode, start, setStart, end, setEnd, result, execute, adjacency }) {
  const modes = ['BFS traversal','DFS traversal','Shortest path','Connected components']
  return <div className="lab-layout"><section className="lab-main"><section className="panel lab-config"><div className="panel-header"><div><h2>Configure algorithm</h2><p>Choose a method and set its parameters</p></div><span className="algorithm-tag"><GitBranch size={12}/> GRAPH ALGORITHM</span></div><div className="lab-form"><label>Algorithm<select value={mode} onChange={(event) => setMode(event.target.value)}>{modes.map((item) => <option key={item}>{item}</option>)}</select></label>{mode !== 'Connected components' && <><label>Start account<select value={start} onChange={(event) => setStart(event.target.value)}>{nodes.map((node) => <option key={node.id} value={node.id}>{node.name} · {node.handle}</option>)}</select></label>{mode === 'Shortest path' && <label>Destination<select value={end} onChange={(event) => setEnd(event.target.value)}>{nodes.map((node) => <option key={node.id} value={node.id}>{node.name} · {node.handle}</option>)}</select></label>}</>}{mode !== 'Connected components' && <button className="button button-primary run-algo" onClick={execute}><Play size={13} fill="currentColor"/> Run algorithm</button>}{mode === 'Connected components' && <button className="button button-primary run-algo" onClick={execute}><Play size={13} fill="currentColor"/> Detect components</button>}</div></section><section className="panel lab-graph"><div className="panel-header"><div><h2>Network visualization</h2><p>{result ? `${result.algo} · highlighted result` : 'Algorithm results will be highlighted on the graph'}</p></div><span className="graph-live"><i/> {result ? 'RESULT READY' : 'READY'}</span></div><div className="lab-graph-canvas"><GraphCanvas elements={elements} styles={styles} cyRef={cyRef} selectedId={null}/></div><div className="lab-graph-foot"><span>Nodes <strong>{nodes.length}</strong></span><span>Edges <strong>{links.length}</strong></span><span>Components <strong>{connectedComponents(nodes,adjacency).length}</strong></span></div></section></section><aside className="lab-results"><section className="panel result-panel"><div className="panel-header"><div><h2>Algorithm results</h2><p>{result ? result.algo : 'Awaiting algorithm run'}</p></div><button className="icon-button" aria-label="Export results" disabled={!result} onClick={() => downloadResult(result, nodes)}><Download size={15}/></button></div>{!result ? <div className="result-empty"><div className="result-empty-icon"><GitBranch size={21}/></div><strong>No results yet</strong><span>Configure and run an algorithm to see the traversal output here.</span></div> : <ResultContent result={result} nodes={nodes} adjacency={adjacency}/>}</section><div className="algorithm-explainer"><div className="explainer-heading"><span><Sparkles size={15}/></span><strong>What this tells you</strong></div><p>{result?.type === 'path' ? `The shortest route connects ${result.result.length} accounts across ${Math.max(0,result.result.length-1)} hops. BFS guarantees the fewest edges in an unweighted network.` : result?.type === 'components' ? `The network separates into ${result.result.length} connected groups. Accounts in the same group can all reach one another.` : result ? `${result.result.length} accounts are reachable from ${nodes.find((n) => n.id === start)?.name}. BFS explores connections level by level, while DFS follows one branch as deeply as possible.` : 'Graph algorithms reveal how information moves between accounts. Run BFS to measure reach, DFS to map branches, or shortest path to trace a direct route.'}</p></div></aside></div>
}

function ResultContent({ result, nodes, adjacency }) {
  if (result.type === 'components') return result.result.length ? <div className="result-components">{result.result.map((component, index) => <div className="result-component" key={index}><div className="result-component-head"><span className="component-swatch" style={{background: componentPalette[index%componentPalette.length]}}/>Component {index+1}<span>{component.length} members</span></div><div className="component-members">{component.map((id) => <span key={id}>{nodes.find((n) => n.id === id)?.initials}</span>)}</div></div>)}</div> : <EmptyNotice title="No components found" detail="The network has no accounts to group."/>
  if (!result.result.length) return <div className="result-empty"><strong>{result.type === 'path' ? 'No route found' : 'No accounts to traverse'}</strong><span>{result.type === 'path' ? 'These accounts may be in separate connected components.' : 'The selected network is empty or the start account is unavailable.'}</span></div>
  return <><div className="result-summary"><span>{result.type === 'path' ? 'ACCOUNTS IN ROUTE' : 'ACCOUNTS VISITED'}</span><strong>{result.result.length}<small> / {nodes.length}</small></strong><div className="result-summary-track"><i style={{width:`${nodes.length ? result.result.length/nodes.length*100 : 0}%`}}/></div></div><div className="result-order-title">{result.type === 'path' ? 'SHORTEST PATH' : 'TRAVERSAL ORDER'}<span>{result.type === 'path' ? `${result.result.length-1} hops` : `${result.result.length} nodes`}</span></div><div className="result-order">{result.result.map((id,index) => { const node = nodes.find((n) => n.id === id); if (!node) return null; return <div className="result-order-row" key={id}><span className={`order-index ${index===0?'first':''}`}>{String(index+1).padStart(2,'0')}</span><span className={`order-avatar ${id==='a1'?'order-source':''}`}>{node.initials}</span><span className="order-name">{node.name}</span>{result.type==='path' && <span className="order-hop">{index===0?'START':`${index} hop`}</span>}</div> })}</div></>
}

function RiskLegend({ compact = false }) {
  return <div className={`risk-legend-items ${compact ? 'compact' : ''}`}><span><i className="risk-legend-dot high"/>High</span><span><i className="risk-legend-dot medium"/>Medium</span><span><i className="risk-legend-dot low"/>Low</span></div>
}

function ScenarioLegend({ rounds }) {
  if (!rounds.length) return <RiskLegend compact/>
  return <div className="sim-legend"><span><i className="legend-dot source-dot"/>Source</span><span><i className="legend-dot visited-dot"/>Reached</span><span><i className="legend-dot" style={{ background: '#b8c5d6' }}/>Not reached</span></div>
}

function RiskAnalysis({ nodes, links, components, riskScores, insights, setView, setSelectedId }) {
  const [sortBy, setSortBy] = useState('score')
  if (!nodes.length) return <EmptyNotice title="No risk scores available" detail="Risk analysis needs at least one account in the graph."/>
  const scored = nodes.map((account) => ({ account, risk: riskScores.get(account.id) }))
  scored.sort((a, b) => sortBy === 'degree' ? b.risk.degree - a.risk.degree : sortBy === 'reach' ? b.risk.reachable - a.risk.reachable : b.risk.score - a.risk.score)
  const highCount = scored.filter(({ risk }) => risk.level === 'High').length
  const mediumCount = scored.filter(({ risk }) => risk.level === 'Medium').length
  const bridges = scored.filter(({ risk }) => risk.isBridge)
  return <div className="risk-analysis-page"><div className="risk-summary-grid"><MetricCard label="High network risk" value={highCount} icon={ShieldAlert} tone="orange" note="Influence score 85–100"/><MetricCard label="Medium network risk" value={mediumCount} icon={Activity} tone="purple" note="Influence score 72–84"/><MetricCard label="Bridge accounts" value={bridges.length} icon={GitBranch} tone="blue" note="Articulation points in graph"/><MetricCard label="Network density" value={`${(insights.density * 100).toFixed(1)}%`} icon={Share2} tone="green" note={`${nodes.length} accounts · ${links.length} connections`}/></div>
    <div className="intelligence-grid"><section className="panel intelligence-panel"><div className="panel-header"><div><h2>Network intelligence</h2><p>Insights calculated from current graph structure</p></div><span className="version-chip">GRAPH-DERIVED</span></div><div className="insight-cards"><InsightCard icon={Sparkles} label="Most influential" account={insights.mostInfluential} detail={`${riskScores.get(insights.mostInfluential?.id)?.score ?? 0}/100 combined network risk score`}/><InsightCard icon={Link2} label="Most connected" account={insights.mostConnected} detail={`${riskScores.get(insights.mostConnected?.id)?.degree ?? 0} direct connections`}/><InsightCard icon={Users} label="Largest component" detail={`${insights.largestComponent.length} accounts · ${components.length} total component${components.length === 1 ? '' : 's'}`}/><InsightCard icon={Crosshair} label="Propagation reach" detail={`${insights.propagationReach} reachable accounts · ${insights.propagationDepth} hops from the highest scoring account`}/></div><div className="bridge-insight"><div className="explainer-heading"><span><GitBranch size={15}/></span><strong>Bridge-like accounts</strong></div>{bridges.length ? <p>{bridges.map(({ account }) => account.name).join(', ')} connect otherwise separate parts of the network. Removing one would increase the component count.</p> : <p>No articulation points were found. Shortest-path betweenness still contributes to each account’s score as a softer measure of bridge-like importance.</p>}</div></section>
      <section className="panel vulnerable-panel"><div className="panel-header"><div><h2>Vulnerable propagation paths</h2><p>Shortest routes from the top-scoring account to influential nodes</p></div><span className="version-chip">BFS PATHS</span></div><div className="vulnerable-paths">{insights.vulnerablePaths.map(({ source, target, path }) => <div className="vulnerable-path" key={target}><div className="path-endpoints"><strong>{nodes.find((n) => n.id === source)?.name}</strong><ArrowDownRight size={13}/><strong>{nodes.find((n) => n.id === target)?.name}</strong><span>{Math.max(0, path.length - 1)} hops</span></div><div className="path-nodes">{path.map((id) => <span key={id} title={nodes.find((n) => n.id === id)?.name}>{nodes.find((n) => n.id === id)?.initials}</span>)}</div></div>)}</div><div className="risk-disclaimer">Risk scores describe simulated reach and graph position. They do not establish malicious intent or prove fraud.</div></section></div>
    <section className="panel risk-table-panel"><div className="panel-header"><div><h2>Account risk register</h2><p>Transparent scores with graph-derived explanations</p></div><div className="accounts-tools"><label>Sort<select value={sortBy} onChange={(event) => setSortBy(event.target.value)}><option value="score">Risk score</option><option value="degree">Connections</option><option value="reach">Reachability</option></select></label><RiskLegend compact/></div></div><div className="table-scroll"><table><thead><tr><th>ACCOUNT</th><th>SCORE</th><th>CLASSIFICATION</th><th>DIRECT CONNECTIONS</th><th>REACHABLE</th><th>WHY THIS SCORE</th><th/></tr></thead><tbody>{scored.map(({ account, risk }) => <tr key={account.id} onClick={() => { setSelectedId(account.id); setView('explorer') }}><td><span className="table-avatar">{account.initials}</span><span className="table-account"><strong>{account.name}</strong><small>{account.handle}</small></span></td><td><span className={`risk-score-chip ${risk.level.toLowerCase()}`}>{risk.score}</span></td><td><span className={`risk-pill ${risk.level.toLowerCase()}`}><span/>{risk.level}</span></td><td>{risk.degree}</td><td>{risk.reachable}</td><td className="risk-reason-cell">{risk.explanation}</td><td><ArrowDownRight size={14}/></td></tr>)}</tbody></table></div></section></div>
}

function InsightCard({ icon: Icon, label, account, detail }) {
  return <div className="insight-card"><span className="insight-icon"><Icon size={15}/></span><div><small>{label}</small>{account && <strong>{account.name}</strong>}<span>{detail}</span></div></div>
}

function Clusters({ nodes, links, components, elements, styles, cyRef, selected, setSelected }) {
  if (!nodes.length) return <EmptyNotice title="No accounts to group" detail="Connected components will appear here when the network contains accounts."/>
  return <><div className="cluster-topline"><div className="cluster-summary-cards"><div className="panel cluster-stat"><span>CONNECTED GROUPS</span><strong>{components.length}</strong><small>Distinct network components</small></div><div className="panel cluster-stat"><span>ACCOUNTS ANALYZED</span><strong>{nodes.length}</strong><small>Across {links.length} simulated connections</small></div><div className="panel cluster-stat"><span>LARGEST COMPONENT</span><strong>{Math.max(...components.map((c) => c.length))}<small> members</small></strong><small>{Math.round(Math.max(...components.map((c) => c.length))/nodes.length*100)}% of the network</small></div></div><div className="cluster-insight"><span><Sparkles size={16}/></span><div><strong>Network insight</strong><p>The graph contains {components.length} connected {components.length === 1 ? 'group' : 'groups'}. Accounts within each group can reach one another through the graph.</p></div></div></div><div className="cluster-layout"><section className="panel cluster-graph-panel"><div className="panel-header"><div><h2>Component map</h2><p>{selected === null ? 'Select a group to highlight its members' : `Highlighting component ${selected+1} of ${components.length}`}</p></div><button className="button button-secondary compact" onClick={() => setSelected(null)}>Clear highlight</button></div><div className="cluster-graph"><GraphCanvas elements={elements} styles={styles} cyRef={cyRef} selectedId={null}/></div><div className="cluster-legend">{components.map((component,index) => <button key={index} onClick={() => setSelected(selected===index ? null : index)} className={selected===index?'cluster-legend-selected':''}><i style={{background:componentPalette[index%componentPalette.length]}}/>Component {index+1}<span>{component.length}</span></button>)}</div></section><section className="cluster-list"><div className="cluster-list-heading"><h2>Detected groups</h2><span>{components.length} groups</span></div>{components.map((component,index) => <button key={index} className={`panel cluster-card ${selected===index?'cluster-card-active':''}`} onClick={() => setSelected(selected===index?null:index)}><div className="cluster-card-top"><span className="cluster-color" style={{background:componentPalette[index%componentPalette.length]}}/><div><strong>Component {index+1}</strong><span>{component.length} accounts · {component.length===nodes.length?'All accounts connected':'Connected group'}</span></div><ArrowDownRight size={15}/></div><div className="cluster-avatars">{component.slice(0,8).map((id) => { const n=nodes.find((account)=>account.id===id); return <span key={id} title={n.name}>{n.initials}</span> })}{component.length>8&&<small>+{component.length-8}</small>}</div><div className="cluster-card-footer"><span>Coverage</span><span>{Math.round(component.length/nodes.length*100)}%</span></div><div className="cluster-progress"><i style={{width:`${component.length/nodes.length*100}%`,background:componentPalette[index%componentPalette.length]}}/></div></button>)}</section></div></>
}

export default App
