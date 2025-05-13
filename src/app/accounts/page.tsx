"use client";

import React from 'react';
import { useAuth, type DummyUser } from '@/components/auth/auth-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { UserPlus, LogIn, LogOut, Trash2, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function AccountsPage() {
  const { user: activeUser, accounts, switchAccount, removeAccount, addAccountRedirect, loading } = useAuth();
  const router = useRouter();

  const getInitials = (name: string | null | undefined) => {
    if (!name) return "?";
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  if (loading && !activeUser) {
    return <div className="flex justify-center items-center min-h-screen">Loading accounts...</div>;
  }
  
  if (!activeUser && !loading) {
     // Should be handled by AuthProvider redirect, but as a fallback
    router.push('/signin');
    return null;
  }

  return (
    <div className="max-w-2xl mx-auto py-8">
      <h1 className="text-3xl font-bold mb-8 text-foreground flex items-center">
        <Users className="w-8 h-8 mr-2 text-primary" />
        Manage Accounts
      </h1>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Your Accounts</CardTitle>
          <CardDescription>Switch between your accounts or add a new one.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {accounts.length > 0 ? (
            accounts.map((acc: DummyUser) => (
              <Card key={acc.id} className={`p-4 flex items-center justify-between ${activeUser?.id === acc.id ? 'border-primary ring-2 ring-primary' : 'border-border'}`}>
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10" data-ai-hint="user avatar">
                    <AvatarImage src={acc.photoURL || acc.avatarUrl} alt={acc.displayName || acc.name} />
                    <AvatarFallback>{getInitials(acc.displayName || acc.name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{acc.displayName || acc.name}</p>
                    <p className="text-sm text-muted-foreground">{acc.email}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  {activeUser?.id !== acc.id ? (
                    <>
                      <Button variant="outline" size="sm" onClick={() => switchAccount(acc.id)}>
                        <LogIn className="mr-2 h-4 w-4" /> Switch
                      </Button>
                       <AlertDialog>
                        <AlertDialogTrigger asChild>
                           <Button variant="destructive" size="sm">
                            <Trash2 className="mr-2 h-4 w-4" /> Remove
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remove Account?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to remove the account for {acc.email}? You can add it again later by signing in.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => removeAccount(acc.id)}>
                              Remove
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </>
                  ) : (
                    <span className="text-sm font-medium text-primary px-3 py-1.5 bg-primary/10 rounded-md">Active</span>
                  )}
                </div>
              </Card>
            ))
          ) : (
            <p className="text-muted-foreground text-center py-4">No accounts found. Please add an account.</p>
          )}
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={addAccountRedirect}>
            <UserPlus className="mr-2 h-4 w-4" /> Add Account
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
