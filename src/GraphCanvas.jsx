import CytoscapeComponent from 'react-cytoscapejs'
import { useEffect, useRef } from 'react'

export default function GraphCanvas({ elements, styles, cyRef, selectedId, onSelect, className = '', mini = false }) {
  const instanceRef = useRef(null)
  useEffect(() => () => {
    if (cyRef.current === instanceRef.current) cyRef.current = null
  }, [cyRef])
  return (
    <div className={`graph-frame ${mini ? 'graph-mini' : ''} ${className}`}>
      <div className="sr-only" aria-live="polite">Interactive network with {elements.filter((element) => !element.data.source).length} accounts and {elements.filter((element) => element.data.source).length} connections.</div>
      {elements.length === 0 ? (
        <div className="graph-empty">No accounts in this network yet.</div>
      ) : (
        <CytoscapeComponent
          elements={elements}
          stylesheet={[
            ...styles,
            { selector: 'node.source', style: { 'background-color': '#ed6258', width: 43, height: 43, 'border-color': '#ffe2df', 'border-width': 4, 'z-index': 30 } },
            { selector: 'node.visited', style: { 'background-color': '#2eaa82', width: 35, height: 35, 'border-color': '#d6f6e9', 'border-width': 3 } },
            { selector: 'node.traversal-node', style: { 'background-color': '#4082dc', width: 37, height: 37, 'border-color': '#dceaff', 'border-width': 3 } },
            { selector: 'node.unvisited', style: { 'background-color': '#b8c5d6', opacity: 0.65 } },
            { selector: 'node.active-step', style: { 'background-color': '#f0a940', width: 46, height: 46, 'border-color': '#fff0d2', 'border-width': 4 } },
            { selector: 'edge:active', style: { 'line-color': '#2eaa82', width: 2.5 } },
            { selector: 'node.component', style: { 'background-color': '#2563eb', width: 36, height: 36, 'border-color': '#dce9ff', 'border-width': 3 } },
            { selector: 'node.dimmed', style: { opacity: 0.2 } },
            { selector: 'node.path-node', style: { 'background-color': '#2563eb', width: 39, height: 39, 'border-color': '#dbeafe', 'border-width': 3 } },
            { selector: 'edge.path-edge', style: { 'line-color': '#2563eb', width: 3, opacity: 1 } },
          ]}
          cy={(cy) => {
            instanceRef.current = cy
            cyRef.current = cy
            cy.on('tap', 'node', (event) => onSelect?.(event.target.id()))
            if (cy.nodes().length) cy.layout({ name: 'cose', animate: false, nodeRepulsion: mini ? 6500 : 7200, idealEdgeLength: mini ? 58 : 78, gravity: 0.25, randomize: true }).run()
            if (selectedId && cy.getElementById(selectedId).length) cy.getElementById(selectedId).select()
          }}
          style={{ width: '100%', height: '100%' }}
          minZoom={0.3}
          maxZoom={2.5}
          wheelSensitivity={0.2}
        />
      )}
    </div>
  )
}
