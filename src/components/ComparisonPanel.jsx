import { ArrowRightLeft } from "lucide-react";
import { formatCurrency, formatDecimal } from "../utils/format";

export function ComparisonPanel({ beforeGraph, afterGraph, comparison, recovery }) {
  return (
    <div className="panel p-6">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-brand-50 p-3 text-brand-700">
          <ArrowRightLeft size={18} />
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-900">Comparison Mode</h3>
          <p className="text-sm text-slate-500">Original network versus disrupted network.</p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 p-5">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Original</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Nodes</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">{beforeGraph.metrics.totalNodes}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Edges</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">{beforeGraph.metrics.totalEdges}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Reachability</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {(beforeGraph.metrics.reachabilityRatio * 100).toFixed(1)}%
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Trade Value</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatCurrency(beforeGraph.metrics.totalTradeValue)}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 p-5">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Modified</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Nodes</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">{afterGraph.metrics.totalNodes}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Edges</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">{afterGraph.metrics.totalEdges}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Reachability</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {(afterGraph.metrics.reachabilityRatio * 100).toFixed(1)}%
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Trade Value</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatCurrency(afterGraph.metrics.totalTradeValue)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {comparison ? (
        <div className="mt-6 grid gap-4 lg:grid-cols-[0.92fr_1.08fr]">
          <div className="rounded-3xl bg-slate-50 p-5">
            <h4 className="text-lg font-bold text-slate-900">Affected edges and isolated nodes</h4>
            <div className="mt-4 space-y-3 text-sm text-slate-700">
              <div>
                <p className="font-semibold text-slate-900">Isolated nodes after disruption</p>
                <p className="mt-2">
                  {comparison.isolatedNodes.length
                    ? comparison.isolatedNodes.map((node) => node.label || node.name || node.id).join(", ")
                    : "No newly isolated nodes under the current simulation."}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">Removed or affected edges</p>
                <p className="mt-2">
                  {comparison.affectedEdges.length
                    ? comparison.affectedEdges
                        .slice(0, 7)
                        .map((edge) => `${edge.sourceName} -> ${edge.targetName}`)
                        .join(", ")
                    : "No heavily affected edges detected."}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-slate-50 p-5">
            <h4 className="text-lg font-bold text-slate-900">Alternate hubs and routes</h4>
            <div className="mt-4 space-y-4 text-sm text-slate-700">
              <div>
                <p className="font-semibold text-slate-900">Suggested alternate hubs</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {recovery.alternativeHubs.map((hub) => (
                    <span key={hub.id} className="rounded-full bg-white px-3 py-2 font-semibold text-slate-800">
                      {hub.label}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="font-semibold text-slate-900">Shortest alternate routes</p>
                <div className="mt-3 space-y-2">
                  {recovery.alternativeRoutes.length ? (
                    recovery.alternativeRoutes.map((route) => (
                      <div key={route.route.join(">")} className="rounded-2xl bg-white px-4 py-3">
                        <p className="font-semibold text-slate-900">
                          {route.from} {"->"} {route.to}
                        </p>
                        <p className="mt-1 text-slate-600">{route.route.join(" -> ")}</p>
                      </div>
                    ))
                  ) : (
                    <p>No short alternate routes were found within the current filtered network.</p>
                  )}
                </div>
              </div>
              <div>
                <p className="font-semibold text-slate-900">Centrality distribution shift</p>
                <p className="mt-2">
                  {comparison.centralityShift.length
                    ? comparison.centralityShift
                        .map(
                          (item) =>
                            `${item.label} (${item.deltaPageRank >= 0 ? "+" : ""}${formatDecimal(item.deltaPageRank, 4)})`,
                        )
                        .join(", ")
                    : "No meaningful PageRank shifts detected."}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
