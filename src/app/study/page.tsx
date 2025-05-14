
"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import type { StudyQuestion as StudyQuestionType, LeaderboardEntry as LeaderboardEntryType } from '@/types';
import { mockStudyQuestions, mockLeaderboardData } from '@/lib/mock-data';
import { QuestionCard } from '@/components/study/question-card';
import { Leaderboard } from '@/components/study/leaderboard';
import { Skeleton } from '@/components/ui/skeleton';
import { BookOpen, AlertTriangle, Users, ListChecks, Trophy } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";


const ALL_DOMAINS_OPTION = "all";

export default function StudyPage() {
  const { user: currentUser, loading: authLoading } = useAuth();
  const [domainSpecificQuestions, setDomainSpecificQuestions] = useState<StudyQuestionType[]>([]);
  const [selectedDomain, setSelectedDomain] = useState<string | undefined>(undefined);
  const [availableDomains, setAvailableDomains] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<string>("practice-questions");

  // Effect 1: Set available domains once on mount
  useEffect(() => {
    const domains = [...new Set(mockStudyQuestions.map(q => q.domain))].sort();
    setAvailableDomains(domains);
  }, []); // Empty dependency array ensures this runs once after initial mount

  // Effect 2: Set initial or update selectedDomain based on user, auth status, and available domains
  useEffect(() => {
    if (authLoading || availableDomains.length === 0) {
      // Wait for auth to resolve and domains to be available before setting selectedDomain
      return;
    }

    let newInitialDomain = ALL_DOMAINS_OPTION; // Default to "all"

    if (currentUser) {
      // If user has a domain and it's in the available list, set that as the initial/preferred
      if (currentUser.domain && availableDomains.includes(currentUser.domain)) {
        newInitialDomain = currentUser.domain;
      }
      // If user has no domain or their domain isn't in the list, it stays ALL_DOMAINS_OPTION
    }
    // If not logged in, it also stays ALL_DOMAINS_OPTION (already default)

    // This effect's job is to set the domain based on user login status or initial load.
    // It should not fight with manual selections made by the user via the Select component.
    // Since this effect does not depend on `selectedDomain`, it won't re-run just because the user made a selection,
    // thus avoiding a loop.
    setSelectedDomain(newInitialDomain);

  }, [currentUser, authLoading, availableDomains]); // Dependencies: only the sources of truth for this derived state.

  // Effect 3: Filter questions based on selectedDomain
  useEffect(() => {
    if (selectedDomain === ALL_DOMAINS_OPTION) {
        setDomainSpecificQuestions(mockStudyQuestions);
    } else if (selectedDomain) { // selectedDomain might be undefined initially
      const filtered = mockStudyQuestions.filter(q => q.domain === selectedDomain);
      setDomainSpecificQuestions(filtered);
    } else {
      // If selectedDomain is undefined (e.g., during initial load before Effect 2 runs),
      // the Select component's value prop will default its display to ALL_DOMAINS_OPTION.
      // So, it's consistent if this also defaults to showing all questions.
      setDomainSpecificQuestions(mockStudyQuestions);
    }
  }, [selectedDomain]); // This effect correctly runs when selectedDomain changes.

  if (authLoading && availableDomains.length === 0 && selectedDomain === undefined) { 
    return (
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
          <Skeleton className="h-9 w-48" /> {/* Title Skeleton */}
          <Skeleton className="h-10 w-60" /> {/* Domain Selector Skeleton */}
        </div>
        <Skeleton className="h-12 w-full mb-6 rounded-md" /> {/* TabsList Skeleton */}
        <div className="space-y-6">
           <Skeleton className="h-64 w-full rounded-lg" /> {/* TabContent Skeleton */}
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
            value={selectedDomain || ALL_DOMAINS_OPTION} // Ensure a value is always provided for the Select
            onValueChange={(value) => setSelectedDomain(value)} // User interaction directly sets selectedDomain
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
      
      <Tabs defaultValue="practice-questions" value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3 mb-6">
          <TabsTrigger value="study-groups">
            <Users className="w-5 h-5 mr-2" /> Study Groups
          </TabsTrigger>
          <TabsTrigger value="practice-questions">
            <ListChecks className="w-5 h-5 mr-2" /> Practice Questions
          </TabsTrigger>
          <TabsTrigger value="mini-competitions">
            <Trophy className="w-5 h-5 mr-2" /> Mini Competitions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="study-groups">
          <Card className="p-10 text-center text-muted-foreground shadow-md min-h-[300px] flex flex-col justify-center items-center">
            <Users className="w-16 h-16 text-muted-foreground/50 mb-4" />
            <h2 className="text-2xl font-semibold mb-2 text-foreground">Study Group Discussions</h2>
            <p className="text-sm">Join or create study groups for your domain. Share resources, ask questions, and collaborate with peers.</p>
            <p className="mt-2 text-xs italic">(Feature coming soon)</p>
          </Card>
        </TabsContent>

        <TabsContent value="practice-questions">
          <h2 className="text-2xl font-semibold mb-6 text-foreground">
            Practice Questions {selectedDomain && selectedDomain !== ALL_DOMAINS_OPTION ? `for ${selectedDomain}` : '(All Domains)'}
          </h2>
          {domainSpecificQuestions.length > 0 ? (
            domainSpecificQuestions.map(question => (
              <QuestionCard key={question.id} question={question} />
            ))
          ) : (
            <Card className="p-10 text-center text-muted-foreground shadow-md min-h-[200px] flex flex-col justify-center items-center">
                <ListChecks className="w-16 h-16 text-muted-foreground/50 mb-4" />
              <p className="text-lg font-medium">No study questions found.</p>
              <p className="text-sm">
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
        </TabsContent>

        <TabsContent value="mini-competitions">
          <h2 className="text-2xl font-semibold mb-6 text-foreground">Mini Competitions</h2>
          <Card className="p-6 text-center text-muted-foreground shadow-md mb-8">
            <Trophy className="w-12 h-12 text-primary/70 mb-4 mx-auto" />
            <h3 className="text-xl font-semibold mb-2 text-foreground">Domain-Specific Challenges</h3>
            <p className="text-sm">Participate in mini competitions for your domain. Test your knowledge and climb the ranks!</p>
            <p className="mt-2 text-xs italic">(More competitions coming soon)</p>
          </Card>
          
          <div className="mt-8">
            <Leaderboard entries={mockLeaderboardData} title="Overall Weekly Participation" />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

