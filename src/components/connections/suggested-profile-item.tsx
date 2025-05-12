import { UserProfileCard } from '@/components/profile/user-profile-card';
import { mockUsers } from '@/lib/mock-data'; // For finding mock user by name
import type { User } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserPlus } from 'lucide-react';

interface SuggestedProfileItemProps {
  suggestedNameOrId: string; // Name or ID from AI suggestion
}

// Helper to find a mock user by name (simplification for demo)
const findMockUserByName = (name: string): User | undefined => {
  return mockUsers.find(user => user.name.toLowerCase() === name.toLowerCase());
};

export function SuggestedProfileItem({ suggestedNameOrId }: SuggestedProfileItemProps) {
  // In a real app, you'd fetch user details by ID or a more robust identifier
  const user = findMockUserByName(suggestedNameOrId);

  if (!user) {
    return (
      <Card className="p-4 text-sm text-muted-foreground">
        Could not find profile details for: {suggestedNameOrId}. This might be a new user or an AI-generated placeholder.
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300">
      <CardHeader className="p-4 pb-2">
        <CardTitle className="text-lg">{user.name}</CardTitle>
        <CardDescription>{user.domain} - {user.stream}</CardDescription>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{user.bio}</p>
        <div className="flex flex-wrap gap-1 mb-3">
            {user.interests.slice(0,3).map(interest => (
                <span key={interest} className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full">{interest}</span>
            ))}
            {user.interests.length > 3 && <span className="text-xs text-muted-foreground">+{user.interests.length - 3} more</span>}
        </div>
        <Button className="w-full" size="sm">
          <UserPlus className="mr-2 h-4 w-4" /> Connect
        </Button>
      </CardContent>
    </Card>
  );
}
