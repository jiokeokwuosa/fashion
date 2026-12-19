"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { BackIconButton } from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";
import {
  codeWaitRemaining,
  markCodeSent,
  RESEND_WAIT_SECONDS,
} from "./code-wait";
import type { Campaign } from "./schema";

const CODE_LENGTH = 6;

type SendResult = { status: "sent" | "invalid" | "failed" };
type ConfirmResult = { status: "ok"; path: string } | { status: "invalid" };

export function CodeForm({
  email,
  campaign,
  fixtureCode,
  sendLink,
  confirmCode,
}: {
  email: string;
  campaign: Campaign | null;
  fixtureCode: string | null;
  sendLink: (input: {
    email: string;
    campaign: Campaign | null;
  }) => Promise<SendResult>;
  confirmCode: (input: {
    email: string;
    code: string;
  }) => Promise<ConfirmResult>;
}) {
  const router = useRouter();
  const boxes = useRef<Array<HTMLInputElement | null>>([]);
  const [digits, setDigits] = useState<string[]>(Array(CODE_LENGTH).fill(""));
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [wait, setWait] = useState<number | null>(null);

  useEffect(() => {
    const sync = () => setWait(codeWaitRemaining());
    const kick = setTimeout(sync, 0);
    const timer = setInterval(sync, 1000);
    return () => {
      clearTimeout(kick);
      clearInterval(timer);
    };
  }, []);

  async function resend() {
    if ((wait ?? 0) > 0) {
      return;
    }
    setPending(true);
    setError(null);
    const result = await sendLink({ email, campaign });
    setPending(false);
    if (result.status !== "sent") {
      setError("Couldn't send the code. Try again.");
      return;
    }
    markCodeSent();
    setDigits(Array(CODE_LENGTH).fill(""));
    setWait(RESEND_WAIT_SECONDS);
  }

  function writeDigits(start: number, raw: string) {
    const incoming = raw.replace(/\D/g, "").slice(0, CODE_LENGTH - start);
    setDigits((current) => {
      const next = [...current];
      if (!incoming) {
        next[start] = "";
        return next;
      }
      incoming.split("").forEach((digit, offset) => {
        next[start + offset] = digit;
      });
      return next;
    });
    const nextFocus =
      incoming.length === 0
        ? start
        : Math.min(start + incoming.length, CODE_LENGTH - 1);
    boxes.current[nextFocus]?.focus();
  }

  function onDigitKey(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      event.preventDefault();
      setDigits((current) => {
        const next = [...current];
        next[index - 1] = "";
        return next;
      });
      boxes.current[index - 1]?.focus();
    }
  }

  async function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = digits.join("");
    if (code.length !== CODE_LENGTH) {
      setError("Enter the 6-digit code.");
      return;
    }
    setPending(true);
    setError(null);
    const result = await confirmCode({ email, code });
    setPending(false);
    if (result.status === "ok") {
      router.push(result.path);
      return;
    }
    setError("That code doesn't match. Try again.");
  }

  return (
    <>
      <form
        className="grid w-full justify-items-center gap-4 text-center"
        onSubmit={confirm}
      >
        <BackIconButton
          onClick={() => router.push("/")}
          className="fixed top-2.5 left-4 z-40"
        />
        <h1 className="font-display text-4xl text-foreground">
          Enter your code
        </h1>
        <p className="max-w-[22rem] font-body text-foreground">
          We sent a 6-digit code to {email}. It expires in 15 minutes.
        </p>
        <div className="flex gap-2" role="group" aria-label="Code">
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(node) => {
                boxes.current[index] = node;
              }}
              aria-label={`Digit ${index + 1} of 6`}
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              value={digit}
              onChange={(event) => writeDigits(index, event.target.value)}
              onKeyDown={(event) => onDigitKey(index, event)}
              className="size-12 rounded-card border border-foreground bg-background text-center font-display text-2xl text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            />
          ))}
        </div>
        {fixtureCode ? (
          <p className="font-body text-foreground">Sample code {fixtureCode}</p>
        ) : null}
        <Button full type="submit" disabled={pending}>
          {pending ? <Spinner label="Confirming" /> : "Confirm"}
        </Button>
        {wait === null ? null : wait > 0 ? (
          <p className="font-body text-foreground">
            Request a new code in {wait}s
          </p>
        ) : (
          <Button
            full
            variant="quiet"
            type="button"
            onClick={resend}
            disabled={pending}
          >
            Request a new code
          </Button>
        )}
      </form>
      {error ? (
        <Notice
          tone="failure"
          title={
            error.startsWith("Couldn't send")
              ? "Code not sent"
              : "Check the code"
          }
          message={error}
          onClose={() => setError(null)}
        />
      ) : null}
    </>
  );
}
