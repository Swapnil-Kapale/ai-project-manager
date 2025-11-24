'use client';

import { useState } from 'react';
import { Upload, X, FileIcon, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import axios from 'axios';
import { useRouter } from 'next/navigation';

interface FileUploadProps {
  issueId: string;
  onUploadComplete?: () => void;
}

export function FileUpload({ issueId, onUploadComplete }: FileUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const router = useRouter();

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      // 1. Get presigned URL
      const { data: { uploadUrl, url } } = await axios.post('/api/attachments/upload-url', {
        issueId,
        filename: file.name,
        contentType: file.type,
      });

      // 2. Upload to S3
      await axios.put(uploadUrl, file, {
        headers: { 'Content-Type': file.type },
      });

      // 3. Save metadata to DB
      await axios.post(`/api/issues/${issueId}/attachments`, {
        filename: file.name,
        url: url, // Use the public URL returned by the API
        size: file.size,
        mimeType: file.type,
      });

      toast.success('File uploaded successfully');
      router.refresh();
      if (onUploadComplete) onUploadComplete();
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload file');
    } finally {
      setIsUploading(false);
      // Reset input
      e.target.value = '';
    }
  };

  return (
    <div className="flex items-center gap-2">
      <input
        type="file"
        id="file-upload"
        className="hidden"
        onChange={handleFileSelect}
        disabled={isUploading}
      />
      <label htmlFor="file-upload">
        <Button
          variant="outline"
          size="sm"
          className="cursor-pointer"
          asChild
          disabled={isUploading}
        >
          <span>
            {isUploading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Upload className="mr-2 h-4 w-4" />
            )}
            {isUploading ? 'Uploading...' : 'Attach File'}
          </span>
        </Button>
      </label>
    </div>
  );
}
