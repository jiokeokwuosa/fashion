"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageLoader } from "@/components/ui/PageLoader";
import { exchangeLink } from "./server";

export function ExchangeLink({
  token,
  nextPath,
}: {
  token: string;
  nextPath: string | null;
}) {
  const router = useRouter();
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    let active = true;
    exchangeLink(token, nextPath).then((result) => {
      if (!active) {
        return;
      }
      if (result.ok) {
        router.replace(result.path);
        return;
      }
      setExpired(true);
    });
    return () => {
      active = false;
    };
  }, [nextPath, router, token]);

  if (expired) {
    return (
      <section className="grid gap-3">
        <h1 className="font-display text-4xl text-foreground">
          This link has expired. Send a new one.
        </h1>
        <Link className="font-body text-foreground underline" href="/">
          Send a new one
        </Link>
      </section>
    );
  }

  return <PageLoader label="Signing you in" />;
}
