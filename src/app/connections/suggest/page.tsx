
"use client";

import React, { useState } from 'react';
import { ConnectionSuggestionForm } from '@/components/connections/connection-suggestion-form';
import { SuggestedProfileItem } from '@/components/connections/suggested-profile-item';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useAuth } from '@/components/auth/auth-provider';
import { suggestConnections } from '@/ai/flows/suggest-connections';
import type { SuggestConnectionsInput, SuggestConnectionsOutput } from '@/ai/flows/suggest-connections';
import { Lightbulb, AlertTriangle, CheckCircle2, UserCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function SuggestConnectionsPage() {
  const { user: currentUser, loading: authLoading } = useAuth();
  const [suggestions, setSuggestions] = useState<SuggestConnectionsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (data: SuggestConnectionsInput) => {
    setIsLoading(true);
    setError(null);
    setSuggestions(null);
    try {
      const result = await suggestConnections(data);
      setSuggestions(result);
    } catch (e) {
      console.error("Error fetching suggestions:", e);
      setError("Failed to fetch suggestions. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading) {
    return (
        <div className="max-w-3xl mx-auto">
            <Skeleton className="h-9 w-1/2 mb-8" />
            <Card className="shadow-md">
                <CardHeader>
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-full" />
                </CardHeader>
                <CardContent>
                    <div className="space-y-6">
                        <Skeleton className="h-24 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-32" />
                    </div>
                </CardContent>
            </Card>
        </div>
    )
  }

  if (!currentUser) {
    return (
        <div className="text-center p-10 flex flex-col items-center gap-4">
            <UserCircle className="mx-auto h-16 w-16 text-muted-foreground opacity-50" />
            <p className="text-lg text-muted-foreground">Please sign in to get AI-powered connection suggestions.</p>
            <Button asChild>
                <Link href="/signin">Sign In</Link>
            </Button>
        </div>
     );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-foreground flex items-center gap-2">
        <Lightbulb className="w-8 h-8 text-primary" /> Smart Connection Suggestions
      </h1>
      
      <Card className="mb-8 shadow-md">
        <CardHeader>
          <CardTitle>Find Relevant Peers with AI</CardTitle>
          <CardDescription>
            Let our AI help you discover students with similar interests or complementary skills based on your profile and preferences.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ConnectionSuggestionForm 
            currentUser={currentUser} 
            onSubmit={handleSubmit}
            isSubmitting={isLoading}
          />
        </CardContent>
      </Card>

      {isLoading && (
        <div className="space-y-6">
          <Skeleton className="h-10 w-1/3" />
          <Skeleton className="h-20 w-full" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Skeleton className="h-32 w-full rounded-lg" />
            <Skeleton className="h-32 w-full rounded-lg" />
          </div>
        </div>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {suggestions && !isLoading && (
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-accent" /> AI Suggested Connections
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-6 p-4 bg-muted/50 rounded-lg">
              <h3 className="font-semibold mb-2 text-foreground">AI Reasoning:</h3>
              <p className="text-sm text-muted-foreground italic">{suggestions.reasoning}</p>
            </div>

            {suggestions.suggestedConnections.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {suggestions.suggestedConnections.map((nameOrId, index) => (
                  <SuggestedProfileItem key={index} suggestedNameOrId={nameOrId} />
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground">
                No specific suggestions found at this time. Try adjusting your summary or preferences.
              </p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
