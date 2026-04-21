# 🏗️ Architecture & Technical Documentation

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      USER INTERFACE LAYER                   │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │  Navigation  │  │   Filters    │  │   Export     │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
│                                                               │
│  ┌─────────────────────────┬─────────────────────────┐       │
│  │   Network Graph         │   Node Details Panel    │       │
│  │  (Cytoscape.js)         │   (Centrality Scores)   │       │
│  │  - Interactive          │   - Trade data          │       │
│  │  - Zoomable             │   - Impact prediction   │       │
│  │  - Draggable            │   - Remove button       │       │
│  └─────────────────────────┴─────────────────────────┘       │
│                                                               │
│  ┌───────────────────────────────────────────────────┐       │
│  │         Geospatial Map (Leaflet)                  │       │
│  │  - Country markers (semantic coloring)            │       │
│  │  - Trade arcs (Bezier curves)                     │       │
│  │  - Interactive tooltips                           │       │
│  └───────────────────────────────────────────────────┘       │
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │  Statistics  │  │   Rankings   │  │   Resilience │       │
│  │   Grid       │  │   Chart      │  │   Analysis   │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
│                                                               │
│  ┌───────────────────────────────────────────────────┐       │
│  │         Methodology (Equations)                   │       │
│  │  - Formula display (KaTeX)                        │       │
│  │  - Algorithm explanations                         │       │
│  │  - CSV schema reference                           │       │
│  └───────────────────────────────────────────────────┘       │
│                                                               │
└─────────────────────────────────────────────────────────────┘
                           ▲
                           │ Events & Props
                           │
┌─────────────────────────────────────────────────────────────┐
│                    STATE MANAGEMENT LAYER                   │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  React Hooks:                                                │
│  - useState (UI state, selections, filters)                  │
│  - useMemo (computed graphs, filtered data)                  │
│  - useEffect (side effects, scroll behavior)                 │
│  - useCallback (event handlers)                              │
│  - useTradeData (CSV loading, parsing)                       │
│                                                               │
│  State Variables:                                             │
│  - baseGraph (original network)                              │
│  - filters (search, threshold, top N, modes)                 │
│  - filteredOriginalGraph (after filtering)                   │
│  - activeGraph (after node removal)                          │
│  - selectedNodeId (clicked node)                             │
│  - removedNodeIds (simulated removals)                        │
│  - comparison (before/after metrics)                         │
│  - recovery (alternate routes)                               │
│                                                               │
└─────────────────────────────────────────────────────────────┘
                           ▲
                           │ Function Calls
                           │
┌─────────────────────────────────────────────────────────────┐
│                  COMPUTATION LAYER (graph.js)               │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  Data Processing:                                             │
│  ├─ parseTradeRows (CSV → Graph structure)                   │
│  ├─ buildTradeGraph (Create node/edge objects)               │
│  ├─ filterTradeGraph (Apply search, threshold, top N)        │
│  └─ removeNodesFromGraph (Simulate hub removal)              │
│                                                               │
│  Network Analysis:                                            │
│  ├─ computeDegreeCentrality (D = in + out)                   │
│  ├─ computePageRank (Eigenvalue iteration, 40x)              │
│  ├─ computeBetweenness (Brandes algorithm)                   │
│  ├─ analyzeConnectedComponents (DFS traversal)               │
│  ├─ computeReachability (Proportion of reachable)            │
│  └─ detectHubs (Top-K by PageRank)                           │
│                                                               │
│  Resilience:                                                  │
│  ├─ compareGraphs (Metrics before/after removal)             │
│  ├─ calculateResilienceScore (Composite metric)              │
│  └─ analyzeRecovery (Alternate routes & strategies)          │
│                                                               │
│  Utilities:                                                   │
│  ├─ findShortestPath (BFS pathfinding)                        │
│  ├─ filterByThreshold (Trade value)                          │
│  └─ sortByProperty (Ranking operations)                      │
│                                                               │
└─────────────────────────────────────────────────────────────┘
                           ▲
                           │ Data Access
                           │
