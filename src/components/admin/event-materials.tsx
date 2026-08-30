'use client';

import { useState, useTransition, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { addEventMaterial, deleteEventMaterial } from '@/actions/events';
import { getEventMaterials } from '@/actions/events';
import { ImageURLHelper } from '@/components/admin/image-url-helper';
import type { EventMaterial } from '@/types';
import { Trash2, Plus, FileText } from 'lucide-react';
import { useRouter } from 'next/navigation';

type EventMaterialsProps = {
  eventId: string;
};

export function EventMaterials({ eventId }: EventMaterialsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [materials, setMaterials] = useState<EventMaterial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [fileType, setFileType] = useState('');
  const [fileSize, setFileSize] = useState('');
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

    const formData = new FormData();
    formData.append('title', title);
    formData.append('file_url', fileUrl);
    if (fileType) formData.append('file_type', fileType);
    if (fileSize) formData.append('file_size', fileSize);

    startTransition(async () => {
      const result = await addEventMaterial(eventId, formData);
      if ('error' in result && result.error) {
        setError(result.error);
      } else {
        setTitle('');
        setFileUrl('');
        setFileType('');
        setFileSize('');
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
          {materials.map((material) => (
            <div
              key={material.id}
              className="border-border bg-surface flex items-center gap-3 rounded-lg border p-3"
            >
              <FileText className="text-primary h-5 w-5 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-foreground truncate text-sm font-medium">
                  {material.title}
                </p>
                {material.file_type && (
                  <p className="text-foreground-muted text-xs">
                    {material.file_type}
                    {material.file_size
                      ? ` · ${(material.file_size / 1024).toFixed(1)} KB`
                      : ''}
                  </p>
                )}
              </div>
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
          ))}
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
            <div className="flex items-center justify-between">
              <Label htmlFor="material_file_url">File URL *</Label>
              <ImageURLHelper />
            </div>
            <Input
              id="material_file_url"
              value={fileUrl}
              onChange={(e) => setFileUrl(e.target.value)}
              placeholder="https://example.com/file.pdf"
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="material_file_type">File Type</Label>
              <Input
                id="material_file_type"
                value={fileType}
                onChange={(e) => setFileType(e.target.value)}
                placeholder="e.g., PDF, DOCX"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="material_file_size">File Size (bytes)</Label>
              <Input
                id="material_file_size"
                type="number"
                value={fileSize}
                onChange={(e) => setFileSize(e.target.value)}
                placeholder="1024000"
              />
            </div>
          </div>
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
