
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { PostCard } from '@/components/feed/post-card';
import type { Post } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import { BookmarkX, Info, Bookmark } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase/client';
import { collection, query, getDocs, doc, orderBy } from 'firebase/firestore';

interface SavedPostsListProps {
  userId: string;
}

export function SavedPostsList({ userId }: SavedPostsListProps) {
  const { user: currentUser } = useAuth();
  const [savedPosts, setSavedPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchSavedPosts = useCallback(async () => {
    if (!currentUser || currentUser.id !== userId) {
      setIsLoading(false);
      setSavedPosts([]);
      return;
    }
    setIsLoading(true);

    try {
      const savedPostsRef = collection(db, 'users', currentUser.id, 'savedPosts');
      const q = query(savedPostsRef, orderBy('timestamp', 'desc'));
      const querySnapshot = await getDocs(q);
      const savedPostIds = querySnapshot.docs.map(doc => doc.data().postId as string);

      if (savedPostIds.length === 0) {
        setSavedPosts([]);
        setIsLoading(false);
        return;
      }
      
      // Fetch details for each saved post
      const postPromises = savedPostIds.map(postId => getDocs(doc(db, 'posts', postId)));
      const postDocs = await Promise.all(postPromises);
      
      const postsDetails = postDocs
        .filter(docSnap => docSnap.exists())
        .map(docSnap => ({ 
            id: docSnap.id, 
            ...docSnap.data(),
            timestamp: (docSnap.data().timestamp as any)?.toDate().toISOString() || new Date().toISOString()
        } as Post));

      setSavedPosts(postsDetails);
    } catch (error) {
      console.error("Error fetching saved posts:", error);
      toast({ title: "Error", description: "Could not load saved posts.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  }, [currentUser, userId, toast]);

  useEffect(() => {
    fetchSavedPosts();
  }, [fetchSavedPosts]);


  if (isLoading) {
    return (
      <div className="space-y-6">
        {[...Array(2)].map((_, i) => (
          <PostCardSkeleton key={`saved-skel-${i}`} />
        ))}
      </div>
    );
  }

  if (!currentUser || currentUser.id !== userId) {
    return (
      <div className="text-center py-10 flex flex-col items-center gap-4">
        <Info className="mx-auto h-16 w-16 text-muted-foreground opacity-50" />
        <p className="text-muted-foreground text-lg">You can only view your own saved posts.</p>
      </div>
    );
  }

  if (savedPosts.length === 0) {
    return (
      <div className="text-center py-10 flex flex-col items-center gap-4">
        <BookmarkX className="mx-auto h-16 w-16 text-muted-foreground opacity-50" />
        <p className="text-xl font-semibold text-foreground">No Saved Posts</p>
        <p className="text-muted-foreground max-w-md">
          You haven&apos;t saved any posts yet. Look for the bookmark icon <Bookmark className="inline-block h-4 w-4 text-primary" /> on posts to save them for later!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {savedPosts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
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
