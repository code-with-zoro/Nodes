
import { CreateCommunityForm } from '@/components/community/create-community-form';
import { Users } from 'lucide-react';

export default function CreateCommunityPage() {
  return (
    <div className="max-w-2xl mx-auto">
      {/* Title is now part of the form component for better encapsulation 
      <h1 className="text-3xl font-bold mb-8 text-foreground flex items-center">
        <Users className="w-8 h-8 mr-2 text-primary" />
        Create Community
      </h1>
      */}
      <CreateCommunityForm />
    </div>
  );
}
