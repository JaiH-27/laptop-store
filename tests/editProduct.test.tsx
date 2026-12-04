import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EditProductPage from "@/app/products/[id]/edit/page";
import { edgeCaseInputs, mockProducts, mockResponse } from "./mockData";

const push = jest.fn();
jest.mock("next/navigation", () => ({
  useParams: () => ({ id: "d1" }),
  useRouter: () => ({ push }),
}));

// first fetch loads the product, second fetch is the update
function setupFetch(updateResponse = mockResponse({ ...mockProducts[0] })) {
  global.fetch = jest
    .fn()
    .mockImplementationOnce(() => mockResponse(mockProducts[0]))
    .mockImplementationOnce(() => updateResponse) as jest.Mock;
}

function updateBody() {
  return JSON.parse((global.fetch as jest.Mock).mock.calls[1][1].body);
}

async function replaceValue(label: string, value: string) {
  const field = screen.getByLabelText(label);
  await userEvent.clear(field);
  if (value) {
    field.focus();
    await userEvent.paste(value);
  }
}

describe("Edit (update) Product page", () => {
  beforeEach(() => {
    push.mockClear();
    setupFetch();
  });

  test("page exists and loads the product", async () => {
    render(<EditProductPage />);
    expect(screen.getByText("Loading product...")).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Edit Product" })).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledWith("/api/getProduct?id=d1");
  });

  test("form is pre-filled with the current product data", async () => {
    render(<EditProductPage />);
    await screen.findByRole("heading", { name: "Edit Product" });
    expect(screen.getByLabelText("Brand")).toHaveValue("Dell");
    expect(screen.getByLabelText("Model")).toHaveValue("XPS 13");
    expect(screen.getByLabelText("Price (€)")).toHaveValue("1199");
    expect(screen.getByLabelText("Description")).toHaveValue("13.4 inch ultrabook");
  });

  test("we can change a field and submit the update", async () => {
    render(<EditProductPage />);
    await screen.findByRole("heading", { name: "Edit Product" });
    await replaceValue("Price (€)", "999");
    await userEvent.click(screen.getByRole("button", { name: "Save Changes" }));

    expect(global.fetch).toHaveBeenLastCalledWith("/api/updateProduct?id=d1", expect.objectContaining({ method: "PUT" }));
    expect(updateBody()).toEqual({ brand: "Dell", model: "XPS 13", price: "999", description: "13.4 inch ultrabook" });
    await waitFor(() => expect(push).toHaveBeenCalledWith("/products/d1"));
  });

  test("shows validation errors from the API and stays on the page", async () => {
    setupFetch(mockResponse({ errors: ["Model is required"] }, false, 400));
    render(<EditProductPage />);
    await screen.findByRole("heading", { name: "Edit Product" });
    await replaceValue("Model", "");
    await userEvent.click(screen.getByRole("button", { name: "Save Changes" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Model is required");
    expect(push).not.toHaveBeenCalled();
  });

  test("shows a default error if the update fails without an error list", async () => {
    setupFetch(mockResponse({}, false, 500));
    render(<EditProductPage />);
    await screen.findByRole("heading", { name: "Edit Product" });
    await userEvent.click(screen.getByRole("button", { name: "Save Changes" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not update product");
  });

  test("shows an error if the server can't be reached", async () => {
    setupFetch(Promise.reject(new Error("network")));
    render(<EditProductPage />);
    await screen.findByRole("heading", { name: "Edit Product" });
    await userEvent.click(screen.getByRole("button", { name: "Save Changes" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not connect to the server");
  });

  test("shows not found for a product that doesn't exist", async () => {
    global.fetch = jest.fn(() => mockResponse({}, false, 404)) as jest.Mock;
    render(<EditProductPage />);
    expect(await screen.findByText("Product not found.")).toBeInTheDocument();
  });

  test.each(edgeCaseInputs)("model field update with %s input is sent unchanged", async (_name, value) => {
    render(<EditProductPage />);
    await screen.findByRole("heading", { name: "Edit Product" });
    await replaceValue("Model", value);
    await userEvent.click(screen.getByRole("button", { name: "Save Changes" }));
    expect(updateBody().model).toBe(value);
  });
});
