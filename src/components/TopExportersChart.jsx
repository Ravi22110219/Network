import { Download } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCurrency } from "../utils/format";

const barPalette = ["#0ea5e9", "#14b8a6", "#f97316", "#e11d48", "#8b5cf6", "#22c55e"];

export function TopExportersChart({ exporters, chartRef, onExportPng }) {
  return (
    <section id="exporters" className="section-shell pt-20">
      <div className="panel p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="section-kicker">Exporter Ranking</p>
            <h2 className="section-title mt-3">Top exporters by total outgoing trade value</h2>
          </div>
          <button
            type="button"
            onClick={onExportPng}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
          >
            <Download size={16} />
            Export chart as PNG
          </button>
        </div>

        <div ref={chartRef} className="mt-8 h-[420px] w-full rounded-3xl bg-slate-50 p-4 sm:p-6">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={exporters} margin={{ top: 20, right: 20, left: 10, bottom: 24 }}>
              <CartesianGrid strokeDasharray="4 4" stroke="#cbd5e1" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "#475569", fontSize: 12 }}
                angle={-20}
                textAnchor="end"
                height={72}
              />
              <YAxis
                tick={{ fill: "#475569", fontSize: 12 }}
                tickFormatter={(value) => formatCurrency(value)}
              />
              <Tooltip
                formatter={(value) => formatCurrency(value)}
                contentStyle={{
                  borderRadius: 20,
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 12px 32px rgba(15,23,42,0.08)",
                }}
              />
              <Bar dataKey="value" radius={[12, 12, 0, 0]}>
                {exporters.map((item, index) => (
                  <Cell key={item.id} fill={barPalette[index % barPalette.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
