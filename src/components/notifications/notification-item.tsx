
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

  const handleMarkAsRead = async () => {
    if (notification.isRead) return;
    try {
        await updateDoc(doc(db, 'notifications', notification.id), { isRead: true });
        onUpdate(notification.id, { isRead: true });
    } catch (error) {
        console.error("Error marking notification as read:", error);
    }
  };

  const renderActionButtons = () => {
    // This component no longer handles actions, they are on the connections page
    // or handled automatically for 'accepted' notifications.
    return null;
  };

  const content = (
    <div
      onClick={handleMarkAsRead}
      className={cn(
        "flex items-start p-4 space-x-4 rounded-lg transition-colors",
        !notification.isRead ? "bg-primary/10" : "bg-card",
        notification.targetLink ? "hover:bg-muted/50 cursor-pointer" : "cursor-default"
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
          <Link href={`/user/${notification.actor.id}`} className="font-semibold hover:underline" onClick={(e) => e.stopPropagation()}>
            {notification.actor.name}
          </Link>
          {' '}{notification.message}
        </div>
        <div className="text-xs text-muted-foreground">
          {formattedTimestamp || <Skeleton className="h-3 w-20 inline-block" />}
        </div>
        {renderActionButtons()}
         {notification.status && notification.status !== 'pending' && (
            <p className="text-xs text-muted-foreground italic mt-1 capitalize">
                Connection {notification.status}.
            </p>
        )}
      </div>
      {notification.targetLink && (
        <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0 self-center" />
      )}
    </div>
  );

  if (notification.targetLink) {
    return (
      <Link href={notification.targetLink} className="block">
        {content}
      </Link>
    );
  }

  return <div className="block">{content}</div>;
}

export const NotificationItem = memo(NotificationItemComponent);
