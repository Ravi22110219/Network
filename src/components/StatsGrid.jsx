import { formatCompactNumber, formatCurrency, formatDecimal } from "../utils/format";

const metricDefinitions = [
  { label: "Total Nodes", key: "totalNodes" },
  { label: "Total Edges", key: "totalEdges" },
  { label: "Average Degree", key: "averageDegree", formatter: (value) => formatDecimal(value, 2) },
  { label: "Density", key: "density", formatter: (value) => formatDecimal(value, 4) },
  { label: "Connected Components", key: "connectedComponents" },
  { label: "Largest Component", key: "largestComponent" },
  { label: "Reachability", key: "reachabilityRatio", formatter: (value) => `${(value * 100).toFixed(1)}%` },
  { label: "Trade Value", key: "totalTradeValue", formatter: (value) => formatCurrency(value) },
];

export function StatsGrid({ metrics }) {
  const rankedGroups = [
    {
      title: "Top Degree Hubs",
      items: metrics.topHubsByDegree,
      valueKey: "degreeCentrality",
      formatter: (value) => formatDecimal(value, 3),
    },
    {
      title: "Top Betweenness Hubs",
      items: metrics.topHubsByBetweenness,
      valueKey: "betweenness",
      formatter: (value) => formatCompactNumber(value),
    },
    {
      title: "Top PageRank Hubs",
      items: metrics.topHubsByPageRank,
      valueKey: "pageRank",
      formatter: (value) => formatDecimal(value, 4),
    },
  ];

  return (
    <section id="dataset" className="section-shell pt-20">
      <div className="space-y-6">
        <div>
          <p className="section-kicker">Dataset Summary</p>
          <h2 className="section-title mt-3">Network statistics and hub diagnostics</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metricDefinitions.map((metric) => (
            <article key={metric.key} className="metric-card">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
                {metric.label}
              </p>
              <p className="mt-4 text-3xl font-extrabold text-slate-900">
                {metric.formatter ? metric.formatter(metrics[metric.key]) : formatCompactNumber(metrics[metric.key])}
              </p>
            </article>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {rankedGroups.map((group) => (
            <div key={group.title} className="panel p-6">
              <h3 className="text-lg font-bold text-slate-900">{group.title}</h3>
              <div className="mt-5 space-y-3">
                {group.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{item.label || item.name || item.id}</p>
                      <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Rank #{item.rank}</p>
                    </div>
                    <p className="text-sm font-bold text-brand-700">
                      {group.formatter(item[group.valueKey])}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
