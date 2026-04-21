// import { useMemo, useRef } from "react";
// import {
//   ScatterChart,
//   Scatter,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   ResponsiveContainer,
//   Line,
//   LineChart,
//   Legend,
// } from "recharts";
// import { exportElementAsPng } from "../utils/export";
// import { Download, Info } from "lucide-react";

// // ─── Power-law helpers ───────────────────────────────────────────────────────

// /**
//  * Fit y = a * x^(-b) using OLS on log-log transformed data.
//  * Returns { a, b, rSquared } or null if there are fewer than 2 data points.
//  */
// function fitPowerLaw(points) {
//   // points: [{x, y}, ...] where x = degree, y = count
//   const valid = points.filter((p) => p.x > 0 && p.y > 0);
//   if (valid.length < 2) return null;

//   const n = valid.length;
//   const logX = valid.map((p) => Math.log(p.x));
//   const logY = valid.map((p) => Math.log(p.y));

//   const meanX = logX.reduce((s, v) => s + v, 0) / n;
//   const meanY = logY.reduce((s, v) => s + v, 0) / n;

//   let ssXX = 0;
//   let ssXY = 0;
//   for (let i = 0; i < n; i++) {
//     ssXX += (logX[i] - meanX) ** 2;
//     ssXY += (logX[i] - meanX) * (logY[i] - meanY);
//   }

//   if (ssXX === 0) return null;

//   const slope = ssXY / ssXX; // = -b
//   const intercept = meanY - slope * meanX; // = log(a)

//   const a = Math.exp(intercept);
//   const b = -slope;

//   // R²
//   const yPred = logX.map((lx) => slope * lx + intercept);
//   const ssTot = logY.reduce((s, v) => s + (v - meanY) ** 2, 0);
//   const ssRes = logY.reduce((s, v, i) => s + (v - yPred[i]) ** 2, 0);
//   const rSquared = ssTot === 0 ? 1 : 1 - ssRes / ssTot;

//   return { a, b, rSquared };
// }

// // ─── Custom tooltip ──────────────────────────────────────────────────────────

// const CustomTooltip = ({ active, payload }) => {
//   if (!active || !payload?.length) return null;
//   const d = payload[0].payload;
//   return (
//     <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-lg text-sm">
//       <p className="font-semibold text-slate-800">Degree: {d.degree}</p>
//       <p className="text-slate-600">Countries: <span className="font-medium text-brand-600">{d.count}</span></p>
//       {d.fit != null && (
//         <p className="text-slate-500">
//           Power-law fit: <span className="font-medium">{d.fit.toFixed(2)}</span>
//         </p>
//       )}
//     </div>
//   );
// };

// // ─── Main component ──────────────────────────────────────────────────────────

// /**
//  * DegreeDistribution
//  *
//  * Props:
//  *   graph – the activeGraph object already used throughout App.jsx
//  *           It must have graph.nodes (array) and graph.edges (array with .source / .target)
//  */
// export function DegreeDistribution({ graph }) {
//   const chartRef = useRef(null);

//   // 1. Count the degree of every node (in + out edges)
//   const degreeMap = useMemo(() => {
//     if (!graph?.edges?.length) return {};
//     const map = {};
//     for (const edge of graph.edges) {
//       const src = edge.source?.id ?? edge.source;
//       const tgt = edge.target?.id ?? edge.target;
//       map[src] = (map[src] ?? 0) + 1;
//       map[tgt] = (map[tgt] ?? 0) + 1;
//     }
//     return map;
//   }, [graph]);

//   // 2. Build frequency distribution: how many nodes have degree k?
//   const { distributionData, fit, maxDegree, avgDegree } = useMemo(() => {
//     const degrees = Object.values(degreeMap);
//     if (!degrees.length) return { distributionData: [], fit: null, maxDegree: 0, avgDegree: 0 };

//     const freq = {};
//     for (const d of degrees) freq[d] = (freq[d] ?? 0) + 1;

