import { POST_IMAGES_BUCKET } from "@/lib/post-images";
import { createClient } from "@/lib/supabase/client";

const MAXIMUM_PHOTO_SIDE_IN_PIXELS = 2048;
const PHOTO_ENCODING_QUALITY = 0.9;

// Phone photos carry EXIF metadata, including where they were taken, and every colleague can download them.
// Drawing the photo on a canvas and encoding it again keeps only the pixels. GIFs have no EXIF and would lose
// their animation, so they are sent as they are.
async function removePhotoMetadata(image: File): Promise<Blob> {
  if (image.type === "image/gif") {
    return image;
  }

  // createImageBitmap applies the EXIF rotation, so the photo stays upright once the metadata is gone.
  const bitmap = await createImageBitmap(image);
  const scale = Math.min(1, MAXIMUM_PHOTO_SIDE_IN_PIXELS / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);

  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("The browser could not create a canvas to clean the post image");
  }

  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (photo) => (photo ? resolve(photo) : reject(new Error("The browser could not encode the cleaned post image"))),
      image.type,
      PHOTO_ENCODING_QUALITY,
    );
  });
}

export async function uploadPostImage(uploaderId: string, image: File): Promise<string> {
  const photo = await removePhotoMetadata(image);
  // Browsers that cannot encode WebP fall back to PNG, so the extension follows the actual type.
  const extension = photo.type.split("/")[1];
  const imagePath = `${uploaderId}/${crypto.randomUUID()}.${extension}`;
  const { error } = await createClient()
    .storage.from(POST_IMAGES_BUCKET)
    .upload(imagePath, photo, { contentType: photo.type });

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
