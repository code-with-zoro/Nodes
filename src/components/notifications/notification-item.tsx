
import Link from 'next/link';
import type { Notification } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { ChevronRight, UserPlus } from 'lucide-react';
import { useEffect, useState, memo, useCallback } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase/client';
import { doc, updateDoc, writeBatch, collection } from 'firebase/firestore';

interface NotificationItemProps {
  notification: Notification;
  onUpdate: (notificationId: string, updates: Partial<Notification>) => void;
}

const NotificationItemComponent = ({ notification, onUpdate }: NotificationItemProps) => {
  const [formattedTimestamp, setFormattedTimestamp] = useState<string>('');
  const { toast } = useToast();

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

  const handleConnectionAction = useCallback(async (action: 'accepted' | 'declined') => {
    const notifRef = doc(db, 'notifications', notification.id);
    const actorRef = doc(db, 'users', notification.actor.id);
    const recipientRef = doc(db, 'users', notification.recipientId);

    try {
      const batch = writeBatch(db);

      // Update the original notification
      batch.update(notifRef, { status: action, isRead: true, updatedAt: new Date() });

      if (action === 'accepted') {
        // Create a new notification for the user who sent the request
        const newNotifRef = doc(collection(db, 'notifications'));
        batch.set(newNotifRef, {
            recipientId: notification.actor.id,
            actorId: notification.recipientId,
            actor: {
                id: notification.recipientId,
                name: "Your Connection", // This should be the current user's name, fetch if needed
                avatarUrl: "...", // Fetch if needed
            },
            type: "connection_accepted",
            message: "accepted your connection request.",
            isRead: false,
            createdAt: new Date(),
            updatedAt: new Date(),
        });
        
        // Here you would also update both users' friend lists
        // For example:
        // batch.update(actorRef, { friends: arrayUnion(notification.recipientId) });
        // batch.update(recipientRef, { friends: arrayUnion(notification.actor.id) });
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
  }, [notification, onUpdate, toast]);

  const renderActionButtons = () => {
    if (notification.type === 'connection_request' && notification.status === 'pending') {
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

  if (notification.type !== 'connection_request' && notification.targetLink) {
    return (
      <Link href={notification.targetLink} passHref legacyBehavior>
        <a className="block">{content}</a>
      </Link>
    );
  }

  return <div className="block">{content}</div>;
}

export const NotificationItem = memo(NotificationItemComponent);
