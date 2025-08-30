
import type { User, Post, Chat, Message, Comment, Community, Meetup, StudyQuestion, LeaderboardEntry, AppUpdate } from '@/types';
import { ThumbsUp, MessageCircle, UserPlus,Gift, Users2, ListChecks, Wand2, Rocket, Settings2, Paintbrush } from 'lucide-react';

// USER MOCK DATA IS NO LONGER USED, USER DATA IS IN FIRESTORE
export const mockUsers: User[] = [];

// POST MOCK DATA IS NO LONGER USED, POSTS ARE IN FIRESTORE
export let mockPosts: Post[] = [];

export function addMockPost(newPostData: Omit<Post, 'id' | 'timestamp' | 'likesCount' | 'commentsCount'>) {
  // This function is now effectively a stub. Post creation happens directly against Firestore.
  // It's kept to prevent build errors in components that might still import it, but it does nothing.
}

export function deleteMockPostById(postId: string) {
  // This function is now a stub. Post deletion happens directly against Firestore.
}

// ---- CHAT MOCK DATA IS NO LONGER USED ----
// export const mockChats: Chat[] = [ ... ];
// export const mockMessages: { [chatId: string]: Message[] } = { ... };
// ---- END CHAT MOCK DATA ----

// ---- NOTIFICATIONS ARE NOW IN FIRESTORE ----
// export const mockNotifications: Notification[] = [];


// ----- COMMUNITIES ARE NOW IN FIRESTORE -----
// This array is now deprecated and will be removed in a future cleanup.
// The search page now fetches directly from Firestore.
export let mockCommunities: Community[] = [];

// This function is deprecated. It's kept temporarily to avoid breaking imports.
// The create-community form now writes directly to Firestore.
export function addMockCommunity(newCommunity: Community) {
  console.warn("addMockCommunity is deprecated. Communities are now written to Firestore.");
}

export let mockMeetups: Meetup[] = [
  {
    id: 'meetup1',
    creatorId: 'user1',
    name: 'Tech Talk: Future of AI',
    description: 'Join us for an insightful discussion on the future trends in Artificial Intelligence and its impact on various industries. Network with experts and enthusiasts.',
    date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    time: '6:00 PM - 8:00 PM',
    location: 'Online via Zoom',
    isOnline: true,
    organizer: {id: 'user1', name: 'Alice', avatarUrl: 'https://placehold.co/40x40.png'},
    tags: ['AI', 'Tech Talk', 'Future Tech', 'Networking'],
    attendeeCount: 75,
    imageUrl: 'https://placehold.co/400x200.png',
    requiredRadiusForDiscovery: 50,
  },
  {
    id: 'meetup2',
    creatorId: 'user2',
    name: 'Indie Game Dev Showcase',
    description: 'Local indie game developers gather to showcase their latest projects, share experiences, and collaborate. Pizza and refreshments provided!',
    date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    time: '2:00 PM - 5:00 PM',
    location: 'Community Hall, Downtown',
    isOnline: false,
    organizer: {id: 'user2', name: 'Bob', avatarUrl: 'https://placehold.co/40x40.png'},
    tags: ['Game Dev', 'Indie Games', 'Showcase', 'Networking'],
    attendeeCount: 40,
    imageUrl: 'https://placehold.co/400x200.png',
    requiredRadiusForDiscovery: 10,
  },
  {
    id: 'meetup3',
    creatorId: 'user3',
    name: 'Creative Writing Workshop',
    description: 'Unlock your storytelling potential in this interactive workshop. We\'ll cover character development, plot structuring, and more. All levels welcome.',
    date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    time: '10:00 AM - 1:00 PM',
    location: 'University Library, Room 3B',
    isOnline: false,
    organizer: {id: 'user3', name: 'Charlie', avatarUrl: 'https://placehold.co/40x40.png'},
    tags: ['Writing', 'Workshop', 'Creative Writing', 'Storytelling'],
    attendeeCount: 25,
    imageUrl: 'https://placehold.co/400x200.png',
    requiredRadiusForDiscovery: 5,
  },
];

