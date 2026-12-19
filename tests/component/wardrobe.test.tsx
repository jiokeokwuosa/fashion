// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn(), replace: vi.fn() }),
}));

import { InventoryReview } from "@/features/wardrobe/InventoryReview";
import { PhotoPicker } from "@/features/wardrobe/PhotoPicker";
import type {
  PhotoRecord,
  WardrobeItemRecord,
} from "@/features/wardrobe/schema";

const photo = (
  id: string,
  status: PhotoRecord["status"] = "stored",
): PhotoRecord => ({
  id,
  personId: "person_1",
  previewUrl: "/samples/outfit.png",
  status,
  countsTowardMinimum: status === "stored" || status === "usable",
  tagStatus: "ready",
});

const pickerProps = {
  items: [] as WardrobeItemRecord[],
  dressStyle: "womenswear" as const,
  tieNudgeHidden: true,
  tagPhoto: vi.fn(),
  saveTags: vi.fn(),
  skipTie: vi.fn(),
  addTie: vi.fn(),
};

const item: WardrobeItemRecord = {
  id: "it_shirt",
  personId: "person_1",
  sourcePhotoId: "ph_1",
  thumbnailUrl: "/samples/outfit.png",
  type: "shirt",
  color: "sage",
  texture: "linen",
  fabric: "cotton",
  origin: "detected",
  label: "sage shirt",
  tagChoices: {
    type: ["shirt", "jacket"],
    color: ["sage"],
    texture: ["linen"],
    fabric: ["cotton"],
  },
};

