
import { Users } from 'lucide-react';

export default function CreateCommunityPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-foreground flex items-center">
        <Users className="w-8 h-8 mr-2 text-primary" />
        Create Community
      </h1>
      <p className="text-muted-foreground">
        Community creation form will be implemented here. Users will be able to define community name, description, tags, and an optional image.
      </p>
      {/* Placeholder for form */}
      <div className="mt-6 p-6 border rounded-lg bg-card shadow-sm">
        <p className="text-center text-muted-foreground">Community Form UI (Coming Soon)</p>
      </div>
    </div>
  );
}
