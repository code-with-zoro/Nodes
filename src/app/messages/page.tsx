
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { ChatListItem } from '@/components/messages/chat-list-item';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { mockChats } from '@/lib/mock-data';
import type { Chat } from '@/types';
import { Input } from '@/components/ui/input';
import { Search, Users, MessageSquareText, CalendarClock, MessagesSquare } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from '@/components/ui/skeleton';

// Simulate fetching chats. In a real app, this would be an API call.
async function getChats(): Promise<Chat[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Sort chats by last message timestamp
      const sortedChats = [...mockChats].sort((a, b) => {
        if (!a.lastMessage) return 1;
        if (!b.lastMessage) return -1;
        return new Date(b.lastMessage.timestamp).getTime() - new Date(a.lastMessage.timestamp).getTime();
      });
      resolve(sortedChats);
    }, 300);
  });
}

type ChatCategory = "friends" | "communities" | "meetups";

export default function MessagesPage() {
  const [allChats, setAllChats] = useState<Chat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<ChatCategory>("friends");

  useEffect(() => {
    setIsLoading(true);
    getChats().then(fetchedChats => {
      setAllChats(fetchedChats);
      setIsLoading(false);
    });
  }, []);

  const filteredChats = useMemo(() => {
    let categoryChats: Chat[] = [];

    // For this mock version, all chats are considered "friends" chats.
    // In a real app, chats would have a type or be associated with communities/meetups.
    if (activeTab === "friends") {
      categoryChats = allChats;
    } else if (activeTab === "communities") {
      // Placeholder: filter for community chats if data model supported it
      categoryChats = []; // e.g., allChats.filter(chat => chat.type === 'community');
    } else if (activeTab === "meetups") {
      // Placeholder: filter for meetup chats
      categoryChats = []; // e.g., allChats.filter(chat => chat.type === 'meetup');
    }

    if (!searchTerm) {
      return categoryChats;
    }
    const lowerSearchTerm = searchTerm.toLowerCase();
    return categoryChats.filter(chat =>
      chat.participants.some(p => p.name.toLowerCase().includes(lowerSearchTerm)) ||
      (chat.lastMessage && chat.lastMessage.content.toLowerCase().includes(lowerSearchTerm))
    );
  }, [allChats, searchTerm, activeTab]);

  const renderChatList = (chatsToRender: Chat[], emptyMessage: string, Icon: LucideIcon) => {
    if (isLoading) {
      return (
        <div className="space-y-3 p-1">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-center space-x-4 p-3">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="flex-1 space-y-1">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
              <Skeleton className="h-4 w-8" />
            </div>
          ))}
        </div>
      );
    }
    if (chatsToRender.length === 0) {
      return (
        <div className="text-center py-10 text-muted-foreground">
          <Icon className="mx-auto h-12 w-12 mb-4 opacity-50" />
          <p>{emptyMessage}</p>
        </div>
      );
    }
    return (
      <div className="divide-y">
        {chatsToRender.map((chat) => (
          <ChatListItem key={chat.id} chat={chat} />
        ))}
      </div>
    );
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-foreground flex items-center">
        <MessagesSquare className="w-8 h-8 mr-2 text-primary" /> Messages
      </h1>
      <Card className="shadow-xl">
        <CardHeader className="border-b p-4">
           <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
              placeholder="Search chats..." 
              className="pl-10" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <Tabs defaultValue="friends" value={activeTab} onValueChange={(value) => setActiveTab(value as ChatCategory)} className="w-full">
          <TabsList className="grid w-full grid-cols-3 rounded-none h-14 border-b">
            <TabsTrigger value="friends" className="rounded-none text-sm data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none data-[state=active]:bg-transparent">
              <Users className="w-5 h-5 mr-2" /> Friends
            </TabsTrigger>
            <TabsTrigger value="communities" className="rounded-none text-sm data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none data-[state=active]:bg-transparent">
              <MessageSquareText className="w-5 h-5 mr-2" /> Communities
            </TabsTrigger>
            <TabsTrigger value="meetups" className="rounded-none text-sm data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none data-[state=active]:bg-transparent">
               <CalendarClock className="w-5 h-5 mr-2" /> Meetups
            </TabsTrigger>
          </TabsList>
          <CardContent className="p-0">
            <ScrollArea className="h-[calc(100vh-320px)] min-h-[300px]"> {/* Adjust height as needed */}
              <TabsContent value="friends" className="m-0">
                {renderChatList(filteredChats, "No friend chats found. Start a new conversation!", Users)}
              </TabsContent>
              <TabsContent value="communities" className="m-0">
                {renderChatList(filteredChats, "No community chats yet. Join a community to start chatting!", MessageSquareText)}
              </TabsContent>
              <TabsContent value="meetups" className="m-0">
                {renderChatList(filteredChats, "No meetup chats available. Check active meetups!", CalendarClock)}
              </TabsContent>
            </ScrollArea>
          </CardContent>
        </Tabs>
      </Card>
    </div>
  );
}
