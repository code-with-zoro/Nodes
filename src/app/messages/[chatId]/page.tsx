
"use client"; // Required for useState, useEffect for managing messages

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageBubble } from '@/components/messages/message-bubble';
import { MessageInput } from '@/components/messages/message-input';
import { mockChats, mockMessages, mockCurrentUser } from '@/lib/mock-data';
import type { Chat, Message, User } from '@/types';
import { ArrowLeft, Phone, Video, MoreVertical } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

// Simulate fetching chat details and messages. In a real app, this would be an API call.
async function getChatDetails(chatId: string): Promise<Chat | undefined> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockChats.find(c => c.id === chatId)), 200);
  });
}

async function getChatMessages(chatId: string): Promise<Message[]> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(mockMessages[chatId] || []), 200);
  });
}

export default function ChatPage() {
  const router = useRouter();
  const paramsFromHook = useParams();
  const plainParams = { ...paramsFromHook };
  const chatId = plainParams.chatId as string;

  const [chatDetails, setChatDetails] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chatId) return;

    const fetchData = async () => {
      setIsLoading(true);
      const [details, msgs] = await Promise.all([
        getChatDetails(chatId),
        getChatMessages(chatId),
      ]);
      
      if (details) {
        setChatDetails(details);
        // Sort messages by timestamp before setting
        const sortedMsgs = msgs.sort((a,b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        setMessages(sortedMsgs);
      } else {
        // Handle chat not found, maybe redirect
        router.push('/messages');
      }
      setIsLoading(false);
    };
    fetchData();
  }, [chatId, router]);

  useEffect(() => {
    // Scroll to bottom when new messages arrive or page loads
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [messages]);


  const handleSendMessage = (content: string) => {
    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      chatId: chatId,
      senderId: mockCurrentUser.id,
      senderName: mockCurrentUser.name,
      senderAvatarUrl: mockCurrentUser.avatarUrl,
      content,
      timestamp: new Date().toISOString(),
    };
    setMessages(prevMessages => [...prevMessages, newMessage]);
    // In a real app, send this message to the server
  };

  if (isLoading) {
    return <ChatPageSkeleton />;
  }

  if (!chatDetails) {
    return <div className="text-center p-10">Chat not found.</div>;
  }

  const otherParticipant = chatDetails.participants.find(p => p.id !== mockCurrentUser.id) || chatDetails.participants[0];
  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase();

  return (
    <div className="flex flex-col h-[calc(100vh-var(--header-height,0px)-6rem)] md:h-[calc(100vh-var(--header-height,0px)-4rem)] max-w-3xl mx-auto"> {/* Adjust height based on layout */}
      <Card className="flex-1 flex flex-col shadow-xl overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between p-3 border-b bg-card">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => router.back()} className="md:hidden">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <Avatar className="h-10 w-10" data-ai-hint="chat partner avatar">
              <AvatarImage src={otherParticipant.avatarUrl} alt={otherParticipant.name} />
              <AvatarFallback>{getInitials(otherParticipant.name)}</AvatarFallback>
            </Avatar>
            <div className="font-semibold">{otherParticipant.name}</div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary">
              <Phone className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary">
              <Video className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary">
              <MoreVertical className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>
        
        <ScrollArea className="flex-1 p-4 bg-background/30" ref={scrollAreaRef}>
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} isCurrentUser={msg.senderId === mockCurrentUser.id} />
          ))}
        </ScrollArea>
        
        <MessageInput onSendMessage={handleSendMessage} />
      </Card>
    </div>
  );
}

function ChatPageSkeleton() {
  return (
    <div className="flex flex-col h-[calc(100vh-var(--header-height,0px)-6rem)] md:h-[calc(100vh-var(--header-height,0px)-4rem)] max-w-3xl mx-auto">
      <Card className="flex-1 flex flex-col shadow-xl overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between p-3 border-b bg-card">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-full" />
            <Skeleton className="h-6 w-32" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-8 w-8 rounded-full" />
          </div>
        </CardHeader>
        <div className="flex-1 p-4 space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className={`flex items-end gap-2 ${i % 2 === 0 ? 'justify-start' : 'justify-end'}`}>
              {i % 2 === 0 && <Skeleton className="h-8 w-8 rounded-full" />}
              <Skeleton className={`h-12 ${i % 3 === 0 ? 'w-1/2' : 'w-2/3'} rounded-lg`} />
              {i % 2 !== 0 && <Skeleton className="h-8 w-8 rounded-full" />}
            </div>
          ))}
        </div>
        <div className="p-4 border-t bg-background flex items-center gap-2">
          <Skeleton className="h-10 w-10 rounded-lg" />
          <Skeleton className="h-10 flex-1 rounded-lg" />
          <Skeleton className="h-10 w-10 rounded-lg" />
        </div>
      </Card>
    </div>
  );
}

// Define header height for h-screen calculation if your layout has a fixed header
// For example, in globals.css or layout:
// :root { --header-height: 4rem; }
