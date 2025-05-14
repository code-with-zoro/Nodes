
import type { LucideIcon } from 'lucide-react';

export interface User {
  id: string;
  name: string;
  email?: string; // Optional: for user identification, login
  avatarUrl: string;
  backgroundUrl?: string; // Optional: for profile background image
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
  isVerified?: boolean; // Added for verification status
}

export type PostType = 'thought' | 'idea' | 'photo' | 'general';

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
  content: string; // Used for thought text, idea description, or photo caption
  timestamp: string; // ISO string
  likes: number;
  commentsCount: number;
  comments?: Comment[]; // Array of comments for this post
  postType?: PostType; // To distinguish between thought, idea, photo etc.
  title?: string; // Optional: For ideas or articles
  imageUrl?: string; // Optional: For photo posts
  isLiked?: boolean; // Optional: To track if the current user liked this post
  communityId?: string; // Optional: If the post belongs to a community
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

// Update Chat participant to include email potentially
export interface ChatParticipant extends Pick<User, 'id' | 'name' | 'avatarUrl'> {
  email?: string;
}


export interface Chat {
  id: string;
  participantIds: string[];
  participants: ChatParticipant[];
  lastMessage?: Pick<Message, 'content' | 'timestamp' | 'senderId'>;
  unreadCount?: number;
}

// Update Notification actor to include email potentially
export interface NotificationActor extends Pick<User, 'id' | 'name' | 'avatarUrl'> {
  email?: string;
}

export interface Notification {
  id: string;
  actor: NotificationActor;
  message: string; // e.g., "liked your post 'My new project'", "started following you", "commented: 'Great idea!' on your post"
  targetLink?: string; // Optional link to the post, profile, etc.
  timestamp: string; // ISO string
  isRead: boolean;
  category: 'friend_activity' | 'general';
  icon?: LucideIcon; // Optional: specific icon for notification type
}

export interface Community {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  tags: string[];
  imageUrl?: string; // Optional image for the community
  requiredRadiusForDiscovery?: number; // Optional: For filtering based on user's preference
}

export interface Meetup {
  id: string;
  name: string;
  description: string;
  date: string; // ISO string
  time: string; // e.g., "10:00 AM - 12:00 PM"
  location: string; // Could be an address or "Online"
  organizer: Pick<User, 'id' | 'name' | 'avatarUrl'>;
  tags: string[];
  attendeeCount: number;
  imageUrl?: string;
  isOnline?: boolean;
  requiredRadiusForDiscovery?: number; // Optional: For filtering based on user's preference
}

export interface StudyQuestion {
  id: string;
  domain: string; // e.g., 'Computer Science', 'Business' (for CA), 'Mechanical Engineering'
  questionText: string;
  answerText: string;
}

export interface LeaderboardEntry {
  userId: string;
  userName: string;
  avatarUrl: string;
  score: number; // e.g., Correct answers
  participation: number; // e.g., Number of questions attempted/commented on
}

export interface AppUpdate {
  id: string;
  title: string;
  description: string;
  status: 'Coming Soon' | 'In Development' | 'Beta Testing' | 'Launched';
  estimatedDate?: string; // e.g., "Late Q3 2025", "Next Month"
  icon?: LucideIcon;
  imageUrl?: string;
  tags?: string[]; // e.g., ["New Feature", "Improvement"]
  version?: string; // e.g. "v1.2.0"
}
