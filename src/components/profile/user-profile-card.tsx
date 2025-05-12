import type { User } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Briefcase, Sparkles, CalendarDays, UserCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface UserProfileCardProps {
  user: User;
  className?: string;
}

export function UserProfileCard({ user, className }: UserProfileCardProps) {
  const getInitials = (name: string) => {
    const names = name.split(' ');
    return names.map((n) => n[0]).join('').toUpperCase();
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
          <p className="text-sm text-muted-foreground">{user.bio || 'No bio provided.'}</p>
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
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
