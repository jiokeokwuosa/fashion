// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Logo } from "@/components/ui/Logo";
import { SoundsControl } from "@/components/ui/SoundsControl";

describe("Logo", () => {
  it("names the product Laya", () => {
    render(<Logo />);
    expect(screen.getByText("Laya")).toBeTruthy();
  });
});

describe("SoundsControl", () => {
  it("starts on and stores off in localStorage", () => {
    localStorage.clear();
    render(<SoundsControl />);
    const button = screen.getByRole("button", { name: "Sounds" });
    expect(button.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(button);
    expect(button.getAttribute("aria-pressed")).toBe("false");
    expect(localStorage.getItem("layering_sounds")).toBe("off");
  });
});