//     const points = Object.entries(freq)
//       .map(([k, v]) => ({ degree: Number(k), count: v }))
//       .sort((a, b) => a.degree - b.degree);

//     const fit = fitPowerLaw(points);

//     // Merge fitted values into the same array for the chart
//     const distributionData = points.map((p) => ({
//       ...p,
//       fit: fit ? fit.a * Math.pow(p.degree, -fit.b) : null,
//     }));

//     const maxDegree = Math.max(...degrees);
//     const avgDegree = (degrees.reduce((s, v) => s + v, 0) / degrees.length).toFixed(1);

//     return { distributionData, fit, maxDegree, avgDegree };
//   }, [degreeMap]);

//   const hasData = distributionData.length > 0;

//   return (
//     <section id="degree-distribution" className="section-shell pt-20">
//       {/* Header */}
//       <div className="flex items-start justify-between gap-4 flex-wrap">
//         <div>
//           <h2 className="text-2xl font-bold text-slate-900">
//             📊 Degree Distribution & Power-Law Fit
//           </h2>
//           <p className="mt-2 text-sm leading-7 text-slate-500 max-w-2xl">
//             Shows how many countries (nodes) have each number of trade connections (degree).
//             Real-world trade networks often follow a <strong>power law</strong> — a few hubs have
//             many connections while most have few.
//           </p>
//         </div>

//         <button
//           type="button"
//           onClick={() => exportElementAsPng(chartRef.current, "degree-distribution.png")}
//           className="flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
//         >
//           <Download size={16} />
//           Export PNG
//         </button>
//       </div>

//       {/* Stat pills */}
//       {hasData && (
//         <div className="mt-6 flex flex-wrap gap-3">
//           <StatPill label="Max Degree" value={maxDegree} />
//           <StatPill label="Avg Degree" value={avgDegree} />
//           {fit && (
//             <>
//               <StatPill label="Power-Law Exponent (β)" value={fit.b.toFixed(3)} />
//               <StatPill label="R² (fit quality)" value={fit.rSquared.toFixed(3)} highlight={fit.rSquared > 0.85} />
//             </>
//           )}
//         </div>
//       )}

//       {/* Chart */}
//       <div ref={chartRef} className="panel mt-6 p-6">
//         {!hasData ? (
//           <div className="flex h-64 items-center justify-center text-slate-400 text-sm">
//             Upload a CSV dataset to see the degree distribution.
//           </div>
//         ) : (
//           <ResponsiveContainer width="100%" height={380}>
//             <LineChart
//               data={distributionData}
//               margin={{ top: 10, right: 30, left: 10, bottom: 30 }}
//             >
//               <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
//               <XAxis
//                 dataKey="degree"
//                 label={{
//                   value: "Degree (number of trade connections)",
//                   position: "insideBottom",
//                   offset: -20,
//                   style: { fontSize: 12, fill: "#64748b" },
//                 }}
//                 tick={{ fontSize: 12, fill: "#64748b" }}
//               />
//               <YAxis
//                 label={{
//                   value: "Number of Countries",
//                   angle: -90,
//                   position: "insideLeft",
//                   offset: 10,
//                   style: { fontSize: 12, fill: "#64748b" },
//                 }}
//                 tick={{ fontSize: 12, fill: "#64748b" }}
//               />
//               <Tooltip content={<CustomTooltip />} />
//               <Legend
//                 verticalAlign="top"
//                 wrapperStyle={{ paddingBottom: 10, fontSize: 13 }}
//               />

//               {/* Actual degree distribution */}
//               <Line
//                 type="monotone"
//                 dataKey="count"
//                 name="Observed frequency"
//                 stroke="#6366f1"
//                 strokeWidth={2}
//                 dot={{ r: 4, fill: "#6366f1", strokeWidth: 0 }}
//                 activeDot={{ r: 6 }}
//               />

