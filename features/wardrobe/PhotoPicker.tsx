"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import {
  photoFileError,
  type PhotoRecord,
  type WardrobeItemRecord,
} from "./schema";

type TagDraft = Pick<
  WardrobeItemRecord,
  "id" | "type" | "color" | "texture" | "fabric"
>;

export function PhotoPicker({
  photos,
  items,
  dressStyle,
  tieNudgeHidden,
  showSample,
  applySample,
  removePhoto,
  tagPhoto,
  saveTags,
  skipTie,
  addTie,
  generate,
  onRetry,
}: {
  photos: PhotoRecord[];
  items: WardrobeItemRecord[];
  dressStyle: "menswear" | "womenswear" | "both" | null;
  tieNudgeHidden: boolean;
  showSample: boolean;
  applySample: () => Promise<void>;
  removePhoto: (photoId: string) => Promise<void>;
  tagPhoto: (photoId: string) => Promise<void>;
  saveTags: (photoId: string, items: TagDraft[]) => Promise<void>;
  skipTie: () => Promise<void>;
  addTie: (color: string, fabric: string) => Promise<void>;
  generate: () => Promise<void>;
  onRetry?: () => Promise<void> | void;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const tagging = useRef(new Set<string>());
  const [localError, setLocalError] = useState<string | null>(null);
  const [uploading, setUploading] = useState<number | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [failedSlot, setFailedSlot] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nudgeHidden, setNudgeHidden] = useState(tieNudgeHidden);
  const [addingTie, setAddingTie] = useState(false);
  const [tieColor, setTieColor] = useState("camel");
  const [tieFabric, setTieFabric] = useState("silk");
  const counted = photos.filter((photo) => photo.countsTowardMinimum).length;
  const counter = counted < 5 ? `${counted} of 5` : `${counted} photos`;
  const placeholders = Math.max(0, 5 - photos.length);
  const tagsReady =
    photos.length > 0 && photos.every((photo) => photo.tagStatus === "ready");
  const hasTie = items.some((item) => item.type === "tie");
  const showNudge =
    !nudgeHidden &&
    tagsReady &&
    (dressStyle === "menswear" || dressStyle === "both") &&
    !hasTie;
  const editing = photos.find((photo) => photo.id === editingId) ?? null;

  useEffect(() => {
    for (const photo of photos) {
      if (photo.tagStatus !== "pending" || tagging.current.has(photo.id)) {
        continue;
      }
      tagging.current.add(photo.id);
      void Promise.resolve(tagPhoto(photo.id))
        .then(() => router.refresh())
        .finally(() => {
          tagging.current.delete(photo.id);
        });
    }
  }, [photos, router, tagPhoto]);

  async function postFile(file: File) {
    const problem = photoFileError(file);
    if (problem) {
      setLocalError(problem);
      return;
    }
    if (photos.length >= 5) {
      return;
    }
    const url = URL.createObjectURL(file);
    setLocalError(null);
    setPreviewUrl(url);
    setUploading(0);
    try {
      await uploadWithProgress(file, setUploading);
      setFailedSlot(null);
      router.refresh();
    } catch {
      setFailedSlot(file);
    } finally {
      setUploading(null);
      setPreviewUrl(null);
      URL.revokeObjectURL(url);
    }
  }

  return (
    <section className="grid gap-4">
      <p className="font-body text-foreground" aria-live="polite">
        {counter}
      </p>
      <p className="max-w-[65ch] font-body text-foreground">
        Your most-worn or most-complimented outfits. Full outfit or single
        piece. Good light, plain background.
      </p>
      <input
        ref={fileRef}
        aria-label="Add a photo"
        className="sr-only"
        type="file"
        accept="image/jpeg,image/png,image/heic,image/heif"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) {
            void postFile(file);
          }
        }}
      />
      <div className="grid w-full gap-4">
        {showNudge ? (
          <div className="rounded-card border border-foreground bg-surface p-4">
            <p className="font-body text-foreground">
              Own a tie? Ties are the fastest way to change an outfit. Add one.
            </p>
            <div className="mt-3 flex gap-2">
              <Button variant="quiet" onClick={() => setAddingTie(true)}>
                Add tie
              </Button>
              <Button
                variant="quiet"
                onClick={async () => {
                  setNudgeHidden(true);
                  await skipTie();
                }}
              >
                Skip
              </Button>
            </div>
          </div>
        ) : null}
        {addingTie ? (
          <form
            className="grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              void addTie(tieColor, tieFabric).then(() => {
                setAddingTie(false);
                router.refresh();
              });
            }}
          >
            <label className="grid gap-1 font-body text-foreground">
              Tie color
              <input
                className="rounded-card border border-foreground bg-background px-3 py-2"
                value={tieColor}
                onChange={(event) => setTieColor(event.target.value)}
              />
            </label>
            <label className="grid gap-1 font-body text-foreground">
              Tie fabric
              <input
                className="rounded-card border border-foreground bg-background px-3 py-2"
                value={tieFabric}
                onChange={(event) => setTieFabric(event.target.value)}
              />
            </label>
            <Button type="submit">Add tie</Button>
          </form>
        ) : null}
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((photo) => {
            const photoItems = items
              .filter((item) => item.sourcePhotoId === photo.id)
              .slice(0, 1);
            return (
              <li
                key={photo.id}
                className="relative overflow-hidden rounded-card border border-foreground bg-surface p-3 sm:w-[11.25rem]"
              >
                <div className="relative">
                  <img
                    src={photo.previewUrl}
                    alt="Outfit photo"
                    className="aspect-square w-full rounded-[0.8rem] object-cover"
                  />
                  <button
                    type="button"
                    aria-label="Remove photo"
                    className="absolute top-1 right-1 grid size-6 cursor-pointer place-items-center rounded-full border border-foreground bg-background text-foreground"
                    onClick={() => {
                      void Promise.resolve(removePhoto(photo.id)).then(() =>
                        router.refresh(),
                      );
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      className="size-2.5"
                      fill="none"
                    >
                      <path
                        d="M4 4l8 8M12 4l-8 8"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                  {photo.tagStatus === "ready" && photoItems.length > 0 ? (
                    <button
                      type="button"
                      aria-label="Edit tags"
                      className="absolute bottom-1 left-1 flex h-6 cursor-pointer items-center gap-0.5 rounded-full border border-foreground bg-background px-1.5 text-foreground"
                      onClick={() => setEditingId(photo.id)}
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        className="size-2.5"
                        fill="none"
                      >
                        <path
                          d="M9.2 3.4 12.6 6.8 6.1 13.3H2.7V9.9L9.2 3.4Z"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M8.1 4.5 11.5 7.9"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="font-body text-[0.65rem] leading-none">
                        Edit
                      </span>
                    </button>
                  ) : null}
                </div>
                <TagStrip
                  photo={photo}
                  items={photoItems}
                  onRetry={() => {
                    tagging.current.delete(photo.id);
                    void Promise.resolve(tagPhoto(photo.id)).then(() =>
                      router.refresh(),
                    );
                  }}
                />
              </li>
            );
          })}
          {Array.from({ length: placeholders }).map((_, index) =>
            uploading !== null && index === 0 ? (
              <UploadingSlot
                key="uploading"
                previewUrl={previewUrl}
                progress={uploading}
              />
            ) : (
              <li key={`empty-${index}`} className="sm:w-[11.25rem]">
                <button
                  type="button"
                  aria-label="Choose a photo"
                  disabled={uploading !== null}
                  onClick={() => fileRef.current?.click()}
                  className="flex aspect-square w-full cursor-pointer items-center justify-center rounded-card border border-foreground bg-surface shadow-[0_5px_0_0_var(--color-surface-lip)] transition-[transform,box-shadow,background-color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground enabled:hover:-translate-y-0.5 enabled:hover:bg-[#efe6d8] enabled:hover:shadow-[0_7px_0_0_var(--color-surface-lip)] active:translate-y-1 active:bg-surface active:shadow-[0_2px_0_0_var(--color-surface-lip)] motion-reduce:transition-none motion-reduce:active:translate-y-0"
                >
                  <span className="grid aspect-square w-[42%] place-items-center rounded-[1.1rem] bg-sage">
                    <PhotoMark />
                  </span>
                </button>
              </li>
            ),
          )}
        </ul>
        {localError ? (
          <Notice
            tone="failure"
            title="Photo not added"
            message={localError}
            onClose={() => setLocalError(null)}
          />
        ) : null}
        {failedSlot || photos.some((photo) => photo.status === "failed") ? (
          <Button
            variant="quiet"
            onClick={() => {
              if (failedSlot) {
                void postFile(failedSlot);
                return;
              }
              void onRetry?.();
            }}
          >
            Retry
          </Button>
        ) : null}
        {showSample ? (
          <Button
            variant="quiet"
            onClick={async () => {
              await applySample();
              router.refresh();
            }}
          >
            Use sample photos
          </Button>
        ) : null}
        <Button disabled={counted < 5 || !tagsReady} onClick={() => generate()}>
          Generate looks
        </Button>
      </div>
      {editing ? (
        <TagEditor
          items={items
            .filter((item) => item.sourcePhotoId === editing.id)
            .slice(0, 1)}
          onClose={() => setEditingId(null)}
          onSave={async (drafts) => {
            await saveTags(editing.id, drafts);
            setEditingId(null);
            router.refresh();
          }}
        />
      ) : null}
    </section>
  );
}

