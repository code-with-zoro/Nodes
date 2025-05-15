
"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import type { User } from '@/types';
import { mockUsers as initialMockUsers } from '@/lib/mock-data';
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

interface AuthContextType {
  user: User | null;
  accounts: User[];
  loading: boolean;
  isFetchingProfile: boolean; // Kept for compatibility, though less relevant for dummy
  signInWithEmail: (email: string, password?: string) => Promise<void>; // Password optional for dummy
  signUpWithEmail: (name: string, email: string, password?: string) => Promise<void>; // Password optional for dummy
  signOutUser: () => Promise<void>;
  updateUserProfile: (updatedDetails: Partial<User>) => Promise<void>;
  switchAccount: (userId: string) => Promise<void>;
  removeAccount: (userId: string) => Promise<void>;
  addAccountRedirect: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_STORAGE_ACCOUNTS_KEY = "nodes_dummy_accounts";
const LOCAL_STORAGE_CURRENT_USER_ID_KEY = "nodes_dummy_current_user_id";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accounts, setAccounts] = useState<User[]>(() => {
    if (typeof window !== 'undefined') {
      const storedAccounts = localStorage.getItem(LOCAL_STORAGE_ACCOUNTS_KEY);
      if (storedAccounts) {
        try {
          return JSON.parse(storedAccounts);
        } catch (e) {
          console.error("Failed to parse stored accounts:", e);
          localStorage.removeItem(LOCAL_STORAGE_ACCOUNTS_KEY); // Clear corrupted data
        }
      }
    }
    // Initialize with a few users from mock data if nothing in localStorage
    return initialMockUsers.slice(0, 2);
  });

  const [loading, setLoading] = useState(true);
  const [isFetchingProfile, setIsFetchingProfile] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  useEffect(() => {
    // Save accounts to localStorage whenever it changes
    if (typeof window !== 'undefined') {
      localStorage.setItem(LOCAL_STORAGE_ACCOUNTS_KEY, JSON.stringify(accounts));
    }
  }, [accounts]);

  useEffect(() => {
    // Load current user from localStorage on initial load
    setLoading(true);
    if (typeof window !== 'undefined') {
      const currentUserId = localStorage.getItem(LOCAL_STORAGE_CURRENT_USER_ID_KEY);
      if (currentUserId) {
        const foundUser = accounts.find(acc => acc.id === currentUserId);
        setUser(foundUser || null);
      } else if (accounts.length > 0) {
        // Default to the first account if no current user is set but accounts exist
        // setUser(accounts[0]);
        // localStorage.setItem(LOCAL_STORAGE_CURRENT_USER_ID_KEY, accounts[0].id);
        // Forcing login by not setting a default user if none is in local storage
         setUser(null);
      }
    }
    setLoading(false);
  }, [accounts]); // Rerun if accounts list changes (e.g. new signup)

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
      toast({ title: "Sign In Failed", description: "User not found or incorrect credentials.", variant: "destructive" });
    }
    setIsFetchingProfile(false);
  };

  const signUpWithEmail = async (name: string, email: string, password?: string) => {
    setIsFetchingProfile(true);
    const existingUser = accounts.find(acc => acc.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      toast({ title: "Sign Up Failed", description: "Email already in use.", variant: "destructive" });
      setIsFetchingProfile(false);
      return;
    }

    const newUser: User = {
      id: `dummy-user-${Date.now()}`,
      name,
      email,
      avatarUrl: `https://picsum.photos/seed/${name.split(' ')[0]}/200/200`,
      backgroundUrl: `https://picsum.photos/seed/${name.split(' ')[0]}-bg/800/300`,
      domain: "General",
      stream: "General",
      interests: [],
      radiusPreference: 10,
      bio: "New user!",
      joinedDate: new Date().toISOString(),
      isVerified: false,
    };

    setAccounts(prev => [...prev, newUser]);
    setUser(newUser);
    if (typeof window !== 'undefined') {
      localStorage.setItem(LOCAL_STORAGE_CURRENT_USER_ID_KEY, newUser.id);
    }
    toast({ title: "Account Created", description: `Welcome, ${name}!` });
    router.push("/");
    setIsFetchingProfile(false);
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
    const updatedUser = { ...user, ...updatedDetails };
    setUser(updatedUser);
    setAccounts(prev => prev.map(acc => acc.id === user.id ? updatedUser : acc));
    if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent('userProfileUpdated', { detail: updatedUser }));
    }
    toast({ title: "Profile Updated", description: "Your profile has been saved." });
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
    setAccounts(prev => prev.filter(acc => acc.id !== userId));
    if (user?.id === userId) {
      setUser(null);
      if (typeof window !== 'undefined') {
        localStorage.removeItem(LOCAL_STORAGE_CURRENT_USER_ID_KEY);
      }
      router.push("/signin");
    }
    toast({ title: "Account Removed", description: "The account has been removed from this device." });
  };

  const addAccountRedirect = () => {
    // Temporarily sign out to allow sign-in/sign-up flow for a new account
    setUser(null); 
    if (typeof window !== 'undefined') {
      localStorage.removeItem(LOCAL_STORAGE_CURRENT_USER_ID_KEY);
    }
    router.push("/signin?addAccount=true");
  };

  // Dummy signInWithGoogle for compatibility
  const signInWithGoogle = async () => {
    toast({ title: "Feature Info", description: "Google Sign-In is available with real Firebase integration.", variant: "default" });
  };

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
