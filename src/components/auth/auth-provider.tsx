
"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import type { User } from '@/types';
import { mockUsers } from '@/lib/mock-data';
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

interface AuthContextType {
  user: User | null;
  accounts: User[];
  loading: boolean;
  isFetchingProfile: boolean;
  signInWithEmail: (email: string, password?: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password?: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  updateUserProfile: (updatedDetails: Partial<User>) => Promise<void>;
  switchAccount: (userId: string) => Promise<void>;
  removeAccount: (userId: string) => Promise<void>;
  addAccountRedirect: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_STORAGE_CURRENT_USER_ID_KEY = "nodes_dummy_current_user_id";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Use the static list of mock users for consistency across sessions
  const accounts = mockUsers;
  const [loading, setLoading] = useState(true);
  const [isFetchingProfile, setIsFetchingProfile] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  useEffect(() => {
    // Load current user from localStorage on initial load
    setLoading(true);
    if (typeof window !== 'undefined') {
      const currentUserId = localStorage.getItem(LOCAL_STORAGE_CURRENT_USER_ID_KEY);
      if (currentUserId) {
        const foundUser = accounts.find(acc => acc.id === currentUserId);
        setUser(foundUser || null);
      }
    }
    setLoading(false);
  }, [accounts]); // Rerun if accounts list changes (though it's now static)

  useEffect(() => {
    if (loading) return;
    const isAuthPage = pathname === "/signin" || pathname === "/signup";
    const isAccountsPage = pathname === "/accounts";

    if (!user && !isAuthPage && !isAccountsPage) {
      router.push("/signin");
    } else if (user && isAuthPage) {
      router.push("/");
    }
  }, [user, loading, pathname, router]);

  const signInWithEmail = async (email: string, password?: string) => {
    setIsFetchingProfile(true);
    const foundUser = accounts.find(acc => acc.email.toLowerCase() === email.toLowerCase());
    if (foundUser) {
      setUser(foundUser);
      if (typeof window !== 'undefined') {
        localStorage.setItem(LOCAL_STORAGE_CURRENT_USER_ID_KEY, foundUser.id);
      }
      toast({ title: "Signed In", description: `Welcome back, ${foundUser.name}!` });
      router.push("/");
    } else {
      toast({ title: "Sign In Failed", description: "User not found. Please use one of the mock accounts.", variant: "destructive" });
    }
    setIsFetchingProfile(false);
  };

  const signUpWithEmail = async (name: string, email: string, password?: string) => {
    toast({ 
      title: "Simulated Sign Up", 
      description: "This is a demo. Please sign in with one of the pre-existing mock accounts.",
      variant: "default",
      duration: 5000,
    });
    router.push("/signin");
  };

  const signOutUser = async () => {
    setUser(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(LOCAL_STORAGE_CURRENT_USER_ID_KEY);
    }
    toast({ title: "Signed Out", description: "You have been signed out." });
    router.push("/signin");
  };

  const updateUserProfile = async (updatedDetails: Partial<User>) => {
    if (!user) return;
    setIsFetchingProfile(true);
    // Note: This only updates the user state for the current session.
    // It doesn't persist changes to the mock-data.ts file.
    const updatedUser = { ...user, ...updatedDetails };
    setUser(updatedUser);
    
    // To update the mockUsers array in memory for this session:
    const userIndex = mockUsers.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
      mockUsers[userIndex] = updatedUser;
    }

    if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent('userProfileUpdated', { detail: updatedUser }));
    }
    toast({ title: "Profile Updated", description: "Your profile has been saved for this session." });
    setIsFetchingProfile(false);
  };

  const switchAccount = async (userId: string) => {
    const accountToSwitch = accounts.find(acc => acc.id === userId);
    if (accountToSwitch) {
      setUser(accountToSwitch);
      if (typeof window !== 'undefined') {
        localStorage.setItem(LOCAL_STORAGE_CURRENT_USER_ID_KEY, accountToSwitch.id);
      }
      toast({ title: "Account Switched", description: `Switched to ${accountToSwitch.name}.` });
      router.push("/");
    } else {
      toast({ title: "Switch Failed", description: "Account not found.", variant: "destructive" });
    }
  };

  const removeAccount = async (userId: string) => {
    toast({ title: "Action Disabled", description: "Removing mock accounts is not allowed in this demo.", variant: "default" });
  };

  const addAccountRedirect = () => {
    router.push("/accounts");
  }

  if (loading && (pathname !== "/signin" && pathname !== "/signup" && pathname !== "/accounts")) {
     return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background">
        <Skeleton className="h-12 w-12 rounded-full mb-4" />
        <Skeleton className="h-8 w-48 mb-2" />
        <Skeleton className="h-6 w-32" />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ 
      user, 
      accounts, 
      loading: loading || isFetchingProfile, 
      isFetchingProfile, 
      signInWithEmail, 
      signUpWithEmail, 
      signOutUser, 
      updateUserProfile,
      switchAccount,
      removeAccount,
      addAccountRedirect
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
