'use client';

import { useEffect, useState } from 'react';
import { FileIcon, Download, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatBytes } from '@/lib/utils';
import axios from 'axios';

interface Attachment {
  id: string;
  filename: string;
  url: string;
  size: number;
  mimeType: string;
  createdAt: string;
}

interface AttachmentListProps {
  issueId: string;
  refreshTrigger?: number; // Simple way to trigger refresh
}

export function AttachmentList({ issueId, refreshTrigger }: AttachmentListProps) {
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAttachments = async () => {
      try {
        const response = await axios.get(`/api/issues/${issueId}/attachments`);
        setAttachments(response.data);
      } catch (error) {
        console.error('Error fetching attachments:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAttachments();
  }, [issueId, refreshTrigger]);

  if (isLoading) {
    return <div className="text-sm text-muted-foreground">Loading attachments...</div>;
  }

  if (attachments.length === 0) {
    return <div className="text-sm text-muted-foreground italic">No attachments</div>;
  }

  return (
    <div className="space-y-2">
      {attachments.map((attachment) => (
        <div
          key={attachment.id}
          className="flex items-center justify-between p-2 border rounded-md bg-muted/50"
        >
          <div className="flex items-center gap-2 overflow-hidden">
            <FileIcon className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{attachment.filename}</p>
              <p className="text-xs text-muted-foreground">
                {formatBytes(attachment.size)}
              </p>
            </div>
          </div>
          <Button variant="ghost" size="icon" asChild>
            <a href={attachment.url} target="_blank" rel="noopener noreferrer" download>
              <Download className="h-4 w-4" />
            </a>
          </Button>
        </div>
      ))}
    </div>
  );
}
