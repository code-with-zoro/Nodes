
"use client";

import React from 'react';
import { CreatePostForm } from '@/components/feed/create-post-form';
import { PlusSquare } from 'lucide-react';

export default function CreatePostPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const resolvedSearchParams = React.use(searchParams);
  const communityId = resolvedSearchParams?.communityId as string | undefined;

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-foreground flex items-center">
        <PlusSquare className="w-8 h-8 mr-2 text-primary" />
        Create Post
      </h1>
      <CreatePostForm communityId={communityId} />
    </div>
  );
}