function TagStrip({
  photo,
  items,
  onRetry,
}: {
  photo: PhotoRecord;
  items: WardrobeItemRecord[];
  onRetry: () => void;
}) {
  if (photo.tagStatus === "pending") {
    return (
      <div className="mt-1.5 grid min-h-8 place-items-center">
        <span
          role="status"
          aria-label="Reading tags"
          className="inline-block size-4 animate-spin rounded-full border-2 border-foreground border-t-transparent motion-reduce:animate-none"
        />
      </div>
    );
  }
  if (photo.tagStatus === "failed") {
    return (
      <button
        type="button"
        className="mt-2 font-body text-xs text-foreground underline"
        onClick={onRetry}
      >
        Retry tags
      </button>
    );
  }
  return (
    <div className="mt-1 grid gap-0">
      {items.length === 0 ? (
        <p className="font-body text-xs text-foreground">No clothes found</p>
      ) : (
        items.map((item) => (
          <dl key={item.id} className="grid gap-0">
            <TagRow label="Type" value={item.type} />
            <TagRow label="Colour" value={item.color} />
            <TagRow label="Texture" value={item.texture} />
            <TagRow label="Fabric" value={item.fabric} />
          </dl>
        ))
      )}
    </div>
  );
}

function TagRow({ label, value }: { label: string; value: string | null }) {
  if (!value) {
    return null;
  }
  return (
    <div className="grid min-w-0 grid-cols-[3.15rem_minmax(0,1fr)] items-baseline gap-x-1">
      <dt className="font-body text-[0.65rem] leading-[0.95rem] text-foreground/55">
        {label}:
      </dt>
      <dd className="truncate font-body text-xs leading-[0.95rem] text-foreground capitalize">
        {value}
      </dd>
    </div>
  );
}

