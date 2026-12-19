import { redirect } from "next/navigation";

export const metadata = { title: "Laya" };

export default function InventoryPage() {
  redirect("/upload");
}
