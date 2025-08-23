
"use client";

import type { User } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Briefcase, Sparkles, CalendarDays, UserCircle, UserPlus, MessageSquare, ShieldBan, ShieldCheck, AlertTriangle, EyeOff, ExternalLink, UserCheck as UserCheckIcon, ShieldAlert } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '@/components/auth/auth-provider';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect, useCallback, memo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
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
import { Skeleton } from '@/components/ui/skeleton';
import { db } from '@/lib/firebase/client';
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';


interface UserProfileCardProps {
  user: User;
  className?: string;
  isPageContext?: boolean;
}

const UserProfileCardComponent = ({ user, className, isPageContext = false }: UserProfileCardProps) => {
  const { user: currentUser } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isBlockedByCurrentUser, setIsBlockedByCurrentUser] = useState(false);
  const [isConnectedWithCurrentUser, setIsConnectedWithCurrentUser] = useState(false);
  const [formattedJoinedDate, setFormattedJoinedDate] = useState<string>('');

  useEffect(() => {
    if (user.joinedDate) {
      setFormattedJoinedDate(formatDistanceToNow(new Date(user.joinedDate), { addSuffix: true }));
    }
  }, [user.joinedDate]);

  const getBlockedUsers = useCallback((): string[] => {
    if (!currentUser) return [];
    if (typeof window !== 'undefined') {
        return JSON.parse(localStorage.getItem(`blockedUsers_${currentUser.id}`) || '[]');
    }
    return [];
  }, [currentUser]);

  useEffect(() => {
    if (currentUser && user) {
      const blockedUsers = getBlockedUsers();
      setIsBlockedByCurrentUser(blockedUsers.includes(user.id));

      if (currentUser.id === user.id) {
        setIsConnectedWithCurrentUser(true);
      } else {
        // In a real app, you'd check a `friends` subcollection or similar.
        // For now, we'll keep this simulated.
        setIsConnectedWithCurrentUser(false);
      }
    }
  }, [currentUser, user, getBlockedUsers]);

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (currentUser && event.key === `blockedUsers_${currentUser.id}`) {
        const updatedBlockedIds = JSON.parse(event.newValue || '[]');
        setIsBlockedByCurrentUser(updatedBlockedIds.includes(user.id));
      }
    };
    if (typeof window !== 'undefined') {
        window.addEventListener('storage', handleStorageChange);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('storage', handleStorageChange);
      }
    };
  }, [currentUser, user.id]);


  const getInitials = (name: string) => {
    if (!name) return '?';
    const names = name.split(' ');
    return names.map((n) => n[0]).join('').toUpperCase();
  };

  const isCurrentUserProfile = currentUser?.id === user.id;

  const handleConnect = useCallback(async () => {
    if (!currentUser) {
        toast({ title: "Login Required", description: "Please log in to connect.", variant: "destructive" });
        return;
    }

    try {
        const notificationsRef = collection(db, "notifications");
        // Check if a request already exists to prevent duplicates
        const q = query(notificationsRef, 
            where("type", "==", "connection_request"),
            where("actorId", "==", currentUser.id),
            where("recipientId", "==", user.id)
        );

        const existingRequest = await getDocs(q);
        if (!existingRequest.empty) {
            toast({ title: 'Request Already Sent', description: 'You have already sent a connection request to this user.', variant: 'default' });
            return;
        }

        await addDoc(notificationsRef, {
            recipientId: user.id,
            actorId: currentUser.id,
            actor: {
                id: currentUser.id,
                name: currentUser.name || "A User",
                avatarUrl: currentUser.avatarUrl || `https://placehold.co/40x40.png`,
            },
            type: "connection_request",
            message: "sent you a connection request.", // e.g. "Alice sent you a connection request"
            isRead: false,
            status: "pending", // pending, accepted, declined
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });
        toast({ title: 'Connection Request Sent', description: `Your request to connect with ${user.name} has been sent.`, variant: "default" });
    } catch (error) {
        console.error("Error sending connection request:", error);
        toast({ title: 'Error', description: 'Could not send connection request. Please try again.', variant: "destructive" });
    }
  }, [currentUser, user.id, user.name, toast]);

  const createOrGetChat = async (targetUser: User): Promise<string | null> => {
    if (!currentUser) return null;

    const chatsRef = collection(db, 'chats');
    const q = query(
      chatsRef,
      where('participantIds', 'array-contains', currentUser.id)
    );
    const querySnapshot = await getDocs(q);

    let existingChatId: string | null = null;
    querySnapshot.forEach((doc) => {
      const chat = doc.data();
      if (chat.participantIds.includes(targetUser.id)) {
        existingChatId = doc.id;
      }
    });

    if (existingChatId) {
      return existingChatId;
    }

    // Create a new chat
    try {
      const newChatDoc = await addDoc(chatsRef, {
        participantIds: [currentUser.id, targetUser.id],
        participants: [
          { id: currentUser.id, name: currentUser.name, avatarUrl: currentUser.avatarUrl, email: currentUser.email },
          { id: targetUser.id, name: targetUser.name, avatarUrl: targetUser.avatarUrl, email: targetUser.email },
        ],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return newChatDoc.id;
    } catch (error) {
      console.error("Error creating chat:", error);
      toast({ title: "Error", description: "Could not create a new chat.", variant: "destructive"});
      return null;
    }
  };

  const handleMessage = async () => {
    if (!currentUser) {
      toast({ title: 'Login Required', description: 'Please log in to send messages.', variant: 'destructive' });
      return;
    }
    // Simulate connection for demo purposes
    if (true) { // Changed from isConnectedWithCurrentUser to allow messaging for demo
      const chatId = await createOrGetChat(user);
      if (chatId) {
        router.push(`/messages/${chatId}`);
      }
    } else {
      toast({
        title: 'Not Connected',
        description: `You need to be connected with ${user.name} to send messages. Please send a connection request first.`,
        variant: 'default',
        action: <Button onClick={handleConnect} disabled={isBlockedByCurrentUser}>Connect</Button>,
      });
    }
  };

  const performBlockToggle = useCallback(() => {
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
    const currentlyBlocked = blockedUsers.includes(user.id);


    if (currentlyBlocked) {
      blockedUsers = blockedUsers.filter(id => id !== user.id);
      toast({ title: 'User Unblocked', description: `${user.name} has been unblocked.`, variant: 'default' });
    } else {
      if (!blockedUsers.includes(user.id)) {
        blockedUsers.push(user.id);
      }
      toast({ title: 'User Blocked', description: `${user.name} has been blocked. You will no longer see their posts or be able to interact with them.`, variant: 'destructive' });
    }
    if (typeof window !== 'undefined') {
        localStorage.setItem(blockedKey, JSON.stringify(blockedUsers));
        window.dispatchEvent(new StorageEvent('storage', {
            key: blockedKey,
            newValue: JSON.stringify(blockedUsers),
            oldValue: JSON.stringify(currentlyBlocked ? [...blockedUsers, user.id] : blockedUsers.filter(id => id !== user.id))
        }));
    }
    setIsBlockedByCurrentUser(!currentlyBlocked);
  }, [currentUser, user.id, user.name, getBlockedUsers, toast]);

  if (!isCurrentUserProfile && isBlockedByCurrentUser && isPageContext) {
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
    <Card className={cn("shadow-lg flex flex-col h-full overflow-hidden", className)}>
      {isPageContext && user.backgroundUrl && (
        <div className="relative w-full h-40 md:h-52" data-ai-hint="profile background banner">
          <Image
            src={user.backgroundUrl}
            alt={`${user.name}'s background`}
            fill
            style={{objectFit: 'cover'}}
            priority={true}
          />
        </div>
      )}
      <CardHeader className={cn(
        "flex flex-col items-center text-center",
        isPageContext ? "p-6 pt-0 -mt-12 z-10" : "p-4 bg-muted/30"
      )}>
        <Avatar
          className={cn(
            "ring-4 ring-background ring-offset-0",
            isPageContext ? "h-24 w-24 mb-3" : "h-16 w-16 mb-2 ring-2 ring-primary"
          )}
          data-ai-hint="person avatar"
        >
          <AvatarImage src={user.avatarUrl} alt={user.name} />
          <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
        </Avatar>
        <div className="flex items-center">
            <CardTitle className={cn(isPageContext ? "text-2xl" : "text-lg font-semibold")}>{user.name}</CardTitle>
            {user.isVerified && (
                <ShieldCheck className={cn("w-5 h-5 text-green-500 ml-2 shrink-0", isPageContext ? "mt-1" : "")} title="Verified Account" />
            )}
        </div>

        {isPageContext ? (
            <>
                <CardDescription className="flex items-center gap-1 text-sm text-muted-foreground">
                  <UserCircle className="w-4 h-4" /> {user.domain}{user.stream ? ` - ${user.stream}` : ''}
                </CardDescription>
                <div className="text-xs text-muted-foreground mt-1">
                  Joined {formattedJoinedDate || <Skeleton className="h-3 w-20 inline-block" />}
                </div>
            </>
        ) : (
            <CardDescription className="flex flex-col items-center gap-0.5 text-xs text-muted-foreground mt-1">
                <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" /> {user.domain}</span>
                <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> Radius: {user.radiusPreference}km</span>
            </CardDescription>
        )}
      </CardHeader>

      <CardContent className={cn("flex-grow space-y-3", isPageContext ? "p-6" : "p-4 pt-2")}>
        {(isPageContext && user.bio ) && (
          <div>
            <h4 className="font-semibold mb-1 text-sm text-foreground">Bio</h4>
            <p className={cn("text-sm text-muted-foreground", "line-clamp-3")}>
              {user.bio}
            </p>
          </div>
        )}

        {isPageContext && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="flex items-start gap-2">
                <Briefcase className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                <div><span className="font-medium">Domain:</span> {user.domain}</div>
              </div>
              <div className="flex items-start gap-2">
                <Briefcase className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                <div><span className="font-medium">Stream:</span> {user.stream}</div>
              </div>
              {user.location && (
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                  <div><span className="font-medium">Location:</span> Approx. {user.radiusPreference}km radius</div>
                </div>
              )}
              <div className="flex items-start gap-2">
                <CalendarDays className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                <div><span className="font-medium">Radius Pref:</span> {user.radiusPreference} km</div>
              </div>
            </div>
        )}

        {isPageContext && (
            <h4 className="font-semibold mb-2 text-sm flex items-center gap-1 text-foreground">
                <Sparkles className="w-4 h-4 text-primary" /> Interests
            </h4>
        )}
        {(isPageContext || user.interests.length > 0) && (
            <div className="flex flex-wrap gap-1">
                {user.interests.slice(0, isPageContext ? user.interests.length : 2).map((interest) => (
                <Badge key={interest} variant="secondary" className="font-normal text-xs">{interest}</Badge>
                ))}
                {!isPageContext && user.interests.length > 2 && (
                <Badge variant="outline" className="font-normal text-xs">+{user.interests.length - 2} more</Badge>
                )}
                {user.interests.length === 0 && isPageContext && <p className="text-xs text-muted-foreground">No interests listed.</p>}
            </div>
        )}

        {isCurrentUserProfile && !user.isVerified && isPageContext && (
          <Card className="mt-6 border-primary/50 bg-primary/5">
            <CardContent className="p-4 text-center">
              <ShieldAlert className="w-8 h-8 text-primary mx-auto mb-2" />
              <p className="text-sm font-semibold text-foreground mb-1">Your account is not verified.</p>
              <p className="text-xs text-muted-foreground mb-3">Get verified to build trust and display a verification badge.</p>
              <Button asChild size="sm" variant="default">
                <Link href="/settings?tab=verification">
                  Get Verified
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
        {!isCurrentUserProfile && !user.isVerified && isPageContext && (
          <div className="mt-4 flex items-center gap-2 p-3 rounded-md border border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>This user has not completed identity verification.</span>
          </div>
        )}

      </CardContent>

      {!isCurrentUserProfile && !isPageContext && ( // Action buttons only for non-page context (e.g., search results)
        <CardFooter className="p-2 border-t bg-muted/20 flex items-center">
          <Link href={`/user/${user.id}`} passHref className="flex-1">
            <Button variant="outline" size="sm" className="w-full">
              <ExternalLink className="mr-2 h-4 w-4" /> View Profile
            </Button>
          </Link>
          <Button
            size="icon"
            variant={isConnectedWithCurrentUser ? "ghost" : "default"}
            onClick={!isConnectedWithCurrentUser ? handleConnect : undefined}
            disabled={isBlockedByCurrentUser || isConnectedWithCurrentUser}
            title={isConnectedWithCurrentUser ? "Connected" : "Connect"}
            className={cn("p-0 w-9 h-9 ml-2", isConnectedWithCurrentUser ? "cursor-default" : "")}
          >
            {isConnectedWithCurrentUser ?
              <UserCheckIcon className="h-4 w-4 text-accent" /> :
              <UserPlus className="h-4 w-4" />
            }
            <span className="sr-only">{isConnectedWithCurrentUser ? 'Connected' : 'Connect'}</span>
          </Button>
        </CardFooter>
      )}

      {!isCurrentUserProfile && isPageContext && ( // Action buttons for other user's profile page
        <CardFooter className={cn(
            "gap-2 border-t bg-muted/20 mt-auto",
            "p-3 flex-col sm:flex-row"
        )}>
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
                disabled={isCurrentUserProfile}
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

export const UserProfileCard = memo(UserProfileCardComponent);
