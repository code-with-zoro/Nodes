
"use client";

import React, { memo } from 'react';
import type { LeaderboardEntry } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Trophy, BarChart2, Star } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  title?: string;
}

const LeaderboardComponent = ({ entries, title = "Weekly Leaderboard" }: LeaderboardProps) => {
  const getInitials = (name: string | null | undefined) => {
    if (!name) return "?";
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const sortedEntries = [...entries].sort((a, b) => b.score - a.score || b.participation - a.participation);

  return (
    <Card className="shadow-none border-none">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Trophy className="w-6 h-6 text-amber-500" />
          {title}
        </CardTitle>
        <CardDescription>Top participants and scores for this week.</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-80 pr-4">
        {sortedEntries.length > 0 ? (
          <ul className="space-y-3">
            {sortedEntries.map((entry, index) => (
              <li key={entry.userId} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-3">
                  <span className={`font-bold w-6 text-center ${
                    index === 0 ? 'text-amber-500 text-lg' :
                    index === 1 ? 'text-slate-400 text-md' :
                    index === 2 ? 'text-orange-600 text-md' :
                    'text-muted-foreground'
                  }`}>
                    {index + 1}
                  </span>
                  <Avatar className="h-9 w-9" data-ai-hint="leaderboard user avatar">
                    <AvatarImage src={entry.avatarUrl} alt={entry.userName} />
                    <AvatarFallback>{getInitials(entry.userName)}</AvatarFallback>
                  </Avatar>
                  <span className="font-medium text-foreground">{entry.userName}</span>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center text-primary" title="Score">
                    <Star className="w-4 h-4 mr-1 fill-primary" />
                    {entry.score}
                  </div>
                  <div className="flex items-center text-muted-foreground" title="Participation">
                    <BarChart2 className="w-4 h-4 mr-1" />
                    {entry.participation}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground text-center py-4">Leaderboard data is not available yet.</p>
        )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

export const Leaderboard = memo(LeaderboardComponent);
