
"use client";
import type { Post, User, Comment } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { ThumbsUp, MessageCircle, Share2, User as UserIcon, ChevronDown, ChevronUp, Link as LinkIcon, Users, Bookmark } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import Image from 'next/image';
import { useState, useEffect, memo, useCallback } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import Link from 'next/link';
import { mockUsers } from '@/lib/mock-data';
import { CommentListItem } from './comment-list-item';
import { CommentInput } from './comment-input';
import { Skeleton } from '@/components/ui/skeleton';
import dynamic from 'next/dynamic';
import { db } from '@/lib/firebase/client';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp,
  doc,
  updateDoc,
  increment,
  type Timestamp
} from 'firebase/firestore';


const SharePostDialog = dynamic(() => import('./share-post-dialog').then(mod => mod.SharePostDialog));

interface PostCardProps {
  post: Post;
}

const PostCardComponent = ({ post: initialPost }: PostCardProps) => {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const [post, setPost] = useState<Post>(initialPost);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [currentLikes, setCurrentLikes] = useState(initialPost.likes);
  const [authorDetails, setAuthorDetails] = useState<User | undefined>(undefined);
  const [showComments, setShowComments] = useState(false);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [formattedTimestamp, setFormattedTimestamp] = useState<string>('');


  const getInitials = (name: string) => {
    if (!name) return '?';
    const names = name.split(' ');
    return names.map((n) => n[0]).join('').toUpperCase();
  };

  useEffect(() => {
    setPost(initialPost);
    setCurrentLikes(initialPost.likes);
    
    if (initialPost.timestamp) {
        setFormattedTimestamp(formatDistanceToNow(new Date(initialPost.timestamp), { addSuffix: true }));
    } else {
        setFormattedTimestamp(''); 
    }


    const author = mockUsers.find(u => u.id === initialPost.userId);
    setAuthorDetails(author);

    if (currentUser) {
      const likedPostsStorageKey = `likedPosts_${currentUser.id}`;
      const likedPosts: string[] = JSON.parse(localStorage.getItem(likedPostsStorageKey) || '[]');
      setIsLiked(likedPosts.includes(initialPost.id));

      const savedPostsStorageKey = `savedPosts_${currentUser.id}`;
      const savedPosts: string[] = JSON.parse(localStorage.getItem(savedPostsStorageKey) || '[]');
      setIsSaved(savedPosts.includes(initialPost.id));
    }
  }, [currentUser, initialPost]);

  useEffect(() => {
    // This effect now correctly depends on `post.id` which comes from `initialPost`
    // and correctly sets up the Firestore listener when comments are shown.
    if (!showComments || !post.id) {
      return;
    }
    setCommentsLoading(true);
    // Assuming 'posts' is the main collection and each post document has a 'comments' subcollection
    const commentsQuery = query(
      collection(db, 'posts', post.id, 'comments'),
      orderBy('timestamp', 'asc')
    );

    const unsubscribe = onSnapshot(commentsQuery, (snapshot) => {
      const fetchedComments: Comment[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        fetchedComments.push({
          id: doc.id,
          postId: post.id,
          userId: data.userId,
          userName: data.userName,
          userAvatarUrl: data.userAvatarUrl,
          content: data.content,
          timestamp: data.timestamp as Timestamp,
        });
      });
      setComments(fetchedComments);
      setCommentsLoading(false);
    }, (error) => {
        console.error("Error fetching comments: ", error);
        toast({ title: "Error", description: "Could not load comments.", variant: "destructive" });
        setCommentsLoading(false);
    });

    return () => unsubscribe();
  }, [showComments, post.id, toast]);


  const handleLikeToggle = useCallback(() => {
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
    window.dispatchEvent(new CustomEvent('likesChanged', { detail: { postId: post.id, liked: !isLiked } }));
  }, [currentUser, isLiked, post.id, toast]);

  const handleSaveToggle = useCallback(() => {
    if (!currentUser) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to save posts.",
        variant: "destructive",
      });
      return;
    }
    const savedPostsStorageKey = `savedPosts_${currentUser.id}`;
    let savedPosts: string[] = JSON.parse(localStorage.getItem(savedPostsStorageKey) || '[]');

    if (isSaved) {
      savedPosts = savedPosts.filter(id => id !== post.id);
      setIsSaved(false);
      toast({ description: "Post unsaved." });
    } else {
      savedPosts.push(post.id);
      setIsSaved(true);
      toast({ description: "Post saved!" });
    }
    localStorage.setItem(savedPostsStorageKey, JSON.stringify(savedPosts));
    window.dispatchEvent(new CustomEvent('savedPostsChanged', { detail: { postId: post.id, saved: !isSaved } }));
  }, [currentUser, isSaved, post.id, toast]);


  const handleCommentSubmit = useCallback(async (commentText: string) => {
    if (!currentUser) {
      toast({ title: "Authentication Required", description: "Please sign in to comment.", variant: "destructive" });
      return;
    }
    setIsSubmittingComment(true);

    try {
        const newCommentData = {
            postId: post.id,
            userId: currentUser.id,
            userName: currentUser.name || "Anonymous",
            userAvatarUrl: currentUser.avatarUrl || `https://placehold.co/40x40.png`,
            content: commentText,
            timestamp: serverTimestamp(),
        };

        const commentsColRef = collection(db, 'posts', post.id, 'comments');
        await addDoc(commentsColRef, newCommentData);
        
        const postDocRef = doc(db, 'posts', post.id);
        await updateDoc(postDocRef, {
            commentsCount: increment(1)
        });

        setPost(prevPost => ({...prevPost, commentsCount: prevPost.commentsCount + 1}));

        toast({ title: "Comment Posted", description: "Your comment has been added." });
    } catch (error) {
        console.error("Error posting comment:", error);
        toast({ title: "Error", description: "Failed to post comment.", variant: "destructive" });
    } finally {
        setIsSubmittingComment(false);
    }
  }, [currentUser, post.id, toast]);

  const handleCopyLink = useCallback(() => {
    const postUrl = `${window.location.origin}/post/${post.id}`; 
    navigator.clipboard.writeText(postUrl)
      .then(() => {
        toast({ description: "Link copied to clipboard!" });
      })
      .catch(err => {
        console.error("Failed to copy link: ", err);
        toast({ description: "Failed to copy link.", variant: "destructive" });
      });
  }, [post.id, toast]);

  const handleOpenShareDialog = useCallback(() => {
    if (!currentUser) {
      toast({ title: "Authentication Required", description: "Please sign in to share posts.", variant: "destructive" });
      return;
    }
    setIsShareDialogOpen(true);
  }, [currentUser, toast]);
  
  const handleActualShare = useCallback((selectedFriendIds: string[], message: string) => {
    console.log(`Sharing post ${post.id} with friends: ${selectedFriendIds.join(', ')}. Message: ${message}`);
    toast({
      title: "Post Shared",
      description: `Shared with ${selectedFriendIds.length} friend(s). (Simulated)`,
    });
  }, [post.id, toast]);
  
  return (
    <>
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
                  <div className="text-xs text-muted-foreground">
                    {formattedTimestamp ? formattedTimestamp : <Skeleton className="h-3 w-20 inline-block" />}
                  </div>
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
                 <div className="space-y-2">
                    <div className="flex items-center gap-3">
                        <Skeleton className="h-12 w-12 rounded-full" />
                        <div>
                            <Skeleton className="h-5 w-24 mb-1" />
                            <Skeleton className="h-4 w-16" />
                        </div>
                    </div>
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-9 w-full" />
                </div>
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
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1">
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary" onClick={handleLikeToggle}>
                    <ThumbsUp className={`mr-2 h-4 w-4 ${isLiked ? 'fill-primary text-primary' : ''}`} /> {currentLikes}
                </Button>
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary" onClick={() => setShowComments(!showComments)}>
                    <MessageCircle className="mr-2 h-4 w-4" /> {post.commentsCount || 0}
                    {showComments ? <ChevronUp className="ml-1 h-3 w-3" /> : <ChevronDown className="ml-1 h-3 w-3" />}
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
                        <Button variant="ghost" size="sm" onClick={handleOpenShareDialog} className="justify-start">
                        <Users className="mr-2 h-4 w-4" /> Share with Friends
                        </Button>
                    </div>
                    </PopoverContent>
                </Popover>
            </div>
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary" onClick={handleSaveToggle}>
              <Bookmark className={`h-5 w-5 ${isSaved ? 'fill-primary text-primary' : ''}`} />
              <span className="sr-only">{isSaved ? 'Unsave Post' : 'Save Post'}</span>
            </Button>
          </div>
          {showComments && (
            <div className="mt-4 pt-4 border-t">
              <h4 className="text-sm font-semibold mb-2 text-foreground">Comments</h4>
              {commentsLoading ? (
                 <div className="space-y-3">
                    <div className="flex items-start gap-3"><Skeleton className="h-8 w-8 rounded-full" /><div className="flex-1 space-y-2"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-4 w-1/2" /></div></div>
                    <div className="flex items-start gap-3"><Skeleton className="h-8 w-8 rounded-full" /><div className="flex-1 space-y-2"><Skeleton className="h-4 w-2/3" /><Skeleton className="h-4 w-1/3" /></div></div>
                 </div>
              ) : comments.length > 0 ? (
                <div className="space-y-1 max-h-60 overflow-y-auto pr-2">
                  {comments.map(comment => (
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
      {currentUser && isShareDialogOpen && (
        <SharePostDialog
          isOpen={isShareDialogOpen}
          onOpenChange={setIsShareDialogOpen}
          post={post}
          currentUser={currentUser}
          onShare={handleActualShare}
        />
      )}
    </>
  );
}

export const PostCard = memo(PostCardComponent);

    