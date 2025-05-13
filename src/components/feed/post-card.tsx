
"use client";
import type { Post, User } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { ThumbsUp, MessageCircle, Share2, User as UserIcon } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth/auth-provider'; // To get current user
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import Link from 'next/link';
import { mockUsers } from '@/lib/mock-data';


interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const [isLiked, setIsLiked] = useState(false);
  const [currentLikes, setCurrentLikes] = useState(post.likes);
  const [authorDetails, setAuthorDetails] = useState<User | undefined>(undefined);

  const getInitials = (name: string) => {
    if (!name) return '?';
    const names = name.split(' ');
    return names.map((n) => n[0]).join('').toUpperCase();
  };

  useEffect(() => {
    // Find author details from mockUsers
    const author = mockUsers.find(u => u.id === post.userId);
    setAuthorDetails(author);

    if (currentUser) {
      const likedPostsStorageKey = `likedPosts_${currentUser.id}`;
      const likedPosts: string[] = JSON.parse(localStorage.getItem(likedPostsStorageKey) || '[]');
      setIsLiked(likedPosts.includes(post.id));
    }
  }, [currentUser, post.id, post.userId]);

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
      // Unlike
      likedPosts = likedPosts.filter(id => id !== post.id);
      setIsLiked(false);
      setCurrentLikes(prev => prev - 1);
      toast({
        description: "Post unliked.",
      });
    } else {
      // Like
      likedPosts.push(post.id);
      setIsLiked(true);
      setCurrentLikes(prev => prev + 1);
       toast({
        description: "Post liked!",
      });
    }
    localStorage.setItem(likedPostsStorageKey, JSON.stringify(likedPosts));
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
      <CardFooter className="p-4 pt-2 border-t flex justify-between">
        <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary" onClick={handleLikeToggle}>
          <ThumbsUp className={`mr-2 h-4 w-4 ${isLiked ? 'fill-primary text-primary' : ''}`} /> {currentLikes} Likes
        </Button>
        <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
          <MessageCircle className="mr-2 h-4 w-4" /> {post.commentsCount} Comments
        </Button>
        <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
          <Share2 className="mr-2 h-4 w-4" /> Share
        </Button>
      </CardFooter>
    </Card>
  );
}
