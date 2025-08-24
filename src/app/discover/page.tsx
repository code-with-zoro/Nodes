
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { PostCard } from '@/components/feed/post-card';
import type { Post } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Compass } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';
import { db } from '@/lib/firebase/client';
import { collection, getDocs, query, where, orderBy, limit } from 'firebase/firestore';

async function getDiscoverablePosts(currentUserId?: string, blockedUserIds?: string[]): Promise<Post[]> {
  const postsRef = collection(db, 'posts');
  let q = query(postsRef, orderBy('timestamp', 'desc'), limit(50));

  // In a more scalable app, you'd filter out friends' posts too.
  // For now, we just filter out the current user's own posts and blocked users.
  
  const querySnapshot = await getDocs(q);
  const allPosts: Post[] = [];
  querySnapshot.forEach((doc) => {
    const data = doc.data();
    allPosts.push({ 
        id: doc.id, 
        ...data,
        timestamp: (data.timestamp as any)?.toDate().toISOString() || new Date().toISOString()
    } as Post);
  });
  
  let discoverPosts = allPosts;
  if (currentUserId) {
    discoverPosts = discoverPosts.filter(post => post.userId !== currentUserId);
  }
  if (blockedUserIds && blockedUserIds.length > 0) {
    discoverPosts = discoverPosts.filter(post => !blockedUserIds.includes(post.userId));
  }

  return discoverPosts;
}

export default function DiscoverPage() {
  const { user: currentUser } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [blockedIds, setBlockedIds] = useState<string[]>([]);

  const fetchBlockedIds = useCallback(async () => {
    if (currentUser) {
      const blockedRef = collection(db, 'users', currentUser.id, 'blocked');
      const snapshot = await getDocs(blockedRef);
      const ids = snapshot.docs.map(doc => doc.id);
      setBlockedIds(ids);
    } else {
      setBlockedIds([]);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchBlockedIds();
  }, [fetchBlockedIds]);

  const fetchPosts = useCallback(async () => {
    setIsLoading(true);
    const fetchedPosts = await getDiscoverablePosts(currentUser?.id, blockedIds);
    setPosts(fetchedPosts);
    setIsLoading(false);
  }, [currentUser?.id, blockedIds]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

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
