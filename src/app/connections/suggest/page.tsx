
"use client";

import React, { useState } from 'react';
import { ConnectionSuggestionForm } from '@/components/connections/connection-suggestion-form';
import { SuggestedProfileItem } from '@/components/connections/suggested-profile-item';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { mockCurrentUser } from '@/lib/mock-data';
import { suggestConnections } from '@/ai/flows/suggest-connections';
import type { SuggestConnectionsInput, SuggestConnectionsOutput } from '@/ai/flows/suggest-connections';
import { Lightbulb, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function SuggestConnectionsPage() {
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
            currentUser={mockCurrentUser} 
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

