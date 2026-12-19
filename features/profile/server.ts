"use server";

import { redirect } from "next/navigation";
import { profileSchema } from "./schema";
import { saveProfile as save } from "@/lib/product-api";
import { readSessionToken } from "@/lib/session";

export async function saveProfile(input: {
  dressStyle: string;
  fabricsToAvoid: string[];
  otherText: string | null;
  timeZone: string;
}) {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const };
  }
  const token = await readSessionToken();
  const result = await save(token, parsed.data);
  if (!result.ok) {
    return { ok: false as const };
  }
  redirect("/upload");
}
