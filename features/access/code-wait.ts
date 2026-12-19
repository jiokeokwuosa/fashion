import { campaignSchema, emailSchema, type Campaign } from "./schema";

export const RESEND_WAIT_SECONDS = 30;
const CODE_SENT_AT = "layering_code_sent_at";
const PENDING_CODE = "layering_pending_code";

export function markCodeSent() {
  try {
    sessionStorage.setItem(CODE_SENT_AT, String(Date.now()));
  } catch {
    return;
  }
}

export function codeWaitRemaining() {
  try {
    const sentAt = Number(sessionStorage.getItem(CODE_SENT_AT));
    if (!Number.isFinite(sentAt) || sentAt <= 0) {
      return 0;
    }
    const elapsed = Math.floor((Date.now() - sentAt) / 1000);
    return Math.max(0, RESEND_WAIT_SECONDS - elapsed);
  } catch {
    return 0;
  }
}

export function savePendingCode(email: string, campaign: Campaign | null) {
  try {
    localStorage.setItem(PENDING_CODE, JSON.stringify({ email, campaign }));
  } catch {
    return;
  }
  markCodeSent();
}

export function readPendingCode(): {
  email: string;
  campaign: Campaign | null;
} | null {
  try {
    const raw = localStorage.getItem(PENDING_CODE);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as {
      email?: unknown;
      campaign?: unknown;
    };
    const email = emailSchema.safeParse(parsed.email);
    if (!email.success) {
      return null;
    }
    const campaign =
      parsed.campaign === null || parsed.campaign === undefined
        ? null
        : campaignSchema.safeParse(parsed.campaign);
    return {
      email: email.data,
      campaign: campaign?.success ? campaign.data : null,
    };
  } catch {
    return null;
  }
}

export const CODE_PAGE = "/auth/code";
