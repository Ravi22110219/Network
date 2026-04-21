import { Globe2, Network, ShieldCheck } from "lucide-react";

export function OverviewSection({ metrics, metadata }) {
  const cards = [
    {
      title: "Directed Weighted Graph",
      description:
        "Each country becomes a node and each trade relationship becomes a directed, weighted edge from exporter to importer.",
      icon: Network,
      accent: "bg-brand-50 text-brand-700",
    },
    {
      title: "Geospatial Trade Overlay",
      description:
        "Country ISO codes are matched to geographic centroids so trade links can be projected as global arcs on the map.",
      icon: Globe2,
      accent: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Resilience and Recovery",
      description:
        "Hub failure simulations quantify fragmentation, reachability loss, and recommended alternate routing strategies.",
      icon: ShieldCheck,
      accent: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <section id="overview" className="section-shell pt-20">
      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="panel p-8">
          <p className="section-kicker">Project Overview</p>
          <h2 className="section-title mt-3">From raw trade rows to interpretable network science</h2>
          <p className="mt-4 max-w-3xl text-base leading-8 text-slate-600">
            The dashboard converts bilateral trade records into a country-level network, ranks major
            exporters, detects structurally important hubs, and explains how trade connectivity changes
            when critical countries are removed from the system.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
                Covered years
              </p>
              <p className="mt-3 text-xl font-bold text-slate-900">
                {metadata.uniqueYears?.join(", ") || "N/A"}
              </p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
                Commodity labels
              </p>
              <p className="mt-3 text-xl font-bold text-slate-900">{metadata.commodityCount || 0}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
                Reachability
              </p>
              <p className="mt-3 text-xl font-bold text-slate-900">
                {(metrics.reachabilityRatio * 100).toFixed(1)}%
              </p>
            </div>
          </div>

          <div className="mt-8 rounded-2xl bg-slate-50 border border-slate-200 p-5">
            <p className="text-sm font-semibold text-slate-700 mb-2">Data Source (Chicago Author-Date):</p>
            <p className="text-xs text-slate-600 leading-relaxed font-mono">
              United Nations. n.d. UN Comtrade Plus: Trade Flow. Accessed April 21, 2026.
              <br />
              <a href="https://comtradeplus.un.org/TradeFlow" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:text-brand-700 underline">https://comtradeplus.un.org/TradeFlow</a>
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
          {cards.map(({ title, description, icon: Icon, accent }) => (
            <div key={title} className="panel p-6">
              <div className={`mb-4 inline-flex rounded-2xl p-3 ${accent}`}>
                <Icon size={20} />
              </div>
              <h3 className="text-xl font-bold text-slate-900">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