export function addMockMeetup(newMeetup: Meetup) {
  mockMeetups.unshift(newMeetup);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent('mockMeetupsUpdated'));
  }
}

// ----- STUDY QUESTIONS ARE NOW IN FIRESTORE -----
export const mockStudyQuestions: StudyQuestion[] = [];
// This function is now deprecated and will be removed in a future cleanup.
export function addMockStudyQuestion(newQuestion: StudyQuestion) {
  console.warn("addMockStudyQuestion is deprecated. Questions are now written to Firestore.");
}
// This object is deprecated. Comments are now a subcollection in Firestore.
export let mockStudyQuestionComments: { [questionId: string]: Comment[] } = {};


export const mockLeaderboardData: LeaderboardEntry[] = [
    { userId: 'user1', userName: 'Ayush Singh', avatarUrl: 'https://placehold.co/40x40.png?text=AS', score: 1250, participation: 30 },
    { userId: 'user2', userName: 'Ben Miller', avatarUrl: 'https://placehold.co/40x40.png?text=BM', score: 1100, participation: 28 },
    { userId: 'user3', userName: 'Chloe Davis', avatarUrl: 'https://placehold.co/40x40.png?text=CD', score: 1050, participation: 32 },
    { userId: 'user4', userName: 'David Garcia', avatarUrl: 'https://placehold.co/40x40.png?text=DG', score: 980, participation: 25 },
    { userId: 'user5', userName: 'Emily White', avatarUrl: 'https://placehold.co/40x40.png?text=EW', score: 950, participation: 29 },
    { userId: 'user6', userName: 'Frank Harris', avatarUrl: 'https://placehold.co/40x40.png?text=FH', score: 870, participation: 22 },
    { userId: 'user7', userName: 'Grace Lee', avatarUrl: 'https://placehold.co/40x40.png?text=GL', score: 820, participation: 26 },
    { userId: 'user8', userName: 'Henry Clark', avatarUrl: 'https://placehold.co/40x40.png?text=HC', score: 760, participation: 20 },
];


export const mockAppUpdates: AppUpdate[] = [
  {
    id: 'update-1',
    title: 'Enhanced Profile Customization',
    description: 'Users can now add a background banner to their profiles and have more options for showcasing their skills and projects. Profile editing has been streamlined.',
    status: 'Launched',
    version: 'v1.1.0',
    estimatedDate: 'May 10, 2024',
    icon: Paintbrush,
    tags: ['Profile', 'UX Improvement'],
  },
  {
    id: 'update-2',
    title: 'Advanced Search Filters',
    description: 'Introducing more granular search filters for finding students, communities, and meetups based on multiple criteria including radius, domain, and specific interests.',
    status: 'Launched',
    version: 'v1.2.0',
    estimatedDate: 'May 15, 2024',
    icon: Settings2,
    tags: ['Search', 'New Feature'],
  },
  {
    id: 'update-3',
    title: 'Interactive Study Hub',
    description: 'A brand new Study Hub with domain-specific practice questions, discussion threads, and a weekly leaderboard. More features like study group formation are coming soon!',
    status: 'Beta Testing',
    estimatedDate: 'Late May 2024',
    icon: Wand2,
    tags: ['Study', 'New Feature', 'Community'],
    imageUrl: 'https://placehold.co/600x300.png',

  },
  {
    id: 'update-4',
    title: 'Real-time Chat Enhancements',
    description: 'We are working on improving our chat system with features like read receipts, typing indicators, and better group chat management.',
    status: 'In Development',
    estimatedDate: 'Q3 2024',
    icon: Rocket,
    tags: ['Messaging', 'Improvement'],
  },
  {
    id: 'update-5',
    title: 'Community Moderation Tools',
    description: 'Empowering community creators with better tools to manage their communities, including member management and content moderation features.',
    status: 'Coming Soon',
    estimatedDate: 'Q3 2024',
    tags: ['Community', 'Admin'],
  },
];
