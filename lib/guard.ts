import "server-only";
import { redirect } from "next/navigation";
import { getPerson } from "./product-api";
import { readSessionToken } from "./session";
import type { Person } from "./product-api-fixtures";

const order = ["profile", "upload", "inventory", "occasion", "ready"] as const;

const stepPath = {
  profile: "/profile",
  upload: "/upload",
  inventory: "/inventory",
  occasion: "/occasion",
  ready: "/suggestions",
} as const;

export async function requirePerson(step: (typeof order)[number]) {
  const token = await readSessionToken();
  if (!token) {
    redirect("/");
  }
  const person = await getPerson(token);
  if (!person) {
    redirect("/");
  }
  if (order.indexOf(person.onboardingStep) < order.indexOf(step)) {
    redirect(stepPath[person.onboardingStep]);
  }
  return person as Person;
}
