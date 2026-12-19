import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import { makeQueryClient } from "@/lib/query-client";

describe("makeQueryClient", () => {
  it("keeps query data fresh for 60 seconds", () => {
    const client = makeQueryClient();
    expect(client).toBeInstanceOf(QueryClient);
    expect(client.getDefaultOptions().queries?.staleTime).toBe(60_000);
  });
});
