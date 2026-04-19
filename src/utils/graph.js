import { clamp } from "./format";
import { getCountryMeta } from "./countryMeta";

const REQUIRED_COLUMNS = ["reporterISO", "reporterDesc", "partnerISO", "partnerDesc"];

const sum = (values) => values.reduce((total, value) => total + value, 0);

const unique = (values) => [...new Set(values)];

const normalizeValue = (value) => {
  const numeric = Number.parseFloat(String(value ?? "").replace(/,/g, ""));
  return Number.isFinite(numeric) ? numeric : 0;
};

const normalizeText = (value) => String(value ?? "").trim();

const percentile = (values, ratio) => {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.max(0, Math.floor((sorted.length - 1) * ratio)));
  return sorted[index];
};

const buildNeighbors = (nodeIds, edges, directed = true) => {
  const adjacency = new Map(nodeIds.map((id) => [id, []]));

  edges.forEach((edge) => {
    if (adjacency.has(edge.source)) adjacency.get(edge.source).push(edge.target);
    if (!directed && adjacency.has(edge.target)) adjacency.get(edge.target).push(edge.source);
  });

  return adjacency;
};

const weaklyConnectedComponents = (nodeIds, edges) => {
  const adjacency = new Map(nodeIds.map((id) => [id, new Set()]));

  edges.forEach((edge) => {
    adjacency.get(edge.source)?.add(edge.target);
    adjacency.get(edge.target)?.add(edge.source);
  });

  const visited = new Set();
  const components = [];

  nodeIds.forEach((nodeId) => {
    if (visited.has(nodeId)) return;

    const stack = [nodeId];
    const component = [];
    visited.add(nodeId);

    while (stack.length) {
      const current = stack.pop();
      component.push(current);

      adjacency.get(current)?.forEach((neighbor) => {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          stack.push(neighbor);
        }
      });
    }

    components.push(component);
  });

  return components;
};

const computeReachability = (nodeIds, edges) => {
  if (nodeIds.length <= 1) {
    return {
      ratio: 0,
      reachableCounts: Object.fromEntries(nodeIds.map((id) => [id, 0])),
    };
  }

  const adjacency = buildNeighbors(nodeIds, edges, true);
  const reachableCounts = {};
  let totalReachablePairs = 0;

  nodeIds.forEach((start) => {
    const visited = new Set([start]);
    const queue = [start];

    while (queue.length) {
      const current = queue.shift();
      adjacency.get(current)?.forEach((neighbor) => {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      });
    }

    const reachable = Math.max(0, visited.size - 1);
    reachableCounts[start] = reachable;
    totalReachablePairs += reachable;
  });

  return {
    ratio: totalReachablePairs / (nodeIds.length * (nodeIds.length - 1)),
    reachableCounts,
  };
};

const computePageRank = (nodeIds, edges, damping = 0.85, iterations = 40) => {
  if (!nodeIds.length) return {};

  const count = nodeIds.length;
  const outgoingWeight = Object.fromEntries(nodeIds.map((id) => [id, 0]));
  const incoming = Object.fromEntries(nodeIds.map((id) => [id, []]));

  edges.forEach((edge) => {
    outgoingWeight[edge.source] += edge.weight;
    incoming[edge.target].push(edge);
  });

  let ranks = Object.fromEntries(nodeIds.map((id) => [id, 1 / count]));

  for (let iteration = 0; iteration < iterations; iteration += 1) {
    const nextRanks = Object.fromEntries(nodeIds.map((id) => [id, (1 - damping) / count]));
    let danglingContribution = 0;

    nodeIds.forEach((nodeId) => {
      if (outgoingWeight[nodeId] === 0) {
        danglingContribution += ranks[nodeId] / count;
      }
    });

    nodeIds.forEach((nodeId) => {
      nextRanks[nodeId] += damping * danglingContribution;

      incoming[nodeId].forEach((edge) => {
        const share = edge.weight / Math.max(outgoingWeight[edge.source], 1);
        nextRanks[nodeId] += damping * ranks[edge.source] * share;
      });
    });

    ranks = nextRanks;
  }

  return ranks;
};

