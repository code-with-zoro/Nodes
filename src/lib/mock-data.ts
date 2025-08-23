
import type { User, Post, Chat, Message, Comment, Community, Meetup, StudyQuestion, LeaderboardEntry, AppUpdate } from '@/types';
import { ThumbsUp, MessageCircle, UserPlus,Gift, Users2, ListChecks, Wand2, Rocket, Settings2, Paintbrush } from 'lucide-react';

export const mockUsers: User[] = [];

export let mockPosts: Post[] = [];

export function addMockPost(newPostData: Omit<Post, 'id' | 'timestamp' | 'likes' | 'commentsCount' | 'comments'>) {
  const finalNewPost: Post = {
    ...newPostData,
    id: `post-${Date.now()}`,
    timestamp: new Date().toISOString(),
    likes: 0,
    commentsCount: 0,
  };
  mockPosts.unshift(finalNewPost);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent('mockPostsUpdated'));
  }
}

export function deleteMockPostById(postId: string) {
  mockPosts = mockPosts.filter(p => p.id !== postId);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent('mockPostsUpdated'));
  }
}

// ---- CHAT MOCK DATA IS NO LONGER USED ----
// export const mockChats: Chat[] = [ ... ];
// export const mockMessages: { [chatId: string]: Message[] } = { ... };
// ---- END CHAT MOCK DATA ----

// ---- NOTIFICATIONS ARE NOW IN FIRESTORE ----
// export const mockNotifications: Notification[] = [];


export let mockCommunities: Community[] = [
  {
    id: 'comm1',
    creatorId: 'user1',
    name: 'AI Innovators Hub',
    description: 'A place for students passionate about Artificial Intelligence and Machine Learning to connect, share projects, and discuss the latest advancements.',
    memberCount: 125,
    tags: ['AI', 'Machine Learning', 'Deep Learning', 'NLP'],
    imageUrl: 'https://placehold.co/400x200.png',
    requiredRadiusForDiscovery: 15,
  },
  {
    id: 'comm2',
    creatorId: 'user2',
    name: 'Web Dev Wizards',
    description: 'Join fellow web development enthusiasts to learn, collaborate on projects, and explore new frameworks and technologies.',
    memberCount: 210,
    tags: ['Web Development', 'JavaScript', 'React', 'Node.js', 'CSS'],
    imageUrl: 'https://placehold.co/400x200.png',
    requiredRadiusForDiscovery: 5,
  },
  {
    id: 'comm3',
    creatorId: 'user1',
    name: 'Robotics & Automation Society',
    description: 'For students interested in robotics, automation, and mechatronics. Share your builds, get help, and find teammates.',
    memberCount: 95,
    tags: ['Robotics', 'Automation', 'Mechatronics', 'Arduino', 'Raspberry Pi'],
    imageUrl: 'https://placehold.co/400x200.png',
    requiredRadiusForDiscovery: 10,
  },
  {
    id: 'comm4',
    creatorId: 'user3',
    name: 'Creative Writers Corner',
    description: 'A supportive community for aspiring and established student writers. Share your work, get feedback, and participate in writing challenges.',
    memberCount: 150,
    tags: ['Writing', 'Poetry', 'Fiction', 'Storytelling'],
    imageUrl: 'https://placehold.co/400x200.png',
    requiredRadiusForDiscovery: 25,
  },
];

export function addMockCommunity(newCommunity: Community) {
  mockCommunities.unshift(newCommunity);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent('mockCommunitiesUpdated'));
  }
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


export const mockStudyQuestions: StudyQuestion[] = [
  {
    id: 'dsa-q1',
    domain: 'DSA',
    questionText: 'What is the time complexity of a binary search algorithm?',
    answerText: 'O(log n)',
  },
  {
    id: 'dsa-q2',
    domain: 'DSA',
    questionText: 'Explain the difference between an array and a linked list.',
    answerText: 'Arrays store elements in contiguous memory locations, offering O(1) access time but O(n) insertion/deletion. Linked lists store elements with pointers, allowing O(1) insertion/deletion (if pointer to node is known) but O(n) access time.',
  },
  {
    id: 'dsa-q3',
    domain: 'DSA',
    questionText: 'Implement a function to reverse a singly linked list.',
    answerText: 'Iterative approach: Use three pointers (prev, current, next). Initialize prev = null, current = head. Iterate while current is not null: store current.next in next, set current.next = prev, update prev = current, and current = next. Return prev. \nRecursive approach: Base case: if head is null or head.next is null, return head. Recursive step: Call reverse on head.next to get the new head of the reversed sublist. Set head.next.next = head and head.next = null. Return the new head.',
  },
  {
    id: 'webdev-q1',
    domain: 'Web Development',
    questionText: 'What is the difference between `null` and `undefined` in JavaScript?',
    answerText: '`undefined` means a variable has been declared but has not yet been assigned a value. `null` is an assignment value, meaning it has been explicitly assigned "no value".',
  },
  {
    id: 'webdev-q2',
    domain: 'Web Development',
    questionText: 'Explain the CSS box model.',
    answerText: 'The CSS box model describes the rectangular boxes that are generated for elements in the document tree. Each box has a content area and optional surrounding padding, border, and margin areas.',
  },
  {
    id: 'webdev-q3',
    domain: 'Web Development',
    questionText: 'What is "event delegation" in JavaScript?',
    answerText: 'Event delegation is a technique where you add a single event listener to a parent element to manage events for multiple child elements. This is efficient, especially for dynamically added elements, as it avoids attaching many individual listeners.',
  },
  {
    id: 'cse-q-oop',
    domain: 'Computer Science', // General CS question
    questionText: 'What are the four main principles of Object-Oriented Programming (OOP)?',
    answerText: 'Encapsulation, Abstraction, Inheritance, and Polymorphism.',
  },
  {
    id: 'ca-q1',
    domain: 'Business',
    questionText: 'What is the basic accounting equation?',
    answerText: 'Assets = Liabilities + Equity',
  },
  {
    id: 'ca-q2',
    domain: 'Business',
    questionText: 'Explain the concept of "double-entry bookkeeping".',
    answerText: 'Double-entry bookkeeping is a system where every financial transaction has equal and opposite effects in at least two different accounts. It is used to satisfy the accounting equation.',
  },
  {
    id: 'ca-q3',
    domain: 'Business',
    questionText: 'What are the main financial statements?',
    answerText: 'Balance Sheet, Income Statement (Profit and Loss Statement), Cash Flow Statement, and Statement of Changes in Equity.',
  },
  {
    id: 'mech-q1',
    domain: 'Mechanical Engineering',
    questionText: 'What is the First Law of Thermodynamics?',
    answerText: 'The First Law of Thermodynamics, also known as the Law of Conservation of Energy, states that energy cannot be created or destroyed in an isolated system. It can only be transformed from one form to another.',
  },
  {
    id: 'mech-q2',
    domain: 'Mechanical Engineering',
    questionText: 'Define "stress" and "strain" in the context of materials science.',
    answerText: 'Stress is the force per unit area within a material that arises from externally applied forces. Strain is the measure of deformation representing the displacement between particles in the material body relative to a reference length.',
  },
];

export const mockLeaderboardData: LeaderboardEntry[] = [];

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
