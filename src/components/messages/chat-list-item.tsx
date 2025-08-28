
import Link from 'next/link';
import type { Chat } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { useEffect, useState, memo } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

interface ChatListItemProps {
  chat: Chat;
  currentUserId: string;
}

const ChatListItemComponent = ({ chat, currentUserId }: ChatListItemProps) => {
  const [formattedTimestamp, setFormattedTimestamp] = useState<string>('');

  useEffect(() => {
    if (chat.lastMessage?.timestamp) {
      const ts = chat.lastMessage.timestamp;
      const dateToFormat = typeof ts === 'string' ? new Date(ts) : ts instanceof Date ? ts : new Date();
      setFormattedTimestamp(formatDistanceToNow(dateToFormat, { addSuffix: true }));
    } else {
      setFormattedTimestamp('');
    }
  }, [chat.lastMessage?.timestamp]);

  const getInitials = (name: string | undefined) => {
    if (!name) return "?";
    const names = name.split(' ');
    return names.map((n) => n[0]).join('').toUpperCase();
  };

  const otherParticipant = chat.participants.find(p => p.id !== currentUserId) || chat.participants[0];

  const hasUnreadMessages = chat.unreadCount && chat.unreadCount[currentUserId] > 0;

  return (
    <Link
      href={`/messages/${chat.id}`}
      className={cn(
        "flex items-center p-3 hover:bg-muted/50 rounded-lg transition-colors relative",
        hasUnreadMessages && "bg-primary/10"
      )}
    >
      <Avatar className="h-12 w-12 mr-4" data-ai-hint="user avatar">
        <AvatarImage src={otherParticipant?.avatarUrl} alt={otherParticipant?.name} />
        <AvatarFallback>{getInitials(otherParticipant?.name)}</AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-center">
          <p className={cn("font-semibold truncate", hasUnreadMessages && "text-primary-foreground")}>{otherParticipant?.name || "Chat User"}</p>
          {chat.lastMessage?.timestamp && (
            <div className="text-xs text-muted-foreground">
              {formattedTimestamp || <Skeleton className="h-3 w-16 inline-block" />}
            </div>
          )}
        </div>
        {chat.lastMessage?.content && (
           <div className={cn("text-sm text-muted-foreground truncate", hasUnreadMessages && "font-medium")}>
              {chat.lastMessage.senderId === currentUserId ? "You: " : ""}
              {chat.lastMessage.content}
          </div>
        )}
      </div>
      {hasUnreadMessages && (
        <div className="ml-auto pl-3">
          <div className="w-3 h-3 rounded-full bg-primary" />
        </div>
      )}
    </Link>
  );
}

export const ChatListItem = memo(ChatListItemComponent);
