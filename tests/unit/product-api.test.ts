import { afterEach, describe, expect, it, vi } from "vitest";
import { getPerson } from "@/lib/product-api";
import { resetDummySession } from "@/lib/product-api-fixtures";

describe("getPerson", () => {
  afterEach(() => {
    resetDummySession();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("reads the empty dummy session when the product API URL is unset", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("PRODUCT_API_URL", "");
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    await expect(getPerson(null)).resolves.toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
