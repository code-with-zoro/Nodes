
"use client";

import React, { useState, useEffect, Suspense, useCallback } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useAuth } from '@/components/auth/auth-provider';
import type { User } from "@/types";
import { UserCog, Palette, Settings as SettingsIcon, Heart, ShieldBan, ShieldCheck } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter, useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useToast } from '@/hooks/use-toast';

const AppearanceForm = dynamic(() => import('@/components/settings/appearance-form').then(mod => mod.AppearanceForm));
const ProfileForm = dynamic(() => import('@/components/profile/profile-form').then(mod => mod.ProfileForm));
const LikedPostsList = dynamic(() => import('@/components/settings/liked-posts-list').then(mod => mod.LikedPostsList));
const BlockedAccountsList = dynamic(() => import('@/components/settings/blocked-accounts-list').then(mod => mod.BlockedAccountsList));
const VerificationForm = dynamic(() => import('@/components/settings/verification-form').then(mod => mod.VerificationForm));

function SettingsContentSkeleton() {
  return (
    <Card className="shadow-md">
      <CardHeader>
        <Skeleton className="h-7 w-48 mb-2 rounded-md" />
        <Skeleton className="h-5 w-64 rounded-md" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-40 w-full rounded-md" />
      </CardContent>
    </Card>
  );
}

function SettingsPageContent() {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const initialTab = searchParams.get('tab') || 'profile';

  const [activeTab, setActiveTab] = useState(initialTab);
  
  const handleProfileUpdateSuccess = useCallback(() => {
    toast({
      title: "Profile Updated!",
      description: "Your profile information has been saved.",
    });
  }, [toast]);


  useEffect(() => {
    const tabFromUrl = searchParams.get('tab') || 'profile';
    if (tabFromUrl && tabFromUrl !== activeTab) {
      setActiveTab(tabFromUrl);
    }
  }, [searchParams, activeTab]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    router.push(`/settings?tab=${value}`, { scroll: false });
  };

  if (authLoading && !user) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center mb-8">
          <Skeleton className="h-8 w-8 mr-2 rounded-md" />
          <Skeleton className="h-9 w-32 rounded-md" />
        </div>
        <Skeleton className="h-12 w-full rounded-md mb-6" />
        <SettingsContentSkeleton />
      </div>
    );
  }
  
  if (!user && !authLoading) {
      return <div className="max-w-3xl mx-auto text-center"><p>Please sign in to view settings.</p></div>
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

        <Suspense fallback={<SettingsContentSkeleton />}>
          <TabsContent value="profile" className="mt-6">
            {activeTab === 'profile' && user && (
              <Card className="shadow-md">
                <CardHeader>
                  <CardTitle>Profile Settings</CardTitle>
                  <CardDescription>Manage your personal information and preferences.</CardDescription>
                </CardHeader>
                <CardContent>
                  <ProfileForm user={user} onUpdateSuccess={handleProfileUpdateSuccess} />
                </CardContent>
              </Card>
            )}
          </TabsContent>
          <TabsContent value="appearance" className="mt-6">
            {activeTab === 'appearance' && (
              <Card className="shadow-md">
                <CardHeader>
                  <CardTitle>Appearance Settings</CardTitle>
                  <CardDescription>Customize the look and feel of the application.</CardDescription>
                </CardHeader>
                <CardContent>
                  <AppearanceForm />
                </CardContent>
              </Card>
            )}
          </TabsContent>
          <TabsContent value="liked-posts" className="mt-6">
            {activeTab === 'liked-posts' && user && (
              <Card className="shadow-md">
                <CardHeader>
                  <CardTitle>Liked Posts</CardTitle>
                  <CardDescription>Manage posts you have liked.</CardDescription>
                </CardHeader>
                <CardContent>
                  <LikedPostsList userId={user.id}/>
                </CardContent>
              </Card>
            )}
          </TabsContent>
          <TabsContent value="blocked-accounts" className="mt-6">
            {activeTab === 'blocked-accounts' && user && (
              <Card className="shadow-md">
                <CardHeader>
                  <CardTitle>Blocked Accounts</CardTitle>
                  <CardDescription>Manage accounts you have blocked. Blocked users will not be able to interact with you, and you will not see their content.</CardDescription>
                </CardHeader>
                <CardContent>
                  <BlockedAccountsList userId={user.id}/>
                </CardContent>
              </Card>
            )}
          </TabsContent>
          <TabsContent value="verification" className="mt-6">
            {activeTab === 'verification' && (
              <Card className="shadow-md">
                <CardHeader>
                  <CardTitle>Account Verification</CardTitle>
                  <CardDescription>Verify your identity to build trust within the community.</CardDescription>
                </CardHeader>
                <CardContent>
                  <VerificationForm />
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Suspense>
      </Tabs>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<SettingsContentSkeleton />}>
      <SettingsPageContent />
    </Suspense>
  );
}