┌─────────────────────────────────────────────────────────────┐
│                    DATA LAYER                               │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  Sources:                                                     │
│  ├─ Demo Data (src/data/demoTradeRows.js)                    │
│  │  └─ 6,456 trade relationships pre-loaded                  │
│  │                                                             │
│  ├─ User Upload (CSV file)                                   │
│  │  └─ Parsed client-side with PapaParse                     │
│  │                                                             │
│  └─ Public CSV (public/trade-data.csv)                       │
│     └─ Referenced via HTTP request                           │
│                                                               │
│  Format:                                                      │
│  ├─ Nodes: {id, label, region, totalIncoming, ...centrality} │
│  ├─ Edges: {source, target, weight, commodities, ...}        │
│  └─ Metadata: {totalTradeValue, nodeCount, edgeCount, ...}   │
│                                                               │
│  Country Data:                                                │
│  ├─ ISO code mapping (countryMeta.js)                        │
│  ├─ Geographic region classification                         │
│  ├─ Coordinates (for map markers)                            │
│  └─ World Countries library                                  │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## Data Flow Diagram

```
CSV File / Demo Data
       │
       ▼
┌──────────────────────────┐
│   useTradeData Hook      │
│  (PapaParse + validation)│
└──────────┬───────────────┘
           │
           ▼
┌──────────────────────────────────┐
│    parseTradeRows Function       │
│ - Validate required fields       │
│ - Normalize values               │
│ - Aggregate by edge              │
└──────────┬───────────────────────┘
           │
           ▼
┌──────────────────────────────────┐
│  buildTradeGraph Function        │
│ - Create node objects            │
│ - Add metadata (ISO, region)     │
│ - Initialize centrality values   │
└──────────┬───────────────────────┘
           │
           ▼
┌──────────────────────────────────┐
│    baseGraph (Full Network)      │
│  - 200+ nodes                    │
│  - 6,456+ edges                  │
│  - Unfiltered raw data           │
└──────────┬───────────────────────┘
           │
           ▼
┌──────────────────────────────────┐
│  filterTradeGraph Function       │
│ - Apply search filter            │
│ - Apply trade threshold          │
│ - Keep top N exporters           │
└──────────┬───────────────────────┘
           │
           ▼
┌──────────────────────────────────────┐
│  filteredOriginalGraph (Filtered)    │
│  - Respects all active filters       │
│  - Still includes all metric data    │
│  - Ready for visualization           │
└──────────┬──────────────────────────┘
           │
           ▼
┌──────────────────────────────────────┐
│  removeNodesFromGraph Function       │
│ - Remove selected hub nodes          │
│ - Simulate disruption                │
│ - Recalculate all metrics            │
└──────────┬──────────────────────────┘
           │
           ▼
┌──────────────────────────────────────┐
│  activeGraph (After Removal)         │
│ - Used for visualization             │
│ - Used for impact calculation        │
│ - Updated in real-time              │
└──────────┬──────────────────────────┘
           │
           ▼
    ┌──────┴──────┐
    │             │
    ▼             ▼
┌─────────┐  ┌─────────────────┐
│ Display │  │ compareGraphs   │
│  Graph  │  │ (before/after)  │
│ & Map   │  └────────┬────────┘
└─────────┘           │
                      ▼
               ┌──────────────┐
               │  Metrics &   │
               │ Strategies   │
               └──────────────┘
```

---

## Component Hierarchy

```
App (Root)
│
├── HeroSection
│   └─ Project metadata display
│
├── SectionNav
│   └─ Navigation links
│
├── FiltersPanel
│   ├─ Search input
│   ├─ Threshold slider
│   ├─ Top N dropdown
│   ├─ Label toggle
│   └─ Highlight modes
│
├── OverviewSection
│   ├─ Node count
│   ├─ Edge count
│   ├─ Network density
│   └─ Reachability
│
├── StatsGrid
│   └─ 4 metric cards
│
├── TradeNetworkGraph ⭐
│   ├─ CytoscapeComponent
│   ├─ Legend Modal
│   ├─ Zoom tips
│   ├─ Reset button
│   └─ Export PNG
│
├── TradeMap
│   ├─ Leaflet MapContainer
│   ├─ Country Markers
│   ├─ Trade Arcs (Polylines)
│   ├─ Tooltips
│   └─ Legend
│
├── TopExportersChart
│   └─ Recharts BarChart
│
├── HubFailureSection ⭐
│   ├─ Hub Dropdown
│   │  └─ Search input
│   ├─ Impact Summary
│   │  ├─ Resilience Score
│   │  ├─ Affected Countries
│   │  ├─ Connectivity Loss
│   │  └─ Components Split
│   └─ Recovery Strategies
│
├── NodeDetailDrawer
│   ├─ Node name & ISO
│   ├─ Centrality metrics
│   ├─ Trade totals
│   ├─ Top partners
│   ├─ Impact prediction
│   └─ Remove button
│
├── ComparisonPanel
│   ├─ Before metrics
│   ├─ After metrics
│   ├─ Affected edges
│   └─ Alternate routes
│
├── MethodologySection ⭐
│   ├─ Algorithm descriptions
│   ├─ Mathematical equations
│   ├─ CSV schema
│   ├─ Assumptions
│   └─ Limitations
│
└── Footer
    ├─ Credits
    ├─ Tech stack
    └─ Links
```

