import { Suspense } from "react";
import { PageLoader } from "@/components/ui/PageLoader";
import { OccasionPicker } from "@/features/looks/OccasionPicker";
import { chooseOccasion } from "@/features/looks/server";

export const metadata = { title: "Laya" };

export default function OccasionPage() {
  return (
    <main className="mx-auto grid w-full max-w-[65ch] gap-6 px-4 pb-16">
      <Suspense fallback={<PageLoader />}>
        <OccasionBody />
      </Suspense>
    </main>
  );
}

async function OccasionBody() {
  const { requirePerson } = await import("@/lib/guard");
  await requirePerson("occasion");
  return <OccasionPicker choose={chooseOccasion} />;
}
