"use client";

import { useRouter } from "next/navigation";
import ProductForm from "@/components/ProductForm";
import type { ProductInput } from "@/lib/validate";

export default function AddProductPage() {
  const router = useRouter();

  async function addProduct(product: ProductInput) {
    try {
      const res = await fetch("/api/addProduct", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(product),
      });
      const data = await res.json();

      if (!res.ok) return data.errors || ["Could not save product"];

      router.push(`/products/${data.id}`);
      return null;
    } catch {
      return ["Could not connect to the server"];
    }
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-3xl font-bold mb-6">Add Product</h1>
      <ProductForm submitLabel="Add Product" onSubmit={addProduct} />
    </div>
  );
}
