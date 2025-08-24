
"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardHeader } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageBubble } from '@/components/messages/message-bubble';
import { MessageInput } from '@/components/messages/message-input';
import type { Chat, Message as MessageType, User as AuthUserType } from '@/types'; // Renamed Message to MessageType to avoid conflict
import { ArrowLeft, Phone, Video, MoreVertical } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/components/auth/auth-provider';
import { db } from '@/lib/firebase/client';
import {
  doc,
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp,
  updateDoc,
  getDoc,
  Timestamp
} from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

export default function ChatPage({ params: rawParams }: { params: { chatId: string } }) {
  const router = useRouter();
  const params = React.use(rawParams);
  const { chatId } = params;
  const { user: currentUser } = useAuth();
  const { toast } = useToast();

  const [chatDetails, setChatDetails] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Flags to track if initial data loads are complete
  const initialChatDetailsLoaded = useRef(false);
  const initialMessagesLoaded = useRef(false);

  const attemptSetLoadingFalse = useCallback(() => {
    if (initialChatDetailsLoaded.current && initialMessagesLoaded.current) {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!chatId || !currentUser) {
      setIsLoading(false); // No data to load if no chatId or user
      initialChatDetailsLoaded.current = true; // Mark as "loaded" to prevent blocking
      initialMessagesLoaded.current = true;   // Mark as "loaded" to prevent blocking
      return;
    }

    setIsLoading(true);
    initialChatDetailsLoaded.current = false;
    initialMessagesLoaded.current = false;

    const chatDocRef = doc(db, 'chats', chatId);

    // Fetch chat details once
    getDoc(chatDocRef).then((docSnap) => {
      if (docSnap.exists()) {
        const chatData = docSnap.data() as Omit<Chat, 'id'>;
        const participants = chatData.participants.map(p => ({
            ...p,
            email: p.email || '' 
        }));
        setChatDetails({ id: docSnap.id, ...chatData, participants });
      } else {
        toast({ title: "Error", description: "Chat not found.", variant: "destructive" });
        router.push('/messages');
      }
    }).catch(error => {
      console.error("Error fetching chat details:", error);
      toast({ title: "Error", description: "Could not load chat details.", variant: "destructive" });
    }).finally(() => {
      initialChatDetailsLoaded.current = true;
      attemptSetLoadingFalse();
    });

    // Listen for real-time messages
    const messagesQuery = query(
      collection(db, 'chats', chatId, 'messages'),
      orderBy('timestamp', 'asc')
    );

    const unsubscribeMessages = onSnapshot(messagesQuery, (querySnapshot) => {
      const fetchedMessages: MessageType[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        fetchedMessages.push({
          id: doc.id,
          chatId: chatId,
          senderId: data.senderId,
          senderName: data.senderName,
          senderAvatarUrl: data.senderAvatarUrl,
          content: data.content,
          timestamp: data.timestamp as Timestamp,
        });
      });
      setMessages(fetchedMessages);
      if (!initialMessagesLoaded.current) {
        initialMessagesLoaded.current = true;
        attemptSetLoadingFalse();
      }
    }, (error) => {
      console.error("Error fetching messages:", error);
      toast({ title: "Error", description: "Could not load messages.", variant: "destructive" });
      initialMessagesLoaded.current = true;
      attemptSetLoadingFalse();
    });

    return () => {
      unsubscribeMessages();
    };
  }, [chatId, currentUser, router, toast, attemptSetLoadingFalse]);

  useEffect(() => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    }
  }, [messages]);

  const handleSendMessage = async (content: string) => {
    if (!currentUser || !chatId || !chatDetails) {
      toast({ title: "Cannot send message", description: "User not authenticated or chat not loaded.", variant: "destructive" });
      return;
    }

    // Determine sender's name and avatar based on AuthUserType (Firebase Auth) or User (dummy auth)
    let senderName = "User";
    if (currentUser.name) senderName = currentUser.name;
    else if (currentUser.displayName) senderName = currentUser.displayName;

    let senderAvatarUrl = `https://placehold.co/40x40.png`;
    if (currentUser.avatarUrl) senderAvatarUrl = currentUser.avatarUrl;
    else if (currentUser.photoURL) senderAvatarUrl = currentUser.photoURL;


    const newMessageData = {
      chatId: chatId,
      senderId: currentUser.id,
      senderName: senderName,
      senderAvatarUrl: senderAvatarUrl,
      content,
      timestamp: serverTimestamp(),
    };

    try {
      await addDoc(collection(db, 'chats', chatId, 'messages'), newMessageData);
      const chatDocRef = doc(db, 'chats', chatId);
      await updateDoc(chatDocRef, {
        lastMessage: {
          content: content,
          senderId: currentUser.id,
          timestamp: serverTimestamp(),
        },
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error sending message:", error);
      toast({ title: "Error", description: "Could not send message.", variant: "destructive" });
    }
  };

  if (isLoading) {
    return <ChatPageSkeleton />;
  }

  if (!chatDetails || !currentUser) {
    // This case should ideally be handled by the routing/toast in useEffect if chat not found
    return <div className="text-center p-10">Chat not found or user not logged in.</div>;
  }

  const otherParticipant = chatDetails.participants.find(p => p.id !== currentUser.id) || chatDetails.participants[0];
  const getInitials = (name: string | undefined) => {
    if (!name) return "?";
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <div className="flex flex-col h-[calc(100vh-var(--header-height,0px)-6rem)] md:h-[calc(100vh-var(--header-height,0px)-4rem)] max-w-3xl mx-auto">
      <Card className="flex-1 flex flex-col shadow-xl overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between p-3 border-b bg-card">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => router.back()} className="md:hidden">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <Link href={`/user/${otherParticipant?.id}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                <Avatar className="h-10 w-10" data-ai-hint="chat partner avatar">
                    <AvatarImage src={otherParticipant?.avatarUrl} alt={otherParticipant?.name} />
                    <AvatarFallback>{getInitials(otherParticipant?.name)}</AvatarFallback>
                </Avatar>
                <div className="font-semibold">{otherParticipant?.name || "Chat User"}</div>
            </Link>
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
            <MessageBubble key={msg.id} message={msg} isCurrentUser={msg.senderId === currentUser.id} />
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
