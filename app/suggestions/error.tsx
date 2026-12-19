"use client";

import { Button } from "@/components/ui/Button";

export default function SuggestionsError({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <main className="mx-auto grid gap-3 px-4">
      <h1 className="font-display text-4xl text-foreground">Layer idea</h1>
      <p className="font-body text-foreground">
        {"Couldn't create looks. Try again."}
      </p>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