const computeBetweenness = (nodeIds, edges) => {
  const adjacency = buildNeighbors(nodeIds, edges, true);
  const betweenness = Object.fromEntries(nodeIds.map((id) => [id, 0]));

  nodeIds.forEach((source) => {
    const stack = [];
    const predecessors = Object.fromEntries(nodeIds.map((id) => [id, []]));
    const sigma = Object.fromEntries(nodeIds.map((id) => [id, 0]));
    const distance = Object.fromEntries(nodeIds.map((id) => [id, -1]));
    sigma[source] = 1;
    distance[source] = 0;

    const queue = [source];
    while (queue.length) {
      const vertex = queue.shift();
      stack.push(vertex);

      adjacency.get(vertex)?.forEach((neighbor) => {
        if (distance[neighbor] < 0) {
          queue.push(neighbor);
          distance[neighbor] = distance[vertex] + 1;
        }

        if (distance[neighbor] === distance[vertex] + 1) {
          sigma[neighbor] += sigma[vertex];
          predecessors[neighbor].push(vertex);
        }
      });
    }

    const dependency = Object.fromEntries(nodeIds.map((id) => [id, 0]));
    while (stack.length) {
      const vertex = stack.pop();
      predecessors[vertex].forEach((predecessor) => {
        if (sigma[vertex] !== 0) {
          dependency[predecessor] +=
            (sigma[predecessor] / sigma[vertex]) * (1 + dependency[vertex]);
        }
      });

      if (vertex !== source) {
        betweenness[vertex] += dependency[vertex];
      }
    }
  });

  return betweenness;
};

const shortestDirectedPath = (edges, start, target, bannedNodes = new Set(), maxDepth = 6) => {
  const nodeIds = unique(edges.flatMap((edge) => [edge.source, edge.target]));
  const adjacency = buildNeighbors(nodeIds, edges, true);
  const visited = new Set([start]);
  const queue = [[start]];

  while (queue.length) {
    const path = queue.shift();
    const last = path[path.length - 1];

    if (path.length > maxDepth) continue;
    if (last === target) return path;

    adjacency.get(last)?.forEach((neighbor) => {
      if (!visited.has(neighbor) && !bannedNodes.has(neighbor)) {
        visited.add(neighbor);
        queue.push([...path, neighbor]);
      }
    });
  }

  return null;
};

const withMetricRanks = (nodes, key) =>
  [...nodes].sort((a, b) => (b[key] || 0) - (a[key] || 0)).map((node, index) => ({
    ...node,
    rank: index + 1,
  }));

export const validateTradeRows = (rows) => {
  if (!Array.isArray(rows) || !rows.length) {
    throw new Error("The CSV is empty. Please provide a trade dataset with country rows.");
  }

  const firstRow = rows[0];
  const missing = REQUIRED_COLUMNS.filter((column) => !(column in firstRow));

  if (missing.length) {
    throw new Error(
      `Invalid CSV format. Missing required column(s): ${missing.join(", ")}.`,
    );
  }
};

