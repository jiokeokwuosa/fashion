import { Suspense } from "react";
import { PageLoader } from "@/components/ui/PageLoader";
import { PhotoPicker } from "@/features/wardrobe/PhotoPicker";
import {
  addTieToWardrobe,
  fillSamplePhotos,
  finishUpload,
  hideTieNudge,
  removeUploadedPhoto,
  saveUploadedPhotoTags,
  tagUploadedPhoto,
} from "@/features/wardrobe/server";
import {
  fixturesEnabled,
  listPhotos,
  listWardrobe,
  readDummyTieNudge,
} from "@/lib/product-api";
import { readSessionToken } from "@/lib/session";

export const metadata = { title: "Laya" };

export default function UploadPage() {
  return (
    <main className="mx-auto w-full px-4 pb-16">
      <div className="mx-auto grid w-full gap-6 sm:max-w-[35.25rem] lg:max-w-[47.25rem]">
        <Suspense fallback={<PageLoader />}>
          <UploadBody />
        </Suspense>
      </div>
    </main>
  );
}

async function UploadBody() {
  const { requirePerson } = await import("@/lib/guard");
  const person = await requirePerson("upload");
  const token = await readSessionToken();
  const photos = await listPhotos(token);
  const items = await listWardrobe(token);
  return (
    <>
      <h1 className="font-display text-4xl text-foreground">Upload</h1>
      <PhotoPicker
        photos={photos}
        items={items}
        dressStyle={person.dressStyle}
        tieNudgeHidden={await readDummyTieNudge(token)}
        showSample={fixturesEnabled()}
        applySample={fillSamplePhotos}
        removePhoto={removeUploadedPhoto}
        tagPhoto={tagUploadedPhoto}
        saveTags={saveUploadedPhotoTags}
        skipTie={hideTieNudge}
        addTie={addTieToWardrobe}
        generate={finishUpload}
      />
    </>
  );
}
