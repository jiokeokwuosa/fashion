import "server-only";
import { cookies } from "next/headers";
import { getEnv } from "./env";
import {
  emptyDummySession,
  fixtureAddPhoto,
  fixtureAddTie,
  fixtureConfirmInventory,
  fixtureConfirmCode,
  fixtureExchange,
  fixtureGenerateLooks,
  fixtureReadAnalysis,
  fixtureRemovePhoto,
  fixtureSaveOccasion,
  fixtureSaveProfile,
  fixtureSendMagicLink,
  fixtureSavePhotoTags,
  keepOneItemPerPhoto,
  fixtureSkipTieNudge,
  fixtureStartAnalysis,
  fixtureTagPhoto,
  fixtureUseSamplePhotos,
  generationBatchSchema,
  packDummySession,
  photoSchema,
  readDummySession,
  repairPhotoIds,
  runWithDummySession,
  unpackDummySession,
  wardrobeItemSchema,
  type Campaign,
  type GenerationBatch,
  type Person,
  type Photo,
  personSchema,
  type WardrobeItem,
} from "./product-api-fixtures";
import {
  apiOccasion,
  mapLiveItem,
  mapLiveLooks,
  mapLivePerson,
  mapLivePhoto,
  packLookBatch,
  parseLiveItemOptions,
  parseLiveItems,
  parseLivePhoto,
  parseLivePhotos,
  parseLiveProfile,
  parseLiveSignIn,
  unpackLookBatch,
} from "./product-api-live";
import { sessionCookieOptions } from "./session";

const DUMMY_COOKIE = "layering_dummy";
const LOOK_COOKIE = "layering_looks";

async function withDummySession<T>(
  persist: boolean,
  fn: () => T | Promise<T>,
): Promise<T> {
  let session = emptyDummySession();
  let cookieStore: Awaited<ReturnType<typeof cookies>> | null = null;
  try {
    cookieStore = await cookies();
    const raw = cookieStore.get(DUMMY_COOKIE)?.value;
    if (raw) {
      try {
        session = unpackDummySession(raw);
      } catch {
        session = emptyDummySession();
      }
    }
  } catch {
    session = { ...readDummySession() };
  }
  const result = await runWithDummySession(session, fn);
  if (persist && cookieStore) {
    cookieStore.set(
      DUMMY_COOKIE,
      packDummySession(session),
      sessionCookieOptions(),
    );
  }
  return result;
}

function fixturesActive() {
  return !getEnv().PRODUCT_API_URL;
}

function fixturePerson(sessionToken: string | null) {
  const session = readDummySession();
  if (!sessionToken || sessionToken !== session.token) {
    return null;
  }
  return session.person;
}

async function liveFetch(
  path: string,
  sessionToken: string | null,
  init?: RequestInit,
) {
  const env = getEnv();
  if (!env.PRODUCT_API_URL) {
    return null;
  }
  const headers = new Headers(init?.headers);
  headers.set("Accept", "application/json");
  if (sessionToken) {
    headers.set("Authorization", `Bearer ${sessionToken}`);
  }
  return fetch(new URL(path, env.PRODUCT_API_URL), {
    ...init,
    headers,
    cache: "no-store",
  });
}

async function authorized(
  path: string,
  sessionToken: string | null,
  init?: RequestInit,
) {
  if (!sessionToken) {
    return null;
  }
  const response = await liveFetch(path, sessionToken, init);
  if (!response || response.status === 401) {
    return null;
  }
  if (!response.ok) {
    throw new Error("Product API request failed");
  }
  return response;
}

async function livePerson(sessionToken: string | null) {
  const response = await authorized("/profile", sessionToken);
  if (!response) {
    return null;
  }
  return mapLivePerson(parseLiveProfile(await response.json()));
}

async function writeLookBatch(batch: GenerationBatch) {
  try {
    const store = await cookies();
    store.set(LOOK_COOKIE, packLookBatch(batch), sessionCookieOptions());
  } catch {
    // Tests and some server contexts cannot write cookies.
  }
}

