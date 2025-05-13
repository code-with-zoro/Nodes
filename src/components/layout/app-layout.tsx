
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
import { ScrollArea } from '@/components/ui/scroll-area';
import { Logo } from '@/components/icons/logo';
import { mainNavItems, userNavItems, APP_NAME } from '@/lib/constants';
import { SidebarNav } from './sidebar-nav';
import { mockCurrentUser } from '@/lib/mock-data'; 
import { LogOut } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';
import { usePathname } from 'next/navigation';


export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, signOutUser } = useAuth();
  const pathname = usePathname();
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  if (pathname === "/signin" || pathname === "/signup") {
    return <>{children}</>; // Don't render AppLayout on auth pages
  }
  
  const getInitials = (name: string | null | undefined) => {
    if (!name) return "?";
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const handleLogout = () => {
    signOutUser();
    setIsLogoutConfirmOpen(false);
  };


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
             <div className="mt-auto">
              <SidebarMenuButton
                tooltip={{ children: "Logout", className: "capitalize" }}
                aria-label="Logout"
                className="justify-start w-full"
                onClick={() => setIsLogoutConfirmOpen(true)}
              >
                <LogOut className="h-5 w-5" />
                <span className="truncate">Logout</span>
              </SidebarMenuButton>
             </div>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset className="flex flex-col">
          <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-6 md:hidden">
            <SidebarTrigger />
            <Link href="/" className="flex items-center">
              <Logo className="h-6 w-auto" />
            </Link>
            <div className="ml-auto">
               {user && (
                  <Avatar className="h-8 w-8" data-ai-hint="user avatar">
                    <AvatarImage src={user.photoURL || mockCurrentUser.avatarUrl} alt={user.displayName || mockCurrentUser.name} />
                    <AvatarFallback>{getInitials(user.displayName || mockCurrentUser.name)}</AvatarFallback>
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

      <AlertDialog open={isLogoutConfirmOpen} onOpenChange={setIsLogoutConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Logout</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to log out? You will be redirected to the sign-in page.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleLogout}>Logout</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

