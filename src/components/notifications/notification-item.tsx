
import Link from 'next/link';
import type { Notification } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { ChevronRight } from 'lucide-react';
import { useEffect, useState, memo } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

interface NotificationItemProps {
  notification: Notification;
}

const NotificationItemComponent = ({ notification }: NotificationItemProps) => {
  const [formattedTimestamp, setFormattedTimestamp] = useState<string>('');

  useEffect(() => {
    if (notification.timestamp) {
      setFormattedTimestamp(formatDistanceToNow(new Date(notification.timestamp), { addSuffix: true }));
    }
  }, [notification.timestamp]);

  const getInitials = (name: string) => {
    const names = name.split(' ');
    return names.map((n) => n[0]).join('').toUpperCase();
  };

  const content = (
    <div
      className={cn(
        "flex items-center p-4 space-x-4 rounded-lg transition-colors",
        !notification.isRead ? "bg-primary/10" : "bg-card",
        notification.targetLink ? "hover:bg-muted/50" : ""
      )}
    >
      {!notification.isRead && (
        <div className="w-2 h-2 rounded-full bg-primary shrink-0" aria-label="Unread notification"></div>
      )}
      <Avatar className="h-10 w-10 shrink-0" data-ai-hint="user avatar">
        <AvatarImage src={notification.actor.avatarUrl} alt={notification.actor.name} />
        <AvatarFallback>{getInitials(notification.actor.name)}</AvatarFallback>
      </Avatar>
      <div className="flex-grow min-w-0">
        <div className="text-sm">
          <strong className="font-semibold">{notification.actor.name}</strong> {notification.message}
        </div>
        <div className="text-xs text-muted-foreground">
          {formattedTimestamp || <Skeleton className="h-3 w-20 inline-block" />}
        </div>
      </div>
      {notification.icon && (
        <notification.icon className="h-5 w-5 text-muted-foreground shrink-0" />
      )}
      {notification.targetLink && (
        <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" />
      )}
    </div>
  );

  if (notification.targetLink) {
    return (
      <Link href={notification.targetLink} passHref legacyBehavior>
        <a className="block">{content}</a>
      </Link>
    );
  }

  return <div className="block">{content}</div>;
}

export const NotificationItem = memo(NotificationItemComponent);
