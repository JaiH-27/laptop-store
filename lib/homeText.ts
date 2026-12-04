import { getRedis } from "./redis";

export const HOME_TEXT_KEY = "homepage:text";

export type HomeText = {
  title: string;
  subtitle: string;
  intro: string;
  features: string[];
};

// the default homepage text - this gets written into Redis the first time the page loads
export const defaultHomeText: HomeText = {
  title: "Laptop Product Manager",
  subtitle: "A simple stock management app built with Next.js and PocketBase",
  intro:
    "Use this app to manage the laptops in our store. You can view every laptop in stock, add new models, update prices and descriptions, and remove products that are no longer sold.",
  features: [
    "View all laptops stored in the PocketBase database",
    "Add a new laptop using the Add Product form",
    "Click on a laptop to see its details or edit it",
    "Check the Admin page for stock graphs by brand",
  ],
};

export type HomeTextResult = {
  text: HomeText;
  source: "redis" | "redis-new" | "fallback";
};

// cache-aside: read the text from Redis, and if it isn't there yet, store the default
export async function getHomeText(): Promise<HomeTextResult> {
  try {
    const redis = await getRedis();
    const cached = await redis.get(HOME_TEXT_KEY);

    if (cached) {
      return { text: JSON.parse(cached), source: "redis" };
    }

    await redis.set(HOME_TEXT_KEY, JSON.stringify(defaultHomeText));
    return { text: defaultHomeText, source: "redis-new" };
  } catch (err) {
    // if Redis is down the homepage should still load
    console.error("Could not load homepage text from Redis", err);
    return { text: defaultHomeText, source: "fallback" };
  }
}
