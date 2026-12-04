import { validateProduct } from "@/lib/validate";

const valid = { brand: "Lenovo", model: "Legion 5", price: 1299, description: "Gaming laptop" };

describe("validateProduct", () => {
  test("accepts a normal product", () => {
    const result = validateProduct(valid);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.product).toEqual(valid);
  });

  test("handles a null body", () => {
    expect(validateProduct(null).valid).toBe(false);
  });

  // brand and model text inputs
  test.each([
    ["empty string", "", false],
    ["whitespace only", "   ", false],
    ["single character", "A", true],
    ["numbers only", "12345", true],
    ["wildcards", "*%?_", true],
    ["special characters", "!@#$%^&*()", true],
    ["SQL injection", "'; DROP TABLE products; --", true],
    ["HTML tag", "<b>bold</b>", true],
    ["emoji / unicode", "💻 Ünïcødé", true],
    ["exactly 50 characters", "B".repeat(50), true],
    ["51 characters (too long)", "B".repeat(51), false],
  ])("brand: %s -> valid = %s", (_name, brand, expected) => {
    expect(validateProduct({ ...valid, brand }).valid).toBe(expected);
  });

  test.each([
    ["empty string", "", false],
    ["100 characters", "M".repeat(100), true],
    ["101 characters (too long)", "M".repeat(101), false],
    ["non-string value", 12345, false],
  ])("model: %s -> valid = %s", (_name, model, expected) => {
    expect(validateProduct({ ...valid, model }).valid).toBe(expected);
  });

  // price input
  test.each([
    ["zero", 0, true],
    ["decimal", 999.99, true],
    ["numeric string", "1299", true],
    ["max allowed", 100000, true],
    ["too large", 100001, false],
    ["negative", -1, false],
    ["letters", "abc", false],
    ["empty string", "", false],
    ["null", null, false],
    ["missing", undefined, false],
    ["wildcard", "*", false],
    ["number with currency sign", "€100", false],
  ])("price: %s -> valid = %s", (_name, price, expected) => {
    expect(validateProduct({ ...valid, price }).valid).toBe(expected);
  });

  test("rounds the price to 2 decimal places", () => {
    expect(validateProduct({ ...valid, price: "10.555" }).product.price).toBe(10.56);
  });

  // description input
  test.each([
    ["empty (optional)", "", true],
    ["1000 characters", "d".repeat(1000), true],
    ["1001 characters (too long)", "d".repeat(1001), false],
    ["multi-line", "line 1\nline 2", true],
  ])("description: %s -> valid = %s", (_name, description, expected) => {
    expect(validateProduct({ ...valid, description }).valid).toBe(expected);
  });

  test("returns every error at once", () => {
    const { errors } = validateProduct({ brand: "", model: "", price: "x", description: "d".repeat(2000) });
    expect(errors).toHaveLength(4);
  });
});
