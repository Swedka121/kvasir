import { Storage } from '@google-cloud/storage';
import { Injectable } from '@nestjs/common';
import type { EmbeddedImage } from 'pdf-parse';
import { getImageMimeType } from './imageManager.utils';

export type SavedPdfImage = {
  storageUri: string;
  mimeType: string;
};

@Injectable()
export class ImageManagerService {
  private readonly storage = new Storage();

  async savePdfImage(
    image: EmbeddedImage,
    objectName: string,
  ): Promise<SavedPdfImage> {
    const bucketName = process.env.GCS_BUCKET_NAME?.trim();
    if (!bucketName) {
      throw new Error('GCS_BUCKET_NAME must be configured to save PDF images.');
    }

    const mimeType = getImageMimeType(image);
    await this.storage
      .bucket(bucketName)
      .file(objectName)
      .save(Buffer.from(image.data), {
        resumable: false,
        metadata: {
          contentType: mimeType,
          cacheControl: 'private, max-age=31536000, immutable',
        },
      });

    return {
      storageUri: `gs://${bucketName}/${objectName}`,
      mimeType,
    };
  }

  async deleteImage(storageUri: string): Promise<void> {
    await this.getFileFromStorageUri(storageUri).delete();
  }

  async getSignedUrl(
    storageUri: string,
    expiresInSeconds = 15 * 60,
  ): Promise<string> {
    if (!Number.isSafeInteger(expiresInSeconds) || expiresInSeconds <= 0) {
      throw new Error(
        'Signed URL expiry must be a positive whole number of seconds.',
      );
    }

    const [url] = await this.getFileFromStorageUri(storageUri).getSignedUrl({
      action: 'read',
      expires: Date.now() + expiresInSeconds * 1000,
      version: 'v4',
    });

    return url;
  }

  private getFileFromStorageUri(storageUri: string) {
    const bucketName = process.env.GCS_BUCKET_NAME?.trim();
    if (!bucketName) {
      throw new Error('GCS_BUCKET_NAME must be configured for this image.');
    }

    const match = /^gs:\/\/([^/]+)\/(.+)$/.exec(storageUri);
    if (!match) {
      throw new Error(`Invalid Google Cloud Storage URI "${storageUri}".`);
    }

    const [, imageBucketName, objectName] = match;
    if (imageBucketName !== bucketName) {
      throw new Error(
        `Image URI bucket "${imageBucketName}" does not match GCS_BUCKET_NAME.`,
      );
    }

    return this.storage.bucket(bucketName).file(objectName);
  }
}
