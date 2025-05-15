
"use client";

import type { Meetup } from '@/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Users, ExternalLink, Hash, CalendarDays, Clock, MapPin, Tv2, UserCircle } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { format } from 'date-fns';
import { memo } from 'react';

interface MeetupCardProps {
  meetup: Meetup;
}

const MeetupCardComponent = ({ meetup }: MeetupCardProps) => {
  const getInitials = (name: string | null | undefined) => {
    if (!name) return "?";
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <Card className="shadow-md hover:shadow-lg transition-shadow duration-300 flex flex-col overflow-hidden rounded-xl">
      {meetup.imageUrl && (
        <div className="relative w-full h-32" data-ai-hint="meetup banner">
          <Image
            src={meetup.imageUrl}
            alt={`${meetup.name} banner`}
            fill
            style={{ objectFit: 'cover' }}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="rounded-t-xl"
          />
        </div>
      )}
      <CardHeader className="pb-2 pt-4">
        <CardTitle className="text-lg truncate">{meetup.name}</CardTitle>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center">
            <CalendarDays className="w-3 h-3 mr-1 text-primary" />
            {format(new Date(meetup.date), 'MMM dd, yyyy')}
          </span>
          <span className="flex items-center">
            <Clock className="w-3 h-3 mr-1 text-primary" />
            {meetup.time}
          </span>
        </div>
      </CardHeader>
      <CardContent className="flex-grow pt-2">
        <div className="flex items-center gap-2 mb-2 text-sm text-muted-foreground">
          {meetup.isOnline ? <Tv2 className="w-4 h-4 text-accent" /> : <MapPin className="w-4 h-4 text-accent" />}
          <span>{meetup.location}</span>
        </div>
         <div className="flex items-center gap-2 mb-3 text-sm text-muted-foreground">
            <UserCircle className="w-4 h-4" />
            <span>Organized by: <strong>{meetup.organizer.name}</strong></span>
        </div>
        <p className="text-sm text-muted-foreground mb-3 line-clamp-3 h-[60px]">
          {meetup.description}
        </p>
        <div className="flex flex-wrap gap-1">
          {meetup.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs font-normal">
              <Hash className="w-3 h-3 mr-1 opacity-70" /> {tag}
            </Badge>
          ))}
          {meetup.tags.length > 3 && (
            <Badge variant="outline" className="text-xs font-normal">
              +{meetup.tags.length - 3} more
            </Badge>
          )}
        </div>
         <CardDescription className="flex items-center text-xs text-muted-foreground mt-3">
          <Users className="w-3 h-3 mr-1.5 text-primary" />
          {meetup.attendeeCount} attendees
        </CardDescription>
      </CardContent>
      <CardFooter className="p-3 border-t bg-muted/30">
        <Button asChild size="sm" className="w-full">
          {/* In a real app, this would link to the meetup page */}
          <Link href={`/meetup/${meetup.id}`}>
            <ExternalLink className="mr-2 h-4 w-4" /> View Details
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
export const MeetupCard = memo(MeetupCardComponent);
