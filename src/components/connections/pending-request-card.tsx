
"use client";

import type { Notification } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, UserCircle, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { memo, useCallback, useState, useEffect } from 'react';
import { db } from '@/lib/firebase/client';
import { doc, deleteDoc, getDoc } from 'firebase/firestore';

interface PendingRequestCardProps {
  request: Notification;
  onUpdate: (requestId: string, type: 'incoming' | 'pending') => void;
}

const PendingRequestCardComponent = ({ request, onUpdate }: PendingRequestCardProps) => {
  const { toast } = useToast();
  const [recipientName, setRecipientName] = useState('...');
  const [recipientAvatar, setRecipientAvatar] = useState('');

  const getInitials = (name: string) => {
    if (!name) return '?';
    const names = name.split(' ');
    return names.map((n) => n[0]).join('').toUpperCase();
  };

  useEffect(() => {
    // The actor field is overloaded to carry recipient details in the page component
    if(request.actor) {
        setRecipientName((request.actor as any).name || 'User');
        setRecipientAvatar((request.actor as any).avatarUrl || '');
    }
  }, [request.actor]);


  const handleWithdraw = useCallback(async () => {
    try {
      await deleteDoc(doc(db, 'notifications', request.id));
      onUpdate(request.id, 'pending');
      toast({
        title: 'Request Withdrawn',
        description: `Your connection request to ${recipientName} has been withdrawn.`,
      });
    } catch (error) {
      console.error("Error withdrawing request:", error);
      toast({ title: "Error", description: "Could not withdraw the request.", variant: "destructive" });
    }
  }, [request.id, recipientName, onUpdate, toast]);

  return (
    <Card className="shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden">
      <CardHeader className="flex flex-col items-center p-4 bg-muted/30">
        <Link href={`/user/${request.recipientId}`} className="contents">
          <Avatar className="h-20 w-20 mb-3" data-ai-hint="user avatar">
            <AvatarImage src={recipientAvatar} alt={recipientName} />
            <AvatarFallback>{getInitials(recipientName)}</AvatarFallback>
          </Avatar>
          <h3 className="text-lg font-semibold text-foreground truncate w-full text-center hover:underline">{recipientName}</h3>
        </Link>
        <p className="text-xs text-muted-foreground">Request sent</p>
      </CardHeader>
      <CardContent className="p-3 border-t bg-background/50 flex gap-2">
         <Link href={`/user/${request.recipientId}`} passHref className="flex-1">
          <Button variant="outline" size="sm" className="w-full">
            <ExternalLink className="mr-2 h-4 w-4" /> View Profile
          </Button>
        </Link>
        <Button size="sm" variant="destructive" onClick={handleWithdraw} className="flex-1">
          <X className="mr-2 h-4 w-4" /> Withdraw
        </Button>
      </CardContent>
    </Card>
  );
}

export const PendingRequestCard = memo(PendingRequestCardComponent);
