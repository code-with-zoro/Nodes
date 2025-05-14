
"use client";

import type { User as FirebaseUser } from "firebase/auth"; 
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { mockCurrentUser, mockUsers } from "@/lib/mock-data"; 
import type { User } from '@/types'; // Import the main User type

// Simplified User type for dummy auth, now directly using the main User type
export interface DummyUser extends User {
  // Add FirebaseUser specific fields if needed, but mostly rely on User
  displayName?: string | null;
  photoURL?: string | null;
}


interface AuthContextType {
  user: DummyUser | null; 
  accounts: DummyUser[]; 
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  switchAccount: (userId: string) => Promise<void>;
  removeAccount: (userId: string) => Promise<void>;
  addAccountRedirect: () => void; 
  updateUser: (updatedDetails: Partial<DummyUser>) => Promise<void>; // New function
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
          setUser(null);
        }
      } catch (e) {
        console.error("Failed to load auth state from localStorage", e);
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
    const settingsVerificationPage = pathname === '/settings' && new URLSearchParams(window.location.search).get('tab') === 'verification';

    if (!user && !isAuthPage && !settingsVerificationPage) { // Allow access to verification tab in settings even if not logged in (for demo)
      router.push("/signin");
    } else if (user && isAuthPage) {
      router.push("/");
    }
  }, [user, loading, pathname, router]);

  const addOrUpdateUserInAccounts = (newUser: DummyUser, currentAccounts: DummyUser[]): DummyUser[] => {
    let updatedAccounts = [...currentAccounts];
    const existingUserIndex = updatedAccounts.findIndex(acc => acc.id === newUser.id || acc.email === newUser.email);
    if (existingUserIndex > -1) {
      updatedAccounts[existingUserIndex] = { ...updatedAccounts[existingUserIndex], ...newUser }; 
    } else {
      updatedAccounts.push(newUser); 
    }
    return updatedAccounts;
  };
  
  const createDummyUserFromEmail = (email: string): DummyUser => {
    const existingMock = mockUsers.find(u => u.email?.toLowerCase() === email.toLowerCase());
    if (existingMock) {
      return { 
        ...existingMock, 
        photoURL: existingMock.avatarUrl, 
        displayName: existingMock.name,
        isVerified: existingMock.isVerified || false, // Ensure isVerified is initialized
      } as DummyUser;
    }
    const newId = `user-${Date.now()}-${Math.random().toString(36).substring(2,7)}`;
    return {
      id: newId,
      name: email.split('@')[0] || "New User",
      email: email,
      avatarUrl: `https://picsum.photos/seed/${newId}/200/200`,
      backgroundUrl: `https://picsum.photos/seed/${newId}-bg/800/300`,
      photoURL: `https://picsum.photos/seed/${newId}/200/200`,
      displayName: email.split('@')[0] || "New User",
      domain: "General",
      stream: "General",
      interests: ["New User Interest"],
      radiusPreference: 10,
      bio: "A new user to the platform.",
      joinedDate: new Date().toISOString(),
      isVerified: false, // New users are not verified by default
    };
  };

  const updateUserInStateAndStorage = (updatedUser: DummyUser) => {
    setUser(updatedUser);
    const updatedAccountsList = addOrUpdateUserInAccounts(updatedUser, accounts);
    setAccounts(updatedAccountsList);
    saveAuthState(updatedUser, updatedAccountsList);
  };

  const signInWithGoogle = async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 700));
    
    let googleUser = accounts.find(acc => acc.email === "googleuser@example.com");
    if (!googleUser) {
        const mockGoogleUserBase = mockUsers.find(u => u.id === 'user4') || mockUsers[1]; 
        googleUser = {
            ...mockGoogleUserBase, // Spread base User fields
            id: `google-${mockGoogleUserBase.id}`, 
            email: "googleuser@example.com", // Specific for this dummy Google login
            displayName: `${mockGoogleUserBase.name} (Google)`, // DummyUser field
            photoURL: mockGoogleUserBase.avatarUrl, // DummyUser field
            isVerified: mockGoogleUserBase.isVerified || false,
        };
    }

    updateUserInStateAndStorage(googleUser);
    setLoading(false);
    router.push("/");
  };
  
  const signInWithEmail = async (email: string, password: string) => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 700));
    
    let signedInUser = accounts.find(acc => acc.email === email);
    if (!signedInUser) {
      signedInUser = createDummyUserFromEmail(email);
    }
    
    updateUserInStateAndStorage(signedInUser);
    setLoading(false);
    router.push("/");
  };

  const signOutUser = async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 300));
    setUser(null);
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
      router.push("/"); 
    }
    setLoading(false);
  };

  const removeAccount = async (userId: string) => {
    setLoading(true);
    const updatedAccounts = accounts.filter(acc => acc.id !== userId);
    setAccounts(updatedAccounts);
    
    let newActiveUser: DummyUser | null = null;
    if (user && user.id === userId) { 
      newActiveUser = updatedAccounts.length > 0 ? updatedAccounts[0] : null;
      setUser(newActiveUser);
    } else {
      newActiveUser = user; 
    }
    saveAuthState(newActiveUser, updatedAccounts);
    setLoading(false);
    if (!newActiveUser) { 
        router.push("/signin");
    }
  };

  const addAccountRedirect = () => {
    router.push("/signin");
  };

  const updateUserContext = async (updatedDetails: Partial<DummyUser>) => {
    if (!user) return;
    setLoading(true);
    const updatedUser = { ...user, ...updatedDetails };
    updateUserInStateAndStorage(updatedUser);
    
    // Also update in the global mockUsers array for consistency if this user came from there
    const mockUserIndex = mockUsers.findIndex(u => u.id === updatedUser.id);
    if (mockUserIndex > -1) {
        mockUsers[mockUserIndex] = { ...mockUsers[mockUserIndex], ...updatedUser } as User;
    }
    // Notify components that mock data might have changed
    if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent('mockUserUpdated', { detail: updatedUser }));
    }

    setLoading(false);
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
      <AuthContext.Provider value={{ user, accounts, loading, signInWithGoogle, signInWithEmail, signOutUser, switchAccount, removeAccount, addAccountRedirect, updateUser: updateUserContext }}>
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
export const adaptMockUserToDummyUser = (mockUser: User): DummyUser => {
  return {
    ...mockUser,
    displayName: mockUser.name, // DummyUser specific
    photoURL: mockUser.avatarUrl, // DummyUser specific
    isVerified: mockUser.isVerified || false,
  };
};
