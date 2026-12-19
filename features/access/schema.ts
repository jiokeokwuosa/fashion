import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email.");

export const campaignSchema = z.object({
  source: z.string().min(1),
  medium: z.string().min(1),
  campaign: z.string().min(1),
});

export const magicLinkTokenSchema = z.string().min(1);

export const emailCodeSchema = z.string().regex(/^\d{6}$/);

export const FIXTURE_EMAIL_CODE = "123456";

export type Campaign = z.infer<typeof campaignSchema>;
