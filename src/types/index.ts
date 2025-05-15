
import type { LucideIcon } from 'lucide-react';

export interface User {
  id: string; // Firebase UID
  name: string; // Firebase displayName
  email: string; // Firebase email (non-optional)
  avatarUrl: string; // Firebase photoURL or placeholder
  backgroundUrl?: string;
  domain: string;
  stream: string;
  interests: string[];
  radiusPreference: number;
  bio: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  joinedDate: string; // ISO string, set on Firestore doc creation
  isVerified?: boolean;
}

export type PostType = 'thought' | 'idea' | 'photo' | 'general';

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  userName: string;
  userAvatarUrl: string;
  content: string;
  timestamp: string;
}

export interface Post {
  id: string;
  userId: string;
  authorName: string;
  authorAvatarUrl: string;
  content: string;
  timestamp: string;
  likes: number; // Reverted from likesCount
  commentsCount: number; // Kept for simple display, but comments array is source
  comments?: Comment[]; // Reverted to array of Comment
  postType?: PostType;
  title?: string;
  imageUrl?: string;
  isLiked?: boolean;
  communityId?: string;
}

export interface Message {
  id:string;
  chatId: string;
  senderId: string;
  senderName: string;
  senderAvatarUrl: string;
  content: string;
  timestamp: string;
  isRead?: boolean;
}

export interface ChatParticipant extends Pick<User, 'id' | 'name' | 'avatarUrl' | 'email'> {}


export interface Chat {
  id: string;
  participantIds: string[];
  participants: ChatParticipant[];
  lastMessage?: Pick<Message, 'content' | 'timestamp' | 'senderId'>;
  unreadCount?: number;
}

export interface NotificationActor extends Pick<User, 'id' | 'name' | 'avatarUrl' | 'email'> {}

export interface Notification {
  id: string;
  actor: NotificationActor;
  message: string;
  targetLink?: string;
  timestamp: string;
  isRead: boolean;
  category: 'friend_activity' | 'general';
  icon?: LucideIcon;
}

export interface Community {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  tags: string[];
  imageUrl?: string;
  requiredRadiusForDiscovery?: number;
}

export interface Meetup {
  id: string;
  name: string;
  description: string;
  date: string;
  time: string;
  location: string;
  organizer: Pick<User, 'id' | 'name' | 'avatarUrl'>;
  tags: string[];
  attendeeCount: number;
  imageUrl?: string;
  isOnline?: boolean;
  requiredRadiusForDiscovery?: number;
}

export interface StudyQuestion {
  id: string;
  domain: string;
  questionText: string;
  answerText: string;
}

export interface LeaderboardEntry {
  userId: string;
  userName: string;
  avatarUrl: string;
  score: number;
  participation: number;
}

export interface AppUpdate {
  id: string;
  title: string;
  description: string;
  status: 'Coming Soon' | 'In Development' | 'Beta Testing' | 'Launched';
  estimatedDate?: string;
  icon?: LucideIcon;
  imageUrl?: string;
  tags?: string[];
  version?: string;
}
