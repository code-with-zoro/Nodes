
"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/auth-provider';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { UserPlus, LogIn, Trash2, Users } from 'lucide-react';
import Link from 'next/link';

// NOTE: This page is now largely deprecated with real authentication.
// It can serve as a reference but "switching" accounts now means logging out and logging back in.
// The concept of a list of "managed accounts" is not part of the new auth system.

export default function AccountsPage() {
  const router = useRouter();
  const { user: currentUser, loading, signOutUser } = useAuth();

  const getInitials = (name: string | null | undefined) => {
    if (!name) return "?";
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-muted/30 p-4">
        <Card className="w-full max-w-md shadow-xl">
          <CardHeader>
            <CardTitle>Loading Account...</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="animate-pulse h-10 bg-muted rounded-md w-full"></div>
          </CardContent>
        </Card>
      </div>
    );
  }


  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-6 h-6 text-primary" /> Account
          </CardTitle>
          <CardDescription>
            You are currently logged in.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {currentUser ? (
              <div 
                className={`flex items-center justify-between p-3 rounded-lg border bg-primary/10 border-primary`}
              >
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10" data-ai-hint="user avatar">
                    <AvatarImage src={currentUser.avatarUrl} alt={currentUser.name} />
                    <AvatarFallback>{getInitials(currentUser.name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{currentUser.name}</p>
                    <p className="text-sm text-muted-foreground">{currentUser.email}</p>
                  </div>
                </div>
              </div>
          ) : (
            <p className="text-center text-muted-foreground py-4">You are not logged in.</p>
          )}
        </CardContent>
        <CardFooter className="flex flex-col gap-3 border-t pt-6">
           {currentUser && (
             <Button variant="destructive" className="w-full" onClick={signOutUser}>
                <LogIn className="mr-2 h-4 w-4" /> Sign Out
            </Button>
          )}
          <Button variant="outline" className="w-full" onClick={() => router.push('/')}>
            Go to Home
          </Button>
           {!currentUser && (
             <Button variant="default" className="w-full" asChild>
                <Link href="/signin">
                    Go to Sign In
                </Link>
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
