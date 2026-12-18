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

export type DummySession = {
  person: Person | null;
  photos: [];
  analysisJobs: [];
  wardrobeItems: [];
  looks: [];
  generationBatches: [];
  weekPlan: null;
};

function emptySession(): DummySession {
  return {
    person: null,
    photos: [],
    analysisJobs: [],
    wardrobeItems: [],
    looks: [],
    generationBatches: [],
    weekPlan: null,
  };
}

let session = emptySession();

export function readDummySession() {
  return session;
}

export function resetDummySession() {
  session = emptySession();
}
