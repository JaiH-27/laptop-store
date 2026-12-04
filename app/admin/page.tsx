"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { countByBrand, type BrandCount } from "@/lib/brandCounts";

// Optimisation 1: lazy load the chart libraries
// Chart.js and Recharts are big, so they are split into their own JS chunks and only
// downloaded when someone opens the admin page, not on every page of the app
const ChartPlaceholder = () => <div className="h-[300px] animate-pulse bg-gray-100 rounded" />;

const BrandBarChart = dynamic(() => import("@/components/BrandBarChart"), {
  ssr: false,
  loading: ChartPlaceholder,
});

const BrandLineChart = dynamic(() => import("@/components/BrandLineChart"), {
  ssr: false,
  loading: ChartPlaceholder,
});

export default function AdminPage() {
  const [counts, setCounts] = useState<BrandCount[]>([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/getAll")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((products) => {
        setCounts(countByBrand(products));
        setTotal(products.length);
      })
      .catch(() => setError("Could not load products"));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Admin - Stock Stats</h1>

      {error && <p role="alert" className="text-red-600">{error}</p>}

      <div className="card">
        <p className="mb-2">Total laptops in stock: <strong data-testid="total">{total}</strong></p>
        <table className="text-sm">
          <tbody>
            {counts.map((c) => (
              <tr key={c.brand}>
                <td className="pr-6">{c.brand}</td>
                <td data-testid={`count-${c.brand}`}>{c.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="card">
          <BrandBarChart data={counts} />
        </div>
        <div className="card">
          <BrandLineChart data={counts} />
        </div>
      </div>
    </div>
  );
}
