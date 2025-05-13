
import type { LucideIcon } from 'lucide-react';
import { Home, Users, MessageSquare, Zap, UserCircle, Settings, Search, Compass, Bell, Palette, UserCog, PlusSquare, Users2, LogOut, Lightbulb } from 'lucide-react';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  tooltip?: string;
  onClick?: () => void; // Optional onClick handler
}

export const mainNavItems: NavItem[] = [
  { href: '/', label: 'Home', icon: Home, tooltip: 'Home Feed' },
  { href: '/create-post', label: 'Create Post', icon: PlusSquare, tooltip: 'Create New Post' },
  { href: '/search', label: 'Search', icon: Search, tooltip: 'Search Students' },
  { href: '/discover', label: 'Discover', icon: Compass, tooltip: 'Discover Posts' },
  { href: '/messages', label: 'Messages', icon: MessageSquare, tooltip: 'Direct Messages' },
  { href: '/connections', label: 'My Connections', icon: Users2, tooltip: 'View Connections' },
  { href: '/connections/suggest', label: 'Suggest Connections', icon: Lightbulb, tooltip: 'AI Connection Suggestions' },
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
export { Palette, UserCog };