//               {/* Power-law fit overlay */}
//               {fit && (
//                 <Line
//                   type="monotone"
//                   dataKey="fit"
//                   name={`Power-law fit  y = ${fit.a.toFixed(2)} · x^(−${fit.b.toFixed(2)})`}
//                   stroke="#f59e0b"
//                   strokeWidth={2}
//                   strokeDasharray="6 3"
//                   dot={false}
//                 />
//               )}
//             </LineChart>
//           </ResponsiveContainer>
//         )}
//       </div>

//       {/* Interpretation card */}
//       {fit && (
//         <div className="mt-4 flex gap-3 rounded-2xl border border-blue-100 bg-blue-50 px-5 py-4 text-sm text-blue-800">
//           <Info size={18} className="mt-0.5 flex-shrink-0 text-blue-500" />
//           <div>
//             <p className="font-semibold">How to read this</p>
//             <p className="mt-1 leading-6">
//               The <strong>purple line</strong> is the real data — how many countries have each
//               degree. The <strong>dashed orange line</strong> is the fitted power-law curve
//               (y&nbsp;=&nbsp;{fit.a.toFixed(2)}&nbsp;·&nbsp;x<sup>−{fit.b.toFixed(2)}</sup>).
//               {fit.rSquared > 0.8
//                 ? " The high R² value confirms this network follows a power-law (scale-free) distribution — typical of hub-driven trade systems."
//                 : " The moderate R² suggests the network partially follows a power law. Some hubs exist but the distribution isn't strongly scale-free."}
//             </p>
//           </div>
//         </div>
//       )}
//     </section>
//   );
// }

// // ─── Helper ──────────────────────────────────────────────────────────────────

// function StatPill({ label, value, highlight }) {
//   return (
//     <div
//       className={`rounded-2xl border px-4 py-2 text-sm ${
//         highlight
//           ? "border-emerald-200 bg-emerald-50 text-emerald-800"
//           : "border-slate-200 bg-slate-50 text-slate-700"
//       }`}
//     >
//       <span className="font-medium">{label}:</span>{" "}
//       <span className="font-bold">{value}</span>
//     </div>
//   );
// }


import { useMemo, useRef } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { exportElementAsPng } from "../utils/export";
import { Download, Info } from "lucide-react";

// ─── Power-law fit ─────────────────────────────────────────

function fitPowerLaw(points) {
  const valid = points.filter((p) => p.degree > 0 && p.count > 0);
  if (valid.length < 2) return null;

  const n = valid.length;
  const logX = valid.map((p) => Math.log(p.degree));
  const logY = valid.map((p) => Math.log(p.count));

  const meanX = logX.reduce((s, v) => s + v, 0) / n;
  const meanY = logY.reduce((s, v) => s + v, 0) / n;

  let ssXX = 0, ssXY = 0;
  for (let i = 0; i < n; i++) {
    ssXX += (logX[i] - meanX) ** 2;
    ssXY += (logX[i] - meanX) * (logY[i] - meanY);
  }

  if (ssXX === 0) return null;

  const slope = ssXY / ssXX;
  const intercept = meanY - slope * meanX;

  const a = Math.exp(intercept);
  const b = -slope;

  const yPred = logX.map((lx) => slope * lx + intercept);
  const ssTot = logY.reduce((s, v) => s + (v - meanY) ** 2, 0);
  const ssRes = logY.reduce((s, v, i) => s + (v - yPred[i]) ** 2, 0);
  const rSquared = ssTot === 0 ? 1 : 1 - ssRes / ssTot;

  return { a, b, rSquared };
}

// ─── Tooltip ─────────────────────────────────────────

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;

  return (
    <div className="bg-white p-3 border rounded shadow text-sm">
      <p><b>Degree:</b> {d.degree}</p>
      <p><b>Countries:</b> {d.count}</p>
    </div>
  );
};

// ─── MAIN COMPONENT ─────────────────────────────────────────

