import { PageLoader } from "@/components/ui/PageLoader";

export default function InventoryLoading() {
  return (
    <main className="mx-auto px-4">
      <PageLoader label="Reading your wardrobe" />
    </main>
  );
}
