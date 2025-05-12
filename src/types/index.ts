export interface User {
  id: string;
  name: string;
  avatarUrl: string;
  domain: string;
  stream: string;
  interests: string[];
  radiusPreference: number; // in km
  bio: string;
  location?: { // Optional, for privacy or if not set
    latitude: number;
    longitude: number;
  };
  joinedDate: string; // ISO string
}

export interface Post {
  id: string;
  userId: string;
  authorName: string;
  authorAvatarUrl: string;
  content: string;
  timestamp: string; // ISO string
  likes: number;
  commentsCount: number;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  senderAvatarUrl: string;
  content: string;
  timestamp: string; // ISO string
  isRead?: boolean;
}

export interface Chat {
  id: string;
  participantIds: string[];
  participants: Pick<User, 'id' | 'name' | 'avatarUrl'>[];
  lastMessage?: Pick<Message, 'content' | 'timestamp' | 'senderId'>;
  unreadCount?: number;
}
