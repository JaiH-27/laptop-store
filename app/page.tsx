import Link from "next/link";
import { getHomeText } from "@/lib/homeText";

// always render on request so the text is read from Redis each time the homepage loads
export const dynamic = "force-dynamic";

export default async function Home() {
  const { text, source } = await getHomeText();

  const sourceLabel = {
    redis: "Text loaded from Redis cache",
    "redis-new": "Text saved to Redis cache (first load)",
    fallback: "Redis unavailable - showing default text",
  }[source];

  return (
    <div className="space-y-6">
      <section className="card">
        <h1 className="text-3xl font-bold mb-2">{text.title}</h1>
        <p className="text-gray-500 mb-4">{text.subtitle}</p>
        <p className="leading-relaxed">{text.intro}</p>
      </section>

      <section className="card">
        <h2 className="text-xl font-semibold mb-3">What you can do</h2>
        <ul className="list-disc pl-6 space-y-1">
          {text.features.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-3 mt-5">
          <Link href="/products" className="btn-primary">View products</Link>
          <Link href="/products/add" className="btn-secondary">Add a product</Link>
        </div>
      </section>

      <p data-testid="cache-source" className="text-xs text-gray-500">
        {source === "fallback" ? "⚠️" : "⚡"} {sourceLabel}
      </p>
    </div>
  );
}
