import { render, screen } from "@testing-library/react";
import AdminPage from "@/app/admin/page";
import { countByBrand } from "@/lib/brandCounts";
import { mockProducts, mockResponse } from "./mockData";

// next/dynamic is replaced with a simple stub so we can check what data is passed to the charts
jest.mock("next/dynamic", () => () => {
  const ChartStub = ({ data }: { data: unknown }) => <div data-testid="chart">{JSON.stringify(data)}</div>;
  return ChartStub;
});

describe("Admin stats page", () => {
  beforeEach(() => {
    global.fetch = jest.fn(() => mockResponse(mockProducts)) as jest.Mock;
  });

  test("page exists with a heading", async () => {
    render(<AdminPage />);
    expect(screen.getByRole("heading", { name: "Admin - Stock Stats" })).toBeInTheDocument();
    await screen.findByText("Dell");
  });

  test("gets all products from the database API", async () => {
    render(<AdminPage />);
    await screen.findByText("Dell");
    expect(global.fetch).toHaveBeenCalledWith("/api/getAll");
  });

  test("shows the correct count for each brand", async () => {
    render(<AdminPage />);
    await screen.findByText("Dell");
    expect(screen.getByTestId("count-Dell")).toHaveTextContent("4");
    expect(screen.getByTestId("count-Lenovo")).toHaveTextContent("4");
    expect(screen.getByTestId("count-Acer")).toHaveTextContent("2");
    expect(screen.getByTestId("total")).toHaveTextContent("10");
  });

  test("renders two charts (bar and line) with the brand counts", async () => {
    render(<AdminPage />);
    await screen.findByText("Dell");
    const charts = screen.getAllByTestId("chart");
    expect(charts).toHaveLength(2);
    const expected = JSON.stringify(countByBrand(mockProducts));
    charts.forEach((c) => expect(c).toHaveTextContent(expected));
  });

  test("shows an error if the products can't be loaded", async () => {
    global.fetch = jest.fn(() => mockResponse({}, false, 500)) as jest.Mock;
    render(<AdminPage />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load products");
  });
});

describe("countByBrand", () => {
  test("counts 4 Dell, 4 Lenovo and 2 Acer, sorted by name", () => {
    expect(countByBrand(mockProducts)).toEqual([
      { brand: "Acer", count: 2 },
      { brand: "Dell", count: 4 },
      { brand: "Lenovo", count: 4 },
    ]);
  });

  test("returns an empty list when there are no products", () => {
    expect(countByBrand([])).toEqual([]);
  });
});
