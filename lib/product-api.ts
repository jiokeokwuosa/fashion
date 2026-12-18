import "server-only";
import { getEnv } from "./env";
import {
  personSchema,
  readDummySession,
  type Person,
} from "./product-api-fixtures";

export async function getPerson(
  sessionToken: string | null,
): Promise<Person | null> {
  const env = getEnv();
  if (!env.PRODUCT_API_URL) {
    return readDummySession().person;
  }
  if (!sessionToken) {
    return null;
  }

  const response = await fetch(new URL("/me", env.PRODUCT_API_URL), {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${sessionToken}`,
    },
    cache: "no-store",
  });

  if (response.status === 401) {
    return null;
  }
  if (!response.ok) {
    throw new Error("Product API request failed");
  }

  return personSchema.parse(await response.json());
}
