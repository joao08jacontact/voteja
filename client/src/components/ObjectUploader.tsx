import { useState, useRef } from "react";
import type { ReactNode } from "react";
import { upload } from '@vercel/blob/client';
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

type UploadMode = 'vercel' | 'replit';

interface ObjectUploaderProps {
  maxNumberOfFiles?: number;
  maxFileSize?: number;
  onGetUploadParameters: () => Promise<{
    method: "PUT";
    url: string;
    mode?: UploadMode;
  }>;
  onComplete?: (result: { successful: { uploadURL: string }[] }) => void;
  buttonClassName?: string;
  children: ReactNode;
  variant?: "default" | "outline" | "secondary" | "ghost";
}

export function ObjectUploader({
  maxNumberOfFiles = 1,
  maxFileSize = 10485760,
  onGetUploadParameters,
  onComplete,
  buttonClassName,
  children,
  variant = "outline",
}: ObjectUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const validFiles = files.filter(file => {
      if (file.size > maxFileSize) {
        console.error(`File ${file.name} is too large`);
        return false;
      }
      if (!file.type.startsWith('image/')) {
        console.error(`File ${file.name} is not an image`);
        return false;
      }
      return true;
    }).slice(0, maxNumberOfFiles);

    if (validFiles.length === 0) return;

    setIsUploading(true);
    try {
      // Get first upload parameters to detect mode
      const firstParams = await onGetUploadParameters();
      const mode = (firstParams as any).mode as UploadMode || 'replit';
      
      let uploadResults;
      
      if (mode === 'vercel') {
        // Use Vercel Blob client-side upload
        // Vercel Blob can handle multiple files with the same handleUploadUrl
        uploadResults = await Promise.all(
          validFiles.map(async (file) => {
            const blob = await upload(file.name, file, {
              access: 'public',
              handleUploadUrl: firstParams.url,
            });
            return { uploadURL: blob.url };
          })
        );
      } else {
        // Use Replit signed URL upload
        // Each file needs its own signed URL (single-use)
        uploadResults = await Promise.all(
          validFiles.map(async (file) => {
            const params = await onGetUploadParameters();
            await fetch(params.url, {
              method: "PUT",
              body: file,
              headers: {
                "Content-Type": file.type,
              },
            });
            return { uploadURL: params.url };
          })
        );
      }

      onComplete?.({ successful: uploadResults });
      
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      console.error("Upload error:", error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple={maxNumberOfFiles > 1}
        onChange={handleFileChange}
        className="hidden"
        disabled={isUploading}
      />
      <Button 
        type="button"
        onClick={() => fileInputRef.current?.click()} 
        className={buttonClassName}
        variant={variant}
        disabled={isUploading}
        data-testid="button-upload"
      >
        {isUploading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
            Enviando...
          </>
        ) : (
          children
        )}
      </Button>
    </div>
  );
}
