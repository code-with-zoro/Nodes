
"use client"; 

import React, { useState, useEffect, useCallback } from 'react';
import { UserProfileCard } from '@/components/profile/user-profile-card';
import { DiscoverFilters } from '@/components/discover/discover-filters';
import type { User, Community, Meetup } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import type { z } from 'zod';
import type { discoverFiltersSchema } from '@/components/discover/discover-filters';
import { Search as SearchIcon, Users2 as CommunitiesIcon, Users as StudentsIcon, CalendarClock, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { mockCommunities as allMockCommunities, mockMeetups as allMockMeetups } from '@/lib/mock-data'; 
import { CommunityCard } from '@/components/community/community-card'; 
import { MeetupCard } from '@/components/meetup/meetup-card';

type DiscoverFiltersValues = z.infer<typeof discoverFiltersSchema>;

async function getSearchedUsers(filters: DiscoverFiltersValues, currentUserId?: string | null, blockedUserIds?: string[]): Promise<User[]> {
  const { mockUsers } = await import('@/lib/mock-data');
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
    }, 300);
  });
}

async function getFilteredCommunities(userRadiusPreference?: number): Promise<Community[]> {
  const { mockCommunities } = await import('@/lib/mock-data');
  return new Promise((resolve) => {
    setTimeout(() => {
      if (typeof userRadiusPreference === 'number') {
        resolve(mockCommunities.filter(community => 
          community.requiredRadiusForDiscovery === undefined || community.requiredRadiusForDiscovery <= userRadiusPreference
        ));
      } else {
        resolve(mockCommunities); 
      }
    }, 200);
  });
}

async function getFilteredMeetups(userRadiusPreference?: number): Promise<Meetup[]> {
  const { mockMeetups } = await import('@/lib/mock-data');
   return new Promise((resolve) => {
    setTimeout(() => {
      if (typeof userRadiusPreference === 'number') {
        resolve(mockMeetups.filter(meetup => 
          meetup.requiredRadiusForDiscovery === undefined || meetup.requiredRadiusForDiscovery <= userRadiusPreference
        ));
      } else {
        resolve(mockMeetups); 
      }
    }, 200);
  });
}


