

import { PostCard } from '@/components/feed/post-card';
import { mockPosts } from '@/lib/mock-data';
import type { Post } from '@/types';

// Simulate fetching posts. In a real app, this would be an API call.
async function getPosts(): Promise<Post[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockPosts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
    }, 500); // Simulate network delay
  });
}

export default async function HomePage() {
  const posts = await getPosts();

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-foreground">Home</h1>
      {/* CreatePostForm has been moved to its own page /create-post */}
      <div className="space-y-6">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
        {posts.length === 0 && (
          <p className="text-center text-muted-foreground">No posts yet. Be the first to share something!</p>
        )}
      </div>
    </div>
  );
}

