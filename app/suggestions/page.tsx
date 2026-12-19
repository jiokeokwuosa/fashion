import { Suspense } from "react";
import { PageLoader } from "@/components/ui/PageLoader";
import { SuggestionDeck } from "@/features/looks/SuggestionDeck";
import { attachLookThumbnails } from "@/features/looks/thumbs";
import { currentBatch, listWardrobe } from "@/lib/product-api";
import { readSessionToken } from "@/lib/session";

export const metadata = { title: "Laya" };

export default function SuggestionsPage() {
  return (
    <main className="mx-auto grid w-full max-w-[960px] px-4 pb-16">
      <Suspense fallback={<PageLoader />}>
        <SuggestionsBody />
      </Suspense>
    </main>
  );
}

async function SuggestionsBody() {
  const { requirePerson } = await import("@/lib/guard");
  const person = await requirePerson("ready");
  const token = await readSessionToken();
  const [batch, items] = await Promise.all([
    currentBatch(token),
    listWardrobe(token),
  ]);
  return (
    <SuggestionDeck
      looks={attachLookThumbnails(batch?.looks ?? [], items)}
      fabricsToAvoid={person.fabricsToAvoid}
    />
  );
}
