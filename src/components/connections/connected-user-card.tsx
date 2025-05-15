
"use client";

import type { User } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { UserCircle, MessageSquare, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/components/auth/auth-provider';
// mockChats import removed
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

interface ConnectedUserCardProps {
  user: User;
}

export function ConnectedUserCard({ user }: ConnectedUserCardProps) {
  const { user: currentUser } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  const getInitials = (name: string) => {
    const names = name.split(' ');
    return names.map((n) => n[0]).join('').toUpperCase();
  };

  const handleMessage = () => {
    if (!currentUser) {
        toast({ title: 'Login Required', description: 'Please log in to send messages.', variant: 'destructive' });
        return;
    }
    // Since mockChats is removed, we cannot find an existing chat using it.
    // This logic will need to be updated when a real chat system is in place.
    // For now, we can simulate an attempt or inform the user.
    toast({ 
        title: 'Navigate to Messages (Simulated)', 
        description: `Attempting to open or start a chat with ${user.name}. This feature requires full backend integration.`, 
        variant: "default" 
    });
    // Potential future navigation:
    // router.push(`/messages/user/${user.id}`); // or to a specific chat if one can be determined
  };

  return (
    <Card className="shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden">
      <CardHeader className="flex flex-col items-center p-4 bg-muted/30">
        <Avatar className="h-20 w-20 mb-3 ring-2 ring-primary ring-offset-2 ring-offset-background" data-ai-hint="connected user avatar">
          <AvatarImage src={user.avatarUrl} alt={user.name} />
          <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
        </Avatar>
        <h3 className="text-lg font-semibold text-foreground truncate w-full text-center">{user.name}</h3>
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <UserCircle className="w-3 h-3" /> {user.domain} - {user.stream}
        </p>
      </CardHeader>
      <CardContent className="p-4">
        <p className="text-sm text-muted-foreground mb-3 line-clamp-2 h-10">
          {user.bio || 'No bio provided.'}
        </p>
        <div className="flex flex-wrap gap-1">
          {user.interests.slice(0, 2).map((interest) => (
            <Badge key={interest} variant="secondary" className="text-xs">{interest}</Badge>
          ))}
          {user.interests.length > 2 && (
            <Badge variant="secondary" className="text-xs">+{user.interests.length - 2} more</Badge>
          )}
        </div>
      </CardContent>
      <CardFooter className="p-3 border-t bg-background/50 flex gap-2">
        <Link href={`/user/${user.id}`} passHref className="flex-1">
          <Button variant="outline" size="sm" className="w-full">
            <ExternalLink className="mr-2 h-4 w-4" /> View Profile
          </Button>
        </Link>
        <Button size="sm" onClick={handleMessage} className="flex-1">
          <MessageSquare className="mr-2 h-4 w-4" /> Message
        </Button>
      </CardFooter>
    </Card>
  );
}
