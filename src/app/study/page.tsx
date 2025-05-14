
"use client";

import React, { useState, useEffect, useCallback } from 'react';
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
  const [availableDomainsForDropdown, setAvailableDomainsForDropdown] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<string>("practice-questions");

  // Effect 1: Determine available domains for the dropdown AND the initial selected domain
  useEffect(() => {
    if (authLoading) {
      return; // Wait for auth state to resolve
    }

    const allDomainsFromMock = [...new Set(mockStudyQuestions.map(q => q.domain))].sort();
    let domainsToShowInUI: string[] = [ALL_DOMAINS_OPTION, ...allDomainsFromMock];
    let initialSelectedDomainValue = ALL_DOMAINS_OPTION;

    if (currentUser && currentUser.domain) {
      const userDomainHasQuestions = allDomainsFromMock.includes(currentUser.domain);
      if (userDomainHasQuestions) {
        // If user has a valid domain with questions, restrict dropdown to "All" and their domain
        domainsToShowInUI = [ALL_DOMAINS_OPTION, currentUser.domain].filter((value, index, self) => self.indexOf(value) === index).sort(); // Ensure uniqueness and sort
        initialSelectedDomainValue = currentUser.domain;
      }
      // If user's domain has no questions, it defaults to showing all available, with "All Domains" selected.
    }
    
    setAvailableDomainsForDropdown(domainsToShowInUI);
    setSelectedDomain(prevSelected => {
      // If the new list of available domains for dropdown does not include the previously selected one,
      // or if selectedDomain was undefined, reset to the new initialSelectedDomainValue.
      // Otherwise, keep the user's current selection if it's still valid within the new list.
      if (prevSelected === undefined || !domainsToShowInUI.includes(prevSelected)) {
        return initialSelectedDomainValue;
      }
      return prevSelected;
    });

  }, [currentUser, authLoading]);

  // Effect 2: Filter questions based on selectedDomain changes
  useEffect(() => {
    if (selectedDomain === ALL_DOMAINS_OPTION) {
        setDomainSpecificQuestions(mockStudyQuestions);
    } else if (selectedDomain) {
      const filtered = mockStudyQuestions.filter(q => q.domain === selectedDomain);
      setDomainSpecificQuestions(filtered);
    } else {
      // Default to all if selectedDomain is undefined (e.g., during initial load)
      setDomainSpecificQuestions(mockStudyQuestions);
    }
  }, [selectedDomain]);

  const handleDomainChange = (value: string) => {
    setSelectedDomain(value);
  };


  if (authLoading && availableDomainsForDropdown.length === 0) { 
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
        {availableDomainsForDropdown.length > 0 && (
          <Select
            value={selectedDomain || ALL_DOMAINS_OPTION}
            onValueChange={handleDomainChange}
          >
            <SelectTrigger className="w-full sm:w-[240px] shadow-sm text-base md:text-sm">
              <SelectValue placeholder="Select a domain..." />
            </SelectTrigger>
            <SelectContent>
              {availableDomainsForDropdown.map(domain => (
                <SelectItem key={domain} value={domain}>
                  {domain === ALL_DOMAINS_OPTION ? "All Domains" : domain}
                </SelectItem>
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
              {selectedDomain !== ALL_DOMAINS_OPTION && availableDomainsForDropdown.includes(ALL_DOMAINS_OPTION) && (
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

    
