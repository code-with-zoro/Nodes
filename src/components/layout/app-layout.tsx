"use client";

import React from 'react';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarTrigger,
  SidebarInset,
  SidebarSeparator,
  SidebarMenuButton, // Added import
} from '@/components/ui/sidebar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Logo } from '@/components/icons/logo';
import { mainNavItems, userNavItems, APP_NAME } from '@/lib/constants';
import { SidebarNav } from './sidebar-nav';
import { mockCurrentUser } from '@/lib/mock-data'; // For placeholder user avatar
import { LogOut } from 'lucide-react';

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider defaultOpen={true}>
      <Sidebar collapsible="icon" variant="sidebar" side="left" className="border-r">
        <SidebarHeader className="p-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Logo className="h-8 w-auto" />
          </Link>
          {/* SidebarTrigger is automatically handled by SidebarRail, but can be placed manually too */}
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
            <Link href="#" legacyBehavior passHref>
                <SidebarMenuButton
                  tooltip={{ children: "Logout", className: "capitalize" }}
                  aria-label="Logout"
                  className="justify-start w-full"
                >
                  <LogOut className="h-5 w-5" />
                  <span className="truncate">Logout</span>
                </SidebarMenuButton>
              </Link>
           </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="flex flex-col">
        <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-6 md:hidden">
          <SidebarTrigger />
          <Link href="/" className="flex items-center">
            <Logo className="h-6 w-auto" />
          </Link>
        </header>
        <ScrollArea className="flex-1">
          <main className="p-4 sm:p-6 lg:p-8">
            {children}
          </main>
        </ScrollArea>
      </SidebarInset>
    </SidebarProvider>
  );
}
