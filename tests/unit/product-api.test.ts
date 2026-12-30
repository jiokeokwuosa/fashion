import { afterEach, describe, expect, it, vi } from "vitest";
import {
  confirmEmailCode,
  generateLooks,
  getPerson,
  listPhotos,
  listWardrobe,
  saveProfile,
  sendMagicLink,
} from "@/lib/product-api";
import { resetDummySession } from "@/lib/product-api-fixtures";

const cookieJar = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = cookieJar.get(name);
      return value ? { name, value } : undefined;
    },
    set: (name: string, value: string) => {
      cookieJar.set(name, value);
    },
    delete: (name: string) => {
      cookieJar.delete(name);
    },
  }),
}));

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("getPerson", () => {
  afterEach(() => {
    resetDummySession();
    cookieJar.clear();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("reads the empty dummy session when the product API URL is unset", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("PRODUCT_API_URL", "");
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    await expect(getPerson(null)).resolves.toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});

describe("live product API", () => {
  afterEach(() => {
    cookieJar.clear();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  function stubLiveApi() {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("PRODUCT_API_URL", "https://api.example.com");
    vi.stubEnv("APP_ORIGIN", "http://localhost:3000");
  }

  it("sends the sign-in code to POST /auth/login", async () => {
    stubLiveApi();
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(
        jsonResponse(200, { status: 200, message: "Code sent" }),
      );

    await expect(
      sendMagicLink({ email: "ada@example.com", campaign: null }),
    ).resolves.toEqual({ status: "sent" });

    expect(fetchSpy).toHaveBeenCalledOnce();
    const [url, init] = fetchSpy.mock.calls[0] ?? [];
    expect(String(url)).toBe("https://api.example.com/auth/login");
    expect(init).toMatchObject({
      method: "POST",
      body: JSON.stringify({ email: "ada@example.com" }),
    });
  });

  it("maps the verify response onto the session token and person", async () => {
    stubLiveApi();
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse(200, {
        id: 7,
        email: "ada@example.com",
        is_new_user: true,
        profile_completed: false,
        inventory_completed: false,
        access_token: "live-token",
        created_at: "2026-12-30T13:49:14.837Z",
      }),
    );

    await expect(
      confirmEmailCode({ email: "ada@example.com", code: "123456" }),
    ).resolves.toMatchObject({
      status: "ok",
      token: "live-token",
      person: {
        id: "7",
        email: "ada@example.com",
        onboardingStep: "profile",
      },
    });
  });

  it("maps GET /profile onto the person the screens already read", async () => {
    stubLiveApi();
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse(200, {
        id: 7,
        email: "ada@example.com",
        dress_style: "womenswear",
        avoided_fabrics: ["wool"],
        other_avoided_fabric: null,
        profile_completed: true,
        inventory_completed: false,
        created_at: "2026-12-30T13:49:14.837Z",
      }),
    );

    await expect(getPerson("live-token")).resolves.toMatchObject({
      id: "7",
      dressStyle: "womenswear",
      fabricsToAvoid: ["wool"],
      onboardingStep: "upload",
    });
    expect(String(fetchSpy.mock.calls[0]?.[0])).toBe(
      "https://api.example.com/profile",
    );
    const headers = new Headers(fetchSpy.mock.calls[0]?.[1]?.headers);
    expect(headers.get("Authorization")).toBe("Bearer live-token");
  });

  it("sends PATCH /profile with the live field names", async () => {
    stubLiveApi();
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        jsonResponse(200, { status: 200, message: "Profile updated" }),
      )
      .mockResolvedValueOnce(
        jsonResponse(200, {
          id: 7,
          email: "ada@example.com",
          dress_style: "both",
          avoided_fabrics: ["silk"],
          other_avoided_fabric: "mohair",
          profile_completed: true,
          inventory_completed: false,
          created_at: "2026-12-30T13:49:14.837Z",
        }),
      );

    await expect(
      saveProfile("live-token", {
        dressStyle: "both",
        fabricsToAvoid: ["silk"],
        otherText: "mohair",
        timeZone: "Africa/Lagos",
      }),
    ).resolves.toMatchObject({
      ok: true,
      person: { dressStyle: "both", otherText: "mohair" },
    });

    expect(String(fetchSpy.mock.calls[0]?.[0])).toBe(
      "https://api.example.com/profile",
    );
    expect(fetchSpy.mock.calls[0]?.[1]).toMatchObject({
      method: "PATCH",
      body: JSON.stringify({
        dress_style: "both",
        avoided_fabrics: ["silk"],
        other_avoided_fabric: "mohair",
      }),
    });
  });

  it("maps photo status values and wardrobe items from the live API", async () => {
    stubLiveApi();
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        jsonResponse(200, [
          {
            id: 3,
            url: "https://cdn.example/photo.jpg",
            width: 800,
            height: 1000,
            status: 2,
            created_at: "2026-12-30T13:51:15.408Z",
          },
        ]),
      )
      .mockResolvedValueOnce(
        jsonResponse(200, [
          {
            id: 9,
            photo_id: 3,
            name: "sage shirt",
            type: "shirt",
            layer: "base",
            color: "sage green",
            texture: "crisp",
            fabric: "linen",
            origin: "detected",
            thumbnail_url: "https://cdn.example/shirt.jpg",
            created_at: "2026-12-30T13:51:15.408Z",
          },
        ]),
      )
      .mockResolvedValueOnce(
        jsonResponse(200, {
          types: ["shirt"],
          layers: ["base"],
          colors: ["sage green"],
          textures: ["crisp"],
          fabrics: ["linen"],
        }),
      );

    await expect(listPhotos("live-token")).resolves.toEqual([
      expect.objectContaining({
        id: "3",
        previewUrl: "https://cdn.example/photo.jpg",
        status: "usable",
        tagStatus: "ready",
        countsTowardMinimum: true,
      }),
    ]);
    await expect(listWardrobe("live-token")).resolves.toEqual([
      expect.objectContaining({
        id: "9",
        sourcePhotoId: "3",
        type: "shirt",
        color: "sage green",
        label: "sage shirt",
      }),
    ]);
  });

  it("maps POST /looks onto the suggestion cards", async () => {
    stubLiveApi();
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse(201, [
        {
          id: 11,
          occasion: "dinner",
          status: 0,
          skip_reason: null,
          items: [
            {
              id: 9,
              photo_id: 3,
              name: "sage shirt",
              type: "shirt",
              layer: "base",
              color: "sage green",
              texture: "crisp",
              fabric: "linen",
              origin: "detected",
              thumbnail_url: "https://cdn.example/shirt.jpg",
              created_at: "2026-12-30T13:51:15.408Z",
            },
            {
              id: 10,
              photo_id: 4,
              name: "cream trousers",
              type: "trousers",
              layer: "bottom",
              color: "cream",
              texture: null,
              fabric: "cotton",
              origin: "detected",
              thumbnail_url: "https://cdn.example/trousers.jpg",
              created_at: "2026-12-30T13:51:15.408Z",
            },
          ],
          third_piece: {
            name: "a camel scarf",
            item: null,
          },
          note: "Keep the layers soft.",
          ready_in_5: true,
          created_at: "2026-12-30T14:00:00.000Z",
        },
      ]),
    );

    await expect(
      generateLooks("live-token", "dinner_or_date"),
    ).resolves.toEqual(
      expect.objectContaining({
        occasion: "dinner_or_date",
        status: "succeeded",
        looks: [
          expect.objectContaining({
            id: "11",
            occasion: "dinner_or_date",
            stylingNote: "Keep the layers soft.",
            readyInFiveMinutes: true,
            pieces: [
              expect.objectContaining({
                role: "base",
                itemId: "9",
                name: "sage shirt",
              }),
              expect.objectContaining({
                role: "bottom",
                itemId: "10",
                name: "cream trousers",
              }),
            ],
            thirdPiece: expect.objectContaining({
              ownership: "if_you_have_one",
              name: "a camel scarf",
            }),
          }),
        ],
      }),
    );
  });
});
