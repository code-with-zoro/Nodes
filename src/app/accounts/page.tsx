
"use client";

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Info } from 'lucide-react';

export default function AccountsPage() {
  const router = useRouter();

  // This page is no longer used for managing dummy accounts with real Firebase auth.
  // It could be repurposed later for actual account linking or other advanced features.
  // For now, redirect or show a message.
  
  useEffect(() => {
    // Example: Redirect to home page as multi-account management is not implemented
    // router.push('/'); 
  }, [router]);

  return (
    <div className="max-w-2xl mx-auto py-8">
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="w-6 h-6 text-primary" /> Account Management
          </CardTitle>
          <CardDescription>
            This section is for advanced account management features.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <p className="text-muted-foreground">
            Account management features like switching or linking multiple accounts are not currently enabled with the standard authentication setup.
          </p>
          <p className="text-muted-foreground">
            If you need to sign in with a different account, please log out and sign in again.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