export const parseTradeRows = (rows, options = {}) => {
  validateTradeRows(rows);

  const edgeMap = new Map();
  const nodeSeedMap = new Map();
  const years = new Set();
  const commodities = new Set();
  const flowLabels = new Set();

  rows.forEach((row) => {
    const flowCode = normalizeText(row.flowCode).toUpperCase();
    const flowDesc = normalizeText(row.flowDesc).toLowerCase();
    const isExport = flowCode === "X" || flowDesc.includes("export");
    const isImport = flowCode === "M" || flowDesc.includes("import");

    if (!isExport && !isImport) return;

    const reporterISO = normalizeText(row.reporterISO).toUpperCase();
    const partnerISO = normalizeText(row.partnerISO).toUpperCase();
    const reporterName = normalizeText(row.reporterDesc);
    const partnerName = normalizeText(row.partnerDesc);

    if (!reporterISO || !partnerISO) return;
    if (reporterISO === "W00" || partnerISO === "W00") return;

    const sourceISO = isExport ? reporterISO : partnerISO;
    const sourceName = isExport ? reporterName : partnerName;
    const targetISO = isExport ? partnerISO : reporterISO;
    const targetName = isExport ? partnerName : reporterName;
    if (sourceISO === targetISO) return;

    const weight =
      normalizeValue(row.primaryValue) ||
      normalizeValue(row.fobvalue) ||
      normalizeValue(row.cifvalue);
    if (weight <= 0) return;

    const quantity = normalizeValue(row.qty);
    const commodity = normalizeText(row.cmdDesc) || "Unspecified commodity";
    const key = `${sourceISO}__${targetISO}`;

    if (!edgeMap.has(key)) {
      edgeMap.set(key, {
        id: key,
        source: sourceISO,
        target: targetISO,
        weight: 0,
        quantity: 0,
        rowCount: 0,
        commodities: new Set(),
        years: new Set(),
        labels: new Set(),
        metadataRows: [],
      });
    }

    const edge = edgeMap.get(key);
    edge.weight += weight;
    edge.quantity += quantity;
    edge.rowCount += 1;
    edge.commodities.add(commodity);
    edge.years.add(normalizeText(row.refYear) || normalizeText(row.period) || "Unknown");
    edge.labels.add(isExport ? "Export" : "Import");
    edge.metadataRows.push({
      commodity,
      value: weight,
      refYear: normalizeText(row.refYear),
      cmdCode: normalizeText(row.cmdCode),
    });

    nodeSeedMap.set(sourceISO, {
      id: sourceISO,
      iso: sourceISO,
      label: sourceName,
      ...getCountryMeta(sourceISO, sourceName),
    });
    nodeSeedMap.set(targetISO, {
      id: targetISO,
      iso: targetISO,
      label: targetName,
      ...getCountryMeta(targetISO, targetName),
    });

    years.add(normalizeText(row.refYear) || normalizeText(row.period) || "Unknown");
    commodities.add(commodity);
    flowLabels.add(isExport ? "Export" : "Import");
  });

  const edges = [...edgeMap.values()].map((edge) => ({
    ...edge,
    commodities: [...edge.commodities],
    years: [...edge.years],
    directionLabel: [...edge.labels].join(" / "),
    label: `${edge.source} -> ${edge.target}`,
  }));

  return buildTradeGraph({
    nodes: [...nodeSeedMap.values()],
    edges,
    metadata: {
      ...options.metadata,
      rowCount: rows.length,
      uniqueYears: [...years].filter(Boolean),
      commodityCount: commodities.size,
      topCommodityLabels: [...commodities].slice(0, 6),
      flowLabels: [...flowLabels],
    },
  });
};

