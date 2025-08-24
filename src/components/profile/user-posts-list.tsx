
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { PostCard } from '@/components/feed/post-card';
import { Button } from '@/components/ui/button';
import type { Post } from '@/types';
import { Trash2, Edit, MessageSquarePlus } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { db } from '@/lib/firebase/client';
import { collection, query, where, orderBy, getDocs, deleteDoc, doc, limit } from 'firebase/firestore';

interface UserPostsListProps {
  userId: string;
}

async function getUserPosts(userId: string): Promise<Post[]> {
  const postsRef = collection(db, 'posts');
  const q = query(
    postsRef, 
    where('userId', '==', userId), 
    orderBy('timestamp', 'desc'),
    limit(50)
  );

  const querySnapshot = await getDocs(q);
  const posts: Post[] = [];
  querySnapshot.forEach((doc) => {
    const data = doc.data();
    posts.push({ 
      id: doc.id, 
      ...data,
      timestamp: (data.timestamp as any)?.toDate().toISOString() || new Date().toISOString()
    } as Post);
  });
  return posts;
}

export function UserPostsList({ userId }: UserPostsListProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchPosts = useCallback(async () => {
    setIsLoading(true);
    try {
      const fetchedPosts = await getUserPosts(userId);
      setPosts(fetchedPosts);
    } catch (error) {
      console.error("Error fetching user posts:", error);
      toast({ title: "Error", description: "Could not fetch your posts.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  }, [userId, toast]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleDeletePost = async (postId: string) => {
    try {
      await deleteDoc(doc(db, 'posts', postId));
      setPosts(prevPosts => prevPosts.filter(post => post.id !== postId)); 
      toast({
        title: "Post Deleted",
        description: "Your post has been successfully deleted.",
        variant: "default",
      });
    } catch (error) {
       console.error("Error deleting post:", error);
       toast({ title: "Error", description: "Failed to delete post.", variant: "destructive" });
    }
  };

  const handleEditPost = (postId: string) => {
    toast({
      title: "Edit Post",
      description: `Editing post ${postId} is not yet implemented.`,
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        {[...Array(2)].map((_, i) => (
          <PostCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="text-center py-10 flex flex-col items-center gap-4">
        <MessageSquarePlus className="mx-auto h-16 w-16 text-muted-foreground opacity-50" />
        <p className="text-xl font-semibold text-foreground">No Posts Yet</p>
        <p className="text-muted-foreground">You haven&apos;t shared any thoughts, ideas, or photos.</p>
        <Button asChild>
          <Link href="/create-post">Create Your First Post</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {posts.map((post) => (
        <div key={post.id} className="relative group">
          <PostCard post={post} />
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2 p-1 bg-card/80 backdrop-blur-sm rounded-md">
            <Button variant="outline" size="icon" className="h-8 w-8 hover:bg-blue-100 dark:hover:bg-blue-800" onClick={() => handleEditPost(post.id)}>
              <Edit className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <span className="sr-only">Edit Post</span>
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="icon" className="h-8 w-8 hover:bg-red-100 dark:hover:bg-red-800">
                  <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400" />
                  <span className="sr-only">Delete Post</span>
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete your post.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => handleDeletePost(post.id)}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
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
    )
  }
