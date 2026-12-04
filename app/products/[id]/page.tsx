"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { Product } from "@/lib/validate";

export default function SingleProductPage() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetch(`/api/getProduct?id=${id}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(setProduct)
      .catch(() => setNotFound(true));
  }, [id]);

  if (notFound) {
    return (
      <div className="card">
        <h1 className="text-2xl font-bold mb-2">Product not found</h1>
        <Link href="/products" className="text-blue-600 underline">Back to products</Link>
      </div>
    );
  }

  if (!product) return <p>Loading product...</p>;

  return (
    <div className="card max-w-2xl">
      <Link href="/products" className="text-sm text-blue-600 underline">← Back to products</Link>
      <p className="mt-4 text-sm uppercase tracking-wide text-gray-500">{product.brand}</p>
      <h1 className="text-3xl font-bold">{product.model}</h1>
      <p className="text-2xl text-blue-700 font-bold my-3">€{Number(product.price).toFixed(2)}</p>
      <h2 className="font-semibold mt-4 mb-1">Description</h2>
      <p className="whitespace-pre-line text-gray-700">{product.description || "No description."}</p>
      <p className="text-xs text-gray-400 mt-6">ID: {product.id}</p>
      <Link href={`/products/${product.id}/edit`} className="btn-primary mt-4">Edit product</Link>
    </div>
  );
}
