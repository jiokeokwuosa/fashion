"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { LooksPreparing } from "./LooksPreparing";
import { occasionLabels, occasionSchema, type Occasion } from "./schema";

const occasions = occasionSchema.options;

export function OccasionPicker({
  choose,
}: {
  choose: (occasion: Occasion) => Promise<{ ok: false; saved: boolean } | void>;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [preparing, setPreparing] = useState(false);

  return (
    <section className="grid gap-6">
      <h1 className="font-display text-4xl text-foreground">
        What are you dressing for?
      </h1>
      {preparing ? (
        <LooksPreparing />
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {occasions.map((occasion) => (
            <Button
              key={occasion}
              variant="quiet"
              aria-pressed={false}
              onClick={async () => {
                setMessage(null);
                setPreparing(true);
                const result = await choose(occasion);
                if (result && result.ok === false) {
                  setPreparing(false);
                  setMessage("Couldn't create looks. Try again.");
                }
              }}
            >
              {occasionLabels[occasion]}
            </Button>
          ))}
        </div>
      )}
      {message ? (
        <Notice
          tone="failure"
          title="Looks not ready"
          message={message}
          onClose={() => setMessage(null)}
        />
      ) : null}
    </section>
  );
}