export const buildTradeGraph = ({ nodes = [], edges = [], metadata = {} }) => {
  const nodeMap = new Map(
    nodes.map((node) => [
      node.id,
      {
        ...node,
        inDegree: 0,
        outDegree: 0,
        degree: 0,
        totalIncoming: 0,
        totalOutgoing: 0,
        totalTrade: 0,
        partnerSet: new Set(),
        incomingPartners: new Map(),
        outgoingPartners: new Map(),
      },
    ]),
  );

  edges.forEach((edge) => {
    if (!nodeMap.has(edge.source)) {
      nodeMap.set(edge.source, {
        id: edge.source,
        iso: edge.source,
        label: edge.source,
        ...getCountryMeta(edge.source, edge.source),
        inDegree: 0,
        outDegree: 0,
        degree: 0,
        totalIncoming: 0,
        totalOutgoing: 0,
        totalTrade: 0,
        partnerSet: new Set(),
        incomingPartners: new Map(),
        outgoingPartners: new Map(),
      });
    }

    if (!nodeMap.has(edge.target)) {
      nodeMap.set(edge.target, {
        id: edge.target,
        iso: edge.target,
        label: edge.target,
        ...getCountryMeta(edge.target, edge.target),
        inDegree: 0,
        outDegree: 0,
        degree: 0,
        totalIncoming: 0,
        totalOutgoing: 0,
        totalTrade: 0,
        partnerSet: new Set(),
        incomingPartners: new Map(),
        outgoingPartners: new Map(),
      });
    }

    const sourceNode = nodeMap.get(edge.source);
    const targetNode = nodeMap.get(edge.target);

    sourceNode.outDegree += 1;
    sourceNode.degree += 1;
    sourceNode.totalOutgoing += edge.weight;
    sourceNode.totalTrade += edge.weight;
    sourceNode.partnerSet.add(edge.target);
    sourceNode.outgoingPartners.set(edge.target, {
      id: edge.target,
      label: targetNode.label || targetNode.name || edge.target,
      value: edge.weight,
    });

    targetNode.inDegree += 1;
    targetNode.degree += 1;
    targetNode.totalIncoming += edge.weight;
    targetNode.totalTrade += edge.weight;
    targetNode.partnerSet.add(edge.source);
    targetNode.incomingPartners.set(edge.source, {
      id: edge.source,
      label: sourceNode.label || sourceNode.name || edge.source,
      value: edge.weight,
    });
  });

  const nodeIds = [...nodeMap.keys()];
  const pageRank = computePageRank(nodeIds, edges);
  const betweenness = computeBetweenness(nodeIds, edges);
  const components = weaklyConnectedComponents(nodeIds, edges);
  const reachability = computeReachability(nodeIds, edges);
  const componentIndex = {};
  components.forEach((component, index) => {
    component.forEach((nodeId) => {
      componentIndex[nodeId] = index;
    });
  });

  const componentSizes = components.map((component) => component.length);
  const nodesWithMetrics = [...nodeMap.values()].map((node) => ({
    ...node,
    partnerCount: node.partnerSet.size,
    degreeCentrality: nodeIds.length > 1 ? node.degree / (nodeIds.length - 1) : 0,
    betweenness: betweenness[node.id] || 0,
    pageRank: pageRank[node.id] || 0,
    reachableCount: reachability.reachableCounts[node.id] || 0,
    componentIndex: componentIndex[node.id] ?? -1,
    componentSize: componentSizes[componentIndex[node.id] ?? 0] ?? 1,
    topTradePartners: [
      ...node.outgoingPartners.values(),
      ...node.incomingPartners.values(),
    ]
      .sort((a, b) => b.value - a.value)
      .slice(0, 5),
    topOutgoingPartners: [...node.outgoingPartners.values()]
      .sort((a, b) => b.value - a.value)
      .slice(0, 5),
    topIncomingPartners: [...node.incomingPartners.values()]
      .sort((a, b) => b.value - a.value)
      .slice(0, 5),
  }));

  const degreeScores = nodesWithMetrics.map((node) => node.degreeCentrality);
  const pageRankScores = nodesWithMetrics.map((node) => node.pageRank);
  const betweennessScores = nodesWithMetrics.map((node) => node.betweenness);
  const maxPageRank = Math.max(...pageRankScores, 0.00001);
  const maxBetweenness = Math.max(...betweennessScores, 0.00001);
  const maxDegree = Math.max(...degreeScores, 0.00001);

  const scoredNodes = nodesWithMetrics.map((node) => {
    const hubScore =
      (node.degreeCentrality / maxDegree) * 0.45 +
      (node.pageRank / maxPageRank) * 0.35 +
      (node.betweenness / maxBetweenness) * 0.2;

    return {
      ...node,
      hubScore,
    };
  });

  const hubThreshold = percentile(scoredNodes.map((node) => node.hubScore), 0.82);
  const criticalThreshold = percentile(scoredNodes.map((node) => node.betweenness), 0.8);

  const finalNodes = scoredNodes.map((node) => ({
    ...node,
    isHub: node.hubScore >= hubThreshold,
    isCritical: node.betweenness >= criticalThreshold && node.componentSize > 1,
    isIsolated: node.degree === 0,
    isResilient:
      node.inDegree > 0 &&
      node.outDegree > 0 &&
      node.partnerCount >= 3 &&
      node.betweenness < criticalThreshold,
  }));

  const totalWeight = sum(edges.map((edge) => edge.weight));
  const totalNodes = finalNodes.length;
  const totalEdges = edges.length;

  const metrics = {
    totalNodes,
    totalEdges,
    totalTradeValue: totalWeight,
    averageDegree: totalNodes ? (2 * totalEdges) / totalNodes : 0,
    density: totalNodes > 1 ? totalEdges / (totalNodes * (totalNodes - 1)) : 0,
    connectedComponents: components.length,
    largestComponent: Math.max(...componentSizes, 0),
    reachabilityRatio: reachability.ratio,
    topExporters: withMetricRanks(
      finalNodes.map((node) => ({
        id: node.id,
        label: node.label || node.name || node.id,
        value: node.totalOutgoing,
      })),
      "value",
    ).slice(0, 10),
    topHubsByDegree: withMetricRanks(finalNodes, "degreeCentrality").slice(0, 5),
    topHubsByBetweenness: withMetricRanks(finalNodes, "betweenness").slice(0, 5),
    topHubsByPageRank: withMetricRanks(finalNodes, "pageRank").slice(0, 5),
  };

  const edgeWeights = edges.map((edge) => edge.weight);
  const maxEdgeWeight = Math.max(...edgeWeights, 1);

  const finalEdges = edges.map((edge) => {
    const sourceNode = finalNodes.find((node) => node.id === edge.source);
    const targetNode = finalNodes.find((node) => node.id === edge.target);
    const normalizedWeight = edge.weight / maxEdgeWeight;

    return {
      ...edge,
      sourceName: sourceNode?.label || sourceNode?.name || edge.source,
      targetName: targetNode?.label || targetNode?.name || edge.target,
      normalizedWeight,
      strokeWidth: clamp(1.8 + normalizedWeight * 7, 1.8, 8.8),
      opacity: clamp(0.2 + normalizedWeight * 0.75, 0.2, 0.95),
    };
  });

  const nodeLookup = Object.fromEntries(finalNodes.map((node) => [node.id, node]));
  const edgeLookup = Object.fromEntries(finalEdges.map((edge) => [edge.id, edge]));

  return {
    nodes: finalNodes,
    edges: finalEdges,
    nodeLookup,
    edgeLookup,
    metrics,
    metadata,
  };
};

