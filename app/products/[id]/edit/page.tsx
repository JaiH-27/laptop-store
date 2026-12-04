"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ProductForm from "@/components/ProductForm";
import type { Product, ProductInput } from "@/lib/validate";

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetch(`/api/getProduct?id=${id}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(setProduct)
      .catch(() => setNotFound(true));
  }, [id]);

  async function updateProduct(updated: ProductInput) {
    try {
      const res = await fetch(`/api/updateProduct?id=${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      const data = await res.json();

      if (!res.ok) return data.errors || ["Could not update product"];

      router.push(`/products/${id}`);
      return null;
    } catch {
      return ["Could not connect to the server"];
    }
  }

  if (notFound) return <p className="card">Product not found.</p>;
  if (!product) return <p>Loading product...</p>;

  return (
    <div className="max-w-xl">
      <h1 className="text-3xl font-bold mb-6">Edit Product</h1>
      <ProductForm initial={product} submitLabel="Save Changes" onSubmit={updateProduct} />
    </div>
  );
}