describe("Upload", () => {
  it("counts photos, rejects a large file, and retries one slot", async () => {
    const { rerender } = render(
      <PhotoPicker
        photos={[]}
        showSample
        applySample={vi.fn()}
        generate={vi.fn()}
        removePhoto={vi.fn()}
        {...pickerProps}
      />,
    );
    expect(screen.getByText("0 of 5")).toBeTruthy();
    expect(
      screen.getByText(/Your most-worn or most-complimented outfits/),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Generate looks" }),
    ).toHaveProperty("disabled", true);
    const file = new File(["tiny"], "big.jpg", { type: "image/jpeg" });
    Object.defineProperty(file, "size", { value: 11 * 1024 * 1024 });
    fireEvent.change(screen.getByLabelText("Add a photo"), {
      target: { files: [file] },
    });
    expect(await screen.findByRole("alert")).toHaveProperty(
      "textContent",
      "Use a JPG or PNG under 10 MB",
    );
    expect(screen.getByText("0 of 5")).toBeTruthy();

    rerender(
      <PhotoPicker
        photos={[photo("ph_1"), photo("ph_2"), photo("ph_3"), photo("ph_4")]}
        showSample
        applySample={vi.fn()}
        generate={vi.fn()}
        removePhoto={vi.fn()}
        {...pickerProps}
      />,
    );
    expect(screen.getByText("4 of 5")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Generate looks" }),
    ).toHaveProperty("disabled", true);

    const retry = vi.fn();
    rerender(
      <PhotoPicker
        photos={[photo("ph_1", "usable"), photo("ph_2", "failed")]}
        showSample={false}
        applySample={vi.fn()}
        generate={vi.fn()}
        removePhoto={vi.fn()}
        onRetry={retry}
        {...pickerProps}
      />,
    );
    expect(screen.getAllByRole("img", { name: "Outfit photo" })).toHaveLength(
      2,
    );
    expect(screen.queryByText("usable")).toBeNull();
    expect(screen.queryByText("stored")).toBeNull();
    expect(screen.queryByText("failed")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(retry).toHaveBeenCalled();
    expect(
      screen.queryByRole("button", { name: "Use sample photos" }),
    ).toBeNull();
  });

  it("removes a photo from its slot", () => {
    const removePhoto = vi.fn();
    render(
      <PhotoPicker
        photos={[photo("ph_1")]}
        showSample={false}
        applySample={vi.fn()}
        generate={vi.fn()}
        removePhoto={removePhoto}
        {...pickerProps}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Remove photo" }));
    expect(removePhoto).toHaveBeenCalledWith("ph_1");
  });

  it("offers sample photos only for the dummy session", () => {
    render(
      <PhotoPicker
        photos={[]}
        showSample
        applySample={vi.fn()}
        generate={vi.fn()}
        removePhoto={vi.fn()}
        {...pickerProps}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Use sample photos" }),
    ).toBeTruthy();
  });

  it("shows tags on a photo and saves an edit", async () => {
    const saveTags = vi.fn();
    render(
      <PhotoPicker
        photos={[photo("ph_1")]}
        showSample={false}
        applySample={vi.fn()}
        generate={vi.fn()}
        removePhoto={vi.fn()}
        {...pickerProps}
        items={[item]}
        saveTags={saveTags}
      />,
    );
    expect(screen.getByText("Type:")).toBeTruthy();
    expect(screen.getByText("shirt")).toBeTruthy();
    expect(screen.getByText("Colour:")).toBeTruthy();
    expect(screen.getByText("sage")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Edit tags" }));
    fireEvent.change(screen.getByLabelText("Type"), {
      target: { value: "jacket" },
    });
    fireEvent.change(screen.getByLabelText("Colour"), {
      target: { value: "olive" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(saveTags).toHaveBeenCalledWith("ph_1", [
      expect.objectContaining({
        id: "it_shirt",
        type: "jacket",
        color: "olive",
      }),
    ]);
    expect(screen.getByLabelText("Colour").tagName).toBe("INPUT");
  });

  it("shows the tie nudge for menswear and hides it after Skip", async () => {
    const skipTie = vi.fn();
    render(
      <PhotoPicker
        photos={[photo("ph_1")]}
        showSample={false}
        applySample={vi.fn()}
        generate={vi.fn()}
        removePhoto={vi.fn()}
        {...pickerProps}
        items={[item]}
        dressStyle="menswear"
        tieNudgeHidden={false}
        skipTie={skipTie}
      />,
    );
    expect(screen.getByText(/Own a tie\?/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Skip" }));
    expect(skipTie).toHaveBeenCalled();
    expect(screen.queryByText(/Own a tie\?/)).toBeNull();
  });
});

describe("Inventory", () => {
  it("shows the tie nudge for menswear and hides it after Skip", async () => {
    const onSkipTie = vi.fn();
    render(
      <InventoryReview
        job={{
          id: "job_1",
          status: "succeeded",
          progress: 100,
          startedAt: new Date().toISOString(),
        }}
        items={[item]}
        dressStyle="menswear"
        tieNudgeHidden={false}
        onSkipTie={onSkipTie}
        onRetry={vi.fn()}
        onRefresh={vi.fn()}
        onConfirm={vi.fn()}
      />,
    );
    expect(screen.getByText(/Own a tie\?/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Skip" }));
    expect(onSkipTie).toHaveBeenCalled();
    expect(screen.queryByText(/Own a tie\?/)).toBeNull();
  });

  it("hides the tie nudge for womenswear", () => {
    render(
      <InventoryReview
        job={{
          id: "job_1",
          status: "succeeded",
          progress: 100,
          startedAt: new Date().toISOString(),
        }}
        items={[item]}
        dressStyle="womenswear"
        tieNudgeHidden={false}
        onSkipTie={vi.fn()}
        onRetry={vi.fn()}
        onRefresh={vi.fn()}
        onConfirm={vi.fn()}
      />,
    );
    expect(screen.queryByText(/Own a tie\?/)).toBeNull();
  });

  it("keeps a tag edit in the confirmed inventory", () => {
    const onConfirm = vi.fn();
    render(
      <InventoryReview
        job={{
          id: "job_1",
          status: "succeeded",
          progress: 100,
          startedAt: new Date().toISOString(),
        }}
        items={[item]}
        dressStyle="womenswear"
        tieNudgeHidden
        onSkipTie={vi.fn()}
        onRetry={vi.fn()}
        onRefresh={vi.fn()}
        onConfirm={onConfirm}
      />,
    );
    fireEvent.change(screen.getByLabelText("Type for sage shirt"), {
      target: { value: "jacket" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Looks right" }));
    expect(onConfirm).toHaveBeenCalledWith(
      expect.objectContaining({
        items: [expect.objectContaining({ id: "it_shirt", type: "jacket" })],
      }),
    );
  });

  it("shows the analysis failure copy", () => {
    render(
      <InventoryReview
        job={{
          id: "job_1",
          status: "running",
          progress: 10,
          startedAt: "2026-12-17T14:00:00Z",
        }}
        items={[]}
        dressStyle="both"
        tieNudgeHidden={false}
        timedOut
        onSkipTie={vi.fn()}
        onRetry={vi.fn()}
        onRefresh={vi.fn()}
        onConfirm={vi.fn()}
      />,
    );
    expect(screen.getByRole("alert").textContent).toBe(
      "Something went wrong. Try again.",
    );
  });
});
