// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { OccasionPicker } from "@/features/looks/OccasionPicker";
import { lookBatchQueryOptions } from "@/features/looks/queries";
import { SuggestionDeck } from "@/features/looks/SuggestionDeck";
import type { SuggestionLook } from "@/features/looks/schema";
import {
  fixtureExchange,
  fixtureGenerateLooks,
  fixtureReadAnalysis,
  fixtureSaveOccasion,
  fixtureSaveProfile,
  fixtureSendMagicLink,
  fixtureStartAnalysis,
  fixtureUseSamplePhotos,
  resetDummySession,
  setFixtureFailure,
} from "@/lib/product-api-fixtures";

function look(id: string, fabric: string | null): SuggestionLook {
  return {
    id,
    personId: "person_1",
    occasion: "dinner_or_date",
    pieces: [{ role: "base", itemId: "it_1", name: `${id} piece`, fabric }],
    thirdPiece: null,
    stylingNote: "Soft layers for dinner.",
    readyInFiveMinutes: true,
    status: "proposed",
  };
}

describe("Occasion", () => {
  it("offers six occasions with none selected", () => {
    render(<OccasionPicker choose={vi.fn()} />);
    expect(
      screen.getByRole("heading", { name: "What are you dressing for?" }),
    ).toBeTruthy();
    for (const name of [
      "Work / office",
      "Interview or big meeting",
      "Dinner or date",
      "Weekend / casual",
      "Event (wedding...)",
      "Travel",
    ]) {
      expect(screen.getByRole("button", { name })).toHaveProperty(
        "ariaPressed",
        "false",
      );
    }
  });

  it("still generates after the occasion save fails", async () => {
    const choose = vi.fn().mockResolvedValue({ ok: false, saved: false });
    render(<OccasionPicker choose={choose} />);
    fireEvent.click(screen.getByRole("button", { name: "Dinner or date" }));
    expect(choose).toHaveBeenCalledWith("dinner_or_date");
    expect(await screen.findByRole("alert")).toHaveProperty(
      "textContent",
      "Couldn't create looks. Try again.",
    );
  });

  it("shows a preparing state after an occasion is tapped", () => {
    const choose = vi.fn(() => new Promise<void>(() => undefined));
    render(<OccasionPicker choose={choose} />);
    fireEvent.click(screen.getByRole("button", { name: "Dinner or date" }));
    expect(
      screen.getByRole("status", { name: "Preparing looks" }),
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Dinner or date" })).toBeNull();
  });
});

describe("Layer idea", () => {
  it("shows three Dinner or date cards one at a time and hides wool", () => {
    render(
      <SuggestionDeck
        looks={[
          {
            ...look("one", "cotton"),
            pieces: [
              {
                role: "base",
                itemId: "it_1",
                name: "one piece",
                fabric: "cotton",
                thumbnailUrl: "/samples/sage-shirt.svg",
              },
            ],
          },
          look("two", "cotton"),
          look("three", "wool"),
        ]}
        fabricsToAvoid={["wool"]}
      />,
    );
    expect(screen.getByRole("heading", { name: "Layer idea" })).toBeTruthy();
    expect(screen.getByText("Dinner or date")).toBeTruthy();
    expect(screen.getByText("one piece")).toBeTruthy();
    expect(screen.getByRole("img", { name: "one piece" })).toHaveProperty(
      "src",
      expect.stringContaining("/samples/sage-shirt.svg"),
    );
    expect(screen.getByText("Base")).toBeTruthy();
    expect(screen.queryByText("three piece")).toBeNull();
    expect(
      screen.getByRole("button", { name: "Previous look" }),
    ).toHaveProperty("disabled", true);
    fireEvent.click(screen.getByRole("button", { name: "Next look" }));
    expect(screen.getByText("two piece")).toBeTruthy();
    expect(screen.queryByText(/wool/i)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Previous look" }));
    expect(screen.getByText("one piece")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Next look" }));
    expect(screen.getByRole("button", { name: "Next look" })).toHaveProperty(
      "disabled",
      true,
    );
  });

  it("shows the suggested clothes and a closet accent photo", () => {
    render(
      <SuggestionDeck
        looks={[
          {
            ...look("dinner", "cotton"),
            pieces: [
              {
                role: "base",
                itemId: "it_shirt",
                name: "sage shirt",
                fabric: "cotton",
                thumbnailUrl: "/samples/sage-shirt.svg",
              },
              {
                role: "mid",
                itemId: "it_trousers",
                name: "camel trousers",
                fabric: "cotton",
                thumbnailUrl: "/samples/camel-trousers.svg",
              },
            ],
            thirdPiece: {
              ownership: "closet",
              name: "camel tie",
              itemId: "it_tie",
              fabric: "silk",
              thumbnailUrl: "/samples/tie.svg",
            },
          },
        ]}
        fabricsToAvoid={[]}
      />,
    );
    expect(screen.getByRole("img", { name: "sage shirt" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "camel trousers" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "camel tie" })).toBeTruthy();
    expect(screen.getByText("from your closet")).toBeTruthy();
  });

  it("builds three dinner looks from the dummy session when the occasion save fails", () => {
    resetDummySession();
    setFixtureFailure("occasion", true);
    fixtureSendMagicLink("ada@example.com", null);
    expect(fixtureExchange("fixture").status).toBe("ok");
    fixtureSaveProfile({
      dressStyle: "womenswear",
      fabricsToAvoid: ["wool"],
      otherText: null,
      timeZone: "UTC",
    });
    fixtureUseSamplePhotos();
    fixtureStartAnalysis();
    fixtureReadAnalysis("job_1");
    expect(fixtureSaveOccasion("dinner_or_date").ok).toBe(false);
    const batch = fixtureGenerateLooks("dinner_or_date");
    expect(batch.looks).toHaveLength(3);
    expect(
      batch.looks.every((entry) => entry.occasion === "dinner_or_date"),
    ).toBe(true);
    expect(JSON.stringify(batch.looks).toLowerCase()).not.toContain("wool");
  });

  it("polls a running batch with no stale time", () => {
    const options = lookBatchQueryOptions(
      {
        id: "batch_1",
        status: "running",
        occasion: "dinner_or_date",
        looks: [],
      },
      vi.fn(),
    );
    expect(options.staleTime).toBe(0);
  });
});
