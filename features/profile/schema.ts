import { z } from "zod";

export const dressStyleSchema = z.enum(["menswear", "womenswear", "both"]);

export const fabricSchema = z.enum(["wool", "polyester", "synthetics", "silk"]);

export const profileSchema = z.object({
  dressStyle: dressStyleSchema,
  fabricsToAvoid: z.array(fabricSchema),
  otherText: z.string().trim().nullable(),
  timeZone: z.string().min(1),
});

export type ProfileInput = z.infer<typeof profileSchema>;