export default function SearchPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [communities, setCommunities] = useState<Community[]>([]);
  const [meetups, setMeetups] = useState<Meetup[]>([]);

  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [isLoadingCommunities, setIsLoadingCommunities] = useState(true);
  const [isLoadingMeetups, setIsLoadingMeetups] = useState(true);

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

  const fetchCommunitiesData = useCallback(async () => {
    setIsLoadingCommunities(true);
    const userRadius = currentUser?.radiusPreference;
    const fetchedCommunities = await getFilteredCommunities(userRadius);
    setCommunities(fetchedCommunities);
    setIsLoadingCommunities(false);
  }, [currentUser?.radiusPreference]);

  const fetchMeetupsData = useCallback(async () => {
    setIsLoadingMeetups(true);
    const userRadius = currentUser?.radiusPreference;
    const fetchedMeetups = await getFilteredMeetups(userRadius);
    setMeetups(fetchedMeetups);
    setIsLoadingMeetups(false);
  }, [currentUser?.radiusPreference]);


  useEffect(() => {
    if (activeTab === "students") {
      fetchUsers(currentFilters);
    } else if (activeTab === "communities") {
      fetchCommunitiesData();
    } else if (activeTab === "meetups") {
      fetchMeetupsData();
    }
  }, [activeTab, fetchUsers, currentFilters, fetchCommunitiesData, fetchMeetupsData]); 

  const handleFilterChange = (filters: DiscoverFiltersValues) => {
    setCurrentFilters(filters);
     if (activeTab === "students") {
      fetchUsers(filters); 
    }
    // For communities and meetups, the filters in DiscoverFilters are not directly applied.
    // Their filtering is based on currentUser.radiusPreference, re-fetched when tab changes.
  };
  
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (currentUser && event.key === `blockedUsers_${currentUser.id}`) {
        fetchBlockedIds(); 
      }
    };

    const handleCommunitiesUpdate = () => {
        if(activeTab === "communities") fetchCommunitiesData();
    }
    const handleMeetupsUpdate = () => {
        if(activeTab === "meetups") fetchMeetupsData();
    }

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('mockCommunitiesUpdated', handleCommunitiesUpdate);
    window.addEventListener('mockMeetupsUpdated', handleMeetupsUpdate);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('mockCommunitiesUpdated', handleCommunitiesUpdate);
      window.removeEventListener('mockMeetupsUpdated', handleMeetupsUpdate);
    };
  }, [currentUser, fetchBlockedIds, activeTab, fetchCommunitiesData, fetchMeetupsData]);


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
                    <UserCardSkeleton key={`user-skel-${i}`} />
                ))}
                </div>
            ) : users.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {users.map((user) => (
                    <UserProfileCard key={user.id} user={user} className="shadow-md hover:shadow-lg transition-shadow duration-300" />
                ))}
                </div>
            ) : (
                <Card className="shadow-sm border-dashed border-muted-foreground/30">
                <CardContent className="p-10 text-center flex flex-col items-center">
                    <SearchIcon className="mx-auto h-20 w-20 text-muted-foreground/70 mb-6" />
                    <h3 className="text-2xl font-semibold mb-2 text-foreground">No Students Found</h3>
                    <p className="text-muted-foreground max-w-md">
                    Try adjusting your search term or filters. Broaden your criteria to discover more students.
                    </p>
                </CardContent>
                </Card>
            )}
          </section>
        </TabsContent>

        <TabsContent value="communities">
          <section id="communities-section" className="mt-8">
            {isLoadingCommunities ? (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                    <ContentCardSkeleton key={`comm-skel-${i}`} />
                ))}
                </div>
            ) : communities.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {communities.map((community) => (
                  <CommunityCard key={community.id} community={community} />
                ))}
              </div>
            ) : (
              <Card className="shadow-sm border-dashed border-muted-foreground/30">
                <CardContent className="p-10 text-center flex flex-col items-center">
                  <AlertTriangle className="mx-auto h-20 w-20 text-amber-500/70 mb-6" />
                  <h3 className="text-2xl font-semibold mb-2 text-foreground">No Communities Nearby</h3>
                  <p className="text-muted-foreground max-w-md">
                    No communities currently match your radius preference, or none are available. Try updating your radius in your profile settings or check back later!
                  </p>
                </CardContent>
              </Card>
            )}
          </section>
        </TabsContent>

        <TabsContent value="meetups">
          <section id="meetups-section" className="mt-8">
           {isLoadingMeetups ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                    <ContentCardSkeleton key={`meetup-skel-${i}`} />
                ))}
                </div>
            ) : meetups.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {meetups.map((meetup) => (
                  <MeetupCard key={meetup.id} meetup={meetup} />
                ))}
              </div>
            ) : (
              <Card className="shadow-sm border-dashed border-muted-foreground/30">
                <CardContent className="p-10 text-center flex flex-col items-center">
                  <AlertTriangle className="mx-auto h-20 w-20 text-amber-500/70 mb-6" />
                  <h3 className="text-2xl font-semibold mb-2 text-foreground">No Meetups Nearby</h3>
                  <p className="text-muted-foreground max-w-md">
                    No meetups currently match your radius preference, or none are scheduled. Consider expanding your radius preference in profile settings.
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

function UserCardSkeleton() { 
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
       <div className="flex gap-2 pt-4 border-t mt-4">
          <Skeleton className="h-9 flex-1 rounded-md" />
          <Skeleton className="h-9 flex-1 rounded-md" />
        </div>
    </div>
  );
}

function ContentCardSkeleton() { 
  return (
    <Card className="shadow-sm overflow-hidden rounded-xl">
      <Skeleton className="h-32 w-full" /> 
      <CardContent className="p-4">
        <Skeleton className="h-6 w-3/4 mb-2" />
        <Skeleton className="h-4 w-1/2 mb-3" />
        <Skeleton className="h-4 w-full mb-1" />
        <Skeleton className="h-4 w-full mb-1" />
        <Skeleton className="h-4 w-5/6 mb-3" />
         <div className="flex flex-wrap gap-1">
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
      </CardContent>
      <CardContent className="p-3 border-t">
        <Skeleton className="h-9 w-full rounded-md" />
      </CardContent>
    </Card>
  );
}
