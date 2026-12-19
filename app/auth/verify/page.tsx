import { Suspense } from "react";
import { ExchangeLink } from "@/features/access/ExchangeLink";
import { PageLoader } from "@/components/ui/PageLoader";

export const metadata = { title: "Laya" };

export default function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <main className="mx-auto grid w-full max-w-[960px] px-4 pb-16">
      <Suspense fallback={<PageLoader label="Signing you in" />}>
        <Verify searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Verify({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const token = first(params.token) ?? "";
  const nextPath = first(params.next) ?? null;
  return <ExchangeLink token={token} nextPath={nextPath} />;
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
