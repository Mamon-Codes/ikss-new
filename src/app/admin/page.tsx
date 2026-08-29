import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminPage() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>System Overview</CardTitle>
          <CardDescription>
            High-level metrics for IKSS admins.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">Everything is operational</div>
          <p className="text-sm text-muted-foreground mt-2">
            This protected route is restricted to users with the ADMIN role.
          </p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Total Users</CardTitle>
          <CardDescription>
            Registered members of IKSS.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-4xl font-bold">12</div>
          <p className="text-sm text-muted-foreground mt-1">
            +2 since last week
          </p>
        </CardContent>
      </Card>
    </div>
  );
}