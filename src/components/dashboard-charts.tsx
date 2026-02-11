"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ComposedChart,
  Line,
} from "recharts";
import type { MonthData } from "@/lib/dashboard-stats";

const chartColors = {
  income: "#10b981",
  tax: "#f59e0b",
  incomeHT: "#34d399",
};

export function DashboardCharts({ data }: { data: MonthData[] }) {
  return (
    <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
      <div className="rounded-2xl border border-white/10 bg-[var(--glass-bg)] p-4 backdrop-blur-xl">
        <h3 className="mb-4 font-elegant text-lg font-semibold text-slate-100">
          Income (TTC) – TND
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis
                dataKey="label"
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                tickFormatter={(v) => `${v}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(5,6,45,0.95)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: "12px",
                }}
                labelStyle={{ color: "#94a3b8" }}
                formatter={(value: number) => [`${value.toFixed(2)} TND`, ""]}
                labelFormatter={(label) => label}
              />
              <Bar
                dataKey="income"
                fill={chartColors.income}
                radius={[4, 4, 0, 0]}
                name="Income (TTC)"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="rounded-2xl border border-white/10 bg-[var(--glass-bg)] p-4 backdrop-blur-xl">
        <h3 className="mb-4 font-elegant text-lg font-semibold text-slate-100">
          Tunisian VAT (TVA) – TND
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis
                dataKey="label"
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                tickFormatter={(v) => `${v}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(5,6,45,0.95)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: "12px",
                }}
                labelStyle={{ color: "#94a3b8" }}
                formatter={(value: number) => [`${value.toFixed(2)} TND`, ""]}
                labelFormatter={(label) => label}
              />
              <Bar
                dataKey="tax"
                fill={chartColors.tax}
                radius={[4, 4, 0, 0]}
                name="VAT (TVA)"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="rounded-2xl border border-white/10 bg-[var(--glass-bg)] p-4 backdrop-blur-xl md:col-span-1 lg:col-span-2">
        <h3 className="mb-4 font-elegant text-lg font-semibold text-slate-100">
          Income vs VAT (12 months)
        </h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis
                dataKey="label"
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                tickFormatter={(v) => `${v}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(5,6,45,0.95)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: "12px",
                }}
                labelStyle={{ color: "#94a3b8" }}
                formatter={(value: number, name: string) => [
                  `${value.toFixed(2)} TND`,
                  name === "income" ? "Income (TTC)" : name === "tax" ? "VAT (TVA)" : "Income (HT)",
                ]}
                labelFormatter={(label) => label}
              />
              <Legend />
              <Bar
                dataKey="incomeHT"
                stackId="a"
                fill={chartColors.incomeHT}
                radius={[0, 0, 0, 0]}
                name="Income (HT)"
              />
              <Bar
                dataKey="tax"
                stackId="a"
                fill={chartColors.tax}
                radius={[4, 4, 0, 0]}
                name="VAT (TVA)"
              />
              <Line
                type="monotone"
                dataKey="income"
                stroke={chartColors.income}
                strokeWidth={2}
                dot={{ fill: chartColors.income, r: 4 }}
                name="Income (TTC)"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          TTC = Toutes taxes comprises | HT = Hors taxes | VAT per Tunisian law (19%, 13%, 7%, 0%)
        </p>
      </div>
    </div>
  );
}
