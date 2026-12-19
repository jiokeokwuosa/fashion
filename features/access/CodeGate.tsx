"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PageLoader } from "@/components/ui/PageLoader";
import { CodeForm } from "./CodeForm";
import { readPendingCode } from "./code-wait";
import type { Campaign } from "./schema";

type SendResult = { status: "sent" | "invalid" | "failed" };
type ConfirmResult = { status: "ok"; path: string } | { status: "invalid" };
type Pending = { email: string; campaign: Campaign | null };

export function CodeGate({
  fixtureCode,
  sendLink,
  confirmCode,
}: {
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
  const [pending, setPending] = useState<Pending | null>(null);

  useEffect(() => {
    const kick = setTimeout(() => {
      const saved = readPendingCode();
      if (!saved) {
        router.replace("/");
        return;
      }
      setPending(saved);
    }, 0);
    return () => clearTimeout(kick);
  }, [router]);

  if (!pending) {
    return <PageLoader />;
  }

  return (
    <CodeForm
      email={pending.email}
      campaign={pending.campaign}
      fixtureCode={fixtureCode}
      sendLink={sendLink}
      confirmCode={confirmCode}
    />
  );
}
