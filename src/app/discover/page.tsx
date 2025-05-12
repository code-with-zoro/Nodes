
"use client"; 

import React, { useState, useEffect, useCallback } from 'react';
import { PostCard } from '@/components/feed/post-card';
import { mockPosts, mockCurrentUser } from '@/lib/mock-data';
import type { Post } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Compass } from 'lucide-react';

// Simulate fetching posts from non-friends.
async function getDiscoverablePosts(): Promise<Post[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Filter out posts from the current user and sort by timestamp
      const discoverPosts = mockPosts
        .filter(post => post.userId !== mockCurrentUser.id)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      resolve(discoverPosts);
    }, 700); // Simulate network delay
  });
}

export default function DiscoverPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPosts = useCallback(async () => {
    setIsLoading(true);
    const fetchedPosts = await getDiscoverablePosts();
    setPosts(fetchedPosts);
    setIsLoading(false);
  }, []);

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
          No new posts to discover at the moment.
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