async function readLookBatch() {
  try {
    const store = await cookies();
    const raw = store.get(LOOK_COOKIE)?.value;
    return raw ? unpackLookBatch(raw) : null;
  } catch {
    return null;
  }
}

export async function getPerson(
  sessionToken: string | null,
): Promise<Person | null> {
  if (fixturesActive()) {
    return withDummySession(false, () => fixturePerson(sessionToken));
  }
  return livePerson(sessionToken);
}

export async function sendMagicLink(input: {
  email: string;
  campaign: Campaign | null;
}) {
  if (fixturesActive()) {
    return withDummySession(true, () =>
      fixtureSendMagicLink(input.email, input.campaign),
    );
  }
  const response = await liveFetch("/auth/login", null, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: input.email }),
  });
  if (response?.status === 200) {
    return { status: "sent" as const };
  }
  return { status: "failed" as const };
}

export async function confirmEmailCode(input: { email: string; code: string }) {
  if (fixturesActive()) {
    return withDummySession(true, () =>
      fixtureConfirmCode(input.email, input.code),
    );
  }
  const response = await liveFetch("/auth/verify", null, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response?.ok) {
    return { status: "invalid" as const };
  }
  const body = parseLiveSignIn(await response.json());
  return {
    status: "ok" as const,
    token: body.access_token,
    person: mapLivePerson(body),
  };
}

export async function exchangeMagicLink(token: string) {
  if (fixturesActive()) {
    return withDummySession(true, () => fixtureExchange(token));
  }
  return { status: "expired" as const };
}

export async function saveProfile(
  sessionToken: string | null,
  input: {
    dressStyle: Person["dressStyle"];
    fabricsToAvoid: Person["fabricsToAvoid"];
    otherText: string | null;
    timeZone: string;
  },
) {
  if (fixturesActive()) {
    return withDummySession(true, () => {
      if (!fixturePerson(sessionToken)) {
        return { ok: false as const };
      }
      return fixtureSaveProfile(input);
    });
  }
  const response = await authorized("/profile", sessionToken, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      dress_style: input.dressStyle,
      avoided_fabrics: input.fabricsToAvoid,
      other_avoided_fabric: input.otherText,
    }),
  });
  if (!response) {
    return { ok: false as const };
  }
  const person = await livePerson(sessionToken);
  if (!person) {
    return { ok: false as const };
  }
  return { ok: true as const, person };
}

export async function listPhotos(
  sessionToken: string | null,
): Promise<Photo[]> {
  if (fixturesActive()) {
    return withDummySession(false, () => {
      if (!fixturePerson(sessionToken)) {
        return [];
      }
      repairPhotoIds();
      const items = readDummySession().wardrobeItems;
      return readDummySession().photos.map((photo) => ({
        ...photo,
        tagStatus:
          photo.tagStatus ??
          (items.some((item) => item.sourcePhotoId === photo.id)
            ? "ready"
            : "pending"),
      }));
    });
  }
  const response = await authorized("/photos", sessionToken);
  if (!response) {
    return [];
  }
  return parseLivePhotos(await response.json()).map((photo) =>
    mapLivePhoto(photo, "live"),
  );
}

export async function applySamplePhotos(sessionToken: string | null) {
  if (fixturesActive()) {
    return withDummySession(true, () => {
      if (!fixturePerson(sessionToken)) {
        return [];
      }
      return fixtureUseSamplePhotos();
    });
  }
  return [];
}

export async function addPhoto(
  sessionToken: string | null,
  previewUrl: string,
) {
  if (fixturesActive()) {
    return withDummySession(true, () => {
      if (!fixturePerson(sessionToken)) {
        return { ok: false as const, error: "unauthorized" as const };
      }
      return fixtureAddPhoto(previewUrl);
    });
  }
  return { ok: false as const, error: "unauthorized" as const };
}

