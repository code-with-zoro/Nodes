
import type { LucideIcon } from 'lucide-react';
import { Home, Users, MessageSquare, Zap, UserCircle, Settings, Search, Compass, Bell, Palette, UserCog, PlusSquare, Users2, LogOut, Lightbulb, PenSquare, CalendarPlus, Bookmark, BookOpen, ShieldCheck, Megaphone } from 'lucide-react'; // Added Megaphone

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  tooltip?: string;
  onClick?: () => void; // Optional onClick handler
  subItems?: NavItem[]; // For sub-navigation
}

export const mainNavItems: NavItem[] = [
  { href: '/', label: 'Home', icon: Home, tooltip: 'Home Feed' },
  {
    href: '#create-menu', 
    label: 'Create',
    icon: PlusSquare,
    tooltip: 'Create Content',
    subItems: [
      { href: '/create-post', label: 'New Post', icon: PenSquare, tooltip: 'Share a thought, idea, or photo' },
      { href: '/create-community', label: 'New Community', icon: Users, tooltip: 'Start a new community' },
      { href: '/create-meetup', label: 'New Meetup', icon: CalendarPlus, tooltip: 'Organize a new meetup' },
    ]
  },
  { href: '/search', label: 'Search', icon: Search, tooltip: 'Search Students, Communities, Meetups' },
  { href: '/discover', label: 'Discover', icon: Compass, tooltip: 'Discover Posts' },
  { href: '/messages', label: 'Messages', icon: MessageSquare, tooltip: 'Direct Messages' },
  { href: '/connections', label: 'My Connections', icon: Users2, tooltip: 'View Connections' },
  { href: '/connections/suggest', label: 'Suggest Connections', icon: Lightbulb, tooltip: 'AI Connection Suggestions' },
  { href: '/study', label: 'Study Hub', icon: BookOpen, tooltip: 'Study Questions & Leaderboard' },
  { href: '/notifications', label: 'Notifications', icon: Bell, tooltip: 'Notifications' },
  { href: '/updates', label: 'Updates', icon: Megaphone, tooltip: 'App Updates & News' },
];

export const userNavItems: NavItem[] = [
  { href: '/profile', label: 'My Profile', icon: UserCircle, tooltip: 'My Profile' },
];


export const APP_NAME = 'Nodes';

export { Palette, UserCog, Bookmark, ShieldCheck as VerificationIcon };
