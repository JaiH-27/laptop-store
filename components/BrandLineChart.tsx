"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { BrandCount } from "@/lib/brandCounts";

// Recharts uses React components to build the chart and renders it as SVG
export default function BrandLineChart({ data }: { data: BrandCount[] }) {
  return (
    <div>
      <p className="text-center text-sm font-semibold text-gray-600 mb-2">Stock by brand (Recharts)</p>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="brand" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Line type="monotone" dataKey="count" name="Laptops in stock" stroke="#2563eb" strokeWidth={3} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
