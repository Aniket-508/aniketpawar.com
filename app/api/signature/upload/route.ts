import { BlobError, put } from "@vercel/blob";
import sharp from "sharp";

import { auth } from "@/lib/auth";
import { checkUserHasPost } from "@/lib/data/guestbook";
import {
  getSignatureBlobPathname,
  isGuestbookConfigured,
  MAX_SIGNATURE_UPLOAD_SLOTS,
} from "@/lib/guestbook-config";

const PNG_DATA_URL_PREFIX = "data:image/png;base64,";
const BASE64_PATTERN = /^[A-Za-z0-9+/]+={0,2}$/u;
const PNG_MAGIC_BYTES = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);
const MAX_SIGNATURE_BYTES = 512 * 1024;
const MAX_SIGNATURE_DIMENSION = 4096;

const isValidPngBuffer = async (buffer: Buffer): Promise<boolean> => {
  if (
    buffer.length < PNG_MAGIC_BYTES.length ||
    buffer.length > MAX_SIGNATURE_BYTES ||
    !buffer.subarray(0, PNG_MAGIC_BYTES.length).equals(PNG_MAGIC_BYTES)
  ) {
    return false;
  }

  try {
    const metadata = await sharp(buffer).metadata();

    return (
      metadata.format === "png" &&
      typeof metadata.width === "number" &&
      typeof metadata.height === "number" &&
      metadata.width > 0 &&
      metadata.height > 0 &&
      metadata.width <= MAX_SIGNATURE_DIMENSION &&
      metadata.height <= MAX_SIGNATURE_DIMENSION
    );
  } catch {
    return false;
  }
};

export const POST = async (request: Request) => {
  if (!isGuestbookConfigured() || !auth) {
    return Response.json(
      { error: "NOT_CONFIGURED", message: "Guestbook is not configured" },
      { status: 503 }
    );
  }

  const session = await auth.api.getSession({ headers: request.headers });

  if (!session?.user) {
    return Response.json(
      { error: "UNAUTHORIZED", message: "You must be signed in" },
      { status: 401 }
    );
  }

  const hasPost = await checkUserHasPost(session.user.id).catch(() => null);

  if (hasPost === null) {
    return Response.json(
      { error: "UPLOAD_FAILED", message: "Failed to verify guestbook status" },
      { status: 500 }
    );
  }

  if (hasPost) {
    return Response.json(
      {
        error: "ALREADY_SIGNED",
        message: "You have already signed the guestbook",
      },
      { status: 409 }
    );
  }

  const body = await request.json().catch(() => null);

  if (typeof body !== "object" || body === null) {
    return Response.json(
      { error: "INVALID_INPUT", message: "Request body must be a JSON object" },
      { status: 400 }
    );
  }

  const { signature } = body as { signature?: unknown };

  if (
    typeof signature !== "string" ||
    !signature.startsWith(PNG_DATA_URL_PREFIX)
  ) {
    return Response.json(
      { error: "INVALID_INPUT", message: "Signature must be a PNG data URL" },
      { status: 400 }
    );
  }

  const base64Data = signature.slice(PNG_DATA_URL_PREFIX.length);

  if (
    base64Data.length === 0 ||
    base64Data.length % 4 !== 0 ||
    !BASE64_PATTERN.test(base64Data)
  ) {
    return Response.json(
      { error: "INVALID_INPUT", message: "Signature must be valid PNG data" },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(base64Data, "base64");

  if (!(await isValidPngBuffer(buffer))) {
    return Response.json(
      {
        error: "INVALID_INPUT",
        message: "Signature must be a valid PNG image",
      },
      { status: 400 }
    );
  }

  try {
    for (let slot = 0; slot < MAX_SIGNATURE_UPLOAD_SLOTS; slot += 1) {
      try {
        const blob = await put(
          getSignatureBlobPathname(session.user.id, slot),
          buffer,
          {
            access: "public",
            addRandomSuffix: false,
            allowOverwrite: false,
            contentType: "image/png",
          }
        );

        return Response.json({ url: blob.url });
      } catch (error) {
        if (
          error instanceof BlobError &&
          error.message.toLowerCase().includes("already exists")
        ) {
          continue;
        }

        throw error;
      }
    }

    return Response.json(
      {
        error: "TOO_MANY_UPLOADS",
        message: "Maximum signature upload limit reached",
      },
      { status: 429 }
    );
  } catch {
    return Response.json(
      { error: "UPLOAD_FAILED", message: "Failed to upload signature" },
      { status: 500 }
    );
  }
};
