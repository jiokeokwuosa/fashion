"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { visibleLooks } from "./filter";
import { occasionLabels, type Occasion, type SuggestionLook } from "./schema";

const roleLabels = {
  base: "Base",
  mid: "Mid",
  outer: "Outer",
  bottom: "Bottom",
  accessory: "Extra",
  footwear: "Shoes",
} as const;

function accentRole(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes("scarf")) return "Scarf";
  if (lower.includes("tie")) return "Tie";
  return "Extra";
}

export function SuggestionDeck({
  looks,
  fabricsToAvoid,
}: {
  looks: SuggestionLook[];
  fabricsToAvoid: string[];
}) {
  const shown = visibleLooks(looks, fabricsToAvoid);
  const [index, setIndex] = useState(0);
  if (shown.length === 0) {
    return (
      <section className="grid gap-3">
        <h1 className="font-display text-4xl text-foreground">Layer idea</h1>
        <Notice
          tone="failure"
          title="Looks not ready"
          message="Couldn't create looks. Try again."
        />
      </section>
    );
  }
  const look = shown[Math.min(index, shown.length - 1)];
  const label = occasionLabels[look.occasion as Occasion] ?? look.occasion;
  const tiles = [
    ...look.pieces.map((piece) => ({
      key: `${look.id}-${piece.role}`,
      name: piece.name,
      src: piece.thumbnailUrl,
      role: roleLabels[piece.role],
      note: null as string | null,
    })),
    ...(look.thirdPiece
      ? [
          {
            key: `${look.id}-third`,
            name: look.thirdPiece.name,
            src: look.thirdPiece.thumbnailUrl,
            role: accentRole(look.thirdPiece.name),
            note:
              look.thirdPiece.ownership === "closet"
                ? "from your closet"
                : "from your closet, or if you have one",
          },
        ]
      : []),
  ];
  const oddLast = tiles.length > 1 && tiles.length % 2 === 1;
  const wide = tiles.length >= 3;
  return (
    <section
      className={`mx-auto grid w-full max-w-md gap-5 ${wide ? "md:max-w-2xl" : ""}`}
    >
      <div className="flex items-end justify-between gap-3">
        <h1 className="font-display text-4xl text-foreground">Layer idea</h1>
        <p className="pb-1 font-body text-sm text-foreground/70">
          {index + 1} of {shown.length}
        </p>
      </div>
      <article
        key={look.id}
        className="rounded-card border border-foreground bg-surface p-4 shadow-[0_5px_0_0_var(--color-surface-lip)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="rounded-round bg-sage px-3 py-1 font-body text-xs tracking-wide text-foreground uppercase">
            {label}
          </p>
          {look.readyInFiveMinutes ? (
            <p className="rounded-round bg-mist px-3 py-1 font-body text-xs tracking-wide text-foreground uppercase">
              Ready in 5 min
            </p>
          ) : null}
        </div>
        <ul
          className={`mt-4 grid gap-3 ${
            tiles.length === 1
              ? "grid-cols-1"
              : tiles.length === 2
                ? "grid-cols-2"
                : tiles.length === 3
                  ? "grid-cols-2 md:grid-cols-3"
                  : "grid-cols-2 md:grid-cols-4"
          }`}
        >
          {tiles.map((tile, tileIndex) => {
            const lastOdd = oddLast && tileIndex === tiles.length - 1;
            return (
              <li
                key={tile.key}
                className={`grid gap-2 ${lastOdd ? "col-span-2 mx-auto w-[calc(50%-0.375rem)] md:col-span-1 md:mx-0 md:w-auto" : ""}`}
              >
                <div className="relative">
                  <ClothThumb name={tile.name} src={tile.src} />
                  <p className="absolute top-2 left-2 rounded-round bg-background/95 px-2 py-0.5 font-body text-[0.65rem] tracking-wide text-foreground uppercase">
                    {tile.role}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="font-body text-sm leading-5 text-foreground capitalize">
                    {tile.name}
                  </p>
                  {tile.note ? (
                    <p className="font-body text-xs leading-4 text-foreground/70">
                      {tile.note}
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 max-w-prose font-body text-foreground">
          {look.stylingNote}
        </p>
      </article>
      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="quiet"
          size="compact"
          className="md:px-4 md:py-2.5 md:text-sm md:shadow-[0_5px_0_0_var(--color-surface-lip)]"
          disabled={index === 0}
          onClick={() => setIndex((current) => Math.max(0, current - 1))}
        >
          Previous look
        </Button>
        <Button
          size="compact"
          className="md:px-4 md:py-2.5 md:text-sm md:shadow-[0_5px_0_0_var(--color-sage-lip)]"
          disabled={index >= shown.length - 1}
          onClick={() =>
            setIndex((current) => Math.min(shown.length - 1, current + 1))
          }
        >
          Next look
        </Button>
      </div>
    </section>
  );
}

function ClothThumb({ name, src }: { name: string; src?: string | null }) {
  return (
    <div className="aspect-4/5 overflow-hidden rounded-2xl border border-foreground bg-background">
      {src ? (
        <img src={src} alt={name} className="size-full object-contain" />
      ) : (
        <div
          aria-hidden="true"
          className="grid size-full place-items-center bg-mist"
        >
          <svg viewBox="0 0 64 80" className="h-16 w-12 text-foreground/35">
            <path
              d="M22 14h20l6 10 10 6-6 16-8-4v28H20V42l-8 4-6-16 10-6z"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}
    </div>
  );
}