export function DegreeDistribution({ graph }) {
  const chartRef = useRef(null);

  // ✅ STEP 1: Compute degree types
  const { degreeMap, inDegreeMap, outDegreeMap } = useMemo(() => {
    if (!graph?.edges?.length) return { degreeMap: {}, inDegreeMap: {}, outDegreeMap: {} };

    const degreeMap = {};
    const inDegreeMap = {};
    const outDegreeMap = {};

    for (const edge of graph.edges) {
      const src = edge.source?.id ?? edge.source;
      const tgt = edge.target?.id ?? edge.target;

      degreeMap[src] = (degreeMap[src] ?? 0) + 1;
      degreeMap[tgt] = (degreeMap[tgt] ?? 0) + 1;

      outDegreeMap[src] = (outDegreeMap[src] ?? 0) + 1;
      inDegreeMap[tgt] = (inDegreeMap[tgt] ?? 0) + 1;
    }

    return { degreeMap, inDegreeMap, outDegreeMap };
  }, [graph]);

  // ✅ STEP 2: Build distributions
  const buildDistribution = (map) => {
    const values = Object.values(map);
    const freq = {};

    for (const v of values) {
      freq[v] = (freq[v] ?? 0) + 1;
    }

    return Object.entries(freq)
      .map(([k, v]) => ({ degree: Number(k), count: v }))
      .sort((a, b) => a.degree - b.degree);
  };

  const { totalDist, inDist, outDist, fit, maxDegree, avgDegree } = useMemo(() => {
    const totalDist = buildDistribution(degreeMap);
    const inDist = buildDistribution(inDegreeMap);
    const outDist = buildDistribution(outDegreeMap);

    const fit = fitPowerLaw(totalDist);

    const degrees = Object.values(degreeMap);
    const maxDegree = degrees.length ? Math.max(...degrees) : 0;
    const avgDegree = degrees.length
      ? (degrees.reduce((s, v) => s + v, 0) / degrees.length).toFixed(2)
      : 0;

    return { totalDist, inDist, outDist, fit, maxDegree, avgDegree };
  }, [degreeMap, inDegreeMap, outDegreeMap]);

  const hasData = totalDist.length > 0;

  return (
    <div className="p-6">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">📊 Degree Analysis</h2>

        <button
          onClick={() => exportElementAsPng(chartRef.current, "degree.png")}
          className="flex gap-2 items-center border px-3 py-2 rounded"
        >
          <Download size={16} /> Export
        </button>
      </div>

      {/* STATS */}
      {hasData && (
        <div className="flex gap-4 mt-4">
          <div>Max Degree: <b>{maxDegree}</b></div>
          <div>Avg Degree: <b>{avgDegree}</b></div>
          {fit && <div>Power-law β: <b>{fit.b.toFixed(2)}</b></div>}
        </div>
      )}

      <div ref={chartRef}>

        {/* TOTAL DEGREE */}
        <h3 className="mt-6 font-semibold">Total Degree Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={totalDist}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="degree" />
            <YAxis />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="count" fill="#6366f1" />
          </BarChart>
        </ResponsiveContainer>

        {/* IN DEGREE */}
        <h3 className="mt-6 font-semibold">In-Degree (Imports)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={inDist}>
            <XAxis dataKey="degree" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" fill="#10b981" />
          </BarChart>
        </ResponsiveContainer>

        {/* OUT DEGREE */}
        <h3 className="mt-6 font-semibold">Out-Degree (Exports)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={outDist}>
            <XAxis dataKey="degree" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" fill="#f59e0b" />
          </BarChart>
        </ResponsiveContainer>

      </div>

      {/* INTERPRETATION */}
      {fit && (
        <div className="mt-4 p-4 bg-blue-50 border rounded text-sm">
          <p>
            The network shows a power-law distribution (β = {fit.b.toFixed(2)}),
            meaning few countries act as major hubs while most have few connections.
          </p>
        </div>
      )}
    </div>
  );
}

