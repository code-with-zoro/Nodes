
"use client";

import type { Comment } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { useEffect, useState, memo } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import type { Timestamp } from 'firebase/firestore';

interface CommentListItemProps {
  comment: Comment;
}

const CommentListItemComponent = ({ comment }: CommentListItemProps) => {
  const [formattedTimestamp, setFormattedTimestamp] = useState<string>('');

  useEffect(() => {
    if (comment.timestamp) {
      let date: Date;
      if (typeof comment.timestamp === 'string') {
        date = new Date(comment.timestamp);
      } else if ('toDate' in comment.timestamp) { // Check if it's a Firestore Timestamp
        date = (comment.timestamp as Timestamp).toDate();
      } else {
        date = comment.timestamp as Date;
      }
      setFormattedTimestamp(formatDistanceToNow(date, { addSuffix: true }));
    }
  }, [comment.timestamp]);

  const getInitials = (name: string) => {
    if (!name) return '?';
    const names = name.split(' ');
    return names.map((n) => n[0]).join('').toUpperCase();
  };

  return (
    <div className="flex items-start gap-3 py-3">
      <Avatar className="h-8 w-8" data-ai-hint="comment user avatar">
        <AvatarImage src={comment.userAvatarUrl} alt={comment.userName} />
        <AvatarFallback>{getInitials(comment.userName)}</AvatarFallback>
      </Avatar>
      <div className="flex-1 bg-muted/50 p-3 rounded-lg">
        <div className="flex items-center justify-between mb-1">
          <p className="text-sm font-semibold text-foreground">{comment.userName}</p>
          <div className="text-xs text-muted-foreground">
            {formattedTimestamp || <Skeleton className="h-3 w-16 inline-block" />}
          </div>
        </div>
        <p className="text-sm text-foreground/90 whitespace-pre-wrap">{comment.content}</p>
      </div>
    </div>
  );
}

export const CommentListItem = memo(CommentListItemComponent);
