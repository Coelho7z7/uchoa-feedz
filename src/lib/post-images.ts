export const POST_IMAGES_BUCKET = "post-images";

export const MAXIMUM_POST_IMAGE_SIZE_IN_BYTES = 5 * 1024 * 1024;

export const ALLOWED_POST_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export function describePostImageProblem(image: File): string | null {
  if (!ALLOWED_POST_IMAGE_TYPES.includes(image.type)) {
    return "Envie uma foto em JPG, PNG, WebP ou GIF.";
  }

  if (image.size > MAXIMUM_POST_IMAGE_SIZE_IN_BYTES) {
    return "A foto pode ter no máximo 5 MB.";
  }

  return null;
}