export async function uploadLivePhoto(sessionToken: string | null, file: File) {
  if (!sessionToken) {
    return { ok: false as const, status: 401 };
  }
  const body = new FormData();
  body.set("file", file);
  const response = await liveFetch("/photos", sessionToken, {
    method: "POST",
    body,
  });
  if (!response) {
    return { ok: false as const, status: 502 };
  }
  if (!response.ok) {
    return { ok: false as const, status: response.status };
  }
  return {
    ok: true as const,
    photo: mapLivePhoto(parseLivePhoto(await response.json()), "live"),
  };
}

export async function removePhoto(
  sessionToken: string | null,
  photoId: string,
) {
  if (fixturesActive()) {
    return withDummySession(true, () => {
      if (!fixturePerson(sessionToken)) {
        return false;
      }
      return fixtureRemovePhoto(photoId);
    });
  }
  const response = await authorized(`/photos/${photoId}`, sessionToken, {
    method: "DELETE",
  });
  return Boolean(response);
}

export async function tagPhoto(sessionToken: string | null, photoId: string) {
  if (fixturesActive()) {
    return withDummySession(true, async () => {
      if (!fixturePerson(sessionToken)) {
        return null;
      }
      await new Promise((resolve) => setTimeout(resolve, 650));
      return fixtureTagPhoto(photoId);
    });
  }
  const photos = await listPhotos(sessionToken);
  const current = photos.find((photo) => photo.id === photoId);
  if (current && current.tagStatus === "ready") {
    return current;
  }
  const response = await authorized(
    `/photos/${photoId}/analyze`,
    sessionToken,
    {
      method: "POST",
    },
  );
  if (!response) {
    return null;
  }
  return mapLivePhoto(parseLivePhoto(await response.json()), "live");
}

export async function savePhotoTags(
  sessionToken: string | null,
  photoId: string,
  items: Array<
    Pick<WardrobeItem, "id" | "type" | "color" | "texture" | "fabric">
  >,
) {
  if (fixturesActive()) {
    return withDummySession(true, () => {
      if (!fixturePerson(sessionToken)) {
        return null;
      }
      return fixtureSavePhotoTags(photoId, items);
    });
  }
  if (!sessionToken) {
    return null;
  }
  for (const item of items) {
    const response = await authorized(`/items/${item.id}`, sessionToken, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: item.type,
        color: item.color,
        texture: item.texture,
        fabric: item.fabric,
      }),
    });
    if (!response) {
      return null;
    }
  }
  return listWardrobe(sessionToken);
}

export async function addOwnedTie(
  sessionToken: string | null,
  color: string,
  fabric: string,
) {
  if (fixturesActive()) {
    return withDummySession(true, () => {
      if (!fixturePerson(sessionToken)) {
        return [];
      }
      return fixtureAddTie(color, fabric);
    });
  }
  const response = await authorized("/items", sessionToken, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "tie", color, fabric }),
  });
  if (!response) {
    return [];
  }
  return listWardrobe(sessionToken);
}

export async function startAnalysis(sessionToken: string | null) {
  if (fixturesActive()) {
    return withDummySession(true, () => {
      if (!fixturePerson(sessionToken)) {
        return { ok: false as const };
      }
      return fixtureStartAnalysis();
    });
  }
  return { ok: false as const };
}

export async function readAnalysis(sessionToken: string | null, jobId: string) {
  if (fixturesActive()) {
    return withDummySession(true, () => {
      if (!fixturePerson(sessionToken)) {
        return null;
      }
      return fixtureReadAnalysis(jobId);
    });
  }
  const response = await authorized(`/analysis/${jobId}`, sessionToken);
  if (!response) {
    return null;
  }
  return response.json();
}

export async function listWardrobe(
  sessionToken: string | null,
): Promise<WardrobeItem[]> {
  if (fixturesActive()) {
    return withDummySession(false, () => {
      if (!fixturePerson(sessionToken)) {
        return [];
      }
      keepOneItemPerPhoto();
      return readDummySession().wardrobeItems;
    });
  }
  const itemsResponse = await authorized("/items", sessionToken);
  const optionsResponse = await authorized("/items/options", sessionToken);
  if (!itemsResponse || !optionsResponse) {
    return [];
  }
  const options = parseLiveItemOptions(await optionsResponse.json());
  return parseLiveItems(await itemsResponse.json()).map((item) =>
    mapLiveItem(item, "live", options),
  );
}

