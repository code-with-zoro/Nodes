
import type { User, Post, Chat, Message, Notification, Comment, Community, Meetup, StudyQuestion, LeaderboardEntry, AppUpdate } from '@/types';
import { ThumbsUp, MessageCircle, UserPlus,Gift, Users2, ListChecks, Wand2, Rocket, Settings2, Paintbrush } from 'lucide-react';

export const mockUsers: User[] = [
  {
    id: 'user1',
    name: 'Alice Wonderland',
    email: 'alice@example.com',
    avatarUrl: 'https://picsum.photos/seed/alice/200/200',
    backgroundUrl: 'https://picsum.photos/seed/alice-bg/800/300',
    domain: 'Computer Science',
    stream: 'Software Engineering',
    interests: ['AI', 'Web Development', 'Hiking'],
    radiusPreference: 10,
    bio: 'Aspiring full-stack developer. Love building cool stuff and exploring nature.',
    location: { latitude: 34.0522, longitude: -118.2437 },
    joinedDate: new Date(2023, 0, 15).toISOString(),
    isVerified: true,
  },
  {
    id: 'user2',
    name: 'Bob The Builder',
    email: 'bob@example.com',
    avatarUrl: 'https://picsum.photos/seed/bob/200/200',
    backgroundUrl: 'https://picsum.photos/seed/bob-bg/800/300',
    domain: 'Mechanical Engineering',
    stream: 'Robotics',
    interests: ['Robotics', '3D Printing', 'DIY Projects'],
    radiusPreference: 5,
    bio: 'Building the future, one robot at a time. Keen on collaborating on innovative projects.',
    location: { latitude: 34.0522, longitude: -118.2437 },
    joinedDate: new Date(2023, 1, 20).toISOString(),
    isVerified: false,
  },
  {
    id: 'user3',
    name: 'Charlie Brown',
    email: 'charlie@example.com',
    avatarUrl: 'https://picsum.photos/seed/charlie/200/200',
    backgroundUrl: 'https://picsum.photos/seed/charlie-bg/800/300',
    domain: 'Arts & Humanities',
    stream: 'Creative Writing',
    interests: ['Poetry', 'Short Stories', 'Philosophy'],
    radiusPreference: 20,
    bio: 'Weaving words into worlds. Always looking for inspiration and fellow storytellers.',
    location: { latitude: 34.1522, longitude: -118.3437 },
    joinedDate: new Date(2023, 2, 10).toISOString(),
    isVerified: true,
  },
  {
    id: 'user4',
    name: 'Diana Prince',
    email: 'diana@example.com',
    avatarUrl: 'https://picsum.photos/seed/diana/200/200',
    backgroundUrl: 'https://picsum.photos/seed/diana-bg/800/300',
    domain: 'Business',
    stream: 'Marketing',
    interests: ['Digital Marketing', 'Social Media Strategy', 'Branding'],
    radiusPreference: 15,
    bio: 'Passionate about creating impactful marketing campaigns. Let\'s connect and grow!',
    location: { latitude: 34.0022, longitude: -118.1437 },
    joinedDate: new Date(2023, 3, 5).toISOString(),
    isVerified: false,
  },
  {
    id: 'user5',
    name: 'Edward Scissorhands',
    email: 'edward@example.com',
    avatarUrl: 'https://picsum.photos/seed/edward/200/200',
    backgroundUrl: 'https://picsum.photos/seed/edward-bg/800/300',
    domain: 'Fine Arts',
    stream: 'Sculpture',
    interests: ['Topiary', 'Ice Sculpting', 'Gothic Art'],
    radiusPreference: 8,
    bio: 'Creating beauty with a delicate touch. Interested in collaborative art projects.',
    location: { latitude: 34.0522, longitude: -118.2437 },
    joinedDate: new Date(2023, 4, 12).toISOString(),
    isVerified: true,
  }
];

export const mockCurrentUser: User = mockUsers[0];
const friendUser = mockUsers[1];
const otherUser = mockUsers[2];
const anotherUser = mockUsers[3];
const yetAnotherUser = mockUsers[4];

