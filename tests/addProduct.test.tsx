import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AddProductPage from "@/app/products/add/page";
import { edgeCaseInputs, mockResponse } from "./mockData";

const push = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

function getFields() {
  return {
    brand: screen.getByLabelText("Brand"),
    model: screen.getByLabelText("Model"),
    price: screen.getByLabelText("Price (€)"),
    description: screen.getByLabelText("Description"),
  };
}

async function fillForm(values: { brand: string; model: string; price: string; description: string }) {
  const f = getFields();
  // fireEvent-style paste is used so special characters like { and [ aren't treated as key commands
  for (const key of Object.keys(values) as (keyof typeof values)[]) {
    await userEvent.clear(f[key]);
    if (values[key]) {
      f[key].focus();
      await userEvent.paste(values[key]);
    }
  }
}

function sentBody() {
  const call = (global.fetch as jest.Mock).mock.calls[0];
  return JSON.parse(call[1].body);
}

describe("Add Product page", () => {
  beforeEach(() => {
    push.mockClear();
    global.fetch = jest.fn(() => mockResponse({ id: "new123" }, true, 201)) as jest.Mock;
  });

  test("page exists with a heading", () => {
    render(<AddProductPage />);
    expect(screen.getByRole("heading", { name: "Add Product" })).toBeInTheDocument();
  });

  test("has all four fields and a submit button", () => {
    render(<AddProductPage />);
    const f = getFields();
    Object.values(f).forEach((field) => expect(field).toBeInTheDocument());
    expect(screen.getByRole("button", { name: "Add Product" })).toBeInTheDocument();
  });

  test("fields start empty", () => {
    render(<AddProductPage />);
    Object.values(getFields()).forEach((field) => expect(field).toHaveValue(""));
  });

  test("we can type data into all the fields", async () => {
    render(<AddProductPage />);
    await fillForm({ brand: "HP", model: "Spectre x360", price: "1349.99", description: "Convertible laptop" });
    const f = getFields();
    expect(f.brand).toHaveValue("HP");
    expect(f.model).toHaveValue("Spectre x360");
    expect(f.price).toHaveValue("1349.99");
    expect(f.description).toHaveValue("Convertible laptop");
  });

  test("submitting sends a POST to /api/addProduct with the form data", async () => {
    render(<AddProductPage />);
    await fillForm({ brand: "HP", model: "Spectre x360", price: "1349.99", description: "Convertible laptop" });
    await userEvent.click(screen.getByRole("button", { name: "Add Product" }));

    expect(global.fetch).toHaveBeenCalledWith("/api/addProduct", expect.objectContaining({ method: "POST" }));
    expect(sentBody()).toEqual({ brand: "HP", model: "Spectre x360", price: "1349.99", description: "Convertible laptop" });
  });

  test("goes to the new product's page after saving", async () => {
    render(<AddProductPage />);
    await fillForm({ brand: "HP", model: "Envy", price: "999", description: "" });
    await userEvent.click(screen.getByRole("button", { name: "Add Product" }));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/products/new123"));
  });

  test("shows the validation errors returned by the API", async () => {
    global.fetch = jest.fn(() =>
      mockResponse({ errors: ["Brand is required", "Price must be a number"] }, false, 400)
    ) as jest.Mock;
    render(<AddProductPage />);
    await userEvent.click(screen.getByRole("button", { name: "Add Product" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Brand is required");
    expect(alert).toHaveTextContent("Price must be a number");
    expect(push).not.toHaveBeenCalled();
  });

  test("shows a default error if the API gives no error list", async () => {
    global.fetch = jest.fn(() => mockResponse({}, false, 500)) as jest.Mock;
    render(<AddProductPage />);
    await userEvent.click(screen.getByRole("button", { name: "Add Product" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not save product");
  });

  test("shows an error if the server can't be reached", async () => {
    global.fetch = jest.fn(() => Promise.reject(new Error("network"))) as jest.Mock;
    render(<AddProductPage />);
    await userEvent.click(screen.getByRole("button", { name: "Add Product" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not connect to the server");
  });

  // different kinds of input strings in every field
  describe.each(edgeCaseInputs)("input type: %s", (_name, value) => {
    test.each(["brand", "model", "price", "description"] as const)(
      "%s field accepts the input and sends it unchanged",
      async (field) => {
        render(<AddProductPage />);
        const values = { brand: "Dell", model: "XPS", price: "100", description: "desc", [field]: value };
        await fillForm(values);

        expect(getFields()[field]).toHaveValue(value);

        await userEvent.click(screen.getByRole("button", { name: "Add Product" }));
        expect(sentBody()[field]).toBe(value);
      }
    );
  });
});
