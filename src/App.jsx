import { useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, LoaderCircle } from "lucide-react";
import { ComparisonPanel } from "./components/ComparisonPanel";
import { FiltersPanel } from "./components/FiltersPanel";
import { Footer } from "./components/Footer";
import { HeroSection } from "./components/HeroSection";
import { HubFailureSection } from "./components/HubFailureSection";
import { MethodologySection } from "./components/MethodologySection";
import { NodeDetailDrawer } from "./components/NodeDetailDrawer";
import { OverviewSection } from "./components/OverviewSection";
import { SectionNav } from "./components/SectionNav";
import { StatsGrid } from "./components/StatsGrid";
import { TopExportersChart } from "./components/TopExportersChart";
import { TradeMap } from "./components/TradeMap";
import { TradeNetworkGraph } from "./components/TradeNetworkGraph";
import { projectMeta } from "./config/project";
import { useTradeData } from "./hooks/useTradeData";
import { exportElementAsPng, downloadCsv } from "./utils/export";
import {
  analyzeRecovery,
  buildEdgeExportRows,
  compareGraphs,
  filterTradeGraph,
  removeNodesFromGraph,
  buildTradeGraph,
  buildNodeExportRows,
} from "./utils/graph";

const initialFilters = {
  search: "",
  minTradeValue: 0,
  topNExporters: 0,
  maxTradeValue: 1,
};

