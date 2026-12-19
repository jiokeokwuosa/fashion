// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { WelcomeScreen } from "@/components/landing/WelcomeScreen";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

beforeEach(() => {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches: query.includes("reduce"),
      media: query,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
      dispatchEvent() {
        return false;
      },
      onchange: null,
    }),
  });
});

function renderWelcome() {
  return render(
    <WelcomeScreen
      sendLink={async () => ({ status: "sent" })}
      campaign={null}
    />,
  );
}

describe("Welcome screen", () => {
  it("offers start and returning, then collects an email", async () => {
    renderWelcome();
    expect(await screen.findByRole("heading", { name: "Laya" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Start layering" }));
    expect(
      screen.getByRole("heading", { name: "Start layering" }),
    ).toBeTruthy();
    expect(screen.getByLabelText("Email")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    fireEvent.click(
      screen.getByRole("button", { name: "I already have an account" }),
    );
    expect(screen.getByRole("heading", { name: "Welcome back" })).toBeTruthy();
    expect(
      screen.getByText("We'll send a code to the email you used."),
    ).toBeTruthy();
  });
});
