
"use client"; // Make this a client component to use hooks like useAuth and manage client-side state

import React, { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AppearanceForm } from "@/components/settings/appearance-form";
import { ProfileForm } from "@/components/profile/profile-form";
import { LikedPostsList } from "@/components/settings/liked-posts-list";
import { BlockedAccountsList } from "@/components/settings/blocked-accounts-list"; // Import new component
import { VerificationForm } from '@/components/settings/verification-form'; // Import new component
import { useAuth } from '@/components/auth/auth-provider';
import type { User } from "@/types";
import { UserCog, Palette, Settings as SettingsIcon, Heart, ShieldBan, ShieldCheck } from 'lucide-react'; // Added ShieldCheck
import { Skeleton } from '@/components/ui/skeleton'; // For loading state
import { useSearchParams, useRouter } from 'next/navigation';


export default function SettingsPage() {
  const { user, loading: authLoading } = useAuth();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialTab = searchParams.get('tab') || "profile";
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    if (user) {
      setCurrentUser(user as User); 
    }
  }, [user]);

  useEffect(() => {
    // Sync activeTab state with URL param if it changes externally or on initial load
    const tabFromUrl = searchParams.get('tab');
    if (tabFromUrl && tabFromUrl !== activeTab) {
      setActiveTab(tabFromUrl);
    }
  }, [searchParams, activeTab]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    router.push(`/settings?tab=${value}`, { scroll: false }); // Update URL without full page reload
  };

  if (authLoading || !currentUser) {
    // Allow unauthenticated access to verification tab for demo purposes to see the form
    if (initialTab !== 'verification' || authLoading) {
        return (
        <div className="max-w-3xl mx-auto">
            <div className="flex items-center mb-8">
            <Skeleton className="h-8 w-8 mr-2 rounded-md" />
            <Skeleton className="h-9 w-32 rounded-md" />
            </div>
            <Skeleton className="h-12 w-full rounded-md mb-6" /> {/* TabsList Skeleton */}
            <Card className="shadow-md">
            <CardHeader>
                <Skeleton className="h-7 w-48 mb-2 rounded-md" />
                <Skeleton className="h-5 w-64 rounded-md" />
            </CardHeader>
            <CardContent>
                <Skeleton className="h-40 w-full rounded-md" />
            </CardContent>
            </Card>
        </div>
        );
    }
  }


  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-foreground flex items-center">
        <SettingsIcon className="w-8 h-8 mr-2 text-primary" />
        Settings
      </h1>
      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5">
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
          <TabsTrigger value="verification">
            <ShieldCheck className="w-5 h-5 mr-2" /> Verification
          </TabsTrigger>
        </TabsList>
        <TabsContent value="profile" className="mt-6">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Profile Settings</CardTitle>
              <CardDescription>Manage your personal information and preferences.</CardDescription>
            </CardHeader>
            <CardContent>
              {currentUser ? <ProfileForm user={currentUser} /> : <p>Loading profile...</p>}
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
              <LikedPostsList />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="blocked-accounts" className="mt-6">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Blocked Accounts</CardTitle>
              <CardDescription>Manage accounts you have blocked. Blocked users will not be able to interact with you, and you will not see their content.</CardDescription>
            </CardHeader>
            <CardContent>
              <BlockedAccountsList />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="verification" className="mt-6">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Account Verification</CardTitle>
              <CardDescription>Verify your identity to build trust within the community.</CardDescription>
            </CardHeader>
            <CardContent>
              <VerificationForm />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
