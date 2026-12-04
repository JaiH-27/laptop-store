import React from "react";
import { render, screen } from "@testing-library/react";
import BrandBarChart from "@/components/BrandBarChart";
import BrandLineChart from "@/components/BrandLineChart";

const data = [
  { brand: "Acer", count: 2 },
  { brand: "Dell", count: 4 },
  { brand: "Lenovo", count: 4 },
];

// jsdom has no <canvas>, so the Chart.js Bar component is replaced with a stub that shows its props
jest.mock("react-chartjs-2", () => ({
  Bar: ({ data }: { data: { labels: string[]; datasets: { data: number[] }[] } }) => (
    <div data-testid="bar-chart">
      {data.labels.join(",")}|{data.datasets[0].data.join(",")}
    </div>
  ),
}));

// jsdom has no layout size, so give the Recharts container a fixed size
jest.mock("recharts", () => {
  const actual = jest.requireActual("recharts");
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: React.ReactElement }) => (
      <div data-testid="line-container">
        {React.cloneElement(children as React.ReactElement<{ width: number; height: number }>, {
          width: 500,
          height: 300,
        })}
      </div>
    ),
  };
});

describe("Bar chart (Chart.js)", () => {
  test("gets the brand names as labels and the counts as data", () => {
    render(<BrandBarChart data={data} />);
    expect(screen.getByTestId("bar-chart")).toHaveTextContent("Acer,Dell,Lenovo|2,4,4");
  });
});

describe("Line chart (Recharts)", () => {
  test("renders an SVG line chart with a title", () => {
    const { container } = render(<BrandLineChart data={data} />);
    expect(screen.getByText("Stock by brand (Recharts)")).toBeInTheDocument();
    expect(container.querySelector("svg")).not.toBeNull();
  });
});
