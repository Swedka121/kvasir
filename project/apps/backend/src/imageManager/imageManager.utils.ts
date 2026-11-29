import type { EmbeddedImage } from 'pdf-parse';

export function getImageMimeType(image: EmbeddedImage): string {
  const mimeType = /^data:(image\/[^;]+);base64,/.exec(image.dataUrl)?.[1];
  if (!mimeType) {
    throw new Error(`Image "${image.name}" has an invalid data URL.`);
  }

  return mimeType;
}
