import type { User, Post, Chat, Message } from '@/types';

export const mockUsers: User[] = [
  {
    id: 'user1',
    name: 'Alice Wonderland',
    avatarUrl: 'https://picsum.photos/seed/alice/200/200',
    domain: 'Computer Science',
    stream: 'Software Engineering',
    interests: ['AI', 'Web Development', 'Hiking'],
    radiusPreference: 10,
    bio: 'Aspiring full-stack developer. Love building cool stuff and exploring nature.',
    location: { latitude: 34.0522, longitude: -118.2437 }, // Los Angeles
    joinedDate: new Date(2023, 0, 15).toISOString(),
  },
  {
    id: 'user2',
    name: 'Bob The Builder',
    avatarUrl: 'https://picsum.photos/seed/bob/200/200',
    domain: 'Mechanical Engineering',
    stream: 'Robotics',
    interests: ['Robotics', '3D Printing', 'DIY Projects'],
    radiusPreference: 5,
    bio: 'Building the future, one robot at a time. Keen on collaborating on innovative projects.',
    location: { latitude: 34.0522, longitude: -118.2437 }, // Los Angeles
    joinedDate: new Date(2023, 1, 20).toISOString(),
  },
  {
    id: 'user3',
    name: 'Charlie Brown',
    avatarUrl: 'https://picsum.photos/seed/charlie/200/200',
    domain: 'Arts & Humanities',
    stream: 'Creative Writing',
    interests: ['Poetry', 'Short Stories', 'Philosophy'],
    radiusPreference: 20,
    bio: 'Weaving words into worlds. Always looking for inspiration and fellow storytellers.',
    location: { latitude: 34.1522, longitude: -118.3437 }, // Near Los Angeles
    joinedDate: new Date(2023, 2, 10).toISOString(),
  },
  {
    id: 'user4',
    name: 'Diana Prince',
    avatarUrl: 'https://picsum.photos/seed/diana/200/200',
    domain: 'Business',
    stream: 'Marketing',
    interests: ['Digital Marketing', 'Social Media Strategy', 'Branding'],
    radiusPreference: 15,
    bio: 'Passionate about creating impactful marketing campaigns. Let\'s connect and grow!',
    location: { latitude: 34.0022, longitude: -118.1437 }, // Near Los Angeles
    joinedDate: new Date(2023, 3, 5).toISOString(),
  },
];

export const mockCurrentUser: User = mockUsers[0];

export const mockPosts: Post[] = [
  {
    id: 'post1',
    userId: 'user2',
    authorName: 'Bob The Builder',
    authorAvatarUrl: 'https://picsum.photos/seed/bob/200/200',
    content: 'Just finished a new 3D printed prototype! Super excited about its potential. #robotics #innovation',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    likes: 15,
    commentsCount: 3,
  },
  {
    id: 'post2',
    userId: 'user1',
    authorName: 'Alice Wonderland',
    authorAvatarUrl: 'https://picsum.photos/seed/alice/200/200',
    content: 'Exploring new concepts in quantum computing. Mind-bending stuff! Anyone else diving into this field?',
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), // 5 hours ago
    likes: 25,
    commentsCount: 8,
  },
  {
    id: 'post3',
    userId: 'user3',
    authorName: 'Charlie Brown',
    authorAvatarUrl: 'https://picsum.photos/seed/charlie/200/200',
    content: 'The pen is mightier than the sword, but a good cup of coffee helps too. #writing #creativity',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    likes: 30,
    commentsCount: 5,
  },
];

export const mockChats: Chat[] = [
  {
    id: 'chat1',
    participantIds: ['user1', 'user2'],
    participants: [
      { id: 'user1', name: 'Alice Wonderland', avatarUrl: 'https://picsum.photos/seed/alice/200/200' },
      { id: 'user2', name: 'Bob The Builder', avatarUrl: 'https://picsum.photos/seed/bob/200/200' },
    ],
    lastMessage: {
      content: 'Hey Bob, saw your new prototype. Looks amazing!',
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
      senderId: 'user1',
    },
    unreadCount: 1,
  },
  {
    id: 'chat2',
    participantIds: ['user1', 'user3'],
    participants: [
      { id: 'user1', name: 'Alice Wonderland', avatarUrl: 'https://picsum.photos/seed/alice/200/200' },
      { id: 'user3', name: 'Charlie Brown', avatarUrl: 'https://picsum.photos/seed/charlie/200/200' },
    ],
    lastMessage: {
      content: 'Thanks for the feedback on my poem, Alice!',
      timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), // 3 hours ago
      senderId: 'user3',
    },
    unreadCount: 0,
  },
];

export const mockMessages: { [chatId: string]: Message[] } = {
  chat1: [
    {
      id: 'msg1-1',
      chatId: 'chat1',
      senderId: 'user2',
      senderName: 'Bob The Builder',
      senderAvatarUrl: 'https://picsum.photos/seed/bob/200/200',
      content: 'Thanks Alice! Appreciate it.',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'msg1-2',
      chatId: 'chat1',
      senderId: 'user1',
      senderName: 'Alice Wonderland',
      senderAvatarUrl: 'https://picsum.photos/seed/alice/200/200',
      content: 'Hey Bob, saw your new prototype. Looks amazing!',
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    },
  ],
  chat2: [
    {
      id: 'msg2-1',
      chatId: 'chat2',
      senderId: 'user1',
      senderName: 'Alice Wonderland',
      senderAvatarUrl: 'https://picsum.photos/seed/alice/200/200',
      content: 'Loved your latest poem, Charlie!',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'msg2-2',
      chatId: 'chat2',
      senderId: 'user3',
      senderName: 'Charlie Brown',
      senderAvatarUrl: 'https://picsum.photos/seed/charlie/200/200',
      content: 'Thanks for the feedback on my poem, Alice!',
      timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    },
  ],
};
