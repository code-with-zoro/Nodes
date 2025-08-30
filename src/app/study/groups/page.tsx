
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { CommunityCard } from '@/components/community/community-card';
import type { Community } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { PlusCircle, Users } from 'lucide-react';
import Link from 'next/link';
import { db } from '@/lib/firebase/client';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';

async function getStudyGroups(): Promise<Community[]> {
  // For now, all communities are treated as study groups.
  // In the future, we could add a 'type' field to distinguish them.
  const communitiesRef = collection(db, 'communities');
  const q = query(communitiesRef, orderBy('createdAt', 'desc'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
    } as Community;
  });
}

export default function StudyGroupsPage() {
  const [groups, setGroups] = useState<Community[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchGroups = useCallback(async () => {
    setIsLoading(true);
    const fetchedGroups = await getStudyGroups();
    setGroups(fetchedGroups);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  return (
    <div className="container mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div className="flex items-center gap-3">
            <div className="bg-primary p-3 rounded-full">
                <Users className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
                <h1 className="text-3xl font-bold text-foreground">Study Groups</h1>
                <p className="text-muted-foreground">Collaborate, share materials, and learn together.</p>
            </div>
        </div>
        <Button asChild size="lg">
          <Link href="/create-community">
            <PlusCircle className="mr-2 h-5 w-5" /> Create Group
          </Link>
        </Button>
      </div>

      <section>
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <ContentCardSkeleton key={`group-skel-${i}`} />
            ))}
          </div>
        ) : groups.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groups.map((group) => (
              <CommunityCard key={group.id} community={group} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-muted/40 rounded-lg">
            <h3 className="text-2xl font-semibold text-foreground">No Study Groups Yet</h3>
            <p className="text-muted-foreground mt-2 mb-6">Be the first to create a group and invite others to join!</p>
          </div>
        )}
      </section>
    </div>
  );
}

function ContentCardSkeleton() {
  return (
    <div className="rounded-xl border bg-card text-card-foreground shadow">
      <Skeleton className="h-32 w-full rounded-t-xl" />
      <div className="p-4 space-y-3">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <div className="flex gap-2 pt-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
      </div>
      <div className="p-4 border-t">
        <Skeleton className="h-9 w-full rounded-md" />
      </div>
    </div>
  );
}
