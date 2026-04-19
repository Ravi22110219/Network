import { expectedSchema } from "../config/project";

export function MethodologySection() {
  return (
    <section id="methodology" className="section-shell py-20">
      <div className="space-y-6">
        {/* Main Methodology */}
        <div className="panel p-8">
          <p className="section-kicker">Methodology & Algorithms</p>
          <h2 className="section-title mt-3">Network Analysis Methods & Mathematical Foundation</h2>
          
          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            {/* Graph Construction */}
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-3">1. Graph Construction</h3>
                <p className="text-sm text-slate-600 leading-7 mb-3">
                  Export rows are modeled as directed edges from reporter country to partner country. Imports are reversed to maintain flow origin direction.
                </p>
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                  <p className="text-xs text-slate-500 font-mono mb-2">Edge Weight Calculation:</p>
                  <p className="font-mono text-sm text-slate-900">
                    w(i,j) = primaryValue(i,j) || fobvalue(i,j) || cifvalue(i,j)
                  </p>
                </div>
              </div>

              {/* Degree Centrality */}
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-3">2. Degree Centrality</h3>
                <p className="text-sm text-slate-600 leading-7 mb-3">
                  Total connectivity measure combining incoming and outgoing edges:
                </p>
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                  <p className="text-xs text-slate-500 font-mono mb-2">Formula:</p>
                  <p className="font-mono text-sm text-slate-900 leading-6">
                    D(v) = in-degree(v) + out-degree(v)
                  </p>
                  <p className="text-xs text-slate-600 mt-3">
                    <strong>Interpretation:</strong> Countries with high degree centrality are well-connected trade hubs.
                  </p>
                </div>
              </div>

              {/* PageRank */}
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-3">3. PageRank Centrality</h3>
                <p className="text-sm text-slate-600 leading-7 mb-3">
                  Eigenvector-based influence metric (40 iterations for convergence):
                </p>
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                  <p className="text-xs text-slate-500 font-mono mb-2">Iterative Update:</p>
                  <p className="font-mono text-sm text-slate-900 leading-6">
                    PR(v) = (1-d)/n + d × Σ PR(u)/L(u)
                  </p>
                  <p className="text-xs text-slate-600 mt-3">
                    d = 0.85 (damping factor), L(u) = out-degree of u
                  </p>
                </div>
              </div>
            </div>

            {/* Centrality Measures */}
            <div className="space-y-4">
              {/* Betweenness Centrality */}
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-3">4. Betweenness Centrality</h3>
                <p className="text-sm text-slate-600 leading-7 mb-3">
                  Brandes algorithm for shortest-path dependency (unweighted):
                </p>
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                  <p className="text-xs text-slate-500 font-mono mb-2">Formula:</p>
                  <p className="font-mono text-sm text-slate-900 leading-6">
                    BC(v) = Σ σ(s,t|v)/σ(s,t) for s≠v≠t
                  </p>
                  <p className="text-xs text-slate-600 mt-3">
                    σ(s,t|v) = shortest paths through v, σ(s,t) = total paths
                  </p>
                </div>
              </div>

              {/* Connected Components */}
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-3">5. Connected Components</h3>
                <p className="text-sm text-slate-600 leading-7 mb-3">
                  Identifies isolated clusters in weakly connected version:
                </p>
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                  <p className="text-xs text-slate-500 font-mono mb-2">Method:</p>
                  <p className="font-mono text-sm text-slate-900 leading-6">
                    Depth-First Search (DFS) on undirected graph
                  </p>
                  <p className="text-xs text-slate-600 mt-3">
                    <strong>Use:</strong> Detects network fragmentation when hubs removed
                  </p>
                </div>
              </div>

              {/* Reachability */}
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-3">6. Reachability Index</h3>
                <p className="text-sm text-slate-600 leading-7 mb-3">
                  Measures proportion of reachable node pairs:
                </p>
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                  <p className="text-xs text-slate-500 font-mono mb-2">Formula:</p>
                  <p className="font-mono text-sm text-slate-900 leading-6">
                    Reachability = reachable pairs / total pairs
                  </p>
                  <p className="text-xs text-slate-600 mt-3">
                    Decrease indicates network fragmentation after disruption
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Resilience Analysis */}
          <div className="mt-8 rounded-3xl border-2 border-amber-200 bg-amber-50 p-6">
            <h3 className="text-lg font-bold text-amber-900 mb-4">7. Resilience Score Calculation</h3>
            <div className="grid gap-4 lg:grid-cols-2">
              <div>
                <p className="text-sm text-amber-800 leading-7 mb-3">
                  Composite metric measuring network robustness to hub removal:
                </p>
                <div className="bg-white rounded-2xl p-4 border border-amber-200 font-mono text-xs leading-6">
                  <p className="text-slate-900">Score = 100 × (0.3×reach_ratio +</p>
                  <p className="text-slate-900 ml-8">0.3×component_ratio +</p>
                  <p className="text-slate-900 ml-8">0.4×centrality_ratio)</p>
                </div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-amber-200">
                <p className="text-xs font-bold text-slate-900 mb-2">Scoring Guide:</p>
                <ul className="space-y-1 text-xs text-slate-700">
                  <li>🟢 70-100: Highly Resilient (network stable)</li>
                  <li>🟡 50-69: Moderately Resilient (manageable impact)</li>
                  <li>🔴 0-49: Fragile (severe disruption)</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* CSV Schema and Assumptions */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="panel p-8">
            <p className="section-kicker">Expected CSV Schema</p>
            <h3 className="mt-3 text-2xl font-bold text-slate-900">Client-side parsing fields</h3>
            <div className="mt-6 space-y-3">
              {expectedSchema.map((field) => (
                <div key={field.field} className="rounded-3xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-slate-900 text-sm">{field.field}</p>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] whitespace-nowrap ${
                        field.required
                          ? "bg-rose-100 text-rose-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {field.required ? "Required" : "Optional"}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-6 text-slate-600">{field.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="panel p-8">
            <p className="section-kicker">Assumptions & Limitations</p>
            <div className="mt-4 space-y-3 text-sm leading-7 text-slate-600">
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                <p className="font-semibold text-slate-900 mb-1">📍 Geolocation</p>
                <p className="text-xs">No lat/lon in CSV; uses ISO-based country centroid lookup for map visualization.</p>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                <p className="font-semibold text-slate-900 mb-1">⚖️ Betweenness</p>
                <p className="text-xs">Unweighted implementation prioritizes responsiveness over trade-value sensitivity.</p>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                <p className="font-semibold text-slate-900 mb-1">🔀 Alternate Routes</p>
                <p className="text-xs">Conservative approach returns short paths first for explainability in presentations.</p>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                <p className="font-semibold text-slate-900 mb-1">⏱️ Computation</p>
                <p className="text-xs">All metrics computed client-side in real-time; performance optimized for ~5K edges.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
