import { describe, expect, it } from "vitest";
import { readEnv } from "@/lib/env";

const base = {
  APP_ORIGIN: "http://localhost:3000",
  NODE_ENV: "development",
} as NodeJS.ProcessEnv;

describe("readEnv", () => {
  it("allows a missing product API URL outside production", () => {
    const env = readEnv(base);
    expect(env.PRODUCT_API_URL).toBeUndefined();
    expect(env.APP_ORIGIN).toBe("http://localhost:3000");
  });

  it("defaults the app origin outside production", () => {
    const env = readEnv({ NODE_ENV: "development" });
    expect(env.APP_ORIGIN).toBe("http://localhost:3000");
  });

  it("requires the product API URL in production", () => {
    expect(() =>
      readEnv({ ...base, NODE_ENV: "production", PRODUCT_API_URL: undefined }),
    ).toThrow(/PRODUCT_API_URL/);
  });

  it("accepts a product API URL in production", () => {
    const env = readEnv({
      ...base,
      NODE_ENV: "production",
      PRODUCT_API_URL: "https://api.example.com",
    });
    expect(env.PRODUCT_API_URL).toBe("https://api.example.com");
  });

  it("rejects a product API URL that is not a URL", () => {
    expect(() => readEnv({ ...base, PRODUCT_API_URL: "not a url" })).toThrow();
  });
});
