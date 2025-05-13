
"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface CommentInputProps {
  postId: string;
  onCommentSubmit: (commentText: string) => void;
  isSubmitting: boolean;
}

export function CommentInput({ postId, onCommentSubmit, isSubmitting }: CommentInputProps) {
  const [commentText, setCommentText] = useState('');
  const { user: currentUser } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !currentUser) return;
    onCommentSubmit(commentText.trim());
    setCommentText('');
  };
  
  const getInitials = (name: string | null | undefined) => {
    if (!name) return "?";
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-start gap-3 py-4 border-t">
      {currentUser && (
        <Avatar className="h-9 w-9 mt-1" data-ai-hint="current user avatar">
            <AvatarImage src={currentUser.avatarUrl || currentUser.photoURL} alt={currentUser.name || currentUser.displayName || "User"} />
            <AvatarFallback>{getInitials(currentUser.name || currentUser.displayName)}</AvatarFallback>
        </Avatar>
      )}
      <Textarea
        placeholder="Write a comment..."
        value={commentText}
        onChange={(e) => setCommentText(e.target.value)}
        className="flex-1 resize-none min-h-[40px]"
        rows={1}
        disabled={!currentUser || isSubmitting}
      />
      <Button type="submit" size="icon" disabled={!commentText.trim() || !currentUser || isSubmitting}>
        {isSubmitting ? <Send className="h-4 w-4 animate-pulse" /> : <Send className="h-4 w-4" />}
        <span className="sr-only">Post Comment</span>
      </Button>
    </form>
  );
}
