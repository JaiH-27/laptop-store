"use client";

import { useState } from "react";
import type { ProductInput } from "@/lib/validate";

type Props = {
  initial?: ProductInput;
  submitLabel: string;
  onSubmit: (product: ProductInput) => Promise<string[] | null>;
};

const empty: ProductInput = { brand: "", model: "", price: 0, description: "" };

// shared form used by the Add Product and Edit Product pages
export default function ProductForm({ initial = empty, submitLabel, onSubmit }: Props) {
  const [brand, setBrand] = useState(initial.brand);
  const [model, setModel] = useState(initial.model);
  const [price, setPrice] = useState(initial === empty ? "" : String(initial.price));
  const [description, setDescription] = useState(initial.description);
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const result = await onSubmit({ brand, model, price: price as unknown as number, description });
    setErrors(result || []);
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-4" aria-label="product form">
      {errors.length > 0 && (
        <ul role="alert" className="bg-red-50 text-red-700 border border-red-200 rounded p-3 text-sm list-disc pl-6">
          {errors.map((err) => (
            <li key={err}>{err}</li>
          ))}
        </ul>
      )}

      <div>
        <label htmlFor="brand" className="block font-semibold mb-1">Brand</label>
        <input id="brand" className="input" value={brand} onChange={(e) => setBrand(e.target.value)} />
      </div>

      <div>
        <label htmlFor="model" className="block font-semibold mb-1">Model</label>
        <input id="model" className="input" value={model} onChange={(e) => setModel(e.target.value)} />
      </div>

      <div>
        <label htmlFor="price" className="block font-semibold mb-1">Price (€)</label>
        <input id="price" className="input" value={price} onChange={(e) => setPrice(e.target.value)} />
      </div>

      <div>
        <label htmlFor="description" className="block font-semibold mb-1">Description</label>
        <textarea
          id="description"
          rows={4}
          className="input"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <button type="submit" className="btn-primary" disabled={saving}>
        {saving ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
