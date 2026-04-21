import { useEffect, useState } from "react";
import L from "leaflet";
import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip, useMap } from "react-leaflet";
import { Download, X } from "lucide-react";
import { dataSourceConfig } from "../config/project";
import { formatCurrency } from "../utils/format";

const FitBounds = ({ positions }) => {
  const map = useMap();

  useEffect(() => {
    if (!positions.length) return;
    const bounds = L.latLngBounds(positions);
    map.fitBounds(bounds.pad(0.35), { animate: true });
  }, [map, positions]);

  return null;
};

const curvePoints = (source, target) => {
  const latlng1 = [source.lat, source.lng];
  const latlng2 = [target.lat, target.lng];
  const midLat = (latlng1[0] + latlng2[0]) / 2 + (Math.abs(latlng1[1] - latlng2[1]) > 60 ? 12 : 5);
  const midLng = (latlng1[1] + latlng2[1]) / 2;
  return [latlng1, [midLat, midLng], latlng2];
};

const getNodeColor = (node) => {
  if (node.isHub) return "#f59e0b";
  if (node.isCritical) return "#e11d48";
  if (node.isResilient) return "#10b981";
  if (node.isIsolated) return "#94a3b8";
  return "#06b6d4";
};

export function TradeMap({ graph, onSelectNode, mapRef, onExportPng }) {
  const [selectedMapNode, setSelectedMapNode] = useState(null);
  
  const mappableNodes = graph.nodes.filter((node) => Number.isFinite(node.lat) && Number.isFinite(node.lng));
  const nodeIds = new Set(mappableNodes.map((node) => node.id));
  const mappableEdges = graph.edges.filter((edge) => nodeIds.has(edge.source) && nodeIds.has(edge.target));
  const positions = mappableNodes.map((node) => [node.lat, node.lng]);

  return (
    <section id="map" className="space-y-6">
      <div className="panel overflow-hidden p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="section-kicker">Geospatial Trade Overlay</p>
            <h2 className="section-title mt-3">Global trade flows on world map</h2>
          </div>
          <button
            type="button"
            onClick={onExportPng}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
          >
            <Download size={16} />
            Export map
          </button>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_280px]">
          <div ref={mapRef} className="h-[700px] overflow-hidden rounded-3xl bg-slate-50 border-2 border-slate-100 shadow-inner">
            {mappableNodes.length ? (
              <MapContainer center={[20, 10]} zoom={2} minZoom={2} scrollWheelZoom className="h-full w-full">
                <TileLayer
                  attribution={dataSourceConfig.mapProvider.attribution}
                  url={dataSourceConfig.mapProvider.tileUrl}
                />
                <FitBounds positions={positions} />

                {mappableEdges.map((edge) => {
                  const source = graph.nodeLookup[edge.source];
                  const target = graph.nodeLookup[edge.target];
                  if (!source || !target) return null;
                  const arc = curvePoints(source, target);

                  return (
                    <Polyline
                      key={`${edge.id}-line`}
                      positions={arc}
                      pathOptions={{
                        color: "#0ea5e9",
                        opacity: edge.opacity,
                        weight: edge.strokeWidth,
                      }}
                    >
                      <Tooltip sticky>
                        <div className="space-y-1">
                          <p className="font-semibold">
                            {edge.sourceName} → {edge.targetName}
                          </p>
                          <p>{formatCurrency(edge.weight)}</p>
                        </div>
                      </Tooltip>
                    </Polyline>
                  );
                })}

                {mappableNodes.map((node) => (
                  <CircleMarker
                    key={node.id}
                    center={[node.lat, node.lng]}
                    radius={Math.max(4, Math.min(18, node.totalOutgoing / Math.max(graph.metrics.totalTradeValue, 1) * 120))}
                    pathOptions={{
                      color: getNodeColor(node),
                      fillColor: getNodeColor(node),
                      fillOpacity: 0.85,
                      weight: 2.5,
                    }}
                    eventHandlers={{
                      click: () => {
                        onSelectNode(node.id);
                        setSelectedMapNode(node);
                      },
                    }}
                  >
                    <Tooltip direction="top" offset={[0, -8]}>
                      <div className="space-y-1">
                        <p className="font-bold text-slate-900">
                          {node.label || node.name} ({node.id})
                        </p>
                        <p className="text-xs text-slate-700">Export: {formatCurrency(node.totalOutgoing)}</p>
                        <p className="text-xs text-slate-700">Import: {formatCurrency(node.totalIncoming)}</p>
                      </div>
                    </Tooltip>
                  </CircleMarker>
                ))}
              </MapContainer>
            ) : (
              <div className="flex h-full items-center justify-center p-8 text-center text-sm text-slate-500">
                No countries with valid coordinates are visible under the current filters.
              </div>
            )}
          </div>

          <aside className="space-y-3 rounded-3xl bg-gradient-to-b from-slate-50 to-white border border-slate-200 p-5 shadow-soft overflow-y-auto max-h-[700px]">
            {selectedMapNode ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <h3 className="text-lg font-bold text-slate-900">Node Details</h3>
                  <button
                    type="button"
                    onClick={() => setSelectedMapNode(null)}
                    className="text-slate-400 hover:text-slate-600 transition"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
                  <div>
                    <p className="text-xs uppercase tracking-tight font-bold text-slate-500 mb-1">Country</p>
                    <p className="text-lg font-bold text-slate-900">{selectedMapNode.label || selectedMapNode.name}</p>
                    <p className="text-sm text-slate-600">{selectedMapNode.id}</p>
                  </div>

                  <hr className="border-slate-200" />

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-tight font-bold text-slate-500 mb-1">Exports</p>
                      <p className="text-sm font-bold text-slate-900">{formatCurrency(selectedMapNode.totalOutgoing)}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-tight font-bold text-slate-500 mb-1">Imports</p>
                      <p className="text-sm font-bold text-slate-900">{formatCurrency(selectedMapNode.totalIncoming)}</p>
                    </div>
                  </div>

                  <hr className="border-slate-200" />

                  <div className="space-y-2">
                    <div>
                      <p className="text-xs uppercase tracking-tight font-bold text-slate-500 mb-1">In-Degree</p>
                      <p className="text-sm font-bold text-slate-900">{selectedMapNode.inDegree} partners</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-tight font-bold text-slate-500 mb-1">Out-Degree</p>
                      <p className="text-sm font-bold text-slate-900">{selectedMapNode.outDegree} partners</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-tight font-bold text-slate-500 mb-1">PageRank</p>
                      <p className="text-sm font-bold text-slate-900">{selectedMapNode.pageRank.toFixed(4)}</p>
                    </div>
                  </div>

                  <hr className="border-slate-200" />

                  <div className="space-y-1">
                    {selectedMapNode.isHub && (
                      <p className="text-xs px-2 py-1 bg-amber-50 text-amber-800 rounded-lg font-semibold">🟡 Hub Country</p>
                    )}
                    {selectedMapNode.isCritical && (
                      <p className="text-xs px-2 py-1 bg-red-50 text-red-800 rounded-lg font-semibold">🔴 Critical Connector</p>
                    )}
                    {selectedMapNode.isResilient && (
                      <p className="text-xs px-2 py-1 bg-green-50 text-green-800 rounded-lg font-semibold">🟢 Resilient Node</p>
                    )}
                    {selectedMapNode.isIsolated && (
                      <p className="text-xs px-2 py-1 bg-slate-50 text-slate-800 rounded-lg font-semibold">⚪ Isolated</p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <h3 className="text-lg font-bold text-slate-900">Legend</h3>
                
                <div className="space-y-3 text-xs">
                  <div>
                    <p className="font-bold text-slate-900 mb-1">🟡 Gold</p>
                    <p className="text-slate-700">Hub country (major trader)</p>
                  </div>

                  <div>
                    <p className="font-bold text-slate-900 mb-1">🔴 Red</p>
                    <p className="text-slate-700">Critical connector</p>
                  </div>

                  <div>
                    <p className="font-bold text-slate-900 mb-1">🟢 Green</p>
                    <p className="text-slate-700">Resilient node</p>
                  </div>

                  <div>
                    <p className="font-bold text-slate-900 mb-1">🔵 Blue</p>
                    <p className="text-slate-700">Standard trader</p>
                  </div>

                  <div>
                    <p className="font-bold text-slate-900 mb-1">⚪ Gray</p>
                    <p className="text-slate-700">Isolated</p>
                  </div>

                  <hr className="my-2 border-slate-200" />

                  <div className="text-slate-700">
                    <p className="font-bold text-slate-900">Size = Export volume</p>
                    <p>Larger = more exports</p>
                  </div>

                  <p className="text-xs text-slate-500 italic mt-3">Click on a country marker to view details</p>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
