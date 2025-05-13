
"use client";

import type { User } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Briefcase, Sparkles, CalendarDays, UserCircle, UserPlus, MessageSquare, ShieldBan, ShieldCheck, AlertTriangle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '@/components/auth/auth-provider';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect, useCallback } from 'react';
import { mockChats } from '@/lib/mock-data'; // For checking existing chats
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

interface UserProfileCardProps {
  user: User;
  className?: string;
}

export function UserProfileCard({ user, className }: UserProfileCardProps) {
  const { user: currentUser } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isBlocked, setIsBlocked] = useState(false);
  const [isConnected, setIsConnected] = useState(false); // Simulate connection status

  const getBlockedUsers = useCallback((): string[] => {
    if (!currentUser) return [];
    const blockedKey = `blockedUsers_${currentUser.id}`;
    return JSON.parse(localStorage.getItem(blockedKey) || '[]');
  }, [currentUser]);

  // Simulate checking connection status
  useEffect(() => {
    if (currentUser && user) {
      // In a real app, this would be a check against a connections list or API
      // For mock, let's check if a chat already exists between them
      const existingChat = mockChats.find(chat => 
        chat.participantIds.includes(currentUser.id) && chat.participantIds.includes(user.id)
      );
      setIsConnected(!!existingChat);
    }
  }, [currentUser, user]);


  useEffect(() => {
    if (currentUser && user) {
      const blockedUsers = getBlockedUsers();
      setIsBlocked(blockedUsers.includes(user.id));
    }
  }, [currentUser, user, getBlockedUsers]);

  const getInitials = (name: string) => {
    const names = name.split(' ');
    return names.map((n) => n[0]).join('').toUpperCase();
  };

  const isCurrentUserProfile = currentUser?.id === user.id;

  const handleConnect = () => {
    // Simulate connection request
    toast({ title: 'Connection Request Sent', description: `Your connection request to ${user.name} has been sent. Please wait for them to accept.` });
    // In a real app, you'd update connection status here or upon acceptance.
    // For demo, we'll just show the toast.
    // setIsConnected(true); // Optimistic UI update if request auto-connects or for simulation
  };

  const handleMessage = () => {
    if (!currentUser) {
      toast({ title: 'Login Required', description: 'Please log in to send messages.', variant: 'destructive' });
      return;
    }
    if (isConnected) {
      // Try to find an existing chat
      const existingChat = mockChats.find(chat => 
        chat.participantIds.includes(currentUser.id) && chat.participantIds.includes(user.id)
      );
      if (existingChat) {
        router.push(`/messages/${existingChat.id}`);
      } else {
        // This case should ideally not happen if isConnected is true based on existing chats,
        // but as a fallback, or if connection doesn't mean an immediate chat object.
        toast({ title: 'Start a new Chat', description: `Redirecting to messages to start a chat with ${user.name}... (Feature in progress)`});
        // Potentially: router.push(`/messages/new?userId=${user.id}`);
      }
    } else {
      toast({
        title: 'Not Connected',
        description: `You need to be connected with ${user.name} to send messages. Please send a connection request first.`,
        variant: 'default',
        action: <Button onClick={handleConnect}>Connect</Button>,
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

    if (isBlocked) {
      // Unblock user
      blockedUsers = blockedUsers.filter(id => id !== user.id);
      localStorage.setItem(blockedKey, JSON.stringify(blockedUsers));
      setIsBlocked(false);
      toast({ title: 'User Unblocked', description: `${user.name} has been unblocked.`, variant: 'default' });
    } else {
      // Block user
      if (!blockedUsers.includes(user.id)) {
        blockedUsers.push(user.id);
        localStorage.setItem(blockedKey, JSON.stringify(blockedUsers));
        setIsBlocked(true);
        toast({ title: 'User Blocked', description: `${user.name} has been blocked. You will no longer see their posts or be able to interact with them.`, variant: 'destructive' });
      }
    }
    // Trigger a storage event to update other components if necessary
    window.dispatchEvent(new StorageEvent('storage', { key: blockedKey }));
  };


  return (
    <Card className={className}>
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
                 {/* Actual location not shown for privacy, only radius */}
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
        <CardFooter className="flex flex-col sm:flex-row gap-2 pt-4 p-3 border-t bg-muted/20">
          <Button size="sm" className="w-full sm:flex-1" onClick={handleConnect} disabled={isConnected}>
            <UserPlus className="mr-2 h-4 w-4" /> {isConnected ? 'Connected' : 'Connect'}
          </Button>
          <Button size="sm" variant="outline" className="w-full sm:flex-1" onClick={handleMessage}>
            <MessageSquare className="mr-2 h-4 w-4" /> Message
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button 
                size="sm"
                variant={isBlocked ? "secondary" : "destructive"} 
                className="w-full sm:flex-1"
              >
                {isBlocked ? <ShieldCheck className="mr-2 h-4 w-4" /> : <ShieldBan className="mr-2 h-4 w-4" />}
                {isBlocked ? 'Unblock' : 'Block'}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center">
                  <AlertTriangle className="mr-2 h-5 w-5 text-destructive"/> 
                  {isBlocked ? 'Unblock User?' : 'Block User?'}
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {isBlocked 
                    ? `Are you sure you want to unblock ${user.name}? They will be able to see your profile and posts again.`
                    : `Are you sure you want to block ${user.name}? You will no longer see their posts, and they won't be able to interact with you.`
                  }
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction 
                  onClick={performBlockToggle} 
                  className={!isBlocked ? 'bg-destructive hover:bg-destructive/90 text-destructive-foreground' : ''}
                >
                  {isBlocked ? 'Unblock' : 'Block'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardFooter>
      )}
    </Card>
  );
}
