import { z } from "zod";

export const occasionSchema = z.enum([
  "work_office",
  "interview",
  "dinner_or_date",
  "weekend_casual",
  "event",
  "travel",
]);

export const occasionLabels = {
  work_office: "Work / office",
  interview: "Interview or big meeting",
  dinner_or_date: "Dinner or date",
  weekend_casual: "Weekend / casual",
  event: "Event (wedding...)",
  travel: "Travel",
} as const;

export type Occasion = z.infer<typeof occasionSchema>;

export const lookPieceSchema = z.object({
  role: z.enum(["base", "mid", "outer", "bottom", "accessory", "footwear"]),
  itemId: z.string(),
  name: z.string(),
  fabric: z.string().nullable(),
  thumbnailUrl: z.string().nullable().optional(),
});

export const suggestionLookSchema = z.object({
  id: z.string(),
  personId: z.string(),
  occasion: z.string(),
  pieces: z.array(lookPieceSchema),
  thirdPiece: z
    .object({
      ownership: z.enum(["closet", "if_you_have_one"]),
      name: z.string(),
      itemId: z.string().nullable(),
      fabric: z.string().nullable(),
      thumbnailUrl: z.string().nullable().optional(),
    })
    .nullable(),
  stylingNote: z.string(),
  readyInFiveMinutes: z.boolean(),
  status: z.enum(["proposed", "saved", "discarded"]),
});

export type SuggestionLook = z.infer<typeof suggestionLookSchema>;
