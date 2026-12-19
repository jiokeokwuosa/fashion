"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PageLoader } from "@/components/ui/PageLoader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { TextField } from "@/components/ui/TextField";
import type {
  AnalysisJobRecord,
  InventoryUpdate,
  WardrobeItemRecord,
} from "./schema";

export function InventoryReview({
  job,
  items,
  dressStyle,
  tieNudgeHidden,
  timedOut = false,
  onSkipTie,
  onRetry,
  onRefresh,
  onConfirm,
}: {
  job: AnalysisJobRecord | null;
  items: WardrobeItemRecord[];
  dressStyle: "menswear" | "womenswear" | "both" | null;
  tieNudgeHidden: boolean;
  timedOut?: boolean;
  onSkipTie: () => Promise<void> | void;
  onRetry: () => Promise<void> | void;
  onRefresh: () => Promise<void> | void;
  onConfirm: (input: InventoryUpdate) => Promise<void> | void;
}) {
  const router = useRouter();
  const [drafts, setDrafts] = useState(items);
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [nudgeHidden, setNudgeHidden] = useState(tieNudgeHidden);
  const [addingTie, setAddingTie] = useState(false);
  const [tieColor, setTieColor] = useState("camel");
  const [tieFabric, setTieFabric] = useState("silk");
  const failed = job?.status === "failed" || timedOut;
  const hasTie = drafts.some(
    (item) => item.type === "tie" && !deletedIds.includes(item.id),
  );
  useEffect(() => {
    if (!job || job.status !== "running" || timedOut) {
      return;
    }
    const timer = window.setTimeout(() => {
      void Promise.resolve(onRefresh()).then(() => router.refresh());
    }, 200);
    return () => window.clearTimeout(timer);
  }, [job, onRefresh, router, timedOut]);

  const showNudge =
    !nudgeHidden &&
    (dressStyle === "menswear" || dressStyle === "both") &&
    !hasTie &&
    job?.status === "succeeded";

  if (!job || (job.status === "running" && !timedOut)) {
    return (
      <section className="grid gap-3">
        <PageLoader label="Reading your wardrobe" />
        <ProgressBar value={job?.progress ?? 0} label="Reading your wardrobe" />
      </section>
    );
  }

  if (failed) {
    return (
      <section className="grid gap-3">
        <Notice
          tone="failure"
          title="Try that again"
          message="Something went wrong. Try again."
        >
          <Button full onClick={() => onRetry()}>
            Try again
          </Button>
        </Notice>
      </section>
    );
  }

  const visible = drafts.filter((item) => !deletedIds.includes(item.id));

  return (
    <section className="grid gap-4">
      {showNudge ? (
        <div className="rounded-card border border-foreground bg-surface p-4">
          <p className="font-body text-foreground">
            Own a tie? Ties are the fastest way to change an outfit. Add one.
          </p>
          <div className="mt-3 flex gap-2">
            <Button variant="quiet" onClick={() => setAddingTie(true)}>
              Add tie
            </Button>
            <Button
              variant="quiet"
              onClick={async () => {
                setNudgeHidden(true);
                await onSkipTie();
              }}
            >
              Skip
            </Button>
          </div>
        </div>
      ) : null}
      {addingTie ? (
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            const added = {
              type: "tie" as const,
              color: tieColor,
              fabric: tieFabric,
            };
            setDrafts((current) => [
              ...current,
              {
                id: "it_new_tie",
                personId: drafts[0]?.personId ?? "person_1",
                sourcePhotoId: null,
                thumbnailUrl: null,
                type: "tie",
                color: tieColor,
                texture: null,
                fabric: tieFabric,
                origin: "added",
                label: `${tieColor} tie`,
                tagChoices: drafts[0]?.tagChoices ?? {
                  type: ["tie"],
                  color: ["camel"],
                  texture: [],
                  fabric: ["silk"],
                },
              },
            ]);
            setAddingTie(false);
            void added;
          }}
        >
          <TextField
            id="tie-color"
            label="Tie color"
            value={tieColor}
            onChange={(event) => setTieColor(event.target.value)}
          />
          <TextField
            id="tie-fabric"
            label="Tie fabric"
            value={tieFabric}
            onChange={(event) => setTieFabric(event.target.value)}
          />
          <Button type="submit">Add tie</Button>
        </form>
      ) : null}
      <ul className="grid gap-3">
        {visible.map((item) => (
          <li
            key={item.id}
            className="rounded-card border border-foreground bg-surface p-3"
          >
            <p className="font-body text-foreground">{item.label}</p>
            <label className="mt-2 grid gap-1 font-body text-foreground">
              Type
              <select
                aria-label={`Type for ${item.label}`}
                className="border border-foreground bg-background px-2 py-1"
                value={item.type}
                onChange={(event) => {
                  const type = event.target.value;
                  setDrafts((current) =>
                    current.map((entry) =>
                      entry.id === item.id
                        ? { ...entry, type, label: `${entry.color} ${type}` }
                        : entry,
                    ),
                  );
                }}
              >
                {item.tagChoices.type.map((choice) => (
                  <option key={choice} value={choice}>
                    {choice}
                  </option>
                ))}
              </select>
            </label>
            <Button
              variant="quiet"
              onClick={() => setDeletedIds((current) => [...current, item.id])}
            >
              Delete {item.label}
            </Button>
          </li>
        ))}
      </ul>
      <Button
        onClick={() =>
          onConfirm({
            items: visible.map((item) => ({
              id: item.id,
              type: item.type,
              color: item.color,
              texture: item.texture,
              fabric: item.fabric,
            })),
            added: visible
              .filter((item) => item.origin === "added")
              .map((item) => ({
                type:
                  item.type === "scarf" ? ("scarf" as const) : ("tie" as const),
                color: item.color,
                fabric: item.fabric ?? "silk",
              })),
            deletedIds,
          })
        }
      >
        Looks right
      </Button>
    </section>
  );
}
