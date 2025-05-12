
import { CreatePostForm } from '@/components/feed/create-post-form';
import { PlusSquare } from 'lucide-react';

export default function CreatePostPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-foreground flex items-center">
        <PlusSquare className="w-8 h-8 mr-2 text-primary" />
        Create Post
      </h1>
      <CreatePostForm />
    </div>
  );
}
