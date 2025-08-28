
"use client";

import React, { useState, useEffect, useCallback, useContext } from 'react';
import { PostCard } from '@/components/feed/post-card';
import type { Post } from '@/types';
import { useAuth, useBlockedUsers } from '@/components/auth/auth-provider';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Globe, Users, LayoutGrid, MessageSquareWarning } from 'lucide-react';
import { db } from '@/lib/firebase/client';
import { collection, query, where, orderBy, getDocs, limit } from 'firebase/firestore';


type FeedTab = "everyone" | "friends" | "communities";

async function getPostsForEveryone(blockedUserIds?: string[]): Promise<Post[]> {
  const postsRef = collection(db, 'posts');
  let q = query(postsRef, orderBy('timestamp', 'desc'), limit(50));
  
  const querySnapshot = await getDocs(q);
  let allPosts: Post[] = [];
  querySnapshot.forEach((doc) => {
      const data = doc.data();
      allPosts.push({ 
          id: doc.id, 
          ...data,
          timestamp: (data.timestamp as any)?.toDate().toISOString() || new Date().toISOString()
      } as Post);
  });

  if (blockedUserIds && blockedUserIds.length > 0) {
    return allPosts.filter(post => !blockedUserIds.includes(post.userId));
  }
  
  return allPosts;
}

async function getPostsFromFriends(currentUserId: string, blockedUserIds: string[]): Promise<Post[]> {
  // This would require a "friends" subcollection on the user document.
  // For now, returning an empty array as per instructions.
  console.warn("Friend feed not implemented. Requires friends list in Firestore.");
  return Promise.resolve([]); 
}

async function getPostsFromCommunities(blockedUserIds: string[]): Promise<Post[]> {
    const postsRef = collection(db, 'posts');
    // Using `where("communityId", ">", "")` is a common and effective trick in Firestore.
    // It finds all documents where `communityId` exists and is not an empty string.
    // To make this query work without a manual index, the first orderBy must match the range filter field.
    let q = query(
      postsRef,
      where("communityId", ">", ""),
      orderBy("communityId"), // This is required by Firestore for the range filter.
      orderBy('timestamp', 'desc'),
      limit(50)
    );
    
    const querySnapshot = await getDocs(q);
    const communityPosts: Post[] = [];
    querySnapshot.forEach((doc) => {
        const data = doc.data();
        communityPosts.push({ 
            id: doc.id, 
            ...data,
            timestamp: (data.timestamp as any)?.toDate().toISOString() || new Date().toISOString()
        } as Post);
    });

    if (blockedUserIds && blockedUserIds.length > 0) {
      return communityPosts.filter(post => !blockedUserIds.includes(post.userId));
    }
  
    return communityPosts;
}


export default function HomePage() {
  const { user: currentUser } = useAuth();
  const { blockedUserIds } = useBlockedUsers();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<FeedTab>("everyone");

  const fetchPosts = useCallback(async () => {
    setIsLoading(true);
    const blockedIdsArray = Array.from(blockedUserIds);

    let fetchedPosts: Post[] = [];
    try {
      switch (activeTab) {
        case "friends":
          if (currentUser) {
            fetchedPosts = await getPostsFromFriends(currentUser.id, blockedIdsArray);
          } else {
            fetchedPosts = [];
          }
          break;
        case "communities":
          fetchedPosts = await getPostsFromCommunities(blockedIdsArray);
          break;
        case "everyone":
        default:
          fetchedPosts = await getPostsForEveryone(blockedIdsArray);
          break;
      }
      setPosts(fetchedPosts);
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setIsLoading(false);
    }
  }, [currentUser, blockedUserIds, activeTab]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);


  const renderPosts = () => {
    if (isLoading) {
      return (
        <div className="space-y-6 mt-6">
          {[...Array(3)].map((_, i) => <PostCardSkeleton key={i} />)}
        </div>
      );
    }
    if (activeTab === "friends" && !currentUser && !isLoading) {
      return (
        <div className="text-center py-10 text-muted-foreground flex flex-col items-center gap-4">
          <Users className="mx-auto h-16 w-16 opacity-50" />
          <p className="text-lg">Please sign in to see posts from your friends.</p>
        </div>
      );
    }
    if (posts.length === 0 && !isLoading) {
      let emptyMessage = "No posts to show in this feed yet.";
      let IconComponent = MessageSquareWarning;
      if (activeTab === "everyone") {
        emptyMessage = "No posts yet. Be the first to share something or check back later!";
        IconComponent = Globe;
      }
      if (activeTab === "friends" && currentUser) {
         emptyMessage = "Friend feed not yet implemented. Check back soon!";
         IconComponent = Users;
      }
      if (activeTab === "communities") {
        emptyMessage = "No community posts found. Explore communities and engage!";
        IconComponent = LayoutGrid;
      }


      return (
        <div className="text-center py-10 text-muted-foreground flex flex-col items-center gap-4">
          <IconComponent className="mx-auto h-16 w-16 opacity-50" />
          <p className="text-lg">{emptyMessage}</p>
        </div>
      );
    }
    return (
      <div className="space-y-6 mt-6">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-4 text-foreground">Home</h1>

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as FeedTab)} className="w-full">
        <TabsList className="grid w-full grid-cols-3 sticky top-14 md:top-0 z-10 bg-background/90 backdrop-blur-sm mb-2">
          <TabsTrigger value="everyone">
            <Globe className="w-4 h-4 mr-2" /> Everyone
          </TabsTrigger>
          <TabsTrigger value="friends">
            <Users className="w-4 h-4 mr-2" /> Friends
          </TabsTrigger>
          <TabsTrigger value="communities">
            <LayoutGrid className="w-4 h-4 mr-2" /> Communities
          </TabsTrigger>
        </TabsList>

        <TabsContent value="everyone">
          {renderPosts()}
        </TabsContent>
        <TabsContent value="friends">
          {renderPosts()}
        </TabsContent>
        <TabsContent value="communities">
          {renderPosts()}
        </TabsContent>
      </Tabs>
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