export const globalMockComments: { [postId: string]: Comment[] } = {
  'post1': [
    {
      id: 'comment1-1',
      postId: 'post1',
      userId: mockCurrentUser.id,
      userName: mockCurrentUser.name,
      userAvatarUrl: mockCurrentUser.avatarUrl,
      content: 'This looks incredible, Bob! What material did you use?',
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'comment1-2',
      postId: 'post1',
      userId: otherUser.id,
      userName: otherUser.name,
      userAvatarUrl: otherUser.avatarUrl,
      content: 'Wow, impressive work!',
      timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    },
  ],
  'post2': [
    {
      id: 'comment2-1',
      postId: 'post2',
      userId: friendUser.id,
      userName: friendUser.name,
      userAvatarUrl: friendUser.avatarUrl,
      content: 'Fascinating! I\'ve been reading a bit about quantum entanglement. Any good resources you recommend?',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    },
  ],
};


export let mockPosts: Post[] = [
  {
    id: 'post1',
    userId: friendUser.id,
    authorName: friendUser.name,
    authorAvatarUrl: friendUser.avatarUrl,
    postType: 'photo',
    imageUrl: 'https://picsum.photos/seed/robot/600/400',
    content: 'Just finished a new 3D printed prototype! Super excited about its potential. #robotics #innovation',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    likes: 15,
    commentsCount: globalMockComments['post1']?.length || 0,
    // comments: globalMockComments['post1'] || [], // Reverted: comments array removed from Post type
    communityId: 'comm3',
  },
  {
    id: 'post2',
    userId: mockCurrentUser.id,
    authorName: mockCurrentUser.name,
    authorAvatarUrl: mockCurrentUser.avatarUrl,
    postType: 'thought',
    content: 'Exploring new concepts in quantum computing. Mind-bending stuff! Anyone else diving into this field?',
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    likes: 25,
    commentsCount: globalMockComments['post2']?.length || 0,
    // comments: globalMockComments['post2'] || [], // Reverted
    communityId: 'comm1',
  },
  {
    id: 'post3',
    userId: otherUser.id,
    authorName: otherUser.name,
    authorAvatarUrl: otherUser.avatarUrl,
    postType: 'idea',
    title: 'The Power of a Good Read',
    content: 'The pen is mightier than the sword, but a good cup of coffee helps too. #writing #creativity. Thinking of starting a book club focused on classic literature.',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    likes: 30,
    commentsCount: 0,
    // comments: [], // Reverted
    communityId: 'comm4',
  },
  {
    id: 'post4',
    userId: anotherUser.id,
    authorName: anotherUser.name,
    authorAvatarUrl: anotherUser.avatarUrl,
    postType: 'photo',
    imageUrl: 'https://picsum.photos/seed/campaign/600/400',
    content: 'Behind the scenes of our latest marketing campaign shoot! #marketing #branding',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    likes: 45,
    commentsCount: 0,
    // comments: [], // Reverted
  },
  {
    id: 'post5',
    userId: friendUser.id,
    authorName: friendUser.name,
    authorAvatarUrl: friendUser.avatarUrl,
    postType: 'thought',
    content: 'Thinking about hosting a workshop on 3D printing basics. Would anyone be interested?',
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    likes: 18,
    commentsCount: 0,
    // comments: [], // Reverted
    communityId: 'comm3',
  },
  {
    id: 'post6',
    userId: mockCurrentUser.id,
    authorName: mockCurrentUser.name,
    authorAvatarUrl: mockCurrentUser.avatarUrl,
    postType: 'idea',
    title: 'New App Idea: Neighbourhood Skill Share',
    content: 'An app to connect people in the same locality for sharing skills like gardening, cooking, tech help etc. What do you guys think?',
    timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    likes: 32,
    commentsCount: 0,
    // comments: [], // Reverted
  }
];

