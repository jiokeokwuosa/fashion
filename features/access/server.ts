"use server";

import { campaignSchema, emailCodeSchema, emailSchema } from "./schema";
import {
  confirmEmailCode as confirmCode,
  exchangeMagicLink,
  sendMagicLink as sendLink,
} from "@/lib/product-api";
import { writeSessionToken } from "@/lib/session";

export async function sendMagicLink(input: {
  email: string;
  campaign: { source: string; medium: string; campaign: string } | null;
}) {
  const email = emailSchema.safeParse(input.email);
  if (!email.success) {
    return { status: "invalid" as const };
  }
  const campaign = input.campaign
    ? campaignSchema.safeParse(input.campaign)
    : null;
  return sendLink({
    email: email.data,
    campaign: campaign?.success ? campaign.data : null,
  });
}

export async function confirmEmailCode(input: { email: string; code: string }) {
  const email = emailSchema.safeParse(input.email);
  const code = emailCodeSchema.safeParse(input.code);
  if (!email.success || !code.success) {
    return { status: "invalid" as const };
  }
  const result = await confirmCode({ email: email.data, code: code.data });
  if (result.status !== "ok") {
    return { status: "invalid" as const };
  }
  await writeSessionToken(result.token);
  const path =
    result.person.onboardingStep === "profile"
      ? "/profile"
      : result.person.onboardingStep === "upload"
        ? "/upload"
        : "/occasion";
  return { status: "ok" as const, path };
}

export async function exchangeLink(token: string, nextPath: string | null) {
  const result = await exchangeMagicLink(token);
  if (result.status !== "ok") {
    return { ok: false as const };
  }
  await writeSessionToken(result.token);
  const path =
    nextPath === "/plan" || nextPath === "/profile" ? nextPath : "/profile";
  return { ok: true as const, path };
}
