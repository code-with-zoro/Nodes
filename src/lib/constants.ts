
import type { LucideIcon } from 'lucide-react';
import { Home, Users, MessageSquare, Zap, UserCircle, Settings, Search, Compass, Bell, Palette, UserCog, PlusSquare, Users2, LogOut, Lightbulb, PenSquare, CalendarPlus, Bookmark, BookOpen, ShieldCheck } from 'lucide-react'; // Added ShieldCheck, Bookmark, BookOpen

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
    href: '#create-menu', // Parent item, not a direct link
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
];

// Updated to reflect account management within AppLayout AlertDialog
export const userNavItems: NavItem[] = [
  { href: '/profile', label: 'My Profile', icon: UserCircle, tooltip: 'My Profile' },
  // Settings and Accounts are now handled by the account options dialog triggered from AppLayout footer
  // { href: '/accounts', label: 'Accounts', icon: Users2, tooltip: 'Manage Accounts' },
  // { href: '/settings', label: 'Settings', icon: Settings, tooltip: 'Settings' },
  // Logout is also handled by the AppLayout AlertDialog
];


export const APP_NAME = 'Nodes';

// Icons for settings page tabs, if needed elsewhere, otherwise keep local to page.
// Exporting them just in case, but they are directly used in settings/page.tsx
export { Palette, UserCog, Bookmark, ShieldCheck as VerificationIcon };
