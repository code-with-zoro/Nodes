
"use client"; 

import React, { useState, useEffect, useCallback } from 'react';
import { PostCard } from '@/components/feed/post-card';
import type { Post } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Compass } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';

// Simulate fetching posts from non-friends.
async function getDiscoverablePosts(currentUserId?: string | null, blockedUserIds?: string[]): Promise<Post[]> {
  const { mockPosts, mockChats, mockUsers } = await import('@/lib/mock-data');
  return new Promise((resolve) => {
    setTimeout(() => {
      let discoverPosts = [...mockPosts];

      // 1. Filter out posts from the current user
      if (currentUserId) {
        discoverPosts = discoverPosts.filter(post => post.userId !== currentUserId);
      }
      
      // 2. Filter out posts from blocked users
      if (blockedUserIds && blockedUserIds.length > 0) {
        discoverPosts = discoverPosts.filter(post => !blockedUserIds.includes(post.userId));
      }

      // 3. Filter out posts from friends (connected users)
      if (currentUserId) {
        const friendIds = new Set<string>();
        mockChats.forEach(chat => {
          if (chat.participantIds.includes(currentUserId)) {
            chat.participantIds.forEach(pId => {
              if (pId !== currentUserId) {
                friendIds.add(pId);
              }
            });
          }
        });
        discoverPosts = discoverPosts.filter(post => !friendIds.has(post.userId));
      }
      
      discoverPosts = discoverPosts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      resolve(discoverPosts);
    }, 700);
  });
}

export default function DiscoverPage() {
  const { user: currentUser } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [blockedIds, setBlockedIds] = useState<string[]>([]);

  const fetchBlockedIds = useCallback(() => {
    if (currentUser) {
      const blockedKey = `blockedUsers_${currentUser.id}`;
      const storedBlockedIds = JSON.parse(localStorage.getItem(blockedKey) || '[]');
      setBlockedIds(storedBlockedIds);
    } else {
      setBlockedIds([]);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchBlockedIds();
  }, [fetchBlockedIds]);

  const fetchPosts = useCallback(async () => {
    setIsLoading(true);
    // Ensure blockedIds are up-to-date before fetching
    let currentBlockedIds = blockedIds;
    if (currentUser) { // Re-fetch blocked IDs in case they changed right before this call
        const blockedKey = `blockedUsers_${currentUser.id}`;
        currentBlockedIds = JSON.parse(localStorage.getItem(blockedKey) || '[]');
    }
    const fetchedPosts = await getDiscoverablePosts(currentUser?.id, currentBlockedIds);
    setPosts(fetchedPosts);
    setIsLoading(false);
  }, [currentUser?.id, blockedIds]); // Depends on blockedIds

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]); 

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (currentUser && event.key === `blockedUsers_${currentUser.id}`) {
        fetchBlockedIds(); // Update blockedIds state, which triggers fetchPosts
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [currentUser, fetchBlockedIds]);


  return (
    <div className="container mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-foreground flex items-center">
        <Compass className="w-8 h-8 mr-2 text-primary" />
        Discover Posts
      </h1>
      
      {isLoading ? (
        <div className="max-w-2xl mx-auto space-y-6">
          {[...Array(3)].map((_, i) => (
            <PostCardSkeleton key={i} />
          ))}
        </div>
      ) : posts.length > 0 ? (
        <div className="max-w-2xl mx-auto space-y-6">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <p className="text-center text-muted-foreground py-10">
          No new posts to discover from users you aren't connected with or have blocked.
        </p>
      )}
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
  )
}
