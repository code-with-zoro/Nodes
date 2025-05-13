
import type { User } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Briefcase, Sparkles, CalendarDays, UserCircle, UserPlus, MessageSquare, ShieldBan } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '@/components/auth/auth-provider';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

interface UserProfileCardProps {
  user: User;
  className?: string;
}

export function UserProfileCard({ user, className }: UserProfileCardProps) {
  const { user: currentUser } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const getInitials = (name: string) => {
    const names = name.split(' ');
    return names.map((n) => n[0]).join('').toUpperCase();
  };

  const isCurrentUserProfile = currentUser?.id === user.id;

  const handleConnect = () => {
    toast({ title: 'Connect', description: `Connecting with ${user.name}... (Not implemented)` });
  };

  const handleMessage = () => {
    // Example: router.push(`/messages/new?userId=${user.id}`);
    toast({ title: 'Message', description: `Messaging ${user.name}... (Not implemented)` });
  };

  const handleBlock = () => {
    toast({ title: 'Block User', description: `Blocking ${user.name}... (Not implemented)`, variant: 'destructive' });
  };


  return (
    <Card className={className}>
      <CardHeader className="flex flex-col items-center text-center">
        <Avatar className="h-24 w-24 mb-4 ring-2 ring-primary ring-offset-2 ring-offset-background" data-ai-hint="person avatar">
          <AvatarImage src={user.avatarUrl} alt={user.name} />
          <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
        </Avatar>
        <CardTitle className="text-2xl">{user.name}</CardTitle>
        <CardDescription className="flex items-center gap-1 text-muted-foreground">
          <UserCircle className="w-4 h-4" /> {user.domain} - {user.stream}
        </CardDescription>
        <p className="text-sm text-muted-foreground mt-1">
          Joined {formatDistanceToNow(new Date(user.joinedDate), { addSuffix: true })}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h4 className="font-semibold mb-1 text-sm">Bio</h4>
          <p className="text-sm text-muted-foreground line-clamp-3">{user.bio || 'No bio provided.'}</p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="flex items-start gap-2">
            <Briefcase className="w-4 h-4 mt-0.5 text-primary shrink-0" />
            <div>
              <span className="font-medium">Domain:</span> {user.domain}
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Briefcase className="w-4 h-4 mt-0.5 text-primary shrink-0" />
            <div>
              <span className="font-medium">Stream:</span> {user.stream}
            </div>
          </div>
          {user.location && (
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 mt-0.5 text-primary shrink-0" />
              <div>
                 <span className="font-medium">Location:</span> Approx. {user.radiusPreference}km radius 
                 {/* Actual location not shown for privacy, only radius */}
              </div>
            </div>
          )}
           <div className="flex items-start gap-2">
            <CalendarDays className="w-4 h-4 mt-0.5 text-primary shrink-0" />
            <div>
              <span className="font-medium">Radius Pref:</span> {user.radiusPreference} km
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-2 text-sm flex items-center gap-1">
            <Sparkles className="w-4 h-4 text-primary" /> Interests
          </h4>
          <div className="flex flex-wrap gap-2">
            {user.interests.map((interest) => (
              <Badge key={interest} variant="secondary">{interest}</Badge>
            ))}
             {user.interests.length === 0 && <p className="text-xs text-muted-foreground">No interests listed.</p>}
          </div>
        </div>
      </CardContent>
      {!isCurrentUserProfile && (
        <CardFooter className="flex flex-col sm:flex-row gap-2 pt-4 border-t">
          <Button className="w-full sm:flex-1" onClick={handleConnect}>
            <UserPlus className="mr-2 h-4 w-4" /> Connect
          </Button>
          <Button variant="outline" className="w-full sm:flex-1" onClick={handleMessage}>
            <MessageSquare className="mr-2 h-4 w-4" /> Message
          </Button>
          <Button variant="destructive" className="w-full sm:flex-1" onClick={handleBlock}>
            <ShieldBan className="mr-2 h-4 w-4" /> Block
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}

