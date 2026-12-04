"use client";

import { Bar } from "react-chartjs-2";
import { BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Title, Tooltip } from "chart.js";
import type { BrandCount } from "@/lib/brandCounts";

// Chart.js is tree-shakeable, so only the parts we use get registered
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function BrandBarChart({ data }: { data: BrandCount[] }) {
  const chartData = {
    labels: data.map((d) => d.brand),
    datasets: [
      {
        label: "Laptops in stock",
        data: data.map((d) => d.count),
        backgroundColor: ["#2563eb", "#16a34a", "#dc2626", "#9333ea", "#ea580c"],
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: { display: true, text: "Stock by brand (Chart.js)" },
    },
    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
  };

  return <Bar data={chartData} options={options} />;
}
