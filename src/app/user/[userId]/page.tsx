
"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { UserProfileCard } from '@/components/profile/user-profile-card';
import { mockUsers } from '@/lib/mock-data';
import type { User } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardContent, CardHeader } from '@/components/ui/card';


async function getUserById(userId: string): Promise<User | undefined> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockUsers.find(user => user.id === userId));
    }, 300); // Simulate network delay
  });
}

export default function UserProfilePage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.userId as string;

  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (userId) {
      const fetchUser = async () => {
        setIsLoading(true);
        setError(null);
        try {
          const fetchedUser = await getUserById(userId);
          if (fetchedUser) {
            setUser(fetchedUser);
          } else {
            setError("User not found.");
          }
        } catch (e) {
          setError("Failed to fetch user data.");
          console.error(e);
        } finally {
          setIsLoading(false);
        }
      };
      fetchUser();
    } else {
      // This case should ideally be handled by routing or a specific error page
      // if userId is not present in the URL structure.
      setError("User ID is missing from the URL.");
      setIsLoading(false);
    }
  }, [userId]);

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto py-8">
        <div className="flex items-center mb-6">
          <Skeleton className="h-10 w-24" />
        </div>
        <PageSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto py-8 text-center">
        <Alert variant="destructive" className="mb-4 text-left">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button onClick={() => router.push('/')}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Go to Home
        </Button>
      </div>
    );
  }

  if (!user) {
    // Fallback, though usually caught by error state
    return (
      <div className="max-w-2xl mx-auto py-8 text-center">
         <Alert variant="destructive" className="mb-4 text-left">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>User Not Found</AlertTitle>
          <AlertDescription>The requested user profile could not be loaded.</AlertDescription>
        </Alert>
        <Button onClick={() => router.push('/')}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Go to Home
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-8">
       <Button variant="outline" onClick={() => router.back()} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>
      <UserProfileCard user={user} />
      {/* Future sections like user's posts can be added here */}
    </div>
  );
}

function PageSkeleton() {
  return (
    <Card>
      <CardHeader className="flex flex-col items-center text-center p-6">
        <Skeleton className="h-24 w-24 rounded-full mb-4" />
        <Skeleton className="h-7 w-48 mb-2" />
        <Skeleton className="h-5 w-64 mb-1" />
        <Skeleton className="h-4 w-32" />
      </CardHeader>
      <CardContent className="space-y-6 p-6">
        <div>
          <Skeleton className="h-5 w-20 mb-2" />
          <Skeleton className="h-4 w-full mb-1" />
          <Skeleton className="h-4 w-3/4" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-start gap-2">
              <Skeleton className="h-5 w-5 rounded-full" />
              <Skeleton className="h-5 w-3/4" />
            </div>
          ))}
        </div>
        <div>
          <Skeleton className="h-5 w-24 mb-3" />
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
