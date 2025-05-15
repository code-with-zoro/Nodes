
import type { LucideIcon } from 'lucide-react';

export interface User {
  id: string; // Firebase UID or dummy ID
  name: string;
  email: string;
  avatarUrl: string;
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
  joinedDate: string; // ISO string
  isVerified?: boolean;
  publicVisibility?: boolean; // New: true for public, false for private/friends-only (default true)

  // For dummy auth, these might be present
  displayName?: string;
  photoURL?: string;
}

export type PostType = 'thought' | 'idea' | 'photo';

export interface Comment {
  id: string;
  postId: string; // Can also be questionId for study questions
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
  likes: number; // Reverted to simple number for mock data
  commentsCount: number;
  timestamp: string; // ISO string
  // comments?: Comment[]; // Reverted: comments array removed from Post type
}


// --- Real-time Chat Types ---
export interface ChatParticipant extends Pick<User, 'id' | 'name' | 'avatarUrl' | 'email'> {}

export interface Message {
  id: string; // Firestore document ID
  chatId: string; // Parent chat document ID
  senderId: string;
  senderName: string; // Denormalized for display
  senderAvatarUrl: string; // Denormalized for display
  content: string;
  timestamp: any; // Firestore Timestamp or serverTimestamp on write, Date on read
  isRead?: boolean; // Optional: for read receipts
}

export interface Chat {
  id: string; // Firestore document ID
  participantIds: string[]; // Array of user IDs for querying
  participants: ChatParticipant[]; // Denormalized participant details for easy display
  lastMessage?: Pick<Message, 'content' | 'timestamp' | 'senderId'>; // Snippet of the last message
  createdAt: any; // Firestore Timestamp or serverTimestamp on write, Date on read
  updatedAt: any; // Firestore Timestamp or serverTimestamp on write, Date on read
  // Optional: unread counts per user in a map: { [userId: string]: number }
  unreadCount?: { [userId: string]: number };
}
// --- End Real-time Chat Types ---


export interface NotificationActor extends Pick<User, 'id' | 'name' | 'avatarUrl' | 'email'> {}

export interface Notification {
  id: string;
  // recipientId: string; // Implied by being in a user's subcollection
  actor: NotificationActor;
  message: string;
  targetLink?: string;
  timestamp: string; // ISO string
  isRead: boolean;
  category: 'friend_activity' | 'general' | 'system_message';
  icon?: LucideIcon;
}

export interface Community {
  id: string;
  creatorId: string;
  name: string;
  description: string;
  memberCount: number;
  tags: string[];
  imageUrl?: string;
  requiredRadiusForDiscovery?: number;
  // memberIds?: string[];
}

export interface Meetup {
  id: string;
  creatorId: string;
  name: string;
  description: string;
  date: string; // ISO string for event date/time
  time: string; // Formatted time string e.g., "6:00 PM - 8:00 PM"
  location: string;
  isOnline?: boolean;
  organizer: Pick<User, 'id' | 'name' | 'avatarUrl'>;
  tags: string[];
  attendeeCount: number;
  imageUrl?: string;
  requiredRadiusForDiscovery?: number;
  // rsvpUserIds?: string[];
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

export interface VerificationRequest {
  userId: string;
  documentUrl: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: any; // Firestore Timestamp
  reviewedAt?: any; // Firestore Timestamp
  reviewerNotes?: string;
}