export function addMockPost(newPostData: Omit<Post, 'id' | 'timestamp' | 'likes' | 'commentsCount'>) {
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


export const mockChats: Chat[] = [
  {
    id: 'chat1',
    participantIds: [mockCurrentUser.id, friendUser.id],
    participants: [
      { id: mockCurrentUser.id, name: mockCurrentUser.name, avatarUrl: mockCurrentUser.avatarUrl, email: mockCurrentUser.email },
      { id: friendUser.id, name: friendUser.name, avatarUrl: friendUser.avatarUrl, email: friendUser.email },
    ],
    lastMessage: {
      content: `Hey ${friendUser.name}, saw your new prototype. Looks amazing!`,
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
      senderId: mockCurrentUser.id,
    },
    unreadCount: 1,
  },
  {
    id: 'chat2',
    participantIds: [mockCurrentUser.id, otherUser.id],
    participants: [
      { id: mockCurrentUser.id, name: mockCurrentUser.name, avatarUrl: mockCurrentUser.avatarUrl, email: mockCurrentUser.email },
      { id: otherUser.id, name: otherUser.name, avatarUrl: otherUser.avatarUrl, email: otherUser.email },
    ],
    lastMessage: {
      content: `Thanks for the feedback on my poem, ${mockCurrentUser.name}!`,
      timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      senderId: otherUser.id,
    },
    unreadCount: 0,
  },
   {
    id: 'chat3',
    participantIds: [mockCurrentUser.id, anotherUser.id],
    participants: [
      { id: mockCurrentUser.id, name: mockCurrentUser.name, avatarUrl: mockCurrentUser.avatarUrl, email: mockCurrentUser.email },
      { id: anotherUser.id, name: anotherUser.name, avatarUrl: anotherUser.avatarUrl, email: anotherUser.email },
    ],
    lastMessage: {
      content: `Let's discuss the marketing strategy for the new app idea.`,
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      senderId: mockCurrentUser.id,
    },
    unreadCount: 2,
  },
];

export const mockMessages: { [chatId: string]: Message[] } = {
  chat1: [
    {
      id: 'msg1-1',
      chatId: 'chat1',
      senderId: friendUser.id,
      senderName: friendUser.name,
      senderAvatarUrl: friendUser.avatarUrl,
      content: `Thanks ${mockCurrentUser.name}! Appreciate it.`,
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'msg1-2',
      chatId: 'chat1',
      senderId: mockCurrentUser.id,
      senderName: mockCurrentUser.name,
      senderAvatarUrl: mockCurrentUser.avatarUrl,
      content: `Hey ${friendUser.name}, saw your new prototype. Looks amazing!`,
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    },
  ],
  chat2: [
    {
      id: 'msg2-1',
      chatId: 'chat2',
      senderId: mockCurrentUser.id,
      senderName: mockCurrentUser.name,
      senderAvatarUrl: mockCurrentUser.avatarUrl,
      content: `Loved your latest poem, ${otherUser.name}!`,
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'msg2-2',
      chatId: 'chat2',
      senderId: otherUser.id,
      senderName: otherUser.name,
      senderAvatarUrl: otherUser.avatarUrl,
      content: `Thanks for the feedback on my poem, ${mockCurrentUser.name}!`,
      timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    },
  ],
  chat3: [
    {
      id: 'msg3-1',
      chatId: 'chat3',
      senderId: mockCurrentUser.id,
      senderName: mockCurrentUser.name,
      senderAvatarUrl: mockCurrentUser.avatarUrl,
      content: `Hey Diana, had an idea for an app and wanted to run it by you marketing-wise.`,
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'msg3-2',
      chatId: 'chat3',
      senderId: anotherUser.id,
      senderName: anotherUser.name,
      senderAvatarUrl: anotherUser.avatarUrl,
      content: `Sounds interesting, Alice! Tell me more.`,
      timestamp: new Date(Date.now() - 5.5 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'msg3-3',
      chatId: 'chat3',
      senderId: mockCurrentUser.id,
      senderName: mockCurrentUser.name,
      senderAvatarUrl: mockCurrentUser.avatarUrl,
      content: `Let's discuss the marketing strategy for the new app idea.`,
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    },
  ],
};


export const mockNotifications: Notification[] = [
  {
    id: 'notif1',
    actor: friendUser,
    message: `liked your post: "${mockPosts.find(p=>p.userId === mockCurrentUser.id)?.content?.substring(0, 30) ?? "your post"}..."`,
    targetLink: `/post/${mockPosts.find(p=>p.userId === mockCurrentUser.id)?.id ?? 'default-post-id'}`,
    timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    isRead: false,
    category: 'friend_activity',
    icon: ThumbsUp,
  },
  {
    id: 'notif2',
    actor: otherUser,
    message: `started following you.`,
    targetLink: `/user/${otherUser.id}`,
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    isRead: true,
    category: 'general',
    icon: UserPlus,
  },
  {
    id: 'notif3',
    actor: friendUser,
    message: `commented: "Great insights!" on your post: "${mockPosts.find(p=>p.userId === mockCurrentUser.id)?.content?.substring(0, 25) ?? "your post"}..."`,
    targetLink: `/post/${mockPosts.find(p=>p.userId === mockCurrentUser.id)?.id ?? 'default-post-id'}`,
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    isRead: false,
    category: 'friend_activity',
    icon: MessageCircle,
  },
  {
    id: 'notif4',
    actor: anotherUser,
    message: `liked your post: "${mockPosts.find(p=>p.userId === mockCurrentUser.id)?.content?.substring(0, 30) ?? "your post"}..."`,
    targetLink: `/post/${mockPosts.find(p=>p.userId === mockCurrentUser.id)?.id ?? 'default-post-id'}`,
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    isRead: true,
    category: 'general',
    icon: ThumbsUp,
  },
  {
    id: 'notif5',
    actor: { id: 'system', name: 'Nodes', avatarUrl: 'https://picsum.photos/seed/system/200/200', email: 'system@nodes.app' },
    message: `Happy Anniversary! You've been with us for 1 year.`,
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    isRead: true,
    category: 'general',
    icon: Gift,
  },
   {
    id: 'notif6',
    actor: yetAnotherUser,
    message: `sent you a friend request.`,
    targetLink: `/user/${yetAnotherUser.id}`,
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    isRead: false,
    category: 'general',
    icon: UserPlus,
  },
];

export let mockCommunities: Community[] = [
  {
    id: 'comm1',
    name: 'AI Innovators Hub',
    description: 'A place for students passionate about Artificial Intelligence and Machine Learning to connect, share projects, and discuss the latest advancements.',
    memberCount: 125,
    tags: ['AI', 'Machine Learning', 'Deep Learning', 'NLP'],
    imageUrl: 'https://picsum.photos/seed/aihub/400/200',
    requiredRadiusForDiscovery: 15,
  },
  {
    id: 'comm2',
    name: 'Web Dev Wizards',
    description: 'Join fellow web development enthusiasts to learn, collaborate on projects, and explore new frameworks and technologies.',
    memberCount: 210,
    tags: ['Web Development', 'JavaScript', 'React', 'Node.js', 'CSS'],
    imageUrl: 'https://picsum.photos/seed/webwizards/400/200',
    requiredRadiusForDiscovery: 5,
  },
  {
    id: 'comm3',
    name: 'Robotics & Automation Society',
    description: 'For students interested in robotics, automation, and mechatronics. Share your builds, get help, and find teammates.',
    memberCount: 95,
    tags: ['Robotics', 'Automation', 'Mechatronics', 'Arduino', 'Raspberry Pi'],
    imageUrl: 'https://picsum.photos/seed/roboticsoc/400/200',
    requiredRadiusForDiscovery: 10,
  },
  {
    id: 'comm4',
    name: 'Creative Writers Corner',
    description: 'A supportive community for aspiring and established student writers. Share your work, get feedback, and participate in writing challenges.',
    memberCount: 150,
    tags: ['Writing', 'Poetry', 'Fiction', 'Storytelling'],
    imageUrl: 'https://picsum.photos/seed/writerscorner/400/200',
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
    name: 'Tech Talk: Future of AI',
    description: 'Join us for an insightful discussion on the future trends in Artificial Intelligence and its impact on various industries. Network with experts and enthusiasts.',
    date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    time: '6:00 PM - 8:00 PM',
    location: 'Online via Zoom',
    isOnline: true,
    organizer: mockUsers[0],
    tags: ['AI', 'Tech Talk', 'Future Tech', 'Networking'],
    attendeeCount: 75,
    imageUrl: 'https://picsum.photos/seed/aimeetup/400/200',
    requiredRadiusForDiscovery: 50,
  },
  {
    id: 'meetup2',
    name: 'Indie Game Dev Showcase',
    description: 'Local indie game developers gather to showcase their latest projects, share experiences, and collaborate. Pizza and refreshments provided!',
    date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    time: '2:00 PM - 5:00 PM',
    location: 'Community Hall, Downtown',
    isOnline: false,
    organizer: mockUsers[1],
    tags: ['Game Dev', 'Indie Games', 'Showcase', 'Networking'],
    attendeeCount: 40,
    imageUrl: 'https://picsum.photos/seed/gamedevmeetup/400/200',
    requiredRadiusForDiscovery: 10,
  },
  {
    id: 'meetup3',
    name: 'Creative Writing Workshop',
    description: 'Unlock your storytelling potential in this interactive workshop. We\'ll cover character development, plot structuring, and more. All levels welcome.',
    date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    time: '10:00 AM - 1:00 PM',
    location: 'University Library, Room 3B',
    isOnline: false,
    organizer: mockUsers[2],
    tags: ['Writing', 'Workshop', 'Creative Writing', 'Storytelling'],
    attendeeCount: 25,
    imageUrl: 'https://picsum.photos/seed/writingmeetup/400/200',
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

export const mockLeaderboardData: LeaderboardEntry[] = [
  { userId: 'user1', userName: 'Alice Wonderland', avatarUrl: 'https://picsum.photos/seed/alice/200/200', score: 150, participation: 20 },
  { userId: 'user2', userName: 'Bob The Builder', avatarUrl: 'https://picsum.photos/seed/bob/200/200', score: 120, participation: 18 },
  { userId: 'user3', userName: 'Charlie Brown', avatarUrl: 'https://picsum.photos/seed/charlie/200/200', score: 100, participation: 15 },
  { userId: 'user4', userName: 'Diana Prince', avatarUrl: 'https://picsum.photos/seed/diana/200/200', score: 90, participation: 22 },
  { userId: 'user5', userName: 'Edward Scissorhands', avatarUrl: 'https://picsum.photos/seed/edward/200/200', score: 80, participation: 12 },
];

export let mockStudyQuestionComments: { [questionId: string]: Comment[] } = {
  'dsa-q1': [
    {
      id: 'sqc-dsa-q1-1',
      postId: 'dsa-q1',
      userId: 'user2',
      userName: 'Bob The Builder',
      userAvatarUrl: mockUsers[1].avatarUrl,
      content: 'Great question! Always get this mixed up with O(n).',
      timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    },
  ],
  'webdev-q1': [
    {
      id: 'sqc-webdev-q1-1',
      postId: 'webdev-q1',
      userId: 'user1',
      userName: 'Alice Wonderland',
      userAvatarUrl: mockUsers[0].avatarUrl,
      content: 'Good explanation! This trips up a lot of beginners.',
      timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    }
  ],
  'ca-q1': [
     {
      id: 'sqc-ca-q1-1',
      postId: 'ca-q1',
      userId: 'user4',
      userName: 'Diana Prince',
      userAvatarUrl: mockUsers[3].avatarUrl,
      content: 'Fundamental concept! This is the bedrock of accounting.',
      timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    },
  ]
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