export const filterTradeGraph = (graph, filters) => {
  if (!graph?.nodes?.length) return buildTradeGraph({ nodes: [], edges: [], metadata: graph?.metadata });

  const minTradeValue = Number(filters.minTradeValue || 0);
  const topNExporters = Number(filters.topNExporters || 0);
  const search = normalizeText(filters.search).toLowerCase();

  let edges = graph.edges.filter((edge) => edge.weight >= minTradeValue);

  if (topNExporters > 0) {
    const topExporterIds = new Set(graph.metrics.topExporters.slice(0, topNExporters).map((item) => item.id));
    edges = edges.filter((edge) => topExporterIds.has(edge.source));
  }

  let selectedNodeIds = new Set(graph.nodes.map((node) => node.id));
  if (search) {
    const matches = graph.nodes.filter(
      (node) =>
        String(node.label || node.name || "")
          .toLowerCase()
          .includes(search) || node.id.toLowerCase().includes(search),
    );

    selectedNodeIds = new Set(matches.map((node) => node.id));
    edges.forEach((edge) => {
      if (selectedNodeIds.has(edge.source) || selectedNodeIds.has(edge.target)) {
        selectedNodeIds.add(edge.source);
        selectedNodeIds.add(edge.target);
      }
    });
  }

  const filteredNodes = graph.nodes.filter((node) => selectedNodeIds.has(node.id));
  const visibleNodeIds = new Set(filteredNodes.map((node) => node.id));
  const filteredEdges = edges.filter(
    (edge) => visibleNodeIds.has(edge.source) && visibleNodeIds.has(edge.target),
  );

  return buildTradeGraph({
    nodes: filteredNodes,
    edges: filteredEdges,
    metadata: {
      ...graph.metadata,
      filters,
      isFiltered: true,
    },
  });
};

