# ScamTrace — Graph-Based Scam Propagation Network Analyzer

ScamTrace is a client-side application for exploring how a suspicious message could spread through a simulated social network. It uses graph traversal, connectivity, and centrality analysis to make propagation patterns visible and explainable.

> **Scope:** ScamTrace demonstrates graph-based network analysis on synthetic data. Its risk scores estimate simulated network influence; they do not determine whether an account is fraudulent.

## Problem statement

Messages can move through chains of connected accounts, making it difficult to see which accounts may amplify a message, how far it can travel, or which connections join otherwise separate groups. ScamTrace provides an interactive way to explore those questions with standard graph algorithms and a configurable propagation model. It is an educational analysis tool, not a real-world fraud detection service.

## Project overview

The application presents a simulated account network through a dashboard, an interactive graph explorer, a propagation simulator, an algorithm lab, cluster analysis, and risk analysis. Graph data and computations run in the browser. Selecting accounts and running analyses highlights the corresponding nodes and paths in the graph.

## Objectives

- Represent accounts and sharing relationships as a graph.
- Demonstrate traversal, pathfinding, connectivity, and centrality algorithms on that graph.
- Simulate probabilistic message propagation in reproducible runs.
- Explain account risk scores in terms of measurable graph properties.
- Make results explorable through an interactive, responsive interface.

## Implemented features

- **Overview dashboard:** graph-derived account, connection, reachability, component, and risk summaries, with high-risk accounts and network insights.
- **Network Explorer:** interactive Cytoscape graph with pan, zoom, fit, account search and sorting, risk-based node styling, and selected-account details.
- **Propagation Simulator:** source, probability, speed, and seed controls; BFS-style rounds; play, pause, step, and reset controls; reached accounts and hop levels.
- **Algorithm Lab:** BFS, DFS, shortest path, connected components, result highlighting, and CSV export of analysis results.
- **Cluster Analysis:** connected-component sizes and members with visual component highlighting.
- **Risk Analysis:** comparative account risk scores, explanations, risk sorting, articulation-point and bridge-related insights.
- **Responsive layout:** sidebar navigation and page layouts adapt to smaller screens.

All account profiles and network relationships are locally defined sample data. Summary figures and insights are computed from that graph rather than fetched from a service.

## Technologies

- React 19 and JavaScript (JSX)
- Vite
- Tailwind CSS 4 through the Vite plugin, with project CSS for application styling
- Cytoscape.js and `react-cytoscapejs`
- Lucide React icons
- ESLint for code linting

## Graph representation

- **Vertices (nodes):** simulated accounts. Each account has an ID and display/profile fields used by the interface.
- **Edges:** account-to-account message-sharing or connection relationships. The sample edges are stored as endpoint pairs; the graph algorithms add each relationship to adjacency lists in both directions, so the analyzed graph is **undirected and unweighted**.

```mermaid
graph LR
  accountA[Account A] ---|sharing connection| accountB[Account B]
  accountB ---|sharing connection| accountC[Account C]
```

The propagation model treats an edge as a possible transmission route. It does not model timestamps, direction, or edge-specific influence.

## Algorithms

| Algorithm | Purpose in ScamTrace |
| --- | --- |
| Breadth-first search (BFS) | Visits accounts in increasing hop distance from a source; used for reachability, propagation rounds, and shortest paths in this unweighted graph. |
| Depth-first search (DFS) | Explores one branch at a time to produce a depth-first traversal order. |
| Shortest path | BFS with parent tracking reconstructs a minimum-edge path between two accounts. If no route exists, the result is empty/unreachable. |
| Connected components | Repeated graph traversal partitions the network into maximal groups where every pair is connected by a path. |
| Degree centrality | Counts an account's direct neighbors; used to identify highly connected accounts and as one input to risk scoring. |
| Reachability | Counts the other accounts reachable from a given account using BFS. |
| Betweenness centrality | Brandes' algorithm estimates how often a node lies on shortest paths between other nodes; used as a bridge-like influence signal in risk scoring. |
| Articulation-point detection | Tarjan-style DFS identifies vertices whose removal would increase the number of connected components; supports bridge and group-connection insights. |

