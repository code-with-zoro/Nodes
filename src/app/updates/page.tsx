
"use client";

import React, { useState, useEffect } from 'react';
import { UpdateItem } from '@/components/updates/update-item';
import { mockAppUpdates } from '@/lib/mock-data';
import type { AppUpdate } from '@/types';
import { Megaphone, AlertTriangle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';

// Simulate fetching updates
async function getAppUpdates(): Promise<AppUpdate[]> {
  return new Promise(resolve => {
    setTimeout(() => {
      // Sort by date or status if needed, for now, using mock order
      const sortedUpdates = [...mockAppUpdates].sort((a, b) => {
        // Simple sort: Launched > Beta Testing > In Development > Coming Soon
        const statusOrder = { 'Launched': 0, 'Beta Testing': 1, 'In Development': 2, 'Coming Soon': 3 };
        return statusOrder[a.status] - statusOrder[b.status] || (b.estimatedDate || "").localeCompare(a.estimatedDate || "");
      });
      resolve(sortedUpdates);
    }, 300);
  });
}

export default function UpdatesPage() {
  const [updates, setUpdates] = useState<AppUpdate[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    getAppUpdates().then(fetchedUpdates => {
      setUpdates(fetchedUpdates);
      setIsLoading(false);
    });
  }, []);

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center mb-8">
          <Skeleton className="h-9 w-8 mr-2" />
          <Skeleton className="h-9 w-48" />
        </div>
        <div className="space-y-6">
          {[...Array(3)].map((_, i) => <UpdateItemSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-foreground flex items-center">
        <Megaphone className="w-8 h-8 mr-3 text-primary" />
        What's New & Upcoming
      </h1>

      {updates.length > 0 ? (
        <div className="space-y-6">
          {updates.map(update => (
            <UpdateItem key={update.id} update={update} />
          ))}
        </div>
      ) : (
        <Card className="shadow-sm">
            <CardContent className="p-10 text-center">
                <AlertTriangle className="mx-auto h-16 w-16 text-muted-foreground mb-6" />
                <h3 className="text-xl font-semibold mb-2 text-foreground">No Updates Yet</h3>
                <p className="text-muted-foreground">
                Check back soon for news about exciting new features and improvements!
                </p>
            </CardContent>
        </Card>
      )}
    </div>
  );
}


function UpdateItemSkeleton() {
  return (
    <Card className="overflow-hidden shadow-md">
      <div className="p-6">
        <div className="flex justify-between items-start mb-2">
          <Skeleton className="h-7 w-3/5" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
        <Skeleton className="h-4 w-1/3 mb-4" />
        <Skeleton className="h-4 w-full mb-1" />
        <Skeleton className="h-4 w-full mb-1" />
        <Skeleton className="h-4 w-3/4 mb-3" />
        <div className="flex gap-2">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
      </div>
    </Card>
  );
}
