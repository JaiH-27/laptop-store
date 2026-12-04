// Creates the "products" collection in PocketBase and adds the 10 laptops
// Run with: npm run seed   (PocketBase must be running first)
import PocketBase from "pocketbase";

const pb = new PocketBase(process.env.POCKETBASE_URL || "http://127.0.0.1:8090");

const laptops = [
  { brand: "Dell", model: "XPS 13", price: 1199, description: "13.4 inch ultrabook with Intel Core Ultra 7, 16GB RAM and 512GB SSD." },
  { brand: "Dell", model: "Inspiron 15", price: 649, description: "Everyday 15.6 inch laptop with Intel Core i5, 8GB RAM and 512GB SSD." },
  { brand: "Dell", model: "Latitude 5450", price: 1049, description: "14 inch business laptop with long battery life and a backlit keyboard." },
  { brand: "Dell", model: "Alienware m16", price: 1999, description: "16 inch gaming laptop with RTX 4070 graphics and a 240Hz display." },
  { brand: "Lenovo", model: "ThinkPad X1 Carbon", price: 1599, description: "Lightweight 14 inch business laptop with a carbon fibre chassis." },
  { brand: "Lenovo", model: "IdeaPad Slim 5", price: 699, description: "Slim 14 inch laptop with AMD Ryzen 7, 16GB RAM and 512GB SSD." },
  { brand: "Lenovo", model: "Legion 5", price: 1299, description: "15.6 inch gaming laptop with RTX 4060 graphics and a 165Hz display." },
  { brand: "Lenovo", model: "Yoga 7i", price: 949, description: "2-in-1 convertible laptop with a 14 inch touchscreen." },
  { brand: "Acer", model: "Aspire 5", price: 549, description: "Budget 15.6 inch laptop with Intel Core i5 and 8GB RAM." },
  { brand: "Acer", model: "Swift Go 14", price: 849, description: "14 inch OLED laptop with Intel Core Ultra 5, 16GB RAM and 512GB SSD." },
];

async function main() {
  await pb.collection("_superusers").authWithPassword(process.env.PB_ADMIN_EMAIL, process.env.PB_ADMIN_PASSWORD);

  // create the collection if it doesn't exist yet
  try {
    await pb.collections.getOne("products");
    console.log("products collection already exists");
  } catch {
    await pb.collections.create({
      name: "products",
      type: "base",
      fields: [
        { name: "brand", type: "text", required: true },
        { name: "model", type: "text", required: true },
        { name: "price", type: "number", min: 0 },
        { name: "description", type: "text" },
        { name: "created", type: "autodate", onCreate: true, onUpdate: false },
        { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
      ],
    });
    console.log("Created products collection");
  }

  const existing = await pb.collection("products").getList(1, 1);
  if (existing.totalItems > 0) {
    console.log(`Collection already has ${existing.totalItems} products, skipping seed`);
    return;
  }

  for (const laptop of laptops) {
    await pb.collection("products").create(laptop);
    console.log(`Added ${laptop.brand} ${laptop.model}`);
  }
  console.log("Done - 10 laptops added");
}

main().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
