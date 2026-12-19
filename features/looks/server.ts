"use server";

import { redirect } from "next/navigation";
import { occasionSchema } from "./schema";
import { generateLooks, saveOccasion } from "@/lib/product-api";
import { readSessionToken } from "@/lib/session";

export async function chooseOccasion(occasion: string) {
  const parsed = occasionSchema.parse(occasion);
  const token = await readSessionToken();
  const saved = await saveOccasion(token, parsed);
  const batch = await generateLooks(token, parsed);
  if (!batch || batch.status !== "succeeded") {
    return { ok: false as const, saved: saved.ok };
  }
  redirect("/suggestions");
}
