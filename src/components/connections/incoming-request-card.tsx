
"use client";

import type { Notification, User } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserCheck, UserX, UserCircle } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/components/auth/auth-provider';
import { useToast } from '@/hooks/use-toast';
import { memo, useCallback } from 'react';
import { db } from '@/lib/firebase/client';
import { doc, writeBatch, collection, serverTimestamp } from 'firebase/firestore';

interface IncomingRequestCardProps {
  request: Notification;
  onUpdate: (requestId: string, type: 'incoming' | 'pending') => void;
}

const IncomingRequestCardComponent = ({ request, onUpdate }: IncomingRequestCardProps) => {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();

  const getInitials = (name: string) => {
    const names = name.split(' ');
    return names.map((n) => n[0]).join('').toUpperCase();
  };
  
  const handleAction = useCallback(async (action: 'accepted' | 'declined') => {
    if (!currentUser) {
        toast({ title: "Error", description: "You must be logged in.", variant: "destructive" });
        return;
    }

    const notifRef = doc(db, 'notifications', request.id);

    try {
      const batch = writeBatch(db);
      batch.update(notifRef, { status: action, isRead: true, updatedAt: new Date() });

      if (action === 'accepted') {
        const newNotifRef = doc(collection(db, 'notifications'));
        batch.set(newNotifRef, {
            recipientId: request.actor.id,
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
        
        const currentUserConnectionRef = doc(db, 'users', currentUser.id, 'connections', request.actor.id);
        const actorConnectionRef = doc(db, 'users', request.actor.id, 'connections', currentUser.id);

        batch.set(currentUserConnectionRef, { connectedAt: serverTimestamp() });
        batch.set(actorConnectionRef, { connectedAt: serverTimestamp() });
      }
      
      await batch.commit();
      onUpdate(request.id, 'incoming');
      toast({
        title: `Request ${action}`,
        description: `You have ${action} the connection request from ${request.actor.name}.`,
      });
    } catch (error) {
      console.error("Error handling connection action:", error);
      toast({ title: "Error", description: "Could not update the connection status.", variant: "destructive" });
    }
  }, [request, onUpdate, toast, currentUser]);

  return (
    <Card className="shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden">
      <CardHeader className="flex flex-col items-center p-4 bg-muted/30">
        <Link href={`/user/${request.actor.id}`} className="contents">
          <Avatar className="h-20 w-20 mb-3 ring-2 ring-primary ring-offset-2 ring-offset-background" data-ai-hint="user avatar">
            <AvatarImage src={request.actor.avatarUrl} alt={request.actor.name} />
            <AvatarFallback>{getInitials(request.actor.name)}</AvatarFallback>
          </Avatar>
          <h3 className="text-lg font-semibold text-foreground truncate w-full text-center hover:underline">{request.actor.name}</h3>
        </Link>
         <p className="text-xs text-muted-foreground">Wants to connect</p>
      </CardHeader>
      <CardContent className="p-3 border-t bg-background/50 flex gap-2">
        <Button size="sm" onClick={() => handleAction('accepted')} className="flex-1 bg-green-600 hover:bg-green-700">
          <UserCheck className="mr-2 h-4 w-4" /> Accept
        </Button>
        <Button size="sm" variant="destructive" onClick={() => handleAction('declined')} className="flex-1">
          <UserX className="mr-2 h-4 w-4" /> Decline
        </Button>
      </CardContent>
    </Card>
  );
}

export const IncomingRequestCard = memo(IncomingRequestCardComponent);
