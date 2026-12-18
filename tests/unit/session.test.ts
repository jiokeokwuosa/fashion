import { afterEach, describe, expect, it, vi } from "vitest";
import { sessionCookieOptions } from "@/lib/session";

describe("sessionCookieOptions", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("is an httpOnly Lax cookie", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(sessionCookieOptions()).toEqual({
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
    });
  });

  it("is Secure in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(sessionCookieOptions().secure).toBe(true);
  });
});
