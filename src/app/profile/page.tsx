
"use client";

import React, { useState, useEffect } from 'react';
import { UserProfileCard } from '@/components/profile/user-profile-card';
// import { ProfileForm } from '@/components/profile/profile-form'; // Lazy loaded
// import { UserPostsList } from '@/components/profile/user-posts-list'; // Lazy loaded
// import { SavedPostsList } from '@/components/profile/saved-posts-list'; // Lazy loaded
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { User } from '@/types';
import { ChevronDown, UserCircle, Edit3, ListChecks, Settings, Users, CalendarDays, Bookmark } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/auth-provider';
import dynamic from 'next/dynamic';

const ProfileForm = dynamic(() => import('@/components/profile/profile-form').then(mod => mod.ProfileForm));
const UserPostsList = dynamic(() => import('@/components/profile/user-posts-list').then(mod => mod.UserPostsList));
const SavedPostsList = dynamic(() => import('@/components/profile/saved-posts-list').then(mod => mod.SavedPostsList));

type ProfileSection = "view" | "edit" | "posts" | "saved" | "communities" | "meetups";

export default function ProfilePage() {
  const { user: authUser, loading: authLoading } = useAuth();
  const [activeSection, setActiveSection] = useState<ProfileSection>("view");
  const router = useRouter();

  const sectionTitles: Record<ProfileSection, string> = {
    view: "My Profile",
    edit: "Edit Profile",
    posts: "My Posts",
    saved: "Saved Posts",
    communities: "My Communities",
    meetups: "My Meetups"
  };

  if (authLoading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-10 w-40" />
        </div>
        <CardSkeleton />
      </div>
    );
  }

  if (!authUser) {
    return <div className="text-center p-10">Please sign in to view your profile.</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <h1 className="text-3xl font-bold text-foreground">{sectionTitles[activeSection]}</h1>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="w-full sm:w-auto shadow-sm">
              Profile Options <ChevronDown className="ml-2 h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Manage Profile</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setActiveSection("view")} className={activeSection === 'view' ? 'bg-muted' : ''}>
              <UserCircle className="mr-2 h-4 w-4" />
              View Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setActiveSection("edit")} className={activeSection === 'edit' ? 'bg-muted' : ''}>
              <Edit3 className="mr-2 h-4 w-4" />
              Edit Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setActiveSection("posts")} className={activeSection === 'posts' ? 'bg-muted' : ''}>
              <ListChecks className="mr-2 h-4 w-4" />
              Manage My Posts
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setActiveSection("saved")} className={activeSection === 'saved' ? 'bg-muted' : ''}>
              <Bookmark className="mr-2 h-4 w-4" />
              Saved Posts
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setActiveSection("communities")} className={activeSection === 'communities' ? 'bg-muted' : ''}>
              <Users className="mr-2 h-4 w-4" />
              My Communities
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setActiveSection("meetups")} className={activeSection === 'meetups' ? 'bg-muted' : ''}>
              <CalendarDays className="mr-2 h-4 w-4" />
              My Meetups
            </DropdownMenuItem>
             <DropdownMenuSeparator />
             <DropdownMenuItem onClick={() => router.push('/settings')}>
                <Settings className="mr-2 h-4 w-4" />
                Settings
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {activeSection === "view" && <UserProfileCard user={authUser} isPageContext={true} />}

      {activeSection === "edit" && (
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Edit Your Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <ProfileForm user={authUser} />
          </CardContent>
        </Card>
      )}

      {activeSection === "posts" && (
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Manage Your Posts</CardTitle>
          </CardHeader>
          <CardContent>
            <UserPostsList userId={authUser.id} />
          </CardContent>
        </Card>
      )}

      {activeSection === "saved" && (
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Saved Posts</CardTitle>
            <CardDescription>View and manage posts you have saved.</CardDescription>
          </CardHeader>
          <CardContent>
            <SavedPostsList userId={authUser.id} />
          </CardContent>
        </Card>
      )}

      {activeSection === "communities" && (
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>My Communities</CardTitle>
            <CardDescription>Communities you have created or are a part of.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Your created and joined communities will appear here. (Coming Soon)</p>
          </CardContent>
        </Card>
      )}

      {activeSection === "meetups" && (
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>My Meetups</CardTitle>
            <CardDescription>Meetups you have organized or are attending.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Your organized and rsvp'd meetups will appear here. (Coming Soon)</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function CardSkeleton() {
  return (
    <Card>
      <CardHeader className="flex flex-col items-center text-center p-6">
        <Skeleton className="h-24 w-24 rounded-full mb-4" />
        <Skeleton className="h-7 w-48 mb-2" />
        <Skeleton className="h-5 w-64 mb-1" />
        <Skeleton className="h-4 w-32" />
      </CardHeader>
      <CardContent className="space-y-6 p-6">
        <div>
          <Skeleton className="h-5 w-20 mb-2" />
          <Skeleton className="h-4 w-full mb-1" />
          <Skeleton className="h-4 w-3/4" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-start gap-2">
              <Skeleton className="h-5 w-5 rounded-full" />
              <Skeleton className="h-5 w-3/4" />
            </div>
          ))}
        </div>
        <div>
          <Skeleton className="h-5 w-24 mb-3" />
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
