
"use client"; 

import React, { useState, useEffect, useCallback } from 'react';
import { UserProfileCard } from '@/components/profile/user-profile-card';
import { DiscoverFilters } from '@/components/discover/discover-filters';
import { mockUsers, mockCurrentUser } from '@/lib/mock-data';
import type { User } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import type { z } from 'zod';
import type { discoverFiltersSchema } from '@/components/discover/discover-filters';
import { Search as SearchIcon } from 'lucide-react';

type DiscoverFiltersValues = z.infer<typeof discoverFiltersSchema>;

// Simulate fetching users based on filters. In a real app, this would be an API call.
async function getSearchedUsers(filters: DiscoverFiltersValues): Promise<User[]> {
  console.log("Searching with filters:", filters);
  return new Promise((resolve) => {
    setTimeout(() => {
      let filteredUsers = mockUsers.filter(u => u.id !== mockCurrentUser.id); // Exclude current user

      if (filters.searchTerm) {
        const searchTermLower = filters.searchTerm.toLowerCase();
        filteredUsers = filteredUsers.filter(user => 
          user.name.toLowerCase().includes(searchTermLower) ||
          user.interests.some(interest => interest.toLowerCase().includes(searchTermLower)) ||
          user.domain.toLowerCase().includes(searchTermLower) ||
          user.stream.toLowerCase().includes(searchTermLower)
        );
      }
      
      if (filters.domain) {
        const domainLower = filters.domain.toLowerCase();
        filteredUsers = filteredUsers.filter(user => 
          user.domain.toLowerCase().includes(domainLower)
        );
      }
      
      if (filters.radius) {
         // This is a simplification. Real radius filtering needs user locations.
         filteredUsers = filteredUsers.filter(user => user.radiusPreference <= filters.radius!);
      }

      resolve(filteredUsers);
    }, 700); // Simulate network delay
  });
}

export default function SearchPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentFilters, setCurrentFilters] = useState<DiscoverFiltersValues>({ radius: 10, searchTerm: "", domain: "" });

  const fetchUsers = useCallback(async (filters: DiscoverFiltersValues) => {
    setIsLoading(true);
    const fetchedUsers = await getSearchedUsers(filters);
    setUsers(fetchedUsers);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    // Initial fetch with default filters
    fetchUsers(currentFilters);
  }, [fetchUsers, currentFilters]); // currentFilters dependency removed to avoid double fetch on mount if filters are set by form default

  const handleFilterChange = (filters: DiscoverFiltersValues) => {
    setCurrentFilters(filters);
    // Fetch users explicitly when filters change, not via useEffect on currentFilters for direct user action
    fetchUsers(filters);
  };
  
  // Initial fetch on mount
  useEffect(() => {
    fetchUsers(currentFilters);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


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
            <UserProfileCard key={user.id} user={user} className="shadow-md hover:shadow-lg transition-shadow duration-300" />
          ))}
        </div>
      ) : (
        <p className="text-center text-muted-foreground py-10">
          No students found matching your criteria. Try adjusting your filters!
        </p>
      )}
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
