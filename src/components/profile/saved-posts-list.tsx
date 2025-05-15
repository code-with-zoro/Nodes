
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { PostCard } from '@/components/feed/post-card';
import { mockPosts } from '@/lib/mock-data';
import type { Post } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import { BookmarkX, Info } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';
import { useToast } from '@/hooks/use-toast';

interface SavedPostsListProps {
  userId: string;
}

export function SavedPostsList({ userId }: SavedPostsListProps) {
  const { user: currentUser } = useAuth();
  const [savedPosts, setSavedPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchSavedPosts = useCallback(() => {
    if (!currentUser || currentUser.id !== userId) { 
      setIsLoading(false);
      setSavedPosts([]);
      return;
    }
    setIsLoading(true);
    
    setTimeout(() => { 
      try {
        const savedPostsStorageKey = `savedPosts_${currentUser.id}`;
        const savedPostIds: string[] = JSON.parse(localStorage.getItem(savedPostsStorageKey) || '[]');
        
        const postsDetails = mockPosts
          .filter(post => savedPostIds.includes(post.id))
          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()); 
        
        setSavedPosts(postsDetails);
      } catch (error) {
        console.error("Error fetching saved posts from localStorage:", error);
        toast({ title: "Error", description: "Could not load saved posts.", variant: "destructive" });
      } finally {
        setIsLoading(false);
      }
    }, 300);
  }, [currentUser, userId, toast]);

  useEffect(() => {
    fetchSavedPosts();

    const handleStorageChange = (event: StorageEvent) => {
      if (currentUser && event.key === `savedPosts_${currentUser.id}`) {
        fetchSavedPosts();
      }
    };
    
    const handleSavedPostsChanged = () => {
      fetchSavedPosts();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('savedPostsChanged', handleSavedPostsChanged);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('savedPostsChanged', handleSavedPostsChanged);
    };
  }, [fetchSavedPosts, currentUser]);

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
