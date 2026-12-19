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
import { sessionCookieOptions } from "./session";

const DUMMY_COOKIE = "layering_dummy";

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

async function authorized(
  path: string,
  sessionToken: string | null,
  init?: RequestInit,
) {
  const env = getEnv();
  if (!env.PRODUCT_API_URL || !sessionToken) {
    return null;
  }
  const response = await fetch(new URL(path, env.PRODUCT_API_URL), {
    ...init,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${sessionToken}`,
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
  if (response.status === 401) {
    return null;
  }
  if (!response.ok) {
    throw new Error("Product API request failed");
  }
  return response;
}

export async function getPerson(
  sessionToken: string | null,
): Promise<Person | null> {
  if (fixturesActive()) {
    return withDummySession(false, () => fixturePerson(sessionToken));
  }
  const response = await authorized("/me", sessionToken);
  if (!response) {
    return null;
  }
  return personSchema.parse(await response.json());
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
  const env = getEnv();
  const response = await fetch(
    new URL("/auth/email-code", env.PRODUCT_API_URL),
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: input.email,
        appOrigin: env.APP_ORIGIN,
        ...(input.campaign ? { campaign: input.campaign } : {}),
      }),
      cache: "no-store",
    },
  );
  if (response.status === 202) {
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
  const env = getEnv();
  const response = await fetch(
    new URL("/auth/email-code/verify", env.PRODUCT_API_URL),
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
      cache: "no-store",
    },
  );
  if (!response.ok) {
    return { status: "invalid" as const };
  }
  const body = (await response.json()) as {
    sessionToken: string;
    person: unknown;
  };
  return {
    status: "ok" as const,
    token: body.sessionToken,
    person: personSchema.parse(body.person),
  };
}

export async function exchangeMagicLink(token: string) {
  if (fixturesActive()) {
    return withDummySession(true, () => fixtureExchange(token));
  }
  const env = getEnv();
  const response = await fetch(new URL("/auth/exchange", env.PRODUCT_API_URL), {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
    cache: "no-store",
  });
  if (!response.ok) {
    return { status: "expired" as const };
  }
  const body = (await response.json()) as {
    sessionToken: string;
    person: unknown;
  };
  return {
    status: "ok" as const,
    token: body.sessionToken,
    person: personSchema.parse(body.person),
  };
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
  const response = await authorized("/me", sessionToken, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response) {
    return { ok: false as const };
  }
  return {
    ok: true as const,
    person: personSchema.parse(await response.json()),
  };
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
  return photoSchema.array().parse(await response.json());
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
  const response = await authorized(`/photos/${photoId}/tags`, sessionToken, {
    method: "POST",
  });
  if (!response) {
    return null;
  }
  return photoSchema.parse(await response.json());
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
  const response = await authorized(`/photos/${photoId}/tags`, sessionToken, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items }),
  });
  if (!response) {
    return null;
  }
  return wardrobeItemSchema.array().parse(await response.json());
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
  return [];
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
  return [];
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
  const response = await authorized("/inventory", sessionToken, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response) {
    return [];
  }
  return wardrobeItemSchema.array().parse(await response.json());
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
  const response = await authorized("/occasion", sessionToken, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ occasion }),
  });
  return { ok: Boolean(response) as boolean };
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
  return null;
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
  return null;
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
