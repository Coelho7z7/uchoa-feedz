import { describe, expect, it } from "vitest";
import { describePostImageProblem, hasPostImageSignature } from "@/lib/post-images";

const JPEG_BYTES = [0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01];
const PNG_BYTES = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d];
const WEBP_BYTES = [0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50];
const GIF_BYTES = [0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x01, 0x00, 0x01, 0x00, 0x00, 0x00];
const WAVE_BYTES = [0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x41, 0x56, 0x45];
const PDF_BYTES = [...new TextEncoder().encode("%PDF-1.7\n%âã")];

describe("hasPostImageSignature", () => {
  it.each([
    ["JPEG", JPEG_BYTES],
    ["PNG", PNG_BYTES],
    ["WebP", WEBP_BYTES],
    ["GIF", GIF_BYTES],
  ])("recognizes %s", (_, bytes) => {
    expect(hasPostImageSignature(new Uint8Array(bytes))).toBe(true);
  });

  it.each([
    ["a PDF", PDF_BYTES],
    ["a RIFF file that is not WebP", WAVE_BYTES],
    ["a truncated JPEG", JPEG_BYTES.slice(0, 2)],
    ["an empty file", []],
  ])("rejects %s", (_, bytes) => {
    expect(hasPostImageSignature(new Uint8Array(bytes))).toBe(false);
  });
});

describe("describePostImageProblem", () => {
  const createFile = (bytes: number[], name: string, type: string) => new File([new Uint8Array(bytes)], name, { type });

  it("accepts a real photo", async () => {
    expect(await describePostImageProblem(createFile(PNG_BYTES, "foto.png", "image/png"))).toBeNull();
  });

  it("rejects a document renamed to look like a photo", async () => {
    expect(await describePostImageProblem(createFile(PDF_BYTES, "foto.jpg", "image/jpeg"))).toBe(
      "Envie uma foto em JPG, PNG, WebP ou GIF.",
    );
  });
});
