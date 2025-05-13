
"use client";

import type { Comment } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';

interface CommentListItemProps {
  comment: Comment;
}

export function CommentListItem({ comment }: CommentListItemProps) {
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
          <p className="text-xs text-muted-foreground">
            {formatDistanceToNow(new Date(comment.timestamp), { addSuffix: true })}
          </p>
        </div>
        <p className="text-sm text-foreground/90 whitespace-pre-wrap">{comment.content}</p>
      </div>
    </div>
  );
}
