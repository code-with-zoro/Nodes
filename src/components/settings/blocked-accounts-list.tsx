
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import type { User } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import { ShieldAlert } from 'lucide-react';
import { BlockedUserItem } from './blocked-user-item';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase/client';
import { collection, getDocs, doc, deleteDoc } from 'firebase/firestore';

interface BlockedAccountsListProps {
  userId: string;
}

export function BlockedAccountsList({ userId }: BlockedAccountsListProps) {
  const { user: currentUser } = useAuth();
  const [blockedUsers, setBlockedUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchBlockedUsers = useCallback(async () => {
    if (!currentUser || currentUser.id !== userId) {
      setIsLoading(false);
      setBlockedUsers([]);
      return;
    }
    setIsLoading(true);

    try {
      const blockedRef = collection(db, 'users', currentUser.id, 'blocked');
      const blockedSnapshot = await getDocs(blockedRef);
      const blockedIds = blockedSnapshot.docs.map(d => d.id);

      if (blockedIds.length === 0) {
        setBlockedUsers([]);
        setIsLoading(false);
        return;
      }
      
      const usersPromises = blockedIds.map(id => getDoc(doc(db, 'users', id)));
      const userDocs = await Promise.all(usersPromises);
      
      const usersDetails = userDocs
          .filter(docSnap => docSnap.exists())
          .map(docSnap => ({ id: docSnap.id, ...docSnap.data() } as User));

      setBlockedUsers(usersDetails);
    } catch (error) {
      console.error("Error fetching blocked users:", error);
      toast({ title: "Error", description: "Could not load blocked users.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  }, [currentUser, userId, toast]);

  useEffect(() => {
    fetchBlockedUsers();
  }, [fetchBlockedUsers]);

  const handleUnblockUser = async (userIdToUnblock: string) => {
    if (!currentUser) return;

    try {
        const blockRef = doc(db, 'users', currentUser.id, 'blocked', userIdToUnblock);
        await deleteDoc(blockRef);
        setBlockedUsers(prev => prev.filter(user => user.id !== userIdToUnblock));
        toast({ title: "User Unblocked", variant: "default" });
    } catch (error) {
        console.error("Error unblocking user:", error);
        toast({ title: "Error", description: "Could not unblock user.", variant: "destructive"});
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(2)].map((_, i) => (
          <div key={i} className="flex items-center space-x-4 p-3 border rounded-lg">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-[150px]" />
              <Skeleton className="h-3 w-[100px]" />
            </div>
            <Skeleton className="h-8 w-24 ml-auto rounded-md" />
          </div>
        ))}
      </div>
    );
  }

  if (!currentUser) {
    return <p className="text-muted-foreground text-center py-6">Please sign in to manage blocked accounts.</p>;
  }

  if (blockedUsers.length === 0) {
    return (
      <div className="text-center py-10">
        <ShieldAlert className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
        <p className="text-xl font-semibold text-foreground">No Blocked Accounts</p>
        <p className="text-muted-foreground">You haven't blocked any accounts yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {blockedUsers.map((user) => (
        <BlockedUserItem key={user.id} user={user} onUnblock={handleUnblockUser} />
      ))}
    </div>
  );
}
