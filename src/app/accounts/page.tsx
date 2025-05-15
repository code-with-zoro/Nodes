
"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/auth-provider';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { UserPlus, LogIn, Trash2, Users } from 'lucide-react';
import Link from 'next/link';

export default function AccountsPage() {
  const router = useRouter();
  const { user: currentUser, accounts, switchAccount, removeAccount, addAccountRedirect, loading } = useAuth();

  const getInitials = (name: string | null | undefined) => {
    if (!name) return "?";
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-muted/30 p-4">
        <Card className="w-full max-w-md shadow-xl">
          <CardHeader>
            <CardTitle>Loading Accounts...</CardTitle>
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
            <Users className="w-6 h-6 text-primary" /> Manage Accounts
          </CardTitle>
          <CardDescription>
            Switch between your accounts or add a new one.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {accounts.length > 0 ? (
            accounts.map(account => (
              <div 
                key={account.id} 
                className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                  currentUser?.id === account.id 
                    ? 'bg-primary/10 border-primary' 
                    : 'hover:bg-muted/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10" data-ai-hint="user avatar">
                    <AvatarImage src={account.avatarUrl} alt={account.name} />
                    <AvatarFallback>{getInitials(account.name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{account.name}</p>
                    <p className="text-sm text-muted-foreground">{account.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {currentUser?.id !== account.id && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => switchAccount(account.id)}
                      className="text-primary"
                    >
                      <LogIn className="mr-1.5 h-4 w-4" /> Switch
                    </Button>
                  )}
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => removeAccount(account.id)}
                    className="text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Remove account</span>
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center text-muted-foreground py-4">No accounts found. Add one to get started!</p>
          )}
        </CardContent>
        <CardFooter className="flex flex-col gap-3 border-t pt-6">
          <Button className="w-full" onClick={addAccountRedirect}>
            <UserPlus className="mr-2 h-4 w-4" /> Add New Account
          </Button>
          {currentUser && (
             <Button variant="outline" className="w-full" onClick={() => router.push('/')}>
                Go to Home as {currentUser.name}
            </Button>
          )}
          {!currentUser && accounts.length === 0 && (
             <Button variant="outline" className="w-full" asChild>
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
