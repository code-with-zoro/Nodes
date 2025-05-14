
import Link from 'next/link';
import type { Chat } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { mockCurrentUser } from '@/lib/mock-data';
import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

interface ChatListItemProps {
  chat: Chat;
}

export function ChatListItem({ chat }: ChatListItemProps) {
  const [formattedTimestamp, setFormattedTimestamp] = useState<string>('');

  useEffect(() => {
    if (chat.lastMessage?.timestamp) {
      setFormattedTimestamp(formatDistanceToNow(new Date(chat.lastMessage.timestamp), { addSuffix: true }));
    }
  }, [chat.lastMessage?.timestamp]);

  const getInitials = (name: string) => {
    const names = name.split(' ');
    return names.map((n) => n[0]).join('').toUpperCase();
  };

  // Determine the other participant
  const otherParticipant = chat.participants.find(p => p.id !== mockCurrentUser.id) || chat.participants[0];

  return (
    <Link href={`/messages/${chat.id}`} legacyBehavior>
      <a className="flex items-center p-3 hover:bg-muted/50 rounded-lg transition-colors">
        <Avatar className="h-12 w-12 mr-4" data-ai-hint="user avatar">
          <AvatarImage src={otherParticipant.avatarUrl} alt={otherParticipant.name} />
          <AvatarFallback>{getInitials(otherParticipant.name)}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-center">
            <p className="font-semibold truncate">{otherParticipant.name}</p>
            {chat.lastMessage && (
              <div className="text-xs text-muted-foreground"> {/* Changed p to div */}
                {formattedTimestamp || <Skeleton className="h-3 w-16 inline-block" />}
              </div>
            )}
          </div>
          {chat.lastMessage && (
             <p className="text-sm text-muted-foreground truncate">
                {chat.lastMessage.senderId === mockCurrentUser.id ? "You: " : ""}
                {chat.lastMessage.content}
            </p>
          )}
        </div>
        {chat.unreadCount && chat.unreadCount > 0 && (
          <Badge variant="default" className="ml-auto bg-primary text-primary-foreground">
            {chat.unreadCount}
          </Badge>
        )}
      </a>
    </Link>
  );
}

    
