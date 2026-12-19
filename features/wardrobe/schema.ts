import { z } from "zod";

export const photoStatusSchema = z.enum([
  "uploading",
  "stored",
  "failed",
  "no_clothing",
  "usable",
]);

export const photoTagStatusSchema = z.enum(["pending", "ready", "failed"]);

export const photoSchema = z.object({
  id: z.string(),
  personId: z.string(),
  previewUrl: z.string(),
  status: photoStatusSchema,
  countsTowardMinimum: z.boolean(),
  tagStatus: photoTagStatusSchema.default("pending"),
});

export const analysisJobSchema = z.object({
  id: z.string(),
  status: z.enum(["running", "succeeded", "failed"]),
  progress: z.number().int().min(0).max(100),
  startedAt: z.string(),
});

export const wardrobeItemSchema = z.object({
  id: z.string(),
  personId: z.string(),
  sourcePhotoId: z.string().nullable(),
  thumbnailUrl: z.string().nullable(),
  type: z.string(),
  color: z.string(),
  texture: z.string().nullable(),
  fabric: z.string().nullable(),
  origin: z.enum(["detected", "added"]),
  label: z.string(),
  tagChoices: z.object({
    type: z.array(z.string()),
    color: z.array(z.string()),
    texture: z.array(z.string()),
    fabric: z.array(z.string()),
  }),
});

export const inventoryUpdateSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      type: z.string(),
      color: z.string(),
      texture: z.string().nullable(),
      fabric: z.string().nullable(),
    }),
  ),
  added: z.array(
    z.object({
      type: z.enum(["tie", "scarf"]),
      color: z.string().min(1),
      fabric: z.string().min(1),
    }),
  ),
  deletedIds: z.array(z.string()),
});

export type PhotoRecord = z.infer<typeof photoSchema>;
export type AnalysisJobRecord = z.infer<typeof analysisJobSchema>;
export type WardrobeItemRecord = z.infer<typeof wardrobeItemSchema>;
export type InventoryUpdate = z.infer<typeof inventoryUpdateSchema>;

const TEN_MB = 10 * 1024 * 1024;
const accepted = new Set([
  "image/jpeg",
  "image/png",
  "image/heic",
  "image/heif",
]);

export function photoFileError(file: { size: number; type: string }) {
  if (file.size > TEN_MB || !accepted.has(file.type)) {
    return "Use a JPG or PNG under 10 MB";
  }
  return null;
}
