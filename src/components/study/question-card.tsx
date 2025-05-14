
"use client";

import React, { useState, useEffect } from 'react';
import type { StudyQuestion, Comment, User } from '@/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp, MessageSquare, Play, SendHorizontal } from 'lucide-react'; // Added Play, SendHorizontal
import { CommentInput } from '@/components/feed/comment-input';
import { CommentListItem } from '@/components/feed/comment-list-item';
import { useAuth } from '@/components/auth/auth-provider';
import { mockStudyQuestionComments } from '@/lib/mock-data'; 
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label'; // Added Label
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'; // Added Select components
import { Textarea } from '@/components/ui/textarea'; // Added Textarea
import { useToast } from '@/hooks/use-toast';


interface QuestionCardProps {
  question: StudyQuestion;
}

export function QuestionCard({ question }: QuestionCardProps) {
  const [showAnswer, setShowAnswer] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const { user: currentUser } = useAuth();
  const { toast } = useToast();

  // Mock compiler state
  const [code, setCode] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const isCodeQuestion = ['DSA', 'Web Development'].includes(question.domain);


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
    
    if (!mockStudyQuestionComments[question.id]) {
      mockStudyQuestionComments[question.id] = [];
    }
    mockStudyQuestionComments[question.id].push(newComment);

    setIsSubmittingComment(false);
  };

  const handleRunCode = () => {
    toast({
      title: "Run Code (Simulated)",
      description: `Running ${selectedLanguage} code... (This is a UI demonstration)`,
    });
    console.log("Simulated Run Code:", { language: selectedLanguage, code });
  };

  const handleSubmitSolution = () => {
     toast({
      title: "Submit Solution (Simulated)",
      description: `Submitting ${selectedLanguage} solution... (This is a UI demonstration)`,
    });
    console.log("Simulated Submit Solution:", { language: selectedLanguage, code });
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
        <Button variant="outline" size="sm" onClick={() => setShowAnswer(!showAnswer)} className={isCodeQuestion ? "mb-6" : "mb-0"}>
          {showAnswer ? <ChevronUp className="mr-2 h-4 w-4" /> : <ChevronDown className="mr-2 h-4 w-4" />}
          {showAnswer ? 'Hide Answer' : 'Show Answer'}
        </Button>

        {isCodeQuestion && (
        <div className="mt-6 pt-6 border-t">
          <h4 className="font-medium text-md text-foreground mb-4">Solve this problem:</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <Label htmlFor={`language-select-${question.id}`} className="mb-1.5 block text-sm font-medium">Language</Label>
              <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                <SelectTrigger id={`language-select-${question.id}`} className="w-full md:w-[200px]">
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="javascript">JavaScript</SelectItem>
                  <SelectItem value="python">Python</SelectItem>
                  <SelectItem value="java">Java</SelectItem>
                  <SelectItem value="cpp">C++</SelectItem>
                  <SelectItem value="html">HTML</SelectItem>
                  <SelectItem value="css">CSS</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="mb-4">
            <Label htmlFor={`code-editor-${question.id}`} className="mb-1.5 block text-sm font-medium">Your Code</Label>
            <Textarea
              id={`code-editor-${question.id}`}
              placeholder={`// Write your ${selectedLanguage} code here...`}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="min-h-[250px] font-mono text-sm bg-card border shadow-sm rounded-md p-3 focus-visible:ring-2 focus-visible:ring-ring"
              spellCheck="false"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button variant="secondary" onClick={handleRunCode} className="w-full sm:w-auto">
              <Play className="mr-2 h-4 w-4" /> Run Code
            </Button>
            <Button onClick={handleSubmitSolution} className="w-full sm:w-auto">
              <SendHorizontal className="mr-2 h-4 w-4" /> Submit Solution
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-3 italic">
            Note: Code execution, submission, and validation are simulated for this demo.
          </p>
        </div>
      )}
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

