"use client";

import type { User as FirebaseUser } from "firebase/auth"; 
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { mockCurrentUser, mockUsers } from "@/lib/mock-data"; 

// Simplified User type for dummy auth
export interface DummyUser extends Partial<FirebaseUser> {
  id: string; // Ensure id is always present
  displayName?: string | null;
  email?: string | null;
  photoURL?: string | null;
  // Include fields from your User type in types/index.ts for consistency
  name: string;
  avatarUrl: string;
  domain: string;
  stream: string;
  interests: string[];
  radiusPreference: number;
  bio: string;
  location?: { latitude: number; longitude: number };
  joinedDate: string;
}


interface AuthContextType {
  user: DummyUser | null; // Currently active user
  accounts: DummyUser[]; // List of all "logged-in" accounts
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  switchAccount: (userId: string) => Promise<void>;
  removeAccount: (userId: string) => Promise<void>;
  addAccountRedirect: () => void; // For "Add Account" button
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<DummyUser | null>(null);
  const [accounts, setAccounts] = useState<DummyUser[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  const saveAuthState = useCallback((activeUser: DummyUser | null, userAccounts: DummyUser[]) => {
    localStorage.setItem("dummyUserList", JSON.stringify(userAccounts));
    if (activeUser) {
      localStorage.setItem("activeDummyUserId", activeUser.id);
    } else {
      localStorage.removeItem("activeDummyUserId");
    }
  }, []);

  useEffect(() => {
    const loadAuthState = () => {
      setLoading(true);
      try {
        const storedUserListString = localStorage.getItem("dummyUserList");
        const storedUserList: DummyUser[] = storedUserListString ? JSON.parse(storedUserListString) : [];
        setAccounts(storedUserList);

        const activeUserId = localStorage.getItem("activeDummyUserId");
        if (activeUserId) {
          const activeUser = storedUserList.find(u => u.id === activeUserId);
          setUser(activeUser || null);
        } else if (storedUserList.length > 0) {
          // If no active user ID but list exists, set first as active (or handle as needed)
          // For now, we'll let it be null, forcing login if no active ID.
          setUser(null);
        }
      } catch (e) {
        console.error("Failed to load auth state from localStorage", e);
        // Clear potentially corrupted storage
        localStorage.removeItem("dummyUserList");
        localStorage.removeItem("activeDummyUserId");
      }
      setTimeout(() => setLoading(false), 500);
    };
    loadAuthState();
  }, []);

  useEffect(() => {
    if (loading) return;
    const isAuthPage = pathname === "/signin" || pathname === "/signup";
    if (!user && !isAuthPage) {
      router.push("/signin");
    } else if (user && isAuthPage) {
      router.push("/");
    }
  }, [user, loading, pathname, router]);

  const addOrUpdateUserInAccounts = (newUser: DummyUser): DummyUser[] => {
    let updatedAccounts = [...accounts];
    const existingUserIndex = updatedAccounts.findIndex(acc => acc.id === newUser.id || acc.email === newUser.email);
    if (existingUserIndex > -1) {
      updatedAccounts[existingUserIndex] = newUser; // Update existing
    } else {
      updatedAccounts.push(newUser); // Add new
    }
    return updatedAccounts;
  };
  
  const createDummyUserFromEmail = (email: string): DummyUser => {
    // Try to find a mock user by email first, otherwise create a generic one
    const existingMock = mockUsers.find(u => u.email?.toLowerCase() === email.toLowerCase());
    if (existingMock) {
      return { ...existingMock, photoURL: existingMock.avatarUrl, displayName: existingMock.name } as DummyUser;
    }
    // Fallback to a generic user based on email
    return {
      id: `user-${Date.now()}-${Math.random().toString(36).substring(2,7)}`,
      name: email.split('@')[0] || "New User",
      email: email,
      avatarUrl: `https://picsum.photos/seed/${email}/200/200`,
      photoURL: `https://picsum.photos/seed/${email}/200/200`,
      displayName: email.split('@')[0] || "New User",
      domain: "General",
      stream: "General",
      interests: ["New User Interest"],
      radiusPreference: 10,
      bio: "A new user to the platform.",
      joinedDate: new Date().toISOString(),
    };
  };


  const signInWithGoogle = async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 700));
    
    // Simulate a Google user - let's use one from mockUsers if not already added
    let googleUser = accounts.find(acc => acc.email === "googleuser@example.com");
    if (!googleUser) {
        const mockGoogleUser = mockUsers.find(u => u.id === 'user4') || mockUsers[1]; // Diana or Bob as example
        googleUser = {
            ...mockGoogleUser,
            id: `google-${mockGoogleUser.id}`, // Make ID unique for this "Google login"
            email: "googleuser@example.com",
            displayName: `${mockGoogleUser.name} (Google)`,
            photoURL: mockGoogleUser.avatarUrl,
        } as DummyUser;
    }

    const updatedAccounts = addOrUpdateUserInAccounts(googleUser);
    setAccounts(updatedAccounts);
    setUser(googleUser);
    saveAuthState(googleUser, updatedAccounts);
    setLoading(false);
    router.push("/");
  };
  
  const signInWithEmail = async (email: string, password: string) => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 700));
    
    let signedInUser = accounts.find(acc => acc.email === email);
    if (!signedInUser) {
      // If user not in current accounts list, create a new dummy user profile
      signedInUser = createDummyUserFromEmail(email);
    }
    // If user exists, we just log them in (no password check for dummy)
    
    const updatedAccounts = addOrUpdateUserInAccounts(signedInUser);
    setAccounts(updatedAccounts);
    setUser(signedInUser);
    saveAuthState(signedInUser, updatedAccounts);
    setLoading(false);
    router.push("/");
  };

  const signOutUser = async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 300));
    setUser(null);
    // Keep accounts list, just clear active user
    localStorage.removeItem("activeDummyUserId");
    setLoading(false);
    router.push("/signin");
  };

  const switchAccount = async (userId: string) => {
    setLoading(true);
    const accountToSwitch = accounts.find(acc => acc.id === userId);
    if (accountToSwitch) {
      setUser(accountToSwitch);
      saveAuthState(accountToSwitch, accounts);
      router.push("/"); // Navigate to home after switching
    }
    setLoading(false);
  };

  const removeAccount = async (userId: string) => {
    setLoading(true);
    const updatedAccounts = accounts.filter(acc => acc.id !== userId);
    setAccounts(updatedAccounts);
    
    let newActiveUser: DummyUser | null = null;
    if (user && user.id === userId) { // If removing active user
      newActiveUser = updatedAccounts.length > 0 ? updatedAccounts[0] : null;
      setUser(newActiveUser);
    } else {
      newActiveUser = user; // Active user remains the same
    }
    saveAuthState(newActiveUser, updatedAccounts);
    setLoading(false);
    if (!newActiveUser) { // If no active user left (e.g. last account removed)
        router.push("/signin");
    }
  };

  const addAccountRedirect = () => {
    // Effectively, "adding an account" means signing in again.
    // We can clear the current active user before redirecting to force a fresh login choice,
    // or just redirect and let the sign-in page handle it.
    // For simplicity, just redirect. AuthProvider will handle adding to list if it's a new user.
    router.push("/signin");
  };


  if (loading && (pathname !== "/signin" && pathname !== "/signup" && !user) ) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background">
        <Skeleton className="h-12 w-12 rounded-full mb-4" />
        <Skeleton className="h-8 w-48 mb-2" />
        <Skeleton className="h-6 w-32" />
      </div>
    );
  }
  
  return (
      <AuthContext.Provider value={{ user, accounts, loading, signInWithGoogle, signInWithEmail, signOutUser, switchAccount, removeAccount, addAccountRedirect }}>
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

// Helper function to ensure mockUser is compatible with DummyUser
export const adaptMockUserToDummyUser = (mockUser: typeof mockCurrentUser): DummyUser => {
  return {
    ...mockUser,
    id: mockUser.id,
    displayName: mockUser.name,
    photoURL: mockUser.avatarUrl,
    // Ensure all required fields from DummyUser are present
    // Most should align from the mockUser structure
  };
};