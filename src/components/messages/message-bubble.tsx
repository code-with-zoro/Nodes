
import type { Message } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import type { Timestamp } from 'firebase/firestore';
import { useState, useEffect } from 'react';

interface MessageBubbleProps {
  message: Message;
  isCurrentUser: boolean;
}

export function MessageBubble({ message, isCurrentUser }: MessageBubbleProps) {
  const [formattedTimestamp, setFormattedTimestamp] = useState('');
  
  useEffect(() => {
    if (message.timestamp) {
        let date;
        // Check if timestamp is a Firestore Timestamp object
        if (typeof message.timestamp === 'object' && 'toDate' in message.timestamp) {
          date = (message.timestamp as Timestamp).toDate();
        }
        // Check if it's already a Date object
        else if (message.timestamp instanceof Date) {
          date = message.timestamp;
        }
        // Check if it's a string (ISO format)
        else if (typeof message.timestamp === 'string') {
          date = new Date(message.timestamp);
        } else {
          date = new Date(); // Fallback
        }
        setFormattedTimestamp(format(date, "p"));
    }
  }, [message.timestamp]);


  const getInitials = (name: string) => {
    if (!name) return '?';
    const names = name.split(' ');
    return names.map((n) => n[0]).join('').toUpperCase();
  };

  return (
    <div className={cn("flex items-end gap-2 mb-4", isCurrentUser ? "justify-end" : "justify-start")}>
      {!isCurrentUser && (
        <Avatar className="h-8 w-8" data-ai-hint="chat avatar">
          <AvatarImage src={message.senderAvatarUrl} alt={message.senderName} />
          <AvatarFallback>{getInitials(message.senderName)}</AvatarFallback>
        </Avatar>
      )}
      <div
        className={cn(
          "max-w-[70%] p-3 rounded-xl shadow",
          isCurrentUser
            ? "bg-primary text-primary-foreground rounded-br-none"
            : "bg-card text-card-foreground rounded-bl-none border"
        )}
      >
        <p className="text-sm">{message.content}</p>
        <p className={cn(
            "text-xs mt-1",
            isCurrentUser ? "text-primary-foreground/70 text-right" : "text-muted-foreground text-left"
          )}>
          {formattedTimestamp}
        </p>
      </div>
      {isCurrentUser && (
        <Avatar className="h-8 w-8" data-ai-hint="current user chat avatar">
          <AvatarImage src={message.senderAvatarUrl} alt={message.senderName} />
          <AvatarFallback>{getInitials(message.senderName)}</AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}
