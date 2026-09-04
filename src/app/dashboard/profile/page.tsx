import { getUserProfile } from '@/lib/auth';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { User, Mail, Shield, Calendar } from 'lucide-react';

export default async function ProfilePage() {
  const profile = await getUserProfile();

  if (!profile) {
    return (
      <div className="text-muted-foreground text-sm">
        Profile not found. Please try logging in again.
      </div>
    );
  }

  const initials = (profile.full_name || profile.email)
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Your personal information from your Google account.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage
                src={profile.avatar_url || ''}
                alt={profile.full_name || 'User'}
              />
              <AvatarFallback className="bg-primary-muted text-primary text-lg font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-xl">
                {profile.full_name || 'No name set'}
              </CardTitle>
              <CardDescription>{profile.email}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="border-border flex items-center gap-3 rounded-lg border p-3">
              <User className="text-muted-foreground h-5 w-5" />
              <div>
                <p className="text-muted-foreground text-xs">Full Name</p>
                <p className="text-sm font-medium">
                  {profile.full_name || 'Not set'}
                </p>
              </div>
            </div>

            <div className="border-border flex items-center gap-3 rounded-lg border p-3">
              <Mail className="text-muted-foreground h-5 w-5" />
              <div>
                <p className="text-muted-foreground text-xs">Email</p>
                <p className="truncate text-sm font-medium">{profile.email}</p>
              </div>
            </div>

            <div className="border-border flex items-center gap-3 rounded-lg border p-3">
              <Shield className="text-muted-foreground h-5 w-5" />
              <div>
                <p className="text-muted-foreground text-xs">Role</p>
                <Badge variant="outline">{profile.role}</Badge>
              </div>
            </div>

            <div className="border-border flex items-center gap-3 rounded-lg border p-3">
              <Calendar className="text-muted-foreground h-5 w-5" />
              <div>
                <p className="text-muted-foreground text-xs">Member Since</p>
                <p className="text-sm font-medium">
                  {new Date(profile.created_at).toLocaleDateString('en-BD', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-3">
            <p className="text-xs text-blue-700">
              <strong>Note:</strong> Your profile information is synced from
              your Google account. To update your name or avatar, please update
              your Google account settings.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
