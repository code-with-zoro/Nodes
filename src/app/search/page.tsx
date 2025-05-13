
"use client"; 

import React, { useState, useEffect, useCallback } from 'react';
import { UserProfileCard } from '@/components/profile/user-profile-card';
import { DiscoverFilters } from '@/components/discover/discover-filters';
import type { User } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import type { z } from 'zod';
import type { discoverFiltersSchema } from '@/components/discover/discover-filters';
import { Search as SearchIcon, Users2 as CommunitiesIcon, Users as StudentsIcon, CalendarClock } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { mockCommunities, mockMeetups } from '@/lib/mock-data'; 
import { CommunityCard } from '@/components/community/community-card'; 
import { MeetupCard } from '@/components/meetup/meetup-card';

type DiscoverFiltersValues = z.infer<typeof discoverFiltersSchema>;

async function getSearchedUsers(filters: DiscoverFiltersValues, currentUserId?: string | null, blockedUserIds?: string[]): Promise<User[]> {
  const { mockUsers } = await import('@/lib/mock-data');
  console.log("Searching with filters:", filters, "Blocked IDs:", blockedUserIds);
  return new Promise((resolve) => {
    setTimeout(() => {
      let filteredUsers = mockUsers.filter(u => u.id !== currentUserId ); 

      if (blockedUserIds && blockedUserIds.length > 0) {
        filteredUsers = filteredUsers.filter(user => !blockedUserIds.includes(user.id));
      }

      if (filters.searchTerm) {
        const searchTermLower = filters.searchTerm.toLowerCase();
        filteredUsers = filteredUsers.filter(user => 
          user.name.toLowerCase().includes(searchTermLower) ||
          user.interests.some(interest => interest.toLowerCase().includes(searchTermLower)) ||
          (user.domain && user.domain.toLowerCase().includes(searchTermLower)) ||
          (user.stream && user.stream.toLowerCase().includes(searchTermLower))
        );
      }
      
      if (filters.domain) {
        const domainLower = filters.domain.toLowerCase();
        filteredUsers = filteredUsers.filter(user => 
          user.domain && user.domain.toLowerCase().includes(domainLower)
        );
      }
      
      if (filters.radius) {
         filteredUsers = filteredUsers.filter(user => user.radiusPreference <= filters.radius!);
      }

      resolve(filteredUsers);
    }, 700);
  });
}

export default function SearchPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [currentFilters, setCurrentFilters] = useState<DiscoverFiltersValues>({ radius: 10, searchTerm: "", domain: "" });
  const [blockedIds, setBlockedIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState("students");

  const fetchBlockedIds = useCallback(() => {
    if (currentUser) {
      const blockedKey = `blockedUsers_${currentUser.id}`;
      const storedBlockedIds = JSON.parse(localStorage.getItem(blockedKey) || '[]');
      setBlockedIds(storedBlockedIds);
    } else {
      setBlockedIds([]);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchBlockedIds();
  }, [fetchBlockedIds]);

  const fetchUsers = useCallback(async (filters: DiscoverFiltersValues) => {
    setIsLoadingUsers(true);
    let currentBlockedIds = blockedIds;
     if (currentUser) { 
        const blockedKey = `blockedUsers_${currentUser.id}`;
        currentBlockedIds = JSON.parse(localStorage.getItem(blockedKey) || '[]');
    }
    const fetchedUsers = await getSearchedUsers(filters, currentUser?.id, currentBlockedIds);
    setUsers(fetchedUsers);
    setIsLoadingUsers(false);
  }, [currentUser?.id, blockedIds]); 

  useEffect(() => {
    if (activeTab === "students") {
      fetchUsers(currentFilters);
    }
  }, [fetchUsers, currentFilters, activeTab]); 

  const handleFilterChange = (filters: DiscoverFiltersValues) => {
    setCurrentFilters(filters);
     if (activeTab === "students") {
      fetchUsers(filters); // Re-fetch users if students tab is active
    }
  };
  
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (currentUser && event.key === `blockedUsers_${currentUser.id}`) {
        fetchBlockedIds(); 
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [currentUser, fetchBlockedIds]);


  return (
    <div className="container mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
        <h1 className="text-3xl font-bold text-foreground flex items-center">
          <SearchIcon className="w-8 h-8 mr-2 text-primary" /> 
          Search
        </h1>
      </div>

      <Tabs defaultValue="students" value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3 mb-6">
          <TabsTrigger value="students">
            <StudentsIcon className="w-5 h-5 mr-2" /> Students
          </TabsTrigger>
          <TabsTrigger value="communities">
            <CommunitiesIcon className="w-5 h-5 mr-2" /> Communities
          </TabsTrigger>
          <TabsTrigger value="meetups">
            <CalendarClock className="w-5 h-5 mr-2" /> Meetups
          </TabsTrigger>
        </TabsList>

        <TabsContent value="students">
          <DiscoverFilters onFilterChange={handleFilterChange} />
          <section id="students-section" className="mt-8">
            {isLoadingUsers ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                    <CardSkeleton key={`user-skel-${i}`} />
                ))}
                </div>
            ) : users.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {users.map((user) => (
                    <UserProfileCard key={user.id} user={user} className="shadow-md hover:shadow-lg transition-shadow duration-300" />
                ))}
                </div>
            ) : (
                <Card className="shadow-sm">
                <CardContent className="p-10 text-center">
                    <SearchIcon className="mx-auto h-16 w-16 text-muted-foreground mb-6" />
                    <h3 className="text-xl font-semibold mb-2 text-foreground">No Students Found</h3>
                    <p className="text-muted-foreground">
                    Try adjusting your filters or search term.
                    </p>
                </CardContent>
                </Card>
            )}
          </section>
        </TabsContent>

        <TabsContent value="communities">
          <section id="communities-section" className="mt-8">
            {mockCommunities.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {mockCommunities.map((community) => (
                  <CommunityCard key={community.id} community={community} />
                ))}
              </div>
            ) : (
              <Card className="shadow-sm">
                <CardContent className="p-10 text-center">
                  <CommunitiesIcon className="mx-auto h-16 w-16 text-muted-foreground mb-6" />
                  <h3 className="text-xl font-semibold mb-2 text-foreground">No Communities Yet</h3>
                  <p className="text-muted-foreground">
                    Check back later for student communities.
                  </p>
                </CardContent>
              </Card>
            )}
          </section>
        </TabsContent>

        <TabsContent value="meetups">
          <section id="meetups-section" className="mt-8">
            {mockMeetups.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {mockMeetups.map((meetup) => (
                  <MeetupCard key={meetup.id} meetup={meetup} />
                ))}
              </div>
            ) : (
              <Card className="shadow-sm">
                <CardContent className="p-10 text-center">
                  <CalendarClock className="mx-auto h-16 w-16 text-muted-foreground mb-6" />
                  <h3 className="text-xl font-semibold mb-2 text-foreground">No Meetups Yet</h3>
                  <p className="text-muted-foreground">
                    No upcoming meetups scheduled. Check back soon!
                  </p>
                </CardContent>
              </Card>
            )}
          </section>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="p-4 border rounded-lg shadow-sm bg-card">
      <div className="flex flex-col items-center">
        <Skeleton className="h-24 w-24 rounded-full mb-4" />
        <Skeleton className="h-6 w-3/4 mb-2" />
        <Skeleton className="h-4 w-1/2 mb-4" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <div className="flex space-x-2 pt-2">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-12 rounded-full" />
        </div>
      </div>
    </div>
  );
}

