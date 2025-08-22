
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { PostCard } from '@/components/feed/post-card';
import type { Post } from '@/types';
import { useAuth } from '@/components/auth/auth-provider';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Globe, Users, LayoutGrid, MessageSquareWarning, Info } from 'lucide-react';
import { mockPosts as allMockPosts } from '@/lib/mock-data'; 

type FeedTab = "everyone" | "friends" | "communities";

async function getPostsForEveryone(currentUserId?: string | null, blockedUserIds?: string[]): Promise<Post[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filteredPosts = allMockPosts;
      if (currentUserId) {
        // filteredPosts = filteredPosts.filter(post => post.userId !== currentUserId); // Optionally hide own posts from "Everyone"
      }
      if (blockedUserIds && blockedUserIds.length > 0) {
        filteredPosts = filteredPosts.filter(post => !blockedUserIds.includes(post.userId));
      }
      resolve(filteredPosts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
    }, 300); 
  });
}

async function getPostsFromFriends(currentUserId: string, blockedUserIds: string[]): Promise<Post[]> {
  // This function is now a placeholder as mockChats was removed.
  // In a real app, this would fetch friend IDs from Firestore and then query posts.
  console.warn("getPostsFromFriends is using a placeholder. Implement actual friend fetching.");
  return Promise.resolve([]); 
}

async function getPostsFromCommunities(blockedUserIds: string[]): Promise<Post[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      let communityPosts = allMockPosts.filter(post => post.communityId); 
      if (blockedUserIds && blockedUserIds.length > 0) {
        communityPosts = communityPosts.filter(post => !blockedUserIds.includes(post.userId));
      }
      resolve(communityPosts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
    }, 300);
  });
}


export default function HomePage() {
  const { user: currentUser } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showLoadingUI, setShowLoadingUI] = useState(false);
  const [blockedIds, setBlockedIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<FeedTab>("everyone");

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
    let currentBlockedIds = blockedIds;
    if (currentUser) {
        const blockedKey = `blockedUsers_${currentUser.id}`;
        currentBlockedIds = JSON.parse(localStorage.getItem(blockedKey) || '[]');
    }

    let fetchedPosts: Post[] = [];
    try {
      switch (activeTab) {
        case "friends":
          if (currentUser) {
            fetchedPosts = await getPostsFromFriends(currentUser.id, currentBlockedIds);
          } else {
            fetchedPosts = []; // No posts if not logged in for friends tab
          }
          break;
        case "communities":
          fetchedPosts = await getPostsFromCommunities(currentBlockedIds);
          break;
        case "everyone":
        default:
          fetchedPosts = await getPostsForEveryone(currentUser?.id, currentBlockedIds);
          break;
      }
      setPosts(fetchedPosts);
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setIsLoading(false);
    }
  }, [currentUser, blockedIds, activeTab]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

   useEffect(() => {
    if (isLoading) {
      const timer = setTimeout(() => {
        // Only show loading UI if loading is still true after a short delay
        if (isLoading) {
            setShowLoadingUI(true);
        }
      }, 200); // 200ms delay

      return () => clearTimeout(timer);
    } else {
      setShowLoadingUI(false);
    }
  }, [isLoading]);


  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (currentUser && event.key === `blockedUsers_${currentUser.id}`) {
        fetchBlockedIds(); 
      }
    };

    const handlePostsUpdated = () => {
        fetchPosts();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('mockPostsUpdated', handlePostsUpdated);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('mockPostsUpdated', handlePostsUpdated);
    };
  }, [currentUser, fetchPosts, fetchBlockedIds]);


  const renderPosts = () => {
    if (showLoadingUI) {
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
         emptyMessage = "No posts from your friends yet. Connect with more people or check back later!";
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
