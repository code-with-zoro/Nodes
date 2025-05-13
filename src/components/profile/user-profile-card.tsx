
"use client";

import type { User } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Briefcase, Sparkles, CalendarDays, UserCircle, UserPlus, MessageSquare, ShieldBan, ShieldCheck, AlertTriangle, EyeOff } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '@/components/auth/auth-provider';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect, useCallback } from 'react';
import { mockChats, mockUsers } from '@/lib/mock-data'; // For checking existing chats
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from '@/lib/utils';

interface UserProfileCardProps {
  user: User;
  className?: string;
  isPageContext?: boolean; // To know if it's displayed on a dedicated user page
}

export function UserProfileCard({ user, className, isPageContext = false }: UserProfileCardProps) {
  const { user: currentUser } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isBlockedByCurrentUser, setIsBlockedByCurrentUser] = useState(false);
  const [isConnectedWithCurrentUser, setIsConnectedWithCurrentUser] = useState(false);

  const getBlockedUsers = useCallback((): string[] => {
    if (!currentUser) return [];
    const blockedKey = `blockedUsers_${currentUser.id}`;
    return JSON.parse(localStorage.getItem(blockedKey) || '[]');
  }, [currentUser]);

  useEffect(() => {
    if (currentUser && user) {
      const blockedUsers = getBlockedUsers();
      setIsBlockedByCurrentUser(blockedUsers.includes(user.id));

      const existingChat = mockChats.find(chat => 
        chat.participantIds.includes(currentUser.id) && chat.participantIds.includes(user.id)
      );
      setIsConnectedWithCurrentUser(!!existingChat);
    }
  }, [currentUser, user, getBlockedUsers]);
  
  // Listener for storage changes to update blocked status dynamically
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (currentUser && event.key === `blockedUsers_${currentUser.id}`) {
        const updatedBlockedIds = JSON.parse(event.newValue || '[]');
        setIsBlockedByCurrentUser(updatedBlockedIds.includes(user.id));
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [currentUser, user.id]);


  const getInitials = (name: string) => {
    const names = name.split(' ');
    return names.map((n) => n[0]).join('').toUpperCase();
  };

  const isCurrentUserProfile = currentUser?.id === user.id;

  const handleConnect = () => {
    if (!currentUser) {
        toast({ title: "Login Required", description: "Please log in to connect.", variant: "destructive" });
        return;
    }
    // Simulate connection request
    toast({ title: 'Connection Request Sent', description: `Your connection request to ${user.name} has been sent. Please wait for them to accept.` });
    // In a real app, you'd update connection status here or upon acceptance.
    // For demo, we could optimistically update or wait for a "connection accepted" event.
    // setIsConnectedWithCurrentUser(true); // Example of optimistic update
  };

  const handleMessage = () => {
    if (!currentUser) {
      toast({ title: 'Login Required', description: 'Please log in to send messages.', variant: 'destructive' });
      return;
    }
    if (isConnectedWithCurrentUser) {
      const existingChat = mockChats.find(chat => 
        chat.participantIds.includes(currentUser.id) && chat.participantIds.includes(user.id)
      );
      if (existingChat) {
        router.push(`/messages/${existingChat.id}`);
      } else {
        // This ideally creates a new chat. For mock, we'll assume one should exist if connected.
        // Or, find the user in mockUsers and create a new chat instance.
        const newChatId = `chat-${Date.now()}`;
        const newChat = {
          id: newChatId,
          participantIds: [currentUser.id, user.id],
          participants: [
            { id: currentUser.id, name: currentUser.name, avatarUrl: currentUser.avatarUrl, email: currentUser.email },
            { id: user.id, name: user.name, avatarUrl: user.avatarUrl, email: user.email },
          ],
          lastMessage: {
            content: `Chat started with ${user.name}`,
            timestamp: new Date().toISOString(),
            senderId: currentUser.id,
          },
          unreadCount: 0,
        };
        mockChats.push(newChat); // Add to mock data
        router.push(`/messages/${newChatId}`);
        toast({ title: 'New Chat Started', description: `You can now message ${user.name}.`});
      }
    } else {
      toast({
        title: 'Not Connected',
        description: `You need to be connected with ${user.name} to send messages. Please send a connection request first.`,
        variant: 'default',
        action: <Button onClick={handleConnect} disabled={isConnectedWithCurrentUser}>Connect</Button>,
      });
    }
  };

  const performBlockToggle = () => {
    if (!currentUser) {
      toast({ title: 'Error', description: 'You must be logged in to block users.', variant: 'destructive' });
      return;
    }
    if (currentUser.id === user.id) {
      toast({ title: 'Error', description: 'You cannot block yourself.', variant: 'destructive' });
      return;
    }

    const blockedKey = `blockedUsers_${currentUser.id}`;
    let blockedUsers = getBlockedUsers();

    if (isBlockedByCurrentUser) {
      blockedUsers = blockedUsers.filter(id => id !== user.id);
      toast({ title: 'User Unblocked', description: `${user.name} has been unblocked.`, variant: 'default' });
    } else {
      if (!blockedUsers.includes(user.id)) {
        blockedUsers.push(user.id);
      }
      toast({ title: 'User Blocked', description: `${user.name} has been blocked. You will no longer see their posts or be able to interact with them.`, variant: 'destructive' });
    }
    localStorage.setItem(blockedKey, JSON.stringify(blockedUsers));
    setIsBlockedByCurrentUser(!isBlockedByCurrentUser); // Update local state immediately
    window.dispatchEvent(new StorageEvent('storage', { key: blockedKey, newValue: JSON.stringify(blockedUsers) })); // Notify other components
  };

  if (!isCurrentUserProfile && isBlockedByCurrentUser && isPageContext) {
    // Render a minimal card when the profile page being viewed is of a blocked user
    return (
      <Card className={cn("shadow-lg border-destructive", className)}>
        <CardHeader className="flex flex-col items-center text-center p-6 bg-destructive/10">
          <Avatar className="h-24 w-24 mb-4 ring-2 ring-destructive ring-offset-2 ring-offset-background" data-ai-hint="blocked user avatar">
            <AvatarImage src={user.avatarUrl} alt={user.name} />
            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
          </Avatar>
          <CardTitle className="text-2xl">{user.name}</CardTitle>
          <Badge variant="destructive" className="mt-2">Blocked</Badge>
        </CardHeader>
        <CardContent className="p-6 text-center">
          <EyeOff className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">You have blocked this user. Unblock to see their profile and posts.</p>
        </CardContent>
        <CardFooter className="flex justify-center p-4 border-t bg-muted/20">
           <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button size="sm" variant="secondary" className="w-full sm:w-auto">
                <ShieldCheck className="mr-2 h-4 w-4" /> Unblock
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center">
                  <AlertTriangle className="mr-2 h-5 w-5 text-primary"/> Unblock User?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to unblock {user.name}? They will be able to see your profile and posts again, and you will see theirs.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={performBlockToggle}>
                  Unblock
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardFooter>
      </Card>
    );
  }


  return (
    <Card className={cn("shadow-lg", className)}>
      <CardHeader className="flex flex-col items-center text-center p-6 bg-muted/30">
        <Avatar className="h-24 w-24 mb-4 ring-2 ring-primary ring-offset-2 ring-offset-background" data-ai-hint="person avatar">
          <AvatarImage src={user.avatarUrl} alt={user.name} />
          <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
        </Avatar>
        <CardTitle className="text-2xl">{user.name}</CardTitle>
        <CardDescription className="flex items-center gap-1 text-muted-foreground">
          <UserCircle className="w-4 h-4" /> {user.domain} - {user.stream}
        </CardDescription>
        <p className="text-xs text-muted-foreground mt-1">
          Joined {formatDistanceToNow(new Date(user.joinedDate), { addSuffix: true })}
        </p>
      </CardHeader>
      <CardContent className="space-y-4 p-6">
        <div>
          <h4 className="font-semibold mb-1 text-sm text-foreground">Bio</h4>
          <p className="text-sm text-muted-foreground line-clamp-3">{user.bio || 'No bio provided.'}</p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="flex items-start gap-2">
            <Briefcase className="w-4 h-4 mt-0.5 text-primary shrink-0" />
            <div>
              <span className="font-medium">Domain:</span> {user.domain}
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Briefcase className="w-4 h-4 mt-0.5 text-primary shrink-0" />
            <div>
              <span className="font-medium">Stream:</span> {user.stream}
            </div>
          </div>
          {user.location && (
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 mt-0.5 text-primary shrink-0" />
              <div>
                 <span className="font-medium">Location:</span> Approx. {user.radiusPreference}km radius 
              </div>
            </div>
          )}
           <div className="flex items-start gap-2">
            <CalendarDays className="w-4 h-4 mt-0.5 text-primary shrink-0" />
            <div>
              <span className="font-medium">Radius Pref:</span> {user.radiusPreference} km
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-2 text-sm flex items-center gap-1 text-foreground">
            <Sparkles className="w-4 h-4 text-primary" /> Interests
          </h4>
          <div className="flex flex-wrap gap-2">
            {user.interests.map((interest) => (
              <Badge key={interest} variant="secondary" className="font-normal">{interest}</Badge>
            ))}
             {user.interests.length === 0 && <p className="text-xs text-muted-foreground">No interests listed.</p>}
          </div>
        </div>
      </CardContent>
      {!isCurrentUserProfile && (
        <CardFooter className="flex flex-col sm:flex-row gap-2 p-3 border-t bg-muted/20">
          <Button size="sm" className="w-full sm:flex-1" onClick={handleConnect} disabled={isConnectedWithCurrentUser || isBlockedByCurrentUser}>
            <UserPlus className="mr-2 h-4 w-4" /> {isConnectedWithCurrentUser ? 'Connected' : 'Connect'}
          </Button>
          <Button size="sm" variant="outline" className="w-full sm:flex-1" onClick={handleMessage} disabled={isBlockedByCurrentUser}>
            <MessageSquare className="mr-2 h-4 w-4" /> Message
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button 
                size="sm"
                variant={isBlockedByCurrentUser ? "secondary" : "destructive"} 
                className="w-full sm:flex-1"
              >
                {isBlockedByCurrentUser ? <ShieldCheck className="mr-2 h-4 w-4" /> : <ShieldBan className="mr-2 h-4 w-4" />}
                {isBlockedByCurrentUser ? 'Unblock' : 'Block'}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center">
                  <AlertTriangle className="mr-2 h-5 w-5 text-destructive"/> 
                  {isBlockedByCurrentUser ? 'Unblock User?' : 'Block User?'}
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {isBlockedByCurrentUser 
                    ? `Are you sure you want to unblock ${user.name}? They will be able to see your profile and posts again, and you will see theirs.`
                    : `Are you sure you want to block ${user.name}? You will no longer see their posts, and they won't be able to interact with you.`
                  }
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction 
                  onClick={performBlockToggle} 
                  className={!isBlockedByCurrentUser ? 'bg-destructive hover:bg-destructive/90 text-destructive-foreground' : ''}
                >
                  {isBlockedByCurrentUser ? 'Unblock' : 'Block'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardFooter>
      )}
    </Card>
  );
}

