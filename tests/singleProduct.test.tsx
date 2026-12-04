import { render, screen, waitFor } from "@testing-library/react";
import SingleProductPage from "@/app/products/[id]/page";
import { mockProducts, mockResponse } from "./mockData";

jest.mock("next/navigation", () => ({ useParams: () => ({ id: "d1" }) }));

describe("Single Product page", () => {
  beforeEach(() => {
    global.fetch = jest.fn(() => mockResponse(mockProducts[0])) as jest.Mock;
  });

  test("page exists and shows a loading message first", async () => {
    render(<SingleProductPage />);
    expect(screen.getByText("Loading product...")).toBeInTheDocument();
    await screen.findByRole("heading", { name: "XPS 13" });
  });

  test("requests the product using the id from the URL", async () => {
    render(<SingleProductPage />);
    await waitFor(() => expect(global.fetch).toHaveBeenCalledWith("/api/getProduct?id=d1"));
  });

  test("displays the brand, model, price and description", async () => {
    render(<SingleProductPage />);
    expect(await screen.findByRole("heading", { name: "XPS 13" })).toBeInTheDocument();
    expect(screen.getByText("Dell")).toBeInTheDocument();
    expect(screen.getByText("€1199.00")).toBeInTheDocument();
    expect(screen.getByText("13.4 inch ultrabook")).toBeInTheDocument();
    expect(screen.getByText("ID: d1")).toBeInTheDocument();
  });

  test("has an edit link and a back link", async () => {
    render(<SingleProductPage />);
    await screen.findByRole("heading", { name: "XPS 13" });
    expect(screen.getByRole("link", { name: "Edit product" })).toHaveAttribute("href", "/products/d1/edit");
    expect(screen.getByRole("link", { name: /Back to products/ })).toHaveAttribute("href", "/products");
  });

  test("shows 'No description.' when the description is empty", async () => {
    global.fetch = jest.fn(() => mockResponse({ ...mockProducts[0], description: "" })) as jest.Mock;
    render(<SingleProductPage />);
    expect(await screen.findByText("No description.")).toBeInTheDocument();
  });

  test("displays strange characters safely as text", async () => {
    const weird = "<script>alert('x')</script> 💻 '; DROP TABLE products; --";
    global.fetch = jest.fn(() => mockResponse({ ...mockProducts[0], model: weird })) as jest.Mock;
    render(<SingleProductPage />);
    expect(await screen.findByRole("heading", { name: weird })).toBeInTheDocument();
    expect(document.querySelector("script")).toBeNull();
  });

  test("shows 'Product not found' for an id that doesn't exist", async () => {
    global.fetch = jest.fn(() => mockResponse({ error: "Product not found" }, false, 404)) as jest.Mock;
    render(<SingleProductPage />);
    expect(await screen.findByRole("heading", { name: "Product not found" })).toBeInTheDocument();
  });
});
