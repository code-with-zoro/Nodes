
"use client";
import type { Post, User, Comment } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { ThumbsUp, MessageCircle, Share2, User as UserIcon, ChevronDown, ChevronUp, Link as LinkIcon, Users } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import Link from 'next/link';
import { mockUsers, mockComments as globalMockComments } from '@/lib/mock-data'; // Import globalMockComments
import { CommentListItem } from './comment-list-item';
import { CommentInput } from './comment-input';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';


interface PostCardProps {
  post: Post;
}

export function PostCard({ post: initialPost }: PostCardProps) {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const [post, setPost] = useState<Post>(initialPost);
  const [isLiked, setIsLiked] = useState(false);
  const [currentLikes, setCurrentLikes] = useState(post.likes);
  const [authorDetails, setAuthorDetails] = useState<User | undefined>(undefined);
  const [showComments, setShowComments] = useState(false);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [postComments, setPostComments] = useState<Comment[]>(initialPost.comments || []);


  const getInitials = (name: string) => {
    if (!name) return '?';
    const names = name.split(' ');
    return names.map((n) => n[0]).join('').toUpperCase();
  };

  useEffect(() => {
    setPost(initialPost);
    setCurrentLikes(initialPost.likes);
    setPostComments(initialPost.comments || globalMockComments[initialPost.id] || []);

    const author = mockUsers.find(u => u.id === initialPost.userId);
    setAuthorDetails(author);

    if (currentUser) {
      const likedPostsStorageKey = `likedPosts_${currentUser.id}`;
      const likedPosts: string[] = JSON.parse(localStorage.getItem(likedPostsStorageKey) || '[]');
      setIsLiked(likedPosts.includes(initialPost.id));
    }
  }, [currentUser, initialPost]);

  const handleLikeToggle = () => {
    if (!currentUser) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to like posts.",
        variant: "destructive",
      });
      return;
    }

    const likedPostsStorageKey = `likedPosts_${currentUser.id}`;
    let likedPosts: string[] = JSON.parse(localStorage.getItem(likedPostsStorageKey) || '[]');

    if (isLiked) {
      likedPosts = likedPosts.filter(id => id !== post.id);
      setIsLiked(false);
      setCurrentLikes(prev => prev - 1);
      toast({ description: "Post unliked." });
    } else {
      likedPosts.push(post.id);
      setIsLiked(true);
      setCurrentLikes(prev => prev + 1);
      toast({ description: "Post liked!" });
    }
    localStorage.setItem(likedPostsStorageKey, JSON.stringify(likedPosts));
    // Note: In a real app, post.likes would be updated on the server and refetched or optimistic UI update confirmed.
  };

  const handleCommentSubmit = async (commentText: string) => {
    if (!currentUser) {
      toast({ title: "Authentication Required", description: "Please sign in to comment.", variant: "destructive" });
      return;
    }
    setIsSubmittingComment(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 700));

    const newComment: Comment = {
      id: `comment-${post.id}-${Date.now()}`,
      postId: post.id,
      userId: currentUser.id,
      userName: currentUser.name || currentUser.displayName || "Anonymous",
      userAvatarUrl: currentUser.avatarUrl || currentUser.photoURL || `https://picsum.photos/seed/${currentUser.id}/40/40`,
      content: commentText,
      timestamp: new Date().toISOString(),
    };

    // Update mock data (simulating backend update)
    if (!globalMockComments[post.id]) {
      globalMockComments[post.id] = [];
    }
    globalMockComments[post.id].push(newComment);
    
    setPostComments(prevComments => [...prevComments, newComment]);
    setPost(prevPost => ({ ...prevPost, commentsCount: (prevPost.commentsCount || 0) + 1 }));


    setIsSubmittingComment(false);
    toast({
      title: "Comment Posted",
      description: "Your comment has been added.",
    });
  };

  const handleCopyLink = () => {
    const postUrl = `${window.location.origin}/post/${post.id}`; // Assuming a route like /post/[postId]
    navigator.clipboard.writeText(postUrl)
      .then(() => {
        toast({ description: "Link copied to clipboard!" });
      })
      .catch(err => {
        console.error("Failed to copy link: ", err);
        toast({ description: "Failed to copy link.", variant: "destructive" });
      });
  };

  const handleShareWithFriends = () => {
    toast({ description: "Sharing with friends (Feature coming soon!)" });
  };
  
  return (
    <Card className="overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300">
      <CardHeader className="flex flex-row items-center gap-3 p-4">
        <Popover>
          <PopoverTrigger asChild>
            <div className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity">
              <Avatar className="h-10 w-10" data-ai-hint="profile avatar">
                <AvatarImage src={post.authorAvatarUrl} alt={post.authorName} />
                <AvatarFallback>{getInitials(post.authorName)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-sm">{post.authorName}</p>
                <p className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(post.timestamp), { addSuffix: true })}
                </p>
              </div>
            </div>
          </PopoverTrigger>
          <PopoverContent className="w-80 z-50">
            {authorDetails ? (
              <div className="grid gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12" data-ai-hint="profile avatar large">
                      <AvatarImage src={authorDetails.avatarUrl} alt={authorDetails.name} />
                      <AvatarFallback>{getInitials(authorDetails.name)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-semibold">{authorDetails.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {authorDetails.domain} - {authorDetails.stream}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-3">{authorDetails.bio}</p>
                </div>
                <Button asChild className="w-full">
                  <Link href={`/user/${authorDetails.id}`}>
                    <UserIcon className="mr-2 h-4 w-4" /> View Profile
                  </Link>
                </Button>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">User details not available.</p>
            )}
          </PopoverContent>
        </Popover>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        {post.postType === 'idea' && post.title && (
          <h2 className="text-xl font-semibold mb-2 text-foreground">{post.title}</h2>
        )}
        {post.postType === 'photo' && post.imageUrl && (
          <div className="relative w-full aspect-video rounded-md overflow-hidden mb-3" data-ai-hint="user uploaded image">
            <Image 
              src={post.imageUrl} 
              alt={post.title || post.content.substring(0,50) || 'User uploaded image'} 
              fill
              style={{ objectFit: 'cover' }}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </div>
        )}
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{post.content}</p>
      </CardContent>
      <CardFooter className="p-4 pt-2 border-t flex-col items-stretch">
        <div className="flex justify-between">
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary" onClick={handleLikeToggle}>
            <ThumbsUp className={`mr-2 h-4 w-4 ${isLiked ? 'fill-primary text-primary' : ''}`} /> {currentLikes} Likes
            </Button>
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary" onClick={() => setShowComments(!showComments)}>
                <MessageCircle className="mr-2 h-4 w-4" /> {post.commentsCount || 0} Comments
                {showComments ? <ChevronUp className="ml-1 h-4 w-4" /> : <ChevronDown className="ml-1 h-4 w-4" />}
            </Button>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
                  <Share2 className="mr-2 h-4 w-4" /> Share
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-2">
                <div className="flex flex-col gap-1">
                  <Button variant="ghost" size="sm" onClick={handleCopyLink} className="justify-start">
                    <LinkIcon className="mr-2 h-4 w-4" /> Copy Link
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleShareWithFriends} className="justify-start">
                    <Users className="mr-2 h-4 w-4" /> Share with Friends
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
        </div>
        {showComments && (
          <div className="mt-4 pt-4 border-t">
            <h4 className="text-sm font-semibold mb-2 text-foreground">Comments</h4>
            {postComments.length > 0 ? (
              <div className="space-y-1 max-h-60 overflow-y-auto pr-2"> {/* Added scroll for many comments */}
                {postComments.map(comment => (
                  <CommentListItem key={comment.id} comment={comment} />
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground text-center py-2">No comments yet. Be the first to comment!</p>
            )}
            <CommentInput 
              postId={post.id} 
              onCommentSubmit={handleCommentSubmit}
              isSubmitting={isSubmittingComment} 
            />
          </div>
        )}
      </CardFooter>
    </Card>
  );
}

