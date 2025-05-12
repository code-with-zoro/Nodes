import { ChatListItem } from '@/components/messages/chat-list-item';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { mockChats } from '@/lib/mock-data';
import type { Chat } from '@/types';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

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

export default async function MessagesPage() {
  const chats = await getChats();

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-foreground">Messages</h1>
      <Card className="shadow-md">
        <CardHeader className="border-b p-4">
           <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input placeholder="Search chats..." className="pl-10" />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[calc(100vh-250px)]"> {/* Adjust height as needed */}
            {chats.length > 0 ? (
              <div className="divide-y">
                {chats.map((chat) => (
                  <ChatListItem key={chat.id} chat={chat} />
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground p-10">
                No active chats. Start a conversation from a user's profile!
              </p>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
