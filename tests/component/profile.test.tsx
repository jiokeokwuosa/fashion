// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ProfileForm } from "@/features/profile/ProfileForm";

describe("Profile", () => {
  it("starts with Both selected so Continue is ready", () => {
    render(<ProfileForm save={vi.fn()} />);
    expect(screen.getByLabelText("Both")).toHaveProperty("checked", true);
    expect(screen.getByRole("button", { name: "Continue" })).toHaveProperty(
      "disabled",
      false,
    );
    fireEvent.click(screen.getByLabelText("Men's Wear"));
    expect(screen.getByLabelText("Men's Wear")).toHaveProperty("checked", true);
    fireEvent.click(screen.getByLabelText("Women's Wear"));
    expect(screen.getByLabelText("Women's Wear")).toHaveProperty(
      "checked",
      true,
    );
  });

  it("records fabrics to avoid and shows the save error", async () => {
    const save = vi.fn().mockResolvedValue({ ok: false });
    render(<ProfileForm save={save} />);
    fireEvent.click(screen.getByLabelText("Women's Wear"));
    fireEvent.click(screen.getByLabelText("Wool"));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findByRole("alert")).toHaveProperty(
      "textContent",
      "Couldn't save. Try again.",
    );
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({
        dressStyle: "womenswear",
        fabricsToAvoid: ["wool"],
      }),
    );
    expect(screen.getByLabelText("Women's Wear")).toHaveProperty(
      "checked",
      true,
    );
  });
});
