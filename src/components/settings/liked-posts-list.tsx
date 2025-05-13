
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { PostCard } from '@/components/feed/post-card';
import { mockPosts, mockCurrentUser } from '@/lib/mock-data'; // Using mockCurrentUser for now
import type { Post } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import { HeartCrack } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';

export function LikedPostsList() {
  const { user: currentUser } = useAuth();
  const [likedPosts, setLikedPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchLikedPosts = useCallback(() => {
    if (!currentUser) {
      setIsLoading(false);
      setLikedPosts([]);
      return;
    }
    setIsLoading(true);
    // Simulate API delay for fetching liked posts
    setTimeout(() => {
      const likedPostsStorageKey = `likedPosts_${currentUser.id}`;
      const likedPostIds: string[] = JSON.parse(localStorage.getItem(likedPostsStorageKey) || '[]');
      
      const postsDetails = mockPosts
        .filter(post => likedPostIds.includes(post.id))
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()); // Show newest liked first
      
      setLikedPosts(postsDetails);
      setIsLoading(false);
    }, 500);
  }, [currentUser]);

  useEffect(() => {
    fetchLikedPosts();
    
    // Add event listener to update if likes change in another tab/component
    const handleStorageChange = (event: StorageEvent) => {
      if (currentUser && event.key === `likedPosts_${currentUser.id}`) {
        fetchLikedPosts();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };

  }, [fetchLikedPosts, currentUser]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        {[...Array(3)].map((_, i) => (
          <PostCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!currentUser) {
    return <p className="text-muted-foreground text-center py-6">Please sign in to see your liked posts.</p>;
  }

  if (likedPosts.length === 0) {
    return (
      <div className="text-center py-10">
        <HeartCrack className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
        <p className="text-xl font-semibold text-foreground">No Liked Posts Yet</p>
        <p className="text-muted-foreground">You haven't liked any posts. Go explore and spread some love!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {likedPosts.map((post) => (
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
