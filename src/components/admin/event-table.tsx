'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { toggleEventPublished, deleteEvent } from '@/actions/events';
import type { Event } from '@/types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { Pencil, Trash2, Calendar } from 'lucide-react';

type EventTableProps = {
  events: Event[];
};

const eventTypeLabels: Record<string, string> = {
  WEEKLY: 'Weekly',
  MONTHLY: 'Monthly',
  SEASONAL: 'Seasonal',
  SPECIAL: 'Special',
  WORKSHOP: 'Workshop',
  DAHWAH: 'Dawah',
  SOCIAL: 'Social',
  OTHER: 'Other',
};

function formatDate(dateStr: string | null): string {
  if (!dateStr) return 'TBA';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function EventTable({ events }: EventTableProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  function handleTogglePublished(id: string, published: boolean) {
    startTransition(async () => {
      await toggleEventPublished(id, published);
      router.refresh();
    });
  }

  function handleDelete(id: string) {
    setDeletingId(null);
    startTransition(async () => {
      await deleteEvent(id);
      router.refresh();
    });
  }

  if (events.length === 0) {
    return (
      <div className="text-muted-foreground rounded-lg border px-8 py-16 text-center">
        No events yet. Create your first event to get started.
      </div>
    );
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Title</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Location</TableHead>
            <TableHead className="w-24">Status</TableHead>
            <TableHead className="w-32 text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {events.map((event) => (
            <TableRow key={event.id}>
              <TableCell className="font-medium">{event.title}</TableCell>
              <TableCell>
                <Badge variant="outline">
                  {eventTypeLabels[event.event_type] || event.event_type}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="text-muted-foreground flex items-center gap-1.5 text-sm">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDate(event.start_at)}
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground text-sm">
                {event.location || '—'}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={event.published}
                    onCheckedChange={(checked: boolean) =>
                      handleTogglePublished(event.id, checked)
                    }
                    disabled={isPending}
                    aria-label={`Toggle published for ${event.title}`}
                  />
                  <Badge variant={event.published ? 'default' : 'secondary'}>
                    {event.published ? 'Live' : 'Draft'}
                  </Badge>
                </div>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <Button variant="ghost" size="icon" asChild>
                    <Link href={`/admin/events/${event.id}/edit`}>
                      <Pencil className="h-4 w-4" />
                      <span className="sr-only">Edit</span>
                    </Link>
                  </Button>

                  <Dialog
                    open={deletingId === event.id}
                    onOpenChange={(open) =>
                      setDeletingId(open ? event.id : null)
                    }
                  >
                    <DialogTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <Trash2 className="text-destructive h-4 w-4" />
                        <span className="sr-only">Delete</span>
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Delete Event</DialogTitle>
                        <DialogDescription>
                          Are you sure you want to delete &ldquo;
                          {event.title}&rdquo;? This action cannot be undone.
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <Button
                          variant="outline"
                          onClick={() => setDeletingId(null)}
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={() => handleDelete(event.id)}
                          disabled={isPending}
                        >
                          {isPending ? 'Deleting...' : 'Delete'}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
