import { AlertTriangle, ShieldAlert, TrendingDown, Zap, ChevronDown, Search, X } from "lucide-react";
import { formatDecimal } from "../utils/format";
import { useState, useMemo } from "react";

export function HubFailureSection({
  topHubs,
  onSimulateHubFailure,
  comparison,
  removedNodeIds,
  recovery,
}) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Sort hubs by PageRank (highest first)
  const sortedHubs = [...topHubs].sort((a, b) => b.pageRank - a.pageRank);
  
  // Filter hubs based on search query
  const filteredHubs = useMemo(() => {
    if (!searchQuery.trim()) return sortedHubs;
    const query = searchQuery.toLowerCase();
    return sortedHubs.filter(hub => {
      const label = (hub.label || hub.name || hub.id).toLowerCase();
      return label.includes(query);
    });
  }, [searchQuery, sortedHubs]);
  return (
    <section id="analysis" className="space-y-6">
      <div className="panel p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="rounded-2xl bg-rose-50 p-4 text-rose-700">
            <ShieldAlert size={24} />
          </div>
          <div>
            <p className="section-kicker">Hub Failure Analysis & Resilience Testing</p>
            <h2 className="section-title mt-2">Stress-test the network by removing major hubs</h2>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1fr]">
          <div className="space-y-3">
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowDropdown(!showDropdown)}
                className="w-full rounded-3xl border-2 border-slate-300 bg-white px-6 py-4 text-left font-bold text-slate-900 transition hover:border-brand-300 hover:bg-brand-50 flex items-center justify-between"
              >
                <span className="flex items-center gap-2">
                  <span>🎯 Select Hub to Test</span>
                  {removedNodeIds.length > 0 && (
                    <span className="ml-2 inline-flex items-center rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-800">
                      {removedNodeIds.length} active
                    </span>
                  )}
                </span>
                <ChevronDown size={18} className={`transition ${showDropdown ? "rotate-180" : ""}`} />
              </button>

              {showDropdown && (
                <div className="absolute top-full mt-2 w-full z-20 rounded-3xl border-2 border-slate-300 bg-white shadow-lg overflow-hidden">
                  <div className="sticky top-0 bg-white border-b border-slate-200 p-3">
                    <div className="relative">
                      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search hubs..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-2xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                        autoFocus
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery("")}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {filteredHubs.length > 0 ? (
                      filteredHubs.map((hub, idx) => (
                        <button
                          key={hub.id}
                          type="button"
                          onClick={() => {
                            onSimulateHubFailure(hub.id);
                            setShowDropdown(false);
                            setSearchQuery("");
                          }}
                          className={`w-full px-6 py-3.5 text-left border-b last:border-b-0 transition hover:bg-slate-50 flex items-center justify-between ${
                            removedNodeIds.includes(hub.id) ? "bg-rose-50" : ""
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 truncate text-sm">#{idx + 1} {hub.label || hub.name || hub.id}</p>
                            <p className="text-xs text-slate-500 truncate">PageRank {formatDecimal(hub.pageRank, 4)}</p>
                          </div>
                          <span className={`ml-2 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap flex-shrink-0 ${
                            removedNodeIds.includes(hub.id)
                              ? "bg-rose-200 text-rose-800"
                              : "bg-slate-200 text-slate-700"
                          }`}>
                            {removedNodeIds.includes(hub.id) ? "🔴" : "⚡"}
                          </span>
                        </button>
                      ))
                    ) : (
                      <div className="px-6 py-8 text-center">
                        <p className="text-sm text-slate-500">No hubs match "<strong>{searchQuery}</strong>"</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-3xl bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 p-6 sm:p-8">
            <h3 className="text-lg font-bold text-slate-900 mb-6">Impact Summary</h3>
            {comparison ? (
              <div className="space-y-4">
                <div className="rounded-3xl bg-white border-2 border-rose-100 p-5 shadow-soft">
                  <div className="flex items-start gap-3">
                    <div className="rounded-full bg-rose-50 p-2.5 text-rose-700 flex-shrink-0 mt-0.5">
                      <AlertTriangle size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 text-sm">Resilience Score</p>
                      <div className="mt-2 flex items-end gap-2">
                        <p className={`text-3xl font-extrabold ${
                          comparison.robustnessScore >= 70 ? "text-emerald-600" :
                          comparison.robustnessScore >= 50 ? "text-amber-600" :
                          "text-rose-600"
                        }`}>{comparison.robustnessScore.toFixed(1)}</p>
                        <p className="text-xs text-slate-600 pb-1">/ 100</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-2xl bg-white border border-slate-200 p-3 text-center">
                    <div className="flex justify-center mb-1.5">
                      <Zap size={18} className="text-orange-500" />
                    </div>
                    <p className="text-xs uppercase tracking-tight text-slate-500 font-semibold mb-1">Affected</p>
                    <p className="text-2xl font-extrabold text-slate-900">{comparison.affectedNodes.length}</p>
                  </div>

                  <div className="rounded-2xl bg-white border border-slate-200 p-3 text-center">
                    <div className="flex justify-center mb-1.5">
                      <TrendingDown size={18} className="text-amber-500" />
                    </div>
                    <p className="text-xs uppercase tracking-tight text-slate-500 font-semibold mb-1">Loss %</p>
                    <p className="text-2xl font-extrabold text-slate-900">{(comparison.reachabilityDrop * 100).toFixed(0)}%</p>
                  </div>

                  <div className="rounded-2xl bg-white border border-slate-200 p-3 text-center">
                    <div className="flex justify-center mb-1.5">
                      <AlertTriangle size={18} className="text-rose-500" />
                    </div>
                    <p className="text-xs uppercase tracking-tight text-slate-500 font-semibold mb-1">Split</p>
                    <p className="text-2xl font-extrabold text-slate-900">+{Math.max(0, comparison.componentsDelta)}</p>
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 p-4">
                  <p className="font-bold text-slate-900 mb-2 text-sm">📊 What This Means</p>
                  <p className="text-xs leading-6 text-slate-700 line-clamp-3">{comparison.explanation}</p>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 p-4">
                  <p className="font-bold text-slate-900 mb-3 text-sm">💡 Recovery Strategies</p>
                  <ul className="space-y-1.5">
                    {recovery.recommendations.map((rec, idx) => (
                      <li key={idx} className="flex gap-2 text-xs text-slate-700 leading-5">
                        <span className="flex-shrink-0 text-green-600 font-bold">✓</span>
                        <span className="line-clamp-2">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Zap size={40} className="mb-3 text-slate-300" />
                <p className="text-sm font-semibold text-slate-700">No simulation active</p>
                <p className="mt-1 text-xs text-slate-500">Select a hub to run disruption scenario.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