---

## State Management Flow

```
App Component State:

┌────────────────────────────────────────────────────┐
│            Primary State Variables                  │
├────────────────────────────────────────────────────┤
│                                                     │
│  baseGraph                                          │
│  ├─ Loaded from CSV (demo or uploaded)             │
│  ├─ All 200+ nodes, 6,456 edges                    │
│  └─ Unfiltered, unmodified                         │
│                                                     │
│  filters {search, minTradeValue, topNExporters}    │
│  ├─ Updated by FiltersPanel                        │
│  └─ Used to filter baseGraph                       │
│                                                     │
│  filteredOriginalGraph (computed via useMemo)      │
│  ├─ Result of filterTradeGraph(baseGraph, filters) │
│  ├─ Contains only visible nodes/edges              │
│  └─ All metrics still available                    │
│                                                     │
│  removedNodeIds []                                  │
│  ├─ Hub nodes removed in simulation                │
│  └─ Updated by HubFailureSection                   │
│                                                     │
│  activeGraph (computed via useMemo)                │
│  ├─ Result of removeNodesFromGraph()               │
│  ├─ What user currently sees                       │
│  └─ Updated when filters or removals change        │
│                                                     │
│  selectedNodeId                                     │
│  ├─ Currently inspected node                       │
│  ├─ Set by clicking node on graph                  │
│  └─ Used by NodeDetailDrawer                       │
│                                                     │
│  comparison                                         │
│  ├─ Result of compareGraphs()                      │
│  ├─ Before/after disruption metrics                │
│  └─ Used by HubFailureSection                      │
│                                                     │
│  recovery                                           │
│  ├─ Result of analyzeRecovery()                    │
│  ├─ Alternate routes & strategies                  │
│  └─ Displayed in HubFailureSection                 │
│                                                     │
└────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────┐
│          Computed Values (useMemo)                  │
├────────────────────────────────────────────────────┤
│                                                     │
│  maxTradeValue                                      │
│  ├─ Maximum edge weight in baseGraph               │
│  └─ Used for threshold slider scaling              │
│                                                     │
│  mergedFilters                                      │
│  ├─ filters + maxTradeValue                        │
│  └─ Used for graph filtering                       │
│                                                     │
│  selectedNode                                       │
│  ├─ Node object for selectedNodeId                 │
│  └─ Used by NodeDetailDrawer                       │
│                                                     │
│  selectedNodeImpact                                 │
│  ├─ Impact if selectedNode removed                 │
│  └─ Used by prediction display                     │
│                                                     │
└────────────────────────────────────────────────────┘
```

---

## Algorithm Implementation Details

### 1. PageRank Algorithm
```
function computePageRank(nodes, edges) {
  // Initialize
  PR[v] = 1/|V| for all v
  
  // 40 iterations
  for i = 1 to 40:
    newPR = []
    for each node v:
      sum = 0
      for each incoming edge (u → v):
        sum += PR[u] / outDegree[u]
      newPR[v] = (1-d)/|V| + d * sum
    PR = newPR
  
  return PR
  
  // Time: O(40 * (V + E))
  // Damping factor d = 0.85
}
```

### 2. Betweenness Centrality (Brandes)
```
function computeBetweenness(nodes, edges) {
  BC[v] = 0 for all v
  
  // For each source node
  for s in nodes:
    // BFS from s
    dist[v] = ∞, paths[v] = 0
    dist[s] = 0, paths[s] = 1
    
    queue = [s]
    predecessors = []
    
    while queue not empty:
      v = dequeue()
      for each edge (v → w):
        if dist[w] = ∞:
          dist[w] = dist[v] + 1
          queue.enqueue(w)
        if dist[w] = dist[v] + 1:
          paths[w] += paths[v]
          predecessors[w].add(v)
    
    // Accumulation phase
    dependency[v] = 0
    for w in reverse topological order:
      for p in predecessors[w]:
        dependency[p] += (1 + dependency[w]) * paths[p] / paths[w]
      if w != s:
        BC[w] += dependency[w]
  
  return BC
  
  // Time: O(V * (V + E))
}
```

