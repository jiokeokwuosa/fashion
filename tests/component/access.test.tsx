// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CodeForm } from "@/features/access/CodeForm";
import { CodeGate } from "@/features/access/CodeGate";
import { SignUpForm } from "@/features/access/SignUpForm";

const navigation = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: navigation.push, replace: navigation.replace }),
}));

function renderForm(
  sendLink: (input: {
    email: string;
    campaign: { source: string; medium: string; campaign: string } | null;
  }) => Promise<{
    status: "sent" | "invalid" | "failed";
  }>,
) {
  return render(<SignUpForm sendLink={sendLink} campaign={null} />);
}

describe("Start layering", () => {
  it("rejects an invalid email", async () => {
    renderForm(async () => ({ status: "sent" }));
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "not-an-email" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send code" }));
    expect(await screen.findByRole("alert")).toHaveProperty(
      "textContent",
      "Enter a valid email.",
    );
  });

  it("opens the code page after a code is sent", async () => {
    navigation.push.mockClear();
    const sendLink = vi
      .fn<
        (input: {
          email: string;
          campaign: { source: string; medium: string; campaign: string } | null;
        }) => Promise<{ status: "sent" | "failed" }>
      >()
      .mockResolvedValueOnce({ status: "failed" })
      .mockResolvedValueOnce({ status: "sent" });
    renderForm(sendLink);
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "ada@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send code" }));
    expect(await screen.findByRole("alert")).toHaveProperty(
      "textContent",
      "Couldn't send the code. Try again.",
    );
    fireEvent.click(screen.getByRole("button", { name: "Send code" }));
    expect(sendLink).toHaveBeenCalledTimes(2);
    await vi.waitFor(() => {
      expect(navigation.push).toHaveBeenCalledWith("/auth/code");
    });
  });
});

describe("Enter your code", () => {
  it("loads the saved email without putting it in the address", async () => {
    localStorage.setItem(
      "layering_pending_code",
      JSON.stringify({ email: "ada@example.com", campaign: null }),
    );
    render(
      <CodeGate
        fixtureCode={null}
        sendLink={async () => ({ status: "sent" })}
        confirmCode={async () => ({ status: "ok", path: "/profile" })}
      />,
    );
    expect(await screen.findByText(/ada@example.com/)).toBeTruthy();
    expect(navigation.replace).not.toHaveBeenCalled();
  });

  it("keeps the address and confirms the digits", async () => {
    navigation.push.mockClear();
    const confirmCode = vi.fn<
      (input: { email: string; code: string }) => Promise<{
        status: "ok";
        path: string;
      }>
    >(async () => ({ status: "ok", path: "/profile" }));
    render(
      <CodeForm
        email="ada@example.com"
        campaign={null}
        fixtureCode={null}
        sendLink={async () => ({ status: "sent" })}
        confirmCode={confirmCode}
      />,
    );
    expect(
      screen.getByRole("heading", { name: "Enter your code" }),
    ).toBeTruthy();
    expect(screen.getByText(/ada@example.com/)).toBeTruthy();
    expect(screen.queryByText(/Sample code/)).toBeNull();
    fireEvent.change(screen.getByLabelText("Digit 1 of 6"), {
      target: { value: "123456" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect(confirmCode).toHaveBeenCalledWith({
      email: "ada@example.com",
      code: "123456",
    });
  });

  it("shows the sample code while the product API is disconnected", async () => {
    sessionStorage.setItem("layering_code_sent_at", String(Date.now()));
    render(
      <CodeForm
        email="ada@example.com"
        campaign={null}
        fixtureCode="123456"
        sendLink={async () => ({ status: "sent" })}
        confirmCode={async () => ({ status: "invalid" })}
      />,
    );
    expect(screen.getByText("Sample code 123456")).toBeTruthy();
    expect(await screen.findByText(/Request a new code in \d+s/)).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Request a new code" }),
    ).toBeNull();
  });
});
