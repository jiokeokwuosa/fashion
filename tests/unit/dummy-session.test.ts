import { describe, expect, it } from "vitest";
import {
  fixtureConfirmCode,
  fixtureGenerateLooks,
  fixtureSaveOccasion,
  fixtureSaveProfile,
  fixtureSendMagicLink,
  fixtureUseSamplePhotos,
  packDummySession,
  readDummySession,
  resetDummySession,
  unpackDummySession,
} from "@/lib/product-api-fixtures";

describe("dummy session cookie", () => {
  it("round-trips a walked session and stays within cookie size", () => {
    resetDummySession();
    fixtureSendMagicLink("ada@example.com", null);
    fixtureConfirmCode("ada@example.com", "123456");
    fixtureSaveProfile({
      dressStyle: "womenswear",
      fabricsToAvoid: ["wool"],
      otherText: null,
      timeZone: "UTC",
    });
    fixtureUseSamplePhotos();
    fixtureSaveOccasion("dinner_or_date");
    fixtureGenerateLooks("dinner_or_date");

    const packed = packDummySession(readDummySession());
    expect(packed.length).toBeLessThan(3000);

    const restored = unpackDummySession(packed);
    expect(restored.person?.email).toBe("ada@example.com");
    expect(restored.photos).toHaveLength(5);
    expect(restored.wardrobeItems).toHaveLength(5);
    expect(restored.wardrobeItems[0]?.tagChoices.type.length).toBeGreaterThan(
      0,
    );
    expect(restored.looks).toHaveLength(3);
  });
});
