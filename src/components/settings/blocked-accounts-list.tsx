
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import { mockUsers } from '@/lib/mock-data';
import type { User } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import { ShieldAlert } from 'lucide-react';
import { BlockedUserItem } from './blocked-user-item';
import { useToast } from '@/hooks/use-toast';

export function BlockedAccountsList() {
  const { user: currentUser } = useAuth();
  const [blockedUsers, setBlockedUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchBlockedUsers = useCallback(() => {
    if (!currentUser) {
      setIsLoading(false);
      setBlockedUsers([]);
      return;
    }
    setIsLoading(true);
    
    setTimeout(() => { // Simulate API delay
      try {
        const blockedKey = `blockedUsers_${currentUser.id}`;
        const blockedUserIds: string[] = JSON.parse(localStorage.getItem(blockedKey) || '[]');
        
        const usersDetails = mockUsers.filter(user => blockedUserIds.includes(user.id));
        setBlockedUsers(usersDetails);
      } catch (error) {
        console.error("Error fetching blocked users from localStorage:", error);
        toast({ title: "Error", description: "Could not load blocked users.", variant: "destructive" });
      } finally {
        setIsLoading(false);
      }
    }, 300);
  }, [currentUser, toast]);

  useEffect(() => {
    fetchBlockedUsers();

    const handleStorageChange = (event: StorageEvent) => {
      if (currentUser && event.key === `blockedUsers_${currentUser.id}`) {
        fetchBlockedUsers();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [fetchBlockedUsers, currentUser]);

  const handleUnblockUser = (userIdToUnblock: string) => {
    if (!currentUser) return;

    const blockedKey = `blockedUsers_${currentUser.id}`;
    let currentBlockedIds: string[] = JSON.parse(localStorage.getItem(blockedKey) || '[]');
    currentBlockedIds = currentBlockedIds.filter(id => id !== userIdToUnblock);
    localStorage.setItem(blockedKey, JSON.stringify(currentBlockedIds));

    setBlockedUsers(prev => prev.filter(user => user.id !== userIdToUnblock));
    toast({
      title: "User Unblocked",
      description: `${mockUsers.find(u=>u.id === userIdToUnblock)?.name || 'The user'} has been unblocked.`,
      variant: "default"
    });
     // Dispatch a storage event to notify other components (like UserProfileCard)
    window.dispatchEvent(new StorageEvent('storage', { key: blockedKey }));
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
