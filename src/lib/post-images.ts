export const POST_IMAGES_BUCKET = "post-images";

export const MAXIMUM_POST_IMAGE_SIZE_IN_BYTES = 5 * 1024 * 1024;

// The browser takes a file's type from its name, so a renamed document still claims to be a photo; the leading
// "magic" bytes tell the real format. WebP keeps its marker after the 4-byte size that follows "RIFF".
const POST_IMAGE_SIGNATURES: Record<string, { offset: number; bytes: number[] }[]> = {
  "image/jpeg": [{ offset: 0, bytes: [0xff, 0xd8, 0xff] }],
  "image/png": [{ offset: 0, bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] }],
  "image/webp": [
    { offset: 0, bytes: [0x52, 0x49, 0x46, 0x46] },
    { offset: 8, bytes: [0x57, 0x45, 0x42, 0x50] },
  ],
  "image/gif": [{ offset: 0, bytes: [0x47, 0x49, 0x46, 0x38] }],
};

export const SIGNATURE_LENGTH_IN_BYTES = 12;

export const UNSUPPORTED_IMAGE_MESSAGE = "Envie uma foto em JPG, PNG, WebP ou GIF.";

export const ALLOWED_POST_IMAGE_TYPES = Object.keys(POST_IMAGE_SIGNATURES);

export function hasPostImageSignature(leadingBytes: Uint8Array) {
  return Object.values(POST_IMAGE_SIGNATURES).some((signatureParts) =>
    signatureParts.every(({ offset, bytes }) => bytes.every((byte, index) => leadingBytes[offset + index] === byte)),
  );
}

export async function describePostImageProblem(image: File): Promise<string | null> {
  if (!ALLOWED_POST_IMAGE_TYPES.includes(image.type)) {
    return UNSUPPORTED_IMAGE_MESSAGE;
  }

  if (image.size > MAXIMUM_POST_IMAGE_SIZE_IN_BYTES) {
    return "A foto pode ter no máximo 5 MB.";
  }

  const leadingBytes = new Uint8Array(await image.slice(0, SIGNATURE_LENGTH_IN_BYTES).arrayBuffer());
  if (!hasPostImageSignature(leadingBytes)) {
    return UNSUPPORTED_IMAGE_MESSAGE;
  }

  return null;
}
