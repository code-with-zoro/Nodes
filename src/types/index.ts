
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
  publicVisibility?: boolean; // New: true for public, false for private/friends-only (default true)
}

export type PostType = 'thought' | 'idea' | 'photo' | 'general';

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  userName: string;
  userAvatarUrl: string;
  content: string;
  timestamp: string; // ISO string
}

export interface Post {
  id: string;
  userId: string;
  authorName: string;
  authorAvatarUrl: string;
  content: string;
  postType?: PostType;
  title?: string; // For 'idea' posts
  imageUrl?: string; // For 'photo' posts
  communityId?: string; // Optional: if post belongs to a community
  likesCount: number;
  commentsCount: number;
  createdAt: string; // ISO string from serverTimestamp
  updatedAt: string; // ISO string from serverTimestamp
}

export interface Message {
  id:string;
  chatId: string;
  senderId: string;
  senderName: string;
  senderAvatarUrl: string;
  content: string;
  timestamp: string; // ISO string
  isRead?: boolean;
}

export interface ChatParticipant extends Pick<User, 'id' | 'name' | 'avatarUrl' | 'email'> {}

export interface Chat {
  id: string;
  participantIds: string[]; // Array of user IDs
  participants: ChatParticipant[]; // Denormalized participant details for easy display
  lastMessage?: Pick<Message, 'content' | 'timestamp' | 'senderId'>;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
  unreadCount?: { [userId: string]: number }; // Unread count per participant
}

export interface NotificationActor extends Pick<User, 'id' | 'name' | 'avatarUrl' | 'email'> {}

export interface Notification {
  id: string;
  recipientId: string; // User ID of the person receiving notification
  actor: NotificationActor;
  message: string;
  targetLink?: string;
  timestamp: string; // ISO string
  isRead: boolean;
  category: 'friend_activity' | 'general' | 'system';
  icon?: LucideIcon; // Client-side rendering hint
}

export interface Community {
  id: string;
  creatorId: string; // User ID of the creator
  name: string;
  description: string;
  memberCount: number;
  tags: string[];
  imageUrl?: string;
  requiredRadiusForDiscovery?: number;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
  // memberIds: string[]; // To manage membership efficiently
}

export interface Meetup {
  id: string;
  creatorId: string; // User ID of the organizer
  name: string;
  description: string;
  date: string; // ISO string for event date/time
  time: string; // Formatted time string e.g., "6:00 PM - 8:00 PM"
  location: string;
  organizer: Pick<User, 'id' | 'name' | 'avatarUrl'>; // Denormalized organizer info
  tags: string[];
  attendeeCount: number;
  imageUrl?: string;
  isOnline?: boolean;
  requiredRadiusForDiscovery?: number;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
  // rsvpUserIds: string[]; // To manage attendees
}

export interface StudyQuestion {
  id: string;
  domain: string;
  questionText: string;
  answerText: string;
  // commentsCount?: number; // Could be added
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

export interface VerificationRequest {
  userId: string; // Should match the document ID
  documentUrl: string; // URL from Firebase Storage
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string; // ISO string serverTimestamp
  reviewedAt?: string; // ISO string serverTimestamp
  reviewerNotes?: string;
}