export const removeNodesFromGraph = (graph, removedNodeIds = []) => {
  if (!removedNodeIds.length) return graph;
  const removed = new Set(removedNodeIds);

  return buildTradeGraph({
    nodes: graph.nodes.filter((node) => !removed.has(node.id)),
    edges: graph.edges.filter((edge) => !removed.has(edge.source) && !removed.has(edge.target)),
    metadata: {
      ...graph.metadata,
      removedNodeIds,
    },
  });
};

export const compareGraphs = (beforeGraph, afterGraph, removedNodeIds = []) => {
  const removed = new Set(removedNodeIds);
  const beforeNodeLookup = beforeGraph.nodeLookup ?? {};
  const afterNodeLookup = afterGraph.nodeLookup ?? {};
  const afterEdgeIds = new Set(afterGraph.edges.map((edge) => edge.id));
  const removedNodes = removedNodeIds.map((nodeId) => beforeNodeLookup[nodeId]).filter(Boolean);
  const affectedNodes = afterGraph.nodes
    .filter((node) => (beforeNodeLookup[node.id]?.reachableCount ?? 0) > node.reachableCount)
    .sort(
      (a, b) =>
        (beforeNodeLookup[b.id]?.reachableCount ?? 0) -
        b.reachableCount -
        ((beforeNodeLookup[a.id]?.reachableCount ?? 0) - a.reachableCount),
    );
  const isolatedNodes = afterGraph.nodes.filter(
    (node) => node.isIsolated && (beforeNodeLookup[node.id]?.degree ?? 0) > 0,
  );
  const affectedEdges = beforeGraph.edges.filter(
    (edge) =>
      !afterEdgeIds.has(edge.id) &&
      (removed.has(edge.source) || removed.has(edge.target) || !afterNodeLookup[edge.source] || !afterNodeLookup[edge.target]),
  );

  const reachabilityDrop = beforeGraph.metrics.reachabilityRatio - afterGraph.metrics.reachabilityRatio;
  const componentsDelta =
    afterGraph.metrics.connectedComponents - beforeGraph.metrics.connectedComponents;
  const largestComponentLoss =
    beforeGraph.metrics.largestComponent - afterGraph.metrics.largestComponent;

  const robustnessScore = clamp(
    100 -
      reachabilityDrop * 100 * 60 -
      Math.max(0, componentsDelta) * 8 -
      Math.max(0, largestComponentLoss) * 1.2 -
      isolatedNodes.length * 1.5,
    5,
    100,
  );

  const vulnerabilityScore = 100 - robustnessScore;
  const removedHub = removedNodes.some((node) => node.isHub);

  let explanation =
    "The trade network remains comparatively resilient, with alternate connections still supporting flow redistribution.";
  if (reachabilityDrop > 0.18 || componentsDelta >= 3) {
    explanation =
      "Removing the selected country fragments the network and sharply reduces how many destinations remain reachable through the directed trade graph.";
  } else if (reachabilityDrop > 0.08 || largestComponentLoss > 8) {
    explanation =
      "The disruption creates noticeable rerouting pressure. Several countries keep trading links, but the network loses efficiency and central coordination.";
  } else if (removedHub) {
    explanation =
      "A major hub was removed. The graph absorbs part of the shock, but trade centrality shifts quickly toward secondary connector countries.";
  }

  const centralityShift = afterGraph.nodes
    .map((node) => ({
      id: node.id,
      label: node.label || node.name || node.id,
      deltaPageRank: node.pageRank - (beforeNodeLookup[node.id]?.pageRank ?? 0),
    }))
    .filter((node) => Math.abs(node.deltaPageRank) > 0.000001)
    .sort((a, b) => Math.abs(b.deltaPageRank) - Math.abs(a.deltaPageRank))
    .slice(0, 6);

  return {
    removedNodes,
    removedHub,
    affectedNodes,
    affectedEdges,
    isolatedNodes,
    reachabilityDrop,
    componentsDelta,
    largestComponentLoss,
    robustnessScore,
    vulnerabilityScore,
    explanation,
    centralityShift,
  };
};

