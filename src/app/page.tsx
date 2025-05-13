
"use client"; 

import React, { useState, useEffect, useCallback } from 'react';
import { PostCard } from '@/components/feed/post-card';
import { mockPosts as initialMockPosts, mockCurrentUser as staticMockCurrentUser } from '@/lib/mock-data'; 
import type { Post } from '@/types';
import { useAuth } from '@/components/auth/auth-provider';
import { Skeleton } from '@/components/ui/skeleton';

async function getPosts(currentUserId?: string | null, blockedUserIds?: string[]): Promise<Post[]> {
  // Directly use the potentially mutated mockPosts from the module
  const { mockPosts } = await import('@/lib/mock-data'); 
  return new Promise((resolve) => {
    setTimeout(() => {
      let postsToDisplay = [...mockPosts]; // Use the current state of mockPosts
      if (blockedUserIds && blockedUserIds.length > 0) {
        postsToDisplay = postsToDisplay.filter(post => !blockedUserIds.includes(post.userId));
      }
      resolve(postsToDisplay.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
    }, 100); // Reduced delay for faster updates
  });
}

export default function HomePage() {
  const { user: currentUser } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [blockedIds, setBlockedIds] = useState<string[]>([]);

  useEffect(() => {
    if (currentUser) {
      const blockedKey = `blockedUsers_${currentUser.id}`;
      const storedBlockedIds = JSON.parse(localStorage.getItem(blockedKey) || '[]');
      setBlockedIds(storedBlockedIds);
    } else {
      setBlockedIds([]);
    }
  }, [currentUser]);

  const fetchPosts = useCallback(async () => {
    setIsLoading(true);
    const fetchedPosts = await getPosts(currentUser?.id, blockedIds);
    setPosts(fetchedPosts);
    setIsLoading(false);
  }, [currentUser?.id, blockedIds]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]); 

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (currentUser && event.key === `blockedUsers_${currentUser.id}`) {
        const updatedBlockedIds = JSON.parse(localStorage.getItem(`blockedUsers_${currentUser.id}`) || '[]');
        setBlockedIds(updatedBlockedIds);
        // fetchPosts will be re-triggered due to blockedIds dependency change
      }
    };

    const handleMockPostsUpdated = () => {
        fetchPosts();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('mockPostsUpdated', handleMockPostsUpdated);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('mockPostsUpdated', handleMockPostsUpdated);
    };
  }, [currentUser, fetchPosts]);


  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-foreground">Home</h1>
        <div className="space-y-6">
          {[...Array(3)].map((_, i) => <PostCardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-foreground">Home</h1>
      <div className="space-y-6">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
        {posts.length === 0 && (
          <p className="text-center text-muted-foreground">No posts yet, or all posts are from users you've blocked. Be the first to share something!</p>
        )}
      </div>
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

