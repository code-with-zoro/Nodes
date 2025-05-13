
"use client"; 

import React, { useState, useEffect, useCallback } from 'react';
import { UserProfileCard } from '@/components/profile/user-profile-card';
import { DiscoverFilters } from '@/components/discover/discover-filters';
import type { User } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import type { z } from 'zod';
import type { discoverFiltersSchema } from '@/components/discover/discover-filters';
import { Search as SearchIcon, Users2 as CommunitiesIcon, EyeOff } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';
import { Card, CardContent } from '@/components/ui/card';
import { mockCommunities } from '@/lib/mock-data'; // Import mock communities
import { CommunityCard } from '@/components/community/community-card'; // Import CommunityCard

type DiscoverFiltersValues = z.infer<typeof discoverFiltersSchema>;

async function getSearchedUsers(filters: DiscoverFiltersValues, currentUserId?: string | null, blockedUserIds?: string[]): Promise<User[]> {
  const { mockUsers } = await import('@/lib/mock-data');
  console.log("Searching with filters:", filters, "Blocked IDs:", blockedUserIds);
  return new Promise((resolve) => {
    setTimeout(() => {
      let filteredUsers = mockUsers.filter(u => u.id !== currentUserId ); 

      // Filter out blocked users from search results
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
  const [isLoading, setIsLoading] = useState(true);
  const [currentFilters, setCurrentFilters] = useState<DiscoverFiltersValues>({ radius: 10, searchTerm: "", domain: "" });
  const [blockedIds, setBlockedIds] = useState<string[]>([]);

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
    setIsLoading(true);
    // Ensure blockedIds are up-to-date before fetching
    let currentBlockedIds = blockedIds;
     if (currentUser) { // Re-fetch blocked IDs in case they changed right before this call
        const blockedKey = `blockedUsers_${currentUser.id}`;
        currentBlockedIds = JSON.parse(localStorage.getItem(blockedKey) || '[]');
    }
    const fetchedUsers = await getSearchedUsers(filters, currentUser?.id, currentBlockedIds);
    setUsers(fetchedUsers);
    setIsLoading(false);
  }, [currentUser?.id, blockedIds]); // Depends on blockedIds

  useEffect(() => {
    fetchUsers(currentFilters);
  }, [fetchUsers, currentFilters]); // Removed blockedIds from here to avoid double fetch on init, fetchUsers depends on it

  const handleFilterChange = (filters: DiscoverFiltersValues) => {
    setCurrentFilters(filters);
  };
  
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (currentUser && event.key === `blockedUsers_${currentUser.id}`) {
        fetchBlockedIds(); // This will update blockedIds and trigger fetchUsers via its dependency
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [currentUser, fetchBlockedIds]);


  return (
    <div className="container mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-foreground flex items-center">
        <SearchIcon className="w-8 h-8 mr-2 text-primary" /> 
        Search Students
      </h1>
      <DiscoverFilters onFilterChange={handleFilterChange} />
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : users.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {users.map((user) => (
            // UserProfileCard will internally handle its display if the user is blocked by current user based on its own localStorage check
            <UserProfileCard key={user.id} user={user} className="shadow-md hover:shadow-lg transition-shadow duration-300" />
          ))}
        </div>
      ) : (
        <Card className="shadow-md">
          <CardContent className="p-10 text-center">
             <SearchIcon className="mx-auto h-16 w-16 text-muted-foreground mb-6" />
            <h3 className="text-xl font-semibold mb-2 text-foreground">No Students Found</h3>
            <p className="text-muted-foreground">
              No students found matching your criteria, or they may be blocked. Try adjusting your filters!
            </p>
          </CardContent>
        </Card>
      )}

      {/* Niche Communities Section */}
      <section className="mt-16">
        <h2 className="text-3xl font-bold mb-8 text-foreground flex items-center">
          <CommunitiesIcon className="w-8 h-8 mr-2 text-primary" />
          Niche Communities
        </h2>
        {mockCommunities.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockCommunities.map((community) => (
              <CommunityCard key={community.id} community={community} />
            ))}
          </div>
        ) : (
          <Card className="shadow-md">
            <CardContent className="p-10 text-center">
              <CommunitiesIcon className="mx-auto h-16 w-16 text-muted-foreground mb-6" />
              <h3 className="text-xl font-semibold mb-2 text-foreground">No Communities Yet</h3>
              <p className="text-muted-foreground">
                Check back later for student communities based on interests and niches.
              </p>
            </CardContent>
          </Card>
        )}
      </section>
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

