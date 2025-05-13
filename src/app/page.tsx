
"use client"; 

import React, { useState, useEffect, useCallback } from 'react';
import { PostCard } from '@/components/feed/post-card';
import type { Post } from '@/types';
import { useAuth } from '@/components/auth/auth-provider';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Globe, Users, LayoutGrid, MessageSquareWarning } from 'lucide-react';
import { mockChats, mockPosts as allMockPosts, mockUsers } from '@/lib/mock-data';

type FeedTab = "everyone" | "friends" | "communities";

async function getPostsForEveryone(currentUserId?: string | null, blockedUserIds?: string[]): Promise<Post[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      let postsToDisplay = [...allMockPosts]; 
      if (blockedUserIds && blockedUserIds.length > 0) {
        postsToDisplay = postsToDisplay.filter(post => !blockedUserIds.includes(post.userId));
      }
      // Optionally filter out current user's posts if desired for "everyone" tab
      // if (currentUserId) {
      //   postsToDisplay = postsToDisplay.filter(post => post.userId !== currentUserId);
      // }
      resolve(postsToDisplay.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
    }, 100);
  });
}

async function getPostsFromFriends(currentUserId: string, blockedUserIds: string[]): Promise<Post[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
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
      
      let friendPosts = allMockPosts.filter(post => friendIds.has(post.userId));
      
      if (blockedUserIds && blockedUserIds.length > 0) {
        friendPosts = friendPosts.filter(post => !blockedUserIds.includes(post.userId));
      }
      resolve(friendPosts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
    }, 100);
  });
}

async function getPostsFromCommunities(blockedUserIds: string[]): Promise<Post[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      let communityPosts = allMockPosts.filter(post => !!post.communityId); // Posts that have a communityId
      
      if (blockedUserIds && blockedUserIds.length > 0) {
        communityPosts = communityPosts.filter(post => !blockedUserIds.includes(post.userId));
      }
      resolve(communityPosts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
    }, 100);
  });
}


export default function HomePage() {
  const { user: currentUser } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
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
    switch (activeTab) {
      case "friends":
        if (currentUser) {
          fetchedPosts = await getPostsFromFriends(currentUser.id, currentBlockedIds);
        } else {
          // If not logged in, friends tab is empty
          fetchedPosts = [];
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
    setIsLoading(false);
  }, [currentUser?.id, blockedIds, activeTab]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]); 

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (currentUser && event.key === `blockedUsers_${currentUser.id}`) {
        fetchBlockedIds(); 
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
  }, [currentUser, fetchPosts, fetchBlockedIds]);


  const renderPosts = () => {
    if (isLoading) {
      return (
        <div className="space-y-6 mt-6">
          {[...Array(3)].map((_, i) => <PostCardSkeleton key={i} />)}
        </div>
      );
    }
    if (activeTab === "friends" && !currentUser) {
      return (
        <div className="text-center py-10 text-muted-foreground">
          <Users className="mx-auto h-12 w-12 mb-4" />
          Please sign in to see posts from your friends.
        </div>
      );
    }
    if (posts.length === 0) {
      let emptyMessage = "No posts to show in this feed yet.";
      if (activeTab === "everyone") emptyMessage = "No posts yet. Be the first to share something or check back later!";
      if (activeTab === "friends") emptyMessage = "No posts from your friends yet. Connect with more people!";
      if (activeTab === "communities") emptyMessage = "No community posts found. Explore communities and engage!";
      
      return (
        <div className="text-center py-10 text-muted-foreground">
          <MessageSquareWarning className="mx-auto h-12 w-12 mb-4" />
          {emptyMessage}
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
          <TabsTrigger value="friends" disabled={!currentUser}>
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

