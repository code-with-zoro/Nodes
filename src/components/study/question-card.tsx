"use client";

import React, { useState, useEffect } from 'react';
import type { StudyQuestion, Comment, User } from '@/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp, MessageSquare } from 'lucide-react';
import { CommentInput } from '@/components/feed/comment-input';
import { CommentListItem } from '@/components/feed/comment-list-item';
import { useAuth } from '@/components/auth/auth-provider';
import { mockStudyQuestionComments } from '@/lib/mock-data'; 
import { Separator } from '@/components/ui/separator';

interface QuestionCardProps {
  question: StudyQuestion;
}

export function QuestionCard({ question }: QuestionCardProps) {
  const [showAnswer, setShowAnswer] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const { user: currentUser } = useAuth();

  useEffect(() => {
    // Load initial mock comments for this question
    setComments(mockStudyQuestionComments[question.id] || []);
  }, [question.id]);

  const handleCommentSubmit = async (commentText: string) => {
    if (!currentUser) return;
    setIsSubmittingComment(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));

    const newComment: Comment = {
      id: `comment-${question.id}-${Date.now()}`,
      postId: question.id, // Using postId to represent questionId for Comment type
      userId: currentUser.id,
      userName: currentUser.name || currentUser.displayName || "User",
      userAvatarUrl: currentUser.avatarUrl || currentUser.photoURL || `https://picsum.photos/seed/${currentUser.id}/40/40`,
      content: commentText,
      timestamp: new Date().toISOString(),
    };

    setComments(prevComments => [...prevComments, newComment]);
    
    // Update global mock comments if needed for persistence across re-renders/components
    if (!mockStudyQuestionComments[question.id]) {
      mockStudyQuestionComments[question.id] = [];
    }
    mockStudyQuestionComments[question.id].push(newComment);

    setIsSubmittingComment(false);
  };


  return (
    <Card className="mb-6 shadow-md">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-foreground">{question.questionText}</CardTitle>
      </CardHeader>
      <CardContent>
        {showAnswer && (
          <div className="p-4 bg-muted/50 rounded-md mb-4">
            <h4 className="font-medium text-sm text-primary mb-1">Answer:</h4>
            <p className="text-sm text-foreground/90 whitespace-pre-wrap">{question.answerText}</p>
          </div>
        )}
        <Button variant="outline" size="sm" onClick={() => setShowAnswer(!showAnswer)}>
          {showAnswer ? <ChevronUp className="mr-2 h-4 w-4" /> : <ChevronDown className="mr-2 h-4 w-4" />}
          {showAnswer ? 'Hide Answer' : 'Show Answer'}
        </Button>
      </CardContent>
      <CardFooter className="flex-col items-start p-4 border-t">
        <Button variant="ghost" size="sm" onClick={() => setShowComments(!showComments)} className="text-muted-foreground hover:text-primary px-0">
          <MessageSquare className="mr-2 h-4 w-4" />
          Discuss ({comments.length})
          {showComments ? <ChevronUp className="ml-1 h-3 w-3" /> : <ChevronDown className="ml-1 h-3 w-3" />}
        </Button>

        {showComments && (
          <div className="w-full mt-3">
            <Separator className="mb-3"/>
            {comments.length > 0 ? (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1 mb-3">
                {comments.map(comment => (
                  <CommentListItem key={comment.id} comment={comment} />
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground text-center py-2">No discussions yet. Start one!</p>
            )}
            {currentUser && (
                <CommentInput
                postId={question.id} // Effectively questionId
                onCommentSubmit={handleCommentSubmit}
                isSubmitting={isSubmittingComment}
                />
            )}
            {!currentUser && <p className="text-xs text-muted-foreground text-center py-2">Please sign in to join the discussion.</p>}
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
