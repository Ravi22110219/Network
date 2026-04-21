import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ScatterChart, Scatter } from "recharts";

export function DegreeDistributionChart({ graph }) {
  // Calculate degree distribution
  const degreeCounts = {};
  
  graph.nodes.forEach((node) => {
    const degree = node.inDegree + node.outDegree;
    degreeCounts[degree] = (degreeCounts[degree] || 0) + 1;
  });

  // Convert to array and sort by degree
  const distributionData = Object.entries(degreeCounts)
    .map(([degree, count]) => ({
      degree: parseInt(degree),
      count: count,
      probability: count / graph.nodes.length,
    }))
    .sort((a, b) => a.degree - b.degree);

  // For log-log plot (to show power law)
  const logLogData = distributionData
    .filter((d) => d.count > 0) // Filter out zero counts
    .map((d) => ({
      ...d,
      logDegree: Math.log(d.degree),
      logCount: Math.log(d.count),
    }));

  return (
    <section id="degree-distribution" className="space-y-6">
      <div className="panel p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="section-kicker">Network Topology</p>
            <h2 className="section-title mt-3">Degree Distribution Analysis</h2>
          </div>
        </div>

        <p className="mt-4 max-w-3xl text-base leading-8 text-slate-600">
          The degree distribution reveals the network's topology structure. Trade networks often exhibit power-law behavior,
          where most countries have few trade partners, while a small number of hub countries maintain extensive trade relationships.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          {/* Linear Scale Chart */}
          <div className="rounded-3xl bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Degree Distribution (Linear Scale)</h3>
            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={distributionData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d1d5db" />
                  <XAxis 
                    dataKey="degree" 
                    stroke="#6b7280"
                    label={{ value: "Degree (in + out)", position: "insideBottomRight", offset: -5 }}
                  />
                  <YAxis 
                    stroke="#6b7280"
                    label={{ value: "Node Count", angle: -90, position: "insideLeft" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "2px solid #3b82f6",
                      borderRadius: "8px",
                    }}
                    formatter={(value) => [value.toFixed(0), "Count"]}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="count" 
                    stroke="#3b82f6" 
                    dot={{ fill: "#3b82f6", r: 4 }}
                    activeDot={{ r: 6 }}
                    strokeWidth={2}
                    isAnimationActive={true}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-slate-600 mt-3 leading-relaxed">
              Shows the number of nodes at each degree level. The exponential decay suggests hub-based network structure.
            </p>
          </div>

          {/* Log-Log Scale Chart (Power Law) */}
          <div className="rounded-3xl bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Power Law Analysis (Log-Log Scale)</h3>
            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d1d5db" />
                  <XAxis 
                    dataKey="logDegree" 
                    type="number" 
                    stroke="#6b7280"
                    name="log(Degree)"
                    label={{ value: "log(Degree)", position: "insideBottomRight", offset: -5 }}
                  />
                  <YAxis 
                    dataKey="logCount" 
                    stroke="#6b7280"
                    name="log(Count)"
                    label={{ value: "log(Count)", angle: -90, position: "insideLeft" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "2px solid #f97316",
                      borderRadius: "8px",
                    }}
                    cursor={{ strokeDasharray: "3 3" }}
                    formatter={(value) => value.toFixed(2)}
                  />
                  <Scatter name="Degree Distribution" data={logLogData} fill="#f97316" />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-slate-600 mt-3 leading-relaxed">
              Log-log plot reveals power-law behavior. Linear trend indicates scale-free network (P(k) ~ k^(-α)).
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-3xl bg-slate-50 border border-slate-200 p-5">
            <p className="text-sm font-semibold text-slate-700 mb-2">📊 Total Nodes</p>
            <p className="text-2xl font-bold text-slate-900">{graph.nodes.length}</p>
            <p className="text-xs text-slate-600 mt-1">Countries in network</p>
          </div>
          <div className="rounded-3xl bg-slate-50 border border-slate-200 p-5">
            <p className="text-sm font-semibold text-slate-700 mb-2">🔗 Max Degree</p>
            <p className="text-2xl font-bold text-slate-900">
              {Math.max(...graph.nodes.map((n) => n.inDegree + n.outDegree))}
            </p>
            <p className="text-xs text-slate-600 mt-1">Highest trade connections</p>
          </div>
          <div className="rounded-3xl bg-slate-50 border border-slate-200 p-5">
            <p className="text-sm font-semibold text-slate-700 mb-2">📈 Avg Degree</p>
            <p className="text-2xl font-bold text-slate-900">
              {(
                graph.nodes.reduce((sum, n) => sum + n.inDegree + n.outDegree, 0) /
                graph.nodes.length
              ).toFixed(1)}
            </p>
            <p className="text-xs text-slate-600 mt-1">Average connections per country</p>
          </div>
        </div>

        <div className="mt-8 rounded-2xl bg-blue-50 border border-blue-200 p-5">
          <p className="text-sm font-semibold text-blue-900 mb-2">💡 Power Law Interpretation</p>
          <p className="text-xs text-blue-800 leading-relaxed">
            The power-law distribution (visible in log-log plot) indicates a scale-free network characteristic of many real-world systems.
            Most countries have few trade partners (low degree), while a small number of hubs maintain extensive global trade networks.
            This structure creates both resilience (alternative routes) and vulnerability (hub dependence).
          </p>
        </div>
      </div>
    </section>
  );
}
