"use client";

import { Button } from "@/components/ui/Button";

export default function InventoryError({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <main className="mx-auto grid gap-3 px-4">
      <p className="font-body text-foreground">
        Something went wrong. Try again.
      </p>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
