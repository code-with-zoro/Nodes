
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { PostCard } from '@/components/feed/post-card';
import type { Post } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import { HeartCrack } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';
import { db } from '@/lib/firebase/client';
import { collection, query, getDocs, doc, orderBy } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

interface LikedPostsListProps {
    userId: string;
}

export function LikedPostsList({ userId }: LikedPostsListProps) {
  const { user: currentUser } = useAuth();
  const [likedPosts, setLikedPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchLikedPosts = useCallback(async () => {
    if (!currentUser || currentUser.id !== userId) {
      setIsLoading(false);
      setLikedPosts([]);
      return;
    }
    setIsLoading(true);
    
    try {
        const likedPostsRef = collection(db, 'users', currentUser.id, 'likedPosts');
        const q = query(likedPostsRef, orderBy('timestamp', 'desc'));
        const querySnapshot = await getDocs(q);
        const likedPostIds = querySnapshot.docs.map(doc => doc.data().postId as string);

        if (likedPostIds.length === 0) {
            setLikedPosts([]);
            setIsLoading(false);
            return;
        }

        const postPromises = likedPostIds.map(postId => getDoc(doc(db, 'posts', postId)));
        const postDocs = await Promise.all(postPromises);

        const postsDetails = postDocs
            .filter(docSnap => docSnap.exists())
            .map(docSnap => ({ 
                id: docSnap.id, 
                ...docSnap.data(),
                timestamp: (docSnap.data().timestamp as any)?.toDate().toISOString() || new Date().toISOString()
            } as Post));

        setLikedPosts(postsDetails);
    } catch (error) {
        console.error("Error fetching liked posts:", error);
        toast({ title: "Error", description: "Could not load liked posts.", variant: "destructive" });
    } finally {
        setIsLoading(false);
    }
  }, [currentUser, userId, toast]);

  useEffect(() => {
    fetchLikedPosts();
  }, [fetchLikedPosts]);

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
