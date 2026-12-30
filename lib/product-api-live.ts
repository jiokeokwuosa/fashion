import { deflateSync, inflateSync } from "node:zlib";
import { z } from "zod";
import {
  generationBatchSchema,
  personSchema,
  photoSchema,
  wardrobeItemSchema,
  type GenerationBatch,
  type Person,
  type Photo,
  type WardrobeItem,
} from "./product-api-fixtures";

const liveProfileSchema = z.object({
  id: z.number(),
  email: z.string(),
  dress_style: z.enum(["menswear", "womenswear", "both"]).nullable(),
  avoided_fabrics: z.array(z.enum(["wool", "polyester", "synthetics", "silk"])),
  other_avoided_fabric: z.string().nullable(),
  profile_completed: z.boolean(),
  inventory_completed: z.boolean(),
});

const liveSignInSchema = z.object({
  id: z.number(),
  email: z.string(),
  profile_completed: z.boolean(),
  inventory_completed: z.boolean(),
  access_token: z.string(),
});

const livePhotoSchema = z.object({
  id: z.number(),
  url: z.string(),
  status: z.union([
    z.literal(-2),
    z.literal(-1),
    z.literal(0),
    z.literal(1),
    z.literal(2),
  ]),
});

const liveItemSchema = z.object({
  id: z.number(),
  photo_id: z.number().nullable(),
  name: z.string(),
  type: z.string(),
  layer: z.enum(["base", "mid", "outer", "bottom", "accessory", "footwear"]),
  color: z.string(),
  texture: z.string().nullable(),
  fabric: z.string().nullable(),
  origin: z.enum(["detected", "added"]),
  thumbnail_url: z.string().nullable(),
});

const liveItemOptionsSchema = z.object({
  types: z.array(z.string()),
  colors: z.array(z.string()),
  textures: z.array(z.string()),
  fabrics: z.array(z.string()),
});

const liveLookSchema = z.object({
  id: z.number(),
  occasion: z.enum([
    "work",
    "interview",
    "dinner",
    "weekend",
    "event",
    "travel",
  ]),
  status: z.union([z.literal(-1), z.literal(0), z.literal(1)]),
  items: z.array(liveItemSchema),
  third_piece: z
    .object({
      name: z.string(),
      item: liveItemSchema.nullable(),
    })
    .nullable(),
  note: z.string(),
  ready_in_5: z.boolean(),
});

const occasionToApi = {
  work_office: "work",
  interview: "interview",
  dinner_or_date: "dinner",
  weekend_casual: "weekend",
  event: "event",
  travel: "travel",
} as const;

const occasionFromApi = {
  work: "work_office",
  interview: "interview",
  dinner: "dinner_or_date",
  weekend: "weekend_casual",
  event: "event",
  travel: "travel",
} as const;

export function apiOccasion(occasion: string) {
  return occasionToApi[occasion as keyof typeof occasionToApi] ?? occasion;
}

function onboardingStep(profile: {
  profile_completed: boolean;
  inventory_completed: boolean;
}): Person["onboardingStep"] {
  if (!profile.profile_completed) {
    return "profile";
  }
  if (!profile.inventory_completed) {
    return "upload";
  }
  return "ready";
}

export function mapLivePerson(
  input: z.infer<typeof liveProfileSchema> | z.infer<typeof liveSignInSchema>,
): Person {
  const profile = "dress_style" in input ? input : null;
  return personSchema.parse({
    id: String(input.id),
    email: input.email,
    dressStyle: profile?.dress_style ?? null,
    fabricsToAvoid: profile?.avoided_fabrics ?? [],
    otherText: profile?.other_avoided_fabric ?? null,
    timeZone: null,
    reminderTime: "07:00",
    lastOccasion: null,
    campaign: null,
    followUpEmailSent: false,
    firstSavedAt: null,
    onboardingStep: onboardingStep(input),
  });
}