export const analyzeRecovery = (beforeGraph, afterGraph, removedNodeIds = []) => {
  const removed = new Set(removedNodeIds);
  const alternativeHubs = afterGraph.metrics.topHubsByPageRank
    .filter((node) => !removed.has(node.id))
    .slice(0, 4)
    .map((node) => ({
      id: node.id,
      label: node.label || node.name || node.id,
      score: node.pageRank,
    }));

  const routes = [];

  removedNodeIds.forEach((removedNodeId) => {
    const inbound = beforeGraph.edges.filter((edge) => edge.target === removedNodeId);
    const outbound = beforeGraph.edges.filter((edge) => edge.source === removedNodeId);

    inbound.slice(0, 4).forEach((sourceEdge) => {
      outbound.slice(0, 4).forEach((targetEdge) => {
        if (sourceEdge.source === targetEdge.target) return;
        const path = shortestDirectedPath(
          afterGraph.edges,
          sourceEdge.source,
          targetEdge.target,
          removed,
          5,
        );
        if (path) {
          routes.push({
            from: beforeGraph.nodeLookup[sourceEdge.source]?.label || sourceEdge.source,
            to: beforeGraph.nodeLookup[targetEdge.target]?.label || targetEdge.target,
            route: path.map((nodeId) => beforeGraph.nodeLookup[nodeId]?.label || nodeId),
          });
        }
      });
    });
  });

  const uniqueRoutes = unique(routes.map((route) => route.route.join(" > "))).map((signature) =>
    routes.find((route) => route.route.join(" > ") === signature),
  );

  const comparison = compareGraphs(beforeGraph, afterGraph, removedNodeIds);
  const recommendations = [
    comparison.removedHub
      ? "Promote secondary hubs with strong PageRank to absorb rerouted export flows."
      : "Strengthen well-connected exporters so traffic can be redistributed without overloading a single partner.",
    comparison.componentsDelta > 0
      ? "Prioritize reconnecting fragmented components through countries that still bridge multiple regions."
      : "Preserve redundant regional links to keep reachability high during future disruptions.",
    uniqueRoutes.length
      ? "Use the shortest alternate routes below to maintain trade continuity while the disrupted hub is offline."
      : "Create new bilateral links between affected predecessor and successor countries because few short alternate routes exist.",
  ];

  return {
    alternativeHubs,
    alternativeRoutes: uniqueRoutes.slice(0, 5),
    recommendations,
  };
};

export const buildNodeExportRows = (graph) =>
  graph.nodes.map((node) => ({
    iso: node.id,
    country: node.label || node.name || node.id,
    latitude: node.lat,
    longitude: node.lng,
    outDegree: node.outDegree,
    inDegree: node.inDegree,
    totalOutgoing: node.totalOutgoing,
    totalIncoming: node.totalIncoming,
    degreeCentrality: node.degreeCentrality,
    betweenness: node.betweenness,
    pageRank: node.pageRank,
    isHub: node.isHub,
    isCritical: node.isCritical,
  }));

export const buildEdgeExportRows = (graph) =>
  graph.edges.map((edge) => ({
    sourceISO: edge.source,
    sourceCountry: edge.sourceName,
    targetISO: edge.target,
    targetCountry: edge.targetName,
    direction: edge.directionLabel,
    tradeValue: edge.weight,
    quantity: edge.quantity,
    topCommodities: edge.commodities.join("; "),
    years: edge.years.join("; "),
  }));
