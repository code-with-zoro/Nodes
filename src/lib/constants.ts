import type { LucideIcon } from 'lucide-react';
import { Home, Users, MessageSquare, Zap, UserCircle, Settings, Search, Compass, Bell, Palette, UserCog, PlusSquare, Users2 } from 'lucide-react';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  tooltip?: string;
}

export const mainNavItems: NavItem[] = [
  { href: '/', label: 'Home', icon: Home, tooltip: 'Home Feed' },
  { href: '/create-post', label: 'Create Post', icon: PlusSquare, tooltip: 'Create New Post' },
  { href: '/search', label: 'Search', icon: Search, tooltip: 'Search Students' },
  { href: '/discover', label: 'Discover', icon: Compass, tooltip: 'Discover Posts' },
  { href: '/messages', label: 'Messages', icon: MessageSquare, tooltip: 'Direct Messages' },
  { href: '/connections', label: 'Connections', icon: Zap, tooltip: 'Smart Connections' },
  { href: '/notifications', label: 'Notifications', icon: Bell, tooltip: 'Notifications' },
];

export const userNavItems: NavItem[] = [
  { href: '/profile', label: 'My Profile', icon: UserCircle, tooltip: 'My Profile' },
  { href: '/accounts', label: 'Accounts', icon: Users2, tooltip: 'Manage Accounts' },
  { href: '/settings', label: 'Settings', icon: Settings, tooltip: 'Settings' },
];

export const APP_NAME = 'Nodes';

// Icons for settings page tabs, if needed elsewhere, otherwise keep local to page.
// Exporting them just in case, but they are directly used in settings/page.tsx
export { Palette, UserCog };
