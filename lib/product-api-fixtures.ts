import { AsyncLocalStorage } from "node:async_hooks";
import { deflateSync, inflateSync } from "node:zlib";
import { FIXTURE_EMAIL_CODE } from "@/features/access/schema";
import { visibleLooks as filterLooks } from "@/features/looks/filter";
import { z } from "zod";

export const personSchema = z.object({
  id: z.string(),
  email: z.string(),
  dressStyle: z.enum(["menswear", "womenswear", "both"]).nullable(),
  fabricsToAvoid: z.array(z.enum(["wool", "polyester", "synthetics", "silk"])),
  otherText: z.string().nullable(),
  timeZone: z.string().nullable(),
  reminderTime: z.string(),
  lastOccasion: z.string().nullable(),
  campaign: z
    .object({
      source: z.string(),
      medium: z.string(),
      campaign: z.string(),
    })
    .nullable(),
  followUpEmailSent: z.boolean(),
  firstSavedAt: z.string().nullable(),
  onboardingStep: z.enum([
    "profile",
    "upload",
    "inventory",
    "occasion",
    "ready",
  ]),
});

export type Person = z.infer<typeof personSchema>;

export const photoSchema = z.object({
  id: z.string(),
  personId: z.string(),
  previewUrl: z.string(),
  status: z.enum(["uploading", "stored", "failed", "no_clothing", "usable"]),
  countsTowardMinimum: z.boolean(),
  tagStatus: z.enum(["pending", "ready", "failed"]).default("pending"),
});

export type Photo = z.infer<typeof photoSchema>;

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

export type WardrobeItem = z.infer<typeof wardrobeItemSchema>;

export const lookPieceSchema = z.object({
  role: z.enum(["base", "mid", "outer", "bottom", "accessory", "footwear"]),
  itemId: z.string(),
  name: z.string(),
  fabric: z.string().nullable(),
  thumbnailUrl: z.string().nullable().optional(),
});

