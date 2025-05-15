
import type { LucideIcon } from 'lucide-react';
import { 
  Home, Users, MessageSquare, UserCircle, Settings, Search, Compass, Bell, 
  Palette, UserCog, PlusSquare, Users2, Lightbulb, PenSquare, CalendarPlus, 
  Bookmark, BookOpen, ShieldCheck, Megaphone, LogOut 
} from 'lucide-react';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  tooltip?: string;
  onClick?: () => void; 
  subItems?: NavItem[]; 
  requiresAuth?: boolean; 
}

export const mainNavItems: NavItem[] = [
  { href: '/', label: 'Home', icon: Home, tooltip: 'Home Feed' },
  {
    href: '#create-menu', 
    label: 'Create',
    icon: PlusSquare,
    tooltip: 'Create Content',
    requiresAuth: true,
    subItems: [
      { href: '/create-post', label: 'New Post', icon: PenSquare, tooltip: 'Share a thought, idea, or photo' },
      { href: '/create-community', label: 'New Community', icon: Users, tooltip: 'Start a new community' },
      { href: '/create-meetup', label: 'New Meetup', icon: CalendarPlus, tooltip: 'Organize a new meetup' },
    ]
  },
  { href: '/search', label: 'Search', icon: Search, tooltip: 'Search Students, Communities, Meetups' },
  { href: '/discover', label: 'Discover', icon: Compass, tooltip: 'Discover Posts' },
  { href: '/messages', label: 'Messages', icon: MessageSquare, tooltip: 'Direct Messages', requiresAuth: true },
  { href: '/connections', label: 'My Connections', icon: Users2, tooltip: 'View Connections', requiresAuth: true },
  { href: '/connections/suggest', label: 'Suggest Connections', icon: Lightbulb, tooltip: 'AI Connection Suggestions', requiresAuth: true },
  { href: '/study', label: 'Study Hub', icon: BookOpen, tooltip: 'Study Questions & Leaderboard' },
  { href: '/notifications', label: 'Notifications', icon: Bell, tooltip: 'Notifications', requiresAuth: true },
  { href: '/updates', label: 'Updates', icon: Megaphone, tooltip: 'App Updates & News' },
];

// User-specific nav items, typically shown when user is logged in
export const userNavItems: NavItem[] = [
  { href: '/profile', label: 'My Profile', icon: UserCircle, tooltip: 'My Profile', requiresAuth: true },
  { href: '/settings', label: 'Settings', icon: Settings, tooltip: 'Account Settings', requiresAuth: true },
  // Logout is now handled by the account options dialog in AppLayout, but we can keep a nav item for "Accounts" for dummy auth.
  { href: '/accounts', label: 'Manage Accounts', icon: Users, tooltip: 'Switch or add accounts', requiresAuth: false }, 
];


export const APP_NAME = 'Nodes';

// Exporting icons that might be used in settings or other specific places
export { Palette, UserCog, Bookmark, ShieldCheck as VerificationIcon };