export async function skipTieNudge(sessionToken: string | null) {
  if (fixturesActive()) {
    await withDummySession(true, () => {
      if (fixturePerson(sessionToken)) {
        fixtureSkipTieNudge();
      }
    });
  }
}

export async function confirmInventory(
  sessionToken: string | null,
  input: Parameters<typeof fixtureConfirmInventory>[0],
) {
  if (fixturesActive()) {
    return withDummySession(true, () => {
      if (!fixturePerson(sessionToken)) {
        return [];
      }
      return fixtureConfirmInventory(input);
    });
  }
  return listWardrobe(sessionToken);
}

export async function saveOccasion(
  sessionToken: string | null,
  occasion: string,
) {
  if (fixturesActive()) {
    return withDummySession(true, () => {
      if (!fixturePerson(sessionToken)) {
        return { ok: false as const };
      }
      return fixtureSaveOccasion(occasion);
    });
  }
  const person = await livePerson(sessionToken);
  return { ok: Boolean(person) };
}

export async function generateLooks(
  sessionToken: string | null,
  occasion: string,
): Promise<GenerationBatch | null> {
  if (fixturesActive()) {
    return withDummySession(true, async () => {
      if (!fixturePerson(sessionToken)) {
        return null;
      }
      await new Promise((resolve) => setTimeout(resolve, 1000));
      return generationBatchSchema.parse(fixtureGenerateLooks(occasion));
    });
  }
  if (!sessionToken) {
    return null;
  }
  const response = await liveFetch("/looks", sessionToken, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ occasion: apiOccasion(occasion) }),
  });
  if (!response) {
    return null;
  }
  if (response.status === 422) {
    return generationBatchSchema.parse({
      id: "live_insufficient",
      occasion,
      status: "insufficient",
      looks: [],
      batchesUsedToday: 0,
      consecutiveFailures: 0,
    });
  }
  if (response.status === 429) {
    return generationBatchSchema.parse({
      id: "live_limited",
      occasion,
      status: "limited",
      looks: [],
      batchesUsedToday: 5,
      consecutiveFailures: 0,
    });
  }
  if (!response.ok) {
    return generationBatchSchema.parse({
      id: "live_failed",
      occasion,
      status: "failed",
      looks: [],
      batchesUsedToday: 0,
      consecutiveFailures: 1,
    });
  }
  const batch = mapLiveLooks(await response.json(), "live", occasion);
  await writeLookBatch(batch);
  return batch;
}

export async function currentBatch(sessionToken: string | null) {
  if (fixturesActive()) {
    return withDummySession(false, () => {
      if (!fixturePerson(sessionToken)) {
        return null;
      }
      const batches = readDummySession().generationBatches;
      return batches.at(-1) ?? null;
    });
  }
  if (!(await livePerson(sessionToken))) {
    return null;
  }
  return readLookBatch();
}

export async function readDummyTieNudge(sessionToken: string | null) {
  if (fixturesActive()) {
    return withDummySession(false, () => {
      if (!fixturePerson(sessionToken)) {
        return false;
      }
      return readDummySession().tieNudgeSkipped;
    });
  }
  return false;
}

export async function analysisTimedOut(sessionToken: string | null) {
  const job = await currentJob(sessionToken);
  if (!job || job.status !== "running") {
    return false;
  }
  return Date.now() - Date.parse(job.startedAt) > 60_000;
}

export async function currentJob(sessionToken: string | null) {
  if (fixturesActive()) {
    return withDummySession(false, () => {
      if (!fixturePerson(sessionToken)) {
        return null;
      }
      return readDummySession().analysisJobs.at(-1) ?? null;
    });
  }
  return null;
}

export function fixturesEnabled() {
  return fixturesActive();
}

export { photoSchema, personSchema, wardrobeItemSchema };
