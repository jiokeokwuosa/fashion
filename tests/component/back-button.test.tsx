// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const navigation = vi.hoisted(() => ({
  back: vi.fn(),
  pathname: "/",
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ back: navigation.back }),
  usePathname: () => navigation.pathname,
}));

import { BackButton } from "@/components/ui/BackButton";

describe("BackButton", () => {
  beforeEach(() => {
    navigation.back.mockClear();
    navigation.pathname = "/";
  });

  it("stays off the start screen", () => {
    render(<BackButton />);
    expect(screen.queryByRole("button", { name: "Back" })).toBeNull();
  });

  it("returns to the previous screen", () => {
    navigation.pathname = "/profile";
    render(<BackButton />);
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(navigation.back).toHaveBeenCalledOnce();
  });
});
