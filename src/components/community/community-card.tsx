
"use client";

import type { Community } from '@/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Users, ExternalLink, Hash, UserCircle } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { memo } from 'react';

interface CommunityCardProps {
  community: Community;
}

const CommunityCardComponent = ({ community }: CommunityCardProps) => {
  return (
    <Card className="shadow-md hover:shadow-lg transition-shadow duration-300 flex flex-col overflow-hidden rounded-xl">
      {community.imageUrl && (
        <div className="relative w-full h-32" data-ai-hint="community banner">
          <Image
            src={community.imageUrl}
            alt={`${community.name} banner`}
            fill
            style={{ objectFit: 'cover' }}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="rounded-t-xl"
          />
        </div>
      )}
      <CardHeader className="pb-2 pt-4">
        <CardTitle className="text-lg truncate">{community.name}</CardTitle>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center">
              <Users className="w-3 h-3 mr-1.5 text-primary" />
              {community.memberCount} members
            </span>
            <span className="flex items-center">
              <UserCircle className="w-3 h-3 mr-1.5" />
              Created by {community.creatorName}
            </span>
        </div>
      </CardHeader>
      <CardContent className="flex-grow pt-0">
        <p className="text-sm text-muted-foreground mb-3 line-clamp-3 h-[60px]">
          {community.description}
        </p>
        <div className="flex flex-wrap gap-1">
          {community.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs font-normal">
              <Hash className="w-3 h-3 mr-1 opacity-70" /> {tag}
            </Badge>
          ))}
          {community.tags.length > 3 && (
            <Badge variant="outline" className="text-xs font-normal">
              +{community.tags.length - 3} more
            </Badge>
          )}
        </div>
      </CardContent>
      <CardFooter className="p-3 border-t bg-muted/30">
        <Button asChild size="sm" className="w-full">
          {/* In a real app, this would link to the community page */}
          <Link href={`/community/${community.id}`}>
            <ExternalLink className="mr-2 h-4 w-4" /> View Community
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
};

export const CommunityCard = memo(CommunityCardComponent);
