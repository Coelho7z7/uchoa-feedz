import { AVATARS_BUCKET } from "@/lib/avatars";
import { createClient } from "@/lib/supabase/client";

const AVATAR_SIZE_IN_PIXELS = 256;
const AVATAR_ENCODING_QUALITY = 0.85;
const ONE_YEAR_IN_SECONDS = "31536000";

export async function resizeAvatarImage(image: File): Promise<Blob> {
  const bitmap = await createImageBitmap(image);
  const cropSize = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = AVATAR_SIZE_IN_PIXELS;
  canvas.height = AVATAR_SIZE_IN_PIXELS;

  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("The browser could not create a canvas to resize the avatar");
  }

  context.drawImage(
    bitmap,
    (bitmap.width - cropSize) / 2,
    (bitmap.height - cropSize) / 2,
    cropSize,
    cropSize,
    0,
    0,
    AVATAR_SIZE_IN_PIXELS,
    AVATAR_SIZE_IN_PIXELS,
  );
  bitmap.close();

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (avatar) => (avatar ? resolve(avatar) : reject(new Error("The browser could not encode the resized avatar"))),
      "image/webp",
      AVATAR_ENCODING_QUALITY,
    );
  });
}

export async function uploadAvatar(uploaderId: string, avatar: Blob): Promise<string> {
  // Browsers that cannot encode WebP fall back to PNG, so the extension follows the actual type.
  const extension = avatar.type.split("/")[1];
  const avatarPath = `${uploaderId}/${crypto.randomUUID()}.${extension}`;
  const { error } = await createClient()
    .storage.from(AVATARS_BUCKET)
    .upload(avatarPath, avatar, { contentType: avatar.type, cacheControl: ONE_YEAR_IN_SECONDS });

  if (error) {
    throw new Error(`Failed to upload avatar: ${error.message}`);
  }

  return avatarPath;
}

export async function removeUnusedAvatar(avatarPath: string) {
  const { error } = await createClient().storage.from(AVATARS_BUCKET).remove([avatarPath]);

  if (error) {
    console.error(`Failed to remove avatar ${avatarPath} that was not saved to the profile`, error);
  }
}
