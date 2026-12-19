import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { photoFileError } from "@/features/wardrobe/schema";
import { getEnv } from "@/lib/env";
import { addPhoto } from "@/lib/product-api";
import { readSessionToken } from "@/lib/session";

const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/heic": "heic",
  "image/heif": "heif",
};

export async function POST(request: Request) {
  const token = await readSessionToken();
  if (!token) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "validation" }, { status: 400 });
  }
  const problem = photoFileError(file);
  if (problem) {
    return NextResponse.json({ error: problem }, { status: 400 });
  }

  const env = getEnv();
  if (env.PRODUCT_API_URL) {
    const forwarded = new FormData();
    forwarded.set("file", file);
    const response = await fetch(new URL("/photos", env.PRODUCT_API_URL), {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: forwarded,
    });
    if (!response.ok) {
      return NextResponse.json(
        { error: "unauthorized" },
        { status: response.status },
      );
    }
    return NextResponse.json(await response.json(), { status: 201 });
  }

  const filename = `${crypto.randomUUID()}.${extensions[file.type] ?? "jpg"}`;
  const directory = path.join(process.cwd(), "public", "uploads");
  await mkdir(directory, { recursive: true });
  await writeFile(
    path.join(directory, filename),
    Buffer.from(await file.arrayBuffer()),
  );
  const saved = await addPhoto(token, `/uploads/${filename}`);
  if (!saved.ok) {
    const status = saved.error === "limit" ? 400 : 401;
    return NextResponse.json(
      {
        error:
          saved.error === "limit"
            ? "You can add up to 15 photos."
            : "unauthorized",
      },
      { status },
    );
  }
  return NextResponse.json(saved.photo, { status: 201 });
}