### 3. Connected Components (DFS)
```
function analyzeConnectedComponents(nodes, edges) {
  visited = {}
  components = []
  
  for each node v:
    if not visited[v]:
      component = []
      stack = [v]
      
      while stack not empty:
        node = stack.pop()
        if visited[node]:
          continue
        visited[node] = true
        component.add(node)
        
        // Add neighbors (both directions for undirected)
        for each edge (node → neighbor):
          if not visited[neighbor]:
            stack.push(neighbor)
      
      components.push(component)
  
  return {
    count: components.length,
    components: components,
    largestSize: max(length(components))
  }
  
  // Time: O(V + E)
}
```

### 4. Resilience Score Calculation
```
function calculateResilienceScore(before, after) {
  // Component ratio
  componentRatio = after.components / before.components
  
  // Reachability ratio
  reachabilityRatio = after.reachability / before.reachability
  
  // Centrality preservation (average rank correlation)
  centralityRatio = correlateRanks(before.ranks, after.ranks)
  
  // Weighted composite
  score = 100 * (0.3 * reachabilityRatio + 
                 0.3 * componentRatio + 
                 0.4 * centralityRatio)
  
  // Clamp to 0-100
  return clamp(score, 0, 100)
}
```

---

## Performance Optimizations

### 1. Memoization Strategy
```javascript
// Only recompute when dependencies change
const filteredGraph = useMemo(
  () => filterTradeGraph(baseGraph, filters),
  [baseGraph, filters] // Only rerun if these change
);

const activeGraph = useMemo(
  () => removeNodesFromGraph(filteredGraph, removedNodeIds),
  [filteredGraph, removedNodeIds]
);
```

### 2. Layout Optimization
- **CoSE Algorithm:** Physics-based layout
- **Tuned Parameters:**
  - nodeRepulsion: 380,000 (strong)
  - idealEdgeLength: 220
  - gravity: 0.08 (weak toward center)
  - numIter: 500-800 (more when focused)

### 3. Rendering Optimization
- Cytoscape.js handles efficient canvas rendering
- Leaflet tiles lazy-load
- Recharts re-renders only on data change
- Tailwind CSS classes are minified

### 4. Data Processing
- Client-side computation (no API calls)
- CSV parsing <500ms
- Metric recalculation ~200ms
- All operations synchronous (responsive)

---

## Error Handling

```javascript
// CSV Parsing Errors
├─ Missing required columns → "Column 'X' required"
├─ Invalid numeric values → Treated as 0
├─ Empty rows → Skipped
└─ Malformed CSV → Graceful PapaParse error

// Graph Computation Errors
├─ No nodes/edges → "No network visible"
├─ All nodes removed → "Select hub to analyze"
└─ Invalid node ID → Deselect node

// User Actions
├─ Remove non-existent node → No-op
├─ Search with no results → Show "No hubs match"
├─ Filter removes all edges → "Lower threshold"
└─ Click same node twice → Focus clears
```

---

## Scalability Considerations

### Current Performance
- **Nodes:** 200+ (tested)
- **Edges:** 6,456 (tested)
- **Time:** <300ms render, <200ms recalculation

### Bottlenecks (if scaled further)
1. **Betweenness Centrality:** O(V*(V+E))
   - Solution: Approximate algorithm or GPU compute
2. **Graph Rendering:** Cytoscape.js with 10K+ nodes
   - Solution: Level-of-detail rendering, edge bundling
3. **CSV Parsing:** >1M rows
   - Solution: Streaming parser, server-side processing

### Future Optimizations
- Web Workers for algorithm computation
- Incremental rendering
- Data virtualization
- Approximate algorithms for large graphs

---

## Security Considerations

### Data Privacy
- ✅ All computation client-side
- ✅ No data sent to server
- ✅ No tracking or analytics
- ✅ Safe to use with proprietary data

### Input Validation
- ✅ CSV column validation
- ✅ Numeric value normalization
- ✅ String trimming & encoding
- ✅ Array bounds checking

### XSS Prevention
- ✅ React auto-escapes output
- ✅ No dangerouslySetInnerHTML
- ✅ Safe HTML rendering via react-leaflet
- ✅ Icon library sanitized

---

## Browser Compatibility

| Browser | Status |
|---------|--------|
| Chrome/Chromium | ✅ Tested |
| Firefox | ✅ Tested |
| Safari | ✅ Tested |
| Edge | ✅ Expected |
| Mobile Safari | ✅ Responsive |
| Mobile Chrome | ✅ Responsive |

### Requirements
- ES2020+ support (async/await, spread operator)
- CSS Grid & Flexbox
- Web Workers ready
- IndexedDB ready (future)

---

*This architecture document provides complete technical reference for the Global Trade Network Analysis application.*
