import { render, screen } from "@testing-library/react";
import Home from "@/app/page";
import { getHomeText, defaultHomeText } from "@/lib/homeText";

// the homepage reads its text from Redis through getHomeText, so we mock that
jest.mock("@/lib/homeText", () => {
  const actual = jest.requireActual("@/lib/homeText");
  return { ...actual, getHomeText: jest.fn() };
});

const mockedGetHomeText = getHomeText as jest.Mock;

async function renderHome() {
  render(await Home());
}

describe("Home page", () => {
  test("page exists and shows the title from the cache", async () => {
    mockedGetHomeText.mockResolvedValue({ text: defaultHomeText, source: "redis" });
    await renderHome();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(defaultHomeText.title);
  });

  test("shows the intro and every feature line", async () => {
    mockedGetHomeText.mockResolvedValue({ text: defaultHomeText, source: "redis" });
    await renderHome();
    expect(screen.getByText(defaultHomeText.intro)).toBeInTheDocument();
    defaultHomeText.features.forEach((f) => expect(screen.getByText(f)).toBeInTheDocument());
  });

  test("renders whatever text is stored in Redis (not hardcoded)", async () => {
    const custom = { title: "Custom Title", subtitle: "Sub", intro: "Intro from Redis", features: ["One"] };
    mockedGetHomeText.mockResolvedValue({ text: custom, source: "redis" });
    await renderHome();
    expect(screen.getByText("Custom Title")).toBeInTheDocument();
    expect(screen.getByText("Intro from Redis")).toBeInTheDocument();
  });

  test("shows that the text came from the Redis cache", async () => {
    mockedGetHomeText.mockResolvedValue({ text: defaultHomeText, source: "redis" });
    await renderHome();
    expect(screen.getByTestId("cache-source")).toHaveTextContent("Text loaded from Redis cache");
  });

  test("shows a message on first load when the text is saved to Redis", async () => {
    mockedGetHomeText.mockResolvedValue({ text: defaultHomeText, source: "redis-new" });
    await renderHome();
    expect(screen.getByTestId("cache-source")).toHaveTextContent("first load");
  });

  test("still works when Redis is down", async () => {
    mockedGetHomeText.mockResolvedValue({ text: defaultHomeText, source: "fallback" });
    await renderHome();
    expect(screen.getByTestId("cache-source")).toHaveTextContent("Redis unavailable");
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  });

  test("has links to the products and add product pages", async () => {
    mockedGetHomeText.mockResolvedValue({ text: defaultHomeText, source: "redis" });
    await renderHome();
    expect(screen.getByRole("link", { name: "View products" })).toHaveAttribute("href", "/products");
    expect(screen.getByRole("link", { name: "Add a product" })).toHaveAttribute("href", "/products/add");
  });
});
