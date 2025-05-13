

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AppearanceForm } from "@/components/settings/appearance-form";
import { ProfileForm } from "@/components/profile/profile-form";
import { LikedPostsList } from "@/components/settings/liked-posts-list"; // Added import
import { mockCurrentUser } from "@/lib/mock-data";
import type { User } from "@/types";
import { UserCog, Palette, Settings as SettingsIcon, Heart, ShieldBan } from 'lucide-react';

// Simulate fetching current user data (similar to profile page)
async function getCurrentUser(): Promise<User> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockCurrentUser);
    }, 100); // Short delay
  });
}

export default async function SettingsPage() {
  const user = await getCurrentUser();

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-foreground flex items-center">
        <SettingsIcon className="w-8 h-8 mr-2 text-primary" />
        Settings
      </h1>
      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="profile">
            <UserCog className="w-5 h-5 mr-2" /> Profile
          </TabsTrigger>
          <TabsTrigger value="appearance">
            <Palette className="w-5 h-5 mr-2" /> Appearance
          </TabsTrigger>
          <TabsTrigger value="liked-posts">
            <Heart className="w-5 h-5 mr-2" /> Liked Posts
          </TabsTrigger>
          <TabsTrigger value="blocked-accounts">
            <ShieldBan className="w-5 h-5 mr-2" /> Blocked
          </TabsTrigger>
        </TabsList>
        <TabsContent value="profile" className="mt-6">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Profile Settings</CardTitle>
              <CardDescription>Manage your personal information and preferences.</CardDescription>
            </CardHeader>
            <CardContent>
              <ProfileForm user={user} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="appearance" className="mt-6">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Appearance Settings</CardTitle>
              <CardDescription>Customize the look and feel of the application.</CardDescription>
            </CardHeader>
            <CardContent>
              <AppearanceForm />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="liked-posts" className="mt-6">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Liked Posts</CardTitle>
              <CardDescription>Manage posts you have liked.</CardDescription>
            </CardHeader>
            <CardContent>
              {/* Replace placeholder with LikedPostsList component */}
              <LikedPostsList />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="blocked-accounts" className="mt-6">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Blocked Accounts</CardTitle>
              <CardDescription>Manage accounts you have blocked.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">A list of accounts you have blocked will appear here. This feature is under development.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

