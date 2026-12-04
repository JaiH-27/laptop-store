import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ProductsPage from "@/app/products/page";
import { mockProducts, mockResponse } from "./mockData";

describe("Products list page", () => {
  beforeEach(() => {
    global.fetch = jest.fn(() => mockResponse(mockProducts)) as jest.Mock;
    window.confirm = jest.fn(() => true);
  });

  test("page exists and has a heading", async () => {
    render(<ProductsPage />);
    expect(screen.getByRole("heading", { name: "Products" })).toBeInTheDocument();
    await screen.findAllByTestId("product-card");
  });

  test("calls the getAll API route", async () => {
    render(<ProductsPage />);
    await waitFor(() => expect(global.fetch).toHaveBeenCalledWith("/api/getAll"));
  });

  test("shows a loading message before the data arrives", async () => {
    render(<ProductsPage />);
    expect(screen.getByText("Loading products...")).toBeInTheDocument();
    await screen.findAllByTestId("product-card");
  });

  test("displays all 10 laptops from the database", async () => {
    render(<ProductsPage />);
    expect(await screen.findAllByTestId("product-card")).toHaveLength(10);
  });

  test("shows brand, model and price for each product", async () => {
    render(<ProductsPage />);
    expect(await screen.findByText("XPS 13")).toBeInTheDocument();
    expect(screen.getByText("€1199.00")).toBeInTheDocument();
    expect(screen.getAllByText("Dell")).toHaveLength(4);
    expect(screen.getAllByText("Lenovo")).toHaveLength(4);
    expect(screen.getAllByText("Acer")).toHaveLength(2);
  });

  test("each product links to its view and edit pages", async () => {
    render(<ProductsPage />);
    await screen.findAllByTestId("product-card");
    expect(screen.getAllByRole("link", { name: "View" })[0]).toHaveAttribute("href", "/products/d1");
    expect(screen.getAllByRole("link", { name: "Edit" })[0]).toHaveAttribute("href", "/products/d1/edit");
  });

  test("shows a message when there are no products", async () => {
    global.fetch = jest.fn(() => mockResponse([])) as jest.Mock;
    render(<ProductsPage />);
    expect(await screen.findByText("No products in the database yet.")).toBeInTheDocument();
  });

  test("shows an error if the API fails", async () => {
    global.fetch = jest.fn(() => mockResponse({ error: "x" }, false, 500)) as jest.Mock;
    render(<ProductsPage />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load products");
  });

  test("delete button calls the delete API and reloads the list", async () => {
    render(<ProductsPage />);
    await screen.findAllByTestId("product-card");

    await userEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]);

    expect(global.fetch).toHaveBeenCalledWith("/api/deleteProduct?id=d1", { method: "DELETE" });
    await waitFor(() => expect((global.fetch as jest.Mock).mock.calls.length).toBe(3));
  });

  test("does not delete if the user cancels the confirm box", async () => {
    window.confirm = jest.fn(() => false);
    render(<ProductsPage />);
    await screen.findAllByTestId("product-card");

    await userEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]);

    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  test("shows an error if the delete fails", async () => {
    render(<ProductsPage />);
    await screen.findAllByTestId("product-card");
    (global.fetch as jest.Mock).mockImplementationOnce(() => mockResponse({}, false, 500));

    await userEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]);

    expect(await screen.findByRole("alert")).toHaveTextContent("Could not delete product");
  });
});