export const lookSchema = z.object({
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

export type Look = z.infer<typeof lookSchema>;

export const analysisJobSchema = z.object({
  id: z.string(),
  status: z.enum(["running", "succeeded", "failed"]),
  progress: z.number(),
  startedAt: z.string(),
});

export type AnalysisJob = z.infer<typeof analysisJobSchema>;

export const generationBatchSchema = z.object({
  id: z.string(),
  occasion: z.string(),
  status: z.enum(["running", "succeeded", "failed", "insufficient", "limited"]),
  looks: z.array(lookSchema),
  batchesUsedToday: z.number(),
  consecutiveFailures: z.number(),
});

export type GenerationBatch = z.infer<typeof generationBatchSchema>;

export type Campaign = {
  source: string;
  medium: string;
  campaign: string;
};

type FailureFlag = "send" | "profile" | "occasion";

export type DummySession = {
  token: string | null;
  pendingEmail: string | null;
  pendingCampaign: Campaign | null;
  person: Person | null;
  photos: Photo[];
  analysisJobs: AnalysisJob[];
  wardrobeItems: WardrobeItem[];
  looks: Look[];
  generationBatches: GenerationBatch[];
  weekPlan: null;
  tieNudgeSkipped: boolean;
  failures: Record<FailureFlag, boolean>;
};

const tagChoices = {
  type: [
    "shirt",
    "t-shirt",
    "trousers",
    "jacket",
    "coat",
    "sweater",
    "tie",
    "scarf",
  ],
  color: ["sage", "cream", "camel", "beige", "grey", "black"],
  texture: ["linen", "twill", "jersey", "canvas", "knit", "smooth"],
  fabric: ["cotton", "wool", "silk", "linen"],
};

export function emptyDummySession(): DummySession {
  return {
    token: null,
    pendingEmail: null,
    pendingCampaign: null,
    person: null,
    photos: [],
    analysisJobs: [],
    wardrobeItems: [],
    looks: [],
    generationBatches: [],
    weekPlan: null,
    tieNudgeSkipped: false,
    failures: { send: false, profile: false, occasion: false },
  };
}

const sessionStore = globalThis as typeof globalThis & {
  __layeringDummySession?: DummySession;
};

const sessionAls = new AsyncLocalStorage<DummySession>();

function liveSession() {
  const scoped = sessionAls.getStore();
  if (scoped) {
    return scoped;
  }
  sessionStore.__layeringDummySession ??= emptyDummySession();
  return sessionStore.__layeringDummySession;
}

export function runWithDummySession<T>(
  sessionState: DummySession,
  fn: () => T,
): T {
  return sessionAls.run(sessionState, fn);
}

export function packDummySession(state: DummySession) {
  const json = JSON.stringify({
    ...state,
    wardrobeItems: state.wardrobeItems.map((item) => ({
      id: item.id,
      personId: item.personId,
      sourcePhotoId: item.sourcePhotoId,
      thumbnailUrl: item.thumbnailUrl,
      type: item.type,
      color: item.color,
      texture: item.texture,
      fabric: item.fabric,
      origin: item.origin,
      label: item.label,
    })),
  });
  return deflateSync(json).toString("base64url");
}

export function unpackDummySession(raw: string): DummySession {
  const parsed = JSON.parse(
    inflateSync(Buffer.from(raw, "base64url")).toString("utf8"),
  ) as DummySession;
  return {
    ...emptyDummySession(),
    ...parsed,
    wardrobeItems: (parsed.wardrobeItems ?? []).map((item) => ({
      ...item,
      tagChoices: item.tagChoices ?? tagChoices,
    })),
  };
}

const session = new Proxy({} as DummySession, {
  get(_target, prop) {
    return liveSession()[prop as keyof DummySession];
  },
  set(_target, prop, value) {
    (liveSession() as unknown as Record<PropertyKey, unknown>)[prop] = value;
    return true;
  },
});

export function readDummySession() {
  return liveSession();
}

export function resetDummySession() {
  const empty = emptyDummySession();
  const scoped = sessionAls.getStore();
  if (scoped) {
    Object.assign(scoped, empty);
    return;
  }
  sessionStore.__layeringDummySession = empty;
}

export function setFixtureFailure(flag: FailureFlag, failed: boolean) {
  session.failures[flag] = failed;
}

export function fixtureSendMagicLink(email: string, campaign: Campaign | null) {
  if (session.failures.send) {
    return { status: "failed" as const };
  }
  session.pendingEmail = email;
  session.pendingCampaign = campaign;
  return { status: "sent" as const };
}

export function fixtureConfirmCode(email: string, code: string) {
  if (code !== FIXTURE_EMAIL_CODE || session.pendingEmail !== email) {
    return { status: "invalid" as const };
  }
  return fixtureExchange("fixture");
}

export function fixtureExchange(token: string) {
  if (token !== "fixture" || !session.pendingEmail) {
    return { status: "expired" as const };
  }
  const person: Person = {
    id: "person_1",
    email: session.pendingEmail,
    dressStyle: null,
    fabricsToAvoid: [],
    otherText: null,
    timeZone: null,
    reminderTime: "07:00",
    lastOccasion: null,
    campaign: session.pendingCampaign,
    followUpEmailSent: false,
    firstSavedAt: null,
    onboardingStep: "profile",
  };
  session.token = "session_fixture";
  session.person = person;
  session.photos = [];
  session.analysisJobs = [];
  session.wardrobeItems = [];
  session.looks = [];
  session.generationBatches = [];
  session.tieNudgeSkipped = false;
  return { status: "ok" as const, token: session.token, person };
}

function requirePerson() {
  if (!session.person) {
    throw new Error("No signed-in person");
  }
  return session.person;
}

export function fixtureSaveProfile(input: {
  dressStyle: Person["dressStyle"];
  fabricsToAvoid: Person["fabricsToAvoid"];
  otherText: string | null;
  timeZone: string;
}) {
  const person = requirePerson();
  if (session.failures.profile || !input.dressStyle) {
    return { ok: false as const, person };
  }
  session.person = {
    ...person,
    dressStyle: input.dressStyle,
    fabricsToAvoid: input.fabricsToAvoid,
    otherText: input.otherText,
    timeZone: input.timeZone,
    onboardingStep: "upload",
  };
  return { ok: true as const, person: session.person };
}

function sampleCatalog(): WardrobeItem[] {
  const personId = requirePerson().id;
  const rows: Array<
    Omit<WardrobeItem, "personId" | "tagChoices" | "origin" | "thumbnailUrl">
  > = [
    {
      id: "it_shirt",
      sourcePhotoId: "ph_1",
      type: "shirt",
      color: "sage",
      texture: "linen",
      fabric: "cotton",
      label: "sage shirt",
    },
    {
      id: "it_trousers",
      sourcePhotoId: "ph_2",
      type: "trousers",
      color: "camel",
      texture: "twill",
      fabric: "cotton",
      label: "camel trousers",
    },
    {
      id: "it_tie",
      sourcePhotoId: "ph_3",
      type: "tie",
      color: "camel",
      texture: "smooth",
      fabric: "silk",
      label: "camel tie",
    },
    {
      id: "it_tee",
      sourcePhotoId: "ph_4",
      type: "t-shirt",
      color: "cream",
      texture: "jersey",
      fabric: "cotton",
      label: "cream t-shirt",
    },
    {
      id: "it_coat",
      sourcePhotoId: "ph_5",
      type: "coat",
      color: "beige",
      texture: "canvas",
      fabric: "cotton",
      label: "beige coat",
    },
  ];
  return rows.map((row) => ({
    ...row,
    personId,
    thumbnailUrl: samplePhotoUrl(row.sourcePhotoId ?? "ph_1"),
    origin: "detected",
    tagChoices,
  }));
}

const samplePhotoUrls = [
  "/samples/sage-shirt.svg",
  "/samples/camel-trousers.svg",
  "/samples/tie.svg",
  "/samples/cream-tee.svg",
  "/samples/beige-coat.svg",
] as const;

function samplePhotoUrl(photoId: string) {
  const index = Number(photoId.replace("ph_", "")) - 1;
  return samplePhotoUrls[index] ?? samplePhotoUrls[0];
}

export function fixtureUseSamplePhotos() {
  const person = requirePerson();
  session.photos = [1, 2, 3, 4, 5].map((index) => ({
    id: `ph_${index}`,
    personId: person.id,
    previewUrl: samplePhotoUrls[index - 1],
    status: "usable" as const,
    countsTowardMinimum: true,
    tagStatus: "ready" as const,
  }));
  session.wardrobeItems = sampleCatalog();
  return session.photos;
}

export function fixtureRemovePhoto(photoId: string) {
  const next = session.photos.filter((photo) => photo.id !== photoId);
  if (next.length === session.photos.length) {
    return false;
  }
  session.photos = next;
  session.wardrobeItems = session.wardrobeItems.filter(
    (item) => item.sourcePhotoId !== photoId,
  );
  return true;
}

function nextPhotoId() {
  const used = new Set(session.photos.map((photo) => photo.id));
  let index = 1;
  while (used.has(`ph_${index}`)) {
    index += 1;
  }
  return `ph_${index}`;
}

export function repairPhotoIds() {
  const used = new Set<string>();
  let changed = false;
  const photos = session.photos.map((photo) => {
    if (!used.has(photo.id)) {
      used.add(photo.id);
      return photo;
    }
    changed = true;
    let index = 1;
    while (used.has(`ph_${index}`)) {
      index += 1;
    }
    const id = `ph_${index}`;
    used.add(id);
    return { ...photo, id };
  });
  if (changed) {
    session.photos = photos;
  }
}

export function fixtureAddPhoto(previewUrl: string) {
  const person = requirePerson();
  const counted = session.photos.filter(
    (photo) => photo.countsTowardMinimum,
  ).length;
  if (counted >= 15) {
    return { ok: false as const, error: "limit" as const };
  }
  const photo: Photo = {
    id: nextPhotoId(),
    personId: person.id,
    previewUrl,
    status: "stored",
    countsTowardMinimum: true,
    tagStatus: "pending",
  };
  session.photos = [...session.photos, photo];
  return { ok: true as const, photo };
}

function itemForPhoto(
  photo: Photo,
  row: Omit<
    WardrobeItem,
    "personId" | "tagChoices" | "origin" | "thumbnailUrl"
  >,
): WardrobeItem {
  return {
    ...row,
    personId: photo.personId,
    thumbnailUrl: photo.previewUrl,
    origin: "detected",
    tagChoices,
  };
}

export function fixtureTagPhoto(photoId: string) {
  const photo = session.photos.find((entry) => entry.id === photoId);
  if (!photo) {
    return null;
  }
  if (photo.tagStatus === "ready") {
    return photo;
  }
  const catalog = sampleCatalog()
    .filter((item) => item.sourcePhotoId === photoId)
    .slice(0, 1);
  const detected =
    catalog.length > 0
      ? catalog.map((item) => ({ ...item, thumbnailUrl: photo.previewUrl }))
      : [
          itemForPhoto(photo, {
            id: `it_${photoId}`,
            sourcePhotoId: photoId,
            type: "shirt",
            color: "sage",
            texture: "linen",
            fabric: "cotton",
            label: "sage shirt",
          }),
        ];
  session.wardrobeItems = [
    ...session.wardrobeItems.filter((item) => item.sourcePhotoId !== photoId),
    ...detected,
  ];
  const tagged: Photo = { ...photo, status: "usable", tagStatus: "ready" };
  session.photos = session.photos.map((entry) =>
    entry.id === photoId ? tagged : entry,
  );
  return tagged;
}

export function keepOneItemPerPhoto() {
  const seen = new Set<string>();
  session.wardrobeItems = session.wardrobeItems.filter((item) => {
    if (!item.sourcePhotoId) {
      return true;
    }
    if (seen.has(item.sourcePhotoId)) {
      return false;
    }
    seen.add(item.sourcePhotoId);
    return true;
  });
}

export function fixtureSavePhotoTags(
  photoId: string,
  items: Array<
    Pick<WardrobeItem, "id" | "type" | "color" | "texture" | "fabric">
  >,
) {
  const photo = session.photos.find((entry) => entry.id === photoId);
  if (!photo || photo.tagStatus !== "ready") {
    return null;
  }
  session.wardrobeItems = session.wardrobeItems.map((item) => {
    if (item.sourcePhotoId !== photoId) {
      return item;
    }
    const edit = items.find((candidate) => candidate.id === item.id);
    if (!edit) {
      return item;
    }
    return {
      ...item,
      ...edit,
      label: `${edit.color} ${edit.type}`,
    };
  });
  return session.wardrobeItems.filter((item) => item.sourcePhotoId === photoId);
}

export function fixtureAddTie(color: string, fabric: string) {
  const person = requirePerson();
  session.wardrobeItems = [
    ...session.wardrobeItems,
    {
      id: `it_added_${session.wardrobeItems.length + 1}`,
      personId: person.id,
      sourcePhotoId: null,
      thumbnailUrl: null,
      type: "tie",
      color,
      texture: null,
      fabric,
      origin: "added",
      label: `${color} tie`,
      tagChoices,
    },
  ];
  return session.wardrobeItems;
}

export function fixtureStartAnalysis() {
  const person = requirePerson();
  if (session.photos.filter((photo) => photo.countsTowardMinimum).length < 5) {
    return { ok: false as const };
  }
  const job: AnalysisJob = {
    id: "job_1",
    status: "running",
    progress: 20,
    startedAt: new Date().toISOString(),
  };
  session.analysisJobs = [job];
  person.onboardingStep = "inventory";
  return { ok: true as const, job };
}

export function fixtureReadAnalysis(jobId: string) {
  const job = session.analysisJobs.find((entry) => entry.id === jobId);
  if (!job) {
    return null;
  }
  if (job.status === "running") {
    session.photos = session.photos.map((photo) =>
      photo.countsTowardMinimum
        ? { ...photo, status: "usable" as const }
        : photo,
    );
    session.wardrobeItems = sampleCatalog();
    const finished: AnalysisJob = {
      ...job,
      status: "succeeded",
      progress: 100,
    };
    session.analysisJobs = [finished];
    return finished;
  }
  return job;
}

export function fixtureSkipTieNudge() {
  session.tieNudgeSkipped = true;
}

export function fixtureConfirmInventory(input: {
  items: Array<
    Pick<WardrobeItem, "id" | "type" | "color" | "texture" | "fabric">
  >;
  added: Array<{ type: "tie" | "scarf"; color: string; fabric: string }>;
  deletedIds: string[];
}) {
  const person = requirePerson();
  const deleted = new Set(input.deletedIds);
  session.wardrobeItems = session.wardrobeItems
    .filter((item) => !deleted.has(item.id))
    .map((item) => {
      const edit = input.items.find((candidate) => candidate.id === item.id);
      if (!edit) {
        return item;
      }
      return {
        ...item,
        ...edit,
        label: `${edit.color} ${edit.type}`,
      };
    });
  for (const added of input.added) {
    session.wardrobeItems.push({
      id: `it_added_${session.wardrobeItems.length + 1}`,
      personId: person.id,
      sourcePhotoId: null,
      thumbnailUrl: null,
      type: added.type,
      color: added.color,
      texture: null,
      fabric: added.fabric,
      origin: "added",
      label: `${added.color} ${added.type}`,
      tagChoices,
    });
  }
  person.onboardingStep = "occasion";
  return session.wardrobeItems;
}

function itemById(id: string) {
  const item = session.wardrobeItems.find((entry) => entry.id === id);
  if (!item) {
    throw new Error(`Missing wardrobe item ${id}`);
  }
  return item;
}

function allowed(item: WardrobeItem) {
  const fabric = item.fabric?.toLowerCase() ?? "";
  const avoided =
    session.person?.fabricsToAvoid.map((entry) => entry.toLowerCase()) ?? [];
  return !avoided.includes(fabric);
}

function piece(id: string, role: "base" | "mid" | "outer") {
  const item = itemById(id);
  return {
    role,
    itemId: item.id,
    name: item.label,
    fabric: item.fabric,
  };
}

function buildLooks(occasion: string): Look[] {
  const person = requirePerson();
  const usable = session.wardrobeItems.filter(allowed);
  const ids = new Set(usable.map((item) => item.id));
  if (
    !ids.has("it_shirt") ||
    !ids.has("it_trousers") ||
    !ids.has("it_tee") ||
    !ids.has("it_coat")
  ) {
    return [];
  }
  const accent = usable.find(
    (item) => item.type === "tie" || item.type === "scarf",
  );
  const closetThird = accent
    ? {
        ownership: "closet" as const,
        name: accent.label,
        itemId: accent.id,
        fabric: accent.fabric,
      }
    : null;
  const tieThird =
    closetThird ??
    (person.dressStyle === "menswear" || person.dressStyle === "both"
      ? {
          ownership: "if_you_have_one" as const,
          name: "a tie",
          itemId: null,
          fabric: null,
        }
      : null);
  const scarfThird =
    closetThird ??
    ({
      ownership: "if_you_have_one" as const,
      name: "a silk scarf",
      itemId: null,
      fabric: "silk",
    } as const);
  const notes: Record<string, [string, string, string]> = {
    work_office: [
      "The coat is the changed layer.",
      "The coat is the changed layer.",
      "The coat is the changed layer.",
    ],
    interview: [
      "A tie sharpens the meeting layer.",
      "A tie sharpens the second meeting layer.",
      "A tie sharpens the third meeting layer.",
    ],
    dinner_or_date: [
      "Soft layers for dinner.",
      "A lighter layer for the evening.",
      "One more evening layer.",
    ],
    weekend_casual: [
      "An easy weekend layer.",
      "A second easy layer.",
      "A third easy layer.",
    ],
    event: [
      "A dressed-up layer.",
      "A second dressed-up layer.",
      "A third dressed-up layer.",
    ],
    travel: [
      "A layer that travels.",
      "A second layer that travels.",
      "A third layer that travels.",
    ],
  };
  const copy = notes[occasion] ?? notes.dinner_or_date;
  const third = occasion === "interview" ? tieThird : scarfThird;
  const shirtBase = [piece("it_shirt", "base"), piece("it_trousers", "mid")];
  const drafts =
    occasion === "work_office"
      ? [
          {
            pieces: [...shirtBase, piece("it_coat", "outer")],
            third: null,
            note: "The coat is the changed layer.",
          },
          {
            pieces: [...shirtBase, piece("it_coat", "outer")],
            third: null,
            note: "The coat is the changed layer.",
          },
          {
            pieces: [
              piece("it_shirt", "base"),
              piece("it_tee", "mid"),
              piece("it_coat", "outer"),
            ],
            third: null,
            note: "The t-shirt is the changed layer.",
          },
        ]
      : [
          {
            pieces: shirtBase,
            third,
            note: copy[0],
          },
          {
            pieces: [
              piece("it_tee", "base"),
              piece("it_trousers", "mid"),
              piece("it_coat", "outer"),
            ].filter((entry) => ids.has(entry.itemId)),
            third: occasion === "interview" ? tieThird : closetThird,
            note: copy[1],
          },
          {
            pieces: [
              piece("it_shirt", "base"),
              piece("it_trousers", "mid"),
              piece("it_coat", "outer"),
            ].filter((entry) => ids.has(entry.itemId)),
            third: occasion === "interview" ? tieThird : closetThird,
            note: copy[2],
          },
        ];
  return drafts.slice(0, 3).map((draft, index) => {
    const wornCount = draft.pieces.length + (draft.third ? 1 : 0);
    return {
      id: `lk_${occasion}_${index + 1}`,
      personId: person.id,
      occasion,
      pieces: draft.pieces,
      thirdPiece: draft.third,
      stylingNote: draft.note,
      readyInFiveMinutes: wornCount <= 3,
      status: "proposed" as const,
    };
  });
}

export function fixtureSaveOccasion(occasion: string) {
  const person = requirePerson();
  if (session.failures.occasion) {
    return { ok: false as const };
  }
  session.person = { ...person, lastOccasion: occasion };
  return { ok: true as const };
}

export function fixtureGenerateLooks(occasion: string) {
  const person = requirePerson();
  const looks = buildLooks(occasion);
  const batch: GenerationBatch = {
    id: `batch_${session.generationBatches.length + 1}`,
    occasion,
    status: looks.length === 3 ? "succeeded" : "insufficient",
    looks,
    batchesUsedToday: session.generationBatches.length + 1,
    consecutiveFailures: 0,
  };
  session.generationBatches = [...session.generationBatches, batch];
  session.looks = looks;
  if (batch.status === "succeeded") {
    person.onboardingStep = "ready";
  }
  return batch;
}

export function visibleLooks(looks: Look[], fabricsToAvoid: string[]) {
  return filterLooks(looks, fabricsToAvoid);
}
