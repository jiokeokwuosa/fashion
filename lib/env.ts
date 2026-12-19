import "server-only";
import { z } from "zod";

const optionalUrl = z.string().url().optional();

const envSchema = z.object({
  PRODUCT_API_URL: optionalUrl,
  APP_ORIGIN: z.string().url(),
  NEXT_PUBLIC_BOOKING_URL: optionalUrl,
  NEXT_PUBLIC_PRIVACY_POLICY_URL: optionalUrl,
});

export type Env = z.infer<typeof envSchema>;

function blankToUndefined(value: string | undefined) {
  if (value === undefined || value.trim() === "") {
    return undefined;
  }
  return value;
}

export function readEnv(source: NodeJS.ProcessEnv): Env {
  const productApiUrl = blankToUndefined(source.PRODUCT_API_URL);
  const vercelHost = blankToUndefined(source.VERCEL_URL);

  const appOrigin =
    blankToUndefined(source.APP_ORIGIN) ??
    (vercelHost ? `https://${vercelHost}` : undefined) ??
    (productApiUrl ? undefined : "http://localhost:3000");

  return envSchema.parse({
    PRODUCT_API_URL: productApiUrl,
    APP_ORIGIN: appOrigin,
    NEXT_PUBLIC_BOOKING_URL: blankToUndefined(source.NEXT_PUBLIC_BOOKING_URL),
    NEXT_PUBLIC_PRIVACY_POLICY_URL: blankToUndefined(
      source.NEXT_PUBLIC_PRIVACY_POLICY_URL,
    ),
  });
}

export function getEnv(): Env {
  return readEnv(process.env);
}