function App() {
  const { graph: baseGraph, loading, error, sourceLabel, loadDemoData, loadUploadedFile, reloadDefault } =
    useTradeData();
  const [filters, setFilters] = useState(initialFilters);
  const [activeView, setActiveView] = useState("network");
  const [showLabels, setShowLabels] = useState(true);
  const [highlightMode, setHighlightMode] = useState("none");
  const [selectedNodeId, setSelectedNodeId] = useState("");
  const [removedNodeIds, setRemovedNodeIds] = useState([]);
  const chartRef = useRef(null);
  const graphRef = useRef(null);
  const mapRef = useRef(null);

  const maxTradeValue = useMemo(() => {
    if (!baseGraph?.edges?.length) return 1;
    return Math.max(...baseGraph.edges.map((edge) => edge.weight), 1);
  }, [baseGraph]);

  const mergedFilters = useMemo(
    () => ({
      ...filters,
      maxTradeValue,
      minTradeValue: Math.min(Number(filters.minTradeValue), maxTradeValue),
    }),
    [filters, maxTradeValue],
  );

  const filteredOriginalGraph = useMemo(() => {
    if (!baseGraph) return buildTradeGraph({ nodes: [], edges: [] });
    return filterTradeGraph(baseGraph, mergedFilters);
  }, [baseGraph, mergedFilters]);

  const activeGraph = useMemo(
    () => removeNodesFromGraph(filteredOriginalGraph, removedNodeIds),
    [filteredOriginalGraph, removedNodeIds],
  );

  const selectedNode = useMemo(
    () =>
      activeGraph.nodeLookup[selectedNodeId] ||
      filteredOriginalGraph.nodeLookup[selectedNodeId] ||
      null,
    [activeGraph.nodeLookup, filteredOriginalGraph.nodeLookup, selectedNodeId],
  );

  useEffect(() => {
    if (!selectedNodeId) return;
    if (!activeGraph.nodeLookup[selectedNodeId] && !filteredOriginalGraph.nodeLookup[selectedNodeId]) {
      setSelectedNodeId("");
    }
  }, [activeGraph.nodeLookup, filteredOriginalGraph.nodeLookup, selectedNodeId]);

  useEffect(() => {
    const target = document.getElementById(activeView);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [activeView]);

  const selectedNodeImpact = useMemo(() => {
    if (!selectedNode || removedNodeIds.includes(selectedNode.id)) return null;
    const withoutSelected = removeNodesFromGraph(activeGraph, [selectedNode.id]);
    return compareGraphs(activeGraph, withoutSelected, [selectedNode.id]);
  }, [activeGraph, removedNodeIds, selectedNode]);

  const comparison = useMemo(() => {
    if (!removedNodeIds.length) return null;
    return compareGraphs(filteredOriginalGraph, activeGraph, removedNodeIds);
  }, [activeGraph, filteredOriginalGraph, removedNodeIds]);

  const recovery = useMemo(() => {
    if (!removedNodeIds.length) {
      return {
        alternativeHubs: activeGraph.metrics.topHubsByPageRank.slice(0, 4),
        alternativeRoutes: [],
        recommendations: [
          "Use the node removal simulation to generate disruption-specific recovery advice.",
        ],
      };
    }

    return analyzeRecovery(filteredOriginalGraph, activeGraph, removedNodeIds);
  }, [activeGraph, filteredOriginalGraph, removedNodeIds]);

  const handleReset = () => {
    setFilters((prev) => ({ ...initialFilters, maxTradeValue: prev.maxTradeValue || 1 }));
    setShowLabels(true);
    setActiveView("network");
    setHighlightMode("none");
    setRemovedNodeIds([]);
    setSelectedNodeId("");
  };

  const handleRemoveNode = (nodeId) => {
    setRemovedNodeIds((prev) => (prev.includes(nodeId) ? prev : [...prev, nodeId]));
  };

  const handleRestoreNode = (nodeId) => {
    setRemovedNodeIds((prev) => prev.filter((id) => id !== nodeId));
  };

  const handleDownloadCsv = () => {
    downloadCsv(buildEdgeExportRows(activeGraph), "filtered-trade-network.csv");
  };

  const handleDownloadNodeCsv = () => {
    downloadCsv(buildNodeExportRows(activeGraph), "trade-network-node-metrics.csv");
  };

  const handleDemoLoad = async () => {
    handleReset();
    await loadDemoData();
  };

  const handleReloadDefault = async () => {
    handleReset();
    await reloadDefault();
  };

  const syncMaxTradeFilter = useMemo(
    () => ({
      ...mergedFilters,
      maxTradeValue,
    }),
    [maxTradeValue, mergedFilters],
  );

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="panel flex max-w-md items-center gap-4 p-6">
          <LoaderCircle className="animate-spin text-brand-600" />
          <div>
            <p className="font-semibold text-slate-900">Loading trade dataset</p>
            <p className="text-sm text-slate-500">Parsing directed trade relationships and computing metrics.</p>
          </div>
        </div>
      </div>
    );
  }

  if (error && !baseGraph) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white p-4">
        <div className="panel max-w-2xl p-8">
          <div className="flex items-start gap-4">
            <div className="rounded-2xl bg-rose-50 p-3 text-rose-700">
              <AlertCircle />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Unable to load the trade dataset</h1>
              <p className="mt-3 text-sm leading-7 text-slate-600">{error}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleDemoLoad}
                  className="rounded-2xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white"
                >
                  Open demo mode
                </button>
                <button
                  type="button"
                  onClick={handleReloadDefault}
                  className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700"
                >
                  Retry default CSV
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <SectionNav />

      <main className="pb-20">
        <HeroSection
          projectMeta={projectMeta}
          sourceLabel={sourceLabel}
          totalRows={baseGraph?.metadata?.rowCount ?? 0}
          totalCountries={baseGraph?.metrics?.totalNodes ?? 0}
        />

        <OverviewSection metrics={activeGraph.metrics} metadata={baseGraph?.metadata ?? {}} />
        <StatsGrid metrics={activeGraph.metrics} />
        <TopExportersChart
          exporters={activeGraph.metrics.topExporters}
          chartRef={chartRef}
          onExportPng={() => exportElementAsPng(chartRef.current, "top-exporters-chart.png")}
        />

        <section className="section-shell pt-20">
          <div className="space-y-6">
            <FiltersPanel
              filters={syncMaxTradeFilter}
              setFilters={setFilters}
              activeView={activeView}
              setActiveView={setActiveView}
              showLabels={showLabels}
              setShowLabels={setShowLabels}
              highlightMode={highlightMode}
              setHighlightMode={setHighlightMode}
              onReset={handleReset}
              onLoadDemo={handleDemoLoad}
              onUploadFile={async (file) => {
                handleReset();
                await loadUploadedFile(file);
              }}
              onDownloadCsv={handleDownloadCsv}
              hasSimulation={removedNodeIds.length > 0}
            />

            {comparison ? (
              <div className="rounded-3xl border-2 border-rose-200 bg-gradient-to-r from-rose-50 to-rose-100/50 px-8 py-6 text-rose-800 shadow-soft">
                <div className="flex items-start gap-4">
                  <div className="rounded-full bg-rose-200 p-2 flex-shrink-0 mt-1">
                    <AlertCircle size={20} className="text-rose-700" />
                  </div>
                  <div>
                    <p className="font-bold text-lg">⚠️ Simulation Impact Active</p>
                    <p className="mt-2 text-sm leading-7">
                      Removed: <strong>{comparison.removedNodes.map((node) => node.label || node.name || node.id).join(", ")}</strong>
                    </p>
                    <p className="mt-1 text-sm leading-7">
                      📉 Connectivity dropped by <strong>{(comparison.reachabilityDrop * 100).toFixed(1)}%</strong> • 
                      <strong> {comparison.affectedNodes.length} countries</strong> affected • 
                      Network split into <strong>+{Math.max(0, comparison.componentsDelta)} components</strong>
                    </p>
                  </div>
                </div>
              </div>
            ) : null}

            <div className="space-y-6">
              <TradeNetworkGraph
                graph={activeGraph}
                selectedNodeId={selectedNodeId}
                onSelectNode={setSelectedNodeId}
                showLabels={showLabels}
                highlightMode={highlightMode}
                graphRef={graphRef}
                onExportPng={() => exportElementAsPng(graphRef.current, "trade-network.png")}
              />

              <TradeMap
                graph={activeGraph}
                onSelectNode={setSelectedNodeId}
                mapRef={mapRef}
                onExportPng={() => exportElementAsPng(mapRef.current, "trade-map.png")}
              />
            </div>

            <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
              <div className="space-y-6">
                <HubFailureSection
                  topHubs={filteredOriginalGraph.metrics.topHubsByPageRank}
                  onSimulateHubFailure={handleRemoveNode}
                  comparison={comparison}
                  removedNodeIds={removedNodeIds}
                  recovery={recovery}
                />

                <ComparisonPanel
                  beforeGraph={filteredOriginalGraph}
                  afterGraph={activeGraph}
                  comparison={comparison}
                  recovery={recovery}
                />
              </div>

              <div className="sticky top-24 space-y-6 lg:col-span-1">
                <NodeDetailDrawer
                  node={selectedNode}
                  removalImpact={selectedNodeImpact}
                  isRemoved={selectedNode ? removedNodeIds.includes(selectedNode.id) : false}
                  onRemove={handleRemoveNode}
                  onRestore={handleRestoreNode}
                />

                <div className="panel p-6">
                  <h3 className="text-lg font-bold text-slate-900">📥 Data Exports</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600">
                    Download current network state as CSV or export visualizations as PNG snapshots.
                  </p>
                  <button
                    type="button"
                    onClick={handleDownloadNodeCsv}
                    className="mt-4 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                  >
                    Download Node Metrics CSV
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <MethodologySection />
      </main>

      <Footer />
    </div>
  );
}

export default App;
