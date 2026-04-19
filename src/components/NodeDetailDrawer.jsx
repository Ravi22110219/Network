import { AlertTriangle, BadgeCheck, CircleDot, Orbit, Trash2, Undo2 } from "lucide-react";
import { formatCurrency, formatDecimal } from "../utils/format";

const badgeStyles = {
  hub: "bg-amber-100 text-amber-800",
  critical: "bg-rose-100 text-rose-800",
  isolated: "bg-slate-200 text-slate-700",
  resilient: "bg-emerald-100 text-emerald-800",
};

export function NodeDetailDrawer({
  node,
  removalImpact,
  isRemoved,
  onRemove,
  onRestore,
}) {
  if (!node) {
    return (
      <div className="panel p-6">
        <h3 className="text-lg font-bold text-slate-900">Node Details</h3>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          Click any country in the network or map to inspect its coordinates, trade totals,
          centrality metrics, top partners, and resilience role.
        </p>
      </div>
    );
  }

  const badges = [
    node.isHub ? { label: "Hub", key: "hub" } : null,
    node.isCritical ? { label: "Critical Node", key: "critical" } : null,
    node.isIsolated ? { label: "Isolated", key: "isolated" } : null,
    node.isResilient ? { label: "Resilient", key: "resilient" } : null,
  ].filter(Boolean);

  return (
    <div className="panel sticky top-24 p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="section-kicker">Selected Node</p>
          <h3 className="mt-2 text-2xl font-bold text-slate-900">
            {node.label || node.name} ({node.id})
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {Number.isFinite(node.lat) && Number.isFinite(node.lng)
              ? `Coordinates: ${node.lat.toFixed(2)}, ${node.lng.toFixed(2)}`
              : "Coordinates unavailable in base CSV, using centroid fallback when possible."}
          </p>
        </div>

        {isRemoved ? (
          <button
            type="button"
            onClick={() => onRestore(node.id)}
            className="rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white"
          >
            <Undo2 size={16} className="mr-2 inline" />
            Restore
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onRemove(node.id)}
            className="rounded-2xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white"
          >
            <Trash2 size={16} className="mr-2 inline" />
            Remove node
          </button>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {badges.map((badge) => (
          <span
            key={badge.label}
            className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] ${badgeStyles[badge.key]}`}
          >
            {badge.label}
          </span>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl bg-slate-50 p-4">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Outgoing trade</p>
          <p className="mt-3 text-2xl font-bold text-slate-900">{formatCurrency(node.totalOutgoing)}</p>
        </div>
        <div className="rounded-3xl bg-slate-50 p-4">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Incoming trade</p>
          <p className="mt-3 text-2xl font-bold text-slate-900">{formatCurrency(node.totalIncoming)}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 p-4">
          <p className="text-sm font-semibold text-slate-500">Degrees</p>
          <p className="mt-2 text-sm text-slate-700">In-degree: {node.inDegree}</p>
          <p className="text-sm text-slate-700">Out-degree: {node.outDegree}</p>
          <p className="text-sm text-slate-700">Partners: {node.partnerCount}</p>
        </div>
        <div className="rounded-3xl border border-slate-200 p-4">
          <p className="text-sm font-semibold text-slate-500">Centrality</p>
          <p className="mt-2 text-sm text-slate-700">Degree centrality: {formatDecimal(node.degreeCentrality, 3)}</p>
          <p className="text-sm text-slate-700">Betweenness: {formatDecimal(node.betweenness, 2)}</p>
          <p className="text-sm text-slate-700">PageRank: {formatDecimal(node.pageRank, 4)}</p>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        <div className="rounded-3xl border border-slate-200 p-4">
          <div className="flex items-center gap-2">
            <Orbit size={16} className="text-brand-700" />
            <p className="font-bold text-slate-900">Top trade partners</p>
          </div>
          <div className="mt-4 space-y-2">
            {node.topTradePartners?.length ? (
              node.topTradePartners.map((partner) => (
                <div key={`${node.id}-${partner.id}`} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
                  <p className="text-sm font-semibold text-slate-800">{partner.label}</p>
                  <p className="text-sm text-slate-600">{formatCurrency(partner.value)}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No visible partners under the current filters.</p>
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 p-4">
          <div className="flex items-center gap-2">
            <AlertTriangle size={16} className="text-rose-600" />
            <p className="font-bold text-slate-900">Connectivity impact if removed</p>
          </div>
          {removalImpact ? (
            <div className="mt-4 space-y-2 text-sm text-slate-700">
              <p>Additional components created: {Math.max(removalImpact.componentsDelta, 0)}</p>
              <p>Reachability drop: {(removalImpact.reachabilityDrop * 100).toFixed(1)}%</p>
              <p>Affected countries: {removalImpact.affectedNodes.length}</p>
              <p>{removalImpact.explanation}</p>
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">Impact analysis is unavailable for removed or isolated nodes.</p>
          )}
        </div>

        <div className="rounded-3xl border border-slate-200 p-4">
          <div className="flex items-center gap-2">
            <BadgeCheck size={16} className="text-emerald-600" />
            <p className="font-bold text-slate-900">Interpretation</p>
          </div>
          <p className="mt-4 text-sm leading-7 text-slate-700">
            {node.isHub
              ? "This country acts as a hub because it combines high trade volume with a strong central position in the directed network."
              : "This country is not currently a dominant hub, but it still contributes to regional trade reachability under the active filters."}
          </p>
          <p className="mt-3 text-sm leading-7 text-slate-700">
            {node.isCritical
              ? "Its betweenness suggests that removing it can disrupt flow paths between otherwise weakly connected clusters."
              : "Its current position suggests the network has alternative routes that can absorb part of its trade role."}
          </p>
        </div>
      </div>
    </div>
  );
}
