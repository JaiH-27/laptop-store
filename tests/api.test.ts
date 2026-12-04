/**
 * @jest-environment node
 */
import { NextRequest } from "next/server";
import pb, { authenticate } from "@/lib/database";
import { GET as getAll } from "@/app/api/getAll/route";
import { GET as getProduct } from "@/app/api/getProduct/route";
import { POST as addProduct } from "@/app/api/addProduct/route";
import { PUT as updateProduct } from "@/app/api/updateProduct/route";
import { DELETE as deleteProduct } from "@/app/api/deleteProduct/route";

// fake PocketBase collection so the routes can be tested without a real database
const collection = {
  getFullList: jest.fn(),
  getOne: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

jest.mock("@/lib/database", () => ({
  __esModule: true,
  default: { collection: jest.fn(() => collection) },
  authenticate: jest.fn(),
}));

const valid = { brand: "Dell", model: "XPS 13", price: 1199, description: "Ultrabook" };

function req(url: string, method = "GET", body?: unknown) {
  return new NextRequest(`http://localhost${url}`, {
    method,
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, "error").mockImplementation(() => {});
});

describe("GET /api/getAll", () => {
  test("returns all products as JSON", async () => {
    collection.getFullList.mockResolvedValue([{ id: "1", ...valid }]);
    const res = await getAll();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual([{ id: "1", ...valid }]);
    expect(authenticate).toHaveBeenCalled();
    expect(pb.collection).toHaveBeenCalledWith("products");
  });

  test("returns 500 if the database fails", async () => {
    collection.getFullList.mockRejectedValue(new Error("db down"));
    const res = await getAll();
    expect(res.status).toBe(500);
  });
});

describe("GET /api/getProduct", () => {
  test("returns one product by id", async () => {
    collection.getOne.mockResolvedValue({ id: "abc", ...valid });
    const res = await getProduct(req("/api/getProduct?id=abc"));
    expect(res.status).toBe(200);
    expect(collection.getOne).toHaveBeenCalledWith("abc");
  });

  test("returns 400 when no id is given", async () => {
    const res = await getProduct(req("/api/getProduct"));
    expect(res.status).toBe(400);
  });

  test("returns 404 when the product doesn't exist", async () => {
    collection.getOne.mockRejectedValue(new Error("not found"));
    const res = await getProduct(req("/api/getProduct?id=nope"));
    expect(res.status).toBe(404);
  });
});

describe("POST /api/addProduct", () => {
  test("creates a product and returns 201", async () => {
    collection.create.mockResolvedValue({ id: "new", ...valid });
    const res = await addProduct(req("/api/addProduct", "POST", valid));
    expect(res.status).toBe(201);
    expect(collection.create).toHaveBeenCalledWith(valid);
  });

  test("trims spaces and converts the price string to a number", async () => {
    collection.create.mockResolvedValue({ id: "new" });
    await addProduct(req("/api/addProduct", "POST", { brand: "  HP ", model: " Envy ", price: "849.999", description: "" }));
    expect(collection.create).toHaveBeenCalledWith({ brand: "HP", model: "Envy", price: 850, description: "" });
  });

  test("returns 400 with errors for missing fields", async () => {
    const res = await addProduct(req("/api/addProduct", "POST", {}));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.errors).toEqual(expect.arrayContaining(["Brand is required", "Model is required", "Price must be a number"]));
    expect(collection.create).not.toHaveBeenCalled();
  });

  test("returns 400 for a body that isn't JSON", async () => {
    const res = await addProduct(req("/api/addProduct", "POST", "not json {"));
    expect(res.status).toBe(400);
  });

  test("returns 500 if the database fails", async () => {
    collection.create.mockRejectedValue(new Error("db"));
    const res = await addProduct(req("/api/addProduct", "POST", valid));
    expect(res.status).toBe(500);
  });
});

describe("PUT /api/updateProduct", () => {
  test("updates a product", async () => {
    collection.update.mockResolvedValue({ id: "abc", ...valid, price: 999 });
    const res = await updateProduct(req("/api/updateProduct?id=abc", "PUT", { ...valid, price: 999 }));
    expect(res.status).toBe(200);
    expect(collection.update).toHaveBeenCalledWith("abc", { ...valid, price: 999 });
  });

  test("returns 400 when no id is given", async () => {
    const res = await updateProduct(req("/api/updateProduct", "PUT", valid));
    expect(res.status).toBe(400);
  });

  test("returns 400 for a body that isn't JSON", async () => {
    const res = await updateProduct(req("/api/updateProduct?id=abc", "PUT", "{bad"));
    expect(res.status).toBe(400);
  });

  test("returns 400 for invalid data", async () => {
    const res = await updateProduct(req("/api/updateProduct?id=abc", "PUT", { ...valid, price: -5 }));
    expect(res.status).toBe(400);
    expect(collection.update).not.toHaveBeenCalled();
  });

  test("returns 500 if the database fails", async () => {
    collection.update.mockRejectedValue(new Error("db"));
    const res = await updateProduct(req("/api/updateProduct?id=abc", "PUT", valid));
    expect(res.status).toBe(500);
  });
});

describe("DELETE /api/deleteProduct", () => {
  test("deletes a product", async () => {
    collection.delete.mockResolvedValue(true);
    const res = await deleteProduct(req("/api/deleteProduct?id=abc", "DELETE"));
    expect(res.status).toBe(200);
    expect(collection.delete).toHaveBeenCalledWith("abc");
  });

  test("returns 400 when no id is given", async () => {
    const res = await deleteProduct(req("/api/deleteProduct", "DELETE"));
    expect(res.status).toBe(400);
  });

  test("returns 500 if the delete fails", async () => {
    collection.delete.mockRejectedValue(new Error("db"));
    const res = await deleteProduct(req("/api/deleteProduct?id=abc", "DELETE"));
    expect(res.status).toBe(500);
  });
});
