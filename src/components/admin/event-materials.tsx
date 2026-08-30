'use client';

import { useState, useTransition, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { addEventMaterial, deleteEventMaterial } from '@/actions/events';
import { getEventMaterials } from '@/actions/events';
import type { EventMaterial } from '@/types';
import {
  Trash2,
  Plus,
  FileText,
  FileImage,
  FileVideo,
  FileAudio,
  File,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
import { useRouter } from 'next/navigation';

type EventMaterialsProps = {
  eventId: string;
};

function getFileIcon(fileType: string | null) {
  if (!fileType) return FileText;
  const type = fileType.toLowerCase();
  if (type.includes('pdf')) return FileText;
  if (type.includes('image') || type.includes('jpg') || type.includes('png'))
    return FileImage;
  if (type.includes('video')) return FileVideo;
  if (type.includes('audio')) return FileAudio;
  if (type.includes('doc') || type.includes('word')) return FileText;
  return File;
}

function getFileColor(fileType: string | null) {
  if (!fileType) return 'text-foreground-muted';
  const type = fileType.toLowerCase();
  if (type.includes('pdf')) return 'text-red-500';
  if (type.includes('image') || type.includes('jpg') || type.includes('png'))
    return 'text-blue-500';
  if (type.includes('video')) return 'text-purple-500';
  if (type.includes('audio')) return 'text-green-500';
  if (type.includes('doc') || type.includes('word')) return 'text-blue-600';
  return 'text-foreground-muted';
}

function formatFileSize(bytes: number | null): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function detectFileType(url: string): string {
  const ext = url.split('.').pop()?.toLowerCase().split('?')[0] || '';
  const types: Record<string, string> = {
    pdf: 'PDF Document',
    doc: 'Word Document',
    docx: 'Word Document',
    xls: 'Excel Spreadsheet',
    xlsx: 'Excel Spreadsheet',
    ppt: 'PowerPoint',
    pptx: 'PowerPoint',
    jpg: 'Image',
    jpeg: 'Image',
    png: 'Image',
    gif: 'Image',
    mp4: 'Video',
    mp3: 'Audio',
    zip: 'Archive',
  };
  return types[ext] || '';
}

function extractDriveFileId(url: string): string | null {
  const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : null;
}

export function EventMaterials({ eventId }: EventMaterialsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [materials, setMaterials] = useState<EventMaterial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getEventMaterials(eventId).then((data) => {
      setMaterials(data);
      setIsLoading(false);
    });
  }, [eventId]);

  function handleAddMaterial(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const detectedType = detectFileType(fileUrl);

    const formData = new FormData();
    formData.append('title', title);
    formData.append('file_url', fileUrl);
    formData.append('file_type', detectedType);

    startTransition(async () => {
      const result = await addEventMaterial(eventId, formData);
      if ('error' in result && result.error) {
        setError(result.error);
      } else {
        setTitle('');
        setFileUrl('');
        setShowForm(false);
        const updated = await getEventMaterials(eventId);
        setMaterials(updated);
        router.refresh();
      }
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      await deleteEventMaterial(id);
      const updated = await getEventMaterials(eventId);
      setMaterials(updated);
      router.refresh();
    });
  }

  const driveFileId = extractDriveFileId(fileUrl);
  const driveDirectUrl = driveFileId
    ? `https://drive.google.com/uc?export=download&id=${driveFileId}`
    : '';

  if (isLoading) {
    return (
      <div className="text-muted-foreground py-4 text-sm">
        Loading materials...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Materials List */}
      {materials.length > 0 && (
        <div className="space-y-2">
          {materials.map((material) => {
            const Icon = getFileIcon(material.file_type);
            const colorClass = getFileColor(material.file_type);
            return (
              <div
                key={material.id}
                className="border-border bg-surface flex items-center gap-3 rounded-lg border p-3"
              >
                <Icon className={`h-5 w-5 shrink-0 ${colorClass}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-foreground truncate text-sm font-medium">
                    {material.title}
                  </p>
                  {material.file_type && (
                    <p className="text-foreground-muted text-xs">
                      {material.file_type}
                      {material.file_size
                        ? ` · ${formatFileSize(material.file_size)}`
                        : ''}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <a
                    href={material.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground-muted hover:text-primary rounded p-1.5"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span className="sr-only">Open</span>
                  </a>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(material.id)}
                    disabled={isPending}
                  >
                    <Trash2 className="text-destructive h-4 w-4" />
                    <span className="sr-only">Delete material</span>
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Material Form */}
      {showForm ? (
        <form
          onSubmit={handleAddMaterial}
          className="border-border bg-surface-muted space-y-4 rounded-lg border p-4"
        >
          <div className="space-y-2">
            <Label htmlFor="material_title">Title *</Label>
            <Input
              id="material_title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Lecture Notes"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="material_file_url">File URL *</Label>
            <Input
              id="material_file_url"
              value={fileUrl}
              onChange={(e) => setFileUrl(e.target.value)}
              placeholder="Paste Google Drive or direct file link"
              required
            />
            <p className="text-foreground-muted text-xs">
              Upload to Google Drive, then paste the link here
            </p>
          </div>

          {/* Google Drive Converter */}
          {fileUrl && driveFileId && (
            <div className="bg-surface border-border rounded-lg border p-3">
              <p className="text-foreground-muted mb-2 text-xs font-medium">
                Direct download link:
              </p>
              <div className="flex items-center gap-2">
                <code className="bg-surface-muted text-foreground-muted flex-1 truncate rounded px-2 py-1 text-[10px]">
                  {driveDirectUrl}
                </code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(driveDirectUrl);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="text-primary hover:text-primary-hover shrink-0"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Auto-detected file type */}
          {fileUrl && detectFileType(fileUrl) && (
            <div className="text-foreground-muted flex items-center gap-2 text-xs">
              <FileText className="h-3.5 w-3.5" />
              <span>Detected: {detectFileType(fileUrl)}</span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Adding...' : 'Add Material'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <Button
          type="button"
          variant="outline"
          onClick={() => setShowForm(true)}
          className="w-full"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Material
        </Button>
      )}
    </div>
  );
}
