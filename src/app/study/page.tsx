
"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import type { StudyQuestion as StudyQuestionType, LeaderboardEntry as LeaderboardEntryType } from '@/types';
import { mockStudyQuestions, mockLeaderboardData } from '@/lib/mock-data';
import { QuestionCard } from '@/components/study/question-card';
import { Leaderboard } from '@/components/study/leaderboard';
import { Skeleton } from '@/components/ui/skeleton';
import { BookOpen, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button'; // Added import for Button


const ALL_DOMAINS_OPTION = "all";

export default function StudyPage() {
  const { user: currentUser, loading: authLoading } = useAuth();
  const [domainSpecificQuestions, setDomainSpecificQuestions] = useState<StudyQuestionType[]>([]);
  const [selectedDomain, setSelectedDomain] = useState<string | undefined>(undefined);
  const [availableDomains, setAvailableDomains] = useState<string[]>([]);

  useEffect(() => {
    const domains = [...new Set(mockStudyQuestions.map(q => q.domain))].sort();
    setAvailableDomains(domains);

    if (currentUser && !selectedDomain) {
      setSelectedDomain(currentUser.domain);
    } else if (!currentUser && !authLoading && !selectedDomain && domains.length > 0) {
      setSelectedDomain(ALL_DOMAINS_OPTION);
    }
  }, [currentUser, selectedDomain, authLoading]);


  useEffect(() => {
    if (selectedDomain === ALL_DOMAINS_OPTION) {
        setDomainSpecificQuestions(mockStudyQuestions);
    } else if (selectedDomain) {
      const filtered = mockStudyQuestions.filter(q => q.domain === selectedDomain);
      setDomainSpecificQuestions(filtered);
    } else {
       // If no domain is selected yet (e.g. still loading user), show nothing or a default
      setDomainSpecificQuestions([]);
    }
  }, [selectedDomain]);

  if (authLoading) {
    return (
      <div className="max-w-5xl mx-auto">
        <Skeleton className="h-10 w-1/3 mb-8" />
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-8 w-1/2 mb-4" />
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
          <div className="lg:col-span-1">
            <Skeleton className="h-8 w-3/4 mb-4" />
            <Skeleton className="h-80 w-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
        <h1 className="text-3xl font-bold text-foreground flex items-center">
          <BookOpen className="w-8 h-8 mr-3 text-primary" />
          Study Hub
        </h1>
        {availableDomains.length > 0 && (
          <Select
            value={selectedDomain || (currentUser?.domain || ALL_DOMAINS_OPTION)}
            onValueChange={(value) => setSelectedDomain(value)}
          >
            <SelectTrigger className="w-full sm:w-[240px] shadow-sm text-base md:text-sm">
              <SelectValue placeholder="Select a domain..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_DOMAINS_OPTION}>All Domains</SelectItem>
              {availableDomains.map(domain => (
                <SelectItem key={domain} value={domain}>{domain}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {!currentUser && !authLoading && (
        <Alert variant="default" className="mb-8 bg-secondary/50 border-primary/30">
          <AlertTriangle className="h-4 w-4 text-primary" />
          <AlertTitle className="text-primary">Sign In for Personalized Content</AlertTitle>
          <AlertDescription>
            Sign in to automatically see questions for your domain. You can still browse all domains.
          </AlertDescription>
        </Alert>
      )}
      
      <div className="grid lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-semibold mb-6 text-foreground">
            Practice Questions {selectedDomain && selectedDomain !== ALL_DOMAINS_OPTION ? `for ${selectedDomain}` : ''}
          </h2>
          {domainSpecificQuestions.length > 0 ? (
            domainSpecificQuestions.map(question => (
              <QuestionCard key={question.id} question={question} />
            ))
          ) : (
            <Card className="p-10 text-center text-muted-foreground shadow-md min-h-[200px] flex flex-col justify-center items-center">
                <BookOpen className="w-16 h-16 text-muted-foreground/50 mb-4" />
              <p className="text-lg font-medium">No study questions found.</p>
              <p>
                {selectedDomain && selectedDomain !== ALL_DOMAINS_OPTION 
                    ? `There are no questions for "${selectedDomain}" currently.`
                    : "Please select a domain or check back later."
                }
              </p>
              {selectedDomain !== ALL_DOMAINS_OPTION && (
                <Button variant="link" onClick={() => setSelectedDomain(ALL_DOMAINS_OPTION)} className="mt-2">
                    View All Domains
                </Button>
              )}
            </Card>
          )}
        </div>

        <div className="lg:col-span-1">
           <h2 className="text-2xl font-semibold mb-6 text-foreground lg:sticky lg:top-[calc(var(--header-height,0px)+1rem)] z-10 bg-background py-2">Leaderboard</h2>
           <div className="lg:sticky lg:top-[calc(var(--header-height,0px)+5rem)] z-0">
            <Leaderboard entries={mockLeaderboardData} />
           </div>
        </div>
      </div>
    </div>
  );
}

