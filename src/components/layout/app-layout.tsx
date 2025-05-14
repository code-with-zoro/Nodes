
"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarTrigger,
  SidebarInset,
  SidebarSeparator,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from '@/components/ui/scroll-area';
import { Logo } from '@/components/icons/logo';
import { mainNavItems, userNavItems } from '@/lib/constants';
import { SidebarNav } from './sidebar-nav';
import { LogOut, UserCircle } from 'lucide-react'; // Changed Users to UserCircle for a single user icon
import { useAuth } from '@/components/auth/auth-provider';
import { usePathname, useRouter } from 'next/navigation';


export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, signOutUser, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [isAccountOptionsOpen, setIsAccountOptionsOpen] = useState(false);

  if (pathname === "/signin" || pathname === "/signup") {
    return <>{children}</>; 
  }
  
  const getInitials = (name: string | null | undefined) => {
    if (!name) return "?";
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const handleLogout = () => {
    signOutUser();
    setIsAccountOptionsOpen(false);
  };

  // Remove handleSwitchAccounts as it's no longer part of the simplified auth model

  return (
    <>
      <SidebarProvider defaultOpen={true}>
        <Sidebar collapsible="icon" variant="sidebar" side="left" className="border-r">
          <SidebarHeader className="p-4 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <Logo className="h-8 w-auto" />
            </Link>
          </SidebarHeader>
          <SidebarContent asChild>
            <ScrollArea className="h-full p-2">
              <SidebarNav items={mainNavItems} />
            </ScrollArea>
          </SidebarContent>
          <SidebarSeparator />
          <SidebarFooter className="p-2">
             <SidebarNav items={userNavItems} />
             {user && !loading && (
                <div className="mt-auto">
                  <SidebarMenuButton
                    tooltip={{ children: "Account Options", className: "capitalize" }}
                    aria-label="Account Options"
                    className="justify-start w-full"
                    onClick={() => setIsAccountOptionsOpen(true)}
                  >
                    <Avatar className="h-5 w-5 mr-0" data-ai-hint="user avatar small">
                      <AvatarImage src={user.avatarUrl} alt={user.name} />
                      <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                    </Avatar>
                    <span className="truncate">{user.name}</span>
                  </SidebarMenuButton>
                </div>
             )}
             {!user && !loading && ( // Show a generic "Account" button if not logged in, prompting login
                <div className="mt-auto">
                    <SidebarMenuButton
                        tooltip={{ children: "Sign In / Sign Up", className: "capitalize" }}
                        aria-label="Sign In / Sign Up"
                        className="justify-start w-full"
                        onClick={() => router.push('/signin')}
                    >
                        <UserCircle className="h-5 w-5" />
                        <span className="truncate">Account</span>
                    </SidebarMenuButton>
                </div>
             )}
          </SidebarFooter>
        </Sidebar>
        <SidebarInset className="flex flex-col">
          <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-6 md:hidden">
            <SidebarTrigger />
            <Link href="/" className="flex items-center">
              <Logo className="h-6 w-auto" />
            </Link>
            <div className="ml-auto">
               {user && !loading && (
                  <Avatar className="h-8 w-8" data-ai-hint="user avatar">
                    <AvatarImage src={user.avatarUrl} alt={user.name} />
                    <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                  </Avatar>
                )}
            </div>
          </header>
          <ScrollArea className="flex-1">
            <main className="p-4 sm:p-6 lg:p-8">
              {children}
            </main>
          </ScrollArea>
        </SidebarInset>
      </SidebarProvider>

      <AlertDialog open={isAccountOptionsOpen} onOpenChange={setIsAccountOptionsOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Account Options</AlertDialogTitle>
            <AlertDialogDescription>
              Manage your account or sign out.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-col sm:space-x-0 gap-2">
            {/* Removed "Switch or Manage Accounts" button */}
            <Button variant="destructive" onClick={handleLogout} className="w-full justify-start">
              <LogOut className="mr-2 h-4 w-4" /> Logout
            </Button>
            <AlertDialogCancel className="w-full mt-2 sm:mt-2">Cancel</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
