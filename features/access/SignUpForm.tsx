"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Spinner } from "@/components/ui/Spinner";
import { TextField } from "@/components/ui/TextField";
import { CODE_PAGE, savePendingCode } from "./code-wait";
import { emailSchema, type Campaign } from "./schema";

type SendResult = { status: "sent" | "invalid" | "failed" };

export function SignUpForm({
  sendLink,
  campaign,
}: {
  sendLink: (input: {
    email: string;
    campaign: Campaign | null;
  }) => Promise<SendResult>;
  campaign: Campaign | null;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      setError("Enter a valid email.");
      return;
    }
    setPending(true);
    setError(null);
    const result = await sendLink({ email: parsed.data, campaign });
    setPending(false);
    if (result.status === "sent") {
      savePendingCode(parsed.data, campaign);
      router.push(CODE_PAGE);
      return;
    }
    setError(
      result.status === "invalid"
        ? "Enter a valid email."
        : "Couldn't send the code. Try again.",
    );
  }

  return (
    <>
      <form className="grid gap-4" onSubmit={submit} noValidate>
        <TextField
          id="email"
          name="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <Button full type="submit" disabled={pending}>
          {pending ? <Spinner label="Sending" /> : "Send code"}
        </Button>
      </form>
      {error ? (
        <Notice
          tone="failure"
          title={
            error === "Enter a valid email."
              ? "Check the address"
              : "Code not sent"
          }
          message={error}
          onClose={() => setError(null)}
        />
      ) : null}
    </>
  );
}
