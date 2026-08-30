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
import { toggleActivityPublished, deleteActivity } from '@/actions/activities';
import type { Activity } from '@/types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { Pencil, Trash2, GripVertical } from 'lucide-react';

type ActivityTableProps = {
  activities: Activity[];
};

export function ActivityTable({ activities }: ActivityTableProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  function handleTogglePublished(id: string, published: boolean) {
    startTransition(async () => {
      await toggleActivityPublished(id, published);
      router.refresh();
    });
  }

  function handleDelete(id: string) {
    setDeletingId(null);
    startTransition(async () => {
      await deleteActivity(id);
      router.refresh();
    });
  }

  if (activities.length === 0) {
    return (
      <div className="text-muted-foreground rounded-lg border px-8 py-16 text-center">
        No activities yet. Create your first activity to get started.
      </div>
    );
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">#</TableHead>
            <TableHead>Title</TableHead>
            <TableHead>Slug</TableHead>
            <TableHead className="w-24">Status</TableHead>
            <TableHead className="w-24">Order</TableHead>
            <TableHead className="w-32 text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {activities.map((activity) => (
            <TableRow key={activity.id}>
              <TableCell className="text-muted-foreground">
                <GripVertical className="h-4 w-4" />
              </TableCell>
              <TableCell className="font-medium">{activity.title}</TableCell>
              <TableCell className="text-muted-foreground text-sm">
                {activity.slug}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={activity.published}
                    onCheckedChange={(checked: boolean) =>
                      handleTogglePublished(activity.id, checked)
                    }
                    disabled={isPending}
                    aria-label={`Toggle published for ${activity.title}`}
                  />
                  <Badge variant={activity.published ? 'default' : 'secondary'}>
                    {activity.published ? 'Live' : 'Draft'}
                  </Badge>
                </div>
              </TableCell>
              <TableCell className="text-sm">
                {activity.display_order}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <Button variant="ghost" size="icon" asChild>
                    <Link href={`/admin/activities/${activity.id}/edit`}>
                      <Pencil className="h-4 w-4" />
                      <span className="sr-only">Edit</span>
                    </Link>
                  </Button>

                  <Dialog
                    open={deletingId === activity.id}
                    onOpenChange={(open) =>
                      setDeletingId(open ? activity.id : null)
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
                        <DialogTitle>Delete Activity</DialogTitle>
                        <DialogDescription>
                          Are you sure you want to delete &ldquo;
                          {activity.title}&rdquo; ? This action cannot be
                          undone.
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
                          onClick={() => handleDelete(activity.id)}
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
