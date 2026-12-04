export type ProductInput = {
  brand: string;
  model: string;
  price: number;
  description: string;
};

export type Product = ProductInput & { id: string };

// checks the product data before it is saved to the database
// returns the cleaned data and a list of any errors
export function validateProduct(body: unknown) {
  const errors: string[] = [];
  const data = (body ?? {}) as Record<string, unknown>;

  const brand = typeof data.brand === "string" ? data.brand.trim() : "";
  const model = typeof data.model === "string" ? data.model.trim() : "";
  const description = typeof data.description === "string" ? data.description.trim() : "";
  const price = Number(data.price);

  if (!brand) errors.push("Brand is required");
  if (brand.length > 50) errors.push("Brand must be 50 characters or less");

  if (!model) errors.push("Model is required");
  if (model.length > 100) errors.push("Model must be 100 characters or less");

  if (data.price === "" || data.price === null || data.price === undefined || Number.isNaN(price)) {
    errors.push("Price must be a number");
  } else if (price < 0) {
    errors.push("Price can't be negative");
  } else if (price > 100000) {
    errors.push("Price must be less than 100000");
  }

  if (description.length > 1000) errors.push("Description must be 1000 characters or less");

  const product: ProductInput = { brand, model, price: Math.round(price * 100) / 100, description };

  return { valid: errors.length === 0, errors, product };
}