export function mapLivePhoto(
  photo: z.infer<typeof livePhotoSchema>,
  personId: string,
): Photo {
  const status =
    photo.status === -2
      ? "no_clothing"
      : photo.status === -1
        ? "failed"
        : photo.status === 2
          ? "usable"
          : "stored";
  const tagStatus =
    photo.status === 2 || photo.status === -2
      ? "ready"
      : photo.status === -1
        ? "failed"
        : "pending";
  return photoSchema.parse({
    id: String(photo.id),
    personId,
    previewUrl: photo.url,
    status,
    countsTowardMinimum: photo.status === 2,
    tagStatus,
  });
}

export function mapLiveItem(
  item: z.infer<typeof liveItemSchema>,
  personId: string,
  options: z.infer<typeof liveItemOptionsSchema>,
): WardrobeItem {
  return wardrobeItemSchema.parse({
    id: String(item.id),
    personId,
    sourcePhotoId: item.photo_id === null ? null : String(item.photo_id),
    thumbnailUrl: item.thumbnail_url,
    type: item.type,
    color: item.color,
    texture: item.texture,
    fabric: item.fabric,
    origin: item.origin,
    label: item.name,
    tagChoices: {
      type: options.types,
      color: options.colors,
      texture: options.textures,
      fabric: options.fabrics,
    },
  });
}

function pieceRole(layer: z.infer<typeof liveItemSchema>["layer"]) {
  if (layer === "bottom" || layer === "accessory" || layer === "footwear") {
    return layer;
  }
  return layer;
}

export function mapLiveLook(
  look: z.infer<typeof liveLookSchema>,
  personId: string,
) {
  return {
    id: String(look.id),
    personId,
    occasion: occasionFromApi[look.occasion],
    pieces: look.items.map((item) => ({
      role: pieceRole(item.layer),
      itemId: String(item.id),
      name: item.name,
      fabric: item.fabric,
      thumbnailUrl: item.thumbnail_url,
    })),
    thirdPiece: look.third_piece
      ? {
          ownership: look.third_piece.item ? "closet" : "if_you_have_one",
          name: look.third_piece.name,
          itemId: look.third_piece.item
            ? String(look.third_piece.item.id)
            : null,
          fabric: look.third_piece.item?.fabric ?? null,
          thumbnailUrl: look.third_piece.item?.thumbnail_url ?? null,
        }
      : null,
    stylingNote: look.note,
    readyInFiveMinutes: look.ready_in_5,
    status:
      look.status === 1
        ? "saved"
        : look.status === -1
          ? "discarded"
          : "proposed",
  };
}

export function mapLiveLooks(
  looks: unknown,
  personId: string,
  occasion: string,
): GenerationBatch {
  const parsed = liveLookSchema.array().parse(looks);
  return generationBatchSchema.parse({
    id: `live_${Date.now()}`,
    occasion,
    status: parsed.length > 0 ? "succeeded" : "insufficient",
    looks: parsed.map((look) => mapLiveLook(look, personId)),
    batchesUsedToday: 0,
    consecutiveFailures: 0,
  });
}

export function parseLiveProfile(input: unknown) {
  return liveProfileSchema.parse(input);
}

export function parseLiveSignIn(input: unknown) {
  return liveSignInSchema.parse(input);
}

export function parseLivePhotos(input: unknown) {
  return livePhotoSchema.array().parse(input);
}

export function parseLivePhoto(input: unknown) {
  return livePhotoSchema.parse(input);
}

export function parseLiveItems(input: unknown) {
  return liveItemSchema.array().parse(input);
}

export function parseLiveItemOptions(input: unknown) {
  return liveItemOptionsSchema.parse(input);
}

export function packLookBatch(batch: GenerationBatch) {
  return deflateSync(Buffer.from(JSON.stringify(batch), "utf8")).toString(
    "base64url",
  );
}

export function unpackLookBatch(value: string) {
  const json = inflateSync(Buffer.from(value, "base64url")).toString("utf8");
  return generationBatchSchema.parse(JSON.parse(json));
}
