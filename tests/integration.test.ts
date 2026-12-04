/**
 * @jest-environment node
 *
 * Integration tests - these use the REAL PocketBase database and Redis server.
 * Start PocketBase first, then run:  npm run test:integration
 * They are skipped automatically if .env.local isn't loaded.
 */
import { NextRequest } from "next/server";
import pb, { authenticate } from "@/lib/database";
import { closeRedis, getRedis } from "@/lib/redis";
import { getHomeText, HOME_TEXT_KEY } from "@/lib/homeText";
import { GET as getAll } from "@/app/api/getAll/route";
import { POST as addProduct } from "@/app/api/addProduct/route";
import { PUT as updateProduct } from "@/app/api/updateProduct/route";
import { DELETE as deleteProduct } from "@/app/api/deleteProduct/route";

const describePb = process.env.PB_ADMIN_EMAIL ? describe : describe.skip;
const describeRedis = process.env.REDIS_URL ? describe : describe.skip;

function req(url: string, method: string, body?: unknown) {
  return new NextRequest(`http://localhost${url}`, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

describePb("PocketBase integration", () => {
  const createdIds: string[] = [];

  beforeAll(async () => {
    await authenticate();
  });

  // clean up anything the tests added
  afterAll(async () => {
    for (const id of createdIds) {
      await pb.collection("products").delete(id).catch(() => {});
    }
  });

  test("the database has the 10 seeded laptops (4 Dell, 4 Lenovo, 2 Acer)", async () => {
    const products = await (await getAll()).json();
    const brands = products.map((p: { brand: string }) => p.brand);
    expect(brands.filter((b: string) => b === "Dell").length).toBeGreaterThanOrEqual(4);
    expect(brands.filter((b: string) => b === "Lenovo").length).toBeGreaterThanOrEqual(4);
    expect(brands.filter((b: string) => b === "Acer").length).toBeGreaterThanOrEqual(2);
  });

  test("a product added through the API exists in the database", async () => {
    const res = await addProduct(
      req("/api/addProduct", "POST", { brand: "TestBrand", model: "Integration Test", price: "123.45", description: "added by jest" })
    );
    expect(res.status).toBe(201);
    const created = await res.json();
    createdIds.push(created.id);

    // check directly in PocketBase
    const record = await pb.collection("products").getOne(created.id);
    expect(record.brand).toBe("TestBrand");
    expect(record.model).toBe("Integration Test");
    expect(record.price).toBe(123.45);
  });

  test.each([
    ["special characters", "!@#$%^&*()[]{}"],
    ["SQL injection", "'; DROP TABLE products; --"],
    ["emoji / unicode", "💻 Ünïcødé 笔记本"],
    ["wildcards", "*%?_"],
    ["HTML tag", "<script>alert(1)</script>"],
  ])("%s are stored exactly as typed", async (_name, value) => {
    const res = await addProduct(req("/api/addProduct", "POST", { brand: "TestBrand", model: value, price: 1, description: value }));
    const created = await res.json();
    createdIds.push(created.id);

    const record = await pb.collection("products").getOne(created.id);
    expect(record.model).toBe(value);
    expect(record.description).toBe(value);
  });

  test("invalid data is NOT saved to the database", async () => {
    const before = (await pb.collection("products").getList(1, 1)).totalItems;
    const res = await addProduct(req("/api/addProduct", "POST", { brand: "", model: "", price: "abc" }));
    expect(res.status).toBe(400);
    const after = (await pb.collection("products").getList(1, 1)).totalItems;
    expect(after).toBe(before);
  });

  test("updating a product changes it in the database", async () => {
    const created = await pb.collection("products").create({ brand: "TestBrand", model: "Before", price: 10, description: "" });
    createdIds.push(created.id);

    const res = await updateProduct(
      req(`/api/updateProduct?id=${created.id}`, "PUT", { brand: "TestBrand", model: "After", price: 20, description: "updated" })
    );
    expect(res.status).toBe(200);

    const record = await pb.collection("products").getOne(created.id);
    expect(record.model).toBe("After");
    expect(record.price).toBe(20);
  });

  test("deleting a product removes it from the database", async () => {
    const created = await pb.collection("products").create({ brand: "TestBrand", model: "Delete me", price: 1, description: "" });

    const res = await deleteProduct(req(`/api/deleteProduct?id=${created.id}`, "DELETE"));
    expect(res.status).toBe(200);

    await expect(pb.collection("products").getOne(created.id)).rejects.toThrow();
  });
});

describeRedis("Redis integration", () => {
  afterAll(async () => {
    await closeRedis();
  });

  test("homepage text is stored in Redis after the page loads", async () => {
    const redis = await getRedis();
    await redis.del(HOME_TEXT_KEY);

    const first = await getHomeText();
    expect(first.source).toBe("redis-new");
    expect(await redis.get(HOME_TEXT_KEY)).not.toBeNull();

    const second = await getHomeText();
    expect(second.source).toBe("redis");
    expect(second.text).toEqual(first.text);
  });
});
