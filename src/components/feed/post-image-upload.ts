import { POST_IMAGES_BUCKET } from "@/lib/post-images";
import { createClient } from "@/lib/supabase/client";

export async function uploadPostImage(uploaderId: string, image: File): Promise<string> {
  const extension = image.type.split("/")[1];
  const imagePath = `${uploaderId}/${crypto.randomUUID()}.${extension}`;
  const { error } = await createClient()
    .storage.from(POST_IMAGES_BUCKET)
    .upload(imagePath, image, { contentType: image.type });

  if (error) {
    throw new Error(`Failed to upload post image: ${error.message}`);
  }

  return imagePath;
}

export async function removeUnpublishedPostImage(imagePath: string) {
  const { error } = await createClient().storage.from(POST_IMAGES_BUCKET).remove([imagePath]);

  if (error) {
    console.error(`Failed to remove image ${imagePath} of a post that was not published`, error);
  }
}
