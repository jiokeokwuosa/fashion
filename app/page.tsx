import { Suspense } from "react";
import { PageLoader } from "@/components/ui/PageLoader";
import { WelcomeScreen } from "@/components/landing/WelcomeScreen";
import { sendMagicLink } from "@/features/access/server";
import { campaignSchema } from "@/features/access/schema";

export const metadata = { title: "Laya" };

export default function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<PageLoader />}>
      <Start searchParams={searchParams} />
    </Suspense>
  );
}

async function Start({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const campaign = campaignSchema.safeParse({
    source: first(params.source),
    medium: first(params.medium),
    campaign: first(params.campaign),
  });
  return (
    <WelcomeScreen
      sendLink={sendMagicLink}
      campaign={campaign.success ? campaign.data : null}
    />
  );
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
