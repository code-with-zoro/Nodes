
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


export let mockStudyQuestions: StudyQuestion[] = [
  {
    id: 'dsa-q1',
    authorId: 'system',
    domain: 'DSA',
    questionText: 'What is the time complexity of a binary search algorithm?',
    questionType: 'standard',
    answerText: 'O(log n)',
    areCommentsEnabled: true,
    isPublic: true,
  },
  {
    id: 'dsa-q2',
    authorId: 'system',
    domain: 'DSA',
    questionText: 'Explain the difference between an array and a linked list.',
    questionType: 'difference',
    sharedContext: 'In terms of data structure performance and memory management:',
    topicA: 'Arrays store elements in contiguous memory locations, offering O(1) access time but O(n) insertion/deletion due to potential shifting of elements. Memory is allocated statically.',
    topicB: 'Linked lists store elements with pointers to the next (and possibly previous) node. This allows for O(1) insertion/deletion (if pointer to node is known) but O(n) access time as it requires traversal. Memory is allocated dynamically.',
    areCommentsEnabled: true,
    isPublic: true,
  },
  {
    id: 'dsa-q3',
    authorId: 'system',
    domain: 'DSA',
    questionText: 'Implement a function to reverse a singly linked list.',
    questionType: 'coding',
    answerText: 'Iterative approach: Use three pointers (prev, current, next). Initialize prev = null, current = head. Iterate while current is not null: store current.next in next, set current.next = prev, update prev = current, and current = next. Return prev. \nRecursive approach: Base case: if head is null or head.next is null, return head. Recursive step: Call reverse on head.next to get the new head of the reversed sublist. Set head.next.next = head and head.next = null. Return the new head.',
    starterCode: `class ListNode {\n  constructor(val, next = null) {\n    this.val = val;\n    this.next = next;\n  }\n}\n\nfunction reverseList(head) {\n  // Your code here\n}`,
    areCommentsEnabled: true,
    isPublic: true,
  },
  {
    id: 'webdev-q1',
    authorId: 'system',
    domain: 'Web Development',
    questionText: 'What is the difference between `null` and `undefined` in JavaScript?',
    questionType: 'standard',
    answerText: '`undefined` means a variable has been declared but has not yet been assigned a value. `null` is an assignment value, meaning it has been explicitly assigned "no value".',
    areCommentsEnabled: true,
    isPublic: true,
  },
  {
    id: 'webdev-q2',
    authorId: 'system',
    domain: 'Web Development',
    questionText: 'Explain the CSS box model.',
    questionType: 'standard',
    answerText: 'The CSS box model describes the rectangular boxes that are generated for elements in the document tree. Each box has a content area and optional surrounding padding, border, and margin areas.',
    areCommentsEnabled: true,
    isPublic: true,
  },
  {
    id: 'webdev-q3',
    authorId: 'system',
    domain: 'Web Development',
    questionText: 'What is "event delegation" in JavaScript?',
    questionType: 'standard',
    answerText: 'Event delegation is a technique where you add a single event listener to a parent element to manage events for multiple child elements. This is efficient, especially for dynamically added elements, as it avoids attaching many individual listeners.',
    areCommentsEnabled: true,
    isPublic: true,
  },
  {
    id: 'cse-q-oop',
    authorId: 'system',
    domain: 'Computer Science',
    questionText: 'What are the four main principles of Object-Oriented Programming (OOP)?',
    questionType: 'standard',
    answerText: 'Encapsulation, Abstraction, Inheritance, and Polymorphism.',
    areCommentsEnabled: true,
    isPublic: true,
  },
  {
    id: 'ca-q1',
    authorId: 'system',
    domain: 'Business',
    questionText: 'What is the basic accounting equation?',
    questionType: 'standard',
    answerText: 'Assets = Liabilities + Equity',
    areCommentsEnabled: true,
    isPublic: true,
  },
  {
    id: 'ca-q2',
    authorId: 'system',
    domain: 'Business',
    questionText: 'Explain the concept of "double-entry bookkeeping".',
    questionType: 'standard',
    answerText: 'Double-entry bookkeeping is a system where every financial transaction has equal and opposite effects in at least two different accounts. It is used to satisfy the accounting equation.',
    areCommentsEnabled: true,
    isPublic: true,
  },
  {
    id: 'ca-q3',
    authorId: 'system',
    domain: 'Business',
    questionText: 'What are the main financial statements?',
    questionType: 'standard',
    answerText: 'Balance Sheet, Income Statement (Profit and Loss Statement), Cash Flow Statement, and Statement of Changes in Equity.',
    areCommentsEnabled: true,
    isPublic: true,
  },
  {
    id: 'mech-q1',
    authorId: 'system',
    domain: 'Mechanical Engineering',
    questionText: 'What is the First Law of Thermodynamics?',
    questionType: 'standard',
    answerText: 'The First Law of Thermodynamics, also known as the Law of Conservation of Energy, states that energy cannot be created or destroyed in an isolated system. It can only be transformed from one form to another.',
    areCommentsEnabled: true,
    isPublic: true,
  },
  {
    id: 'mech-q2',
    authorId: 'system',
    domain: 'Mechanical Engineering',
    questionText: 'Define "stress" and "strain" in the context of materials science.',
    questionType: 'standard',
    answerText: 'Stress is the force per unit area within a material that arises from externally applied forces. Strain is the measure of deformation representing the displacement between particles in the material body relative to a reference length.',
    areCommentsEnabled: true,
isPublic: true,
  },
];

export function addMockStudyQuestion(newQuestion: StudyQuestion) {
  mockStudyQuestions.unshift(newQuestion);
}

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


export let mockStudyQuestionComments: { [questionId: string]: Comment[] } = {
  'dsa-q1': [],
  'webdev-q1': [],
  'ca-q1': []
};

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
