// Hybrid Storage Service - Works on both Replit and Vercel
import { put } from '@vercel/blob';
import { ObjectStorageService } from './objectStorage';
import { randomUUID } from 'crypto';

export interface UploadResult {
  url: string;
  objectPath: string;
}

export class HybridStorageService {
  private replitStorage: ObjectStorageService | null;
  private isVercel: boolean;

  constructor() {
    this.isVercel = !!process.env.BLOB_READ_WRITE_TOKEN;
    this.replitStorage = this.isVercel ? null : new ObjectStorageService();
  }

  /**
   * Get upload URL for client-side upload
   * On Vercel: returns endpoint for handleUpload
   * On Replit: returns signed GCS URL
   */
  async getUploadURL(): Promise<{ uploadURL: string; mode: 'vercel' | 'replit' }> {
    if (this.isVercel) {
      // Vercel uses client-side upload with handleUpload
      return {
        uploadURL: '/api/objects/vercel-upload',
        mode: 'vercel'
      };
    } else {
      // Replit uses signed URL from GCS
      const uploadURL = await this.replitStorage!.getObjectEntityUploadURL();
      return {
        uploadURL,
        mode: 'replit'
      };
    }
  }

  /**
   * Upload file directly from server (for small files)
   * Used by Vercel serverless functions
   */
  async uploadFile(filename: string, buffer: Buffer, contentType: string): Promise<UploadResult> {
    if (this.isVercel) {
      const uniqueFilename = `uploads/${randomUUID()}-${filename}`;
      const blob = await put(uniqueFilename, buffer, {
        access: 'public',
        contentType,
        token: process.env.BLOB_READ_WRITE_TOKEN,
      });

      return {
        url: blob.url,
        objectPath: blob.url, // Vercel Blob returns full URL
      };
    } else {
      throw new Error('Server-side upload not supported on Replit. Use signed URL instead.');
    }
  }

  /**
   * Process uploaded image URL and return normalized object path
   * On Vercel: already returns full URL from Blob
   * On Replit: converts signed URL to /objects/uploads/uuid format
   */
  async normalizeImageURL(imageURL: string): Promise<string> {
    if (this.isVercel) {
      // Vercel Blob URLs are already public and permanent
      return imageURL;
    } else {
      // Replit needs to extract UUID from signed URL
      const url = new URL(imageURL);
      const pathname = decodeURIComponent(url.pathname);
      
      const uploadsIndex = pathname.indexOf('/uploads/');
      if (uploadsIndex === -1) {
        throw new Error('Invalid upload URL format');
      }
      
      const objectId = pathname.substring(uploadsIndex + '/uploads/'.length);
      const cleanObjectId = objectId.split('?')[0];
      
      return `/objects/uploads/${cleanObjectId}`;
    }
  }

  /**
   * Check if running on Vercel
   */
  isVercelEnvironment(): boolean {
    return this.isVercel;
  }

  /**
   * Get Replit storage service (for serving files)
   */
  getReplitStorage(): ObjectStorageService | null {
    return this.replitStorage;
  }
}
