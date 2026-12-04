import { getHomeText, defaultHomeText, HOME_TEXT_KEY } from "@/lib/homeText";
import { getRedis } from "@/lib/redis";

jest.mock("@/lib/redis", () => ({ getRedis: jest.fn() }));

const mockedGetRedis = getRedis as jest.Mock;

describe("Redis homepage text cache", () => {
  beforeEach(() => jest.spyOn(console, "error").mockImplementation(() => {}));
  afterEach(() => jest.restoreAllMocks());

  test("returns the text from Redis when it is cached (cache hit)", async () => {
    const cachedText = { ...defaultHomeText, title: "Cached title" };
    const redis = { get: jest.fn().mockResolvedValue(JSON.stringify(cachedText)), set: jest.fn() };
    mockedGetRedis.mockResolvedValue(redis);

    const result = await getHomeText();

    expect(redis.get).toHaveBeenCalledWith(HOME_TEXT_KEY);
    expect(redis.set).not.toHaveBeenCalled();
    expect(result).toEqual({ text: cachedText, source: "redis" });
  });

  test("saves the default text to Redis when the key is missing (cache miss)", async () => {
    const redis = { get: jest.fn().mockResolvedValue(null), set: jest.fn().mockResolvedValue("OK") };
    mockedGetRedis.mockResolvedValue(redis);

    const result = await getHomeText();

    expect(redis.set).toHaveBeenCalledWith(HOME_TEXT_KEY, JSON.stringify(defaultHomeText));
    expect(result.source).toBe("redis-new");
  });

  test("falls back to the default text if Redis can't connect", async () => {
    mockedGetRedis.mockRejectedValue(new Error("ECONNREFUSED"));
    const result = await getHomeText();
    expect(result).toEqual({ text: defaultHomeText, source: "fallback" });
  });

  test("falls back if the cached value is not valid JSON", async () => {
    mockedGetRedis.mockResolvedValue({ get: jest.fn().mockResolvedValue("{not json"), set: jest.fn() });
    const result = await getHomeText();
    expect(result.source).toBe("fallback");
  });
});
