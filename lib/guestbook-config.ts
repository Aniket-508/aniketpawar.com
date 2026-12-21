import { createHmac } from "node:crypto";

import { env } from "@/env";

export const MAX_SIGNATURE_UPLOAD_SLOTS = 3;

export const isGuestbookConfigured = (): boolean =>
  Boolean(
    env.TURSO_DATABASE_URL &&
    env.GITHUB_CLIENT_ID &&
    env.GITHUB_CLIENT_SECRET &&
    env.BETTER_AUTH_SECRET
  );

export const getSignatureBlobPathname = (
  userId: string,
  slot: number
): string => {
  const secret = env.BETTER_AUTH_SECRET;

  if (!secret) {
    throw new Error("BETTER_AUTH_SECRET is required for signature uploads");
  }

  const digest = createHmac("sha256", secret)
    .update(`signature:${userId}:${slot}`)
    .digest("hex");

  return `signatures/${digest}.png`;
};
