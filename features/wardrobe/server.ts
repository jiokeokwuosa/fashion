"use server";

import { redirect } from "next/navigation";
import { inventoryUpdateSchema, type InventoryUpdate } from "./schema";
import {
  addOwnedTie,
  confirmInventory,
  currentJob,
  listPhotos,
  listWardrobe,
  readAnalysis,
  savePhotoTags,
  skipTieNudge,
  startAnalysis,
  applySamplePhotos,
  removePhoto,
  tagPhoto,
} from "@/lib/product-api";
import { readSessionToken } from "@/lib/session";

export async function fillSamplePhotos() {
  const token = await readSessionToken();
  await applySamplePhotos(token);
}

export async function removeUploadedPhoto(photoId: string) {
  const token = await readSessionToken();
  await removePhoto(token, photoId);
}

export async function tagUploadedPhoto(photoId: string) {
  const token = await readSessionToken();
  await tagPhoto(token, photoId);
}

export async function saveUploadedPhotoTags(
  photoId: string,
  items: Array<{
    id: string;
    type: string;
    color: string;
    texture: string | null;
    fabric: string | null;
  }>,
) {
  const token = await readSessionToken();
  await savePhotoTags(token, photoId, items);
}

export async function addTieToWardrobe(color: string, fabric: string) {
  const token = await readSessionToken();
  await addOwnedTie(token, color, fabric);
}

export async function beginReading() {
  const token = await readSessionToken();
  const result = await startAnalysis(token);
  if (result.ok) {
    redirect("/inventory");
  }
}

export async function finishUpload() {
  const token = await readSessionToken();
  const photos = await listPhotos(token);
  const counted = photos.filter((photo) => photo.countsTowardMinimum).length;
  const tagsReady =
    photos.length > 0 && photos.every((photo) => photo.tagStatus === "ready");
  if (counted < 5 || !tagsReady) {
    return;
  }
  const items = await listWardrobe(token);
  const { fixturesEnabled } = await import("@/lib/product-api");
  if (fixturesEnabled()) {
    await confirmInventory(token, {
      items: items.map((item) => ({
        id: item.id,
        type: item.type,
        color: item.color,
        texture: item.texture,
        fabric: item.fabric,
      })),
      added: [],
      deletedIds: [],
    });
  }
  redirect("/occasion");
}

export async function refreshAnalysis(jobId: string) {
  const token = await readSessionToken();
  return readAnalysis(token, jobId);
}

export async function refreshCurrentAnalysis() {
  const token = await readSessionToken();
  const job = await currentJob(token);
  if (job) {
    await readAnalysis(token, job.id);
  }
}

export async function hideTieNudge() {
  const token = await readSessionToken();
  await skipTieNudge(token);
}

export async function confirmLooks(input: InventoryUpdate) {
  const parsed = inventoryUpdateSchema.parse(input);
  const token = await readSessionToken();
  await confirmInventory(token, parsed);
  redirect("/occasion");
}
