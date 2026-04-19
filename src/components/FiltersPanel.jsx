import {
  ArrowBigDownDash,
  ArrowBigUpDash,
  Filter,
  Layers2,
  RotateCcw,
  Search,
  Upload,
} from "lucide-react";

const topNOptions = [0, 5, 10, 15, 20];

export function FiltersPanel({
  filters,
  setFilters,
  activeView,
  setActiveView,
  showLabels,
  setShowLabels,
  highlightMode,
  setHighlightMode,
  onReset,
  onLoadDemo,
  onUploadFile,
  onDownloadCsv,
  hasSimulation,
}) {
  return (
    <div className="panel p-6">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-brand-50 p-3 text-brand-700">
          <Filter size={18} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-900">Controls and Filters</h3>
          <p className="text-sm text-slate-500">Search, filter, simulate, and export the active view.</p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <label className="space-y-2">
          <span className="text-sm font-semibold text-slate-700">Search country</span>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              value={filters.search}
              onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))}
              placeholder="Search by country or ISO"
              className="w-full rounded-2xl border border-slate-200 bg-white px-10 py-3 text-sm outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
            />
          </div>
        </label>

        <label className="space-y-2">
          <span className="text-sm font-semibold text-slate-700">Minimum trade value</span>
          <input
            type="range"
            min="0"
            max={Math.max(1, Number(filters.maxTradeValue))}
            step={Math.max(1, Math.round(Number(filters.maxTradeValue) / 100))}
            value={filters.minTradeValue}
            onChange={(event) =>
              setFilters((prev) => ({
                ...prev,
                minTradeValue: Number(event.target.value),
              }))
            }
            className="w-full accent-brand-600"
          />
          <p className="text-sm text-slate-500">
            Current threshold: {Number(filters.minTradeValue).toLocaleString("en-US")}
          </p>
        </label>

        <label className="space-y-2">
          <span className="text-sm font-semibold text-slate-700">Top N exporters</span>
          <select
            value={filters.topNExporters}
            onChange={(event) =>
              setFilters((prev) => ({
                ...prev,
                topNExporters: Number(event.target.value),
              }))
            }
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
          >
            {topNOptions.map((option) => (
              <option key={option} value={option}>
                {option === 0 ? "All exporters" : `Top ${option}`}
              </option>
            ))}
          </select>
        </label>

        <div className="space-y-2">
          <span className="text-sm font-semibold text-slate-700">View mode</span>
          <div className="flex rounded-2xl bg-slate-100 p-1">
            {["network", "map"].map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setActiveView(mode)}
                className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold capitalize transition ${
                  activeView === mode ? "bg-white text-slate-900 shadow" : "text-slate-500"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setShowLabels((prev) => !prev)}
          className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
            showLabels
              ? "bg-brand-600 text-white"
              : "border border-slate-200 bg-white text-slate-700"
          }`}
        >
          <Layers2 size={16} className="mr-2 inline" />
          {showLabels ? "Hide labels" : "Show labels"}
        </button>

        <button
          type="button"
          onClick={() => setHighlightMode("incoming")}
          className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
            highlightMode === "incoming"
              ? "bg-emerald-600 text-white"
              : "border border-slate-200 bg-white text-slate-700"
          }`}
        >
          <ArrowBigDownDash size={16} className="mr-2 inline" />
          Highlight incoming
        </button>

        <button
          type="button"
          onClick={() => setHighlightMode("outgoing")}
          className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
            highlightMode === "outgoing"
              ? "bg-coral text-white"
              : "border border-slate-200 bg-white text-slate-700"
          }`}
        >
          <ArrowBigUpDash size={16} className="mr-2 inline" />
          Highlight outgoing
        </button>

        <button
          type="button"
          onClick={() => setHighlightMode(highlightMode === "hubs" ? "none" : "hubs")}
          className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
            highlightMode === "hubs"
              ? "bg-gold text-white"
              : "border border-slate-200 bg-white text-slate-700"
          }`}
        >
          Highlight hubs
        </button>

        <button
          type="button"
          onClick={onDownloadCsv}
          className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
        >
          Download filtered CSV
        </button>

        <button
          type="button"
          onClick={onReset}
          className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
        >
          <RotateCcw size={16} className="mr-2 inline" />
          Reset network
        </button>

        <label className="cursor-pointer rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700">
          <Upload size={16} className="mr-2 inline" />
          Upload CSV
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(event) => onUploadFile(event.target.files?.[0])}
            className="hidden"
          />
        </label>

        <button
          type="button"
          onClick={onLoadDemo}
          className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
        >
          Demo mode
        </button>
      </div>

      {hasSimulation ? (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Simulation is active. Current metrics, charts, and recovery recommendations reflect the disrupted network state.
        </div>
      ) : null}
    </div>
  );
}
