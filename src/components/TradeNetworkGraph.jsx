import { useEffect, useMemo, useState } from "react";
import CytoscapeComponent from "react-cytoscapejs";
import { Download, Info, HelpCircle, X } from "lucide-react";
import { formatCurrency, formatDecimal } from "../utils/format";

const regionPalette = {
  Africa: "#14b8a6",
  Americas: "#0ea5e9",
  Asia: "#f97316",
  Europe: "#8b5cf6",
  Oceania: "#22c55e",
  Unknown: "#94a3b8",
};

export function TradeNetworkGraph({
  graph,
  selectedNodeId,
  onSelectNode,
  showLabels,
  highlightMode,
  graphRef,
  onExportPng,
}) {
  const [cy, setCy] = useState(null);
  const [tooltip, setTooltip] = useState(null);
  const [focusedNodeId, setFocusedNodeId] = useState(null);
  const [showLegend, setShowLegend] = useState(false);

  const elements = useMemo(() => {
    const selected = selectedNodeId ? graph.nodeLookup[selectedNodeId] : null;
    const nodeElements = graph.nodes.map((node) => ({
      data: {
        id: node.id,
        label: showLabels ? node.label || node.name || node.id : "",
        fullLabel: node.label || node.name || node.id,
        size: 24 + Math.min(38, node.totalOutgoing / Math.max(graph.metrics.totalTradeValue, 1) * 420),
        color:
          node.id === selectedNodeId
            ? "#e11d48"
            : highlightMode === "hubs" && node.isHub
              ? "#f59e0b"
              : regionPalette[node.region] || regionPalette.Unknown,
        borderWidth: node.id === selectedNodeId ? 5 : node.isCritical ? 3 : 1.5,
        borderColor: node.id === selectedNodeId ? "#fecdd3" : node.isCritical ? "#fb7185" : "#ffffff",
        details: node,
      },
    }));

    const edgeElements = graph.edges.map((edge) => {
      let color = "rgba(100, 116, 139, 0.35)";
      let opacity = edge.opacity;
      let width = edge.strokeWidth;

      if (focusedNodeId) {
        // When a node is focused, enhance its neighborhood
        if (edge.source === focusedNodeId || edge.target === focusedNodeId) {
          if (edge.source === focusedNodeId) {
            color = "#f97316"; // Outgoing = orange
            opacity = 0.9;
          } else {
            color = "#10b981"; // Incoming = green
            opacity = 0.9;
          }
          width = edge.strokeWidth * 1.5; // Thicker edges for focused node
        } else {
          opacity = 0.1; // Dim other edges
          width = edge.strokeWidth * 0.5;
        }
      } else if (selected) {
        if (highlightMode === "incoming" && edge.target === selected.id) {
          color = "#10b981";
          opacity = 0.95;
        } else if (highlightMode === "outgoing" && edge.source === selected.id) {
          color = "#f97316";
          opacity = 0.95;
        } else if (
          (highlightMode === "incoming" || highlightMode === "outgoing") &&
          edge.source !== selected.id &&
          edge.target !== selected.id
        ) {
          opacity = 0.08;
        }
      }

      if (highlightMode === "hubs" && !focusedNodeId && (graph.nodeLookup[edge.source]?.isHub || graph.nodeLookup[edge.target]?.isHub)) {
        color = "rgba(245, 158, 11, 0.75)";
      }

      return {
        data: {
          id: edge.id,
          source: edge.source,
          target: edge.target,
          label: `${edge.sourceName} -> ${edge.targetName}`,
          width,
          opacity,
          color,
          details: edge,
        },
      };
    });

    return [...nodeElements, ...edgeElements];
  }, [graph, highlightMode, selectedNodeId, showLabels, focusedNodeId]);

  useEffect(() => {
    if (!cy) return undefined;

    const handleNodeClick = (event) => {
      const nodeId = event.target.id();
      onSelectNode(nodeId);
      setFocusedNodeId(nodeId);
      
      // Center on clicked node
      cy.animate({
        fit: {
          eles: cy.$id(nodeId).union(cy.$id(nodeId).connectedEdges().connectedNodes()),
          padding: 40,
        },
        duration: 600,
        easing: "ease-in-out",
      });
    };

    const handleHover = (event, type) => {
      const position = event.renderedPosition || { x: 0, y: 0 };
      const payload = event.target.data("details");
      setTooltip({
        type,
        payload,
        x: position.x + 12,
        y: position.y + 12,
      });
    };

    const clearTooltip = () => setTooltip(null);
    const handleNodeHover = (event) => handleHover(event, "node");
    const handleEdgeHover = (event) => handleHover(event, "edge");
    const handleCanvasTap = (event) => {
      if (event.target === cy) setTooltip(null);
    };

    // Enable mouse wheel zoom and pan
    cy.userZoomingEnabled(true);
    cy.panningEnabled(true);
    cy.boxSelectionEnabled(false);

    cy.on("tap", "node", handleNodeClick);
    cy.on("mouseover", "node", handleNodeHover);
    cy.on("mouseover", "edge", handleEdgeHover);
    cy.on("mouseout", "node", clearTooltip);
    cy.on("mouseout", "edge", clearTooltip);
    cy.on("tap", handleCanvasTap);

    return () => {
      cy.off("tap", "node", handleNodeClick);
      cy.off("mouseover", "node", handleNodeHover);
      cy.off("mouseover", "edge", handleEdgeHover);
      cy.off("mouseout", "node", clearTooltip);
      cy.off("mouseout", "edge", clearTooltip);
      cy.off("tap", handleCanvasTap);
    };
  }, [cy, onSelectNode]);

  return (
    <section id="network" className="space-y-6">
      <div className="panel overflow-hidden p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="section-kicker">Interactive Network Visualization</p>
            <h2 className="section-title mt-3">Directed trade network with hub emphasis</h2>
            <p className="mt-2 text-sm text-slate-600">Click nodes to focus & center. Hover for details. Thicker arrows = stronger trade ties. Gold borders = hub countries.</p>
          </div>
          <div className="flex gap-2">
            {focusedNodeId && (
              <button
                type="button"
                onClick={() => {
                  setFocusedNodeId(null);
                  onSelectNode(null);
                  if (cy) cy.fit({ padding: 60 });
                }}
                className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
              >
                ✕ Reset View
              </button>
            )}
            <button
              type="button"
              onClick={onExportPng}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
            >
              <Download size={16} />
              Export snapshot
            </button>
          </div>
        </div>

        <div className="mt-6">
          <div ref={graphRef} className="relative h-[700px] rounded-3xl border-2 border-slate-100 bg-gradient-to-br from-slate-50 via-white to-slate-50 shadow-inner">
            <button
              type="button"
              onClick={() => setShowLegend(true)}
              className="absolute top-4 right-4 z-10 rounded-full bg-white border border-slate-300 p-2.5 shadow-md hover:shadow-lg transition"
              title="Open legend"
            >
              <HelpCircle size={18} className="text-slate-600" />
            </button>
            {graph.nodes.length ? (
              <CytoscapeComponent
                elements={elements}
                cy={setCy}
                layout={{
                  name: "cose",
                  animate: false,
                  fit: !focusedNodeId, // Don't fit when focused
                  padding: focusedNodeId ? 30 : 60,
                  nodeRepulsion: focusedNodeId ? 250000 : 380000, // Less repulsion when focused for denser view
                  idealEdgeLength: focusedNodeId ? 150 : 220, // Tighter clustering when focused
                  gravity: focusedNodeId ? 0.12 : 0.08, // Stronger gravity pulls nodes together
                  numIter: focusedNodeId ? 800 : 500, // More iterations for better optimization
                  animationEasing: "ease-out",
                }}
                style={{ width: "100%", height: "100%" }}
                stylesheet={[
                  {
                    selector: "node",
                    style: {
                      label: "data(label)",
                      width: "data(size)",
                      height: "data(size)",
                      "background-color": "data(color)",
                      "border-color": "data(borderColor)",
                      "border-width": "data(borderWidth)",
                      "background-opacity": 0.95,
                      color: "#0f172a",
                      "font-size": 13,
                      "font-weight": 700,
                      "text-valign": "center",
                      "text-wrap": "wrap",
                      "text-max-width": 140,
                      "shadow-blur": 8,
                      "shadow-color": "rgba(0,0,0,0.15)",
                      "shadow-offset-x": 0,
                      "shadow-offset-y": 2,
                      "min-zoomed-font-size": 8,
                    },
                  },
                  {
                    selector: "edge",
                    style: {
                      "curve-style": "bezier",
                      width: "data(width)",
                      "line-color": "data(color)",
                      "target-arrow-color": "data(color)",
                      "target-arrow-shape": "vee",
                      "target-arrow-fill": "filled",
                      opacity: "data(opacity)",
                      "arrow-scale": 2.2,
                      "line-style": "solid",
                    },
                  },
                ]}
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                <Info size={48} className="mb-3 text-slate-300" />
                <p className="text-sm font-semibold text-slate-600">No network edges visible under current filters</p>
                <p className="mt-1 text-xs text-slate-500">Lower the trade threshold or reset the view to see the network.</p>
              </div>
            )}

            {tooltip ? (
              <div
                className="pointer-events-none absolute z-20 max-w-xs rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-soft"
                style={{ left: tooltip.x, top: tooltip.y }}
              >
                {tooltip.type === "node" ? (
                  <div className="space-y-2 text-sm">
                    <p className="font-bold text-slate-900">
                      {tooltip.payload.label || tooltip.payload.name} ({tooltip.payload.id})
                    </p>
                    <p className="text-slate-600">
                      Outgoing: {formatCurrency(tooltip.payload.totalOutgoing)}
                    </p>
                    <p className="text-slate-600">
                      Incoming: {formatCurrency(tooltip.payload.totalIncoming)}
                    </p>
                    <p className="text-slate-600">
                      In-degree {tooltip.payload.inDegree} | Out-degree {tooltip.payload.outDegree}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 text-sm">
                    <p className="font-bold text-slate-900">
                      {tooltip.payload.sourceName} {"->"} {tooltip.payload.targetName}
                    </p>
                    <p className="text-slate-600">Trade value: {formatCurrency(tooltip.payload.weight)}</p>
                    <p className="text-slate-600">
                      Commodities: {tooltip.payload.commodities?.slice(0, 2).join(", ") || "N/A"}
                    </p>
                  </div>
                )}
              </div>
            ) : null}
          </div>

          {focusedNodeId && graph.nodeLookup[focusedNodeId] ? (
            <div className="mt-3 rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900">
              <p className="font-semibold">🎯 Focused View</p>
              <p className="mt-1 text-xs leading-6 truncate">
                <strong>{graph.nodeLookup[focusedNodeId].label || graph.nodeLookup[focusedNodeId].name}</strong> centered with trade network highlighted.
              </p>
            </div>
          ) : (
            <div className="mt-3 rounded-2xl bg-blue-50 border border-blue-200 p-4 text-sm text-blue-900">
              <p className="font-semibold">💡 Tips</p>
              <p className="mt-2 text-xs leading-6"><strong>Click nodes</strong> to focus • <strong>Scroll</strong> to zoom • <strong>Drag</strong> to pan • <strong>?</strong> for legend</p>
            </div>
          )}

          {/* Legend Modal */}
          {showLegend && (
            <div className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-4 backdrop-blur-sm">
              <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full max-h-[80vh] overflow-y-auto">
                <div className="sticky top-0 bg-white border-b border-slate-200 p-6 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-900">Network Legend</h3>
                  <button
                    type="button"
                    onClick={() => setShowLegend(false)}
                    className="text-slate-500 hover:text-slate-700"
                  >
                    <X size={20} />
                  </button>
                </div>
                
                <div className="p-6 space-y-4 text-sm">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                    <p className="font-bold text-slate-900 mb-1">📏 Node Size</p>
                    <p className="text-xs text-slate-600 leading-5">Larger circles = higher exports</p>
                  </div>
                  
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                    <p className="font-bold text-slate-900 mb-1">➜ Arrow Thickness</p>
                    <p className="text-xs text-slate-600 leading-5">Thick = strong trade • Thin = weak trade</p>
                  </div>
                  
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                    <p className="font-bold text-slate-900 mb-2">🎨 Node Colors</p>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full border-2" style={{ borderColor: "#f59e0b" }} />
                        <span className="text-slate-700">Gold border = Hub</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: "#0ea5e9" }} />
                        <span className="text-slate-700">Blue = Americas</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: "#14b8a6" }} />
                        <span className="text-slate-700">Teal = Africa</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: "#f97316" }} />
                        <span className="text-slate-700">Orange = Asia</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: "#8b5cf6" }} />
                        <span className="text-slate-700">Purple = Europe</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: "#22c55e" }} />
                        <span className="text-slate-700">Green = Oceania</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                    <p className="font-bold text-slate-900 mb-1">🎯 Edge Colors</p>
                    <p className="text-xs text-slate-600 leading-5">
                      <span className="inline-block">🟠 Orange = exports</span>
                      <br />
                      <span className="inline-block">🟢 Green = imports</span>
                    </p>
                  </div>
                </div>

                <div className="sticky bottom-0 bg-slate-50 border-t border-slate-200 p-4">
                  <button
                    type="button"
                    onClick={() => setShowLegend(false)}
                    className="w-full rounded-2xl bg-slate-900 text-white font-semibold py-2.5 hover:bg-slate-800 transition text-sm"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
