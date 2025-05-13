
"use client";

import type { User } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ShieldCheck } from 'lucide-react';
import Link from 'next/link';

interface BlockedUserItemProps {
  user: User;
  onUnblock: (userId: string) => void;
}

export function BlockedUserItem({ user, onUnblock }: BlockedUserItemProps) {
  const getInitials = (name: string) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <Card className="p-3 shadow-sm">
      <CardContent className="flex items-center justify-between p-0">
        <Link href={`/user/${user.id}`} className="flex items-center gap-3 group">
          <Avatar className="h-10 w-10" data-ai-hint="blocked user avatar">
            <AvatarImage src={user.avatarUrl} alt={user.name} />
            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold group-hover:text-primary transition-colors">{user.name}</p>
            <p className="text-sm text-muted-foreground">{user.domain} - {user.stream}</p>
          </div>
        </Link>
        <Button variant="outline" size="sm" onClick={() => onUnblock(user.id)} className="text-accent-foreground hover:bg-accent/10 hover:border-accent">
          <ShieldCheck className="mr-2 h-4 w-4 text-accent" /> Unblock
        </Button>
      </CardContent>
    </Card>
  );
}
