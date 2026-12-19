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

  it("allows a missing product API URL in production so fixtures can run", () => {
    const env = readEnv({
      ...base,
      NODE_ENV: "production",
      PRODUCT_API_URL: undefined,
    });
    expect(env.PRODUCT_API_URL).toBeUndefined();
  });

  it("defaults the fixture app origin in production", () => {
    const env = readEnv({
      NODE_ENV: "production",
    });
    expect(env.APP_ORIGIN).toBe("http://localhost:3000");
  });

  it("defaults the app origin from the Vercel host", () => {
    const env = readEnv({
      NODE_ENV: "production",
      VERCEL_URL: "fashion-dun-kappa.vercel.app",
    });
    expect(env.APP_ORIGIN).toBe("https://fashion-dun-kappa.vercel.app");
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