function TagEditor({
  items,
  onClose,
  onSave,
}: {
  items: WardrobeItemRecord[];
  onClose: () => void;
  onSave: (items: TagDraft[]) => Promise<void>;
}) {
  const [drafts, setDrafts] = useState<TagDraft[]>(
    items.map((item) => ({
      id: item.id,
      type: item.type,
      color: item.color,
      texture: item.texture,
      fabric: item.fabric,
    })),
  );

  function update(id: string, patch: Partial<TagDraft>) {
    setDrafts((current) =>
      current.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-6">
      <button
        type="button"
        aria-label="Close tag editor"
        className="absolute inset-0 bg-background/80"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tag-editor-title"
        className="relative grid w-full max-w-[22rem] gap-4 rounded-card border border-foreground bg-background p-5"
      >
        <h2
          id="tag-editor-title"
          className="font-display text-2xl text-foreground"
        >
          Edit tags
        </h2>
        {drafts.map((draft, index) => {
          const choices = items[index]?.tagChoices;
          return (
            <fieldset key={draft.id} className="grid gap-2">
              <legend className="font-body text-sm text-foreground">
                {draft.color} {draft.type}
              </legend>
              <TagSelect
                label="Type"
                value={draft.type}
                choices={choices?.type ?? [draft.type]}
                onChange={(type) => update(draft.id, { type })}
              />
              <label className="grid gap-1 font-body text-sm text-foreground">
                Colour
                <input
                  aria-label="Colour"
                  className="rounded-card border border-foreground bg-background px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                  value={draft.color}
                  onChange={(event) =>
                    update(draft.id, { color: event.target.value })
                  }
                />
              </label>
              <TagSelect
                label="Texture"
                value={draft.texture ?? ""}
                choices={choices?.texture ?? []}
                optional
                onChange={(texture) =>
                  update(draft.id, { texture: texture || null })
                }
              />
              <TagSelect
                label="Fabric"
                value={draft.fabric ?? ""}
                choices={choices?.fabric ?? []}
                optional
                onChange={(fabric) =>
                  update(draft.id, { fabric: fabric || null })
                }
              />
            </fieldset>
          );
        })}
        <div className="grid gap-2">
          <Button
            full
            disabled={drafts.some((draft) => draft.color.trim() === "")}
            onClick={() =>
              void onSave(
                drafts.map((draft) => ({
                  ...draft,
                  color: draft.color.trim(),
                })),
              )
            }
          >
            Save
          </Button>
          <Button full variant="quiet" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}

function TagSelect({
  label,
  value,
  choices,
  optional = false,
  onChange,
}: {
  label: string;
  value: string;
  choices: string[];
  optional?: boolean;
  onChange: (value: string) => void;
}) {
  const options =
    choices.includes(value) || value === "" ? choices : [value, ...choices];
  return (
    <label className="grid gap-1 font-body text-sm text-foreground">
      {label}
      <select
        aria-label={label}
        className="border border-foreground bg-background px-2 py-1"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {optional ? <option value="">Not visible</option> : null}
        {options.map((choice) => (
          <option key={choice} value={choice}>
            {choice}
          </option>
        ))}
      </select>
    </label>
  );
}

function UploadingSlot({
  previewUrl,
  progress,
}: {
  previewUrl: string | null;
  progress: number;
}) {
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const amount = Math.min(100, Math.max(0, progress)) / 100;
  const dash = circumference * (0.28 + amount * 0.72);
  return (
    <li className="sm:w-[11.25rem]">
      <div
        role="progressbar"
        aria-label="Upload progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        className="relative grid aspect-square w-full place-items-center overflow-hidden rounded-card border border-foreground bg-surface shadow-[0_5px_0_0_var(--color-surface-lip)]"
      >
        {previewUrl ? (
          <img
            src={previewUrl}
            alt=""
            className="absolute inset-0 size-full object-cover"
          />
        ) : null}
        <span className="absolute inset-0 bg-background/40" />
        <span className="relative grid size-[58%] place-items-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 48 48"
            className="size-full animate-spin motion-reduce:animate-none"
          >
            <circle
              cx="24"
              cy="24"
              r={radius}
              fill="#a8b49a"
              stroke="#e6dccb"
              strokeWidth="4"
            />
            <circle
              cx="24"
              cy="24"
              r={radius}
              fill="none"
              stroke="#c19a6b"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${dash} ${circumference}`}
            />
          </svg>
        </span>
      </div>
    </li>
  );
}

function PhotoMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      className="w-[62%] text-foreground"
      fill="none"
    >
      <rect
        x="5"
        y="9"
        width="38"
        height="30"
        rx="5"
        stroke="currentColor"
        strokeWidth="2.25"
      />
      <circle cx="17" cy="19" r="3.2" fill="#c19a6b" />
      <path
        d="M9 35.5 17.5 25l6.2 7.2 4.8-5.6L39 35.5H9Z"
        fill="currentColor"
      />
    </svg>
  );
}

function uploadWithProgress(file: File, onProgress: (value: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const body = new FormData();
    body.set("file", file);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/wardrobe/photos");
    xhr.withCredentials = true;
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        reject(new Error("upload failed"));
      }
    };
    xhr.onerror = () => reject(new Error("upload failed"));
    xhr.send(body);
  });
}
