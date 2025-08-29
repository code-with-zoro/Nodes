
"use client";

import Link from 'next/link';
import type { Notification, User } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { ChevronRight, UserPlus } from 'lucide-react';
import { useEffect, useState, memo, useCallback } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase/client';
import { doc, updateDoc, writeBatch, collection, getDoc, runTransaction, increment, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../auth/auth-provider';

interface NotificationItemProps {
  notification: Notification;
  onUpdate: (notificationId: string, updates: Partial<Notification>) => void;
}

const NotificationItemComponent = ({ notification, onUpdate }: NotificationItemProps) => {
  const [formattedTimestamp, setFormattedTimestamp] = useState<string>('');
  const { toast } = useToast();
  const { user: currentUser } = useAuth();


  useEffect(() => {
    if (notification.createdAt) {
      const date = (notification.createdAt as any).toDate ? (notification.createdAt as any).toDate() : new Date(notification.createdAt as any);
      setFormattedTimestamp(formatDistanceToNow(date, { addSuffix: true }));
    }
  }, [notification.createdAt]);

  const getInitials = (name: string) => {
    if (!name) return '?';
    const names = name.split(' ');
    return names.map((n) => n[0]).join('').toUpperCase();
  };

  const handleCommunityRequestAction = useCallback(async (action: 'accepted' | 'declined') => {
    if (!currentUser || !notification.communityId) {
        toast({ title: "Error", description: "You must be logged in.", variant: "destructive" });
        return;
    }
    
    try {
        await runTransaction(db, async (transaction) => {
            const communityRef = doc(db, 'communities', notification.communityId!);
            const memberRef = doc(communityRef, 'members', notification.actor.id);
            const notifRef = doc(db, 'notifications', notification.id);

            const communityDoc = await transaction.get(communityRef);
            if (!communityDoc.exists()) throw "Community does not exist!";
            if(communityDoc.data().creatorId !== currentUser.id) throw "Not authorized to perform this action.";

            // Update the original notification
            transaction.update(notifRef, { status: action, isRead: true, updatedAt: serverTimestamp() });
            
            if (action === 'accepted') {
                // Add user to members subcollection and increment memberCount
                transaction.set(memberRef, { joinedAt: serverTimestamp() });
                transaction.update(communityRef, { memberCount: increment(1) });
                
                // (Optional) Send a notification to the user who requested to join
                 const newNotifRef = doc(collection(db, 'notifications'));
                 transaction.set(newNotifRef, {
                    recipientId: notification.actor.id,
                    actor: { id: currentUser.id, name: "Community" },
                    type: "system",
                    message: `Your request to join "${communityDoc.data().name}" has been accepted.`,
                    isRead: false,
                    targetLink: `/community/${notification.communityId}`,
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp()
                 });
            }
        });
        
        onUpdate(notification.id, { status: action, isRead: true });
        toast({
            title: `Request ${action}`,
            description: `You have ${action} the request from ${notification.actor.name}.`,
        });

    } catch (error) {
        console.error("Error handling community request:", error);
        toast({ title: "Error", description: "Could not complete the action.", variant: "destructive" });
    }
  }, [notification, currentUser, toast, onUpdate]);


  const handleConnectionAction = useCallback(async (action: 'accepted' | 'declined') => {
    if (!currentUser) {
        toast({ title: "Error", description: "You must be logged in.", variant: "destructive" });
        return;
    }
    const notifRef = doc(db, 'notifications', notification.id);

    try {
      const batch = writeBatch(db);

      // Update the original notification status
      batch.update(notifRef, { status: action, isRead: true, updatedAt: new Date() });

      if (action === 'accepted') {
        // Create a new notification for the user who sent the request
        const newNotifRef = doc(collection(db, 'notifications'));
        batch.set(newNotifRef, {
            recipientId: notification.actor.id,
            actor: {
                id: currentUser.id,
                name: currentUser.name || "A User",
                avatarUrl: currentUser.avatarUrl || '',
            },
            type: "connection_accepted",
            message: "accepted your connection request.",
            isRead: false,
            createdAt: new Date(),
            updatedAt: new Date(),
        });
        
        // Add each user to the other's connections subcollection
        const currentUserConnectionRef = doc(db, 'users', currentUser.id, 'connections', notification.actor.id);
        const actorConnectionRef = doc(db, 'users', notification.actor.id, 'connections', currentUser.id);

        batch.set(currentUserConnectionRef, { connectedAt: new Date() });
        batch.set(actorConnectionRef, { connectedAt: new Date() });
      }
      
      await batch.commit();

      onUpdate(notification.id, { status: action, isRead: true });

      toast({
        title: `Request ${action}`,
        description: `You have ${action} the connection request from ${notification.actor.name}.`,
      });
    } catch (error) {
      console.error("Error handling connection action:", error);
      toast({ title: "Error", description: "Could not update the connection status.", variant: "destructive" });
    }
  }, [notification, onUpdate, toast, currentUser]);

  const renderActionButtons = () => {
    if (notification.status !== 'pending') return null;

    if (notification.type === 'connection_request') {
       return (
        <div className="flex gap-2 mt-2">
          <Button size="sm" onClick={() => handleConnectionAction('accepted')}>
            Accept
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleConnectionAction('declined')}>
            Decline
          </Button>
        </div>
      );
    }
    
    if (notification.type === 'community_request') {
      return (
        <div className="flex gap-2 mt-2">
          <Button size="sm" onClick={() => handleCommunityRequestAction('accepted')}>
            Accept
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleCommunityRequestAction('declined')}>
            Decline
          </Button>
        </div>
      );
    }
    
    return null;
  };

  const content = (
    <div
      className={cn(
        "flex items-start p-4 space-x-4 rounded-lg transition-colors",
        !notification.isRead ? "bg-primary/10" : "bg-card",
        notification.targetLink ? "hover:bg-muted/50" : ""
      )}
    >
      {!notification.isRead && (
        <div className="w-2 h-2 mt-4 rounded-full bg-primary shrink-0" aria-label="Unread notification"></div>
      )}
      <div className="flex-shrink-0 pt-1">
        <Avatar className="h-10 w-10" data-ai-hint="user avatar">
          <AvatarImage src={notification.actor.avatarUrl} alt={notification.actor.name} />
          <AvatarFallback>{getInitials(notification.actor.name)}</AvatarFallback>
        </Avatar>
      </div>
      <div className="flex-grow min-w-0">
        <div className="text-sm">
          <strong className="font-semibold">{notification.actor.name}</strong> {notification.message}
        </div>
        <div className="text-xs text-muted-foreground">
          {formattedTimestamp || <Skeleton className="h-3 w-20 inline-block" />}
        </div>
        {renderActionButtons()}
         {notification.status && notification.status !== 'pending' && (
            <p className="text-xs text-muted-foreground italic mt-1 capitalize">
                Request {notification.status}.
            </p>
        )}
      </div>
      {notification.type !== 'connection_request' && notification.targetLink && (
        <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0 self-center" />
      )}
    </div>
  );

  if (notification.type !== 'connection_request' && notification.type !== 'community_request' && notification.targetLink) {
    return (
      <Link href={notification.targetLink} className="block">
        {content}
      </Link>
    );
  }

  return <div className="block">{content}</div>;
}

export const NotificationItem = memo(NotificationItemComponent);

