
"use client";

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import type { StudyQuestion as StudyQuestionType, LeaderboardEntry } from '@/types';
import { mockStudyQuestions, mockLeaderboardData } from '@/lib/mock-data';
import { Skeleton } from '@/components/ui/skeleton';
import { BookOpen, AlertTriangle, ListChecks, Trophy, PlusCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { QuestionListItem } from '@/components/study/question-list-item';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import Link from 'next/link';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
  AlertDialogFooter
} from "@/components/ui/alert-dialog";
import { Leaderboard } from '@/components/study/leaderboard';


const ALL_DOMAINS_OPTION = "all";

function StudyPageSkeleton() {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-2">
                    <Skeleton className="h-5 w-72" />
                    <Skeleton className="h-4 w-32" />
                </div>
                <Skeleton className="h-9 w-24 rounded-md" />
            </div>
        ))}
      </div>
    );
}

export default function StudyPage() {
  const { user: currentUser, loading: authLoading } = useAuth();
  const [filteredQuestions, setFilteredQuestions] = useState<StudyQuestionType[]>([]);
  const [selectedDomain, setSelectedDomain] = useState<string | undefined>(undefined);
  const [availableDomains, setAvailableDomains] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    const allDomainsFromMock = [...new Set(mockStudyQuestions.map(q => q.domain))].sort();
    setAvailableDomains([ALL_DOMAINS_OPTION, ...allDomainsFromMock]);
    setLeaderboardEntries(mockLeaderboardData);
  }, []);

  useEffect(() => {
    if (authLoading || availableDomains.length === 0) return;
    
    setIsLoading(true);
    let initialSelectedDomain = ALL_DOMAINS_OPTION;
    if (currentUser?.domain && availableDomains.includes(currentUser.domain)) {
        initialSelectedDomain = currentUser.domain;
    }
    
    setSelectedDomain(prevSelected => {
      if (prevSelected === undefined || !availableDomains.includes(prevSelected)) {
        return initialSelectedDomain;
      }
      return prevSelected;
    });
    
  }, [currentUser, authLoading, availableDomains]);

  useEffect(() => {
    let questionsToSet = [];
    if (selectedDomain === ALL_DOMAINS_OPTION || !selectedDomain) {
        questionsToSet = mockStudyQuestions;
    } else {
        questionsToSet = mockStudyQuestions.filter(q => q.domain === selectedDomain);
    }
    setFilteredQuestions(questionsToSet);
    setIsLoading(false); 
  }, [selectedDomain]);


  const handleDomainChange = (value: string) => {
    setIsLoading(true);
    setSelectedDomain(value);
  };

  return (
    <>
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex justify-between items-center gap-4">
        <h1 className="text-3xl font-bold text-foreground flex items-center">
          <BookOpen className="w-8 h-8 mr-3 text-primary" />
          Study Hub
        </h1>
        <div className="flex items-center gap-2">
            <Button asChild>
                <Link href="/study/create">
                    <PlusCircle className="mr-2 h-4 w-4" /> Create Question
                </Link>
            </Button>
            {availableDomains.length > 0 && (
            <Select
                value={selectedDomain || ALL_DOMAINS_OPTION}
                onValueChange={handleDomainChange}
                disabled={isLoading}
            >
                <SelectTrigger className="w-full sm:w-[180px] shadow-sm text-base md:text-sm">
                <SelectValue placeholder="Select a domain..." />
                </SelectTrigger>
                <SelectContent>
                {availableDomains.map(domain => (
                    <SelectItem key={domain} value={domain}>
                    {domain === ALL_DOMAINS_OPTION ? "All Domains" : domain}
                    </SelectItem>
                ))}
                </SelectContent>
            </Select>
            )}
            <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="outline" size="icon" className="shadow-sm" onClick={() => setIsLeaderboardOpen(true)}>
                        <Trophy className="w-5 h-5 text-amber-500" />
                        <span className="sr-only">View Leaderboard</span>
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                <p>View Leaderboard</p>
                </TooltipContent>
            </Tooltip>
            </TooltipProvider>
        </div>
      </div>

      <Card className="shadow-md">
        <CardHeader>
           <CardTitle className="flex items-center gap-2 text-xl">
             <ListChecks className="w-6 h-6 text-primary" />
             Practice Questions
           </CardTitle>
            <CardDescription>
                Filter questions by domain or browse all available questions to test your knowledge.
            </CardDescription>
        </CardHeader>
        <CardContent className="p-4">
            {!currentUser && !authLoading && (
            <Alert variant="default" className="mb-4 bg-secondary/50 border-primary/30">
                <AlertTriangle className="h-4 w-4 text-primary" />
                <AlertTitle className="text-primary">Sign In for a Personalized Experience</AlertTitle>
                <AlertDescription>
                Sign in to automatically filter questions for your domain.
                </AlertDescription>
            </Alert>
            )}

            {isLoading ? (
                <StudyPageSkeleton />
            ) : filteredQuestions.length > 0 ? (
                <div className="space-y-3">
                    {filteredQuestions.map(question => (
                        <QuestionListItem key={question.id} question={question} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-10 text-muted-foreground">
                    <ListChecks className="mx-auto h-12 w-12 mb-4 opacity-50" />
                    <p className="text-lg font-medium text-foreground">No Questions Found</p>
                    <p className="text-sm">No study questions match the selected domain.</p>
                </div>
            )}
        </CardContent>
      </Card>
    </div>

    <AlertDialog open={isLeaderboardOpen} onOpenChange={setIsLeaderboardOpen}>
        <AlertDialogContent className="max-w-lg p-0">
             <AlertDialogHeader className="p-6 pb-4">
                <AlertDialogTitle className="flex items-center gap-2 text-xl">
                    <Trophy className="w-6 h-6 text-amber-500" />
                    Weekly Leaderboard
                </AlertDialogTitle>
                <AlertDialogDescription>Top participants and scores for this week.</AlertDialogDescription>
            </AlertDialogHeader>
            <div className="px-6">
                <Leaderboard entries={leaderboardEntries} />
            </div>
             <AlertDialogFooter className="p-6 pt-4 bg-muted/50 rounded-b-lg">
                <AlertDialogCancel>Close</AlertDialogCancel>
             </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </>
  );
}