## Risk score

Each score is a graph-derived heuristic on a 0–100 scale. The implementation combines normalized degree, reachable-account count, and a bridge term:

```text
score = round(100 × (
  0.40 × degree / maximumDegree
  + 0.35 × reachableOtherAccounts / max(1, accountCount − 1)
  + 0.25 × bridgeTerm
))

bridgeTerm = 1                         if the account is an articulation point
             betweenness / maxBetweenness otherwise
```

The normalizers are based on the current graph (with safe floors for empty/zero values). Risk labels are **High** at 85 or above, **Medium** at 72–84, and **Low** below 72. The interface explains contributing factors for the selected account. These are relative network influence signals on a synthetic graph, not calibrated probabilities, evidence of intent, or proof of fraud.

## Propagation simulator

The simulator runs a breadth-first, frontier-based process from the selected source. For each frontier account, it considers each not-yet-attempted incident relationship once. A seeded pseudorandom value determines whether the message crosses that relationship according to the configured probability. Successful accounts become the next hop level; unsuccessful relationships are not retried. The process ends when no new accounts are reached.

The selected seed, source, probability, and graph make a run reproducible. The speed setting controls playback timing; stepping and playback show the computed hop rounds. The result reports reached and unreached accounts. This is a simplified scenario model and does not predict real-world sharing behavior.

## Application architecture

```mermaid
flowchart TD
  Entry[src/main.jsx] --> App[src/App.jsx]
  App --> Data[src/graph.js<br/>sample graph and algorithms]
  App --> Canvas[src/GraphCanvas.jsx<br/>lazy-loaded graph view]
  Canvas --> Cytoscape[Cytoscape.js via react-cytoscapejs]
  App --> Styles[src/App.css and src/index.css]
  App --> Icons[Lucide React]
  Styles --> Tailwind[Tailwind CSS]
```

`App.jsx` owns page navigation, analysis and simulator state, and composes the dashboard views. `graph.js` contains the sample graph plus graph analysis and simulation logic. `GraphCanvas.jsx` adapts graph data and analysis state to the Cytoscape visualization. There is no application backend or external social-network API integration.

## Project structure

```text
scamtrace/
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── eslint.config.js
├── public/
│   ├── favicon.svg
│   └── icons.svg
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── App.css
    ├── GraphCanvas.jsx
    ├── graph.js
    ├── index.css
    └── assets/
        ├── hero.png
        ├── react.svg
        └── vite.svg
```

## Installation and local setup

Install a current Node.js release with npm, then install the project dependencies from the repository root:

```bash
cd scamtrace
npm install
```

## Run the application

Start the Vite development server:

```bash
npm run dev
```

Open the local URL printed by Vite in your browser. Available project commands:

```bash
npm run build    # create the production build in dist/
npm run preview  # serve the production build locally
npm run lint     # run ESLint
```

## Limitations

- **Simulated network:** the included accounts and connections are sample data, not a live or representative social-network dataset.
- **No real platform integration:** the application has no social-network data/API connection or backend ingestion pipeline.
- **Risk is not fraud detection:** scores describe relative influence and structural position in the current simulated graph. They do not establish that an account is malicious or fraudulent.
- **Simplified propagation:** relationships are undirected and unweighted; transmission uses a single configured probability and does not include time, content, user behavior, or platform-specific delivery rules.
- **Graph-relative scores:** normalization and rankings can change when the graph changes; scores should not be compared as calibrated measurements across unrelated networks.

## Future scope (planned, not implemented)

- Support importing well-documented, privacy-conscious datasets for analysis.
- Add optional directed, weighted, and time-aware relationships and propagation scenarios.
- Add a dedicated automated test suite for algorithm edge cases and simulation reproducibility.
- Allow users to create and persist editable network scenarios.

These items are ideas for future work and are not current application capabilities.

## Credits and acknowledgements

ScamTrace is an educational graph-analysis project built with the open-source React, Vite, Tailwind CSS, Cytoscape.js, and Lucide React ecosystems. The interface uses DM Sans and Manrope via Google Fonts. See `package.json` for the exact dependency versions and licenses.
