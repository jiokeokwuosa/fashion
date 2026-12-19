import { queryOptions } from "@tanstack/react-query";
import type { SuggestionLook } from "./schema";

export type LookBatchSnapshot = {
  id: string;
  status: "running" | "succeeded" | "failed" | "insufficient" | "limited";
  occasion: string;
  looks: SuggestionLook[];
};

export function lookBatchQueryOptions(
  batch: LookBatchSnapshot,
  queryFn: () => Promise<LookBatchSnapshot>,
) {
  return queryOptions({
    queryKey: ["look-batch", batch.id],
    queryFn,
    staleTime: batch.status === "running" ? 0 : 60_000,
  });
}
