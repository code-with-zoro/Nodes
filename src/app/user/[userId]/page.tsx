
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { UserProfileCard } from '@/components/profile/user-profile-card';
import { PostCard } from '@/components/feed/post-card';
import { mockUsers, mockPosts } from '@/lib/mock-data';
import type { User, Post } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertTriangle, ArrowLeft, ListChecks, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { useAuth } from '@/components/auth/auth-provider';

async function getUserById(userId: string): Promise<User | undefined> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockUsers.find(user => user.id === userId));
    }, 300);
  });
}

async function getUserPosts(userId: string, blockedUserIds: string[]): Promise<Post[]> {
  // If the profile owner is in the blocked list, we shouldn't fetch their posts.
  // However, this function is for fetching *their* posts, not for filtering *other* users' posts.
  // The decision to show posts or not should be at a higher level if the *viewed user* is blocked.
  return new Promise((resolve) => {
    setTimeout(() => {
      const userPosts = mockPosts
        .filter(post => post.userId === userId)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      resolve(userPosts);
    }, 500);
  });
}

export default function UserProfilePage() {
  const router = useRouter();
  const paramsFromHook = useParams();
  const plainParams = { ...paramsFromHook };
  const userId = plainParams.userId as string;
  const { user: currentUser } = useAuth();

  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [isLoadingPosts, setIsLoadingPosts] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isTargetUserBlockedByCurrentUser, setIsTargetUserBlockedByCurrentUser] = useState(false);

  const getBlockedUsersForCurrentUser = useCallback((): string[] => {
    if (!currentUser) return [];
    const blockedKey = `blockedUsers_${currentUser.id}`;
    return JSON.parse(localStorage.getItem(blockedKey) || '[]');
  }, [currentUser]);

  useEffect(() => {
    if (currentUser && userId) {
      const blockedIds = getBlockedUsersForCurrentUser();
      setIsTargetUserBlockedByCurrentUser(blockedIds.includes(userId));
    }
  }, [currentUser, userId, getBlockedUsersForCurrentUser]);

  // Listener for storage changes to update blocked status
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (currentUser && event.key === `blockedUsers_${currentUser.id}`) {
        const updatedBlockedIds = JSON.parse(event.newValue || '[]');
        setIsTargetUserBlockedByCurrentUser(updatedBlockedIds.includes(userId));
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [currentUser, userId]);


  const fetchUserData = useCallback(async () => {
    if (!userId) {
      setError("User ID is missing from the URL.");
      setIsLoadingUser(false);
      setIsLoadingPosts(false);
      return;
    }

    setIsLoadingUser(true);
    setError(null);
    try {
      const fetchedUser = await getUserById(userId);
      if (fetchedUser) {
        setUser(fetchedUser);
      } else {
        setError("User not found.");
      }
    } catch (e) {
      setError("Failed to fetch user data.");
      console.error(e);
    } finally {
      setIsLoadingUser(false);
    }
  }, [userId]);

  const fetchUserPostsData = useCallback(async () => {
    if (!userId || isTargetUserBlockedByCurrentUser) { // Don't fetch posts if user is blocked
      setIsLoadingPosts(false);
      setPosts([]);
      return;
    }
    setIsLoadingPosts(true);
    try {
      const fetchedPosts = await getUserPosts(userId, []); // Pass empty array as we're fetching THIS user's posts
      setPosts(fetchedPosts);
    } catch (e) {
      console.error("Failed to fetch user posts:", e);
    } finally {
      setIsLoadingPosts(false);
    }
  }, [userId, isTargetUserBlockedByCurrentUser]);

  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  useEffect(() => {
    // Fetch posts only if user data is loaded and user is not blocked
    if (user && !isTargetUserBlockedByCurrentUser) {
      fetchUserPostsData();
    } else if (isTargetUserBlockedByCurrentUser) {
        setIsLoadingPosts(false); // Ensure loading state is off if posts aren't fetched
        setPosts([]);
    }
  }, [user, isTargetUserBlockedByCurrentUser, fetchUserPostsData]);


  if (isLoadingUser) {
    return (
      <div className="max-w-2xl mx-auto py-8">
        <div className="flex items-center mb-6">
          <Skeleton className="h-10 w-24" />
        </div>
        <PageSkeleton />
        <div className="mt-8">
          <Skeleton className="h-8 w-1/3 mb-4" />
          <PostCardSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto py-8 text-center">
        <Alert variant="destructive" className="mb-4 text-left">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button onClick={() => router.push('/')}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Go to Home
        </Button>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto py-8 text-center">
         <Alert variant="destructive" className="mb-4 text-left">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>User Not Found</AlertTitle>
          <AlertDescription>The requested user profile could not be loaded.</AlertDescription>
        </Alert>
        <Button onClick={() => router.push('/')}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Go to Home
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-8">
       <Button variant="outline" onClick={() => router.back()} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>
      <UserProfileCard user={user} isPageContext={true} />
      
      {!isTargetUserBlockedByCurrentUser && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold mb-6 text-foreground flex items-center">
            <ListChecks className="w-7 h-7 mr-2 text-primary" />
            {user.name.split(' ')[0]}'s Posts
          </h2>
          {isLoadingPosts ? (
            <div className="space-y-6">
              <PostCardSkeleton />
              <PostCardSkeleton />
            </div>
          ) : posts.length > 0 ? (
            <div className="space-y-6">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          ) : (
            <Card className="shadow-sm">
              <CardContent className="p-6 text-center text-muted-foreground">
                <ListChecks className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
                <p className="text-lg font-medium">No Posts Yet</p>
                <p>{user.name.split(' ')[0]} hasn't shared any posts.</p>
              </CardContent>
            </Card>
          )}
        </section>
      )}
    </div>
  );
}

function PageSkeleton() {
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

function PostCardSkeleton() {
  return (
    <div className="p-4 border rounded-lg shadow-sm bg-card">
      <div className="flex items-center gap-3 mb-4">
        <Skeleton className="h-10 w-10 rounded-full" />
        <div>
          <Skeleton className="h-4 w-24 mb-1" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
      <Skeleton className="h-4 w-full mb-2" />
      <Skeleton className="h-4 w-5/6 mb-4" />
      <div className="flex justify-between">
        <Skeleton className="h-8 w-20" />
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-8 w-16" />
      </div>
    </div>
  );
}

