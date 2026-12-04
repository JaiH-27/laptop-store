"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Product } from "@/lib/validate";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadProducts() {
    try {
      const res = await fetch("/api/getAll");
      if (!res.ok) throw new Error();
      setProducts(await res.json());
      setError("");
    } catch {
      setError("Could not load products. Is PocketBase running?");
    }
    setLoading(false);
  }

  async function deleteProduct(id: string) {
    if (!window.confirm("Delete this product?")) return;
    const res = await fetch(`/api/deleteProduct?id=${id}`, { method: "DELETE" });
    if (!res.ok) {
      setError("Could not delete product");
      return;
    }
    loadProducts();
  }

  useEffect(() => {
    loadProducts();
  }, []);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-3xl font-bold">Products</h1>
        <Link href="/products/add" className="btn-primary">+ Add Product</Link>
      </div>

      {loading && <p>Loading products...</p>}
      {error && <p role="alert" className="text-red-600 mb-4">{error}</p>}
      {!loading && !error && products.length === 0 && <p>No products in the database yet.</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <div key={p.id} className="card flex flex-col" data-testid="product-card">
            <span className="text-xs uppercase tracking-wide text-gray-500">{p.brand}</span>
            <h2 className="text-lg font-semibold">{p.model}</h2>
            <p className="text-blue-700 font-bold my-2">€{Number(p.price).toFixed(2)}</p>
            <p className="text-sm text-gray-600 line-clamp-3 mb-4">{p.description}</p>
            <div className="mt-auto flex gap-2">
              <Link href={`/products/${p.id}`} className="btn-secondary">View</Link>
              <Link href={`/products/${p.id}/edit`} className="btn-secondary">Edit</Link>
              <button onClick={() => deleteProduct(p.id)} className="btn-danger">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
